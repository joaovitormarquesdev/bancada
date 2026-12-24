// Painel das montagens em 3D (three/rackMontagem.js e three/pcMontagem.js): diz o que fazer agora e deixa voltar a qualquer etapa.
import './rackBuilder.css';
import { evento } from './analytics.js';

const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// lab: { sim, etapas, chamados, montar, fim }
export function montarPainel(cena, painel, { sim, etapas, chamados, montar, fim: textoFim }) {
  let m = null, ultimo = '';
  const desenhar = st => {
    const fim = st.n >= st.total;
    // durante o arrasto o estado chega a cada movimento: só redesenha se mudou
    const chave = JSON.stringify([st.n, st.feitos, st.aviso, st.som, st.resolvido]);
    if (chave === ultimo) return;
    const mudou = ultimo && JSON.parse(ultimo)[0] !== st.n; ultimo = chave;
    painel.innerHTML = `
      <div class="rk-agora${mudou ? ' novo' : ''}" role="status">
        ${fim ? `<h3>Fila zerada</h3><p>${esc(st.resolvido)}</p><p>${esc(textoFim)}</p>`
    : `${st.chamado === undefined ? `<p class="rk-conta">Etapa ${st.etapa + 1} de ${etapas.length}</p>` : `${st.resolvido ? `<p class="rk-ok">${esc(st.resolvido)}</p>` : ''}<blockquote class="rk-fala"><b>Chamado ${st.chamado + 1} de ${chamados.length}</b>${esc(chamados[st.chamado].fala)}</blockquote>`}<h3>${esc(st.acao)}</h3><p>${esc(st.texto)}</p>`}
        ${st.opcoes ? `<div class="rk-opcoes">${st.opcoes.map((o, i) => `<button type="button" data-o="${i}">${esc(o)}</button>`).join('')}</div>` : ''}
        ${st.aviso ? `<p class="rk-aviso">${esc(st.aviso)}</p>` : ''}
      </div>
      <div class="rk-botoes">${fim ? '<button type="button" class="forte" data-a="zerar">Montar de novo</button>' : `<button type="button" data-a="fazer"${st.botao ? ' class="forte"' : ''}>${st.botao ?? 'Fazer por mim'}</button>${st.n ? '<button type="button" data-a="zerar">Recomeçar</button>' : ''}`}<button type="button" data-a="som" class="rk-som" aria-pressed="${st.som}" aria-label="${st.som ? 'Desligar o som' : 'Ligar o som'}" title="Som"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${st.som ? '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>' : '<path d="m16 9.5 5 5m0-5-5 5"/>'}</svg></button></div>
      <ol class="rk-etapas">${etapas.map((t, i) => `<li><button type="button" data-e="${i}" class="${i < st.etapa ? 'feita' : ''}"${i === st.etapa ? ' aria-current="step"' : ''}>${esc(t)}</button></li>`).join('')}</ol>`;
    painel.querySelector('[aria-current]')?.parentElement.parentElement.scrollTo({ top: Math.max(0, (st.etapa - 2) * 36), left: Math.max(0, (st.etapa - 1) * 130) });
    if (fim && mudou) evento('Laboratório', { sim });
  };
  const clicar = e => {
    const b = e.target.closest('button'); if (!b) return;
    const { a, e: etapa, o } = b.dataset;
    if (o) m.escolher(+o); else if (a === 'fazer') m.fazerPorMim(); else if (a === 'zerar') m.irPara(0); else if (a === 'som') m.setSom(b.getAttribute('aria-pressed') !== 'true'); else if (etapa) m.irPara(+etapa);
    painel.querySelector(o ? `[data-o="${o}"]` : a ? `[data-a="${a}"]` : `[data-e="${etapa}"]`)?.focus({ preventScroll: true });
  };
  painel.addEventListener('click', clicar);
  m = montar(cena, desenhar);
  return { ver: v => (v === 'sala' ? m.verTudo() : m.enquadrar()), destruir() { painel.removeEventListener('click', clicar); painel.replaceChildren(); m.destruir(); } };
}
