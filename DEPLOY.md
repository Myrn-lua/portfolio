# Mise en production du portfolio (VPS Ikoula)

La procédure suivie pour mettre le site en ligne, commande par commande.
Le serveur héberge plusieurs sites Docker derrière un même reverse proxy Nginx.
Principe du déploiement continu : **on ne déploie que si la CI a réussi**.

```
git push (main) ──► GitHub Actions : lint, types, tests, build, image Docker
                          │
                          ├─ échec  → rien n'est déployé, le site reste sur la dernière version correcte
                          │
                          └─ succès → GitHub envoie un webhook « workflow_run » au serveur (port 9005)
                                         │
                                         ▼
                              deploy/webhook.py vérifie la signature
                                         │
                                         ▼
                              deploy/deploy.sh : git reset sur le commit testé,
                              docker compose up -d --build, attend « healthy »
```

- Code : `/var/www/portfolio` (clone du dépôt GitHub `Myrn-lua/portfolio`)
- Conteneur : `portfolio` (Node.js), sur `shared-network`, aucun port exposé
- Reverse proxy : `/var/www/reverse-proxy` (Nginx, seul sur 80/443), certbot en webroot
- Adresse : **https://colore-studio.fr** (www et l'ancienne adresse provisoire sslip.io y redirigent)
- Webhook : port **9005** (chaque site du serveur a son propre port de webhook)

---

## 0. Créer le dépôt GitHub (depuis le PC)

1. Sur https://github.com/new : nom `portfolio`, **Public** (c'est un projet à montrer), **sans** README,
   sans .gitignore, sans licence (le dépôt doit être vide).
2. Dans PowerShell :

```powershell
cd C:\Users\guill\Desktop\projets\portfolio
git remote add origin https://github.com/Myrn-lua/portfolio.git
git push -u origin main
```

`.env` (vos clés) et `node_modules/` ne partent pas sur GitHub : ils sont dans `.gitignore`.

3. Sur GitHub → onglet **Actions** : la CI se lance toute seule. Attendre la coche verte (2 à 3 minutes).

## 1. Récupérer le code sur le serveur

Le dépôt est public : pas besoin de clé de déploiement.

```bash
cd /var/www
git clone https://github.com/Myrn-lua/portfolio.git portfolio
cd portfolio
```

> Si un jour le dépôt devient privé : créer une « deploy key » GitHub en lecture seule sur le serveur
> (`ssh-keygen`, alias `github-portfolio` dans `~/.ssh/config`), puis `git remote set-url origin github-portfolio:Myrn-lua/portfolio.git`.

## 2. Le fichier .env (secrets)

```bash
cp .env.example .env
nano .env
chmod 600 .env      # lisible uniquement par root
```

À régler dans `.env` :

```
NODE_ENV=production
LOG_LEVEL=info
SITE_URL=https://colore-studio.fr
TRUST_PROXY=true

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre-adresse@gmail.com
SMTP_PASSWORD=mot-de-passe-d-application-gmail
CONTACT_TO=votre-adresse@gmail.com

ANTHROPIC_API_KEY=sk-ant-...
CHAT_DAILY_LIMIT=200
```

Gmail : un **mot de passe d'application** (Compte Google → Sécurité → Validation en deux étapes →
Mots de passe des applications), jamais le mot de passe du compte.

## 3. Lancer le site

```bash
docker compose up -d --build
docker compose ps                    # au bout de ~15 s : « Up ... (healthy) »
docker compose logs portfolio        # dernière ligne : « Site disponible ... smtp: true, chat: true »
docker compose exec portfolio wget -qO- http://127.0.0.1:3000/api/health
```

## 4. Nginx – HTTP seul (avant le certificat)

Envoyer `nginx/portfolio-http.conf` et `nginx/portfolio-https.conf` dans `/var/www/reverse-proxy/nginx/`
(FileZilla, ou les copier depuis `/var/www/portfolio/nginx/`) :

```bash
cp /var/www/portfolio/nginx/portfolio-*.conf /var/www/reverse-proxy/nginx/
cd /var/www/reverse-proxy
cp nginx/portfolio-http.conf nginx/portfolio.conf
cp docker-compose.yml docker-compose.yml.bak
nano docker-compose.yml
```

⚠️ `nginx/portfolio.conf` doit exister **avant** de relancer le proxy (sinon Docker crée un dossier à la place
du fichier et Nginx ne démarre plus).

Dans `volumes:`, sous les autres sites, ajouter :

```yaml
      - ./nginx/portfolio.conf:/etc/nginx/conf.d/portfolio.conf:ro
```

```bash
docker compose up -d
docker exec reverse-proxy nginx -t
```

Retour arrière si besoin : `cp docker-compose.yml.bak docker-compose.yml && rm nginx/portfolio.conf && docker compose up -d`

## 5. Certificat HTTPS

```bash
certbot certonly --webroot -w /var/www/certbot -d colore-studio.fr -d www.colore-studio.fr
```

## 6. Nginx – HTTPS définitif

