/**
 * profile.ts — Tous les textes du site au même endroit.
 *
 * Pour modifier le contenu (présentation, compétences, projets), c'est ICI qu'il faut aller :
 * pas besoin de toucher au HTML. Ces données servent à trois choses :
 *   1. générer la page d'accueil (src/views/home.ts) ;
 *   2. répondre à l'API REST GET /api/projects et GET /api/profile ;
 *   3. donner au chatbot IA les informations qu'il a le droit de citer.
 *
 * « as const satisfies ... » : TypeScript vérifie que les données ont la bonne forme,
 * tout en gardant les valeurs exactes (utile pour l'autocomplétion).
 */

/** Un projet présenté dans la section « Réalisations ». */
export type Project = {
  /** Identifiant court, utilisé dans l'URL de l'API : /api/projects/vimaax */
  slug: string;
  name: string;
  /** Une phrase d'accroche. */
  summary: string;
  /** Les points clés (ce que j'ai fait). */
  highlights: string[];
  stack: string[];
  /** Lien public (site, page Steam...). Absent si le projet n'est pas en ligne. */
  url?: string;
  status: "en ligne" | "en cours" | "démo";
  category: "web" | "mobile" | "jeu vidéo";
};

export const profile = {
  name: "Guillaume Mendez",
  company: "Co-Lore Studio",
  title: "Développeur full-stack freelance",
  location: "Montpellier – sur site jusqu'à 50 km ou télétravail",
  since: 2019,
  intro:
    "Je crée des sites et des applications web et mobiles, de l'idée à la mise en ligne. " +
    "Depuis 2019, j'accompagne des entreprises et des porteurs de projet en freelance : " +
    "API REST, intégrations, applications Flutter, sites rapides et bien référencés, mise en production et maintenance.",
  workStyle:
    "Un interlocuteur unique, des points réguliers, des versions testables tout au long du projet " +
    "et un code propre, versionné, testé et documenté.",
  links: {
    github: "https://github.com/Myrn-lua",
    malt: "https://www.malt.fr/profile/colorestudio",
  },
} as const;

/** Compétences, regroupées par domaine. */
export const skills: { domain: string; items: string[] }[] = [
  { domain: "Back-end", items: ["Node.js", "TypeScript", "Fastify", "Python", "Django", "Django REST Framework", "Flask", "API REST"] },
  { domain: "Front-end", items: ["Next.js", "React", "Angular", "HTML / CSS", "JavaScript"] },
  { domain: "Mobile", items: ["Flutter", "Dart", "iOS", "Android"] },
  { domain: "IA & intégrations", items: ["API Claude (Anthropic)", "Chatbots", "Webhooks", "SMTP / emails", "Services tiers"] },
  { domain: "Qualité & DevOps", items: ["Tests automatisés (Vitest, Pytest)", "ESLint", "Git / GitHub", "GitHub Actions", "Docker", "Nginx", "Linux (VPS)"] },
  { domain: "Jeu vidéo", items: ["Godot", "GDScript", "Steamworks"] },
];

export const projects = [
  {
    slug: "vimaax",
    name: "Vimaax",
    summary: "Application de coaching sportif avec coach IA, sur iOS, Android et le web.",
    highlights: [
      "Application mobile Flutter et back-end Django exposant une API REST documentée.",
      "Même compte sur le web et le mobile, back-office d'administration.",
      "Développement à partir des maquettes Figma d'un designer.",
    ],
    stack: ["Flutter", "Dart", "Django", "Django REST Framework", "Docker"],
    url: "https://vimaax.com",
    status: "en cours",
    category: "mobile",
  },
  {
    slug: "moongrave",
    name: "Moongrave",
    summary: "Tower defense sur PC, conçu, développé et publié seul, en vente sur Steam.",
    highlights: [
      "Gameplay, vagues d'ennemis, boss, interface et sauvegarde sous Godot (GDScript).",
      "Progression : économie, quêtes, recherches, modes de difficulté et classements.",
      "Intégration Steam (succès, démo), traduction français / anglais, tests automatisés.",
    ],
    stack: ["Godot", "GDScript", "Steamworks"],
    url: "https://store.steampowered.com/search/?term=Moongrave",
    status: "en ligne",
    category: "jeu vidéo",
  },
  {
    slug: "yuki-beauty",
    name: "Yuki Beauty",
    summary: "Boutique e-commerce de démonstration K-Beauty (paiement non activé).",
    highlights: ["Catalogue produits, panier et back-office d'administration.", "Hébergée sur VPS avec Docker et Nginx."],
    stack: ["Python", "Django", "Docker"],
    url: "https://yukibeauty.shop",
    status: "démo",
    category: "web",
  },
  {
    slug: "aprcenciel",
    name: "ApRCENCIEL",
    summary: "Site vitrine d'un poseur de revêtements adhésifs, avec demande de devis.",
    highlights: ["Formulaire de devis avec envoi de photo, traité par une API Flask.", "Appel en un clic, site rapide et bien référencé."],
    stack: ["HTML", "CSS", "JavaScript", "Flask"],
    url: "https://aprcenciel.com",
    status: "en ligne",
    category: "web",
  },
  {
    slug: "margot-coesnon",
    name: "Margot Coesnon",
    summary: "Site vitrine d'une animatrice d'événements, avec formulaire de contact.",
    highlights: [
      "Pages statiques servies par Nginx et petite API Flask d'envoi d'emails (SMTP).",
      "Déploiement automatique : un push GitHub déclenche un webhook qui met le site à jour.",
    ],
    stack: ["HTML", "CSS", "JavaScript", "Flask", "Docker", "Nginx"],
    url: "https://margotcoesnon.fr",
    status: "en ligne",
    category: "web",
  },
  {
    slug: "portfolio",
    name: "Ce site",
    summary: "Mon site personnel : API REST Node.js / TypeScript, testée et conteneurisée.",
    highlights: [
      "Serveur Fastify : pages générées côté serveur, API REST validée avec Zod.",
      "Formulaire de contact (SMTP) et assistant IA branché sur l'API Claude.",
      "Tests Vitest, ESLint, Docker et intégration continue GitHub Actions.",
    ],
    stack: ["Node.js", "TypeScript", "Fastify", "Zod", "Vitest", "Docker", "GitHub Actions"],
    url: "https://github.com/Myrn-lua",
    status: "en ligne",
    category: "web",
  },
] as const satisfies readonly Project[];
