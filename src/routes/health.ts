/**
 * health.ts — Route de « santé » : GET /api/health
 *
 * Sert à vérifier que le serveur répond (Docker HEALTHCHECK, supervision, tests).
 * Elle indique aussi quelles intégrations sont actives, sans jamais révéler de secret.
 */
import type { FastifyPluginAsync } from "fastify";

export type HealthOptions = { smtpConfigured: boolean; chatEnabled: boolean };

export const healthRoutes: FastifyPluginAsync<HealthOptions> = async (app, opts) => {
  app.get("/api/health", async () => ({
    status: "ok",
    // Depuis combien de secondes le serveur tourne.
    uptime: Math.round(process.uptime()),
    integrations: { smtp: opts.smtpConfigured, chat: opts.chatEnabled },
  }));
};
