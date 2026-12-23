import { defineConfig, devices } from '@playwright/test';

/**
 * E2E прогоняется против собранного фронта (preview на :5173), который проксирует
 * /api на запущенный NestJS (:3000). Запуск api + БД — ответственность CI/локального
 * окружения (docker compose или `pnpm --filter api dev` с поднятым Postgres).
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: process.env.E2E_NO_WEBSERVER
    ? undefined
    : {
        command: 'pnpm preview',
        url: 'http://localhost:5173',
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
