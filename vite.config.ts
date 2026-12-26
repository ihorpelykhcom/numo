import path from 'node:path';
import { cloudflare } from '@cloudflare/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const useGoApiDev = process.env.NUMO_USE_GO_API === '1';

export default defineConfig({
  plugins: useGoApiDev
    ? [react(), tailwindcss()]
    : [react(), tailwindcss(), cloudflare()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src/client'),
    },
  },
  server: {
    proxy: {
      '/v1/numo': 'http://localhost:8080',
      '/collect': {
        target: 'http://localhost:8080',
        rewrite: () => '/v1/numo/collect',
      },
      '/go': {
        target: 'http://localhost:8080',
        rewrite: (p) => `/v1/numo${p}`,
      },
    },
  },
});
