// Medir um circuito de energia: clique em um ponto, leia o multímetro ali mesmo e diga qual peça falhou.
// O desenho é o mesmo para PC de mesa e notebook; o que muda são os pontos, os casos e as peças.
import './praticas.css';

const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const I = '#23263a';
const cx = (x, y, w, h, t, cor = '#fff', extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${cor}" stroke="${I}" stroke-width="2.4"/>${extra}<text x="${x + w / 2}" y="${y + h + 21}" text-anchor="middle" font-size="16" font-weight="600" fill="${I}">${t}</text>`;
const tomada = (x, y) => `<rect x="${x}" y="${y}" width="66" height="84" rx="9" fill="#fff" stroke="${I}" stroke-width="2.4"/><path d="M${x + 12} ${y + 42}l10-15h22l10 15-10 15h-22z" fill="#efece4" stroke="${I}" stroke-width="1.8"/>${[[24, 0], [33, -5], [42, 0]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + 42 + b}" r="2.8" fill="${I}"/>`).join('')}<text x="${x + 33}" y="${y + 105}" text-anchor="middle" font-size="16" font-weight="600" fill="${I}">Tomada</text>`;
const fan = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3a4152" stroke="${I}" stroke-width="2"/>${[0, 60, 120, 180, 240, 300].map(a => `<path d="M${x} ${y}q${r * 0.5} ${-r * 0.2} ${r * 0.62} ${-r * 0.62}q${-r * 0.5} 0 ${-r * 0.62} ${r * 0.62}" fill="#8d95a8" transform="rotate(${a} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r * 0.2}" fill="#c9cfdc"/>`;
const chip = (x, y, w, h, t) => `<g stroke="${I}" stroke-width="2">${[...Array(Math.floor(w / 9))].map((_, i) => `<path d="M${x + 6 + i * 9} ${y - 5}v${h + 10}"/>`).join('')}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#2b2f3a" stroke="${I}" stroke-width="1.6"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" font-size="14" font-weight="600" fill="#e8e6dc">${t}</text>`;
const placa = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#2f7a53" stroke="${I}" stroke-width="2.6"/><path d="M${x + 16} ${y + h - 18}h${w * 0.3}l14-14h${w * 0.3}M${x + 20} ${y + 18}h${w * 0.5}" stroke="#58a07a" stroke-width="2" fill="none"/>${[[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="4.5" fill="#d8c27a" stroke="${I}"/>`).join('')}`;
const botao = (x, y, ap) => `<circle cx="${x}" cy="${y}" r="25" fill="#dfe3ea" stroke="${I}" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="${ap ? 15 : 18}" fill="${ap ? '#9fe3b6' : '#fff'}" stroke="${I}" stroke-width="2"/><path d="M${x} ${y - 9}v8M${x - 6} ${y - 5}a8.5 8.5 0 1 0 12 0" fill="none" stroke="${I}" stroke-width="2.2" stroke-linecap="round"/>`;

