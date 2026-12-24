// Simulador de controladora de access points (jeito de Omada e UniFi): missão em cima, mapa do andar de um lado, painel do outro.
import './rotinaSim.css';
import './controladora.css';
import { evento } from './analytics.js';
import { sinalDe, corSinal, BOM } from './sinalWifi.js';
import { PLANTA, PAREDES, SALAS, VLANS, CLIENTES, CAMINHO, MISSOES, novoEstado, ativos, conexao, choca, caminhada } from './wifiRede.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const U = 32, W = PLANTA.w * U, H = PLANTA.h * U;
const COR_CANAL = { 1: '#3f7fd6', 3: '#b0568f', 6: '#2f9e6b', 11: '#8a5cc9' }, COR_AP = { ap1: '#3f7fd6', ap2: '#e08a1e', ap3: '#8a5cc9' };
const POT = { baixa: 'Baixa', media: 'Média', alta: 'Alta' }, FAIXA = { dual: '2,4 e 5 GHz', 24: 'Só 2,4 GHz', 5: 'Só 5 GHz' };
const IP = { ap1: '192.168.10.21', ap2: '192.168.10.22', ap3: '192.168.10.23' };
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function montarControladora(raiz = document) {
  const host = raiz.querySelector('#sim-controladora');
  if (!host || host.dataset.montado === '1') return;
  host.dataset.montado = '1';
  let e, m, feito, aba, camada, form, enviando, andando = 0;
  const zerar = () => { e = novoEstado(); m = 0; feito = false; aba = MISSOES[0].aba; camada = MISSOES[0].camada; form = null; enviando = new Set(); andando++; };
  zerar();

  host.innerHTML = `<div class="ct rtn">
    <div class="ct-topo"><b class="ct-marca">Controladora</b><span>Escritório Central</span><ol class="ct-prog" aria-label="Missões"></ol><button type="button" data-a="zerar">Recomeçar</button></div>
    <div class="ct-missao" role="status"></div>
    <div class="ct-corpo">
      <div class="ct-mapa"><div class="ct-barra"><div class="ct-seg" role="group" aria-label="O que o mapa mostra"><button type="button" data-camada="sinal">Sinal 5 GHz</button><button type="button" data-camada="canais">Canais 2,4 GHz</button></div><button type="button" class="rtn-bt" data-a="andar">Caminhar</button></div>
        <svg viewBox="-6 -6 ${W + 12} ${H + 12}" role="group" aria-label="Planta do andar"></svg><div class="ct-tira" aria-hidden="true"></div><p class="ct-leg" aria-live="polite"></p></div>
      <div class="ct-lado"><div class="ct-abas" role="tablist"><button type="button" role="tab" data-aba="aps">Dispositivos</button><button type="button" role="tab" data-aba="redes">Redes Wi-Fi</button><button type="button" role="tab" data-aba="clientes">Clientes</button></div><div class="ct-painel" role="tabpanel"></div></div>
    </div></div>`;
  const $ = s => host.querySelector(s), svg = $('svg');

  // ---------- mapa ----------
  function calor() {
    const c = document.createElement('canvas'), n = 4; c.width = PLANTA.w * n; c.height = PLANTA.h * n; const x = c.getContext('2d'), lista = ativos(e);
    for (let i = 0; i < c.width; i++) for (let j = 0; j < c.height; j++) {
      const p = { x: (i + 0.5) / n, y: (j + 0.5) / n }, s = lista.map(a => [a, sinalDe(a, p, PAREDES, camada === 'sinal' ? 5 : 24)]).sort((a, b) => b[1] - a[1]);
      if (camada === 'sinal') x.fillStyle = corSinal(s[0][1]);
      else { const briga = s.slice(1).some(([a, d]) => d > -72 && choca(a, s[0][0])); x.fillStyle = briga && (i + j) % 6 < 3 ? '#d23c30' : COR_CANAL[s[0][0].canal]; }
      x.fillRect(i, j, 1, 1);
    }
    return c.toDataURL();
  }
  const COR_P = { concreto: ['#6b707c', 9], drywall: ['#b8a988', 5], vidro: ['#7cb8d4', 5] };
  function mapa() {
    const cli = Object.entries(CLIENTES).map(([id, c]) => {
      const x = conexao(e, id), lig = x.ok ? `<path d="M${c.x * U} ${c.y * U}L${x.ap.x * U} ${x.ap.y * U}" stroke="#23263a" stroke-width="2" stroke-dasharray="3 7"/>` : '';
      return [lig, `<g class="ct-cli${x.ok ? '' : ' fora'}" data-cli="${id}" role="button" tabindex="0" aria-label="${c.nome}, ${x.ok ? `ligado no ${x.ap.nome}` : 'sem conexão'}" transform="translate(${c.x * U} ${c.y * U})"><rect x="-17" y="-17" width="34" height="34" rx="9"/>${{ note: '<path d="M-8-7H8V4H-8zM-11 8h22"/>', visita: '<path d="M-5-10H5V10H-5zM-1 7h2"/>', tv: '<path d="M-10-8h20V5h-20zM-4 9h8"/>', cam: '<path d="M-10-6H4V6H-10zM4-2l6-4V6L4 2z"/>' }[id]}${x.ok ? '' : '<circle class="x" cx="15" cy="-15" r="8"/><path class="xx" d="m12-18 6 6m0-6-6 6"/>'}</g>`];
    });
    const ap = a => `<g class="ct-ap${a.adotado ? '' : ' novo'}${enviando.has(a.id) ? ' envia' : ''}${form?.ap === a.id ? ' sel' : ''}" data-ap="${a.id}" role="button" tabindex="0" aria-label="${a.nome}, ${a.adotado ? `canal ${a.canal}, potência ${POT[a.potencia]}` : 'aguardando adoção'}" transform="translate(${a.x * U} ${a.y * U})"><circle class="onda" r="24"/><circle r="21"/><circle class="luz" r="9"/><text y="42" text-anchor="middle">${a.nome}</text><text class="sub" y="59" text-anchor="middle">${!a.adotado ? 'aguardando adoção' : enviando.has(a.id) ? 'atualizando' : camada === 'canais' ? `canal ${a.canal}` : `potência ${POT[a.potencia].toLowerCase()}`}</text></g>`;
    svg.innerHTML = `<image href="${calor()}" width="${W}" height="${H}" preserveAspectRatio="none" opacity=".5"/>
      <rect width="${W}" height="${H}" fill="none" stroke="#23263a" stroke-width="6"/>${PAREDES.map(([a, b, c, d, t]) => `<path d="M${a * U} ${b * U}L${c * U} ${d * U}" stroke="${COR_P[t][0]}" stroke-width="${COR_P[t][1]}"/>`).join('')}
      ${SALAS.map(([t, x, y]) => `<text class="ct-sala" x="${x * U}" y="${y * U}" text-anchor="middle">${t}</text>`).join('')}
      <path class="ct-rota" d="M${CAMINHO.map(([x, y]) => `${x * U} ${y * U}`).join('L')}"/>
      ${cli.map(c => c[0]).join('')}${cli.map(c => c[1]).join('')}${e.aps.map(ap).join('')}
      <g class="ct-anda" style="display:none"><path class="fio"/><g class="eu"><circle r="17"/><path d="M-5-9H5V9H-5z"/></g><g class="fala"><rect x="-62" y="-54" width="124" height="28" rx="8"/><text y="-35" text-anchor="middle"></text></g></g>`;
    host.querySelectorAll('[data-camada]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.camada === camada)));
  }
  const legenda = t => { $('.ct-leg').innerHTML = t ?? (camada === 'sinal'
    ? '<i style="--c:#1f9d55"></i>ótimo <i style="--c:#8cc63f"></i>bom <i style="--c:#f0b429"></i>chamada trava <i style="--c:#d64545"></i>quase nada'
    : `${[...new Set(ativos(e).map(a => a.canal))].sort((a, b) => a - b).map(c => `<i style="--c:${COR_CANAL[c]}"></i>canal ${c} `).join('')}<i class="lista"></i>dois APs se atrapalham`); };

  // ---------- caminhada: o celular anda e a tira embaixo guarda qual AP atendeu ----------
  function caminhar() {
    const r = caminhada(e), minha = ++andando, dur = quieto() ? 600 : 6500, t0 = performance.now(), tira = $('.ct-tira');
    camada = 'sinal'; mapa(); const grupo = $('.ct-anda'); grupo.style.display = '';
    tira.innerHTML = '<div></div>'; tira.classList.add('on'); $('[data-a="andar"]').disabled = true; let feitos = 0, ultimo = null; const linha = tira.firstChild;
    const passo = t => {
      if (minha !== andando || !host.isConnected) return;
      const k = Math.min(1, Math.max(0, (t - t0) / dur)), i = Math.round(k * (r.passos.length - 1)), p = r.passos[i], a = e.aps.find(x => x.id === p.ap);
      grupo.querySelector('.eu').setAttribute('transform', `translate(${p.x * U} ${p.y * U})`); grupo.querySelector('.fala').setAttribute('transform', `translate(${Math.min(W - 66, Math.max(66, p.x * U))} ${p.y * U})`);
      const fio = grupo.querySelector('.fio'); fio.setAttribute('d', `M${p.x * U} ${p.y * U}L${a.x * U} ${a.y * U}`); fio.setAttribute('stroke', p.trava ? '#c23b30' : COR_AP[a.id]);
      grupo.classList.toggle('trava', p.trava); grupo.querySelector('.fala text').textContent = p.trava ? 'chamada travou' : 'chamada ok';
      for (; feitos <= i; feitos++) { const q = r.passos[feitos], ch = q.trava ? 'x' : q.ap; if (ch !== ultimo) { linha.insertAdjacentHTML('beforeend', `<span style="--c:${q.trava ? '#c23b30' : COR_AP[q.ap]};flex:1">${q.trava ? 'travou' : e.aps.find(z => z.id === q.ap).nome}</span>`); ultimo = ch; } else linha.lastChild.style.flexGrow = +linha.lastChild.style.flexGrow + 1; }
      linha.style.width = `${k * 100}%`;
      if (k < 1) { requestAnimationFrame(passo); return; }
      $('[data-a="andar"]').disabled = false; e.caminhou = true;
      const ruim = r.passos.find(q => q.trava), seg = ruim && e.aps.find(x => x.id === ruim.ap);
      const aviso = seg ? `O celular ouvia o ${seg.nome} a ${ruim.desce} dBm e não quis trocar. Mas o ${seg.nome} ouvia o celular a só ${ruim.sobe} dBm, e a voz sumiu.` : '';
      legenda(seg ? `<b>${esc(aviso)}</b>` : 'O celular trocou de AP na hora certa, sem derrubar a chamada.'); conferir();
    };
    legenda('A cor da linha e da faixa embaixo mostra qual AP está atendendo.'); requestAnimationFrame(passo);
  }

  // ---------- painel ----------
  const op = (lista, atual) => lista.map(([v, t]) => `<option value="${v}"${String(v) === String(atual) ? ' selected' : ''}>${t}</option>`).join('');
  const est = (ok, t) => `<span class="ct-est ${ok}">${t}</span>`;
  function pAps() {
    const a = e.aps.find(x => x.id === form?.ap);
    if (a?.adotado) return `<form data-form="ap"><h4 tabindex="-1">${a.nome}</h4><p class="ct-sub">${IP[a.id]}, porta em trunk com PoE+</p>
      <label>Canal em 2,4 GHz<select name="canal">${op([1, 3, 6, 11].map(c => [c, `Canal ${c}`]), a.canal)}</select></label>
      <label>Canal em 5 GHz<select disabled><option>Automático</option></select></label>
      <label>Potência<select name="potencia">${op(Object.entries(POT), a.potencia)}</select></label>
      <label class="ct-check"><input type="checkbox" name="todos"> Usar esta potência em todos os APs</label>
      <div class="rtn-linha"><button class="rtn-bt forte">Aplicar</button><button type="button" class="rtn-bt" data-a="voltar">Voltar</button></div></form>`;
    return `<ul class="ct-lista">${e.aps.map(x => `<li>${x.adotado ? `<button type="button" data-ap="${x.id}"><b>${x.nome}</b>${enviando.has(x.id) ? est('meio', 'Atualizando') : est('bom', 'No ar')}<small>canal ${x.canal}, potência ${POT[x.potencia].toLowerCase()}, ${(n => `${n} aparelho${n === 1 ? '' : 's'}`)(Object.keys(CLIENTES).filter(c => conexao(e, c).ap === x).length)}</small></button>`
      : `<div><b>${x.nome}</b>${est('meio', 'Pendente')}<small>${IP[x.id]}, encontrado na rede agora</small><button type="button" class="rtn-bt forte" data-adotar="${x.id}">Adotar</button></div>`}</li>`).join('')}</ul>`;
  }
  function pRedes() {
    if (form?.rede) {
      const r = form.rede === 'nova' ? { nome: '', senha: '', banda: 'dual', vlan: 10, isolar: false } : e.redes.find(x => x.id === form.rede);
      return `<form data-form="rede"><h4 tabindex="-1">${form.rede === 'nova' ? 'Nova rede Wi-Fi' : esc(r.nome)}</h4>
        <label>Nome (SSID)<input name="nome" maxlength="24" value="${esc(r.nome)}" autocomplete="off"></label><label>Senha<input name="senha" maxlength="28" value="${esc(r.senha)}" autocomplete="off"></label>
        <div class="ct-par"><label>Faixa<select name="banda">${op(Object.entries(FAIXA).sort((a, b) => (b[0] === 'dual') - (a[0] === 'dual')), r.banda)}</select></label><label>VLAN<select name="vlan">${op(Object.entries(VLANS).map(([v, n]) => [v, `${v}, ${n}`]), r.vlan)}</select></label></div>
        <label class="ct-check"><input type="checkbox" name="isolar"${r.isolar ? ' checked' : ''}> Isolar clientes: um aparelho não enxerga o outro</label><p class="ct-erro" role="alert" hidden></p>
        <div class="rtn-linha"><button class="rtn-bt forte">${form.rede === 'nova' ? 'Criar em todos os APs' : 'Salvar em todos os APs'}</button><button type="button" class="rtn-bt" data-a="voltar">Voltar</button></div></form>`;
    }
    return `<ul class="ct-lista">${e.redes.map(r => `<li><button type="button" data-rede="${r.id}"><b>${esc(r.nome)}</b>${est(r.ativo ? 'bom' : 'ruim', `VLAN ${r.vlan}`)}<small>${FAIXA[r.banda]}, ${r.isolar ? 'clientes isolados' : 'clientes se enxergam'}</small></button></li>`).join('')}</ul>${e.redes.length < 4 ? '<button type="button" class="rtn-bt forte" data-rede="nova">Criar rede Wi-Fi</button>' : ''}`;
  }
  function pClientes() {
    return `<ul class="ct-lista ct-clis">${Object.entries(CLIENTES).map(([id, c]) => { const x = conexao(e, id), perigo = x.ok && x.servidor && id === 'visita'; return `<li class="${form?.cli === id ? 'sel' : ''}"><div><b>${c.nome}</b>${est(!x.ok ? 'ruim' : x.dbm >= BOM ? 'bom' : 'meio', x.ok ? `${x.dbm} dBm` : 'Sem conexão')}
      <small>${x.ok ? `${esc(x.rede.nome)}, ${x.banda === 5 ? '5' : '2,4'} GHz no ${x.ap.nome}<br>${x.ip}, ${x.servidor ? `<span class="${perigo ? 'ct-mal' : ''}">chega no servidor e na internet</span>` : 'só sai para a internet'}` : esc(x.motivo)}</small>${!x.ok && x.rede ? `<button type="button" class="rtn-bt" data-rede="${x.rede.id}">Abrir a rede ${esc(x.rede.nome)}</button>` : ''}</div></li>`; }).join('')}</ul>`;
  }
  function painel(foco) {
    host.querySelectorAll('[data-aba]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.aba === aba)));
    $('.ct-painel').innerHTML = { aps: pAps, redes: pRedes, clientes: pClientes }[aba]();
    if (foco) $('.ct-painel h4')?.focus({ preventScroll: true });
  }
  function missao(novo) {
    const q = MISSOES[m], el = $('.ct-missao');
    $('.ct-prog').innerHTML = MISSOES.map((x, i) => `<li class="${i < m || (i === m && feito) ? 'ok' : ''}"${i === m ? ' aria-current="step"' : ''}>${i < m || (i === m && feito) ? '✓' : i + 1}</li>`).join('');
    el.className = `ct-missao${feito ? ' feita' : ''}${novo ? ' novo' : ''}`; if (novo) { el.classList.remove('novo'); void el.offsetWidth; el.classList.add('novo'); }
    el.innerHTML = !q ? '<div><b>Rede entregue</b><p>Três APs, canais limpos, roaming, visitantes isolados e câmera no ar. Continue mexendo à vontade.</p></div>'
      : `<div><b>${feito ? 'Feito: ' : `${m + 1}. `}${q.titulo}</b><p>${feito ? q.fim : q.texto}</p></div>${feito ? `<button type="button" class="rtn-bt forte" data-a="prox">${m + 1 < MISSOES.length ? 'Próxima' : 'Concluir'}</button>` : ''}`;
  }
  function conferir() { if (!feito && MISSOES[m]?.ok(e)) { feito = true; missao(true); evento('controladora_missao', { missao: MISSOES[m].id }); } }
  const tudo = foco => { mapa(); painel(foco); legenda(); };
  // como na vida real, a configuração leva um instante para chegar nos APs
  function enviar(ids, mudar) {
    ids.forEach(i => enviando.add(i)); form = null; andando++; $('[data-a="andar"]').disabled = false; $('.ct-tira').classList.remove('on'); mapa(); painel(); legenda('Enviando a configuração para ' + (ids.length > 1 ? `${ids.length} APs ao mesmo tempo.` : 'o AP.'));
    const de = e; setTimeout(() => { if (de !== e || !host.isConnected) return; enviando.clear(); mudar(); tudo(); conferir(); }, quieto() ? 100 : 1200);
  }

  function clicar(b) {
    const d = b.dataset;
    if (d.a === 'zerar') { zerar(); $('.ct-tira').classList.remove('on'); $('[data-a="andar"]').disabled = false; missao(true); tudo(); }
    else if (d.a === 'prox') { m++; feito = false; const q = MISSOES[m]; if (q) { aba = q.aba; camada = q.camada; } form = null; e.caminhou = false; andando++; $('.ct-tira').classList.remove('on'); missao(true); tudo(); conferir(); }
    else if (d.a === 'andar') caminhar();
    else if (d.a === 'voltar') { form = null; tudo(); }
    else if (d.camada) { camada = d.camada; andando++; $('[data-a="andar"]').disabled = false; mapa(); legenda(); }
    else if (d.aba) { aba = d.aba; form = null; painel(); }
    else if (d.adotar) enviar([d.adotar], () => { e.aps.find(a => a.id === d.adotar).adotado = true; });
    else if (d.ap) { aba = 'aps'; form = { ap: d.ap }; tudo(true); }
    else if (d.rede) { aba = 'redes'; form = { rede: d.rede }; painel(true); }
    else if (d.cli) { aba = 'clientes'; form = { cli: d.cli }; painel(); $('.ct-clis .sel')?.scrollIntoView({ block: 'nearest' }); }
  }
  host.addEventListener('click', ev => { const b = ev.target.closest('button[data-a], button[data-camada], button[data-aba], button[data-adotar], button[data-ap], button[data-rede], g[data-ap], g[data-cli]'); if (b) clicar(b); });
  host.addEventListener('keydown', ev => { const g = ev.target.closest('g[role="button"]'); if (g && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); clicar(g); } });
  host.addEventListener('submit', ev => {
    ev.preventDefault(); const f = ev.target, v = Object.fromEntries(new FormData(f));
    if (f.dataset.form === 'ap') { const id = form.ap, alvos = v.todos ? ativos(e).map(a => a.id) : [id]; enviar(alvos, () => { e.aps.forEach(a => { if (a.id === id) a.canal = +v.canal; if (alvos.includes(a.id)) a.potencia = v.potencia; }); if (MISSOES[m]?.id === 'andar' && !feito) legenda('Potência aplicada. Aperte Caminhar para testar.'); }); return; }
    const nome = v.nome.trim(), qual = form.rede, erro = !nome ? 'Dê um nome para a rede.' : v.senha.length < 8 ? 'A senha precisa de 8 caracteres ou mais. É regra do WPA2 e do WPA3.' : e.redes.some(r => r.id !== qual && r.nome.toLowerCase() === nome.toLowerCase()) ? 'Já existe uma rede com esse nome.' : '';
    if (erro) { const p = f.querySelector('.ct-erro'); p.textContent = erro; p.hidden = false; f.elements[/senha/.test(erro) ? 'senha' : 'nome'].focus(); return; }
    const dados = { nome, senha: v.senha, banda: v.banda, vlan: +v.vlan, isolar: !!v.isolar };
    enviar(ativos(e).map(a => a.id), () => { if (qual === 'nova') e.redes.push({ id: `r${Date.now()}`, ativo: true, ...dados }); else Object.assign(e.redes.find(r => r.id === qual), dados); if (dados.vlan === 30) aba = 'clientes'; });
  });
  missao(); tudo();
}
