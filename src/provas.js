// "Ache a prova": um log ou arquivo de verdade, uma pergunta por vez e a resposta é clicar na linha certa.
// A explicação abre embaixo da própria linha, onde a pessoa já está olhando.
import './praticas.css';
import { PROVAS } from './provasDados.js';

const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function montarProva(host, p) {
  let n = 0, achadas = new Set(), erro = null, fim = false;
  const linhas = p.linhas.map(l => (typeof l === 'string' ? { t: l } : l));
  const alvo = () => p.perguntas[n];
  const certa = i => { const c = alvo().certa; return (Array.isArray(c) ? c : [c]).includes(linhas[i].id); };
  const falta = () => { const c = alvo().certa, l = Array.isArray(c) ? c : [c]; return l.filter(id => !achadas.has(id)).length; };
  const desenhar = foco => {
    const q = alvo(), pronta = falta() === 0, multi = Array.isArray(q.certa) && q.certa.length > 1;
    host.innerHTML = `<section class="pv" aria-label="${esc(p.titulo)}">
      <header class="pv-topo"><div class="pv-passos" aria-hidden="true">${p.perguntas.map((_, i) => `<i class="${i < n || fim ? 'ok' : i === n ? 'atual' : ''}"></i>`).join('')}</div>
        <p class="pv-q" role="status">${fim ? `<b>Caso fechado.</b> ${p.fim}` : `<span>${n + 1} de ${p.perguntas.length}</span> <b>${q.p}</b>${multi && !pronta ? ` <em>${achadas.size} de ${q.certa.length} linhas</em>` : ''}`}</p>
        ${fim ? '<button type="button" class="pv-bt" data-a="volta">Refazer</button>' : pronta ? `<button type="button" class="pv-bt forte" data-a="prox">${n === p.perguntas.length - 1 ? 'Fechar o caso' : 'Próxima pergunta'}</button>` : '<button type="button" class="pv-bt" data-a="dica">Dica</button>'}</header>
      <div class="pv-arq"><p class="pv-nome">${esc(p.arquivo)}</p><ol>${linhas.map((l, i) => {
        if (!l.t.trim()) return '<li class="vazia" aria-hidden="true"></li>';
        const ok = !fim && l.id && achadas.has(l.id), ruim = erro === i, d = erro === 'dica' && !fim && certa(i);
        return `<li class="${ok ? 'ok' : ruim ? 'ruim' : ''}${l.titulo ? ' tit' : ''}${d ? ' perto' : ''}">${l.titulo ? `<span>${esc(l.t)}</span>` : `<button type="button" data-l="${i}"${fim ? ' disabled' : ''}>${esc(l.t)}</button>`}${ok ? `<p class="pv-nota ok">${q.porque}</p>` : ruim ? `<p class="pv-nota">${l.nota || q.erro || 'Essa linha não responde à pergunta. Procure outra.'}</p>` : ''}</li>`;
      }).join('')}</ol></div></section>`;
    if (foco) host.querySelector(foco)?.focus({ preventScroll: true });
  };
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const { l, a } = b.dataset, arq = host.querySelector('.pv-arq'), topo = arq.scrollTop, lado = arq.scrollLeft;
    let foco = null;
    if (l !== undefined) {
      if (falta() === 0) return;
      if (certa(+l)) { achadas.add(linhas[+l].id); erro = null; } else erro = +l;
      foco = falta() === 0 ? '[data-a="prox"]' : `[data-l="${l}"]`;
    } else if (a === 'dica') { erro = 'dica'; } else if (a === 'prox') { if (n === p.perguntas.length - 1) fim = true; else n++; achadas = new Set(); erro = null; } else { n = 0; fim = false; achadas = new Set(); erro = null; }
    desenhar(foco);
    const novo = host.querySelector('.pv-arq'); novo.scrollTop = topo; novo.scrollLeft = lado;
    const v = novo.querySelector(a === 'dica' ? '.perto' : '.pv-nota');
    if (v) { const f = v.getBoundingClientRect(), c = novo.getBoundingClientRect(); if (f.bottom > c.bottom) novo.scrollTop += f.bottom - c.bottom + 12; else if (f.top < c.top) novo.scrollTop -= c.top - f.top + 12; }
  });
  desenhar();
}
export function montarProvas(raiz = document) {
  for (const h of raiz.querySelectorAll('[data-provas]')) if (!h.dataset.montado && PROVAS[h.dataset.provas]) { h.dataset.montado = '1'; montarProva(h, PROVAS[h.dataset.provas]); }
}