// leitura em volts por estado [parado, botão apertado]
export const CIRCUITOS = {
  atx: {
    nome: 'PC de mesa', estados: ['PC desligado', 'Botão apertado'], unidade: 'V',
    pontos: {
      rede: { n: 'Tomada', x: 120, y: 118, ok: ['127', '127'], esp: '110 a 127 V, ou 220 V' },
      sb: { n: '5VSB, pino 9, fio roxo', x: 372, y: 80, ok: ['5,04', '5,04'], esp: '4,75 a 5,25 V sempre' },
      pwr: { n: 'PWR_SW no painel frontal', x: 612, y: 322, ok: ['3,30', '0,00'], esp: '3,3 V solto, 0 V apertado' },
      pson: { n: 'PS_ON, pino 16, fio verde', x: 372, y: 134, ok: ['4,98', '0,04'], esp: 'perto de 5 V desligado, 0 V ligado' },
      v12: { n: '12 V, pino 10, fio amarelo', x: 372, y: 188, ok: ['0,00', '12,08'], esp: '11,40 a 12,60 V ligado' },
      pok: { n: 'PWR_OK, pino 8, fio cinza', x: 372, y: 242, ok: ['0,00', '4,97'], esp: 'perto de 5 V ligado' },
      eps: { n: 'EPS da CPU, fio amarelo', x: 640, y: 62, ok: ['0,00', '12,05'], esp: '11,40 a 12,60 V ligado' },
    },
    fios: [['M96 118H190', 'rede'], ['M314 80H470', 'sb'], ['M470 134H314', 'pson'], ['M314 188H470', 'v12'], ['M314 242H470', 'pok'], ['M314 40H640V92', 'eps'], ['M612 373V322', 'pwr']],
    pecas: { fonte: 'Fonte', cabo: 'Cabo EPS da CPU', botao: 'Botão do gabinete', placa: 'Placa-mãe', tomada: 'Tomada ou cabo de força' },
    desenho: ap => `${tomada(30, 76)}${cx(190, 26, 124, 238, 'Fonte ATX', '#aab0bd', `${fan(252, 104, 44)}<rect x="212" y="186" width="80" height="46" rx="4" fill="#fff" stroke="${I}" stroke-width="1.4"/><text x="252" y="206" text-anchor="middle" font-size="14" font-weight="700" fill="${I}">650 W</text><text x="252" y="223" text-anchor="middle" font-size="13" fill="${I}">80 Plus</text>`)}
      ${placa(470, 56, 250, 270)}<rect x="462" y="62" width="26" height="198" rx="4" fill="#efece4" stroke="${I}" stroke-width="2"/>${[...Array(12)].map((_, i) => `<path d="M468 ${72 + i * 16}h6M477 ${72 + i * 16}h6" stroke="${I}" stroke-width="3"/>`).join('')}<rect x="560" y="122" width="96" height="96" rx="6" fill="#c9cfdc" stroke="${I}" stroke-width="2.4"/><rect x="574" y="136" width="68" height="68" rx="4" fill="#eef0f5" stroke="${I}" stroke-width="1.4"/><text x="608" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="${I}">CPU</text>${[678, 692, 706].map(x => `<rect x="${x - 5}" y="112" width="8" height="120" rx="2" fill="#2b2f3a" stroke="${I}"/>`).join('')}${chip(510, 268, 72, 26, 'chipset')}<text x="${540}" y="250" font-size="15" font-weight="600" fill="#eaf6ee">Placa-mãe</text>
      ${botao(612, 398, ap)}<text x="646" y="404" font-size="16" font-weight="600" fill="${I}">Botão do gabinete</text>`,
    casos: [
      { q: 'O PC não dá sinal nenhum. A luzinha da placa-mãe está apagada.', r: 'fonte', l: { sb: ['0,00', '0,00'], pwr: ['0,00', '0,00'], pson: ['0,00', '0,00'], v12: ['0,00', '0,00'], pok: ['0,00', '0,00'], eps: ['0,00', '0,00'] }, porque: 'Entra energia da tomada, mas o 5VSB está em zero. Ele deveria existir só de ligar a chave da fonte. Sem ele, a placa nem lê o botão. Confira a chave I/O e troque a fonte.' },
      { q: 'A luz da placa está acesa, mas apertar o botão não faz nada.', r: 'botao', l: { pwr: ['3,30', '3,30'], pson: ['4,98', '4,98'], v12: ['0,00', '0,00'], pok: ['0,00', '0,00'], eps: ['0,00', '0,00'] }, porque: 'O PWR_SW devia cair para 0 V ao apertar e ficou em 3,3 V: o contato não fechou. Encoste a chave de fenda nos dois pinos. Se ligar, use o botão de reset no lugar enquanto a peça não vem.' },
      { q: 'O botão funciona, a placa pede para ligar, e a ventoinha da fonte nem se mexe.', r: 'fonte', l: { v12: ['0,00', '0,00'], pok: ['0,00', '0,00'], eps: ['0,00', '0,00'] }, porque: 'O fio verde foi a 0 V: a placa pediu. A fonte tem 5VSB, mas não entregou os 12 V. A parte de espera funciona e a principal morreu. Repita com o jumper, fora da placa: se não partir, está confirmado.' },
      { q: 'As ventoinhas giram e a tela fica preta. A memória já foi testada.', r: 'cabo', l: { eps: ['0,00', '0,00'] }, porque: 'Os 12 V do conector de 24 pinos estão bons, e no EPS não chega nada. A CPU está sem energia, por isso não há POST. É o cabo de 8 pinos solto, ou de outra fonte modular.' },
      { q: 'O PC desliga sozinho quando abre um jogo. Meça com o jogo aberto.', r: 'fonte', l: { v12: ['0,00', '11,18'], eps: ['0,00', '11,12'], pok: ['0,00', '4,60'] }, porque: 'O limite do padrão ATX é 11,40 V. Com 11,18 V a fonte não segura a carga e o PWR_OK cai, e a placa corta tudo. Medir sem carga mostraria 12,1 V e enganaria você.' },
      { q: 'O botão está bom, o 5VSB está bom, e a placa não reage.', r: 'placa', l: { pson: ['4,98', '4,98'], v12: ['0,00', '0,00'], pok: ['0,00', '0,00'], eps: ['0,00', '0,00'] }, porque: 'O sinal do botão chegou (0 V), mas a placa não puxou o PS_ON para baixo. Antes de condenar, limpe a CMOS e teste fora do gabinete, com um pente só.' },
    ],
  },
  notebook: {
    nome: 'Notebook', estados: ['Parado', 'Botão apertado'], unidade: 'V',
    pontos: {
      plug: { n: 'Plugue do carregador', x: 142, y: 150, ok: ['19,5', '19,5'], esp: 'o valor da etiqueta, 19 a 20 V' },
      jack: { n: 'DC jack, na placa', x: 268, y: 150, ok: ['19,5', '19,4'], esp: 'igual ao plugue' },
      dc: { n: 'Depois dos MOSFETs de entrada', x: 424, y: 150, ok: ['19,4', '19,3'], esp: 'quase igual ao DC jack' },
      alw: { n: 'Bobina dos 3,3 V permanentes', x: 566, y: 98, ok: ['3,33', '3,33'], esp: '3,3 V sempre' },
      btn: { n: 'Pino do botão power', x: 610, y: 306, ok: ['3,30', '0,00'], esp: '3,3 V solto, 0 V apertado' },
      core: { n: 'Bobina do processador', x: 700, y: 190, ok: ['0,00', '0,92'], esp: '0,7 a 1,3 V ligado' },
    },
    fios: [['M96 150H250', 'plug'], ['M286 150H344', 'jack'], ['M402 150H476', 'dc'], ['M476 150V98H486M548 98H626V176', 'alw'], ['M610 367V268', 'btn'], ['M646 190H740', 'core']],
    pecas: { carregador: 'Carregador', jack: 'DC jack ou cabinho dele', entrada: 'Proteção de entrada (MOSFETs)', fonte3: 'Conversor de 3,3 V e 5 V', botao: 'Botão ou cabo flat', placa: 'EC ou conversor da CPU' },
    desenho: ap => `<rect x="22" y="112" width="76" height="76" rx="12" fill="#3a4152" stroke="${I}" stroke-width="2.4"/><text x="60" y="146" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">19,5 V</text><text x="60" y="166" text-anchor="middle" font-size="14" fill="#cdd3e0">3,34 A</text><text x="60" y="209" text-anchor="middle" font-size="16" font-weight="600" fill="${I}">Carregador</text>
      ${placa(228, 44, 580, 286)}<rect x="240" y="126" width="46" height="48" rx="5" fill="#2b2f3a" stroke="${I}" stroke-width="2"/><circle cx="256" cy="150" r="9" fill="#c9cfdc" stroke="${I}"/><text x="264" y="196" text-anchor="middle" font-size="15" font-weight="600" fill="#eaf6ee">DC jack</text>
      ${chip(346, 134, 54, 32, 'MOS')}<text x="374" y="196" text-anchor="middle" font-size="15" font-weight="600" fill="#eaf6ee">Entrada</text>${chip(486, 84, 62, 28, '3 V/5 V')}<text x="518" y="72" text-anchor="middle" font-size="15" font-weight="600" fill="#eaf6ee">Conversor</text>
      ${chip(560, 226, 100, 40, 'EC')}<rect x="736" y="148" width="58" height="84" rx="5" fill="#c9cfdc" stroke="${I}" stroke-width="2.4"/><text x="765" y="195" text-anchor="middle" font-size="16" font-weight="700" fill="${I}">CPU</text>${chip(592, 176, 56, 28, 'VRM')}<path d="M610 226V204" stroke="#58a07a" stroke-width="3"/>${chip(262, 252, 90, 34, 'bateria')}
      ${botao(610, 392, ap)}<text x="646" y="398" font-size="16" font-weight="600" fill="${I}">Botão, na plaquinha</text>`,
    casos: [
      { q: 'Só carrega com o cabo torto. Agora parou de vez.', r: 'jack', l: { jack: ['0,00', '0,00'], dc: ['0,00', '0,00'], alw: ['0,00', '0,00'], btn: ['0,00', '0,00'], core: ['0,00', '0,00'] }, porque: 'Tem 19,5 V no plugue e nada na placa: a energia morre no DC jack. Solda trincada ou cabinho partido. É a troca mais comum e barata da bancada.' },
      { q: 'O LED do carregador fica aceso, e o notebook está morto.', r: 'entrada', l: { dc: ['0,00', '0,00'], alw: ['0,00', '0,00'], btn: ['0,00', '0,00'], core: ['0,00', '0,00'] }, porque: 'Chegam 19,5 V no DC jack e nada passa dos MOSFETs. Eles queimaram, ou o chip que os comanda viu um curto adiante. Fora da tomada, meça a resistência depois deles para o terra: perto de 0 Ω é curto.' },
      { q: 'Não acende nenhuma luz. O carregador e a entrada já parecem bons.', r: 'fonte3', l: { alw: ['0,00', '0,00'], btn: ['0,00', '0,00'], core: ['0,00', '0,00'] }, porque: 'Há 19 V na placa e nada nos 3,3 V permanentes. Sem eles o EC dorme e o botão não existe. É reparo de placa: o conversor ou um curto na linha dele.' },
      { q: 'A luz de carga acende. Apertar o power não faz nada.', r: 'botao', l: { btn: ['3,30', '3,30'], core: ['0,00', '0,00'] }, porque: 'O pino continua em 3,3 V com o botão apertado. O contato não fecha: botão gasto, flat rachado ou trava ZIF aberta. Confira a trava primeiro.' },
      { q: 'O carregador é novo, comprado na internet, e o notebook não liga.', r: 'carregador', l: { plug: ['12,1', '12,1'], jack: ['12,1', '12,1'], dc: ['0,00', '0,00'], alw: ['0,00', '0,00'], btn: ['0,00', '0,00'], core: ['0,00', '0,00'] }, porque: 'O plugue encaixa, mas entrega 12 V onde a etiqueta pede 19,5 V. A proteção não deixou passar, e fez certo. Encaixar não quer dizer que serve.' },
      { q: 'Acende a luz por um segundo e apaga. O botão responde.', r: 'placa', l: { core: ['0,00', '0,00'] }, porque: 'O botão chega ao EC (0 V), todas as tensões de espera existem e a da CPU não sobe. Tire a memória e a bateria e tente de novo antes de mandar a placa para reparo.' },
    ],
  },
};
export const leituraDe = (c, caso, ponto, e) => (caso.l[ponto] || c.pontos[ponto].ok)[e];

