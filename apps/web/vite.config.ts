import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev/preview-прокси: /api → NestJS на :3000, чтобы фронт и бэк были под одним origin.
const apiTarget = process.env.VITE_PROXY_TARGET ?? 'http://localhost:3000';
const proxy = {
  '/api': {
    target: apiTarget,
    changeOrigin: true,
  },
};

const devPort = Number(process.env.WEB_DEV_PORT ?? 5173);
const previewPort = Number(process.env.WEB_PREVIEW_PORT ?? 4173);

export default defineConfig({
  plugins: [react()],
  base: '/',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // Резолвим shared из исходников — фронту не нужен собранный dist.
      '@plazma/shared': fileURLToPath(
        new URL('../../packages/shared/src/index.ts', import.meta.url),
      ),
    },
  },
  server: {
    port: devPort,
    strictPort: true,
    proxy,
  },
  preview: {
    port: previewPort,
    strictPort: true,
    proxy,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
