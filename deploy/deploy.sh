#!/usr/bin/env bash
# deploy.sh — Met le site à jour sur le serveur.
#
# Lancé par le webhook (deploy/webhook.py) quand la CI GitHub a réussi sur main,
# avec en argument le commit testé par la CI. Peut aussi se lancer à la main :
#   bash /var/www/portfolio/deploy/deploy.sh          (déploie la dernière version de main)
#   bash /var/www/portfolio/deploy/deploy.sh <commit> (déploie un commit précis)
set -euo pipefail   # arrête le script à la première erreur

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BRANCH="${DEPLOY_BRANCH:-main}"
cd "$APP_DIR"

echo "=== $(date '+%F %T') Déploiement"
git fetch --quiet origin "$BRANCH"
TARGET="${1:-origin/$BRANCH}"
TARGET_SHA=$(git rev-parse "$TARGET")
CURRENT_SHA=$(git rev-parse HEAD)

if [ "$TARGET_SHA" = "$CURRENT_SHA" ]; then
  echo "Déjà à jour ($CURRENT_SHA)."
  exit 0
fi
# Si un déploiement plus récent est déjà en place (deux pushs rapprochés), on ne revient pas en arrière.
if git merge-base --is-ancestor "$TARGET_SHA" "$CURRENT_SHA"; then
  echo "Le serveur a déjà une version plus récente que $TARGET_SHA : rien à faire."
  exit 0
fi

git reset --hard "$TARGET_SHA"   # le fichier .env reste intact (il est ignoré par git)
git --no-pager log --oneline "$CURRENT_SHA..$TARGET_SHA" || true

# Reconstruit l'image (Dockerfile) et remplace le conteneur. Le site est coupé quelques secondes.
docker compose up -d --build

# On attend que Docker déclare le conteneur « healthy » (HEALTHCHECK du Dockerfile → /api/health).
for i in $(seq 1 30); do
  STATUS=$(docker inspect --format '{{.State.Health.Status}}' portfolio 2>/dev/null || echo "absent")
  if [ "$STATUS" = "healthy" ]; then
    echo "Site en ligne et en bonne santé."
    docker image prune -f >/dev/null   # supprime les anciennes images inutilisées
    echo "=== Terminé : $TARGET_SHA"
    exit 0
  fi
  sleep 2
done

echo "ERREUR : le site ne répond pas correctement après le déploiement. Derniers logs :"
docker compose logs --tail 50 portfolio
echo "Pour revenir à la version précédente : bash deploy/deploy.sh $CURRENT_SHA"
exit 1
