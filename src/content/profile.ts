/**
 * profile.ts — Tous les textes du site au même endroit.
 *
 * Pour modifier le contenu (présentation, compétences, projets), c'est ICI qu'il faut aller :
 * pas besoin de toucher au HTML. Ces données servent à trois choses :
 *   1. générer les pages (accueil, réalisations) et les informations pour Google (SEO) ;
 *   2. répondre à l'API REST GET /api/projects et GET /api/profile ;
 *   3. donner au chatbot IA les informations qu'il a le droit de citer.
 *
 * « as const satisfies ... » : TypeScript vérifie que les données ont la bonne forme,
 * tout en gardant les valeurs exactes (utile pour l'autocomplétion).
 */
import type { IconName } from "../views/icons.js";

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
  /** Lien public (site, page Steam, Play Store...). Absent si le projet n'est pas encore en ligne. */
  url?: string;
  /** Texte du lien (défaut : « Voir le projet »). Sans url, ce texte s'affiche seul (ex. « Bientôt sur le Play Store »). */
  linkLabel?: string;
  /** true = affiché sur la page d'accueil (6 maximum). Tous les projets sont sur la page /realisations. */
  featured?: boolean;
  /** Capture d'écran (dans public/images/projects/), 800 × 450. Sans image : bandeau coloré seul. */
  image?: string;
  status: "en ligne" | "en cours" | "démo";
  category: "web" | "mobile" | "jeu vidéo";
};

export const profile = {
  name: "Guillaume Mendez",
  company: "Colore Studio",
  title: "Développeur full-stack freelance",
  /** Autres façons d'écrire le nom de l'entreprise, dont l'ancienne « Colore Studio » (aide Google à faire le lien). */
  companyAliases: ["Co-Lore Studio", "CoLore Studio", "Co-Lore", "CO-LORE"],
  location: "Montpellier – sur site jusqu'à 50 km ou télétravail",
  since: 2019,
  intro:
    "Je crée des sites et des applications web et mobiles, de l'idée à la mise en ligne. " +
    "Depuis 2019, j'accompagne des entreprises et des porteurs de projet en freelance : " +
    "back-ends et API REST en Python (Django) ou Node.js / TypeScript, sites web rapides, applications mobiles Flutter, " +
    "intégrations IA, mise en production et maintenance.",
  workStyle:
    "Un interlocuteur unique, des points réguliers, des versions testables tout au long du projet " +
    "et un code propre, versionné, testé et documenté.",
  links: {
    /** Dépôt du code de ce site (lien « GitHub » du pied de page). */
    github: "https://github.com/Myrn-lua/portfolio",
    /** Profil GitHub (donné à Google dans les données structurées, avec LinkedIn et Malt). */
    githubProfile: "https://github.com/Myrn-lua",
    linkedin: "https://www.linkedin.com/in/guillaume-mendez-dev/",
    malt: "https://www.malt.fr/profile/colorestudio",
  },
} as const;

/**
 * Informations légales (page « Mentions légales » et pied de page).
 * Source : annuaire officiel des entreprises (annuaire-entreprises.data.gouv.fr).
 */
export const legal = {
  /** Nom tel qu'il est inscrit au registre. */
  registeredName: "Guillaume MENDEZ (CO-LORE)",
  status: "Entrepreneur individuel",
  siren: "533 282 596",
  siret: "533 282 596 00030",
  address: "1 rue Edouard Przybylski, 05200 Embrun",
  host: {
    name: "IKOULA NET (SASU)",
    address: "2 Cité Paradis, 75010 Paris",
    phone: "+33 1 84 01 02 50",
    website: "https://www.ikoula.com",
  },
} as const;

/** Compétences, regroupées par domaine. `icon` : nom d'une icône de src/views/icons.ts. */
export const skills: { domain: string; icon: IconName; text: string; items: string[] }[] = [
  { domain: "Back-end & API", icon: "server", text: "Back-ends et API REST en Python (Django, Flask) ou Node.js (TypeScript), documentés et testés, avec bases SQL ou MongoDB.", items: ["Node.js", "TypeScript", "Fastify", "Python", "Django", "Django REST Framework", "Flask", "API REST", "PostgreSQL / MySQL", "MongoDB"] },
  { domain: "Front-end", icon: "monitor", text: "Sites web rapides, responsives et bien référencés, générés côté serveur, en HTML / CSS et JavaScript / TypeScript.", items: ["TypeScript", "JavaScript", "HTML / CSS", "Responsive design", "Next.js / React (notions, en apprentissage)"] },
  { domain: "Mobile", icon: "phone", text: "Applications mobiles Flutter pour iOS et Android, du prototype à la publication sur les stores.", items: ["Flutter", "Dart", "iOS", "Android"] },
  { domain: "IA & intégrations", icon: "bot", text: "Chatbots et fonctions IA (OpenAI, Claude), branchement de services tiers, webhooks et emails.", items: ["API OpenAI", "API Claude (Anthropic)", "Chatbots", "Webhooks", "SMTP / emails", "Services tiers"] },
  { domain: "Qualité, DevOps & RUN", icon: "shield", text: "Tests automatisés, intégration continue, déploiement sur serveur Linux, puis suivi en production : logs, incidents, correctifs.", items: ["Tests automatisés (Vitest, Pytest)", "ESLint", "Git / GitHub", "GitHub Actions", "Docker", "Nginx", "Linux (VPS)", "Maintenance & support (RUN)", "Logs & supervision", "Agile / Scrum"] },
  { domain: "Jeu vidéo", icon: "gamepad", text: "Jeux PC sous Godot, publiés sur Steam (succès, démo, traductions).", items: ["Godot", "GDScript", "Steamworks"] },
];

