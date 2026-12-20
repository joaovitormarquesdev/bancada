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
            { name: 'trilhas-infra', test: /[\\/]src[\\/]trilhas[\\/](sistema|desktops|notebooks|redes|infra|ad|servidores|rotina|eletronica)[\\/]/ },
            { name: 'trilhas-dev', test: /[\\/]src[\\/]trilhas[\\/](terminal-linux|git|web|dados|uml|poo|cloud|seguranca)[\\/]/ },
            { name: 'paginas', test: /[\\/]src[\\/](home|paginas)[\\/]/ },
            { name: 'quizzes', test: /[\\/]src[\\/]miniQuiz\.js/ },
          ],
        },
      },
    },
  },
});