```bash
cd /var/www/reverse-proxy
cat nginx/portfolio-https.conf > nginx/portfolio.conf    # « cat > » garde le même fichier : le conteneur voit le changement
docker exec reverse-proxy nginx -t && docker exec reverse-proxy nginx -s reload
```

Tester : ouvrir https://colore-studio.fr, envoyer un message avec le formulaire
et poser une question au chatbot.

## 7. Déploiement automatique (webhook, port 9005)

Vérifier que le port est libre : `ss -ltnp | grep 9005` (rien ne doit s'afficher).

```bash
SECRET=$(python3 -c "import secrets; print(secrets.token_hex(32))"); echo "$SECRET"
printf "WEBHOOK_SECRET=%s\nWEBHOOK_PORT=9005\nDEPLOY_BRANCH=main\nCI_WORKFLOW=CI\n" "$SECRET" > /etc/portfolio-webhook.env
chmod 600 /etc/portfolio-webhook.env
chmod +x /var/www/portfolio/deploy/deploy.sh
cp /var/www/portfolio/deploy/portfolio-webhook.service /etc/systemd/system/
systemctl daemon-reload && systemctl enable --now portfolio-webhook
systemctl status portfolio-webhook      # « active (running) »
ufw allow 9005/tcp
```

Garder le `SECRET` affiché pour l'étape suivante.

GitHub → dépôt `portfolio` → **Settings → Webhooks → Add webhook** :

| Champ | Valeur |
|---|---|
| Payload URL | `http://94.125.162.16:9005/` |
| Content type | `application/json` |
| Secret | le `SECRET` affiché plus haut |
| Which events? | **Let me select individual events** → cocher **Workflow runs** uniquement (décocher « Pushes ») |

GitHub envoie un « ping » : il doit apparaître en vert (réponse `pong`) dans l'onglet **Recent Deliveries**.

## 8. Tester la chaîne complète

Depuis le PC, faire une petite modification (un texte dans `src/content/profile.ts`), puis :

```powershell
git commit -am "Test du déploiement automatique"
git push
```

1. GitHub → **Actions** : la CI tourne puis passe au vert.
2. GitHub → Settings → Webhooks → Recent Deliveries : un événement `workflow_run` avec la réponse
   « CI réussie : déploiement de abc1234 lancé ».
3. Sur le serveur : `journalctl -u portfolio-webhook -f` affiche le déploiement jusqu'à
   « Site en ligne et en bonne santé ».
4. Le site affiche la modification.

Si la CI échoue (test cassé), la réponse du webhook est « CI en échec : pas de déploiement » et le site
reste sur la version précédente.

---

## Au quotidien

- Modifier sur le PC → `npm run check` → `git commit` → `git push`. C'est tout.
- Suivre un déploiement : `journalctl -u portfolio-webhook -f`
- Logs du site : `cd /var/www/portfolio && docker compose logs -f portfolio`
- Déploiement manuel : `bash /var/www/portfolio/deploy/deploy.sh`
- Revenir à une version précédente : `bash /var/www/portfolio/deploy/deploy.sh <commit>`
  (le commit se trouve avec `git log --oneline`)

## Changement de nom de domaine (sans coupure)

Le site a d'abord tourné sur une adresse provisoire (`portfolio.94-125-162-16.sslip.io`), puis est passé sur
**colore-studio.fr**. Méthode utilisée, sans interruption du site :

1. Chez le registrar : enregistrements **A** `@` et `www` → IP du serveur (en supprimant les enregistrements
   « parking » du registrar). Vérifier depuis le PC :

   ```powershell
   Resolve-DnsName colore-studio.fr
   Resolve-DnsName www.colore-studio.fr
   ```

2. Sur le serveur, **ajouter** le nouveau domaine en HTTP à côté de la configuration HTTPS existante
   (bloc `listen 80` qui sert seulement `/.well-known/acme-challenge/`), puis `nginx -t` et `nginx -s reload`.
   L'ancienne adresse continue de fonctionner pendant ce temps.

3. Certificat pour le domaine :

   ```bash
   certbot certonly --webroot -w /var/www/certbot -d colore-studio.fr -d www.colore-studio.fr
   ```

4. Configuration HTTPS définitive (le domaine sert le site, `www` et l'ancienne adresse redirigent en 301) :

   ```bash
   cp /var/www/portfolio/nginx/portfolio-https.conf /var/www/reverse-proxy/nginx/
   cd /var/www/reverse-proxy
   cat nginx/portfolio-https.conf > nginx/portfolio.conf
   docker exec reverse-proxy nginx -t && docker exec reverse-proxy nginx -s reload
   ```

5. `/var/www/portfolio/.env` : `SITE_URL=https://colore-studio.fr` (adresses canoniques, sitemap, données
   structurées), puis `cd /var/www/portfolio && docker compose up -d`.

6. Vérifier : https://colore-studio.fr s'affiche ; `www`, `http://` et l'ancienne adresse redirigent vers
   https://colore-studio.fr.

## Renouvellement du certificat

Comme les autres sites (`certbot renew`), avec le hook qui recharge Nginx
(`/etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh`). Test : `certbot renew --dry-run`.
