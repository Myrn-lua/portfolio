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
  it("GET / renvoie la page d'accueil avec les projets mis en avant", async () => {
    const res = await app.inject({ method: "GET", url: "/" });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toContain("text/html");
    expect(res.body).toContain("Guillaume Mendez");
    const featured = projects.filter((p) => "featured" in p && p.featured);
    expect(featured.length).toBeLessThanOrEqual(6);
    for (const project of featured) expect(res.body).toContain(`id="projet-${project.slug}"`);
    // Les autres projets ne sont que sur /realisations, et l'accueil y renvoie.
    expect(res.body).not.toContain('id="projet-moongrave"');
    expect(res.body).toContain('href="/realisations"');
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

  it("GET /umbravel/confidentialite est publique (français et anglais), mais sans lien depuis le site", async () => {
    const res = await app.inject({ method: "GET", url: "/umbravel/confidentialite" });
    expect(res.statusCode).toBe(200);
    expect(res.body).toContain("<h1>Politique de confidentialité — Umbravel Idle RPG</h1>");
    expect(res.body).toContain("<h1>Privacy Policy — Umbravel Idle RPG</h1>");
    expect(res.body).toContain("com.colorestudio.umbravel");
    expect(res.body).toContain('<meta name="robots" content="noindex">');
    for (const url of ["/", "/realisations", "/studio", "/mentions-legales", "/sitemap.xml", "/robots.txt"]) {
      const page = await app.inject({ method: "GET", url });
      expect(page.body).not.toContain("/umbravel/");
    }
  });

  it("GET /umbravel/conditions est publique (français et anglais), liée depuis la politique de confidentialité", async () => {
    const res = await app.inject({ method: "GET", url: "/umbravel/conditions" });
    expect(res.statusCode).toBe(200);
    expect(res.body).toContain("<h1>Conditions de vente — Umbravel Idle RPG</h1>");
    expect(res.body).toContain("<h1>Terms of Sale — Umbravel Idle RPG</h1>");
    expect(res.body).toContain('<meta name="robots" content="noindex">');
    const privacy = await app.inject({ method: "GET", url: "/umbravel/confidentialite" });
    expect(privacy.body).toContain('href="/umbravel/conditions"');
  });

  it("GET /realisations affiche tous les projets", async () => {
    const res = await app.inject({ method: "GET", url: "/realisations" });
    expect(res.statusCode).toBe(200);
    for (const project of projects) expect(res.body).toContain(`id="projet-${project.slug}"`);
    expect(res.body).toContain('<link rel="canonical" href="https://exemple.test/realisations">');
    // Le lien « Ce site » pointe vers le dépôt GitHub du site.
    expect(res.body).toContain('href="https://github.com/Myrn-lua/portfolio"');
  });

  it("GET /studio présente les deux jeux du studio", async () => {
    const res = await app.inject({ method: "GET", url: "/studio" });
    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('id="moongrave"');
    expect(res.body).toContain('id="umbravel"');
    expect(res.body).toContain("https://store.steampowered.com/app/2386300/Moongrave/");
    expect(res.body).toContain("Google Play Billing");
    expect(res.body).toContain('<link rel="canonical" href="https://exemple.test/studio">');
    // Le menu met en avant la page en cours.
    expect(res.body).toContain('<a href="/studio" aria-current="page">Studio de jeux</a>');
    // Les images de la page existent.
    for (const file of ["moongrave-keyart.webp", "umbravel-combat.webp", "umbravel-icone.webp"]) {
      const image = await app.inject({ method: "GET", url: `/images/colore/${file}` });
      expect(image.statusCode).toBe(200);
    }
  });

  it("l'accueil montre les deux mondes : le développeur et le studio de jeux", async () => {
    const res = await app.inject({ method: "GET", url: "/" });
    expect(res.body).toContain('<h1 class="brand-title">');
    expect(res.body).toContain('href="/studio"');
    expect(res.body).toContain('id="competences"');
    // La fiche de personnage : niveau de chaque compétence sur une jauge de 10 crans.
    expect(res.body).toContain("Niv. 19");
    expect(res.body.match(/<i class="on"><\/i>/g)?.length).toBeGreaterThan(0);
  });

  it("le pied de page renvoie vers le dépôt GitHub du site et vers LinkedIn", async () => {
    const res = await app.inject({ method: "GET", url: "/" });
    const footer = res.body.slice(res.body.indexOf('<footer class="site-footer">'));
    expect(footer).toContain('href="https://github.com/Myrn-lua/portfolio"');
    expect(footer).toContain('href="https://www.linkedin.com/in/guillaume-mendez-dev/"');
  });

  it("présente Coup de Main (site et application) et l'application Vimaax, avec leurs captures", async () => {
    const res = await app.inject({ method: "GET", url: "/realisations" });
    for (const slug of ["coup-de-main", "coup-de-main-app", "vimaax-app"]) {
      expect(res.body).toContain(`id="projet-${slug}"`);
      expect(res.body).toContain(`/images/projects/${slug}.webp`);
      const image = await app.inject({ method: "GET", url: `/images/projects/${slug}.webp` });
      expect(image.statusCode).toBe(200);
    }
  });

  it("l'en-tête a un bouton menu (téléphone) relié à la liste des pages", async () => {
    for (const url of ["/", "/realisations", "/studio", "/mentions-legales"]) {
      const res = await app.inject({ method: "GET", url });
      expect(res.body).toContain('<div class="nav-links" id="nav-links">');
      expect(res.body).toContain('aria-controls="nav-links"');
      expect(res.body).toContain('aria-expanded="false"');
    }
  });

  it("donne à Google les informations de référencement (JSON-LD, Open Graph)", async () => {
    const res = await app.inject({ method: "GET", url: "/" });
    expect(res.body).toContain('<meta property="og:image" content="https://exemple.test/images/og-image.png">');
    const json = res.body.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
    const data = JSON.parse(json ?? "{}") as { "@graph": { "@type": string; name: string; alternateName?: string[] }[] };
    const types = data["@graph"].map((item) => item["@type"]);
    expect(types).toEqual(expect.arrayContaining(["Person", "ProfessionalService", "WebSite"]));
    const business = data["@graph"].find((item) => item["@type"] === "ProfessionalService");
    expect(business?.name).toBe("Colore Studio");
    expect(business?.alternateName).toContain("Co-Lore Studio");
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
    expect(robots.body).toContain("Disallow: /api/");
    const sitemap = await app.inject({ method: "GET", url: "/sitemap.xml" });
    expect(sitemap.body).toContain("<loc>https://exemple.test/</loc>");
    expect(sitemap.body).toContain("<loc>https://exemple.test/realisations</loc>");
    expect(sitemap.body).toContain("<loc>https://exemple.test/studio</loc>");
    // Les mentions légales sont « noindex » : elles ne doivent pas être dans le sitemap.
    expect(sitemap.body).not.toContain("mentions-legales");
    const manifest = await app.inject({ method: "GET", url: "/site.webmanifest" });
    expect(manifest.json().icons).toHaveLength(2);
  });

  it("renvoie une page 404 HTML, ou du JSON pour l'API", async () => {
    const page = await app.inject({ method: "GET", url: "/nexiste-pas" });
    expect(page.statusCode).toBe(404);
    expect(page.body).toContain("Page introuvable");
    // La page 404 est jouable : un casse-briques (public/js/breakout.js).
    expect(page.body).toContain('<canvas id="breakout"');
    expect(page.body).toMatch(/<script src="\/js\/breakout\.js\?v=[^"]+" defer><\/script>/);
    expect(page.body).toContain('<meta name="robots" content="noindex">');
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
