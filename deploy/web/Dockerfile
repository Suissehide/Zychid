# Un site de Zychid, le même fichier pour tous
# Depuis la racine : docker build -f deploy/web/Dockerfile --build-arg SITE=nuzlol .
FROM node:26-alpine AS build
ARG SITE
WORKDIR /app/$SITE
COPY ui ../ui
COPY $SITE/package.json $SITE/package-lock.json ./
RUN npm ci
COPY $SITE .
RUN npm run build && mv dist /srv/site

FROM caddy:2.11-alpine
COPY deploy/web/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /srv/site /srv
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
