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
