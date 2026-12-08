/**
 * mailer.ts — Envoi des emails du formulaire de contact.
 *
 * On définit d'abord une INTERFACE (Mailer) : « un objet qui sait envoyer un message de contact ».
 * Puis deux implémentations :
 *   - SmtpMailer   : envoie vraiment l'email via un serveur SMTP (Gmail, OVH...) avec Nodemailer ;
 *   - LogMailer    : écrit simplement le message dans les logs (utile en local, sans SMTP).
 *
 * Les routes ne connaissent que l'interface. Avantage : dans les tests, on donne un faux Mailer
 * qui retient les messages au lieu de les envoyer (voir tests/contact.test.ts).
 * C'est ce qu'on appelle « l'injection de dépendances ».
 */
import nodemailer, { type Transporter } from "nodemailer";
import type { FastifyBaseLogger } from "fastify";
import type { Config } from "../config.js";

/** Les données d'un message, déjà validées par la route. */
export type ContactMessage = {
  name: string;
  email: string;
  subject?: string;
  message: string;
};

export interface Mailer {
  sendContact(message: ContactMessage): Promise<void>;
}

/** Construit le texte brut de l'email (pas de HTML : plus simple et plus sûr). */
export function formatContactEmail(msg: ContactMessage): { subject: string; text: string } {
  return {
    subject: `[Portfolio] ${msg.subject ?? "Nouveau message"} – ${msg.name}`,
    text: [
      `Nom : ${msg.name}`,
      `Email : ${msg.email}`,
      msg.subject ? `Sujet : ${msg.subject}` : undefined,
      "",
      msg.message,
    ]
      .filter((line) => line !== undefined)
      .join("\n"),
  };
}

/** Envoi réel par SMTP. */
export class SmtpMailer implements Mailer {
  private readonly transporter: Transporter;

  constructor(private readonly smtp: NonNullable<Config["smtp"]>) {
    this.transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      // Port 465 = connexion chiffrée dès le début (SSL). Port 587 = STARTTLS (chiffrement ensuite).
      secure: smtp.port === 465,
      auth: smtp.user ? { user: smtp.user, pass: smtp.password } : undefined,
    });
  }

  async sendContact(msg: ContactMessage): Promise<void> {
    const { subject, text } = formatContactEmail(msg);
    await this.transporter.sendMail({
      // L'expéditeur doit être notre propre adresse (sinon Gmail refuse ou classe en spam)...
      from: this.smtp.user ?? this.smtp.to,
      to: this.smtp.to,
      // ...et « Répondre » dans la messagerie répond directement au visiteur.
      replyTo: { name: msg.name, address: msg.email },
      subject,
      text,
    });
  }
}

/** Pas de SMTP configuré : on écrit le message dans les logs. */
export class LogMailer implements Mailer {
  constructor(private readonly log: FastifyBaseLogger) {}

  async sendContact(msg: ContactMessage): Promise<void> {
    const { subject, text } = formatContactEmail(msg);
    this.log.warn({ subject }, "SMTP non configuré : message affiché ici au lieu d'être envoyé");
    this.log.info(`\n${text}\n`);
  }
}
