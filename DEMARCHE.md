# Démarche : comment ce site a été construit

Ce document explique, étape par étape, comment le site a été conçu, développé et mis en production,
et pourquoi chaque choix technique a été fait.

Résultat : **https://colore-studio.fr**, en production sur un VPS, mis à jour automatiquement à chaque
`git push` validé par la CI.

---

## 0. Les objectifs

- Un site professionnel pour mon activité freelance (Colore Studio) : présentation, compétences,
  réalisations, contact, bien référencé sur Google.
- Un back-end **Node.js / TypeScript** construit comme un projet d'entreprise : API REST validée,
  tests automatisés, logs structurés, intégration continue, Docker.
- Une **intégration IA** utile : un assistant qui répond aux visiteurs à partir du contenu du site.
- Une mise en production complète : HTTPS, déploiement continu, secrets hors du code.

## 1. Les choix techniques

| Besoin | Choix | Pourquoi |
|---|---|---|
| Serveur web | **Fastify** | Moderne, rapide, très bien typé en TypeScript. Le code Node reste bien visible (contrairement à Next.js qui cache le serveur). |
| Langage | **TypeScript** | Le typage évite beaucoup d'erreurs et c'est le standard en entreprise. |
| Validation | **Zod** | On décrit la forme attendue des données ; Zod vérifie et donne des messages d'erreur clairs. |
| Emails | **Nodemailer** | La bibliothèque de référence pour le SMTP en Node. |
| IA | **SDK Anthropic** (API Claude) | SDK officiel ; la clé reste côté serveur. |
| Tests | **Vitest** | Rapide, compatible TypeScript sans configuration. |
| Qualité | **ESLint** + `tsc` | Style du code et types vérifiés automatiquement. |
| Front | HTML généré par le serveur + CSS + JS natif | Pas besoin d'un framework pour une page ; meilleur pour le référencement. |

## 2. Création du projet

```powershell
winget install OpenJS.NodeJS.LTS     # installe Node.js et npm
mkdir portfolio; cd portfolio
git init -b main
npm init -y                          # crée package.json
npm install fastify @fastify/static @fastify/helmet @fastify/rate-limit zod nodemailer @anthropic-ai/sdk
npm install -D typescript tsx vitest @vitest/coverage-v8 @types/node @types/nodemailer eslint @eslint/js typescript-eslint globals pino-pretty
```

- `dependencies` : ce dont le site a besoin pour tourner.
- `devDependencies` (`-D`) : les outils de développement (compilateur, tests, lint). Ils ne vont pas en production.
- `tsx` lance directement les fichiers `.ts` en développement, sans compiler à la main.

Fichiers de configuration créés ensuite :

