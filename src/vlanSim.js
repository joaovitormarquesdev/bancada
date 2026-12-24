// Aula de VLAN: siga o quadro pelos cabos, mexa nas portas e veja onde ele para.
import './rotinaSim.css';
import './vlan.css';
import { APARELHOS, VLANS, corVlan, nomeDe, redeCerta, redeDeFabrica, trajeto, broadcast } from './vlanRede.js';
import { criarMapa, quadro } from './vlanMapa.js';
import { evento } from './analytics.js';

const VS = [10, 20, 30], com = f => { const p = redeCerta(); f(p); return p; };
const CASOS = [
  { t: 'Todo mundo junto', x: 'Um switch de fábrica: todas as portas na VLAN 1. Mande um broadcast do PC-ADM01, como faz quem procura um endereço IP, e veja quem escuta.', rede: redeDeFabrica, de: 'adm1', para: 'adm2', grito: true, fim: 'O financeiro e a impressora receberam sem ter nada com isso. Sem VLAN, tudo é um grupo só.' },
  { t: 'Siga a etiqueta', x: 'Agora com VLANs. Mande um quadro do PC-ADM01 para o PC-ADM02 e repare onde a etiqueta existe.', rede: redeCerta, de: 'adm1', para: 'adm2', ok: r => r.ok, fim: 'A etiqueta só existiu dentro do switch. Os dois PCs nunca souberam dela.' },
  { t: 'De um setor para outro', x: 'Mande do PC-ADM01 para o PC-FIN01. São redes diferentes. Conte por quantos cabos o quadro passa.', rede: redeCerta, de: 'adm1', para: 'fin1', ok: r => r.motivo === 'roteado', fim: 'Subiu com a etiqueta 10 e desceu com a 20. Quem troca de rede é o firewall, e é ali que você põe a regra.' },
  { t: 'O PC mudou de mesa', x: 'O PC-ADM02 foi ligado na porta 2 e não acha ninguém. Clique na porta e conserte.', rede: () => com(p => { p[2].vlan = 1; }), de: 'adm2', para: 'adm1', ok: r => r.ok, conserto: true, fim: 'Porta nova nasce na VLAN 1. É o esquecimento mais comum de todos.' },
  { t: 'Wi-Fi dos visitantes mudo', x: 'O AP transmite duas redes, mas ninguém navega. Olhe a porta 23.', rede: () => com(p => { p[23] = { modo: 'access', vlan: 10, permite: [10, 30], up: true }; }), de: 'vis', para: 'net', ok: r => r.ok, conserto: true, fim: 'Duas redes no mesmo cabo pedem trunk. Vale para AP, firewall e outro switch.' },
  { t: 'Financeiro sem internet', x: 'Os PCs do financeiro se enxergam, mas não saem para a internet. Siga o quadro até onde ele morre.', rede: () => com(p => { p[24].permite = [10, 30]; }), de: 'fin1', para: 'net', ok: r => r.ok, conserto: true, fim: 'Criar a VLAN não basta. Ela precisa estar liberada em cada trunk do caminho.' },
  { t: 'Prove que está seguro', x: 'Tente entrar no PC-FIN01 a partir do celular do visitante.', rede: redeCerta, de: 'vis', para: 'fin1', ok: r => r.motivo === 'regra', fim: 'O quadro chegou ao firewall e morreu na regra. É esse teste que você faz antes de entregar uma rede de visitantes.' },
];

