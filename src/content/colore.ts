/**
 * colore.ts — Les textes propres au thème « Co-Lore » (refonte de décembre 2026).
 *
 * CO comme couleur, communication, coopération · LORE comme l'histoire qu'on raconte.
 * Le site se présente comme un jeu : une fiche de personnage pour les compétences,
 * un tableau des quêtes pour les projets, un chemin de quête pour la méthode,
 * et une page « Studio de jeux » pour Moongrave et Umbravel.
 *
 * Les autres textes (présentation, projets, mentions légales) restent dans profile.ts.
 */

/** Les couleurs du thème, reprises dans le CSS (classes .c-teal, .c-gold...). */
export type Tone = "teal" | "gold" | "gold2" | "red" | "violet" | "mut";

/** Caractéristiques de la fiche (valeurs sur 20). */
export const sheetStats: { code: string; label: string; value: number; tone: Tone }[] = [
  { code: "JEU", label: "Jeu vidéo", value: 19, tone: "red" },
  { code: "BCK", label: "Back-end & API", value: 17, tone: "teal" },
  { code: "MOB", label: "Mobile", value: 16, tone: "gold" },
  { code: "WEB", label: "Sites & web apps", value: 17, tone: "gold2" },
  { code: "OPS", label: "Qualité & DevOps", value: 15, tone: "teal" },
  { code: "IA", label: "IA & intégrations", value: 14, tone: "violet" },
];

/** Compétences de la fiche : niveau sur 20, jauge de 10 crans. */
export const sheetSkills: { name: string; level: number; tone: Tone; badge?: string; text: string }[] = [
  { name: "Jeu vidéo", level: 19, tone: "red", badge: "Spécialité", text: "Jeux PC et mobile sous Godot : gameplay, IA des ennemis, progression, interface et sauvegarde. Publiés sur Steam et Google Play." },
  { name: "Mobile", level: 16, tone: "gold", badge: "Maîtrise", text: "Applications Flutter pour iOS et Android, et jeux Android sous Godot, du prototype à la publication sur les stores." },
  { name: "Back-end & API", level: 17, tone: "teal", text: "API REST en Node.js (TypeScript) ou Python (Django, Flask), documentées et testées, bases SQL ou MongoDB." },
  { name: "Sites web & web apps", level: 17, tone: "gold2", badge: "Maîtrise", text: "Sites vitrines, e-commerce (catalogue, panier, paiement Stripe) et web apps avec comptes et back-office : rapides, responsives et bien référencés." },
  { name: "Qualité & DevOps", level: 15, tone: "teal", text: "Tests automatisés, intégration continue, Docker, serveur Linux et suivi en production." },
  { name: "IA & intégrations", level: 14, tone: "violet", text: "Chatbots et fonctions IA (OpenAI, Claude), services tiers, webhooks et emails." },
];

/** Talents de classe : trois groupes de savoir-faire. */
export const talents: { title: string; rune: string; tone: Tone; items: string[] }[] = [
  {
    title: "Créateur de jeux", rune: "▶", tone: "red",
    items: ["Godot 4 · GDScript", "Gameplay, vagues, boss et IA des ennemis", "Économie, quêtes, talents et progression", "Steamworks : succès, démo, classements", "Google Play : Billing, Play Jeux, AdMob", "Sauvegarde locale et dans le cloud", "Traductions FR / EN · tests automatisés"],
  },
  {
    title: "Web, e-commerce & web apps", rune: "</>", tone: "teal",
    items: ["Sites vitrines rapides et bien référencés (SEO)", "E-commerce : catalogue, panier, paiement Stripe", "Web apps : comptes, tableaux de bord, back-office", "Places de marché : paiements Stripe Connect", "Devis, formulaires et emails (SMTP)", "Mise en ligne : Docker, Nginx, HTTPS"],
  },
  {
    title: "Mobile", rune: "■", tone: "gold",
    items: ["Flutter · Dart, iOS et Android", "Jeux Android sous Godot (AAB signé)", "Connexion aux API REST, comptes partagés web / mobile", "Achats intégrés et sauvegarde Google", "Publication : Play Console, tests fermés, fiches"],
  },
];

/** Rareté d'un objet de l'inventaire : couleur de son cadre. */
export type Rarity = "Légendaire" | "Épique" | "Rare" | "Commun";
export const rarityTone: Record<Rarity, Tone> = { "Légendaire": "gold", "Épique": "violet", "Rare": "teal", "Commun": "mut" };

