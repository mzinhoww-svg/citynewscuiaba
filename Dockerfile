# Imagem única do CityNews (site e robôs). A Vertra a refaz a cada commit na main; LN_APP=web|workers escolhe o que roda.
# /srv e não /app: na Vertra /app é o disco do aplicativo e esconderia o que a imagem põe lá. Fora de /app e /tmp o disco é só leitura.
FROM node:26.13.1-slim AS montagem
WORKDIR /srv
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY apps/workers/package.json apps/workers/
COPY packages /tmp/packages
RUN cd /tmp/packages && for p in */package.json; do mkdir -p "/srv/packages/$(dirname "$p")" && cp "$p" "/srv/packages/$p"; done && rm -rf /tmp/packages
RUN npm ci --no-audit --no-fund
COPY . .
ARG LN_COMMIT=""
RUN LN_COMMIT="$LN_COMMIT" node infra/scripts/preparar-imagem.mjs \
 && npm run build -w apps/workers \
 && APP_ENV=production NODE_ENV=production PORTAL_SOURCE=api node infra/scripts/build-web.mjs \
 && npm prune --omit=dev --no-audit --no-fund \
 && rm -rf apps/web/.next/cache && ln -s /app/next-cache apps/web/.next/cache \
 && chmod -R a+rX /srv

FROM node:26.13.1-slim
WORKDIR /srv
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=montagem /srv /srv
EXPOSE 80
CMD ["node", "infra/scripts/start-imagem.mjs"]
