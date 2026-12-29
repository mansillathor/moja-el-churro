import { defineConfig } from 'vite';

// base relativa: el mismo "dist" sirve para la web y, más adelante, para Capacitor
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 2000 },
});
