/**
 * home.ts — La page d'accueil, générée par le serveur à chaque requête GET /.
 *
 * Thème « Co-Lore » : l'accueil montre les deux faces du métier.
 * À gauche le développeur full-stack (sites, API, applications), à droite le studio de jeux.
 * Puis : la fiche de personnage (compétences), le tableau des quêtes (projets),
 * le chemin de la quête (méthode) et le bandeau de contact.
 *
 * Les textes viennent de src/content/profile.ts et src/content/colore.ts.
 * Les parties communes (en-tête, pied de page, fenêtres) sont dans layout.ts.
 */
import { chapters, inventory, rarityTone, sheetSkills, sheetStats, talents, type Tone } from "../content/colore.js";
import { processSteps, profile, projects } from "../content/profile.js";
import { browserWindow, brandTitle, contactSection, kicker, marquee, phoneFrame } from "./colore-ui.js";
import { html, type SafeHtml } from "./html.js";
import { icon } from "./icons.js";
import { contactButton, logoMark, renderPage, siteJsonLd } from "./layout.js";
import { projectCard } from "./projects.js";

/** Nombre maximum de projets sur l'accueil ; les autres sont sur la page /realisations. */
const HOME_PROJECTS = 6;

export type HomeOptions = {
  siteUrl: string;
  /** Affiche ou non le bouton du chatbot (dépend de la présence d'une clé API). */
  chatEnabled: boolean;
};

/** Années d'expérience en freelance. */
const years = (): number => new Date().getFullYear() - profile.since;

/* ------------------------------------------------------------------ */
/* Haut de page : les deux mondes                                      */
/* ------------------------------------------------------------------ */

function hero(): SafeHtml {
  return html`
  <section class="hero-dual">
    <div class="dual-bg dual-bg-dev" aria-hidden="true"></div>
    <div class="dual-bg dual-bg-game" aria-hidden="true">
      <img src="/images/colore/moongrave-keyart.webp" alt="" width="1600" height="748" fetchpriority="high">
    </div>
    <div class="dual-seam" aria-hidden="true"></div>

    <div class="container hero-dual-inner">
      <div class="hero-visuals" aria-hidden="true">
        <div class="hv hv-dev">
          <span class="mode-chip t-teal">&lt;/&gt; Mode dev</span>
          ${browserWindow("/images/colore/vimaax-accueil.webp", "Vimaax · coach IA", "hv-browser", true)}
          <pre class="code-card"><code><span class="k">const</span> colore = {
  co: [<span class="s">"couleur"</span>, <span class="s">"communication"</span>, <span class="s">"coopération"</span>],
  lore: <span class="s">"l'histoire qu'on raconte"</span>,
};</code></pre>
        </div>
        <div class="hv hv-game">
          <span class="mode-chip t-red">▶ Mode jeu</span>
          <img class="hv-logo" src="/images/colore/moongrave-logo.webp" alt="" width="720" height="360">
          ${phoneFrame("/images/colore/umbravel-combat.webp", "hv-phone", true)}
        </div>
      </div>

      ${brandTitle(`${profile.name} – `, " : développeur full-stack et studio de jeux vidéo à Montpellier")}
      <p class="tagline">co comme couleur, communication, coopération · lore comme l'histoire qu'on raconte.</p>

      <div class="hero-columns">
        <div class="hero-col t-teal">
          <p class="col-kicker">&lt;/&gt; Côté dev</p>
          <p class="col-title">Développeur full-stack</p>
          <p>Sites web, API et applications mobiles pour vos projets, de l'idée à la mise en ligne. Freelance à Montpellier depuis ${profile.since}.</p>
          ${contactButton("Parlons de votre projet", "button button-gold")}
        </div>
        <div class="hero-col t-red">
          <p class="col-kicker">▶ Côté jeu</p>
          <p class="col-title">Studio de jeux indé</p>
          <p>Avec Colore Studio, je crée mes propres jeux : Moongrave sur Steam, Umbravel bientôt sur Google Play.</p>
          <a class="button button-red" href="/studio">Entrer au studio ${icon("arrow", 16)}</a>
        </div>
      </div>
    </div>
  </section>
  ${marquee()}`;
}

/* ------------------------------------------------------------------ */
/* Deux mondes, un seul artisan                                        */
/* ------------------------------------------------------------------ */

type DualItem = { title: string; text: string };

