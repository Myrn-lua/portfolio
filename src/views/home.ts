/**
 * home.ts — La page d'accueil, générée par le serveur à chaque requête GET /.
 *
 * Le contenu vient de src/content/profile.ts. Avantage du rendu côté serveur :
 * le HTML complet arrive directement dans le navigateur (bon pour Google et pour la vitesse),
 * et le JavaScript (public/js/main.js) ne sert qu'aux parties interactives :
 * fenêtre de contact, chatbot et petites animations.
 *
 * La page est découpée en petites fonctions, une par section : plus facile à lire et à modifier.
 */
import { processSteps, profile, projects, skills, type Project } from "../content/profile.js";
import { html, SafeHtml } from "./html.js";
import { icon, type IconName } from "./icons.js";

export type HomeOptions = {
  siteUrl: string;
  /** Affiche ou non le bouton du chatbot (dépend de la présence d'une clé API). */
  chatEnabled: boolean;
};

/** Classe CSS de chaque statut (pas d'accent ni d'espace dans un nom de classe). */
const STATUS_CLASS: Record<Project["status"], string> = { "en ligne": "online", "en cours": "wip", "démo": "demo" };

/** Icône de chaque catégorie de projet. */
const CATEGORY_ICON: Record<Project["category"], IconName> = { web: "globe", mobile: "phone", "jeu vidéo": "gamepad" };

/** Bouton qui ouvre la fenêtre de contact (géré par public/js/main.js grâce à data-open-contact). */
function contactButton(label: string, className = "button"): SafeHtml {
  return html`<a class="${className}" href="#contact" data-open-contact aria-haspopup="dialog">${label}</a>`;
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

/** En-tête collant en haut de la page. */
function header(): SafeHtml {
  return html`
  <header class="site-header">
    <div class="container header-inner">
      <a class="logo" href="/" aria-label="${profile.name}, retour en haut">
        <span class="logo-mark">GM</span>
        <span class="logo-text">${profile.name}<small>${profile.company}</small></span>
      </a>
      <nav aria-label="Navigation principale">
        <a href="#competences">Compétences</a>
        <a href="#realisations">Réalisations</a>
        <a href="#methode">Méthode</a>
        ${contactButton("Me contacter", "button button-small")}
      </nav>
    </div>
  </header>`;
}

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

function footer(): SafeHtml {
  return html`
  <footer class="site-footer">
    <div class="container footer-inner">
      <p>© ${new Date().getFullYear()} ${profile.name} – ${profile.company}. Site développé en Node.js / TypeScript.</p>
      <p class="footer-links">
        <a href="${profile.links.github}" target="_blank" rel="noopener">${icon("github", 18)} GitHub</a>
        <a href="${profile.links.malt}" target="_blank" rel="noopener">Malt</a>
      </p>
    </div>
  </footer>`;
}

/* ------------------------------------------------------------------ */
/* Page complète                                                       */
/* ------------------------------------------------------------------ */

export function renderHome({ siteUrl, chatEnabled }: HomeOptions): string {
  const description = `${profile.name}, ${profile.title} à Montpellier : API REST Node.js et Python, applications web et mobiles, intégrations et IA.`;

  // Données structurées pour Google (schema.org) : nom, métier, liens.
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.title,
    worksFor: { "@type": "Organization", name: profile.company },
    address: { "@type": "PostalAddress", addressLocality: "Montpellier", addressCountry: "FR" },
    url: siteUrl,
    sameAs: Object.values(profile.links),
  }).replace(/</g, "\\u003c"); // empêche de fermer la balise <script> depuis les données

  const page = html`<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${profile.name} – ${profile.title} | ${profile.company}</title>
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#2f5bd3">
  <link rel="canonical" href="${siteUrl}/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${profile.name} – ${profile.title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${siteUrl}/">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <!-- On précharge la police principale pour éviter un « saut » du texte à l'affichage -->
  <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/style.css">
  <script type="application/ld+json">${new SafeHtml(jsonLd)}</script>
  <script src="/js/main.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#contenu">Aller au contenu</a>
  ${header()}
  <main id="contenu">
    ${hero()}
    ${skillsSection()}
    ${projectsSection()}
    ${processSection()}
    ${contactSection()}
  </main>
  ${footer()}
  ${contactDialog()}
  ${chatEnabled && chatWidget()}
  <div class="toast" role="status" aria-live="polite" hidden></div>
</body>
</html>`;

  return page.value;
}
