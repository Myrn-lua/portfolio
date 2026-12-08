# Portfolio – Guillaume Mendez (Co-Lore Studio)

Mon site de développeur freelance, en ligne sur **https://colore-studio.fr**. Back-end **Node.js / TypeScript** avec **Fastify** :
pages générées côté serveur, API REST validée, formulaire de contact (SMTP) et assistant IA (API Claude).

![CI](https://github.com/Myrn-lua/portfolio/actions/workflows/ci.yml/badge.svg)

> Comment ce site a été construit, étape par étape : voir [DEMARCHE.md](DEMARCHE.md).

## Fonctionnalités

- **Pages** rendues côté serveur : accueil (présentation, compétences, projets phares, méthode, contact),
  `/realisations` (tous les projets) et `/mentions-legales`.
- **Référencement** : données structurées schema.org, Open Graph, `sitemap.xml`, `robots.txt`, adresses canoniques.
- **API REST** :

  | Méthode | Route | Rôle | Codes |
  |---|---|---|---|
  | GET | `/api/health` | état du serveur et des intégrations | 200 |
  | GET | `/api/profile` | présentation et compétences | 200 |
  | GET | `/api/projects?category=web` | liste des projets (filtre facultatif) | 200, 400 |
  | GET | `/api/projects/:slug` | un projet | 200, 404 |
  | POST | `/api/contact` | formulaire de contact → email SMTP | 201, 400, 429, 502 |
  | POST | `/api/chat` | assistant IA (API Claude) | 200, 400, 429, 502, 503 |

- **Validation** des données avec Zod (messages d'erreur par champ).
- **Sécurité** : en-têtes HTTP (helmet, Content-Security-Policy), limite de requêtes par IP,
  champ piège anti-robots, échappement HTML, secrets uniquement côté serveur.
- **Logs** structurés avec Pino : lisibles en local, en JSON en production.
- **Assistant IA** : répond aux questions sur mon profil à partir du contenu du site,
  avec un quota quotidien pour maîtriser le coût. Désactivé si aucune clé API n'est fournie.

## Stack

Node.js 22+ · TypeScript · Fastify 5 · Zod · Nodemailer · SDK Anthropic · Vitest · ESLint · Docker · GitHub Actions

## Lancer le projet en local

Prérequis : [Node.js](https://nodejs.org) 22 ou plus récent.

```powershell
npm install
copy .env.example .env    # facultatif : sans .env, tout marche avec les valeurs par défaut
npm run dev
```

Ouvrir http://localhost:3000. Le serveur redémarre tout seul à chaque modification d'un fichier de `src/`.

Problèmes fréquents :
- **« Le port 3000 est déjà utilisé »** : le site tourne déjà dans un autre terminal. Fermez-le (Ctrl+C)
  ou mettez `PORT=3001` dans `.env`.
- **Accents mal affichés dans le terminal** (`d├®marrer` au lieu de `démarrer`) : la console Windows n'est pas
  en UTF-8. Avant `npm run dev`, lancez `[Console]::OutputEncoding = [Text.Encoding]::UTF8`
  (ou `chcp 65001`). Le site lui-même n'est pas touché.

Sans configuration SMTP, les messages du formulaire s'affichent dans le terminal.
Sans clé `ANTHROPIC_API_KEY`, le bouton de l'assistant IA n'apparaît pas.

### Commandes

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement (rechargement automatique) |
| `npm test` | tests automatisés (Vitest) |
| `npm run test:coverage` | tests + rapport de couverture (dossier `coverage/`) |
| `npm run lint` | vérification du style (ESLint) |
| `npm run typecheck` | vérification des types (TypeScript) |
| `npm run check` | les trois vérifications d'un coup |
| `npm run build` puis `npm start` | version de production (JavaScript compilé dans `dist/`) |

### Avec Docker

```powershell
docker compose up --build
```

## Configuration (`.env`)

| Variable | Rôle | Défaut |
|---|---|---|
| `PORT` | port d'écoute | `3000` |
| `SITE_URL` | adresse publique (liens canoniques, sitemap) | `http://localhost:3000` |
| `TRUST_PROXY` | `true` derrière nginx (vraie IP du visiteur) | `false` |
| `LOG_LEVEL` | niveau de logs | `info` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | serveur d'envoi des emails | vide = logs |
| `CONTACT_TO` | adresse qui reçoit les messages | – |
| `ANTHROPIC_API_KEY` | clé de l'API Claude | vide = chatbot désactivé |
| `ANTHROPIC_MODEL` | modèle utilisé | `claude-opus-5-5` |
| `CHAT_DAILY_LIMIT` | questions max par jour au chatbot | `200` |

Gmail : utiliser un **mot de passe d'application** (Compte Google → Sécurité → Validation en deux étapes →
Mots de passe des applications), pas le mot de passe du compte.
Clé API Claude : à créer sur https://platform.claude.com (rubrique API keys).

## Organisation du code

```
src/
  server.ts              point d'entrée : lit la config, démarre le serveur, arrêt propre
  app.ts                 assemble l'application (sécurité, statiques, routes, erreurs)
  config.ts              variables d'environnement validées avec Zod
  content/profile.ts     TOUS les textes du site (présentation, compétences, projets)
  routes/                une route REST par fichier (health, content, contact, chat)
  services/mailer.ts     envoi des emails (SMTP ou logs)
  services/assistant.ts  assistant IA (API Claude) + quota journalier
  views/html.ts          mini-moteur de templates avec échappement automatique
  views/layout.ts        parties communes : <head>, en-tête, pied de page, fenêtres
  views/home.ts          la page d'accueil
  views/realisations.ts  la page « Réalisations » (tous les projets)
  views/projects.ts      la carte d'un projet (partagée par les deux pages)
  views/legal.ts         la page « Mentions légales »
public/                  CSS, JavaScript du navigateur, icône
tests/                   tests Vitest (l'application est testée sans réseau, avec de faux services)
.github/workflows/ci.yml intégration continue : lint, types, tests, build, image Docker
```

Modifier un texte du site : `src/content/profile.ts`. Modifier l'apparence : `public/css/style.css`.

## Mise en ligne et déploiement continu

Le site tourne sur un VPS dans Docker, derrière un reverse proxy Nginx (HTTPS Let's Encrypt).
À chaque `git push` sur `main`, GitHub Actions lance la CI ; **si elle réussit**, GitHub prévient le serveur
par un webhook signé (`deploy/webhook.py`) qui lance `deploy/deploy.sh` : mise à jour du code sur le commit
testé, reconstruction de l'image, vérification que le conteneur est « healthy ».

Toutes les étapes d'installation : [DEPLOY.md](DEPLOY.md).

```
deploy/deploy.sh                  mise à jour du site sur le serveur
deploy/webhook.py                 reçoit le webhook GitHub (signature vérifiée) et lance deploy.sh
deploy/portfolio-webhook.service  service systemd du webhook
nginx/portfolio-http.conf         reverse proxy, étape 1 (obtention du certificat)
nginx/portfolio-https.conf        reverse proxy, configuration HTTPS définitive
```
