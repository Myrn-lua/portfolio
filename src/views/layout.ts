/**
 * layout.ts — Les parties communes à toutes les pages du site.
 *
 * - renderPage() : le « squelette » HTML (balise <head>, en-tête, pied de page, fenêtres) ;
 * - l'en-tête, le pied de page (avec le SIRET), la fenêtre de contact et le chatbot.
 *
 * Chaque page (home.ts, realisations.ts, legal.ts) fournit seulement son contenu principal à renderPage().
 *
 * Référencement (SEO) : chaque page a un titre, une description, une adresse « canonique »,
 * les balises Open Graph (aperçu quand le lien est partagé sur LinkedIn, WhatsApp...)
 * et des données structurées schema.org (siteJsonLd) qui disent à Google qui je suis.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { legal, profile, skills } from "../content/profile.js";
import { html, SafeHtml } from "./html.js";
import { icon } from "./icons.js";

export type PageOptions = {
  /** Titre de l'onglet et de Google. */
  title: string;
  /** Résumé affiché par Google sous le titre. */
  description: string;
  siteUrl: string;
  /** Chemin de la page (ex. "/mentions-legales"), pour l'adresse canonique. */
  path: string;
  chatEnabled: boolean;
  /** Le contenu de la balise <main>. */
  content: SafeHtml;
  /** Données structurées schema.org (facultatif). */
  jsonLd?: object;
  /** true = demande à Google de ne pas indexer la page (ex. mentions légales). */
  noindex?: boolean;
  /** Lien du menu à mettre en avant (la page en cours). */
  active?: NavKey;
  /** Scripts propres à la page, en plus de main.js (ex. le casse-briques de la page 404). */
  scripts?: string[];
};

/** Les liens du menu principal. */
type NavKey = "competences" | "realisations" | "studio" | "methode";
const NAV: { key: NavKey; href: string; label: string }[] = [
  { key: "competences", href: "/#competences", label: "Compétences" },
  { key: "realisations", href: "/realisations", label: "Réalisations" },
  { key: "studio", href: "/studio", label: "Studio de jeux" },
  { key: "methode", href: "/#methode", label: "Méthode" },
];

/**
 * Empreinte d'un fichier de public/ (8 caractères), ajoutée à son adresse : /css/style.css?v=3f2a91c0.
 * Quand le fichier change, l'adresse change : le navigateur télécharge la nouvelle version au lieu
 * de garder l'ancienne en cache. Calculée une seule fois, au démarrage du serveur.
 * (Ce fichier est dans src/views/ ou dist/views/ : public/ est deux dossiers plus haut.)
 */
function assetVersion(file: string): string {
  try {
    const content = readFileSync(new URL(`../../public/${file}`, import.meta.url));
    return createHash("sha256").update(content).digest("hex").slice(0, 8);
  } catch {
    return "dev"; // fichier introuvable : on garde une adresse valide
  }
}
const CSS_URL = `/css/style.css?v=${assetVersion("css/style.css")}`;
const JS_URL = `/js/main.js?v=${assetVersion("js/main.js")}`;

/** Adresse d'un script de public/js avec son empreinte (même principe que CSS_URL). */
export function scriptUrl(file: string): string {
  return `/js/${file}?v=${assetVersion(`js/${file}`)}`;
}

/**
 * Le logo : un blason « GM » doré, puis COLORE STUDIO.
 * CO et LORE ont chacun leur couleur : CO comme couleur, communication, coopération ;
 * LORE comme l'histoire qu'on raconte.
 */
export function logoMark(size = 44): SafeHtml {
  return html`<svg class="crest" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
    <defs><linearGradient id="crest-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD27A"/><stop offset=".55" stop-color="#F2B544"/><stop offset="1" stop-color="#E2364F"/></linearGradient></defs>
    <path d="M24 2 43 9v15c0 11-8 18-19 22C13 42 5 35 5 24V9z" fill="url(#crest-g)"/>
    <path d="M24 6 39 11.5V24c0 9-6.5 15-15 18.5C15.5 39 9 33 9 24V11.5z" fill="#2A1650" stroke="#FFD27A" stroke-opacity=".5"/>
    <text x="24" y="30" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="900" font-size="15" fill="#FFD27A">GM</text>
  </svg>`;
}

/**
 * Données structurées communes (schema.org, format JSON-LD) : la personne, l'entreprise et le site.
 * Google s'en sert pour relier « Guillaume Mendez », « Colore Studio » et les compétences au site.
 * Les « @id » permettent aux autres pages de faire référence à ces mêmes objets.
 */