export function montarCircuito(host, c) {
  let k = 0, e = 0, medidos = {}, ultimo = null, tentou = new Set(), certo = false;
  const desenhar = foco => {
    const caso = c.casos[k], rol = host.querySelector('.cc-cena')?.scrollLeft || 0;
    const vivo = p => !/^0,0/.test(leituraDe(c, caso, p, e));
    // a cor do fio só aparece depois de medido, senão o desenho entrega a resposta
    const fios = c.fios.map(([d, p]) => { const m = `${p}|${e}` in medidos; return `<path d="${d}" fill="none" stroke="${I}" stroke-width="8"/><path d="${d}" fill="none" stroke="${!m ? '#b9bec9' : vivo(p) ? '#f5c84b' : '#6d7385'}" stroke-width="4.5" class="${m && vivo(p) ? 'cc-flu' : ''}"/>`; }).join('');
    const pts = Object.entries(c.pontos).map(([id, p]) => {
      const v = medidos[`${id}|${e}`]; return `<g class="cc-pt${!Object.keys(medidos).length ? ' pulsa' : ''}" data-p="${id}" tabindex="0" role="button" aria-label="Medir ${esc(p.n)}${v ? `: ${v} volts` : ''}"><circle cx="${p.x}" cy="${p.y}" r="26" fill="transparent"/><circle class="cc-aro" cx="${p.x}" cy="${p.y}" r="11" fill="${v ? '#fff' : '#f5c84b'}" stroke="${ultimo === id ? '#c8423a' : I}" stroke-width="3"/>${v ? `<g transform="translate(${p.x + 14} ${p.y - 31})"><rect width="64" height="25" rx="5" fill="#23263a"/><text x="32" y="18" text-anchor="middle" font-size="15.5" font-weight="700" fill="#9ff0b8">${v} V</text></g>` : ''}</g>`;
    }).join('');
    const u = ultimo && c.pontos[ultimo], bx = u ? Math.max(20, Math.min(270, u.x - 145)) : 0, by = 352;
    const bolha = u && !certo ? `<g pointer-events="none"><rect x="${bx}" y="${by}" width="290" height="66" rx="9" fill="#fffdf8" stroke="${I}" stroke-width="2.4"/><text x="${bx + 14}" y="${by + 26}" font-size="16" font-weight="700" fill="${I}">${esc(u.n)}</text><text x="${bx + 14}" y="${by + 50}" font-size="15" fill="#4d5062">Bom: ${esc(u.esp)}</text></g>` : '';
    const fala = certo ? `<p class="cc-fala ok" role="status"><b>${c.pecas[caso.r]}.</b> ${caso.porque}</p>` : tentou.size ? `<p class="cc-fala" role="status">Não é ${[...tentou].pop() === 'placa' ? 'a placa ainda' : 'essa peça'}. ${Object.keys(medidos).length < 3 ? 'Meça mais pontos antes de trocar algo.' : 'Procure o último ponto bom e o primeiro ruim: o defeito está entre os dois.'}</p>` : '';
    host.innerHTML = `<section class="cc" aria-label="Medir o circuito: ${c.nome}"><header class="cc-topo"><p><span>Caso ${k + 1} de ${c.casos.length}</span> <b>${caso.q}</b></p>
      <div class="cc-seg" role="group" aria-label="Estado">${c.estados.map((t, i) => `<button type="button" data-e="${i}" aria-pressed="${i === e}">${t}</button>`).join('')}</div></header>
      <div class="cc-cena"><svg viewBox="0 0 830 436" role="group" aria-label="Circuito com pontos de medida">${c.desenho(e === 1)}${fios}${pts}${bolha}</svg></div>
      <div class="cc-pe">${fala}${certo ? `<div><button type="button" class="pv-bt forte" data-a="prox">${k === c.casos.length - 1 ? 'Recomeçar' : 'Próximo caso'}</button></div>` : `<h4>Clique nos pontos amarelos para medir. Qual peça falhou?</h4><div class="cc-ops">${Object.entries(c.pecas).map(([id, n]) => `<button type="button" data-r="${id}" class="${tentou.has(id) ? 'nao' : ''}">${n}</button>`).join('')}</div>`}</div></section>`;
    host.querySelector('.cc-cena').scrollLeft = rol;
    if (foco) host.querySelector(foco)?.focus({ preventScroll: true });
  };
  const medir = id => { medidos[`${id}|${e}`] = leituraDe(c, c.casos[k], id, e); ultimo = id; desenhar(`[data-p="${id}"]`); };
  host.addEventListener('click', ev => {
    const p = ev.target.closest('[data-p]'); if (p) return medir(p.dataset.p);
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.e) { e = +d.e; ultimo = null; desenhar(`[data-e="${e}"]`); }
    else if (d.r) { if (d.r === c.casos[k].r) certo = true; else tentou.add(d.r); desenhar(certo ? '[data-a="prox"]' : `[data-r="${d.r}"]`); }
    else if (d.a) { k = (k + 1) % c.casos.length; e = 0; medidos = {}; ultimo = null; tentou = new Set(); certo = false; desenhar('[data-e="0"]'); }
  });
  host.addEventListener('keydown', ev => { const g = ev.target.closest?.('[data-p]'); if (g && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); medir(g.dataset.p); } });
  desenhar();
}
export function montarCircuitos(raiz = document) {
  for (const h of raiz.querySelectorAll('[data-circuito]')) if (!h.dataset.montado) { h.dataset.montado = '1'; montarCircuito(h, CIRCUITOS[h.dataset.circuito]); }
}
