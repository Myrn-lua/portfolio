/**
 * not-found.ts — La page 404 : un petit casse-briques dont les briques dessinent « 404 ».
 *
 * Le jeu est dans public/js/breakout.js (souris, doigt ou flèches du clavier).
 * Sans JavaScript, l'écran reste affiché avec les liens pour repartir.
 */
import { html } from "./html.js";
import { renderPage, scriptUrl } from "./layout.js";

export function renderNotFound({ siteUrl, chatEnabled }: { siteUrl: string; chatEnabled: boolean }): string {
  return renderPage({
    title: "Page introuvable – Colore Studio",
    description: "Cette page n'existe pas. Cassez les briques, ou retournez à l'accueil.",
    siteUrl,
    path: "/404",
    chatEnabled,
    noindex: true,
    scripts: [scriptUrl("breakout.js")],
    content: html`
    <section class="section notfound">
      <div class="container notfound-inner">
        <p class="kicker">Erreur 404 · game over ?</p>
        <h1>Page introuvable</h1>
        <p class="section-intro">Cette page s'est perdue dans le donjon. Cassez les briques pour passer le temps, ou repartez par un des chemins ci-dessous.</p>
        <div class="crt">
          <div class="crt-hud" aria-hidden="true">
            <span>SCORE <b data-score>0000</b></span><span>NIVEAU <b>404</b></span><span>VIES <b data-lives>♥♥♥</b></span>
          </div>
          <canvas id="breakout" width="760" height="420" aria-label="Casse-briques : les briques forment le nombre 404"></canvas>
          <p class="crt-hint">Souris, doigt ou flèches ← → · Espace pour lancer</p>
        </div>
        <div class="hero-actions">
          <a class="button button-gold" href="/">Retour à l'accueil</a>
          <a class="button button-ghost" href="/realisations">Voir mes réalisations</a>
        </div>
      </div>
    </section>`,
  });
}
