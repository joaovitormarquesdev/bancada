import { defineConfig } from 'vite';
// base relativa: funciona na Vercel e também como prévia em subpasta
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 800 } });
