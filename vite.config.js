import { defineConfig } from 'vite';
// base relativa: funciona na Vercel e também como prévia em subpasta
export default defineConfig({
  base: './',
  build: {
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'ilustra', test: /[\\/]src[\\/]ilustra\.js/ },
            { name: 'paginas', test: /[\\/]src[\\/]paginas[\\/]/ },
            { name: 'quizzes', test: /[\\/]src[\\/]miniQuiz\.js/ },
          ],
        },
      },
    },
  },
});
