// "Um escritório do zero": escolher a sala técnica, cobrir o Wi-Fi, comprar os equipamentos e inaugurar.
import './rotinaSim.css';
import './infraSim.css';
import { planejarRede } from './calcRede.js';
import { melhorAp, corSinal, BOM } from './sinalWifi.js';
import { evento } from './analytics.js';

const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = n => Math.round(n).toLocaleString('pt-BR');
const mesas = (x0, y0, cols, lins, dx, dy) => Array.from({ length: cols * lins }, (_, i) => ['pc', x0 + (i % cols) * dx, y0 + Math.floor(i / cols) * dy]);

// medidas em metros
export const CLIENTES = [
  { id: 'conta', nome: 'Contabilidade', pedido: '14 pessoas em uma sala de 32 por 18 metros.', w: 32, h: 18,
    paredes: [[10, 0, 10, 7, 'drywall'], [0, 7, 7, 7, 'drywall'], [22, 0, 22, 7, 'vidro'], [22, 7, 29, 7, 'vidro'], [13, 11, 13, 18, 'concreto'], [19, 11, 19, 18, 'concreto'], [13, 11, 17, 11, 'concreto'], [0, 12, 8, 12, 'drywall'], [9.4, 12, 13, 12, 'drywall'], [9.4, 12, 9.4, 16.2, 'drywall'], [9.4, 16.2, 11.2, 16.2, 'drywall']],
    vidros: [[32, 12.5, 32, 18], [27.5, 18, 32, 18]],
    salas: [['Diretoria', 5, 1.4], ['Contábil', 16, 1.4], ['Reunião', 27, 1.4], ['Recepção', 4.5, 17.3], ['Depósito', 11.2, 15.8], ['Copa', 16, 17.3], ['Fiscal', 25.5, 17.3]],
    pontos: [['pc', 3, 4], ...mesas(12.5, 3, 3, 2, 3.6, 3), ['pc', 26, 4], ...mesas(21.5, 12, 3, 2, 3.6, 2.8), ['imp', 20, 8.6], ['imp', 30.5, 9], ['cam', 1, 13], ['cam', 31, 1]],
    locais: [
      { x: 14.7, y: 13.2, nome: 'Armário na copa', ok: false, por: 'Do outro lado da parede tem uma pia. Um cano furado molha o rack.' },
      { x: 11.2, y: 13.7, nome: 'Depósito sem janela', ok: true, por: 'Fica perto do centro, tranca com chave e não pega sol. Só falta um exaustor ou ar-condicionado.' },
      { x: 2, y: 15.3, nome: 'Atrás da recepção', ok: false, por: 'Visitante passa ao lado. Qualquer pessoa alcança um cabo ou uma porta livre do switch.' },
      { x: 30.6, y: 15.8, nome: 'Canto envidraçado', ok: false, por: 'O sol da tarde bate ali. Acima de 35 °C, o switch reinicia e a bateria do nobreak dura menos.' },
    ] },
  { id: 'loja', nome: 'Loja com galpão', pedido: 'Loja na frente e estoque atrás, em 84 por 46 metros.', w: 84, h: 46,
    paredes: [[24, 0, 24, 16, 'concreto'], [24, 24, 24, 46, 'concreto'], [0, 15, 18, 15, 'drywall'], [0, 31, 18, 31, 'drywall'], [54, 0, 54, 18, 'drywall'], [54, 28, 54, 46, 'drywall'], [24, 25, 34, 25, 'drywall'], [34, 25, 34, 30, 'drywall'], [24, 33.5, 34, 33.5, 'drywall']],
    vidros: [], doca: [84, 36, 84, 43],
    salas: [['Escritório', 11, 3.2], ['Loja', 11, 20], ['Caixas', 11, 44], ['Estoque', 39, 3.2], ['Expedição', 69, 3.2], ['Sala', 29, 32.6], ['Doca', 74.5, 42]],
    pontos: [...mesas(4, 6.5, 3, 2, 6, 5), ...mesas(4, 35, 3, 1, 6, 5), ['pc', 70, 12], ['pc', 78, 12], ['pc', 70, 36], ['imp', 21, 10], ['imp', 21, 35], ['imp', 80, 36],
      ['cam', 1.5, 17], ['cam', 1.5, 29], ['cam', 26, 2], ['cam', 26, 44], ['cam', 40, 23], ['cam', 52, 2], ['cam', 52, 44], ['cam', 82, 2], ['cam', 82, 23], ['cam', 82, 44], ['tel', 9, 24], ['tel', 16, 24], ['tel', 74, 20], ['tel', 74, 28]],
    locais: [
      { x: 3, y: 12.5, nome: 'Escritório da frente', ok: true, por: 'A sala é boa, com porta e ar-condicionado. O problema é a distância até o fundo do galpão.' },
      { x: 29, y: 28, nome: 'Sala no meio do galpão', ok: true, por: 'Alcança as duas pontas e tem porta com chave. Como há poeira, o rack precisa ser fechado e com filtro.' },
      { x: 80, y: 41, nome: 'Ao lado da doca', ok: false, por: 'Caminhão, poeira e chuva entrando pela porta aberta. E fica longe da loja.' },
    ] },
];
const LIMITE = 90, SOBE = 6; // sobe até o forro na sala técnica e desce na mesa
export const cabo = (l, p) => Math.abs(l.x - p[1]) + Math.abs(l.y - p[2]) + SOBE;
const NOME = { pc: 'Computador', imp: 'Impressora', cam: 'Câmera', tel: 'Telefone IP' };
const LOJA = {
  sw: ['Switch', [{ t: '24 portas, sem PoE', portas: 24, poe: 0 }, { t: '24 portas, PoE de 180 W', portas: 24, poe: 180 }, { t: '48 portas, sem PoE', portas: 48, poe: 0 }, { t: '48 portas, PoE de 370 W', portas: 48, poe: 370 }]],
  pp: ['Patch panel', [{ t: '1 de 24 portas', n: 1 }, { t: '2 de 24 portas', n: 2 }, { t: '3 de 24 portas', n: 3 }]],
  rack: ['Rack', [{ t: '6U de parede', u: 6 }, { t: '12U de parede', u: 12 }, { t: '24U de piso', u: 24 }]],
  nb: ['Nobreak', [{ t: '600 VA (300 W)', w: 300 }, { t: '1.500 VA (1.050 W)', w: 1050 }, { t: '3.000 VA (2.700 W)', w: 2700 }]],
};
const PASSOS = ['Sala técnica', 'Wi-Fi', 'Compras', 'Inauguração'];

