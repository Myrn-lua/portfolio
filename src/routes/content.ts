/**
 * content.ts — Routes REST en lecture seule sur le contenu du site.
 *
 *   GET /api/profile          → présentation + compétences
 *   GET /api/projects         → liste des projets (filtre possible : ?category=web)
 *   GET /api/projects/:slug   → un projet précis, ou 404 s'il n'existe pas
 *
 * Ces routes montrent les bases d'une API REST : ressources, paramètres d'URL,
 * paramètres de requête (query string), codes HTTP (200, 400, 404).
 */
import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { profile, projects, skills } from "../content/profile.js";

// Valeurs autorisées pour le filtre ?category=
const querySchema = z.object({
  category: z.enum(["web", "mobile", "jeu vidéo"]).optional(),
});

export const contentRoutes: FastifyPluginAsync = async (app) => {
  app.get("/api/profile", async () => ({ ...profile, skills }));

  app.get("/api/projects", async (request, reply) => {
    // safeParse ne lève pas d'exception : on regarde si c'est valide et on répond 400 sinon.
    const query = querySchema.safeParse(request.query);
    if (!query.success) {
      return reply.code(400).send({ error: "Paramètre category invalide (web, mobile ou jeu vidéo)." });
    }
    const { category } = query.data;
    const list = category ? projects.filter((p) => p.category === category) : projects;
    return { count: list.length, projects: list };
  });

  // « :slug » est un paramètre d'URL : /api/projects/vimaax → request.params.slug = "vimaax"
  app.get<{ Params: { slug: string } }>("/api/projects/:slug", async (request, reply) => {
    const project = projects.find((p) => p.slug === request.params.slug);
    if (!project) return reply.code(404).send({ error: "Projet introuvable." });
    return project;
  });
};
