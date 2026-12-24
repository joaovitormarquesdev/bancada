// Fim da aula: teste, perguntas, vida real e chamados dividem o mesmo lugar, um por vez.
import './fimAula.css';
const ORDEM = ['teste', 'perguntas', 'pratica', 'chamados'];
const NOMES = { teste: 'Teste', perguntas: 'Perguntas', pratica: 'No dia a dia', chamados: 'Chamado' };

export function mostrarPainel(fim, id) {
  fim.querySelectorAll('[data-painel]').forEach(p => { p.hidden = p.dataset.painel !== id; });
  fim.querySelectorAll('[data-fx]').forEach(b => { const on = b.dataset.fx === id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
}
/** Põe um conteúdo no fim da aula. Com um painel só, as abas nem aparecem. */
export function porPainel(fim, id, el, nome = NOMES[id]) {
  const abas = fim.querySelector('.fx-abas'), casa = fim.querySelector('.fx-paineis'); if (!casa) return;
  if (!casa.querySelector(`[data-painel="${id}"]`)) {
    const depois = ORDEM.slice(ORDEM.indexOf(id) + 1).map(o => casa.querySelector(`[data-painel="${o}"]`)).find(Boolean) || null;
    const p = document.createElement('div'); p.dataset.painel = id; p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-label', nome); p.append(el); casa.insertBefore(p, depois);
    const b = document.createElement('button'); b.type = 'button'; b.dataset.fx = id; b.setAttribute('role', 'tab'); b.textContent = nome;
    abas.insertBefore(b, depois ? abas.querySelector(`[data-fx="${depois.dataset.painel}"]`) : null);
  }
  const n = casa.children.length; abas.hidden = n < 2;
  fim.querySelector('h2').textContent = n > 1 ? 'Para fixar' : { teste: 'Teste o que ficou', perguntas: 'Perguntas rápidas', pratica: 'No dia a dia', chamados: 'Resolva um chamado' }[casa.firstElementChild.dataset.painel];
  const atual = abas.querySelector('[aria-selected="true"]')?.dataset.fx; mostrarPainel(fim, atual || casa.firstElementChild.dataset.painel);
}
export function juntarFim(art, fim, quiz) {
  fim.querySelector('h2').insertAdjacentHTML('afterend', '<div class="fx-abas" role="tablist" aria-label="Para fixar" hidden></div><div class="fx-paineis"></div>');
  const abas = fim.querySelector('.fx-abas');
  abas.addEventListener('click', e => { const b = e.target.closest('[data-fx]'); if (b) mostrarPainel(fim, b.dataset.fx); });
  abas.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const l = [...abas.children], b = l[(l.indexOf(document.activeElement) + d + l.length) % l.length]; mostrarPainel(fim, b.dataset.fx); b.focus(); });
  if (quiz) porPainel(fim, 'teste', quiz);
  const perg = art.querySelector('.parte-sec[data-aba="Perguntas rápidas"]');
  if (perg) {
    perg.querySelector('.parte-tit')?.remove(); perg.removeAttribute('aria-labelledby');
    art.querySelector(`.indice [data-sec="${perg.id}"]`)?.closest('li').remove();
    porPainel(fim, 'perguntas', perg);
  }
  const reais = [...art.querySelectorAll('.vida-real')].filter(a => !a.closest('.parte-sec') && !a.closest('.fim-aula'));
  if (reais.length && art.querySelector('.corrida')) { const d = document.createElement('div'); d.append(...reais); porPainel(fim, 'pratica', d); }
  // no índice, tudo isso vira um item só
  const lista = art.querySelector('.indice > ol');
  if (lista && fim.querySelector('.fx-paineis').children.length) {
    fim.id = `${art.dataset.rota}--para-fixar`;
    lista.insertAdjacentHTML('beforeend', `<li><a href="#${fim.id}" data-sec="${fim.id}">Para fixar</a></li>`);
  }
}
