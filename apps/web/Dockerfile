# --- Сборка фронтенда (React + Vite) в монорепе pnpm ---
FROM node:20-alpine AS builder
RUN corepack enable && corepack prepare pnpm@12.15.0 --activate
WORKDIR /repo

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile --filter web... --filter @plazma/shared

COPY packages/shared packages/shared
COPY apps/web apps/web
# shared нужен для type-check (tsc резолвит @plazma/shared через dist).
RUN pnpm --filter @plazma/shared build && pnpm --filter web build

# --- Отдача статики через nginx ---
FROM nginx:1.27-alpine AS runner
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /repo/apps/web/dist /usr/share/nginx/html
EXPOSE 80
