// Nobreak por dentro (caminho da energia em cada tipo) e "quanto tempo ele segura?".
import './rotinaSim.css';
import './infraSim.css';
import { autonomiaMin } from './calcRede.js';

const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = n => Math.round(n).toLocaleString('pt-BR');

/* ---------- por dentro ---------- */
const TIPOS = { offline: 'Offline', interativo: 'Interativo', online: 'Online' };
const LUZ = { boa: 'Luz normal', baixa: 'Tensão baixa', sem: 'Sem luz' };
const PARTES = {
  entrada: ['Entrada', 'Chega da tomada em corrente alternada. Um fusível ou disjuntor protege contra curto.'],
  regulador: ['Regulador (AVR)', 'Um transformador com várias saídas. Quando a tomada entrega pouco ou muito, um relé escolhe a saída que corrige.'],
  retificador: ['Retificador', 'Transforma a corrente alternada da tomada em contínua. Alimenta o inversor e ainda carrega a bateria.'],
  carregador: ['Carregador', 'Mantém a bateria cheia enquanto há luz. Recarregar do zero leva de 6 a 10 horas.'],
  bateria: ['Bateria', 'Chumbo-ácido selada, quase sempre de 12 V e 7 Ah. É a peça que envelhece: troque a cada 2 a 4 anos.'],
  inversor: ['Inversor', 'Faz o contrário do carregador: usa transistores (MOSFETs) para criar corrente alternada a partir da bateria. O dissipador de alumínio tira o calor deles.'],
  rele: ['Relé de transferência', 'Uma chave que escolhe quem alimenta a saída: a tomada ou o inversor. O estalo que se ouve quando a luz cai é ele.'],
  saida: ['Tomadas de saída', 'Onde os equipamentos são ligados. Alguns modelos têm tomadas só com filtro, sem bateria. Leia a etiqueta.'],
};
const FIO = {
  'entrada-rele': 'M128 92 H164 V48 H420 V84', 'entrada-reg': 'M128 92 H176', 'reg-rele': 'M296 92 H398', 'rele-saida': 'M478 92 H566',
  'entrada-carga': 'M146 92 V214 H176', 'carga-bat': 'M236 246 V276', 'bat-inv': 'M352 314 H376 V262 H398', 'inv-rele': 'M438 206 V128',
  'reg-carga': 'M236 136 V186', 'reg-inv': 'M296 92 H340 V232 H398', 'inv-saida': 'M516 232 H540 V120 H566',
};
export function caminho(tipo, luz) {
  const bat = luz === 'sem';
  if (tipo === 'online') return bat ? { fios: ['bat-inv', 'inv-saida'], on: ['bateria', 'inversor', 'saida'] } : { fios: ['entrada-reg', 'reg-inv', 'inv-saida', 'reg-carga', 'carga-bat'], on: ['entrada', 'regulador', 'inversor', 'saida', 'carregador'] };
  if (bat) return { fios: ['bat-inv', 'inv-rele', 'rele-saida'], on: ['bateria', 'inversor', 'rele', 'saida'] };
  return tipo === 'offline' ? { fios: ['entrada-rele', 'rele-saida', 'entrada-carga', 'carga-bat'], on: ['entrada', 'rele', 'saida', 'carregador'] }
    : { fios: ['entrada-reg', 'reg-rele', 'rele-saida', 'entrada-carga', 'carga-bat'], on: ['entrada', 'regulador', 'rele', 'saida', 'carregador'] };
}
const tensao = (tipo, luz) => (luz === 'baixa' ? (tipo === 'offline' ? 104 : tipo === 'interativo' ? 119 : 127) : 127);
const EXPLICA = {
  offline: { boa: 'A tomada passa direto pelo relé. O inversor fica parado, e a bateria só recebe carga.', baixa: 'A tensão baixa chega igual ao computador. Se cair mais um pouco, ele passa para a bateria.', sem: 'O relé troca para o inversor em até 10 ms. A fonte do PC aguenta essa piscada.' },
  interativo: { boa: 'A energia passa pelo regulador antes de sair. É o mais comum em escritório.', baixa: 'O regulador sobe de 104 V para perto de 120 V sem gastar bateria.', sem: 'O relé troca para o inversor em poucos milissegundos, igual ao offline.' },
  online: { boa: 'Tudo vira corrente contínua e volta a ser alternada. A saída não depende da qualidade da tomada.', baixa: 'A saída continua em 127 V. Quem alimenta os equipamentos é sempre o inversor.', sem: 'Não há troca nem piscada. O inversor já estava ligado e só passa a usar a bateria.' },
};
function onda(tipo, luz, velha) {
  const pts = [], puro = tipo === 'online', A = 26 * tensao(tipo, luz) / 127;
  for (let i = 0; i <= 240; i++) {
    const t = i / 240 * 4 * Math.PI * 2, s = Math.sin(t); let y = s * A;
    if (luz === 'sem' && i > 120) { if (!puro) { if (i < 138) y = 0; else y = Math.abs(s) < 0.5 ? 0 : Math.sign(s) * 22; } if (velha && i > 165) y = 0; }
    pts.push(`${(i * 1.5).toFixed(1)},${(34 - y).toFixed(1)}`);
  }
  return `<svg viewBox="0 0 360 68" class="nd-onda" role="img" aria-label="Forma de onda na saída"><path d="M0 34H360" stroke="#4a5068" stroke-width="1"/>${luz === 'sem' ? '<path d="M180 4V64" stroke="#f5c84b" stroke-width="2" stroke-dasharray="4 4"/><text x="188" y="18">a luz caiu</text>' : ''}<polyline points="${pts.join(' ')}" fill="none" stroke="#7ee787" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
}
function dentro(tipo, luz, sel, velha) {
  const { fios, on } = caminho(tipo, luz), I = '#23263a', morto = velha && luz === 'sem', online = tipo === 'online', offline = tipo === 'offline';
  const parte = (id, x, y, w, h, corpo, vis = true) => (vis ? `<g class="nd-p${on.includes(id) ? ' on' : ''}${sel === id || (id === 'regulador' && sel === 'retificador') ? ' sel' : ''}" data-parte="${id === 'regulador' && online ? 'retificador' : id}" tabindex="0" role="button" aria-label="${PARTES[id === 'regulador' && online ? 'retificador' : id][0]}"><rect class="nd-halo" x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="10"/>${corpo}</g>` : '');
  const nome = (x, y, t) => `<text x="${x}" y="${y}" class="nd-nome" text-anchor="middle">${t}</text>`;
  const cap = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b3a66" stroke="${I}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="${r * 0.62}" fill="#c9d1e0"/><path d="M${x - r * 0.4} ${y}h${r * 0.8}M${x} ${y - r * 0.4}v${r * 0.8}" stroke="#8b94a8" stroke-width="1.2"/>`;
  const pcb = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#2f7a53" stroke="${I}" stroke-width="2"/>${[[x + 6, y + 6], [x + w - 6, y + 6], [x + 6, y + h - 6], [x + w - 6, y + h - 6]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.6" fill="#e8d9a0" stroke="${I}" stroke-width=".8"/>`).join('')}`;
  const nbr = y => `<path d="M584 ${y}l9-13h26l9 13-9 13h-26z" fill="#f4f1ea" stroke="${I}" stroke-width="1.8"/><circle cx="597" cy="${y}" r="2.6" fill="${I}"/><circle cx="606" cy="${y - 4}" r="2.6" fill="${I}"/><circle cx="615" cy="${y}" r="2.6" fill="${I}"/>`;
  // regulador: transformador de núcleo EI com bobinas de cobre; retificador: ponte de diodos e capacitores
  const trafo = `<rect x="176" y="52" width="120" height="80" rx="3" fill="#8d95a3" stroke="${I}" stroke-width="2"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M178 ${60 + i * 13}H294" stroke="#6f7786" stroke-width="1"/>`).join('')}<rect x="196" y="46" width="80" height="92" rx="7" fill="#c9742f" stroke="${I}" stroke-width="2"/>${[...Array(11)].map((_, i) => `<path d="M${202 + i * 7} 48V136" stroke="#e79a57" stroke-width="2.2"/>`).join('')}`;
  const ponte = `${pcb(176, 50, 120, 84)}<rect x="188" y="60" width="38" height="38" rx="3" fill="#1c1d22" stroke="${I}"/><text x="207" y="83" class="nd-mini" text-anchor="middle">~ +</text>${cap(250, 74, 14)}${cap(278, 74, 11)}${cap(250, 110, 11)}<rect x="188" y="106" width="42" height="18" rx="2" fill="#c9742f" stroke="${I}"/>`;
  return `<svg viewBox="0 0 760 376" role="group" aria-label="Nobreak aberto, visto de lado">
    <rect x="140" y="14" width="506" height="352" rx="16" fill="#cfd3da" stroke="${I}" stroke-width="3"/><rect x="152" y="26" width="482" height="328" rx="9" fill="#eceef2" stroke="${I}" stroke-width="1.4"/>
    ${[...Array(12)].map((_, i) => `<path d="M${300 + i * 9} 17v6" stroke="${I}" stroke-width="3" opacity=".5"/>`).join('')}
    ${Object.entries(FIO).filter(([k]) => (online ? !/rele/.test(k) && k !== 'entrada-carga' : !['reg-carga', 'reg-inv', 'inv-saida', offline ? 'entrada-reg' : 'entrada-rele', offline ? 'reg-rele' : ''].includes(k))).map(([k, d]) => { const liga = fios.includes(k) && !morto, b = /bat|carga/.test(k) && !/entrada/.test(k); return `<path d="${d}" class="nd-fio" /><path d="${d}" class="nd-cor${liga ? ' liga' : ''}${b ? ' cc' : ''}${/carga/.test(k) ? ' fino' : ''}"/>`; }).join('')}
    <g class="nd-ext"><rect x="22" y="58" width="58" height="68" rx="8" fill="#fff" stroke="${I}" stroke-width="2.4"/><path d="M34 92l8-12h18l8 12-8 12h-18z" fill="#f1efe9" stroke="${I}" stroke-width="1.6"/><path d="M80 92H128" stroke="${I}" stroke-width="7"/><text x="51" y="148" class="nd-v${luz === 'sem' ? ' zero' : luz === 'baixa' ? ' baixa' : ''}" text-anchor="middle">${luz === 'sem' ? '0 V' : luz === 'baixa' ? '104 V' : '127 V'}</text><text x="51" y="46" class="nd-nome" text-anchor="middle">Tomada</text></g>
    ${parte('entrada', 118, 76, 30, 32, `<rect x="120" y="76" width="26" height="32" rx="4" fill="#3a4152" stroke="${I}" stroke-width="2"/><rect x="127" y="84" width="12" height="16" rx="2" fill="#c0362f"/>`)}
    ${parte('regulador', 176, 46, 120, 92, `${online ? ponte : trafo}${nome(236, 158, online ? 'Retificador' : 'Regulador')}`, !offline)}
    ${parte('carregador', 176, 186, 120, 60, `${pcb(176, 186, 120, 58)}${cap(196, 206)}${cap(196, 228, 7)}<rect x="214" y="196" width="34" height="38" rx="3" fill="#e6c85a" stroke="${I}" stroke-width="1.6"/><path d="M220 196v38M227 196v38M234 196v38M241 196v38" stroke="#b9973a" stroke-width="1.4"/><rect x="258" y="200" width="28" height="16" rx="1.5" fill="#1c1d22"/><circle cx="265" cy="229" r="3.4" fill="${on.includes('carregador') ? '#7ee787' : '#5a6273'}"/>${nome(292, 263, 'Carregador')}`)}
    ${parte('bateria', 166, 270, 188, 78, `<rect x="166" y="282" width="188" height="66" rx="4" fill="#2b2f3a" stroke="${I}" stroke-width="2"/><rect x="166" y="282" width="188" height="13" rx="4" fill="#454b5b"/><rect x="180" y="272" width="16" height="11" rx="2" fill="#c0362f" stroke="${I}" stroke-width="1.4"/><rect x="324" y="272" width="16" height="11" rx="2" fill="#12141a" stroke="${I}" stroke-width="1.4"/><text x="188" y="308" class="nd-mini" text-anchor="middle">+</text><rect x="206" y="302" width="106" height="36" rx="3" fill="${velha ? '#e7d2a0' : '#f4f1ea'}"/><text x="259" y="317" class="nd-rot" text-anchor="middle">12 V 7 Ah</text><text x="259" y="331" class="nd-rot fino" text-anchor="middle">${velha ? '5 anos de uso' : 'chumbo-ácido selada'}</text>`)}
    ${parte('inversor', 398, 200, 118, 76, `${pcb(398, 206, 118, 70)}<g>${[0, 1].map(k => `<path d="M${408 + k * 52} 200h42v30h-42z" fill="#aeb6c4" stroke="${I}" stroke-width="1.6"/>${[...Array(6)].map((_, i) => `<path d="M${412 + k * 52 + i * 7} 202v26" stroke="#7a8396" stroke-width="2.6"/>`).join('')}`).join('')}</g>${[0, 1, 2, 3].map(i => `<rect x="${410 + i * 25}" y="236" width="15" height="13" fill="#1c1d22" stroke="#555d70" stroke-width=".8"/><path d="M${413 + i * 25} 249v7M${417.5 + i * 25} 249v7M${422 + i * 25} 249v7" stroke="#d8dde6" stroke-width="1.4"/>`).join('')}${nome(457, 296, 'Inversor')}`)}
    ${parte('rele', 398, 62, 80, 62, `<rect x="398" y="62" width="80" height="62" rx="5" fill="#2f6bb8" stroke="${I}" stroke-width="2"/><rect x="406" y="70" width="64" height="46" rx="3" fill="#dfeafb" stroke="${I}" stroke-width="1.2"/><circle cx="414" cy="82" r="3.4" fill="${I}"/><circle cx="414" cy="106" r="3.4" fill="${I}"/><circle cx="460" cy="94" r="3.4" fill="${I}"/><path class="nd-lamina" d="M460 94L418 ${luz === 'sem' ? 105 : 83}" stroke="#c0362f" stroke-width="4" stroke-linecap="round"/>${nome(438, 54, 'Relé')}`, !online)}
    ${parte('saida', 566, 60, 74, 200, `<rect x="572" y="60" width="68" height="200" rx="6" fill="#3a4152" stroke="${I}" stroke-width="2"/>${[92, 140, 188, 236].map(nbr).join('')}${nome(606, 282, 'Saída')}`)}
    <g class="nd-ext"><path d="M628 92H672" stroke="${I}" stroke-width="6"/><rect x="668" y="58" width="78" height="54" rx="5" fill="#23263a" stroke="${I}" stroke-width="2"/><rect x="673" y="63" width="68" height="44" rx="2" fill="${morto ? '#0c0d12' : '#bfe3ff'}"/>${morto ? '' : '<path d="M681 76h34M681 84h48M681 92h26" stroke="#2f6bb8" stroke-width="3"/>'}<path d="M707 112v10M690 124h34" stroke="${I}" stroke-width="4"/><text x="707" y="148" class="nd-v${morto ? ' zero' : ''}" text-anchor="middle">${morto ? 'desligou' : `${tensao(tipo, luz)} V`}</text><text x="707" y="46" class="nd-nome" text-anchor="middle">PC</text></g>
  </svg>`;
}
export function montarNobreakDentro(host) {
  let tipo = 'interativo', luz = 'boa', sel = null, velha = false;
  const seg = (nome, obj, atual, k) => `<div class="nd-seg" role="group" aria-label="${nome}">${Object.entries(obj).map(([v, t]) => `<button type="button" data-${k}="${v}" aria-pressed="${v === atual}">${t}</button>`).join('')}</div>`;
  const desenhar = foco => {
    const morto = velha && luz === 'sem', p = sel && PARTES[sel];
    host.innerHTML = `<section class="rtn nd" aria-label="Nobreak por dentro"><header class="rtn-topo"><div><h3>Por dentro do nobreak</h3><p>Troque o tipo, derrube a luz e siga a energia. Clique em uma peça para saber o que ela faz.</p></div></header>
      <div class="nd-ctl">${seg('Tipo de nobreak', TIPOS, tipo, 't')}${seg('Tomada da parede', LUZ, luz, 'l')}<label class="nd-velha"><input type="checkbox"${velha ? ' checked' : ''}> Bateria velha</label></div>
      <div class="nd-corpo"><div class="nd-desenho">${dentro(tipo, luz, sel, velha)}</div>
      <div class="nd-lado"><div class="nd-tela"><span>Saída</span>${onda(tipo, luz, velha)}</div><div class="nd-txt" role="status">${p ? `<h4>${p[0]}</h4><p>${p[1]}</p>` : `<h4>${morto ? 'O computador desligou' : `${TIPOS[tipo]}, ${LUZ[luz].toLowerCase()}`}</h4><p>${morto ? 'A bateria gasta não segura a carga. O nobreak troca para ela e apaga em segundos. Por isso existe o botão de teste.' : EXPLICA[tipo][luz]}</p>`}</div></div></div></section>`;
    if (foco) host.querySelector(foco)?.focus({ preventScroll: true });
  };
  host.addEventListener('click', e => {
    const b = e.target.closest('[data-t], [data-l], [data-parte]'); if (!b) return;
    if (b.dataset.t) { tipo = b.dataset.t; sel = null; desenhar(`[data-t="${tipo}"]`); } else if (b.dataset.l) { luz = b.dataset.l; sel = null; desenhar(`[data-l="${luz}"]`); }
    else { sel = sel === b.dataset.parte ? null : b.dataset.parte; desenhar(`[data-parte="${b.dataset.parte}"]`); }
  });
  host.addEventListener('keydown', e => { const g = e.target.closest?.('[data-parte]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  host.addEventListener('change', () => { velha = !velha; sel = null; desenhar('.nd-velha input'); });
  desenhar();
}

/* ---------- quanto tempo segura ---------- */
const CARGAS = [['pc', 'PC de escritório', 120], ['mon', 'Monitor', 25], ['note', 'Notebook', 65], ['gamer', 'PC com placa de vídeo', 400], ['rot', 'Roteador e ONU', 20], ['sw', 'Switch PoE', 120], ['srv', 'Servidor de rack', 350], ['laser', 'Impressora laser', 900]];
export const MODELOS = [
  { n: '600 VA', w: 300, fp: 0.5, bat: 1, ah: 7, tipo: 'Torre' }, { n: '1.200 VA', w: 600, fp: 0.5, bat: 2, ah: 7, tipo: 'Torre' }, { n: '2.200 VA', w: 1540, fp: 0.7, bat: 4, ah: 9, tipo: 'Torre ou rack' },
  { n: '3.000 VA', w: 2700, fp: 0.9, bat: 6, ah: 9, tipo: 'Rack, online' }, { n: '6.000 VA', w: 5400, fp: 0.9, bat: 16, ah: 9, tipo: 'Rack, online' },
];
export const indicado = w => MODELOS.findIndex(m => m.w >= w * 1.3);
export function montarNobreakConta(host) {
  const q = { pc: 1, mon: 1, rot: 1 }; let m = 0, minuto = null, relogio = 0;
  const desenhar = foco => {
    const w = CARGAS.reduce((s, [k, , c]) => s + (q[k] || 0) * c, 0), md = MODELOS[m], pct = w / md.w * 100, passou = pct > 100, aut = w ? autonomiaMin(w, md.bat, md.ah) : 0, ind = indicado(w);
    const queda = minuto !== null, resta = Math.max(0, aut - (minuto || 0)), fim = queda && (passou || resta <= 0);
    const cor = passou ? '#c0362f' : pct > 77 ? '#e0a020' : '#2d9a55';
    const nivel = queda ? (passou ? 0 : resta / aut) : 1;
    host.innerHTML = `<section class="rtn nc" aria-label="Quanto tempo o nobreak segura"><header class="rtn-topo"><div><h3>Quanto tempo ele segura?</h3><p>Ligue os aparelhos, escolha o nobreak e derrube a luz.</p></div></header>
      <div class="rtn-corpo"><div class="nc-cargas">${CARGAS.map(([k, n, c]) => `<div class="nc-carga${q[k] ? ' tem' : ''}"><div><b>${n}</b><span>${c} W</span></div><div class="nc-passo"><button type="button" data-menos="${k}" aria-label="Tirar ${n}"${q[k] ? '' : ' disabled'}>−</button><output>${q[k] || 0}</output><button type="button" data-mais="${k}" aria-label="Ligar ${n}"${(q[k] || 0) >= 20 ? ' disabled' : ''}>+</button></div></div>`).join('')}</div>
      <div class="nc-lado"><div class="nc-modelos" role="group" aria-label="Nobreak">${MODELOS.map((x, i) => `<button type="button" data-m="${i}" aria-pressed="${i === m}">${x.n}<span>${num(x.w)} W</span></button>`).join('')}</div>
        <div class="nc-cena"><svg viewBox="0 0 150 170" aria-hidden="true"><rect x="22" y="8" width="106" height="150" rx="10" fill="#3a4152" stroke="#23263a" stroke-width="3"/><rect x="34" y="20" width="82" height="44" rx="4" fill="${fim ? '#15171f' : '#12324a'}"/><text x="75" y="40" text-anchor="middle" fill="${fim ? '#555' : '#fff'}" font-size="15" font-weight="700">${fim ? '' : `${num(pct)}%`}</text><text x="75" y="55" text-anchor="middle" fill="${fim ? '#555' : '#a9d5f5'}" font-size="10">${fim ? '' : queda ? 'na bateria' : 'na tomada'}</text><rect x="42" y="80" width="66" height="58" rx="5" fill="#23263a" stroke="#6a7288" stroke-width="2"/><rect x="66" y="74" width="18" height="6" rx="2" fill="#6a7288"/><rect x="47" y="${85 + 48 * (1 - nivel)}" width="56" height="${48 * nivel}" rx="2" fill="${nivel > 0.5 ? '#3fb768' : nivel > 0.2 ? '#f0b429' : '#d64545'}"/><path d="M40 158h20M90 158h20" stroke="#23263a" stroke-width="7"/></svg>
          <div><p class="nc-grande" style="color:${passou ? '#a52a22' : 'inherit'}">${!w ? 'Nada ligado' : passou ? 'Sobrecarga' : queda ? (fim ? 'Apagou' : `${num(resta)} min`) : `${aut < 1 ? 'Menos de 1' : num(aut)} min`}</p><p>${!w ? 'Adicione um aparelho com o +.' : passou ? `Você ligou ${num(w)} W em um nobreak de ${num(md.w)} W. Ele desarma na hora.` : fim ? 'Quem não salvou, perdeu. O nobreak serve para desligar com calma, não para trabalhar sem luz.' : queda ? 'A luz caiu. A bateria está descendo.' : `de bateria com ${num(w)} W ligados.`}</p>
          <div class="nc-barra"><i style="width:${Math.min(100, pct)}%;background:${cor}"></i><b></b></div><p class="nc-leg">${num(w)} W de ${num(md.w)} W. Ideal até 77%.</p></div></div>
        ${q.laser ? '<div class="rtn-fim ruim"><p>Laser não vai em nobreak. O fusor puxa quase 1.000 W de uma vez só para esquentar.</p></div>' : `<p class="nc-conta">${w ? `<b>A conta:</b> ${num(w)} W + 30% de folga = ${num(w * 1.3)} W. ${ind < 0 ? 'Passou do maior da lista: divida em dois nobreaks.' : `Dividido pelo fator de potência ${String(MODELOS[ind].fp).replace('.', ',')}, dá ${num(w * 1.3 / MODELOS[ind].fp)} VA. O indicado é o de <b>${MODELOS[ind].n}</b>.`}` : ''}</p>`}
        <button type="button" class="rtn-bt forte" data-a="luz"${w ? '' : ' disabled'}>${queda ? 'Religar a luz' : 'Derrubar a luz'}</button></div></div></section>`;
    if (foco) host.querySelector(foco)?.focus({ preventScroll: true });
    return { aut, passou };
  };
  const parar = () => { clearInterval(relogio); relogio = 0; minuto = null; };
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.mais || d.menos) { const k = d.mais || d.menos; parar(); q[k] = Math.max(0, (q[k] || 0) + (d.mais ? 1 : -1)); desenhar(`[data-${d.mais ? 'mais' : 'menos'}="${k}"]`); }
    else if (d.m) { parar(); m = +d.m; desenhar(`[data-m="${m}"]`); }
    else if (d.a === 'luz') {
      if (minuto !== null) { parar(); desenhar('[data-a="luz"]'); return; }
      minuto = 0; const { aut, passou } = desenhar('[data-a="luz"]'); if (passou) return;
      // a descarga inteira cabe em 4 segundos
      relogio = setInterval(() => { if (!host.isConnected) { parar(); return; } minuto += aut / 40; const t = host.contains(document.activeElement); if (minuto >= aut) { minuto = aut; clearInterval(relogio); } desenhar(t ? '[data-a="luz"]' : null); }, 100);
    }
  });
  desenhar();
}
export function montarNobreaks(raiz = document) {
  for (const [sel, f] of [['[data-sim-nobreak]', montarNobreakDentro], ['#calc-nobreak', montarNobreakConta]]) { const h = raiz.querySelector(sel); if (h && !h.dataset.montado) { h.dataset.montado = '1'; f(h); } }
}
