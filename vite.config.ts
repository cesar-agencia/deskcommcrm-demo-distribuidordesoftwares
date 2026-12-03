import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tailwindcss()],
  resolve: {
    alias: {
      '@/lib/utils': fileURLToPath(new URL('./src/upstream/utils.ts', import.meta.url)),
    },
  },
});
