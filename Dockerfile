# Dockerfile — Image de production du site.
#
# Construction en deux étapes (« multi-stage build ») :
#   1. « build » : installe TOUTES les dépendances et compile le TypeScript en JavaScript (dossier dist/).
#   2. « runtime » : repart d'une image propre avec seulement les dépendances de production
#      et le JavaScript compilé. L'image finale est plus petite et contient moins de code inutile.

# ---------- Étape 1 : compilation ----------
FROM node:22-alpine AS build
WORKDIR /app
# On copie d'abord package*.json seuls : Docker garde cette étape en cache
# tant que les dépendances ne changent pas (les reconstructions sont plus rapides).
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npm run build

# ---------- Étape 2 : image finale ----------
FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
# --omit=dev : pas d'outils de développement (TypeScript, Vitest, ESLint...) en production.
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY public ./public

# Ne pas tourner en « root » dans le conteneur : l'image node fournit l'utilisateur « node ».
USER node
EXPOSE 3000

# Docker vérifie toutes les 30 s que le site répond (état « healthy » dans `docker compose ps`).
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "dist/server.js"]
