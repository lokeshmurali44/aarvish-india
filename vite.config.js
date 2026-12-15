import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      // The home page and each product page (generate.mjs writes them).
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        cardamom: resolve(import.meta.dirname, 'cardamom/index.html'),
        pepper: resolve(import.meta.dirname, 'pepper/index.html'),
        moringa: resolve(import.meta.dirname, 'moringa/index.html'),
        nutrition: resolve(import.meta.dirname, 'nutrition/index.html')
      }
    }
  }
});
