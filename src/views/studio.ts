/**
 * studio.ts — La page « Studio de jeux » (/studio) : les jeux de Colore Studio.
 *
 * Moongrave (PC, Steam) et Umbravel (Android, bientôt sur Google Play).
 * Les textes viennent de src/content/colore.ts.
 */
import { games } from "../content/colore.js";
import { profile } from "../content/profile.js";
import { brandTitle, contactSection, kicker, marquee, phoneFrame } from "./colore-ui.js";
import { html, type SafeHtml } from "./html.js";
import { icon } from "./icons.js";
import { renderPage, siteJsonLd } from "./layout.js";

const mg = games.moongrave;
const ub = games.umbravel;

function hero(): SafeHtml {
  return html`
  <section class="studio-hero">
    <div class="studio-hero-bg" aria-hidden="true">
      <img src="/images/colore/moongrave-keyart.webp" alt="" width="1600" height="748" fetchpriority="high">
    </div>
    <div class="container studio-hero-inner">
      <nav class="breadcrumb" aria-label="Fil d'Ariane"><a href="/">Accueil</a> <span aria-hidden="true">/</span> Studio de jeux</nav>
      <p class="studio-badge"><span class="dot" aria-hidden="true"></span> Studio de jeux indépendant · Montpellier</p>
      ${brandTitle("Studio de jeux vidéo ", ` de ${profile.name} : Moongrave et Umbravel`)}
      <p class="tagline">co · lore — couleur, communication, coopération… et l'histoire qu'on raconte.</p>
      <p class="lead">Je crée mes propres jeux sous Godot, du premier prototype à la publication : Moongrave sur Steam, Umbravel bientôt sur Google Play.</p>
      <div class="hero-actions">
        <a class="button button-gold" href="#moongrave">Découvrir Moongrave</a>
        <a class="button button-ghost" href="#umbravel">Découvrir Umbravel</a>
      </div>
      <dl class="hud" aria-label="Le studio en chiffres">
        <div><dt>Jeux</dt><dd>2</dd></div>
        <div><dt>Plateformes</dt><dd>PC · Android</dd></div>
        <div><dt>Moteur</dt><dd>Godot</dd></div>
        <div><dt>Langues</dt><dd>FR · EN</dd></div>
      </dl>
    </div>
  </section>
  ${marquee(["Moongrave", "Umbravel", "Godot", "GDScript", "Steam", "Google Play", "Roguelite", "Idle RPG"], "red")}`;
}

function gamesSection(): SafeHtml {
  const card = (id: string, name: string, tagline: string, img: string, text: string, tone: string): SafeHtml => html`
    <a class="game-card t-${tone} reveal" href="#${id}">
      <span class="game-card-img"><img src="${img}" alt="" width="800" height="450" loading="lazy"></span>
      <span class="game-card-body">
        <span class="col-kicker">${tagline}</span>
        <strong>${name}</strong>
        <span>${text}</span>
      </span>
    </a>`;
  return html`
  <section class="section">
    <div class="container">
      <div class="section-head reveal">
        ${kicker("Le studio · ludothèque")}
        <h2>Deux jeux, faits maison.</h2>
        <p class="section-intro">Gameplay, interface, sauvegarde, traductions et publication : tout est fait au studio, sous Godot.</p>
      </div>
      <div class="games-grid">
        ${card("moongrave", mg.name, mg.tagline, "/images/colore/moongrave-2.webp", "Défendez le dernier cristal lunaire contre des hordes venues de toutes parts.", "gold")}
        ${card("umbravel", ub.name, ub.tagline, "/images/colore/umbravel-mondes.webp", "Gravissez une tour sans fin, amassez le butin et forgez votre héros.", "violet")}
      </div>
    </div>
  </section>`;
}

function features(list: readonly { title: string; text: string }[]): SafeHtml {
  return html`<ul class="feature-list">${list.map((f) => html`<li><span class="dual-gem" aria-hidden="true">✦</span><div><strong>${f.title}</strong><span>${f.text}</span></div></li>`)}</ul>`;
}

