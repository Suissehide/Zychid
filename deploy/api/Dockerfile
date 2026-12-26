# API de Zychid
# Depuis la racine : docker build -f deploy/api/Dockerfile .
FROM node:26-alpine
WORKDIR /app/back
COPY back/package.json back/package-lock.json ./
COPY riot ../riot
RUN npm ci --omit=dev && npm cache clean --force
COPY back .
RUN npx prisma generate
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3020
USER node
EXPOSE 3020
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --start-interval=2s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3020/health >/dev/null || exit 1
# La base se met à jour avant chaque démarrage.
CMD ["sh", "-c", "npx prisma migrate deploy && exec node --import tsx src/main/index.ts"]
