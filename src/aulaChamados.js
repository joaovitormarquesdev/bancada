// No fim da aula: os chamados da central que praticam aquele assunto
import { CASOS } from './praticaData.js';

const esc = (s) => s.replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]);

export const chamadosDaAula = (rota) => CASOS.filter((c) => c.aulas.some(([r]) => r === rota));

export function montarAulaChamados(art) {
  const casos = chamadosDaAula(art.dataset.rota);
  const fim = art.querySelector('.fim-aula');
  if (!casos.length || !fim) return;
  let feitos = [];
  try { feitos = JSON.parse(localStorage.getItem('bancada-pratica') || '[]'); } catch { /* sem progresso salvo */ }
  let caixa = fim.querySelector('.fa-chamados');
  if (!caixa) {
    caixa = document.createElement('div');
    caixa.className = 'fa-chamados';
    caixa.addEventListener('click', (ev) => {
      const a = ev.target.closest('[data-chamado]');
      if (a) sessionStorage.setItem('bancada-abrir-chamado', a.dataset.chamado);
    });
    fim.append(caixa);
  }
  caixa.innerHTML = `<h3>Resolva um chamado sobre isso</h3><ul>${casos.map((c) => `<li><a href="#pratica" data-chamado="${c.id}"><b>${c.numero}</b><span>${esc(c.titulo)}</span><i class="${feitos.includes(c.id) ? 'ok' : ''}">${feitos.includes(c.id) ? 'Solucionado' : 'Novo'}</i></a></li>`).join('')}</ul>`;
}