export function contas(cli, nAps) {
  const q = t => cli.pontos.filter(p => p[0] === t).length;
  return planejarRede({ pcs: q('pc'), impressoras: q('imp'), cameras: q('cam'), telefones: q('tel'), aps: nAps });
}
export function cobertura(cli, aps) {
  const passo = cli.w / 40, cel = []; let bons = 0;
  for (let y = passo / 2; y < cli.h; y += passo) for (let x = passo / 2; x < cli.w; x += passo) {
    const m = melhorAp(aps, { x, y }, cli.paredes, 5); cel.push([x, y, m?.dbm ?? -99]); if (m && m.dbm >= BOM) bons += 1;
  }
  return { passo, cel, pct: Math.round(bons / cel.length * 100) };
}
// cada escolha vira medidores: o que precisa, o que a compra entrega
export function medir(k, i, p) {
  const o = LOJA[k][1][i]; if (!o) return null;
  const uUsado = p.patchPanels * 2 + 1 + 1 + 2;
  if (k === 'sw') return [['Portas', p.portas, o.portas, ''], ['PoE', p.wPoe, o.poe, ' W']];
  if (k === 'pp') return [['Portas', p.pontos, o.n * 24, '']];
  if (k === 'rack') return [['Espaço', uUsado + 2, o.u, 'U']];
  return [['Carga com folga', p.wRack * 1.3, o.w, ' W']];
}

