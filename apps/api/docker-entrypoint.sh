#!/bin/sh
set -e

# Ждём БД, применяем миграции и засеиваем демо-данные (идемпотентно), затем старт.
echo "[entrypoint] applying migrations..."
pnpm --filter api exec prisma migrate deploy

if [ "${SEED_ON_START:-true}" = "true" ]; then
  echo "[entrypoint] seeding demo data..."
  pnpm --filter api db:seed
fi

echo "[entrypoint] starting api..."
exec "$@"
