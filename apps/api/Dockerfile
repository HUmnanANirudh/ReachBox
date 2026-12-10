FROM docker.io/oven/bun:1.4 AS build
WORKDIR /app

COPY package.json bun.lock ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
COPY packages/database/package.json packages/database/
COPY packages/redis/package.json packages/redis/
RUN bun install --frozen-lockfile

COPY tsconfig.base.json ./
COPY packages packages
COPY apps/api apps/api

RUN bun build apps/api/src/index.ts apps/api/src/worker.ts --target=bun --outdir=dist --minify

FROM docker.io/oven/bun:1.4-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080

COPY --from=build --chown=bun:bun /app/dist ./dist
# The API applies these on startup (see packages/database/src/migrations.ts).
COPY --from=build --chown=bun:bun /app/packages/database/drizzle ./drizzle
# Bull Board's UI files: read at runtime, so they can't live in the bundle.
COPY --from=build --chown=bun:bun /app/apps/api/node_modules/@bull-board/ui/dist ./bull-board-ui/dist

USER bun
EXPOSE 8080
# Same image runs the send worker: override the command with `bun dist/worker.js`.
CMD ["bun", "dist/index.js"]