/** Les étapes d'un projet avec moi (section « Méthode »). */
export const processSteps: { title: string; text: string }[] = [
  { title: "Cadrage", text: "On clarifie le besoin, les priorités et le budget. Vous recevez un devis et un planning clairs." },
  { title: "Développement", text: "Des versions testables tout au long du projet, avec des points réguliers pour ajuster." },
  { title: "Tests & mise en ligne", text: "Tests automatisés, déploiement sur un serveur sécurisé (Docker, HTTPS) et documentation." },
  { title: "Suivi", text: "Maintenance, corrections et évolutions : je reste votre interlocuteur après la livraison." },
];

export const projects = [
  {
    slug: "vimaax",
    name: "Vimaax",
    summary: "Plateforme web de coaching sportif avec coach IA : programmes, suivi et back-office.",
    highlights: [
      "Back-end Django exposant une API REST documentée, partagée avec l'application mobile.",
      "Coach IA branché sur l'API OpenAI, back-office d'administration.",
      "Développement à partir des maquettes Figma d'un designer.",
    ],
    stack: ["Python", "Django", "Django REST Framework", "API OpenAI", "Docker"],
    // Adresse provisoire du serveur, en attendant que le nom de domaine du projet soit branché.
    url: "https://vimaax.94-125-162-16.sslip.io",
    linkLabel: "Voir le site",
    image: "/images/projects/vimaax.webp",
    status: "en ligne",
    category: "web",
    featured: true,
  },
  {
    slug: "vimaax-app",
    name: "Vimaax – application",
    summary: "L'application mobile de coaching sportif Vimaax, pour iOS et Android.",
    highlights: [
      "Application Flutter connectée à l'API REST Django de la plateforme.",
      "Même compte sur le web et le mobile, coach IA dans l'application.",
      "Développement à partir des maquettes Figma d'un designer.",
    ],
    stack: ["Flutter", "Dart", "API REST", "API OpenAI"],
    // Quand l'application sera publiée : ajouter url: "https://play.google.com/store/apps/details?id=..."
    // et remplacer le texte par linkLabel: "Voir sur le Play Store".
    linkLabel: "Bientôt sur le Play Store",
    image: "/images/projects/vimaax-app.webp",
    status: "en cours",
    category: "mobile",
    featured: true,
  },
  {
    slug: "coup-de-main",
    name: "Coup de Main",
    summary: "Plateforme d'entraide entre voisins pour les petits travaux du quotidien, pensée d'abord pour les seniors.",
    highlights: [
      "Demande d'aide en quelques questions, choix d'un voisin vérifié près de chez soi, suivi de la visite et avis.",
      "Back-end Django : site, API REST documentée pour l'application mobile, back-office ; connexion par SMS, sans mot de passe.",
      "Paiement en ligne avec Stripe Connect après la visite ; accessibilité : taille du texte, lecture à voix haute.",
      "En cours de développement, à partir des maquettes Figma : une version de test est en ligne.",
    ],
    stack: ["Python", "Django", "Django REST Framework", "Stripe Connect", "Docker"],
    // Adresse provisoire du serveur, en attendant le nom de domaine du projet.
    url: "https://coupdemain.94-125-162-16.sslip.io",
    linkLabel: "Voir le site",
    image: "/images/projects/coup-de-main.webp",
    status: "en cours",
    category: "web",
    featured: true,
  },
  {
    slug: "coup-de-main-app",
    name: "Coup de Main – application",
    summary: "L'application mobile Coup de Main pour iOS et Android : demander de l'aide à un voisin en quelques appuis.",
    highlights: [
      "Application Flutter reliée à l'API REST du site : le même compte sur le web et sur le mobile.",
      "Pensée pour les seniors : grands boutons, lecture à voix haute, dictée et code d'arrivée pour ouvrir en confiance.",
      "Espace aidant (missions, agenda, revenus) et espace proche pour organiser l'aide d'un parent.",
    ],
    stack: ["Flutter", "Dart", "API REST", "Stripe"],
    // Quand l'application sera publiée : ajouter url et remplacer le texte du lien.
    linkLabel: "En cours de développement",
    image: "/images/projects/coup-de-main-app.webp",
    status: "en cours",
    category: "mobile",
    featured: true,
  },
  {
    slug: "moongrave",
    name: "Moongrave",
    summary: "Tower defense roguelike sur PC, co-développé avec Jonathan Silvestre et publié sur Steam par Colore Studio.",
    highlights: [
      "Gameplay, vagues d'ennemis, boss, interface et sauvegarde sous Godot (GDScript).",
      "Progression : économie, quêtes, recherches, modes de difficulté et classements.",
      "Intégration Steam (succès, démo), traduction français / anglais, tests automatisés.",
    ],
    stack: ["Godot", "GDScript", "Steamworks"],
    url: "https://store.steampowered.com/app/2386300/Moongrave/",
    linkLabel: "Voir sur Steam",
    image: "/images/projects/moongrave.webp",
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
    image: "/images/projects/yuki-beauty.webp",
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
    image: "/images/projects/aprcenciel.webp",
    status: "en ligne",
    category: "web",
    featured: true,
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
    image: "/images/projects/margot-coesnon.webp",
    status: "en ligne",
    category: "web",
    featured: true,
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
    url: "https://github.com/Myrn-lua/portfolio",
    linkLabel: "Voir le code sur GitHub",
    image: "/images/projects/portfolio.webp",
    status: "en ligne",
    category: "web",
  },
] as const satisfies readonly Project[];