export function montarEscritorio(raiz = document) {
  const host = raiz.querySelector('[data-sim-escritorio]'); if (!host || host.dataset.montado) return; host.dataset.montado = '1';
  let cli, passo, local, aps, compra, arrasta = null;
  const zerar = c => { cli = c; passo = 0; local = null; aps = []; compra = {}; };
  zerar(CLIENTES[0]);
  host.innerHTML = `<section class="rtn es" aria-label="Um escritório do zero"><header class="rtn-topo"><div><h3>Um escritório do zero</h3><p class="es-pedido"></p></div><div class="es-clientes" role="group" aria-label="Cliente"></div></header><ol class="es-passos"></ol><div class="rtn-corpo"><div class="es-planta"></div><div class="es-lado"></div></div></section>`;
  const $ = s => host.querySelector(s);
  const E = () => 800 / cli.w; // pixels por metro
  const ruins = () => (local ? cli.pontos.filter(p => cabo(local, p) > LIMITE) : []);
  const plano = () => contas(cli, aps.length);

  function resultado() {
    const p = plano(), out = [], pontosMortos = new Set();
    const longe = ruins(); longe.forEach(x => pontosMortos.add(x));
    if (!local.ok) out.push([false, local.nome, local.por]);
    if (longe.length) out.push([false, `${longe.length} ${longe.length === 1 ? 'ponto passou' : 'pontos passaram'} de 90 metros`, 'Acima disso, a conexão cai ou nem sobe. Mude a sala técnica ou monte um segundo rack ligado por fibra.']);
    if (local.ok && !longe.length) out.push([true, 'Sala técnica no lugar certo', `O cabo mais longo tem ${num(Math.max(...cli.pontos.map(x => cabo(local, x))))} metros.`]);
    const cob = cobertura(cli, aps).pct;
    out.push(cob >= 90 ? [true, `Wi-Fi bom em ${cob}% da área`, 'Dá para andar em chamada de vídeo.'] : [false, `Wi-Fi bom em só ${cob}% da área`, 'Nos pontos vermelhos, a chamada trava.']);
    const sw = LOJA.sw[1][compra.sw], pp = LOJA.pp[1][compra.pp], rack = LOJA.rack[1][compra.rack], nb = LOJA.nb[1][compra.nb];
    const uso = p.usados + 1, temPoe = cli.pontos.filter(x => x[0] === 'cam' || x[0] === 'tel');
    const vagas = Math.min(sw.portas - 1 - aps.length, pp.n * 24 - aps.length);
    if (sw.portas < uso) { cli.pontos.slice(Math.max(0, vagas)).forEach(x => pontosMortos.add(x)); out.push([false, 'Faltou porta no switch', `São ${uso} portas em uso e o switch tem ${sw.portas}.`]); }
    else out.push(sw.portas < p.portas ? [false, 'Switch sem reserva', 'Funciona hoje. A próxima contratação já não tem porta.'] : [true, 'Todos têm porta no switch', `${uso} em uso, ${sw.portas - uso} livres.`]);
    if (p.wPoe > sw.poe) { temPoe.forEach(x => pontosMortos.add(x)); out.push([false, sw.poe ? 'O PoE não dá para todos' : 'Câmeras e access points apagados', `Eles pedem ${num(p.wPoe)} W pelo cabo, e o switch entrega ${sw.poe} W.`]); }
    else out.push([true, 'PoE suficiente', `${num(p.wPoe)} W de ${sw.poe} W.`]);
    if (pp.n * 24 < p.pontos) { if (pp.n * 24 < p.usados) cli.pontos.slice(Math.max(0, vagas)).forEach(x => pontosMortos.add(x)); out.push([false, 'Patch panel pequeno', `São ${p.pontos} pontos para ${pp.n * 24} portas.`]); }
    const u = p.patchPanels * 2 + 4;
    out.push(rack.u < u ? [false, 'O rack não fecha', `Os equipamentos ocupam ${u}U e o rack tem ${rack.u}U.`] : rack.u < u + 2 ? [null, 'Rack sem espaço livre', `Coube, com ${u}U de ${rack.u}U. O próximo equipamento não entra.`] : rack.u > u * 2.5 ? [null, 'Rack grande demais', `Funciona, mas ${rack.u - u}U ficam vazios.`] : [true, 'Tudo coube no rack', `${u}U ocupados de ${rack.u}U.`]);
    const carga = p.wRack / nb.w;
    out.push(carga > 1 ? [false, 'O nobreak desarma', `${num(p.wRack)} W em um nobreak de ${nb.w} W.`] : carga > 0.77 ? [false, 'Nobreak no limite', 'Um access point a mais já passa da folga.'] : carga < 0.15 ? [null, 'Nobreak folgado demais', `Só ${num(carga * 100)}% da capacidade em uso.`] : [true, 'Nobreak com folga', `${num(carga * 100)}% da capacidade em uso.`]);
    return { out, pontosMortos };
  }

  function planta() {
    const e = E(), W = 800, H = cli.h * e, r = cli.w > 50 ? 7 : 9;
    const mortos = passo === 3 ? resultado().pontosMortos : new Set();
    let s = `<rect width="${W}" height="${H}" fill="#fffdf8"/>`;
    if (passo >= 1 && aps.length) { const c = cobertura(cli, aps); s += `<g shape-rendering="crispEdges" opacity="${passo === 1 ? 0.55 : 0.28}">${c.cel.map(([x, y, d]) => `<rect x="${((x - c.passo / 2) * e).toFixed(1)}" y="${((y - c.passo / 2) * e).toFixed(1)}" width="${(c.passo * e + 0.4).toFixed(1)}" height="${(c.passo * e + 0.4).toFixed(1)}" fill="${corSinal(d)}"/>`).join('')}</g>`; }
    s += `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" fill="none" stroke="#23263a" stroke-width="5"/>`;
    s += cli.paredes.map(([a, b, c, d, m]) => `<line x1="${a * e}" y1="${b * e}" x2="${c * e}" y2="${d * e}" stroke="${m === 'vidro' ? '#6aa5d8' : '#23263a'}" stroke-width="${m === 'concreto' ? 8 : 4}"/>`).join('');
    s += cli.vidros.map(([a, b, c, d]) => `<line x1="${a * e}" y1="${b * e}" x2="${c * e}" y2="${d * e}" stroke="#6aa5d8" stroke-width="12"/>`).join('');
    if (cli.doca) { const [a, b, c, d] = cli.doca; s += `<line x1="${a * e}" y1="${b * e}" x2="${c * e}" y2="${d * e}" stroke="#e0a21b" stroke-width="16" stroke-dasharray="9 5"/>`; }
    s += cli.salas.map(([n, x, y]) => `<text x="${x * e}" y="${y * e}" class="es-sala" text-anchor="middle">${n}</text>`).join('');
    if (local) s += cli.pontos.map((p, i) => { const longe = cabo(local, p) > LIMITE; return `<path class="es-cabo" style="--i:${i}" pathLength="1" d="M${local.x * e} ${local.y * e}H${p[1] * e}V${p[2] * e}" fill="none" stroke="${longe ? '#c0362f' : '#2f6bb8'}" stroke-width="${longe ? 3 : 1.8}" opacity="${passo === 0 ? 0.75 : 0.25}"/>`; }).join('');
    s += cli.pontos.map(p => { const x = p[1] * e, y = p[2] * e, ruim = mortos.has(p) || (passo === 0 && local && cabo(local, p) > LIMITE), f = ruim ? '#e25549' : passo === 3 ? '#2d9a55' : '#fff';
      return `<g><title>${NOME[p[0]]}</title>${p[0] === 'pc' ? `<rect x="${x - r}" y="${y - r * 0.75}" width="${r * 2}" height="${r * 1.35}" rx="2" fill="${f}" stroke="#23263a" stroke-width="2"/><path d="M${x - r * 0.6} ${y + r}H${x + r * 0.6}" stroke="#23263a" stroke-width="2.5"/>` : p[0] === 'imp' ? `<rect x="${x - r}" y="${y - r * 0.4}" width="${r * 2}" height="${r * 1.2}" rx="2" fill="${f}" stroke="#23263a" stroke-width="2"/><rect x="${x - r * 0.6}" y="${y - r}" width="${r * 1.2}" height="${r * 0.7}" fill="#fff" stroke="#23263a" stroke-width="1.6"/>` : p[0] === 'cam' ? `<circle cx="${x}" cy="${y}" r="${r * 0.9}" fill="${f}" stroke="#23263a" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r * 0.35}" fill="#23263a"/>` : `<rect x="${x - r * 0.8}" y="${y - r * 0.8}" width="${r * 1.6}" height="${r * 1.6}" rx="3" fill="${f}" stroke="#23263a" stroke-width="2"/><path d="M${x - r * 0.45} ${y - r * 0.35}H${x + r * 0.45}" stroke="#23263a" stroke-width="3"/>`}</g>`; }).join('');
    s += cli.locais.map((l, i) => (passo > 0 && l !== local ? '' : `<g class="es-local${l === local ? ' sel' : ''}" ${passo === 0 ? `data-l="${i}"` : ''}><circle cx="${l.x * e}" cy="${l.y * e}" r="19"/><text x="${l.x * e}" y="${l.y * e + 6}" text-anchor="middle">${passo === 0 ? i + 1 : '▤'}</text></g>`)).join('');
    s += aps.map((a, i) => `<g class="es-ap" data-ap="${i}" tabindex="${passo === 1 ? 0 : -1}" role="button" aria-label="Access point ${i + 1}. Use as setas para mover."><circle cx="${a.x * e}" cy="${a.y * e}" r="24" fill="transparent"/><circle cx="${a.x * e}" cy="${a.y * e}" r="14" fill="#fff" stroke="#23263a" stroke-width="2.5"/><circle cx="${a.x * e}" cy="${a.y * e}" r="6" fill="none" stroke="#2563c9" stroke-width="3"/></g>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Planta do cliente">${s}</svg>`;
  }

  function barra([nome, preciso, tem, un]) {
    const ok = tem >= preciso, pct = tem ? Math.min(100, preciso / tem * 100) : preciso ? 100 : 0;
    return `<div class="es-med${ok ? '' : ' ruim'}"><span>${nome}</span><i><b style="width:${pct}%"></b></i><span>${num(preciso)} de ${num(tem)}${un}</span></div>`;
  }
  function lado() {
    if (passo === 0) {
      const max = local ? Math.max(...cli.pontos.map(p => cabo(local, p))) : 0, soma = local ? cli.pontos.reduce((t, p) => t + cabo(local, p), 0) : 0;
      return `<h4>Onde fica o rack?</h4><p>Todo cabo termina ali. Escolha um lugar e veja o caminho de cada um.</p>
        <div class="es-ops">${cli.locais.map((l, i) => `<button type="button" data-l="${i}" aria-pressed="${l === local}"><b>${i + 1}</b>${esc(l.nome)}</button>`).join('')}</div>
        ${local ? `<div class="es-nums"><div><b>${num(soma)} m</b>de cabo no total</div><div class="${max > LIMITE ? 'ruim' : ''}"><b>${num(max)} m</b>no cabo mais longo</div></div>
        <div class="rtn-fim ${local.ok && max <= LIMITE ? 'bom' : 'ruim'}" role="status"><p>${esc(local.por)}${max > LIMITE ? ' O limite do cabo de rede é 90 metros até a tomada.' : ''}</p></div><button type="button" class="rtn-bt forte" data-p="1">Usar este lugar</button>` : ''}`;
    }
    if (passo === 1) {
      const pct = aps.length ? cobertura(cli, aps).pct : 0;
      return `<h4>Cubra o escritório com Wi-Fi</h4><p>Adicione access points e arraste pela planta. Verde é sinal bom em 5 GHz.</p>
        <div class="rtn-linha"><button type="button" class="rtn-bt forte" data-a="ap"${aps.length >= 8 ? ' disabled' : ''}>Adicionar access point</button><button type="button" class="rtn-bt" data-a="tira"${aps.length ? '' : ' disabled'}>Tirar um</button></div>
        <div class="es-nums"><div class="${pct >= 90 ? 'bom' : ''}"><b class="es-pct">${pct}%</b>com sinal bom</div><div><b>${aps.length}</b>${aps.length === 1 ? 'access point' : 'access points'}</div></div>
        <p class="es-dica">${pct >= 90 ? 'Boa cobertura. Menos aparelhos bem colocados custam menos e interferem menos.' : 'A meta é 90%. Parede de concreto, a mais grossa, derruba muito o sinal.'}</p>
        <div class="rtn-linha"><button type="button" class="rtn-bt" data-p="0">Voltar</button>${aps.length ? `<button type="button" class="rtn-bt${pct >= 90 ? ' forte' : ''}" data-p="2">Ir às compras</button>` : ''}</div>`;
    }
    if (passo === 2) {
      const p = plano(), pronto = Object.keys(LOJA).every(k => compra[k] !== undefined);
      return `<h4>O que vai no rack?</h4><p>${p.usados} aparelhos com cabo, mais 20% de reserva: <b>${p.pontos} pontos</b>.</p>
        ${Object.entries(LOJA).map(([k, [n, ops]]) => `<div class="es-item"><label for="es-${k}">${n}</label><select id="es-${k}" data-k="${k}"><option value="">Escolha</option>${ops.map((o, i) => `<option value="${i}"${compra[k] === i ? ' selected' : ''}>${o.t}</option>`).join('')}</select>${compra[k] === undefined ? '' : medir(k, compra[k], p).map(barra).join('')}</div>`).join('')}
        <div class="rtn-linha"><button type="button" class="rtn-bt" data-p="1">Voltar</button><button type="button" class="rtn-bt forte" data-p="3"${pronto ? '' : ' disabled'}>Inaugurar</button></div>`;
    }
    const { out } = resultado(), ruim = out.filter(o => o[0] === false).length;
    return `<h4 tabindex="-1" class="es-fim">${ruim ? `Inaugurou com ${ruim} ${ruim === 1 ? 'problema' : 'problemas'}` : 'Tudo funcionou no primeiro dia'}</h4>
      <ul class="es-result">${out.sort((a, b) => (a[0] === false ? 0 : a[0] === null ? 1 : 2) - (b[0] === false ? 0 : b[0] === null ? 1 : 2)).map(([ok, t, d]) => `<li class="${ok ? 'bom' : ok === null ? 'meio' : 'ruim'}"><b>${esc(t)}</b>${ok ? '' : esc(d)}</li>`).join('')}</ul>
      <div class="rtn-linha"><button type="button" class="rtn-bt" data-p="2">Rever as compras</button><button type="button" class="rtn-bt forte" data-c="${CLIENTES.find(c => c !== cli).id}">Atender: ${CLIENTES.find(c => c !== cli).nome}</button></div>`;
  }
  function desenhar(foco) {
    $('.es-pedido').textContent = cli.pedido;
    $('.es-clientes').innerHTML = CLIENTES.map(c => `<button type="button" class="rtn-bt" data-c="${c.id}" aria-pressed="${c === cli}">${c.nome}</button>`).join('');
    $('.es-passos').innerHTML = PASSOS.map((t, i) => `<li class="${i < passo ? 'feito' : ''}"${i === passo ? ' aria-current="step"' : ''}><b>${i + 1}</b>${t}</li>`).join('');
    $('.es-planta').innerHTML = planta(); $('.es-lado').innerHTML = lado();
    if (foco) host.querySelector(foco)?.focus({ preventScroll: true });
  }
  const moverAp = (i, x, y) => { aps[i].x = Math.max(0.5, Math.min(cli.w - 0.5, x)); aps[i].y = Math.max(0.5, Math.min(cli.h - 0.5, y)); };

  host.addEventListener('click', e => {
    const b = e.target.closest('button, [data-l]'); if (!b) return; const d = b.dataset;
    if (d.c) { zerar(CLIENTES.find(c => c.id === d.c)); desenhar(`[data-c="${d.c}"]`); }
    else if (d.l) { local = cli.locais[+d.l]; desenhar(`button[data-l="${d.l}"]`); }
    else if (d.p) { passo = +d.p; desenhar(passo === 3 ? '.es-fim' : '.es-lado button, .es-lado select'); if (passo === 3) evento('Laboratório', { sim: 'escritorio', cliente: cli.id }); if (innerWidth < 820) $('.es-passos').scrollIntoView({ block: 'start' }); }
    else if (d.a === 'ap') { const n = aps.length; aps.push({ x: cli.w * (0.5 + 0.12 * (n % 3 - 1)), y: cli.h * (0.5 + 0.1 * (Math.floor(n / 3) - 0.5)) + 0.1, potencia: 'media' }); desenhar('[data-a="ap"]'); }
    else if (d.a === 'tira') { aps.pop(); desenhar('[data-a="tira"]'); }
  });
  host.addEventListener('change', e => { const k = e.target.dataset.k; if (!k) return; if (e.target.value === '') delete compra[k]; else compra[k] = +e.target.value; desenhar(`#es-${k}`); });
  host.addEventListener('pointerdown', e => { const g = e.target.closest('[data-ap]'); if (g && passo === 1) { arrasta = +g.dataset.ap; e.preventDefault(); } });
  let quadro = 0;
  addEventListener('pointermove', e => {
    if (arrasta === null) return;
    const q = $('.es-planta svg').getBoundingClientRect(); moverAp(arrasta, (e.clientX - q.left) / q.width * cli.w, (e.clientY - q.top) / q.height * cli.h);
    if (!quadro) quadro = requestAnimationFrame(() => { quadro = 0; $('.es-planta').innerHTML = planta(); $('.es-lado').innerHTML = lado(); });
  });
  addEventListener('pointerup', () => { arrasta = null; }); addEventListener('pointercancel', () => { arrasta = null; });
  host.addEventListener('keydown', e => {
    const g = e.target.closest?.('[data-ap]'), dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!g || !dir || passo !== 1) return; e.preventDefault(); const i = +g.dataset.ap; moverAp(i, aps[i].x + dir[0] * cli.w / 40, aps[i].y + dir[1] * cli.w / 40); desenhar(`[data-ap="${i}"]`);
  });
  desenhar();
}
