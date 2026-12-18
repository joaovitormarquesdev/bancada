// Vercel Web Analytics: anônimo, sem cookies e sem dado pessoal. Só roda no site publicado.
const NO_AR = !/^(localhost|127\.|192\.168\.)/.test(location.hostname);

window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
if (NO_AR) {
  const s = document.createElement('script');
  s.defer = true;
  s.src = '/_vercel/insights/script.js';
  // o site navega por #hash, que o script não enxerga: cada rota é enviada à mão em paginaVista()
  s.dataset.disableAutoTrack = '1';
  document.head.append(s);
}

let ultima = '';
export function paginaVista(rota) {
  if (rota === ultima) return;
  ultima = rota;
  window.va('pageview', { route: '/' + rota, path: '/' + rota });
}

// dados: só valores curtos e categóricos (nome de aula, opção escolhida), nunca texto livre
export function evento(nome, dados) {
  window.va('event', { name: nome, data: dados });
}
