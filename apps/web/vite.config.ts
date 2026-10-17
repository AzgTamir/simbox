/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const contracts = fileURLToPath(new URL('../../packages/contracts/src/index.ts', import.meta.url));
const api = process.env.SIMBOX_API_ORIGIN ?? 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@simbox/contracts': contracts } },
  // The browser only ever talks to /api on its own origin; the dev and preview servers pass it on.
  server: { port: 5173, proxy: { '/api': { target: api, changeOrigin: true } } },
  preview: { port: 4173, proxy: { '/api': { target: api, changeOrigin: true } } },
  build: {
    rollupOptions: {
      output: {
        // Libraries change rarely, the app often: keep them in their own files so a release only re-downloads the app.
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('/@mui/') || id.includes('/@emotion/')) return 'vendor-mui';
          // Only the lazy pages (forms) use these: their own chunk, so the first paint doesn't download them.
          if (id.includes('/zod/') || id.includes('/react-hook-form/') || id.includes('/@hookform/'))
            return 'vendor-forms';
          return 'vendor';
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    // jsdom + MUI typing tests are slow when the API tests run at the same time
    testTimeout: 15000,
  },
});
