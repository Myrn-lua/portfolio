/**
 * colore-ui.ts — Petits morceaux de HTML partagés par les pages du thème « Co-Lore ».
 *
 * Le grand titre COLORE STUDIO, le bandeau défilant, les titres de section et le bandeau de contact.
 */
import { marqueeWords } from "../content/colore.js";
import { profile } from "../content/profile.js";
import { html, type SafeHtml } from "./html.js";
import { contactButton } from "./layout.js";

/**
 * Le grand titre « COLORE » : CO en turquoise → violet, LORE en or → rouge,
 * et « STUDIO » en petit en bas à droite (la marque est Colore Studio).
 * `before` / `after` : texte lu par Google et les lecteurs d'écran, mais caché à l'œil.
 */
export function brandTitle(before: string, after: string, tag: "h1" | "p" = "h1"): SafeHtml {
  const inner = html`<span class="visually-hidden">${before}</span><span class="brand-word" aria-hidden="true"><span class="co">CO</span><span class="lore">LORE</span><span class="brand-studio">Studio</span></span><span class="visually-hidden">${after}</span>`;
  return tag === "h1" ? html`<h1 class="brand-title">${inner}</h1>` : html`<p class="brand-title">${inner}</p>`;
}

/** Bandeau doré qui défile, avec les mots des technos. La liste est doublée pour boucler sans saut. */
export function marquee(words: readonly string[] = marqueeWords, tone: "gold" | "red" = "gold"): SafeHtml {
  const row = words.map((w) => html`<span>${w}</span><span class="marquee-star">✦</span>`);
  return html`
  <div class="marquee marquee-${tone}" aria-hidden="true">
    <div class="marquee-track">${row}${row}</div>
  </div>`;
}

/** Petit titre au-dessus d'un titre de section : « — Compétences · fiche de personnage ». */
export function kicker(text: string): SafeHtml {
  return html`<p class="kicker">${text}</p>`;
}

/** Bandeau de contact en bas de page. */
export function contactSection(title = "Une idée, un projet, une quête ?", id = "contact"): SafeHtml {
  return html`
  <section id="${id}" class="section cta">
    <div class="container cta-inner reveal">
      <div class="cta-crest" aria-hidden="true">✦</div>
      <h2>${title}</h2>
      <p>Écrivez-moi en quelques lignes : je vous réponds sous 48 h.</p>
      <div class="cta-actions">
        ${contactButton("Me contacter", "button button-gold")}
        <a class="button button-ghost" href="${profile.links.malt}" target="_blank" rel="noopener">Profil Malt</a>
        <a class="button button-ghost" href="${profile.links.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
      </div>
    </div>
  </section>`;
}

/**
 * Fenêtre de navigateur décorative avec une capture d'écran.
 * `eager` : l'image est en haut de page, on la charge tout de suite (sinon : quand elle approche de l'écran).
 */
export function browserWindow(src: string, address: string, extraClass = "", eager = false): SafeHtml {
  return html`
  <figure class="browser ${extraClass}" aria-hidden="true">
    <div class="browser-bar"><span></span><span></span><span></span><em>${address}</em></div>
    <img src="${src}" alt="" width="960" height="540" loading="${eager ? "eager" : "lazy"}" decoding="async">
  </figure>`;
}

/** Téléphone décoratif avec une capture (format portrait). */
export function phoneFrame(src: string, extraClass = "", eager = false): SafeHtml {
  return html`
  <figure class="phone ${extraClass}" aria-hidden="true">
    <img src="${src}" alt="" width="360" height="640" loading="${eager ? "eager" : "lazy"}" decoding="async">
  </figure>`;
}
