// Montador de agendamento do cron: escreva os cinco campos e veja a semana inteira se pintar.
import './praticas.css';
import './linuxSims.css';
import { lerCron, proximas, frase, igual, DESAFIOS_CRON, DIAS, CAMPOS } from './cronCore.js';
const HOJE = new Date(2026, 11, 14, 0, 0);   // segunda-feira
const ATALHOS = [['*', 'qualquer'], ['*/15', 'de 15 em 15'], ['1-5', 'de 1 até 5'], ['8,18', '8 e 18']];
export function montarCron(raiz = document) { for (const h of raiz.querySelectorAll('[data-sim-cron]')) if (!h.dataset.montado) { h.dataset.montado = '1'; montar(h); } }
function montar(host) {
  let n = 0; const feitas = new Set(), $ = s => host.querySelector(s), $$ = s => [...host.querySelectorAll(s)];
  const sem = [1, 2, 3, 4, 5, 6, 0];
  host.innerHTML = `<section class="cc ls" aria-label="Montador de agendamento"><header class="cc-topo"><div class="ls-ns" role="group" aria-label="Pedidos">${DESAFIOS_CRON.map((_, i) => `<button type="button" data-n="${i}" aria-label="Pedido ${i + 1}">${i + 1}</button>`).join('')}</div><p data-pedido></p></header>
    <form class="cr-linha"><div class="cr-campos">${CAMPOS.map(([nome], i) => `<label><input data-c="${i}" autocomplete="off" spellcheck="false" maxlength="14"><span>${nome}</span></label>`).join('')}</div><code>/home/aluno/tarefa.sh</code><button class="ls-bt">Conferir</button></form>
    <div class="cr-atalhos">${ATALHOS.map(([v, t]) => `<button type="button" data-v="${v}"><code>${v}</code> ${t}</button>`).join('')}</div>
    <div class="cr-meio"><div class="cr-sem"><div class="cr-horas"><span></span>${[0, 6, 12, 18].map(h => `<b style="grid-column:${h + 2} / span 6">${h}h</b>`).join('')}</div>${sem.map(d => `<div class="cr-dia"><span>${DIAS[d].slice(0, 3)}</span>${Array.from({ length: 24 }, (_, h) => `<i data-q="${d}-${h}"></i>`).join('')}</div>`).join('')}</div>
    <div class="cr-lado"><p class="cr-frase" aria-live="polite"></p><h4>Próximas vezes</h4><ol></ol></div></div>
    <footer class="ls-pe"><p class="ls-fala" role="status"></p><button type="button" class="ls-bt" data-prox hidden>Próximo pedido</button></footer></section>`;
  const ins = $$('[data-c]'), expr = () => ins.map(i => i.value.trim() || '?').join(' ');
  let foco = ins[0]; const fala = (t, c = '') => { $('.ls-fala').textContent = t; $('.ls-fala').className = `ls-fala ${c}`; };
  const desenha = () => {
    const c = lerCron(expr()); ins.forEach((x, i) => x.setAttribute('aria-invalid', Boolean(c.erro) && c.onde === i));
    $('.cr-frase').textContent = c.erro || frase(c); $('.cr-frase').classList.toggle('ruim', Boolean(c.erro));
    const conta = {};
    if (c.campos) for (const x of proximas(c, new Date(HOJE.getTime() - 60000), 10080)) { if (x - HOJE >= 7 * 864e5) break; const k = `${x.getDay()}-${x.getHours()}`; conta[k] = (conta[k] || 0) + 1; }
    $$('[data-q]').forEach(q => { const v = conta[q.dataset.q] || 0; q.className = v ? (v > 11 ? 'muito' : 'on') : ''; q.textContent = v > 1 ? v : ''; });
    $('.cr-lado ol').innerHTML = c.campos ? proximas(c, HOJE, 5).map(x => `<li>${DIAS[x.getDay()]}, ${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')} <b>${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}</b></li>`).join('') || '<li>Nunca: essa data não existe.</li>' : '';
  };
  const abrir = i => {
    n = i; const d = DESAFIOS_CRON[n]; $('[data-pedido]').innerHTML = `<b>Pedido ${n + 1}.</b> ${d.pede}`; d.inicio.split(' ').forEach((v, k) => { ins[k].value = v; });
    $$('[data-n]').forEach((b, k) => { b.className = feitas.has(k) ? 'ok' : ''; b.setAttribute('aria-current', k === n); }); $('[data-prox]').hidden = true; desenha(); fala('Mude os campos e veja a semana. Cada quadradinho é uma hora.');
  };
  ins.forEach(i => { i.addEventListener('focus', () => { foco = i; }); i.addEventListener('input', desenha); });
  host.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) abrir(+b.dataset.n); else if (b.dataset.v) { foco.value = b.dataset.v; foco.focus(); desenha(); } else if ('prox' in b.dataset) abrir(DESAFIOS_CRON.findIndex((_, k) => !feitas.has(k))); });
  $('form').addEventListener('submit', e => {
    e.preventDefault(); const c = lerCron(expr()), d = DESAFIOS_CRON[n]; if (c.erro) return fala(c.erro, 'ruim');
    if (!igual(expr(), d.certo)) return fala(`Ainda não: do jeito que está, roda ${frase(c)[0].toLowerCase()}${frase(c).slice(1)} ${d.dica}`, 'ruim');
    feitas.add(n); $$('[data-n]')[n].className = 'ok'; const fim = feitas.size === DESAFIOS_CRON.length; fala(fim ? 'Certo. Os seis pedidos estão agendados.' : 'Certo. É isso que vai no crontab.', 'ok'); $('[data-prox]').hidden = fim;
  });
  abrir(0);
}
