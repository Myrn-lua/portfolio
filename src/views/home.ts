/**
 * home.ts — La page d'accueil, générée par le serveur à chaque requête GET /.
 *
 * Le contenu vient de src/content/profile.ts. Avantage du rendu côté serveur :
 * le HTML complet arrive directement dans le navigateur (bon pour Google et pour la vitesse),
 * et le JavaScript (public/js/main.js) ne sert qu'aux parties interactives (formulaire, chatbot).
 */
import { profile, projects, skills, type Project } from "../content/profile.js";
import { html, SafeHtml } from "./html.js";

export type HomeOptions = {
  siteUrl: string;
  /** Affiche ou non le bouton du chatbot (dépend de la présence d'une clé API). */
  chatEnabled: boolean;
};

/** Classe CSS de chaque statut (pas d'accent ni d'espace dans un nom de classe). */
const STATUS_CLASS: Record<Project["status"], string> = { "en ligne": "online", "en cours": "wip", "démo": "demo" };

/** Carte d'un projet dans la section Réalisations. */
function projectCard(p: Project): SafeHtml {
  return html`
    <article class="card project" id="projet-${p.slug}">
      <div class="project-head">
        <h3>${p.name}</h3>
        <span class="badge badge-${STATUS_CLASS[p.status]}">${p.status}</span>
      </div>
      <p class="project-category">${p.category}</p>
      <p>${p.summary}</p>
      <ul>${p.highlights.map((h) => html`<li>${h}</li>`)}</ul>
      <p class="stack">${p.stack.map((s) => html`<span class="tag">${s}</span>`)}</p>
      ${p.url && html`<a class="project-link" href="${p.url}" target="_blank" rel="noopener">Voir le projet →</a>`}
    </article>`;
}

/** Fenêtre du chatbot (cachée au départ, ouverte par le bouton). */
function chatWidget(): SafeHtml {
  return html`
    <button class="chat-toggle" type="button" aria-expanded="false" aria-controls="chat-panel">
      Une question ? Demandez à mon assistant IA
    </button>
    <section class="chat-panel" id="chat-panel" hidden aria-label="Assistant IA">
      <header class="chat-header">
        <strong>Assistant IA</strong>
        <button class="chat-close" type="button" aria-label="Fermer l'assistant">×</button>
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

/** Page complète. */
export function renderHome({ siteUrl, chatEnabled }: HomeOptions): string {
  const years = new Date().getFullYear() - profile.since;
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
  <link rel="canonical" href="${siteUrl}/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${profile.name} – ${profile.title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${siteUrl}/">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/css/style.css">
  <script type="application/ld+json">${new SafeHtml(jsonLd)}</script>
  <script src="/js/main.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#contenu">Aller au contenu</a>
  <header class="site-header">
    <div class="container header-inner">
      <a class="logo" href="/">${profile.name}<span>${profile.company}</span></a>
      <nav aria-label="Navigation principale">
        <a href="#competences">Compétences</a>
        <a href="#realisations">Réalisations</a>
        <a href="#contact" class="nav-cta">Me contacter</a>
      </nav>
    </div>
  </header>

  <main id="contenu">
    <section class="hero">
      <div class="container">
        <p class="eyebrow">${profile.title} · ${profile.location}</p>
        <h1>Des applications web et mobiles<br>solides, de l'API à la mise en ligne.</h1>
        <p class="lead">${profile.intro}</p>
        <ul class="facts">
          <li><strong>${years} ans</strong> en freelance</li>
          <li><strong>${projects.length}</strong> projets présentés</li>
          <li><strong>Node.js · Python · Flutter</strong></li>
        </ul>
        <div class="hero-actions">
          <a class="button" href="#contact">Parlons de votre projet</a>
          <a class="button button-ghost" href="#realisations">Voir mes réalisations</a>
        </div>
      </div>
    </section>

    <section id="competences" class="section">
      <div class="container">
        <h2>Compétences</h2>
        <p class="section-intro">${profile.workStyle}</p>
        <div class="grid skills">
          ${skills.map(
            (s) => html`
            <div class="card">
              <h3>${s.domain}</h3>
              <p class="stack">${s.items.map((item) => html`<span class="tag">${item}</span>`)}</p>
            </div>`,
          )}
        </div>
      </div>
    </section>

    <section id="realisations" class="section section-alt">
      <div class="container">
        <h2>Réalisations</h2>
        <div class="grid projects">${projects.map(projectCard)}</div>
      </div>
    </section>

    <section id="contact" class="section">
      <div class="container contact">
        <div>
          <h2>Contact</h2>
          <p>Un projet, une mission, une question ? Écrivez-moi : je réponds sous 48 h.</p>
          <p class="links">
            <a href="${profile.links.malt}" target="_blank" rel="noopener">Profil Malt</a>
            <a href="${profile.links.github}" target="_blank" rel="noopener">GitHub</a>
          </p>
        </div>
        <form class="card contact-form" novalidate>
          <div class="field">
            <label for="name">Nom</label>
            <input id="name" name="name" autocomplete="name" required maxlength="100">
          </div>
          <div class="field">
            <label for="email">Email</label>
            <input id="email" name="email" type="email" autocomplete="email" required maxlength="200">
          </div>
          <div class="field">
            <label for="subject">Sujet <span class="optional">(facultatif)</span></label>
            <input id="subject" name="subject" maxlength="150">
          </div>
          <div class="field">
            <label for="message">Message</label>
            <textarea id="message" name="message" rows="6" required minlength="10" maxlength="5000"></textarea>
          </div>
          <!-- Champ « piège à robots » : invisible pour un humain. S'il est rempli, c'est un spam. -->
          <div class="hp" aria-hidden="true">
            <label for="website">Ne pas remplir</label>
            <input id="website" name="website" tabindex="-1" autocomplete="off">
          </div>
          <button class="button" type="submit">Envoyer le message</button>
          <p class="form-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container">
      <p>© ${new Date().getFullYear()} ${profile.name} – ${profile.company}. Site développé en Node.js / TypeScript.</p>
    </div>
  </footer>

  ${chatEnabled && chatWidget()}
</body>
</html>`;

  return page.value;
}