- `package.json` : `"type": "module"` (syntaxe `import`/`export` moderne) et les scripts `npm run ...`.
- `tsconfig.json` : règles de TypeScript, en mode `strict` (le plus exigeant).
- `tsconfig.build.json` : compile seulement `src/` vers `dist/` pour la production.
- `eslint.config.js`, `vitest.config.ts`, `.gitignore`, `.editorconfig`.
- `.env.example` : la liste des variables à remplir (le vrai `.env` contient des secrets et n'est **jamais** commité).

## 3. L'architecture du serveur

Le principe : **chaque fichier a un seul rôle**.

```
Requête du navigateur
      │
      ▼
server.ts ── démarre ──► app.ts (assemble tout)
                           ├── helmet       : en-têtes de sécurité
                           ├── rate-limit   : limite de requêtes
                           ├── static       : fichiers de public/
                           ├── routes/      : l'API REST
                           │     └── utilisent services/ (email, IA)
                           └── views/       : la page HTML
```

Trois idées importantes :

1. **La configuration est lue à un seul endroit** (`config.ts`) et validée au démarrage.
   Si une variable est fausse, le serveur refuse de démarrer avec un message clair.
2. **`app.ts` construit l'application sans la démarrer.** Les tests peuvent ainsi l'utiliser
   et simuler des requêtes (`app.inject`) sans ouvrir de port.
3. **Injection de dépendances** : les routes reçoivent un `Mailer` et un `Assistant` (des interfaces).
   En production ce sont les vrais (SMTP, API Claude) ; dans les tests, des faux qui n'envoient rien.
   C'est ce qui rend le code testable.

## 4. Le contenu et la page

- Tous les textes sont dans `src/content/profile.ts` (y compris les étapes de la section « Méthode »). Ils servent à la page, à l'API (`/api/projects`)
  et au chatbot. Un seul endroit à modifier.
- La page est générée par le serveur (`views/home.ts`) avec une petite fonction `html` (`views/html.ts`).
  Elle **échappe** automatiquement chaque valeur (`<` devient `&lt;`) pour éviter les failles XSS
  (injection de code dans la page).
- `public/css/style.css` : style clair et moderne (voir section suivante).
- `public/js/main.js` : seulement l'interactif (fenêtre de contact, chatbot, animations).

### Le design

- **Polices** Inter (texte) et JetBrains Mono (code), copiées dans `public/fonts/` : aucune requête vers Google Fonts,
  donc plus rapide et rien à déclarer côté RGPD. Licence libre SIL OFL.
- **Couleurs** : le bleu du CV, avec un dégradé bleu → violet pour les touches d'accent. Toutes les couleurs sont
  des variables en haut du CSS (`--accent`, `--violet`...).
- **Haut de page** : un fond quadrillé avec deux halos de couleur, et à droite une « fenêtre de code » qui montre
  un vrai appel à l'API du site. Elle montre le métier en un coup d'œil.
- **Icônes** : dessinées en SVG directement dans le code (`src/views/icons.ts`), sans fichier image.
- **Projets** : chaque carte montre une capture d'écran du site (`public/images/projects/`, format WebP 800 × 450,
  20 à 50 Ko chacune), avec un voile sombre en bas pour lire le nom. Sans image, la carte garde un bandeau coloré
  (classes `.cover-vimaax`, `.cover-moongrave`...). Pour changer une capture : remplacer le fichier `.webp`
  du même nom, ou changer le champ `image` du projet dans `src/content/profile.ts`.
- **Animations** : les blocs apparaissent en douceur au défilement (`IntersectionObserver`). Elles sont coupées
  si le système demande de réduire les animations, et sans JavaScript tout reste simplement visible.
- **Responsive** : sur téléphone, une seule colonne, le chatbot devient un bouton rond et la fenêtre de contact
  s'ouvre depuis le bas de l'écran.

### La fenêtre de contact

Comme sur Margot Coesnon et ApRCENCIEL, le formulaire s'ouvre dans une fenêtre par-dessus la page.
- Tous les boutons « Me contacter » ont l'attribut `data-open-contact` : `main.js` les relie à la fenêtre.
- On utilise l'élément HTML natif `<dialog>` avec `showModal()` : le navigateur gère le voile sombre,
  la touche Échap et le focus clavier (accessibilité) sans code supplémentaire.
- Un lien direct vers `/#contact` (dans un email ou le CV) ouvre la fenêtre automatiquement.
- Après l'envoi, la fenêtre se ferme et une notification (« toast ») confirme en bas de l'écran.

### Les pages et les mentions légales

- `src/views/layout.ts` contient ce qui est commun à toutes les pages : `<head>`, en-tête, pied de page,
  fenêtre de contact et chatbot. Chaque page (`home.ts`, `legal.ts`) ne fournit que son contenu.
- `/realisations` : tous les projets. L'accueil n'en montre que six au maximum (champ `featured` dans
  `profile.ts`), la dernière case de la grille renvoie vers cette page. La carte d'un projet est écrite une seule fois
  (`views/projects.ts`) et sert aux deux pages.
- `/mentions-legales` : page obligatoire pour un site professionnel en France (loi LCEN) : éditeur
  (nom, statut, SIREN/SIRET, adresse), directeur de la publication, hébergeur (Ikoula), données personnelles (RGPD)
  et cookies. Les informations sont dans l'objet `legal` de `src/content/profile.ts` (source : annuaire officiel
  des entreprises). La page porte `noindex` : Google ne l'affiche pas dans ses résultats.
