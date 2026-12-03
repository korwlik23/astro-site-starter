# Node.js v24.22.3 LTS; Docker Official Image multi-platform index
FROM docker.io/library/node:24.22.3-bookworm-slim@sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530 AS build

WORKDIR /src
RUN corepack enable && corepack prepare pnpm@11.9.0 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build && pnpm prune --prod

# Node.js v24.22.3 LTS; Docker Official Image multi-platform index
FROM docker.io/library/node:24.22.3-bookworm-slim@sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530

# Base image is pinned by digest, so apply Debian security patches on every build.
# Drop npm/npx/corepack: the runtime only runs `node`, and npm's bundled deps
# (tar, undici, brace-expansion) are the bulk of the image's CVEs.
RUN apt-get update \
 && apt-get upgrade -y --no-install-recommends \
 && rm -rf /var/lib/apt/lists/* \
 && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=4321
WORKDIR /app
COPY --from=build --chown=1000:1000 /src/dist /app/dist
COPY --from=build --chown=1000:1000 /src/node_modules /app/node_modules
COPY --chown=1000:1000 docker/healthcheck.mjs /app/healthcheck.mjs

USER 1000:1000
EXPOSE 4321
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
    CMD ["node", "/app/healthcheck.mjs"]
CMD ["node", "dist/server/entry.mjs"]
