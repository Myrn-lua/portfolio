/**
 * contact.ts — POST /api/contact : reçoit le formulaire de contact et envoie l'email.
 *
 * Étapes :
 *   1. Limite de requêtes : 5 messages max par quart d'heure et par adresse IP (anti-spam).
 *   2. Validation des données avec Zod (nom, email valide, longueur du message...).
 *   3. Champ « piège » (honeypot) : s'il est rempli, c'est un robot → on fait semblant d'accepter.
 *   4. Envoi par le Mailer (SMTP en production, logs en local).
 *
 * Codes de réponse : 201 envoyé, 400 données invalides, 429 trop de messages, 502 échec SMTP.
 */
import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import type { Mailer } from "../services/mailer.js";

/** Règles de validation du formulaire (exportées pour les tests). */
export const contactSchema = z.object({
  // .trim() retire les espaces au début et à la fin avant de vérifier la longueur.
  name: z.string().trim().min(2, "Indiquez votre nom.").max(100),
  email: z.email("Adresse email invalide.").max(200),
  // Un sujet vide ("") est transformé en « pas de sujet ».
  subject: z
    .string()
    .trim()
    .max(150)
    .optional()
    .transform((s) => s || undefined),
  message: z.string().trim().min(10, "Votre message est trop court (10 caractères minimum).").max(5000),
  // Honeypot : un humain ne voit pas ce champ et le laisse vide.
  website: z.string().optional(),
});

export type ContactOptions = { mailer: Mailer };

export const contactRoutes: FastifyPluginAsync<ContactOptions> = async (app, { mailer }) => {
  app.post(
    "/api/contact",
    // Configuration lue par le plugin @fastify/rate-limit, propre à cette route.
    { config: { rateLimit: { max: 5, timeWindow: "15 minutes" } } },
    async (request, reply) => {
      const parsed = contactSchema.safeParse(request.body);
      if (!parsed.success) {
        // On renvoie le message de chaque champ invalide, pour l'afficher sous le formulaire.
        const errors = parsed.error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }));
        return reply.code(400).send({ error: "Certains champs sont invalides.", errors });
      }

      const { website, ...message } = parsed.data;
      if (website) {
        // Robot détecté : on log et on répond « OK » pour ne pas lui indiquer qu'il a été repéré.
        request.log.warn({ ip: request.ip }, "Formulaire de contact : honeypot rempli, message ignoré");
        return reply.code(201).send({ ok: true });
      }

      try {
        await mailer.sendContact(message);
      } catch (err) {
        // On log l'erreur complète côté serveur, mais on renvoie un message simple au visiteur.
        request.log.error({ err }, "Échec de l'envoi de l'email de contact");
        return reply.code(502).send({ error: "Le message n'a pas pu être envoyé. Réessayez plus tard." });
      }

      // On ne log pas le contenu du message (données personnelles), seulement le fait qu'il est parti.
      request.log.info({ subject: message.subject }, "Message de contact envoyé");
      return reply.code(201).send({ ok: true });
    },
  );
};
