/** Tests de l'outil de génération HTML (protection contre l'injection de code). */
import { describe, expect, it } from "vitest";
import { escapeHtml, html, SafeHtml } from "../src/views/html.js";

describe("html", () => {
  it("échappe les valeurs insérées", () => {
    const evil = '<script>alert("x")</script>';
    expect(html`<p>${evil}</p>`.value).toBe("<p>&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;</p>");
  });

  it("insère tel quel le HTML déjà sûr et les listes", () => {
    const items = ["a", "b"].map((x) => html`<li>${x}</li>`);
    expect(html`<ul>${items}</ul>`.value).toBe("<ul><li>a</li><li>b</li></ul>");
    expect(html`${new SafeHtml("<br>")}`.value).toBe("<br>");
  });

  it("n'affiche rien pour false, null ou undefined", () => {
    expect(html`[${false}${null}${undefined}]`.value).toBe("[]");
  });

  it("escapeHtml remplace les 5 caractères spéciaux", () => {
    expect(escapeHtml(`&<>"'`)).toBe("&amp;&lt;&gt;&quot;&#39;");
  });
});