function moongraveSection(): SafeHtml {
  return html`
  <section id="moongrave" class="section game-section game-moongrave">
    <div class="container">
      <div class="game-head reveal">
        <img class="game-logo" src="/images/colore/moongrave-logo.webp" alt="Moongrave" width="720" height="360" loading="lazy">
        <div>
          ${kicker(`${mg.tagline} · Steam`)}
          <h2>Le dernier cristal.</h2>
          <p class="section-intro">${mg.story}</p>
        </div>
      </div>
      <div class="game-body">
        <a class="trailer reveal" href="${mg.url}" target="_blank" rel="noopener" aria-label="Voir Moongrave et sa bande-annonce sur Steam">
          <img src="/images/colore/moongrave-keyart.webp" alt="" width="1600" height="748" loading="lazy">
          <span class="play" aria-hidden="true">▶</span>
          <span class="trailer-label">Bande-annonce sur Steam</span>
        </a>
        <div class="reveal">
          ${features(mg.features)}
          <p class="stack">${mg.tags.map((t) => html`<span class="tag">${t}</span>`)}</p>
          <a class="button button-gold" href="${mg.url}" target="_blank" rel="noopener">Voir sur Steam ${icon("arrow", 16)}</a>
          <p class="credit">${mg.credit}</p>
        </div>
      </div>
      <div class="shots">
        ${[1, 2, 3].map((n) => html`<img class="reveal" src="/images/colore/moongrave-${n}.webp" alt="Capture d'écran de Moongrave ${n}" width="800" height="450" loading="lazy">`)}
      </div>
    </div>
  </section>`;
}

function umbravelSection(): SafeHtml {
  return html`
  <section id="umbravel" class="section game-section game-umbravel">
    <div class="container">
      <div class="game-head reveal">
        <img class="game-icon" src="/images/colore/umbravel-icone.webp" alt="" width="160" height="160" loading="lazy">
        <div>
          ${kicker(`${ub.tagline} · Google Play`)}
          <h2>Umbravel, la tour sans fin.</h2>
          <p class="section-intro">${ub.story}</p>
          <p class="soon-badge">▶ Bientôt sur Google Play</p>
        </div>
      </div>
      <div class="game-body">
        <div class="phones reveal" aria-hidden="true">
          ${phoneFrame("/images/colore/umbravel-butin.webp", "ph-left")}
          ${phoneFrame("/images/colore/umbravel-combat.webp", "ph-center")}
          ${phoneFrame("/images/colore/umbravel-mondes.webp", "ph-right")}
        </div>
        <div class="reveal">${features(ub.features)}</div>
      </div>

      <div class="under-hood reveal">
        <h3 class="box-title">Sous le capot · intégrations Google Play</h3>
        <ul class="hood-grid">
          ${ub.integrations.map((i) => html`<li><strong>${i.title}</strong><span>${i.text}</span></li>`)}
        </ul>
        <p class="stack">${ub.tags.map((t) => html`<span class="tag">${t}</span>`)}</p>
      </div>
    </div>
  </section>`;
}

export function renderStudio({ siteUrl, chatEnabled }: { siteUrl: string; chatEnabled: boolean }): string {
  const base = siteJsonLd(siteUrl) as { "@graph": object[] };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      ...base["@graph"],
      {
        "@type": "VideoGame", name: mg.name, url: mg.url, gamePlatform: "PC", genre: ["Tower defense", "Roguelite"],
        image: `${siteUrl}/images/colore/moongrave-keyart.webp`, publisher: { "@id": `${siteUrl}/#business` },
      },
      {
        "@type": "VideoGame", name: `${ub.name} Idle RPG`, gamePlatform: "Android", genre: ["Idle RPG"],
        image: `${siteUrl}/images/colore/umbravel-icone.webp`, publisher: { "@id": `${siteUrl}/#business` },
      },
    ],
  };
  return renderPage({
    title: `Studio de jeux vidéo – Moongrave et Umbravel | ${profile.company}`,
    description:
      `${profile.company}, le studio de jeux de ${profile.name} : Moongrave, tower defense roguelite publié sur Steam, ` +
      "et Umbravel, idle RPG mobile bientôt sur Google Play. Faits sous Godot.",
    siteUrl,
    path: "/studio",
    chatEnabled,
    jsonLd,
    active: "studio",
    content: html`
    ${hero()}
    ${gamesSection()}
    ${moongraveSection()}
    ${umbravelSection()}
    ${contactSection("Une idée de jeu, un projet à lancer ?")}`,
  });
}
