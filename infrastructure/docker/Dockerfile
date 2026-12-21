FROM node:24-bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/* && npm install -g pnpm@10.18.3
WORKDIR /srv
ENV NEXT_TELEMETRY_DISABLED=1 TURBO_TELEMETRY_DISABLED=1
COPY . .
RUN pnpm install --no-frozen-lockfile && DATABASE_URL=postgresql://localhost/lingo pnpm build
FROM nginx:alpine AS admin
COPY --from=build /srv/apps/admin/dist /usr/share/nginx/html
COPY infrastructure/nginx/admin.conf /etc/nginx/conf.d/default.conf
FROM build AS runtime
ENV NODE_ENV=production
USER node
CMD ["node","apps/api/dist/apps/api/src/main.js"]
