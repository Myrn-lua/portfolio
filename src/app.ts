/**
 * app.ts — Construction de l'application Fastify.
 *
 * Ce fichier « assemble » le serveur : logs, sécurité, fichiers statiques, routes.
 * Il NE démarre PAS le serveur (c'est le rôle de server.ts). Pourquoi séparer les deux ?
 * Les tests appellent buildApp() puis app.inject(...) : ils simulent des requêtes HTTP
 * sans ouvrir de port réseau. C'est rapide et fiable.
 *
 * Les dépendances (mailer, assistant) peuvent être passées en paramètre : en production
 * on utilise les vraies, dans les tests on passe des fausses.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import Fastify, { type FastifyInstance, type FastifyServerOptions } from "fastify";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import fastifyStatic from "@fastify/static";
import type { Config } from "./config.js";
import { LogMailer, SmtpMailer, type Mailer } from "./services/mailer.js";
import { ClaudeAssistant, DailyQuota, type Assistant } from "./services/assistant.js";
import { healthRoutes } from "./routes/health.js";
import { contentRoutes } from "./routes/content.js";
import { contactRoutes } from "./routes/contact.js";
import { chatRoutes } from "./routes/chat.js";
import { renderHome } from "./views/home.js";
import { renderLegal } from "./views/legal.js";
import { renderUmbravelPrivacy } from "./views/umbravel-privacy.js";
import { renderUmbravelTerms } from "./views/umbravel-terms.js";
import { renderRealisations } from "./views/realisations.js";
import { renderStudio } from "./views/studio.js";
import { renderNotFound } from "./views/not-found.js";

/** Dépendances qu'on peut remplacer (surtout dans les tests). */
export type AppDeps = {
  mailer?: Mailer;
  assistant?: Assistant;
  quota?: DailyQuota;
};

// Dossier « public » (CSS, JS, images). En ES modules, __dirname n'existe pas :
// on le recalcule à partir de l'URL du fichier courant. src/ et dist/ sont au même niveau que public/.
const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "public");

/** Pages listées dans le sitemap (priority : importance relative, de 0 à 1). */
const SITEMAP_PAGES = [
  { path: "/", priority: "1.0" },
  { path: "/realisations", priority: "0.8" },
  { path: "/studio", priority: "0.7" },
];

/** Date de dernière mise à jour du contenu, annoncée à Google dans le sitemap (à changer quand on modifie les textes). */
const CONTENT_UPDATED = "2026-12-21";

/** Réglages des logs (bibliothèque Pino, intégrée à Fastify). */
function loggerOptions(config: Config): FastifyServerOptions["logger"] {
  if (config.env === "test") return false; // pas de logs pendant les tests
  return {
    level: config.logLevel,
    // Ne jamais écrire ces valeurs sensibles dans les logs.
    redact: ["req.headers.authorization", "req.headers.cookie"],
    // En local : logs colorés et lisibles. En production : une ligne JSON par événement
    // (facile à filtrer avec `docker compose logs` ou un outil de supervision).
    transport:
      config.env === "development"
        ? { target: "pino-pretty", options: { translateTime: "HH:MM:ss", ignore: "pid,hostname" } }
        : undefined,
  };
}

