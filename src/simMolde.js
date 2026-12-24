// Moldura comum dos simuladores com missões: números no topo, pedido, corpo e uma linha de resposta embaixo.
import './praticas.css';
import './linuxSims.css';
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function montarTodos(raiz, chave, montar) { for (const h of raiz.querySelectorAll(`[data-sim-${chave}]`)) if (!h.dataset.montado) { h.dataset.montado = '1'; montar(h); } }
export function molde(host, { classe, nome, missoes, corpo, aoAbrir, dica }) {
  const feitas = new Set(), $ = s => host.querySelector(s); let n = 0, dicas = 0;
  host.innerHTML = `<section class="cc ls ${classe}" aria-label="${nome}"><header class="cc-topo"><div class="ls-ns" role="group" aria-label="Missões">${missoes.map((c, i) => `<button type="button" data-n="${i}" aria-label="Missão ${i + 1}: ${esc(c.titulo)}">${i + 1}</button>`).join('')}</div><p data-pedido></p></header>${corpo}
    <footer class="ls-pe"><p class="ls-fala" role="status"></p><button type="button" class="ls-bt claro" data-dica>Dica</button><button type="button" class="ls-bt" data-prox hidden>Próxima missão</button></footer></section>`;
  const m = {
    $, get n() { return n; }, feita: () => feitas.has(n),
    fala(t, c = '') { $('.ls-fala').textContent = t; $('.ls-fala').className = `ls-fala ${c}`; },
    venceu() { if (feitas.has(n)) return false; feitas.add(n); host.querySelectorAll('[data-n]')[n].className = 'ok'; const fim = feitas.size === missoes.length; m.fala(`Certo. ${missoes[n].porque}${fim ? ' Você resolveu todas.' : ''}`, 'ok'); $('[data-prox]').hidden = fim; return true; },
    abrir(i) { n = i; dicas = 0; $('[data-pedido]').innerHTML = `<b>${missoes[i].titulo}.</b> ${missoes[i].pedido}`; host.querySelectorAll('[data-n]').forEach((b, k) => { b.className = feitas.has(k) ? 'ok' : ''; b.setAttribute('aria-current', k === i); }); $('[data-prox]').hidden = true; aoAbrir(i, m); },
  };
  host.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; const d = b.dataset; if (d.n) m.abrir(+d.n); else if ('prox' in d) m.abrir(missoes.findIndex((_, k) => !feitas.has(k))); else if ('dica' in d) m.fala(dica(n, dicas++), 'dica'); });
  return m;
}
