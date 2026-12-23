import { defineConfig } from 'vite';
import { paginasEstaticas } from './build/paginas.js';

export default defineConfig({
  // absoluta: as aulas ficam em /aula/nome e precisam achar os arquivos na raiz
  base: '/',
  plugins: [paginasEstaticas()],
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