export async function buildApp(config: Config, deps: AppDeps = {}): Promise<FastifyInstance> {
  const app = Fastify({
    logger: loggerOptions(config),
    // Derrière nginx, l'IP du visiteur est dans l'en-tête X-Forwarded-For.
    trustProxy: config.trustProxy,
    // Taille maximale d'un corps de requête : 32 Ko suffisent largement pour nos formulaires.
    bodyLimit: 32 * 1024,
  });

  // --- Dépendances : celles fournies, sinon les « vraies » selon la configuration ---
  const mailer = deps.mailer ?? (config.smtp ? new SmtpMailer(config.smtp) : new LogMailer(app.log));
  const assistant = deps.assistant ?? (config.chat ? new ClaudeAssistant(config.chat.apiKey, config.chat.model) : undefined);
  const quota = deps.quota ?? new DailyQuota(config.chat?.dailyLimit ?? 0);

  // --- Sécurité : en-têtes HTTP (Content-Security-Policy, X-Frame-Options, etc.) ---
  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"], // seuls nos propres fichiers JS peuvent s'exécuter
        styleSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"], // le JS ne peut appeler que notre API
        frameAncestors: ["'none'"], // interdit d'afficher le site dans une iframe
        formAction: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        // Pas de redirection forcée vers HTTPS en local ; nginx s'en charge en production.
        upgradeInsecureRequests: null,
      },
    },
  });

  // --- Limite de requêtes : activée seulement sur les routes qui la demandent (contact, chat) ---
  await app.register(rateLimit, {
    global: false,
    errorResponseBuilder: (_request, context) => ({
      statusCode: 429,
      error: `Trop de requêtes. Réessayez dans ${Math.ceil(context.ttl / 1000)} secondes.`,
    }),
  });

  // --- Fichiers statiques : /css/style.css → public/css/style.css ---
  await app.register(fastifyStatic, {
    root: publicDir,
    // Le navigateur peut garder ces fichiers 1 h en cache.
    maxAge: config.env === "production" ? "1h" : 0,
  });

  // --- Routes de l'API ---
  await app.register(healthRoutes, { smtpConfigured: Boolean(config.smtp), chatEnabled: Boolean(assistant) });
  await app.register(contentRoutes);
  await app.register(contactRoutes, { mailer });
  await app.register(chatRoutes, { assistant, quota });

  // --- Pages ---
  app.get("/", async (_request, reply) => {
    return reply.type("text/html; charset=utf-8").send(renderHome({ siteUrl: config.siteUrl, chatEnabled: Boolean(assistant) }));
  });

  app.get("/realisations", async (_request, reply) => {
    return reply.type("text/html; charset=utf-8").send(renderRealisations({ siteUrl: config.siteUrl, chatEnabled: Boolean(assistant) }));
  });

  // Le studio de jeux : Moongrave et Umbravel.
  app.get("/studio", async (_request, reply) => {
    return reply.type("text/html; charset=utf-8").send(renderStudio({ siteUrl: config.siteUrl, chatEnabled: Boolean(assistant) }));
  });

  app.get("/mentions-legales", async (_request, reply) => {
    return reply.type("text/html; charset=utf-8").send(renderLegal({ siteUrl: config.siteUrl, chatEnabled: Boolean(assistant) }));
  });

  // Politique de confidentialité du jeu Umbravel (pour Google Play). Aucun lien sur le site : accès par l'adresse seulement.
  app.get("/umbravel/confidentialite", async (_request, reply) => {
    return reply.type("text/html; charset=utf-8").send(renderUmbravelPrivacy({ siteUrl: config.siteUrl, chatEnabled: Boolean(assistant) }));
  });

  // Conditions de vente de l'achat « Sans pubs » du jeu. Lien depuis la politique de confidentialité seulement.
  app.get("/umbravel/conditions", async (_request, reply) => {
    return reply.type("text/html; charset=utf-8").send(renderUmbravelTerms({ siteUrl: config.siteUrl, chatEnabled: Boolean(assistant) }));
  });

  // --- Référencement (SEO) ---
  // robots.txt : autorise Google partout sauf l'API (des données JSON, inutiles dans les résultats de recherche)
  // et indique où trouver le plan du site.
  app.get("/robots.txt", async (_request, reply) => {
    return reply.type("text/plain").send(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${config.siteUrl}/sitemap.xml\n`);
  });

  // sitemap.xml : la liste des pages à indexer. Les mentions légales n'y sont pas (page « noindex »).
  app.get("/sitemap.xml", async (_request, reply) => {
    const urls = SITEMAP_PAGES.map(
      (page) =>
        `  <url>\n    <loc>${config.siteUrl}${page.path}</loc>\n    <lastmod>${CONTENT_UPDATED}</lastmod>\n` +
        `    <priority>${page.priority}</priority>\n  </url>`,
    );
    return reply
      .type("application/xml")
      .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
  });

  // site.webmanifest : nom et icônes du site (onglet, écran d'accueil d'un téléphone).
  app.get("/site.webmanifest", async (_request, reply) => {
    return reply.type("application/manifest+json").send({
      name: "Guillaume Mendez – Colore Studio",
      short_name: "Colore Studio",
      lang: "fr",
      start_url: "/",
      display: "browser",
      theme_color: "#140B26",
      background_color: "#140B26",
      icons: [
        { src: "/images/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/images/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
    });
  });

  // --- Page ou réponse 404 ---
  app.setNotFoundHandler((request, reply) => {
    if (request.url.startsWith("/api/")) {
      return reply.code(404).send({ error: "Route introuvable." });
    }
    // Page 404 jouable : un casse-briques dont les briques dessinent « 404 ».
    return reply
      .code(404)
      .type("text/html; charset=utf-8")
      .send(renderNotFound({ siteUrl: config.siteUrl, chatEnabled: Boolean(assistant) }));
  });

  // --- Erreurs inattendues : on log tout, mais on ne montre jamais les détails techniques au visiteur ---
  app.setErrorHandler((error: Error & { statusCode?: number }, request, reply) => {
    const status = error.statusCode ?? 500;
    if (status >= 500) request.log.error({ err: error }, "Erreur serveur");
    // Les erreurs 4xx de Fastify (JSON mal formé, corps trop gros...) ont un message utile.
    return reply.code(status).send({ error: status >= 500 ? "Erreur interne du serveur." : error.message });
  });

  return app;
}
