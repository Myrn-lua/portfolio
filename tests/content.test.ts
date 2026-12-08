/** Tests des pages et des routes REST de contenu. */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { createTestApp } from "./helpers.js";
import { projects } from "../src/content/profile.js";

let app: FastifyInstance;

// Une seule application pour tous les tests de ce fichier.
beforeAll(async () => {
  app = await createTestApp();
});
afterAll(async () => {
  await app.close();
});

describe("pages", () => {
  it("GET / renvoie la page d'accueil avec les projets", async () => {
    const res = await app.inject({ method: "GET", url: "/" });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toContain("text/html");
    expect(res.body).toContain("Guillaume Mendez");
    for (const project of projects) expect(res.body).toContain(project.name);
    // En-têtes de sécurité ajoutés par helmet.
    expect(res.headers["content-security-policy"]).toContain("default-src 'self'");
  });

  it("contient la fenêtre de contact et les boutons qui l'ouvrent", async () => {
    const res = await app.inject({ method: "GET", url: "/" });
    expect(res.body).toContain('<dialog class="modal" id="contact-dialog"');
    // Au moins 3 boutons « Me contacter » / « Parlons de votre projet » (en-tête, haut de page, bandeau).
    expect(res.body.match(/data-open-contact/g)?.length).toBeGreaterThanOrEqual(3);
    expect(res.body).toContain('id="methode"');
  });

  it("affiche le SIRET dans le pied de page", async () => {
    const res = await app.inject({ method: "GET", url: "/" });
    expect(res.body).toContain("SIRET 533 282 596 00030");
    expect(res.body).toContain('href="/mentions-legales"');
  });

  it("GET /mentions-legales renvoie la page avec l'éditeur et l'hébergeur", async () => {
    const res = await app.inject({ method: "GET", url: "/mentions-legales" });
    expect(res.statusCode).toBe(200);
    expect(res.body).toContain("<h1>Mentions légales</h1>");
    expect(res.body).toContain("533 282 596 00030");
    expect(res.body).toContain("IKOULA");
    expect(res.body).toContain('<meta name="robots" content="noindex">');
    // La fenêtre de contact est aussi présente sur cette page.
    expect(res.body).toContain('id="contact-dialog"');
  });

  it("n'affiche pas le chatbot quand il n'est pas configuré", async () => {
    const res = await app.inject({ method: "GET", url: "/" });
    expect(res.body).not.toContain("chat-panel");
  });

  it("sert les fichiers statiques", async () => {
    const res = await app.inject({ method: "GET", url: "/css/style.css" });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toContain("text/css");
  });

  it("génère robots.txt et sitemap.xml avec l'adresse du site", async () => {
    const robots = await app.inject({ method: "GET", url: "/robots.txt" });
    expect(robots.body).toContain("Sitemap: https://exemple.test/sitemap.xml");
    const sitemap = await app.inject({ method: "GET", url: "/sitemap.xml" });
    expect(sitemap.body).toContain("<loc>https://exemple.test/</loc>");
  });

  it("renvoie une page 404 HTML, ou du JSON pour l'API", async () => {
    const page = await app.inject({ method: "GET", url: "/nexiste-pas" });
    expect(page.statusCode).toBe(404);
    expect(page.body).toContain("Page introuvable");
    const api = await app.inject({ method: "GET", url: "/api/nexiste-pas" });
    expect(api.statusCode).toBe(404);
    expect(api.json()).toEqual({ error: "Route introuvable." });
  });
});

describe("API de contenu", () => {
  it("GET /api/health indique l'état du serveur", async () => {
    const res = await app.inject({ method: "GET", url: "/api/health" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ status: "ok", integrations: { smtp: false, chat: false } });
  });

  it("GET /api/profile renvoie la présentation et les compétences", async () => {
    const body = (await app.inject({ method: "GET", url: "/api/profile" })).json();
    expect(body.name).toBe("Guillaume Mendez");
    expect(body.skills.length).toBeGreaterThan(0);
  });

  it("GET /api/projects renvoie tous les projets", async () => {
    const body = (await app.inject({ method: "GET", url: "/api/projects" })).json();
    expect(body.count).toBe(projects.length);
  });

  it("GET /api/projects?category=mobile filtre par catégorie", async () => {
    const body = (await app.inject({ method: "GET", url: "/api/projects?category=mobile" })).json();
    expect(body.projects.every((p: { category: string }) => p.category === "mobile")).toBe(true);
    expect(body.count).toBeGreaterThan(0);
  });

  it("refuse une catégorie inconnue (400)", async () => {
    const res = await app.inject({ method: "GET", url: "/api/projects?category=cuisine" });
    expect(res.statusCode).toBe(400);
  });

  it("GET /api/projects/:slug renvoie un projet ou 404", async () => {
    const found = await app.inject({ method: "GET", url: "/api/projects/moongrave" });
    expect(found.statusCode).toBe(200);
    expect(found.json().name).toBe("Moongrave");
    const missing = await app.inject({ method: "GET", url: "/api/projects/inconnu" });
    expect(missing.statusCode).toBe(404);
  });
});
