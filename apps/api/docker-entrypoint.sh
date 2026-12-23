#!/bin/sh
set -e

# Ждём, пока БД станет доступна, применяем миграции (с ретраями), засеиваем демо-данные,
# затем запускаем API. Это переживает ситуацию, когда Postgres поднимается медленнее api.
MAX_RETRIES="${DB_WAIT_RETRIES:-30}"
i=1
echo "[entrypoint] applying migrations (ждём БД, до ${MAX_RETRIES} попыток)..."
until pnpm --filter api exec prisma migrate deploy; do
  if [ "$i" -ge "$MAX_RETRIES" ]; then
    echo "[entrypoint] БД недоступна после ${MAX_RETRIES} попыток — выходим." >&2
    exit 1
  fi
  echo "[entrypoint] БД ещё не готова (попытка ${i}/${MAX_RETRIES}), повтор через 2с..."
  i=$((i + 1))
  sleep 2
done

if [ "${SEED_ON_START:-true}" = "true" ]; then
  echo "[entrypoint] seeding demo data..."
  pnpm --filter api db:seed
fi

echo "[entrypoint] starting api..."
exec "$@"
