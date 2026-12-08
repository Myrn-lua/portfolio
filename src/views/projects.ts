/**
 * projects.ts — La carte d'un projet, utilisée sur l'accueil ET sur la page « Réalisations ».
 *
 * Un seul endroit pour le HTML d'une carte : si on change son apparence, les deux pages suivent.
 */
import type { Project } from "../content/profile.js";
import { html, type SafeHtml } from "./html.js";
import { icon, type IconName } from "./icons.js";

/** Classe CSS de chaque statut (pas d'accent ni d'espace dans un nom de classe). */
const STATUS_CLASS: Record<Project["status"], string> = { "en ligne": "online", "en cours": "wip", "démo": "demo" };

/** Icône de chaque catégorie de projet. */
const CATEGORY_ICON: Record<Project["category"], IconName> = { web: "globe", mobile: "phone", "jeu vidéo": "gamepad" };

/**
 * Carte d'un projet : capture d'écran (ou bandeau coloré s'il n'y en a pas) puis le détail.
 * loading="lazy" : le navigateur ne charge l'image que lorsqu'elle approche de l'écran.
 * width/height : réservent la place de l'image, pour que la page ne « saute » pas au chargement.
 *
 * @param headingLevel niveau du titre de la carte : 3 sur l'accueil (sous le h2 de la section),
 *                     2 sur la page Réalisations (directement sous le h1). Google aime les titres bien hiérarchisés.
 */
export function projectCard(p: Project, headingLevel: 2 | 3 = 3): SafeHtml {
  const title = headingLevel === 2
    ? html`<h2 class="visually-hidden">${p.name}</h2>`
    : html`<h3 class="visually-hidden">${p.name}</h3>`;
  return html`
    <article class="card project reveal" id="projet-${p.slug}">
      <div class="project-cover cover-${p.slug}${p.image ? " has-image" : ""}" aria-hidden="true">
        ${p.image && html`<img src="${p.image}" alt="" width="800" height="450" loading="lazy" decoding="async">`}
        <span class="cover-icon">${icon(CATEGORY_ICON[p.category], 28)}</span>
        <span class="cover-name">${p.name}</span>
      </div>
      <div class="project-body">
        <div class="project-head">
          <p class="project-category">${p.category}</p>
          <span class="badge badge-${STATUS_CLASS[p.status]}">${p.status}</span>
        </div>
        <!-- Le nom est déjà affiché dans le bandeau : ce titre sert aux lecteurs d'écran et à Google -->
        ${title}
        <p>${p.summary}</p>
        <ul class="checks">${p.highlights.map((h) => html`<li>${icon("check", 16)}<span>${h}</span></li>`)}</ul>
        <p class="stack">${p.stack.map((s) => html`<span class="tag tag-small">${s}</span>`)}</p>
        ${p.url
          ? html`<a class="project-link" href="${p.url}" target="_blank" rel="noopener">${p.linkLabel ?? "Voir le projet"} ${icon("arrow", 16)}</a>`
          : p.linkLabel && html`<span class="project-link project-link-soon">${p.linkLabel}</span>`}
      </div>
    </article>`;
}

/** Données structurées d'un projet pour Google (schema.org). */
export function projectJsonLd(p: Project, siteUrl: string): object {
  const isApp = p.category !== "web";
  return {
    "@type": isApp ? "SoftwareApplication" : "WebSite",
    name: p.name,
    description: p.summary,
    ...(p.url ? { url: p.url } : { url: `${siteUrl}/realisations#projet-${p.slug}` }),
    ...(p.image ? { image: `${siteUrl}${p.image}` } : {}),
    ...(isApp
      ? { applicationCategory: p.category === "jeu vidéo" ? "GameApplication" : "HealthApplication", operatingSystem: p.category === "jeu vidéo" ? "Windows" : "Android, iOS" }
      : {}),
    keywords: p.stack.join(", "),
    creator: { "@id": `${siteUrl}/#person` },
  };
}
