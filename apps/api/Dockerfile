# --- API (NestJS + Prisma) в монорепе pnpm ---
# Один стейдж: нужен Prisma CLI (migrate) и ts-node (seed) в рантайме, поэтому
# прод-прунинг не делаем — приоритет надёжности демо над размером образа.
FROM node:20-alpine AS app
# Prisma на musl-alpine требует OpenSSL.
RUN apk add --no-cache openssl
RUN corepack enable && corepack prepare pnpm@12.15.0 --activate
WORKDIR /repo
ENV NODE_ENV=production
ENV MATERIALS_DIR=/repo/materials

# Манифесты → кэшируемая установка.
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
RUN pnpm install --frozen-lockfile --filter api... --filter @plazma/shared

# Исходники, сборка shared → api, генерация Prisma Client.
COPY packages/shared packages/shared
COPY apps/api apps/api
COPY materials materials
RUN pnpm --filter @plazma/shared build \
  && pnpm --filter api exec prisma generate \
  && pnpm --filter api build

COPY apps/api/docker-entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["entrypoint.sh"]
CMD ["node", "apps/api/dist/main.js"]