export function montarVlanSim(raiz = document) {
  const host = raiz.querySelector('[data-sim-vlan]'); if (!host || host.dataset.montado) return; host.dataset.montado = '1';
  host.innerHTML = `<div class="rtn vs"><div class="rtn-topo"><div><h3>Siga o quadro</h3></div><div class="vs-casos" role="group" aria-label="Casos"></div></div>
    <div class="vs-corpo"><div class="vs-mapa"><div class="vs-svg"></div><div class="vs-quadro">${quadro(null)}</div><p class="vs-legenda" role="status"></p></div><div class="vs-lado"></div></div></div>`;
  const $ = s => host.querySelector(s), feitos = new Set();
  let k = 0, portas, de, para, sel = null, res = null, tocando = false;
  const mapa = criarMapa($('.vs-svg'), { aoPorta(n) { sel = n; mapa.parar(); tocando = false; pintar(); } });
  const legenda = (t, cls = '') => { const l = $('.vs-legenda'); l.className = `vs-legenda ${cls}`; l.textContent = t; };
  const aparelhos = (atual, fora, net) => [...Object.keys(APARELHOS), ...(net ? ['net'] : [])].filter(i => i !== fora).map(i => `<option value="${i}"${i === atual ? ' selected' : ''}>${nomeDe(i)}</option>`).join('');

  function pintar() {
    const c = CASOS[k]; mapa.desenhar(portas, sel ? [sel] : []);
    $('.vs-casos').innerHTML = CASOS.map((x, i) => `<button type="button" data-k="${i}" class="${feitos.has(i) ? 'feito' : ''}"${i === k ? ' aria-current="step"' : ''} aria-label="Caso ${i + 1}: ${x.t}${feitos.has(i) ? ', resolvido' : ''}">${feitos.has(i) ? '✓' : i + 1}</button>`).join('');
    const p = sel && portas[sel];
    $('.vs-lado').innerHTML = `<h4>${c.t}</h4><p>${c.x}</p>
      ${feitos.has(k) ? `<p class="vs-fim">${c.fim}</p>${k < CASOS.length - 1 ? '<button type="button" class="rtn-bt forte" data-a="prox">Próximo caso</button>' : '<a class="rtn-bt forte" href="#infra-vlan-lab">Configurar no terminal</a>'}` : ''}
      <div class="vs-envio"><label>De<select data-s="de">${aparelhos(de, null)}</select></label><label>Para<select data-s="para">${aparelhos(para, de, true)}</select></label></div>
      <div class="rtn-linha"><button type="button" class="rtn-bt${c.grito || feitos.has(k) ? '' : ' forte'}" data-a="enviar">${tocando ? 'Enviar de novo' : 'Enviar quadro'}</button><button type="button" class="rtn-bt${c.grito && !feitos.has(k) ? ' forte' : ''}" data-a="grito">Broadcast</button></div>
      ${p ? `<fieldset class="vs-porta"><legend>Porta ${sel}</legend><div class="vs-seg">${['access', 'trunk'].map(m => `<button type="button" data-m="${m}" aria-pressed="${p.modo === m}">${m === 'access' ? 'Access' : 'Trunk'}</button>`).join('')}</div>
        <p>${p.modo === 'access' ? 'Uma VLAN, sem etiqueta no cabo:' : 'VLANs que passam com etiqueta:'}</p><div class="vs-vlans">${(p.modo === 'access' ? [1, ...VS] : VS).map(v => `<button type="button" data-v="${v}" style="--v:${corVlan(v)}" aria-pressed="${p.modo === 'access' ? p.vlan === v : p.permite.includes(v)}"><b>${v}</b>${VLANS[v][0]}</button>`).join('')}</div></fieldset>`
    : '<p class="vs-dica">Clique em uma porta do switch para mudar a configuração dela.</p>'}`;
  }
  function abrir(i) { k = i; const c = CASOS[i]; portas = c.rede(); de = c.de; para = c.para; sel = null; tocando = false; mapa.parar(); $('.vs-quadro').innerHTML = quadro(null); legenda(c.conserto ? 'Envie o quadro para ver onde ele para.' : ''); pintar(); }
  const concluir = () => { if (!feitos.has(k)) { feitos.add(k); if (feitos.size === CASOS.length) evento('Laboratório', { sim: 'vlan-aula' }); } pintar(); };
  async function enviar() {
    tocando = true; res = trajeto(portas, de, para); const r = res, caso = k; let ult = 0;
    const chegou = await mapa.tocar(r, i => { const s = r.passos[i]; if (s.tag !== ult) { ult = s.tag; $('.vs-quadro').innerHTML = quadro(s.tag); } legenda(s.txt); });
    if (!chegou || caso !== k) return; tocando = false; legenda(r.txt, r.ok ? 'ok' : 'nao');
    if (de === CASOS[k].de && para === CASOS[k].para && CASOS[k].ok?.(r)) { concluir(); if (r.ok) mapa.svg.querySelector(`[data-no="${para}"]`)?.classList.add('chegou'); }
  }
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const { a, k: caso, m, v } = b.dataset;
    if (caso) abrir(+caso); else if (a === 'prox') { abrir(k + 1); $('.vs-lado h4').scrollIntoView({ block: 'nearest' }); } else if (a === 'enviar') enviar();
    else if (a === 'grito') { const br = broadcast(portas, de), c = CASOS[k]; if (c.grito && de === c.de) concluir(); mapa.gritar(br); $('.vs-quadro').innerHTML = quadro(null); legenda(br.vlan === null ? 'A porta recusou o quadro. Ninguém ouviu.' : `Broadcast na VLAN ${br.vlan}: ${br.ids.length ? `${br.ids.map(nomeDe).join(', ')} ${br.ids.length > 1 ? 'receberam' : 'recebeu'}.` : 'nenhum outro aparelho recebeu.'}`, 'ok'); }
    else if (m || v) {
      const p = portas[sel]; mapa.parar(); tocando = false; legenda('Porta alterada. Envie o quadro de novo.');
      if (m) p.modo = m; else if (p.modo === 'access') p.vlan = +v; else p.permite = p.permite.includes(+v) ? p.permite.filter(x => x !== +v) : [...p.permite, +v].sort((x, y) => x - y);
      pintar(); $(m ? `[data-m="${m}"]` : `[data-v="${v}"]`)?.focus();
    }
  });
  host.addEventListener('change', e => { const s = e.target.dataset.s; if (!s) return; if (s === 'de') { de = e.target.value; if (para === de) para = de === 'adm1' ? 'adm2' : 'adm1'; } else para = e.target.value; mapa.parar(); tocando = false; pintar(); $(`[data-s="${s}"]`).focus(); });
  abrir(0);
}
