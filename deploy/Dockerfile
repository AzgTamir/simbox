# SimBox web: static build (Vite) served by nginx, with SPA fallback.
#
# Build from the REPO ROOT (the pnpm workspace needs the root lockfile and packages/contracts):
#   docker build -f deploy/Dockerfile -t simbox-web:local .
#
# Runtime env (read when the container starts, not at build time):
#   SIMBOX_API_BASE_URL  default /api (same origin). Empty or unset means /api.
#                        JSON-encoded into /tmp/simbox/config.js, served as /config.js.
#                        Must not contain control characters, or the container will not start.
#   SIMBOX_LOG_LEVEL     nginx error_log level: error | warn | notice | info. Default warn.

ARG NODE_IMAGE=node:22-alpine
ARG NGINX_IMAGE=nginx:1.27-alpine

# ---------- build ----------
FROM ${NODE_IMAGE} AS build
WORKDIR /repo
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate

# Manifests first, so the dependency layer is cached until a lockfile or package.json changes.
# apps/api/package.json must be present (pnpm reads every workspace manifest), but apps/api is
# NOT installed: it has a native module (better-sqlite3) the web build does not need.
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json ./
COPY packages/contracts/package.json packages/contracts/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile --filter @simbox/web...

# Sources. contracts is built first (same order as the root typecheck script).
COPY packages/contracts packages/contracts
COPY apps/web apps/web
# Vite copies apps/web/public/config.js (a dev stub) into dist/. The real file is written at
# container start, so the stub is removed here and never shipped.
RUN pnpm --filter @simbox/contracts build \
 && pnpm --filter @simbox/web build \
 && rm -f apps/web/dist/config.js

# ---------- runtime ----------
FROM ${NGINX_IMAGE} AS runtime

# The official image renders /etc/nginx/templates/*.template into /etc/nginx/conf.d/ at start,
# then runs the executable *.sh files in /docker-entrypoint.d/ before nginx starts.
COPY deploy/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY deploy/nginx/40-runtime-config.sh /docker-entrypoint.d/40-runtime-config.sh
RUN chmod 0755 /docker-entrypoint.d/40-runtime-config.sh

COPY --from=build /repo/apps/web/dist /usr/share/nginx/html

ENV SIMBOX_API_BASE_URL=/api \
    SIMBOX_LOG_LEVEL=warn

# Non-privileged port. The owner's chart maps the Service port to 8080.
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
