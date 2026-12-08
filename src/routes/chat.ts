/**
 * chat.ts — POST /api/chat : le chatbot IA.
 *
 * Le navigateur envoie toute la conversation à chaque question (le serveur ne garde rien en mémoire :
 * on dit que l'API est « sans état », stateless). Le serveur vérifie :
 *   - la forme des messages (alternance visiteur / assistant, longueur limitée) ;
 *   - la limite par IP (10 questions / minute) et le quota global du jour (coût maîtrisé).
 *
 * Codes de réponse : 200 réponse, 400 données invalides, 429 limite atteinte,
 * 503 chatbot non configuré (pas de clé API), 502 erreur de l'API IA.
 */
import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import type { Assistant, DailyQuota } from "../services/assistant.js";

const turnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(2000),
});

export const chatSchema = z.object({
  // On garde au maximum 12 messages : au-delà, le client envoie seulement les plus récents.
  messages: z
    .array(turnSchema)
    .min(1)
    .max(12)
    .refine((list) => list[0]?.role === "user", "La conversation doit commencer par une question du visiteur.")
    .refine((list) => list.at(-1)?.role === "user", "Le dernier message doit être une question du visiteur.")
    // Attention : Zod lance ces vérifications même si .min(1) a échoué. Avec une liste vide,
    // list.at(-1) vaut undefined : le « ?. » et le « ?? 0 » évitent un plantage (erreur 500).
    .refine((list) => (list.at(-1)?.content.length ?? 0) <= 500, "Question trop longue (500 caractères maximum)."),
});

export type ChatOptions = {
  /** undefined si aucune clé API n'est configurée. */
  assistant?: Assistant;
  quota: DailyQuota;
};

export const chatRoutes: FastifyPluginAsync<ChatOptions> = async (app, { assistant, quota }) => {
  app.post("/api/chat", { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } }, async (request, reply) => {
    if (!assistant) {
      return reply.code(503).send({ error: "L'assistant IA n'est pas activé sur ce serveur." });
    }

    const parsed = chatSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.issues[0]?.message ?? "Requête invalide." });
    }

    if (!quota.tryConsume()) {
      return reply.code(429).send({ error: "L'assistant a atteint sa limite du jour. Utilisez le formulaire de contact !" });
    }

    try {
      const answer = await assistant.reply(parsed.data.messages);
      return { reply: answer };
    } catch (err) {
      request.log.error({ err }, "Erreur de l'API IA");
      return reply.code(502).send({ error: "L'assistant ne répond pas pour le moment. Réessayez plus tard." });
    }
  });
};