/** Inventaire : les outils, du plus rare au plus courant. */
export const inventory: { name: string; rarity: Rarity }[] = [
  { name: "Godot", rarity: "Légendaire" }, { name: "Steamworks", rarity: "Légendaire" },
  { name: "Google Play", rarity: "Épique" }, { name: "Flutter", rarity: "Épique" }, { name: "Node.js · TS", rarity: "Épique" }, { name: "Python · Django", rarity: "Épique" },
  { name: "Docker", rarity: "Rare" }, { name: "API Claude", rarity: "Rare" }, { name: "API OpenAI", rarity: "Rare" }, { name: "PostgreSQL", rarity: "Rare" }, { name: "Stripe", rarity: "Rare" },
  { name: "HTML · CSS", rarity: "Commun" }, { name: "GitHub Actions", rarity: "Commun" }, { name: "Nginx · Linux", rarity: "Commun" },
];

/** Méthode : un chapitre par étape (même ordre que processSteps dans profile.ts), avec son « butin ». */
export const chapters: { num: string; rune: string; tone: Tone; loot: string }[] = [
  { num: "I", rune: "✎", tone: "teal", loot: "Devis + planning clairs" },
  { num: "II", rune: "⚒", tone: "gold", loot: "Versions testables régulières" },
  { num: "III", rune: "✓", tone: "red", loot: "Projet en ligne, sécurisé" },
  { num: "IV", rune: "⟳", tone: "violet", loot: "Un interlocuteur qui reste" },
];

/** Mots du bandeau défilant de l'accueil. */
export const marqueeWords = ["TypeScript", "Django", "Flutter", "Godot", "Node.js", "Steam", "Google Play", "Stripe", "Docker", "API REST"];

/** Les deux jeux du studio. */
export const games = {
  moongrave: {
    name: "Moongrave",
    tagline: "Tower defense roguelite · PC",
    story:
      "La Lune s'est écrasée. L'humanité survit sous terre, et un mystérieux cristal lunaire est son dernier espoir. " +
      "Emportez-le à la surface et défendez-le contre des hordes de monstres venues de toutes parts.",
    features: [
      { title: "Survivez", text: "Des hordes de tous les côtés, des élites et un boss par niveau." },
      { title: "Six écoles de magie", text: "Feu, terre, vent, eau, lumière et ténèbres, dans un seul grimoire." },
      { title: "Ravivez l'espoir", text: "Bâtiments à reconstruire, habitants et leurs quêtes, laboratoire, tableau des missions." },
      { title: "Intégration Steam", text: "Accès anticipé, succès, démo, classements, français et anglais." },
    ],
    tags: ["Godot", "GDScript", "Steamworks", "Roguelite", "Tower defense"],
    credit: "Co-développé avec Jonathan Silvestre, publié par Colore Studio.",
    url: "https://store.steampowered.com/app/2386300/Moongrave/",
  },
  umbravel: {
    name: "Umbravel",
    tagline: "Idle RPG mobile · Android",
    story:
      "Une tour sans fin se dresse dans la nuit. Votre héros la gravit seul, étage après étage : " +
      "le combat avance tout seul, les décisions vous reviennent. Armes, talents, forge : à vous de choisir.",
    features: [
      { title: "Grimpez la tour", text: "Dix mondes, un boss tous les dix étages, et une tour qui se corrompt après l'étage 100." },
      { title: "Amassez le butin", text: "Treize emplacements, cinq raretés, dix ensembles et dix objets uniques." },
      { title: "Plus de 150 talents", text: "Dix branches : feu, givre, foudre, poison, saignement ou ombre." },
      { title: "Forge et donjons", text: "Forgez, sertissez des runes, puis affrontez un donjon par monde." },
    ],
    integrations: [
      { title: "Google Play Billing", text: "Achat intégré « Sans pubs », restauration de l'achat." },
      { title: "Sauvegarde dans le cloud", text: "Progression gardée avec Play Jeux, d'un téléphone à l'autre." },
      { title: "Publicités AdMob", text: "Publicités facultatives, consentement RGPD (UMP)." },
      { title: "Hors ligne", text: "Sans compte ni Internet : le héros gagne de l'or et de l'expérience pendant votre absence." },
      { title: "Deux langues", text: "Français et anglais, choisis selon le téléphone." },
      { title: "Publication Android", text: "AAB signé, tests fermés et fiche Play Store." },
    ],
    tags: ["Godot", "GDScript", "Play Billing", "Play Games Services", "AdMob", "Consentement UMP", "Android"],
  },
} as const;
