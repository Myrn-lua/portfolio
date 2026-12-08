/**
 * legal.ts — La page « Mentions légales » (GET /mentions-legales).
 *
 * En France, tout site professionnel doit indiquer qui l'édite (nom, statut, SIRET, adresse,
 * moyen de contact) et qui l'héberge (loi LCEN). On ajoute aussi une courte partie
 * « données personnelles » (RGPD) : ce que deviennent les messages du formulaire et du chatbot.
 *
 * Les informations viennent de src/content/profile.ts (objet `legal`).
 */
import { legal, profile } from "../content/profile.js";
import { html } from "./html.js";
import { contactButton, renderPage } from "./layout.js";

export function renderLegal({ siteUrl, chatEnabled }: { siteUrl: string; chatEnabled: boolean }): string {
  return renderPage({
    title: `Mentions légales | ${profile.name}`,
    description: `Mentions légales du site de ${profile.name} (${profile.company}).`,
    siteUrl,
    path: "/mentions-legales",
    chatEnabled,
    // Page utile mais sans intérêt dans les résultats de recherche.
    noindex: true,
    content: html`
    <section class="section legal">
      <div class="container legal-inner">
        <p class="kicker">Informations</p>
        <h1>Mentions légales</h1>

        <h2>Éditeur du site</h2>
        <dl>
          <dt>Nom</dt><dd>${legal.registeredName}, exerçant sous le nom commercial ${profile.company}</dd>
          <dt>Statut</dt><dd>${legal.status}</dd>
          <dt>SIREN</dt><dd>${legal.siren}</dd>
          <dt>SIRET</dt><dd>${legal.siret}</dd>
          <dt>Adresse</dt><dd>${legal.address}</dd>
          <dt>Contact</dt><dd>par le ${contactButton("formulaire de contact", "link-button")}</dd>
          <dt>Directeur de la publication</dt><dd>${profile.name}</dd>
        </dl>

        <h2>Hébergeur</h2>
        <dl>
          <dt>Société</dt><dd>${legal.host.name}</dd>
          <dt>Adresse</dt><dd>${legal.host.address}</dd>
          <dt>Téléphone</dt><dd>${legal.host.phone}</dd>
          <dt>Site</dt><dd><a href="${legal.host.website}" target="_blank" rel="noopener">${legal.host.website.replace("https://", "")}</a></dd>
        </dl>

        <h2>Données personnelles</h2>
        <p>
          Les informations envoyées par le formulaire de contact (nom, email, message) servent uniquement à vous répondre.
          Elles sont transmises par email et ne sont pas enregistrées dans une base de données, ni revendues ou partagées.
        </p>
        <p>
          Les questions posées à l'assistant IA sont envoyées à Anthropic (API Claude) pour générer la réponse.
          Elles ne sont pas conservées par ce site. Merci de ne pas y saisir d'informations personnelles.
        </p>
        <p>
          Conformément au RGPD, vous pouvez demander l'accès, la rectification ou la suppression de vos données
          en écrivant via le formulaire de contact.
        </p>

        <h2>Cookies</h2>
        <p>Ce site n'utilise aucun cookie de suivi ni outil de mesure d'audience.</p>

        <h2>Propriété intellectuelle</h2>
        <p>
          Les textes et le code de ce site appartiennent à ${profile.name}. Les captures d'écran des réalisations
          illustrent des projets auxquels il a participé ; elles restent la propriété de leurs titulaires respectifs.
        </p>

        <p><a class="button button-ghost" href="/">← Retour à l'accueil</a></p>
      </div>
    </section>`,
  });
}