- Le SIRET et le lien vers les mentions légales sont aussi dans le pied de page.

## 5. L'API REST

Une API REST expose des **ressources** (profil, projets) via des URL, avec des **méthodes HTTP**
(`GET` pour lire, `POST` pour envoyer) et des **codes de réponse** :

| Code | Sens |
|---|---|
| 200 / 201 | OK / créé (message envoyé) |
| 400 | données invalides (le client s'est trompé) |
| 404 | ressource introuvable |
| 429 | trop de requêtes |
| 502 | un service extérieur (SMTP, IA) a échoué |
| 503 | service non disponible (chatbot non configuré) |

Tester l'API à la main (PowerShell, serveur lancé) :

```powershell
Invoke-RestMethod http://localhost:3000/api/projects
Invoke-RestMethod http://localhost:3000/api/projects/moongrave
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/contact -ContentType "application/json" -Body '{"name":"Test","email":"test@exemple.fr","message":"Bonjour, ceci est un test."}'
```

## 6. Le formulaire de contact

Chemin d'un message : navigateur → `POST /api/contact` → validation Zod → anti-spam → `Mailer` → email.

- **Validation** : nom (2 à 100 caractères), email valide, message (10 à 5000). En cas d'erreur, l'API renvoie
  la liste des champs fautifs et le JavaScript affiche le message sous chaque champ.
- **Anti-spam** : 5 messages maximum par quart d'heure et par IP, et un champ invisible « piège à robots »
  (honeypot) : un humain le laisse vide, un robot le remplit.
- **Envoi** : `SmtpMailer` (Nodemailer). L'expéditeur est notre adresse, et « Répondre » répond au visiteur
  (`replyTo`). Sans SMTP configuré, `LogMailer` écrit le message dans le terminal.

## 7. L'assistant IA

- Le navigateur envoie la conversation à `POST /api/chat`. Le serveur ajoute des **instructions système**
  (construites à partir de `profile.ts`) puis appelle l'API Claude avec le SDK officiel.
- La **clé API n'est jamais envoyée au navigateur**.
- Coût maîtrisé : réponses courtes, effort « low », 10 questions par minute et par IP,
  et un quota global par jour (`CHAT_DAILY_LIMIT`).
- Le bot ne doit répondre qu'à partir des informations du site, et renvoie vers le formulaire pour les devis.

## 8. Les logs

Fastify utilise **Pino**. Chaque requête est tracée avec un identifiant (`reqId`), son code et sa durée.
- En local : logs colorés et lisibles (`pino-pretty`).
- En production : une ligne JSON par événement, facile à filtrer.
- On ne log **jamais** de secrets ni le contenu des messages (données personnelles).

## 9. Les tests

`npm test` lance une cinquantaine de tests (dossier `tests/`) :
- configuration (valeurs par défaut, erreurs) ;
- pages et API de contenu (200, 400, 404, en-têtes de sécurité) ;
- référencement (sitemap, robots.txt, données structurées, Open Graph) ;
- formulaire de contact (succès, champs invalides, robot, panne SMTP, limite de requêtes) ;
- chatbot (désactivé, réponses, conversations invalides, quota, panne de l'IA) ;
- échappement HTML.

Les tests ont d'ailleurs trouvé un vrai bug : une conversation vide faisait planter le serveur (erreur 500)
au lieu de renvoyer une erreur 400. Il a été corrigé dans `routes/chat.ts`.

## 10. Qualité et intégration continue

- `npm run lint` (ESLint) : style et erreurs courantes.
- `npm run typecheck` (TypeScript) : cohérence des types.
- `.github/workflows/ci.yml` : à chaque `git push`, GitHub relance automatiquement lint, types, tests,
  compilation et construction de l'image Docker. Un commit cassé est signalé tout de suite.

## 11. Docker

- `Dockerfile` en deux étapes : on compile le TypeScript, puis on garde seulement le JavaScript et les
  dépendances de production dans une image légère, lancée avec un utilisateur non-root.
- `HEALTHCHECK` : Docker appelle `/api/health` pour savoir si le site va bien.
- `docker-compose.yml` : lance le conteneur avec le `.env`, sur le réseau Docker du reverse proxy Nginx.

## 12. Le déploiement continu

Objectif : un `git push` suffit pour mettre le site à jour, **mais seulement si les tests passent**.

1. GitHub Actions lance la CI (section 10).
2. Quand elle est terminée, GitHub envoie un **webhook** (événement `workflow_run`) au serveur.
3. `deploy/webhook.py` (petit serveur Python) vérifie la **signature HMAC** du message (secret partagé avec
   GitHub), puis regarde le résultat : CI réussie sur `main` → il lance `deploy/deploy.sh` ; sinon il ne fait rien.
4. `deploy.sh` place le code sur le commit exact qui a été testé, reconstruit l'image, relance le conteneur
   et attend que Docker le déclare « healthy ». En cas de problème, il affiche les logs et la commande de retour arrière.

Avantage par rapport à un déploiement à chaque push : un commit qui casse les tests n'arrive jamais en ligne.
Et aucun mot de passe du serveur n'est stocké chez GitHub (c'est le serveur qui va chercher le code).
Toutes les commandes : [DEPLOY.md](DEPLOY.md).

## 13. La mise en production

Ordre suivi, détaillé commande par commande dans [DEPLOY.md](DEPLOY.md) :

1. **Dépôt GitHub** public, premier push : la CI valide le projet sur une machine neuve.
2. **Serveur** (VPS Linux, Docker) : clone du dépôt, fichier `.env` avec les secrets (lisible uniquement par root),
   lancement du conteneur et vérification du healthcheck.
3. **Reverse proxy Nginx** : le serveur héberge plusieurs sites derrière un même Nginx ; le portfolio y est ajouté
   sur le réseau Docker partagé, sans exposer de port supplémentaire.
4. **HTTPS** : certificat Let's Encrypt (certbot, renouvellement automatique). Le site a d'abord tourné sur une
   adresse provisoire, puis sur le domaine **colore-studio.fr** ; `www` et l'ancienne adresse redirigent vers le domaine.
   La bascule s'est faite sans coupure : le domaine a été ajouté à côté de l'ancienne configuration,
   le temps d'obtenir son certificat.
5. **Emails** : SMTP Gmail avec un mot de passe d'application ; le formulaire envoie les messages avec
   « Répondre à » le visiteur.
6. **Déploiement continu** : service systemd pour le webhook, secret partagé avec GitHub, puis test de bout en bout
   (push → CI verte → déploiement automatique → site à jour).

## 14. Le référencement (SEO)

Objectif : être trouvé sur « Guillaume Mendez », « Colore Studio » et sur les métiers (développeur full-stack,
Python / Django, Node.js / TypeScript, Flutter...).

- **Rendu côté serveur** : Google reçoit directement le HTML complet, sans attendre de JavaScript.
- **Titres et descriptions** propres à chaque page, un seul `h1` par page qui contient le nom et le métier,
  des titres `h2` / `h3` bien hiérarchisés.
- **Données structurées schema.org** (`siteJsonLd` dans `views/layout.ts`) : une `Person` (Guillaume Mendez,
  compétences, liens GitHub et Malt), un `ProfessionalService` (Colore Studio, ses autres orthographes comme l'ancienne « Co-Lore Studio », SIRET,
  zone d'intervention) et le `WebSite`. La page Réalisations ajoute la liste des projets.
- **Open Graph** : titre, texte et image (`public/images/og-image.png`, 1200 × 630) quand le lien est partagé
  sur LinkedIn, WhatsApp ou Slack.
- **`sitemap.xml`** (pages à indexer, date de mise à jour) et **`robots.txt`** (tout est autorisé sauf l'API JSON).
  Les mentions légales sont en `noindex` et absentes du sitemap.
- **Adresse unique** : `www`, `http://` et l'ancienne adresse redirigent (301) vers `https://colore-studio.fr`,
  et chaque page déclare son adresse « canonique ».
- **Performance** : polices hébergées sur le site, images WebP en chargement différé, aucun script tiers.
- **Icônes et manifeste** (`site.webmanifest`) pour l'onglet et l'écran d'accueil des téléphones.