export function siteJsonLd(siteUrl: string): object {
  const person = `${siteUrl}/#person`;
  const business = `${siteUrl}/#business`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": person,
        name: profile.name,
        givenName: "Guillaume",
        familyName: "Mendez",
        jobTitle: profile.title,
        description: profile.intro,
        url: `${siteUrl}/`,
        image: `${siteUrl}/images/og-image.png`,
        worksFor: { "@id": business },
        address: { "@type": "PostalAddress", addressLocality: "Montpellier", addressRegion: "Occitanie", addressCountry: "FR" },
        knowsAbout: skills.flatMap((s) => s.items),
        sameAs: [profile.links.linkedin, profile.links.malt, profile.links.githubProfile],
      },
      {
        "@type": "ProfessionalService",
        "@id": business,
        name: profile.company,
        alternateName: profile.companyAliases,
        description: `${profile.company} : développement de sites web, d'API et d'applications mobiles sur mesure, par ${profile.name}.`,
        url: `${siteUrl}/`,
        logo: `${siteUrl}/images/icon-512.png`,
        image: `${siteUrl}/images/og-image.png`,
        founder: { "@id": person },
        identifier: { "@type": "PropertyValue", propertyID: "SIRET", value: legal.siret.replace(/ /g, "") },
        address: { "@type": "PostalAddress", addressLocality: "Montpellier", addressRegion: "Occitanie", addressCountry: "FR" },
        areaServed: [{ "@type": "City", name: "Montpellier" }, { "@type": "Country", name: "France" }],
        knowsAbout: skills.flatMap((s) => s.items),
        sameAs: [profile.links.malt, profile.links.linkedin],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: `${profile.name} – ${profile.company}`,
        alternateName: [profile.company, ...profile.companyAliases],
        inLanguage: "fr-FR",
        publisher: { "@id": person },
      },
    ],
  };
}

/** Bouton qui ouvre la fenêtre de contact (géré par public/js/main.js grâce à data-open-contact). */
export function contactButton(label: string, className = "button"): SafeHtml {
  return html`<a class="${className}" href="#contact" data-open-contact aria-haspopup="dialog">${label}</a>`;
}

/** En-tête collant en haut de la page. */
function header(active?: NavKey): SafeHtml {
  return html`
  <header class="site-header">
    <div class="container header-inner">
      <a class="logo" href="/" aria-label="${profile.name} – ${profile.company}, retour à l'accueil">
        ${logoMark()}
        <span class="logo-text"><span class="logo-name"><b class="co">CO</b><b class="lore">LORE</b> STUDIO</span><small>couleur · communication · coopération</small></span>
      </a>
      <nav aria-label="Navigation principale">
        <div class="nav-links" id="nav-links">
          ${NAV.map((l) => html`<a href="${l.href}"${l.key === active ? new SafeHtml(' aria-current="page"') : ""}>${l.label}</a>`)}
        </div>
        ${contactButton("Me contacter", "button button-gold button-small")}
        <!-- Bouton « burger » : visible seulement sur téléphone, il ouvre la liste des pages (main.js) -->
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="nav-links" aria-label="Ouvrir le menu">
          <span class="menu-icon-open">${icon("menu", 22)}</span><span class="menu-icon-close">${icon("close", 22)}</span>
        </button>
      </nav>
    </div>
  </header>`;
}

function footer(): SafeHtml {
  return html`
  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        ${logoMark(36)}
        <div>
        <p>© ${new Date().getFullYear()} ${profile.name} – ${profile.company}. Site développé en Node.js / TypeScript.</p>
        <p class="legal-line">${legal.status} · SIRET ${legal.siret} · <a href="/mentions-legales">Mentions légales</a></p>
        </div>
      </div>
      <p class="footer-links">
        <a href="${profile.links.github}" target="_blank" rel="noopener">${icon("github", 18)} GitHub</a>
        <a href="${profile.links.linkedin}" target="_blank" rel="noopener">${icon("linkedin", 18)} LinkedIn</a>
        <a href="${profile.links.malt}" target="_blank" rel="noopener">Malt</a>
      </p>
    </div>
  </footer>`;
}

/**
 * La fenêtre de contact. On utilise l'élément HTML <dialog> : le navigateur gère lui-même
 * l'affichage par-dessus la page, la touche Échap et le focus clavier (accessibilité).
 */