function dualPanel(opts: {
  tone: Tone; kick: string; title: string; items: DualItem[]; stats: [string, string][];
  visual: SafeHtml; action: SafeHtml;
}): SafeHtml {
  return html`
  <article class="dual-panel t-${opts.tone} reveal">
    <div class="dual-visual" aria-hidden="true">${opts.visual}</div>
    <p class="col-kicker">${opts.kick}</p>
    <h3>${opts.title}</h3>
    <ul class="dual-list">
      ${opts.items.map((i) => html`<li><span class="dual-gem" aria-hidden="true">✦</span><div><strong>${i.title}</strong><span>${i.text}</span></div></li>`)}
    </ul>
    <dl class="dual-stats">
      ${opts.stats.map(([value, label]) => html`<div><dt>${value}</dt><dd>${label}</dd></div>`)}
    </dl>
    ${opts.action}
  </article>`;
}

function dualSection(): SafeHtml {
  return html`
  <section class="section dual-section">
    <div class="container">
      <div class="section-head reveal">
        ${kicker("Deux mondes · un seul artisan")}
        <h2>Le code d'un côté, les histoires de l'autre.</h2>
      </div>
      <div class="dual-grid">
        ${dualPanel({
          tone: "teal",
          kick: "</> Côté dev · missions clients",
          title: "Développeur full-stack",
          items: [
            { title: "Sites web", text: "Rapides, responsives et bien référencés." },
            { title: "E-commerce & web apps", text: "Catalogue, panier, paiement Stripe, comptes et back-office." },
            { title: "API REST", text: "Documentées et testées, en Node.js ou Python." },
            { title: "Applications mobiles", text: "Flutter, pour iOS et Android, jusqu'aux stores." },
          ],
          stats: [[`${years()} ans`, "en freelance"], [String(projects.length), "projets"], ["3", "stacks"]],
          visual: html`<img src="/images/projects/coup-de-main.webp" alt="" width="800" height="450" loading="lazy"><img class="dv-2" src="/images/projects/vimaax-app.webp" alt="" width="800" height="450" loading="lazy">`,
          action: html`<a class="button button-gold" href="/realisations">Voir les réalisations ${icon("arrow", 16)}</a>`,
        })}
        <div class="dual-crest" aria-hidden="true">${logoMark(56)}</div>
        ${dualPanel({
          tone: "red",
          kick: "▶ Côté jeu · Colore Studio",
          title: "Studio de jeux indé",
          items: [
            { title: "Moongrave", text: "Tower defense roguelite sur PC, publié sur Steam." },
            { title: "Umbravel", text: "Idle RPG mobile, bientôt sur Google Play." },
            { title: "Intégrations Google Play", text: "Achat in-app (Play Billing), sauvegarde dans le cloud (Play Jeux), pubs AdMob." },
            { title: "Fait maison", text: "Gameplay, interface, sauvegarde et intégration Steam sous Godot." },
          ],
          stats: [["2", "jeux"], ["Steam", "+ Google Play"], ["Godot", "GDScript"]],
          visual: html`<img src="/images/colore/moongrave-1.webp" alt="" width="800" height="450" loading="lazy"><img class="dv-phone" src="/images/colore/umbravel-butin.webp" alt="" width="360" height="640" loading="lazy">`,
          action: html`<a class="button button-red" href="/studio">Entrer au Studio de jeux ${icon("arrow", 16)}</a>`,
        })}
      </div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Compétences : la fiche de personnage                                */
/* ------------------------------------------------------------------ */

/** Jauge de 10 crans pour un niveau sur 20. */
function pips(level: number): SafeHtml {
  const on = Math.round(level / 2);
  return html`<span class="pips" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => html`<i class="${i < on ? "on" : ""}"></i>`)}</span>`;
}

function skillsSection(): SafeHtml {
  return html`
  <section id="competences" class="section sheet-section">
    <div class="container">
      <div class="section-head reveal">
        ${kicker("Compétences · fiche de personnage")}
        <h2>Ma fiche de personnage.</h2>
        <p class="section-intro">Développeur full-stack et créateur de jeux : un seul interlocuteur, du back-end au store.</p>
      </div>

      <div class="sheet reveal">
        <span class="sheet-corner" aria-hidden="true">✦</span><span class="sheet-corner right" aria-hidden="true">✦</span>
        <header class="sheet-id">
          ${logoMark(72)}
          <div class="sheet-who">
            <p class="sheet-name">${profile.name}</p>
            <p class="sheet-class">Classe : artisan full-stack · Sous-classe : créateur de jeux</p>
            <dl class="sheet-attrs">
              <div><dt>Guilde</dt><dd>${profile.company}</dd></div>
              <div><dt>Depuis</dt><dd>${profile.since}</dd></div>
              <div><dt>Base</dt><dd>Montpellier</dd></div>
              <div><dt>Portée</dt><dd>50 km · télétravail</dd></div>
            </dl>
          </div>
          <div class="sheet-level">
            <p class="level-badge"><span>Niv.</span><strong>${years()}</strong></p>
            <span class="xp" aria-hidden="true"><i></i></span>
            <p class="xp-label">${years()} ans d'aventure · ${projects.length} quêtes</p>
          </div>
        </header>

        <div class="sheet-grid">
          <div class="sheet-box box-stats">
            <h3 class="box-title">Caractéristiques</h3>
            <ul class="stats">
              ${sheetStats.map((s) => html`<li class="stat t-${s.tone}"><span class="stat-code">${s.code}</span><strong>${s.value}</strong><span class="stat-label">${s.label}</span></li>`)}
            </ul>
          </div>

          <div class="sheet-box box-skills">
            <h3 class="box-title">Compétences</h3>
            <ul class="skill-list">
              ${sheetSkills.map((k) => html`
              <li class="skill-row t-${k.tone}${k.badge ? " featured" : ""}">
                <div class="skill-top">
                  <h4>${k.name}</h4>
                  ${k.badge && html`<span class="skill-badge">★ ${k.badge}</span>`}
                </div>
                <p class="level-band"><span>Niv. ${k.level}</span>${pips(k.level)}</p>
                <p class="skill-text">${k.text}</p>
              </li>`)}
            </ul>
          </div>

          <div class="sheet-box box-talents">
            <h3 class="box-title">Talents de classe</h3>
            ${talents.map((t) => html`
            <div class="talent t-${t.tone}">
              <h4><span aria-hidden="true">${t.rune}</span> ${t.title}</h4>
              <ul>${t.items.map((i) => html`<li>${i}</li>`)}</ul>
            </div>`)}
          </div>
        </div>

        <div class="sheet-box box-inventory">
          <h3 class="box-title">Inventaire · équipement</h3>
          <ul class="inventory">
            ${inventory.map((it) => html`<li class="item t-${rarityTone[it.rarity]}" title="${it.rarity}"><span class="gem" aria-hidden="true"></span><span>${it.name}</span></li>`)}
          </ul>
          <p class="legend">
            ${(["Légendaire", "Épique", "Rare", "Commun"] as const).map((r) => html`<span class="t-${rarityTone[r]}"><span class="gem" aria-hidden="true"></span>${r}</span>`)}
          </p>
        </div>
      </div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Projets : le tableau des quêtes                                     */
