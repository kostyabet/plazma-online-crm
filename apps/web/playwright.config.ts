import { defineConfig, devices } from '@playwright/test';

/**
 * E2E прогоняется против собранного фронта (vite preview), который проксирует
 * /api на запущенный NestJS (:3000). Запуск api + БД — ответственность CI/локального
 * окружения (docker compose или `pnpm --filter api dev` с поднятым Postgres).
 *
 * Тесты меняют статус демо-заявки, поэтому фронт не параллелим и пересеиваем БД после.
 */
const PORT = Number(process.env.WEB_PREVIEW_PORT ?? 4173);
const BASE_URL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: process.env.E2E_NO_WEBSERVER
    ? undefined
    : {
        command: 'pnpm preview',
        url: BASE_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
