// Laboratório do switch: terminal de um lado, a rede reagindo do outro. A lógica fica em vlanRede.js.
import './rotinaSim.css';
import './vlan.css';
import { novoSwitch, prompt, executar, completar, religar, sugerir, MISSOES, CHAMADOS, abrirChamado, chamadoResolvido, trajeto, nomeDe } from './vlanRede.js';
import { criarMapa } from './vlanMapa.js';
import { evento } from './analytics.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const TESTES = [['adm1', 'adm2'], ['fin1', 'net'], ['cel', 'net'], ['vis', 'net'], ['vis', 'fin1', 'barrar']];

export function montarVlanCli(raiz = document) {
  const host = raiz.querySelector('[data-sim-vlan-cli]'); if (!host || host.dataset.montado) return; host.dataset.montado = '1';
  host.innerHTML = `<div class="rtn vc"><div class="vc-missao" role="status"></div><div class="vc-corpo">
    <div class="vc-term"><div class="vc-log" tabindex="0" role="log" aria-label="Saída do terminal"></div><form autocomplete="off"><label></label><input spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Comando do switch" enterkeyhint="send"></form></div>
    <div class="vc-rede"><div class="vc-svg"></div><p class="vs-legenda" role="status"></p><div class="vc-testes" role="group" aria-label="Testes de comunicação"></div></div></div></div>`;
  const $ = s => host.querySelector(s), entrada = $('input'), hist = [];
  let st = novoSwitch(), pos = 0, chamado = null, dica = false, fechados = 0, antes = -1, acabou = false;
  const mapa = criarMapa($('.vc-svg'));
  const legenda = (t, cls = '') => { const l = $('.vs-legenda'); l.className = `vs-legenda ${cls}`; l.textContent = t; };
  const intro = () => st.linhas.push({ tipo: 'sys', txt: 'Conectado a SW-CORP-01 pela porta console.\n? mostra os comandos, Tab completa e a seta para cima repete.' });

  function missao() {
    const feitas = MISSOES.map(m => m.ok(st)), k = feitas.indexOf(false), sug = sugerir(st);
    let html;
    if (chamado !== null) {
      const c = CHAMADOS[chamado], ok = chamadoResolvido(st, chamado), pronto = ok && !st.mudou;
      if (pronto && fechados === chamado) { fechados += 1; if (fechados === CHAMADOS.length && !acabou) { acabou = true; evento('Laboratório', { sim: 'vlan-cli' }); } }
      html = `<div class="vc-txt"><h3>Chamado ${chamado + 1} de ${CHAMADOS.length}${pronto ? ': resolvido' : ''}</h3><p>${pronto ? c.fim : ok ? 'Voltou a funcionar. Falta salvar com write memory.' : `"${c.fala}"`}</p>${dica && !ok ? `<p class="vc-dica">${c.dica}</p>` : ''}</div>
        <div class="rtn-linha">${pronto ? chamado < CHAMADOS.length - 1 ? '<button type="button" class="rtn-bt forte" data-a="chamado">Próximo chamado</button>' : '<button type="button" class="rtn-bt forte" data-a="zerar">Recomeçar do zero</button>' : `<button type="button" class="rtn-bt forte" data-a="reproduzir">Ver o defeito</button><button type="button" class="rtn-bt" data-a="dica">Dica</button>`}</div>`;
    } else if (k < 0) {
      html = '<div class="vc-txt"><h3>Switch no ar</h3><p>Três setores separados, visitantes só na internet e tudo salvo. Agora a parte de todo dia: alguém mexeu e parou de funcionar.</p></div><div class="rtn-linha"><button type="button" class="rtn-bt forte" data-a="chamado">Atender um chamado</button><button type="button" class="rtn-bt" data-a="luz">Queda de luz</button></div>';
    } else {
      html = `<div class="vc-txt"><h3>${k + 1}. ${MISSOES[k].t}</h3><p>${MISSOES[k].x}</p></div><div class="rtn-linha"><button type="button" class="rtn-bt" data-a="fazer">Digitar por mim: <code>${esc(sug)}</code></button><button type="button" class="rtn-bt" data-a="luz">Queda de luz</button></div>`;
      if (antes >= 0 && k > antes) html = html.replace('vc-txt', 'vc-txt novo'); antes = k;
    }
    $('.vc-missao').innerHTML = `${chamado === null ? `<ol class="vc-prog" aria-label="Missões">${feitas.map((f, i) => `<li class="${f ? 'feito' : ''}${i === k ? ' agora' : ''}">${f ? '✓' : i + 1}</li>`).join('')}</ol>` : ''}${html}`;
  }
  function rede() {
    mapa.desenhar(st.portas, st.modo === 'if' ? st.ifs : []);
    $('.vc-testes').innerHTML = TESTES.map(([a, b, barrar], i) => { const r = trajeto(st.portas, a, b), bom = barrar ? r.motivo === 'regra' : r.ok; return `<button type="button" data-t="${i}" class="${bom ? 'bom' : 'ruim'}"><i aria-hidden="true">${bom ? '✓' : '✕'}</i><span>${barrar ? 'Visitante barrado no financeiro' : `${nomeDe(a)} para ${b === 'net' ? 'internet' : nomeDe(b)}`}</span></button>`; }).join('');
  }
  function terminal() {
    const log = $('.vc-log'); log.innerHTML = st.linhas.slice(-160).map(l => `<div class="${l.tipo}">${esc(l.txt)}</div>`).join(''); log.scrollTop = log.scrollHeight;
    $('.vc-term label').textContent = prompt(st);
  }
  const tudo = () => { terminal(); rede(); missao(); };
  function rodar(c) { if (c.trim()) { hist.push(c.trim()); pos = hist.length; } mapa.parar(); legenda(''); executar(st, c); tudo(); }
  async function testar(a, b) { const r = trajeto(st.portas, a, b); if (await mapa.tocar(r, i => legenda(r.passos[i].txt), 0.7)) legenda(r.txt, r.ok ? 'ok' : 'nao'); }

  $('form').addEventListener('submit', e => { e.preventDefault(); const c = entrada.value; entrada.value = ''; rodar(c); });
  entrada.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && pos > 0) { e.preventDefault(); entrada.value = hist[--pos]; } else if (e.key === 'ArrowDown' && hist.length) { e.preventDefault(); pos = Math.min(hist.length, pos + 1); entrada.value = hist[pos] ?? ''; }
    else if (e.key === 'Tab' && entrada.value.trim() && !e.shiftKey) { e.preventDefault(); entrada.value = completar(st, entrada.value); }
    else if (e.key.toLowerCase() === 'z' && e.ctrlKey && ['config', 'vlan', 'if'].includes(st.modo)) { e.preventDefault(); entrada.value = ''; rodar('end'); }
  });
  $('.vc-term').addEventListener('click', () => { if (!String(getSelection())) entrada.focus({ preventScroll: true }); });
  host.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const { a, t } = b.dataset;
    if (t) testar(...TESTES[t].slice(0, 2));
    else if (a === 'fazer') { rodar(sugerir(st)); $('[data-a="fazer"], [data-a="chamado"]')?.focus({ preventScroll: true }); }
    else if (a === 'luz') { const perdeu = st.mudou; mapa.parar(); $('.vc').classList.add('sem-luz'); legenda('Sem luz...'); await new Promise(r => { setTimeout(r, 1100); }); $('.vc').classList.remove('sem-luz'); religar(st); antes = -1; st.linhas = []; intro(); tudo(); legenda(perdeu ? 'O switch religou com a última configuração salva. O resto se perdeu.' : 'O switch religou igual: estava tudo salvo.', perdeu ? 'nao' : 'ok'); }
    else if (a === 'chamado') { chamado = chamado === null ? 0 : chamado + 1; st = abrirChamado(chamado); dica = false; intro(); mapa.parar(); legenda(''); tudo(); }
    else if (a === 'dica') { dica = true; missao(); }
    else if (a === 'reproduzir') testar(CHAMADOS[chamado].de, CHAMADOS[chamado].para);
    else if (a === 'zerar') { st = novoSwitch(); chamado = null; fechados = 0; antes = -1; intro(); mapa.parar(); legenda(''); tudo(); }
  });
  intro(); tudo();
}
