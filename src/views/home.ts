/**
 * home.ts — La page d'accueil, générée par le serveur à chaque requête GET /.
 *
 * Le contenu vient de src/content/profile.ts. Avantage du rendu côté serveur :
 * le HTML complet arrive directement dans le navigateur (bon pour Google et pour la vitesse),
 * et le JavaScript (public/js/main.js) ne sert qu'aux parties interactives :
 * fenêtre de contact, chatbot et petites animations.
 *
 * La page est découpée en petites fonctions, une par section : plus facile à lire et à modifier.
 * Les parties communes à toutes les pages (en-tête, pied de page, fenêtres) sont dans layout.ts.
 */
import { processSteps, profile, projects, skills, type Project } from "../content/profile.js";
import { html, type SafeHtml } from "./html.js";
import { icon, type IconName } from "./icons.js";
import { contactButton, renderPage } from "./layout.js";

export type HomeOptions = {
  siteUrl: string;
  /** Affiche ou non le bouton du chatbot (dépend de la présence d'une clé API). */
  chatEnabled: boolean;
};

/** Classe CSS de chaque statut (pas d'accent ni d'espace dans un nom de classe). */
const STATUS_CLASS: Record<Project["status"], string> = { "en ligne": "online", "en cours": "wip", "démo": "demo" };

/** Icône de chaque catégorie de projet. */
const CATEGORY_ICON: Record<Project["category"], IconName> = { web: "globe", mobile: "phone", "jeu vidéo": "gamepad" };

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

/**
 * Haut de page : texte à gauche, « fenêtre de code » à droite.
 * La fenêtre de code montre un vrai appel à l'API de ce site : ça illustre le métier en un coup d'œil.
 */
function hero(): SafeHtml {
  const years = new Date().getFullYear() - profile.since;
  return html`
  <section class="hero">
    <div class="hero-bg" aria-hidden="true"></div>
    <div class="container hero-inner">
      <div class="hero-text">
        <p class="availability"><span class="dot" aria-hidden="true"></span> Disponible pour de nouvelles missions</p>
        <h1>Développeur <span class="gradient-text">full-stack</span> : API, web et mobile.</h1>
        <p class="lead">${profile.intro}</p>
        <div class="hero-actions">
          ${contactButton("Parlons de votre projet")}
          <a class="button button-ghost" href="#realisations">Voir mes réalisations</a>
        </div>
        <ul class="facts">
          <li><strong>${years} ans</strong><span>en freelance</span></li>
          <li><strong>${projects.length}</strong><span>projets présentés</span></li>
          <li><strong>3</strong><span>stacks : Node, Python, Flutter</span></li>
        </ul>
      </div>

      <figure class="code-window" aria-label="Exemple d'appel à l'API de ce site">
        <div class="code-bar"><span></span><span></span><span></span><em>api.http</em></div>
        <pre><code><span class="c-method">POST</span> <span class="c-url">/api/contact</span>
<span class="c-key">Content-Type</span>: application/json

{
  <span class="c-key">"name"</span>: <span class="c-str">"Votre entreprise"</span>,
  <span class="c-key">"message"</span>: <span class="c-str">"Un projet à lancer ?"</span>
}

<span class="c-comment"># Réponse</span>
<span class="c-ok">HTTP/1.1 201 Created</span>
{ <span class="c-key">"ok"</span>: <span class="c-bool">true</span> }</code></pre>
        <figcaption>Node.js · TypeScript · Fastify · Zod</figcaption>
      </figure>
    </div>
  </section>`;
}

function skillsSection(): SafeHtml {
  return html`
  <section id="competences" class="section">
    <div class="container">
      <div class="section-head reveal">
        <p class="kicker">Compétences</p>
        <h2>Du back-end au store, une seule personne</h2>
        <p class="section-intro">${profile.workStyle}</p>
      </div>
      <div class="grid skills">
        ${skills.map(
          (s) => html`
          <div class="card skill reveal">
            <div class="skill-icon">${icon(s.icon)}</div>
            <h3>${s.domain}</h3>
            <p class="stack">${s.items.map((item) => html`<span class="tag">${item}</span>`)}</p>
          </div>`,
        )}
      </div>
    </div>
  </section>`;
}

/**
 * Carte d'un projet : capture d'écran (ou bandeau coloré s'il n'y en a pas) puis le détail.
 * loading="lazy" : le navigateur ne charge l'image que lorsqu'elle approche de l'écran.
 * width/height : réservent la place de l'image, pour que la page ne « saute » pas au chargement.
 */
function projectCard(p: Project): SafeHtml {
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
        <h3 class="visually-hidden">${p.name}</h3>
        <p>${p.summary}</p>
        <ul class="checks">${p.highlights.map((h) => html`<li>${icon("check", 16)}<span>${h}</span></li>`)}</ul>
        <p class="stack">${p.stack.map((s) => html`<span class="tag tag-small">${s}</span>`)}</p>
        ${p.url && html`<a class="project-link" href="${p.url}" target="_blank" rel="noopener">Voir le projet ${icon("arrow", 16)}</a>`}
      </div>
    </article>`;
}

function projectsSection(): SafeHtml {
  return html`
  <section id="realisations" class="section section-alt">
    <div class="container">
      <div class="section-head reveal">
        <p class="kicker">Réalisations</p>
        <h2>Quelques projets livrés ou en cours</h2>
      </div>
      <div class="grid projects">${projects.map(projectCard)}</div>
    </div>
  </section>`;
}

function processSection(): SafeHtml {
  return html`
  <section id="methode" class="section">
    <div class="container">
      <div class="section-head reveal">
        <p class="kicker">Méthode</p>
        <h2>Comment on travaille ensemble</h2>
      </div>
      <ol class="steps">
        ${processSteps.map(
          (step, i) => html`
          <li class="step reveal">
            <span class="step-number">${String(i + 1).padStart(2, "0")}</span>
            <h3>${step.title}</h3>
            <p>${step.text}</p>
          </li>`,
        )}
      </ol>
    </div>
  </section>`;
}

/** Bandeau de contact en bas de page (le formulaire lui-même est dans la fenêtre). */
function contactSection(): SafeHtml {
  return html`
  <section id="contact" class="section cta">
    <div class="container cta-inner reveal">
      <div>
        <h2>Un projet, une mission, une question ?</h2>
        <p>Écrivez-moi en quelques lignes : je vous réponds sous 48 h.</p>
      </div>
      <div class="cta-actions">
        ${contactButton("Me contacter", "button button-light")}
        <a class="button button-outline-light" href="${profile.links.malt}" target="_blank" rel="noopener">Profil Malt</a>
      </div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Page complète                                                       */
/* ------------------------------------------------------------------ */

export function renderHome({ siteUrl, chatEnabled }: HomeOptions): string {
  // Données structurées pour Google (schema.org) : nom, métier, liens.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.title,
    worksFor: { "@type": "Organization", name: profile.company },
    address: { "@type": "PostalAddress", addressLocality: "Montpellier", addressCountry: "FR" },
    url: siteUrl,
    sameAs: Object.values(profile.links),
  };

  return renderPage({
    title: `${profile.name} – ${profile.title} | ${profile.company}`,
    description: `${profile.name}, ${profile.title} à Montpellier : API REST Node.js et Python, applications web et mobiles, intégrations et IA.`,
    siteUrl,
    path: "/",
    chatEnabled,
    jsonLd,
    content: html`
    ${hero()}
    ${skillsSection()}
    ${projectsSection()}
    ${processSection()}
    ${contactSection()}`,
  });
}
