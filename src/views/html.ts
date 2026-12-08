/**
 * html.ts — Petit outil pour écrire du HTML en TypeScript, en toute sécurité.
 *
 * On génère les pages côté serveur avec des « template literals » (les chaînes `...${valeur}...`).
 * Danger : si une valeur contient du HTML (ex. "<script>"), elle serait exécutée par le navigateur
 * (faille XSS). La fonction `html` ci-dessous ÉCHAPPE automatiquement chaque valeur insérée :
 * "<" devient "&lt;", etc. Pour insérer du HTML déjà sûr (un morceau généré par `html`),
 * on l'enveloppe dans un objet SafeHtml.
 *
 * C'est le même principe que les moteurs de templates (Twig, Jinja de Django...), en 40 lignes.
 */

/** Morceau de HTML déjà échappé, qu'on peut insérer tel quel. */
export class SafeHtml {
  constructor(readonly value: string) {}
  toString(): string {
    return this.value;
  }
}

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Remplace les caractères spéciaux HTML par leur équivalent sans danger. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);
}

type Value = string | number | SafeHtml | Value[] | undefined | null | false;

function render(value: Value): string {
  if (value === undefined || value === null || value === false) return ""; // permet `${condition && html`...`}`
  if (value instanceof SafeHtml) return value.value;
  if (Array.isArray(value)) return value.map(render).join(""); // permet `${liste.map(x => html`...`)}`
  return escapeHtml(String(value));
}

/**
 * Fonction « tag » : s'utilise comme html`<p>${texte}</p>`.
 * JavaScript lui passe les morceaux fixes (strings) et les valeurs insérées (values) séparément.
 */
export function html(strings: TemplateStringsArray, ...values: Value[]): SafeHtml {
  let out = strings[0] ?? "";
  values.forEach((value, i) => {
    out += render(value) + (strings[i + 1] ?? "");
  });
  return new SafeHtml(out);
}
