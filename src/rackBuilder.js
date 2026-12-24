// Montagens em 3D (three/rackMontagem.js e three/pcMontagem.js): a orientação aparece na cena, ao lado da peça; a barra de baixo guarda etapas e ajuda.
import './rackBuilder.css';
import { evento } from './analytics.js';
import { criarBalao } from './three/balao.js';

// o ponto e o nome dele contam como um alvo só
const juntar = el => { const [a, b] = ['i', 'span'].map(s => el.querySelector(s)?.getBoundingClientRect()).map(r => (r?.width ? r : null)); const r = a ?? b, q = b ?? a; if (!r) return null; const left = Math.min(r.left, q.left), top = Math.min(r.top, q.top); return { left, top, width: Math.max(r.right, q.right) - left, height: Math.max(r.bottom, q.bottom) - top }; };
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// lab: { sim, etapas, chamados, montar, fim }
export function montarPainel(cena, painel, { sim, etapas, chamados, montar, fim: textoFim }) {
  let m = null, ultimo = '', passo = -1;
  const tela = cena.host.parentElement;
  const balao = criarBalao(tela, {
    sumir: () => { const g = m?.gesto(); return !g || g.ocupado || g.arrasto; },
    alvos: () => { const p = m?.gesto()?.alvo; return [...[...tela.querySelectorAll('.rk-pt')].map(juntar), p && { left: p[0] - 60, top: p[1] - 60, width: 120, height: 120, leve: true }]; },
  });
  // aviso curto colado no lugar certo enquanto a peça está na mão
  const solte = document.createElement('div'); solte.className = 'rk-solte'; solte.hidden = true; tela.append(solte);
  const desenhar = st => {
    const g = m?.gesto(), fim = st.n >= st.total;
    solte.hidden = !(g?.arrasto && st.aviso); if (!solte.hidden) { const t = tela.getBoundingClientRect(); solte.textContent = st.aviso; if (g.alvo) { solte.style.left = `${Math.max(70, Math.min(t.width - 70, g.alvo[0] - t.left))}px`; solte.style.top = `${Math.max(30, g.alvo[1] - t.top)}px`; } }
    if (g?.arrasto) return;
    const chave = JSON.stringify([st.n, st.feitos, st.aviso, st.som, st.resolvido]); if (chave === ultimo) return; ultimo = chave;
    const mudou = passo !== st.n; passo = st.n;
    const caso = st.chamado !== undefined;
    balao.escrever(fim ? `<h3>Fila zerada</h3><p>${esc(st.resolvido)}</p><p>${esc(textoFim)}</p>`
      : `${caso && st.resolvido ? `<p class="rk-ok">${esc(st.resolvido)}</p>` : ''}${caso ? `<blockquote class="rk-fala"><b>Chamado ${st.chamado + 1} de ${chamados.length}</b>${esc(chamados[st.chamado].fala)}</blockquote>` : ''}
        <h3>${esc(st.acao)}</h3><p>${esc(st.texto)}</p>
        ${st.opcoes ? `<div class="rk-opcoes">${st.opcoes.map((o, i) => `<button type="button" data-o="${i}">${esc(o)}</button>`).join('')}</div>` : ''}
        ${st.botao ? `<div class="rk-botoes"><button type="button" class="forte" data-a="fazer">${esc(st.botao)}</button></div>` : ''}
        ${st.aviso ? `<p class="rk-aviso">${esc(st.aviso)}</p>` : ''}`, mudou);
    painel.innerHTML = `
      <details class="rk-lista"><summary>${fim ? 'Todas as etapas' : `<span>${st.etapa + 1} de ${etapas.length}</span> ${esc(etapas[st.etapa])}`}</summary><ol class="rk-etapas">${etapas.map((t, i) => `<li><button type="button" data-e="${i}" class="${i < st.etapa ? 'feita' : ''}"${i === st.etapa ? ' aria-current="step"' : ''}>${esc(t)}</button></li>`).join('')}${st.n && !fim ? '<li><button type="button" class="rk-zerar" data-a="zerar">Recomeçar do zero</button></li>' : ''}</ol></details>
      <div class="rk-prog" aria-hidden="true">${etapas.map((_, i) => `<i class="${i < st.etapa ? 'feita' : i === st.etapa ? 'agora' : ''}"></i>`).join('')}</div>
      <div class="rk-botoes">${fim ? '<button type="button" class="forte" data-a="zerar">Montar de novo</button>' : `${st.botao ? '' : '<button type="button" data-a="fazer">Fazer por mim</button>'}`}<button type="button" data-a="som" class="rk-som" aria-pressed="${st.som}" aria-label="${st.som ? 'Desligar o som' : 'Ligar o som'}" title="Som"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${st.som ? '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>' : '<path d="m16 9.5 5 5m0-5-5 5"/>'}</svg></button></div>`;
    if (fim && mudou) evento('Laboratório', { sim });
  };
  const clicar = e => {
    const b = e.target.closest('button'); if (!b) return;
    const { a, e: etapa, o } = b.dataset;
    if (o) m.escolher(+o); else if (a === 'fazer') m.fazerPorMim(); else if (a === 'zerar') m.irPara(0); else if (a === 'som') m.setSom(b.getAttribute('aria-pressed') !== 'true'); else if (etapa) m.irPara(+etapa);
    (o ? balao.el : painel).querySelector(o ? `[data-o="${o}"]` : a ? `[data-a="${a}"]` : 'summary')?.focus({ preventScroll: true });
  };
  const fechar = e => { const d = painel.querySelector('details[open]'); if (d && !d.contains(e.target)) d.open = false; };
  painel.addEventListener('click', clicar); balao.el.addEventListener('click', clicar); document.addEventListener('pointerdown', fechar);
  m = montar(cena, desenhar);
  return { ver: v => (v === 'sala' ? m.verTudo() : m.enquadrar()), destruir() { painel.removeEventListener('click', clicar); document.removeEventListener('pointerdown', fechar); balao.destruir(); solte.remove(); painel.replaceChildren(); m.destruir(); } };
}