function contactDialog(): SafeHtml {
  return html`
  <dialog class="modal" id="contact-dialog" aria-labelledby="contact-title">
    <div class="modal-content">
      <button class="modal-close" type="button" aria-label="Fermer la fenêtre">${icon("close", 20)}</button>
      <p class="kicker">Contact</p>
      <h2 id="contact-title">Parlons de votre projet</h2>
      <p class="modal-intro">Le besoin, le délai, le budget si vous l'avez : quelques lignes suffisent.</p>
      <form class="contact-form" novalidate>
        <div class="form-row">
          <div class="field">
            <label for="name">Nom</label>
            <input id="name" name="name" autocomplete="name" required maxlength="100">
          </div>
          <div class="field">
            <label for="email">Email</label>
            <input id="email" name="email" type="email" autocomplete="email" required maxlength="200">
          </div>
        </div>
        <div class="field">
          <label for="subject">Sujet <span class="optional">(facultatif)</span></label>
          <input id="subject" name="subject" maxlength="150">
        </div>
        <div class="field">
          <label for="message">Message</label>
          <textarea id="message" name="message" rows="5" required minlength="10" maxlength="5000"></textarea>
        </div>
        <!-- Champ « piège à robots » : invisible pour un humain. S'il est rempli, c'est un spam. -->
        <div class="hp" aria-hidden="true">
          <label for="website">Ne pas remplir</label>
          <input id="website" name="website" tabindex="-1" autocomplete="off">
        </div>
        <button class="button button-full" type="submit">${icon("mail", 18)} Envoyer le message</button>
        <p class="form-status" role="status" aria-live="polite"></p>
      </form>
    </div>
  </dialog>`;
}

/** Fenêtre du chatbot (cachée au départ, ouverte par le bouton rond). */
function chatWidget(): SafeHtml {
  return html`
  <button class="chat-toggle" type="button" aria-expanded="false" aria-controls="chat-panel">
    ${icon("bot", 22)}<span>Une question ? Demandez à mon assistant IA</span>
  </button>
  <section class="chat-panel" id="chat-panel" hidden aria-label="Assistant IA">
    <header class="chat-header">
      <span class="chat-avatar">${icon("bot", 18)}</span>
      <div><strong>Assistant IA</strong><small>Répond sur mon parcours et mes projets</small></div>
      <button class="chat-close" type="button" aria-label="Fermer l'assistant">${icon("close", 18)}</button>
    </header>
    <div class="chat-messages" aria-live="polite">
      <p class="chat-msg bot">Bonjour ! Posez-moi une question sur le parcours, les compétences ou les projets de ${profile.name}.</p>
    </div>
    <form class="chat-form">
      <label class="visually-hidden" for="chat-input">Votre question</label>
      <input id="chat-input" name="message" maxlength="500" autocomplete="off" required
             placeholder="Ex. : A-t-il déjà développé des API REST ?">
      <button type="submit">Envoyer</button>
    </form>
    <p class="chat-note">Réponses générées par IA (Claude), à vérifier. Ne partagez pas d'informations personnelles.</p>
  </section>`;
}

/** Construit une page HTML complète. */
export function renderPage(opts: PageOptions): string {
  const url = `${opts.siteUrl}${opts.path}`;
  // .replace : empêche de fermer la balise <script> depuis les données.
  const jsonLd = opts.jsonLd && JSON.stringify(opts.jsonLd).replace(/</g, "\\u003c");

  const page = html`<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${opts.title}</title>
  <meta name="description" content="${opts.description}">
  ${opts.noindex && html`<meta name="robots" content="noindex">`}
  <meta name="theme-color" content="#140B26">
  <link rel="canonical" href="${url}">
  <meta name="author" content="${profile.name}">
  <!-- Open Graph : l'aperçu (titre, texte, image) quand le lien est partagé sur LinkedIn, WhatsApp, Slack... -->
  <meta property="og:type" content="website">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:site_name" content="${profile.name} – ${profile.company}">
  <meta property="og:title" content="${opts.title}">
  <meta property="og:description" content="${opts.description}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${opts.siteUrl}/images/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${profile.name}, ${profile.title} – ${profile.company}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <!-- On précharge la police du texte et celle des titres pour éviter un « saut » du texte à l'affichage -->
  <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/cinzel.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${CSS_URL}">
  ${jsonLd && html`<script type="application/ld+json">${new SafeHtml(jsonLd)}</script>`}
  <script src="${JS_URL}" defer></script>
  ${(opts.scripts ?? []).map((src) => html`<script src="${src}" defer></script>`)}
</head>
<body>
  <a class="skip-link" href="#contenu">Aller au contenu</a>
  ${header(opts.active)}
  <main id="contenu">${opts.content}</main>
  ${footer()}
  ${contactDialog()}
  ${opts.chatEnabled && chatWidget()}
  <div class="toast" role="status" aria-live="polite" hidden></div>
</body>
</html>`;

  return page.value;
}