/* ------------------------------------------------------------------ */

function projectsSection(): SafeHtml {
  // Sur l'accueil : seulement les projets marqués « featured » (6 au maximum).
  const featured = projects.filter((p) => "featured" in p && p.featured).slice(0, HOME_PROJECTS);
  return html`
  <section id="realisations" class="section quests-section">
    <div class="container">
      <div class="section-head reveal">
        ${kicker("Réalisations · tableau des quêtes")}
        <h2>Le tableau des quêtes.</h2>
        <p class="section-intro">Des projets livrés pour des clients et des produits en cours, du site vitrine à l'application mobile.</p>
      </div>
      <div class="grid projects">${featured.map((p) => projectCard(p))}</div>
      <p class="projects-more reveal">
        <a class="button button-ghost" href="/realisations">Voir toutes les quêtes ${icon("arrow", 16)}</a>
      </p>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Méthode : le chemin de la quête                                     */
/* ------------------------------------------------------------------ */

function processSection(): SafeHtml {
  return html`
  <section id="methode" class="section method-section">
    <div class="container">
      <div class="section-head reveal">
        ${kicker("Méthode · le chemin de la quête")}
        <h2>Comment on travaille ensemble.</h2>
      </div>
      <ol class="quest-path">
        ${processSteps.map((step, i) => {
          const c = chapters[i] ?? chapters[0]!;
          return html`
          <li class="chapter t-${c.tone} reveal">
            <div class="chapter-head">
              <span class="chapter-medal">${c.num}</span>
              <span class="chapter-rune" aria-hidden="true">${c.rune}</span>
            </div>
            <p class="chapter-label">Chapitre ${c.num}</p>
            <h3>${step.title}</h3>
            <p>${step.text}</p>
            <p class="loot"><span>Butin</span>${c.loot}</p>
          </li>`;
        })}
      </ol>
      <p class="quest-done reveal">★ Quête accomplie : votre projet vit en ligne</p>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Page complète                                                       */
/* ------------------------------------------------------------------ */

export function renderHome({ siteUrl, chatEnabled }: HomeOptions): string {
  return renderPage({
    title: `${profile.name} – ${profile.title} | ${profile.company}`,
    description:
      `${profile.name} (${profile.company}), développeur full-stack freelance à Montpellier : ` +
      "sites et API en Python / Django et Node.js / TypeScript, applications mobiles Flutter, intégrations IA, et jeux vidéo sous Godot.",
    siteUrl,
    path: "/",
    chatEnabled,
    jsonLd: siteJsonLd(siteUrl),
    content: html`
    ${hero()}
    ${dualSection()}
    ${skillsSection()}
    ${projectsSection()}
    ${processSection()}
    ${contactSection()}`,
  });
}
