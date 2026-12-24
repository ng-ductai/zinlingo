FROM node:24-bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/* && npm install -g pnpm@10.18.3
WORKDIR /srv
ENV NEXT_TELEMETRY_DISABLED=1 TURBO_TELEMETRY_DISABLED=1
COPY . .
RUN pnpm install --frozen-lockfile && DATABASE_URL=postgresql://localhost/lingo pnpm build && node tests/integration/billing.mjs && node tests/integration/upgrade61.mjs
FROM nginx:alpine AS admin
COPY --from=build /srv/apps/admin/dist /usr/share/nginx/html
COPY infrastructure/nginx/admin.conf /etc/nginx/conf.d/default.conf
FROM build AS runtime
ENV NODE_ENV=production
USER node
CMD ["node","apps/api/dist/apps/api/src/main.js"]

FROM runtime AS web
CMD ["node","node_modules/next/dist/bin/next","start","apps/web","-H","0.0.0.0"]
FROM runtime AS worker
CMD ["node","-r","./packages/observability/bootstrap.cjs","apps/worker/dist/apps/worker/src/main.js"]
FROM runtime AS api
CMD ["node","-r","./packages/observability/bootstrap.cjs","apps/api/dist/apps/api/src/main.js"]
FROM nginxinc/nginx-unprivileged:alpine AS admin-cluster
COPY --from=build /srv/apps/admin/dist /usr/share/nginx/html
COPY infrastructure/nginx/cluster.conf /etc/nginx/conf.d/default.conf
