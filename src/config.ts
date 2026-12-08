/**
 * config.ts — Lecture et validation de la configuration.
 *
 * Toute la configuration vient des variables d'environnement (fichier .env en local,
 * variables du conteneur en production). On ne lit JAMAIS process.env ailleurs dans le code :
 * tout passe par ici, ce qui donne un seul endroit à lire pour savoir ce qui est réglable.
 *
 * Zod vérifie les valeurs au démarrage : si une variable est mal écrite (ex. PORT=abc),
 * le serveur refuse de démarrer avec un message clair, au lieu de planter plus tard.
 */
import { z } from "zod";

// Zod lit les variables comme des chaînes de caractères ("true", "3000"...).
// Ce petit helper transforme "true"/"1" en booléen.
const booleanFromEnv = z
  .enum(["true", "false", "1", "0", ""])
  .optional()
  .transform((value) => value === "true" || value === "1");

// Une chaîne vide dans le .env (ex. "SMTP_HOST=") doit compter comme « non renseignée ».
const optionalString = z
  .string()
  .optional()
  .transform((value) => (value && value.trim() !== "" ? value.trim() : undefined));

// Le « schéma » décrit chaque variable : son type, sa valeur par défaut, ses limites.
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  HOST: z.string().default("0.0.0.0"),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
  SITE_URL: z.url().default("http://localhost:3000"),
  TRUST_PROXY: booleanFromEnv,

  // Email (formulaire de contact)
  SMTP_HOST: optionalString,
  SMTP_PORT: z.coerce.number().int().default(587),
  SMTP_USER: optionalString,
  SMTP_PASSWORD: optionalString,
  CONTACT_TO: optionalString,

  // Assistant IA
  ANTHROPIC_API_KEY: optionalString,
  ANTHROPIC_MODEL: z.string().default("claude-opus-5-5"),
  CHAT_DAILY_LIMIT: z.coerce.number().int().min(0).default(200),
});

/** Le type TypeScript de la configuration est déduit automatiquement du schéma. */
export type Config = {
  env: "development" | "production" | "test";
  port: number;
  host: string;
  logLevel: string;
  siteUrl: string;
  trustProxy: boolean;
  /** undefined = pas de SMTP configuré : les messages sont écrits dans les logs. */
  smtp?: { host: string; port: number; user?: string; password?: string; to: string };
  /** undefined = pas de clé API : le chatbot est désactivé. */
  chat?: { apiKey: string; model: string; dailyLimit: number };
};

/**
 * Construit l'objet Config à partir d'un « environnement » (par défaut process.env).
 * Recevoir l'environnement en paramètre permet aux tests de passer leurs propres valeurs.
 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const result = envSchema.safeParse(env);
  if (!result.success) {
    // z.prettifyError produit un message lisible : « ✖ Invalid input → at PORT »
    throw new Error(`Configuration invalide :\n${z.prettifyError(result.error)}`);
  }
  const e = result.data;

  return {
    env: e.NODE_ENV,
    port: e.PORT,
    host: e.HOST,
    logLevel: e.LOG_LEVEL,
    // On retire le « / » final pour pouvoir écrire `${siteUrl}/page` sans doublon.
    siteUrl: e.SITE_URL.replace(/\/$/, ""),
    trustProxy: e.TRUST_PROXY,
    // Le SMTP n'est actif que si on sait à la fois QUEL serveur utiliser et À QUI envoyer.
    smtp:
      e.SMTP_HOST && e.CONTACT_TO
        ? { host: e.SMTP_HOST, port: e.SMTP_PORT, user: e.SMTP_USER, password: e.SMTP_PASSWORD, to: e.CONTACT_TO }
        : undefined,
    chat: e.ANTHROPIC_API_KEY
      ? { apiKey: e.ANTHROPIC_API_KEY, model: e.ANTHROPIC_MODEL, dailyLimit: e.CHAT_DAILY_LIMIT }
      : undefined,
  };
}
