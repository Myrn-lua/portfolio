/**
 * realisations.ts — La page « Réalisations » (/realisations) : TOUS les projets.
 *
 * L'accueil n'en montre que quelques-uns (ceux marqués « featured » dans profile.ts) ;
 * le bouton « Voir toutes les réalisations » mène ici.
 */
import { profile, projects } from "../content/profile.js";
import { html } from "./html.js";
import { browserWindow, contactSection, kicker } from "./colore-ui.js";
import { renderPage, siteJsonLd } from "./layout.js";
import { projectCard, projectJsonLd } from "./projects.js";

export function renderRealisations({ siteUrl, chatEnabled }: { siteUrl: string; chatEnabled: boolean }): string {
  // Données structurées : le site (personne, entreprise) + la liste des projets.
  const base = siteJsonLd(siteUrl) as { "@graph": object[] };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      ...base["@graph"],
      {
        "@type": "CollectionPage",
        "@id": `${siteUrl}/realisations#page`,
        url: `${siteUrl}/realisations`,
        name: `Réalisations de ${profile.name}`,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#person` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: projectJsonLd(p, siteUrl) })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Réalisations", item: `${siteUrl}/realisations` },
        ],
      },
    ],
  };

  return renderPage({
    title: `Réalisations – sites web, applications mobiles et jeux | ${profile.name}`,
    description:
      `Les projets de ${profile.name} (${profile.company}) : sites web Django et Node.js, applications mobiles Flutter, ` +
      "intégrations IA et jeu vidéo publié sur Steam.",
    siteUrl,
    path: "/realisations",
    chatEnabled,
    jsonLd,
    active: "realisations",
    content: html`
    <section class="page-hero dev-hero">
      <div class="dev-grid-bg" aria-hidden="true"></div>
      <div class="container dev-hero-inner">
        <div class="dev-hero-text">
          <nav class="breadcrumb" aria-label="Fil d'Ariane"><a href="/">Accueil</a> <span aria-hidden="true">/</span> Réalisations</nav>
          ${kicker("Réalisations · développement")}
          <h1 class="page-title">Toutes mes quêtes</h1>
          <p class="section-intro">
            Sites web, e-commerce, API et applications mobiles : des projets livrés pour des clients,
            des produits en cours et des réalisations personnelles, du premier commit à la mise en ligne.
          </p>
          <p class="dev-chips"><span>Django</span><span>Node.js · TypeScript</span><span>Flutter</span><span>Stripe</span><span>Docker</span></p>
        </div>
        <div class="dev-hero-visual" aria-hidden="true">
          ${browserWindow("/images/colore/vimaax-accueil.webp", "Vimaax · coach IA", "dv-back", true)}
          ${browserWindow("/images/projects/coup-de-main.webp", "Coup de Main", "dv-front", true)}
          <pre class="terminal"><code><span class="p">$</span> git push origin main
<span class="ok">✓</span> tests (Vitest) : réussis
<span class="ok">✓</span> image Docker construite
<span class="go">→</span> en ligne : colore-studio.fr</code></pre>
        </div>
      </div>
    </section>
    <section class="section quests-section">
      <div class="container">
        <div class="grid projects">${projects.map((p) => projectCard(p, 2))}</div>
      </div>
    </section>
    ${contactSection("Un projet du même genre ?")}`,
  });
}
