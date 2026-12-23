// Ilustrações em SVG no estilo do site: traço escuro, papel claro, anotações à mão em roxo.
// FIG: figuras soltas. PASSOS: sequências numeradas. PECAS: peças do dia a dia com texto.

const INK = '#23263a', ROXO = '#5753c9', B = '#fffdf8', CIN = '#d9d4c7', ESC = '#3a3f4a', PRETO = '#1c1d22';
const PCB = '#2f6b4a', OURO = '#d9b45a', AM = '#f0c419', VERM = '#c8423a', LAR = '#e8862a', ROX = '#7a4bb0', AZ = '#2a59c9', VERDE = '#3f9b5a';

// ordem das cores do cabo de rede (fios brancos com listra da cor do par)
const T568B = ['#f3e2cf', LAR, '#dceedd', AZ, '#d7e2f5', VERDE, '#e7d8cc', '#7a4a2a'];
const T568A = ['#dceedd', VERDE, '#f3e2cf', AZ, '#d7e2f5', LAR, '#e7d8cc', '#7a4a2a'];
const LISTRA = { '#f3e2cf': LAR, '#dceedd': VERDE, '#d7e2f5': AZ, '#e7d8cc': '#7a4a2a' };
const r = (x, y, w, h, f = B, rx = 3, sw = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${INK}" stroke-width="${sw}"/>`;
const l = (x1, y1, x2, y2, c = INK, w = 2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const c = (cx, cy, rr, f = B, sw = 2) => `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="${f}" stroke="${INK}" stroke-width="${sw}"/>`;
const p = (d, f = 'none', cor = INK, w = 2) => `<path d="${d}" fill="${f}" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const t = (x, y, s, cls = 'm', anc = 'start') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anc}">${s}</text>`;
// seta curva roxa, de (x1,y1) até (x2,y2), com a curva puxada para o lado `curva`
function seta(x1, y1, x2, y2, curva = 20) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const cx = mx - dy / len * curva, cy = my + dx / len * curva;
  const a = Math.atan2(y2 - cy, x2 - cx), k = 7;
  const h1 = [x2 - k * Math.cos(a - 0.45), y2 - k * Math.sin(a - 0.45)], h2 = [x2 - k * Math.cos(a + 0.45), y2 - k * Math.sin(a + 0.45)];
  return p(`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`, 'none', ROXO, 1.8) + p(`M${h1} L${x2} ${y2} L${h2}`, 'none', ROXO, 1.8);
}
const xis = (x, y, s = 9) => l(x - s, y - s, x + s, y + s, VERM, 2.5) + l(x - s, y + s, x + s, y - s, VERM, 2.5);
const ok = (x, y) => p(`M${x - 8} ${y} l6 6 l11 -12`, 'none', VERDE, 2.8);
const svg = (w, h, corpo) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${corpo}</svg>`;

// ---------- detalhes de desenho ----------
// sombra dura deslocada, como os painéis do site
const sombra = (x, y, w, h, rx = 3) => `<rect x="${x + 5}" y="${y + 5}" width="${w}" height="${h}" rx="${rx}" fill="${INK}" opacity=".14"/>`;
// corpo com sombra e um filete de brilho no topo
const corpo = (x, y, w, h, f, rx = 4) => sombra(x, y, w, h, rx) + r(x, y, w, h, f, rx) + l(x + rx + 3, y + 3.5, x + w - rx - 3, y + 3.5, '#ffffff', 1.4).replace('/>', ' opacity=".35"/>');
const parafuso = (x, y, rr = 5) => c(x, y, rr, '#c9ccd3', 1.6) + l(x - rr * .55, y, x + rr * .55, y, INK, 1.4) + l(x, y - rr * .55, x, y + rr * .55, INK, 1.4);
const furo = (x, y, rr = 4) => c(x, y, rr, OURO, 1.2) + `<circle cx="${x}" cy="${y}" r="${rr * .45}" fill="${PRETO}"/>`;
// chip com perninhas nos lados maiores, marca do pino 1 e texto
function chip(x, y, w, h, txt = '', pernas = true) {
  let o = '';
  if (pernas) for (let i = 4; i < w - 2; i += 5) o += l(x + i, y - 3, x + i, y, '#9aa0aa', 1.6) + l(x + i, y + h, x + i, y + h + 3, '#9aa0aa', 1.6);
  o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${PRETO}" stroke="${INK}" stroke-width="1.2"/>`;
  o += `<circle cx="${x + 4}" cy="${y + 4}" r="1.4" fill="#5d6070"/>`;
  if (txt) o += `<text x="${x + w / 2}" y="${y + h / 2 + 3}" class="chip" text-anchor="middle">${txt}</text>`;
  return o;
}
// trilhas finas de cobre sob o verniz, desenhadas como linhas claras
function trilhas(x, y, w, h, n = 6, semente = 1) {
  let o = '', s = semente;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) {
    const y0 = y + 6 + rnd() * (h - 12), x0 = x + 6 + rnd() * w * .3, x1 = x0 + w * (.25 + rnd() * .4), dy = (rnd() - .5) * 20;
    o += p(`M${x0} ${y0} H${x1} l8 ${dy} H${Math.min(x + w - 6, x1 + 30)}`, 'none', '#4f8e66', 1.4) + `<circle cx="${Math.min(x + w - 6, x1 + 30)}" cy="${y0 + dy}" r="2" fill="${OURO}"/>`;
  }
  return o;
}
const placa = (x, y, w, h, semente = 1) => corpo(x, y, w, h, PCB, 3) + trilhas(x, y, w, h, Math.max(3, Math.round(w * h / 1800)), semente);
const etiquetaTxt = (x, y, w, h, linhas, fundo = '#eceae4') => r(x, y, w, h, fundo, 2, 1.2) + linhas.map((ln, i) => `<text x="${x + 6}" y="${y + 12 + i * 10}" class="mini">${ln}</text>`).join('');
// fio com capa: traço grosso escuro e um mais fino da cor por cima
const fio = (d, cor, w = 4) => p(d, 'none', INK, w + 2) + p(d, 'none', cor, w);

// ---------- peças ----------
const ATX = { 1: LAR, 2: LAR, 12: LAR, 13: LAR, 4: VERM, 6: VERM, 21: VERM, 22: VERM, 23: VERM, 8: '#9aa0aa', 9: ROX, 10: AM, 11: AM, 14: AZ, 16: VERDE, 20: B };
// conector de 24 pinos visto pelo lado dos fios: bloco de 20 + bloco de 4 (pinos 11, 12, 23, 24),
// furos quadrados ou com cantos arredondados, pino 20 vazio e o fio marrom junto do 13
function conector24(x, y, s = 13, numeros = true, comFios = false) {
  const gap = 5, px = c => x + c * s + (c >= 10 ? gap : 0);
  const NY = '#ece6d4';
  let o = '';
  if (comFios) {
    const fx = (c, d = 0) => px(c) + s / 2 + d, alvo = c => x + 6 * s + (fx(c) - x - 6 * s) * .3;
    for (let n = 1; n <= 24; n++) {
      if (n === 20) continue;
      const col = n <= 12 ? n - 1 : n - 13, dy = n <= 12 ? 0 : 3;
      o += fio(`M${fx(col)} ${y - 4} C${fx(col)} ${y - 30 - dy} ${alvo(col)} ${y - 40} ${alvo(col)} ${y - 62}`, ATX[n] || PRETO, 2.2);
    }
    o += fio(`M${fx(0, 3)} ${y - 4} C${fx(0, 3)} ${y - 30} ${alvo(0) + 3} ${y - 40} ${alvo(0) + 3} ${y - 62}`, '#7a4a2a', 1.6);
    o += corpo(x + 6 * s - 26, y - 78, 52, 18, '#2b2f36', 6) + `<text x="${x + 6 * s}" y="${y - 66}" class="mini claro" text-anchor="middle">chicote</text>`;
  }
  o += corpo(x - 5, y - 5, 10 * s + 8, 2 * s + 10, NY, 4) + corpo(px(10) - 3, y - 5, 2 * s + 8, 2 * s + 10, NY, 4);
  o += r(x + 3.6 * s, y - 13, 2.4 * s, 9, NY, 2) + l(x + 4 * s, y - 9, x + 5.6 * s, y - 9, '#9aa0aa', 1.4);
  for (let n = 1; n <= 24; n++) {
    const col = n <= 12 ? n - 1 : n - 13, lin = n <= 12 ? 1 : 0, qx = px(col) + 1.5, qy = y + lin * s + 1.5;
    const redondo = (col + lin) % 3 === 1;
    if (n === 20) { o += r(qx, qy, s - 3, s - 3, NY, 2, 1.4) + `<rect x="${qx + 3}" y="${qy + 3}" width="${s - 9}" height="${s - 9}" rx="1" fill="#8c8676" opacity=".5"/>`; continue; }
    o += r(qx, qy, s - 3, s - 3, ATX[n] || PRETO, redondo ? 5 : 1.5, 1.4) + `<rect x="${qx + 3}" y="${qy + 3}" width="${s - 9}" height="${s - 9}" rx="1" fill="#000" opacity=".22"/>`;
  }
  if (numeros) {
    o += t(px(0) + s / 2, y + 2 * s + 18, '1', 'm', 'middle') + t(px(11) + s / 2, y + 2 * s + 18, '12', 'm', 'middle') + t(px(10) + s, y + 2 * s + 30, 'bloco de 4', 'mini', 'middle');
    if (!comFios) o += t(px(0) + s / 2, y - 10, '13', 'm', 'middle') + t(px(11) + s / 2, y - 10, '24', 'm', 'middle');
    o += t(px(0), y + 2 * s + 30, 'pino 20 vazio', 'mini');
  }
  return o;
}
function pente(x, y, w = 200, h = 44) {
  let o = corpo(x, y, w, h, PCB, 2) + trilhas(x, y + h - 16, w, 12, 3, 7);
  const n = 8, cw = (w - 24) / n;
  for (let i = 0; i < n; i++) o += chip(x + 12 + i * cw, y + 8, cw - 6, h - 26, '', false);
  if (w > 140) o += etiquetaTxt(x + w * .58, y + 9, w * .3, 14, ['DDR4 8GB 3200']);
  const notch = Math.round(w * 0.42);
  for (let i = 6; i < w - 6; i += 3.2) if (Math.abs(i - notch) > 4) o += `<rect x="${x + i}" y="${y + h - 9}" width="2.2" height="7" fill="${OURO}"/>`;
  o += `<rect x="${x + notch - 1}" y="${y + h - 10}" width="6" height="12" fill="${B}"/>`;
  o += `<rect x="${x - 1}" y="${y + h * .45}" width="4" height="7" fill="${B}"/><rect x="${x + w - 3}" y="${y + h * .45}" width="4" height="7" fill="${B}"/>`;
  return o;
}
function slot(x, y, w = 220, aberto = false) {
  let o = corpo(x, y, w, 12, PRETO, 2) + l(x + 6, y + 6, x + w - 6, y + 6, '#3a3f4a', 2);
  o += aberto ? p(`M${x - 2} ${y + 6} l-12 -14`, 'none', '#e9e9ec', 5) + p(`M${x - 2} ${y + 6} l-12 -14`, 'none', INK, 1.4) + p(`M${x + w + 2} ${y + 6} l12 -14`, 'none', '#e9e9ec', 5) + p(`M${x + w + 2} ${y + 6} l12 -14`, 'none', INK, 1.4)
    : p(`M${x - 2} ${y + 6} l-2 -24`, 'none', '#e9e9ec', 5) + p(`M${x - 2} ${y + 6} l-2 -24`, 'none', INK, 1.4) + p(`M${x + w + 2} ${y + 6} l2 -24`, 'none', '#e9e9ec', 5) + p(`M${x + w + 2} ${y + 6} l2 -24`, 'none', INK, 1.4);
  return o;
}
function placaPequena(x, y, w, h) { return placa(x, y, w, h, 3); }
function plugue(x, y) { return corpo(x, y, 26, 34, PRETO, 4) + l(x + 8, y + 34, x + 8, y + 46, '#b9bdc4', 3) + l(x + 18, y + 34, x + 18, y + 46, '#b9bdc4', 3) + fio(`M${x + 13} ${y} C${x + 13} ${y - 20} ${x - 20} ${y - 10} ${x - 30} ${y - 24}`, PRETO, 4); }
function ventoinha(cx, cy, rr) {
  let o = c(cx, cy, rr, PRETO) + c(cx, cy, rr - 6, '#2b2f36', 1.2);
  for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7; o += p(`M${cx + Math.cos(a) * 8} ${cy + Math.sin(a) * 8} Q${cx + Math.cos(a + .5) * rr * .6} ${cy + Math.sin(a + .5) * rr * .6} ${cx + Math.cos(a + .25) * (rr - 8)} ${cy + Math.sin(a + .25) * (rr - 8)}`, 'none', '#5d6070', 3); }
  for (const k of [.35, .62, .88]) o += `<circle cx="${cx}" cy="${cy}" r="${rr * k}" fill="none" stroke="#9aa0aa" stroke-width="1.4" opacity=".8"/>`;
  o += l(cx - rr, cy, cx + rr, cy, '#9aa0aa', 1.4) + l(cx, cy - rr, cx, cy + rr, '#9aa0aa', 1.4) + c(cx, cy, 8, '#3a3f4a', 1.4);
  return o;
}

export const PECAS = [
  { id: 'fonte', nome: 'Fonte ATX', aula: ['fonteatx', 'Testar a fonte'],
    texto: 'Transforma os 127 V ou 220 V da tomada nas tensões baixas que o PC usa: 12 V, 5 V e 3,3 V. Fica embaixo ou em cima, na parte de trás do gabinete.',
    falha: 'Quando morre, o PC fica sem sinal nenhum. Quando enfraquece, o PC desliga no meio de um jogo ou trava.',
    svg: () => {
      let o = '';
      // chicote de cabos saindo pela lateral esquerda (estilo real ATX)
      o += fio('M38 128 C14 134 10 156 26 174', '#181b22', 11);
      o += fio('M38 122 C16 126 16 146 32 164', AM, 2.6) + fio('M38 134 C18 142 20 162 40 176', VERM, 2.6);
      // carcaça metálica preta traseira ATX (proporção real 150x86 mm)
      o += corpo(36, 28, 224, 128, '#232834', 6) + r(44, 36, 208, 112, '#1a1e28', 3, 1.2);
      o += parafuso(46, 38, 4) + parafuso(250, 38, 4) + parafuso(46, 146, 4) + parafuso(250, 146, 4);
      // grade traseira colmeia real de exaustão (esquerda)
      o += r(56, 48, 108, 88, '#12151d', 4, 1.2);
      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 7; col++) {
          const hx = 66 + col * 14 + (row % 2 ? 6 : 0);
          const hy = 58 + row * 13.5;
          if (hx < 156) o += c(hx, hy, 4.2, '#2d3444', 0.8);
        }
      }
      // conector IEC C14 (3 pinos reais em trapézio)
      o += r(176, 54, 62, 42, '#0e1118', 4, 1.4);
      o += p('M184 65 L191 58 H223 L230 65 V90 H184 Z', '#181c26', '#6b7280', 1.1);
      o += r(205, 62, 4, 10, '#cfd5e0', 0.5, 0.7) + r(193, 74, 4, 10, '#cfd5e0', 0.5, 0.7) + r(217, 74, 4, 10, '#cfd5e0', 0.5, 0.7);
      // chave gangorra I / O
      o += r(184, 108, 46, 24, '#0e1118', 3, 1.2) + r(187, 111, 40, 18, '#262b38', 2, 1);
      o += `<text x="197" y="124" class="mini claro" font-weight="700">I</text><text x="215" y="124" class="mini claro" font-weight="700">O</text>`;
      o += l(207, 112, 207, 128, '#10131a', 1.4);
      // legendas limpas
      o += t(414, 46, 'grade de exaustão', 'h', 'end') + seta(308, 48, 152, 68, -10);
      o += t(414, 82, 'entrada IEC (força)', 'h', 'end') + seta(302, 82, 244, 76, 0);
      o += t(414, 124, 'chave geral I / O', 'h', 'end') + seta(308, 124, 236, 120, 4);
      o += t(36, 18, 'traseira da fonte ATX (PFC ativo, bivolt automático)', 'm');
      return svg(424, 188, o);
    } },
  { id: 'con24', nome: 'Conector de 24 pinos', aula: ['fonteatx', 'Testar a fonte'],
    texto: 'O cabo mais grosso que sai da fonte e entra na placa-mãe. Cada cor é uma tensão ou um sinal: amarelo 12 V, vermelho 5 V, laranja 3,3 V, roxo os 5 V de espera, verde liga a fonte e preto é terra.',
    falha: 'Mal encaixado, o PC liga e desliga ou nem liga. Confira se a trava estalou.',
    svg: () => svg(320, 180, conector24(62, 104, 14, true, true) + t(150, 172, 'visto pelo lado dos fios', 'm', 'middle') + t(300, 70, 'trava', 'h', 'end') + seta(282, 76, 166, 92, 16)) },
  { id: 'eps', nome: 'EPS do processador e PCIe da placa de vídeo', aula: ['desk-3', 'Sem sinal de vida: o resto'],
    texto: 'O EPS, de 4 ou 8 pinos, leva 12 V para o processador e fica no alto da placa, perto do cooler. O PCIe, de 6 ou 6+2 pinos, alimenta a placa de vídeo.',
    falha: 'Sem o EPS, as ventoinhas giram e nada aparece na tela. Os dois conectores parecem iguais, mas o formato dos pinos muda: se não entra fácil, é o conector errado.',
    svg: () => {
      let o = '';
      for (let i = 0; i < 8; i++) o += fio(`M${42 + (i % 4) * 26} 52 C${42 + (i % 4) * 26} 32 ${80} 26 ${80} 12`, i < 4 ? AM : PRETO, 2.4);
      o += corpo(26, 48, 112, 66, '#f1efe8', 5) + r(66, 112, 32, 8, '#f1efe8', 2);
      for (let i = 0; i < 4; i++) { o += r(32 + i * 26, 54, 22, 24, AM, i % 2 ? 7 : 2, 1.4) + r(32 + i * 26, 82, 22, 24, PRETO, i % 2 ? 2 : 7, 1.4); }
      o += t(82, 142, 'EPS 8 pinos, CPU', 'm', 'middle');
      for (let i = 0; i < 4; i++) o += fio(`M${186 + i * 26} 52 C${186 + i * 26} 32 ${230} 26 ${230} 12`, i < 3 ? AM : AM, 2.4);
      o += corpo(170, 48, 86, 66, '#f1efe8', 5) + corpo(264, 48, 32, 66, '#f1efe8', 5) + r(198, 112, 30, 8, '#f1efe8', 2);
      for (let i = 0; i < 3; i++) { o += r(176 + i * 26, 54, 22, 24, AM, i === 1 ? 2 : 7, 1.4) + r(176 + i * 26, 82, 22, 24, PRETO, i === 1 ? 7 : 2, 1.4); }
      o += r(268, 54, 22, 24, AM, 7, 1.4) + r(268, 82, 22, 24, PRETO, 2, 1.4);
      o += t(232, 142, 'PCIe 6+2, placa de vídeo', 'm', 'middle') + t(338, 32, 'parte solta', 'h', 'end') + seta(296, 38, 286, 52, 8);
      o += t(170, 172, 'os chanfros dos pinos mudam de lugar', 'm', 'middle');
      return svg(340, 182, o);
    } },
  { id: 'sata', nome: 'Cabos SATA', aula: ['desk-6', 'O Windows não inicia'],
    texto: 'SSD de 2,5 polegadas e HD usam dois cabos. O de dados, estreito e com 7 pinos, vai na placa-mãe. O de energia, mais largo e com 15 pinos, vem da fonte.',
    falha: 'Cabo de dados frouxo faz o disco sumir da BIOS de vez em quando. Troque o cabo antes de condenar o disco.',
    svg: () => {
      let o = '';
      // carcaça real de SSD 2,5" preto fosco
      o += corpo(22, 30, 276, 98, '#1e222b', 7) + r(30, 38, 260, 82, '#272d3a', 4, 1);
      o += etiquetaTxt(64, 48, 192, 54, ['SSD SATA III 2,5"', '480 GB · 6 Gb/s', '5V 1.0A · Padrão SATA'], '#eef1f6');
      o += parafuso(36, 44, 3.6) + parafuso(284, 44, 3.6) + parafuso(36, 112, 3.6) + parafuso(284, 112, 3.6);
      // conector SATA DADOS (7 pinos, estreito, com trava metálica prateada + cabo chato vermelho)
      o += corpo(50, 126, 56, 22, '#14171f', 2) + r(66, 130, 24, 12, '#cfd5e0', 1.5, 1); // trava de metal
      o += p('M52 126 v-5 h8', 'none', '#f5c84b', 2); // marcação do encaixe em L
      o += fio('M78 148 C78 168 68 178 46 190', '#c8423a', 10) + fio('M78 148 C78 168 68 178 46 190', '#e35a52', 5);
      // conector SATA ENERGIA (15 pinos, largo, vindo da fonte com 5 fios coloridos)
      o += corpo(126, 126, 112, 22, '#14171f', 2);
      o += p('M128 126 v-5 h8', 'none', '#f5c84b', 2); // marcação do encaixe em L
      const fios = [[142, AM], [158, '#2b2f36'], [174, VERM], [190, '#2b2f36'], [206, LAR]];
      for (const [fx, fc] of fios) o += fio(`M${fx} 148 C${fx} 170 ${fx + 14} 178 ${fx + 26} 192`, fc, 3.2);
      o += t(78, 212, 'dados: 7 pinos', 'm', 'middle') + t(214, 212, 'energia: 15 pinos', 'm', 'middle');
      o += t(160, 18, 'dois conectores em L: só encaixam de um jeito', 'h', 'middle');
      return svg(340, 222, o);
    } },
  { id: 'ram', nome: 'Memória RAM', aula: ['desk-4', 'Liga, mas não dá tela'],
    texto: 'Guarda o que está em uso enquanto o PC está ligado. O chanfro fora do centro faz o pente entrar de um jeito só, e uma DDR4 não entra num slot de DDR5.',
    falha: 'Contato sujo ou pente mal encaixado dá tela preta com as ventoinhas girando, às vezes com bipes longos.',
    svg: () => {
      let o = '';
      // PCB escuro realista de pente DDR4/DDR5 com recortes laterais das travas
      o += `<path d="M26 38 H334 V66 H328 V76 H334 V104 H196 V94 H186 V104 H26 V76 H32 V66 H26 Z" fill="#1e3a2b" stroke="${INK}" stroke-width="2"/>`;
      // 8 chips DRAM pretos reais + chip SPD no meio
      for (let i = 0; i < 8; i++) {
        const cx = 38 + i * 36 + (i >= 4 ? 10 : 0);
        o += r(cx, 48, 28, 36, '#181b22', 2, 1.1);
        o += `<text x="${cx + 14}" y="69" class="mini claro" text-anchor="middle">IC</text>`;
      }
      o += r(176, 56, 10, 16, '#181b22', 1, 0.8); // EEPROM SPD
      // contatos dourados embaixo (interrompidos no chanfro fora do centro!)
      for (let x = 32; x < 328; x += 4.2) {
        if (x > 183 && x < 199) continue;
        o += `<rect x="${x.toFixed(1)}" y="96" width="2.4" height="8" fill="${OURO}"/>`;
      }
      o += t(180, 22, '8 chips de memória (DRAM) e contatos dourados', 'm', 'middle');
      o += t(136, 138, 'chanfro fora do centro', 'h', 'middle') + seta(172, 124, 191, 106, 6);
      o += t(348, 138, 'trava lateral', 'h', 'end') + seta(334, 124, 332, 74, 12);
      return svg(360, 150, o);
    } },
  { id: 'm2', nome: 'SSD M.2', aula: ['desk-6', 'O Windows não inicia'],
    texto: 'Um pente fino preso direto na placa-mãe, sem cabo, com um parafuso na ponta. O mais comum tem 22 mm de largura e 80 mm de comprimento. O NVMe é bem mais rápido que o SATA.',
    falha: 'Sem o parafuso, ele fica levantado e pode não ser reconhecido. Alguns slots aceitam só NVMe.',
    svg: () => {
      let o = '';
      // PCB preto real M.2 2280 com recorte meia-lua do parafuso na direita e chave M na esquerda
      o += `<path d="M26 52 H298 V70 A9 9 0 0 0 298 88 V106 H26 V72 H40 V64 H26 Z" fill="#1b202b" stroke="${INK}" stroke-width="2"/>`;
      // pinos dourados acima e abaixo da chave M
      for (let y = 55; y <= 61; y += 2.6) o += `<rect x="27" y="${y}" width="13" height="1.6" fill="${OURO}"/>`;
      for (let y = 75; y <= 102; y += 2.6) o += `<rect x="27" y="${y}" width="13" height="1.6" fill="${OURO}"/>`;
      // controlador metálico + cache DRAM + 2 chips NAND Flash
      o += r(56, 60, 36, 38, '#9ea5b3', 2, 1.2) + `<text x="74" y="82" class="mini" text-anchor="middle" font-weight="700">CTRL</text>`;
      o += r(102, 64, 22, 30, '#2a303e', 2, 1) + `<text x="113" y="82" class="mini claro" text-anchor="middle">RAM</text>`;
      o += r(134, 59, 64, 40, '#12151d', 2, 1.2) + `<text x="166" y="82" class="mini claro" text-anchor="middle">3D NAND</text>`;
      o += r(208, 59, 64, 40, '#12151d', 2, 1.2) + `<text x="240" y="82" class="mini claro" text-anchor="middle">3D NAND</text>`;
      // parafuso M2 encaixado na meia-lua à direita
      o += parafuso(298, 79, 7.5);
      o += t(32, 34, 'chave M (NVMe PCIe)', 'h') + seta(74, 38, 36, 66, -10);
      o += t(136, 134, 'formato 2280 (22×80 mm)', 'm', 'middle');
      o += t(336, 134, 'parafuso M2', 'h', 'end') + seta(300, 122, 298, 90, 8);
      return svg(344, 148, o);
    } },
  { id: 'cmos', nome: 'Bateria do CMOS', aula: ['desk-4', 'Liga, mas não dá tela'],
    texto: 'Uma pilha CR2032 de 3 V que mantém o relógio e as configurações da BIOS quando o PC está fora da tomada.',
    falha: 'Quando gasta, o PC perde a data a cada desligamento e às vezes pede F1 para continuar.',
    svg: () => svg(360, 160, placa(40, 18, 240, 124, 9) + corpo(100, 34, 120, 92, PRETO, 46) + c(160, 80, 40, '#c9ccd3') + `<circle cx="160" cy="80" r="34" fill="none" stroke="#ffffff" stroke-width="1.4" opacity=".6"/>` +
      `<text x="160" y="76" class="gravado" text-anchor="middle">CR2032</text><text x="160" y="94" class="gravado" text-anchor="middle">+  3V</text>` +
      p('M218 58 h16 v44 h-16', 'none', '#e9e9ec', 5) + p('M218 58 h16 v44 h-16', 'none', INK, 1.4) + `<text x="96" y="136" class="mini claro">BAT1</text>` + t(292, 40, 'trava', 'h') + seta(300, 46, 238, 66, -10)) },
  { id: 'speaker', nome: 'Speaker', aula: ['desk-4', 'Liga, mas não dá tela (e o que os bipes dizem)'],
    texto: 'Alto-falante pequeno ligado em quatro pinos da placa-mãe. É por ele que a placa avisa, com bipes, o que falhou antes de existir imagem.',
    falha: 'Muitos gabinetes vêm sem ele. Sem speaker, você fica sem a pista dos bipes.',
    svg: () => svg(320, 150, sombra(36, 41, 68, 68, 34) + c(70, 75, 34, PRETO) + c(70, 75, 24, '#2b2f36', 1.2) + c(70, 75, 14, '#3a3f4a', 1.2) + c(70, 75, 5, '#5d6070', 1) +
      fio('M104 70 C140 70 150 58 200 58', VERM, 2.6) + fio('M104 80 C140 80 152 70 200 70', PRETO, 2.6) +
      corpo(200, 50, 46, 28, PRETO, 2) + placa(190, 84, 110, 40, 11) + [0, 1, 2, 3].map(i => r(206 + i * 11, 96, 7, 7, OURO, 1, 1)).join('') +
      `<text x="204" y="118" class="mini claro">SPEAKER</text>` + t(150, 140, 'quatro pinos, dois fios', 'm', 'middle')) },
  { id: 'painel', nome: 'Pinos do painel frontal', aula: ['desk-3', 'Sem sinal de vida: o resto'],
    texto: 'Onde chegam os fios do botão power, do reset e das luzes do gabinete. A ordem muda de placa para placa, por isso confira no manual ou nas letras impressas ao lado dos pinos.',
    falha: 'Fio do botão no par errado deixa o PC sem sinal de vida mesmo com todas as peças boas.',
    svg: () => {
      let o = placa(40, 50, 240, 70, 13);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) if (!(i === 4 && j === 0)) o += r(100 + i * 24, 70 + j * 20, 11, 11, OURO, 1.5, 1.2) + `<rect x="${104 + i * 24}" y="${74 + j * 20}" width="3" height="3" fill="${PRETO}"/>`;
      o += corpo(144, 56, 40, 16, PRETO, 2) + fio('M154 56 C154 36 150 26 140 12', B, 2.4) + fio('M174 56 C174 36 176 26 186 12', PRETO, 2.4);
      o += r(140, 66, 48, 28, 'none', 6).replace(`stroke="${INK}"`, `stroke="${ROXO}" stroke-dasharray="4 3"`);
      o += `<text x="98" y="112" class="mini claro">HDLED</text><text x="146" y="112" class="mini claro">RESET</text><text x="196" y="112" class="mini claro">F_PANEL</text><text x="98" y="64" class="mini claro">PLED</text>`;
      o += t(292, 40, 'PWR_SW:', 'h') + t(292, 58, 'botão power', 'h') + seta(296, 66, 192, 80, 14);
      return svg(390, 140, o);
    } },
  { id: 'saidas', nome: 'Saídas de vídeo', aula: ['desk-4', 'Liga, mas não dá tela'],
    texto: 'Com placa de vídeo instalada, o monitor vai nas saídas dela, mais embaixo na traseira do gabinete. As saídas da placa-mãe só funcionam com o vídeo integrado do processador.',
    falha: 'Cabo na saída errada é a causa mais comum de "liga, mas não dá tela".',
    svg: () => figSaidas() },
  { id: 'carregador', nome: 'Carregador de notebook', aula: ['note-2', 'Testar o carregador'],
    texto: 'Converte a tomada em uma tensão só, perto de 19 V na maioria dos notebooks. A etiqueta traz a tensão e um desenho que mostra se o centro do plugue é positivo.',
    falha: 'O defeito mais comum é o cabo partido perto do plugue, de tanto dobrar.',
    svg: () => svg(320, 170, fio('M10 84 C0 120 30 150 20 166', PRETO, 5) + corpo(20, 50, 130, 64, PRETO, 10) +
      etiquetaTxt(32, 60, 90, 44, ['AC ADAPTER', 'INPUT 100-240V~', 'OUTPUT 19,5V 3,33A', '(-)-C-(+)'], '#d9dbe0') + `<circle cx="138" cy="62" r="3" fill="#6fd16a" stroke="${INK}" stroke-width="1"/>` +
      fio('M150 82 C190 82 196 126 226 126', PRETO, 4) + corpo(196, 96, 14, 18, '#2b2f36', 5) +
      corpo(226, 118, 40, 16, PRETO, 4) + `<rect x="266" y="121" width="26" height="10" rx="2" fill="#b9bdc4" stroke="${INK}" stroke-width="1.6"/>` + `<circle cx="292" cy="126" r="2" fill="${PRETO}"/>` +
      t(250, 40, 'centro positivo', 'h', 'middle') + seta(262, 48, 290, 118, -16) + t(196, 160, 'filtro de ferrite', 'm', 'middle')) },
  { id: 'dcjack', nome: 'DC jack', aula: ['dcjack', 'Testar a entrada de energia'],
    texto: 'A entrada do carregador no notebook. Em muitos modelos fica num cabinho que liga na placa por um conector pequeno, e aí a troca não pede solda.',
    falha: 'Folga com o tempo. O notebook passa a carregar só com o plugue numa certa posição.',
    svg: () => svg(320, 150, corpo(26, 46, 60, 34, PRETO, 4) + r(84, 52, 10, 22, '#2b2f36', 2) + c(32, 63, 10, ESC) + c(32, 63, 3, OURO, 1) + p('M52 46 v-10 h20 v10', 'none', INK, 2) + c(62, 38, 3, B, 1.2) +
      fio('M94 58 C140 58 150 82 206 82', VERM, 2.6) + fio('M94 68 C140 68 150 92 206 92', PRETO, 2.6) +
      placa(200, 40, 100, 90, 17) + corpo(204, 74, 26, 26, '#e9e9ec', 2) + chip(244, 56, 22, 16, 'Q1') + chip(244, 86, 22, 16, 'Q2') +
      t(56, 106, 'jack na carcaça', 'm', 'middle') + t(150, 120, 'cabinho', 'm', 'middle') + t(250, 144, 'placa-mãe', 'm', 'middle')) },
  { id: 'flat', nome: 'Cabo flat e conector ZIF', aula: ['power', 'Testar o botão power'],
    texto: 'Cabo fino e chato que liga teclado, touchpad e a plaquinha do botão. O conector ZIF prende o cabo com uma tampinha que gira para cima.',
    falha: 'Puxar o cabo com a tampinha fechada rasga as trilhas. Abra a tampinha antes.',
    svg: () => {
      let o = sombra(16, 64, 156, 30, 2) + r(16, 64, 156, 30, '#e3a44a', 2);
      for (let i = 0; i < 6; i++) o += l(26, 69 + i * 4, 160, 69 + i * 4, '#b9792a', 1);
      o += `<rect x="150" y="66" width="22" height="26" fill="#d9b45a"/>`;
      o += placa(166, 40, 136, 96, 19) + corpo(172, 60, 40, 38, '#e9e9ec', 3) + p('M212 60 l22 -28', 'none', '#2b2f36', 7) + p('M212 60 l22 -28', 'none', INK, 1.4);
      o += t(312, 20, 'tampinha levantada', 'h', 'end') + seta(274, 26, 232, 38, -8) + t(90, 122, 'cabo flat', 'm', 'middle');
      return svg(320, 150, o);
    } },
];

function figSaidas() {
  let o = corpo(50, 10, 180, 216, ESC, 4);
  o += corpo(66, 22, 70, 96, '#c9ccd3', 2);
  o += r(76, 30, 20, 14, '#e9e9ec', 1, 1.2) + r(100, 30, 20, 14, '#e9e9ec', 1, 1.2);
  o += r(76, 50, 24, 10, PRETO, 2, 1.2) + `<text x="104" y="58" class="mini">HDMI</text>`;
  o += p('M76 68 h30 l-4 10 h-22 z', AZ, INK, 1.4) + `<text x="110" y="77" class="mini">VGA</text>`;
  o += r(76, 86, 18, 16, '#e9e9ec', 1, 1.2) + c(106, 96, 4, '#6fd16a', 1.2) + c(118, 96, 4, '#e88ca8', 1.2) + c(106, 108, 4, '#7fb2ff', 1.2);
  o += xis(150, 60, 12) + t(240, 48, 'placa-mãe', 'h') + t(240, 66, 'não use com placa de vídeo', 'm');
  o += corpo(66, 140, 140, 28, '#b9bdc4', 2);
  for (let i = 0; i < 3; i++) o += p(`M${76 + i * 40} 148 h30 v12 h-26 l-4 -4 z`, PRETO, INK, 1.4);
  o += `<text x="72" y="182" class="mini claro">DP   DP   HDMI</text>`;
  o += corpo(66, 190, 140, 20, '#b9bdc4', 2);
  for (let i = 0; i < 9; i++) o += l(80 + i * 13, 194, 80 + i * 13, 206, '#5d6070', 2);
  o += ok(226, 154) + t(240, 150, 'placa de vídeo', 'h') + t(240, 168, 'ligue aqui', 'm');
  o += t(140, 244, 'traseira do gabinete', 'm', 'middle');
  return svg(400, 250, o);
}

// ---------- figuras soltas ----------
function chaveFenda(x, y, ang = -30) {
  return `<g transform="rotate(${ang} ${x} ${y})">` + sombra(x, y - 9, 60, 18, 8) + r(x, y - 9, 60, 18, AM, 8) + l(x + 10, y - 4, x + 50, y - 4, '#ffffff', 1.4).replace('/>', ' opacity=".5"/>') +
    r(x + 60, y - 3, 70, 6, '#b9bdc4', 2, 1.6) + p(`M${x + 130} ${y - 3} l10 3 l-10 3`, '#b9bdc4', INK, 1.6) + `</g>`;
}
// ---------- desenhos de rede e infraestrutura ----------
function rackFrente(x, y, us, itens, numerar = true) {
  // itens: [uInicial (de cima, 1..us), altura em U, tipo, rótulo]
  const uh = 15, w = 190;
  let o = corpo(x, y, w + 40, us * uh + 24, '#2b2f36', 6) + r(x + 12, y + 12, w + 16, us * uh, '#3a3f4a', 2, 1.2);
  for (let u = 0; u < us; u++) {
    o += c(x + 16, y + 12 + u * uh + uh / 2, 1.6, '#9aa0aa', .6) + c(x + w + 24, y + 12 + u * uh + uh / 2, 1.6, '#9aa0aa', .6);
    if (numerar) o += `<text x="${x - 6}" y="${y + 16 + u * uh + uh / 2}" class="mini" text-anchor="end">${u + 1}U</text>`;
  }
  for (const [u0, hU, tipo, rot] of itens) {
    const yy = y + 12 + (u0 - 1) * uh + 1, hh = hU * uh - 2, xx = x + 20;
    if (tipo === 'pp') { o += r(xx, yy, w, hh, '#d9dbe0', 2, 1.2); for (let i = 0; i < 16; i++) o += r(xx + 18 + i * 10, yy + 4, 7, hh - 8, PRETO, 1, .8); }
    else if (tipo === 'org') { o += r(xx, yy, w, hh, PRETO, 2, 1.2); for (let i = 0; i < 6; i++) o += r(xx + 14 + i * 30, yy + 3, 18, hh - 6, '#2b2f36', 3, .8); }
    else if (tipo === 'sw') { o += r(xx, yy, w, hh, '#e9e9ec', 2, 1.2); for (let i = 0; i < 16; i++) o += r(xx + 18 + i * 10, yy + 5, 7, hh - 8, PRETO, 1, .8) + `<rect x="${xx + 19 + i * 10}" y="${yy + 1.5}" width="2" height="2" fill="${i % 4 ? '#6fd16a' : '#444a44'}"/>`; }
    else if (tipo === 'band') { o += r(xx, yy + hh - 4, w, 4, '#9aa0aa', 1, 1) + r(xx + 20, yy + 2, 70, hh - 6, '#f2efe8', 3, 1.2) + `<circle cx="${xx + 30}" cy="${yy + hh / 2}" r="1.8" fill="#6fd16a"/>`; }
    else if (tipo === 'nb') { o += r(xx, yy, w, hh, PRETO, 3, 1.2) + r(xx + 14, yy + 6, 40, hh - 12, '#9ed1ff', 2, 1) + c(xx + w - 20, yy + hh / 2, 6, '#3a3f4a', 1); }
    else if (tipo === 'vent') { o += r(xx, yy, w, hh, '#2b2f36', 2, 1.2); for (let i = 0; i < 2; i++) o += c(xx + 60 + i * 70, yy + hh / 2, hh / 2 - 2, PRETO, 1) + l(xx + 60 + i * 70 - hh / 2 + 4, yy + hh / 2, xx + 60 + i * 70 + hh / 2 - 4, yy + hh / 2, '#5d6070', 1.2); }
    else if (tipo === 'vazio') { o += r(xx, yy, w, hh, '#3a3f4a', 2, 1).replace(`stroke="${INK}"`, `stroke="#5d6070" stroke-dasharray="4 3"`); }
    if (rot) o += t(x + w + 52, yy + hh / 2 + 5, rot, 'h');
  }
  return o;
}
function pc(x, y) { // traseira de um gabinete, com a placa de rede
  let o = corpo(x, y, 90, 170, '#2b2f36', 4) + r(x + 12, y + 14, 30, 70, '#9aa0aa', 2, 1);
  for (let i = 0; i < 4; i++) o += r(x + 16, y + 20 + i * 9, 10, 5, '#2a59c9', 1, .8);
  o += r(x + 17, y + 60, 16, 14, PRETO, 1, 1) + `<rect x="${x + 18}" y="${y + 61}" width="4" height="3" fill="#6fd16a"/><rect x="${x + 28}" y="${y + 61}" width="4" height="3" fill="#f5c84b"/>`;
  for (let i = 0; i < 4; i++) o += r(x + 52, y + 20 + i * 16, 26, 6, '#5d6070', 1, .8);
  o += c(x + 45, y + 120, 22, PRETO) + l(x + 23, y + 120, x + 67, y + 120, '#5d6070', 1.2) + r(x + 14, y + 150, 50, 14, PRETO, 2, 1);
  return o;
}

export const FIG = {
  linuxCamadas: { legenda: 'Qualquer Linux tem três camadas. O kernel conversa com o hardware, o shell traduz o que você digita, e a distribuição junta tudo com programas e visual.',
    svg: () => {
      let o = t(320, 18, 'MOTOR, TRADUTOR E CARROCERIA', 'm', 'middle');
      const cam = (y, w, cor, nome, sub, ex) => corpo(320 - w / 2, y, w, 44, cor, 8) + t(320, y + 20, nome, 'b2', 'middle') + t(320, y + 36, sub, 'mini', 'middle') + t(320 + w / 2 + 14, y + 27, ex, 'mini');
      o += cam(34, 340, '#e7f5ea', 'Distribuição (a carroceria)', 'programas, instalador e visual', 'Mint, Ubuntu, Fedora');
      o += cam(88, 260, '#efedfb', 'Shell / bash (o tradutor)', 'lê o que você digita', 'ls, cd, sudo');
      o += cam(142, 180, '#fff3c9', 'Kernel (o motor)', 'fala com o hardware', 'o mesmo em todas');
      o += r(160, 196, 320, 30, ESC, 6) + t(320, 216, 'Hardware: processador, memória, disco, rede', 'mini claro', 'middle');
      return svg(640, 236, o);
    } },
  promptPartes: { legenda: 'Todo comando do Prompt tem o mesmo molde: onde você está, o comando, as opções e o alvo. Lendo assim, qualquer comando novo fica fácil de entender.',
    svg: () => {
      let o = t(320, 18, 'AS PARTES DE UM COMANDO', 'm', 'middle');
      o += corpo(20, 38, 600, 56, PRETO, 8);
      o += `<text x="40" y="72" class="tela" style="font-size:20px"><tspan fill="#c9ccd4">C:\\Users\\Aluno&gt;</tspan> <tspan fill="#ffffff" font-weight="700">ping</tspan> <tspan fill="${AM}">-n 4</tspan> <tspan fill="#9fe3b0">8.8.8.8</tspan></text>`;
      const rot = (x, y, nome, sub) => l(x, 98, x, y - 18, ROXO, 1.6) + t(x, y, nome, 'b2', 'middle') + t(x, y + 16, sub, 'mini', 'middle');
      o += rot(141, 132, 'Onde você está', 'a pasta atual') + rot(263, 172, 'Comando', 'o programa') + rot(321, 132, 'Opção', '-n 4: quatro vezes') + rot(396, 172, 'Alvo', 'em quem o comando age');
      o += t(540, 132, 'Na dúvida:', 'b2', 'middle') + t(540, 148, 'ping /?', 'mini', 'middle') + t(540, 162, 'mostra as opções', 'mini', 'middle');
      return svg(640, 200, o);
    } },
  interfacesLinux: { legenda: 'A mesma distribuição pode vir com interfaces diferentes. Cinnamon e KDE lembram o Windows; GNOME é diferente e limpo; XFCE é o mais leve, bom para PC antigo.',
    svg: () => {
      const tela = (x, nome, sub, barra) => {
        let s = corpo(x, 36, 144, 96, '#dbe8ff', 6) + barra(x) + t(x + 72, 152, nome, 'b2', 'middle') + t(x + 72, 168, sub, 'mini', 'middle');
        return s;
      };
      let o = t(320, 18, 'AS 4 INTERFACES MAIS COMUNS', 'm', 'middle');
      o += tela(10, 'Cinnamon', 'parece o Windows', x => r(x, 116, 144, 16, ESC, 0, 1.4) + r(x + 4, 119, 18, 10, VERDE, 2, 1) + r(x + 116, 119, 24, 10, '#c9ccd4', 2, 1));
      o += tela(168, 'KDE Plasma', 'muito ajustável', x => r(x, 116, 144, 16, '#2a3550', 0, 1.4) + c(x + 12, 124, 5, AZ, 1) + r(x + 116, 119, 24, 10, '#c9ccd4', 2, 1));
      o += tela(326, 'GNOME', 'limpo, diferente', x => r(x, 36, 144, 12, PRETO, 0, 1.4) + r(x + 56, 108, 32, 18, ESC, 6, 1.2));
      o += tela(484, 'XFCE', 'o mais leve', x => r(x, 36, 144, 14, '#cfd3da', 0, 1.4) + r(x + 4, 39, 16, 8, AZ, 2, 1));
      return svg(640, 180, o);
    } },
  caixaAgua: { legenda: 'Tensão é a pressão que empurra, como a altura da caixa d’água. Corrente é quanto passa por segundo, como a água no cano. Resistência é o cano fino que segura o fluxo.',
    svg: () => {
      const marca = (x, y, s, cor) => c(x, y, 14, cor, 1.6) + t(x, y + 5, s, 'b2', 'middle');
      let o = t(320, 18, 'A CAIXA D’ÁGUA E O CANO', 'm', 'middle');
      o += r(40, 40, 90, 70, B, 4) + r(44, 52, 82, 54, '#bcd6f5', 2, 0) + t(140, 60, 'caixa alta', 'mini');
      o += p('M85 110 L85 170 L300 170', 'none', AZ, 14) + r(300, 158, 80, 24, B, 4, 1.6) + p('M302 170 L378 170', 'none', AZ, 5);
      o += p('M380 170 L460 170 L460 196', 'none', AZ, 14) + p('M452 206 q8 14 16 0', 'none', AZ, 3) + t(500, 214, 'sai água', 'mini', 'middle');
      o += marca(85, 80, 'V', '#fff3c9') + marca(200, 170, 'A', '#e7f5ea') + marca(340, 140, 'Ω', '#fdecea');
      o += seta(214, 170, 280, 170, 0).replace(/stroke="[^"]*"/, 'stroke="#ffffff"');
      const leg = (y, s, cor, nome, sub) => r(510, y, 122, 46, cor, 8, 1.4) + marca(530, y + 23, s, cor) + t(550, y + 20, nome, 'b2') + t(550, y + 36, sub, 'mini');
      o += leg(34, 'V', '#fff3c9', 'Tensão', 'altura, pressão') + leg(90, 'A', '#e7f5ea', 'Corrente', 'água por segundo') + leg(146, 'Ω', '#fdecea', 'Resistência', 'o cano fino');
      return svg(640, 224, o);
    } },
  visorEscala: { legenda: 'Na escala pequena demais, o visor mostra 1 ou OL: o valor não cabe. Suba a escala até aparecer o número. Para medir 12 V, a escala de 20 V é a certa.',
    svg: () => {
      const visor = (x, txt, esc, cor) => corpo(x, 40, 150, 120, ESC, 10) + r(x + 14, 54, 122, 44, '#c9d8b6', 4, 1.4) + t(x + 128, 86, txt, 'b', 'end').replace('class="b"', 'class="b2" style="font-size:26px"') + t(x + 75, 124, 'escala ' + esc, 'mini claro', 'middle') + c(x + 75, 146, 6, cor, 1.2);
      let o = t(320, 18, 'MEDINDO 12 V DA FONTE', 'm', 'middle');
      o += visor(20, '1.', '2 V', VERM) + t(95, 184, 'pequena demais', 'mini', 'middle') + xis(95, 204);
      o += visor(245, '12.08', '20 V', VERDE) + t(320, 184, 'a certa', 'mini', 'middle') + ok(320, 204);
      o += visor(470, '12', '200 V', AM) + t(545, 184, 'funciona, perde casas', 'mini', 'middle');
      return svg(640, 222, o);
    } },
  caminhoFormatar: { legenda: 'Na bancada, cada etapa depende da anterior: não adianta instalar sem backup, nem gravar o pendrive sem saber se a placa está em UEFI.',
    svg: () => {
      const et = [['Montar', 'peças e cabos', '#e8e6e1'], ['BIOS', 'UEFI e boot', '#efedfb'], ['Backup', 'antes de apagar', '#fff3c9'], ['Pendrive', 'GPT + UEFI', '#efedfb'], ['Instalar', 'disco certo', '#e7f5ea'], ['Entregar', 'drivers e checklist', '#e7f5ea']];
      let o = t(390, 18, 'DO PC MONTADO AO WINDOWS PRONTO', 'm', 'middle');
      et.forEach(([n, s, cor], i) => {
        const x = 8 + i * 128;
        o += corpo(x, 40, 108, 70, cor, 8) + c(x + 18, 58, 11, AM, 1.4) + t(x + 18, 62, String(i + 1), 'mini', 'middle');
        o += t(x + 54, 84, n, 'b2', 'middle') + t(x + 54, 100, s, 'mini', 'middle');
        if (i < et.length - 1) o += seta(x + 110, 75, x + 126, 75, 0);
      });
      o += t(390, 136, 'Errou uma etapa? Volte nela: o problema quase nunca está na etapa seguinte.', 'mini', 'middle');
      return svg(780, 148, o);
    } },
  teclasBios: { legenda: 'A tecla muda com o fabricante. Aperte várias vezes logo ao ligar, antes do logo do Windows. A primeira entra na BIOS; a segunda só abre o menu para escolher por onde iniciar uma vez.',
    svg: () => {
      const marcas = [['Dell', 'F2', 'F12'], ['Lenovo', 'F2 ou F1', 'F12'], ['HP', 'F10', 'F9'], ['Acer', 'F2', 'F12'], ['Asus', 'Del ou F2', 'F8'], ['Gigabyte', 'Del', 'F12'], ['MSI', 'Del', 'F11']];
      const tecla = (x, y, s) => r(x, y, Math.max(34, s.length * 9 + 14), 26, B, 5, 1.6) + l(x + 3, y + 22, x + Math.max(34, s.length * 9 + 14) - 3, y + 22, CIN, 2) + t(x + Math.max(34, s.length * 9 + 14) / 2, y + 17, s, 'mini', 'middle');
      let o = t(320, 18, 'QUAL TECLA APERTAR AO LIGAR', 'm', 'middle');
      o += t(130, 44, 'BIOS (configurar)', 'b2', 'middle') + t(300, 44, 'Menu de boot (uma vez)', 'b2', 'middle');
      marcas.forEach(([m, bios, boot], i) => {
        const y = 56 + i * 34;
        o += t(14, y + 18, m, 'b2') + tecla(96, y, bios) + tecla(262, y, boot);
      });
      o += r(420, 56, 206, 228, '#efedfb', 8, 1.4);
      o += t(434, 80, 'Não entrou?', 'b2') + t(434, 102, 'Desligue de verdade (Shift', 'mini') + t(434, 116, '+ Desligar) e tente de novo.', 'mini');
      o += t(434, 146, 'Pelo Windows:', 'b2') + t(434, 168, 'Configurações > Recuperação', 'mini') + t(434, 182, '> Inicialização avançada >', 'mini') + t(434, 196, 'Configurações de firmware.', 'mini');
      o += t(434, 228, 'Notebook Lenovo:', 'b2') + t(434, 250, 'botão Novo, um furinho', 'mini') + t(434, 264, 'ao lado do power.', 'mini');
      return svg(640, 300, o);
    } },
  telaExterna: { legenda: 'Um monitor ou TV pelo HDMI separa tela de placa em um minuto. Imagem lá fora: a placa funciona e o defeito está na tela. Sem imagem em lugar nenhum: memória e placa.',
    svg: () => {
      let o = t(390, 22, 'TESTE DO MONITOR EXTERNO: O DEFEITO E NA TELA OU NA PLACA?', 'b2', 'middle');
      // Notebook com tela preta
      o += corpo(20, 46, 178, 110, '#1e2430', 8) + r(30, 56, 158, 90, '#0b0e14', 4, 1.4);
      o += t(109, 98, 'Tela do notebook', 'mini claro', 'middle') + t(109, 114, 'apagada / escura', 'mini claro', 'middle');
      o += p('M10 160 L208 160 L194 176 L24 176 Z', '#cbd5e1', INK, 1.8);
      o += c(182, 168, 4.5, VERDE, 1.2) + t(140, 194, 'LED de energia aceso', 'mini', 'middle');
      // Cabo HDMI ligando ao monitor
      o += fio('M204 166 C236 166 238 118 274 118', '#2563c9', 4);
      o += r(212, 128, 60, 20, '#fff3c9', 4, 1.2) + t(242, 142, 'HDMI', 'mini', 'middle');
      // Monitor externo com imagem
      o += corpo(278, 42, 186, 116, '#1e2430', 8) + r(288, 52, 166, 94, '#dbeafe', 4, 1.2);
      o += r(296, 62, 150, 18, '#2563eb', 3, 0.8) + t(371, 75, 'Windows normal!', 'mini claro', 'middle');
      o += r(296, 86, 68, 48, '#ffffff', 3, 1) + r(370, 86, 76, 48, '#ffffff', 3, 1);
      o += r(354, 158, 34, 16, '#64748b', 2, 1.2) + r(326, 174, 90, 8, '#475569', 3, 1.2);
      // Diagnostico direita
      o += corpo(490, 42, 270, 68, '#e7f5ea', 8);
      o += ok(510, 66) + t(528, 70, 'Deu imagem na TV / monitor:', 'b2');
      o += t(504, 88, 'Placa-mãe e memória estão boas!', 'mini');
      o += t(504, 102, 'Defeito na tela, cabo flat ou backlight.', 'mini');
      o += corpo(490, 122, 270, 68, '#fdf0ee', 8);
      o += xis(510, 146, 8) + t(528, 150, 'Sem imagem nos dois:', 'b2');
      o += t(504, 168, 'O vídeo nem está saindo da placa.', 'mini');
      o += t(504, 182, 'Testar RAM, CMOS, BIOS e placa-mãe.', 'mini');
      // Dica da lanterna
      o += r(20, 212, 740, 32, '#fff9e6', 7, 1.3);
      o += t(390, 232, 'Truque da lanterna: ilumine a tela escura bem de perto. Se aparecer imagem bem fraquinha no fundo, queimou só o backlight (LED).', 'mini', 'middle');
      return svg(780, 258, o);
    } },
  arvoreDesk: { legenda: 'O que a pessoa conta já diz por onde começar. Siga a coluna do sintoma de cima para baixo: cada caixa é um teste, do mais barato ao mais caro.',
    svg: () => {
      const col = (x, cab, cor, itens) => corpo(x, 34, 176, 46, cor, 7) + t(x + 88, 54, cab[0], 'b2', 'middle') + t(x + 88, 70, cab[1], 'mini', 'middle') +
        itens.map((s, i) => { const y = 104 + i * 52; return seta(x + 88, y - 22 + (i ? 0 : -2), x + 88, y - 2, 0) + r(x + 8, y, 160, 34, B, 6, 1.5) + t(x + 88, y + 21, s, 'mini', 'middle'); }).join('');
      let o = t(390, 18, 'APERTOU O BOTÃO. E AGORA?', 'm', 'middle');
      o += col(8, ['Nada acontece', 'sem luz, sem ventoinha'], '#fdecea', ['1. tomada, cabo, chave', '2. fio roxo e jumper', '3. botão PWR_SW', '4. mínimo de peças']);
      o += col(200, ['Liga, sem tela', 'ventoinhas giram'], '#fff3c9', ['1. cabo na saída certa', '2. memória e travas', '3. bipes e CMOS', '4. placa de vídeo']);
      o += col(392, ['Não acha o Windows', 'logo da placa e erro'], '#efedfb', ['1. disco aparece na BIOS?', '2. ordem de boot', '3. UEFI e GPT combinam?', '4. reparo do Windows']);
      o += col(584, ['Falha com uso', 'Windows já carregou'], '#e7f5ea', ['tela azul: o código', 'apaga: temperatura', 'apaga no jogo: 12 V', 'imagem some: cabo']);
      return svg(768, 316, o);
    } },
  painelFrontal: { legenda: 'Conector padrão F_PANEL de 9 pinos na placa-mãe: encostar a ponta da chave de fenda por 1 segundo nos dois pinos PWR_SW faz o mesmo que apertar o botão power do gabinete.',
    svg: () => {
      let o = t(390, 22, 'PINOS DO PAINEL FRONTAL (F_PANEL 9 PINOS): TESTE DO BOTÃO POWER', 'b2', 'middle');
      // Placa-mãe verde detalhada a esquerda
      o += corpo(20, 40, 412, 206, PCB, 8) + trilhas(20, 40, 412, 206, 8, 3);
      o += t(36, 62, 'Canto inferior direito da placa-mãe (F_PANEL / JFP1)', 'mini claro');
      // Bloco real de 2 fileiras x 5 colunas (pino 10 vazio!)
      o += r(46, 82, 360, 126, '#1a2e22', 6, 1.5);
      // Fileira superior (pinos 2, 4, 6, 8, 10 vazio)
      const topRow = [
        { x: 64, lbl: 'PLED+', bg: '#e7f5ea', cor: '#166534' },
        { x: 132, lbl: 'PLED-', bg: '#e7f5ea', cor: '#166534' },
        { x: 200, lbl: 'PWR_SW', bg: '#f0c419', cor: '#111827', hl: true },
        { x: 268, lbl: 'PWR_SW', bg: '#f0c419', cor: '#111827', hl: true },
      ];
      topRow.forEach((p1) => {
        o += r(p1.x, 96, 56, 38, p1.bg, 5, p1.hl ? 2 : 1.2);
        o += c(p1.x + 28, 110, 5.5, OURO, 1.4);
        o += `<text x="${p1.x + 28}" y="129" class="mini" text-anchor="middle" font-weight="700">${p1.lbl}</text>`;
      });
      // Pino 10 ausente (referencia fisica)
      o += r(336, 96, 56, 38, 'none', 5, 1.2).replace(`stroke="${INK}"`, 'stroke="#94a3b8" stroke-dasharray="4 3"');
      o += t(364, 119, 'vazio', 'mini claro', 'middle');
      // Fileira inferior (pinos 1, 3, 5, 7, 9)
      const botRow = [
        { x: 64, lbl: 'HDD+' },
        { x: 132, lbl: 'HDD-' },
        { x: 200, lbl: 'RESET' },
        { x: 268, lbl: 'RESET' },
        { x: 336, lbl: 'NC' },
      ];
      botRow.forEach((p1) => {
        o += r(p1.x, 154, 56, 38, '#2b3d33', 5, 1.2);
        o += c(p1.x + 28, 168, 5.5, OURO, 1.4);
        o += `<text x="${p1.x + 28}" y="187" class="mini claro" text-anchor="middle">${p1.lbl}</text>`;
      });
      // Chave de fenda encostando nos 2 pinos PWR_SW
      o += l(228, 110, 296, 110, '#e2e8f0', 6);
      o += l(262, 108, 212, 68, '#cbd5e1', 6);
      o += l(212, 68, 178, 42, VERM, 14);
      o += t(262, 232, 'Encoste a chave nos 2 pinos PWR_SW por 1 segundo e solte', 'mini claro', 'middle');
      // Painel de diagnostico a direita
      o += corpo(454, 40, 306, 206, '#ffffff', 8);
      o += r(454, 40, 306, 28, '#23263a', 8, 1.2) + `<rect x="455" y="58" width="304" height="10" fill="#23263a"/>`;
      o += t(607, 58, 'O QUE O RESULTADO MOSTRA', 'mini claro', 'middle');
      o += r(468, 78, 278, 66, '#e7f5ea', 6, 1.2) + ok(486, 100) + t(502, 104, 'O PC ligou na hora!', 'b2');
      o += t(480, 122, 'Placa e fonte estão OK. O defeito é no', 'mini') + t(480, 136, 'botão do gabinete ou no fio rompido.', 'mini');
      o += r(468, 154, 278, 78, '#fdf0ee', 6, 1.2) + xis(486, 176, 8) + t(502, 180, 'Não deu sinal nenhum:', 'b2');
      o += t(480, 198, 'O problema não é o botão. Teste a fonte', 'mini') + t(480, 212, '(jumper 15+16) e montagem mínima na', 'mini') + t(480, 224, 'bancada (placa + CPU + 1 pente RAM).', 'mini');
      return svg(780, 260, o);
    } },
  caminhoVideo: { legenda: 'A imagem passa por quatro lugares até a tela. Teste do mais barato ao mais caro: entrada e cabo, saída da placa, driver e, por último, a própria placa de vídeo.',
    svg: () => {
      let o = t(310, 18, 'O CAMINHO DA IMAGEM', 'm', 'middle');
      const caixa = (x, cor, nome, sub, teste, n) => corpo(x, 44, 120, 62, cor, 7) + t(x + 60, 70, nome, 'b2', 'middle') + t(x + 60, 88, sub, 'mini', 'middle') +
        c(x + 60, 132, 13, AM, 1.5) + t(x + 60, 137, n, 'b2', 'middle') + t(x + 60, 166, teste[0], 'mini', 'middle') + t(x + 60, 180, teste[1], 'mini', 'middle');
      o += caixa(10, '#efedfb', 'Driver', 'no Windows', ['volta sozinha?', 'driver do fabricante'], '3');
      o += caixa(166, '#e8e6e1', 'Placa de vídeo', 'ou vídeo integrado', ['quente ou só em jogo?', 'limpe e veja 6/8 pinos'], '4');
      o += caixa(322, '#fff3c9', 'Cabo', 'HDMI ou DisplayPort', ['outro cabo', 'e outra saída'], '1');
      o += caixa(478, '#e7f5ea', 'Monitor', 'entrada escolhida', ['entrada certa?', 'outro monitor ou TV'], '2');
      o += seta(132, 75, 164, 75, 0) + seta(288, 75, 320, 75, 0) + seta(444, 75, 476, 75, 0);
      o += t(310, 204, 'Os números mostram a ordem dos testes: comece pelo cabo, que é o mais barato.', 'mini', 'middle');
      return svg(620, 214, o);
    } },
  nobreakTipos: { legenda: 'O caminho da energia nos três tipos de nobreak.', svg: () => VAR.nobreak.svg() },
  rackU: { legenda: 'Um rack de 12U visto de frente. Cada furinho da coluna marca uma posição de parafuso, e cada U tem 4,45 cm de altura. Equipamento de rack comum ocupa 1U ou 2U.',
    svg: () => svg(440, 230, rackFrente(40, 10, 12, [[1, 1, 'vent', 'ventilação'], [2, 1, 'pp', 'patch panel'], [3, 1, 'org', 'organizador'], [4, 1, 'sw', 'switch'], [5, 1, 'pp', 'patch panel 2'], [6, 1, 'org', ''], [7, 1, 'sw', 'switch 2'], [8, 2, 'band', 'roteador'], [10, 1, 'vazio', 'livre'], [11, 2, 'nb', 'nobreak']].map(z => z[0] === 11 ? [11, 2, 'nb', 'nobreak'] : z).filter(z => z[0] + z[1] - 1 <= 12))) },
  nobreakDentro: { legenda: 'Por dentro de um nobreak torre de escritório. A bateria selada de 12 V 7 Ah ocupa quase metade do espaço; o transformador e a placa carregam a bateria e invertem 12 V para 127/220 V nas tomadas NBR 14136 quando a luz cai.',
    svg: () => {
      let o = '';
      // carcaça externa em corte (perspectiva técnica limpa)
      o += corpo(18, 22, 544, 214, '#252932', 10);
      o += r(30, 34, 520, 190, '#1c1f27', 6, 1.4);
      // ventilação superior na carcaça
      for (let i = 0; i < 9; i++) o += r(56 + i * 16, 25, 10, 4, '#14171d', 2, 0.6);

      // 1. Bateria selada VRLA 12V 7Ah (esquerda)
      o += corpo(44, 94, 166, 114, '#181a20', 5);
      o += r(44, 94, 166, 18, '#2d323d', 4, 1.2); // tampa superior da bateria
      o += r(62, 82, 14, 12, VERM, 2, 1.2) + r(176, 82, 14, 12, '#2d323d', 2, 1.2); // terminais Faston
      o += r(65, 76, 8, 7, '#d8dde6', 1, 0.8) + r(179, 76, 8, 7, '#d8dde6', 1, 0.8);
      o += `<text x="69" y="72" class="mini" style="fill:${VERM}" text-anchor="middle" font-weight="700">+</text>`;
      o += `<text x="183" y="72" class="mini claro" text-anchor="middle" font-weight="700">-</text>`;
      o += etiquetaTxt(58, 124, 138, 66, ['BATERIA SELADA VRLA', '12V  7Ah', 'chumbo-ácido (troca 2-4 anos)']);

      // cabos grosso vermelho (+) e preto (-) até a placa
      o += fio('M69 78 C69 52 135 48 242 62', VERM, 3.6);
      o += fio('M183 78 C183 58 212 58 242 74', '#4a505e', 3.6);

      // 2. Placa carregador + inversor (centro-superior)
      o += placa(236, 46, 206, 94, 24);
      // dissipadores de alumínio dos MOSFETs do inversor
      o += r(248, 56, 54, 16, '#c7ccd4', 2, 1.2);
      for (let i = 0; i < 6; i++) o += l(254 + i * 8, 56, 254 + i * 8, 72, '#7b8290', 1.2);
      o += r(248, 76, 54, 16, '#c7ccd4', 2, 1.2);
      for (let i = 0; i < 6; i++) o += l(254 + i * 8, 76, 254 + i * 8, 92, '#7b8290', 1.2);
      // relés azuis + microcontrolador + capacitores
      o += r(316, 56, 24, 18, '#2d74c4', 2, 1.1) + r(346, 56, 24, 18, '#2d74c4', 2, 1.1);
      o += chip(318, 86, 36, 22, 'MCU');
      o += c(394, 68, 10, '#1f2330', 1.2) + c(394, 68, 4, '#9aa2b2', 0.8);
      o += c(420, 68, 10, '#1f2330', 1.2) + c(420, 68, 4, '#9aa2b2', 0.8);
      o += c(406, 108, 11, '#1f2330', 1.2) + c(406, 108, 4.5, '#9aa2b2', 0.8);
      o += `<text x="275" y="128" class="mini claro" text-anchor="middle">MOSFETs + relés</text>`;

      // 3. Transformador laminado de cobre (centro-inferior)
      o += corpo(238, 152, 102, 56, '#7a5230', 4);
      o += r(256, 152, 66, 56, '#b87333', 2, 1.2); // enrolamento de cobre
      for (let i = 0; i < 7; i++) o += l(262 + i * 9, 154, 262 + i * 9, 206, '#8c5220', 1.2);
      o += r(238, 166, 18, 28, '#5a606c', 1, 1) + r(322, 166, 18, 28, '#5a606c', 1, 1); // núcleo de ferro laminado
      o += `<text x="289" y="184" class="mini claro" text-anchor="middle" font-weight="700">TRAFO</text>`;

      // fios do inversor/trafo para o bloco traseiro de tomadas
      o += fio('M340 176 H452', '#e5a93b', 2.6) + fio('M340 190 H452', '#4b86d4', 2.6);

      // 4. Painel traseiro com 3 tomadas padrão Brasil NBR 14136 (3 pinos em hexágono)
      o += corpo(456, 46, 82, 166, '#14171d', 5);
      o += `<text x="497" y="61" class="mini claro" text-anchor="middle">SAÍDA NBR</text>`;
      for (let i = 0; i < 3; i++) {
        const ty = 72 + i * 44;
        o += p(`M474 ${ty + 14} L484 ${ty + 4} H510 L520 ${ty + 14} L510 ${ty + 26} H484 Z`, '#2a2f3a', '#737b8c', 1.2);
        o += c(486, ty + 15, 2.5, '#0b0d12', 0.8) + c(508, ty + 15, 2.5, '#0b0d12', 0.8) + c(497, ty + 19, 2.5, '#0b0d12', 0.8);
      }

      // legendas externas limpas
      o += t(127, 254, '1. Bateria 12V 7Ah', 'm', 'middle');
      o += t(338, 14, '2. Placa carregador + inversor (MOSFETs)', 'm', 'middle');
      o += t(289, 254, '3. Transformador', 'm', 'middle');
      o += t(497, 254, '4. Tomadas 3 pinos', 'm', 'middle');
      return svg(580, 264, o);
    } },
  onda: { legenda: 'A tomada entrega uma onda senoidal, lisa. Nobreaks baratos geram uma onda em degraus, a "senoidal aproximada". A maioria dos computadores aceita, mas algumas fontes com PFC ativo desligam com ela.',
    svg: () => {
      let a = 'M20 70', b = 'M260 70';
      for (let i = 0; i <= 200; i += 4) a += ` L${20 + i} ${70 - 40 * Math.sin(i / 200 * Math.PI * 2)}`;
      const deg = [[0, 0], [25, -1], [75, 0], [100, 0], [125, 1], [175, 0], [200, 0]];
      b = 'M260 70'; for (let k = 1; k < deg.length; k++) b += ` L${260 + deg[k - 1][0]} ${70 + deg[k - 1][1] * 40} L${260 + deg[k][0]} ${70 + deg[k - 1][1] * 40}`;
      return svg(480, 140, l(20, 70, 220, 70, '#9aa0aa', 1) + p(a, 'none', ROXO, 3) + t(120, 132, 'senoidal pura: tomada e nobreak online', 'm', 'middle') + l(260, 70, 460, 70, '#9aa0aa', 1) + p(b, 'none', VERM, 3) + t(360, 132, 'senoidal aproximada: nobreak barato', 'm', 'middle'));
    } },
  hubSwitch: { legenda: 'O computador A manda dados para o C. O hub repete para todas as portas, e todo mundo recebe o que não pediu. O switch sabe em qual porta está o C e entrega só lá.',
    svg: () => {
      const cena = (x, titulo, todos) => {
        let o = t(x + 120, 20, titulo, 'b2', 'middle') + corpo(x + 70, 80, 100, 34, titulo === 'Hub' ? '#d9dbe0' : '#e9e9ec', 4);
        const pcs = [['A', x + 20, 160], ['B', x + 90, 180], ['C', x + 160, 180], ['D', x + 220, 160]];
        for (const [n, px, py] of pcs) {
          o += corpo(px - 18, py - 14, 36, 28, ESC, 4) + `<text x="${px}" y="${py + 5}" class="b2 claro" text-anchor="middle" fill="#fff">${n}</text>`;
          const ativo = n === 'A' || n === 'C' || todos;
          o += l(px, py - 14, x + 120 + (px - x - 120) * .3, 114, ativo ? ROXO : '#9aa0aa', ativo ? 3 : 1.6);
        }
        o += t(x + 120, 102, titulo === 'Hub' ? 'repete para todos' : 'só para a porta do C', 'mini', 'middle');
        return o;
      };
      return svg(560, 210, cena(10, 'Hub', true) + cena(300, 'Switch', false));
    } },
  loop: { legenda: 'O erro que derruba uma rede inteira: um cabo ligando duas portas do mesmo switch. Os dados ficam dando voltas, todas as luzes piscam sem parar e ninguém consegue navegar.',
    svg: () => svg(380, 170, corpo(60, 40, 260, 50, '#e9e9ec', 4) + [...Array(8)].map((_, i) => r(80 + i * 28, 54, 20, 18, PRETO, 1, 1.2) + `<rect x="${82 + i * 28}" y="47" width="4" height="4" fill="#f5c84b"/>`).join('') +
      fio('M118 72 C118 140 230 140 230 72', '#2a59c9', 4) + xis(174, 128, 12) + t(190, 165, 'as duas pontas no mesmo switch', 'h', 'middle')) },
  redeCasa: { legenda: 'Uma rede pequena completa. A operadora entrega a internet na ONU, o roteador cria a rede do escritório, o switch multiplica as portas e o access point leva a rede para o Wi-Fi.',
    svg: () => {
      const caixa = (x, y, w, txt, cor = '#f2efe8') => corpo(x, y, w, 40, cor, 6) + `<text x="${x + w / 2}" y="${y + 25}" class="b2" text-anchor="middle">${txt}</text>`;
      let o = caixa(10, 60, 90, 'Operadora', '#d9dbe0') + seta(104, 80, 134, 80, 0) + caixa(138, 60, 70, 'ONU') + seta(212, 80, 244, 80, 0) + caixa(248, 60, 90, 'Roteador', '#f5c84b') + seta(342, 80, 374, 80, 0) + caixa(378, 60, 80, 'Switch');
      o += seta(418, 104, 380, 150, 6) + seta(418, 104, 450, 150, -6) + seta(418, 104, 520, 150, -10);
      o += caixa(330, 154, 70, 'PC') + caixa(420, 154, 70, 'PC') + caixa(500, 154, 100, 'Access point', '#d9dbe0');
      o += t(274, 50, 'WAN', 'mini') + t(320, 50, 'LAN', 'mini') + t(170, 124, 'fibra', 'm', 'middle');
      return svg(620, 210, o);
    } },
  caboCorte: { legenda: 'Corte fiel de um cabo Cat6 U/UTP real: capa externa, cordão de rasgo (ripcord), cruzeta plástica central que separa os 4 pares trançados contra interferência e a diferença entre fio sólido (parede) e flexível (patch cord).',
    svg: () => {
      let o = '';
      // 1. Capa externa azul cilíndrica com brilho superior e sombra inferior (sem gradient id duplicado no DOM)
      o += `<path d="M22 66 H212 A11 32 0 0 1 212 130 H22 A11 32 0 0 1 22 66 Z" fill="#2f6bb8" stroke="${INK}" stroke-width="2"/>`;
      o += `<path d="M26 70 H208 A7 7 0 0 1 208 82 H26 A7 7 0 0 1 26 70 Z" fill="#639de3" opacity="0.55"/>`;
      o += `<path d="M26 116 H208 A6 6 0 0 1 208 127 H26 A6 6 0 0 1 26 116 Z" fill="#1b4378" opacity="0.65"/>`;
      // boca interna escura da capa cortada
      o += `<ellipse cx="212" cy="98" rx="10" ry="31" fill="#18273d" stroke="${INK}" stroke-width="1.8"/>`;
      // texto impresso na capa real
      o += `<text x="114" y="102" class="mini claro" text-anchor="middle" letter-spacing="0.5">CAT6 U/UTP 4 PARES 23AWG</text>`;

      // cordão de rasgo (ripcord) saindo por baixo da capa
      o += `<path d="M212 124 C228 134 242 146 258 144" fill="none" stroke="#e8e2d5" stroke-width="2.4" stroke-linecap="round"/>`;
      o += `<path d="M212 124 C228 134 242 146 258 144" fill="none" stroke="${INK}" stroke-width="0.6" stroke-dasharray="2 2"/>`;

      // cruzeta central plástica (spline) saindo do meio da capa
      o += `<path d="M212 91 L262 91 L268 95 L268 101 L262 105 L212 105 Z" fill="#eceef2" stroke="#8a92a0" stroke-width="1.2"/>`;
      o += l(214, 98, 266, 98, '#b6bcc8', 1.6);

      // 4 pares trançados abrindo suavemente em leque a partir de dentro da boca (sem degrau!)
      const pares = [
        { cor: LAR, y0: 78, y1: 42 },
        { cor: VERDE, y0: 91, y1: 78 },
        { cor: AZ, y0: 105, y1: 114 },
        { cor: '#7a4a2a', y0: 118, y1: 150 },
      ];
      for (const par of pares) {
        let d1 = '', d2 = '';
        const steps = 42;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = 212 + u * 214;
          const s = u < 0.25 ? (u / 0.25) : 1;
          const ease = s * s * (3 - 2 * s);
          const cy = par.y0 + (par.y1 - par.y0) * ease;
          const amp = 4.6 * Math.min(1, u * 4.5);
          const wave = Math.sin(u * Math.PI * 8.5) * amp;
          const cmd = i === 0 ? 'M' : 'L';
          d1 += `${cmd}${x.toFixed(1)} ${(cy + wave).toFixed(1)} `;
          d2 += `${cmd}${x.toFixed(1)} ${(cy - wave).toFixed(1)} `;
        }
        o += `<path d="${d2}" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linecap="round"/>`;
        o += `<path d="${d2}" fill="none" stroke="#f6f3ec" stroke-width="3.6" stroke-linecap="round"/>`;
        o += `<path d="${d2}" fill="none" stroke="${par.cor}" stroke-width="3.6" stroke-dasharray="4 7" stroke-linecap="butt"/>`;
        o += `<path d="${d1}" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linecap="round"/>`;
        o += `<path d="${d1}" fill="none" stroke="${par.cor}" stroke-width="3.6" stroke-linecap="round"/>`;
        o += `<circle cx="428" cy="${par.y1}" r="1.8" fill="#d98c4a" stroke="${INK}" stroke-width="0.6"/>`;
      }

      // rótulos da anatomia
      o += t(260, 22, '4 pares trançados', 'h', 'middle') + seta(260, 26, 290, 38, -6);
      o += t(268, 174, 'cruzeta (Cat6) e ripcord', 'm', 'middle') + seta(246, 162, 238, 142, 6);

      // divisor vertical para cortes transversais
      o += l(454, 24, 454, 174, '#d8d2c3', 1.4);

      // 2. Corte transversal do cabo Cat6 (mostrando a cruzeta + separando os 4 pares)
      const cx0 = 514, cy0 = 76;
      o += c(cx0, cy0, 30, '#3c78c8', 2) + c(cx0, cy0, 24, '#f5f2ea', 1.2);
      o += l(cx0 - 20, cy0, cx0 + 20, cy0, '#c2c7d1', 4) + l(cx0, cy0 - 20, cx0, cy0 + 20, '#c2c7d1', 4);
      const quads = [[-10, -10, LAR], [10, -10, VERDE], [-10, 10, AZ], [10, 10, '#7a4a2a']];
      for (const [dx, dy, cor] of quads) {
        o += c(cx0 + dx - 3, cy0 + dy, 3.6, cor, 0.9) + c(cx0 + dx + 3.5, cy0 + dy, 3.6, '#f6f3ec', 0.9);
      }
      o += t(cx0, 126, 'corte Cat6', 'b2', 'middle') + t(cx0, 141, 'cruzeta separa pares', 'mini', 'middle');

      // 3. Fio sólido vs flexível
      const sx = 600, fx = 668;
      o += c(sx, 76, 18, '#f5f2ea', 1.8) + c(sx, 76, 8.5, '#d98c4a', 1.2) + c(sx - 2, 74, 2.2, '#f0ba86', 0);
      o += t(sx, 126, 'sólido', 'b2', 'middle') + t(sx, 141, 'cabo da parede', 'mini', 'middle');

      o += c(fx, 76, 18, '#f5f2ea', 1.8);
      o += c(fx, 76, 3.1, '#d98c4a', 0.7);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        o += c(fx + Math.cos(a) * 6.5, 76 + Math.sin(a) * 6.5, 3.1, '#d98c4a', 0.7);
      }
      o += t(fx, 126, 'flexível', 'b2', 'middle') + t(fx, 141, 'patch cord', 'mini', 'middle');

      return svg(716, 184, o);
    } },
  eletrocalha: { legenda: 'Corte de uma eletrocalha metálica com septo divisor. Os cabos de rede Cat6 correm separados dos cabos de energia para evitar interferência eletromagnética.',
    svg: () => {
      let o = '';
      // calha metálica galvanizada em U com abas superiores e septo central
      o += p('M34 44 H48 V142 H312 V44 H326', 'none', '#7d8594', 7);
      o += p('M34 44 H48 V142 H312 V44 H326', 'none', '#c7cdd8', 3.5);
      o += l(180, 140, 180, 62, '#7d8594', 6) + l(180, 140, 180, 62, '#d4dae4', 2.8);
      // feixe de cabos Cat6 azuis à esquerda (com ponto central)
      for (let i = 0; i < 8; i++) {
        const cx = 66 + (i % 4) * 26, cy = 126 - Math.floor(i / 4) * 23;
        o += c(cx, cy, 9.5, '#2f6bb8', 1.4) + c(cx - 2, cy - 2, 2.4, '#6aa3e8', 0);
      }
      // feixe de cabos de energia PP pretos/cinzas à direita (3 condutores internos)
      for (let i = 0; i < 4; i++) {
        const cx = 208 + (i % 3) * 32, cy = 124 - Math.floor(i / 3) * 26;
        o += c(cx, cy, 11.5, '#1e222b', 1.6) + c(cx - 3.5, cy - 2, 2.2, '#4b86d4', 0) + c(cx + 3.5, cy - 2, 2.2, '#b86b35', 0) + c(cx, cy + 4, 2.2, '#56d364', 0);
      }
      o += t(114, 28, 'cabos de rede (Cat6)', 'h', 'middle') + t(246, 28, 'cabos de energia', 'h', 'middle');
      o += t(180, 174, 'septo divisor metálico (evita ruído)', 'm', 'middle') + seta(180, 160, 180, 108, 0);
      return svg(360, 186, o);
    } },
  placaRede: { legenda: 'A traseira do gabinete. O conector da placa de rede tem duas luzes: uma acende quando há link, a outra pisca com os dados passando. Apagadas com o cabo ligado: problema no caminho físico.',
    svg: () => svg(340, 200, pc(30, 14) + fio('M58 81 C58 120 150 150 220 150', '#2a59c9', 4) + t(160, 50, 'luz de link', 'h') + seta(166, 54, 52, 74, 20) + t(230, 190, 'patch cord', 'm', 'middle')) },
  testador: { legenda: 'Testador de duas partes, uma em cada ponta do cabo. Com a chave em ON, as luzes de 1 a 8 acendem em sequência nas duas. Aqui o remoto mostra o 7 apagado: o branco-marrom ficou sem contato. A luz G só acende em cabo blindado.',
    svg: () => {
      let o = testadorSvg(20, 40, true, [0, 1, 2, 3, 4, 5, 6, 7]) + testadorSvg(250, 40, false, [0, 1, 2, 3, 4, 5, 7]);
      o += fio('M43 34 C43 6 160 4 200 16 S 273 6 273 34', '#5b8fd6', 6);
      o += r(36, 24, 14, 14, '#e8f1f6', 2, 1.4) + r(266, 24, 14, 14, '#e8f1f6', 2, 1.4);
      o += t(66, 210, 'principal', 'm', 'middle') + t(273, 210, 'remoto', 'm', 'middle') + t(336, 120, 'o 7 não acendeu', 'h') + seta(334, 124, 290, 150, 16);
      return svg(440, 218, o);
    } },
  apPartes: { legenda: 'Access point corporativo de teto (estilo UniFi / Omada / Intelbras) visto por baixo e de lado. Um único cabo de rede leva dados e energia (PoE) até a porta traseira.',
    svg: () => {
      let o = '';
      // Vista por baixo: disco branco elegante com anel de LED azul brilhante (estilo UniFi U6)
      o += c(116, 94, 68, '#eceae4', 2) + c(116, 94, 60, '#f8f7f3', 1);
      o += c(116, 94, 26, '#e2e5ec', 1.2);
      o += `<circle cx="116" cy="94" r="24" fill="none" stroke="#2d9cff" stroke-width="4.5"/>`;
      o += c(116, 94, 18, '#f8f7f3', 0.8);
      o += t(116, 182, 'por baixo: anel LED de status', 'm', 'middle');

      // Vista lateral em corte: cúpula curva + suporte de teto + porta RJ45 PoE traseira
      o += `<path d="M222 86 Q312 108 402 86 L396 74 H228 Z" fill="#f8f7f3" stroke="${INK}" stroke-width="2"/>`;
      o += r(262, 60, 100, 14, '#c7ccd4', 3, 1.5); // suporte preso ao forro/teto
      o += r(302, 46, 20, 16, '#181c24', 2, 1.3); // cavidade RJ45 PoE
      o += fio('M312 46 C312 24 376 24 426 26', '#2f6bb8', 4.5);
      // sinalização sutil das antenas internas
      o += p('M248 84 Q260 76 272 84', 'none', '#7b879c', 1.5) + p('M352 84 Q364 76 376 84', 'none', '#7b879c', 1.5);
      o += t(428, 14, '1 cabo só: dados + energia (PoE)', 'h', 'end');
      o += t(312, 122, 'suporte fixado no teto', 'm', 'middle');
      o += t(312, 142, 'antenas 2,4 e 5 GHz internas', 'mini', 'middle');
      return svg(444, 192, o);
    } },
  vlanSwitch: { legenda: 'Um switch gerenciável dividido em três VLANs. Portas azuis só falam com azuis, verdes com verdes; para cruzar entre VLANs, o tráfego sobe pela porta 8 (trunk) até o firewall.',
    svg: () => {
      const cores = ['#2f6bb8', '#2f6bb8', '#2f6bb8', '#3c9956', '#3c9956', '#e07d2c', '#e07d2c', '#f5c84b'];
      let o = corpo(24, 28, 412, 62, '#1f232d', 5) + r(32, 34, 396, 50, '#14171f', 3, 1);
      cores.forEach((cor, i) => {
        const x = 44 + i * 47;
        o += `<text x="${x + 17}" y="46" class="mini claro" text-anchor="middle">${i === 7 ? 'TRK' : i + 1}</text>`;
        o += r(x, 50, 34, 28, cor, 3, 1.4) + r(x + 6, 56, 22, 16, '#0b0e14', 1.5, 0.9);
      });
      o += fio('M61 78 C61 118 106 118 106 146', '#2f6bb8', 3.2) + fio('M155 78 C155 114 134 122 134 146', '#2f6bb8', 3.2);
      o += fio('M249 78 C249 118 274 118 274 146', '#3c9956', 3.2) + fio('M343 78 C343 118 378 118 378 146', '#e07d2c', 3.2);
      o += corpo(72, 146, 98, 36, '#e8f1fb', 6) + `<text x="121" y="168" class="b2" text-anchor="middle">VLAN 10</text>`;
      o += corpo(224, 146, 98, 36, '#e6f5ea', 6) + `<text x="273" y="168" class="b2" text-anchor="middle">VLAN 20</text>`;
      o += corpo(336, 146, 102, 36, '#fff1e2', 6) + `<text x="387" y="168" class="b2" text-anchor="middle">VLAN 30</text>`;
      o += t(121, 200, 'Empresa', 'm', 'middle') + t(273, 200, 'RH', 'm', 'middle') + t(387, 200, 'Visitantes', 'm', 'middle');
      o += t(432, 18, 'porta 8: trunk (vai para o firewall)', 'm', 'end');
      return svg(460, 214, o);
    } },
  trunk: { legenda: 'Na porta access passa uma VLAN só, sem etiqueta. Na trunk passam várias VLANs no mesmo cabo, cada pacote carregando a tag 802.1Q com o número da sua rede.',
    svg: () => {
      let o = '';
      // Linha 1: TRUNK (Switch -> Access Point com pacotes etiquetados)
      o += corpo(18, 42, 114, 46, '#1f232d', 5) + `<text x="75" y="69" class="mini claro" text-anchor="middle" font-weight="700">SWITCH (TRUNK)</text>`;
      o += c(382, 65, 28, '#f5f2ea', 2) + `<circle cx="382" cy="65" r="11" fill="none" stroke="#2d9cff" stroke-width="3"/>` + t(382, 26, 'access point', 'h', 'middle');
      o += l(132, 65, 354, 65, INK, 8) + l(132, 65, 354, 65, '#cfd5e0', 4.5);
      [[174, '#2f6bb8', 'V10'], [238, '#e07d2c', 'V30'], [302, '#2f6bb8', 'V10']].forEach(([x, cor, n]) => {
        o += r(x - 20, 52, 40, 26, cor, 4, 1.5) + `<text x="${x}" y="69" class="mini claro" text-anchor="middle" font-weight="700">${n}</text>`;
      });
      o += t(238, 110, 'trunk (802.1Q): várias VLANs etiquetadas no mesmo cabo', 'm', 'middle');

      // Linha 2: ACCESS (Switch -> PC com uma VLAN só, sem etiqueta)
      o += corpo(18, 138, 114, 42, '#1f232d', 5) + `<text x="75" y="163" class="mini claro" text-anchor="middle" font-weight="700">SWITCH (ACCESS)</text>`;
      o += l(132, 159, 340, 159, INK, 8) + l(132, 159, 340, 159, '#2f6bb8', 4.5);
      o += corpo(340, 138, 86, 42, '#2f6bb8', 6) + `<text x="383" y="163" class="b" text-anchor="middle">PC</text>`;
      o += t(238, 200, 'access: só a VLAN 10, sem etiqueta (PC comum)', 'm', 'middle');
      return svg(444, 212, o);
    } },
  vaW: { legenda: 'W é a potência que vira trabalho. VA é a que circula no fio. O fator de potência liga as duas: W = VA × FP. Num nobreak de 1200 VA com FP 0,5, o limite real é 600 W.',
    svg: () => {
      let o = p('M40 170 L300 170 L300 40 Z', '#fff6d6', INK, 2);
      o += t(170, 194, 'W: potência real', 'b2', 'middle') + t(312, 110, 'parte que vai e volta', 'm') + t(150, 92, 'VA: potência aparente', 'b2', 'end');
      o += p('M80 170 A40 40 0 0 0 76 154', 'none', ROXO, 2) + t(96, 162, 'FP', 'h');
      o += corpo(350, 30, 120, 60, '#1c1d22', 6) + `<text x="410" y="56" class="mini claro" text-anchor="middle">1200 VA</text><text x="410" y="72" class="mini claro" text-anchor="middle">600 W · FP 0,5</text>`;
      return svg(490, 204, o);
    } },
  nobreakServidor: { legenda: 'Nobreak online de rack 19" (3 kVA a 10 kVA) com módulo de baterias externo embaixo e painel traseiro real: tomadas IEC, porta USB/Serial, slot da placa SNMP e disjuntor de entrada.',
    svg: () => {
      let o = '';
      // ===== VISTA FRONTAL (RACK 19" 2U + BANCO DE BATERIAS 2U) =====
      o += t(330, 18, 'FRENTE: NOBREAK RACK 19" ONLINE (2U) + BANCO DE BATERIAS EXTERNO', 'm', 'middle');

      // Chassi 2U principal com abas (rack ears)
      o += corpo(24, 30, 26, 62, '#2d323c', 3) + corpo(610, 30, 26, 62, '#2d323c', 3);
      for (const ex of [37, 623]) o += c(ex, 44, 3.2, '#e6e2d8', 1) + c(ex, 78, 3.2, '#e6e2d8', 1);
      o += corpo(48, 28, 564, 66, '#1b1f29', 4);
      // grade de ventilação frontal (esquerda)
      o += r(62, 38, 210, 46, '#12151d', 3, 1);
      for (let i = 0; i < 16; i++) o += l(70 + i * 12.5, 42, 70 + i * 12.5, 80, '#2a3040', 3.4);
      // console LCD central (estilo APC Smart-UPS / Intelbras DNB)
      o += r(286, 36, 168, 50, '#272d3b', 4, 1.2);
      o += r(294, 42, 114, 38, '#164d7a', 3, 1.2);
      o += `<text x="301" y="54" class="mini claro" font-weight="700">ONLINE · 220V</text>`;
      o += `<text x="301" y="65" class="mini claro">CARGA 42% · 1.2kW</text>`;
      o += `<text x="301" y="75" class="mini" style="fill:#7ee29a">BAT 100% · 28 min</text>`;
      // botões de navegação LCD
      o += r(416, 44, 14, 12, '#3c4456', 2, 0.8) + r(434, 44, 14, 12, '#3c4456', 2, 0.8);
      o += r(416, 62, 14, 12, '#3c4456', 2, 0.8) + r(434, 62, 14, 12, '#3c4456', 2, 0.8);
      // LEDs de status e botão power (direita)
      o += c(476, 48, 4, '#56d364', 1) + `<text x="486" y="51" class="mini claro">ONLINE</text>`;
      o += c(476, 62, 4, '#444b5a', 1) + `<text x="486" y="65" class="mini claro">BATERIA</text>`;
      o += c(476, 76, 4, '#444b5a', 1) + `<text x="486" y="79" class="mini claro">ALERTA</text>`;
      o += c(574, 61, 13, '#2d3444', 1.6) + c(574, 61, 6, 'none', 1.6).replace(`stroke="${INK}"`, 'stroke="#7ee29a"');
      o += `<text x="536" y="42" class="mini claro" font-weight="700">3 kVA</text>`;

      // Banco de baterias externo (2U abaixo)
      o += corpo(24, 108, 26, 56, '#2d323c', 3) + corpo(610, 108, 26, 56, '#2d323c', 3);
      for (const ex of [37, 623]) o += c(ex, 121, 3.2, '#e6e2d8', 1) + c(ex, 151, 3.2, '#e6e2d8', 1);
      o += corpo(48, 106, 564, 60, '#232834', 4);
      for (let i = 0; i < 16; i++) o += l(70 + i * 12.5, 118, 70 + i * 12.5, 154, '#32394a', 3.4);
      o += `<text x="430" y="134" class="b" text-anchor="middle">MÓDULO DE BATERIAS EXTERNO</text>`;
      o += `<text x="430" y="150" class="mini claro" text-anchor="middle">Engate rápido traseiro (expande autonomia)</text>`;

      // cabo grosso de bateria ligando o UPS ao banco externo
      o += fio('M612 64 C652 64 652 136 612 136', '#181b22', 6);
      o += r(634, 92, 16, 16, '#c8423a', 2, 1);

      // ===== VISTA TRASEIRA (TOMADAS IEC, SLOT SNMP, USB E DISJUNTOR 220V) =====
      o += t(330, 194, 'TRASEIRA: TOMADAS IEC, SLOT DA PLACA SNMP E ENTRADA 220V', 'm', 'middle');
      o += corpo(48, 204, 564, 72, '#2b303c', 4);

      // Ventoinha traseira
      o += c(90, 240, 24, '#181c24', 1.4) + c(90, 240, 14, '#252b38', 1) + c(90, 240, 5, '#3b4252', 1);

      // Bloco de tomadas IEC C13 (servidores e switches)
      o += r(132, 214, 156, 52, '#1b1f29', 3, 1.1);
      o += `<text x="210" y="226" class="mini claro" text-anchor="middle">SAÍDAS IEC C13 (SERVIDORES)</text>`;
      for (let i = 0; i < 4; i++) {
        const ix = 144 + i * 35;
        o += p(`M${ix} 236 L${ix + 5} 231 H${ix + 21} L${ix + 26} 236 V256 H${ix} Z`, '#0d1016', '#7b8394', 1);
        o += l(ix + 13, 236, ix + 13, 242, '#cfd5e0', 1.8) + l(ix + 7, 245, ix + 7, 251, '#cfd5e0', 1.8) + l(ix + 19, 245, ix + 19, 251, '#cfd5e0', 1.8);
      }

      // Slot da Placa SNMP (destaque real em amarelo/azul)
      o += r(302, 214, 126, 52, '#16243b', 3, 1.6).replace(`stroke="${INK}"`, 'stroke="#f5c84b"');
      o += `<text x="365" y="227" class="mini" style="fill:#f5c84b" text-anchor="middle" font-weight="700">SLOT PLACA SNMP</text>`;
      o += r(316, 235, 22, 18, '#0b0e14', 2, 1.1) + c(319, 233, 2, '#56d364', 0.6) + c(335, 233, 2, '#f5c84b', 0.6);
      o += `<text x="380" y="247" class="mini claro" text-anchor="middle">RJ45 Gerência</text>`;
      o += `<text x="365" y="261" class="mini claro" text-anchor="middle">Alertas + Zabbix</text>`;

      // USB + EPO verde
      o += r(440, 214, 70, 52, '#1b1f29', 3, 1.1);
      o += r(450, 224, 14, 12, '#cfd5e0', 1, 1) + `<text x="470" y="233" class="mini claro">USB</text>`;
      o += r(450, 244, 18, 12, '#3d9956', 2, 1) + `<text x="473" y="253" class="mini claro">EPO</text>`;

      // Entrada AC / Disjuntor 220V (borneira nos 6-10 kVA)
      o += r(522, 214, 78, 52, '#1b1f29', 3, 1.1);
      o += r(534, 224, 18, 22, '#c8423a', 2, 1) + `<text x="561" y="233" class="mini claro">DISJ.</text><text x="561" y="244" class="mini claro">220V</text>`;
      o += `<text x="561" y="260" class="mini claro" text-anchor="middle">20A / Borneira</text>`;

      return svg(664, 290, o);
    } },
  alicate: { legenda: 'Alicate de crimpar de passagem com catraca. A cavidade 8P faz o RJ45 e a 6P o conector de telefone. O furo redondo na peça amarela desencapa o cabo sem outra ferramenta, a lâmina reta corta os fios e a catraca garante a mesma força em todo conector.',
    svg: () => svg(450, 196, alicateSvg(18, 34, 1, 1) + t(14, 18, 'cavidade 8P', 'h') + seta(42, 22, 45, 58, -8) + t(176, 18, 'furo de desencapar', 'h', 'middle') + seta(172, 24, 130, 88, -14) + t(78, 186, 'peça amarela', 'm', 'middle') + seta(82, 176, 114, 120, 8) + t(198, 186, 'lâmina reta de corte', 'm', 'middle') + seta(194, 176, 168, 112, 8) + t(328, 186, 'catraca e mola', 'm', 'middle') + seta(310, 176, 212, 116, 12) + t(398, 98, 'cabos azuis', 'm', 'middle') + t(398, 111, 'emborrachados', 'm', 'middle')) },
  ordemA: { legenda: 'T568A visto de frente, com a trava para baixo: o pino 1 fica à esquerda. O par laranja fica dividido nos pinos 3 e 6, com o azul no meio.',
    svg: () => svg(300, 210, rj45(100, 20, T568A, 1.3) + ['1', '2', '3', '4', '5', '6', '7', '8'].map((n, i) => `<text x="${100 + (7 + i * 6.6) * 1.3 + 3}" y="${14}" class="mini" text-anchor="middle">${n}</text>`).join('') + t(20, 60, 'pino 1:', 'm') + t(20, 74, 'branco-verde', 'm') + t(200, 60, 'pinos 3 e 6:', 'm') + t(200, 74, 'par laranja', 'm') + t(150, 204, 'trava para baixo', 'm', 'middle')) },
  kit: { legenda: 'O kit mínimo: chave Phillips, espátula, multímetro, álcool isopropílico, pasta térmica, borracha e um potinho para os parafusos.',
    svg: () => {
      let o = chaveFenda(20, 70, -12) + chaveFenda(30, 110, -4);
      o += sombra(30, 140, 110, 16, 6) + p('M30 140 h96 l14 8 l-14 8 h-96 z', '#5d9cec', INK, 2);
      // multímetro
      o += corpo(186, 24, 74, 120, '#f2c230', 10) + r(196, 34, 54, 28, '#c5cfb1', 3, 1.6) + `<text x="244" y="54" class="lcd" text-anchor="end">19.48</text>` + c(223, 92, 17, '#3a3d48') + l(223, 92, 223, 77, B, 3) +
        c(203, 128, 5, VERM, 1.4) + c(223, 128, 5, VERM, 1.4) + c(243, 128, 5, PRETO, 1.4);
      o += fio('M223 144 C220 176 190 178 176 190', VERM, 3) + fio('M243 144 C246 178 270 180 290 190', PRETO, 3);
      // álcool
      o += corpo(410, 40, 50, 100, '#eef3f7', 8) + r(424, 26, 22, 16, '#2a59c9', 3) + etiquetaTxt(414, 70, 42, 40, ['ÁLCOOL', 'ISOPROP.', '99%']);
      // pasta térmica
      o += sombra(400, 160, 90, 14, 6) + r(400, 160, 70, 14, '#c9ccd3', 6) + r(470, 163, 16, 8, '#9aa0aa', 2, 1.4) + p('M486 167 l10 0', 'none', INK, 2) + `<text x="406" y="171" class="mini">PASTA TÉRMICA</text>`;
      // borracha e potinho
      o += corpo(310, 160, 44, 22, '#f3b7c2', 4) + corpo(186, 196, 120, 30, B, 8) + [0, 1, 2].map(i => l(226 + i * 40, 198, 226 + i * 40, 224, INK, 1.4) + parafuso(206 + i * 40, 211, 4)).join('');
      o += t(30, 28, 'Phillips 0 e 1', 'h') + t(40, 190, 'espátula', 'h');
      return svg(510, 236, o);
    } },
  botaoSinal: { legenda: 'O botão só liga um fio ao terra. O fio fica em 3,3 V enquanto ninguém aperta. Ao apertar, cai para 0 V, e o controlador da placa entende isso como um pedido para ligar.',
    svg: () => {
      let o = '';
      // controlador
      o += corpo(20, 40, 110, 90, PRETO, 4);
      for (let i = 48; i < 126; i += 8) o += l(16, i, 20, i, '#9aa0aa', 2) + l(130, i, 134, i, '#9aa0aa', 2);
      o += `<text x="75" y="80" class="chip g" text-anchor="middle">EC</text><text x="75" y="98" class="chip" text-anchor="middle">controlador</text><text x="75" y="110" class="chip" text-anchor="middle">fica sempre ligado</text>`;
      // 3,3 V, resistor e nó do sinal
      o += t(196, 24, '3,3 V', 'b2', 'middle') + l(196, 30, 196, 44) + p('M196 44 l7 4 l-14 6 l14 6 l-14 6 l14 6 l-14 6 l7 4', 'none', INK, 2) + l(196, 86, 196, 100);
      o += c(196, 100, 4, INK) + l(134, 100, 192, 100) + l(196, 100, 300, 100);
      o += `<text x="160" y="94" class="mini">PWR_BTN#</text>`;
      // botão
      o += l(300, 100, 300, 118) + c(300, 120, 3, B, 1.6) + c(300, 150, 3, B, 1.6) + p('M300 123 L318 146', 'none', INK, 2.4) + p('M322 128 h10 M327 128 v-10', 'none', INK, 2) + t(340, 140, 'botão', 'h');
      o += l(300, 153, 300, 170) + l(286, 170, 314, 170, INK, 2.4) + l(291, 176, 309, 176) + l(296, 182, 304, 182) + t(300, 198, 'terra', 'm', 'middle');
      o += t(206, 66, 'resistor', 'm');
      // forma de onda
      o += r(400, 40, 200, 120, B, 6, 1.4) + t(410, 58, 'tensão no fio do botão', 'm');
      o += p('M412 82 H480 V138 H516 V82 H588', 'none', ROXO, 3) + t(410, 78, '3,3 V', 'm') + t(410, 150, '0 V', 'm') + t(540, 124, 'apertou', 'h');
      o += seta(538, 118, 506, 132, 8);
      return svg(620, 206, o);
    } },
  discos: { legenda: 'Comparação entre MBR (antigo, até 2 TB e 4 partições) e GPT (padrão moderno UEFI, discos gigantes, partição EFI FAT32 e cópia de segurança da tabela no final do disco).',
    svg: () => {
      let o = t(390, 22, 'TABELA DE PARTIÇÕES NO MESMO SSD: MBR VS GPT', 'b2', 'middle');
      const faixa = (y, partes, titulo, sub) => {
        let s = t(24, y - 22, titulo, 'b2') + t(756, y - 22, sub, 'mini', 'end'), x = 24;
        for (const [w, cor, txt, sub2] of partes) {
          s += corpo(x, y, w, 54, cor, 4);
          s += `<text x="${x + w / 2}" y="${y + (sub2 ? 23 : 32)}" class="b2" text-anchor="middle">${txt}</text>`;
          if (sub2) s += `<text x="${x + w / 2}" y="${y + 40}" class="mini" text-anchor="middle">${sub2}</text>`;
          x += w + 4;
        }
        return s;
      };
      o += faixa(62, [
        [68, '#f5c84b', 'MBR', 'Setor 0'],
        [176, '#e2e8f0', 'Reservado', 'bootmgr'],
        [480, '#c9e0cd', 'C: Windows (NTFS)', 'sistema e arquivos'],
      ], 'MBR (Padrão antigo · modo Legacy)', 'Limite: 2 TB e 4 partições primárias');
      o += faixa(166, [
        [62, '#f5c84b', 'GPT', 'cabecalho'],
        [102, '#e9d5ff', 'EFI', 'FAT32 100MB'],
        [56, '#e2e8f0', 'MSR', '16MB'],
        [374, '#c9e0cd', 'C: Windows (NTFS)', 'sistema, apps e arquivos'],
        [70, '#fff3c9', 'WinRE', 'reparo'],
        [48, '#f5c84b', 'Copia', 'GPT'],
      ], 'GPT (Padrão moderno · modo UEFI)', 'Até 128 partições · discos acima de 2 TB · Windows 11 exige GPT');
      o += r(24, 234, 732, 26, '#eef2ff', 6, 1.2) + t(390, 251, 'Dica: se a BIOS estiver em UEFI e o SSD em MBR, o Windows não inicia. Use mbr2gpt ou formate em GPT.', 'mini', 'middle');
      return svg(780, 272, o);
    } },
  partida: { legenda: 'Os dois caminhos da partida do computador: no modo Legacy o firmware lê o código do Setor 0 (MBR); no modo UEFI ele abre diretamente o arquivo bootmgfw.efi dentro da partição EFI (GPT).',
    svg: () => {
      let o = t(390, 22, 'COMO O WINDOWS INICIA: LEGACY (MBR) VS UEFI (GPT)', 'b2', 'middle');
      const box = (x, y, w, h, cor, t1, t2) => corpo(x, y, w, h, cor, 7) + t(x + w / 2, y + 24, t1, 'b2', 'middle') + t(x + w / 2, y + 41, t2, 'mini', 'middle');
      // Linha 1: Legacy
      o += r(20, 38, 740, 88, '#f8fafc', 8, 1.3);
      o += t(34, 56, 'MODO LEGACY (ANTIGO / CSM LIGADO) -> EXIGE DISCO MBR', 'b2');
      o += box(34, 64, 186, 52, B, '1. BIOS (POST)', 'Testa CPU, RAM e vídeo');
      o += seta(224, 90, 274, 90, 0);
      o += box(278, 64, 214, 52, '#fff3c9', '2. Setor 0 do disco', 'Le 512 bytes do MBR');
      o += seta(496, 90, 546, 90, 0);
      o += box(550, 64, 194, 52, '#e7f5ea', '3. Windows', 'Carrega bootmgr');
      // Linha 2: UEFI
      o += r(20, 140, 740, 88, '#f5f3ff', 8, 1.3);
      o += t(34, 158, 'MODO UEFI (MODERNO / WINDOWS 11) -> EXIGE DISCO GPT', 'b2');
      o += box(34, 166, 186, 52, B, '1. Firmware UEFI', 'POST rápido + Secure Boot');
      o += seta(224, 192, 274, 192, 0);
      o += box(278, 166, 214, 52, '#e9d5ff', '2. Partição EFI (FAT32)', 'Abre \\EFI\\...\\bootmgfw.efi');
      o += seta(496, 192, 546, 192, 0);
      o += box(550, 166, 194, 52, '#e7f5ea', '3. Windows', 'Windows Boot Manager');
      // Rodape
      o += r(20, 238, 740, 26, '#23263a', 6, 1.2) + t(390, 255, 'Regra de ouro: disco MBR combina com Legacy; disco GPT combina com UEFI.', 'mini claro', 'middle');
      return svg(780, 276, o);
    } },
  caminho: { legenda: 'O caminho de um ponto de rede. No rack, um patch cord liga a porta 07 do patch panel ao switch. Atrás do patch panel sai o cabo fixo, que corre pela eletrocalha e desce pela parede até a tomada 07 da sala. Dali outro patch cord vai até o computador.',
    svg: () => {
      let o = '';
      // parede e piso
      o += `<rect x="300" y="20" width="20" height="300" fill="#e6dfcf"/>` + l(10, 320, 790, 320, INK, 2) + `<text x="150" y="340" class="mini" text-anchor="middle">SALA TÉCNICA</text><text x="560" y="340" class="mini" text-anchor="middle">SALA DE TRABALHO</text>`;
      // eletrocalha no teto
      o += corpo(150, 26, 500, 14, '#c9ccd3', 2) + `<text x="400" y="36" class="mini" text-anchor="middle">ELETROCALHA</text>`;
      // rack
      o += corpo(60, 60, 170, 260, '#2b2f36', 6) + r(74, 70, 142, 240, '#3a3f4a', 2, 1.4);
      for (let i = 0; i < 12; i++) o += c(80, 78 + i * 19, 1.6, '#9aa0aa', 1) + c(210, 78 + i * 19, 1.6, '#9aa0aa', 1);
      // patch panel
      o += corpo(84, 80, 122, 26, '#d9dbe0', 2);
      for (let i = 0; i < 12; i++) o += r(90 + i * 9.6, 88, 7, 7, PRETO, 1, 1);
      o += `<text x="146" y="104" class="mini" text-anchor="middle">PATCH PANEL</text>` + r(90 + 6 * 9.6 - 1.5, 86.5, 10, 10, 'none', 2).replace(`stroke="${INK}"`, `stroke="${AM}" stroke-width="2.5"`);
      // organizador
      o += corpo(84, 114, 122, 14, PRETO, 2);
      // switch
      o += corpo(84, 136, 122, 26, '#e9e9ec', 2);
      for (let i = 0; i < 12; i++) o += r(90 + i * 9.6, 145, 7, 7, PRETO, 1, 1) + `<circle cx="${93.5 + i * 9.6}" cy="141" r="1.4" fill="${i % 3 ? '#6fd16a' : '#f5c84b'}"/>`;
      o += `<text x="146" y="160" class="mini" text-anchor="middle">SWITCH</text>` + r(90 + 3 * 9.6 - 1.5, 143.5, 10, 10, 'none', 2).replace(`stroke="${INK}"`, `stroke="${AM}" stroke-width="2.5"`);
      // patch cord do rack: porta 07 do patch panel até o switch
      o += fio(`M${93.5 + 6 * 9.6} 95 C${93.5 + 6 * 9.6} 126 ${93.5 + 3 * 9.6} 122 ${93.5 + 3 * 9.6} 150`, '#2a59c9', 2.4);
      // prateleira e nobreak
      o += corpo(84, 236, 122, 66, PRETO, 4) + r(96, 248, 44, 22, '#9ed1ff', 2, 1.2) + `<text x="118" y="263" class="mini" text-anchor="middle">220V 80%</text>` + c(184, 258, 7, '#3a3f4a', 1.4) + `<text x="146" y="292" class="mini claro" text-anchor="middle">NOBREAK</text>`;
      o += fio('M200 300 C240 312 250 318 270 318', PRETO, 3);
      // cabo horizontal: atrás do patch panel, sobe, corre na eletrocalha, desce na parede
      o += p('M206 92 C230 92 236 60 250 44 L560 44 L560 70', 'none', '#5b8fd6', 4) + p('M560 70 L560 236', 'none', '#5b8fd6', 4).replace('stroke-linecap="round"', 'stroke-linecap="round" stroke-dasharray="7 6"');
      // parede da sala, tomada
      o += `<rect x="540" y="40" width="40" height="280" fill="#e6dfcf" opacity=".6"/>` + corpo(546, 232, 28, 34, B, 4) + r(553, 242, 14, 12, PRETO, 2, 1.2) + `<text x="560" y="262" class="mini" text-anchor="middle">07</text>`;
      // mesa, PC e monitor
      o += corpo(630, 220, 150, 10, '#c9a77a', 2) + l(645, 230, 645, 320, '#8a6a46', 5) + l(765, 230, 765, 320, '#8a6a46', 5);
      o += corpo(660, 146, 80, 56, PRETO, 4) + r(666, 152, 68, 42, '#9ed1ff', 2, 1) + l(700, 202, 700, 220, INK, 4);
      o += corpo(740, 240, 36, 76, ESC, 4) + c(758, 256, 3, '#6fd16a', 1);
      o += fio('M560 262 C590 300 700 310 742 290', '#2a59c9', 2.4);
      // anotações
      o += t(400, 64, 'cabo fixo, até 90 m', 'h', 'middle') + t(236, 210, 'patch cord', 'h') + seta(244, 196, 160, 124, 16) + t(600, 120, 'tomada de rede', 'h') + seta(620, 128, 576, 240, 18) + t(470, 304, 'patch cord', 'h', 'middle');
      o += t(400, 200, 'o mesmo número', 'h', 'middle') + t(400, 218, 'nas duas pontas', 'h', 'middle');
      return svg(800, 352, o);
    } },
  pinagem: { legenda: 'Os pinos do conector de 24 pinos vistos pelo lado dos fios. O verde do 16 e qualquer preto, como o 15, são os dois do jumper.',
    svg: () => svg(320, 180, conector24(62, 110, 14, true, true) + p(`M${62 + 2 * 14 + 7} ${110 + 7} q 7 -34 14 0`, 'none', '#ffffff', 5) + p(`M${62 + 2 * 14 + 7} ${110 + 7} q 7 -34 14 0`, 'none', '#9aa0aa', 3) + t(20, 168, 'clipe no 16 e no 15', 'h') + seta(70, 156, 100, 104, 14)) },
  chaveFonte: { legenda: 'Traseira da fonte ATX real: entrada de energia IEC C14, grade colmeia, chave liga/desliga (I/O) e chave seletora 115/230 V (ausente em fontes bivolt com PFC Ativo).',
    svg: () => {
      let o = t(380, 22, 'TRASEIRA DA FONTE ATX: 3 CHECKS ANTES DE CONDENAR O PC', 'b2', 'middle');
      // Carcaca detalhada da fonte
      o += corpo(24, 42, 330, 182, '#1f2430', 8) + r(34, 52, 310, 162, '#151922', 4, 1.3);
      o += parafuso(40, 58, 4.5) + parafuso(338, 58, 4.5) + parafuso(40, 208, 4.5) + parafuso(338, 208, 4.5);
      // Grade colmeia
      o += r(52, 66, 140, 74, '#0d1017', 4, 1.2);
      for (let row = 0; row < 4; row++) for (let col = 0; col < 8; col++) o += c(66 + col * 16 + (row % 2 ? 6 : 0), 79 + row * 16, 4.4, '#2a3244', 0.9);
      // Entrada IEC C14
      o += r(54, 150, 82, 52, '#0b0e14', 4, 1.5);
      o += r(92, 159, 6, 13, '#d1d5db', 1, 0.8) + r(74, 176, 6, 13, '#d1d5db', 1, 0.8) + r(110, 176, 6, 13, '#d1d5db', 1, 0.8);
      o += t(95, 220, 'Cabo de força C14', 'mini claro', 'middle');
      // Chave gangorra I / O
      o += r(216, 72, 64, 38, '#0b0e14', 4, 1.4) + r(221, 77, 54, 28, '#262d3d', 3, 1.1);
      o += `<text x="235" y="96" class="b claro" text-anchor="middle">I</text><text x="261" y="96" class="b claro" text-anchor="middle">O</text>`;
      o += t(248, 126, 'I = Liga / O = Desliga', 'mini claro', 'middle');
      // Seletora 115V / 230V
      o += r(212, 154, 96, 36, '#0b0e14', 4, 1.4) + r(218, 160, 84, 24, VERM, 3, 1.2);
      o += `<text x="260" y="177" class="b claro" text-anchor="middle">115V</text>`;
      // Cards de checklist a direita
      o += corpo(384, 42, 352, 54, '#e7f5ea', 7) + t(400, 64, '1. Chave I/O em "I" (Ligado)', 'b2') + t(400, 82, 'Esbarra fácil ao mexer atrás do gabinete.', 'mini');
      o += corpo(384, 106, 352, 54, '#fff3c9', 7) + t(400, 128, '2. Chave vermelha 115/230 V', 'b2') + t(400, 146, 'Fontes modernas com PFC Ativo são bivolt (sem chave).', 'mini');
      o += corpo(384, 170, 352, 54, '#eef2ff', 7) + t(400, 192, '3. Cabo firme + teste na tomada', 'b2') + t(400, 210, 'Teste direto na parede (fora do filtro/estabilizador).', 'mini');
      return svg(760, 242, o);
    } },
  saidas: { legenda: 'Com placa de vídeo, o monitor vai nas saídas de baixo. As saídas de cima, da placa-mãe, ficam desligadas.', svg: figSaidas },
  bios: { legenda: 'Tela de boot de uma BIOS/UEFI moderna: o Windows Boot Manager (ou o SSD principal) deve ficar em Boot Option #1, e Boot Mode em UEFI para discos GPT.',
    svg: () => {
      let o = t(370, 20, 'CONFIGURAÇÃO DE BOOT NA BIOS / UEFI', 'b2', 'middle');
      // Moldura da tela BIOS
      o += corpo(20, 32, 700, 238, '#162447', 8);
      // Barra de abas
      o += r(20, 32, 700, 28, '#1f4068', 8, 1.4) + `<rect x="21" y="50" width="698" height="10" fill="#1f4068"/>`;
      o += t(56, 50, 'Main', 'mini claro') + t(126, 50, 'Advanced', 'mini claro');
      o += r(210, 36, 74, 24, '#e2e8f0', 4, 1) + t(247, 52, 'Boot', 'b2', 'middle');
      o += t(314, 50, 'Security', 'mini claro') + t(398, 50, 'Save & Exit', 'mini claro');
      // Coluna esquerda: opcoes
      const itens = [
        ['Boot Option #1', 'Windows Boot Manager (NVMe0)', true],
        ['Boot Option #2', 'UEFI: USB Pendrive (Ventoy)', false],
        ['Boot Mode Select', 'UEFI Only', false],
        ['Secure Boot', 'Enabled', false],
        ['CSM (Legacy Support)', 'Disabled', false],
      ];
      itens.forEach(([k, v, sel], i) => {
        const y = 74 + i * 32;
        if (sel) o += r(32, y - 4, 444, 26, '#f0c419', 4, 1.2);
        o += `<text x="44" y="${y + 13}" class="${sel ? 'b2' : 'tela'}">${k}</text>`;
        o += `<text x="464" y="${y + 13}" class="${sel ? 'b2' : 'tela'}" text-anchor="end">${v}</text>`;
      });
      // Coluna direita: ajuda
      o += r(490, 70, 216, 158, '#1b2e59', 6, 1.2);
      o += t(504, 92, 'Atalhos da BIOS', 'b claro');
      o += t(504, 114, 'Setas: navegar', 'mini claro');
      o += t(504, 132, 'Enter: alterar valor', 'mini claro');
      o += t(504, 150, '+ / -: subir ou descer', 'mini claro');
      o += t(504, 168, 'F10: Salvar e reiniciar', 'mini claro');
      o += t(504, 198, 'Dica: para formatar,', 'mini claro');
      o += t(504, 214, 'use F12/F8 (Boot Menu)!', 'mini claro');
      // Rodape
      o += r(20, 242, 700, 28, '#0f172a', 0, 1) + t(370, 260, 'Disco GPT precisa de Boot Mode = UEFI. Se aparecer "No bootable device", confira se o SSD aparece aqui.', 'mini claro', 'middle');
      return svg(740, 284, o);
    } },
  telaAzul: { legenda: 'O que olhar numa tela azul (BSOD): anote o código de parada em maiúsculas e o arquivo .sys citado abaixo, e cruze com os 4 culpados mais comuns.',
    svg: () => {
      let o = t(370, 20, 'COMO LER UMA TELA AZUL (BSOD) EM 10 SEGUNDOS', 'b2', 'middle');
      // Tela azul realista a esquerda
      o += corpo(20, 34, 396, 224, '#0078d7', 8);
      o += `<text x="44" y="88" fill="#ffffff" font-size="44" font-family="sans-serif" font-weight="300">:(</text>`;
      o += t(44, 118, 'Ocorreu um problema e seu PC precisa', 'mini claro');
      o += t(44, 134, 'ser reiniciado. Coletando informações...', 'mini claro');
      // Destaque no codigo de parada
      o += r(38, 158, 360, 32, 'rgba(255,255,255,0.12)', 5, 1.8).replace(`stroke="${INK}"`, `stroke="${AM}"`);
      o += t(48, 179, 'Código de parada: MEMORY_MANAGEMENT', 'b claro');
      o += r(38, 198, 360, 26, 'rgba(255,255,255,0.10)', 5, 1.4).replace(`stroke="${INK}"`, `stroke="#bae6fd"`);
      o += t(48, 215, 'O que falhou: nvlddmkm.sys (driver de vídeo)', 'mini claro');
      o += t(44, 244, 'Fotografe com o celular antes de reiniciar!', 'mini claro');
      // Guia dos 4 codigos a direita
      o += corpo(436, 34, 284, 224, '#ffffff', 8);
      o += r(436, 34, 284, 28, '#23263a', 8, 1.2) + `<rect x="437" y="52" width="282" height="10" fill="#23263a"/>`;
      o += t(578, 52, '4 CÓDIGOS QUE MAIS APARECEM', 'mini claro', 'middle');
      const cods = [
        ['MEMORY_MANAGEMENT', 'RAM suja, mal encaixada ou com defeito', '#eef2ff'],
        ['INACCESSIBLE_BOOT_DEVICE', 'Modo AHCI/RAID na BIOS ou SSD falhando', '#fff3c9'],
        ['VIDEO_TDR_FAILURE', 'Driver da GPU travou ou superaquecimento', '#fdf0ee'],
        ['CRITICAL_PROCESS_DIED', 'Sistema corrompido (sfc /scannow) ou disco', '#e7f5ea'],
      ];
      cods.forEach(([c1, d1, bg], i) => {
        const y = 70 + i * 44;
        o += r(448, y, 260, 38, bg, 5, 1.1) + t(458, y + 15, c1, 'b2') + t(458, y + 30, d1, 'mini');
      });
      return svg(740, 272, o);
    } },
  curralIp: { legenda: 'Metáfora do curral /24 (192.168.0.0/24): o .0 dá nome à rede, o .1 é a porteira de saída (gateway), do .2 ao .254 ficam os aparelhos e o .255 chama todo mundo.',
    svg: () => {
      let o = r(14, 22, 412, 146, '#f8f4ea', 10, 2.2);
      o += r(22, 30, 396, 130, 'none', 6, 1.4).replace(`stroke="${INK}"`, `stroke="${ROXO}" stroke-dasharray="6 4"`);
      o += t(220, 16, 'CURRAL /24: REDE 192.168.0.0 (LIMITE DE 254 APARELHOS)', 'm', 'middle');
      o += r(34, 48, 86, 42, '#efedfb', 6) + t(77, 66, '.0', 'b2', 'middle') + t(77, 81, 'nome da rede', 'mini', 'middle');
      o += r(132, 48, 176, 42, '#e7f5ea', 6) + t(220, 66, '.2 até .254', 'b2', 'middle') + t(220, 81, 'PCs, celulares, impressoras', 'mini', 'middle');
      o += r(320, 48, 86, 42, '#fff3c9', 6) + t(363, 66, '.255', 'b2', 'middle') + t(363, 81, 'broadcast', 'mini', 'middle');
      o += r(132, 106, 176, 42, AM, 6) + t(220, 124, '.1  GATEWAY', 'b2', 'middle') + t(220, 139, 'porteira de saída p/ internet', 'mini', 'middle');
      o += seta(312, 127, 458, 127, 0);
      o += r(462, 102, 74, 50, '#23263a', 8) + t(499, 124, 'INTERNET', 'mini claro', 'middle') + t(499, 138, 'outra rede', 'mini claro', 'middle');
      return svg(550, 180, o);
    } },
  fluxoProxyFirewall: { legenda: 'Na empresa, o pedido de internet sai do computador, passa pelo proxy (que filtra e registra) e pelo firewall (que decide o que atravessa a porta).',
    svg: () => {
      let o = '';
      o += r(16, 44, 102, 72, '#fffdf8', 8) + t(67, 74, 'PC do setor', 'b2', 'middle') + t(67, 92, '192.168.10.27', 'mini', 'middle');
      o += seta(120, 80, 162, 80, 0);
      o += r(166, 36, 122, 88, '#efedfb', 8) + t(227, 62, 'PROXY', 'b2', 'middle') + t(227, 79, 'filtra sites', 'mini', 'middle') + t(227, 92, 'guarda cache', 'mini', 'middle') + t(227, 105, 'registra logs', 'mini', 'middle');
      o += seta(290, 80, 332, 80, 0);
      o += r(336, 36, 122, 88, '#fff3c9', 8) + t(397, 62, 'FIREWALL', 'b2', 'middle') + t(397, 79, 'regras por porta', 'mini', 'middle') + t(397, 92, 'separa VLANs', 'mini', 'middle') + t(397, 105, 'faz NAT / VPN', 'mini', 'middle');
      o += seta(460, 80, 500, 80, 0);
      o += r(504, 44, 80, 72, '#23263a', 8) + t(544, 76, 'INTERNET', 'mini claro', 'middle') + t(544, 91, '443 HTTPS', 'mini claro', 'middle');
      o += t(300, 20, 'CAMINHO DE UM PEDIDO NA REDE CORPORATIVA', 'm', 'middle');
      return svg(600, 146, o);
    } },
  particoesGpt: { legenda: 'Mapa de um disco moderno em GPT + UEFI: o Windows cria pequenas partições técnicas antes e depois do disco C: onde ficam seus programas e arquivos.',
    svg: () => {
      let o = t(300, 18, 'SSD NVME 480 GB EM GPT (MODO UEFI)', 'm', 'middle');
      o += r(16, 32, 84, 70, '#efedfb', 6) + t(58, 60, 'EFI', 'b2', 'middle') + t(58, 76, '100 MB', 'mini', 'middle') + t(58, 89, 'boot UEFI', 'mini', 'middle');
      o += r(104, 32, 68, 70, '#e8e4d8', 6) + t(138, 60, 'MSR', 'b2', 'middle') + t(138, 76, '16 MB', 'mini', 'middle') + t(138, 89, 'reservada', 'mini', 'middle');
      o += r(176, 32, 304, 70, '#e7f5ea', 6) + t(328, 60, 'WINDOWS (C:)', 'b2', 'middle') + t(328, 76, '446 GB · NTFS', 'mini', 'middle') + t(328, 89, 'sistema, programas e arquivos', 'mini', 'middle');
      o += r(484, 32, 100, 70, '#fff3c9', 6) + t(534, 60, 'RECUPERAÇÃO', 'mini', 'middle') + t(534, 76, '650 MB', 'mini', 'middle') + t(534, 89, 'reparo WinRE', 'mini', 'middle');
      o += t(300, 124, 'Na formatação limpa, apague as partições antigas deste disco e clique em Avançar no espaço não alocado.', 'm', 'middle');
      return svg(600, 138, o);
    } },
  adDominio: { legenda: 'Um único Controlador de Domínio (DC) autentica todos os usuários e organiza setores em Unidades Organizacionais (OUs).',
    svg: () => {
      let o = t(300, 18, 'DOMÍNIO ACTIVE DIRECTORY: empresa.local', 'm', 'middle');
      o += corpo(190, 28, 220, 56, '#23263a', 8);
      o += c(208, 46, 3.2, '#6fd16a', 1) + c(208, 58, 3.2, AM, 1);
      o += t(306, 49, 'DC01 · Controlador de Domínio', 'b', 'middle');
      o += t(306, 63, 'empresa.local (portaria central)', 'mini claro', 'middle');
      o += t(306, 75, '1 login e senha validados aqui', 'mini claro', 'middle');
      o += seta(240, 86, 108, 114, 10) + seta(300, 86, 300, 114, 0) + seta(360, 86, 492, 114, -10);
      o += corpo(26, 118, 164, 64, '#efedfb', 6) + t(108, 138, 'OU Financeiro', 'b2', 'middle') + t(108, 153, 'carla.mendes · PC-FIN01', 'mini', 'middle') + t(108, 167, 'GRP_Financeiro · pasta F:\\', 'mini', 'middle');
      o += corpo(218, 118, 164, 64, '#e7f5ea', 6) + t(300, 138, 'OU RH', 'b2', 'middle') + t(300, 153, 'marcos.lima · PC-RH02', 'mini', 'middle') + t(300, 167, 'GRP_RH · pasta R:\\', 'mini', 'middle');
      o += corpo(410, 118, 164, 64, '#fff3c9', 6) + t(492, 138, 'OU TI', 'b2', 'middle') + t(492, 153, 'joao.ti · PC-TI01', 'mini', 'middle') + t(492, 167, 'Suporte · acesso admin', 'mini', 'middle');
      o += r(56, 192, 488, 22, '#f8f4ea', 11, 1.4) + t(300, 206, 'Crachá único: 1 login funciona em qualquer PC conectado ao domínio', 'm', 'middle');
      return svg(600, 222, o);
    } },
  smbNtfs: { legenda: 'As duas trancas de uma pasta compartilhada no Windows: Compartilhamento (SMB) e Segurança (NTFS). Pela rede, sempre vence a mais restritiva.',
    svg: () => {
      let o = t(300, 18, 'PASTA COMPARTILHADA \\\\SRV-ARQ01\\Financeiro (DUAS TRANCAS)', 'm', 'middle');
      o += corpo(14, 42, 96, 96, B, 8) + c(62, 65, 9, '#efedfb', 1.8) + p('M48 86 Q62 75 76 86', 'none', INK, 1.8);
      o += t(62, 103, 'Usuário', 'b2', 'middle') + t(62, 117, 'vindo pela rede', 'mini', 'middle') + t(62, 129, 'carla.mendes', 'mini', 'middle');
      o += seta(112, 90, 140, 90, 0);
      o += corpo(144, 34, 136, 112, '#fff3c9', 8) + p('M205 53 v-5 a7 7 0 0 1 14 0 v5', 'none', INK, 2) + r(201, 53, 22, 15, AM, 3, 1.6);
      o += t(212, 85, '1. SMB (porta 445)', 'b2', 'middle') + t(212, 99, 'Compartilhamento', 'mini', 'middle') + t(212, 113, 'Porta da sala:', 'mini', 'middle');
      o += r(164, 120, 96, 18, B, 4, 1.2) + t(212, 133, 'LEITURA', 'm', 'middle');
      o += seta(282, 90, 310, 90, 0);
      o += corpo(314, 34, 136, 112, '#efedfb', 8) + p('M375 53 v-5 a7 7 0 0 1 14 0 v5', 'none', INK, 2) + r(371, 53, 22, 15, '#c9c6f5', 3, 1.6);
      o += t(382, 85, '2. NTFS (Segurança)', 'b2', 'middle') + t(382, 99, 'Cadeado da gaveta', 'mini', 'middle') + t(382, 113, 'Permissão na pasta:', 'mini', 'middle');
      o += r(328, 120, 108, 18, B, 4, 1.2) + t(382, 133, 'CONTROLE TOTAL', 'm', 'middle');
      o += seta(452, 90, 480, 90, 0);
      o += corpo(484, 42, 104, 96, '#23263a', 8) + t(536, 62, 'RESULTADO FINAL', 'mini claro', 'middle') + t(536, 85, 'SÓ LEITURA', 'b', 'middle') + t(536, 106, 'Vence sempre', 'mini claro', 'middle') + t(536, 119, 'a mais restritiva', 'mini claro', 'middle');
      o += t(300, 170, 'Boa prática: Compartilhamento aberto (Alteração) e controle fino na aba Segurança (NTFS).', 'm', 'middle');
      return svg(600, 184, o);
    } },
  adGpoFluxo: { legenda: 'As GPOs são criadas no servidor (GPMC) e ligadas às OUs dos setores. Na máquina do usuário, gpupdate /force puxa as regras na hora.',
    svg: () => {
      let o = t(300, 18, 'FLUXO DE GPOs: REGRAS DO SERVIDOR PARA CADA OU', 'm', 'middle');
      o += corpo(16, 34, 206, 134, '#23263a', 8) + t(119, 54, 'Servidor GPMC (AD)', 'b', 'middle');
      o += r(28, 64, 182, 26, '#efedfb', 4, 1.2) + t(36, 80, 'GPO: Mapear unidade F:\\', 'mini');
      o += r(28, 96, 182, 26, '#fff3c9', 4, 1.2) + t(36, 112, 'GPO: Bloquear pendrive USB', 'mini');
      o += r(28, 128, 182, 26, '#e7f5ea', 4, 1.2) + t(36, 144, 'GPO: Bloquear tela em 5 min', 'mini');
      o += seta(224, 77, 314, 56, -6) + seta(224, 109, 314, 101, 0) + seta(224, 141, 314, 146, 6);
      o += corpo(318, 36, 266, 38, '#efedfb', 6) + t(332, 54, 'OU Financeiro', 'b2') + t(332, 67, 'recebe unidade F:\\ + bloqueio de tela 5 min', 'mini');
      o += corpo(318, 82, 266, 38, '#fff3c9', 6) + t(332, 100, 'OU Operação', 'b2') + t(332, 113, 'recebe bloqueio de USB + bloqueio de tela 5 min', 'mini');
      o += corpo(318, 128, 266, 38, '#e7f5ea', 6) + t(332, 146, 'OU TI', 'b2') + t(332, 159, 'USB liberado + bloqueio de tela 5 min', 'mini');
      o += r(16, 180, 568, 28, '#f8f4ea', 6, 1.4) + t(300, 198, 'gpupdate /force (puxa na hora) · Ordem LSDOU: Local -> Site -> Domínio -> OU', 'm', 'middle');
      return svg(600, 218, o);
    } },
  virtualizacao: { legenda: 'Camadas da virtualização: um único hardware físico dividido pelo Hypervisor em várias Máquinas Virtuais (VMs) isoladas, cada uma com Snapshot.',
    svg: () => {
      let o = t(300, 18, 'VIRTUALIZAÇÃO: 1 MÁQUINA FÍSICA RODANDO VÁRIOS SISTEMAS', 'm', 'middle');
      o += corpo(18, 32, 174, 76, '#efedfb', 6) + t(105, 53, 'VM 1: Windows Server', 'b2', 'middle') + t(105, 67, 'Active Directory (AD)', 'mini', 'middle') + t(105, 79, '4 GB RAM · 2 vCPU', 'mini', 'middle');
      o += r(36, 86, 138, 16, AM, 4, 1) + t(105, 97, 'Snapshot: voltar no tempo', 'mini', 'middle');
      o += corpo(213, 32, 174, 76, '#e7f5ea', 6) + t(300, 53, 'VM 2: Linux Mint', 'b2', 'middle') + t(300, 67, 'Desktop para testes', 'mini', 'middle') + t(300, 79, '2 GB RAM · 2 vCPU', 'mini', 'middle');
      o += r(231, 86, 138, 16, AM, 4, 1) + t(300, 97, 'Snapshot: voltar no tempo', 'mini', 'middle');
      o += corpo(408, 32, 174, 76, '#fff3c9', 6) + t(495, 53, 'VM 3: Ubuntu Server', 'b2', 'middle') + t(495, 67, 'Laboratório SSH e Web', 'mini', 'middle') + t(495, 79, '1 GB RAM · 1 vCPU', 'mini', 'middle');
      o += r(426, 86, 138, 16, AM, 4, 1) + t(495, 97, 'Snapshot: voltar no tempo', 'mini', 'middle');
      o += corpo(18, 120, 564, 38, '#5753c9', 6) + t(300, 137, 'HYPERVISOR (Proxmox VE / Hyper-V / VirtualBox)', 'b', 'middle') + t(300, 151, 'Divide CPU, RAM, disco e placa de rede (NAT ou Bridge) entre as VMs', 'mini claro', 'middle');
      o += corpo(18, 168, 564, 38, '#23263a', 6) + t(300, 185, 'HARDWARE FÍSICO (1 servidor no rack ou o seu PC de casa)', 'b', 'middle') + t(300, 199, 'Processador (Intel VT-x / AMD-V) · Memória RAM · SSD NVMe · Placa de Rede', 'mini claro', 'middle');
      return svg(600, 218, o);
    } },
  sshTunel: { legenda: 'Conexão SSH e cópia SCP pela porta TCP 22: comandos, senhas e arquivos viajam dentro de um túnel criptografado até o servidor no rack.',
    svg: () => {
      let o = t(300, 18, 'SSH (TCP 22) E SCP: TERMINAL E CÓPIA EM TÚNEL CRIPTOGRAFADO', 'm', 'middle');
      o += corpo(14, 34, 164, 116, B, 8) + t(96, 54, 'Seu PC (CMD / Linux)', 'b2', 'middle');
      o += r(24, 62, 144, 34, '#23263a', 4, 1.2) + t(96, 76, 'ssh suporte@192.168.10.20', 'mini claro', 'middle') + t(96, 89, 'scp arquivo -> /tmp/', 'mini claro', 'middle');
      o += r(28, 104, 136, 36, '#fff3c9', 5, 1.2) + t(96, 119, 'Chave Privada (sua chave)', 'mini', 'middle') + t(96, 132, 'fica só no seu PC', 'mini', 'middle');
      o += seta(178, 86, 194, 86, 0);
      o += r(196, 42, 208, 88, '#e7f5ea', 12, 2).replace(`stroke="${INK}"`, `stroke="${VERDE}"`);
      o += p('M295 58 v-4 a5 5 0 0 1 10 0 v4', 'none', INK, 1.8) + r(292, 58, 16, 12, VERDE, 2, 1.4);
      o += t(300, 86, 'TÚNEL CRIPTOGRAFADO', 'b2', 'middle') + t(300, 100, 'Porta TCP 22 · tudo embaralhado', 'mini', 'middle') + t(300, 114, 'comandos + senha + arquivos SCP', 'mini', 'middle');
      o += seta(406, 86, 422, 86, 0);
      o += corpo(424, 34, 162, 116, '#23263a', 8) + c(440, 50, 3, '#6fd16a', 1) + c(450, 50, 3, AM, 1);
      o += t(505, 68, 'Servidor / Switch', 'b', 'middle') + t(505, 82, 'Linux no rack (sem monitor)', 'mini claro', 'middle') + t(505, 95, '192.168.10.20 : 22', 'mini claro', 'middle');
      o += r(438, 104, 134, 36, '#efedfb', 5, 1.2) + t(505, 119, 'Chave Pública (cadeado)', 'mini', 'middle') + t(505, 132, 'salva em authorized_keys', 'mini', 'middle');
      o += r(46, 164, 508, 28, '#fdecea', 6, 1.4) + xis(66, 178, 5) + t(82, 182, 'Esqueça o Telnet (porta 23): manda senha em texto aberto pela rede!', 'm');
      return svg(600, 204, o);
    } },
  emailDns: { legenda: 'Fluxo de validação do e-mail corporativo no DNS: MX indica o destino, SPF e DKIM comprovam autenticidade e DMARC define o destino se falhar.',
    svg: () => {
      let o = t(300, 18, 'E-MAIL CORPORATIVO NO DNS: MX, SPF, DKIM E DMARC', 'm', 'middle');
      o += corpo(14, 58, 116, 86, B, 8) + r(52, 70, 40, 24, '#fff3c9', 2, 1.4) + p('M52 70 L72 84 L92 70', 'none', INK, 1.4);
      o += t(72, 112, 'Envio de e-mail', 'b2', 'middle') + t(72, 126, '@suaempresa.com.br', 'mini', 'middle');
      o += seta(132, 101, 158, 101, 0);
      o += r(162, 30, 268, 144, '#f8f4ea', 8, 1.6) + t(296, 45, 'VERIFICAÇÃO NO DNS PÚBLICO', 'mini', 'middle');
      o += r(172, 52, 248, 26, '#efedfb', 4, 1.2) + t(182, 69, 'MX', 'b2') + t(226, 68, 'caixa postal destino da empresa', 'mini');
      o += r(172, 82, 248, 26, '#e7f5ea', 4, 1.2) + t(182, 99, 'SPF', 'b2') + t(226, 98, 'lista de IPs autorizados a enviar', 'mini');
      o += r(172, 112, 248, 26, '#fff3c9', 4, 1.2) + t(182, 129, 'DKIM', 'b2') + t(226, 128, 'lacre digital que prova autoria', 'mini');
      o += r(172, 142, 248, 24, '#23263a', 4, 1.2) + t(296, 157, 'DMARC: regra se SPF ou DKIM falhar', 'mini claro', 'middle');
      o += seta(432, 76, 464, 66, -6) + seta(432, 130, 464, 140, 6);
      o += corpo(468, 38, 118, 56, '#e7f5ea', 8) + ok(486, 60) + t(504, 59, 'Caixa de', 'b2') + t(504, 74, 'Entrada', 'b2') + t(527, 87, 'tudo validado', 'mini', 'middle');
      o += corpo(468, 112, 118, 56, '#fdecea', 8) + xis(486, 136, 6) + t(504, 134, 'Spam /', 'b2') + t(504, 149, 'Rejeitado', 'b2') + t(527, 162, 'SPF/DKIM falhou', 'mini', 'middle');
      o += t(300, 198, 'Confira no CMD: nslookup -type=mx dominio.com.br e -type=txt dominio.com.br', 'm', 'middle');
      return svg(600, 212, o);
    } },
  spoolerFila: { legenda: 'Fila do Spooler de Impressão do Windows: quando um documento corrompido trava em Excluindo, parar o serviço, apagar os arquivos da pasta PRINTERS e iniciar novamente destrava a fila.',
    svg: () => {
      let o = t(300, 18, 'SPOOLER DE IMPRESSÃO: FILA TRAVADA VS DESTRAVADA', 'm', 'middle');
      o += corpo(14, 32, 186, 150, '#fdecea', 8) + t(107, 50, '1. Fila travada', 'b2', 'middle');
      o += r(24, 58, 166, 34, '#fff3c9', 4, 1.4).replace(`stroke="${INK}"`, `stroke="${VERM}"`);
      o += t(107, 72, 'doc_corrompido.pdf', 'mini', 'middle');
      o += r(60, 76, 94, 13, VERM, 3, 0) + t(107, 86, '[EXCLUINDO]', 'mini claro', 'middle');
      o += r(24, 98, 166, 20, B, 4, 1.1) + t(34, 111, 'relatorio.docx', 'mini') + t(182, 111, 'na fila', 'mini', 'end');
      o += r(24, 122, 166, 20, B, 4, 1.1) + t(34, 135, 'nota.pdf', 'mini') + t(182, 135, 'na fila', 'mini', 'end');
      o += r(24, 146, 166, 20, B, 4, 1.1) + t(34, 159, 'contrato.pdf', 'mini') + t(182, 159, 'na fila', 'mini', 'end');
      o += seta(202, 107, 220, 107, 0);
      o += corpo(222, 32, 198, 150, '#23263a', 8) + t(321, 50, '2. Limpeza no CMD Admin', 'b', 'middle');
      o += r(234, 60, 174, 26, '#323750', 4, 1) + t(321, 77, 'net stop spooler', 'mini claro', 'middle');
      o += p('M321 88 v8 m-3 -3 l3 3 l3 -3', 'none', AM, 1.6);
      o += r(234, 98, 174, 34, '#323750', 4, 1) + t(321, 112, 'Apagar arquivos em:', 'mini claro', 'middle') + t(321, 126, 'System32\\spool\\PRINTERS', 'mini claro', 'middle');
      o += p('M321 134 v8 m-3 -3 l3 3 l3 -3', 'none', AM, 1.6);
      o += r(234, 144, 174, 26, '#323750', 4, 1) + t(321, 161, 'net start spooler', 'mini claro', 'middle');
      o += seta(422, 107, 440, 107, 0);
      o += corpo(442, 32, 144, 150, '#e7f5ea', 8) + t(514, 50, '3. Fila livre!', 'b2', 'middle');
      o += c(514, 74, 13, B, 1.6) + ok(514, 74);
      o += r(494, 98, 40, 14, B, 2, 1.4) + r(482, 110, 64, 26, '#eceae4', 4, 1.6) + c(536, 118, 2.5, VERDE, 1);
      o += r(494, 128, 40, 18, B, 2, 1.4) + l(500, 134, 528, 134, INK, 1.2) + l(500, 140, 522, 140, INK, 1.2);
      o += t(514, 162, 'Imprimindo normal', 'mini', 'middle') + t(514, 174, 'sem travamentos', 'mini', 'middle');
      o += r(26, 192, 548, 22, '#f8f4ea', 11, 1.4) + t(300, 206, 'Dica: em rede de empresa, troque porta WSD por porta TCP/IP fixa para evitar Offline.', 'm', 'middle');
      return svg(600, 224, o);
    } },
  phishingOlho: { legenda: 'Anatomia de um e-mail de phishing: 4 sinais para bater o olho em 5 segundos antes de clicar em qualquer botão ou abrir anexos.',
    svg: () => {
      let o = t(300, 18, 'PHISHING: 4 SINAIS PARA BATER O OLHO EM 5 SEGUNDOS', 'm', 'middle');
      o += corpo(14, 30, 328, 196, B, 8);
      o += r(14, 30, 328, 22, '#23263a', 8, 1.6) + c(26, 41, 3, VERM, 0) + c(36, 41, 3, AM, 0) + c(46, 41, 3, VERDE, 0);
      o += t(186, 44, 'Caixa de Entrada · Novo e-mail', 'mini claro', 'middle');
      o += r(24, 60, 308, 24, '#fdecea', 4, 1.2) + t(32, 75, 'De: suporte@banc0-seguro.com', 'mini');
      o += r(24, 90, 308, 24, '#fff3c9', 4, 1.2) + t(32, 105, 'Assunto: URGENTE! Sua conta será bloqueada em 1h', 'mini');
      o += t(32, 130, 'Detectamos acesso suspeito. Confirme seus dados:', 'mini');
      o += r(24, 138, 144, 24, VERM, 5, 1.4) + t(96, 154, 'Atualizar senha agora', 'mini claro', 'middle');
      o += l(168, 150, 176, 150, AM, 1.8) + r(176, 138, 156, 24, '#23263a', 4, 1.2) + t(254, 154, 'http://185.x.x.x/login-falso', 'mini claro', 'middle');
      o += r(24, 174, 308, 24, '#efedfb', 4, 1.2) + t(32, 189, 'Anexo: fatura_pendente.zip', 'mini') + t(324, 189, '(compactado)', 'mini', 'end');
      o += t(32, 215, 'Passe o mouse no link sem clicar e confira o remetente.', 'mini');
      o += seta(344, 72, 374, 68, 0) + corpo(376, 50, 210, 36, '#fdecea', 6) + t(386, 66, '1. Domínio parecido / falso', 'b2') + t(386, 79, 'zero no lugar do "o" (banc0)', 'mini');
      o += seta(344, 102, 374, 112, 0) + corpo(376, 94, 210, 36, '#fff3c9', 6) + t(386, 110, '2. Pressa exagerada', 'b2') + t(386, 123, 'ameaça de bloqueio em 1 hora', 'mini');
      o += seta(344, 150, 374, 156, 0) + corpo(376, 138, 210, 36, '#fdecea', 6) + t(386, 154, '3. Link real diferente', 'b2') + t(386, 167, 'aponta para IP ou site falso', 'mini');
      o += seta(344, 186, 374, 200, 0) + corpo(376, 182, 210, 36, '#efedfb', 6) + t(386, 198, '4. Anexo suspeito', 'b2') + t(386, 211, '.zip, .exe ou .html inesperado', 'mini');
      return svg(600, 238, o);
    } },
  gitFluxo: { legenda: 'Fluxo básico do Git e GitHub: da pasta no seu PC para a área de preparo (git add), depois para o histórico local (git commit) e enfim para a nuvem (git push e git pull).',
    svg: () => {
      let o = t(300, 18, 'FLUXO DO GIT E GITHUB: DO SEU PC PARA A NUVEM', 'm', 'middle');
      o += corpo(10, 50, 104, 80, B, 8) + t(62, 76, 'Sua pasta', 'b2', 'middle') + t(62, 92, '(arquivos)', 'mini', 'middle') + t(62, 110, 'editando código', 'mini', 'middle');
      o += seta(116, 90, 168, 90, 0) + t(142, 80, 'git add .', 'mini', 'middle');
      o += corpo(170, 50, 112, 80, '#efedfb', 8) + t(226, 76, 'Área de preparo', 'b2', 'middle') + t(226, 92, '(Staging)', 'mini', 'middle') + t(226, 110, 'pronto p/ salvar', 'mini', 'middle');
      o += seta(284, 90, 338, 90, 0) + t(311, 80, 'git commit', 'mini', 'middle');
      o += corpo(340, 50, 106, 80, '#e7f5ea', 8) + t(393, 76, 'Histórico local', 'b2', 'middle') + t(393, 92, '(Save)', 'mini', 'middle') + t(393, 110, 'versão gravada', 'mini', 'middle');
      o += seta(448, 78, 498, 78, 0) + t(473, 68, 'git push', 'mini', 'middle');
      o += seta(498, 106, 448, 106, 0) + t(473, 122, 'git pull', 'mini', 'middle');
      o += corpo(500, 50, 90, 80, '#23263a', 8) + t(545, 78, 'GitHub', 'b', 'middle') + t(545, 94, '(Nuvem)', 'mini claro', 'middle') + t(545, 112, 'repositório', 'mini claro', 'middle');
      o += r(40, 148, 520, 28, '#fdecea', 6, 1.4) + xis(60, 162, 5) + t(76, 166, 'Nunca suba senhas ou .env: liste tudo no .gitignore', 'm');
      return svg(600, 188, o);
    } },
  ventoyBoot: { legenda: 'Comparação entre pendrive comum (Rufus) e pendrive com Ventoy: no Ventoy você copia vários arquivos ISO direto na pasta e escolhe qual iniciar no menu de boot.',
    svg: () => {
      let o = t(300, 18, 'PENDRIVE COMUM (RUFUS) VS PENDRIVE VENTOY', 'm', 'middle');
      o += corpo(14, 32, 266, 168, '#fdecea', 8) + t(147, 52, 'Pendrive comum (Rufus)', 'b2', 'middle');
      o += r(34, 70, 20, 18, '#c9ccd3', 2, 1.4) + r(38, 74, 4, 4, INK, 0, 0) + r(38, 81, 4, 4, INK, 0, 0);
      o += r(54, 65, 70, 28, '#3a3f4a', 4, 1.6) + t(89, 82, '16 GB', 'mini claro', 'middle');
      o += seta(128, 79, 156, 79, 0);
      o += r(158, 65, 108, 28, B, 4, 1.4) + t(212, 82, 'Windows_11.iso', 'mini', 'middle');
      o += r(26, 108, 242, 42, B, 6, 1.2) + t(147, 125, '1 pendrive = só 1 ISO por vez', 'b2', 'middle') + t(147, 141, 'Precisa apagar tudo para trocar de sistema', 'mini', 'middle');
      o += xis(44, 174, 5) + t(58, 178, 'Regrava o pendrive inteiro a cada troca', 'mini');
      o += corpo(298, 32, 288, 168, '#e7f5ea', 8) + t(442, 52, 'Pendrive Ventoy', 'b2', 'middle');
      o += r(310, 88, 18, 18, '#c9ccd3', 2, 1.4) + r(314, 92, 4, 4, INK, 0, 0) + r(314, 99, 4, 4, INK, 0, 0);
      o += r(328, 83, 56, 28, '#5753c9', 4, 1.6) + t(356, 100, 'Ventoy', 'mini claro', 'middle');
      o += seta(386, 97, 412, 97, 0);
      o += r(414, 62, 158, 86, '#23263a', 6, 1.4) + t(493, 76, 'MENU BOOTÁVEL', 'mini claro', 'middle');
      o += r(422, 82, 142, 18, '#5753c9', 3, 0) + t(430, 94, '> Windows_11.iso', 'mini claro');
      o += r(422, 103, 142, 18, '#323750', 3, 0) + t(430, 115, '  linuxmint-22.iso', 'mini claro');
      o += r(422, 124, 142, 18, '#323750', 3, 0) + t(430, 136, '  memtest86.iso', 'mini claro');
      o += ok(322, 174) + t(338, 172, '1 pendrive = vários sistemas', 'b2') + t(338, 186, 'Só copiar e colar os arquivos ISO', 'mini');
      return svg(600, 214, o);
    } },
  backup321: { legenda: 'Regra 3-2-1 de backup: 3 cópias dos dados, em 2 mídias diferentes, com pelo menos 1 cópia fora do local para proteger contra roubo, incêndio e ransomware.',
    svg: () => {
      let o = t(300, 18, 'REGRA 3-2-1 DE BACKUP: PROTEÇÃO REAL CONTRA PERDA DE DADOS', 'm', 'middle');
      o += corpo(18, 34, 178, 136, '#efedfb', 8) + r(77, 44, 60, 26, '#5753c9', 6, 1.4) + t(107, 61, '3', 'b', 'middle');
      o += t(107, 88, '3 CÓPIAS', 'b2', 'middle');
      o += r(28, 98, 158, 60, B, 6, 1.2) + t(107, 116, '1 original no PC', 'mini', 'middle') + t(107, 131, '+ 2 cópias de segurança', 'mini', 'middle') + t(107, 147, 'Nunca dependa de 1 cópia', 'mini', 'middle');
      o += corpo(211, 34, 178, 136, '#fff3c9', 8) + r(270, 44, 60, 26, LAR, 6, 1.4) + t(300, 61, '2', 'b', 'middle');
      o += t(300, 88, '2 MÍDIAS DIFERENTES', 'b2', 'middle');
      o += r(221, 98, 158, 60, B, 6, 1.2) + t(300, 116, 'SSD do PC + HD externo', 'mini', 'middle') + t(300, 131, 'ou servidor NAS', 'mini', 'middle') + t(300, 147, 'Nunca só na mesma partição', 'mini', 'middle');
      o += corpo(404, 34, 178, 136, '#e7f5ea', 8) + r(463, 44, 60, 26, VERDE, 6, 1.4) + t(493, 61, '1', 'b', 'middle');
      o += t(493, 88, '1 FORA DO LOCAL', 'b2', 'middle');
      o += r(414, 98, 158, 60, B, 6, 1.2) + t(493, 116, 'Nuvem ou disco em', 'mini', 'middle') + t(493, 131, 'outro prédio / casa', 'mini', 'middle') + t(493, 147, 'Protege de roubo e incêndio', 'mini', 'middle');
      o += r(18, 180, 564, 24, '#23263a', 6, 1.2) + t(300, 195, 'Protege contra roubo, incêndio e ransomware · Um backup só vale depois de testar a restauração', 'mini claro', 'middle');
      return svg(600, 214, o);
    } },
  montagemPcMapa: { legenda: 'Placa-mãe ATX realista mostrando os 6 pontos que mais geram dúvida na montagem: espelho I/O e EPS 8 pinos, socket CPU com VRM, RAM em Dual-Channel (A2 + B2), ATX 24 pinos, SSD M.2 NVMe + PCIe x16 e Painel Frontal.',
    svg: () => {
      // Placa-mãe ATX detalhada centralizada em (250, 38) com 340 x 300
      let o = t(430, 22, 'ANATOMIA DE UMA PLACA-MÃE ATX REAL: CONECTORES CRÍTICOS', 'b2', 'middle');
      const px = 260, py = 38, pw = 340, ph = 296;
      // PCB preto/grafite fosco com trilhas finas
      o += sombra(px, py, pw, ph, 6) + r(px, py, pw, ph, '#1b222c', 6, 2);
      for (let i = 0; i < 8; i++) o += l(px + 20 + i * 38, py + 12, px + 20 + i * 38, py + ph - 12, '#243040', 1);
      // 6 furos de montagem com anel dourado
      for (const [fx, fy] of [[px + 12, py + 12], [px + pw / 2, py + 12], [px + pw - 12, py + 12], [px + 12, py + ph - 12], [px + pw / 2, py + ph - 12], [px + pw - 12, py + ph - 12]]) {
        o += furo(fx, fy, 4.5);
      }
      // Bloco metalico traseiro I/O (USBs, RJ45, Audio)
      o += r(px - 2, py + 24, 38, 126, '#94a3b8', 2, 1.5) + r(px + 4, py + 32, 26, 22, '#334155', 2, 1) + r(px + 4, py + 60, 26, 28, '#1e40af', 2, 1) + r(px + 4, py + 94, 26, 22, '#0f172a', 2, 1) + c(px + 17, py + 132, 4, '#22c55e', 1) + c(px + 17, py + 142, 4, '#f472b6', 1);
      // Conector EPS 8 pinos (2x4) no topo esquerdo
      o += r(px + 48, py + 10, 44, 22, '#0f172a', 2, 1.6);
      for (let c1 = 0; c1 < 4; c1++) {
        o += r(px + 52 + c1 * 9.5, py + 13, 7, 6.5, AM, 1, 0.8) + r(px + 52 + c1 * 9.5, py + 22, 7, 6.5, AM, 1, 0.8);
      }
      // Dissipadores de VRM com aletas (topo e esquerda do socket)
      o += r(px + 102, py + 16, 100, 24, '#334155', 3, 1.4);
      for (let i = 0; i < 6; i++) o += l(px + 112 + i * 15, py + 18, px + 112 + i * 15, py + 38, '#64748b', 2);
      o += r(px + 48, py + 48, 28, 92, '#334155', 3, 1.4);
      for (let i = 0; i < 6; i++) o += l(px + 50, py + 56 + i * 14, px + 74, py + 56 + i * 14, '#64748b', 2);
      // Bobinas (chokes) e capacitores solidos ao redor do socket
      for (let i = 0; i < 4; i++) o += r(px + 82, py + 54 + i * 20, 12, 12, '#475569', 1.5, 1) + c(px + 88, py + 48, 3.8, '#cbd5e1', 1);
      for (let i = 0; i < 4; i++) o += r(px + 110 + i * 22, py + 44, 12, 12, '#475569', 1.5, 1);
      // Socket CPU metalico com alavanca + triangulo dourado
      o += r(px + 104, py + 64, 86, 86, '#cbd5e1', 5, 1.8) + r(px + 114, py + 74, 66, 66, '#475569', 3, 1.4);
      o += r(px + 122, py + 82, 50, 50, '#94a3b8', 2, 1.2) + t(px + 147, py + 111, 'CPU', 'b2', 'middle');
      o += p(`M${px + 115} ${py + 139} l10 0 l-10 -10 z`, AM, INK, 0.8);
      o += l(px + 195, py + 66, px + 195, py + 144, '#e2e8f0', 3.5) + c(px + 195, py + 144, 4, '#e2e8f0', 1.2);
      // 4 Slots de RAM DDR4/DDR5 com travas e destaque A2 / B2
      [0, 1, 2, 3].forEach((i) => {
        const sx = px + 216 + i * 18, ativo = i === 1 || i === 3;
        o += r(sx, py + 32, 11, 124, ativo ? '#16a34a' : '#334155', 1.5, 1.3);
        o += r(sx - 1, py + 26, 13, 6, '#e2e8f0', 1, 0.9) + r(sx - 1, py + 156, 13, 6, '#e2e8f0', 1, 0.9);
        o += r(sx + 1, py + 98, 9, 4, '#0f172a', 0, 0);
      });
      o += t(px + 239, py + 174, 'A2', 'mini claro', 'middle') + t(px + 275, py + 174, 'B2', 'mini claro', 'middle');
      // Conector ATX 24 pinos na borda direita
      o += r(px + 306, py + 62, 22, 92, '#0f172a', 2, 1.5);
      for (let r1 = 0; r1 < 10; r1++) o += r(px + 309, py + 66 + r1 * 8.4, 7, 5.5, '#f97316', 0.8, 0.5) + r(px + 318, py + 66 + r1 * 8.4, 7, 5.5, '#f97316', 0.8, 0.5);
      // Bateria moeda CR2032 prateada
      o += c(px + 72, py + 186, 14, '#e2e8f0', 1.6) + c(px + 72, py + 186, 9, '#cbd5e1', 1) + `<text x="${px + 72}" y="${py + 189}" class="mini" text-anchor="middle">3V</text>`;
      // Slot M.2 NVMe com SSD instalado + parafuso
      o += r(px + 104, py + 170, 118, 28, '#0f172a', 3, 1.4) + r(px + 104, py + 170, 14, 28, OURO, 1, 1);
      o += chip(px + 124, py + 175, 22, 18, '', false) + chip(px + 152, py + 175, 22, 18, '', false);
      o += parafuso(px + 214, py + 184, 4.5) + t(px + 184, py + 188, 'M.2', 'mini claro', 'middle');
      // Slot PCIe x16 blindado em aco inox + trava lateral
      o += r(px + 54, py + 210, 178, 16, '#94a3b8', 2, 1.5) + r(px + 58, py + 214, 170, 8, '#0f172a', 1, 0.8);
      o += r(px + 232, py + 212, 12, 12, '#e2e8f0', 2, 1);
      o += t(px + 143, py + 240, 'PCIe x16 blindado (GPU)', 'mini claro', 'middle');
      // Dissipador do Chipset PCH (canto inferior direito) + 4 portas SATA
      o += r(px + 248, py + 202, 54, 48, '#334155', 4, 1.4) + t(px + 275, py + 230, 'PCH', 'mini claro', 'middle');
      o += r(px + 312, py + 196, 16, 48, '#475569', 2, 1.2) + t(px + 320, py + 256, 'SATA', 'mini claro', 'middle');
      // Painel Frontal F_PANEL 9 pinos (canto inferior direito)
      o += r(px + 228, py + 264, 62, 20, '#1e3a8a', 2, 1.4);
      for (let i = 0; i < 5; i++) {
        if (i < 4) o += c(px + 236 + i * 11, py + 270, 2, OURO, 0);
        o += c(px + 236 + i * 11, py + 278, 2, OURO, 0);
      }
      // Callouts esquerda
      o += corpo(14, 36, 204, 46, '#fff3c9', 7) + t(116, 55, '1. EPS 8 pinos (CPU)', 'b2', 'middle') + t(116, 71, 'Topo esquerdo (4+4 pinos)', 'mini', 'middle') + seta(220, 56, px + 46, py + 22, -8);
      o += corpo(14, 102, 204, 48, '#eef2ff', 7) + t(116, 121, '2. Socket CPU + VRM', 'b2', 'middle') + t(116, 137, 'Alinhe o triângulo dourado', 'mini', 'middle') + seta(220, 122, px + 102, py + 106, -4);
      o += corpo(14, 172, 204, 46, '#f3f0fb', 7) + t(116, 191, '3. SSD M.2 NVMe', 'b2', 'middle') + t(116, 207, 'Encaixe 30° + parafusinho', 'mini', 'middle') + seta(220, 192, px + 102, py + 184, 0);
      o += corpo(14, 240, 204, 46, '#e2e8f0', 7) + t(116, 259, '4. Slot PCIe x16 (GPU)', 'b2', 'middle') + t(116, 275, 'Trava lateral até o clique', 'mini', 'middle') + seta(220, 260, px + 52, py + 220, 6);
      // Callouts direita
      o += corpo(642, 46, 204, 48, '#e7f5ea', 7) + t(744, 65, '5. RAM Dual-Channel', 'b2', 'middle') + t(744, 81, 'Slots A2 + B2 (alternados)', 'mini', 'middle') + seta(640, 70, px + 286, py + 82, -6);
      o += corpo(642, 126, 204, 48, '#fff3c9', 7) + t(744, 145, '6. ATX 24 pinos (Placa)', 'b2', 'middle') + t(744, 161, 'Borda direita até travar', 'mini', 'middle') + seta(640, 148, px + 332, py + 108, 0);
      o += corpo(642, 246, 204, 52, '#eef2ff', 7) + t(744, 265, '7. F_PANEL (Gabinete)', 'b2', 'middle') + t(744, 281, 'Power SW, Reset e LEDs', 'mini', 'middle') + t(744, 293, 'Canto inferior direito', 'mini', 'middle') + seta(640, 272, px + 294, py + 274, 4);
      return svg(860, 348, o);
    } },
  linuxArvore: { legenda: 'Árvore de diretórios do Linux: tudo nasce na raiz (/) e se divide em pastas com papéis fixos como /etc, /home, /var/log, /dev, /tmp e /usr/bin.',
    svg: () => {
      let o = t(300, 18, 'ÁRVORE DE PASTAS DO LINUX: TUDO NASCE NA RAIZ (/)', 'm', 'middle');
      o += p('M250 118 H234 M234 60 V176 M234 60 H220 M234 118 H220 M234 176 H220', 'none', ROXO, 2);
      o += p('M350 118 H366 M366 60 V176 M366 60 H380 M366 118 H380 M366 176 H380', 'none', ROXO, 2);
      o += corpo(250, 90, 100, 56, '#23263a', 8) + t(300, 114, '/', 'b', 'middle') + t(300, 130, 'Raiz do sistema', 'mini claro', 'middle');
      o += corpo(14, 36, 204, 48, '#efedfb', 6) + t(116, 56, '/etc', 'b2', 'middle') + t(116, 72, 'configurações em texto', 'mini', 'middle');
      o += corpo(14, 94, 204, 48, '#e7f5ea', 6) + t(116, 114, '/home', 'b2', 'middle') + t(116, 130, 'arquivos dos usuários', 'mini', 'middle');
      o += corpo(14, 152, 204, 48, '#fff3c9', 6) + t(116, 172, '/var/log', 'b2', 'middle') + t(116, 188, 'diário de bordo / logs', 'mini', 'middle');
      o += corpo(382, 36, 204, 48, '#fdecea', 6) + t(484, 56, '/dev', 'b2', 'middle') + t(484, 72, 'discos e hardware', 'mini', 'middle');
      o += corpo(382, 94, 204, 48, '#f8f4ea', 6) + t(484, 114, '/tmp', 'b2', 'middle') + t(484, 130, 'temporários', 'mini', 'middle');
      o += corpo(382, 152, 204, 48, '#efedfb', 6) + t(484, 172, '/usr/bin', 'b2', 'middle') + t(484, 188, 'programas', 'mini', 'middle');
      o += r(14, 212, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 228, 'No Linux não existe C:\\ nem D:\\ · todo disco e pendrive é montado dentro de /', 'm', 'middle');
      return svg(600, 246, o);
    } },
  linuxChmod: { legenda: 'Leitura das permissões no Linux (chmod): os 9 caracteres se dividem em Dono, Grupo e Outros, somando r=4, w=2 e x=1 em cada bloco.',
    svg: () => {
      let o = t(300, 18, 'PERMISSÕES NO LINUX (CHMOD): DONO, GRUPO E OUTROS', 'm', 'middle');
      o += r(74, 30, 42, 32, '#eceae4', 6, 1.4) + t(95, 50, '-', 'b2', 'middle') + t(95, 74, 'tipo', 'mini', 'middle');
      o += r(126, 30, 124, 32, '#efedfb', 6, 1.6) + t(188, 50, 'r  w  x', 'b2', 'middle');
      o += r(260, 30, 124, 32, '#e7f5ea', 6, 1.6) + t(322, 50, 'r  -  x', 'b2', 'middle');
      o += r(394, 30, 124, 32, '#fff3c9', 6, 1.6) + t(456, 50, 'r  -  -', 'b2', 'middle');
      o += seta(188, 64, 105, 86, 8) + seta(322, 64, 300, 86, 0) + seta(456, 64, 495, 86, -8);
      o += corpo(16, 90, 178, 72, '#efedfb', 8) + t(105, 110, 'Dono: rwx', 'b2', 'middle') + t(105, 126, '4 + 2 + 1 = 7', 'mini', 'middle');
      o += r(75, 134, 60, 20, '#5753c9', 5, 1.2) + t(105, 148, '7', 'b', 'middle');
      o += corpo(211, 90, 178, 72, '#e7f5ea', 8) + t(300, 110, 'Grupo: r-x', 'b2', 'middle') + t(300, 126, '4 + 0 + 1 = 5', 'mini', 'middle');
      o += r(270, 134, 60, 20, VERDE, 5, 1.2) + t(300, 148, '5', 'b', 'middle');
      o += corpo(406, 90, 178, 72, '#fff3c9', 8) + t(495, 110, 'Outros: r--', 'b2', 'middle') + t(495, 126, '4 + 0 + 0 = 4', 'mini', 'middle');
      o += r(465, 134, 60, 20, LAR, 5, 1.2) + t(495, 148, '4', 'b', 'middle');
      o += r(16, 174, 568, 24, '#23263a', 6, 1.2) + t(300, 190, 'r=4 ler · w=2 gravar · x=1 executar · -rwxr-xr-- = chmod 754', 'mini claro', 'middle');
      o += r(16, 204, 568, 24, '#f8f4ea', 6, 1.4) + t(300, 220, 'Mais usados: 755 = scripts/pastas · 644 = arquivos · 600 = chave SSH', 'm', 'middle');
      return svg(600, 238, o);
    } },
  gitBranches: { legenda: 'Fluxo de branches no Git: a linha principal (main) segue estável enquanto a branch feature/nova-tela recebe os commits C3 e C4 e volta via Pull Request e Merge em C5.',
    svg: () => {
      let o = t(300, 18, 'BRANCHES NO GIT: DESENVOLVA EM PARALELO SEM QUEBRAR A MAIN', 'm', 'middle');
      o += corpo(14, 30, 572, 146, B, 8);
      o += r(26, 56, 72, 24, AZ, 5, 1.4) + t(62, 72, 'main', 'mini claro', 'middle');
      o += r(26, 120, 126, 24, ROXO, 5, 1.4) + t(89, 136, 'feature/nova-tela', 'mini claro', 'middle');
      o += l(106, 68, 554, 68, AZ, 4);
      o += p('M206 68 C236 68 236 132 268 132 H408 C442 132 442 68 476 68', 'none', ROXO, 3.5);
      o += c(132, 68, 12, AZ, 2) + t(132, 72, 'C1', 'mini claro', 'middle') + t(132, 49, 'versão estável', 'mini', 'middle');
      o += c(206, 68, 12, AZ, 2) + t(206, 72, 'C2', 'mini claro', 'middle') + t(206, 49, 'abre branch', 'mini', 'middle');
      o += c(294, 132, 12, ROXO, 2) + t(294, 136, 'C3', 'mini claro', 'middle') + t(294, 160, 'nova tela', 'mini', 'middle');
      o += c(382, 132, 12, ROXO, 2) + t(382, 136, 'C4', 'mini claro', 'middle') + t(382, 160, 'ajustes + testes', 'mini', 'middle');
      o += c(492, 68, 14, VERDE, 2) + t(492, 72, 'C5', 'mini claro', 'middle') + t(492, 49, 'merge na main', 'mini', 'middle');
      o += r(422, 94, 146, 22, '#e7f5ea', 5, 1.2) + t(495, 108, 'Pull Request -> Merge', 'mini', 'middle');
      o += r(14, 186, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 202, 'git checkout -b feature/nova-tela · teste tudo na branch antes de unir na main', 'm', 'middle');
      return svg(600, 220, o);
    } },
  fluxoGlpi: { legenda: 'Fluxo de atendimento de chamados no GLPI em 5 etapas, da abertura até a solução, com escalonamento documentado para N2 ou Infra quando necessário.',
    svg: () => {
      let o = t(300, 18, 'FLUXO DE CHAMADOS NO GLPI: DO REGISTRO ATÉ A SOLUÇÃO', 'm', 'middle');
      o += corpo(12, 34, 96, 74, '#f8f4ea', 6) + t(60, 54, '1. Aberto', 'b2', 'middle') + t(60, 71, 'usuário relata', 'mini', 'middle') + t(60, 85, 'setor + print', 'mini', 'middle');
      o += seta(110, 71, 124, 71, 0);
      o += corpo(126, 34, 108, 74, '#fff3c9', 6) + t(180, 54, '2. Triagem', 'b2', 'middle') + t(180, 71, 'Urgência x Impacto', 'mini', 'middle') + t(180, 85, 'prioridade e fila', 'mini', 'middle');
      o += seta(236, 71, 250, 71, 0);
      o += corpo(252, 34, 104, 74, '#efedfb', 6) + t(304, 54, '3. Investigação', 'b2', 'middle') + t(304, 71, 'suporte N1', 'mini', 'middle') + t(304, 85, 'testes iniciais', 'mini', 'middle');
      o += seta(358, 71, 372, 71, 0);
      o += corpo(374, 34, 104, 74, '#f8f4ea', 6) + t(426, 54, '4. Documentar', 'b2', 'middle') + t(426, 71, 'registrar testes', 'mini', 'middle') + t(426, 85, 'e evidências', 'mini', 'middle');
      o += seta(480, 71, 494, 71, 0);
      o += corpo(496, 34, 92, 74, '#e7f5ea', 6) + t(542, 54, '5. Solução', 'b2', 'middle') + t(542, 71, 'validar com', 'mini', 'middle') + t(542, 85, 'usuário + fechar', 'mini', 'middle');
      o += seta(304, 110, 304, 136, 0) + t(314, 127, 'precisa de acesso avançado?', 'mini');
      o += corpo(170, 140, 268, 42, '#fdecea', 6) + t(304, 158, 'Escalar N2 / Infra', 'b2', 'middle') + t(304, 173, 'envia log, IP, prints e testes já feitos no N1', 'mini', 'middle');
      o += r(12, 194, 576, 22, '#23263a', 6, 1.2) + t(300, 208, 'Regra de ouro: tudo o que você testou vai no chamado antes de escalar ou encerrar', 'mini claro', 'middle');
      return svg(600, 226, o);
    } },
  segPrivilegioVpn: { legenda: 'Dois pilares de segurança no suporte: usar conta padrão com barreira UAC no dia a dia (Privilégio Mínimo) e proteger conexões em Wi-Fi público com túnel VPN.',
    svg: () => {
      let o = t(300, 18, 'SEGURANÇA NO DIA A DIA: PRIVILÉGIO MÍNIMO E VPN', 'm', 'middle');
      o += corpo(12, 30, 282, 186, B, 8) + r(12, 30, 282, 26, '#23263a', 8, 1.6) + t(153, 47, 'Privilégio Mínimo', 'b', 'middle');
      o += r(22, 64, 262, 66, '#e7f5ea', 6, 1.2) + t(32, 80, 'Usuário Padrão (uso diário)', 'b2');
      o += r(30, 90, 72, 28, '#fdecea', 4, 1.2) + t(66, 108, '.exe malicioso', 'mini', 'middle');
      o += seta(104, 104, 118, 104, 0) + r(120, 88, 44, 32, '#5753c9', 5, 1.4) + t(142, 108, 'UAC', 'b', 'middle');
      o += ok(182, 104) + t(198, 101, 'Bloqueado!', 'b2') + t(198, 114, 'pede senha admin', 'mini');
      o += r(22, 138, 262, 66, '#fdecea', 6, 1.2) + t(32, 154, 'Conta Admin no dia a dia', 'b2');
      o += r(30, 164, 72, 28, '#fff3c9', 4, 1.2) + t(66, 182, '.exe malicioso', 'mini', 'middle');
      o += seta(104, 178, 168, 178, 0) + t(136, 171, 'sem barreira', 'mini', 'middle');
      o += xis(182, 178, 6) + t(198, 175, 'Libera tudo!', 'b2') + t(198, 188, 'infecta o sistema', 'mini');
      o += corpo(306, 30, 282, 186, B, 8) + r(306, 30, 282, 26, '#5753c9', 8, 1.6) + t(447, 47, 'Wi-Fi Público + VPN', 'b', 'middle');
      o += corpo(316, 70, 64, 50, '#efedfb', 6) + t(348, 90, 'Você', 'b2', 'middle') + t(348, 104, 'notebook', 'mini', 'middle') + t(348, 115, 'na rua', 'mini', 'middle');
      o += seta(382, 95, 392, 95, 0);
      o += r(394, 66, 106, 58, '#e7f5ea', 10, 2).replace(`stroke="${INK}"`, `stroke="${VERDE}"`);
      o += p('M442 79 v-3 a5 5 0 0 1 10 0 v3', 'none', INK, 1.6) + r(439, 79, 16, 11, VERDE, 2, 1.2);
      o += t(447, 104, 'Túnel VPN', 'b2', 'middle') + t(447, 117, 'criptografado', 'mini', 'middle');
      o += seta(502, 95, 512, 95, 0);
      o += corpo(514, 70, 64, 50, '#23263a', 6) + t(546, 92, 'Rede', 'b', 'middle') + t(546, 107, 'Empresa', 'mini claro', 'middle');
      o += r(322, 138, 250, 28, '#fff3c9', 5, 1.2) + t(447, 156, 'Passando sobre Wi-Fi de cafeteria / hotel', 'mini', 'middle');
      o += r(322, 174, 250, 30, '#f8f4ea', 5, 1.2) + t(447, 193, 'Quem espia a rede pública vê só dados cifrados', 'mini', 'middle');
      return svg(600, 226, o);
    } },
  dhcpDora: { legenda: 'Sequência DHCP DORA em 4 passos entre um computador sem IP e o servidor DHCP ou roteador: Discover, Offer, Request e Ack.',
    svg: () => {
      let o = t(300, 18, 'DHCP DORA: OS 4 PASSOS PARA RECEBER UM IP AUTOMÁTICO', 'm', 'middle');
      o += corpo(14, 32, 124, 168, '#efedfb', 8) + t(76, 54, 'Seu PC', 'b2', 'middle') + t(76, 69, '(sem IP)', 'mini', 'middle');
      o += r(46, 82, 60, 34, '#23263a', 4, 1.4) + r(52, 88, 48, 22, '#3a3f4a', 2, 0) + r(64, 116, 24, 6, INK, 1, 0) + l(56, 124, 96, 124, INK, 2);
      o += r(24, 144, 104, 44, B, 5, 1.2) + t(76, 160, 'Ao final recebe:', 'mini', 'middle') + t(76, 173, 'IP · Máscara', 'mini', 'middle') + t(76, 184, 'Gateway · DNS', 'mini', 'middle');
      o += corpo(462, 32, 124, 168, '#23263a', 8) + t(524, 54, 'Servidor DHCP', 'b', 'middle') + t(524, 69, '/ Roteador', 'mini claro', 'middle');
      o += l(504, 82, 504, 96, '#c9ccd3', 2) + l(544, 82, 544, 96, '#c9ccd3', 2) + r(492, 96, 64, 22, '#3a3f4a', 4, 1.4) + c(504, 107, 2.5, VERDE, 0) + c(514, 107, 2.5, AM, 0) + c(524, 107, 2.5, VERDE, 0);
      o += r(472, 144, 104, 44, '#323750', 5, 1.2) + t(524, 160, 'Faixa de IPs:', 'mini claro', 'middle') + t(524, 173, '192.168.0.10', 'mini claro', 'middle') + t(524, 184, 'a 192.168.0.200', 'mini claro', 'middle');
      o += seta(144, 52, 456, 52, 0) + r(184, 40, 232, 24, '#fff3c9', 6, 1.2) + t(300, 56, '1. Discover ("Alguém aí?")', 'b2', 'middle');
      o += seta(456, 92, 144, 92, 0) + r(184, 80, 232, 24, '#efedfb', 6, 1.2) + t(300, 96, '2. Offer ("Quer o .25?")', 'b2', 'middle');
      o += seta(144, 132, 456, 132, 0) + r(184, 120, 232, 24, '#fff3c9', 6, 1.2) + t(300, 136, '3. Request ("Quero esse!")', 'b2', 'middle');
      o += seta(456, 172, 144, 172, 0) + r(184, 160, 232, 24, '#e7f5ea', 6, 1.2) + t(300, 176, '4. Ack ("Fechado, 24h")', 'b2', 'middle');
      o += r(14, 210, 572, 22, '#fdecea', 6, 1.4) + t(300, 225, 'Sem resposta no Discover, o Windows gera um IP APIPA (169.254.x.x) sem acesso à rede', 'm', 'middle');
      return svg(600, 242, o);
    } },
  leiOhmMulti: { legenda: 'Guia rápido de eletrônica de bancada: Triângulo da Lei de Ohm com as 3 fórmulas e mapa das principais escalas e pontas de prova do multímetro.',
    svg: () => {
      let o = t(300, 18, 'ELETRÔNICA DE BANCADA: LEI DE OHM E MAPA DO MULTÍMETRO', 'm', 'middle');
      o += corpo(12, 30, 276, 198, B, 8) + r(12, 30, 276, 26, '#23263a', 8, 1.6) + t(150, 47, 'Triângulo da Lei de Ohm', 'b', 'middle');
      o += p('M150 66 L116 112 H184 Z', '#fff3c9', INK, 1.8);
      o += p('M116 112 L88 150 H150 V112 Z', '#efedfb', INK, 1.8);
      o += p('M150 112 V150 H212 L184 112 Z', '#e7f5ea', INK, 1.8);
      o += t(150, 102, 'V', 'b2', 'middle') + t(126, 138, 'R', 'b2', 'middle') + t(174, 138, 'I', 'b2', 'middle');
      o += t(24, 92, 'V = Volts', 'mini') + t(24, 136, 'R = Ohms', 'mini') + t(220, 136, 'I = Ampères', 'mini');
      o += r(22, 164, 78, 24, '#fff3c9', 5, 1.2) + t(61, 180, 'V = R x I', 'b2', 'middle');
      o += r(111, 164, 78, 24, '#e7f5ea', 5, 1.2) + t(150, 180, 'I = V / R', 'b2', 'middle');
      o += r(200, 164, 78, 24, '#efedfb', 5, 1.2) + t(239, 180, 'R = V / I', 'b2', 'middle');
      o += t(150, 212, 'Tampe a letra que quer achar e leia a conta', 'mini', 'middle');
      o += corpo(302, 30, 286, 198, B, 8) + r(302, 30, 286, 26, '#5753c9', 8, 1.6) + t(445, 47, 'Mapa rápido do Multímetro', 'b', 'middle');
      o += r(312, 64, 266, 24, '#fff3c9', 5, 1.2) + r(316, 67, 42, 18, B, 4, 1) + t(337, 80, 'V⎓', 'b2', 'middle') + t(366, 80, 'Tensão contínua (PC, pilha, fonte)', 'mini');
      o += r(312, 94, 266, 24, '#fdecea', 5, 1.2) + r(316, 97, 42, 18, B, 4, 1) + t(337, 110, 'V~', 'b2', 'middle') + t(366, 110, 'Tensão alternada (tomada 127/220V)', 'mini');
      o += r(312, 124, 266, 24, '#efedfb', 5, 1.2) + r(316, 127, 42, 18, B, 4, 1) + t(337, 140, 'Ω', 'b2', 'middle') + t(366, 140, 'Resistência (circuito desligado)', 'mini');
      o += r(312, 154, 266, 24, '#e7f5ea', 5, 1.2) + r(316, 157, 42, 18, B, 4, 1) + t(337, 170, '((•))', 'b2', 'middle') + t(366, 170, 'Continuidade (na posição de diodo)', 'mini');
      o += r(312, 188, 128, 28, '#23263a', 6, 1.2) + t(376, 206, 'COM = preta', 'mini claro', 'middle');
      o += r(448, 188, 130, 28, VERM, 6, 1.2) + t(513, 206, 'VΩmA = vermelha', 'mini claro', 'middle');
      return svg(600, 238, o);
    } },
  fibraSfp: { legenda: 'Guia visual de fibra óptica e SFP: conectores SC/APC, SC/UPC e LC Duplex, encaixe do módulo SFP no switch e diferença entre fibra monomodo e multimodo.',
    svg: () => {
      let o = t(300, 18, 'FIBRA ÓPTICA E MÓDULO SFP: CONECTORES E ENCAIXE NO SWITCH', 'm', 'middle');
      o += corpo(14, 30, 184, 84, '#e7f5ea', 6);
      o += l(40, 54, 72, 54, AM, 4) + r(72, 44, 48, 20, VERDE, 2, 1.5) + p('M120 48 L138 48 L142 60 L120 60 Z', B, INK, 1.4);
      o += t(106, 84, 'SC/APC (verde)', 'b2', 'middle') + t(106, 99, 'chanfrado · operadora/ONU', 'mini', 'middle');
      o += corpo(210, 30, 174, 84, '#efedfb', 6);
      o += l(234, 54, 266, 54, AM, 4) + r(266, 44, 48, 20, AZ, 2, 1.5) + r(314, 48, 22, 12, B, 1, 1.4);
      o += t(297, 84, 'SC/UPC (azul)', 'b2', 'middle') + t(297, 99, 'ponta reta · equipamentos', 'mini', 'middle');
      o += corpo(396, 30, 190, 84, '#fff3c9', 6);
      o += l(420, 48, 452, 48, '#29b6f6', 3.5) + l(420, 60, 452, 60, '#29b6f6', 3.5);
      o += r(452, 42, 44, 11, '#5753c9', 2, 1.4) + r(452, 55, 44, 11, '#5753c9', 2, 1.4) + r(496, 45, 16, 5, B, 1, 1.2) + r(496, 58, 16, 5, B, 1, 1.2);
      o += t(491, 84, 'LC Duplex (pequeno)', 'b2', 'middle') + t(491, 99, 'rack / módulo SFP', 'mini', 'middle');
      o += corpo(28, 134, 176, 54, '#c9ccd3', 5) + r(22, 144, 8, 12, '#5753c9', 1, 1.2) + r(22, 162, 8, 12, '#5753c9', 1, 1.2);
      o += r(192, 142, 12, 38, OURO, 1, 1.2) + t(110, 158, 'Módulo SFP', 'b2', 'middle') + t(110, 173, 'encaixe fibra LC', 'mini', 'middle');
      o += seta(212, 161, 294, 161, 0) + t(253, 150, 'plugue até travar', 'mini', 'middle');
      o += corpo(302, 128, 284, 66, '#23263a', 6) + t(444, 146, 'Switch (gaiola SFP)', 'b', 'middle');
      for (let i = 0; i < 4; i++) o += r(318 + i * 24, 158, 18, 18, '#3a3f4a', 2, 1.2);
      o += t(362, 187, 'portas RJ45', 'mini claro', 'middle');
      o += r(442, 156, 56, 24, '#323750', 3, 1.6).replace(`stroke="${INK}"`, `stroke="${AM}"`) + t(470, 171, 'SFP 1', 'mini claro', 'middle');
      o += r(510, 156, 56, 24, '#323750', 3, 1.6).replace(`stroke="${INK}"`, `stroke="${AM}"`) + t(538, 171, 'SFP 2', 'mini claro', 'middle');
      o += r(14, 206, 280, 26, '#fff3c9', 6, 1.2) + t(154, 223, 'Monomodo (amarelo · longas distâncias / km)', 'mini', 'middle');
      o += r(306, 206, 280, 26, '#efedfb', 6, 1.2) + t(446, 223, 'Multimodo (azul/laranja · dentro do prédio)', 'mini', 'middle');
      return svg(600, 242, o);
    } },
  linuxProcessos: { legenda: 'O htop lista os processos com quem mais gasta CPU no topo. Achado o PID do travado, encerre na ordem: kill, confira com ps e só então kill -9.',
    svg: () => {
      let o = t(300, 18, 'PROCESSOS: ACHAR QUEM TRAVOU E ENCERRAR NA ORDEM CERTA', 'm', 'middle');
      o += corpo(14, 32, 330, 170, '#23263a', 8) + c(28, 46, 4, VERM, 1) + c(41, 46, 4, AM, 1) + c(54, 46, 4, VERDE, 1) + t(70, 49, '$ htop', 'mini claro');
      const col = [26, 74, 140, 186, 232];
      o += ['PID', 'USUÁRIO', '%CPU', '%MEM', 'COMANDO'].map((s, i) => t(col[i], 70, s, 'mini claro')).join('') + l(24, 76, 334, 76, '#4a4f66', 1);
      o += r(20, 81, 318, 17, VERM, 3, 0);
      const linhas = [['4821', 'joao', '98.7', '22.4', 'backup.sh'], ['2203', 'mysql', '3.4', '18.0', 'mysqld'], ['1290', 'www-data', '2.1', '4.8', 'nginx'], ['812', 'root', '0.3', '1.2', 'sshd'], ['1', 'root', '0.0', '0.4', 'systemd']];
      linhas.forEach((ln, k) => { o += ln.map((s, i) => t(col[i], 93 + k * 20, s, 'mini claro')).join(''); });
      o += t(26, 192, 'q = sair · F6 = ordenar · F9 = kill', 'mini claro');
      o += seta(340, 89, 360, 58, 0);
      o += corpo(362, 32, 224, 48, '#e7f5ea', 6) + t(474, 52, '1. kill 4821', 'b2', 'middle') + t(474, 69, 'pede para fechar e salvar', 'mini', 'middle');
      o += seta(474, 82, 474, 94, 0);
      o += corpo(362, 96, 224, 48, '#fff3c9', 6) + t(474, 116, '2. espere e confira', 'b2', 'middle') + t(474, 133, 'ps aux | grep 4821', 'mini', 'middle');
      o += seta(474, 146, 474, 158, 0);
      o += corpo(362, 160, 224, 48, '#fdecea', 6) + t(474, 180, '3. kill -9 4821', 'b2', 'middle') + t(474, 197, 'mata na hora · último recurso', 'mini', 'middle');
      o += r(14, 220, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 236, 'free -h = memória · df -h = disco · disco em 100% derruba serviço sem aviso', 'm', 'middle');
      return svg(600, 254, o);
    } },
  linuxServicos: { legenda: 'Os estados de um serviço no systemd: start liga, stop desliga, e quando ele falha o journalctl mostra o motivo. O enable faz o serviço voltar sozinho em todo boot.',
    svg: () => {
      let o = t(300, 18, 'SERVIÇOS COM SYSTEMCTL: ESTADOS E COMANDOS', 'm', 'middle');
      o += corpo(20, 40, 170, 64, '#f8f4ea', 8) + t(105, 66, 'Parado', 'b2', 'middle') + t(105, 84, 'inactive (dead)', 'mini', 'middle');
      o += corpo(410, 40, 170, 64, '#e7f5ea', 8) + t(495, 66, 'Rodando', 'b2', 'middle') + t(495, 84, 'active (running)', 'mini', 'middle');
      o += seta(194, 56, 406, 56, 0) + t(300, 49, 'sudo systemctl start nome', 'mini', 'middle');
      o += t(300, 76, 'restart = stop + start', 'mini', 'middle');
      o += seta(406, 90, 194, 90, 0) + t(300, 104, 'sudo systemctl stop nome', 'mini', 'middle');
      o += seta(495, 108, 495, 132, 0) + t(503, 124, 'travou ou erro', 'mini');
      o += corpo(410, 134, 170, 56, '#fdecea', 8) + t(495, 158, 'Falhou', 'b2', 'middle') + t(495, 175, 'failed · systemctl --failed', 'mini', 'middle');
      o += seta(406, 162, 194, 162, 0) + t(300, 155, 'o que aconteceu?', 'mini', 'middle');
      o += corpo(20, 134, 170, 56, '#efedfb', 8) + t(105, 158, 'Leia o log antes', 'b2', 'middle') + t(105, 175, 'journalctl -u nome', 'mini', 'middle');
      o += r(14, 202, 572, 38, '#23263a', 6, 1.2) + t(300, 217, 'enable = liga sozinho em todo boot · start = liga só agora', 'mini claro', 'middle') + t(300, 231, 'sudo systemctl enable --now nome faz os dois de uma vez', 'mini claro', 'middle');
      return svg(600, 250, o);
    } },
  acessoRemoto: { legenda: 'No acesso assistido o técnico e o usuário veem a mesma tela, sem abrir porta no roteador. O RDP abre uma sessão própria na porta 3389 e, de fora, só deve passar pela VPN.',
    svg: () => {
      let o = t(300, 18, 'ACESSO REMOTO: ASSISTIDO OU RDP?', 'm', 'middle');
      o += corpo(12, 30, 282, 186, B, 8) + r(12, 30, 282, 26, '#23263a', 8, 1.6) + t(153, 47, 'Assistido (AnyDesk, RustDesk)', 'b', 'middle');
      o += corpo(24, 70, 70, 46, '#efedfb', 6) + t(59, 90, 'Técnico', 'b2', 'middle') + t(59, 104, 'na TI', 'mini', 'middle');
      o += seta(96, 93, 116, 93, 0) + r(118, 72, 70, 42, '#f8f4ea', 14, 1.4) + t(153, 90, 'Servidor', 'b2', 'middle') + t(153, 104, 'internet 443', 'mini', 'middle');
      o += seta(190, 93, 210, 93, 0) + corpo(212, 70, 70, 46, '#e7f5ea', 6) + t(247, 90, 'Usuário', 'b2', 'middle') + t(247, 104, 'em casa', 'mini', 'middle');
      o += r(60, 132, 186, 40, '#fff3c9', 5, 1.2) + t(153, 149, 'Os dois veem a mesma tela', 'mini', 'middle') + t(153, 162, 'e o mesmo mouse andando', 'mini', 'middle');
      o += r(24, 182, 258, 24, '#e7f5ea', 5, 1.2) + ok(38, 194) + t(56, 198, 'Sem abrir porta no roteador', 'mini');
      o += corpo(306, 30, 282, 186, B, 8) + r(306, 30, 282, 26, '#5753c9', 8, 1.6) + t(447, 47, 'RDP (porta 3389)', 'b', 'middle');
      o += corpo(316, 70, 64, 46, '#efedfb', 6) + t(348, 90, 'Você', 'b2', 'middle') + t(348, 104, 'fora', 'mini', 'middle');
      o += seta(382, 93, 394, 93, 0) + r(396, 68, 96, 50, '#e7f5ea', 10, 2).replace(`stroke="${INK}"`, `stroke="${VERDE}"`);
      o += p('M439 82 v-3 a5 5 0 0 1 10 0 v3', 'none', INK, 1.6) + r(436, 82, 16, 11, VERDE, 2, 1.2) + t(444, 110, 'VPN', 'b2', 'middle');
      o += seta(494, 93, 506, 93, 0) + corpo(508, 70, 70, 46, '#23263a', 6) + t(543, 90, 'Servidor', 'b', 'middle') + t(543, 104, ':3389', 'mini claro', 'middle');
      o += r(322, 134, 250, 34, '#fdecea', 5, 1.2) + xis(338, 151, 6) + t(352, 148, '3389 aberta direto na internet', 'mini') + t(352, 161, '= porta de entrada de ransomware', 'mini');
      o += r(322, 176, 250, 30, '#f8f4ea', 5, 1.2) + t(447, 195, 'Sessão própria: o usuário fica bloqueado', 'mini', 'middle');
      return svg(600, 226, o);
    } },
  inventarioPadrao: { legenda: 'Inventário na prática: etiqueta de patrimônio com número de série, nome de máquina no padrão SETOR-TIPO-NÚMERO e o GLPI Agent enviando os dados de cada PC para o servidor.',
    svg: () => {
      let o = t(300, 18, 'INVENTÁRIO: ETIQUETA, NOME PADRÃO E GLPI AGENT', 'm', 'middle');
      o += corpo(14, 34, 200, 98, '#fffdf8', 6) + r(14, 34, 200, 22, '#23263a', 6, 1.4) + t(114, 49, 'PATRIMÔNIO · EMPRESA', 'mini claro', 'middle');
      o += t(114, 76, 'Nº 000231', 'b2', 'middle');
      for (let i = 0; i < 36; i++) o += l(40 + i * 4, 86, 40 + i * 4, 106, INK, (i * 7 % 3) + 1);
      o += t(114, 122, 'série BRJ4X21 · garantia 03/2027', 'mini', 'middle');
      o += r(240, 40, 56, 34, '#efedfb', 6, 1.6) + t(268, 62, 'FIN', 'b2', 'middle') + t(301, 62, '-', 'b2', 'middle');
      o += r(306, 40, 50, 34, '#e7f5ea', 6, 1.6) + t(331, 62, 'PC', 'b2', 'middle') + t(361, 62, '-', 'b2', 'middle');
      o += r(366, 40, 54, 34, '#fff3c9', 6, 1.6) + t(393, 62, '07', 'b2', 'middle');
      o += t(268, 90, 'setor', 'mini', 'middle') + t(331, 90, 'tipo', 'mini', 'middle') + t(393, 90, 'número', 'mini', 'middle');
      o += r(240, 102, 180, 28, '#f8f4ea', 5, 1.2) + t(330, 120, 'até 15 letras, sem acento', 'mini', 'middle');
      o += corpo(450, 40, 136, 90, '#23263a', 8) + t(518, 64, 'Servidor GLPI', 'b', 'middle') + t(518, 82, 'ativos + chamados', 'mini claro', 'middle') + t(518, 96, 'base de conhecimento', 'mini claro', 'middle') + t(518, 112, 'histórico por máquina', 'mini claro', 'middle');
      const pcs = ['FIN-PC07', 'REC-NB02', 'RH-PC03', 'TI-SRV01'];
      pcs.forEach((n, i) => { const x = 14 + i * 104; o += corpo(x, 156, 92, 40, '#e7f5ea', 6) + t(x + 46, 174, n, 'b2', 'middle') + t(x + 46, 188, 'GLPI Agent', 'mini', 'middle'); });
      o += p('M60 154 V146 M164 154 V146 M268 154 V146 M372 154 V146 M60 146 H518', 'none', ROXO, 1.8) + seta(518, 146, 518, 134, 0);
      o += r(14, 206, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 222, 'O agente envia sozinho CPU, memória, disco, número de série e programas', 'm', 'middle');
      return svg(600, 240, o);
    } },
  patchCiclo: { legenda: 'O que acontece depois que uma falha é descoberta: o patch sai, a falha vira pública e quem não atualiza passa a ser alvo de ataques automáticos.',
    svg: () => {
      let o = t(300, 18, 'POR QUE ATUALIZAR: A CORRIDA DEPOIS DO PATCH', 'm', 'middle');
      const passos = [['#f8f4ea', '1. Falha achada', 'ganha um código CVE'], ['#e7f5ea', '2. Patch sai', 'Patch Tuesday (2ª terça)'], ['#fff3c9', '3. Fica pública', 'atacantes estudam o patch'], ['#fdecea', '4. Sem atualizar?', 'vira alvo automático']];
      passos.forEach(([cor, a, b], i) => { const x = 14 + i * 146; o += corpo(x, 36, 134, 60, cor, 6) + t(x + 67, 60, a, 'b2', 'middle') + t(x + 67, 78, b, 'mini', 'middle'); if (i < 3) o += seta(x + 136, 66, x + 144, 66, 0); });
      o += r(14, 112, 280, 42, '#e7f5ea', 6, 1.4) + ok(32, 132) + t(50, 129, 'Atualizou: porta fechada', 'b2') + t(50, 145, 'teste em poucas máquinas, depois em todas', 'mini');
      o += r(306, 112, 280, 42, '#fdecea', 6, 1.4) + xis(324, 133, 6) + t(340, 129, 'Adiou: porta aberta', 'b2') + t(340, 145, 'todo mundo sabe qual fechadura quebrou', 'mini');
      o += r(14, 166, 572, 22, '#23263a', 6, 1.2) + t(300, 181, 'Navegador, leitor de PDF, roteador, firewall e BIOS também recebem atualização', 'mini claro', 'middle');
      return svg(600, 198, o);
    } },
  edrBitlocker: { legenda: 'O antivírus compara arquivos com uma lista de ameaças conhecidas; o EDR vigia o comportamento. O BitLocker deixa o SSD ilegível fora do notebook, desde que a chave de recuperação esteja guardada.',
    svg: () => {
      let o = t(300, 18, 'PROTEÇÃO DO PC: ANTIVÍRUS, EDR E BITLOCKER', 'm', 'middle');
      o += corpo(12, 30, 282, 190, B, 8) + r(12, 30, 282, 26, '#23263a', 8, 1.6) + t(153, 47, 'Antivírus x EDR', 'b', 'middle');
      o += r(22, 64, 262, 50, '#f8f4ea', 6, 1.2) + t(32, 80, 'Antivírus: lista de procurados', 'b2') + t(32, 96, 'compara o arquivo com assinaturas', 'mini') + t(32, 107, 'vírus novo pode passar', 'mini');
      o += r(22, 122, 262, 88, '#e7f5ea', 6, 1.2) + t(32, 138, 'EDR: olha o comportamento', 'b2');
      o += r(30, 148, 52, 22, B, 4, 1.2) + t(56, 163, 'Word', 'mini', 'middle') + seta(84, 159, 92, 159, 0);
      o += r(94, 148, 62, 22, B, 4, 1.2) + t(125, 163, 'PowerShell', 'mini', 'middle') + seta(158, 159, 166, 159, 0);
      o += r(168, 148, 108, 22, '#fdecea', 4, 1.2) + t(222, 163, 'renomeia 500 arq.', 'mini', 'middle');
      o += t(32, 188, 'suspeito: o EDR isola o PC da rede', 'mini') + t(32, 200, 'e mostra a linha do tempo para a TI', 'mini');
      o += corpo(306, 30, 282, 190, B, 8) + r(306, 30, 282, 26, '#5753c9', 8, 1.6) + t(447, 47, 'BitLocker no notebook', 'b', 'middle');
      o += r(316, 64, 126, 72, '#fdecea', 6, 1.2) + t(379, 80, 'Sem BitLocker', 'b2', 'middle') + t(379, 96, 'SSD em outro PC:', 'mini', 'middle') + t(379, 109, 'fotos.jpg', 'mini', 'middle') + t(379, 121, 'salarios.xlsx', 'mini', 'middle');
      o += r(452, 64, 126, 72, '#e7f5ea', 6, 1.2) + t(515, 80, 'Com BitLocker', 'b2', 'middle') + t(515, 96, 'SSD em outro PC:', 'mini', 'middle') + t(515, 109, 'x9#Qe!7@pL2', 'mini', 'middle') + t(515, 121, 'dados embaralhados', 'mini', 'middle');
      o += r(316, 146, 262, 64, '#fff3c9', 6, 1.2) + t(326, 163, 'Chave de recuperação', 'b2') + t(326, 178, '48 dígitos (8 blocos de 6 números)', 'mini') + t(326, 190, 'guarde no AD ou Entra ID antes de precisar', 'mini') + t(326, 202, 'sem ela, nem a TI recupera os arquivos', 'mini');
      return svg(600, 230, o);
    } },
  eventosReinicio: { legenda: 'Para descobrir por que um PC reiniciou sozinho, filtre o log Sistema: o evento 1074 mostra quem pediu o reinício; só 41 e 6008 indicam desligamento brusco.',
    svg: () => {
      let o = t(300, 18, 'PC REINICIOU SOZINHO? O VISUALIZADOR DE EVENTOS RESPONDE', 'm', 'middle');
      o += corpo(14, 50, 150, 56, '#efedfb', 6) + t(89, 72, 'eventvwr.msc', 'b2', 'middle') + t(89, 90, 'log Sistema · filtrar IDs', 'mini', 'middle');
      o += seta(166, 78, 196, 78, 0);
      o += corpo(198, 50, 150, 56, '#fff3c9', 6) + t(273, 72, 'Tem evento 1074?', 'b2', 'middle') + t(273, 90, '(pedido de reinício)', 'mini', 'middle');
      o += seta(350, 64, 398, 50, 0) + t(372, 48, 'sim', 'mini', 'middle');
      o += corpo(400, 30, 186, 56, '#e7f5ea', 6) + t(493, 52, 'Alguém pediu', 'b2', 'middle') + t(493, 70, 'o evento traz o nome (ou Update)', 'mini', 'middle');
      o += seta(350, 92, 398, 118, 0) + t(372, 116, 'não', 'mini', 'middle');
      o += corpo(400, 100, 186, 56, '#fdecea', 6) + t(493, 122, 'Só 41 e 6008', 'b2', 'middle') + t(493, 140, 'energia, fonte ou temperatura', 'mini', 'middle');
      o += r(14, 170, 572, 22, '#23263a', 6, 1.2) + t(300, 185, '4625 em sequência = alguém errando senha · 4740 = conta bloqueada (no DC)', 'mini claro', 'middle');
      return svg(600, 200, o);
    } },
  zabbixFluxo: { legenda: 'O Zabbix coleta dados dos servidores (agente), de switches e nobreaks (SNMP) e de qualquer aparelho com ping, compara com os gatilhos e avisa a equipe antes de virar incidente.',
    svg: () => {
      let o = t(300, 18, 'MONITORAMENTO: O ZABBIX AVISA ANTES DO PROBLEMA', 'm', 'middle');
      o += corpo(14, 36, 150, 42, '#efedfb', 6) + t(89, 54, 'Servidores', 'b2', 'middle') + t(89, 69, 'Zabbix Agent', 'mini', 'middle');
      o += corpo(14, 88, 150, 42, '#e7f5ea', 6) + t(89, 106, 'Switch e nobreak', 'b2', 'middle') + t(89, 121, 'SNMP · UDP 161', 'mini', 'middle');
      o += corpo(14, 140, 150, 42, '#fff3c9', 6) + t(89, 158, 'Câmera, impressora', 'b2', 'middle') + t(89, 173, 'ping a cada minuto', 'mini', 'middle');
      o += seta(166, 57, 226, 98, 0) + seta(166, 109, 226, 109, 0) + seta(166, 161, 226, 120, 0);
      o += r(228, 34, 130, 32, '#fdecea', 5, 1.2) + t(293, 47, 'gatilho: disco acima de 85%', 'mini', 'middle') + t(293, 59, 'nobreak em bateria', 'mini', 'middle') + l(293, 66, 293, 78, ROXO, 1.8);
      o += corpo(228, 78, 130, 62, '#23263a', 8) + t(293, 102, 'Zabbix', 'b', 'middle') + t(293, 118, 'coleta e compara', 'mini claro', 'middle') + t(293, 130, 'com os gatilhos', 'mini claro', 'middle');
      o += seta(360, 104, 400, 104, 0) + t(380, 96, 'dispara', 'mini', 'middle');
      o += corpo(402, 78, 184, 56, '#fffdf8', 8) + t(494, 98, 'Alerta', 'b2', 'middle') + t(494, 114, 'e-mail · Telegram · Teams', 'mini', 'middle') + t(494, 126, 'para a equipe de TI', 'mini', 'middle');
      o += seta(360, 130, 400, 162, 0) + corpo(402, 148, 184, 34, '#efedfb', 6) + t(494, 169, 'Painel na TV: Grafana', 'mini', 'middle');
      o += r(14, 196, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 212, 'Poucos alertas que pedem ação: disco, serviço parado, aparelho fora e nobreak', 'm', 'middle');
      return svg(600, 230, o);
    } },
  mapaDefeito: { legenda: 'Descubra em que ponto o PC para: cada "não" leva a um caso diferente, com a sua própria ordem de testes, do mais barato ao mais caro.',
    svg: () => {
      let o = t(300, 18, 'POR ONDE COMEÇAR: EM QUE PONTO O PC PARA?', 'm', 'middle');
      const pergunta = [['Algo', 'acende?'], ['Tem', 'imagem?'], ['Windows', 'carrega?'], ['Roda sem', 'tela azul?'], ['Fica', 'ligado?']];
      const caso = [['#fdecea', 'Energia', 'tomada, cabo, fonte'], ['#fff3c9', 'Vídeo', 'RAM, saída, bipes'], ['#efedfb', 'Boot', 'disco, ordem, UEFI'], ['#e8f0fb', 'Tela azul', 'anote o código'], ['#f8f4ea', 'Desliga', 'temperatura e fonte']];
      pergunta.forEach((q, i) => {
        const x = 14 + i * 118, cx = x + 50;
        o += corpo(x, 36, 100, 46, '#e7f5ea', 6) + t(cx, 56, q[0], 'b2', 'middle') + t(cx, 72, q[1], 'b2', 'middle');
        if (i < 4) o += seta(x + 102, 59, x + 116, 59, 0);
        o += seta(cx, 84, cx, 114, 0) + t(cx + 6, 102, 'não', 'mini');
        o += corpo(x, 116, 100, 50, caso[i][0], 6) + t(cx, 137, caso[i][1], 'b2', 'middle') + t(cx, 155, caso[i][2], 'mini', 'middle');
      });
      o += r(14, 180, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 196, 'Sim: siga para a direita · o primeiro não mostra onde testar', 'm', 'middle');
      return svg(600, 212, o);
    } },
  temperaturaCpu: { legenda: 'Termômetro do processador: abaixo de 50 C em repouso é normal; 80 a 90 C pede atenção; acima de 95 C ocorre redução de velocidade (thermal throttling) e no limite a placa desliga o PC para proteger o chip.',
    svg: () => {
      let o = t(390, 22, 'TEMPERATURA DO PROCESSADOR (CPU): FAIXAS E AÇÃO NA PRÁTICA', 'b2', 'middle');
      const X = (T) => 40 + (T - 30) * 700 / 75;
      const faixas = [
        [30, 50, '#dcfce7', 'Repouso ideal', '30 a 50 C'],
        [50, 80, '#eef2ff', 'Uso intenso', 'Jogos / render OK'],
        [80, 92, '#fef3c7', 'Atencao', 'Quente demais'],
        [92, 105, '#fee2e2', 'Perigo (Throttling)', 'Corte termico'],
      ];
      for (const [a, b, cor, tit, sub] of faixas) {
        const x = X(a), w = X(b) - X(a);
        o += r(x, 40, w, 54, cor, 3, 1.5) + t(x + w / 2, 62, tit, 'b2', 'middle') + t(x + w / 2, 80, sub, 'mini', 'middle');
      }
      for (let T = 30; T <= 105; T += 10) {
        o += l(X(T), 94, X(T), 102, INK, 1.6) + t(X(T), 116, T + ' C', 'mini', 'middle');
      }
      const cards = [
        ['#eef2ff', '1. Como medir', 'BIOS, HWMonitor ou HWiNFO64', 'Compare parado vs em uso pesado'],
        ['#fff3c9', '2. Passou de 85-90 C?', 'Limpe poeira do dissipador/cooler', 'Troque pasta térmica seca e confira presilhas'],
        ['#fdf0ee', '3. PC apaga do nada?', 'Proteção térmica (TJ Max ~100 C)', 'Em notebook, limpe saída de ar obstruída'],
      ];
      cards.forEach(([cor, tit, a, b], i) => {
        const x = 20 + i * 252;
        o += corpo(x, 134, 236, 74, cor, 7) + t(x + 118, 156, tit, 'b2', 'middle') + t(x + 118, 176, a, 'mini', 'middle') + t(x + 118, 192, b, 'mini', 'middle');
      });
      return svg(780, 224, o);
    } },
  matrizPrioridade: { legenda: 'Matriz de prioridade: a TI cruza a urgência (alguém está parado agora?) com o impacto (quantas pessoas são afetadas) para decidir a ordem dos chamados.',
    svg: () => {
      let o = t(300, 18, 'PRIORIDADE = URGÊNCIA x IMPACTO', 'm', 'middle');
      o += r(130, 30, 226, 20, '#23263a', 5, 1.2) + t(243, 44, 'IMPACTO: 1 pessoa', 'mini claro', 'middle');
      o += r(366, 30, 220, 20, '#23263a', 5, 1.2) + t(476, 44, 'IMPACTO: setor ou empresa', 'mini claro', 'middle');
      o += corpo(14, 58, 108, 72, '#23263a', 6) + t(68, 90, 'Urgente', 'b', 'middle') + t(68, 106, 'alguém parado', 'mini claro', 'middle');
      o += corpo(14, 138, 108, 72, '#f8f4ea', 6) + t(68, 170, 'Pode esperar', 'b2', 'middle') + t(68, 186, 'tem alternativa', 'mini', 'middle');
      const cel = [[130, 58, 226, '#fff3c9', 'Alta', '1 pessoa sem conseguir trabalhar', 'logo depois dos críticos'], [366, 58, 220, '#fdecea', 'Crítica', 'servidor ou internet parados', 'atender já e avisar a liderança'],
        [130, 138, 226, '#e7f5ea', 'Baixa', 'dúvida de uso, programa opcional', 'agendar um horário'], [366, 138, 220, '#efedfb', 'Média', 'falha com alternativa no setor', 'fila normal do dia']];
      for (const [x, y, w, cor, tit, a, b] of cel) o += corpo(x, y, w, 72, cor, 6) + t(x + w / 2, y + 26, tit, 'b2', 'middle') + t(x + w / 2, y + 44, a, 'mini', 'middle') + t(x + w / 2, y + 57, b, 'mini', 'middle');
      o += r(14, 222, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 238, 'Quem marca urgente não decide sozinho: a TI cruza urgência e impacto', 'm', 'middle');
      return svg(600, 256, o);
    } },
  gitConflito: { legenda: 'Anatomia de um conflito de merge: entre HEAD e a divisória está a versão da sua branch; entre a divisória e o nome da outra branch, a versão que chegou. Escolha, apague os marcadores e faça o commit.',
    svg: () => {
      let o = t(300, 18, 'CONFLITO DE MERGE: COMO LER E RESOLVER', 'm', 'middle');
      o += corpo(14, 32, 330, 132, '#23263a', 8) + t(26, 50, 'servidor.js', 'mini claro');
      o += r(20, 89, 318, 16, VERDE, 3, 0) + r(20, 125, 318, 16, ROXO, 3, 0);
      const linhas = [['&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD', 'começo do conflito'], ['const portaPadrao = 8080;', 'sua branch (HEAD)'], ['=======', 'divisória'], ['const portaPadrao = 3000;', 'a outra branch'], ['&gt;&gt;&gt;&gt;&gt;&gt;&gt; ajusta-porta', 'fim do conflito']];
      linhas.forEach(([cod, nota], i) => { o += t(26, 64 + i * 18 + 18, cod, 'mini claro') + t(332, 64 + i * 18 + 18, nota, 'mini claro', 'end'); });
      o += corpo(360, 32, 226, 40, '#e7f5ea', 6) + t(473, 49, '1. Escolha a versão', 'b2', 'middle') + t(473, 64, 'uma, a outra ou as duas juntas', 'mini', 'middle');
      o += seta(473, 74, 473, 82, 0);
      o += corpo(360, 84, 226, 40, '#fff3c9', 6) + t(473, 101, '2. Apague os marcadores', 'b2', 'middle') + t(473, 116, '&lt;&lt;&lt;, === e &gt;&gt;&gt; saem do arquivo', 'mini', 'middle');
      o += seta(473, 126, 473, 134, 0);
      o += corpo(360, 136, 226, 40, '#efedfb', 6) + t(473, 153, '3. Salve e registre', 'b2', 'middle') + t(473, 168, 'git add . e git commit', 'mini', 'middle');
      o += r(14, 188, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 204, 'Conflito é normal: duas branches mudaram a mesma linha e o Git pede a sua decisão', 'm', 'middle');
      return svg(600, 220, o);
    } },
  natTabela: { legenda: 'NAT: todos os aparelhos de dentro saem pelo mesmo endereço público. O roteador anota na tabela quem pediu o quê e usa essa anotação para devolver cada resposta ao aparelho certo.',
    svg: () => {
      let o = t(300, 18, 'NAT: VÁRIOS APARELHOS, UM ENDEREÇO PÚBLICO', 'm', 'middle');
      const ap = [['Notebook', '192.168.0.10', '51320', '40001'], ['Celular', '192.168.0.11', '49800', '40002'], ['PC', '192.168.0.12', '52011', '40003']];
      o += corpo(196, 32, 216, 162, '#efedfb', 8) + t(304, 52, 'Roteador (NAT)', 'b2', 'middle');
      o += r(206, 62, 196, 18, '#23263a', 4, 1.2) + t(212, 75, 'DENTRO', 'mini claro') + t(396, 75, 'FORA', 'mini claro', 'end');
      ap.forEach(([nome, ip, pd, pf], i) => {
        const y = 36 + i * 54;
        o += corpo(14, y, 150, 44, '#f8f4ea', 6) + t(89, y + 19, nome, 'b2', 'middle') + t(89, y + 35, ip, 'mini', 'middle');
        o += seta(166, y + 22, 194, y + 22, 0);
        o += t(212, 98 + i * 20, ip + ':' + pd, 'mini') + t(396, 98 + i * 20, ':' + pf, 'mini', 'end');
      });
      o += t(304, 162, 'cada conversa ganha', 'mini', 'middle') + t(304, 174, 'uma porta do lado de fora', 'mini', 'middle');
      o += seta(414, 112, 440, 112, 0);
      o += corpo(442, 72, 144, 82, '#e7f5ea', 8) + t(514, 96, 'Internet', 'b2', 'middle') + t(514, 116, '203.0.113.25', 'mini', 'middle') + t(514, 132, 'todos saem por', 'mini', 'middle') + t(514, 144, 'este endereço', 'mini', 'middle');
      o += r(14, 206, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 222, 'A resposta chega na porta de fora e o roteador entrega a quem pediu', 'm', 'middle');
      return svg(600, 240, o);
    } },
  portaRedirecionada: { legenda: 'Redirecionamento de porta: uma regra no roteador manda o que chega na porta 8080 do endereço público para o DVR na rede interna. Porta sem regra não entra.',
    svg: () => {
      let o = t(300, 18, 'REDIRECIONAMENTO DE PORTA: DE FORA PARA DENTRO', 'm', 'middle');
      o += corpo(14, 44, 140, 56, '#e7f5ea', 6) + t(84, 66, 'Celular na rua', 'b2', 'middle') + t(84, 84, 'abre :8080', 'mini', 'middle');
      o += seta(156, 72, 186, 72, 0);
      o += corpo(188, 32, 236, 150, '#efedfb', 8) + t(306, 52, 'Roteador', 'b2', 'middle') + t(306, 66, 'IP público 203.0.113.25', 'mini', 'middle');
      o += r(198, 76, 216, 40, '#23263a', 5, 1.2) + t(306, 92, 'REGRA: 8080 → 192.168.0.50:80', 'mini claro', 'middle') + t(306, 107, 'TCP · nome: DVR-cameras', 'mini claro', 'middle');
      o += seta(426, 72, 452, 72, 0);
      o += corpo(454, 44, 132, 56, '#fff3c9', 6) + t(520, 66, 'DVR', 'b2', 'middle') + t(520, 84, '192.168.0.50:80', 'mini', 'middle');
      o += corpo(14, 128, 140, 46, '#fdecea', 6) + t(84, 148, 'Robô na internet', 'b2', 'middle') + t(84, 164, 'tenta :3389', 'mini', 'middle');
      o += seta(156, 151, 196, 151, 0) + xis(212, 151) + t(230, 148, 'sem regra:', 'mini') + t(230, 160, 'o pacote é descartado', 'mini');
      o += r(14, 196, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 212, 'Só abra o que precisa: porta aberta fica visível para a internet inteira', 'm', 'middle');
      return svg(600, 230, o);
    } },
  cgnat: { legenda: 'CGNAT: a operadora coloca o seu roteador atrás de mais um NAT e divide um endereço público entre vários clientes. Se o IP da WAN for diferente do que aparece num site de "qual é meu IP", redirecionar porta no seu roteador não resolve.',
    svg: () => {
      let o = t(300, 18, 'CGNAT: QUANDO O IP DO SEU ROTEADOR NÃO É PÚBLICO', 'm', 'middle');
      const cx = [['#fff3c9', 'DVR', '192.168.0.50'], ['#efedfb', 'Seu roteador', 'WAN 100.72.18.4'], ['#fdecea', 'Operadora', 'mais um NAT'], ['#e7f5ea', 'Internet', 'vê 203.0.113.25']];
      cx.forEach(([cor, tit, sub], i) => {
        const x = 14 + i * 146;
        o += corpo(x, 34, 134, 52, cor, 6) + t(x + 67, 56, tit, 'b2', 'middle') + t(x + 67, 74, sub, 'mini', 'middle');
        if (i < 3) o += seta(x + 136, 60, x + 144, 60, 0);
      });
      o += t(300, 108, 'COMO DESCOBRIR', 'm', 'middle');
      o += corpo(14, 118, 262, 50, '#f8f4ea', 6) + t(145, 138, 'IP da WAN no painel do roteador', 'mini', 'middle') + t(145, 156, '100.72.18.4', 'b2', 'middle');
      o += t(300, 149, '≠', 'b2', 'middle');
      o += corpo(324, 118, 262, 50, '#f8f4ea', 6) + t(455, 138, 'IP num site como meuip.com.br', 'mini', 'middle') + t(455, 156, '203.0.113.25', 'b2', 'middle');
      o += r(14, 182, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 198, 'Diferentes? Há NAT da operadora no caminho e a porta não abre de fora', 'm', 'middle');
      return svg(600, 216, o);
    } },
  ledPernas: { legenda: 'O LED só acende num sentido: a perna comprida (ânodo) vai no positivo, a curta (cátodo, do lado reto) no negativo. O resistor em série limita a corrente para ele não queimar.',
    svg: () => {
      let o = t(300, 18, 'LED, DIODO E O RESISTOR QUE PROTEGE', 'm', 'middle');
      // LED desenhado
      o += p('M70 50 a26 26 0 0 1 52 0 v34 h-52 z', '#fde3e0') + l(118, 50, 118, 84, INK, 3) + r(64, 84, 64, 8, '#fbd0cb', 2, 1.6);
      o += l(82, 92, 82, 160, '#9aa0ab', 3) + l(110, 92, 110, 140, '#9aa0ab', 3);
      o += t(64, 176, 'ânodo (+)', 'mini', 'middle') + t(64, 188, 'perna comprida', 'mini', 'middle');
      o += t(128, 156, 'cátodo (-)', 'mini', 'middle') + t(128, 168, 'perna curta e', 'mini', 'middle') + t(128, 180, 'lado reto', 'mini', 'middle');
      // símbolo do diodo
      o += corpo(190, 40, 150, 90, B, 8) + t(265, 58, 'Símbolo do diodo', 'b2', 'middle');
      o += l(210, 92, 245, 92) + p('M245 76 L245 108 L275 92 Z', '#e8f0fb') + l(275, 76, 275, 108, INK, 2.5) + l(275, 92, 318, 92);
      o += t(222, 122, 'ânodo', 'mini', 'middle') + t(300, 122, 'cátodo', 'mini', 'middle') + seta(250, 68, 280, 68, 0);
      o += t(265, 150, 'a corrente só passa na', 'mini', 'middle') + t(265, 162, 'direção da seta', 'mini', 'middle');
      // circuito com resistor
      o += corpo(370, 40, 216, 150, B, 8) + t(478, 58, 'Ligação certa', 'b2', 'middle');
      o += r(390, 90, 24, 50, '#efedfb', 3) + t(402, 120, '5V', 'mini', 'middle') + t(396, 86, '+', 'b2');
      o += l(402, 90, 402, 74) + l(402, 74, 450, 74) + r(450, 66, 44, 16, '#f3e2cf', 4) + l(494, 74, 540, 74);
      for (const x of [460, 470, 480]) o += l(x, 66, x, 82, [VERM, AZ, OURO][(x - 460) / 10], 2);
      o += t(472, 100, 'resistor 150 Ω', 'mini', 'middle');
      o += l(540, 74, 540, 96) + p('M530 96 L550 96 L540 112 Z', '#fde3e0') + l(530, 112, 550, 112, INK, 2.5) + l(540, 112, 540, 156) + l(540, 156, 402, 156) + l(402, 156, 402, 140);
      o += t(556, 108, 'LED', 'mini') + t(478, 176, 'Vf do LED vermelho: cerca de 2 V', 'mini', 'middle');
      return svg(600, 204, o);
    } },
  serieParalelo: { legenda: 'Em série, a mesma corrente passa por tudo e as tensões se somam. Em paralelo, todos recebem a mesma tensão e as correntes se somam.',
    svg: () => {
      let o = t(300, 18, 'SÉRIE E PARALELO', 'm', 'middle');
      const res = (x, y, vert = false) => vert ? r(x - 8, y, 16, 40, '#f3e2cf', 4) : r(x, y - 8, 40, 16, '#f3e2cf', 4);
      o += corpo(14, 32, 278, 170, B, 8) + t(153, 52, 'Série: um atrás do outro', 'b2', 'middle');
      o += r(32, 96, 22, 50, '#efedfb', 3) + t(43, 126, '9V', 'mini', 'middle');
      o += l(43, 96, 43, 76) + l(43, 76, 90, 76) + res(90, 76) + l(130, 76, 170, 76) + res(170, 76) + l(210, 76, 260, 76) + l(260, 76, 260, 166) + l(260, 166, 43, 166) + l(43, 166, 43, 146);
      o += seta(140, 90, 160, 90, 0) + t(150, 108, 'a mesma corrente', 'mini', 'middle') + t(150, 120, 'passa pelos dois', 'mini', 'middle');
      o += t(153, 186, 'tensões somam: 4,5 V + 4,5 V = 9 V', 'mini', 'middle');
      o += corpo(308, 32, 278, 170, B, 8) + t(447, 52, 'Paralelo: lado a lado', 'b2', 'middle');
      o += r(326, 96, 22, 50, '#efedfb', 3) + t(337, 126, '9V', 'mini', 'middle');
      o += l(337, 96, 337, 76) + l(337, 76, 540, 76) + l(337, 146, 337, 166) + l(337, 166, 540, 166);
      for (const x of [420, 500]) o += l(x, 76, x, 100) + res(x, 100, true) + l(x, 140, x, 166) + t(x + 14, 124, '9 V', 'mini');
      o += t(447, 186, 'cada um recebe 9 V, correntes somam', 'mini', 'middle');
      return svg(600, 212, o);
    } },
  curtoFusivel: { legenda: 'No curto-circuito a corrente acha um caminho quase sem resistência, dispara e esquenta tudo. O fusível é o elo fraco de propósito: queima antes e protege o resto.',
    svg: () => {
      let o = t(300, 18, 'CURTO-CIRCUITO E FUSÍVEL', 'm', 'middle');
      const circ = (x0, titulo, curto) => {
        let g = corpo(x0, 32, 278, 170, B, 8) + t(x0 + 139, 52, titulo, 'b2', 'middle');
        g += r(x0 + 18, 96, 22, 50, '#efedfb', 3) + t(x0 + 29, 126, '12V', 'mini', 'middle');
        g += l(x0 + 29, 96, x0 + 29, 76) + l(x0 + 29, 76, x0 + 80, 76) + r(x0 + 80, 68, 50, 16, curto ? '#fdecea' : '#fff3c9', 8) + l(x0 + 130, 76, x0 + 240, 76);
        g += t(x0 + 105, 100, curto ? 'fusível queimado' : 'fusível', 'mini', 'middle');
        if (curto) g += xis(x0 + 105, 76, 7);
        g += l(x0 + 240, 76, x0 + 240, 106) + r(x0 + 220, 106, 40, 34, '#e7f5ea', 5) + t(x0 + 240, 127, 'placa', 'mini', 'middle') + l(x0 + 240, 140, x0 + 240, 166) + l(x0 + 240, 166, x0 + 29, 166) + l(x0 + 29, 166, x0 + 29, 146);
        if (curto) g += p(`M${x0 + 180} 76 L${x0 + 186} 110 L${x0 + 176} 122 L${x0 + 184} 166`, 'none', VERM, 3) + t(x0 + 160, 140, 'curto', 'b2', 'end');
        g += t(x0 + 139, 188, curto ? 'corrente dispara e o fusível abre' : 'corrente normal passa pela placa', 'mini', 'middle');
        return g;
      };
      o += circ(14, 'Funcionando', false) + circ(308, 'Com curto', true);
      return svg(600, 212, o);
    } },
  capacitor: { legenda: 'Capacitor bom tem o topo reto. Estufado (topo abaulado) ou vazando um líquido marrom é defeito certo, muito comum em fontes e placas-mãe antigas.',
    svg: () => {
      let o = t(300, 18, 'CAPACITOR BOM E ESTUFADO', 'm', 'middle');
      const cap = (cx, ruim) => {
        let g = r(cx - 30, 50, 60, 96, '#2a59c9', 6) + r(cx - 30, 50, 12, 96, '#e8ecf6', 6, 0);
        g += ruim ? p(`M${cx - 30} 52 Q${cx} 22 ${cx + 30} 52`, '#9fb6e8') : l(cx - 30, 50, cx + 30, 50, INK, 2);
        g += p(`M${cx - 18} 50 l12 ${ruim ? -14 : 0} M${cx + 18} 50 l-12 ${ruim ? -14 : 0}`, 'none', '#c9ccd3', 2);
        if (ruim) g += p(`M${cx + 10} 146 q6 10 -2 16 q-10 4 -16 -4`, '#8a5a2b');
        g += l(cx - 12, 146, cx - 12, 172, '#9aa0ab', 3) + l(cx + 12, 146, cx + 12, 172, '#9aa0ab', 3);
        return g;
      };
      o += cap(170, false) + t(170, 192, 'bom: topo reto', 'b2', 'middle') + ok(210, 60);
      o += cap(430, true) + t(430, 192, 'estufado e vazando', 'b2', 'middle') + xis(478, 60, 8);
      return svg(600, 204, o);
    } },
  terminalAnatomia: { legenda: 'Um comando no terminal tem partes: quem executa (sudo), o programa (apt), a ação (install) e o alvo. Na dúvida, o --help e o man explicam cada opção.',
    svg: () => {
      let o = t(300, 18, 'AS PARTES DE UM COMANDO NO TERMINAL', 'm', 'middle');
      o += r(14, 32, 572, 46, '#1c1d22', 8, 1.6) + `<text x="34" y="62" class="tela">$ sudo apt install htop</text>`;
      const partes = [[52, 'sudo', 'como administrador', 'pede a sua senha'], [112, 'apt', 'o programa:', 'instalador de pacotes'], [178, 'install', 'a ação', ''], [244, 'htop', 'o alvo:', 'o que instalar']];
      partes.forEach(([x, nome, a, b], i) => {
        const y = 100 + (i % 2) * 44;
        o += l(x + 10, 80, x + 10, y - 10, '#9aa0ab', 1.2) + t(x, y, nome, 'b2') + t(x, y + 13, a, 'mini') + (b ? t(x, y + 25, b, 'mini') : '');
      });
      o += corpo(360, 92, 226, 94, B, 8) + t(473, 112, 'Não sabe o que faz?', 'b2', 'middle');
      o += r(376, 122, 194, 22, '#1c1d22', 4, 1) + `<text x="388" y="137" class="tela">$ ls --help</text>` + r(376, 150, 194, 22, '#1c1d22', 4, 1) + `<text x="388" y="165" class="tela">$ man ls</text>`;
      o += t(473, 182, 'resumo rápido · manual completo', 'mini', 'middle');
      return svg(600, 200, o);
    } },
  ipPartes: { legenda: 'Um endereço IP tem duas partes. A máscara diz onde termina a parte da rede (a rua) e começa a parte do aparelho (o número da casa).',
    svg: () => {
      let o = t(300, 18, 'AS DUAS PARTES DE UM ENDEREÇO IP', 'm', 'middle');
      const oct = ['192', '168', '0', '27'];
      oct.forEach((v, i) => {
        const x = 96 + i * 104, rede = i < 3;
        o += corpo(x, 34, 88, 46, rede ? '#e8f0fb' : '#fff3c9', 6) + t(x + 44, 63, v, 'b2', 'middle');
        if (i < 3) o += t(x + 96, 66, '.', 'b2', 'middle');
        o += r(x, 90, 88, 24, '#f3f1ea', 4, 1.2) + t(x + 44, 106, rede ? '255' : '0', 'mini', 'middle');
      });
      o += t(86, 63, 'IP', 'b2', 'end') + t(86, 106, 'máscara', 'mini', 'end');
      o += p('M96 124 L96 132 L392 132 L392 124', 'none', AZ, 2) + t(244, 150, 'REDE: a rua, igual em todos', 'mini', 'middle') + t(244, 164, 'os aparelhos da mesma rede', 'mini', 'middle');
      o += p('M408 124 L408 132 L496 132 L496 124', 'none', LAR, 2) + t(452, 150, 'APARELHO: o número', 'mini', 'middle') + t(452, 164, 'da casa (1 a 254)', 'mini', 'middle');
      o += r(14, 178, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 194, 'Máscara 255.255.255.0 = /24: os três primeiros números são a rede', 'm', 'middle');
      return svg(600, 212, o);
    } },
  natFluxo: { legenda: 'No NAT, o roteador anota em uma tabela qual PC interno abriu cada porta, troca o IP privado pelo único IP público da operadora e devolve cada resposta para o aparelho certo.',
    svg: () => {
      let o = t(320, 18, 'COMO O NAT TRADUZ VÁRIOS IPS INTERNOS PARA UM IP PÚBLICO', 'm', 'middle');
      // Rede interna (LAN)
      o += r(14, 32, 184, 166, '#eef3fb', 8, 1.4) + t(106, 48, 'REDE INTERNA (LAN)', 'mini', 'middle');
      o += corpo(28, 60, 156, 48, B, 6) + t(106, 80, 'Notebook Ana', 'b2', 'middle') + t(106, 96, '192.168.0.27 : 51420', 'mini', 'middle');
      o += corpo(28, 130, 156, 48, B, 6) + t(106, 150, 'PC Financeiro', 'b2', 'middle') + t(106, 166, '192.168.0.34 : 51421', 'mini', 'middle');
      // Roteador NAT no centro
      o += corpo(232, 46, 176, 140, '#23263a', 8);
      o += `<text x="320" y="68" class="b2" text-anchor="middle" style="fill:#ffffff">Roteador (NAT)</text>`;
      o += `<text x="320" y="84" class="mini" text-anchor="middle" style="fill:#93c5fd">IP público: 187.45.12.90</text>`;
      o += r(246, 94, 148, 78, '#161925', 5, 1);
      o += `<text x="320" y="110" class="mini" text-anchor="middle" style="fill:#facc15">TABELA NAT</text>`;
      o += `<text x="254" y="130" class="mini" style="fill:#e2e8f0">.27:51420 -&gt; :40001</text>`;
      o += `<text x="254" y="148" class="mini" style="fill:#e2e8f0">.34:51421 -&gt; :40002</text>`;
      o += `<text x="320" y="165" class="mini" text-anchor="middle" style="fill:#86efac">guarda ida e volta</text>`;
      // Internet / Servidor
      o += r(442, 32, 184, 166, '#e7f5ea', 8, 1.4) + t(534, 48, 'INTERNET (WAN)', 'mini', 'middle');
      o += corpo(456, 78, 156, 76, B, 6) + t(534, 100, 'Site / API', 'b2', 'middle') + t(534, 117, '142.250.219.46 : 443', 'mini', 'middle') + t(534, 138, 'enxerga só 187.45.12.90', 'mini', 'middle');
      // Setas
      o += seta(186, 84, 230, 100, 0) + seta(186, 154, 230, 138, 0);
      o += seta(410, 108, 454, 108, 0) + seta(454, 126, 410, 126, 0);
      o += r(14, 208, 612, 24, '#f8f4ea', 6, 1.4) + t(320, 224, 'Por isso dois escritórios podem usar 192.168.0.27 sem nunca dar conflito na internet', 'm', 'middle');
      return svg(640, 242, o);
    } },
  dnsRegistros: { legenda: 'Os cinco registros DNS que aparecem o tempo todo em sites, servidores, cloud e e-mail corporativo.',
    svg: () => {
      let o = t(320, 18, 'OS 5 REGISTROS DNS MAIS USADOS NA PRÁTICA', 'm', 'middle');
      const itens = [
        ['A', '#2563eb', '#e8f0fb', 'Nome -> IPv4', 'app.empresa.com -> 203.0.113.10'],
        ['AAAA', '#4f46e5', '#eef2ff', 'Nome -> IPv6', 'app.empresa.com -> 2804:14d:...'],
        ['CNAME', '#0f766e', '#e6f7f5', 'Apelido de outro nome', 'www.empresa.com -> app.empresa.com'],
        ['MX', '#b45309', '#fef3c7', 'Servidor de e-mail', 'empresa.com -> mail.google.com'],
        ['TXT', '#6d28d9', '#f3e8ff', 'Texto de verificação', 'SPF, DKIM, DMARC e domínio'],
      ];
      itens.forEach(([tipo, cor, bg, papel, ex], i) => {
        const y = 34 + i * 38;
        o += r(14, y, 612, 32, bg, 6, 1.2);
        o += r(22, y + 5, 62, 22, cor, 4, 0);
        o += `<text x="53" y="${y + 20}" class="b2" text-anchor="middle" style="fill:#ffffff">${tipo}</text>`;
        o += t(98, y + 20, papel, 'b2');
        o += t(296, y + 20, ex, 'mini');
      });
      return svg(640, 234, o);
    } },
  linuxPipeline: { legenda: 'Cada comando faz uma tarefa pequena e passa o resultado adiante pelo pipe (|). No final, > grava o resultado filtrado em um arquivo.',
    svg: () => {
      let o = t(320, 18, 'LINHA DE MONTAGEM NO LINUX: PIPE (|) E REDIRECIONAMENTO (>)', 'm', 'middle');
      const etapas = [
        [14, '#23263a', '#ffffff', '#93c5fd', '1. LER ARQUIVO', 'cat auth.log', '50.000 linhas'],
        [172, '#1d4ed8', '#ffffff', '#dbeafe', '2. FILTRAR (|)', 'grep "Failed"', '18 linhas'],
        [330, '#0f766e', '#ffffff', '#ccfbf1', '3. CORTAR (|)', 'tail -n 5', '5 últimas'],
        [488, '#b45309', '#ffffff', '#fef3c7', '4. SALVAR (>)', 'alerta.txt', 'arquivo pronto'],
      ];
      etapas.forEach(([x, cor, fg, sub, tit, cmd, info], i) => {
        o += corpo(x, 42, 138, 108, cor, 8);
        o += `<text x="${x + 69}" y="64" class="mini" text-anchor="middle" style="fill:${sub}">${tit}</text>`;
        o += r(x + 10, 74, 118, 28, '#141722', 4, 0);
        o += `<text x="${x + 69}" y="92" class="mini" text-anchor="middle" style="fill:#f8fafc">${cmd}</text>`;
        o += `<text x="${x + 69}" y="128" class="b2" text-anchor="middle" style="fill:${fg}">${info}</text>`;
        if (i < 3) {
          const sx = x + 140;
          o += seta(sx, 96, sx + 18, 96, 0);
          o += `<text x="${sx + 9}" y="82" class="b2" text-anchor="middle" style="fill:#1e293b">${i < 2 ? '|' : '&gt;'}</text>`;
        }
      });
      o += r(14, 166, 612, 26, '#f8f4ea', 6, 1.4) + t(320, 183, 'cat /var/log/auth.log | grep "Failed" | tail -n 5 > alerta.txt', 'm', 'middle');
      return svg(640, 204, o);
    } },
  ambientesDevProd: { legenda: 'Nenhuma alteração vai direto para os clientes ou para o escritório inteiro: primeiro roda em Desenvolvimento, depois passa por Homologação (cópia fiel) e só então entra em Produção com plano de rollback.',
    svg: () => {
      let o = t(320, 18, 'FLUXO SEGURO DE MUDANÇAS: DEV -> HOMOLOGAÇÃO -> PRODUÇÃO', 'm', 'middle');
      const cols = [
        [14, '#e8f0fb', '#1d4ed8', '1. DESENVOLVIMENTO', 'DEV / Local', 'Onde se cria e testa', 'Quebrou? Ninguém sofre'],
        [226, '#fef3c7', '#b45309', '2. HOMOLOGAÇÃO', 'Staging / QA', 'Cópia fiel da produção', 'Valida com equipe e dados'],
        [438, '#fdecea', '#b91c1c', '3. PRODUÇÃO', 'Clientes e empresa', 'Sistema real no ar', 'Só entra com rollback'],
      ];
      cols.forEach(([x, bg, cor, tit, sub, l1, l2], i) => {
        o += r(x, 38, 188, 120, bg, 8, 1.4);
        o += r(x + 8, 46, 172, 24, cor, 5, 0);
        o += `<text x="${x + 94}" y="62" class="mini" text-anchor="middle" style="fill:#ffffff">${tit}</text>`;
        o += t(x + 94, 90, sub, 'b2', 'middle');
        o += t(x + 94, 114, l1, 'mini', 'middle');
        o += t(x + 94, 134, l2, 'mini', 'middle');
        if (i < 2) o += seta(x + 190, 98, x + 210, 98, 0);
      });
      o += r(14, 172, 612, 28, '#f8f4ea', 6, 1.4) + t(320, 190, 'Antes de mudar Produção: backup/snapshot pronto + janela combinada + plano de rollback', 'm', 'middle');
      return svg(640, 212, o);
    } },
  restAnatomia: { legenda: 'Numa chamada REST, o método diz a ação, o Path Param aponta o item exato (/42) e a Query String (?moeda=BRL) filtra ou ordena o retorno.',
    svg: () => {
      let o = t(320, 18, 'ANATOMIA DE UMA CHAMADA DE API REST', 'm', 'middle');
      // Barra de URL escura
      o += r(14, 34, 612, 42, '#1c1d22', 8, 1.4);
      o += r(24, 42, 54, 26, '#2563eb', 4, 0) + `<text x="51" y="59" class="b2" text-anchor="middle" style="fill:#ffffff">GET</text>`;
      o += `<text x="90" y="59" class="mini" style="fill:#94a3b8">https://api.loja.com</text>`;
      o += r(238, 42, 128, 26, '#0f766e', 4, 0) + `<text x="302" y="59" class="mini" text-anchor="middle" style="fill:#ffffff">/produtos/42</text>`;
      o += r(374, 42, 238, 26, '#b45309', 4, 0) + `<text x="493" y="59" class="mini" text-anchor="middle" style="fill:#ffffff">?moeda=BRL&amp;detalhes=true</text>`;
      // Legendas apontando para cada pedaço
      const blocos = [
        [14, 126, '#e8f0fb', '#1d4ed8', 'MÉTODO', 'A ação: GET, POST,', 'PUT ou DELETE'],
        [154, 152, '#f1f5f9', '#475569', 'HOST', 'Qual servidor da API', 'vai receber o pedido'],
        [320, 146, '#e6f7f5', '#0f766e', 'PATH PARAM', 'O recurso exato', '(produto id 42)'],
        [480, 146, '#fef3c7', '#b45309', 'QUERY PARAMS', 'Filtros, ordenação', 'e paginação (?a=1)'],
      ];
      blocos.forEach(([x, w, bg, cor, tit, l1, l2]) => {
        o += r(x, 96, w, 78, bg, 6, 1.2);
        o += `<text x="${x + w / 2}" y="116" class="b2" text-anchor="middle" style="fill:${cor}">${tit}</text>`;
        o += t(x + w / 2, 138, l1, 'mini', 'middle');
        o += t(x + w / 2, 156, l2, 'mini', 'middle');
      });
      o += r(14, 188, 612, 26, '#e7f5ea', 6, 1.2) + t(320, 205, 'Resposta: HTTP 200 OK  +  { "id": 42, "nome": "Teclado", "preco": 249.00 }', 'm', 'middle');
      return svg(640, 224, o);
    } },
  faixaDhcp: { legenda: 'Uma rede /24 bem organizada: o roteador no .1, os aparelhos com IP fixo numa faixa reservada e o DHCP entregando o resto. Assim um IP fixo nunca bate com um automático.',
    svg: () => {
      let o = t(300, 18, 'QUEM FICA COM CADA NÚMERO DA REDE 192.168.0.X', 'm', 'middle');
      const fx = [[1, 1, '#23263a', '.1', 'roteador'], [2, 99, '#e8f0fb', '.2 a .99', 'IP fixo: impressora, servidor, câmeras'], [100, 220, '#e7f5ea', '.100 a .220', 'DHCP: notebooks e celulares'], [221, 254, '#f3f1ea', '.221 a .254', 'livre']];
      const X = v => 20 + (v - 1) * 560 / 254;
      fx.forEach(([a, b, cor, rot, desc], i) => {
        const x = X(a), w = Math.max(14, X(b + 1) - X(a));
        o += r(x, 40, w, 40, cor, 3, 1.6);
        const cx = x + w / 2;
        o += l(cx, 82, cx, 96 + (i % 2) * 34, '#9aa0ab', 1.2) + t(i ? cx : x, 110 + (i % 2) * 34, rot, 'b2', i ? 'middle' : 'start') + t(i ? cx : x, 124 + (i % 2) * 34, desc, 'mini', i ? 'middle' : 'start');
      });
      o += t(X(10), 64, 'servidor .10', 'mini') + t(X(50), 64, 'impressora .50', 'mini');
      o += r(14, 172, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 188, 'IP fixo sempre fora da faixa do DHCP, ou reserva pelo MAC', 'm', 'middle');
      return svg(600, 206, o);
    } },
  gatewaySaida: { legenda: 'Para falar com alguém da mesma rede, o computador vai direto. Para qualquer outro endereço, como um site, ele entrega o pacote ao gateway, que normalmente é o roteador.',
    svg: () => {
      let o = t(300, 18, 'DIRETO OU PELO GATEWAY?', 'm', 'middle');
      o += r(14, 30, 380, 176, '#eef3fb', 10, 1.4) + t(24, 48, 'REDE 192.168.0.0/24', 'mini');
      o += corpo(30, 70, 120, 44, B, 6) + t(90, 90, 'Seu PC', 'b2', 'middle') + t(90, 105, '192.168.0.27', 'mini', 'middle');
      o += corpo(250, 64, 130, 44, B, 6) + t(315, 84, 'Impressora', 'b2', 'middle') + t(315, 99, '192.168.0.50', 'mini', 'middle');
      o += seta(152, 88, 248, 86, -10) + t(200, 64, 'mesma rede: direto', 'mini', 'middle');
      o += corpo(250, 146, 130, 44, '#23263a', 6) + t(315, 166, 'Gateway', 'b2 claro', 'middle') + t(315, 181, '192.168.0.1', 'mini claro', 'middle');
      o += seta(90, 116, 248, 168, 20) + t(140, 170, 'outra rede: pelo gateway', 'mini', 'middle');
      o += c(500, 168, 34, '#e7f5ea') + t(500, 165, 'Internet', 'b2', 'middle') + t(500, 180, 'sites e apps', 'mini', 'middle');
      o += seta(382, 168, 464, 168, 0);
      o += t(500, 64, 'Gateway errado ou vazio:', 'mini', 'middle') + t(500, 78, 'imprime e abre a pasta', 'mini', 'middle') + t(500, 92, 'da rede, mas nenhum', 'mini', 'middle') + t(500, 106, 'site abre', 'mini', 'middle');
      return svg(600, 216, o);
    } },
  dnsAgenda: { legenda: 'Antes de abrir um site, o computador pergunta ao servidor DNS qual é o número (IP) daquele nome. Só depois ele vai até o site, usando o número.',
    svg: () => {
      let o = t(300, 18, 'A AGENDA DA INTERNET', 'm', 'middle');
      o += corpo(20, 70, 130, 56, B, 6) + t(85, 94, 'Seu PC', 'b2', 'middle') + t(85, 111, 'digitou google.com', 'mini', 'middle');
      o += corpo(250, 34, 140, 56, '#efedfb', 6) + t(320, 58, 'Servidor DNS', 'b2', 'middle') + t(320, 75, 'ex.: 8.8.8.8 ou 1.1.1.1', 'mini', 'middle');
      o += corpo(440, 116, 140, 56, '#e7f5ea', 6) + t(510, 140, 'Site', 'b2', 'middle') + t(510, 157, '142.250.78.14', 'mini', 'middle');
      o += seta(152, 80, 248, 52, -10) + t(20, 50, '1. qual o IP de google.com?', 'mini');
      o += seta(248, 76, 152, 98, -10) + t(398, 58, '2. responde:', 'mini') + t(398, 72, '142.250.78.14', 'mini');
      o += seta(152, 116, 438, 142, 12) + t(290, 170, '3. agora sim, vai até o site pelo número', 'mini', 'middle');
      o += r(14, 180, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 196, 'DNS fora: ping 8.8.8.8 responde, mas nenhum nome abre', 'm', 'middle');
      return svg(600, 214, o);
    } },
  soVoce: { legenda: 'A primeira pergunta quando a rede cai: é só comigo, com todo mundo ou só com um site? A resposta já diz onde procurar, antes de qualquer comando.',
    svg: () => {
      let o = t(300, 18, 'É SÓ VOCÊ?', 'm', 'middle');
      const casos = [['#e8f0fb', 'Só no meu computador', 'colegas e celular', 'funcionam', 'cabo, Wi-Fi ou', 'o próprio PC'], ['#fdecea', 'Com todo mundo', 'ninguém do escritório', 'consegue navegar', 'roteador ou', 'operadora'], ['#fff3c9', 'Só um site ou app', 'o resto abre', 'normalmente', 'o próprio site:', 'veja o Downdetector']];
      casos.forEach(([cor, tit, a, b, x1, x2], i) => {
        const x = 14 + i * 196, cx = x + 88;
        o += corpo(x, 32, 176, 70, cor, 8) + t(cx, 54, tit, 'b2', 'middle') + t(cx, 72, a, 'mini', 'middle') + t(cx, 86, b, 'mini', 'middle');
        o += seta(cx, 104, cx, 128, 0);
        o += r(x, 130, 176, 46, '#23263a', 6, 1.2) + t(cx, 149, x1, 'mini claro', 'middle') + t(cx, 165, x2, 'mini claro', 'middle');
      });
      o += r(14, 188, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 204, 'Pergunte a um colega e teste no celular: leva 30 segundos', 'm', 'middle');
      return svg(600, 222, o);
    } },
  iconeRede: { legenda: 'O ícone de rede no canto da tela do Windows já diz muito: tudo certo, conectado mas sem internet, ou sem conexão nenhuma.',
    svg: () => {
      let o = t(300, 18, 'O QUE O ÍCONE DE REDE ESTÁ DIZENDO', 'm', 'middle');
      const wifi = (cx, cy, cor) => p(`M${cx - 22} ${cy - 8} Q${cx} ${cy - 30} ${cx + 22} ${cy - 8}`, 'none', cor, 3) + p(`M${cx - 14} ${cy} Q${cx} ${cy - 15} ${cx + 14} ${cy}`, 'none', cor, 3) + c(cx, cy + 8, 3.5, cor, 1);
      const caixas = [
        ['Wi-Fi normal', 'conectado e com internet', 'Está tudo certo aqui', (cx, cy) => wifi(cx, cy, INK) + ok(cx + 30, cy + 6)],
        ['Globo e proibido', '"Sem internet"', 'conectou na rede, mas a', (cx, cy) => c(cx, cy, 16, '#e8f0fb') + l(cx - 16, cy, cx + 16, cy, INK, 1.4) + p(`M${cx} ${cy - 16} Q${cx - 9} ${cy} ${cx} ${cy + 16} Q${cx + 9} ${cy} ${cx} ${cy - 16}`, 'none', INK, 1.4) + c(cx + 14, cy + 12, 8, '#fdecea') + l(cx + 9, cy + 17, cx + 19, cy + 7, VERM, 2), 'internet não sai'],
        ['Monitor com X', 'cabo desconectado', 'cabo solto, rompido', (cx, cy) => r(cx - 18, cy - 14, 36, 24, '#e8f0fb', 3) + l(cx, cy + 10, cx, cy + 16) + l(cx - 9, cy + 16, cx + 9, cy + 16) + xis(cx + 18, cy + 12, 6), 'ou porta queimada'],
        ['Wi-Fi riscado', 'Wi-Fi desligado', 'modo avião ou tecla de', (cx, cy) => wifi(cx, cy, '#9aa0ab') + l(cx - 22, cy + 10, cx + 22, cy - 24, VERM, 3), 'Wi-Fi do notebook'],
      ];
      caixas.forEach(([tit, sub, a, ic, b], i) => {
        const x = 14 + i * 146, cx = x + 66;
        o += corpo(x, 32, 132, 168, B, 8) + r(x + 16, 44, 100, 56, '#f3f1ea', 6, 1.2) + ic(cx, 70);
        o += t(cx, 122, tit, 'b2', 'middle') + t(cx, 140, sub, 'mini', 'middle');
        o += t(cx, 166, a, 'mini', 'middle') + (b ? t(cx, 180, b, 'mini', 'middle') : '');
      });
      return svg(600, 212, o);
    } },
  testesRede: { legenda: 'Os testes de rede vão de perto para longe: o computador, o roteador, a internet e o DNS. O primeiro que falha mostra onde está o problema.',
    svg: () => {
      let o = t(300, 18, 'A ORDEM DOS TESTES: DE PERTO PARA LONGE', 'm', 'middle');
      const passo = [['Tenho IP?', 'ipconfig', 'cabo ou DHCP', '169.254 = sem DHCP'], ['Roteador?', 'ping 192.168.0.1', 'rede local', 'cabo, switch, Wi-Fi'], ['Internet?', 'ping 8.8.8.8', 'operadora', 'veja a ONU e o link'], ['DNS?', 'ping google.com', 'DNS', 'nslookup e flushdns'], ['Onde para?', 'tracert 8.8.8.8', 'último salto', 'que respondeu']];
      passo.forEach(([q, cmd, onde, dica], i) => {
        const x = 14 + i * 118, cx = x + 50;
        o += corpo(x, 34, 100, 50, '#e7f5ea', 6) + t(cx, 55, q, 'b2', 'middle') + t(cx, 73, cmd, 'mini', 'middle');
        if (i < 4) o += seta(x + 102, 59, x + 116, 59, 0);
        o += seta(cx, 86, cx, 112, 0) + t(cx + 6, 102, 'falhou', 'mini');
        o += corpo(x, 114, 100, 46, '#fdecea', 6) + t(cx, 134, onde, 'b2', 'middle') + t(cx, 150, dica, 'mini', 'middle');
      });
      o += r(14, 174, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 190, 'Passou: siga para a direita · o primeiro que falha mostra onde olhar', 'm', 'middle');
      return svg(600, 208, o);
    } },
  planejarRede: { legenda: 'Da contagem de aparelhos sai todo o resto: pontos com 20% de reserva, o switch, o patch panel, o rack e o nobreak. Exemplo com 10 PCs, 2 impressoras, 1 câmera e 2 access points.',
    svg: () => {
      let o = t(300, 18, 'DA CONTAGEM AO RACK', 'm', 'middle');
      const et = [['#f8f4ea', 'Contar', 'cada aparelho', 'com cabo', '15 aparelhos'], ['#efedfb', 'Pontos', 'contagem', 'mais 20%', '18 pontos'], ['#e8f0fb', 'Switch', '1 porta por ponto', 'mais 1', '24 portas PoE'], ['#fff3c9', 'Patch', '24 pontos', 'por painel', '1 painel'], ['#e7f5ea', 'Rack', 'painéis, switch,', 'nobreak e folga', 'rack 8U'], ['#fdecea', 'Nobreak', 'consumo do rack', 'mais 30%', '600 VA']];
      et.forEach(([cor, tit, a, b, ex], i) => {
        const x = 14 + i * 97;
        o += corpo(x, 34, 88, 72, cor, 6) + t(x + 44, 54, tit, 'b2', 'middle') + t(x + 44, 72, a, 'mini', 'middle') + t(x + 44, 84, b, 'mini', 'middle');
        if (i < 5) o += seta(x + 89, 70, x + 96, 70, 0);
        o += r(x, 116, 88, 24, '#23263a', 5, 1.2) + t(x + 44, 132, ex, 'mini claro', 'middle');
      });
      o += t(14, 160, 'Exemplo: 10 PCs, 2 impressoras, 1 câmera e 2 access points', 'mini');
      o += r(14, 170, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 186, 'Passar cabo a mais agora sai muito mais barato do que passar depois', 'm', 'middle');
      return svg(600, 204, o);
    } },
  controladoraAps: { legenda: 'A controladora configura todos os access points de uma vez: as mesmas redes Wi-Fi em todos, cada rede na sua VLAN e cada AP num canal diferente do vizinho.',
    svg: () => {
      let o = t(300, 18, 'UMA CONTROLADORA, VÁRIOS ACCESS POINTS', 'm', 'middle');
      o += corpo(190, 32, 220, 54, '#23263a', 8) + t(300, 54, 'Controladora', 'b', 'middle') + t(300, 72, 'UniFi, Omada ou na nuvem', 'mini claro', 'middle');
      const aps = [['AP Recepção', 'canal 1'], ['AP Escritório', 'canal 6'], ['AP Reunião', 'canal 11']];
      aps.forEach(([nome, canal], i) => {
        const x = 14 + i * 200, cx = x + 86;
        o += seta(300, 88, cx, 118, i === 1 ? 0 : (i === 0 ? -14 : 14));
        o += corpo(x, 120, 172, 50, '#efedfb', 6) + t(cx, 141, nome, 'b2', 'middle') + t(cx, 158, '2,4 GHz no ' + canal, 'mini', 'middle');
      });
      o += t(300, 190, 'AS MESMAS REDES EM TODOS OS APs', 'm', 'middle');
      const ssid = [['#e8f0fb', 'Empresa', 'VLAN 10'], ['#fff3c9', 'Visitantes', 'VLAN 30'], ['#e7f5ea', 'Câmeras', 'VLAN 40']];
      ssid.forEach(([cor, nome, vlan], i) => { const x = 14 + i * 200; o += r(x, 200, 172, 26, cor, 13, 1.6) + t(x + 86, 217, nome + ' → ' + vlan, 'mini', 'middle'); });
      o += r(14, 240, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 256, 'Configura uma vez e vale para todos: canais sem briga e roaming sem queda', 'm', 'middle');
      return svg(600, 274, o);
    } },
  senhas2fa: { legenda: 'Um gerenciador guarda senhas únicas para cada serviço atrás de uma senha-mestra. A segunda fechadura (2FA por aplicativo autenticador) bloqueia o invasor mesmo se a senha vazar.',
    svg: () => {
      let o = t(300, 18, 'COFRE DE SENHAS + SEGUNDA FECHADURA (2FA)', 'm', 'middle');
      // Esquerda: Cofre de Senhas
      o += corpo(14, 32, 278, 168, '#f8f4ea', 8) + t(153, 52, '1. Cofre de Senhas (Bitwarden / KeePass)', 'b2', 'middle');
      o += corpo(26, 66, 94, 52, '#23263a', 6) + t(73, 88, '1 senha-mestra', 'mini claro', 'middle') + t(73, 103, 'só você decora', 'mini claro', 'middle');
      const servs = [['#e7f5ea', 'E-mail: k9#Pq2!mX8'], ['#e8f0fb', 'Banco: v4$Tz7@nL1'], ['#efedfb', 'AD / VPN: r6&Wm3%cB9']];
      servs.forEach(([cor, txt], i) => {
        const y = 62 + i * 32;
        o += seta(122, 86 + (i - 1) * 8, 146, y + 13, 0);
        o += r(148, y, 132, 26, cor, 5, 1.3) + t(214, y + 17, txt, 'mini', 'middle');
      });
      o += r(26, 162, 254, 28, '#fffdf8', 5, 1.2) + t(153, 180, 'Se 1 loja vazar, as outras contas continuam salvas', 'mini', 'middle');
      // Direita: Segunda Fechadura (2FA)
      o += corpo(308, 32, 278, 168, '#efedfb', 8) + t(447, 52, '2. Segunda Fechadura (2FA / MFA)', 'b2', 'middle');
      o += corpo(322, 62, 250, 56, '#e7f5ea', 6) + ok(340, 90);
      o += t(358, 80, 'App Autenticador (ideal)', 'b2') + t(358, 96, 'Código de 6 dígitos: 482 917 (30s)', 'mini') + t(358, 109, 'Gerado no celular, sem chip/operadora', 'mini');
      o += corpo(322, 128, 250, 56, '#fdecea', 6) + xis(340, 156, 7);
      o += t(358, 146, 'SMS (mais fraco: evite)', 'b2') + t(358, 162, 'Risco de troca de chip (SIM swap)', 'mini') + t(358, 175, 'Use só se o site não oferecer app', 'mini');
      o += r(14, 210, 572, 24, '#f8f4ea', 6, 1.4) + t(300, 226, 'Senha única no cofre + App autenticador: mesmo se a senha vazar, o invasor trava', 'm', 'middle');
      return svg(600, 244, o);
    } },
  bitlockerChave: { legenda: 'Com o BitLocker ligado, o SSD roubado fica ilegível em outro PC. A chave de recuperação de 48 dígitos precisa estar salva no AD ou na conta Microsoft antes de qualquer manutenção.',
    svg: () => {
      let o = t(300, 18, 'BITLOCKER: DISCO CRIPTOGRAFADO E CHAVE DE RECUPERAÇÃO', 'm', 'middle');
      // Esquerda: Notebook + SSD criptografado
      o += corpo(14, 34, 168, 144, '#e8f0fb', 8) + t(98, 54, 'Notebook corporativo', 'b2', 'middle');
      o += r(28, 64, 140, 44, '#23263a', 6, 1.4) + t(98, 83, 'SSD Criptografado', 'b2 claro', 'middle') + t(98, 98, 'BitLocker + chip TPM', 'mini claro', 'middle');
      o += t(98, 126, 'No uso diário, o TPM', 'mini', 'middle') + t(98, 140, 'destrava o disco sozinho', 'mini', 'middle') + t(98, 154, 'no boot (transparente)', 'mini', 'middle') + t(98, 169, 'manage-bde -status', 'mini', 'middle');
      // Direita cima: Roubo
      o += seta(184, 72, 212, 66, 0);
      o += corpo(214, 34, 372, 64, '#fdecea', 8) + xis(234, 66, 7);
      o += t(252, 54, 'Se o notebook for roubado (SSD em outro PC)', 'b2');
      o += t(252, 70, 'Sem a chave, os dados viram código embaralhado ilegível', 'mini');
      o += t(252, 84, 'Mesmo tirando o SSD da máquina, ninguém lê os arquivos', 'mini');
      // Direita baixo: Chave de recuperação
      o += seta(184, 134, 212, 144, 0);
      o += corpo(214, 110, 372, 68, '#e7f5ea', 8) + ok(234, 144);
      o += t(252, 130, 'Chave de Recuperação (48 dígitos)', 'b2');
      o += r(252, 137, 320, 18, '#23263a', 4, 1) + t(412, 150, '418293-774012-559301-884210-193847-662019-...', 'mini claro', 'middle');
      o += t(252, 169, 'Salva antes no Active Directory / Entra ID ou Conta Microsoft', 'mini');
      // Barra amarela de aviso
      o += r(14, 192, 572, 28, '#fff3c9', 6, 1.6) + t(300, 210, 'Suspenda o BitLocker antes de atualizar BIOS ou trocar placa-mãe', 'm', 'middle');
      return svg(600, 232, o);
    } },
  smbMapeamento: { legenda: 'A pasta mapeada (como F:) viaja pela rede interna na porta TCP 445 (SMB) até o servidor de arquivos, onde as duas trancas (Compartilhamento e NTFS) são conferidas juntas.',
    svg: () => {
      let o = t(300, 18, 'PASTA DE REDE (SMB): DO PC DO SETOR AO SERVIDOR', 'm', 'middle');
      // Esquerda: PC do setor
      o += corpo(14, 36, 156, 110, '#e8f0fb', 8) + t(92, 56, 'PC do setor', 'b2', 'middle');
      o += r(26, 66, 132, 34, '#fffdf8', 5, 1.3) + t(92, 81, 'Unidade F:\\ mapeada', 'b2', 'middle') + t(92, 95, 'aparece como HD extra', 'mini', 'middle');
      o += t(92, 120, 'net use F: ...', 'mini', 'middle') + t(92, 134, 'ou via GPO no login', 'mini', 'middle');
      // Meio: Rede interna
      o += seta(172, 91, 202, 91, 0);
      o += corpo(204, 46, 164, 90, '#efedfb', 8) + t(286, 67, 'Rede interna / VPN', 'b2', 'middle');
      o += r(218, 76, 136, 24, '#23263a', 5, 1.2) + t(286, 92, 'Porta TCP 445 · SMB', 'mini claro', 'middle');
      o += t(286, 120, 'Nunca abrir na internet', 'mini', 'middle');
      // Direita: Servidor
      o += seta(370, 91, 400, 91, 0);
      o += corpo(402, 36, 184, 110, '#e7f5ea', 8) + t(494, 56, 'Servidor de Arquivos', 'b2', 'middle');
      o += r(414, 65, 160, 24, '#23263a', 5, 1.2) + t(494, 81, '\\\\SRV-ARQ01\\Financeiro', 'mini claro', 'middle');
      o += t(494, 106, '2 trancas conferidas juntas:', 'mini', 'middle');
      o += r(414, 114, 74, 22, '#fff3c9', 4, 1.2) + t(451, 129, 'Share (SMB)', 'mini', 'middle');
      o += t(494, 129, '+', 'b2', 'middle');
      o += r(502, 114, 72, 22, '#fff3c9', 4, 1.2) + t(538, 129, 'NTFS', 'mini', 'middle');
      // Barra inferior
      o += r(14, 162, 572, 46, '#f8f4ea', 6, 1.4);
      o += t(300, 181, 'Compartilhamento + NTFS trabalham juntos: pela rede vence sempre a mais restritiva', 'm', 'middle');
      o += t(300, 198, 'Use grupos do AD · entrou em grupo novo? Faça logoff e logon para atualizar o token', 'mini', 'middle');
      return svg(600, 220, o);
    } },
  gpoEscopo: { legenda: 'As GPOs aplicam na ordem LSDOU (Local, Site, Domínio, OU): em caso de conflito, a OU mais próxima vence. Use gpupdate /force para puxar na hora e gpresult /r para conferir o que aplicou.',
    svg: () => {
      let o = t(300, 18, 'ORDEM LSDOU DAS GPOs: A ÚLTIMA QUE APLICA VENCE', 'm', 'middle');
      const etapas = [
        ['#f8f4ea', '#23263a', 'L', 'Local', 'Política local', 'do próprio PC', '1º a aplicar'],
        ['#e8f0fb', '#23263a', 'S', 'Site', 'Filial ou prédio', 'na rede AD', '2º a aplicar'],
        ['#efedfb', '#23263a', 'D', 'Domínio', 'empresa.local', 'vale para todos', '3º a aplicar'],
        ['#e7f5ea', VERDE, 'OU', 'Mais próxima', 'ex.: OU Financeiro', 'ou sub-OU do setor', '4º: VENCE'],
      ];
      etapas.forEach(([cor, badge, sig, tit, l1, l2, rod], i) => {
        const x = 14 + i * 148, w = i === 3 ? 128 : 126, cx = x + w / 2;
        o += corpo(x, 36, w, 88, cor, 8);
        o += r(x + 10, 44, sig.length > 1 ? 26 : 22, 20, badge, 4, 1) + t(x + 10 + (sig.length > 1 ? 13 : 11), 58, sig, 'mini claro', 'middle');
        o += t(x + (sig.length > 1 ? 82 : 76), 58, tit, 'b2', 'middle');
        o += t(cx, 82, l1, 'mini', 'middle') + t(cx, 96, l2, 'mini', 'middle') + t(cx, 114, rod, 'mini', 'middle');
        if (i < 3) o += seta(x + w + 2, 80, x + w + 20, 80, 0);
      });
      // Barra inferior: gpupdate /force e gpresult /r
      o += corpo(14, 140, 278, 74, '#f8f4ea', 8);
      o += r(26, 150, 254, 24, '#23263a', 5, 1.2) + t(153, 166, 'gpupdate /force', 'b2 claro', 'middle');
      o += t(153, 190, 'Puxa as GPOs do servidor na hora', 'mini', 'middle') + t(153, 204, '(sem esperar o ciclo automático de 90 min)', 'mini', 'middle');
      o += corpo(308, 140, 278, 74, '#f8f4ea', 8);
      o += r(320, 150, 254, 24, '#23263a', 5, 1.2) + t(447, 166, 'gpresult /r', 'b2 claro', 'middle');
      o += t(447, 190, 'Mostra quais GPOs realmente aplicaram', 'mini', 'middle') + t(447, 204, '(como Admin para ver GPO de Computador)', 'mini', 'middle');
      return svg(600, 226, o);
    } },
  modeloOsi7: { legenda: 'As 7 camadas do Modelo OSI organizam como os dados viajam pela rede. No dia a dia, você diagnostica de baixo para cima: primeiro cabo e switch (1-2), depois IP e ping (3), e por fim porta, DNS e aplicativo (4-7).',
    svg: () => {
      let o = t(300, 18, 'MODELO OSI: AS 7 CAMADAS E COMO DIAGNOSTICAR DE BAIXO PARA CIMA', 'm', 'middle');
      const camadas = [
        ['7', 'Aplicação', 'HTTP, HTTPS, DNS, SSH, SMTP', '#efedfb', ROXO],
        ['6', 'Apresentação', 'TLS (cadeado), UTF-8, JSON', '#efedfb', ROXO],
        ['5', 'Sessão', 'Conexão ativa e controle', '#efedfb', ROXO],
        ['4', 'Transporte', 'TCP, UDP e portas (443, 22)', '#efedfb', ROXO],
        ['3', 'Rede', 'Endereço IP e roteador', '#e8f0fb', AZ],
        ['2', 'Enlace', 'Endereço MAC e switch', '#e7f5ea', VERDE],
        ['1', 'Física', 'Cabo UTP, fibra, sinal Wi-Fi', '#e7f5ea', VERDE],
      ];
      camadas.forEach(([num, nome, ex, cor, badge], i) => {
        const y = 32 + i * 35;
        o += corpo(14, y, 356, 30, cor, 6);
        o += r(20, y + 5, 22, 20, badge, 4, 1) + t(31, y + 19, num, 'mini claro', 'middle');
        o += t(50, y + 19, nome, 'b2');
        o += t(164, y + 19, ex, 'mini');
      });
      // Chaves práticas de diagnóstico na direita
      o += p('M376 37 H384 V162 H376', 'none', ROXO, 2) + l(384, 99, 394, 99, ROXO, 2);
      o += corpo(396, 56, 190, 86, '#efedfb', 7);
      o += t(491, 78, 'Camadas 4-7', 'b2', 'middle');
      o += t(491, 98, 'Porta, firewall, DNS e site', 'mini', 'middle');
      o += t(491, 114, 'Ex.: nslookup, curl, porta TCP', 'mini', 'middle');
      o += t(491, 130, 'Site fora ou porta barrada', 'mini', 'middle');

      o += l(376, 187, 394, 187, AZ, 2);
      o += corpo(396, 158, 190, 52, '#e8f0fb', 7);
      o += t(491, 179, 'Camada 3: IP e ping', 'b2', 'middle');
      o += t(491, 197, 'ipconfig, gateway e ping IP', 'mini', 'middle');

      o += p('M376 212 H384 V267 H376', 'none', VERDE, 2) + l(384, 240, 394, 240, VERDE, 2);
      o += corpo(396, 220, 190, 56, '#e7f5ea', 7);
      o += t(491, 241, 'Camadas 1-2: cabo/switch', 'b2', 'middle');
      o += t(491, 259, 'LED da porta, Wi-Fi e MAC', 'mini', 'middle');

      // Barra inferior
      o += r(14, 286, 572, 26, '#f8f4ea', 6, 1.4);
      o += t(300, 303, 'Diagnóstico prático: suba de baixo para cima (cabo, switch, IP, porta, app)', 'm', 'middle');
      return svg(600, 322, o);
    } },
  tcpVsUdp: { legenda: 'O TCP negocia a conexão (SYN, SYN-ACK, ACK) e garante que cada pacote chegue na ordem certa. O UDP manda direto sem esperar confirmação para manter a latência mínima.',
    svg: () => {
      let o = t(300, 18, 'TCP VS UDP: ENTREGA GARANTIDA OU VELOCIDADE MÁXIMA', 'm', 'middle');
      // Esquerda: TCP
      o += corpo(14, 32, 278, 232, '#e8f0fb', 8);
      o += r(24, 42, 258, 26, AZ, 5, 1.2) + t(153, 59, 'TCP · Carta registrada', 'b2 claro', 'middle');
      o += t(153, 82, 'Abre conexão (3-way handshake)', 'mini', 'middle');
      o += r(26, 92, 52, 70, '#fffdf8', 5, 1.4) + t(52, 131, 'Cliente', 'mini', 'middle');
      o += r(228, 92, 52, 70, '#fffdf8', 5, 1.4) + t(254, 131, 'Servidor', 'mini', 'middle');
      o += l(82, 108, 220, 108, AZ, 2) + p('M214 104 L222 108 L214 112', 'none', AZ, 2) + t(153, 103, '1. SYN (posso falar?)', 'mini', 'middle');
      o += l(222, 130, 84, 130, VERDE, 2) + p('M90 126 L82 130 L90 134', 'none', VERDE, 2) + t(153, 125, '2. SYN-ACK (pode sim)', 'mini', 'middle');
      o += l(82, 152, 220, 152, AZ, 2) + p('M214 148 L222 152 L214 156', 'none', AZ, 2) + t(153, 147, '3. ACK (conectado!)', 'mini', 'middle');
      o += r(26, 174, 254, 80, '#fffdf8', 5, 1.2);
      o += ok(42, 193) + t(56, 196, 'Confirma e reenvia pacote perdido', 'mini');
      o += ok(42, 212) + t(56, 215, 'Entrega tudo na ordem certa', 'mini');
      o += r(34, 226, 238, 22, '#efedfb', 4, 1) + t(153, 241, 'HTTP/HTTPS · SSH · E-mail · Banco de dados', 'mini', 'middle');

      // Direita: UDP
      o += corpo(308, 32, 278, 232, '#fff3c9', 8);
      o += r(318, 42, 258, 26, LAR, 5, 1.2) + t(447, 59, 'UDP · Rádio ao vivo', 'b2 claro', 'middle');
      o += t(447, 82, 'Envia direto, sem esperar resposta', 'mini', 'middle');
      o += r(320, 92, 52, 70, '#fffdf8', 5, 1.4) + t(346, 131, 'Origem', 'mini', 'middle');
      o += r(522, 92, 52, 70, '#fffdf8', 5, 1.4) + t(548, 131, 'Destino', 'mini', 'middle');
      o += l(376, 108, 514, 108, LAR, 2) + p('M508 104 L516 108 L508 112', 'none', LAR, 2) + t(447, 103, 'Pacote 1', 'mini', 'middle');
      o += l(376, 130, 466, 130, VERM, 2) + xis(476, 130, 5) + t(447, 125, 'Pacote 2 (caiu)', 'mini', 'middle');
      o += l(376, 152, 514, 152, LAR, 2) + p('M508 148 L516 152 L508 156', 'none', LAR, 2) + t(447, 147, 'Pacote 3', 'mini', 'middle');
      o += r(320, 174, 254, 80, '#fffdf8', 5, 1.2);
      o += ok(336, 193) + t(350, 196, 'Latência mínima, sem handshake', 'mini');
      o += ok(336, 212) + t(350, 215, 'Não trava esperando pacote perdido', 'mini');
      o += r(328, 226, 238, 22, '#f8f4ea', 4, 1) + t(447, 241, 'Jogos · Vídeo chamada · Streaming · DNS', 'mini', 'middle');
      return svg(600, 276, o);
    } },
  webFluxo: { legenda: 'Do Enter até a tela: DNS descobre o IP, TCP e TLS abrem o túnel HTTPS com cadeado, o servidor processa o pedido no backend/banco e devolve HTML, CSS, JS ou JSON para o navegador desenhar.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', RED = '#dc2626';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 30, 'DO ENTER NO NAVEGADOR ATÉ A PÁGINA NA TELA (5 ETAPAS)', 'b2', 'middle');
      const etapas = [
        { x: 24, n: '1', cor: IND, fundo: '#eef2ff', tit: 'Navegador', l1: 'Usuário digita', l2: 'erp.empresa.com', erro: 'URL errada' },
        { x: 188, n: '2', cor: TEAL, fundo: '#ecfdf5', tit: 'DNS', l1: 'Traduz nome', l2: 'em IP 200.10.2.5', erro: 'NAME_NOT_RESOLVED' },
        { x: 352, n: '3', cor: AMB, fundo: '#fffbeb', tit: 'TCP + TLS', l1: 'Porta 443 +', l2: 'Cadeado HTTPS', erro: 'TIMED_OUT / CERT' },
        { x: 516, n: '4', cor: IND, fundo: '#eef2ff', tit: 'Servidor', l1: 'Backend + API', l2: 'Consulta banco', erro: 'Erro 500 / 502' },
        { x: 680, n: '5', cor: TEAL, fundo: '#ecfdf5', tit: 'Renderização', l1: 'HTML, CSS, JS', l2: 'e JSON na tela', erro: 'Erro no Console' },
      ];
      etapas.forEach((e, i) => {
        o += sombra(e.x, 50, 146, 152, 8);
        o += `<rect x="${e.x}" y="50" width="146" height="152" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
        o += `<rect x="${e.x}" y="50" width="146" height="32" rx="8" fill="${e.cor}" stroke="${BORDA}" stroke-width="1.6"/>`;
        o += `<rect x="${e.x + 1}" y="72" width="144" height="10" fill="${e.cor}"/>`;
        o += `<circle cx="${e.x + 20}" cy="66" r="10" fill="#ffffff"/>`;
        o += `<text x="${e.x + 20}" y="70" class="mini" text-anchor="middle" fill="${BORDA}">${e.n}</text>`;
        o += t(e.x + 38, 70, e.tit, 'b2 claro');
        o += `<rect x="${e.x + 10}" y="94" width="126" height="46" rx="5" fill="${e.fundo}" stroke="${e.cor}" stroke-width="1"/>`;
        o += t(e.x + 73, 113, e.l1, 'mini', 'middle');
        o += t(e.x + 73, 130, e.l2, 'mini', 'middle');
        o += `<rect x="${e.x + 10}" y="152" width="126" height="38" rx="5" fill="#fef2f2" stroke="${RED}" stroke-width="1"/>`;
        o += t(e.x + 73, 168, 'Se falhar aqui:', 'mini', 'middle');
        o += t(e.x + 73, 183, e.erro, 'mini', 'middle');
        if (i < etapas.length - 1) {
          const sx = e.x + 148;
          o += l(sx, 124, sx + 14, 124, BORDA, 2.2) + p(`M${sx + 9} 119 L${sx + 16} 124 L${sx + 9} 129`, 'none', BORDA, 2.2);
        }
      });
      // Faixas inferiores: Frontend vs Backend
      o += `<rect x="24" y="222" width="396" height="74" rx="8" fill="#eef2ff" stroke="${IND}" stroke-width="1.6"/>`;
      o += t(40, 245, 'LADO DO CLIENTE (FRONTEND)', 'b2');
      o += t(40, 265, 'Roda no navegador do usuário (Chrome, Edge, celular).', 'mini');
      o += t(40, 282, 'Desenha telas, envia pedidos HTTP e mostra resultados.', 'mini');

      o += `<rect x="440" y="222" width="396" height="74" rx="8" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.6"/>`;
      o += t(456, 245, 'LADO DO SERVIDOR (BACKEND + BANCO)', 'b2');
      o += t(456, 265, 'Roda no servidor ou nuvem. Valida login e permissões.', 'mini');
      o += t(456, 282, 'Processa regras de negócio, consulta SQL e devolve JSON.', 'mini');
      return svg(860, 320, o);
    } },
  httpStatusMapa: { legenda: 'Os códigos de status HTTP dividem o diagnóstico em 4 famílias: 2xx (sucesso), 3xx (redirecionamento), 4xx (erro no pedido, URL ou permissão) e 5xx (falha no servidor ou serviço de trás).',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', RED = '#dc2626';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 30, 'MAPA RÁPIDO DOS CÓDIGOS DE STATUS HTTP', 'b2', 'middle');
      const cols = [
        { x: 24, cor: TEAL, fundo: '#ecfdf5', fam: '2xx · Sucesso', sub: 'Pedido atendido', itens: [['200 OK', 'Resposta normal'], ['201 Created', 'Registro criado'], ['204 No Content', 'OK sem corpo']], quem: 'Servidor respondeu bem' },
        { x: 230, cor: IND, fundo: '#eef2ff', fam: '3xx · Redireciona', sub: 'Mudou de endereço', itens: [['301 Moved', 'Mudança definitiva'], ['302 Found', 'Desvio temporário'], ['304 Not Modified', 'Usa cópia em cache']], quem: 'Navegador segue a rota' },
        { x: 436, cor: AMB, fundo: '#fffbeb', fam: '4xx · Erro no pedido', sub: 'URL, login ou perfil', itens: [['400 Bad Request', 'JSON/campo inválido'], ['401 Unauthorized', 'Falta login / token'], ['403 Forbidden', 'Sem permissão'], ['404 Not Found', 'Rota não existe']], quem: 'Olhe URL, login e perfil' },
        { x: 642, cor: RED, fundo: '#fef2f2', fam: '5xx · Erro no servidor', sub: 'Backend ou infra caiu', itens: [['500 Internal', 'Código/SQL quebrou'], ['502 Bad Gateway', 'App atrás do proxy caiu'], ['503 Unavailable', 'Fora ou sobrecarregado']], quem: 'Olhe logs e serviços' },
      ];
      cols.forEach((col) => {
        o += sombra(col.x, 48, 194, 248, 8);
        o += `<rect x="${col.x}" y="48" width="194" height="248" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
        o += `<rect x="${col.x}" y="48" width="194" height="44" rx="8" fill="${col.cor}" stroke="${BORDA}" stroke-width="1.6"/>`;
        o += `<rect x="${col.x + 1}" y="80" width="192" height="12" fill="${col.cor}"/>`;
        o += t(col.x + 97, 68, col.fam, 'b2 claro', 'middle');
        o += t(col.x + 97, 84, col.sub, 'mini claro', 'middle');
        col.itens.forEach(([cod, desc], idx) => {
          const y = 104 + idx * 36;
          o += `<rect x="${col.x + 10}" y="${y}" width="174" height="30" rx="5" fill="${col.fundo}" stroke="${col.cor}" stroke-width="1"/>`;
          o += t(col.x + 18, y + 13, cod, 'b2');
          o += t(col.x + 18, y + 25, desc, 'mini');
        });
        o += `<rect x="${col.x + 10}" y="256" width="174" height="28" rx="5" fill="#f8f4ea" stroke="${BORDA}" stroke-width="1"/>`;
        o += t(col.x + 97, 274, col.quem, 'mini', 'middle');
      });
      return svg(860, 320, o);
    } },
  sqlTabelasJoin: { legenda: 'Em bancos relacionais, cada tabela guarda um assunto com sua chave primária (PK). A chave estrangeira (FK) liga um pedido ao cliente certo para o JOIN cruzar os dados sem duplicar cadastros.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 30, 'TABELAS RELACIONAIS: CHAVE PRIMÁRIA (PK), ESTRANGEIRA (FK) E JOIN', 'b2', 'middle');

      // Tabela clientes (esquerda)
      o += sombra(28, 48, 340, 146, 8);
      o += `<rect x="28" y="48" width="340" height="146" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="28" y="48" width="340" height="30" rx="8" fill="${IND}" stroke="${BORDA}" stroke-width="1.6"/>`;
      o += `<rect x="29" y="68" width="338" height="10" fill="${IND}"/>`;
      o += t(44, 68, 'Tabela: clientes', 'b2 claro');
      o += `<rect x="38" y="86" width="320" height="24" rx="4" fill="#eef2ff"/>`;
      o += t(50, 102, 'id (PK)', 'b2') + t(130, 102, 'nome', 'b2') + t(246, 102, 'ativo', 'b2');
      o += `<rect x="38" y="114" width="320" height="22" rx="3" fill="#fffbeb" stroke="${AMB}" stroke-width="1.2"/>`;
      o += t(50, 129, '10', 'b2') + t(130, 129, 'Ana Silva', 'mini') + t(246, 129, '1 (sim)', 'mini');
      o += t(50, 155, '11', 'b2') + t(130, 155, 'Carlos Lima', 'mini') + t(246, 155, '1 (sim)', 'mini');
      o += t(50, 179, '12', 'b2') + t(130, 179, 'Loja Sul', 'mini') + t(246, 179, '0 (não)', 'mini');

      // Tabela pedidos (direita)
      o += sombra(492, 48, 340, 146, 8);
      o += `<rect x="492" y="48" width="340" height="146" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="492" y="48" width="340" height="30" rx="8" fill="${TEAL}" stroke="${BORDA}" stroke-width="1.6"/>`;
      o += `<rect x="493" y="68" width="338" height="10" fill="${TEAL}"/>`;
      o += t(508, 68, 'Tabela: pedidos', 'b2 claro');
      o += `<rect x="502" y="86" width="320" height="24" rx="4" fill="#ecfdf5"/>`;
      o += t(514, 102, 'id (PK)', 'b2') + t(590, 102, 'cliente_id (FK)', 'b2') + t(728, 102, 'valor', 'b2');
      o += `<rect x="502" y="114" width="320" height="22" rx="3" fill="#fffbeb" stroke="${AMB}" stroke-width="1.2"/>`;
      o += t(514, 129, '501', 'b2') + t(614, 129, '10', 'b2') + t(728, 129, 'R$ 890,00', 'mini');
      o += t(514, 155, '502', 'b2') + t(614, 155, '11', 'b2') + t(728, 155, 'R$ 240,00', 'mini');
      o += `<rect x="502" y="164" width="320" height="22" rx="3" fill="#fffbeb" stroke="${AMB}" stroke-width="1.2"/>`;
      o += t(514, 179, '503', 'b2') + t(614, 179, '10', 'b2') + t(728, 179, 'R$ 610,00', 'mini');

      // Conexão PK -> FK (JOIN)
      o += p('M368 125 C418 125, 442 125, 490 125', 'none', AMB, 2.6);
      o += p('M482 119 L492 125 L482 131', 'none', AMB, 2.4);
      o += p('M368 125 C425 125, 435 175, 490 175', 'none', AMB, 2.2);
      o += p('M482 169 L492 175 L482 181', 'none', AMB, 2.2);
      o += `<rect x="388" y="88" width="84" height="24" rx="12" fill="${AMB}" stroke="${BORDA}" stroke-width="1.2"/>`;
      o += t(430, 104, 'JOIN ON', 'mini claro', 'middle');

      // Resultado combinado embaixo
      o += `<rect x="28" y="212" width="804" height="86" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.6"/>`;
      o += `<rect x="28" y="212" width="804" height="28" rx="8" fill="#1e1b2e"/>`;
      o += `<rect x="29" y="230" width="802" height="10" fill="#1e1b2e"/>`;
      o += t(44, 231, 'SELECT c.nome, p.id AS pedido, p.valor FROM pedidos p JOIN clientes c ON c.id = p.cliente_id WHERE c.id = 10;', 'mini claro');
      o += `<rect x="44" y="248" width="366" height="38" rx="5" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1"/>`;
      o += t(58, 265, 'Ana Silva  |  pedido 501  |  R$ 890,00', 'mini');
      o += t(58, 280, 'Ana Silva  |  pedido 503  |  R$ 610,00', 'mini');
      o += `<rect x="428" y="248" width="388" height="38" rx="5" fill="#eef2ff" stroke="${IND}" stroke-width="1"/>`;
      o += t(442, 265, 'Sem repetir o cadastro da Ana em cada pedido:', 'b2');
      o += t(442, 280, 'O banco cruza clientes.id = pedidos.cliente_id na hora.', 'mini');
      return svg(860, 320, o);
    } },
  devtoolsNetwork: { legenda: 'Na aba Network (F12), cada chamada do site aparece com o código HTTP, o tempo de resposta e o corpo da resposta, permitindo separar erro de permissão, rota errada e falha no servidor.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', RED = '#dc2626';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += sombra(20, 20, 820, 278, 8);
      o += `<rect x="20" y="20" width="820" height="278" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      // Topo do DevTools
      o += `<rect x="20" y="20" width="820" height="34" rx="8" fill="#1e1b2e"/>`;
      o += `<rect x="21" y="44" width="818" height="10" fill="#1e1b2e"/>`;
      o += c(38, 37, 5, '#ef4444', 0) + c(54, 37, 5, '#f59e0b', 0) + c(70, 37, 5, '#22c55e', 0);
      o += t(96, 41, 'Elements', 'mini claro') + t(164, 41, 'Console', 'mini claro');
      o += `<rect x="220" y="25" width="76" height="29" rx="4" fill="#ffffff"/>`;
      o += t(258, 43, 'Network', 'b2', 'middle');
      o += t(312, 41, 'Application', 'mini claro');
      o += `<rect x="690" y="28" width="136" height="18" rx="4" fill="${IND}"/>`;
      o += t(758, 40, 'Filtro: Fetch/XHR', 'mini claro', 'middle');

      // Cabeçalho da tabela esquerda
      o += `<rect x="30" y="64" width="494" height="24" rx="4" fill="#f3f0e6"/>`;
      o += t(42, 80, 'Name (rota)', 'b2') + t(258, 80, 'Method', 'b2') + t(332, 80, 'Status', 'b2') + t(434, 80, 'Time', 'b2');

      const linhas = [
        { rota: '/api/login', met: 'POST', st: '200 OK', tm: '140 ms', cor: TEAL, bg: '#ecfdf5', sel: false },
        { rota: '/api/pedidos', met: 'GET', st: '500 Error', tm: '4.2 s', cor: RED, bg: '#fef2f2', sel: true },
        { rota: '/api/admin/users', met: 'GET', st: '403 Forbidden', tm: '65 ms', cor: AMB, bg: '#fffbeb', sel: false },
        { rota: '/api/cliente/999', met: 'GET', st: '404 Not Found', tm: '52 ms', cor: AMB, bg: '#fffbeb', sel: false },
      ];
      linhas.forEach((ln, i) => {
        const y = 96 + i * 44;
        o += `<rect x="30" y="${y}" width="494" height="36" rx="5" fill="${ln.sel ? '#fee2e2' : '#ffffff'}" stroke="${ln.sel ? RED : '#d9d4c7'}" stroke-width="${ln.sel ? 1.8 : 1.1}"/>`;
        o += t(42, y + 22, ln.rota, 'b2');
        o += t(258, y + 22, ln.met, 'mini');
        o += `<rect x="326" y="${y + 8}" width="94" height="20" rx="4" fill="${ln.bg}" stroke="${ln.cor}" stroke-width="1"/>`;
        o += t(373, y + 22, ln.st, 'mini', 'middle');
        o += t(434, y + 22, ln.tm, 'mini');
      });

      // Painel lateral de detalhes (direita)
      o += `<rect x="538" y="64" width="290" height="222" rx="6" fill="#fcfaf5" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="538" y="64" width="290" height="26" rx="6" fill="#eef2ff"/>`;
      o += t(550, 81, 'Headers', 'mini') + t(610, 81, 'Payload', 'mini') + t(674, 81, 'Response (ativa)', 'b2');
      o += t(550, 110, 'Rota selecionada: GET /api/pedidos', 'b2');
      o += t(550, 128, 'Status: 500 Internal Server Error', 'mini');
      o += `<rect x="548" y="140" width="270" height="78" rx="5" fill="#1e1b2e"/>`;
      o += t(558, 158, '{', 'mini claro');
      o += t(568, 174, '"erro": "Falha ao conectar', 'mini claro');
      o += t(578, 189, 'no banco PostgreSQL",', 'mini claro');
      o += t(568, 205, '"codigo": "DB_TIMEOUT"', 'mini claro');
      o += t(558, 216, '}', 'mini claro');
      o += `<rect x="548" y="228" width="270" height="48" rx="5" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1"/>`;
      o += t(558, 247, 'Diagnóstico imediato:', 'b2');
      o += t(558, 264, 'Não é o PC do usuário: o backend caiu no SQL.', 'mini');
      return svg(860, 320, o);
    } },
  dbChavesRelacionamentos: { legenda: 'Cada tabela tem sua chave primária (PK) única. A chave estrangeira (FK) liga um cliente a vários pedidos (1:N) e conecta produtos, evitando duplicar cadastros e impedindo dados órfãos.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 30, 'CHAVES E RELACIONAMENTOS: PK, FK, 1:N E TABELAS CONECTADAS', 'b2', 'middle');

      // Tabela clientes (esquerda)
      o += sombra(24, 48, 224, 180, 8);
      o += `<rect x="24" y="48" width="224" height="180" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="24" y="48" width="224" height="28" rx="8" fill="${IND}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += `<rect x="25" y="66" width="222" height="10" fill="${IND}"/>`;
      o += t(38, 67, 'clientes', 'b2 claro');
      o += `<rect x="34" y="84" width="204" height="22" rx="4" fill="#eef2ff"/>`;
      o += t(42, 99, 'id (PK)', 'b2') + t(110, 99, 'nome', 'b2');
      o += `<rect x="34" y="112" width="204" height="24" rx="4" fill="#fffbeb" stroke="${AMB}" stroke-width="1.2"/>`;
      o += t(44, 128, '10', 'b2') + t(110, 128, 'Ana Silva', 'mini');
      o += t(44, 156, '11', 'b2') + t(110, 156, 'Carlos Lima', 'mini');
      o += t(44, 182, '12', 'b2') + t(110, 182, 'Loja Sul', 'mini');
      o += t(36, 214, 'PK nunca repete nem fica vazia', 'mini');

      // Tabela pedidos (centro)
      o += sombra(308, 48, 244, 180, 8);
      o += `<rect x="308" y="48" width="244" height="180" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="308" y="48" width="244" height="28" rx="8" fill="${TEAL}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += `<rect x="309" y="66" width="242" height="10" fill="${TEAL}"/>`;
      o += t(322, 67, 'pedidos', 'b2 claro');
      o += `<rect x="318" y="84" width="224" height="22" rx="4" fill="#ecfdf5"/>`;
      o += t(324, 99, 'id (PK)', 'mini') + t(378, 99, 'cliente_id', 'mini') + t(454, 99, 'produto_id', 'mini');
      o += `<rect x="318" y="112" width="224" height="24" rx="4" fill="#fffbeb" stroke="${AMB}" stroke-width="1.2"/>`;
      o += t(328, 128, '501', 'b2') + t(394, 128, '10 (FK)', 'b2') + t(468, 128, '7 (FK)', 'b2');
      o += `<rect x="318" y="140" width="224" height="24" rx="4" fill="#fffbeb" stroke="${AMB}" stroke-width="1.2"/>`;
      o += t(328, 156, '502', 'b2') + t(394, 156, '10 (FK)', 'b2') + t(468, 156, '8 (FK)', 'b2');
      o += t(328, 184, '503', 'b2') + t(394, 184, '11 (FK)', 'mini') + t(468, 184, '7 (FK)', 'mini');
      o += t(320, 214, 'FK aponta para PK existente', 'mini');

      // Tabela produtos (direita)
      o += sombra(612, 48, 224, 180, 8);
      o += `<rect x="612" y="48" width="224" height="180" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="612" y="48" width="224" height="28" rx="8" fill="${ROX2}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += `<rect x="613" y="66" width="222" height="10" fill="${ROX2}"/>`;
      o += t(626, 67, 'produtos', 'b2 claro');
      o += `<rect x="622" y="84" width="204" height="22" rx="4" fill="#f5f3ff"/>`;
      o += t(630, 99, 'id (PK)', 'b2') + t(700, 99, 'nome', 'b2');
      o += `<rect x="622" y="112" width="204" height="24" rx="4" fill="#f5f3ff" stroke="${ROX2}" stroke-width="1.2"/>`;
      o += t(632, 128, '7', 'b2') + t(700, 128, 'SSD NVMe 1TB', 'mini');
      o += `<rect x="622" y="140" width="204" height="24" rx="4" fill="#f5f3ff" stroke="${ROX2}" stroke-width="1.2"/>`;
      o += t(632, 156, '8', 'b2') + t(700, 156, 'Monitor 24"', 'mini');
      o += t(632, 184, '9', 'b2') + t(700, 184, 'Teclado USB', 'mini');
      o += t(624, 214, 'Um cadastro central de itens', 'mini');

      // Ligações 1:N esquerda -> centro
      o += p('M248 124 C272 124, 282 124, 306 124', 'none', AMB, 2.4);
      o += p('M298 119 L307 124 L298 129', 'none', AMB, 2.2);
      o += p('M248 124 C276 124, 280 152, 306 152', 'none', AMB, 2.2);
      o += p('M298 147 L307 152 L298 157', 'none', AMB, 2.2);
      o += `<rect x="256" y="84" width="44" height="22" rx="11" fill="${AMB}" stroke="${BORDA}" stroke-width="1.1"/>`;
      o += t(278, 99, '1 : N', 'mini claro', 'middle');

      // Ligações 1:N direita -> centro
      o += p('M612 124 C588 124, 578 124, 554 124', 'none', ROX2, 2.4);
      o += p('M562 119 L553 124 L562 129', 'none', ROX2, 2.2);
      o += p('M612 152 C588 152, 578 152, 554 152', 'none', ROX2, 2.2);
      o += p('M562 147 L553 152 L562 157', 'none', ROX2, 2.2);
      o += `<rect x="560" y="84" width="44" height="22" rx="11" fill="${ROX2}" stroke="${BORDA}" stroke-width="1.1"/>`;
      o += t(582, 99, '1 : N', 'mini claro', 'middle');

      // Barra resumo inferior
      o += `<rect x="24" y="246" width="812" height="52" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="36" y="256" width="248" height="32" rx="5" fill="#eef2ff" stroke="${IND}" stroke-width="1"/>`;
      o += t(46, 276, '1:N = 1 cliente tem vários pedidos', 'mini');
      o += `<rect x="296" y="256" width="268" height="32" rx="5" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1"/>`;
      o += t(306, 276, 'N:N = tabela itens_pedido liga os dois', 'mini');
      o += `<rect x="576" y="256" width="248" height="32" rx="5" fill="#fffbeb" stroke="${AMB}" stroke-width="1"/>`;
      o += t(586, 276, 'FK impede apagar cliente com pedido', 'mini');
      return svg(860, 320, o);
    } },
  dbRelacionalNosql: { legenda: 'Bancos relacionais organizam dados em tabelas rígidas com SQL e chaves. Bancos NoSQL guardam documentos JSON (MongoDB) ou pares chave-valor em memória RAM (Redis) para flexibilidade e velocidade.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 30, 'BANCO RELACIONAL (SQL) VS NOSQL NA PRÁTICA', 'b2', 'middle');

      // Painel Esquerdo: Relacional (SQL)
      o += sombra(24, 46, 396, 252, 8);
      o += `<rect x="24" y="46" width="396" height="252" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="24" y="46" width="396" height="32" rx="8" fill="${IND}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += `<rect x="25" y="68" width="394" height="10" fill="${IND}"/>`;
      o += t(40, 67, 'Relacional (SQL) · Tabelas + Chaves', 'b2 claro');

      // Mini tabela clientes
      o += `<rect x="40" y="92" width="364" height="92" rx="6" fill="#f8fafc" stroke="${IND}" stroke-width="1.2"/>`;
      o += `<rect x="40" y="92" width="364" height="24" rx="6" fill="#eef2ff"/>`;
      o += t(54, 108, 'id (PK)', 'b2') + t(130, 108, 'nome', 'b2') + t(258, 108, 'saldo', 'b2') + t(342, 108, 'ativo', 'b2');
      o += l(40, 138, 404, 138, '#d9d4c7', 1);
      o += t(54, 132, '10', 'mini') + t(130, 132, 'Ana Silva', 'mini') + t(258, 132, '1250.00', 'mini') + t(342, 132, 'true', 'mini');
      o += l(40, 160, 404, 160, '#d9d4c7', 1);
      o += t(54, 154, '11', 'mini') + t(130, 154, 'Carlos Lima', 'mini') + t(258, 154, '840.50', 'mini') + t(342, 154, 'true', 'mini');
      o += t(54, 176, '12', 'mini') + t(130, 176, 'Loja Sul', 'mini') + t(258, 176, '0.00', 'mini') + t(342, 176, 'false', 'mini');

      // Badges SQL
      const sqls = [['PostgreSQL', 40], ['MySQL', 136], ['SQL Server', 206], ['SQLite', 302]];
      sqls.forEach(([nm, x]) => {
        const w = nm.length * 7.2 + 18;
        o += `<rect x="${x}" y="198" width="${w}" height="22" rx="11" fill="#eef2ff" stroke="${IND}" stroke-width="1"/>`;
        o += t(x + w / 2, 213, nm, 'mini', 'middle');
      });
      o += `<rect x="40" y="232" width="364" height="52" rx="6" fill="#f3f0e6"/>`;
      o += t(52, 252, 'Quando escolher: ERP, financeiro, notas fiscais e', 'mini');
      o += t(52, 270, 'relatórios com JOIN e transações ACID rigorosas.', 'mini');

      // Painel Direito: NoSQL
      o += sombra(440, 46, 396, 252, 8);
      o += `<rect x="440" y="46" width="396" height="252" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="440" y="46" width="396" height="32" rx="8" fill="${TEAL}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += `<rect x="441" y="68" width="394" height="10" fill="${TEAL}"/>`;
      o += t(456, 67, 'NoSQL · Documentos JSON e Cache', 'b2 claro');

      // MongoDB sub-card
      o += `<rect x="456" y="92" width="364" height="78" rx="6" fill="#1e1b2e"/>`;
      o += t(468, 110, 'MongoDB (documento flexível)', 'b2 claro');
      o += t(468, 128, '{ "id": 10, "nome": "Ana",', 'mini claro');
      o += t(478, 144, '"perfis": ["vip", "b2b"], "extra": true }', 'mini claro');
      o += t(468, 161, 'Cada registro pode ter campos diferentes', 'mini claro');

      // Redis sub-card
      o += `<rect x="456" y="180" width="364" height="44" rx="6" fill="#fffbeb" stroke="${AMB}" stroke-width="1.2"/>`;
      o += t(468, 198, 'Redis (chave-valor em memória RAM < 1 ms)', 'b2');
      o += t(468, 215, 'sessao:ana_silva  ->  "token_jwt_ok"  (expira 30m)', 'mini');

      // Resumo NoSQL
      o += `<rect x="456" y="232" width="364" height="52" rx="6" fill="#ecfdf5"/>`;
      o += t(468, 252, 'Quando escolher: cache de sessão/login (Redis),', 'mini');
      o += t(468, 270, 'logs em alto volume e catálogos de estrutura livre.', 'mini');
      return svg(860, 320, o);
    } },
  sqlOrdemExecucao: { legenda: 'Você escreve SELECT na primeira linha, mas o banco executa FROM/JOIN e WHERE primeiro. Entender essa sequência explica por que apelidos do SELECT funcionam no ORDER BY e falham no WHERE.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed', CORAL = '#dc2626';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 30, 'COMO O BANCO PROCESSA UMA CONSULTA SQL (ORDEM REAL DE EXECUÇÃO)', 'b2', 'middle');

      const etapas = [
        { n: '1', tit: 'FROM / JOIN', sub: 'Acha e cruza', sub2: 'as tabelas', cor: IND, bg: '#eef2ff' },
        { n: '2', tit: 'WHERE', sub: 'Descarta linhas', sub2: 'fora do filtro', cor: CORAL, bg: '#fef2f2' },
        { n: '3', tit: 'GROUP BY', sub: 'Agrupa para', sub2: 'COUNT e SUM', cor: AMB, bg: '#fffbeb' },
        { n: '4', tit: 'SELECT', sub: 'Pega colunas', sub2: 'e apelidos AS', cor: TEAL, bg: '#ecfdf5' },
        { n: '5', tit: 'ORDER / LIMIT', sub: 'Ordena e corta', sub2: 'o resultado', cor: ROX2, bg: '#f5f3ff' },
      ];
      etapas.forEach((e, i) => {
        const x = 26 + i * 165;
        o += sombra(x, 54, 144, 120, 8);
        o += `<rect x="${x}" y="54" width="144" height="120" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
        o += `<rect x="${x}" y="54" width="144" height="32" rx="8" fill="${e.cor}" stroke="${BORDA}" stroke-width="1.4"/>`;
        o += `<rect x="${x + 1}" y="76" width="142" height="10" fill="${e.cor}"/>`;
        o += t(x + 72, 75, `${e.n}. ${e.tit}`, 'b2 claro', 'middle');
        o += `<rect x="${x + 10}" y="98" width="124" height="62" rx="6" fill="${e.bg}"/>`;
        o += t(x + 72, 124, e.sub, 'b2', 'middle');
        o += t(x + 72, 144, e.sub2, 'mini', 'middle');
        if (i < etapas.length - 1) {
          const ax = x + 146;
          o += p(`M${ax} 114 H${ax + 15}`, 'none', BORDA, 2.2);
          o += p(`M${ax + 10} 109 L${ax + 17} 114 L${ax + 10} 119`, 'none', BORDA, 2.2);
        }
      });

      // Painel inferior comparativo
      o += `<rect x="26" y="196" width="424" height="102" rx="8" fill="#1e1b2e"/>`;
      o += t(42, 216, 'Ordem em que VOCÊ escreve:', 'b2 claro');
      o += t(42, 236, 'SELECT status, SUM(valor) AS total', 'mini claro');
      o += t(42, 252, 'FROM pedidos WHERE ativo = 1', 'mini claro');
      o += t(42, 268, 'GROUP BY status', 'mini claro');
      o += t(42, 284, 'ORDER BY total DESC LIMIT 10;', 'mini claro');

      o += `<rect x="466" y="196" width="368" height="102" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.6"/>`;
      o += `<rect x="466" y="196" width="368" height="28" rx="8" fill="#fffbeb"/>`;
      o += t(480, 215, 'Consequência prática no dia a dia:', 'b2');
      o += t(480, 242, 'OK: ORDER BY total (etapa 5 já conhece o SELECT)', 'mini');
      o += t(480, 262, 'ERRO: WHERE total > 500 (etapa 2 roda antes!)', 'mini');
      o += t(480, 282, 'Para filtrar soma/contagem, use HAVING.', 'b2');
      return svg(860, 320, o);
    } },
  dbIndiceTransacao: { legenda: 'Um índice evita o Full Table Scan e reduz consultas de segundos para milissegundos. Já a transação ACID garante que operações de várias etapas ou terminam por inteiro (COMMIT) ou voltam ao estado anterior (ROLLBACK).',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 30, 'ÍNDICES (VELOCIDADE) E TRANSAÇÕES ACID (SEGURANÇA)', 'b2', 'middle');

      // Painel Esquerdo: Índices
      o += sombra(24, 46, 396, 252, 8);
      o += `<rect x="24" y="46" width="396" height="252" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="24" y="46" width="396" height="32" rx="8" fill="${IND}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += `<rect x="25" y="68" width="394" height="10" fill="${IND}"/>`;
      o += t(40, 67, '1. Sem Índice vs Com Índice', 'b2 claro');

      // Full Table Scan
      o += `<rect x="40" y="92" width="364" height="84" rx="6" fill="#fef2f2" stroke="${RED}" stroke-width="1.4"/>`;
      o += t(52, 112, 'Sem índice: Full Table Scan (folheia o livro todo)', 'b2');
      for (let i = 0; i < 8; i++) {
        o += `<rect x="${52 + i * 42}" y="122" width="34" height="18" rx="3" fill="${i === 6 ? RED : '#fecaca'}" stroke="${RED}" stroke-width="1"/>`;
        o += t(69 + i * 42, 135, i === 6 ? 'OK' : `${i + 1}`, i === 6 ? 'mini claro' : 'mini', 'middle');
      }
      o += t(52, 162, 'Lê 2.000.000 de linhas  ->  8,4 s · CPU em 98%', 'mini');

      // Com Índice
      o += `<rect x="40" y="190" width="364" height="92" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.4"/>`;
      o += t(52, 210, 'Com índice: vai direto na página certa', 'b2');
      o += `<rect x="52" y="222" width="128" height="28" rx="5" fill="#ffffff" stroke="${TEAL}" stroke-width="1.2"/>`;
      o += t(116, 240, 'idx_cliente_id = 10', 'mini', 'middle');
      o += p('M184 236 H232', 'none', TEAL, 2.4) + p('M224 231 L234 236 L224 241', 'none', TEAL, 2.2);
      o += `<rect x="238" y="222" width="152" height="28" rx="5" fill="${TEAL}"/>`;
      o += t(314, 240, 'Linha #842.110 (direto)', 'mini claro', 'middle');
      o += t(52, 270, 'Lê só 3 blocos  ->  4 ms · CPU em 3%', 'mini');

      // Painel Direito: Transação ACID
      o += sombra(440, 46, 396, 252, 8);
      o += `<rect x="440" y="46" width="396" height="252" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="440" y="46" width="396" height="32" rx="8" fill="${TEAL}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += `<rect x="441" y="68" width="394" height="10" fill="${TEAL}"/>`;
      o += t(456, 67, '2. Transação ACID (Transferência PIX)', 'b2 claro');

      // Passos da transação
      o += `<rect x="456" y="92" width="364" height="28" rx="5" fill="#eef2ff" stroke="${IND}" stroke-width="1.2"/>`;
      o += t(638, 110, 'BEGIN;  (abre o pacote tudo-ou-nada)', 'b2', 'middle');
      o += p('M638 120 V132', 'none', BORDA, 2);

      o += `<rect x="456" y="132" width="364" height="28" rx="5" fill="#fffbeb" stroke="${AMB}" stroke-width="1.2"/>`;
      o += t(638, 150, '1. Debita R$ 500 da conta Ana (id 10)', 'mini', 'middle');
      o += p('M638 160 V172', 'none', BORDA, 2);

      o += `<rect x="456" y="172" width="364" height="28" rx="5" fill="#fffbeb" stroke="${AMB}" stroke-width="1.2"/>`;
      o += t(638, 190, '2. Credita R$ 500 na conta Carlos (id 11)', 'mini', 'middle');

      // Bifurcação COMMIT vs ROLLBACK
      o += p('M556 200 V220', 'none', TEAL, 2.2) + p('M551 214 L556 222 L561 214', 'none', TEAL, 2);
      o += p('M720 200 V220', 'none', RED, 2.2) + p('M715 214 L720 222 L725 214', 'none', RED, 2);

      o += `<rect x="456" y="224" width="174" height="58" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.5"/>`;
      o += t(543, 245, 'Tudo deu certo?', 'mini', 'middle');
      o += t(543, 265, 'COMMIT (grava tudo)', 'b2', 'middle');

      o += `<rect x="646" y="224" width="174" height="58" rx="6" fill="#fef2f2" stroke="${RED}" stroke-width="1.5"/>`;
      o += t(733, 245, 'Faltou luz ou erro?', 'mini', 'middle');
      o += t(733, 265, 'ROLLBACK (desfaz)', 'b2', 'middle');
      return svg(860, 320, o);
    } },
  cloudModelos: { legenda: 'Quanto mais você sobe de On-Premise para IaaS, PaaS e SaaS, menos camadas de infraestrutura precisa manter e mais foco sobra para o sistema da empresa.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 30, 'QUEM CUIDA DE CADA CAMADA: LOCAL VS IAAS VS PAAS VS SAAS', 'b2', 'middle');

      const camadas = ['Aplicação e Dados', 'Runtime / Docker', 'Sistema Operacional', 'Rede e Virtualização', 'Hardware e Data Center'];
      const colunas = [
        { tit: 'Local (Rack)', sub: 'Servidor na empresa', cor: AMB, voce: 5, ex: 'Rack próprio' },
        { tit: 'IaaS', sub: 'VM na nuvem', cor: IND, voce: 3, ex: 'AWS EC2, Azure VM' },
        { tit: 'PaaS', sub: 'Plataforma pronta', cor: TEAL, voce: 1, ex: 'Render, Vercel, RDS' },
        { tit: 'SaaS', sub: 'Software pronto', cor: ROX2, voce: 0, ex: 'M365, Google, GitHub' },
      ];

      colunas.forEach((col, ci) => {
        const x = 24 + ci * 206;
        o += sombra(x, 46, 192, 226, 8);
        o += `<rect x="${x}" y="46" width="192" height="226" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
        o += `<rect x="${x}" y="46" width="192" height="40" rx="8" fill="${col.cor}" stroke="${BORDA}" stroke-width="1.4"/>`;
        o += `<rect x="${x + 1}" y="76" width="190" height="10" fill="${col.cor}"/>`;
        o += t(x + 96, 64, col.tit, 'b2 claro', 'middle');
        o += t(x + 96, 80, col.sub, 'mini claro', 'middle');

        camadas.forEach((nm, li) => {
          const y = 94 + li * 30;
          const ehVoce = li < col.voce;
          const fill = ehVoce ? '#fffbeb' : '#ecfdf5';
          const str = ehVoce ? AMB : TEAL;
          o += `<rect x="${x + 10}" y="${y}" width="172" height="24" rx="4" fill="${fill}" stroke="${str}" stroke-width="1.1"/>`;
          o += t(x + 96, y + 16, nm, 'mini', 'middle');
        });
        o += t(x + 96, 260, col.ex, 'mini', 'middle');
      });

      // Legenda inferior
      o += `<rect x="24" y="282" width="812" height="24" rx="6" fill="#ffffff" stroke="${BORDA}" stroke-width="1.2"/>`;
      o += `<rect x="44" y="288" width="14" height="12" rx="3" fill="#fffbeb" stroke="${AMB}" stroke-width="1.2"/>`;
      o += t(66, 298, 'Você gerencia (patch, segurança, configuração)', 'mini');
      o += `<rect x="420" y="288" width="14" height="12" rx="3" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.2"/>`;
      o += t(442, 298, 'Provedor de nuvem gerencia (AWS, Azure, GCP)', 'mini');
      return svg(860, 320, o);
    } },
  dockerVsVm: { legenda: 'Cada Máquina Virtual carrega um sistema operacional inteiro. Contêineres compartilham o kernel do host via Docker Engine, iniciando em segundos com muito menos RAM.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', RED = '#dc2626';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 30, 'MÁQUINAS VIRTUAIS (VM) VS CONTÊINERES (DOCKER)', 'b2', 'middle');

      // Painel Esquerdo: VMs
      o += sombra(24, 46, 396, 252, 8);
      o += `<rect x="24" y="46" width="396" height="252" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="24" y="46" width="396" height="32" rx="8" fill="${AMB}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += `<rect x="25" y="68" width="394" height="10" fill="${AMB}"/>`;
      o += t(40, 67, 'Máquinas Virtuais · 1 SO completo por VM', 'b2 claro');

      ['App A', 'App B'].forEach((app, i) => {
        const bx = 42 + i * 188;
        o += `<rect x="${bx}" y="90" width="172" height="104" rx="6" fill="#fffbeb" stroke="${AMB}" stroke-width="1.4"/>`;
        o += `<rect x="${bx + 10}" y="98" width="152" height="26" rx="4" fill="#ffffff" stroke="${BORDA}" stroke-width="1.1"/>`;
        o += t(bx + 86, 115, `${app} + libs`, 'b2', 'middle');
        o += `<rect x="${bx + 10}" y="130" width="152" height="54" rx="4" fill="#fef2f2" stroke="${RED}" stroke-width="1.2"/>`;
        o += t(bx + 86, 152, 'SO Convidado inteiro', 'b2', 'middle');
        o += t(bx + 86, 170, '(Kernel + GBs de RAM)', 'mini', 'middle');
      });
      o += `<rect x="42" y="202" width="360" height="28" rx="5" fill="#e2e8f0" stroke="${BORDA}" stroke-width="1.2"/>`;
      o += t(222, 220, 'Hypervisor (VMware / Proxmox / Hyper-V)', 'b2', 'middle');
      o += `<rect x="42" y="236" width="360" height="24" rx="5" fill="#1e1b2e"/>`;
      o += t(222, 252, 'SO Host + Hardware Físico', 'mini claro', 'middle');
      o += t(222, 282, 'Liga em minutos · consome gigabytes por VM', 'mini', 'middle');

      // Painel Direito: Contêineres
      o += sombra(440, 46, 396, 252, 8);
      o += `<rect x="440" y="46" width="396" height="252" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="440" y="46" width="396" height="32" rx="8" fill="${TEAL}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += `<rect x="441" y="68" width="394" height="10" fill="${TEAL}"/>`;
      o += t(456, 67, 'Contêineres · Compartilham o kernel do host', 'b2 claro');

      ['API', 'Nginx', 'Postgres'].forEach((app, i) => {
        const bx = 456 + i * 124;
        o += `<rect x="${bx}" y="102" width="114" height="92" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.4"/>`;
        o += t(bx + 57, 126, app, 'b2', 'middle');
        o += t(bx + 57, 146, 'código + libs', 'mini', 'middle');
        o += `<rect x="${bx + 10}" y="160" width="94" height="22" rx="4" fill="#ffffff" stroke="${TEAL}" stroke-width="1"/>`;
        o += t(bx + 57, 175, 'isolado', 'mini', 'middle');
      });
      o += `<rect x="456" y="202" width="364" height="28" rx="5" fill="${IND}" stroke="${BORDA}" stroke-width="1.2"/>`;
      o += t(638, 220, 'Docker Engine (compartilha o kernel Linux)', 'b2 claro', 'middle');
      o += `<rect x="456" y="236" width="364" height="24" rx="5" fill="#1e1b2e"/>`;
      o += t(638, 252, 'SO Host (Linux único) + Hardware Físico', 'mini claro', 'middle');
      o += t(638, 282, 'Liga em ~1 segundo · ocupa megabytes por serviço', 'mini', 'middle');
      return svg(860, 320, o);
    } },
  dockerComposeRede: { legenda: 'No Docker Compose, apenas o serviço que precisa receber tráfego externo publica porta (-p). Internamente, a API encontra o banco pelo nome do serviço no DNS do Docker, e os dados ficam salvos em volume.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 30, 'DOCKER COMPOSE: PORTAS, DNS INTERNO, .ENV E VOLUME PERSISTENTE', 'b2', 'middle');

      // Navegador / Usuário (esquerda)
      o += sombra(20, 86, 134, 96, 8);
      o += `<rect x="20" y="86" width="134" height="96" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="20" y="86" width="134" height="28" rx="8" fill="#1e1b2e"/>`;
      o += `<rect x="21" y="104" width="132" height="10" fill="#1e1b2e"/>`;
      o += t(87, 105, 'Usuário / Web', 'b2 claro', 'middle');
      o += t(87, 138, 'localhost:3000', 'b2', 'middle');
      o += t(87, 158, 'acesso externo', 'mini', 'middle');

      // Seta porta -p
      o += p('M156 134 H214', 'none', IND, 2.4) + p('M206 129 L216 134 L206 139', 'none', IND, 2.2);
      o += `<rect x="160" y="106" width="52" height="20" rx="10" fill="${IND}"/>`;
      o += t(186, 120, '3000:3000', 'mini claro', 'middle');

      // Container grande: Rede interna Docker Compose
      o += `<rect x="218" y="48" width="618" height="194" rx="10" fill="#f8fafc" stroke="${IND}" stroke-width="1.8" stroke-dasharray="6 4"/>`;
      o += t(234, 68, 'Rede interna isolada (docker-compose.yml)', 'b2');

      // Serviço API
      o += sombra(238, 84, 210, 114, 8);
      o += `<rect x="238" y="84" width="210" height="114" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="238" y="84" width="210" height="28" rx="8" fill="${IND}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="239" y="102" width="208" height="10" fill="${IND}"/>`;
      o += t(343, 103, 'serviço: api', 'b2 claro', 'middle');
      o += t(252, 132, 'Node.js · porta 3000', 'b2');
      o += t(252, 152, 'Lê variáveis do .env', 'mini');
      o += t(252, 172, 'DB_HOST = banco (não localhost!)', 'mini');

      // Seta DNS interno api -> banco
      o += p('M450 140 H544', 'none', TEAL, 2.5) + p('M536 135 L546 140 L536 145', 'none', TEAL, 2.2);
      o += `<rect x="462" y="108" width="76" height="24" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.2"/>`;
      o += t(500, 124, 'banco:5432', 'mini', 'middle');
      o += t(500, 160, 'DNS interno', 'mini', 'middle');

      // Serviço Banco
      o += sombra(548, 84, 268, 114, 8);
      o += `<rect x="548" y="84" width="268" height="114" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="548" y="84" width="268" height="28" rx="8" fill="${TEAL}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="549" y="102" width="266" height="10" fill="${TEAL}"/>`;
      o += t(682, 103, 'serviço: banco (postgres:16)', 'b2 claro', 'middle');
      o += t(562, 132, 'Porta 5432 só na rede interna', 'b2');
      o += t(562, 152, 'Fechado para a internet', 'mini');
      o += t(562, 172, 'Salva em /var/lib/postgresql/data', 'mini');

      // Seta para Volume e .env na parte inferior
      o += p('M682 198 V254', 'none', AMB, 2.4) + p('M677 246 L682 256 L687 246', 'none', AMB, 2.2);
      o += `<rect x="548" y="256" width="268" height="44" rx="7" fill="#fffbeb" stroke="${AMB}" stroke-width="1.6"/>`;
      o += t(682, 275, 'Volume: dados_pg (no disco do host)', 'b2', 'middle');
      o += t(682, 291, 'Sobrevive ao docker compose down / update', 'mini', 'middle');

      // Card .env à esquerda embaixo
      o += p('M343 256 V202', 'none', ROX2, 2.2) + p('M338 210 L343 200 L348 210', 'none', ROX2, 2);
      o += `<rect x="218" y="256" width="250" height="44" rx="7" fill="#f5f3ff" stroke="${ROX2}" stroke-width="1.6"/>`;
      o += t(343, 275, 'Arquivo .env (fora do Git!)', 'b2', 'middle');
      o += t(343, 291, 'DB_PASS, JWT_SECRET e chaves no servidor', 'mini', 'middle');
      return svg(860, 320, o);
    } },
  cicdPipeline: { legenda: 'No deploy moderno, o CI/CD testa e empacota o código automaticamente; o Proxy Reverso recebe HTTPS na porta 443 e encaminha para a aplicação, que responde ao healthcheck e permite rollback imediato.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed', RED = '#dc2626';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 30, 'DO GITHUB À PRODUÇÃO: PIPELINE CI/CD, PROXY REVERSO E ROLLBACK', 'b2', 'middle');

      const passos = [
        { tit: '1. Git Push', sub: 'Pull Request', sub2: 'branch main', cor: '#1e1b2e', bg: '#f1f5f9' },
        { tit: '2. CI Testes', sub: 'Lint + Testes', sub2: 'trava se falhar', cor: IND, bg: '#eef2ff' },
        { tit: '3. Build', sub: 'Imagem Docker', sub2: 'tag api:v1.4.2', cor: ROX2, bg: '#f5f3ff' },
        { tit: '4. Deploy CD', sub: 'Healthcheck OK', sub2: 'GET /health 200', cor: TEAL, bg: '#ecfdf5' },
        { tit: '5. Produção', sub: 'Proxy 443 TLS', sub2: '-> api:3000', cor: AMB, bg: '#fffbeb' },
      ];

      passos.forEach((ps, i) => {
        const x = 22 + i * 166;
        o += sombra(x, 52, 148, 114, 8);
        o += `<rect x="${x}" y="52" width="148" height="114" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
        o += `<rect x="${x}" y="52" width="148" height="30" rx="8" fill="${ps.cor}" stroke="${BORDA}" stroke-width="1.4"/>`;
        o += `<rect x="${x + 1}" y="72" width="146" height="10" fill="${ps.cor}"/>`;
        o += t(x + 74, 71, ps.tit, 'b2 claro', 'middle');
        o += `<rect x="${x + 10}" y="92" width="128" height="62" rx="6" fill="${ps.bg}"/>`;
        o += t(x + 74, 118, ps.sub, 'b2', 'middle');
        o += t(x + 74, 138, ps.sub2, 'mini', 'middle');
        if (i < passos.length - 1) {
          const ax = x + 150;
          o += p(`M${ax} 109 H${ax + 14}`, 'none', BORDA, 2.2) + p(`M${ax + 9} 104 L${ax + 16} 109 L${ax + 9} 114`, 'none', BORDA, 2.2);
        }
      });

      // Barra inferior: Proxy Reverso + Rollback
      o += sombra(22, 192, 412, 104, 8);
      o += `<rect x="22" y="192" width="412" height="104" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.6"/>`;
      o += `<rect x="22" y="192" width="412" height="28" rx="8" fill="${AMB}"/>`;
      o += `<rect x="23" y="210" width="410" height="10" fill="${AMB}"/>`;
      o += t(36, 211, 'Proxy Reverso (Nginx / Traefik) na borda', 'b2 claro');
      o += `<rect x="34" y="232" width="112" height="48" rx="5" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.2"/>`;
      o += t(90, 253, 'HTTPS :443', 'b2', 'middle') + t(90, 270, 'cadeado TLS', 'mini', 'middle');
      o += p('M148 256 H178', 'none', BORDA, 2.2) + p('M172 251 L180 256 L172 261', 'none', BORDA, 2);
      o += `<rect x="182" y="232" width="106" height="48" rx="5" fill="#fffbeb" stroke="${AMB}" stroke-width="1.2"/>`;
      o += t(235, 253, 'Nginx Proxy', 'b2', 'middle') + t(235, 270, 'roteia domínio', 'mini', 'middle');
      o += p('M290 256 H318', 'none', BORDA, 2.2) + p('M312 251 L320 256 L312 261', 'none', BORDA, 2);
      o += `<rect x="322" y="232" width="100" height="48" rx="5" fill="#eef2ff" stroke="${IND}" stroke-width="1.2"/>`;
      o += t(372, 253, 'App :3000', 'b2', 'middle') + t(372, 270, 'caiu? 502!', 'mini', 'middle');

      // Card Rollback
      o += sombra(450, 192, 386, 104, 8);
      o += `<rect x="450" y="192" width="386" height="104" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.6"/>`;
      o += `<rect x="450" y="192" width="386" height="28" rx="8" fill="${RED}"/>`;
      o += `<rect x="451" y="210" width="384" height="10" fill="${RED}"/>`;
      o += t(464, 211, 'Versão nova quebrou? Rollback seguro', 'b2 claro');
      o += t(466, 242, 'v1.4.2 deu erro 500 ou falhou no /health?', 'b2');
      o += t(466, 262, 'Volte o serviço para a imagem api:v1.4.1 em segundos,', 'mini');
      o += t(466, 280, 'leia os logs centralizados (stdout) e corrija sem pressa.', 'mini');
      return svg(860, 320, o);
    } },
  umlRequisitosMapa: { legenda: 'Separar Requisito Funcional (o que faz), Não Funcional (como performa e protege) e Regra de Negócio (políticas da empresa) evita retrabalho e guia um MVP enxuto.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 30, 'MAPA DE REQUISITOS: RF, RNF, REGRA DE NEGÓCIO E MVP', 'b2', 'middle');

      // Card 1: RF
      o += sombra(24, 46, 258, 158, 8);
      o += `<rect x="24" y="46" width="258" height="158" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="24" y="46" width="258" height="30" rx="8" fill="${IND}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += `<rect x="25" y="66" width="256" height="10" fill="${IND}"/>`;
      o += t(38, 66, 'RF · Requisito Funcional', 'b2 claro');
      o += t(38, 96, 'O QUE o sistema faz', 'b2');
      o += `<rect x="36" y="106" width="234" height="40" rx="5" fill="#eef2ff" stroke="${IND}" stroke-width="1"/>`;
      o += t(44, 123, 'Gerar QR Code PIX ao fechar', 'mini');
      o += t(44, 138, 'pedido e enviar recibo por e-mail.', 'mini');
      o += t(38, 168, 'Vira: telas, rotas de API, botões', 'mini');
      o += t(38, 186, 'e casos de uso do sistema.', 'mini');

      // Card 2: RNF
      o += sombra(301, 46, 258, 158, 8);
      o += `<rect x="301" y="46" width="258" height="158" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="301" y="46" width="258" height="30" rx="8" fill="${TEAL}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += `<rect x="302" y="66" width="256" height="10" fill="${TEAL}"/>`;
      o += t(315, 66, 'RNF · Não Funcional', 'b2 claro');
      o += t(315, 96, 'COMO o sistema se comporta', 'b2');
      o += `<rect x="313" y="106" width="234" height="40" rx="5" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1"/>`;
      o += t(321, 123, 'Responder busca em menos de 1 s;', 'mini');
      o += t(321, 138, 'senhas com hash + HTTPS ativo.', 'mini');
      o += t(315, 168, 'Define: desempenho, segurança,', 'mini');
      o += t(315, 186, 'disponibilidade e backup.', 'mini');

      // Card 3: RN
      o += sombra(578, 46, 258, 158, 8);
      o += `<rect x="578" y="46" width="258" height="158" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="578" y="46" width="258" height="30" rx="8" fill="${AMB}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += `<rect x="579" y="66" width="256" height="10" fill="${AMB}"/>`;
      o += t(592, 66, 'RN · Regra de Negócio', 'b2 claro');
      o += t(592, 96, 'POLÍTICAS e leis da empresa', 'b2');
      o += `<rect x="590" y="106" width="234" height="40" rx="5" fill="#fffbeb" stroke="${AMB}" stroke-width="1"/>`;
      o += t(598, 123, '10% de desconto no PIX acima de', 'mini');
      o += t(598, 138, 'R$ 200; pedido enviado não cancela.', 'mini');
      o += t(592, 168, 'Existe mesmo no papel e caneta;', 'mini');
      o += t(592, 186, 'o software apenas faz cumprir.', 'mini');

      // Barra inferior: História -> Critério -> MVP
      o += sombra(24, 222, 812, 76, 8);
      o += `<rect x="24" y="222" width="812" height="76" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.6"/>`;
      o += `<rect x="36" y="234" width="242" height="52" rx="6" fill="#f5f3ff" stroke="${ROX2}" stroke-width="1.2"/>`;
      o += t(48, 253, '1. História de Usuário', 'b2');
      o += t(48, 272, 'Como [perfil], quero [ação], para [valor]', 'mini');

      o += p('M282 260 L306 260', 'none', ROX2, 2.2) + p('M300 255 L307 260 L300 265', 'none', ROX2, 2);

      o += `<rect x="312" y="234" width="246" height="52" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.2"/>`;
      o += t(324, 253, '2. Critérios de Aceitação', 'b2');
      o += t(324, 272, 'Dado / Quando / Então (testável)', 'mini');

      o += p('M562 260 L586 260', 'none', TEAL, 2.2) + p('M580 255 L587 260 L580 265', 'none', TEAL, 2);

      o += `<rect x="592" y="234" width="232" height="52" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.2"/>`;
      o += t(604, 253, '3. Corte de MVP (Versão 1)', 'b2');
      o += t(604, 272, 'Núcleo no ar cedo; extras vão p/ V2', 'mini');
      return svg(860, 320, o);
    } },
  umlCasosUso: { legenda: 'No Diagrama de Casos de Uso, atores ficam fora da fronteira do sistema. <<include>> liga uma etapa obrigatória e <<extend>> liga um comportamento opcional ou condicional.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed';
      const ator = (cx, cy, nome, sub) => {
        let s = c(cx, cy, 12, '#ffffff', 2);
        s += l(cx, cy + 12, cx, cy + 44, BORDA, 2);
        s += l(cx - 18, cy + 24, cx + 18, cy + 24, BORDA, 2);
        s += l(cx, cy + 44, cx - 14, cy + 66, BORDA, 2);
        s += l(cx, cy + 44, cx + 14, cy + 66, BORDA, 2);
        s += t(cx, cy + 84, nome, 'b2', 'middle');
        if (sub) s += t(cx, cy + 98, sub, 'mini', 'middle');
        return s;
      };
      const oval = (cx, cy, rx, ry, txt, cor, fill) =>
        `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${cor}" stroke-width="2"/>` +
        t(cx, cy + 4, txt, 'b2', 'middle');

      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'DIAGRAMA DE CASOS DE USO: ATORES, FRONTEIRA, INCLUDE E EXTEND', 'b2', 'middle');

      // Fronteira do sistema
      o += sombra(164, 42, 532, 256, 10);
      o += `<rect x="164" y="42" width="532" height="256" rx="10" fill="#ffffff" stroke="${BORDA}" stroke-width="2"/>`;
      o += `<rect x="164" y="42" width="532" height="28" rx="10" fill="#eef2ff" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="165" y="60" width="530" height="10" fill="#eef2ff"/>`;
      o += t(430, 61, 'Fronteira do Sistema: Loja Online (Pedidos)', 'b2', 'middle');

      // Atores
      o += ator(78, 126, 'Cliente', '(Ator humano)');
      o += ator(782, 126, 'Gateway PIX', '(Sistema externo)');

      // Casos de uso (ovais)
      o += oval(296, 134, 86, 26, 'Fazer Pedido', IND, '#eef2ff');
      o += oval(564, 108, 92, 24, 'Validar Estoque', TEAL, '#ecfdf5');
      o += oval(564, 184, 92, 24, 'Pagar via PIX', IND, '#eef2ff');
      o += oval(296, 244, 86, 24, 'Aplicar Cupom', AMB, '#fffbeb');

      // Ligações de associação com atores
      o += l(102, 150, 210, 134, BORDA, 2);
      o += l(656, 184, 756, 152, BORDA, 2);

      // <<include>> Fazer Pedido -> Validar Estoque (obrigatório)
      o += `<path d="M382 126 L468 112" fill="none" stroke="${TEAL}" stroke-width="2" stroke-dasharray="6,4"/>`;
      o += p('M459 108 L470 112 L461 119', 'none', TEAL, 2);
      o += `<rect x="388" y="88" width="84" height="18" rx="9" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1"/>`;
      o += t(430, 100, '&lt;&lt;include&gt;&gt;', 'mini', 'middle');

      // <<include>> Fazer Pedido -> Pagar via PIX (obrigatório)
      o += `<path d="M376 146 L472 178" fill="none" stroke="${IND}" stroke-width="2" stroke-dasharray="6,4"/>`;
      o += p('M462 170 L473 178 L459 180', 'none', IND, 2);
      o += `<rect x="386" y="158" width="84" height="18" rx="9" fill="#eef2ff" stroke="${IND}" stroke-width="1"/>`;
      o += t(428, 170, '&lt;&lt;include&gt;&gt;', 'mini', 'middle');

      // <<extend>> Aplicar Cupom -> Fazer Pedido (opcional, aponta para a base)
      o += `<path d="M296 220 L296 164" fill="none" stroke="${AMB}" stroke-width="2" stroke-dasharray="6,4"/>`;
      o += p('M291 173 L296 162 L301 173', 'none', AMB, 2);
      o += `<rect x="254" y="184" width="84" height="18" rx="9" fill="#fffbeb" stroke="${AMB}" stroke-width="1"/>`;
      o += t(296, 196, '&lt;&lt;extend&gt;&gt;', 'mini', 'middle');

      // Legenda interna rápida
      o += `<rect x="424" y="228" width="256" height="54" rx="6" fill="#fcfaf5" stroke="${ROX2}" stroke-width="1.2"/>`;
      o += t(436, 248, 'include = sempre acontece (obrigatório)', 'mini');
      o += t(436, 266, 'extend = só se o cliente usar (opcional)', 'mini');
      return svg(860, 320, o);
    } },
  umlSequencia: { legenda: 'No Diagrama de Sequência, o tempo corre de cima para baixo pelas linhas de vida. Setas cheias são chamadas síncronas (esperam resposta) e setas tracejadas mostram o retorno.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'DIAGRAMA DE SEQUÊNCIA: FLUXO REAL DE PAGAMENTO PIX', 'b2', 'middle');

      const participantes = [
        { x: 96, nome: 'Cliente', cor: IND },
        { x: 262, nome: 'Frontend', cor: IND },
        { x: 430, nome: 'API Backend', cor: TEAL },
        { x: 598, nome: 'Banco SQL', cor: ROX2 },
        { x: 764, nome: 'Gateway PIX', cor: AMB },
      ];

      // Caixas no topo e linhas de vida verticais
      participantes.forEach(pt => {
        o += sombra(pt.x - 58, 42, 116, 30, 6);
        o += `<rect x="${pt.x - 58}" y="42" width="116" height="30" rx="6" fill="${pt.cor}" stroke="${BORDA}" stroke-width="1.6"/>`;
        o += t(pt.x, 61, pt.nome, 'b2 claro', 'middle');
        o += `<line x1="${pt.x}" y1="72" x2="${pt.x}" y2="278" stroke="#9aa0aa" stroke-width="1.6" stroke-dasharray="5,5"/>`;
      });

      // Barras de ativação
      o += `<rect x="256" y="92" width="12" height="162" rx="2" fill="#eef2ff" stroke="${IND}" stroke-width="1.2"/>`;
      o += `<rect x="424" y="114" width="12" height="124" rx="2" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.2"/>`;
      o += `<rect x="592" y="136" width="12" height="28" rx="2" fill="#f5f3ff" stroke="${ROX2}" stroke-width="1.2"/>`;
      o += `<rect x="758" y="176" width="12" height="36" rx="2" fill="#fffbeb" stroke="${AMB}" stroke-width="1.2"/>`;

      const setaDir = (x1, x2, y, cor, txt, tracejada = false) => {
        const dir = x2 > x1 ? 1 : -1;
        let s = `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${cor}" stroke-width="2"${tracejada ? ' stroke-dasharray="5,4"' : ''}/>`;
        if (tracejada) {
          s += p(`M${x2 - dir * 8} ${y - 4.5} L${x2} ${y} L${x2 - dir * 8} ${y + 4.5}`, 'none', cor, 2);
        } else {
          s += `<polygon points="${x2},${y} ${x2 - dir * 9},${y - 4.5} ${x2 - dir * 9},${y + 4.5}" fill="${cor}"/>`;
        }
        s += t((x1 + x2) / 2, y - 6, txt, 'mini', 'middle');
        return s;
      };

      // Mensagens
      o += setaDir(102, 254, 100, IND, '1. Clica em Pagar PIX');
      o += setaDir(268, 422, 122, IND, '2. POST /pedidos');
      o += setaDir(436, 590, 144, ROX2, '3. INSERT aguardando');
      o += setaDir(590, 436, 162, ROX2, 'id = 501', true);
      o += setaDir(436, 756, 184, AMB, '4. Gerar cobrança PIX (síncrono)');
      o += setaDir(756, 436, 208, AMB, '5. QR Code + txid', true);
      o += setaDir(422, 268, 232, TEAL, '6. 201 Created + QR', true);
      o += setaDir(254, 102, 252, IND, '7. Mostra QR na tela', true);

      // Rodapé legenda
      o += `<rect x="24" y="282" width="812" height="24" rx="5" fill="#ffffff" stroke="${BORDA}" stroke-width="1.2"/>`;
      o += t(430, 298, 'Seta cheia = síncrona (espera)  |  Seta tracejada = retorno  |  Quando o cliente paga, o Gateway manda webhook assíncrono p/ API', 'mini', 'middle');
      return svg(860, 320, o);
    } },
  umlClassesRelacoes: { legenda: 'A anatomia da Classe mostra nome, atributos (+ público, - privado) e métodos. Os 4 relacionamentos (Associação, Agregação, Composição e Herança) definem como os objetos se conectam.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'ANATOMIA DE CLASSE UML E OS 4 RELACIONAMENTOS ESSENCIAIS', 'b2', 'middle');

      // Esquerda: Anatomia de Classe
      o += sombra(24, 46, 246, 248, 8);
      o += `<rect x="24" y="46" width="246" height="248" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="24" y="46" width="246" height="32" rx="8" fill="${IND}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += `<rect x="25" y="68" width="244" height="10" fill="${IND}"/>`;
      o += t(147, 67, 'Pedido', 'b2 claro', 'middle');

      // Atributos
      o += t(36, 98, 'ATRIBUTOS (dados)', 'mini');
      o += t(36, 118, '- id: Int', 'mini');
      o += t(36, 136, '- status: String', 'mini');
      o += t(36, 154, '- valorTotal: Decimal', 'mini');
      o += t(36, 172, '# dataCriacao: Date', 'mini');
      o += l(24, 184, 270, 184, BORDA, 1.4);

      // Métodos
      o += t(36, 202, 'MÉTODOS (ações)', 'mini');
      o += t(36, 222, '+ calcularTotal(): Decimal', 'mini');
      o += t(36, 240, '+ aprovarPagamento(): void', 'mini');
      o += t(36, 258, '+ cancelar(): void', 'mini');
      o += `<rect x="34" y="268" width="226" height="20" rx="4" fill="#eef2ff"/>`;
      o += t(147, 282, '+ público  |  - privado  |  # protegido', 'mini', 'middle');

      // Direita: Grade 2x2 com os 4 relacionamentos
      const card = (x, y, tit, cor, bg, corpoHtml, nota) => {
        let s = sombra(x, y, 266, 116, 8);
        s += `<rect x="${x}" y="${y}" width="266" height="116" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.6"/>`;
        s += `<rect x="${x}" y="${y}" width="266" height="24" rx="8" fill="${cor}"/>`;
        s += `<rect x="${x + 1}" y="${y + 15}" width="264" height="9" fill="${cor}"/>`;
        s += t(x + 12, y + 16, tit, 'mini claro');
        s += `<rect x="${x + 10}" y="${y + 32}" width="246" height="46" rx="5" fill="${bg}"/>`;
        s += corpoHtml;
        s += t(x + 12, y + 100, nota, 'mini');
        return s;
      };

      // 1. Associação + Multiplicidade
      o += card(294, 46, '1. Associação + Multiplicidade', IND, '#eef2ff',
        r(314, 88, 70, 26, '#ffffff', 4, 1.4) + t(349, 105, 'Cliente', 'mini', 'middle') +
        l(384, 101, 464, 101, IND, 2) +
        t(394, 96, '1', 'b2') + t(440, 96, '0..*', 'b2') +
        r(464, 88, 70, 26, '#ffffff', 4, 1.4) + t(499, 105, 'Pedido', 'mini', 'middle'),
        '1 cliente pode ter vários pedidos.');

      // 2. Agregação (losango branco)
      o += card(572, 46, '2. Agregação (losango branco)', TEAL, '#ecfdf5',
        r(592, 88, 70, 26, '#ffffff', 4, 1.4) + t(627, 105, 'Equipe', 'mini', 'middle') +
        `<polygon points="662,101 672,95 682,101 672,107" fill="#ffffff" stroke="${TEAL}" stroke-width="2"/>` +
        l(682, 101, 742, 101, TEAL, 2) +
        r(742, 88, 74, 26, '#ffffff', 4, 1.4) + t(779, 105, 'Analista', 'mini', 'middle'),
        'Parte existe mesmo se o todo acabar.');

      // 3. Composição (losango preto)
      o += card(294, 178, '3. Composição (losango preto)', AMB, '#fffbeb',
        r(314, 220, 70, 26, '#ffffff', 4, 1.4) + t(349, 237, 'Pedido', 'mini', 'middle') +
        `<polygon points="384,233 394,227 404,233 394,239" fill="${BORDA}" stroke="${BORDA}" stroke-width="1.6"/>` +
        l(404, 233, 460, 233, BORDA, 2) +
        r(460, 220, 78, 26, '#ffffff', 4, 1.4) + t(499, 237, 'ItemPedido', 'mini', 'middle'),
        'Apagou o Pedido? Itens somem junto.');

      // 4. Herança (triângulo branco)
      o += card(572, 178, '4. Herança ("é um")', ROX2, '#f5f3ff',
        r(592, 220, 76, 26, '#ffffff', 4, 1.4) + t(630, 237, 'ClientePF', 'mini', 'middle') +
        l(668, 233, 730, 233, ROX2, 2) +
        `<polygon points="742,233 730,226 730,240" fill="#ffffff" stroke="${ROX2}" stroke-width="2"/>` +
        r(742, 220, 74, 26, '#ffffff', 4, 1.4) + t(779, 237, 'Pessoa', 'mini', 'middle'),
        'Herda nome/email e adiciona cpf.');

      return svg(860, 320, o);
    } },
  umlParaBanco: { legenda: 'Classes viram tabelas, atributos viram colunas, relações 1..* viram Chave Estrangeira (FK) no lado muitos, e relações *..* criam uma tabela intermediária.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'A PONTE UML -> BANCO DE DADOS RELACIONAL (SQL)', 'b2', 'middle');

      // Painel Esquerdo: UML
      o += sombra(24, 44, 344, 254, 8);
      o += `<rect x="24" y="44" width="344" height="254" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="24" y="44" width="344" height="28" rx="8" fill="${IND}"/>`;
      o += `<rect x="25" y="62" width="342" height="10" fill="${IND}"/>`;
      o += t(40, 63, 'Modelo UML (Classes e Multiplicidade)', 'b2 claro');

      // Classe Cliente
      o += r(42, 88, 120, 56, '#eef2ff', 5, 1.5);
      o += t(102, 105, 'Cliente', 'b2', 'middle') + l(42, 112, 162, 112, IND, 1);
      o += t(50, 127, '- id: Int', 'mini') + t(50, 139, '- nome: String', 'mini');

      // Classe Pedido
      o += r(216, 88, 134, 56, '#ecfdf5', 5, 1.5);
      o += t(283, 105, 'Pedido', 'b2', 'middle') + l(216, 112, 350, 112, TEAL, 1);
      o += t(224, 127, '- id: Int', 'mini') + t(224, 139, '- status: String', 'mini');

      // Ligação 1 -> 0..*
      o += l(162, 116, 216, 116, BORDA, 2);
      o += t(170, 110, '1', 'b2') + t(194, 110, '0..*', 'b2');

      // Classe Produto
      o += r(216, 198, 134, 54, '#f5f3ff', 5, 1.5);
      o += t(283, 215, 'Produto', 'b2', 'middle') + l(216, 222, 350, 222, ROX2, 1);
      o += t(224, 237, '- id: Int', 'mini') + t(224, 248, '- preco: Decimal', 'mini');

      // Ligação * -> *
      o += l(283, 144, 283, 198, AMB, 2);
      o += t(292, 160, '*', 'b2') + t(292, 192, '*', 'b2');
      o += `<rect x="42" y="198" width="146" height="54" rx="5" fill="#fffbeb" stroke="${AMB}" stroke-width="1.2"/>`;
      o += t(50, 216, 'Regra de ouro:', 'b2');
      o += t(50, 231, '1..* -> FK no lado muitos', 'mini');
      o += t(50, 245, '*..* -> tabela do meio', 'mini');

      // Seta central de tradução
      o += p('M378 168 L428 168', 'none', TEAL, 3.5);
      o += `<polygon points="434,168 422,161 422,175" fill="${TEAL}"/>`;
      o += t(404, 156, 'vira', 'b2', 'middle');

      // Painel Direito: Tabelas SQL
      o += sombra(444, 44, 392, 254, 8);
      o += `<rect x="444" y="44" width="392" height="254" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="444" y="44" width="392" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="445" y="62" width="390" height="10" fill="${TEAL}"/>`;
      o += t(460, 63, 'Banco Relacional (Tabelas, PK e FK)', 'b2 claro');

      // Tabela clientes
      o += r(460, 86, 168, 66, '#eef2ff', 5, 1.4);
      o += t(470, 103, 'clientes', 'b2') + l(460, 110, 628, 110, IND, 1);
      o += t(470, 126, 'id (PK)', 'b2') + t(470, 142, 'nome VARCHAR', 'mini');

      // Tabela pedidos
      o += r(652, 86, 168, 78, '#ecfdf5', 5, 1.4);
      o += t(662, 103, 'pedidos', 'b2') + l(652, 110, 820, 110, TEAL, 1);
      o += t(662, 126, 'id (PK)', 'b2');
      o += t(662, 142, 'cliente_id (FK)', 'b2');
      o += t(662, 156, 'status VARCHAR', 'mini');
      o += l(628, 122, 652, 138, IND, 1.8);

      // Tabela itens_pedido (N:N)
      o += r(460, 194, 186, 86, '#fffbeb', 5, 1.5);
      o += t(470, 211, 'itens_pedido (N:N)', 'b2') + l(460, 218, 646, 218, AMB, 1);
      o += t(470, 234, 'pedido_id (FK)', 'b2');
      o += t(470, 250, 'produto_id (FK)', 'b2');
      o += t(470, 266, 'quantidade INT', 'mini');

      // Tabela produtos
      o += r(668, 194, 152, 66, '#f5f3ff', 5, 1.4);
      o += t(678, 211, 'produtos', 'b2') + l(668, 218, 820, 218, ROX2, 1);
      o += t(678, 234, 'id (PK)', 'b2') + t(678, 250, 'preco DECIMAL', 'mini');
      o += l(646, 246, 668, 232, ROX2, 1.8);
      o += l(646, 210, 668, 164, AMB, 1.8);

      return svg(860, 320, o);
    } },
  umlEstadosPedido: { legenda: 'A Máquina de Estados define cada status permitido de um pedido e bloqueia transições impossíveis (como cancelar um pedido que já foi entregue).',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', RED = '#dc2626';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'DIAGRAMA DE ESTADOS: CICLO DE VIDA DE UM PEDIDO', 'b2', 'middle');

      const estado = (x, y, w, h, txt, cor, bg) =>
        sombra(x, y, w, h, 10) +
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${bg}" stroke="${cor}" stroke-width="2"/>` +
        t(x + w / 2, y + h / 2 + 4, txt, 'b2', 'middle');

      // Estado inicial
      o += `<circle cx="42" cy="112" r="10" fill="${BORDA}"/>`;
      o += p('M52 112 L78 112', 'none', BORDA, 2) + p('M72 107 L80 112 L72 117', 'none', BORDA, 2);

      // Fluxo principal horizontal
      o += estado(82, 86, 102, 52, 'Criado', IND, '#eef2ff');
      o += p('M184 112 L228 112', 'none', IND, 2) + p('M222 107 L230 112 L222 117', 'none', IND, 2);
      o += t(206, 103, 'checkout', 'mini', 'middle');

      o += estado(232, 86, 148, 52, 'Aguardando Pgto', AMB, '#fffbeb');
      o += p('M380 112 L434 112', 'none', TEAL, 2) + p('M428 107 L436 112 L428 117', 'none', TEAL, 2);
      o += t(407, 103, 'PIX ok', 'mini', 'middle');

      o += estado(438, 86, 94, 52, 'Pago', TEAL, '#ecfdf5');
      o += p('M532 112 L580 112', 'none', TEAL, 2) + p('M574 107 L582 112 L574 117', 'none', TEAL, 2);
      o += t(556, 103, 'despacha', 'mini', 'middle');

      o += estado(584, 86, 102, 52, 'Enviado', IND, '#eef2ff');
      o += p('M686 112 L730 112', 'none', TEAL, 2) + p('M724 107 L732 112 L724 117', 'none', TEAL, 2);
      o += t(708, 103, 'recebe', 'mini', 'middle');

      o += estado(734, 86, 96, 52, 'Entregue', TEAL, '#ecfdf5');

      // Estado final (Entregue)
      o += p('M782 138 L782 164', 'none', TEAL, 2) + p('M777 158 L782 166 L787 158', 'none', TEAL, 2);
      o += c(782, 180, 12, '#ffffff', 2) + `<circle cx="782" cy="180" r="6.5" fill="${TEAL}"/>`;
      o += t(782, 206, 'Fim', 'mini', 'middle');

      // Desvios válidos para Cancelado
      o += estado(196, 212, 132, 48, 'Cancelado', RED, '#fef2f2');
      o += p('M133 138 L133 236 L194 236', 'none', RED, 2) + p('M186 231 L195 236 L186 241', 'none', RED, 2);
      o += t(126, 194, 'desistiu', 'mini', 'end');

      o += p('M286 138 L286 210', 'none', RED, 2) + p('M281 202 L286 211 L291 202', 'none', RED, 2);
      o += t(296, 178, 'expirou / cancelou', 'mini');

      // Estado final (Cancelado)
      o += p('M328 236 L364 236', 'none', RED, 2) + p('M358 231 L366 236 L358 241', 'none', RED, 2);
      o += c(380, 236, 12, '#ffffff', 2) + `<circle cx="380" cy="236" r="6.5" fill="${RED}"/>`;

      // Caixa de transição proibida
      o += `<rect x="438" y="212" width="392" height="74" rx="8" fill="#fef2f2" stroke="${RED}" stroke-width="1.6"/>`;
      o += xis(464, 249, 10);
      o += t(488, 237, 'Transições impossíveis bloqueadas no backend:', 'b2');
      o += t(488, 256, 'Entregue -> Cancelado  |  Cancelado -> Pago', 'mini');
      o += t(488, 273, 'Se não existe seta no diagrama, a API devolve erro 409/422.', 'mini');
      return svg(860, 320, o);
    } },
  pooMoldeObjetos: { legenda: 'Uma única Classe (o molde) fabrica vários Objetos independentes na memória com new: cada instância guarda seu próprio estado e corresponde a uma linha na tabela do banco.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'CLASSE (MOLDE) -> OBJETOS NA MEMÓRIA (INSTÂNCIAS)', 'b2', 'middle');

      // Esquerda: Classe (Planta/Molde)
      o += sombra(24, 48, 246, 220, 8);
      o += `<rect x="24" y="48" width="246" height="220" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.8"/>`;
      o += `<rect x="24" y="48" width="246" height="32" rx="8" fill="${IND}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="25" y="70" width="244" height="10" fill="${IND}"/>`;
      o += t(147, 69, 'class ContaBancaria', 'b2 claro', 'middle');

      o += t(36, 98, 'ATRIBUTOS (estado)', 'mini');
      o += t(36, 118, '- titular: String', 'mini');
      o += t(36, 136, '- numero: String', 'mini');
      o += t(36, 154, '- saldo: Decimal', 'mini');
      o += l(24, 168, 270, 168, BORDA, 1.4);
      o += t(36, 186, 'MÉTODOS (comportamento)', 'mini');
      o += t(36, 206, '+ constructor(titular, saldo)', 'mini');
      o += t(36, 224, '+ depositar(valor)', 'mini');
      o += t(36, 242, '+ sacar(valor)', 'mini');
      o += t(147, 290, '1 único molde no código', 'mini', 'middle');

      // Setas de instanciação (new)
      const setaDir = (y2, lbl) =>
        p(`M272 158 C312 158 312 ${y2} 356 ${y2}`, 'none', ROX2, 2) +
        p(`M349 ${y2 - 5} L358 ${y2} L349 ${y2 + 5}`, 'none', ROX2, 2) +
        `<rect x="288" y="${Math.round((158 + y2) / 2) - 10}" width="46" height="16" rx="4" fill="#f5f3ff" stroke="${ROX2}" stroke-width="1"/>` +
        t(311, Math.round((158 + y2) / 2) + 2, lbl, 'mini', 'middle');
      o += setaDir(84, 'new');
      o += setaDir(162, 'new');
      o += setaDir(240, 'new');

      // Direita: 3 Objetos independentes na memória
      const objCard = (y, nome, addr, tit, num, saldo, cor, bg) => {
        let s = sombra(360, y, 270, 68, 8);
        s += `<rect x="360" y="${y}" width="270" height="68" rx="8" fill="${bg}" stroke="${cor}" stroke-width="1.8"/>`;
        s += `<rect x="360" y="${y}" width="270" height="22" rx="8" fill="${cor}"/>`;
        s += `<rect x="361" y="${y + 13}" width="268" height="9" fill="${cor}"/>`;
        s += t(372, y + 15, `${nome}  (${addr})`, 'mini claro');
        s += t(372, y + 39, `titular: "${tit}"   |   numero: "${num}"`, 'mini');
        s += t(372, y + 57, `saldo: R$ ${saldo}`, 'b2');
        return s;
      };
      o += objCard(48, 'contaAna', 'mem #0x1A', 'Ana Silva', '001-2', '700,00', TEAL, '#ecfdf5');
      o += objCard(126, 'contaJoao', 'mem #0x2B', 'João Lima', '004-9', '1.200,00', AMB, '#fffbeb');
      o += objCard(204, 'contaMaria', 'mem #0x3C', 'Maria Souza', '009-1', '350,00', IND, '#eef2ff');

      // Painel extremo direito: Ponte com Tabela SQL
      o += sombra(652, 48, 184, 224, 8);
      o += `<rect x="652" y="48" width="184" height="224" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.6"/>`;
      o += `<rect x="652" y="48" width="184" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="653" y="67" width="182" height="9" fill="${TEAL}"/>`;
      o += t(744, 66, 'Tabela: contas (SQL)', 'mini claro', 'middle');
      o += t(662, 94, 'titular  |  saldo', 'b2');
      o += l(652, 102, 836, 102, BORDA, 1);
      o += `<rect x="660" y="110" width="168" height="26" rx="4" fill="#ecfdf5"/>` + t(668, 127, 'Ana Silva | 700.00', 'mini');
      o += `<rect x="660" y="144" width="168" height="26" rx="4" fill="#fffbeb"/>` + t(668, 161, 'João Lima | 1200.00', 'mini');
      o += `<rect x="660" y="178" width="168" height="26" rx="4" fill="#eef2ff"/>` + t(668, 195, 'Maria     | 350.00', 'mini');
      o += t(744, 232, 'Cada objeto instanciado', 'mini', 'middle');
      o += t(744, 248, 'vira 1 linha no banco.', 'mini', 'middle');

      // Nota inferior
      o += t(495, 294, 'Alterar contaAna.saldo nunca altera contaJoao nem contaMaria.', 'mini', 'middle');
      return svg(860, 320, o);
    } },
  pooEncapsulamento: { legenda: 'Sem encapsulamento, qualquer tela sobrescreve o saldo direto e cria bugs silenciosos. Com atributos privados (-), só os métodos validados podem alterar o estado.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'ENCAPSULAMENTO: ATRIBUTO PÚBLICO EXPOSTO VS ESTADO PROTEGIDO', 'b2', 'middle');

      // Lado Esquerdo: SEM Encapsulamento (perigo)
      o += sombra(22, 46, 392, 248, 8);
      o += `<rect x="22" y="46" width="392" height="248" rx="8" fill="#fef2f2" stroke="${RED}" stroke-width="1.8"/>`;
      o += `<rect x="22" y="46" width="392" height="30" rx="8" fill="${RED}"/>`;
      o += `<rect x="23" y="66" width="390" height="10" fill="${RED}"/>`;
      o += t(218, 65, 'SEM ENCAPSULAMENTO (+ saldo público)', 'b2 claro', 'middle');

      o += r(38, 92, 134, 44, '#ffffff', 6, 1.4) + t(105, 110, 'Tela Reembolso', 'b2', 'middle') + t(105, 126, 'conta.saldo = -9999', 'mini', 'middle');
      o += r(38, 152, 134, 44, '#ffffff', 6, 1.4) + t(105, 170, 'Script Rotina', 'b2', 'middle') + t(105, 186, 'conta.saldo = "abc"', 'mini', 'middle');

      o += p('M172 114 L232 142', 'none', RED, 2) + p('M224 135 L234 143 L222 145', 'none', RED, 2);
      o += p('M172 174 L232 154', 'none', RED, 2) + p('M222 151 L234 153 L225 161', 'none', RED, 2);

      o += r(236, 108, 162, 84, '#ffffff', 8, 1.8);
      o += t(317, 128, 'ContaBancaria', 'b2', 'middle') + l(236, 136, 398, 136, BORDA, 1);
      o += t(248, 156, '+ saldo: -9999', 'b2');
      o += t(248, 176, 'Nenhuma regra barrou!', 'mini');

      o += `<rect x="38" y="214" width="360" height="64" rx="6" fill="#ffffff" stroke="${RED}" stroke-width="1.2"/>`;
      o += xis(62, 246, 9);
      o += t(82, 236, 'Bug silencioso em produção:', 'b2');
      o += t(82, 254, 'O saldo corrompido vai para o banco sem erro e ninguém', 'mini');
      o += t(82, 269, 'sabe qual das telas alterou o valor por fora.', 'mini');

      // Lado Direito: COM Encapsulamento (seguro)
      o += sombra(446, 46, 392, 248, 8);
      o += `<rect x="446" y="46" width="392" height="248" rx="8" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.8"/>`;
      o += `<rect x="446" y="46" width="392" height="30" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="447" y="66" width="390" height="10" fill="${TEAL}"/>`;
      o += t(642, 65, 'COM ENCAPSULAMENTO (- saldo privado)', 'b2 claro', 'middle');

      o += r(462, 96, 120, 42, '#ffffff', 6, 1.4) + t(522, 114, 'Código Externo', 'b2', 'middle') + t(522, 130, 'sacar(200)', 'mini', 'middle');
      o += r(462, 152, 120, 42, '#ffffff', 6, 1.4) + t(522, 170, 'Código Externo', 'b2', 'middle') + t(522, 186, 'depositar(-50)', 'mini', 'middle');

      o += p('M582 117 L618 117', 'none', TEAL, 2) + p('M611 112 L620 117 L611 122', 'none', TEAL, 2);
      o += p('M582 173 L618 173', 'none', AMB, 2) + p('M611 168 L620 173 L611 178', 'none', AMB, 2);

      // Cofre / Classe encapsulada
      o += r(622, 88, 200, 114, '#ffffff', 8, 1.8);
      o += t(722, 106, 'ContaBancaria', 'b2', 'middle') + l(622, 113, 822, 113, BORDA, 1);
      o += `<rect x="632" y="120" width="180" height="26" rx="5" fill="#eef2ff" stroke="${IND}" stroke-width="1.3"/>`;
      o += t(722, 137, '+ depositar()  |  + sacar()', 'mini', 'middle');
      o += `<rect x="632" y="154" width="180" height="38" rx="5" fill="#fef3c7" stroke="${AMB}" stroke-width="1.3"/>`;
      o += t(722, 170, '- saldo: R$ 500,00', 'b2', 'middle');
      o += t(722, 185, 'Trancado: só a classe mexe', 'mini', 'middle');

      o += `<rect x="462" y="214" width="360" height="64" rx="6" fill="#ffffff" stroke="${TEAL}" stroke-width="1.2"/>`;
      o += ok(484, 246);
      o += t(506, 236, 'Portas controladas com validação:', 'b2');
      o += t(506, 254, 'sacar() checa limite; depositar(-50) lança erro na hora.', 'mini');
      o += t(506, 269, '+ público  |  - privado (padrão)  |  # protegido (filhas)', 'mini');

      return svg(860, 320, o);
    } },
  pooComposicaoHeranca: { legenda: 'Use Herança apenas quando a relação "é um" for verdadeira e rasa. Na maioria dos casos, Composição ("tem um") cria código mais flexível e fácil de trocar.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'HERANÇA ("É UM") VS COMPOSIÇÃO ("TEM UM")', 'b2', 'middle');

      // Esquerda: Herança
      o += sombra(22, 46, 390, 250, 8);
      o += `<rect x="22" y="46" width="390" height="250" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="22" y="46" width="390" height="28" rx="8" fill="${ROX2}"/>`;
      o += `<rect x="23" y="65" width="388" height="9" fill="${ROX2}"/>`;
      o += t(217, 64, 'HERANÇA ("é um" · extends)', 'b2 claro', 'middle');

      // Pai: Conta
      o += r(142, 88, 150, 44, '#f5f3ff', 6, 1.6);
      o += t(217, 106, 'Conta (mãe)', 'b2', 'middle') + t(217, 122, 'titular, saldo, sacar()', 'mini', 'middle');

      // Triângulo branco de herança
      o += `<polygon points="217,132 209,144 225,144" fill="#ffffff" stroke="${ROX2}" stroke-width="1.8"/>`;
      o += l(217, 144, 217, 162, ROX2, 1.8);
      o += l(118, 162, 316, 162, ROX2, 1.8);
      o += l(118, 162, 118, 178, ROX2, 1.8) + l(316, 162, 316, 178, ROX2, 1.8);

      // Filhas
      o += r(42, 178, 152, 48, '#ffffff', 6, 1.5);
      o += t(118, 196, 'ContaCorrente', 'b2', 'middle') + t(118, 214, '+ limiteChequeEspecial', 'mini', 'middle');
      o += r(240, 178, 152, 48, '#ffffff', 6, 1.5);
      o += t(316, 196, 'ContaPoupanca', 'b2', 'middle') + t(316, 214, '+ renderJuros()', 'mini', 'middle');

      o += `<rect x="38" y="238" width="358" height="46" rx="6" fill="#f5f3ff"/>`;
      o += t(217, 256, 'Atenção: árvores fundas acoplam tudo à classe mãe.', 'mini', 'middle');
      o += t(217, 272, 'Use só quando a filha realmente É um tipo da mãe.', 'mini', 'middle');

      // Direita: Composição
      o += sombra(448, 46, 390, 250, 8);
      o += `<rect x="448" y="46" width="390" height="250" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="448" y="46" width="390" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="449" y="65" width="388" height="9" fill="${TEAL}"/>`;
      o += t(643, 64, 'COMPOSIÇÃO ("tem um" · peças encaixáveis)', 'b2 claro', 'middle');

      // Todo: Pedido
      o += r(568, 88, 150, 44, '#ecfdf5', 6, 1.6);
      o += t(643, 106, 'Pedido', 'b2', 'middle') + t(643, 122, 'coordena as peças', 'mini', 'middle');

      // Losango preto + 3 peças
      o += `<polygon points="643,132 636,141 643,150 650,141" fill="${BORDA}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += l(643, 150, 643, 164, BORDA, 1.8);
      o += l(520, 164, 766, 164, BORDA, 1.8);
      o += l(520, 164, 520, 178, BORDA, 1.8) + l(643, 164, 643, 178, BORDA, 1.8) + l(766, 164, 766, 178, BORDA, 1.8);

      o += r(464, 178, 112, 48, '#eef2ff', 6, 1.5) + t(520, 198, 'Cliente', 'b2', 'middle') + t(520, 214, 'tem 1 cliente', 'mini', 'middle');
      o += r(587, 178, 112, 48, '#fffbeb', 6, 1.5) + t(643, 198, 'ItemPedido[]', 'b2', 'middle') + t(643, 214, 'tem N itens', 'mini', 'middle');
      o += r(710, 178, 112, 48, '#ecfdf5', 6, 1.5) + t(766, 198, 'Frete', 'b2', 'middle') + t(766, 214, 'troca fácil', 'mini', 'middle');

      o += `<rect x="464" y="238" width="358" height="46" rx="6" fill="#ecfdf5"/>`;
      o += t(643, 256, 'Preferida no mercado: você troca o Frete ou Pagamento', 'mini', 'middle');
      o += t(643, 272, 'como peças de Lego sem mexer no resto do Pedido.', 'mini', 'middle');

      return svg(860, 320, o);
    } },
  pooPolimorfismo: { legenda: 'Com Interface e Polimorfismo, o Checkout chama apenas metodo.pagar(valor), eliminando blocos gigantes de if/else e permitindo plugar novos pagamentos sem editar o núcleo.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', RED = '#dc2626', ROX2 = '#7c3aed';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'POLIMORFISMO E INTERFACES: FIM DOS IF/ELSE GIGANTES', 'b2', 'middle');

      // Esquerda: Jeito acoplado (if/else)
      o += sombra(22, 48, 260, 246, 8);
      o += `<rect x="22" y="48" width="260" height="246" rx="8" fill="#fef2f2" stroke="${RED}" stroke-width="1.7"/>`;
      o += `<rect x="22" y="48" width="260" height="28" rx="8" fill="${RED}"/>`;
      o += `<rect x="23" y="67" width="258" height="9" fill="${RED}"/>`;
      o += t(152, 66, 'ANTES: if / else por tipo', 'b2 claro', 'middle');

      o += r(36, 90, 232, 134, '#ffffff', 6, 1.3);
      o += t(46, 110, 'if (tipo === "pix") {', 'mini');
      o += t(56, 126, 'gerarQrCodePix(valor);', 'mini');
      o += t(46, 144, '} else if (tipo === "cartao") {', 'mini');
      o += t(56, 160, 'cobrarCartao(valor);', 'mini');
      o += t(46, 178, '} else if (tipo === "boleto") {', 'mini');
      o += t(56, 194, 'emitirBoleto(valor);', 'mini');
      o += t(46, 210, '}', 'mini');

      o += xis(48, 256, 8);
      o += t(66, 250, 'Cada meio novo obriga editar', 'mini');
      o += t(66, 266, 'esta função e arrisca quebrar', 'mini');
      o += t(66, 280, 'os meios que já funcionavam.', 'mini');

      // Seta de evolução no meio
      o += p('M292 170 L328 170', 'none', TEAL, 3) + p('M320 163 L331 170 L320 177', 'none', TEAL, 3);

      // Direita: Polimorfismo com Interface
      o += sombra(338, 48, 500, 246, 8);
      o += `<rect x="338" y="48" width="500" height="246" rx="8" fill="#ffffff" stroke="${TEAL}" stroke-width="1.8"/>`;
      o += `<rect x="338" y="48" width="500" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="339" y="67" width="498" height="9" fill="${TEAL}"/>`;
      o += t(588, 66, 'DEPOIS: Interface + Polimorfismo', 'b2 claro', 'middle');

      // Checkout
      o += r(356, 102, 146, 66, '#eef2ff', 6, 1.6);
      o += t(429, 122, 'Checkout', 'b2', 'middle');
      o += t(429, 140, 'metodo.pagar(valor)', 'mini', 'middle');
      o += t(429, 156, 'zero if/else!', 'mini', 'middle');

      // Seta Checkout -> Interface
      o += p('M502 135 L548 135', 'none', IND, 2) + p('M541 130 L550 135 L541 140', 'none', IND, 2);
      o += t(525, 126, 'usa', 'mini', 'middle');

      // Interface MetodoPagamento
      o += `<rect x="552" y="92" width="268" height="58" rx="6" fill="#f5f3ff" stroke="${ROX2}" stroke-width="1.8" stroke-dasharray="5 3"/>`;
      o += t(686, 110, '<<interface>> MetodoPagamento', 'b2', 'middle');
      o += l(552, 118, 820, 118, ROX2, 1);
      o += t(686, 138, '+ pagar(valor: Decimal): void', 'mini', 'middle');

      // Setas tracejadas das implementações até a interface
      const implX = [576, 686, 796];
      implX.forEach(cx => {
        o += `<line x1="${cx}" y1="202" x2="${cx}" y2="160" stroke="${ROX2}" stroke-width="1.7" stroke-dasharray="4 3"/>`;
        o += `<polygon points="${cx},150 ${cx - 6},160 ${cx + 6},160" fill="#ffffff" stroke="${ROX2}" stroke-width="1.6"/>`;
      });

      // 3 Implementações concretas
      const impl = (x, tit, sub, bg, cor) =>
        r(x, 202, 102, 52, bg, 6, 1.5) + t(x + 51, 222, tit, 'b2', 'middle') + t(x + 51, 240, sub, 'mini', 'middle');
      o += impl(525, 'Pix', 'gera QR Code', '#ecfdf5', TEAL);
      o += impl(635, 'Cartao', 'cobra gateway', '#eef2ff', IND);
      o += impl(745, 'Boleto', 'gera linha dig.', '#fffbeb', AMB);

      o += ok(364, 274) + t(384, 278, 'Novo pagamento (ApplePay)? Crie uma classe nova sem tocar no Checkout.', 'mini');
      return svg(860, 320, o);
    } },
  pooSolidMapa: { legenda: 'Os cinco princípios SOLID traduzidos para decisões práticas do dia a dia: classes focadas, código extensível, herança honesta, interfaces enxutas e dependências injetadas.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed', AZ2 = '#2563eb';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'OS 5 PRINCÍPIOS SOLID NA PRÁTICA', 'b2', 'middle');

      const itens = [
        ['S', 'Responsabilidade', 'Única (SRP)', IND, '#eef2ff', '1 motivo para', 'mudar por classe.', 'Evita "Classe Deus"', 'Pedido + Repo +', 'Email separados.'],
        ['O', 'Aberto / Fechado', '(OCP)', TEAL, '#ecfdf5', 'Estenda sem editar', 'o que já funciona.', 'Novo pagamento PIX', 'sem mexer no', 'Checkout antigo.'],
        ['L', 'Substituição de', 'Liskov (LSP)', AMB, '#fffbeb', 'Filha não quebra', 'contrato da mãe.', 'Pinguim não herda', 'voar() lançando', 'erro inesperado.'],
        ['I', 'Segregação de', 'Interfaces (ISP)', ROX2, '#f5f3ff', 'Contratos curtos', 'e específicos.', 'Separe Imprimivel', 'de Escaneavel em', 'vez de 1 gigante.'],
        ['D', 'Inversão de', 'Dependência (DIP)', AZ2, '#eff6ff', 'Dependa de', 'interface, não lib.', 'Injete Repositório', 'no construtor para', 'testar sem banco.'],
      ];

      itens.forEach(([letra, t1, t2, cor, bg, d1, d2, e1, e2, e3], i) => {
        const x = 20 + i * 166;
        o += sombra(x, 48, 154, 248, 8);
        o += `<rect x="${x}" y="48" width="154" height="248" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.6"/>`;
        o += `<rect x="${x}" y="48" width="154" height="44" rx="8" fill="${cor}"/>`;
        o += `<rect x="${x + 1}" y="82" width="152" height="10" fill="${cor}"/>`;
        o += `<circle cx="${x + 26}" cy="70" r="15" fill="#ffffff"/>`;
        o += `<text x="${x + 26}" y="75" class="b2" text-anchor="middle" fill="${cor}">${letra}</text>`;
        o += t(x + 48, 66, t1, 'mini claro');
        o += t(x + 48, 80, t2, 'mini claro');

        o += `<rect x="${x + 10}" y="104" width="134" height="54" rx="6" fill="${bg}"/>`;
        o += t(x + 77, 126, d1, 'b2', 'middle');
        o += t(x + 77, 144, d2, 'b2', 'middle');

        o += t(x + 77, 182, 'Exemplo real:', 'mini', 'middle');
        o += l(x + 18, 190, x + 136, 190, BORDA, 0.8);
        o += t(x + 77, 214, e1, 'mini', 'middle');
        o += t(x + 77, 232, e2, 'mini', 'middle');
        o += t(x + 77, 250, e3, 'mini', 'middle');

        o += ok(x + 77, 276);
      });

      return svg(860, 320, o);
    } },
  gitRotinaFluxo: { legenda: 'Antes do commit, confira tudo com git diff, desfaça erros locais com git restore, proteja segredos com .gitignore e acompanhe a linha do tempo com git log --oneline.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', RED = '#dc2626';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'ROTINA SEGURA NO GIT: DIFF, RESTORE, .GITIGNORE E LOG', 'b2', 'middle');

      const card = (x, y, w, h, cor, titulo) =>
        sombra(x, y, w, h, 8) +
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>` +
        `<rect x="${x}" y="${y}" width="${w}" height="28" rx="8" fill="${cor}" stroke="${BORDA}" stroke-width="1.4"/>` +
        `<rect x="${x + 1}" y="${y + 18}" width="${w - 2}" height="10" fill="${cor}"/>` +
        t(x + w / 2, y + 19, titulo, 'b2 claro', 'middle');

      // 1. git diff
      o += card(22, 48, 184, 152, IND, '1. git diff');
      o += t(114, 94, 'Confere antes do add', 'b2', 'middle');
      o += `<rect x="34" y="104" width="160" height="22" rx="4" fill="#fef2f2" stroke="${RED}" stroke-width="1"/>`;
      o += t(42, 119, '- porta = 80', 'mini');
      o += `<rect x="34" y="132" width="160" height="22" rx="4" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1"/>`;
      o += t(42, 147, '+ porta = 443', 'mini');
      o += t(114, 178, 'Evita commit surpresa', 'mini', 'middle');

      // Seta 1 -> 2
      o += p('M208 124 H230', 'none', IND, 2.2) + p('M223 119 L232 124 L223 129', 'none', IND, 2);

      // 2. git restore
      o += card(234, 48, 186, 152, AMB, '2. git restore');
      o += t(327, 94, 'Errou na edição?', 'b2', 'middle');
      o += `<rect x="246" y="104" width="162" height="32" rx="4" fill="#fffbeb" stroke="${AMB}" stroke-width="1"/>`;
      o += t(327, 118, 'git restore arq.ps1', 'mini', 'middle');
      o += t(327, 131, 'volta ao último save', 'mini', 'middle');
      o += `<rect x="246" y="142" width="162" height="32" rx="4" fill="#eef2ff" stroke="${IND}" stroke-width="1"/>`;
      o += t(327, 156, 'git restore --staged', 'mini', 'middle');
      o += t(327, 169, 'tira da fila sem apagar', 'mini', 'middle');
      o += t(327, 191, 'Sem apagar a pasta!', 'mini', 'middle');

      // Seta 2 -> 3
      o += p('M422 124 H444', 'none', AMB, 2.2) + p('M437 119 L446 124 L437 129', 'none', AMB, 2);

      // 3. .gitignore
      o += card(448, 48, 184, 152, RED, '3. .gitignore');
      o += t(540, 94, 'Escudo contra vazamento', 'b2', 'middle');
      o += `<rect x="460" y="104" width="160" height="22" rx="4" fill="#fef2f2" stroke="${RED}" stroke-width="1"/>`;
      o += t(470, 119, 'X  .env (senhas e API)', 'mini');
      o += `<rect x="460" y="130" width="160" height="22" rx="4" fill="#fef2f2" stroke="${RED}" stroke-width="1"/>`;
      o += t(470, 145, 'X  node_modules/', 'mini');
      o += `<rect x="460" y="156" width="160" height="22" rx="4" fill="#fef2f2" stroke="${RED}" stroke-width="1"/>`;
      o += t(470, 171, 'X  *.log e temporários', 'mini');
      o += t(540, 192, 'Barrado no git add .', 'mini', 'middle');

      // Seta 3 -> 4
      o += p('M634 124 H656', 'none', TEAL, 2.2) + p('M649 119 L658 124 L649 129', 'none', TEAL, 2);

      // 4. git log --oneline
      o += card(660, 48, 178, 152, TEAL, '4. git log --oneline');
      o += t(749, 94, 'Linha do tempo limpa', 'b2', 'middle');
      o += `<rect x="672" y="104" width="154" height="22" rx="4" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1"/>`;
      o += t(679, 119, 'a4f91c2 Corrige DNS', 'mini');
      o += `<rect x="672" y="130" width="154" height="22" rx="4" fill="#f8fafc" stroke="${BORDA}" stroke-width="1"/>`;
      o += t(679, 145, '8b20e14 Valida log', 'mini');
      o += `<rect x="672" y="156" width="154" height="22" rx="4" fill="#f8fafc" stroke="${BORDA}" stroke-width="1"/>`;
      o += t(679, 171, '3d71a09 Cria script', 'mini');
      o += t(749, 192, 'Hash curto + motivo', 'mini', 'middle');

      // Rodapé resumo do ciclo
      o += `<rect x="22" y="218" width="816" height="80" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.6"/>`;
      o += `<rect x="34" y="232" width="468" height="52" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.3"/>`;
      o += ok(54, 258);
      o += t(76, 252, 'Ciclo diário limpo: Editar -> git diff -> git add -> git commit -> git log', 'b2');
      o += t(76, 270, 'Sempre revise o diff antes de subir e nunca envie .env para o GitHub.', 'mini');

      o += `<rect x="514" y="232" width="312" height="52" rx="6" fill="#fffbeb" stroke="${AMB}" stroke-width="1.3"/>`;
      o += t(528, 252, 'Dica de ouro no trabalho:', 'b2');
      o += t(528, 270, 'Mensagens claras salvam horas ao caçar bugs.', 'mini');
      return svg(860, 320, o);
    } },
  segVpnZeroTrust: { legenda: 'Em Wi-Fi público, a VPN cria um túnel criptografado que impede espionagem do tráfego. No computador, o Privilégio Mínimo (conta padrão) trava instalações maliciosas.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'WI-FI PÚBLICO (SEM VPN VS COM VPN) E PRIVILÉGIO MÍNIMO', 'b2', 'middle');

      // Painel Esquerdo: Sem VPN
      o += sombra(22, 44, 398, 158, 8);
      o += `<rect x="22" y="44" width="398" height="158" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="22" y="44" width="398" height="28" rx="8" fill="${RED}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="23" y="62" width="396" height="10" fill="${RED}"/>`;
      o += t(36, 63, 'Wi-Fi público SEM VPN (tráfego exposto)', 'b2 claro');

      o += r(34, 92, 86, 56, '#f8fafc', 6, 1.4);
      o += t(77, 116, 'Notebook', 'b2', 'middle') + t(77, 134, 'no café', 'mini', 'middle');

      o += p('M122 120 H158', 'none', RED, 2.2) + p('M152 115 L160 120 L152 125', 'none', RED, 2);

      o += `<rect x="162" y="86" width="124" height="68" rx="6" fill="#fef2f2" stroke="${RED}" stroke-width="1.5" stroke-dasharray="5 3"/>`;
      o += xis(224, 102, 6);
      o += t(224, 125, 'Wi-Fi falso /', 'b2', 'middle');
      o += t(224, 141, 'espionagem', 'mini', 'middle');

      o += p('M288 120 H322', 'none', RED, 2.2) + p('M316 115 L324 120 L316 125', 'none', RED, 2);

      o += r(326, 92, 82, 56, '#f8fafc', 6, 1.4);
      o += t(367, 116, 'Internet', 'b2', 'middle') + t(367, 134, 'aberta', 'mini', 'middle');
      o += t(221, 182, 'Atacante na mesma rede pode interceptar ou redirecionar logins.', 'mini', 'middle');

      // Painel Direito: Com VPN
      o += sombra(440, 44, 398, 158, 8);
      o += `<rect x="440" y="44" width="398" height="158" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="440" y="44" width="398" height="28" rx="8" fill="${TEAL}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="441" y="62" width="396" height="10" fill="${TEAL}"/>`;
      o += t(454, 63, 'Wi-Fi público COM Túnel VPN (criptografado)', 'b2 claro');

      o += r(452, 92, 82, 56, '#f8fafc', 6, 1.4);
      o += t(493, 116, 'Notebook', 'b2', 'middle') + t(493, 134, 'com VPN', 'mini', 'middle');

      // Túnel VPN
      o += `<rect x="542" y="96" width="194" height="48" rx="18" fill="#ecfdf5" stroke="${TEAL}" stroke-width="2.2"/>`;
      o += t(639, 117, 'TÚNEL CRIPTOGRAFADO', 'b2', 'middle');
      o += t(639, 133, 'dados embaralhados (AES)', 'mini', 'middle');

      o += r(744, 92, 82, 56, '#eef2ff', 6, 1.4);
      o += t(785, 116, 'Empresa', 'b2', 'middle') + t(785, 134, 'servidor', 'mini', 'middle');

      o += ok(462, 180);
      o += t(482, 183, 'Quem espiona o Wi-Fi do café só enxerga código ilegível.', 'mini');

      // Faixa inferior: Privilégio Mínimo
      o += sombra(22, 214, 816, 86, 8);
      o += `<rect x="22" y="214" width="816" height="86" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="22" y="214" width="816" height="24" rx="8" fill="${IND}"/>`;
      o += `<rect x="23" y="228" width="814" height="10" fill="${IND}"/>`;
      o += t(430, 231, 'PRIVILÉGIO MÍNIMO NO COMPUTADOR (CONTA PADRÃO VS ADMIN)', 'b2 claro', 'middle');

      o += `<rect x="34" y="246" width="388" height="44" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.3"/>`;
      o += ok(52, 268);
      o += t(72, 264, 'Usuário Padrão (dia a dia):', 'b2');
      o += t(72, 280, 'Acessa só seu setor · UAC bloqueia instalador desconhecido.', 'mini');

      o += `<rect x="438" y="246" width="388" height="44" rx="6" fill="#fffbeb" stroke="${AMB}" stroke-width="1.3"/>`;
      o += xis(456, 268, 7);
      o += t(476, 264, 'Conta Admin no uso comum (risco alto):', 'b2');
      o += t(476, 280, 'Malware instala silencioso, apaga pastas e desativa antivírus.', 'mini');
      return svg(860, 320, o);
    } },
  sysDriversOrdem: { legenda: 'Instalar drivers na ordem certa (Chipset, Rede, Vídeo, Áudio e Windows Update) evita conflitos, tela azul e dependência de programas "atualizadores milagrosos".',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed', RED = '#dc2626';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'ORDEM CERTA DE DRIVERS PÓS-FORMATAÇÃO', 'b2', 'middle');

      const passos = [
        { n: '1', cor: IND, bg: '#eef2ff', tit: 'Chipset', l1: 'Base da placa-mãe', l2: 'USB, SATA e PCIe', l3: 'Sempre primeiro' },
        { n: '2', cor: TEAL, bg: '#ecfdf5', tit: 'Rede / Wi-Fi', l1: 'Cabo ou Wireless', l2: 'Libera a internet', l3: 'Ou USB do celular' },
        { n: '3', cor: ROX2, bg: '#f5f3ff', tit: 'Vídeo (GPU)', l1: 'Intel, AMD, NVIDIA', l2: 'Resolução e Hz', l3: 'Site oficial' },
        { n: '4', cor: AMB, bg: '#fffbeb', tit: 'Áudio e Extra', l1: 'Som e microfone', l2: 'Touchpad e Fn', l3: 'Checar Win + X' },
        { n: '5', cor: TEAL, bg: '#ecfdf5', tit: 'Win Update', l1: 'Fecha pendências', l2: 'Patches de seg.', l3: 'Ponto restaur.' }
      ];

      passos.forEach((st, i) => {
        const x = 22 + i * 166;
        o += sombra(x, 52, 148, 156, 8);
        o += `<rect x="${x}" y="52" width="148" height="156" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
        o += `<rect x="${x}" y="52" width="148" height="34" rx="8" fill="${st.cor}" stroke="${BORDA}" stroke-width="1.4"/>`;
        o += `<rect x="${x + 1}" y="76" width="146" height="10" fill="${st.cor}"/>`;
        o += `<circle cx="${x + 22}" cy="69" r="11" fill="#ffffff"/>`;
        o += t(x + 22, 73, st.n, 'b2', 'middle');
        o += t(x + 84, 73, st.tit, 'b2 claro', 'middle');

        o += `<rect x="${x + 10}" y="98" width="128" height="96" rx="6" fill="${st.bg}" stroke="${st.cor}" stroke-width="1"/>`;
        o += t(x + 74, 120, st.l1, 'b2', 'middle');
        o += t(x + 74, 146, st.l2, 'mini', 'middle');
        o += t(x + 74, 174, st.l3, 'mini', 'middle');

        if (i < 4) {
          const sx = x + 150;
          o += p(`M${sx} 130 H${sx + 14}`, 'none', BORDA, 2.2) + p(`M${sx + 9} 125 L${sx + 15} 130 L${sx + 9} 135`, 'none', BORDA, 2);
        }
      });

      // Caixas de boas práticas no rodapé
      o += `<rect x="22" y="226" width="404" height="72" rx="8" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.6"/>`;
      o += ok(46, 262);
      o += t(68, 252, 'Fonte segura de drivers:', 'b2');
      o += t(68, 270, 'Windows Update + site oficial do fabricante (modelo / Service Tag).', 'mini');
      o += t(68, 286, 'Finalize conferindo o Gerenciador de Dispositivos (Win + X).', 'mini');

      o += `<rect x="442" y="226" width="396" height="72" rx="8" fill="#fef2f2" stroke="${RED}" stroke-width="1.6"/>`;
      o += xis(466, 262, 9);
      o += t(488, 252, 'Fuja de "atualizadores milagrosos":', 'b2');
      o += t(488, 270, 'Instalam driver errado (tela azul), adware e barras indesejadas.', 'mini');
      o += t(488, 286, 'Nunca confie em pacote genérico baixado de site aleatório.', 'mini');
      return svg(860, 320, o);
    } },
  adOuGrupos: { legenda: 'No Active Directory, as OUs organizam contas e recebem GPOs, enquanto os Grupos de Segurança (regra AGDLP) concedem permissão nas pastas de rede.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', RED = '#dc2626';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'ACTIVE DIRECTORY: ÁRVORE DE OUs E REGRA DE OURO AGDLP', 'b2', 'middle');

      // Painel Esquerdo: Árvore de OUs
      o += sombra(22, 44, 376, 256, 8);
      o += `<rect x="22" y="44" width="376" height="256" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="22" y="44" width="376" height="28" rx="8" fill="${IND}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="23" y="62" width="374" height="10" fill="${IND}"/>`;
      o += t(36, 63, '1. Árvore de OUs (Organização e GPOs)', 'b2 claro');

      // Raiz empresa.local
      o += `<rect x="42" y="84" width="166" height="30" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.6"/>`;
      o += t(125, 103, 'Domínio: empresa.local', 'b2', 'middle');

      // Tronco vertical da árvore
      o += l(66, 114, 66, 262, BORDA, 2);

      const ous = [
        { y: 126, nome: 'OU: Financeiro', det: 'carla.mendes · PC-FIN-01', gpo: 'GPO: Mapa F:\\', cor: TEAL, bg: '#ecfdf5' },
        { y: 184, nome: 'OU: TI', det: 'joao.silva · SRV-ADM-01', gpo: 'GPO: Admin Tools', cor: IND, bg: '#eef2ff' },
        { y: 242, nome: 'OU: RH', det: 'ana.lima · PC-RH-02', gpo: 'GPO: Trava USB', cor: AMB, bg: '#fffbeb' }
      ];
      ous.forEach(ou => {
        o += l(66, ou.y + 20, 92, ou.y + 20, BORDA, 2);
        o += `<rect x="92" y="${ou.y}" width="290" height="44" rx="6" fill="${ou.bg}" stroke="${ou.cor}" stroke-width="1.4"/>`;
        o += t(104, ou.y + 18, ou.nome, 'b2');
        o += t(104, ou.y + 34, ou.det, 'mini');
        o += `<rect x="272" y="${ou.y + 10}" width="100" height="22" rx="10" fill="${ou.cor}"/>`;
        o += t(322, ou.y + 25, ou.gpo, 'mini claro', 'middle');
      });

      // Painel Direito: Regra AGDLP
      o += sombra(416, 44, 422, 256, 8);
      o += `<rect x="416" y="44" width="422" height="256" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="416" y="44" width="422" height="28" rx="8" fill="${TEAL}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="417" y="62" width="420" height="10" fill="${TEAL}"/>`;
      o += t(430, 63, '2. Regra de Ouro AGDLP (Permissão via Grupo)', 'b2 claro');

      // 3 etapas horizontais
      o += `<rect x="432" y="90" width="110" height="72" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.5"/>`;
      o += t(487, 110, 'Usuário', 'b2', 'middle');
      o += t(487, 129, 'carla.mendes', 'mini', 'middle');
      o += t(487, 147, '(Account)', 'mini', 'middle');

      o += p('M544 126 H570', 'none', BORDA, 2.2) + p('M563 121 L572 126 L563 131', 'none', BORDA, 2);

      o += `<rect x="574" y="90" width="118" height="72" rx="6" fill="#fffbeb" stroke="${AMB}" stroke-width="1.5"/>`;
      o += t(633, 110, 'Grupo do Setor', 'b2', 'middle');
      o += t(633, 129, 'GRP_Financeiro', 'mini', 'middle');
      o += t(633, 147, '(Global / DL)', 'mini', 'middle');

      o += p('M694 126 H718', 'none', BORDA, 2.2) + p('M711 121 L720 126 L711 131', 'none', BORDA, 2);

      o += `<rect x="722" y="90" width="102" height="72" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.5"/>`;
      o += t(773, 110, 'Pasta Rede', 'b2', 'middle');
      o += t(773, 129, '\\Financeiro', 'mini', 'middle');
      o += t(773, 147, '(Permissão)', 'mini', 'middle');

      // Comparação certo vs errado
      o += `<rect x="432" y="180" width="392" height="48" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.3"/>`;
      o += ok(452, 204);
      o += t(472, 200, 'Jeito certo: dá permissão ao Grupo uma única vez', 'b2');
      o += t(472, 217, 'Troca de setor? Só muda o usuário de grupo no AD.', 'mini');

      o += `<rect x="432" y="238" width="392" height="48" rx="6" fill="#fef2f2" stroke="${RED}" stroke-width="1.3"/>`;
      o += xis(452, 262, 7);
      o += t(472, 258, 'Jeito errado: colocar nome da pessoa em 12 pastas', 'b2');
      o += t(472, 275, 'OU não dá permissão em pasta; só Grupo de Segurança dá.', 'mini');
      return svg(860, 320, o);
    } },
  sqlJoinComparacao: { legenda: 'O INNER JOIN devolve apenas linhas com par nas duas tabelas. O LEFT JOIN mantém todos os clientes da tabela da esquerda e preenche com NULL quem não tem pedido.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', RED = '#dc2626';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'INNER JOIN VS LEFT JOIN: COMPARAÇÃO DIRETA DO RESULTADO', 'b2', 'middle');

      // Tabelas de origem no topo
      o += r(22, 38, 396, 86, '#ffffff', 7, 1.5);
      o += `<rect x="22" y="38" width="396" height="22" rx="7" fill="${IND}"/>`;
      o += `<rect x="23" y="50" width="394" height="10" fill="${IND}"/>`;
      o += t(34, 53, 'Tabela esquerda: clientes (c)', 'b2 claro');
      o += t(36, 75, 'id=1  |  Ana Silva', 'mini') + t(226, 75, 'id=2  |  Carlos Lima', 'mini');
      o += `<rect x="30" y="84" width="380" height="32" rx="5" fill="#fffbeb" stroke="${AMB}" stroke-width="1.2"/>`;
      o += t(42, 104, 'id=3  |  Elena Souza   (cadastrou, mas ainda sem pedido!)', 'b2');

      o += r(442, 38, 396, 86, '#ffffff', 7, 1.5);
      o += `<rect x="442" y="38" width="396" height="22" rx="7" fill="${TEAL}"/>`;
      o += `<rect x="443" y="50" width="394" height="10" fill="${TEAL}"/>`;
      o += t(454, 53, 'Tabela direita: pedidos (p)', 'b2 claro');
      o += t(456, 75, 'pedido #101  |  cliente_id=1 (Ana)     |  R$ 800', 'mini');
      o += t(456, 94, 'pedido #102  |  cliente_id=2 (Carlos)  |  R$ 450', 'mini');
      o += t(456, 114, '(nenhuma linha com cliente_id = 3)', 'mini');

      // Setas descendo para os resultados
      o += p('M220 124 V140', 'none', IND, 2.2) + p('M215 134 L220 142 L225 134', 'none', IND, 2);
      o += p('M640 124 V140', 'none', TEAL, 2.2) + p('M635 134 L640 142 L645 134', 'none', TEAL, 2);

      // Painel Esquerdo: INNER JOIN
      o += sombra(22, 144, 396, 156, 8);
      o += `<rect x="22" y="144" width="396" height="156" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="22" y="144" width="396" height="28" rx="8" fill="${IND}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="23" y="162" width="394" height="10" fill="${IND}"/>`;
      o += t(36, 163, 'INNER JOIN (só quem tem pedido)', 'b2 claro');

      o += `<rect x="34" y="182" width="372" height="24" rx="4" fill="#eef2ff"/>`;
      o += t(44, 198, 'Ana Silva', 'b2') + t(196, 198, '#101', 'mini') + t(306, 198, 'R$ 800', 'mini');
      o += `<rect x="34" y="210" width="372" height="24" rx="4" fill="#eef2ff"/>`;
      o += t(44, 226, 'Carlos Lima', 'b2') + t(196, 226, '#102', 'mini') + t(306, 226, 'R$ 450', 'mini');

      o += `<rect x="34" y="244" width="372" height="44" rx="6" fill="#fef2f2" stroke="${RED}" stroke-width="1.3"/>`;
      o += xis(52, 266, 7);
      o += t(72, 262, 'Elena Souza ficou de fora!', 'b2');
      o += t(72, 279, 'Só entra no resultado quem tem par nos dois lados.', 'mini');

      // Painel Direito: LEFT JOIN
      o += sombra(442, 144, 396, 156, 8);
      o += `<rect x="442" y="144" width="396" height="156" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="442" y="144" width="396" height="28" rx="8" fill="${TEAL}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="443" y="162" width="394" height="10" fill="${TEAL}"/>`;
      o += t(456, 163, 'LEFT JOIN (mantém todos da esquerda)', 'b2 claro');

      o += `<rect x="454" y="182" width="372" height="24" rx="4" fill="#ecfdf5"/>`;
      o += t(464, 198, 'Ana Silva', 'b2') + t(616, 198, '#101', 'mini') + t(726, 198, 'R$ 800', 'mini');
      o += `<rect x="454" y="210" width="372" height="24" rx="4" fill="#ecfdf5"/>`;
      o += t(464, 226, 'Carlos Lima', 'b2') + t(616, 226, '#102', 'mini') + t(726, 226, 'R$ 450', 'mini');
      o += `<rect x="454" y="238" width="372" height="26" rx="4" fill="#fffbeb" stroke="${AMB}" stroke-width="1.3"/>`;
      o += t(464, 255, 'Elena Souza', 'b2') + t(616, 255, 'NULL', 'b2') + t(726, 255, 'NULL', 'b2');

      o += ok(462, 282);
      o += t(482, 286, 'WHERE p.id IS NULL encontra só quem nunca comprou.', 'mini');
      return svg(860, 320, o);
    } },
  linuxKernelShell: { legenda: 'No Linux, seus comandos passam do Shell (bash) para o Kernel, que controla o hardware. Além disso, discos, configurações e logs aparecem como arquivos dentro da árvore /.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed', RED = '#dc2626';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'COMO O LINUX FUNCIONA: CAMADAS E A REGRA "TUDO É ARQUIVO"', 'b2', 'middle');

      // Painel Esquerdo: Camadas empilhadas
      o += sombra(22, 44, 412, 256, 8);
      o += `<rect x="22" y="44" width="412" height="256" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="22" y="44" width="412" height="28" rx="8" fill="${IND}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="23" y="62" width="410" height="10" fill="${IND}"/>`;
      o += t(36, 63, '1. Camadas (do usuário até o hardware)', 'b2 claro');

      const camadas = [
        { y: 84, cor: ROX2, bg: '#f5f3ff', tit: 'Aplicativos', desc: 'Navegador, editor, nginx, docker, scripts' },
        { y: 138, cor: IND, bg: '#eef2ff', tit: 'Shell (bash)', desc: 'Traduz seus comandos (ls, grep, apt) para o sistema' },
        { y: 192, cor: TEAL, bg: '#ecfdf5', tit: 'Kernel Linux', desc: 'Coração: gerencia CPU, RAM, disco e rede' },
        { y: 246, cor: AMB, bg: '#fffbeb', tit: 'Hardware Físico', desc: 'Processador, memória RAM, SSD e placa de rede' }
      ];
      camadas.forEach((cm, i) => {
        o += `<rect x="40" y="${cm.y}" width="376" height="42" rx="6" fill="${cm.bg}" stroke="${cm.cor}" stroke-width="1.5"/>`;
        o += `<rect x="48" y="${cm.y + 8}" width="116" height="26" rx="5" fill="${cm.cor}"/>`;
        o += t(106, cm.y + 25, cm.tit, 'b2 claro', 'middle');
        o += t(174, cm.y + 25, cm.desc, 'mini');
        if (i < 3) {
          o += p(`M106 ${cm.y + 42} V${cm.y + 52}`, 'none', BORDA, 2);
          o += p(`M101 ${cm.y + 48} L106 ${cm.y + 53} L111 ${cm.y + 48}`, 'none', BORDA, 1.8);
        }
      });

      // Painel Direito: Tudo é arquivo
      o += sombra(452, 44, 386, 256, 8);
      o += `<rect x="452" y="44" width="386" height="256" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="452" y="44" width="386" height="28" rx="8" fill="${TEAL}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="453" y="62" width="384" height="10" fill="${TEAL}"/>`;
      o += t(466, 63, '2. Tudo é arquivo (pastas da raiz /)', 'b2 claro');

      const pastas = [
        { y: 84, path: '/dev', cor: AMB, bg: '#fffbeb', t1: 'Dispositivos físicos', t2: '/dev/sda, /dev/nvme0n1, /dev/null' },
        { y: 138, path: '/etc', cor: IND, bg: '#eef2ff', t1: 'Configurações em texto', t2: '/etc/hostname, /etc/hosts, /etc/nginx' },
        { y: 192, path: '/var/log', cor: RED, bg: '#fef2f2', t1: 'Diário de bordo (logs)', t2: '/var/log/syslog, erros e logins' },
        { y: 246, path: '/home', cor: TEAL, bg: '#ecfdf5', t1: 'Pasta pessoal (~)', t2: '/home/ana, scripts e chaves ~/.ssh' }
      ];
      pastas.forEach(pt => {
        o += `<rect x="468" y="${pt.y}" width="354" height="42" rx="6" fill="${pt.bg}" stroke="${pt.cor}" stroke-width="1.4"/>`;
        o += `<rect x="476" y="${pt.y + 8}" width="84" height="26" rx="5" fill="${pt.cor}"/>`;
        o += t(518, pt.y + 25, pt.path, 'b2 claro', 'middle');
        o += t(572, pt.y + 19, pt.t1, 'b2');
        o += t(572, pt.y + 34, pt.t2, 'mini');
      });
      return svg(860, 320, o);
    } },
  cloudFinopsCustos: { legenda: 'Na nuvem o relógio cobra por hora ligada. Desligamento automático e alertas de orçamento seguram a fatura, enquanto duas Zonas de Disponibilidade (AZ-a e AZ-b) mantêm o sistema no ar.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', RED = '#dc2626';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'FINOPS NA NUVEM: SEGURAR CUSTOS E GARANTIR ALTA DISPONIBILIDADE', 'b2', 'middle');

      // Painel Esquerdo: Sem controle
      o += sombra(22, 44, 382, 256, 8);
      o += `<rect x="22" y="44" width="382" height="256" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="22" y="44" width="382" height="28" rx="8" fill="${RED}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="23" y="62" width="380" height="10" fill="${RED}"/>`;
      o += t(36, 63, 'Sem FinOps: Fatura estoura no fim do mês', 'b2 claro');

      o += `<rect x="38" y="86" width="350" height="72" rx="6" fill="#fef2f2" stroke="${RED}" stroke-width="1.4"/>`;
      o += xis(58, 122, 9);
      o += t(80, 108, 'VM ligada 24h sem uso (720h/mês)', 'b2');
      o += t(80, 126, 'Ambiente de teste esquecido na sexta-feira.', 'mini');
      o += t(80, 144, 'Taxímetro rodando de madrugada e feriado.', 'mini');

      o += `<rect x="38" y="172" width="350" height="114" rx="6" fill="#fffbeb" stroke="${AMB}" stroke-width="1.4"/>`;
      o += t(52, 194, '3 vazamentos clássicos de fatura:', 'b2');
      o += t(52, 216, '1. Dar shutdown no Linux sem Desalocar no painel', 'mini');
      o += t(52, 238, '2. Discos e IPs públicos órfãos cobrando todo mês', 'mini');
      o += t(52, 260, '3. Sem Budget Alert -> susto só no cartão', 'mini');

      // Painel Direito: FinOps + 2 AZs
      o += sombra(422, 44, 416, 256, 8);
      o += `<rect x="422" y="44" width="416" height="256" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="422" y="44" width="416" height="28" rx="8" fill="${TEAL}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="423" y="62" width="414" height="10" fill="${TEAL}"/>`;
      o += t(436, 63, 'Com FinOps + 2 Zonas de Disponibilidade', 'b2 claro');

      // Bloco FinOps
      o += `<rect x="438" y="86" width="384" height="76" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.4"/>`;
      o += ok(458, 124);
      o += t(478, 108, 'Desligamento automático + Budget Alert', 'b2');
      o += t(478, 126, 'Desliga testes fora do expediente (~65% economia).', 'mini');
      o += t(478, 144, 'Alerta em 50%, 80% e 100% + Tags (dono, ambiente).', 'mini');

      // Bloco 2 AZs
      o += `<rect x="438" y="176" width="384" height="110" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.4"/>`;
      o += t(630, 196, 'Região (ex.: sa-east-1) com 2 AZs independentes', 'b2', 'middle');

      o += r(452, 208, 152, 66, '#ffffff', 6, 1.4);
      o += `<rect x="452" y="208" width="152" height="20" rx="6" fill="${TEAL}"/>`;
      o += t(528, 222, 'AZ-a (Prédio 1)', 'mini claro', 'middle');
      o += t(528, 245, 'App + Banco', 'b2', 'middle');
      o += t(528, 263, 'Energia própria', 'mini', 'middle');

      o += p('M606 241 H652', 'none', IND, 2.2) + p('M646 236 L654 241 L646 246', 'none', IND, 2);
      o += t(630, 232, 'réplica', 'mini', 'middle');

      o += r(656, 208, 152, 66, '#ffffff', 6, 1.4);
      o += `<rect x="656" y="208" width="152" height="20" rx="6" fill="${IND}"/>`;
      o += t(732, 222, 'AZ-b (Prédio 2)', 'mini claro', 'middle');
      o += t(732, 245, 'App + Standby', 'b2', 'middle');
      o += t(732, 263, 'Assume se AZ-a cair', 'mini', 'middle');
      return svg(860, 320, o);
    } },
  umlScrumKanban: { legenda: 'O Scrum organiza entregas em Sprints fechadas com rituais curtos (Planning, Daily, Review). O Kanban usa fluxo contínuo com limite de WIP para evitar tarefas travadas.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed', RED = '#dc2626';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'SCRUM (SPRINTS) VS KANBAN (FLUXO CONTÍNUO COM LIMITE WIP)', 'b2', 'middle');

      // Painel Esquerdo: Scrum
      o += sombra(22, 44, 396, 256, 8);
      o += `<rect x="22" y="44" width="396" height="256" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="22" y="44" width="396" height="28" rx="8" fill="${IND}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="23" y="62" width="394" height="10" fill="${IND}"/>`;
      o += t(36, 63, '1. Scrum (Ciclos fixos de 2 semanas)', 'b2 claro');

      // 4 etapas Scrum em 2x2 conectado
      o += `<rect x="38" y="88" width="166" height="62" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.4"/>`;
      o += t(121, 110, '1. Backlog', 'b2', 'middle');
      o += t(121, 128, 'Lista priorizada', 'mini', 'middle');
      o += t(121, 142, 'Planning escolhe itens', 'mini', 'middle');

      o += p('M206 119 H232', 'none', IND, 2.2) + p('M225 114 L234 119 L225 124', 'none', IND, 2);

      o += `<rect x="236" y="88" width="166" height="62" rx="6" fill="#f5f3ff" stroke="${ROX2}" stroke-width="1.4"/>`;
      o += t(319, 110, '2. Sprint (2 sem.)', 'b2', 'middle');
      o += t(319, 128, 'Escopo protegido', 'mini', 'middle');
      o += t(319, 142, 'Time constrói e testa', 'mini', 'middle');

      o += p('M319 152 V170', 'none', ROX2, 2.2) + p('M314 164 L319 172 L324 164', 'none', ROX2, 2);

      o += `<rect x="236" y="174" width="166" height="62" rx="6" fill="#fffbeb" stroke="${AMB}" stroke-width="1.4"/>`;
      o += t(319, 196, '3. Daily (15 min)', 'b2', 'middle');
      o += t(319, 214, 'Alinhamento diário', 'mini', 'middle');
      o += t(319, 228, 'Destrava impedimentos', 'mini', 'middle');

      o += p('M234 205 H208', 'none', TEAL, 2.2) + p('M215 200 L206 205 L215 210', 'none', TEAL, 2);

      o += `<rect x="38" y="174" width="166" height="62" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.4"/>`;
      o += t(121, 196, '4. Review e Retro', 'b2', 'middle');
      o += t(121, 214, 'Mostra pronto ao cliente', 'mini', 'middle');
      o += t(121, 228, 'Melhora próxima Sprint', 'mini', 'middle');

      o += `<rect x="38" y="250" width="364" height="36" rx="6" fill="#f8fafc" stroke="${BORDA}" stroke-width="1.2"/>`;
      o += t(220, 272, 'Brilha em produtos novos com entregas quinzenais.', 'mini', 'middle');

      // Painel Direito: Kanban
      o += sombra(442, 44, 396, 256, 8);
      o += `<rect x="442" y="44" width="396" height="256" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.7"/>`;
      o += `<rect x="442" y="44" width="396" height="28" rx="8" fill="${TEAL}" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="443" y="62" width="394" height="10" fill="${TEAL}"/>`;
      o += t(456, 63, '2. Kanban (Fluxo contínuo + Limite WIP)', 'b2 claro');

      // 4 colunas Kanban
      const cols = [
        { x: 454, w: 86, tit: 'A Fazer', cor: IND, bg: '#eef2ff', cards: ['Chamado 1', 'Chamado 2', 'Chamado 3'] },
        { x: 548, w: 94, tit: 'Fazendo', cor: AMB, bg: '#fffbeb', wip: 'WIP max 2', cards: ['Bug API', 'Relatório'] },
        { x: 650, w: 86, tit: 'Revisão', cor: ROX2, bg: '#f5f3ff', cards: ['PR #42'] },
        { x: 744, w: 82, tit: 'Feito', cor: TEAL, bg: '#ecfdf5', cards: ['Deploy', 'Backup'] }
      ];
      cols.forEach(col => {
        o += `<rect x="${col.x}" y="86" width="${col.w}" height="152" rx="6" fill="${col.bg}" stroke="${col.cor}" stroke-width="1.4"/>`;
        o += t(col.x + col.w / 2, 104, col.tit, 'b2', 'middle');
        let cy = 114;
        if (col.wip) {
          o += `<rect x="${col.x + 8}" y="110" width="${col.w - 16}" height="18" rx="9" fill="${RED}"/>`;
          o += t(col.x + col.w / 2, 123, col.wip, 'mini claro', 'middle');
          cy = 136;
        }
        col.cards.forEach((txt, idx) => {
          o += `<rect x="${col.x + 7}" y="${cy + idx * 32}" width="${col.w - 14}" height="24" rx="4" fill="#ffffff" stroke="${col.cor}" stroke-width="1.1"/>`;
          o += t(col.x + col.w / 2, cy + idx * 32 + 16, txt, 'mini', 'middle');
        });
      });

      o += `<rect x="454" y="250" width="372" height="36" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.2"/>`;
      o += t(640, 272, 'Regra de ouro: pare de começar e comece a terminar.', 'mini', 'middle');
      return svg(860, 320, o);
    } },
  dbPlanilhaVsBanco: { legenda: 'Na planilha, repetir o cliente em cada linha gera telefones divergentes e nomes duplicados. No banco relacional, a Ana existe uma única vez em clientes e cada pedido aponta para id=10.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'PLANILHA COM DADOS REPETIDOS VS BANCO RELACIONAL ORGANIZADO', 'b2', 'middle');

      // Lado Esquerdo: Planilha bagunçada
      o += sombra(22, 46, 382, 248, 8);
      o += `<rect x="22" y="46" width="382" height="248" rx="8" fill="#ffffff" stroke="${RED}" stroke-width="1.7"/>`;
      o += `<rect x="22" y="46" width="382" height="28" rx="8" fill="${RED}"/>`;
      o += `<rect x="23" y="64" width="380" height="10" fill="${RED}"/>`;
      o += t(36, 65, 'Planilha única (dados repetidos e conflitantes)', 'b2 claro');

      o += `<rect x="34" y="84" width="358" height="22" rx="4" fill="#fee2e2"/>`;
      o += t(44, 99, 'pedido', 'b2') + t(104, 99, 'cliente', 'b2') + t(198, 99, 'telefone', 'b2') + t(324, 99, 'valor', 'b2');

      const linhas = [
        { y: 110, id: '101', nome: 'Ana Silva', tel: '(11) 98888-1111', val: 'R$ 200', err: false },
        { y: 136, id: '102', nome: 'Ana Silva', tel: '(11) 98888-1111', val: 'R$ 350', err: false },
        { y: 162, id: '...', nome: 'Ana Silva', tel: '(11) 98888-1111', val: '...', err: false },
        { y: 188, id: '130', nome: 'Ana S. (!)', tel: '(11) 97777-2222', val: 'R$ 150', err: true }
      ];
      linhas.forEach(ln => {
        o += `<rect x="34" y="${ln.y}" width="358" height="23" rx="4" fill="${ln.err ? '#fef2f2' : '#f8fafc'}" stroke="${ln.err ? RED : '#e2e8f0'}" stroke-width="${ln.err ? 1.4 : 1}"/>`;
        o += t(44, ln.y + 15, ln.id, 'mini') + t(104, ln.y + 15, ln.nome, ln.err ? 'b2' : 'mini') + t(198, ln.y + 15, ln.tel, ln.err ? 'b2' : 'mini') + t(324, ln.y + 15, ln.val, 'mini');
      });

      o += `<rect x="34" y="224" width="358" height="56" rx="6" fill="#fef2f2" stroke="${RED}" stroke-width="1.3"/>`;
      o += xis(52, 252, 7);
      o += t(70, 244, 'Telefone novo só na linha 130 + nome "Ana S."', 'b2');
      o += t(70, 263, '29 linhas desatualizadas e soma da Ana quebra.', 'mini');

      // Seta central
      o += p('M408 170 H442', 'none', TEAL, 2.6) + p('M434 164 L444 170 L434 176', 'none', TEAL, 2.2);

      // Lado Direito: Banco relacional (2 tabelas ligadas)
      o += sombra(448, 46, 390, 248, 8);
      o += `<rect x="448" y="46" width="390" height="248" rx="8" fill="#ffffff" stroke="${TEAL}" stroke-width="1.7"/>`;
      o += `<rect x="448" y="46" width="390" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="449" y="64" width="388" height="10" fill="${TEAL}"/>`;
      o += t(462, 65, 'Banco Relacional (cada assunto na sua tabela)', 'b2 claro');

      // Tabela clientes
      o += `<rect x="462" y="84" width="362" height="58" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.5"/>`;
      o += `<rect x="462" y="84" width="362" height="22" rx="6" fill="${IND}"/>`;
      o += `<rect x="463" y="96" width="360" height="10" fill="${IND}"/>`;
      o += t(474, 99, 'Tabela: clientes (1 única linha por pessoa)', 'mini claro');
      o += t(474, 127, 'id=10 (PK)   |   Ana Silva   |   (11) 97777-2222', 'b2');

      // Seta FK -> PK
      o += p('M510 166 V146', 'none', AMB, 2.2) + p('M505 152 L510 144 L515 152', 'none', AMB, 2);
      o += `<rect x="522" y="146" width="176" height="18" rx="4" fill="#fffbeb" stroke="${AMB}" stroke-width="1"/>`;
      o += t(610, 159, 'cliente_id aponta para id = 10', 'mini', 'middle');

      // Tabela pedidos
      o += `<rect x="462" y="168" width="362" height="72" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.5"/>`;
      o += `<rect x="462" y="168" width="362" height="22" rx="6" fill="${TEAL}"/>`;
      o += `<rect x="463" y="180" width="360" height="10" fill="${TEAL}"/>`;
      o += t(474, 183, 'Tabela: pedidos (guarda só o número cliente_id)', 'mini claro');
      o += t(474, 206, 'pedido 101  |  cliente_id = 10 (FK)  |  R$ 200,00', 'mini');
      o += t(474, 222, 'pedido 102  |  cliente_id = 10 (FK)  |  R$ 350,00', 'mini');
      o += t(474, 236, 'pedido 130  |  cliente_id = 10 (FK)  |  R$ 150,00', 'mini');

      o += ok(472, 266);
      o += t(492, 270, 'Mudou o telefone? Atualiza 1 linha e corrige 30 pedidos.', 'b2');
      return svg(860, 320, o);
    } },
  dbCacheRedisFluxo: { legenda: 'No padrão Cache-Aside, a aplicação pergunta primeiro ao Redis em RAM (< 1 ms). Só quando não encontra (Cache Miss) ela consulta o PostgreSQL e grava no Redis com prazo TTL.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 28, 'ARQUITETURA HÍBRIDA: APP + REDIS (CACHE EM RAM) + POSTGRESQL', 'b2', 'middle');

      // Box App esquerda
      o += sombra(24, 96, 174, 126, 8);
      o += `<rect x="24" y="96" width="174" height="126" rx="8" fill="#ffffff" stroke="${IND}" stroke-width="1.8"/>`;
      o += `<rect x="24" y="96" width="174" height="28" rx="8" fill="${IND}"/>`;
      o += `<rect x="25" y="114" width="172" height="10" fill="${IND}"/>`;
      o += t(111, 114, 'Aplicação / API', 'b2 claro', 'middle');
      o += t(111, 148, '10.000 usuários', 'b2', 'middle');
      o += t(111, 168, 'abrindo o catálogo', 'mini', 'middle');
      o += t(111, 188, 'ou checando login', 'mini', 'middle');

      // Caminho superior: CACHE HIT (Redis)
      o += p('M198 130 C248 130 248 92 316 92', 'none', TEAL, 2.4) + p('M309 87 L318 92 L309 97', 'none', TEAL, 2);
      o += `<rect x="218" y="64" width="88" height="20" rx="4" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1"/>`;
      o += t(262, 78, '1. GET chave', 'mini', 'middle');

      o += sombra(320, 48, 232, 102, 8);
      o += `<rect x="320" y="48" width="232" height="102" rx="8" fill="#fef2f2" stroke="${RED}" stroke-width="1.8"/>`;
      o += `<rect x="320" y="48" width="232" height="26" rx="8" fill="${RED}"/>`;
      o += `<rect x="321" y="64" width="230" height="10" fill="${RED}"/>`;
      o += t(436, 65, 'Redis (Memória RAM)', 'b2 claro', 'middle');
      o += t(334, 94, 'sessao:tk_9f2a -> {user:42}', 'mini');
      o += t(334, 114, 'catalogo:home  -> [produtos]', 'mini');
      o += `<rect x="334" y="122" width="204" height="20" rx="4" fill="#ffffff" stroke="${RED}" stroke-width="1"/>`;
      o += t(436, 136, 'TTL: EX 300 (expira em 5 min)', 'mini', 'middle');

      // Painel direita superior: HIT
      o += p('M552 92 H600', 'none', TEAL, 2.4) + p('M593 87 L602 92 L593 97', 'none', TEAL, 2);
      o += sombra(606, 48, 230, 102, 8);
      o += `<rect x="606" y="48" width="230" height="102" rx="8" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.8"/>`;
      o += ok(626, 72);
      o += t(646, 76, 'CACHE HIT (achou!)', 'b2');
      o += t(620, 102, 'Responde em menos de 1 ms.', 'mini');
      o += t(620, 120, 'PostgreSQL nem foi incomodado!', 'mini');
      o += t(620, 138, 'Aguenta milhares de acessos/seg.', 'mini');

      // Caminho inferior: CACHE MISS (PostgreSQL)
      o += p('M198 188 C248 188 248 228 316 228', 'none', AMB, 2.4) + p('M309 223 L318 228 L309 233', 'none', AMB, 2);
      o += `<rect x="208" y="218" width="102" height="20" rx="4" fill="#fffbeb" stroke="${AMB}" stroke-width="1"/>`;
      o += t(259, 232, '2. MISS -> SQL', 'mini', 'middle');

      o += sombra(320, 180, 232, 110, 8);
      o += `<rect x="320" y="180" width="232" height="110" rx="8" fill="#eef2ff" stroke="${IND}" stroke-width="1.8"/>`;
      o += `<rect x="320" y="180" width="232" height="26" rx="8" fill="${IND}"/>`;
      o += `<rect x="321" y="196" width="230" height="10" fill="${IND}"/>`;
      o += t(436, 197, 'PostgreSQL (Disco / Oficial)', 'b2 claro', 'middle');
      o += t(334, 224, 'Fonte oficial da verdade.', 'b2');
      o += t(334, 244, 'Guarda pedidos, notas, clientes', 'mini');
      o += t(334, 262, 'com segurança e backup.', 'mini');
      o += t(334, 280, 'Consulta leva ~15 a 50 ms.', 'mini');

      // Seta subindo do Postgres para o Redis (grava cache)
      o += p('M436 180 V154', 'none', AMB, 2.2) + p('M431 160 L436 152 L441 160', 'none', AMB, 2);
      o += `<rect x="446" y="156" width="142" height="18" rx="4" fill="#fffbeb" stroke="${AMB}" stroke-width="1"/>`;
      o += t(517, 169, '3. Salva no Redis (EX 300)', 'mini', 'middle');

      // Painel direita inferior: MISS resumo
      o += sombra(606, 180, 230, 110, 8);
      o += `<rect x="606" y="180" width="230" height="110" rx="8" fill="#fffbeb" stroke="${AMB}" stroke-width="1.6"/>`;
      o += t(620, 206, 'CACHE MISS (1a vez ou expirou)', 'b2');
      o += t(620, 228, '1. Busca dado real no Postgres.', 'mini');
      o += t(620, 248, '2. Cópia para o Redis com TTL.', 'mini');
      o += t(620, 268, '3. Próximos 9.999 cliques viram HIT.', 'mini');
      return svg(860, 320, o);
    } },
  sqlFunilFiltro: { legenda: 'Uma consulta SQL funciona como um funil: FROM traz todas as linhas, WHERE descarta o que não interessa, ORDER BY organiza e LIMIT entrega apenas o topo pedido.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'COMO SELECT, WHERE, ORDER BY E LIMIT FILTRAM UMA TABELA', 'b2', 'middle');

      // Coluna 1: Tabela inicial (FROM pedidos - 6 linhas)
      o += sombra(18, 44, 210, 254, 8);
      o += `<rect x="18" y="44" width="210" height="254" rx="8" fill="#ffffff" stroke="${IND}" stroke-width="1.7"/>`;
      o += `<rect x="18" y="44" width="210" height="28" rx="8" fill="${IND}"/>`;
      o += `<rect x="19" y="62" width="208" height="10" fill="${IND}"/>`;
      o += t(123, 62, '1. FROM pedidos (6 linhas)', 'mini claro', 'middle');

      const rows1 = [
        ['#1 | pago | 300', true],
        ['#2 | cancelado | 900', false],
        ['#3 | pago | 150', true],
        ['#4 | pendente | 80', false],
        ['#5 | pendente | 220', true],
        ['#6 | enviado | 400', true]
      ];
      rows1.forEach(([txt, fica], i) => {
        const y = 84 + i * 33;
        o += `<rect x="28" y="${y}" width="190" height="25" rx="4" fill="${fica ? '#eef2ff' : '#fef2f2'}" stroke="${fica ? IND : RED}" stroke-width="1.1"/>`;
        o += t(36, y + 16, txt, 'mini');
        if (!fica) o += l(34, y + 13, 206, y + 13, RED, 1.3);
      });

      // Seta 1 -> 2
      o += p('M232 168 H254', 'none', IND, 2.2) + p('M248 163 L256 168 L248 173', 'none', IND, 2);

      // Coluna 2: WHERE (sobram 4 linhas)
      o += sombra(260, 44, 204, 254, 8);
      o += `<rect x="260" y="44" width="204" height="254" rx="8" fill="#ffffff" stroke="${AMB}" stroke-width="1.7"/>`;
      o += `<rect x="260" y="44" width="204" height="28" rx="8" fill="${AMB}"/>`;
      o += `<rect x="261" y="62" width="202" height="10" fill="${AMB}"/>`;
      o += t(362, 62, '2. WHERE (descarta 2)', 'mini claro', 'middle');

      o += `<rect x="270" y="80" width="184" height="32" rx="4" fill="#fffbeb" stroke="${AMB}" stroke-width="1"/>`;
      o += t(362, 94, "status <> 'cancelado'", 'mini', 'middle');
      o += t(362, 107, 'AND valor >= 100', 'mini', 'middle');

      const rows2 = ['#1 | pago | 300', '#3 | pago | 150', '#5 | pendente | 220', '#6 | enviado | 400'];
      rows2.forEach((txt, i) => {
        const y = 124 + i * 34;
        o += `<rect x="270" y="${y}" width="184" height="26" rx="4" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.1"/>`;
        o += t(280, y + 17, txt, 'mini');
      });
      o += t(362, 282, 'Saíram #2 (cancelado) e #4 (80)', 'mini', 'middle');

      // Seta 2 -> 3
      o += p('M468 168 H490', 'none', AMB, 2.2) + p('M484 163 L492 168 L484 173', 'none', AMB, 2);

      // Coluna 3: ORDER BY DESC
      o += sombra(496, 44, 166, 254, 8);
      o += `<rect x="496" y="44" width="166" height="254" rx="8" fill="#ffffff" stroke="${IND}" stroke-width="1.7"/>`;
      o += `<rect x="496" y="44" width="166" height="28" rx="8" fill="${IND}"/>`;
      o += `<rect x="497" y="62" width="164" height="10" fill="${IND}"/>`;
      o += t(579, 62, '3. ORDER BY DESC', 'mini claro', 'middle');

      const rows3 = ['#6 | 400 (1o)', '#1 | 300 (2o)', '#5 | 220 (3o)', '#3 | 150 (4o)'];
      rows3.forEach((txt, i) => {
        const y = 94 + i * 42;
        const top = i < 2;
        o += `<rect x="506" y="${y}" width="146" height="30" rx="5" fill="${top ? '#eef2ff' : '#f8fafc'}" stroke="${top ? IND : '#cbd5e1'}" stroke-width="${top ? 1.5 : 1}"/>`;
        o += t(579, y + 19, txt, top ? 'b2' : 'mini', 'middle');
      });
      o += l(504, 173, 654, 173, RED, 1.5, '4 3');
      o += t(579, 282, 'Corte do LIMIT 2', 'mini', 'middle');

      // Seta 3 -> 4
      o += p('M666 126 H688', 'none', TEAL, 2.2) + p('M682 121 L690 126 L682 131', 'none', TEAL, 2);

      // Coluna 4: LIMIT 2 (Resultado final)
      o += sombra(694, 68, 148, 180, 8);
      o += `<rect x="694" y="68" width="148" height="180" rx="8" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.9"/>`;
      o += `<rect x="694" y="68" width="148" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="695" y="86" width="146" height="10" fill="${TEAL}"/>`;
      o += t(768, 86, '4. LIMIT 2 (Saída)', 'mini claro', 'middle');

      o += `<rect x="704" y="110" width="128" height="32" rx="5" fill="#ffffff" stroke="${TEAL}" stroke-width="1.3"/>`;
      o += t(768, 130, '#6  |  R$ 400', 'b2', 'middle');
      o += `<rect x="704" y="152" width="128" height="32" rx="5" fill="#ffffff" stroke="${TEAL}" stroke-width="1.3"/>`;
      o += t(768, 172, '#1  |  R$ 300', 'b2', 'middle');
      o += ok(714, 214);
      o += t(732, 218, 'Tela rápida,', 'mini');
      o += t(732, 232, 'só 2 linhas!', 'mini');
      return svg(860, 320, o);
    } },
  sqlGroupByBaldes: { legenda: 'O GROUP BY separa as linhas em baldes por categoria, calcula COUNT e SUM em cada balde e depois o HAVING filtra apenas os grupos prontos que batem na condição.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'GROUP BY EM BALDES + SUM/COUNT + FILTRO HAVING', 'b2', 'middle');

      // Esquerda: Linhas soltas
      o += sombra(20, 48, 214, 246, 8);
      o += `<rect x="20" y="48" width="214" height="246" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.6"/>`;
      o += `<rect x="20" y="48" width="214" height="26" rx="8" fill="${IND}"/>`;
      o += `<rect x="21" y="64" width="212" height="10" fill="${IND}"/>`;
      o += t(127, 65, 'Linhas filtradas (WHERE)', 'mini claro', 'middle');

      const itens = [
        ['#1 | pago | 300', '#ecfdf5', TEAL],
        ['#3 | pago | 150', '#ecfdf5', TEAL],
        ['#7 | pago | 250', '#ecfdf5', TEAL],
        ['#6 | enviado | 400', '#eef2ff', IND],
        ['#5 | pendente | 220', '#fffbeb', AMB]
      ];
      itens.forEach(([txt, bg, cor], i) => {
        const y = 86 + i * 38;
        o += `<rect x="30" y="${y}" width="194" height="28" rx="5" fill="${bg}" stroke="${cor}" stroke-width="1.3"/>`;
        o += t(127, y + 18, txt, 'mini', 'middle');
      });

      // Setas para os 3 baldes
      o += p('M236 112 H286', 'none', TEAL, 2.2) + p('M280 107 L288 112 L280 117', 'none', TEAL, 2);
      o += p('M236 186 H286', 'none', IND, 2.2) + p('M280 181 L288 186 L280 191', 'none', IND, 2);
      o += p('M236 254 H286', 'none', AMB, 2.2) + p('M280 249 L288 254 L280 259', 'none', AMB, 2);

      // Centro: 3 Baldes do GROUP BY status
      const balde = (y, tit, cor, bg, linhasTxt, resumo) => {
        let s = sombra(292, y, 274, 72, 8);
        s += `<rect x="292" y="${y}" width="274" height="72" rx="8" fill="${bg}" stroke="${cor}" stroke-width="1.7"/>`;
        s += `<rect x="292" y="${y}" width="274" height="22" rx="8" fill="${cor}"/>`;
        s += `<rect x="293" y="${y + 12}" width="272" height="10" fill="${cor}"/>`;
        s += t(304, y + 15, tit, 'mini claro');
        s += t(304, y + 40, linhasTxt, 'mini');
        s += t(304, y + 59, resumo, 'b2');
        return s;
      };
      o += balde(52, 'Balde: status = "pago"', TEAL, '#ecfdf5', 'Entraram: 300 + 150 + 250', 'COUNT = 3   |   SUM = R$ 700');
      o += balde(138, 'Balde: status = "enviado"', IND, '#eef2ff', 'Entrou: 400', 'COUNT = 1   |   SUM = R$ 400');
      o += balde(224, 'Balde: status = "pendente"', AMB, '#fffbeb', 'Entrou: 220', 'COUNT = 1   |   SUM = R$ 220');

      // Seta para HAVING
      o += p('M568 170 H604', 'none', BORDA, 2.2) + p('M598 165 L606 170 L598 175', 'none', BORDA, 2);

      // Direita: HAVING COUNT(*) >= 2
      o += sombra(610, 48, 228, 246, 8);
      o += `<rect x="610" y="48" width="228" height="246" rx="8" fill="#ffffff" stroke="${TEAL}" stroke-width="1.8"/>`;
      o += `<rect x="610" y="48" width="228" height="26" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="611" y="64" width="226" height="10" fill="${TEAL}"/>`;
      o += t(724, 65, 'HAVING COUNT(*) >= 2', 'mini claro', 'middle');

      o += `<rect x="622" y="88" width="204" height="58" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.5"/>`;
      o += ok(640, 117);
      o += t(658, 111, 'pago (3 pedidos)', 'b2');
      o += t(658, 130, 'PASSA! Total = R$ 700', 'mini');

      o += `<rect x="622" y="160" width="204" height="52" rx="6" fill="#fef2f2" stroke="${RED}" stroke-width="1.2"/>`;
      o += xis(640, 186, 7);
      o += t(658, 181, 'enviado (1) e pendente (1)', 'b2');
      o += t(658, 199, 'Ficam de fora do HAVING.', 'mini');

      o += `<rect x="622" y="226" width="204" height="54" rx="6" fill="#f8fafc" stroke="${BORDA}" stroke-width="1.1"/>`;
      o += t(724, 248, 'WHERE filtra LINHAS antes.', 'b2', 'middle');
      o += t(724, 266, 'HAVING filtra BALDES depois.', 'mini', 'middle');
      return svg(860, 320, o);
    } },
  sqlTransacaoPix: { legenda: 'Numa transferência PIX dentro de BEGIN...COMMIT, se faltar luz no meio o ROLLBACK devolve o dinheiro para a Ana. E na escrita manual, o WHERE decide se altera 1 linha ou a tabela inteira.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'TRANSAÇÃO ACID (EXEMPLO DO PIX) E O PERIGO DO UPDATE SEM WHERE', 'b2', 'middle');

      // Painel Esquerdo: Transação PIX (BEGIN -> COMMIT / ROLLBACK)
      o += sombra(20, 44, 494, 254, 8);
      o += `<rect x="20" y="44" width="494" height="254" rx="8" fill="#ffffff" stroke="${IND}" stroke-width="1.7"/>`;
      o += `<rect x="20" y="44" width="494" height="28" rx="8" fill="${IND}"/>`;
      o += `<rect x="21" y="62" width="492" height="10" fill="${IND}"/>`;
      o += t(34, 63, '1. Transação ACID: PIX de R$ 500 da Ana para o Carlos', 'b2 claro');

      // Passo 1: BEGIN
      o += `<rect x="34" y="84" width="136" height="62" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.4"/>`;
      o += t(102, 104, 'BEGIN;', 'b2', 'middle');
      o += t(102, 122, 'Ana: R$ 1.000', 'mini', 'middle');
      o += t(102, 137, 'Carlos: R$ 200', 'mini', 'middle');

      o += p('M172 115 H196', 'none', IND, 2.2) + p('M190 110 L198 115 L190 120', 'none', IND, 2);

      // Passo 2: 2 UPDATEs
      o += `<rect x="200" y="84" width="154" height="62" rx="6" fill="#fffbeb" stroke="${AMB}" stroke-width="1.4"/>`;
      o += t(277, 103, 'Operações em lote:', 'b2', 'middle');
      o += t(277, 121, '1) Ana: -500 (500)', 'mini', 'middle');
      o += t(277, 137, '2) Carlos: +500 (700)', 'mini', 'middle');

      // Bifurcação: COMMIT vs ROLLBACK
      o += p('M356 104 L388 104', 'none', TEAL, 2.2) + p('M382 99 L390 104 L382 109', 'none', TEAL, 2);
      o += p('M277 148 V212 H388', 'none', RED, 2.2) + p('M382 207 L390 212 L382 217', 'none', RED, 2);
      o += `<rect x="200" y="164" width="154" height="24" rx="4" fill="#fef2f2" stroke="${RED}" stroke-width="1.1"/>`;
      o += t(277, 180, 'Caiu a luz no passo 2!', 'mini', 'middle');

      // COMMIT box
      o += `<rect x="394" y="80" width="108" height="74" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.5"/>`;
      o += ok(410, 99);
      o += t(426, 103, 'COMMIT;', 'b2');
      o += t(404, 124, 'Ana: R$ 500', 'mini');
      o += t(404, 141, 'Carlos: R$ 700', 'mini');

      // ROLLBACK box
      o += `<rect x="394" y="176" width="108" height="78" rx="6" fill="#fef2f2" stroke="${RED}" stroke-width="1.5"/>`;
      o += xis(410, 196, 6);
      o += t(424, 200, 'ROLLBACK;', 'b2');
      o += t(404, 220, 'Desfaz tudo!', 'mini');
      o += t(404, 237, 'Ana volta 1.000', 'mini');

      o += `<rect x="34" y="264" width="468" height="24" rx="4" fill="#f8fafc" stroke="${BORDA}" stroke-width="1"/>`;
      o += t(268, 280, 'Regra ACID: ou os dois UPDATEs gravam juntos, ou nenhum grava.', 'mini', 'middle');

      // Painel Direito: UPDATE sem WHERE vs com WHERE
      o += sombra(530, 44, 310, 254, 8);
      o += `<rect x="530" y="44" width="310" height="254" rx="8" fill="#ffffff" stroke="${RED}" stroke-width="1.7"/>`;
      o += `<rect x="530" y="44" width="310" height="28" rx="8" fill="${RED}"/>`;
      o += `<rect x="531" y="62" width="308" height="10" fill="${RED}"/>`;
      o += t(544, 63, '2. UPDATE sem WHERE vs com WHERE', 'b2 claro');

      // Sem WHERE (perigo)
      o += `<rect x="544" y="84" width="282" height="86" rx="6" fill="#fef2f2" stroke="${RED}" stroke-width="1.4"/>`;
      o += xis(562, 104, 7);
      o += t(578, 108, 'UPDATE clientes SET ativo = 0;', 'b2');
      o += t(556, 128, '[id=1] ativo=0   [id=2] ativo=0', 'mini');
      o += t(556, 144, '[id=3] ativo=0   [id=42] ativo=0', 'mini');
      o += t(556, 162, 'ZEROU TODOS OS 840 CLIENTES!', 'b2');

      // Com WHERE (seguro)
      o += `<rect x="544" y="182" width="282" height="102" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.5"/>`;
      o += ok(562, 202);
      o += t(578, 206, '... WHERE id = 42;', 'b2');
      o += t(556, 226, '[id=1] intacto   [id=2] intacto', 'mini');
      o += t(556, 242, '[id=3] intacto   [id=42] ATUALIZADO', 'b2');
      o += t(556, 266, 'Sempre rode SELECT com o mesmo WHERE antes!', 'mini');
      return svg(860, 320, o);
    } },
  dbBackupRegra321: { legenda: 'A regra 3-2-1 protege o banco contra falha de disco e ransomware, mas o backup só é confiável depois de passar por um teste real de restore em homologação.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'REGRA DE BACKUP 3-2-1, TESTE DE RESTORE E RPO VS RTO', 'b2', 'middle');

      // Topo: 3 cópias em fluxo
      const box = (x, w, cor, bg, tit, l1, l2) => {
        let s = sombra(x, 46, w, 92, 8);
        s += `<rect x="${x}" y="46" width="${w}" height="92" rx="8" fill="${bg}" stroke="${cor}" stroke-width="1.6"/>`;
        s += `<rect x="${x}" y="46" width="${w}" height="24" rx="8" fill="${cor}"/>`;
        s += `<rect x="${x + 1}" y="60" width="${w - 2}" height="10" fill="${cor}"/>`;
        s += t(x + w / 2, 62, tit, 'mini claro', 'middle');
        s += t(x + w / 2, 92, l1, 'b2', 'middle');
        s += t(x + w / 2, 114, l2, 'mini', 'middle');
        return s;
      };
      o += box(22, 184, IND, '#eef2ff', 'Cópia 1: Produção', 'PostgreSQL / MySQL', 'Servidor principal (ativo)');
      o += p('M208 92 H234', 'none', IND, 2.2) + p('M228 87 L236 92 L228 97', 'none', IND, 2);
      o += box(238, 184, AMB, '#fffbeb', 'Cópia 2: Local (NAS)', 'pg_dump / mysqldump', 'Disco separado da VM');
      o += p('M424 92 H450', 'none', TEAL, 2.2) + p('M444 87 L452 92 L444 97', 'none', TEAL, 2);
      o += box(454, 184, TEAL, '#ecfdf5', 'Cópia 3: Fora (Nuvem)', 'S3 / Blob Imutável', 'Protegida de ransomware');
      o += p('M640 92 H666', 'none', TEAL, 2.2) + p('M660 87 L668 92 L660 97', 'none', TEAL, 2);
      o += box(670, 168, TEAL, '#ffffff', 'Teste de Restore', 'pg_restore mensal', 'Valida se sobe limpo!');

      // Base: Linha do tempo RPO vs RTO
      o += sombra(22, 158, 816, 138, 8);
      o += `<rect x="22" y="158" width="816" height="138" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.6"/>`;
      o += `<rect x="22" y="158" width="816" height="26" rx="8" fill="${BORDA}"/>`;
      o += `<rect x="23" y="174" width="814" height="10" fill="${BORDA}"/>`;
      o += t(36, 175, 'Linha do tempo de um desastre: entendendo RPO e RTO', 'b2 claro');

      // Eixo horizontal
      o += l(60, 232, 800, 232, BORDA, 2.4);

      // Marco 1: Ultimo backup (03:00)
      o += `<circle cx="120" cy="232" r="8" fill="${TEAL}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += t(120, 214, 'Último Backup', 'b2', 'middle');
      o += t(120, 256, '03:00', 'mini', 'middle');

      // Faixa RPO
      o += `<rect x="134" y="218" width="280" height="28" rx="6" fill="#fffbeb" stroke="${AMB}" stroke-width="1.5"/>`;
      o += t(274, 236, 'RPO: dados perdidos (até 13h)', 'b2', 'middle');

      // Marco 2: Desastre (16:00)
      o += `<circle cx="428" cy="232" r="9" fill="${RED}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += t(428, 212, 'Servidor caiu!', 'b2', 'middle');
      o += t(428, 256, '16:00', 'mini', 'middle');

      // Faixa RTO
      o += `<rect x="444" y="218" width="276" height="28" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.5"/>`;
      o += t(582, 236, 'RTO: tempo para voltar no ar', 'b2', 'middle');

      // Marco 3: Sistema restaurado (16:45)
      o += `<circle cx="736" cy="232" r="8" fill="${TEAL}" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += t(736, 214, 'Sistema Online', 'b2', 'middle');
      o += t(736, 256, '16:45', 'mini', 'middle');

      o += t(430, 282, 'RPO mede quanto dado você perde para trás. RTO mede quanto tempo o sistema fica parado para frente.', 'mini', 'middle');
      return svg(860, 320, o);
    } },
  pooMundoRealParaCodigo: { legenda: 'POO começa no mundo real: primeiro você enxerga os dados e ações de uma coisa real (uma ficha de consulta), transforma em um molde neutro e só depois escreve na linguagem do projeto.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed';
      let o = r(6, 6, 848, 328, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'DO MUNDO REAL AO CÓDIGO: COMO NASCE UMA CLASSE EM POO', 'b2', 'middle');

      // Etapa 1: Mundo Real (Ficha física na clínica)
      o += sombra(20, 46, 246, 264, 8);
      o += `<rect x="20" y="46" width="246" height="264" rx="8" fill="#fffbeb" stroke="${AMB}" stroke-width="1.8"/>`;
      o += `<rect x="20" y="46" width="246" height="28" rx="8" fill="${AMB}"/>`;
      o += `<rect x="21" y="64" width="244" height="10" fill="${AMB}"/>`;
      o += t(143, 64, '1. Mundo Real (na recepção)', 'b2 claro', 'middle');

      // Desenho de prancheta / ficha
      o += `<rect x="38" y="88" width="210" height="148" rx="6" fill="#ffffff" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<rect x="108" y="80" width="70" height="14" rx="4" fill="${BORDA}"/>`;
      o += t(143, 112, 'FICHA DE CONSULTA', 'b2', 'middle');
      o += l(48, 120, 238, 120, '#cbd5e1', 1);
      o += t(50, 138, 'Paciente: Carla Souza', 'mini');
      o += t(50, 156, 'Médico: Dr. Marcos', 'mini');
      o += t(50, 174, 'Horário: 14:00', 'mini');
      o += t(50, 192, 'Status: Agendada', 'mini');
      o += `<rect x="50" y="204" width="84" height="22" rx="4" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1"/>`;
      o += t(92, 219, '[Confirmar]', 'mini', 'middle');
      o += `<rect x="142" y="204" width="92" height="22" rx="4" fill="#eef2ff" stroke="${IND}" stroke-width="1"/>`;
      o += t(188, 219, '[Remarcar]', 'mini', 'middle');

      o += t(143, 258, 'Na vida real, toda ficha já tem', 'mini', 'middle');
      o += t(143, 274, 'DADOS anotados + AÇÕES possíveis.', 'b2', 'middle');
      o += t(143, 294, '(Ainda não falamos de código!)', 'mini', 'middle');

      // Seta 1 -> 2
      o += p('M270 174 H296', 'none', AMB, 2.4) + p('M290 169 L298 174 L290 179', 'none', AMB, 2);

      // Etapa 2: Molde Conceitual (independente de linguagem)
      o += sombra(302, 46, 236, 264, 8);
      o += `<rect x="302" y="46" width="236" height="264" rx="8" fill="#ffffff" stroke="${IND}" stroke-width="1.8"/>`;
      o += `<rect x="302" y="46" width="236" height="28" rx="8" fill="${IND}"/>`;
      o += `<rect x="303" y="64" width="234" height="10" fill="${IND}"/>`;
      o += t(420, 64, '2. Molde (sem linguagem)', 'b2 claro', 'middle');

      o += `<rect x="318" y="88" width="204" height="148" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.5"/>`;
      o += t(420, 108, 'CLASSE: ConsultaMedica', 'b2', 'middle');
      o += l(318, 118, 522, 118, IND, 1.2);
      o += t(330, 136, 'Atributos (o que ela TEM):', 'b2');
      o += t(330, 154, '- paciente, médico, horário', 'mini');
      o += t(330, 170, '- confirmada (sim/nao)', 'mini');
      o += l(318, 180, 522, 180, IND, 1.2);
      o += t(330, 198, 'Métodos (o que ela FAZ):', 'b2');
      o += t(330, 216, '+ confirmar()   + remarcar()', 'mini');

      o += t(420, 258, 'Esse desenho e universal:', 'mini', 'middle');
      o += t(420, 274, 'vale para Java, Python, C# e JS.', 'b2', 'middle');
      o += t(420, 294, 'Só muda a roupa da sintaxe.', 'mini', 'middle');

      // Seta 2 -> 3
      o += p('M542 174 H568', 'none', ROX2, 2.4) + p('M562 169 L570 174 L562 179', 'none', ROX2, 2);

      // Etapa 3: Código em 3 linguagens
      o += sombra(574, 46, 266, 264, 8);
      o += `<rect x="574" y="46" width="266" height="264" rx="8" fill="#ffffff" stroke="${TEAL}" stroke-width="1.8"/>`;
      o += `<rect x="574" y="46" width="266" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="575" y="64" width="264" height="10" fill="${TEAL}"/>`;
      o += t(707, 64, '3. Vira código em qualquer língua', 'b2 claro', 'middle');

      // Mini card Python
      o += `<rect x="588" y="86" width="238" height="62" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.2"/>`;
      o += t(598, 102, 'Python:', 'b2');
      o += t(598, 118, 'class ConsultaMedica:', 'mini');
      o += t(598, 134, '  def confirmar(self): ...', 'mini');

      // Mini card Java / C#
      o += `<rect x="588" y="156" width="238" height="62" rx="6" fill="#f5f3ff" stroke="${ROX2}" stroke-width="1.2"/>`;
      o += t(598, 172, 'Java / C#:', 'b2');
      o += t(598, 188, 'class ConsultaMedica {', 'mini');
      o += t(598, 204, '  void confirmar() { ... } }', 'mini');

      // Mini card JS / TS
      o += `<rect x="588" y="226" width="238" height="62" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.2"/>`;
      o += t(598, 242, 'JavaScript / TypeScript:', 'b2');
      o += t(598, 258, 'class ConsultaMedica {', 'mini');
      o += t(598, 274, '  confirmar() { ... } }', 'mini');

      o += t(707, 302, 'Mesmo conceito, 3 sintaxes!', 'mini', 'middle');
      return svg(860, 340, o);
    } },
  pooCofreVidaReal: { legenda: 'No mundo real, você não abre o cofre do banco com a mão para mudar seu saldo: você usa o painel do caixa eletrônico, que confere senha e saldo antes de liberar o dinheiro.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'ENCAPSULAMENTO NO MUNDO REAL: GAVETA ABERTA VS CAIXA ELETRÔNICO', 'b2', 'middle');

      // Esquerda: Gaveta aberta (sem encapsulamento)
      o += sombra(20, 46, 394, 248, 8);
      o += `<rect x="20" y="46" width="394" height="248" rx="8" fill="#fef2f2" stroke="${RED}" stroke-width="1.8"/>`;
      o += `<rect x="20" y="46" width="394" height="28" rx="8" fill="${RED}"/>`;
      o += `<rect x="21" y="64" width="392" height="10" fill="${RED}"/>`;
      o += t(36, 65, 'Sem Encapsulamento: gaveta de dinheiro destrancada', 'b2 claro');

      o += `<rect x="44" y="92" width="144" height="90" rx="6" fill="#ffffff" stroke="${RED}" stroke-width="1.5"/>`;
      o += t(116, 114, 'Qualquer pessoa', 'b2', 'middle');
      o += t(116, 134, 'ou qualquer tela', 'mini', 'middle');
      o += t(116, 158, 'saldo = -9999', 'b2', 'middle');

      o += p('M192 138 H238', 'none', RED, 2.4) + p('M232 133 L240 138 L232 143', 'none', RED, 2);

      o += `<rect x="244" y="92" width="152" height="90" rx="6" fill="#fee2e2" stroke="${RED}" stroke-width="1.5" stroke-dasharray="5 3"/>`;
      o += t(320, 116, 'GAVETA ABERTA', 'b2', 'middle');
      o += t(320, 138, 'public saldo', 'mini', 'middle');
      o += t(320, 162, 'Aceita tudo sem checar!', 'mini', 'middle');

      o += `<rect x="44" y="202" width="352" height="72" rx="6" fill="#ffffff" stroke="${RED}" stroke-width="1.3"/>`;
      o += xis(64, 238, 8);
      o += t(84, 228, 'Resultado na vida real e no sistema:', 'b2');
      o += t(84, 248, 'Alguém grava saldo negativo ou valor absurdo', 'mini');
      o += t(84, 264, 'e ninguém descobre qual tela causou o prejuízo.', 'mini');

      // Direita: Caixa Eletrônico (com encapsulamento)
      o += sombra(442, 46, 398, 248, 8);
      o += `<rect x="442" y="46" width="398" height="248" rx="8" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.8"/>`;
      o += `<rect x="442" y="46" width="398" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="443" y="64" width="396" height="10" fill="${TEAL}"/>`;
      o += t(458, 65, 'Com Encapsulamento: cofre trancado + painel de ações', 'b2 claro');

      // Painel publico
      o += `<rect x="458" y="92" width="144" height="94" rx="6" fill="#ffffff" stroke="${IND}" stroke-width="1.5"/>`;
      o += t(530, 112, 'Painel Público (+)', 'b2', 'middle');
      o += `<rect x="470" y="122" width="120" height="22" rx="4" fill="#eef2ff" stroke="${IND}" stroke-width="1"/>`;
      o += t(530, 137, 'depositar(valor)', 'mini', 'middle');
      o += `<rect x="470" y="152" width="120" height="22" rx="4" fill="#eef2ff" stroke="${IND}" stroke-width="1"/>`;
      o += t(530, 167, 'sacar(valor)', 'mini', 'middle');

      o += p('M606 138 H642', 'none', TEAL, 2.4) + p('M636 133 L644 138 L636 143', 'none', TEAL, 2);

      // Cofre privado
      o += `<rect x="648" y="92" width="176" height="94" rx="6" fill="#ffffff" stroke="${TEAL}" stroke-width="2"/>`;
      o += `<rect x="648" y="92" width="176" height="24" rx="6" fill="${TEAL}"/>`;
      o += `<rect x="649" y="106" width="174" height="10" fill="${TEAL}"/>`;
      o += t(736, 108, 'COFRE TRANCADO (-)', 'mini claro', 'middle');
      o += t(736, 134, 'private saldo', 'b2', 'middle');
      o += t(736, 154, 'Valida: valor > 0?', 'mini', 'middle');
      o += t(736, 170, 'Valida: tem saldo?', 'mini', 'middle');

      o += `<rect x="458" y="202" width="366" height="72" rx="6" fill="#ffffff" stroke="${TEAL}" stroke-width="1.3"/>`;
      o += ok(478, 238);
      o += t(498, 228, 'A própria classe protege suas regras:', 'b2');
      o += t(498, 248, 'Só o método sacar() ou depositar() mexe no cofre.', 'mini');
      o += t(498, 264, 'Conceito igual em Java, C#, Python e TypeScript.', 'mini');
      return svg(860, 320, o);
    } },
  pooHerancaLegoReal: { legenda: 'No mundo real, uma loja não fabrica um carrinho fixo para cada combinação de frete e cupom: ela encaixa peças independentes (Composição) como blocos de Lego.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'NO MUNDO REAL: PEÇA RÍGIDA (HERANÇA) VS BLOCOS DE ENCAIXE (COMPOSIÇÃO)', 'b2', 'middle');

      // Esquerda: Herança rígida explodindo
      o += sombra(20, 46, 386, 248, 8);
      o += `<rect x="20" y="46" width="386" height="248" rx="8" fill="#fef2f2" stroke="${RED}" stroke-width="1.7"/>`;
      o += `<rect x="20" y="46" width="386" height="28" rx="8" fill="${RED}"/>`;
      o += `<rect x="21" y="64" width="384" height="10" fill="${RED}"/>`;
      o += t(34, 65, 'Herança forçada: 1 molde novo para cada combinação', 'b2 claro');

      o += `<rect x="148" y="86" width="130" height="28" rx="5" fill="#ffffff" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += t(213, 104, 'Pedido', 'b2', 'middle');
      o += l(213, 114, 118, 138, RED, 1.5) + l(213, 114, 308, 138, RED, 1.5);

      o += `<rect x="44" y="138" width="148" height="28" rx="5" fill="#ffffff" stroke="${RED}" stroke-width="1.3"/>`;
      o += t(118, 156, 'PedidoSedex', 'mini', 'middle');
      o += `<rect x="234" y="138" width="148" height="28" rx="5" fill="#ffffff" stroke="${RED}" stroke-width="1.3"/>`;
      o += t(308, 156, 'PedidoMotoboy', 'mini', 'middle');

      o += l(118, 166, 118, 188, RED, 1.5) + l(308, 166, 308, 188, RED, 1.5);
      o += `<rect x="34" y="188" width="168" height="28" rx="5" fill="#fee2e2" stroke="${RED}" stroke-width="1.3"/>`;
      o += t(118, 206, 'PedidoSedexComCupom', 'mini', 'middle');
      o += `<rect x="224" y="188" width="168" height="28" rx="5" fill="#fee2e2" stroke="${RED}" stroke-width="1.3"/>`;
      o += t(308, 206, 'PedidoMotoboyComCupom', 'mini', 'middle');

      o += xis(44, 256, 7);
      o += t(62, 251, 'Explosão de subclasses!', 'b2');
      o += t(62, 269, 'Entrou "Frete Grátis"? Precisa duplicar tudo.', 'mini');

      // Direita: Composição (Peças de Lego)
      o += sombra(426, 46, 414, 248, 8);
      o += `<rect x="426" y="46" width="414" height="248" rx="8" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.7"/>`;
      o += `<rect x="426" y="46" width="414" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="427" y="64" width="412" height="10" fill="${TEAL}"/>`;
      o += t(440, 65, 'Composição ("tem um"): encaixe de peças independentes', 'b2 claro');

      // Caixa principal Pedido
      o += `<rect x="444" y="94" width="146" height="122" rx="8" fill="#ffffff" stroke="${IND}" stroke-width="1.8"/>`;
      o += t(517, 116, 'Pedido', 'b2', 'middle');
      o += t(517, 138, 'tem 1 Cliente', 'mini', 'middle');
      o += t(517, 158, 'tem 1 Frete', 'mini', 'middle');
      o += t(517, 178, 'tem 1 Cupom', 'mini', 'middle');
      o += t(517, 202, 'Troca sem recriar!', 'mini', 'middle');

      // 3 peças encaixáveis à direita
      const pecas = [
        { y: 92, cor: IND, bg: '#eef2ff', tit: 'Peça: Cliente', sub: 'Ana Silva (Curitiba)' },
        { y: 140, cor: TEAL, bg: '#ffffff', tit: 'Peça: Frete', sub: 'Sedex / Motoboy / Retira' },
        { y: 188, cor: AMB, bg: '#fffbeb', tit: 'Peça: Desconto', sub: 'Cupom 10% / VIP / Nenhum' }
      ];
      pecas.forEach(pc => {
        o += p(`M590 ${pc.y + 18} H624`, 'none', pc.cor, 2.2) + p(`M618 ${pc.y + 13} L626 ${pc.y + 18} L618 ${pc.y + 23}`, 'none', pc.cor, 2);
        o += `<rect x="630" y="${pc.y}" width="194" height="38" rx="6" fill="${pc.bg}" stroke="${pc.cor}" stroke-width="1.5"/>`;
        o += t(642, pc.y + 16, pc.tit, 'b2');
        o += t(642, pc.y + 31, pc.sub, 'mini');
      });

      o += ok(448, 256);
      o += t(468, 252, 'Pedido TEM UM Frete (não É UM Frete).', 'b2');
      o += t(468, 270, 'Mudou de Sedex para Motoboy? Só troca a peça encaixada.', 'mini');
      return svg(860, 320, o);
    } },
  pooTomadaPolimorfismo: { legenda: 'Na parede, a tomada padrão 3 pinos (Interface) aceita qualquer aparelho sem saber o circuito interno dele. No sistema, o Checkout chama pagar(valor) e cada meio executa do seu jeito.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'POLIMORFISMO NO MUNDO REAL: A TOMADA PADRÃO -> INTERFACE NO CÓDIGO', 'b2', 'middle');

      // Metade superior: Mundo Real (Tomada 3 pinos)
      o += sombra(20, 44, 820, 114, 8);
      o += `<rect x="20" y="44" width="820" height="114" rx="8" fill="#fffbeb" stroke="${AMB}" stroke-width="1.6"/>`;
      o += t(34, 64, '1. No mundo real: a parede não tem "if (notebook) ... else if (monitor)"', 'b2');

      // Tomada
      o += `<rect x="44" y="78" width="184" height="64" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.6"/>`;
      o += `<circle cx="72" cy="110" r="14" fill="#f1f5f9" stroke="${BORDA}" stroke-width="1.4"/>`;
      o += `<circle cx="66" cy="110" r="2.5" fill="${BORDA}"/><circle cx="78" cy="110" r="2.5" fill="${BORDA}"/><circle cx="72" cy="103" r="2.5" fill="${BORDA}"/>`;
      o += t(96, 105, 'TOMADA PADRÃO', 'b2');
      o += t(96, 123, 'Contrato: 3 pinos', 'mini');

      // Setas para 3 aparelhos
      o += p('M232 110 H282', 'none', AMB, 2.2) + p('M276 105 L284 110 L276 115', 'none', AMB, 2);

      const aparelhos = [
        { x: 290, tit: 'Notebook', sub: 'Carrega bateria' },
        { x: 472, tit: 'Monitor', sub: 'Acende tela IPS' },
        { x: 654, tit: 'Cafeteira', sub: 'Esquenta água' }
      ];
      aparelhos.forEach(ap => {
        o += `<rect x="${ap.x}" y="78" width="166" height="64" rx="7" fill="#ffffff" stroke="${AMB}" stroke-width="1.4"/>`;
        o += t(ap.x + 83, 104, ap.tit, 'b2', 'middle');
        o += t(ap.x + 83, 124, ap.sub, 'mini', 'middle');
      });

      // Seta conectando mundo real -> código
      o += p('M430 160 V176', 'none', IND, 2.4) + p('M425 170 L430 178 L435 170', 'none', IND, 2);

      // Metade inferior: Código (Checkout -> Interface MetodoPagamento)
      o += sombra(20, 180, 820, 118, 8);
      o += `<rect x="20" y="180" width="820" height="118" rx="8" fill="#ffffff" stroke="${IND}" stroke-width="1.7"/>`;
      o += t(34, 200, '2. No sistema: o Checkout só conhece o contrato pagar(valor)', 'b2');

      o += `<rect x="44" y="214" width="184" height="68" rx="8" fill="#eef2ff" stroke="${IND}" stroke-width="1.6"/>`;
      o += t(136, 238, 'Interface: Pagamento', 'b2', 'middle');
      o += t(136, 258, 'pagar(valor)', 'b2', 'middle');
      o += t(136, 274, '(Mesmo plugue para todos)', 'mini', 'middle');

      o += p('M232 248 H282', 'none', IND, 2.2) + p('M276 243 L284 248 L276 253', 'none', IND, 2);

      const meios = [
        { x: 290, cor: TEAL, bg: '#ecfdf5', tit: 'PagamentoPix', sub: 'Gera QR Code' },
        { x: 472, cor: IND, bg: '#eef2ff', tit: 'PagamentoCartao', sub: 'Cobra adquirente' },
        { x: 654, cor: ROX2, bg: '#f5f3ff', tit: 'PagamentoBoleto', sub: 'Emite linha digitavel' }
      ];
      meios.forEach(m => {
        o += `<rect x="${m.x}" y="214" width="166" height="68" rx="7" fill="${m.bg}" stroke="${m.cor}" stroke-width="1.5"/>`;
        o += t(m.x + 83, 240, m.tit, 'b2', 'middle');
        o += t(m.x + 83, 260, m.sub, 'mini', 'middle');
      });
      return svg(860, 320, o);
    } },
  pooSolidCozinhaReal: { legenda: 'Responsabilidade Única (SRP) no mundo real: em vez de uma pessoa sozinha cozinhar, cobrar no caixa e fazer entrega (Classe Deus), cada estação cuida de uma função clara.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'SOLID NO MUNDO REAL: RESTAURANTE DE 1 PESSOA VS ESTAÇÕES SEPARADAS', 'b2', 'middle');

      // Esquerda: 1 pessoa faz tudo (Classe Deus)
      o += sombra(20, 46, 366, 248, 8);
      o += `<rect x="20" y="46" width="366" height="248" rx="8" fill="#fef2f2" stroke="${RED}" stroke-width="1.8"/>`;
      o += `<rect x="20" y="46" width="366" height="28" rx="8" fill="${RED}"/>`;
      o += `<rect x="21" y="64" width="364" height="10" fill="${RED}"/>`;
      o += t(34, 65, 'Sem SRP: "Classe Deus" faz tudo sozinha', 'b2 claro');

      o += `<rect x="44" y="88" width="318" height="122" rx="8" fill="#ffffff" stroke="${RED}" stroke-width="1.5"/>`;
      o += t(203, 110, 'RestauranteTudoEmUm (2.000 linhas)', 'b2', 'middle');
      o += t(62, 134, '1. Calcula média / fecha pedido (Regra)', 'mini');
      o += t(62, 154, '2. Grava direto no PostgreSQL (Banco)', 'mini');
      o += t(62, 174, '3. Dispara e-mail pelo SMTP (Aviso)', 'mini');
      o += t(62, 194, '4. Gera PDF de boleto (Relatório)', 'mini');

      o += xis(48, 248, 7);
      o += t(66, 242, 'Mudou o layout do e-mail?', 'b2');
      o += t(66, 260, 'Você arrisca quebrar o cálculo de nota e o banco!', 'mini');

      // Seta
      o += p('M390 170 H424', 'none', TEAL, 2.4) + p('M418 165 L426 170 L418 175', 'none', TEAL, 2);

      // Direita: Estações separadas (SRP + DIP)
      o += sombra(430, 46, 410, 248, 8);
      o += `<rect x="430" y="46" width="410" height="248" rx="8" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.8"/>`;
      o += `<rect x="430" y="46" width="410" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="431" y="64" width="408" height="10" fill="${TEAL}"/>`;
      o += t(444, 65, 'Com SRP: cada peça tem 1 papel claro', 'b2 claro');

      const est = [
        { y: 88, cor: IND, bg: '#eef2ff', tit: 'Cozinha -> Boletim / Regra', desc: 'Só calcula média e regras de negócio (fácil de testar).' },
        { y: 146, cor: TEAL, bg: '#ffffff', tit: 'Arquivo -> MatriculaRepository', desc: 'Só salva e lê dados (pode trocar Postgres por Memória).' },
        { y: 204, cor: AMB, bg: '#fffbeb', tit: 'Entrega -> NotificadorAluno', desc: 'Só dispara aviso (e-mail, WhatsApp ou SMS).' }
      ];
      est.forEach(e => {
        o += `<rect x="446" y="${e.y}" width="378" height="48" rx="6" fill="${e.bg}" stroke="${e.cor}" stroke-width="1.5"/>`;
        o += t(458, e.y + 19, e.tit, 'b2');
        o += t(458, e.y + 37, e.desc, 'mini');
      });

      o += ok(454, 274);
      o += t(474, 278, 'Mudar 1 estação não quebra as outras duas.', 'b2');
      return svg(860, 320, o);
    } },
  gitFluxoBasico: { legenda: 'No Git, seus arquivos passam por três áreas locais (Pasta -> Staging -> Commit) antes de subir para o GitHub com git push.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', ROX2 = '#7c3aed';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'AS 4 ÁREAS DO GIT: DO SEU COMPUTADOR ATÉ O GITHUB', 'b2', 'middle');
      const cols = [
        { x: 20, cor: AMB, bg: '#fffbeb', tit: '1. Pasta de Trabalho', l1: 'Arquivos editados', l2: 'no seu editor', l3: 'git status mostra' },
        { x: 230, cor: IND, bg: '#eef2ff', tit: '2. Staging (Caixa)', l1: 'O que você separou', l2: 'para entrar na foto', l3: 'git add arquivo' },
        { x: 440, cor: TEAL, bg: '#ecfdf5', tit: '3. Repo Local (.git)', l1: 'Histórico salvo no PC', l2: 'com hash e mensagem', l3: 'git commit -m "..."' },
        { x: 650, cor: ROX2, bg: '#f5f3ff', tit: '4. GitHub (Remoto)', l1: 'Cópia na nuvem para', l2: 'equipe e Pull Request', l3: 'git push / git pull' }
      ];
      cols.forEach((c, i) => {
        o += sombra(c.x, 54, 188, 174, 8);
        o += `<rect x="${c.x}" y="54" width="188" height="174" rx="8" fill="${c.bg}" stroke="${c.cor}" stroke-width="1.8"/>`;
        o += `<rect x="${c.x}" y="54" width="188" height="28" rx="8" fill="${c.cor}"/>`;
        o += `<rect x="${c.x + 1}" y="72" width="186" height="10" fill="${c.cor}"/>`;
        o += t(c.x + 94, 72, c.tit, 'mini claro', 'middle');
        o += t(c.x + 94, 114, c.l1, 'b2', 'middle');
        o += t(c.x + 94, 136, c.l2, 'mini', 'middle');
        o += `<rect x="${c.x + 14}" y="168" width="160" height="36" rx="6" fill="#ffffff" stroke="${c.cor}" stroke-width="1.2"/>`;
        o += t(c.x + 94, 190, c.l3, 'mini', 'middle');
        if (i < 3) {
          o += p(`M${c.x + 190} 140 H${c.x + 224}`, 'none', BORDA, 2.2) + p(`M${c.x + 218} 135 L${c.x + 226} 140 L${c.x + 218} 145`, 'none', BORDA, 2);
        }
      });
      o += `<rect x="20" y="248" width="818" height="44" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.3"/>`;
      o += t(429, 274, 'Volta para casa: git pull traz os commits da equipe do GitHub para o seu Repo Local e atualiza sua pasta.', 'b2', 'middle');
      return svg(860, 320, o);
    } },
  gitConflitoMerge: { legenda: 'Conflito de merge acontece quando duas branches alteraram a mesma linha. Você escolhe o texto final, remove os marcadores <<< === >>> e faz git add + git commit.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'COMO LER E RESOLVER UM CONFLITO DE MERGE NO GIT', 'b2', 'middle');
      // Esquerda: Arquivo com marcadores
      o += sombra(20, 46, 412, 248, 8);
      o += `<rect x="20" y="46" width="412" height="248" rx="8" fill="#1e1b2e" stroke="${RED}" stroke-width="1.8"/>`;
      o += `<rect x="20" y="46" width="412" height="28" rx="8" fill="${RED}"/>`;
      o += `<rect x="21" y="64" width="410" height="10" fill="${RED}"/>`;
      o += t(34, 65, '1. O que o Git escreve no arquivo em conflito', 'b2 claro');
      o += `<rect x="34" y="88" width="384" height="46" rx="4" fill="#312e81"/>`;
      o += t(44, 106, '<<<<<<< HEAD (sua branch atual)', 'mini claro');
      o += t(44, 124, 'const taxaEntrega = 12;', 'b2 claro');
      o += t(44, 152, '=======', 'b2 claro');
      o += `<rect x="34" y="164" width="384" height="46" rx="4" fill="#064e3b"/>`;
      o += t(44, 182, 'const taxaEntrega = 15;', 'b2 claro');
      o += t(44, 200, '>>>>>>> feature/novo-frete (branch que chegou)', 'mini claro');
      o += `<rect x="34" y="224" width="384" height="54" rx="5" fill="#fef2f2"/>`;
      o += t(44, 244, 'O Git não adivinha qual valor é o certo.', 'b2');
      o += t(44, 264, 'Ele pausa o merge e pede para você decidir.', 'mini');
      // Seta
      o += p('M436 170 H464', 'none', TEAL, 2.4) + p('M458 165 L466 170 L458 175', 'none', TEAL, 2);
      // Direita: Resolução em 3 passos
      o += sombra(470, 46, 370, 248, 8);
      o += `<rect x="470" y="46" width="370" height="248" rx="8" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.8"/>`;
      o += `<rect x="470" y="46" width="370" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="471" y="64" width="368" height="10" fill="${TEAL}"/>`;
      o += t(484, 65, '2. Como resolver em 3 passos limpos', 'b2 claro');
      const passos = [
        { y: 88, tit: 'Passo 1: Edite o arquivo', desc: 'Deixe só a linha final (const taxaEntrega = 15;) e apague <<< === >>>.' },
        { y: 152, tit: 'Passo 2: Marque como resolvido', desc: 'Rode: git add frete.js' },
        { y: 216, tit: 'Passo 3: Conclua o merge', desc: 'Rode: git commit (ou git merge --abort se quiser cancelar).' }
      ];
      passos.forEach(ps => {
        o += `<rect x="484" y="${ps.y}" width="342" height="52" rx="6" fill="#ffffff" stroke="${TEAL}" stroke-width="1.3"/>`;
        o += t(496, ps.y + 20, ps.tit, 'b2');
        o += t(496, ps.y + 39, ps.desc, 'mini');
      });
      return svg(860, 320, o);
    } },
  webAuthJwtCookies: { legenda: 'Cookie + Session guarda o estado do login no servidor/Redis (ótimo para sites tradicionais). Token JWT vai no Header Authorization: Bearer (padrão em APIs e apps mobile).',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'AUTENTICAÇÃO NA WEB: COOKIE + SESSION VS TOKEN JWT (BEARER)', 'b2', 'middle');
      // Esquerda: Cookie + Session
      o += sombra(20, 46, 398, 248, 8);
      o += `<rect x="20" y="46" width="398" height="248" rx="8" fill="#ffffff" stroke="${IND}" stroke-width="1.8"/>`;
      o += `<rect x="20" y="46" width="398" height="28" rx="8" fill="${IND}"/>`;
      o += `<rect x="21" y="64" width="396" height="10" fill="${IND}"/>`;
      o += t(34, 65, '1. Cookie + Session (estado no servidor)', 'b2 claro');
      o += `<rect x="34" y="88" width="370" height="46" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.2"/>`;
      o += t(46, 107, 'Login OK -> Servidor cria sessão no Redis/Banco', 'b2');
      o += t(46, 125, 'Devolve header: Set-Cookie: sid=9f2a; HttpOnly; Secure', 'mini');
      o += `<rect x="34" y="146" width="370" height="52" rx="6" fill="#f8fafc" stroke="${BORDA}" stroke-width="1.1"/>`;
      o += t(46, 166, 'Próximos cliques: navegador envia o Cookie sozinho', 'b2');
      o += t(46, 184, 'Servidor consulta sid=9f2a no Redis para saber quem e.', 'mini');
      o += ok(48, 242);
      o += t(68, 236, 'Fácil derrubar sessão na hora (basta apagar no Redis).', 'b2');
      o += t(68, 254, 'HttpOnly impede JavaScript (XSS) de roubar o cookie.', 'mini');
      // Direita: JWT Bearer
      o += sombra(442, 46, 398, 248, 8);
      o += `<rect x="442" y="46" width="398" height="248" rx="8" fill="#ffffff" stroke="${TEAL}" stroke-width="1.8"/>`;
      o += `<rect x="442" y="46" width="398" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="443" y="64" width="396" height="10" fill="${TEAL}"/>`;
      o += t(456, 65, '2. Token JWT no Header (stateless para APIs)', 'b2 claro');
      o += `<rect x="456" y="88" width="370" height="46" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.2"/>`;
      o += t(468, 107, 'Login OK -> API devolve token assinado (3 partes)', 'b2');
      o += t(468, 125, 'Header.Payload(user_id, exp).AssinaturaSecreta', 'mini');
      o += `<rect x="456" y="146" width="370" height="52" rx="6" fill="#f8fafc" stroke="${BORDA}" stroke-width="1.1"/>`;
      o += t(468, 166, 'App/Front envia: Authorization: Bearer eyJhbG...', 'b2');
      o += t(468, 184, 'API valida a assinatura matematica sem ir ao banco.', 'mini');
      o += `<rect x="456" y="212" width="370" height="66" rx="6" fill="#fffbeb" stroke="${AMB}" stroke-width="1.2"/>`;
      o += t(468, 234, 'Cuidado: o Payload do JWT é legível (Base64)!', 'b2');
      o += t(468, 254, 'Nunca coloque senha no JWT e use validade curta (15 min).', 'mini');
      return svg(860, 320, o);
    } },
  linuxPermissoesPipes: { legenda: 'No Linux, o pipe (|) liga a saída de um comando na entrada do próximo. Já as permissões rwx (4+2+1) controlam dono, grupo e outros sem precisar usar chmod 777.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'LINUX PRODUTIVO: PIPES EM CADEIA (|) E ANATOMIA DO CHMOD', 'b2', 'middle');
      // Topo: Fluxo de Pipe
      o += sombra(20, 44, 820, 106, 8);
      o += `<rect x="20" y="44" width="820" height="106" rx="8" fill="#ffffff" stroke="${IND}" stroke-width="1.7"/>`;
      o += t(34, 65, '1. Pipe (|): transforma 50.000 linhas de log em 5 linhas úteis em 1 segundo', 'b2');
      const etapas = [
        { x: 34, w: 224, cor: IND, bg: '#eef2ff', cmd: 'cat /var/log/auth.log', sub: 'Joga 50.000 linhas na saída' },
        { x: 306, w: 234, cor: AMB, bg: '#fffbeb', cmd: 'grep "Failed password"', sub: 'Filtra só linhas de erro de login' },
        { x: 588, w: 236, cor: TEAL, bg: '#ecfdf5', cmd: 'tail -n 5', sub: 'Mostra só as 5 últimas tentativas' }
      ];
      etapas.forEach((et, i) => {
        o += `<rect x="${et.x}" y="80" width="${et.w}" height="56" rx="6" fill="${et.bg}" stroke="${et.cor}" stroke-width="1.4"/>`;
        o += t(et.x + et.w / 2, 103, et.cmd, 'b2', 'middle');
        o += t(et.x + et.w / 2, 123, et.sub, 'mini', 'middle');
        if (i < 2) {
          const px = et.x + et.w + 24;
          o += `<rect x="${px - 14}" y="94" width="28" height="28" rx="6" fill="${BORDA}"/>`;
          o += t(px, 113, '|', 'b2 claro', 'middle');
        }
      });
      // Base: Permissões chmod
      o += sombra(20, 166, 820, 132, 8);
      o += `<rect x="20" y="166" width="820" height="132" rx="8" fill="#ffffff" stroke="${TEAL}" stroke-width="1.7"/>`;
      o += t(34, 188, '2. Lendo ls -l e chmod (r = 4 leitura, w = 2 escrita, x = 1 execução)', 'b2');
      const grupos = [
        { x: 34, cor: IND, bg: '#eef2ff', bits: 'rwx (4+2+1 = 7)', quem: 'Dono (user)', desc: 'Le, edita e executa' },
        { x: 256, cor: TEAL, bg: '#ecfdf5', bits: 'r-x (4+0+1 = 5)', quem: 'Grupo (group)', desc: 'Lê e executa (não apaga)' },
        { x: 478, cor: AMB, bg: '#fffbeb', bits: 'r-x (4+0+1 = 5)', quem: 'Outros (others)', desc: 'Só leitura e execução' }
      ];
      grupos.forEach(g => {
        o += `<rect x="${g.x}" y="202" width="206" height="78" rx="6" fill="${g.bg}" stroke="${g.cor}" stroke-width="1.4"/>`;
        o += t(g.x + 103, 224, g.bits, 'b2', 'middle');
        o += t(g.x + 103, 246, g.quem, 'mini', 'middle');
        o += t(g.x + 103, 266, g.desc, 'mini', 'middle');
      });
      o += `<rect x="700" y="202" width="126" height="78" rx="6" fill="#fef2f2" stroke="${RED}" stroke-width="1.4"/>`;
      o += t(763, 226, 'chmod 755', 'b2', 'middle');
      o += t(763, 246, 'Scripts / Pastas', 'mini', 'middle');
      o += t(763, 266, 'Evite 777!', 'b2', 'middle');
      return svg(860, 320, o);
    } },
  sqlCteCase: { legenda: 'Uma CTE (WITH) divide uma consulta complexa em blocos legíveis de cima para baixo, enquanto CASE WHEN classifica cada linha em rótulos sem precisar exportar para o Excel.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'SQL INTERMEDIÁRIO: CTE (WITH) EM BLOCOS + CLASSIFICAÇÃO CASE WHEN', 'b2', 'middle');
      // Esquerda: CTE em 2 blocos
      o += sombra(20, 46, 444, 248, 8);
      o += `<rect x="20" y="46" width="444" height="248" rx="8" fill="#ffffff" stroke="${IND}" stroke-width="1.8"/>`;
      o += `<rect x="20" y="46" width="444" height="28" rx="8" fill="${IND}"/>`;
      o += `<rect x="21" y="64" width="442" height="10" fill="${IND}"/>`;
      o += t(34, 65, '1. CTE (WITH): tabela temporária legível de cima para baixo', 'b2 claro');
      o += `<rect x="34" y="88" width="416" height="78" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.4"/>`;
      o += t(46, 108, 'Bloco 1: WITH totais_cliente AS (...)', 'b2');
      o += t(46, 128, 'SELECT cliente_id, SUM(valor) AS gasto FROM pedidos', 'mini');
      o += t(46, 146, 'WHERE status = "pago" GROUP BY cliente_id', 'mini');
      o += p('M242 168 V188', 'none', IND, 2.2) + p('M237 182 L242 190 L247 182', 'none', IND, 2);
      o += `<rect x="34" y="192" width="416" height="86" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.4"/>`;
      o += t(46, 212, 'Bloco 2: Consulta final limpa usando o Bloco 1', 'b2');
      o += t(46, 232, 'SELECT c.nome, t.gasto FROM totais_cliente t', 'mini');
      o += t(46, 250, 'JOIN clientes c ON c.id = t.cliente_id ORDER BY gasto DESC;', 'mini');
      o += t(46, 268, 'Muito mais fácil de ler do que subquery dentro de subquery!', 'mini');
      // Direita: CASE WHEN
      o += sombra(482, 46, 358, 248, 8);
      o += `<rect x="482" y="46" width="358" height="248" rx="8" fill="#ffffff" stroke="${AMB}" stroke-width="1.8"/>`;
      o += `<rect x="482" y="46" width="358" height="28" rx="8" fill="${AMB}"/>`;
      o += `<rect x="483" y="64" width="356" height="10" fill="${AMB}"/>`;
      o += t(496, 65, '2. CASE WHEN: rotula faixas direto no SQL', 'b2 claro');
      const faixas = [
        { y: 90, reg: 'WHEN gasto >= 1000', res: '-> "Cliente VIP"', bg: '#ecfdf5', cor: TEAL },
        { y: 146, reg: 'WHEN gasto >= 300', res: '-> "Recorrente"', bg: '#eef2ff', cor: IND },
        { y: 202, reg: 'ELSE', res: '-> "Iniciante"', bg: '#fffbeb', cor: AMB }
      ];
      faixas.forEach(fx => {
        o += `<rect x="496" y="${fx.y}" width="330" height="44" rx="6" fill="${fx.bg}" stroke="${fx.cor}" stroke-width="1.3"/>`;
        o += t(508, fx.y + 26, fx.reg, 'mini') + t(696, fx.y + 26, fx.res, 'b2');
      });
      o += t(661, 274, 'Sai pronto para o painel, sem mexer no Excel.', 'mini', 'middle');
      return svg(860, 320, o);
    } },
  deskMontagemPlaca: { legenda: 'Ordem segura de montagem fora e dentro do gabinete: primeiro monte CPU, cooler, RAM e SSD M.2 fora sobre a caixa da placa-mãe; depois instale o espelho, os espaçadores, a placa-mãe, a fonte, a GPU e os cabos.',
    svg: () => {
      let o = t(430, 22, 'ORDEM SEGURA DE MONTAGEM: DA BANCADA ATÉ O PRIMEIRO BOOT', 'b2', 'middle');
      const passos = [
        { x: 18, cor: '#eef2ff', n: '1. Fora do gabinete', l1: 'Sobre a caixa da placa:', l2: 'CPU + Cooler + RAM', l3: '+ SSD M.2 NVMe' },
        { x: 186, cor: '#fff3c9', n: '2. Espelho + Base', l1: 'Encaixe o I/O Shield', l2: 'Confira espaçadores', l3: 'só nos furos da placa' },
        { x: 354, cor: '#e8f1fb', n: '3. Placa + Fonte', l1: 'Parafuse a placa-mae', l2: 'Instale a fonte ATX', l3: 'com fan para baixo' },
        { x: 522, cor: '#f3f0fb', n: '4. GPU + Cabos', l1: 'Encaixe GPU no x16', l2: '24p + EPS 8p + PCIe', l3: '+ F_PANEL (Power SW)' },
        { x: 690, cor: '#e7f5ea', n: '5. Primeiro Boot', l1: 'Chave da fonte em I', l2: 'Cabo HDMI na GPU', l3: 'Aguarde treino RAM' },
      ];
      passos.forEach((ps, i) => {
        o += corpo(ps.x, 44, 150, 114, ps.cor, 7);
        o += t(ps.x + 75, 68, ps.n, 'b2', 'middle');
        o += t(ps.x + 75, 94, ps.l1, 'mini', 'middle');
        o += t(ps.x + 75, 112, ps.l2, 'mini', 'middle');
        o += t(ps.x + 75, 130, ps.l3, 'mini', 'middle');
        if (i < passos.length - 1) o += seta(ps.x + 151, 101, ps.x + 167, 101, 0);
      });
      o += r(18, 174, 824, 34, '#23263a', 6, 1.2);
      o += t(430, 195, 'Montar CPU, RAM e SSD M.2 antes de colocar a placa no gabinete dá muito mais espaço para as mãos e evita forçar a placa.', 'mini claro', 'middle');
      return svg(860, 222, o);
    } },
  fluxoArGabinete: { legenda: 'Fluxo de ar ideal em um gabinete ATX: ventoinhas frontais puxam ar frio (intake), o ar passa pelo cooler da CPU e pela GPU, e as ventoinhas traseira e superiores expulsam o ar quente (exhaust).',
    svg: () => {
      let o = t(430, 22, 'FLUXO DE AR NO GABINETE: AR FRIO ENTRA NA FRENTE, QUENTE SAI ATRÁS E EM CIMA', 'b2', 'middle');
      // Gabinete em corte lateral (x=150..630, y=54..304)
      o += corpo(150, 54, 480, 250, '#1e2430', 10) + r(164, 68, 452, 222, '#141821', 5, 1.4);
      // PSU shroud (compartimento inferior da fonte)
      o += r(166, 236, 448, 52, '#252c3b', 3, 1.2);
      o += r(478, 244, 126, 38, '#11141c', 3, 1.2) + t(541, 267, 'FONTE ATX', 'mini claro', 'middle');
      // Placa-mãe ao fundo + Cooler Torre CPU + GPU
      o += r(320, 82, 240, 148, '#202a38', 4, 1.2);
      o += r(406, 98, 66, 62, '#94a3b8', 4, 1.4) + t(439, 133, 'Cooler CPU', 'mini', 'middle');
      o += r(348, 178, 214, 32, '#334155', 4, 1.4) + t(455, 198, 'Placa de Vídeo (GPU)', 'mini claro', 'middle');
      // 3 Ventoinhas frontais (Intake - esquerda)
      [84, 134, 184].forEach((vy) => {
        o += r(170, vy, 20, 42, '#2563eb', 3, 1.2);
        o += p(`M122 ${vy + 21} H230`, 'none', '#38bdf8', 3.2) + p(`M222 ${vy + 15} L234 ${vy + 21} L222 ${vy + 27}`, 'none', '#38bdf8', 2.6);
      });
      o += t(76, 146, 'AR FRIO', 'b2', 'middle') + t(76, 162, '(Intake)', 'mini', 'middle') + t(76, 176, '3 fans frente', 'mini', 'middle');
      // Fluxo interno passando pelo cooler e GPU
      o += p('M244 128 C310 128 360 128 400 128', 'none', '#38bdf8', 2.8);
      o += p('M478 128 C525 128 552 124 584 124', 'none', '#f97316', 3.2);
      o += p('M244 196 C300 196 330 196 344 196', 'none', '#38bdf8', 2.6);
      // Ventoinha traseira (Exhaust - direita)
      o += r(590, 96, 20, 56, '#dc2626', 3, 1.2);
      o += p('M588 124 H676', 'none', '#ef4444', 3.4) + p('M668 117 L680 124 L668 131', 'none', '#ef4444', 2.8);
      // 2 Ventoinhas superiores (Exhaust - topo)
      [354, 454].forEach((vx) => {
        o += r(vx, 70, 56, 16, '#dc2626', 3, 1.2);
        o += p(`M${vx + 28} 96 V28`, 'none', '#ef4444', 3) + p(`M${vx + 22} 36 L${vx + 28} 26 L${vx + 34} 36`, 'none', '#ef4444', 2.5);
      });
      o += t(746, 118, 'AR QUENTE', 'b2', 'middle') + t(746, 134, '(Exhaust)', 'mini', 'middle') + t(746, 148, 'Traseira + Topo', 'mini', 'middle');
      // Card lateral direito: regra da pressao positiva e lado da fan
      o += corpo(654, 172, 188, 132, '#fff9e6', 7);
      o += t(748, 194, 'Dicas de ouro', 'b2', 'middle');
      o += t(666, 216, '1. Pressão positiva:', 'b2');
      o += t(666, 231, 'Mais ar entrando do que', 'mini') + t(666, 244, 'saindo reduz poeira.', 'mini');
      o += t(666, 266, '2. Lado da ventoinha:', 'b2');
      o += t(666, 281, 'Lado bonito puxa ar;', 'mini') + t(666, 294, 'lado com grade sopra.', 'mini');
      return svg(860, 320, o);
    } },
  infraFibraConectores: { legenda: 'Fibra Monomodo (amarela) leva sinal por quilômetros; Multimodo (aqua/laranja) liga salas e andares. Na ponta, APC (verde, polimento angular) nunca deve ser misturada com UPC (azul, reto).',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'FIBRA ÓPTICA NA PRÁTICA: CABOS, CONECTORES SC/LC E POLIMENTO APC VS UPC', 'b2', 'middle');
      // Esquerda: Monomodo vs Multimodo
      o += sombra(20, 46, 404, 248, 8);
      o += `<rect x="20" y="46" width="404" height="248" rx="8" fill="#ffffff" stroke="${IND}" stroke-width="1.7"/>`;
      o += `<rect x="20" y="46" width="404" height="28" rx="8" fill="${IND}"/>`;
      o += `<rect x="21" y="64" width="402" height="10" fill="${IND}"/>`;
      o += t(34, 65, '1. Cor da capa: Monomodo vs Multimodo', 'b2 claro');
      o += `<rect x="34" y="88" width="376" height="82" rx="6" fill="#fffbeb" stroke="${AMB}" stroke-width="1.6"/>`;
      o += `<rect x="46" y="102" width="76" height="16" rx="8" fill="#eab308" stroke="${BORDA}" stroke-width="1"/>`;
      o += t(134, 114, 'Monomodo (OS2 - Amarela)', 'b2');
      o += t(46, 138, 'Núcleo fino (9 um): 1 feixe de laser reto.', 'mini');
      o += t(46, 156, 'Longas distâncias (rua, ISP, campus até 40+ km).', 'mini');
      o += `<rect x="34" y="184" width="376" height="94" rx="6" fill="#ecfeff" stroke="#0891b2" stroke-width="1.6"/>`;
      o += `<rect x="46" y="198" width="76" height="16" rx="8" fill="#06b6d4" stroke="${BORDA}" stroke-width="1"/>`;
      o += t(134, 210, 'Multimodo (OM3/OM4 - Aqua)', 'b2');
      o += t(46, 234, 'Núcleo largo (50 um): vários feixes refletidos.', 'mini');
      o += t(46, 252, 'Curta distância dentro do prédio/rack (até 300-550m).', 'mini');
      // Direita: APC vs UPC + SC/LC
      o += sombra(442, 46, 398, 248, 8);
      o += `<rect x="442" y="46" width="398" height="248" rx="8" fill="#ffffff" stroke="${TEAL}" stroke-width="1.7"/>`;
      o += `<rect x="442" y="46" width="398" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="443" y="64" width="396" height="10" fill="${TEAL}"/>`;
      o += t(456, 65, '2. Conectores SC / LC e Polimento (Verde x Azul)', 'b2 claro');
      o += `<rect x="456" y="88" width="178" height="102" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.5"/>`;
      o += t(545, 110, 'APC (Verde)', 'b2', 'middle');
      o += t(545, 130, 'Ponta inclinada 8°', 'mini', 'middle');
      o += t(545, 148, 'Menor reflexo de luz', 'mini', 'middle');
      o += t(545, 168, 'Padrão ONU / Provedor', 'mini', 'middle');
      o += `<rect x="646" y="88" width="178" height="102" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.5"/>`;
      o += t(735, 110, 'UPC (Azul)', 'b2', 'middle');
      o += t(735, 130, 'Ponta reta (0°)', 'mini', 'middle');
      o += t(735, 148, 'Comum em switches', 'mini', 'middle');
      o += t(735, 168, 'e módulos SFP (LC)', 'mini', 'middle');
      o += `<rect x="456" y="204" width="368" height="74" rx="6" fill="#fef2f2" stroke="${RED}" stroke-width="1.4"/>`;
      o += xis(476, 241, 7);
      o += t(494, 232, 'Regra de ouro: nunca encaixe Verde em Azul!', 'b2');
      o += t(494, 250, 'Perde sinal (atenuacao alta) e pode riscar o vidro.', 'mini');
      o += t(494, 266, 'SC = quadrado grande (ONU) | LC = compacto duplo (SFP).', 'mini');
      return svg(860, 320, o);
    } },
  rotinaImpressoraSpooler: { legenda: 'Impressora que some toda semana quase sempre está em porta WSD (IP dinâmico). Fixar o IP no roteador/DHCP e usar porta Standard TCP/IP resolve na raiz.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'IMPRESSORA DE REDE: POR QUE FICA OFFLINE E COMO DESTRAVAR O SPOOLER', 'b2', 'middle');
      // Esquerda: WSD (problema)
      o += sombra(20, 46, 396, 248, 8);
      o += `<rect x="20" y="46" width="396" height="248" rx="8" fill="#fef2f2" stroke="${RED}" stroke-width="1.7"/>`;
      o += `<rect x="20" y="46" width="396" height="28" rx="8" fill="${RED}"/>`;
      o += `<rect x="21" y="64" width="394" height="10" fill="${RED}"/>`;
      o += t(34, 65, 'Cenário frágil: Porta WSD + DHCP solto', 'b2 claro');
      o += `<rect x="34" y="88" width="368" height="66" rx="6" fill="#ffffff" stroke="${RED}" stroke-width="1.3"/>`;
      o += t(46, 110, '1. Impressora reiniciou -> DHCP deu outro IP (.84)', 'b2');
      o += t(46, 130, '2. Windows em porta WSD continua procurando o IP antigo', 'mini');
      o += `<rect x="34" y="168" width="368" height="54" rx="6" fill="#fee2e2" stroke="${RED}" stroke-width="1.2"/>`;
      o += xis(52, 195, 7);
      o += t(70, 190, 'Status no PC: "Offline" + fila travada', 'b2');
      o += t(70, 208, 'Usuário manda 10 vezes e o Spooler congela.', 'mini');
      o += t(218, 258, 'Reiniciar o PC não resolve na raiz!', 'b2', 'middle');
      // Direita: IP fixo + Spooler
      o += sombra(442, 46, 398, 248, 8);
      o += `<rect x="442" y="46" width="398" height="248" rx="8" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.7"/>`;
      o += `<rect x="442" y="46" width="398" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="443" y="64" width="396" height="10" fill="${TEAL}"/>`;
      o += t(456, 65, 'Solução definitiva: IP Fixo + Standard TCP/IP', 'b2 claro');
      o += `<rect x="456" y="88" width="370" height="72" rx="6" fill="#ffffff" stroke="${TEAL}" stroke-width="1.3"/>`;
      o += ok(474, 110);
      o += t(492, 114, '1. Reserve o IP da impressora (ex: 192.168.1.250)', 'b2');
      o += t(492, 134, '2. Instale usando porta Standard TCP/IP + driver oficial.', 'mini');
      o += `<rect x="456" y="174" width="370" height="104" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.3"/>`;
      o += t(468, 196, 'Fila travou agora? Destrave o Spooler em 3 comandos:', 'b2');
      o += t(468, 218, '1) net stop spooler', 'mini');
      o += t(468, 236, '2) Limpe C:\\Windows\\System32\\spool\\PRINTERS', 'mini');
      o += t(468, 254, '3) net start spooler', 'mini');
      return svg(860, 320, o);
    } },
  segRansomwareFluxo: { legenda: 'Num ataque de ransomware, cada minuto conta: desconectar a máquina da rede/Wi-Fi impede que a criptografia se espalhe pelas pastas compartilhadas do servidor.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'ANATOMIA DE UM RANSOMWARE E OS PRIMEIROS 5 MINUTOS DE REAÇÃO', 'b2', 'middle');
      const passos = [
        { x: 20, cor: AMB, bg: '#fffbeb', tit: '1. Entrada', l1: 'Anexo falso / RDP', l2: 'exposto na internet' },
        { x: 230, cor: RED, bg: '#fef2f2', tit: '2. Execução', l1: 'Criptografa disco', l2: 'local (.locked)' },
        { x: 440, cor: RED, bg: '#fee2e2', tit: '3. Movimento Lateral', l1: 'Busca pastas SMB', l2: 'e backups na rede' },
        { x: 650, cor: BORDA, bg: '#f1f5f9', tit: '4. Resgate', l1: 'Tela pedindo', l2: 'criptomoeda' }
      ];
      passos.forEach((ps, i) => {
        o += sombra(ps.x, 46, 188, 102, 8);
        o += `<rect x="${ps.x}" y="46" width="188" height="102" rx="8" fill="${ps.bg}" stroke="${ps.cor}" stroke-width="1.6"/>`;
        o += `<rect x="${ps.x}" y="46" width="188" height="24" rx="8" fill="${ps.cor}"/>`;
        o += `<rect x="${ps.x + 1}" y="60" width="186" height="10" fill="${ps.cor}"/>`;
        o += t(ps.x + 94, 62, ps.tit, 'mini claro', 'middle');
        o += t(ps.x + 94, 98, ps.l1, 'b2', 'middle');
        o += t(ps.x + 94, 120, ps.l2, 'mini', 'middle');
        if (i < 3) {
          o += p(`M${ps.x + 190} 97 H${ps.x + 224}`, 'none', RED, 2.2) + p(`M${ps.x + 218} 92 L${ps.x + 226} 97 L${ps.x + 218} 102`, 'none', RED, 2);
        }
      });
      // Base: Contenção
      o += sombra(20, 168, 818, 128, 8);
      o += `<rect x="20" y="168" width="818" height="128" rx="8" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.8"/>`;
      o += `<rect x="20" y="168" width="818" height="26" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="21" y="184" width="816" height="10" fill="${TEAL}"/>`;
      o += t(34, 185, 'Protocolo dos primeiros 5 minutos (o que salva a empresa)', 'b2 claro');
      const acoes = [
        { x: 34, tit: '1. Puxe o cabo / Desligue Wi-Fi', desc: 'Isole a máquina NA HORA para cortar o movimento lateral.' },
        { x: 304, tit: '2. Não desligue nem pague', desc: 'Chaves ou evidências podem estar na RAM; pagar não garante volta.' },
        { x: 574, tit: '3. Limpe e volte Backup 3-2-1', desc: 'Formate a máquina e restaure da cópia offline/imutável.' }
      ];
      acoes.forEach(a => {
        o += `<rect x="${a.x}" y="206" width="250" height="74" rx="6" fill="#ffffff" stroke="${TEAL}" stroke-width="1.3"/>`;
        o += t(a.x + 12, 228, a.tit, 'b2');
        o += t(a.x + 12, 248, a.desc.slice(0, 36), 'mini');
        o += t(a.x + 12, 264, a.desc.slice(36).trim(), 'mini');
      });
      return svg(860, 320, o);
    } },
  umlRequisitosMapa: { legenda: 'Uma única frase do cliente quase sempre mistura Requisito Funcional (o que faz), Requisito Não Funcional (desempenho/segurança) e Regra de Negócio (política da empresa).',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'SEPARANDO UM PEDIDO REAL DO CLIENTE EM RF, RNF E REGRA DE NEGÓCIO', 'b2', 'middle');
      o += sombra(20, 44, 820, 56, 8);
      o += `<rect x="20" y="44" width="820" height="56" rx="8" fill="#ffffff" stroke="${BORDA}" stroke-width="1.6"/>`;
      o += t(430, 68, 'Pedido do cliente: "Quero emitir boleto rápido em até 2 segundos, mas clientes bloqueados não podem comprar."', 'b2', 'middle');
      o += t(430, 88, 'Como o analista quebra essa frase antes de abrir o editor de código:', 'mini', 'middle');
      const cols = [
        { x: 20, cor: IND, bg: '#eef2ff', tit: 'RF (Funcional)', pergunta: 'O QUE o sistema faz?', ex1: '"O sistema deve gerar', ex2: 'boleto bancário para o pedido."', rod: 'Vira tela, rota API e caso de uso.' },
        { x: 300, cor: TEAL, bg: '#ecfdf5', tit: 'RNF (Não Funcional)', pergunta: 'QUÃO rápido / seguro?', ex1: '"A geração deve responder', ex2: 'em até 2 segundos (99,9% SLA)."', rod: 'Define arquitetura, cache e nuvem.' },
        { x: 580, cor: AMB, bg: '#fffbeb', tit: 'RN (Regra de Negócio)', pergunta: 'QUAL política da empresa?', ex1: '"Cliente com título vencido', ex2: 'há 15 dias fica bloqueado."', rod: 'Muda quando a diretoria decide.' }
      ];
      cols.forEach(c => {
        o += p(`M${c.x + 130} 102 V124`, 'none', c.cor, 2.2) + p(`M${c.x + 125} 118 L${c.x + 130} 126 L${c.x + 135} 118`, 'none', c.cor, 2);
        o += sombra(c.x, 128, 260, 168, 8);
        o += `<rect x="${c.x}" y="128" width="260" height="168" rx="8" fill="${c.bg}" stroke="${c.cor}" stroke-width="1.7"/>`;
        o += `<rect x="${c.x}" y="128" width="260" height="28" rx="8" fill="${c.cor}"/>`;
        o += `<rect x="${c.x + 1}" y="146" width="258" height="10" fill="${c.cor}"/>`;
        o += t(c.x + 130, 146, c.tit, 'b2 claro', 'middle');
        o += t(c.x + 130, 178, c.pergunta, 'b2', 'middle');
        o += `<rect x="${c.x + 14}" y="192" width="232" height="52" rx="6" fill="#ffffff" stroke="${c.cor}" stroke-width="1.2"/>`;
        o += t(c.x + 130, 214, c.ex1, 'mini', 'middle');
        o += t(c.x + 130, 232, c.ex2, 'mini', 'middle');
        o += t(c.x + 130, 274, c.rod, 'mini', 'middle');
      });
      return svg(860, 320, o);
    } },
  cloudDockerfileFluxo: { legenda: 'O Dockerfile é a receita que gera a Imagem; o docker-compose.yml sobe API e Banco juntos na mesma rede interna lendo senhas do arquivo .env (que nunca vai para o Git).',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'DO DOCKERFILE AO DOCKER COMPOSE COM .ENV FORA DO GIT', 'b2', 'middle');
      // 1. Dockerfile
      o += sombra(20, 48, 196, 240, 8);
      o += `<rect x="20" y="48" width="196" height="240" rx="8" fill="#ffffff" stroke="${IND}" stroke-width="1.7"/>`;
      o += `<rect x="20" y="48" width="196" height="28" rx="8" fill="${IND}"/>`;
      o += `<rect x="21" y="66" width="194" height="10" fill="${IND}"/>`;
      o += t(118, 66, '1. Dockerfile (Receita)', 'mini claro', 'middle');
      o += t(32, 100, 'FROM node:20-alpine', 'mini');
      o += t(32, 120, 'WORKDIR /app', 'mini');
      o += t(32, 140, 'COPY package*.json .', 'mini');
      o += t(32, 160, 'RUN npm ci', 'mini');
      o += t(32, 180, 'COPY . .', 'mini');
      o += t(32, 200, 'CMD ["node","app.js"]', 'mini');
      o += t(118, 256, 'docker build -t api .', 'b2', 'middle');
      o += p('M218 164 H248', 'none', IND, 2.2) + p('M242 159 L250 164 L242 169', 'none', IND, 2);
      // 2. Imagem
      o += sombra(254, 78, 166, 176, 8);
      o += `<rect x="254" y="78" width="166" height="176" rx="8" fill="#eef2ff" stroke="${IND}" stroke-width="1.7"/>`;
      o += t(337, 108, '2. Imagem', 'b2', 'middle');
      o += t(337, 132, 'api:1.0', 'b2', 'middle');
      o += t(337, 158, 'Pacote fechado,', 'mini', 'middle');
      o += t(337, 176, 'imutável e igual', 'mini', 'middle');
      o += t(337, 194, 'em qualquer PC', 'mini', 'middle');
      o += t(337, 212, 'ou servidor.', 'mini', 'middle');
      o += p('M422 164 H452', 'none', TEAL, 2.2) + p('M446 159 L454 164 L446 169', 'none', TEAL, 2);
      // 3. Docker Compose + Rede interna + .env
      o += sombra(458, 48, 380, 240, 8);
      o += `<rect x="458" y="48" width="380" height="240" rx="8" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.8"/>`;
      o += `<rect x="458" y="48" width="380" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="459" y="66" width="378" height="10" fill="${TEAL}"/>`;
      o += t(648, 66, '3. docker compose up -d (Rede interna)', 'mini claro', 'middle');
      o += `<rect x="476" y="92" width="154" height="84" rx="6" fill="#ffffff" stroke="${IND}" stroke-width="1.4"/>`;
      o += t(553, 114, 'Container: api', 'b2', 'middle');
      o += t(553, 134, 'Porta 3000 -> 80', 'mini', 'middle');
      o += t(553, 154, 'Chama host "db"', 'mini', 'middle');
      o += p('M632 134 H666', 'none', TEAL, 2.2) + p('M660 129 L668 134 L660 139', 'none', TEAL, 2);
      o += `<rect x="670" y="92" width="152" height="84" rx="6" fill="#ffffff" stroke="${TEAL}" stroke-width="1.4"/>`;
      o += t(746, 114, 'Container: db', 'b2', 'middle');
      o += t(746, 134, 'PostgreSQL 16', 'mini', 'middle');
      o += t(746, 154, 'Volume pg_data', 'mini', 'middle');
      o += `<rect x="476" y="196" width="346" height="74" rx="6" fill="#fffbeb" stroke="${AMB}" stroke-width="1.4"/>`;
      o += t(488, 218, 'Arquivo .env (injetado pelo Compose)', 'b2');
      o += t(488, 238, 'DB_PASS=segredo123  |  JWT_SECRET=...', 'mini');
      o += t(488, 256, 'Listamos .env no .gitignore para nunca vazar senha no GitHub!', 'mini');
      return svg(860, 320, o);
    } },
  pooDipMockTeste: { legenda: 'Com Inversão de Dependência (DIP), PedidoService depende só do contrato salvar(). Em produção recebe PostgreSQL; no teste recebe um Fake em memória e roda em 1 ms.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'INVERSÃO DE DEPENDÊNCIA (D): PRODUÇÃO VS TESTE UNITÁRIO EM 1 MS', 'b2', 'middle');
      // Esquerda: PedidoService + Interface
      o += sombra(24, 72, 246, 174, 8);
      o += `<rect x="24" y="72" width="246" height="174" rx="8" fill="#ffffff" stroke="${IND}" stroke-width="1.8"/>`;
      o += `<rect x="24" y="72" width="246" height="28" rx="8" fill="${IND}"/>`;
      o += `<rect x="25" y="90" width="244" height="10" fill="${IND}"/>`;
      o += t(147, 90, 'Regra de Negócio', 'b2 claro', 'middle');
      o += t(147, 126, 'PedidoService', 'b2', 'middle');
      o += t(147, 148, 'constructor(repositorio)', 'mini', 'middle');
      o += `<rect x="42" y="168" width="210" height="58" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.3"/>`;
      o += t(147, 190, 'Contrato (Interface):', 'b2', 'middle');
      o += t(147, 210, 'repositorio.salvar(pedido)', 'mini', 'middle');
      // Bifurcação
      o += p('M272 138 C320 138 320 104 374 104', 'none', TEAL, 2.4) + p('M368 99 L376 104 L368 109', 'none', TEAL, 2);
      o += p('M272 192 C320 192 320 226 374 226', 'none', AMB, 2.4) + p('M368 221 L376 226 L368 231', 'none', AMB, 2);
      // Direita topo: Produção
      o += sombra(380, 48, 456, 108, 8);
      o += `<rect x="380" y="48" width="456" height="108" rx="8" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.8"/>`;
      o += ok(402, 76);
      o += t(422, 80, 'Em Produção: new PedidoService(new PostgresRepo())', 'b2');
      o += t(402, 106, 'Grava o pedido de verdade na tabela PostgreSQL com segurança.', 'mini');
      o += t(402, 128, 'Se amanhã trocar para MySQL, PedidoService nem muda 1 linha.', 'mini');
      // Direita base: Teste
      o += sombra(380, 174, 456, 114, 8);
      o += `<rect x="380" y="174" width="456" height="114" rx="8" fill="#fffbeb" stroke="${AMB}" stroke-width="1.8"/>`;
      o += ok(402, 202);
      o += t(422, 206, 'Nos Testes: new PedidoService(new MemoriaFakeRepo())', 'b2');
      o += t(402, 232, 'Salva num array simples na RAM: sem subir banco, sem internet.', 'mini');
      o += t(402, 254, '50 testes unitários rodam em 1 milissegundo no CI/CD!', 'b2');
      return svg(860, 320, o);
    } },
  dbDiagramaDerLeitura: { legenda: 'Na notação Pé de Galinha (Crow\'s Foot), um tracinho (|) significa "um", a bolinha (o) significa "zero/opcional" e o pé de galinha (<) significa "muitos". Leia sempre olhando para a ponta do outro lado da linha.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'COMO LER UM DIAGRAMA DE BANCO DE DADOS (DER / PÉ DE GALINHA)', 'b2', 'middle');

      // Painel Esquerdo: Os 4 símbolos nas pontas
      o += sombra(20, 44, 344, 254, 8);
      o += `<rect x="20" y="44" width="344" height="254" rx="8" fill="#ffffff" stroke="${IND}" stroke-width="1.7"/>`;
      o += `<rect x="20" y="44" width="344" height="28" rx="8" fill="${IND}"/>`;
      o += `<rect x="21" y="62" width="342" height="10" fill="${IND}"/>`;
      o += t(34, 63, '1. O que significam as pontas da linha', 'b2 claro');

      // Simbolo 1: || (exatamente 1)
      o += l(38, 102, 108, 102, BORDA, 2.2) + l(92, 92, 92, 112, IND, 2.2) + l(100, 92, 100, 112, IND, 2.2);
      o += t(122, 98, 'Exatamente 1 (obrigatório)', 'b2') + t(122, 114, 'Ex: cada pedido tem 1 cliente.', 'mini');

      // Simbolo 2: |o (0 ou 1)
      o += l(38, 152, 108, 152, BORDA, 2.2) + `<circle cx="90" cy="152" r="5" fill="#fff" stroke="${AMB}" stroke-width="2"/>` + l(100, 142, 100, 162, AMB, 2.2);
      o += t(122, 148, 'Zero ou 1 (opcional)', 'b2') + t(122, 164, 'Ex: pedido pode ter 0 ou 1 cupom.', 'mini');

      // Simbolo 3: o< (0 ou muitos)
      o += l(38, 204, 108, 204, BORDA, 2.2) + `<circle cx="84" cy="204" r="5" fill="#fff" stroke="${TEAL}" stroke-width="2"/>` + l(92, 204, 108, 194, TEAL, 2.2) + l(92, 204, 108, 214, TEAL, 2.2);
      o += t(122, 200, 'Zero ou muitos (Pe de galinha)', 'b2') + t(122, 216, 'Ex: cliente tem 0, 1 ou 30 pedidos.', 'mini');

      // Simbolo 4: |< (1 ou muitos)
      o += l(38, 256, 108, 256, BORDA, 2.2) + l(86, 246, 86, 266, IND, 2.2) + l(92, 256, 108, 246, IND, 2.2) + l(92, 256, 108, 266, IND, 2.2);
      o += t(122, 252, '1 ou muitos (pelo menos 1)', 'b2') + t(122, 268, 'Ex: pedido precisa ter >= 1 item.', 'mini');

      // Painel Direito: Exemplo real lido em voz alta
      o += sombra(382, 44, 456, 254, 8);
      o += `<rect x="382" y="44" width="456" height="254" rx="8" fill="#ffffff" stroke="${TEAL}" stroke-width="1.7"/>`;
      o += `<rect x="382" y="44" width="456" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="383" y="62" width="454" height="10" fill="${TEAL}"/>`;
      o += t(396, 63, '2. Lendo um DER real em voz alta (lado FK = pe de galinha)', 'b2 claro');

      // Caixa clientes
      o += `<rect x="398" y="92" width="160" height="114" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.6"/>`;
      o += `<rect x="398" y="92" width="160" height="24" rx="6" fill="${IND}"/>`;
      o += `<rect x="399" y="106" width="158" height="10" fill="${IND}"/>`;
      o += t(478, 108, 'clientes', 'b2 claro', 'middle');
      o += t(408, 136, 'PK  id (INT)', 'b2');
      o += t(408, 156, '    nome (TEXT)', 'mini');
      o += t(408, 174, '    cidade (TEXT)', 'mini');
      o += t(408, 192, '    ativo (INT)', 'mini');

      // Linha 1:N ||------o<
      o += l(558, 148, 654, 148, BORDA, 2.2);
      // Ponta esquerda || (um)
      o += l(566, 138, 566, 158, IND, 2.2) + l(574, 138, 574, 158, IND, 2.2);
      // Ponta direita o< (0 ou muitos)
      o += `<circle cx="630" cy="148" r="5" fill="#fff" stroke="${TEAL}" stroke-width="2"/>`;
      o += l(638, 148, 654, 138, TEAL, 2.2) + l(638, 148, 654, 158, TEAL, 2.2);
      o += t(606, 134, '1 : N', 'b2', 'middle');

      // Caixa pedidos
      o += `<rect x="654" y="92" width="168" height="114" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.6"/>`;
      o += `<rect x="654" y="92" width="168" height="24" rx="6" fill="${TEAL}"/>`;
      o += `<rect x="655" y="106" width="166" height="10" fill="${TEAL}"/>`;
      o += t(738, 108, 'pedidos', 'b2 claro', 'middle');
      o += t(664, 136, 'PK  id (INT)', 'b2');
      o += t(664, 156, 'FK  cliente_id (INT)', 'b2');
      o += t(664, 174, '    status (TEXT)', 'mini');
      o += t(664, 192, '    valor (REAL)', 'mini');

      // Resumo de leitura
      o += `<rect x="398" y="220" width="424" height="64" rx="6" fill="#fffbeb" stroke="${AMB}" stroke-width="1.3"/>`;
      o += t(410, 240, 'Regra: a FK fica SEMPRE no lado do pe de galinha (<).', 'b2');
      o += t(410, 258, 'Leitura: 1 cliente faz 0 ou vários pedidos | cada pedido pertence a 1 único cliente.', 'mini');
      o += t(410, 274, 'Na hora do JOIN: ON pedidos.cliente_id = clientes.id', 'mini');
      return svg(860, 320, o);
    } },
  segOwaspTop3: { legenda: 'As três falhas de segurança mais comuns em sistemas web (SQL Injection, XSS e segredos no Git) nascem de confiar cegamente em dados externos ou subir senhas para o repositório.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', RED = '#dc2626', AMB = '#d97706';
      let o = r(6, 6, 848, 308, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'OWASP BÁSICO: AS 3 FALHAS MAIS COMUNS EM SISTEMAS E COMO BLINDAR', 'b2', 'middle');
      const cards = [
        {
          x: 20, cor: RED, bg: '#fef2f2', tit: '1. SQL Injection',
          err1: "email = \"' OR '1'='1\"",
          err2: 'Concatenar texto no SQL',
          ok1: 'Prepared Statement ($1 / ?)',
          ok2: 'Banco separa comando de dado.'
        },
        {
          x: 300, cor: AMB, bg: '#fffbeb', tit: '2. XSS (Script injetado)',
          err1: '&lt;script&gt;roubaCookie()&lt;/script&gt;',
          err2: 'Renderizar HTML sem escapar',
          ok1: 'Escapar HTML + HttpOnly',
          ok2: 'Navegador exibe como texto puro.'
        },
        {
          x: 580, cor: IND, bg: '#eef2ff', tit: '3. Segredos no Git',
          err1: 'API_KEY="sk-live-982..."',
          err2: 'Commit de .env no GitHub',
          ok1: '.env no .gitignore + Cofre',
          ok2: 'Vazou? Revogue a chave na hora!'
        }
      ];
      cards.forEach(c => {
        o += sombra(c.x, 46, 260, 248, 8);
        o += `<rect x="${c.x}" y="46" width="260" height="248" rx="8" fill="#ffffff" stroke="${c.cor}" stroke-width="1.7"/>`;
        o += `<rect x="${c.x}" y="46" width="260" height="28" rx="8" fill="${c.cor}"/>`;
        o += `<rect x="${c.x + 1}" y="64" width="258" height="10" fill="${c.cor}"/>`;
        o += t(c.x + 130, 64, c.tit, 'b2 claro', 'middle');

        o += `<rect x="${c.x + 12}" y="86" width="236" height="84" rx="6" fill="${c.bg}" stroke="${RED}" stroke-width="1.2"/>`;
        o += xis(c.x + 28, 108, 6);
        o += t(c.x + 44, 112, 'Como acontece o ataque:', 'b2');
        o += t(c.x + 22, 136, c.err1, 'mini');
        o += t(c.x + 22, 156, c.err2, 'mini');

        o += `<rect x="${c.x + 12}" y="182" width="236" height="98" rx="6" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.3"/>`;
        o += ok(c.x + 28, 204);
        o += t(c.x + 46, 208, 'Como corrigir:', 'b2');
        o += t(c.x + 22, 234, c.ok1, 'b2');
        o += t(c.x + 22, 256, c.ok2, 'mini');
      });
      return svg(860, 320, o);
    } },
  linuxRaizComparacao: { legenda: 'No Windows, cada disco ou pendrive ganha uma letra separada (C:, D:, E:). No Linux, tudo existe dentro de uma única árvore a partir da raiz (/): discos extras e pendrives são pendurados dentro de pastas.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706';
      let o = r(6, 6, 848, 258, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'WINDOWS (LETRAS POR DISCO) VS LINUX (ÁRVORE ÚNICA /)', 'b2', 'middle');

      // Lado esquerdo: Windows
      o += sombra(24, 44, 386, 200, 8);
      o += `<rect x="24" y="44" width="386" height="200" rx="8" fill="#ffffff" stroke="${IND}" stroke-width="1.6"/>`;
      o += `<rect x="24" y="44" width="386" height="28" rx="8" fill="${IND}"/>`;
      o += `<rect x="25" y="60" width="384" height="12" fill="${IND}"/>`;
      o += t(217, 63, 'Windows: cada disco vira uma letra', 'b2 claro', 'middle');

      const wDiscos = [
        { x: 42, lbl: 'C:\\', sub: 'SSD Sistema', itens: ['Windows\\', 'Users\\', 'Program Files\\'] },
        { x: 162, lbl: 'D:\\', sub: 'HD Extra', itens: ['Backups\\', 'Projetos\\', 'Videos\\'] },
        { x: 282, lbl: 'E:\\', sub: 'Pendrive', itens: ['Fotos\\', 'PDFs\\', 'ISO\\'] },
      ];
      wDiscos.forEach((d) => {
        o += `<rect x="${d.x}" y="86" width="110" height="142" rx="6" fill="#eef2ff" stroke="${IND}" stroke-width="1.3"/>`;
        o += `<rect x="${d.x + 8}" y="94" width="94" height="26" rx="4" fill="${IND}"/>`;
        o += t(d.x + 55, 111, d.lbl, 'b2 claro', 'middle');
        o += t(d.x + 55, 136, d.sub, 'nota', 'middle');
        d.itens.forEach((it, idx) => o += t(d.x + 55, 162 + idx * 20, it, 'nota', 'middle'));
      });

      // Lado direito: Linux
      o += sombra(448, 44, 388, 200, 8);
      o += `<rect x="448" y="44" width="388" height="200" rx="8" fill="#ffffff" stroke="${TEAL}" stroke-width="1.6"/>`;
      o += `<rect x="448" y="44" width="388" height="28" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="449" y="60" width="386" height="12" fill="${TEAL}"/>`;
      o += t(642, 63, 'Linux: tudo pendurado na raiz /', 'b2 claro', 'middle');

      o += `<rect x="592" y="84" width="100" height="26" rx="6" fill="${BORDA}"/>`;
      o += t(642, 101, '/  (SSD)', 'b2 claro', 'middle');
      o += l(642, 110, 642, 126, BORDA, 1.8);
      o += l(512, 126, 772, 126, BORDA, 1.8);

      const lNos = [
        { x: 462, p: '/home', desc: 'Seus arquivos', tag: 'Mesmo SSD', cor: TEAL, bg: '#ecfdf5' },
        { x: 592, p: '/mnt/dados', desc: 'HD Extra', tag: 'Montado aqui', cor: AMB, bg: '#fffbeb' },
        { x: 722, p: '/media/usb', desc: 'Pendrive', tag: 'Montado aqui', cor: IND, bg: '#eef2ff' },
      ];
      lNos.forEach((n) => {
        o += l(n.x + 50, 126, n.x + 50, 140, BORDA, 1.6);
        o += `<rect x="${n.x}" y="140" width="100" height="88" rx="6" fill="${n.bg}" stroke="${n.cor}" stroke-width="1.4"/>`;
        o += t(n.x + 50, 160, n.p, 'forte', 'middle');
        o += t(n.x + 50, 182, n.desc, 'nota', 'middle');
        o += `<rect x="${n.x + 8}" y="196" width="84" height="22" rx="4" fill="#ffffff" stroke="${n.cor}" stroke-width="1"/>`;
        o += t(n.x + 50, 211, n.tag, 'nota', 'middle');
      });
      return svg(860, 270, o);
    } },
  linuxPastaHome: { legenda: 'Dentro de /home/seu-usuario (atalho ~) ficam suas pastas pessoais e também arquivos ocultos que começam com ponto, como .bashrc e a pasta de chaves .ssh.',
    svg: () => {
      const TEAL = '#0f766e', IND = '#4f46e5', AMB = '#d97706';
      let o = r(6, 6, 848, 224, '#fcfaf5', 10, 1.5);
      o += `<rect x="20" y="18" width="230" height="32" rx="7" fill="${TEAL}"/>`;
      o += t(135, 39, '/home/joao  (atalho: ~)', 'b2 claro', 'middle');
      o += `<rect x="646" y="20" width="194" height="28" rx="14" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.3"/>`;
      o += t(743, 38, 'Escrita livre (sem sudo)', 'nota', 'middle');

      const itens = [
        { x: 20, y: 66, cor: TEAL, bg: '#ecfdf5', nome: 'Documentos/', desc: 'Textos, planilhas e projetos', ex: 'relatorio.pdf, notas.md' },
        { x: 230, y: 66, cor: TEAL, bg: '#ecfdf5', nome: 'Downloads/', desc: 'Tudo baixado no navegador', ex: 'ubuntu.iso, script.sh' },
        { x: 440, y: 66, cor: IND, bg: '#eef2ff', nome: '.ssh/  (oculta)', desc: 'Suas chaves de acesso SSH', ex: 'id_ed25519, config' },
        { x: 650, y: 66, cor: AMB, bg: '#fffbeb', nome: '.bashrc  (oculto)', desc: 'Configuração do seu terminal', ex: 'aliases, cor do prompt' },
      ];
      itens.forEach((it) => {
        o += sombra(it.x, it.y, 190, 114, 7);
        o += `<rect x="${it.x}" y="${it.y}" width="190" height="114" rx="7" fill="${it.bg}" stroke="${it.cor}" stroke-width="1.5"/>`;
        o += `<rect x="${it.x}" y="${it.y}" width="190" height="26" rx="7" fill="${it.cor}"/>`;
        o += `<rect x="${it.x + 1}" y="${it.y + 15}" width="188" height="11" fill="${it.cor}"/>`;
        o += t(it.x + 95, it.y + 18, it.nome, 'b claro', 'middle');
        o += t(it.x + 95, it.y + 52, it.desc, 'nota', 'middle');
        o += `<rect x="${it.x + 12}" y="${it.y + 72}" width="166" height="28" rx="4" fill="#ffffff" stroke="${it.cor}" stroke-width="1"/>`;
        o += t(it.x + 95, it.y + 90, it.ex, 'nota', 'middle');
      });
      o += t(430, 206, 'Dica: arquivos que começam com ponto (.) ficam escondidos. Use "ls -la ~" para revelar todos.', 'nota', 'middle');
      return svg(860, 236, o);
    } },
  linuxPastaEtc: { legenda: 'A pasta /etc guarda quase todas as configurações do Linux e dos serviços em arquivos de texto puro. Como afeta o sistema inteiro, editar exige sudo.',
    svg: () => {
      const IND = '#4f46e5', BORDA = '#1e1b2e', RED = '#dc2626';
      let o = r(6, 6, 848, 224, '#fcfaf5', 10, 1.5);
      o += `<rect x="20" y="18" width="248" height="32" rx="7" fill="${IND}"/>`;
      o += t(144, 39, '/etc  (configurações)', 'b2 claro', 'middle');
      o += `<rect x="630" y="20" width="210" height="28" rx="14" fill="#fef2f2" stroke="${RED}" stroke-width="1.3"/>`;
      o += t(735, 38, 'Protegida: editar exige sudo', 'nota', 'middle');

      const arqs = [
        { y: 64, nome: '/etc/hostname', desc: 'Nome da máquina na rede (ex: srv-backup)' },
        { y: 100, nome: '/etc/hosts', desc: 'Tradução local de nomes para IPs antes do DNS' },
        { y: 136, nome: '/etc/fstab', desc: 'Discos que o sistema monta ao ligar' },
        { y: 172, nome: '/etc/ssh/sshd_config', desc: 'Porta, login com chave e regras do servidor SSH' },
      ];
      arqs.forEach((a) => {
        o += `<rect x="20" y="${a.y}" width="450" height="28" rx="5" fill="#eef2ff" stroke="${IND}" stroke-width="1.2"/>`;
        o += t(32, a.y + 18, a.nome, 'forte');
        o += t(202, a.y + 18, a.desc, 'nota');
      });

      // Preview de arquivo de texto real
      o += sombra(490, 64, 350, 136, 8);
      o += `<rect x="490" y="64" width="350" height="136" rx="8" fill="${BORDA}"/>`;
      o += `<rect x="490" y="64" width="350" height="24" rx="8" fill="#312e81"/>`;
      o += t(506, 80, 'cat /etc/hosts  (texto puro)', 'cmd claro');
      o += t(506, 112, '127.0.0.1   localhost', 'cmd claro');
      o += t(506, 134, '192.168.0.10  erp.empresa.local', 'cmd claro');
      o += t(506, 156, '192.168.0.50  impressora-fin', 'cmd claro');
      o += t(506, 184, 'Editar: sudo nano /etc/hosts', 'cmd claro');
      return svg(860, 236, o);
    } },
  linuxPastaVarLog: { legenda: 'Em /var/log ficam os registros de tudo que acontece no sistema e nos serviços. Quando algo para de funcionar, é o primeiro lugar para investigar.',
    svg: () => {
      const RED = '#dc2626', BORDA = '#1e1b2e';
      let o = r(6, 6, 848, 224, '#fcfaf5', 10, 1.5);
      o += `<rect x="20" y="18" width="256" height="32" rx="7" fill="${RED}"/>`;
      o += t(148, 39, '/var/log  (diário de bordo)', 'b2 claro', 'middle');
      o += `<rect x="626" y="20" width="214" height="28" rx="14" fill="#fef2f2" stroke="${RED}" stroke-width="1.3"/>`;
      o += t(733, 38, 'Acompanhar: tail -f arquivo', 'nota', 'middle');

      const logs = [
        { y: 64, nome: 'syslog / messages', desc: 'Eventos gerais do sistema e hardware' },
        { y: 100, nome: 'auth.log', desc: 'Logins SSH, uso de sudo e falhas de senha' },
        { y: 136, nome: 'nginx/error.log', desc: 'Erros de sites e serviços web rodando' },
        { y: 172, nome: 'apt/history.log', desc: 'Histórico de pacotes instalados/removidos' },
      ];
      logs.forEach((lg) => {
        o += `<rect x="20" y="${lg.y}" width="420" height="28" rx="5" fill="#fef2f2" stroke="${RED}" stroke-width="1.2"/>`;
        o += t(32, lg.y + 18, lg.nome, 'forte');
        o += t(176, lg.y + 18, lg.desc, 'nota');
      });

      o += sombra(460, 64, 380, 136, 8);
      o += `<rect x="460" y="64" width="380" height="136" rx="8" fill="${BORDA}"/>`;
      o += `<rect x="460" y="64" width="380" height="24" rx="8" fill="#7f1d1d"/>`;
      o += t(474, 80, 'tail -n 3 /var/log/auth.log', 'cmd claro');
      o += t(474, 112, '10:14 sshd: Failed password for root', 'cmd claro');
      o += t(474, 136, '10:15 sshd: Accepted publickey for joao', 'cmd claro');
      o += t(474, 160, '10:16 sudo: joao : TTY=pts/0 ; nano', 'cmd claro');
      o += t(474, 186, 'Dica: grep "Failed" /var/log/auth.log', 'cmd claro');
      return svg(860, 236, o);
    } },
  linuxPastaBinUsr: { legenda: 'Os executáveis dos comandos básicos ficam em /bin, e os programas instalados pelo gerenciador de pacotes (apt ou dnf) moram em /usr.',
    svg: () => {
      const AMB = '#d97706', IND = '#4f46e5';
      let o = r(6, 6, 848, 212, '#fcfaf5', 10, 1.5);
      o += `<rect x="20" y="18" width="268" height="32" rx="7" fill="${AMB}"/>`;
      o += t(154, 39, '/bin e /usr  (programas)', 'b2 claro', 'middle');

      // Card /bin
      o += sombra(20, 64, 396, 132, 8);
      o += `<rect x="20" y="64" width="396" height="132" rx="8" fill="#fffbeb" stroke="${AMB}" stroke-width="1.5"/>`;
      o += `<rect x="20" y="64" width="396" height="26" rx="8" fill="${AMB}"/>`;
      o += `<rect x="21" y="79" width="394" height="11" fill="${AMB}"/>`;
      o += t(218, 82, '/bin  (comandos essenciais do sistema)', 'b claro', 'middle');
      o += t(218, 112, 'Executáveis básicos que todo script e terminal usa:', 'nota', 'middle');
      ['ls', 'cp', 'mv', 'cat', 'grep', 'bash'].forEach((cmd, idx) => {
        const cx = 36 + idx * 62;
        o += `<rect x="${cx}" y="128" width="54" height="26" rx="5" fill="#ffffff" stroke="${AMB}" stroke-width="1.2"/>`;
        o += t(cx + 27, 145, cmd, 'forte', 'middle');
      });
      o += t(218, 178, 'Teste no terminal: which ls  (mostra /usr/bin/ls)', 'nota', 'middle');

      // Card /usr
      o += sombra(442, 64, 398, 132, 8);
      o += `<rect x="442" y="64" width="398" height="132" rx="8" fill="#eef2ff" stroke="${IND}" stroke-width="1.5"/>`;
      o += `<rect x="442" y="64" width="398" height="26" rx="8" fill="${IND}"/>`;
      o += `<rect x="443" y="79" width="396" height="11" fill="${IND}"/>`;
      o += t(641, 82, '/usr  (apps instalados via apt / dnf)', 'b claro', 'middle');
      o += t(458, 114, '/usr/bin/    ->  python3, git, docker, firefox, code', 'cmd');
      o += t(458, 138, '/usr/lib/    ->  bibliotecas compartilhadas pelos apps', 'cmd');
      o += t(458, 162, '/usr/share/  ->  ícones, fontes e manuais (man)', 'cmd');
      o += t(458, 184, 'Equivalente ao "Arquivos de Programas" do Windows.', 'nota');
      return svg(860, 224, o);
    } },
  linuxPastaDev: { legenda: 'No Linux, até o hardware aparece como arquivo dentro de /dev: discos SATA (sda), SSDs NVMe (nvme0n1), terminais (tty) e o famoso /dev/null.',
    svg: () => {
      const ROX2 = '#7c3aed';
      let o = r(6, 6, 848, 212, '#fcfaf5', 10, 1.5);
      o += `<rect x="20" y="18" width="276" height="32" rx="7" fill="${ROX2}"/>`;
      o += t(158, 39, '/dev  (hardware como arquivo)', 'b2 claro', 'middle');

      const devs = [
        { x: 20, nome: '/dev/sda', sub: 'HD ou SSD SATA', det: 'Partições: sda1, sda2' },
        { x: 230, nome: '/dev/nvme0n1', sub: 'SSD M.2 NVMe', det: 'Partições: nvme0n1p1' },
        { x: 440, nome: '/dev/tty0', sub: 'Terminal físico', det: 'Tela de texto (Ctrl+Alt+F3)' },
        { x: 650, nome: '/dev/null', sub: 'Buraco negro', det: 'Descarta saída: 2>/dev/null' },
      ];
      devs.forEach((d) => {
        o += sombra(d.x, 64, 190, 108, 7);
        o += `<rect x="${d.x}" y="64" width="190" height="108" rx="7" fill="#f5f3ff" stroke="${ROX2}" stroke-width="1.5"/>`;
        o += `<rect x="${d.x}" y="64" width="190" height="26" rx="7" fill="${ROX2}"/>`;
        o += `<rect x="${d.x + 1}" y="79" width="188" height="11" fill="${ROX2}"/>`;
        o += t(d.x + 95, 82, d.nome, 'b claro', 'middle');
        o += t(d.x + 95, 114, d.sub, 'forte', 'middle');
        o += `<rect x="${d.x + 10}" y="132" width="170" height="26" rx="4" fill="#ffffff" stroke="${ROX2}" stroke-width="1"/>`;
        o += t(d.x + 95, 149, d.det, 'nota', 'middle');
      });
      o += t(430, 196, 'Para ver seus discos reais em /dev e onde cada um está montado, rode: lsblk -f', 'nota', 'middle');
      return svg(860, 224, o);
    } },
  linuxPastaMntMedia: { legenda: 'Diferença prática entre /media e /mnt: /media recebe pendrives montados automaticamente no desktop; /mnt é usado para montagens manuais de discos extras e pastas de rede.',
    svg: () => {
      const TEAL = '#0f766e', IND = '#4f46e5';
      let o = r(6, 6, 848, 212, '#fcfaf5', 10, 1.5);
      o += `<rect x="20" y="18" width="290" height="32" rx="7" fill="${TEAL}"/>`;
      o += t(165, 39, '/media e /mnt  (discos extras)', 'b2 claro', 'middle');

      // /media
      o += sombra(20, 64, 396, 132, 8);
      o += `<rect x="20" y="64" width="396" height="132" rx="8" fill="#ecfdf5" stroke="${TEAL}" stroke-width="1.5"/>`;
      o += `<rect x="20" y="64" width="396" height="26" rx="8" fill="${TEAL}"/>`;
      o += `<rect x="21" y="79" width="394" height="11" fill="${TEAL}"/>`;
      o += t(218, 82, '/media  (automático no Desktop)', 'b claro', 'middle');
      o += t(36, 114, 'Espetou um pendrive ou HD externo USB?', 'forte');
      o += t(36, 138, 'O Linux monta sozinho em:', 'nota');
      o += `<rect x="36" y="150" width="364" height="30" rx="5" fill="#ffffff" stroke="${TEAL}" stroke-width="1.2"/>`;
      o += t(218, 170, '/media/joao/PENDRIVE_BACKUP', 'forte', 'middle');

      // /mnt
      o += sombra(442, 64, 398, 132, 8);
      o += `<rect x="442" y="64" width="398" height="132" rx="8" fill="#eef2ff" stroke="${IND}" stroke-width="1.5"/>`;
      o += `<rect x="442" y="64" width="398" height="26" rx="8" fill="${IND}"/>`;
      o += `<rect x="443" y="79" width="396" height="11" fill="${IND}"/>`;
      o += t(641, 82, '/mnt  (manual em Servidores / Homelab)', 'b claro', 'middle');
      o += t(458, 114, 'Segundo HD interno ou pasta de rede (SMB/NFS):', 'forte');
      o += t(458, 138, 'Você escolhe a pasta e monta com mount ou fstab:', 'nota');
      o += `<rect x="458" y="150" width="366" height="30" rx="5" fill="#ffffff" stroke="${IND}" stroke-width="1.2"/>`;
      o += t(641, 170, 'sudo mount /dev/sdb1 /mnt/dados', 'forte', 'middle');
      return svg(860, 224, o);
    } },
  linuxPastaTmpRoot: { legenda: '/tmp funciona como rascunho temporário que o sistema limpa ao reiniciar. Já /root é a pasta pessoal trancada exclusiva do administrador (root).',
    svg: () => {
      const AMB = '#d97706', BORDA = '#1e1b2e';
      let o = r(6, 6, 848, 206, '#fcfaf5', 10, 1.5);
      o += `<rect x="20" y="18" width="276" height="32" rx="7" fill="${BORDA}"/>`;
      o += t(158, 39, '/tmp e /root  (especiais)', 'b2 claro', 'middle');

      // /tmp
      o += sombra(20, 64, 396, 126, 8);
      o += `<rect x="20" y="64" width="396" height="126" rx="8" fill="#fffbeb" stroke="${AMB}" stroke-width="1.5"/>`;
      o += `<rect x="20" y="64" width="396" height="26" rx="8" fill="${AMB}"/>`;
      o += `<rect x="21" y="79" width="394" height="11" fill="${AMB}"/>`;
      o += t(218, 82, '/tmp  (arquivos temporários)', 'b claro', 'middle');
      o += t(36, 114, 'Exemplos: instaladores extraídos, cache, sockets', 'nota');
      o += t(36, 138, 'Qualquer usuário pode criar arquivos de teste aqui.', 'nota');
      o += t(36, 166, 'Atenção: tudo em /tmp pode sumir ao reiniciar!', 'forte');

      // /root
      o += sombra(442, 64, 398, 126, 8);
      o += `<rect x="442" y="64" width="398" height="126" rx="8" fill="#f1f5f9" stroke="${BORDA}" stroke-width="1.5"/>`;
      o += `<rect x="442" y="64" width="398" height="26" rx="8" fill="${BORDA}"/>`;
      o += `<rect x="443" y="79" width="396" height="11" fill="${BORDA}"/>`;
      o += t(641, 82, '/root  (home exclusiva do superusuário)', 'b claro', 'middle');
      o += t(458, 114, 'Não confunda / (raiz) com /root (pasta do admin)!', 'forte');
      o += t(458, 138, 'Fica fora de /home para continuar acessível mesmo', 'nota');
      o += t(458, 162, 'se a partição /home falhar durante um reparo.', 'nota');
      return svg(860, 218, o);
    } },
  linuxArvorePastasMapa: { legenda: 'No Linux não existem letras C:\\ ou D:\\: tudo nasce de uma única raiz (/). Cada pasta tem um papel fixo, o que permite achar configurações (/etc), logs (/var/log) e discos (/mnt) em qualquer distribuição.',
    svg: () => {
      const BORDA = '#1e1b2e', IND = '#4f46e5', TEAL = '#0f766e', AMB = '#d97706', RED = '#dc2626', ROX2 = '#7c3aed';
      let o = r(6, 6, 848, 328, '#fcfaf5', 10, 1.5);
      o += t(430, 26, 'A ÁRVORE DE PASTAS DO LINUX (/): ONDE FICA CADA COISA', 'b2', 'middle');

      // Raiz / no topo centro
      o += sombra(355, 40, 150, 34, 8);
      o += `<rect x="355" y="40" width="150" height="34" rx="8" fill="${BORDA}"/>`;
      o += t(430, 62, '/  (Raiz única)', 'b2 claro', 'middle');

      // Linha tronco descendo
      o += l(430, 74, 430, 92, BORDA, 2);
      o += l(88, 92, 772, 92, BORDA, 2);

      // 4 colunas de pastas essenciais (2 linhas x 4 = 8 pastas)
      const pastas = [
        { x: 20, y: 104, cor: TEAL, bg: '#ecfdf5', p: '/home', eq: 'C:\\Users', desc: 'Arquivos pessoais (~)' },
        { x: 228, y: 104, cor: IND, bg: '#eef2ff', p: '/etc', eq: 'Configurações', desc: 'Arquivos de config em texto' },
        { x: 436, y: 104, cor: RED, bg: '#fef2f2', p: '/var/log', eq: 'Event Viewer', desc: 'Logs do sistema e serviços' },
        { x: 644, y: 104, cor: AMB, bg: '#fffbeb', p: '/bin e /usr', eq: 'Program Files', desc: 'Comandos (ls, grep) e apps' },
        { x: 20, y: 202, cor: ROX2, bg: '#f5f3ff', p: '/dev', eq: 'Gerenc. Dispos.', desc: 'Discos (/dev/sda, nvme0)' },
        { x: 228, y: 202, cor: TEAL, bg: '#ecfdf5', p: '/mnt e /media', eq: 'D:\\ E:\\ (USB)', desc: 'Onde pendrives e HDs montam' },
        { x: 436, y: 202, cor: AMB, bg: '#fffbeb', p: '/tmp', eq: '%TEMP%', desc: 'Temporários (limpa no boot)' },
        { x: 644, y: 202, cor: IND, bg: '#eef2ff', p: '/root', eq: 'Pasta do Admin', desc: 'Home exclusivo do root' }
      ];
      pastas.forEach((ps, i) => {
        if (i < 4) o += l(ps.x + 98, 92, ps.x + 98, 104, BORDA, 1.8);
        else o += l(ps.x + 98, 190, ps.x + 98, 202, '#94a3b8', 1.4, '3 3');
        o += sombra(ps.x, ps.y, 196, 84, 7);
        o += `<rect x="${ps.x}" y="${ps.y}" width="196" height="84" rx="7" fill="${ps.bg}" stroke="${ps.cor}" stroke-width="1.6"/>`;
        o += `<rect x="${ps.x}" y="${ps.y}" width="196" height="24" rx="7" fill="${ps.cor}"/>`;
        o += `<rect x="${ps.x + 1}" y="${ps.y + 14}" width="194" height="10" fill="${ps.cor}"/>`;
        o += t(ps.x + 98, ps.y + 16, ps.p, 'b2 claro', 'middle');
        o += t(ps.x + 98, ps.y + 46, ps.desc, 'nota', 'middle');
        o += `<rect x="${ps.x + 14}" y="${ps.y + 56}" width="168" height="20" rx="4" fill="#ffffff" stroke="${ps.cor}" stroke-width="1"/>`;
        o += t(ps.x + 98, ps.y + 70, `No Windows: ${ps.eq}`, 'nota', 'middle');
      });

      o += t(430, 314, 'Caminho absoluto começa com / (ex: /etc/hosts). Caminho relativo parte de onde você está (. atual, .. acima, ~ sua home).', 'nota', 'middle');
      return svg(860, 340, o);
    } },
  linuxAptBtopNcdu: { legenda: 'btop mostra CPU, RAM, disco, rede e processos em tempo real no terminal; ncdu navega pelas pastas com as setas para descobrir na hora o que está enchendo o disco.',
    svg: () => {
      const term = (x, w, tit) => {
        let s = sombra(x, 16, w, 244, 9);
        s += `<rect x="${x}" y="16" width="${w}" height="244" rx="9" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>`;
        s += `<rect x="${x}" y="16" width="${w}" height="26" rx="9" fill="#1e293b"/>`;
        s += `<rect x="${x + 1}" y="30" width="${w - 2}" height="12" fill="#1e293b"/>`;
        s += `<circle cx="${x + 16}" cy="29" r="4" fill="#ef4444"/><circle cx="${x + 30}" cy="29" r="4" fill="#f59e0b"/><circle cx="${x + 44}" cy="29" r="4" fill="#22c55e"/>`;
        s += t(x + w / 2, 33, tit, 'nota claro', 'middle');
        return s;
      };
      let o = r(4, 4, 852, 268, '#fcfaf5', 10, 1.4);
      // Esquerda: btop
      o += term(16, 408, 'btop  (monitor de sistema)');
      o += `<rect x="28" y="52" width="384" height="72" rx="5" fill="#111827" stroke="#38bdf8" stroke-width="1.2"/>`;
      o += `<text x="38" y="68" fill="#38bdf8" style="white-space:pre" font-family="monospace" font-size="11" font-weight="700">CPU 28%  [|||||||||.............]  Temp: 46 C</text>`;
      o += `<rect x="38" y="76" width="170" height="12" rx="3" fill="#1e293b"/><rect x="38" y="76" width="68" height="12" rx="3" fill="#22c55e"/>`;
      o += `<rect x="224" y="76" width="176" height="12" rx="3" fill="#1e293b"/><rect x="224" y="76" width="96" height="12" rx="3" fill="#38bdf8"/>`;
      o += `<text x="38" y="108" fill="#cbd5e1" style="white-space:pre" font-family="monospace" font-size="10.5">C0: 32%   C1: 18%   C2: 41%   C3: 21%</text>`;
      o += `<rect x="28" y="132" width="186" height="116" rx="5" fill="#111827" stroke="#22c55e" stroke-width="1.2"/>`;
      o += `<text x="38" y="150" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="11" font-weight="700">MEM: 4.2 / 16 GiB</text>`;
      o += `<rect x="38" y="158" width="164" height="10" rx="3" fill="#1e293b"/><rect x="38" y="158" width="52" height="10" rx="3" fill="#4ade80"/>`;
      o += `<text x="38" y="188" fill="#facc15" style="white-space:pre" font-family="monospace" font-size="11" font-weight="700">DISK / : 42% usado</text>`;
      o += `<text x="38" y="210" fill="#38bdf8" style="white-space:pre" font-family="monospace" font-size="10.5">NET down: 14.2 MB/s</text>`;
      o += `<text x="38" y="228" fill="#f472b6" style="white-space:pre" font-family="monospace" font-size="10.5">NET up  :  1.8 MB/s</text>`;
      o += `<rect x="222" y="132" width="190" height="116" rx="5" fill="#111827" stroke="#f59e0b" stroke-width="1.2"/>`;
      o += `<text x="232" y="150" fill="#fbbf24" style="white-space:pre" font-family="monospace" font-size="11" font-weight="700">PROCESSOS (PID / CPU)</text>`;
      o += `<text x="232" y="172" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="10.5">1042  dockerd    8.4%</text>`;
      o += `<text x="232" y="192" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="10.5">2188  node       5.1%</text>`;
      o += `<text x="232" y="212" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="10.5"> 891  nginx      1.2%</text>`;
      o += `<text x="232" y="232" fill="#94a3b8" style="white-space:pre" font-family="monospace" font-size="10.5"> 412  sshd       0.3%</text>`;

      // Direita: ncdu
      o += term(436, 408, 'ncdu /  (uso de disco interativo)');
      o += `<text x="450" y="64" fill="#94a3b8" style="white-space:pre" font-family="monospace" font-size="11">--- / -------------------------------------</text>`;
      o += `<rect x="448" y="74" width="384" height="24" rx="4" fill="#1d4ed8"/>`;
      o += `<text x="454" y="90" fill="#ffffff" style="white-space:pre" font-family="monospace" font-size="11" font-weight="700"> 18.4 GiB [##########] /var/lib/docker</text>`;
      o += `<text x="454" y="118" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="11">  6.2 GiB [###       ] /home</text>`;
      o += `<text x="454" y="144" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="11">  3.1 GiB [##        ] /usr</text>`;
      o += `<text x="454" y="170" fill="#fbbf24" style="white-space:pre" font-family="monospace" font-size="11">  2.4 GiB [#         ] /var/log</text>`;
      o += `<text x="454" y="196" fill="#94a3b8" style="white-space:pre" font-family="monospace" font-size="11"> 420 MiB  [          ] /etc</text>`;
      o += `<rect x="448" y="222" width="384" height="24" rx="4" fill="#1e293b"/>`;
      o += `<text x="456" y="238" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="10.5">Enter: abrir pasta  |  d: apagar  |  q: sair</text>`;
      return svg(860, 276, o);
    } },
  linuxAptTldrTree: { legenda: 'tldr entrega exemplos práticos direto ao ponto para qualquer comando; tree desenha a árvore de pastas e arquivos no terminal.',
    svg: () => {
      const term = (x, w, tit) => {
        let s = sombra(x, 16, w, 232, 9);
        s += `<rect x="${x}" y="16" width="${w}" height="232" rx="9" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>`;
        s += `<rect x="${x}" y="16" width="${w}" height="26" rx="9" fill="#1e293b"/>`;
        s += `<rect x="${x + 1}" y="30" width="${w - 2}" height="12" fill="#1e293b"/>`;
        s += `<circle cx="${x + 16}" cy="29" r="4" fill="#ef4444"/><circle cx="${x + 30}" cy="29" r="4" fill="#f59e0b"/><circle cx="${x + 44}" cy="29" r="4" fill="#22c55e"/>`;
        s += t(x + w / 2, 33, tit, 'nota claro', 'middle');
        return s;
      };
      let o = r(4, 4, 852, 256, '#fcfaf5', 10, 1.4);
      // Esquerda: tldr
      o += term(16, 408, 'tldr tar  (cola rápida no terminal)');
      o += `<text x="30" y="66" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="12" font-weight="700">$ tldr tar</text>`;
      o += `<text x="30" y="88" fill="#cbd5e1" style="white-space:pre" font-family="monospace" font-size="10.5">Utilitário para empacotar e compactar arquivos.</text>`;
      o += `<text x="30" y="114" fill="#fbbf24" style="white-space:pre" font-family="monospace" font-size="10.5">- Criar arquivo .tar.gz de uma pasta:</text>`;
      o += `<text x="38" y="132" fill="#38bdf8" style="white-space:pre" font-family="monospace" font-size="11">tar -czf backup.tar.gz pasta/</text>`;
      o += `<text x="30" y="160" fill="#fbbf24" style="white-space:pre" font-family="monospace" font-size="10.5">- Extrair um arquivo .tar.gz:</text>`;
      o += `<text x="38" y="178" fill="#38bdf8" style="white-space:pre" font-family="monospace" font-size="11">tar -xzf backup.tar.gz</text>`;
      o += `<text x="30" y="206" fill="#fbbf24" style="white-space:pre" font-family="monospace" font-size="10.5">- Listar conteúdo sem extrair:</text>`;
      o += `<text x="38" y="224" fill="#38bdf8" style="white-space:pre" font-family="monospace" font-size="11">tar -tzf backup.tar.gz</text>`;

      // Direita: tree
      o += term(436, 408, 'tree -L 2 /etc/nginx  (árvore de pastas)');
      o += `<text x="450" y="66" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="12" font-weight="700">$ tree -L 2 /etc/nginx</text>`;
      o += `<text x="450" y="90" fill="#38bdf8" style="white-space:pre" font-family="monospace" font-size="11" font-weight="700">/etc/nginx</text>`;
      o += `<text x="450" y="110" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="11">|-- nginx.conf</text>`;
      o += `<text x="450" y="130" fill="#38bdf8" style="white-space:pre" font-family="monospace" font-size="11">|-- sites-available/</text>`;
      o += `<text x="450" y="150" fill="#cbd5e1" style="white-space:pre" font-family="monospace" font-size="11">|   |-- default</text>`;
      o += `<text x="450" y="170" fill="#cbd5e1" style="white-space:pre" font-family="monospace" font-size="11">|   +-- intranet.conf</text>`;
      o += `<text x="450" y="190" fill="#38bdf8" style="white-space:pre" font-family="monospace" font-size="11">+-- sites-enabled/</text>`;
      o += `<text x="450" y="210" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="11">    +-- intranet.conf -> ../sites-available</text>`;
      o += `<text x="450" y="234" fill="#94a3b8" style="white-space:pre" font-family="monospace" font-size="10.5">2 directories, 4 files</text>`;
      return svg(860, 264, o);
    } },
  linuxAptBatRg: { legenda: 'bat (batcat) exibe arquivos com cores e números de linha; ripgrep (rg) encontra palavras dentro de pastas inteiras em milissegundos.',
    svg: () => {
      const term = (x, w, tit) => {
        let s = sombra(x, 16, w, 232, 9);
        s += `<rect x="${x}" y="16" width="${w}" height="232" rx="9" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>`;
        s += `<rect x="${x}" y="16" width="${w}" height="26" rx="9" fill="#1e293b"/>`;
        s += `<rect x="${x + 1}" y="30" width="${w - 2}" height="12" fill="#1e293b"/>`;
        s += `<circle cx="${x + 16}" cy="29" r="4" fill="#ef4444"/><circle cx="${x + 30}" cy="29" r="4" fill="#f59e0b"/><circle cx="${x + 44}" cy="29" r="4" fill="#22c55e"/>`;
        s += t(x + w / 2, 33, tit, 'nota claro', 'middle');
        return s;
      };
      let o = r(4, 4, 852, 256, '#fcfaf5', 10, 1.4);
      // Esquerda: bat
      o += term(16, 408, 'batcat /etc/hosts  (cat com cores)');
      o += `<text x="30" y="64" fill="#94a3b8" style="white-space:pre" font-family="monospace" font-size="10.5">----+--------------------------------------</text>`;
      o += `<text x="30" y="82" fill="#cbd5e1" style="white-space:pre" font-family="monospace" font-size="10.5">    | File: /etc/hosts</text>`;
      o += `<text x="30" y="98" fill="#94a3b8" style="white-space:pre" font-family="monospace" font-size="10.5">----+--------------------------------------</text>`;
      o += `<text x="30" y="122" fill="#64748b" style="white-space:pre" font-family="monospace" font-size="11">  1 |</text><text x="72" y="122" fill="#facc15" style="white-space:pre" font-family="monospace" font-size="11">127.0.0.1</text><text x="150" y="122" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="11">localhost</text>`;
      o += `<text x="30" y="146" fill="#64748b" style="white-space:pre" font-family="monospace" font-size="11">  2 |</text><text x="72" y="146" fill="#facc15" style="white-space:pre" font-family="monospace" font-size="11">192.168.0.10</text><text x="172" y="146" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="11">erp.empresa.local</text>`;
      o += `<text x="30" y="170" fill="#64748b" style="white-space:pre" font-family="monospace" font-size="11">  3 |</text><text x="72" y="170" fill="#facc15" style="white-space:pre" font-family="monospace" font-size="11">192.168.0.50</text><text x="172" y="170" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="11">impressora-fin</text>`;
      o += `<text x="30" y="194" fill="#64748b" style="white-space:pre" font-family="monospace" font-size="11">  4 |</text><text x="72" y="194" fill="#94a3b8" style="white-space:pre" font-family="monospace" font-size="11"># Comentários ficam em cinza suave</text>`;
      o += `<text x="30" y="224" fill="#94a3b8" style="white-space:pre" font-family="monospace" font-size="10.5">----+--------------------------------------</text>`;

      // Direita: ripgrep
      o += term(436, 408, 'rg "Failed" /var/log  (busca super rápida)');
      o += `<text x="450" y="66" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="12" font-weight="700">$ rg "Failed" /var/log</text>`;
      o += `<text x="450" y="94" fill="#c084fc" style="white-space:pre" font-family="monospace" font-size="11" font-weight="700">/var/log/auth.log</text>`;
      o += `<text x="450" y="116" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="11">42:</text><text x="478" y="116" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="10.5">sshd: </text><text x="520" y="116" fill="#f87171" style="white-space:pre" font-family="monospace" font-size="10.5" font-weight="700">Failed</text><text x="566" y="116" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="10.5"> password for root</text>`;
      o += `<text x="450" y="138" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="11">45:</text><text x="478" y="138" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="10.5">sshd: </text><text x="520" y="138" fill="#f87171" style="white-space:pre" font-family="monospace" font-size="10.5" font-weight="700">Failed</text><text x="566" y="138" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="10.5"> password for admin</text>`;
      o += `<text x="450" y="168" fill="#c084fc" style="white-space:pre" font-family="monospace" font-size="11" font-weight="700">/var/log/syslog</text>`;
      o += `<text x="450" y="190" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="11">118:</text><text x="484" y="190" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="10.5">systemd: </text><text x="546" y="190" fill="#f87171" style="white-space:pre" font-family="monospace" font-size="10.5" font-weight="700">Failed</text><text x="592" y="190" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="10.5"> to start nginx</text>`;
      o += `<text x="450" y="226" fill="#94a3b8" style="white-space:pre" font-family="monospace" font-size="10.5">Ignora .git e arquivos binários sozinho.</text>`;
      return svg(860, 264, o);
    } },
  linuxAptTmuxFastfetch: { legenda: 'tmux divide o terminal em painéis e mantém processos vivos se o SSH cair; fastfetch exibe um resumo rápido de hardware e sistema.',
    svg: () => {
      const term = (x, w, tit) => {
        let s = sombra(x, 16, w, 232, 9);
        s += `<rect x="${x}" y="16" width="${w}" height="232" rx="9" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>`;
        s += `<rect x="${x}" y="16" width="${w}" height="26" rx="9" fill="#1e293b"/>`;
        s += `<rect x="${x + 1}" y="30" width="${w - 2}" height="12" fill="#1e293b"/>`;
        s += `<circle cx="${x + 16}" cy="29" r="4" fill="#ef4444"/><circle cx="${x + 30}" cy="29" r="4" fill="#f59e0b"/><circle cx="${x + 44}" cy="29" r="4" fill="#22c55e"/>`;
        s += t(x + w / 2, 33, tit, 'nota claro', 'middle');
        return s;
      };
      let o = r(4, 4, 852, 256, '#fcfaf5', 10, 1.4);
      // Esquerda: tmux
      o += term(16, 408, 'tmux  (painéis + sessão que não cai)');
      // Divisoria vertical de paineis
      o += l(220, 44, 220, 222, '#22c55e', 1.6);
      o += `<text x="28" y="66" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="10.5">$ tail -f /var/log/syslog</text>`;
      o += `<text x="28" y="90" fill="#cbd5e1" style="white-space:pre" font-family="monospace" font-size="10">19:02 nginx: reloaded</text>`;
      o += `<text x="28" y="110" fill="#cbd5e1" style="white-space:pre" font-family="monospace" font-size="10">19:03 cron: backup ok</text>`;
      o += `<text x="28" y="130" fill="#cbd5e1" style="white-space:pre" font-family="monospace" font-size="10">19:04 sshd: accepted</text>`;
      o += `<text x="28" y="198" fill="#94a3b8" style="white-space:pre" font-family="monospace" font-size="9.5">Painel 1: logs ao vivo</text>`;

      o += `<text x="230" y="66" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="10.5">$ sudo apt upgrade</text>`;
      o += `<text x="230" y="90" fill="#38bdf8" style="white-space:pre" font-family="monospace" font-size="10">Atualizando pacotes...</text>`;
      o += `<text x="230" y="112" fill="#facc15" style="white-space:pre" font-family="monospace" font-size="10">[###########....] 72%</text>`;
      o += `<text x="230" y="148" fill="#94a3b8" style="white-space:pre" font-family="monospace" font-size="9.5">Se o SSH cair, reconecte:</text>`;
      o += `<text x="230" y="168" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="10.5">tmux attach</text>`;
      // Barra verde classica do tmux embaixo
      o += `<rect x="17" y="222" width="406" height="24" rx="4" fill="#16a34a"/>`;
      o += `<text x="28" y="238" fill="#052e16" style="white-space:pre" font-family="monospace" font-size="10.5" font-weight="700">[0] 0:bash*  1:docker          srv-lab 19:04</text>`;

      // Direita: fastfetch
      o += term(436, 408, 'fastfetch  (resumo do sistema)');
      o += `<text x="450" y="66" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="12" font-weight="700">$ fastfetch</text>`;
      // Mini logo Linux estilizado em blocos
      o += `<rect x="456" y="84" width="84" height="114" rx="10" fill="#1e293b" stroke="#22c55e" stroke-width="1.5"/>`;
      o += `<text x="498" y="128" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="22" font-weight="700" text-anchor="middle">LINUX</text>`;
      o += `<text x="498" y="156" fill="#94a3b8" style="white-space:pre" font-family="monospace" font-size="11" text-anchor="middle">Mint 22</text>`;
      o += `<text x="498" y="178" fill="#38bdf8" style="white-space:pre" font-family="monospace" font-size="10" text-anchor="middle">x86_64</text>`;
      // Infos
      const specs = [
        ['OS:', 'Linux Mint 22.1'],
        ['Kernel:', '6.8.0-generic'],
        ['Uptime:', '14 days, 3 hours'],
        ['CPU:', 'Core i7 (8 threads)'],
        ['Memory:', '4.1 GiB / 16.0 GiB'],
        ['Local IP:', '192.168.0.25/24'],
      ];
      specs.forEach(([k, v], i) => {
        const y = 98 + i * 22;
        o += `<text x="556" y="${y}" fill="#38bdf8" style="white-space:pre" font-family="monospace" font-size="11" font-weight="700">${k}</text>`;
        o += `<text x="632" y="${y}" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="11">${v}</text>`;
      });
      return svg(860, 264, o);
    } },
  linuxAptMtrJq: { legenda: 'mtr junta ping e traceroute ao vivo para achar em qual salto a rede falha; jq formata e filtra respostas JSON de APIs com cores.',
    svg: () => {
      const term = (x, w, tit) => {
        let s = sombra(x, 16, w, 232, 9);
        s += `<rect x="${x}" y="16" width="${w}" height="232" rx="9" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>`;
        s += `<rect x="${x}" y="16" width="${w}" height="26" rx="9" fill="#1e293b"/>`;
        s += `<rect x="${x + 1}" y="30" width="${w - 2}" height="12" fill="#1e293b"/>`;
        s += `<circle cx="${x + 16}" cy="29" r="4" fill="#ef4444"/><circle cx="${x + 30}" cy="29" r="4" fill="#f59e0b"/><circle cx="${x + 44}" cy="29" r="4" fill="#22c55e"/>`;
        s += t(x + w / 2, 33, tit, 'nota claro', 'middle');
        return s;
      };
      let o = r(4, 4, 852, 256, '#fcfaf5', 10, 1.4);
      // Esquerda: mtr
      o += term(16, 408, 'mtr 8.8.8.8  (ping + traceroute ao vivo)');
      o += `<text x="28" y="64" fill="#94a3b8" style="white-space:pre" font-family="monospace" font-size="10.5">Host                 Loss%  Snt   Avg   Wrst</text>`;
      o += `<text x="28" y="90" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="10.5">1. 192.168.0.1        0.0%   20   0.8    1.4</text>`;
      o += `<text x="28" y="114" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="10.5">2. 100.64.0.1         0.0%   20   4.2    6.1</text>`;
      o += `<rect x="24" y="124" width="392" height="22" rx="4" fill="#7f1d1d"/>`;
      o += `<text x="28" y="139" fill="#fecaca" style="white-space:pre" font-family="monospace" font-size="10.5" font-weight="700">3. isp-borda.net     15.0%   20  52.4  118.0</text>`;
      o += `<text x="28" y="166" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="10.5">4. dns.google         0.0%   20  14.1   18.3</text>`;
      o += `<text x="28" y="206" fill="#fbbf24" style="white-space:pre" font-family="monospace" font-size="10">Mostra na hora em qual salto há perda ou atraso.</text>`;

      // Direita: jq
      o += term(436, 408, 'curl -s api/status | jq  (JSON colorido)');
      o += `<text x="450" y="66" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="11" font-weight="700">$ curl -s http://localhost/status | jq</text>`;
      o += `<text x="450" y="92" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="11">{</text>`;
      o += `<text x="466" y="114" fill="#38bdf8" style="white-space:pre" font-family="monospace" font-size="11">"servidor"</text><text x="546" y="114" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="11">:</text><text x="560" y="114" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="11">"srv-api-01"</text><text x="648" y="114" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="11">,</text>`;
      o += `<text x="466" y="136" fill="#38bdf8" style="white-space:pre" font-family="monospace" font-size="11">"online"</text><text x="532" y="136" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="11">:</text><text x="546" y="136" fill="#facc15" style="white-space:pre" font-family="monospace" font-size="11">true</text><text x="580" y="136" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="11">,</text>`;
      o += `<text x="466" y="158" fill="#38bdf8" style="white-space:pre" font-family="monospace" font-size="11">"latencia_ms"</text><text x="568" y="158" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="11">:</text><text x="582" y="158" fill="#facc15" style="white-space:pre" font-family="monospace" font-size="11">18</text><text x="604" y="158" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="11">,</text>`;
      o += `<text x="466" y="180" fill="#38bdf8" style="white-space:pre" font-family="monospace" font-size="11">"versao"</text><text x="532" y="180" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="11">:</text><text x="546" y="180" fill="#4ade80" style="white-space:pre" font-family="monospace" font-size="11">"2.4.1"</text>`;
      o += `<text x="450" y="202" fill="#e2e8f0" style="white-space:pre" font-family="monospace" font-size="11">}</text>`;
      o += `<text x="450" y="230" fill="#94a3b8" style="white-space:pre" font-family="monospace" font-size="10">Filtrar um campo: ... | jq '.servidor'</text>`;
      return svg(860, 264, o);
    } },
  firewallZonas: { legenda: 'Arquitetura por zonas de um firewall corporativo: a internet (WAN) entra filtrada, servidores públicos ficam isolados na DMZ, a rede interna (LAN) fica protegida e visitantes saem direto para fora sem enxergar a empresa.',
    svg: () => {
      let o = t(430, 22, 'ZONAS DE SEGURANÇA DE UM FIREWALL CORPORATIVO', 'b2', 'middle');
      // WAN
      o += corpo(18, 86, 140, 124, '#23263a', 8);
      o += t(88, 114, 'ZONA WAN', 'b claro', 'middle');
      o += t(88, 134, 'Internet pública', 'mini claro', 'middle');
      o += r(32, 148, 112, 22, '#3a3f4a', 4, 1) + t(88, 163, 'Link 1 (Fibra)', 'mini claro', 'middle');
      o += r(32, 176, 112, 22, '#3a3f4a', 4, 1) + t(88, 191, 'Link 2 (Failover)', 'mini claro', 'middle');
      // Seta WAN -> Firewall
      o += seta(162, 148, 228, 148, 0);
      // Firewall central
      o += corpo(232, 46, 236, 210, '#fff3c9', 8);
      o += r(244, 56, 212, 26, '#23263a', 5, 1.2) + t(350, 73, 'FIREWALL (STATEFUL / NGFW)', 'mini claro', 'middle');
      o += t(252, 102, 'Prancheta de regras (topo -> base):', 'mini');
      o += r(246, 110, 208, 24, '#e7f5ea', 4, 1.2) + t(254, 126, '1. LAN -> Internet (443, 53)   ALLOW', 'mini');
      o += r(246, 139, 208, 24, '#e7f5ea', 4, 1.2) + t(254, 155, '2. WAN -> DMZ (443 Web)       ALLOW', 'mini');
      o += r(246, 168, 208, 24, '#fdf0ee', 4, 1.2) + t(254, 184, '3. Visitantes -> LAN          DENY', 'mini');
      o += r(246, 197, 208, 24, '#23263a', 4, 1.2) + t(254, 213, '*. Default Deny (resto)       BLOCK', 'mini claro');
      o += t(350, 243, 'NAT + VPN + IPS + Logs em tempo real', 'mini', 'middle');
      // Setas Firewall -> Zonas internas
      o += seta(472, 92, 542, 74, -8);
      o += seta(472, 150, 542, 150, 0);
      o += seta(472, 208, 542, 228, 8);
      // DMZ
      o += corpo(548, 40, 294, 66, '#fff1e2', 7);
      o += t(562, 62, 'ZONA DMZ (Rede Desmilitarizada)', 'b2');
      o += t(562, 78, 'Site próprio / servidor publicado, isolado', 'mini');
      o += t(562, 93, 'Se for invadido, não alcança o AD nem o Financeiro', 'mini');
      // LAN
      o += corpo(548, 118, 294, 68, '#e8f1fb', 7);
      o += t(562, 140, 'ZONA LAN (Rede Corporativa)', 'b2');
      o += t(562, 156, 'VLAN 10 ADM · VLAN 20 Financeiro · Servidores AD', 'mini');
      o += t(562, 171, 'Acesso interno controlado; internet via NAT', 'mini');
      // Visitantes
      o += corpo(548, 198, 294, 64, '#f3f0fb', 7);
      o += t(562, 220, 'ZONA GUEST / VISITANTES (VLAN 30)', 'b2');
      o += t(562, 236, 'Saída apenas para a internet (portas 80/443/53)', 'mini');
      o += t(562, 250, 'Bloqueio total contra IPs privados (RFC 1918)', 'mini');
      // Rodape
      o += r(18, 276, 824, 28, '#f8f4ea', 6, 1.2) + t(430, 294, 'Regra de ouro: a primeira regra que combinar vence; o que não combinar cai no Default Deny no final.', 'mini', 'middle');
      return svg(860, 316, o);
    } },
  firewallStateful: { legenda: 'Inspeção Stateful na prática: quando um PC interno abre um site, o firewall registra a sessão na tabela de estados e deixa a resposta voltar. Já uma tentativa externa para a porta 3389 (RDP) não tem sessão aberta e é descartada.',
    svg: () => {
      let o = t(430, 22, 'FIREWALL STATEFUL: COMO ELE SABE O QUE DEIXAR VOLTAR', 'b2', 'middle');
      // Cenario 1: Trafego legitimo (cima)
      o += r(18, 38, 824, 114, '#edf7ef', 8, 1.5);
      o += t(32, 58, '1. CONEXÃO INICIADA DE DENTRO (PERMITIDA + RESPOSTA AUTOMÁTICA)', 'b2');
      o += corpo(34, 72, 150, 62, B, 6) + t(109, 98, 'PC Interno', 'b2', 'middle') + t(109, 116, '10.10.10.25:51420', 'mini', 'middle');
      o += seta(188, 92, 294, 92, 0) + t(241, 84, 'HTTPS :443', 'mini', 'middle');
      o += seta(294, 118, 188, 118, 0) + t(241, 134, 'Resposta OK', 'mini', 'middle');
      o += corpo(298, 68, 256, 70, '#fff3c9', 6);
      o += t(426, 86, 'TABELA DE ESTADOS (STATE TABLE)', 'mini', 'middle');
      o += r(310, 94, 232, 34, B, 4, 1) + t(426, 108, '10.10.10.25:51420 -> 142.250.x.x:443', 'mini', 'middle') + t(426, 122, 'Estado: ESTABLISHED (volta liberada)', 'mini', 'middle');
      o += seta(558, 92, 668, 92, 0);
      o += seta(668, 118, 558, 118, 0);
      o += corpo(672, 72, 150, 62, '#23263a', 6) + t(747, 98, 'Site HTTPS', 'b claro', 'middle') + t(747, 116, '142.250.x.x:443', 'mini claro', 'middle');
      // Cenario 2: Ataque externo (baixo)
      o += r(18, 166, 824, 114, '#fdf0ee', 8, 1.5);
      o += t(32, 186, '2. TENTATIVA INICIADA DE FORA SEM REGRA (BLOQUEADA NO DEFAULT DENY)', 'b2');
      o += corpo(34, 200, 150, 62, '#23263a', 6) + t(109, 226, 'Bot na Internet', 'b claro', 'middle') + t(109, 244, 'varredura porta 3389', 'mini claro', 'middle');
      o += seta(188, 231, 294, 231, 0) + t(241, 222, 'SYN -> RDP :3389', 'mini', 'middle');
      o += corpo(298, 196, 256, 70, '#fff3c9', 6);
      o += t(426, 215, 'CONFERE TABELA + REGRAS', 'mini', 'middle');
      o += t(426, 232, 'Não existe sessão aberta nem regra WAN->LAN', 'mini', 'middle');
      o += t(426, 249, 'Ação: DROP silencioso + grava log de alerta', 'mini', 'middle');
      o += xis(590, 231, 13);
      o += corpo(672, 200, 150, 62, B, 6) + t(747, 226, 'Servidor Interno', 'b2', 'middle') + t(747, 244, 'Protegido (intacto)', 'mini', 'middle');
      return svg(860, 296, o);
    } },
  vpnTunel: { legenda: 'Como a VPN protege o acesso remoto e entre filiais: o tráfego viaja encapsulado e criptografado sobre a internet pública. No Split Tunnel, só o tráfego da empresa passa pelo túnel; no Full Tunnel, 100% da navegação passa pelo firewall.',
    svg: () => {
      let o = t(430, 22, 'VPN NA PRÁTICA: TÚNEL CRIPTOGRAFADO, CLIENT-TO-SITE E SITE-TO-SITE', 'b2', 'middle');
      // Bloco superior: Client-to-Site
      o += r(18, 36, 824, 126, '#f8f6ff', 8, 1.5);
      o += t(32, 56, '1. CLIENT-TO-SITE (HOME OFFICE / VIAGEM -> EMPRESA)', 'b2');
      o += corpo(34, 70, 146, 76, B, 6) + t(107, 94, 'Notebook remoto', 'b2', 'middle') + t(107, 111, 'WireGuard / OpenVPN', 'mini', 'middle') + t(107, 127, 'IP VPN: 10.8.0.12', 'mini', 'middle');
      // Tunel criptografado sobre internet
      o += r(202, 70, 304, 76, '#23263a', 10, 2);
      o += t(354, 88, 'INTERNET PÚBLICA (WI-FI / OPERADORA)', 'mini claro', 'middle');
      o += r(216, 98, 276, 36, '#3f9b5a', 18, 1.6);
      o += t(354, 114, 'TÚNEL CRIPTOGRAFADO (AES-256 / ChaCha20)', 'mini claro', 'middle');
      o += t(354, 127, 'Quem espiona só vê pacotes cifrados', 'mini claro', 'middle');
      o += seta(182, 114, 200, 114, 0) + seta(508, 114, 526, 114, 0);
      o += corpo(530, 70, 128, 76, '#fff3c9', 6) + t(594, 98, 'Firewall', 'b2', 'middle') + t(594, 114, 'Valida chave', 'mini', 'middle') + t(594, 128, '+ usuário + MFA', 'mini', 'middle');
      o += seta(660, 114, 686, 114, 0);
      o += corpo(690, 70, 136, 76, '#e8f1fb', 6) + t(758, 96, 'Rede Interna', 'b2', 'middle') + t(758, 113, 'AD, Pastas SMB,', 'mini', 'middle') + t(758, 128, 'ERP e RDP 3389', 'mini', 'middle');
      // Bloco inferior esquerdo: Site-to-Site
      o += r(18, 176, 404, 118, '#edf7ef', 8, 1.5);
      o += t(32, 196, '2. SITE-TO-SITE (MATRIZ <-> FILIAL 24/7)', 'b2');
      o += corpo(34, 212, 112, 64, '#fff3c9', 6) + t(90, 236, 'FW Matriz', 'b2', 'middle') + t(90, 253, '10.10.0.0/16', 'mini', 'middle');
      o += r(160, 228, 120, 32, '#3f9b5a', 16, 1.5) + t(220, 248, 'IPsec / WireGuard', 'mini claro', 'middle');
      o += l(146, 244, 160, 244, INK, 2) + l(280, 244, 294, 244, INK, 2);
      o += corpo(294, 212, 112, 64, '#fff3c9', 6) + t(350, 236, 'FW Filial', 'b2', 'middle') + t(350, 253, '10.20.0.0/16', 'mini', 'middle');
      o += t(220, 286, 'Transparente: usuários não abrem app de VPN', 'mini', 'middle');
      // Bloco inferior direito: Split vs Full Tunnel
      o += r(438, 176, 404, 118, '#fff9e6', 8, 1.5);
      o += t(452, 196, '3. SPLIT TUNNEL VS FULL TUNNEL', 'b2');
      o += r(452, 208, 184, 72, B, 6, 1.2);
      o += t(544, 226, 'Split Tunnel', 'b2', 'middle');
      o += t(544, 243, 'Só IPs da empresa na VPN', 'mini', 'middle');
      o += t(544, 257, 'YouTube/Meet saem direto', 'mini', 'middle');
      o += t(544, 271, 'Poupa link do escritório', 'mini', 'middle');
      o += r(646, 208, 184, 72, B, 6, 1.2);
      o += t(738, 226, 'Full Tunnel', 'b2', 'middle');
      o += t(738, 243, '100% do tráfego na VPN', 'mini', 'middle');
      o += t(738, 257, 'Passa pelo filtro da empresa', 'mini', 'middle');
      o += t(738, 271, 'Ideal em Wi-Fi público', 'mini', 'middle');
      return svg(860, 310, o);
    } },
  vlanInterVlan: { legenda: 'Arquitetura Router-on-a-Stick em uma empresa pequena: um único cabo Trunk (802.1Q) liga o switch gerenciável ao firewall, que cria uma subinterface e um gateway separado para cada VLAN e decide o que pode cruzar.',
    svg: () => {
      let o = t(430, 22, 'ROUTER-ON-A-STICK: SWITCH GERENCIÁVEL + CABO TRUNK + FIREWALL', 'b2', 'middle');
      // Esquerda: Estacoes por VLAN
      o += corpo(18, 44, 186, 56, '#e8f1fb', 6) + t(111, 66, 'VLAN 10 · ADM', 'b2', 'middle') + t(111, 83, '10.10.10.0/24 · PC-ADM01', 'mini', 'middle');
      o += corpo(18, 114, 186, 56, '#e6f5ea', 6) + t(111, 136, 'VLAN 20 · FINANCEIRO', 'b2', 'middle') + t(111, 153, '10.10.20.0/24 · PC-FIN01', 'mini', 'middle');
      o += corpo(18, 184, 186, 56, '#fff1e2', 6) + t(111, 206, 'AP Wi-Fi (V10 + V30)', 'b2', 'middle') + t(111, 223, 'Empresa + Visitantes', 'mini', 'middle');
      // Cabos Access / Trunk AP
      o += fio('M204 72 H276', '#2f6bb8', 3.5) + t(240, 64, 'Access V10', 'mini', 'middle');
      o += fio('M204 142 H276', '#3c9956', 3.5) + t(240, 134, 'Access V20', 'mini', 'middle');
      o += fio('M204 212 H276', '#e07d2c', 3.5) + t(240, 204, 'Trunk 10,30', 'mini', 'middle');
      // Switch Gerenciavel
      o += corpo(278, 44, 174, 196, '#1f232d', 8);
      o += t(365, 68, 'SWITCH L2 (SW-CORP-01)', 'mini claro', 'middle');
      o += r(292, 82, 146, 30, '#2f6bb8', 4, 1.2) + t(365, 101, 'gi0/1 -> Access V10', 'mini claro', 'middle');
      o += r(292, 120, 146, 30, '#3c9956', 4, 1.2) + t(365, 139, 'gi0/5 -> Access V20', 'mini claro', 'middle');
      o += r(292, 158, 146, 30, '#e07d2c', 4, 1.2) + t(365, 177, 'gi0/23 -> Trunk (AP)', 'mini claro', 'middle');
      o += r(292, 196, 146, 30, '#f5c84b', 4, 1.2) + t(365, 215, 'gi0/24 -> Trunk Uplink', 'mini', 'middle');
      // Cabo Trunk 802.1Q ate o Firewall
      o += l(452, 142, 608, 142, INK, 9) + l(452, 142, 608, 142, '#d5dbe6', 5);
      o += r(468, 128, 38, 26, '#2f6bb8', 4, 1.4) + t(487, 145, 'V10', 'mini claro', 'middle');
      o += r(512, 128, 38, 26, '#3c9956', 4, 1.4) + t(531, 145, 'V20', 'mini claro', 'middle');
      o += r(556, 128, 38, 26, '#e07d2c', 4, 1.4) + t(575, 145, 'V30', 'mini claro', 'middle');
      o += t(530, 114, '1 cabo Trunk 802.1Q', 'b2', 'middle');
      o += t(530, 172, 'Tags 10, 20 e 30', 'mini', 'middle');
      // Firewall com subinterfaces
      o += corpo(610, 44, 232, 196, '#fff3c9', 8);
      o += r(622, 54, 208, 24, '#23263a', 4, 1) + t(726, 70, 'FIREWALL / ROTEADOR', 'mini claro', 'middle');
      o += r(624, 88, 204, 34, '#e8f1fb', 4, 1.2) + t(726, 103, 'eth1.10 -> GW 10.10.10.1', 'mini', 'middle') + t(726, 116, 'ADM: acessa servidores + web', 'mini', 'middle');
      o += r(624, 130, 204, 34, '#e6f5ea', 4, 1.2) + t(726, 145, 'eth1.20 -> GW 10.10.20.1', 'mini', 'middle') + t(726, 158, 'FIN: isolado de Visitantes', 'mini', 'middle');
      o += r(624, 172, 204, 34, '#fff1e2', 4, 1.2) + t(726, 187, 'eth1.30 -> GW 10.10.30.1', 'mini', 'middle') + t(726, 200, 'GUEST: só internet (WAN)', 'mini', 'middle');
      o += t(726, 228, 'Inter-VLAN passa pelas regras', 'mini', 'middle');
      // Rodape
      o += r(18, 256, 824, 28, '#f8f4ea', 6, 1.2) + t(430, 274, 'Na mesma VLAN o switch entrega direto em L2. Entre VLANs diferentes, o pacote sobe pelo Trunk até o gateway do firewall.', 'mini', 'middle');
      return svg(860, 296, o);
    } },
  githubAnatomia: { legenda: 'Mapa de uma página real de repositório no GitHub: abas no topo, botão verde Code para clonar ou baixar ZIP, lista de arquivos com README.md embaixo e coluna direita com Releases (onde ficam instaladores prontos).',
    svg: () => {
      let o = t(430, 20, 'ANATOMIA DE UM REPOSITÓRIO NO GITHUB', 'b2', 'middle');
      // Moldura da janela do GitHub
      o += corpo(18, 32, 824, 264, '#ffffff', 8);
      // Topo escuro do GitHub
      o += r(18, 32, 824, 34, '#24292f', 8, 1.5) + `<rect x="19" y="54" width="822" height="12" fill="#24292f"/>`;
      o += t(34, 53, 'github.com / equipe-ti / monitor-rede', 'mini claro');
      o += r(640, 40, 56, 18, '#373e47', 4, 1) + t(668, 52, 'Watch', 'mini claro', 'middle');
      o += r(702, 40, 56, 18, '#373e47', 4, 1) + t(730, 52, 'Fork', 'mini claro', 'middle');
      o += r(764, 40, 62, 18, '#373e47', 4, 1) + t(795, 52, 'Star 128', 'mini claro', 'middle');
      // Barra de abas
      o += r(18, 66, 824, 28, '#f6f8fa', 0, 1);
      o += r(30, 70, 74, 22, '#ffffff', 4, 1.4) + t(67, 85, '<> Code', 'b2', 'middle');
      o += t(136, 85, 'Issues (2)', 'mini', 'middle');
      o += t(228, 85, 'Pull requests (1)', 'mini', 'middle');
      o += t(320, 85, 'Actions', 'mini', 'middle');
      // Barra branch + botao verde Code
      o += r(34, 106, 84, 24, '#f6f8fa', 5, 1.2) + t(76, 122, 'main v', 'mini', 'middle');
      o += r(468, 106, 110, 24, '#2da44e', 5, 1.4) + t(523, 122, '<> Code v', 'mini claro', 'middle');
      // Lista de arquivos
      o += r(34, 138, 544, 74, '#ffffff', 6, 1.2);
      o += r(34, 138, 544, 22, '#f6f8fa', 6, 1) + t(44, 153, 'Arquivos do projeto (src/, package.json, .gitignore, README.md)', 'mini');
      o += t(44, 174, 'src/                 Pasta com o código-fonte', 'mini');
      o += t(44, 190, 'package.json         Lista de dependências (indica projeto Node.js)', 'mini');
      o += t(44, 205, 'README.md            Manual principal exibido logo abaixo', 'mini');
      // README.md
      o += r(34, 220, 544, 62, '#eef2ff', 6, 1.3);
      o += t(44, 238, 'README.md (leia sempre primeiro!)', 'b2');
      o += t(44, 255, 'Explica o que o programa faz, requisitos e comandos exatos de instalação.', 'mini');
      o += t(44, 270, 'Quase toda dúvida de "como rodar" está respondida aqui.', 'mini');
      // Coluna direita: About + Releases
      o += r(596, 106, 230, 62, '#f8fafc', 6, 1.2);
      o += t(608, 124, 'About (Sobre)', 'b2');
      o += t(608, 140, 'Resumo do projeto, link do site', 'mini');
      o += t(608, 155, 'e licença de uso (MIT, GPL...).', 'mini');
      o += r(596, 178, 230, 104, '#fff3c9', 6, 1.6);
      o += t(608, 198, 'Releases (Instaladores!)', 'b2');
      o += t(608, 215, 'v1.4.0 Latest', 'mini');
      o += t(608, 232, 'Se você só quer INSTALAR o app,', 'mini');
      o += t(608, 247, 'olhe aqui primeiro: .exe, .deb,', 'mini');
      o += t(608, 262, '.AppImage ou .dmg prontos.', 'mini');
      return svg(860, 308, o);
    } },
  githubInstalarFluxo: { legenda: 'Roteiro prático quando você abre um repositório no GitHub e não sabe como instalar ou rodar o programa: comece por Releases, depois leia o README e identifique o arquivo de receita na pasta.',
    svg: () => {
      let o = t(430, 20, 'ENTREI NUM REPOSITÓRIO NO GITHUB: COMO INSTALAR OU RODAR?', 'b2', 'middle');
      // Passo 1
      o += corpo(18, 44, 184, 96, '#fff3c9', 7);
      o += t(110, 66, '1. Olhe "Releases"', 'b2', 'middle');
      o += t(110, 84, 'Coluna da direita', 'mini', 'middle');
      o += t(110, 102, 'Tem .exe, .deb ou .dmg?', 'mini', 'middle');
      o += t(110, 120, 'SIM -> Baixe e instale!', 'mini', 'middle');
      o += seta(204, 92, 236, 92, 0);
      // Passo 2
      o += corpo(240, 44, 184, 96, '#eef2ff', 7);
      o += t(332, 66, '2. Leia o README.md', 'b2', 'middle');
      o += t(332, 84, 'Logo abaixo dos arquivos', 'mini', 'middle');
      o += t(332, 102, 'Procure "Installation"', 'mini', 'middle');
      o += t(332, 120, 'ou "Como rodar"', 'mini', 'middle');
      o += seta(426, 92, 458, 92, 0);
      // Passo 3
      o += corpo(462, 44, 184, 96, '#e7f5ea', 7);
      o += t(554, 66, '3. Baixe o código', 'b2', 'middle');
      o += t(554, 84, 'Botão verde <> Code', 'mini', 'middle');
      o += t(554, 102, 'git clone <url> (melhor)', 'mini', 'middle');
      o += t(554, 120, 'ou Download ZIP', 'mini', 'middle');
      o += seta(648, 92, 680, 92, 0);
      // Passo 4
      o += corpo(684, 44, 158, 96, '#f3f0fb', 7);
      o += t(763, 66, '4. Rode o projeto', 'b2', 'middle');
      o += t(763, 84, 'Abra o terminal na pasta', 'mini', 'middle');
      o += t(763, 102, 'Instale dependências', 'mini', 'middle');
      o += t(763, 120, 'e inicie o comando', 'mini', 'middle');
      // Faixa inferior: Pistas dos arquivos
      o += r(18, 160, 824, 114, '#f8fafc', 8, 1.4);
      o += t(430, 180, 'PISTAS NA PASTA: QUAL ARQUIVO DIZ COMO O PROJETO RODA?', 'b2', 'middle');
      o += r(32, 194, 188, 66, B, 6, 1.2) + t(126, 214, 'package.json', 'b2', 'middle') + t(126, 232, 'Projeto Node.js / JS', 'mini', 'middle') + t(126, 248, 'npm install && npm run dev', 'mini', 'middle');
      o += r(234, 194, 188, 66, B, 6, 1.2) + t(328, 214, 'requirements.txt', 'b2', 'middle') + t(328, 232, 'Projeto Python', 'mini', 'middle') + t(328, 248, 'pip install -r requirements.txt', 'mini', 'middle');
      o += r(436, 194, 188, 66, B, 6, 1.2) + t(530, 214, 'docker-compose.yml', 'b2', 'middle') + t(530, 232, 'Container Docker', 'mini', 'middle') + t(530, 248, 'docker compose up -d', 'mini', 'middle');
      o += r(638, 194, 188, 66, B, 6, 1.2) + t(732, 214, '.ps1 / .sh / .bat', 'b2', 'middle') + t(732, 232, 'Script direto', 'mini', 'middle') + t(732, 248, 'Executar no terminal', 'mini', 'middle');
      return svg(860, 286, o);
    } },
  githubDeployFluxo: { legenda: 'Como funciona o deploy a partir do GitHub: você envia o código com git push, o GitHub Pages ou a Vercel/Netlify faz o build automático e publica o site num link HTTPS público.',
    svg: () => {
      let o = t(430, 20, 'DO SEU COMPUTADOR ATÉ O SITE NO AR (DEPLOY COM GITHUB)', 'b2', 'middle');
      // 4 blocos horizontais
      o += corpo(18, 46, 178, 102, '#eef2ff', 7);
      o += t(107, 70, '1. Seu Computador', 'b2', 'middle');
      o += t(107, 90, 'Edita o projeto e roda:', 'mini', 'middle');
      o += r(32, 102, 150, 32, '#23263a', 4, 1) + t(107, 116, 'git commit -m "..."', 'mini claro', 'middle') + t(107, 129, 'git push origin main', 'mini claro', 'middle');
      o += seta(198, 97, 230, 97, 0);

      o += corpo(234, 46, 178, 102, '#23263a', 7);
      o += t(323, 72, '2. GitHub (Nuvem)', 'b claro', 'middle');
      o += t(323, 92, 'Recebe o código na', 'mini claro', 'middle');
      o += t(323, 107, 'branch main e avisa', 'mini claro', 'middle');
      o += t(323, 122, 'o serviço de deploy', 'mini claro', 'middle');
      o += seta(414, 97, 446, 97, 0);

      o += corpo(450, 46, 186, 102, '#fff3c9', 7);
      o += t(543, 70, '3. Build Automático', 'b2', 'middle');
      o += t(543, 90, 'GitHub Pages / Actions', 'mini', 'middle');
      o += t(543, 106, 'ou Vercel / Netlify', 'mini', 'middle');
      o += t(543, 124, 'Monta HTML, CSS e JS', 'mini', 'middle');
      o += seta(638, 97, 670, 97, 0);

      o += corpo(674, 46, 168, 102, '#e7f5ea', 7);
      o += t(758, 70, '4. Site no Ar!', 'b2', 'middle');
      o += t(758, 92, 'https://usuario', 'mini', 'middle');
      o += t(758, 106, '.github.io/projeto', 'mini', 'middle');
      o += t(758, 126, 'Qualquer pessoa acessa', 'mini', 'middle');

      // Rodape explicativo
      o += r(18, 166, 824, 34, '#f8f4ea', 6, 1.2);
      o += t(430, 187, 'Deploy contínuo: toda vez que você der um novo git push na main, o site atualiza sozinho em menos de 1 minuto.', 'mini', 'middle');
      return svg(860, 214, o);
    } },
  githubReadmeEstrutura: { legenda: 'Os 6 blocos de um README.md bem organizado para projetos e o truque do repositório com o mesmo nome do seu usuário para personalizar o perfil no GitHub.',
    svg: () => {
      let o = t(430, 20, 'COMO ORGANIZAR UM README.MD PROFISSIONAL (PROJETO E PERFIL)', 'b2', 'middle');
      // Esquerda: README de Projeto
      o += corpo(18, 36, 488, 250, '#ffffff', 8);
      o += r(18, 36, 488, 28, '#23263a', 8, 1.4) + `<rect x="19" y="52" width="486" height="12" fill="#23263a"/>`;
      o += t(34, 54, 'README.md DE PROJETO (6 blocos essenciais)', 'mini claro');
      o += r(32, 74, 460, 28, '#eef2ff', 5, 1.2) + t(44, 92, '1. Título + resumo em 1 frase do problema que o projeto resolve', 'mini');
      o += r(32, 108, 460, 28, '#fff3c9', 5, 1.2) + t(44, 126, '2. Print ou GIF real da tela funcionando (chama atenção na hora)', 'mini');
      o += r(32, 142, 460, 28, '#e7f5ea', 5, 1.2) + t(44, 160, '3. Funcionalidades principais (lista curta com o que ele faz)', 'mini');
      o += r(32, 176, 460, 28, '#f3f0fb', 5, 1.2) + t(44, 194, '4. Tecnologias usadas (badges limpos via Shields.io / Skill Icons)', 'mini');
      o += r(32, 210, 460, 28, '#e8f1fb', 5, 1.2) + t(44, 228, '5. Como instalar e rodar (comandos prontos para copiar e colar)', 'mini');
      o += r(32, 244, 460, 28, '#f8fafc', 5, 1.2) + t(44, 262, '6. Link do site no ar (Deploy) + licença (MIT) e autor', 'mini');

      // Direita: README de Perfil + Ferramentas
      o += corpo(524, 36, 318, 128, '#fff9e6', 8);
      o += t(540, 58, 'TRUQUE DO README DE PERFIL', 'b2');
      o += t(540, 78, 'Crie um repositório público com o', 'mini');
      o += t(540, 93, 'MESMO NOME do seu usuário:', 'mini');
      o += r(540, 104, 286, 24, '#23263a', 5, 1) + t(683, 120, 'github.com/joao/joao/README.md', 'mini claro', 'middle');
      o += t(540, 148, 'Ele aparece no topo do seu perfil como vitrine!', 'mini');

      o += corpo(524, 178, 318, 108, '#eef2ff', 8);
      o += t(540, 200, 'FERRAMENTAS QUE AJUDAM', 'b2');
      o += t(540, 219, 'readme.so -> monta blocos prontos no navegador', 'mini');
      o += t(540, 236, 'shields.io -> badges de versão, licença e stack', 'mini');
      o += t(540, 253, 'skillicons.dev -> ícones limpos de tecnologias', 'mini');
      o += t(540, 270, 'Dica: menos e mais. Evite poluir com mil cards.', 'mini');
      return svg(860, 300, o);
    } },
  githubPrFluxo: { legenda: 'Ciclo completo de um Pull Request em equipe: você trabalha em uma branch separada, envia para o GitHub, abre o PR para revisão de código (Code Review), faz ajustes se precisar e só então faz o Merge na main.',
    svg: () => {
      let o = t(430, 20, 'COMO FUNCIONA UM PULL REQUEST (PR) NA PRÁTICA', 'b2', 'middle');
      // 5 etapas
      const passos = [
        { x: 18, cor: '#eef2ff', n: '1. Branch', l1: 'git switch -c', l2: 'feat/nova-tela', l3: 'Sai da main' },
        { x: 186, cor: '#e8f1fb', n: '2. Push', l1: 'git commit', l2: 'git push -u', l3: 'Sobe a branch' },
        { x: 354, cor: '#fff3c9', n: '3. Abrir PR', l1: 'Título + Print', l2: 'Explica o que', l3: 'mudou e por que' },
        { x: 522, cor: '#f3f0fb', n: '4. Review', l1: 'Colega le diff', l2: 'Comenta linhas', l3: 'Você ajusta' },
        { x: 690, cor: '#e7f5ea', n: '5. Merge', l1: 'Aprovado (OK)', l2: 'Junta na main', l3: 'Apaga branch' },
      ];
      passos.forEach((ps, i) => {
        o += corpo(ps.x, 44, 150, 108, ps.cor, 7);
        o += t(ps.x + 75, 68, ps.n, 'b2', 'middle');
        o += t(ps.x + 75, 92, ps.l1, 'mini', 'middle');
        o += t(ps.x + 75, 110, ps.l2, 'mini', 'middle');
        o += t(ps.x + 75, 128, ps.l3, 'mini', 'middle');
        if (i < passos.length - 1) o += seta(ps.x + 151, 98, ps.x + 167, 98, 0);
      });
      // Barra inferior: Por que PR existe
      o += r(18, 170, 824, 34, '#23263a', 6, 1.2);
      o += t(430, 191, 'Por que não dar push direto na main? O PR protege a versão principal, permite revisão em equipe e roda testes antes de juntar.', 'mini claro', 'middle');
      return svg(860, 218, o);
    } },
  switchModosCli: { legenda: 'Os 5 modos do terminal CLI de um switch gerenciável: você entra pelo modo usuário (>), sobe para privilegiado (#), entra em configuração global (config)# e dali escolhe configurar uma VLAN ou uma porta (interface). No final, salve com write memory.',
    svg: () => {
      let o = t(430, 20, 'COMO FUNCIONA O TERMINAL DE UM SWITCH GERENCIÁVEL (OS 5 MODOS)', 'b2', 'middle');
      // 1. User EXEC
      o += corpo(18, 44, 170, 96, '#eef2ff', 7);
      o += r(28, 54, 150, 22, '#23263a', 4, 1) + t(103, 69, 'SW-CORP-01>', 'mini claro', 'middle');
      o += t(103, 94, '1. Modo Usuário', 'b2', 'middle');
      o += t(103, 111, 'Só leitura básica', 'mini', 'middle');
      o += t(103, 127, 'Não altera nada', 'mini', 'middle');
      o += seta(190, 92, 234, 92, 0) + t(212, 83, 'enable', 'mini', 'middle');
      // 2. Privileged EXEC
      o += corpo(238, 44, 176, 96, '#fff3c9', 7);
      o += r(248, 54, 156, 22, '#23263a', 4, 1) + t(326, 69, 'SW-CORP-01#', 'mini claro', 'middle');
      o += t(326, 94, '2. Privilegiado', 'b2', 'middle');
      o += t(326, 111, 'Roda show e salva', 'mini', 'middle');
      o += t(326, 127, 'write memory (wr)', 'mini', 'middle');
      o += seta(416, 92, 466, 92, 0) + t(441, 83, 'conf t', 'mini', 'middle');
      // 3. Global Config
      o += corpo(470, 44, 176, 96, '#e7f5ea', 7);
      o += r(480, 54, 156, 22, '#23263a', 4, 1) + t(558, 69, 'SW(config)#', 'mini claro', 'middle');
      o += t(558, 94, '3. Config Global', 'b2', 'middle');
      o += t(558, 111, 'Escolhe o que vai', 'mini', 'middle');
      o += t(558, 127, 'configurar agora', 'mini', 'middle');
      // Bifurcacao para 4a (VLAN) e 4b (Interface)
      o += seta(648, 74, 686, 62, -6);
      o += seta(648, 112, 686, 126, 6);
      o += corpo(690, 32, 152, 62, '#e8f1fb', 6);
      o += t(766, 51, '4a. (config-vlan)#', 'b2', 'middle');
      o += t(766, 67, 'vlan 10 -> name ADM', 'mini', 'middle');
      o += t(766, 82, 'Cria e nomeia VLANs', 'mini', 'middle');

      o += corpo(690, 104, 152, 62, '#f3f0fb', 6);
      o += t(766, 123, '4b. (config-if)#', 'b2', 'middle');
      o += t(766, 139, 'int gi0/1 ou gi0/24', 'mini', 'middle');
      o += t(766, 154, 'Access ou Trunk', 'mini', 'middle');

      // Rodape: RAM vs NVRAM + voltar
      o += r(18, 182, 404, 44, '#fdf0ee', 6, 1.3);
      o += t(32, 200, 'RAM (running-config): tudo que você digita vale na hora,', 'mini');
      o += t(32, 215, 'mas SOME se o switch desligar sem salvar!', 'mini');
      o += r(438, 182, 404, 44, '#e7f5ea', 6, 1.3);
      o += t(452, 200, 'NVRAM (startup-config): rode "end" e depois "write memory"', 'mini');
      o += t(452, 215, 'para gravar definitivo. Para voltar 1 nível use "exit".', 'mini');
      return svg(860, 238, o);
    } },
};

// ---------- sequências de passos ----------
const P_W = 180, P_H = 120;
const painel = corpo => svg(P_W, P_H, corpo);
export const PASSOS = {
  crimpar: [
    ['Corte o cabo reto e tire uns 3 cm da capa, sem ferir os fios.', painel(p('M10 60 h90', 'none', INK, 22) + p('M10 60 h90', 'none', '#5b8fd6', 18) + [LAR, VERDE, AZ, '#7a4a2a'].map((c2, i) => p(`M100 ${52 + i * 5} q20 ${(i - 1.5) * 6} 50 ${(i - 1.5) * 10}`, 'none', c2, 3)).join('') + t(130, 108, '3 cm', 'h', 'middle') + l(100, 96, 160, 96, ROXO, 1.6))],
    ['Destrance os pares e alinhe na ordem do padrão, achatando os fios.', painel(p('M10 60 h70', 'none', INK, 22) + p('M10 60 h70', 'none', '#5b8fd6', 18) + T568A.map((c2, i) => `<rect x="80" y="${38 + i * 6}" width="70" height="4.6" fill="${c2}" stroke="${INK}" stroke-width=".6"/>` + (LISTRA[c2] ? [0, 1, 2, 3].map(j => `<rect x="${86 + j * 16}" y="${38 + i * 6}" width="6" height="4.6" fill="${LISTRA[c2]}"/>`).join('') : '')).join('') + t(116, 100, 'T568A', 'h', 'middle'))],
    ['Corte as pontas retas, deixando uns 13 mm de fio para fora da capa.', painel(p('M10 60 h90', 'none', INK, 22) + p('M10 60 h90', 'none', '#5b8fd6', 18) + T568A.map((c2, i) => `<rect x="100" y="${38 + i * 6}" width="30" height="4.6" fill="${c2}" stroke="${INK}" stroke-width=".6"/>`).join('') + l(132, 30, 132, 92, VERM, 2) + t(116, 108, '13 mm', 'h', 'middle'))],
    ['Empurre no RJ45, trava para baixo, até os fios tocarem a ponta e a capa entrar no conector.', painel(rj45(56, 8, T568A, 1).replace(/height="130"/, '') + seta(150, 40, 120, 40, 0))],
    ['Coloque na cavidade 8P e aperte até a catraca soltar. Os contatos dourados descem e furam os fios.', painel(alicateSvg(6, 6, 0.52, 0.3) + r(13, 19, 13, 10, '#e8f1f6', 1, 1.2) + seta(150, 104, 120, 70, 10))],
    ['Ligue uma ponta em cada parte do testador: as luzes de 1 a 8 acendem na mesma ordem nas duas.', painel(`<g transform="translate(30 20) scale(.62)">${testadorSvg(0, 10, true, [0, 1, 2, 3, 4, 5, 6, 7]) + testadorSvg(120, 10, false, [0, 1, 2, 3, 4, 5, 6, 7]) + fio('M23 4 C23 -20 143 -20 143 4', '#5b8fd6', 6)}</g>` + ok(165, 108))],
  ],
  bateria: [
    ['Desligue o nobreak, tire da tomada e desligue os aparelhos dele.', painel(corpo(50, 20, 80, 90, PRETO, 6) + r(62, 32, 40, 16, '#2b2f36', 2, 1) + plugue(130, 40))],
    ['Abra a tampa da bateria, normalmente embaixo ou na frente.', painel(corpo(40, 30, 100, 70, PRETO, 6) + p('M40 100 l-14 14 h100 l14 -14', '#3a3f4a', INK, 2) + seta(150, 30, 120, 60, 10))],
    ['Fotografe e solte os terminais: vermelho no positivo, preto no negativo.', painel(corpo(30, 40, 120, 66, '#1c1d22', 4) + r(46, 30, 16, 12, VERM, 2, 1.4) + r(118, 30, 16, 12, PRETO, 2, 1.4) + fio('M54 30 C54 10 30 10 20 6', VERM, 3) + fio('M126 30 C126 10 150 10 166 6', PRETO, 3) + etiquetaTxt(50, 60, 80, 30, ['12V 7Ah']))],
    ['Coloque uma bateria com a mesma tensão e capacidade, ligue e deixe carregar umas 8 horas antes de testar.', painel(corpo(30, 40, 120, 66, '#1c1d22', 4) + etiquetaTxt(50, 60, 80, 30, ['12V 7Ah', 'NOVA']) + ok(150, 30))],
  ],
  memoria: [
    ['Abra as duas travas do slot.', painel(slot(30, 80, 120, true) + seta(16, 50, 4, 70, 6) + seta(164, 50, 176, 70, -6))],
    ['Puxe o pente reto para cima.', painel(slot(30, 96, 120, true) + pente(36, 20, 108, 40) + seta(150, 64, 150, 24, -10))],
    ['Limpe os contatos dourados com borracha branca.', painel(pente(20, 30, 140, 48) + r(70, 66, 40, 22, '#f3b7c2', 4) + seta(60, 104, 120, 104, -8))],
    ['Alinhe o chanfro e empurre até as travas fecharem sozinhas.', painel(slot(30, 96, 120) + pente(36, 50, 108, 44) + seta(48, 14, 48, 44, 0) + seta(132, 14, 132, 44, 0) + t(90, 30, 'clic', 'h', 'middle'))],
  ],
  cmos: [
    ['Tire o PC da tomada.', painel(r(120, 30, 40, 60, '#e9e9ec', 6) + c(132, 60, 3, PRETO, 1) + c(148, 60, 3, PRETO, 1) + plugue(40, 40) + seta(70, 30, 100, 30, -8))],
    ['Empurre a trava e tire a bateria redonda.', painel(r(50, 30, 80, 60, PRETO, 30) + c(90, 60, 24, '#c9ccd3') + p('M128 44 h14 v32 h-14', 'none', INK, 3) + seta(150, 30, 136, 46, 8))],
    ['Espere um minuto.', painel(c(90, 60, 36) + l(90, 60, 90, 34) + l(90, 60, 108, 66) + t(90, 112, '1 min', 'h', 'middle'))],
    ['Recoloque com o + para cima e ligue.', painel(r(50, 30, 80, 60, PRETO, 30) + c(90, 60, 24, '#c9ccd3') + t(90, 68, '+', 'h', 'middle') + ok(150, 60))],
  ],
  power: [
    ['Ache o par PWR_SW nos pinos do painel.', painel(r(20, 34, 140, 52, '#26362c', 3) + [0, 1, 2, 3].map(i => r(30 + i * 32, 44, 12, 12, OURO, 2, 1.2) + r(30 + i * 32, 66, 12, 12, OURO, 2, 1.2)).join('') + r(58, 40, 52, 20, 'none', 6).replace(`stroke="${INK}"`, `stroke="${ROXO}"`) + t(84, 26, 'PWR_SW', 'm', 'middle'))],
    ['Tire os dois fios do botão.', painel(r(20, 64, 140, 40, '#26362c', 3) + r(62, 74, 12, 12, OURO, 2, 1.2) + r(94, 74, 12, 12, OURO, 2, 1.2) + r(60, 14, 50, 18, PRETO, 2) + seta(84, 60, 84, 36, 8))],
    ['Encoste uma chave de fenda nos dois pinos por um instante.', painel(r(20, 64, 140, 40, '#26362c', 3) + r(62, 74, 12, 12, OURO, 2, 1.2) + r(94, 74, 12, 12, OURO, 2, 1.2) + p('M68 72 L100 72', 'none', '#9aa0aa', 4) + p('M84 72 L130 16', 'none', '#9aa0aa', 4) + r(124, 4, 18, 26, AM, 4))],
    ['Se ligou, o defeito está no botão ou no fio dele.', painel(c(90, 58, 30) + p('M90 40 v18', 'none', INK, 3) + p('M78 46 a17 17 0 1 0 24 0', 'none', INK, 3) + ok(140, 58))],
  ],
  pasta: [
    ['Limpe a pasta velha com álcool isopropílico e pano sem fiapo.', painel(r(50, 30, 80, 80, '#c9ccd3', 4) + p('M70 50 q20 30 40 10', 'none', '#9aa0aa', 6) + r(120, 20, 40, 26, B, 6) + seta(150, 56, 110, 80, 10))],
    ['Uma gota do tamanho de um grão de ervilha, no centro.', painel(r(50, 30, 80, 80, '#c9ccd3', 4) + c(90, 70, 7, '#e9e9ec'))],
    ['Assente o cooler reto, sem arrastar.', painel(r(50, 70, 80, 30, '#c9ccd3', 4) + r(40, 20, 100, 36, '#9aa0aa', 3) + seta(150, 24, 150, 60, -6))],
    ['Aperte os parafusos aos poucos, em X.', painel(r(40, 20, 100, 80, '#9aa0aa', 3) + c(50, 30, 5, PRETO) + c(130, 90, 5, PRETO) + c(130, 30, 5, PRETO) + c(50, 90, 5, PRETO) + t(40, 48, '1', 'h') + t(122, 84, '2', 'h') + t(122, 48, '3', 'h') + t(40, 84, '4', 'h'))],
  ],
};

// ---------- variações e seções do guia de peças ----------
// desenho em escala: cada item é [rótulo, largura mm, altura mm, desenhar(x, y, w, h)]
function emEscala(itens, k, alturaMax, legenda = 'mesma escala') {
  let x = 20, o = '';
  const base = 30 + alturaMax * k;
  for (const [rot, wmm, hmm, desenhar] of itens) {
    const w = wmm * k, h = hmm * k, y = base - h;
    o += desenhar(x, y, w, h) + t(x + w / 2, base + 18, rot, 'b2', 'middle') + t(x + w / 2, base + 32, `${String(wmm).replace('.', ',')} x ${String(hmm).replace('.', ',')} mm`, 'm', 'middle');
    x += w + 48;
  }
  o += t(x - 34, 22, legenda, 'h', 'end');
  return svg(x - 14, base + 44, o);
}
const frenteFonte = (x, y, w, h) => corpo(x, y, w, h, ESC, 4) + r(x + w * .08, y + h * .3, w * .22, h * .4, PRETO, 2, 1.2) + r(x + w * .36, y + h * .35, w * .12, h * .3, PRETO, 2, 1.2) +
  [...Array(Math.max(3, Math.round(w / 14)))].map((_, i) => l(x + w * .55 + i * 5, y + h * .2, x + w * .55 + i * 5, y + h * .8, '#2b2f36', 2)).filter((_, i) => x + w * .55 + i * 5 < x + w - 6).join('');
function placaMae(x, y, w, h, slots, ram) {
  let o = placa(x, y, w, h, Math.round(w));
  const u = w / 244;
  o += corpo(x + w * .3, y + 18 * u, 40 * u, 40 * u, '#c9ccd3', 2) + r(x + w * .3 + 8 * u, y + 26 * u, 24 * u, 24 * u, '#9aa0aa', 1, 1);
  for (let i = 0; i < ram; i++) o += r(x + w * .3 + 50 * u + i * 8 * u, y + 10 * u, 4 * u, 120 * u > h - 20 ? h * .6 : 120 * u, PRETO, 1, 1);
  for (let i = 0; i < slots; i++) o += r(x + 10 * u, y + h - 30 * u - i * 20 * u, Math.min(w - 20 * u, 90 * u), 5 * u, i === 0 ? PRETO : '#e9e9ec', 1, 1);
  o += r(x + w - 18 * u, y + 40 * u, 10 * u, 50 * u, '#e9e9ec', 1, 1);
  return o;
}
function disco(x, y, w, h) {
  return corpo(x, y, w, h, '#b9bdc4', 4) + c(x + w / 2, y + h * .42, Math.min(w, h) * .32, '#d9dbe0', 1.4) + c(x + w / 2, y + h * .42, Math.min(w, h) * .06, '#9aa0aa', 1) + etiquetaTxt(x + w * .12, y + h * .78, w * .76, h * .14, [], '#eceae4');
}
function ssd25(x, y, w, h) { return corpo(x, y, w, h, ESC, 4) + etiquetaTxt(x + w * .12, y + h * .22, w * .76, h * .5, ['SSD'], '#d9dbe0'); }
function m2(x, y, w, h, chave = 'M') {
  let o = placa(x, y, w, h, Math.round(w)) + chip(x + w * .2, y + h * .2, w * .25, h * .6, '', false) + (w > 60 ? chip(x + w * .5, y + h * .2, w * .3, h * .6, '', false) : '');
  o += `<rect x="${x}" y="${y + 2}" width="6" height="${h - 4}" fill="${OURO}"/>`;
  if (chave.includes('M')) o += `<rect x="${x - 1}" y="${y + h * .22}" width="7" height="3" fill="${B}"/>`;
  if (chave.includes('B')) o += `<rect x="${x - 1}" y="${y + h * .7}" width="7" height="3" fill="${B}"/>`;
  return o + `<path d="M${x + w} ${y + h * .3} a${h * .2} ${h * .2} 0 0 1 0 ${h * .4}" fill="${PCB}" stroke="${INK}" stroke-width="1.6"/>`;
}
function penteVar(x, y, w, h, notch, rot) {
  let o = corpo(x, y, w, h, PCB, 2);
  for (let i = 0; i < 8 && w > 100; i++) o += chip(x + 10 + i * (w - 20) / 8, y + 8, (w - 20) / 8 - 5, h - 26, '', false);
  if (w <= 100) for (let i = 0; i < 4; i++) o += chip(x + 8 + i * (w - 16) / 4, y + 8, (w - 16) / 4 - 4, h - 24, '', false);
  for (let i = 5; i < w - 5; i += 2.6) o += `<rect x="${x + i}" y="${y + h - 8}" width="1.8" height="6" fill="${OURO}"/>`;
  o += `<rect x="${x + w * notch - 2}" y="${y + h - 9}" width="5" height="11" fill="${B}"/>` + l(x + w * notch + .5, y + h + 4, x + w * notch + .5, y + h + 14, ROXO, 2);
  return o + t(x - 10, y + h / 2 + 4, rot, 'b2', 'end');
}
function plugueFrente(cx, cy, ext, int, pino, cor = '#b9bdc4') {
  let o = c(cx, cy, ext * 6 + 8, PRETO) + c(cx, cy, ext * 6, cor, 1.6) + c(cx, cy, int * 6, '#2b2f36', 1.4);
  if (pino) o += c(cx, cy, 3, OURO, 1);
  return o;
}
function porta(x, y, tipo) {
  if (tipo === 'HDMI') return p(`M${x} ${y} h70 v14 l-8 10 h-54 l-8 -10 z`, PRETO, INK, 2) + r(x + 10, y + 6, 50, 6, '#c9ccd3', 1, 1);
  if (tipo === 'DisplayPort') return p(`M${x} ${y} h70 v24 h-60 l-10 -10 z`, PRETO, INK, 2) + r(x + 14, y + 8, 48, 6, '#c9ccd3', 1, 1);
  if (tipo === 'DVI') { let o = corpo(x - 10, y - 4, 92, 34, B, 3); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) o += c(x + 4 + i * 7, y + 6 + j * 8, 1.6, PRETO, .8); return o + r(x + 64, y + 8, 12, 10, PRETO, 1, 1); }
  if (tipo === 'VGA') { let o = p(`M${x} ${y} h72 l-6 30 h-60 z`, AZ, INK, 2); for (let j = 0; j < 3; j++) for (let i = 0; i < 5 - (j === 1 ? 0 : 0); i++) o += c(x + 14 + i * 11 + (j === 1 ? 5 : 0), y + 7 + j * 8, 2, PRETO, .8); return o; }
  if (tipo === 'USB-C') return r(x + 8, y + 4, 56, 18, PRETO, 9, 2) + r(x + 20, y + 11, 32, 4, '#c9ccd3', 2, 1);
  return '';
}

export const SECOES = [
  ['energia', 'Energia', 'O que leva a energia da tomada até as peças: a fonte e os conectores dela, o carregador do notebook e o nobreak.'],
  ['placa', 'Placa-mãe e conexões', 'A placa onde tudo se liga, a pilha que guarda as configurações e os pinos e cabos pequenos que mais dão mau contato.'],
  ['memoria', 'Memória e armazenamento', 'Onde ficam os programas abertos e onde ficam os arquivos guardados.'],
  ['sistema', 'Sistema e partida', 'Não são peças que se pega na mão, mas decidem se o computador encontra o Windows: o firmware da placa e o formato do disco.'],
  ['video', 'Vídeo', 'Por onde a imagem sai do computador até o monitor.'],
  ['rede', 'Rede', 'Do switch no rack até a tomada da mesa: os equipamentos e os cabos de uma rede de escritório.'],
];
const SECAO = { fonte: 'energia', con24: 'energia', eps: 'energia', carregador: 'energia', dcjack: 'energia', cmos: 'placa', painel: 'placa', speaker: 'placa', flat: 'placa', ram: 'memoria', sata: 'memoria', m2: 'memoria', saidas: 'video' };
for (const x of PECAS) x.secao = SECAO[x.id];
const peca = id => PECAS.find(x => x.id === id);
peca('eps').nome = 'Outros conectores da fonte';

PECAS.push(
  { id: 'nobreak', secao: 'energia', nome: 'Nobreak', aula: ['infra-2', 'Nobreak'],
    texto: 'Uma bateria com um inversor que segura o computador ligado quando a luz cai. Dá tempo de salvar o trabalho e desligar, ou de esperar a energia voltar.',
    falha: 'A bateria dura de dois a quatro anos. Quando gasta, o nobreak apita e desliga junto com a falta de luz, ou nem liga sem tomada.',
    svg: () => {
      let o = '';
      // Frente do nobreak torre (estilo Intelbras ATTIV / APC Back-UPS / SMS)
      o += corpo(26, 20, 118, 152, '#1e222b', 8);
      o += r(34, 28, 102, 136, '#272c38', 5, 1.2);
      for (let i = 0; i < 6; i++) o += l(42, 128 + i * 5.5, 128, 128 + i * 5.5, '#14171f', 2);
      o += r(48, 42, 74, 34, '#164d7a', 3, 1.2);
      o += `<text x="85" y="57" class="mini claro" text-anchor="middle" font-weight="700">220V · 35%</text>`;
      o += `<text x="85" y="69" class="mini" style="fill:#7ee29a" text-anchor="middle">REDE OK</text>`;
      o += c(85, 98, 11, '#151820', 1.4) + c(85, 98, 4.5, '#56d364', 0.8);
      o += c(58, 98, 3, '#56d364', 0.8) + c(112, 98, 3, '#f5c84b', 0.8);
      o += t(85, 188, 'frente (torre)', 'm', 'middle');

      // Traseira real com 6 tomadas NBR 14136 (3 pinos), disjuntor e USB
      o += corpo(180, 20, 134, 152, '#232834', 8);
      o += `<text x="247" y="34" class="mini claro" text-anchor="middle">TOMADAS NBR 14136</text>`;
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 2; col++) {
          const tx = 196 + col * 56;
          const ty = 42 + row * 31;
          o += p(`M${tx} ${ty + 11} L${tx + 8} ${ty + 2} H${tx + 36} L${tx + 44} ${ty + 11} L${tx + 36} ${ty + 21} H${tx + 8} Z`, '#14171f', '#6b7280', 1.1);
          o += c(tx + 12, ty + 11, 2.2, '#090b0f', 0.6) + c(tx + 32, ty + 11, 2.2, '#090b0f', 0.6) + c(tx + 22, ty + 15, 2.2, '#090b0f', 0.6);
        }
      }
      o += r(196, 140, 18, 14, '#cfd5e0', 2, 1) + `<text x="220" y="150" class="mini claro">USB</text>`;
      o += c(276, 147, 7, '#c8423a', 1.2) + `<text x="296" y="150" class="mini claro">FUS.</text>`;
      o += t(247, 188, 'traseira (6 tomadas + USB)', 'm', 'middle');
      return svg(340, 198, o);
    } },
  { id: 'placa', secao: 'placa', nome: 'Placa-mãe', aula: ['desk-3', 'Sem sinal de vida: o resto'],
    texto: 'A placa onde se ligam processador, memória, discos, placa de vídeo e fonte. O tamanho dela define o gabinete que serve e quantas peças cabem.',
    falha: 'Capacitor estufado, curto causado por parafuso solto embaixo dela e pino torto no soquete do processador são os defeitos que dá para ver no olho.',
    svg: () => svg(320, 260, placaMae(40, 10, 244, 244 * 1.25 > 240 ? 240 : 244, 4, 4)) },
  { id: 'disco', secao: 'memoria', nome: 'HD e SSD', aula: ['desk-6', 'O Windows não inicia (BIOS, UEFI/Legacy e MBR/GPT)'],
    texto: 'Onde ficam o sistema e os arquivos, mesmo com o PC desligado. O HD guarda em discos que giram. O SSD guarda em chips de memória e é bem mais rápido.',
    falha: 'HD com defeito faz barulho de clique e deixa o PC lento. SSD costuma morrer de uma vez e sumir da BIOS. Os dois avisam antes pelo SMART.',
    svg: () => {
      let o = '';
      // HD 3,5" mecânico realista (carcaça alumínio + prato espelhado + braço atuador)
      o += corpo(20, 16, 124, 152, '#3a404e', 6) + r(26, 22, 112, 140, '#c7cdd8', 4, 1.2);
      o += parafuso(32, 28, 3) + parafuso(132, 28, 3) + parafuso(32, 156, 3) + parafuso(132, 156, 3);
      o += c(82, 76, 44, '#e5e9f0', 1.5) + c(82, 76, 14, '#8d96a6', 1.2) + c(82, 76, 5, '#2b303c', 0.8);
      // braço atuador de leitura
      o += c(46, 136, 12, '#4a5264', 1.2) + p('M46 136 L78 88 L83 91 L54 140 Z', '#6b7280', INK, 1.2);
      o += t(82, 186, 'HD 3,5" (prato gira)', 'b2', 'middle');

      // SSD 2,5" moderno preto fosco (sem peças móveis)
      o += corpo(188, 36, 114, 132, '#1e222b', 7) + r(195, 43, 100, 118, '#262c38', 4, 1);
      o += etiquetaTxt(204, 64, 82, 56, ['SSD 2,5"', 'SATA III', '480 GB · FLASH'], '#eef1f6');
      o += r(214, 154, 24, 6, OURO, 1, 0.8) + r(244, 154, 42, 6, OURO, 1, 0.8); // conectores SATA
      o += t(245, 186, 'SSD 2,5" (chips flash)', 'b2', 'middle');
      return svg(334, 198, o);
    } },
  { id: 'firmware', secao: 'sistema', nome: 'BIOS e UEFI', aula: ['desk-6', 'O Windows não inicia (BIOS, UEFI/Legacy e MBR/GPT)'],
    texto: 'O programa gravado num chip da placa-mãe que roda antes do Windows: testa as peças e procura um disco para dar a partida. A BIOS é a versão antiga, a UEFI é a atual.',
    falha: 'Configuração errada depois de limpar a CMOS ou atualizar, como o CSM ligado ou a ordem de boot trocada, faz o PC dizer que não há sistema com o disco bom.',
    svg: () => FIG.partida.svg() },
  { id: 'particao', secao: 'sistema', nome: 'MBR e GPT', aula: ['desk-6', 'O Windows não inicia (BIOS, UEFI/Legacy e MBR/GPT)'],
    texto: 'Os dois formatos da tabela que diz onde cada partição do disco começa e termina. MBR é o antigo, GPT é o atual. O formato precisa combinar com o modo da placa.',
    falha: 'Disco MBR com a placa só em UEFI, ou disco GPT com a placa em Legacy, não dá partida, mesmo com o Windows inteiro no disco.',
    svg: () => FIG.discos.svg() },
);

const VAR = {
  fonte: { legenda: 'A frente de cada fonte na mesma escala. O formato precisa caber no gabinete: uma SFX entra num gabinete ATX com um suporte adaptador, o contrário não.',
    svg: () => emEscala([['ATX', 150, 86, frenteFonte], ['SFX', 125, 63.5, frenteFonte], ['TFX', 85, 64, frenteFonte], ['Flex ATX', 81.5, 40.5, frenteFonte]], 1.05, 86),
    itens: [['ATX', 'A comum dos PCs de mesa, 150 x 86 mm de frente. O comprimento varia de 140 a 180 mm ou mais, conforme a potência.'], ['SFX e SFX-L', '125 x 63,5 mm de frente, para gabinetes pequenos. A SFX tem 100 mm de comprimento e a SFX-L, 130 mm, com espaço para uma ventoinha maior.'], ['TFX', 'Comprida e estreita, comum em PCs de escritório finos, como os de marca.'], ['Flex ATX', 'A menor das quatro, usada em mini PCs, servidores pequenos e alguns equipamentos de rede.']] },
  placa: { legenda: 'Os três tamanhos de placa-mãe mais comuns, vistos de cima e na mesma escala. Repare em quantos slots de expansão cabem em cada uma.',
    svg: () => emEscala([['ATX', 305, 244, (x, y, w, h) => placaMae(x, y, w, h, 7, 4)], ['Micro-ATX', 244, 244, (x, y, w, h) => placaMae(x, y, w, h, 4, 4)], ['Mini-ITX', 170, 170, (x, y, w, h) => placaMae(x, y, w, h, 1, 2)]], .62, 244),
    itens: [['ATX', '305 x 244 mm, até sete slots de expansão. É a de PCs de mesa maiores.'], ['Micro-ATX', '244 x 244 mm. Até quatro slots, cabe na maioria dos gabinetes e é a mais comum em PCs de escritório.'], ['Mini-ITX', '170 x 170 mm, um slot só. Para gabinetes pequenos, normalmente com duas memórias.'], ['Gabinete', 'Gabinete ATX aceita as três. Gabinete micro-ATX aceita micro-ATX e Mini-ITX. Confira sempre a tabela do fabricante do gabinete.']] },
  eps: { legenda: 'Os conectores que saem da fonte além do de 24 pinos, desenhados de frente.',
    svg: () => {
      const blocoPinos = (x, y, cols, rows, s, cores) => { let o = corpo(x - 4, y - 4, cols * s + 8, rows * s + 8, '#ece6d4', 3); for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) o += r(x + i * s + 1.5, y + j * s + 1.5, s - 3, s - 3, cores(i, j), (i + j) % 3 === 1 ? 4 : 1.5, 1.2); return o; };
      let o = blocoPinos(20, 40, 4, 2, 14, (i, j) => j ? PRETO : AM) + t(48, 92, 'EPS 8, CPU', 'm', 'middle');
      o += blocoPinos(110, 40, 3, 2, 14, (i, j) => j ? PRETO : AM) + blocoPinos(160, 40, 1, 2, 14, () => PRETO) + t(146, 92, 'PCIe 6+2, vídeo', 'm', 'middle');
      o += blocoPinos(210, 44, 6, 2, 9, (i, j) => j ? PRETO : AM) + blocoPinos(214, 30, 4, 1, 5, () => '#ece6d4') + t(240, 92, '12V-2x6, vídeo', 'm', 'middle');
      o += corpo(300, 46, 70, 16, PRETO, 2) + p('M300 62 v6 h10', 'none', INK, 2) + t(335, 92, 'SATA, discos', 'm', 'middle');
      o += corpo(390, 42, 70, 24, B, 4) + [0, 1, 2, 3].map(i => c(402 + i * 15, 54, 4, [AM, PRETO, PRETO, VERM][i], 1.2)).join('') + t(425, 92, 'Molex 4 pinos', 'm', 'middle');
      return svg(480, 104, o);
    },
    itens: [['EPS de 4 ou 8 pinos', 'Energia do processador. Metade dos pinos é 12 V, metade é terra.'], ['PCIe de 6 e de 6+2 pinos', 'Energia extra da placa de vídeo. O bloco de 2 encaixa ao lado para formar o de 8.'], ['12V-2x6 de 16 pinos', 'O conector das placas de vídeo novas: 12 pinos de energia e 4 pequenos de sinal em cima. Precisa entrar até o fim.'], ['SATA de energia', 'Achatado, em L, para SSDs e HDs.'], ['Molex de 4 pinos', 'O antigo, de drives de DVD e ventoinhas. Hoje aparece pouco.']] },
  carregador: { legenda: 'Pontas de carregador de notebook vistas de frente, na mesma escala. O pino no centro de alguns modelos é um fio de identificação.',
    svg: () => {
      let o = plugueFrente(50, 56, 5.5, 2.5) + t(50, 118, '5,5 x 2,5 mm', 'm', 'middle');
      o += plugueFrente(150, 56, 4.5, 3.0, true) + t(150, 118, '4,5 x 3,0 mm', 'm', 'middle') + t(150, 132, 'com pino', 'mini', 'middle');
      o += plugueFrente(260, 56, 7.4, 5.0, true) + t(260, 118, '7,4 x 5,0 mm', 'm', 'middle') + t(260, 132, 'com pino', 'mini', 'middle');
      o += r(340, 44, 72, 26, PRETO, 13, 2) + r(354, 53, 44, 8, '#c9ccd3', 3, 1) + t(376, 118, 'USB-C', 'm', 'middle');
      return svg(430, 142, o);
    },
    itens: [['Plugue redondo', 'Cada marca usa um tamanho. Os números são o diâmetro de fora e o furo de dentro. Um plugue de 5,5 x 2,1 entra num jack de 5,5 x 2,5, mas fica frouxo.'], ['Com pino central', 'Alguns fabricantes colocam um pino fino no meio, que diz ao notebook qual carregador está ligado. Se esse fio rompe, o notebook liga mas não carrega.'], ['USB-C', 'O carregador começa em 5 V e só sobe a tensão depois de combinar com o notebook. Um carregador de celular fraco pode até ligar o notebook, mas não carrega direito.']] },
  nobreak: { legenda: 'Os três tipos de nobreak pelo caminho que a energia faz. Quanto mais conversão no caminho, mais estável a saída e mais caro o aparelho.',
    svg: () => {
      const bx = (x, y, w, txt, cor = B) => corpo(x, y, w, 30, cor, 5) + `<text x="${x + w / 2}" y="${y + 19}" class="m" text-anchor="middle">${txt}</text>`;
      let o = t(20, 22, 'Offline', 'b2') + bx(20, 30, 70, 'TOMADA') + seta(94, 45, 300, 45, 0) + bx(304, 30, 70, 'SAÍDA') + bx(150, 70, 90, 'BATERIA', '#f5c84b') + t(195, 118, 'entra só quando a luz cai', 'm', 'middle');
      o += t(400, 22, 'Interativo', 'b2') + bx(400, 30, 70, 'TOMADA') + seta(474, 45, 500, 45, 0) + bx(504, 30, 90, 'REGULADOR', '#d9dbe0') + seta(598, 45, 624, 45, 0) + bx(628, 30, 70, 'SAÍDA') + bx(530, 70, 90, 'BATERIA', '#f5c84b') + t(575, 118, 'corrige tensão baixa ou alta', 'm', 'middle');
      o += t(20, 152, 'Online (dupla conversão)', 'b2') + bx(20, 160, 70, 'TOMADA') + seta(94, 175, 120, 175, 0) + bx(124, 160, 100, 'RETIFICADOR', '#d9dbe0') + seta(228, 175, 254, 175, 0) + bx(258, 160, 90, 'BATERIA', '#f5c84b') + seta(352, 175, 378, 175, 0) + bx(382, 160, 90, 'INVERSOR', '#d9dbe0') + seta(476, 175, 502, 175, 0) + bx(506, 160, 70, 'SAÍDA') + t(300, 212, 'a saída vem sempre do inversor', 'm', 'middle');
      return svg(710, 222, o);
    },
    itens: [['Offline', 'Passa a energia da tomada direto. Quando a luz cai, um relé troca para a bateria em alguns milissegundos. É o mais barato e serve para PC doméstico.'], ['Interativo', 'Tem um regulador que corrige tensão baixa ou alta sem gastar a bateria. É o mais comum em escritório.'], ['Online', 'Converte tudo para contínua e de volta para alternada o tempo todo. A saída nunca pisca. Usado em servidores e equipamentos sensíveis.'], ['Onda', 'Nobreaks baratos geram uma onda "senoidal aproximada", em degraus. Fontes com PFC ativo às vezes não gostam dela e desligam. Para esses casos existe o nobreak senoidal puro.']] },
  ram: { legenda: 'Pentes vistos de frente, na mesma escala. A linha roxa marca o chanfro, que muda de lugar a cada geração.',
    svg: () => svg(330, 250, penteVar(110, 16, 200, 34, .41, 'DDR3') + penteVar(110, 72, 200, 34, .53, 'DDR4') + penteVar(110, 128, 200, 34, .49, 'DDR5') + penteVar(110, 190, 101, 34, .42, 'SO-DIMM') + t(250, 214, 'notebook', 'h') + t(60, 246, 'posição do chanfro aproximada', 'mini')),
    itens: [['DDR3', '240 contatos, 1,5 V. Chanfro bem deslocado para um lado.'], ['DDR4', '288 contatos, 1,2 V. Chanfro quase no centro.'], ['DDR5', '288 contatos como a DDR4, mas com o chanfro em outra posição, um pouco para o outro lado. Não entra em slot de DDR4.'], ['SO-DIMM', 'O pente de notebook e mini PC, com mais ou menos metade do comprimento. Tem DDR3 (204 contatos), DDR4 (260) e DDR5 (262).']] },
  disco: { legenda: 'Os formatos de armazenamento vistos de cima, na mesma escala.',
    svg: () => emEscala([['HD 3,5"', 101.6, 147, disco], ['2,5"', 69.85, 100, ssd25], ['M.2', 22, 80, (x, y, w, h) => `<g transform="rotate(0)">${m2(x, y, w, h)}</g>`]], 1.1, 147),
    itens: [['HD de 3,5"', 'O de PC de mesa. Disco girando a 5.400 ou 7.200 rotações por minuto, barato por terabyte, lento para o sistema.'], ['HD ou SSD de 2,5"', 'Mesmo tamanho para os dois. O de notebook e o SSD SATA mais vendido. Usa os cabos SATA.'], ['SSD M.2', 'Sem cabo, preso na placa. Pode ser SATA ou NVMe, que é várias vezes mais rápido.'], ['Onde ver a saúde', 'Programas que leem o SMART, como o CrystalDiskInfo, mostram setores realocados no HD e o desgaste do SSD.']] },
  m2: { legenda: 'Os comprimentos de SSD M.2 e as chaves, os recortes no conector.',
    svg: () => {
      let o = '', y = 20;
      for (const [n, comp] of [['2230', 30], ['2242', 42], ['2260', 60], ['2280', 80]]) { o += m2(60, y, comp * 3, 22 * 1.2) + t(50, y + 18, n, 'b2', 'end'); y += 40; }
      o += t(350, 40, 'chave M: NVMe', 'h') + m2(360, 50, 60, 26, 'M') + t(350, 112, 'chaves B e M: SATA', 'h') + m2(360, 122, 60, 26, 'BM');
      return svg(560, 180, o);
    },
    itens: [['Comprimento', '2230, 2242, 2260 e 2280: largura 22 mm e o comprimento nos dois últimos números. Notebooks finos e consoles portáteis usam os curtos.'], ['Chave M', 'Um recorte de um lado. É a dos SSDs NVMe.'], ['Chaves B e M', 'Dois recortes. Normalmente é SSD M.2 SATA, que entra em slot M mas só funciona se o slot aceitar SATA.']] },
  saidas: { legenda: 'As saídas de vídeo mais comuns, de frente.',
    svg: () => svg(560, 90, porta(20, 20, 'HDMI') + t(55, 76, 'HDMI', 'm', 'middle') + porta(120, 20, 'DisplayPort') + t(155, 76, 'DisplayPort', 'm', 'middle') + porta(230, 22, 'DVI') + t(266, 76, 'DVI', 'm', 'middle') + porta(350, 20, 'VGA') + t(386, 76, 'VGA', 'm', 'middle') + porta(450, 20, 'USB-C') + t(486, 76, 'USB-C', 'm', 'middle')),
    itens: [['HDMI', 'O da TV e da maioria dos monitores. Leva imagem e som.'], ['DisplayPort', 'Canto chanfrado e trava. Comum em monitores de computador e placas de vídeo.'], ['DVI', 'Branco e grande, com parafusos. Digital, sem som. Aparece em placas e monitores mais antigos.'], ['VGA', 'Azul, 15 pinos, analógico. Ainda comum em projetores e monitores velhos.'], ['USB-C', 'Em notebooks, pode levar imagem se a porta tiver o símbolo de DisplayPort ou de Thunderbolt ao lado.']] },
};
for (const [id, v] of Object.entries(VAR)) peca(id).variacoes = v;
// ---------- rede ----------

// alicate de crimpar de passagem com catraca, de lado: cabeça preta, peça amarela com furo redondo desencapador, lâmina reta e cabos azuis ergonômicos
function alicateSvg(x, y, k = 1, aberto = 1) {
  const X = v => x + v * k, Y = v => y + v * k;
  const ang = -10 * aberto; // o braço de cima abre girando no pivô
  let o = sombra(X(4), Y(10), 92 * k, 74 * k, 10 * k);
  // braço de baixo: aço preto, lâmina reta de corte, catraca/mola e cabo azul ergonômico
  o += p(`M${X(80)} ${Y(70)} L${X(182)} ${Y(86)} L${X(180)} ${Y(100)} L${X(78)} ${Y(84)} Z`, PRETO);
  // lâmina reta de corte entre os braços
  o += r(X(136), Y(66), 26 * k, 12 * k, '#2b2f36', 1.5, 1.4) + r(X(138), Y(62), 22 * k, 6 * k, '#dce0e8', 0.5, 1.2);
  o += c(X(143), Y(72), 1.8 * k, '#c9ccd3', 0.8) + c(X(155), Y(72), 1.8 * k, '#c9ccd3', 0.8);
  // arco da catraca serrilhada e mola entre os braços
  o += p(`M${X(168)} ${Y(50)} Q${X(176)} ${Y(68)} ${X(170)} ${Y(86)}`, 'none', '#5d6070', 4 * k);
  o += p(`M${X(186)} ${Y(58)} ` + [...Array(8)].map((_, i) => `l${(i % 2 ? 5 : -5) * k} ${3.6 * k}`).join(' '), 'none', '#b9bdc4', 1.5);
  // cabo azul emborrachado ergonômico inferior (com aba de proteção e ranhuras)
  o += `<path d="M${X(180)} ${Y(84)} L${X(312)} ${Y(108)} q${9 * k} ${2 * k} ${7 * k} ${11 * k} q${-2 * k} ${7 * k} ${-11 * k} ${6 * k} L${X(194)} ${Y(104)} q${-9 * k} ${-1 * k} ${-13 * k} ${5 * k} q${-6 * k} ${2 * k} ${-6 * k} ${-6 * k} Z" fill="#2f7fd8" stroke="${INK}" stroke-width="2"/>`;
  for (let i = 0; i < 5; i++) o += l(X(208 + i * 19), Y(93 + i * 3.4), X(205 + i * 19), Y(102 + i * 3.4), '#1d5aa6', 2 * k);
  // braço de cima, girando no pivô
  o += `<g transform="rotate(${ang} ${X(84)} ${Y(66)})">`;
  o += p(`M${X(80)} ${Y(42)} L${X(132)} ${Y(38)} L${X(136)} ${Y(50)} L${X(162)} ${Y(50)} L${X(166)} ${Y(36)} L${X(184)} ${Y(30)} L${X(186)} ${Y(43)} L${X(82)} ${Y(56)} Z`, PRETO);
  o += [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${X(100 + i * 6.5)}" y="${Y(41 - i * 0.4)}" width="${4.6 * k}" height="${4.6 * k}" fill="${T568A[i]}" stroke="${INK}" stroke-width=".6"/>`).join('');
  // cabo azul emborrachado ergonômico superior (com aba de proteção e ranhuras)
  o += `<path d="M${X(182)} ${Y(28)} L${X(310)} ${Y(6)} q${9 * k} ${-1 * k} ${10 * k} ${7 * k} q${0} ${7 * k} ${-9 * k} ${8 * k} L${X(196)} ${Y(42)} q${-8 * k} ${1 * k} ${-12 * k} ${-4 * k} L${X(178)} ${Y(34)} q${-2 * k} ${-8 * k} ${4 * k} ${-6 * k} Z" fill="#2f7fd8" stroke="${INK}" stroke-width="2"/>`;
  for (let i = 0; i < 5; i++) o += l(X(206 + i * 19), Y(26 - i * 3.2), X(208 + i * 19), Y(35 - i * 3.2), '#1d5aa6', 2 * k);
  o += `</g>`;
  // peça amarela destacada no corpo com o furo redondo desencapador e lâmina interna
  o += r(X(90), Y(44), 42 * k, 40 * k, '#f2c230', 6 * k, 1.8);
  o += r(X(92), Y(76), 14 * k, 10 * k, '#d9a81e', 2 * k, 1.4); // trava amarela
  o += c(X(111), Y(64), 9.5 * k, '#f6f1e6', 1.8); // furo redondo de desencapar
  o += r(X(106), Y(55), 10 * k, 3.6 * k, '#e3e6ec', 0.5, 1.1); // lâmina metálica interna
  o += c(X(97), Y(51), 2 * k, '#3a3f4a', 1) + c(X(125), Y(77), 2 * k, '#3a3f4a', 1);
  // cabeça preta robusta com cavidades 8P (RJ45) e 6P (RJ11)
  o += r(X(0), Y(4), 92 * k, 74 * k, PRETO, 10 * k, 2);
  o += r(X(14), Y(26), 26 * k, 20 * k, '#f6f1e6', 2, 1.6) + r(X(22), Y(45), 10 * k, 4 * k, '#f6f1e6', 1, 1.2) + r(X(16), Y(28), 22 * k, 4.5 * k, '#c9ccd3', 0, 1);
  o += r(X(50), Y(30), 18 * k, 14 * k, '#f6f1e6', 2, 1.6) + r(X(52), Y(32), 14 * k, 3.5 * k, '#c9ccd3', 0, 1);
  o += `<text x="${X(27)}" y="${Y(60)}" class="mini claro" text-anchor="middle">8P</text><text x="${X(59)}" y="${Y(60)}" class="mini claro" text-anchor="middle">6P</text>`;
  for (const [a, b] of [[8, 12], [82, 12], [8, 70], [66, 70]]) o += c(X(a), Y(b), 2.6 * k, '#3a3f4a', 1);
  o += c(X(84), Y(66), 6 * k, '#c9ccd3', 1.6) + c(X(84), Y(66), 2.4 * k, '#8a8f9c', 1);
  return o;
}
// testador de cabo amarelo, de frente: painel preto, portas no topo e a régua de luzes 1 a 8 e G
function testadorSvg(x, y, principal, acesas = [], cores = {}) {
  const w = principal ? 92 : 46, h = 150;
  let o = corpo(x, y, w, h, '#f2a51c', 10);
  o += r(x + 6, y + 12, w - 12, h - 36, PRETO, 5, 1.4);
  if (principal) o += `<text x="${x + 11}" y="${y + 26}" class="mini claro">TESTADOR DE</text><text x="${x + 11}" y="${y + 35}" class="mini claro">CABO DE REDE</text>`;
  o += `<text x="${x + (principal ? 66 : w / 2)}" y="${y + (principal ? 46 : 23)}" class="mini claro" text-anchor="middle">${principal ? 'PRINCIPAL' : 'REMOTO'}</text>`;
  const lx = x + (principal ? 70 : w / 2 + 6), y0 = y + (principal ? 54 : 32);
  ['1', '2', '3', '4', '5', '6', '7', '8', 'G'].forEach((n, i) => {
    o += `<text x="${lx - 8}" y="${y0 + i * 8.6 + 3}" class="mini claro" text-anchor="end">${n}</text>`;
    o += `<rect x="${lx - 4}" y="${y0 + i * 8.6 - 2}" width="10" height="4.4" rx="1" fill="${cores[i] || (acesas.includes(i) ? '#6fd16a' : '#3a3d36')}"/>`;
  });
  if (principal) o += r(x + 12, y + 104, 8, 12, '#e8862a', 2, 1) + `<text x="${x + 12}" y="${y + 100}" class="mini claro">OFF ON</text>` + r(x + w / 2 - 10, y + h - 18, 20, 10, '#2b2f36', 4, 1);
  // portas no topo
  o += r(x + (principal ? 14 : 14), y - 6, 18, 8, '#c9ccd3', 1, 1.4);
  if (principal) o += r(x + 50, y - 5, 13, 7, '#c9ccd3', 1, 1.4);
  return o;
}

function rj45(x, y, cores, escala = 1) {
  const k = escala;
  let o = '';
  o += `<rect x="${x + 21 * k}" y="${y + 84 * k}" width="${18 * k}" height="${48 * k}" rx="${3 * k}" fill="#326cb8" stroke="${INK}" stroke-width="1.8"/>`;
  o += `<path d="M${x + 17 * k} ${y + 78 * k} H${x + 43 * k} L${x + 40 * k} ${y + 98 * k} H${x + 20 * k} Z" fill="#234f8c" stroke="${INK}" stroke-width="1.6"/>`;
  o += `<path d="M${x + 5 * k} ${y} H${x + 55 * k} V${y + 20 * k} H${x + 60 * k} V${y + 74 * k} Q${x + 60 * k} ${y + 80 * k} ${x + 54 * k} ${y + 80 * k} H${x + 6 * k} Q${x} ${y + 80 * k} ${x} ${y + 74 * k} V${y + 20 * k} H${x + 5 * k} Z" fill="#dcebf4" fill-opacity=".86" stroke="${INK}" stroke-width="2"/>`;
  cores.forEach((cor, i) => {
    const fx = x + (7.6 + i * 5.7) * k;
    o += `<rect x="${fx - 0.5 * k}" y="${y + 15 * k}" width="${5.4 * k}" height="${54 * k}" fill="#ffffff" fill-opacity=".35"/>`;
    o += `<rect x="${fx}" y="${y + 15 * k}" width="${4.4 * k}" height="${53 * k}" fill="${cor}" stroke="${INK}" stroke-width=".75"/>`;
    if (LISTRA[cor]) {
      for (let j = 0; j < 5; j++) {
        o += `<rect x="${fx}" y="${y + (19 + j * 10) * k}" width="${4.4 * k}" height="${3.6 * k}" fill="${LISTRA[cor]}"/>`;
      }
    }
    o += `<rect x="${fx + 0.3 * k}" y="${y + 2.5 * k}" width="${3.8 * k}" height="${12.5 * k}" rx="${0.6 * k}" fill="${OURO}" stroke="#8a6814" stroke-width=".6"/>`;
  });
  o += `<rect x="${x + 12 * k}" y="${y + 67 * k}" width="${36 * k}" height="${10 * k}" rx="${2 * k}" fill="#326cb8" fill-opacity=".82" stroke="${INK}" stroke-width="1.2"/>`;
  o += `<rect x="${x + 18 * k}" y="${y + 69 * k}" width="${24 * k}" height="${6 * k}" rx="${1 * k}" fill="#b7d4e8" fill-opacity=".75" stroke="${INK}" stroke-width="1"/>`;
  o += `<rect x="${x + 7 * k}" y="${y + 22 * k}" width="${4 * k}" height="${42 * k}" rx="${2 * k}" fill="#ffffff" fill-opacity=".45"/>`;
  return o;
}
function painelPortas(x, y, n, w, cor, numeros) {
  let o = corpo(x, y, w, 34, cor, 3) + c(x + 8, y + 17, 3, '#9aa0aa', 1) + c(x + w - 8, y + 17, 3, '#9aa0aa', 1);
  const passo = (w - 40) / n;
  for (let i = 0; i < n; i++) {
    o += r(x + 20 + i * passo, y + 12, passo - 3, 14, PRETO, 1, 1) + `<rect x="${x + 20 + i * passo + passo * .25}" y="${y + 22}" width="${passo * .4}" height="4" fill="#2b2f36"/>`;
    if (numeros) o += `<text x="${x + 20 + i * passo + passo / 2 - 1.5}" y="${y + 9}" class="mini" text-anchor="middle">${String(i + 1).padStart(2, '0')}</text>`;
  }
  return o;
}

PECAS.push(
  { id: 'switch', secao: 'rede', nome: 'Switch', aula: ['infra-3', 'Switch'],
    texto: 'Distribui a rede entre os aparelhos. Aprende qual aparelho está em cada porta e entrega os dados só para a porta certa. Cada porta tem uma luz que mostra se há algo ligado do outro lado.',
    falha: 'Porta queimada depois de raio, fonte do switch morta e, o mais comum, um cabo ligando duas portas do mesmo switch, que cria um loop e derruba a rede inteira.',
    svg: () => {
      let o = '';
      o += corpo(14, 46, 332, 48, '#2b303c', 4) + r(22, 52, 316, 36, '#1f232d', 2, 1);
      o += `<text x="30" y="66" class="mini claro" font-weight="700">SWITCH</text><text x="30" y="79" class="mini claro">8P GIGABIT</text>`;
      o += c(92, 64, 2.8, '#56d364', 0.8) + c(92, 76, 2.8, '#56d364', 0.8);
      for (let i = 0; i < 8; i++) {
        const px = 108 + i * 24;
        o += r(px, 64, 19, 18, '#0c0e13', 1.5, 1.1);
        o += r(px + 5, 78, 9, 4, '#242936', 0.5, 0.5);
        for (let p0 = 0; p0 < 4; p0++) o += l(px + 4 + p0 * 3.5, 66, px + 4 + p0 * 3.5, 70, OURO, 1);
        const ativa = i !== 3;
        o += `<rect x="${px + 2}" y="57" width="5" height="3.5" rx="1" fill="${ativa ? '#56d364' : '#3a404e'}"/>`;
        o += `<rect x="${px + 12}" y="57" width="5" height="3.5" rx="1" fill="${ativa && i % 2 === 0 ? '#f5c84b' : '#3a404e'}"/>`;
      }
      o += r(306, 62, 24, 20, '#3a4152', 2, 1.1) + r(310, 66, 16, 12, '#0c0e13', 1, 0.8);
      o += `<text x="318" y="59" class="mini claro" text-anchor="middle">SFP</text>`;
      o += t(20, 26, 'LED verde: link gigabit ativo', 'h') + seta(156, 30, 140, 54, 8);
      o += t(312, 124, 'porta 4 vazia (LED apagado)', 'h', 'end') + seta(250, 112, 190, 64, -14);
      return svg(360, 138, o);
    } },
  { id: 'roteador', secao: 'rede', nome: 'Roteador', aula: ['infra-roteador', 'Roteador'],
    texto: 'Liga a rede do escritório à internet. É ele que entrega um endereço IP para cada aparelho e, nos modelos de casa, também faz o Wi-Fi e tem algumas portas de switch.',
    falha: 'Trava depois de muitos dias ligado, perde a configuração depois de um reset e esquenta quando fica abafado. Reiniciar resolve muita coisa, mas não deveria ser rotina.',
    svg: () => {
      let o = '';
      o += p('M68 62 L54 12', 'none', '#1c1f27', 6.5) + p('M124 58 L120 10', 'none', '#1c1f27', 6.5);
      o += p('M226 58 L230 10', 'none', '#1c1f27', 6.5) + p('M282 62 L296 12', 'none', '#1c1f27', 6.5);
      o += corpo(36, 54, 278, 66, '#232834', 8) + r(46, 62, 258, 50, '#181c24', 4, 1);
      o += c(62, 86, 6, '#0b0d12', 1.2) + c(62, 86, 2, '#c9ccd3', 0.8) + `<text x="62" y="106" class="mini claro" text-anchor="middle">12V</text>`;
      o += c(84, 86, 3.2, '#c8423a', 0.8) + `<text x="84" y="106" class="mini claro" text-anchor="middle">RST</text>`;
      o += r(106, 72, 26, 22, '#2d74c4', 2, 1.3) + r(111, 76, 16, 14, '#0c0e13', 1, 0.8);
      o += `<text x="119" y="106" class="mini" style="fill:#7ec0ff" text-anchor="middle" font-weight="700">WAN</text>`;
      for (let i = 0; i < 4; i++) {
        const lx = 152 + i * 36;
        o += r(lx, 72, 26, 22, '#e3b33a', 2, 1.2) + r(lx + 5, 76, 16, 14, '#0c0e13', 1, 0.8);
        o += `<text x="${lx + 13}" y="106" class="mini claro" text-anchor="middle">LAN${i + 1}</text>`;
      }
      o += t(324, 146, 'WAN azul: cabo que vem da operadora', 'h', 'end') + seta(210, 144, 122, 114, -14);
      return svg(350, 160, o);
    } },
  { id: 'patchpanel', secao: 'rede', nome: 'Patch panel', aula: ['infra-patch', 'Patch panel e tomada'],
    texto: 'Um painel de tomadas de rede preso no rack, sem eletrônica nenhuma. Atrás chegam os cabos fixos que vêm das salas. Na frente, cada porta tem o mesmo número da tomada na parede.',
    falha: 'Fio mal encaixado atrás, depois de alguém mexer, e etiquetas apagadas ou erradas, que fazem você procurar o ponto 07 na porta 17.',
    svg: () => {
      let o = '';
      // Frente real 1U preta com orelhas de rack, etiquetas brancas e 2 blocos de 6 portas RJ45
      o += corpo(14, 18, 372, 46, '#1f232d', 4);
      o += c(24, 30, 3, '#e6e2d8', 1) + c(24, 52, 3, '#e6e2d8', 1) + c(376, 30, 3, '#e6e2d8', 1) + c(376, 52, 3, '#e6e2d8', 1);
      // faixas de etiqueta branca acima dos dois grupos (01-06 e 07-12)
      o += r(42, 23, 146, 10, '#f4f1ea', 1.5, 0.8) + r(212, 23, 146, 10, '#f4f1ea', 1.5, 0.8);
      for (let i = 0; i < 12; i++) {
        const px = (i < 6 ? 46 + i * 23.5 : 216 + (i - 6) * 23.5);
        o += `<text x="${px + 9.5}" y="31" class="mini" text-anchor="middle">${String(i + 1).padStart(2, '0')}</text>`;
        o += r(px, 37, 19, 18, '#0b0e14', 1.5, 1.1) + r(px + 5, 51, 9, 4, '#242936', 0.5, 0.5);
        for (let p0 = 0; p0 < 4; p0++) o += l(px + 4 + p0 * 3.5, 39, px + 4 + p0 * 3.5, 43, OURO, 0.9);
      }
      o += t(200, 82, 'frente (1U): patch cords ligam daqui até o switch', 'm', 'middle');

      // Traseira real com blocos IDC 110 (punch-down) coloridos + guia de cabos
      o += corpo(14, 98, 372, 44, '#2b303c', 4);
      for (let i = 0; i < 12; i++) {
        const px = (i < 6 ? 46 + i * 23.5 : 216 + (i - 6) * 23.5);
        o += r(px, 106, 19, 28, '#f4f1ea', 2, 1);
        [LAR, VERDE, AZ, '#7a4a2a'].forEach((cor, j) => {
          o += l(px + 3.5 + j * 4, 109, px + 3.5 + j * 4, 131, cor, 1.8);
        });
      }
      o += t(200, 162, 'traseira: blocos IDC 110 onde o cabo fixo da parede é crimpado', 'm', 'middle');
      return svg(400, 174, o);
    } },
  { id: 'cabo', secao: 'rede', nome: 'Cabo de rede e conector RJ45', aula: ['infra-6', 'Crimpar e testar cabo de rede'],
    texto: 'Quatro pares de fios trançados dentro de uma capa, com um conector RJ45 de 8 vias em cada ponta. O cabo fixo tem fio sólido. O patch cord tem fio flexível, feito para dobrar.',
    falha: 'Travinha quebrada que deixa o conector solto, cabo amassado por porta ou cadeira, e conector mal crimpado, em que a rede funciona a 100 Mb/s em vez de 1 Gb/s.',
    svg: () => svg(260, 200, rj45(90, 20, T568A, 1.2) + t(254, 60, 'pino 1', 'h', 'end') + seta(220, 66, 100, 34, 18) + t(20, 194, 'padrão T568A visto de frente, trava para baixo', 'mini')) },
  { id: 'tomada', secao: 'rede', nome: 'Tomada de rede', aula: ['infra-patch', 'Patch panel e tomada'],
    texto: 'Onde o cabo fixo termina na sala. Por dentro tem um conector fêmea, o keystone, encaixado num espelho como os de tomada de energia. Cada uma tem um número igual ao da porta no patch panel.',
    falha: 'Keystone solto dentro da caixa, contatos oxidados e espelho sem número. Uma tomada sem número vira uma caça ao tesouro no rack.',
    svg: () => {
      let o = '';
      // Espelho 4x2 branco real com moldura interna e parafusos ocultos/discretos
      o += corpo(76, 16, 128, 136, '#f6f4ef', 10) + r(86, 26, 108, 116, '#ede9e0', 6, 1.1);
      o += c(140, 36, 3.2, '#c7c2b6', 1) + c(140, 132, 3.2, '#c7c2b6', 1);
      // Módulo central do Keystone RJ45 fêmea com portinhola e 8 pinos dourados
      o += corpo(112, 54, 56, 58, '#fbfaf7', 4);
      o += r(124, 64, 32, 26, '#14171f', 2, 1.3);
      o += r(132, 86, 16, 5, '#2b303c', 1, 0.8); // recorte da trava do RJ45
      for (let i = 0; i < 6; i++) o += l(129 + i * 4.2, 66, 129 + i * 4.2, 72, OURO, 1.1);
      // Etiqueta de identificação no espelho
      o += r(116, 95, 48, 13, '#fff3c9', 2, 1) + `<text x="140" y="105" class="mini" text-anchor="middle" font-weight="700">PT-07</text>`;
      o += t(140, 170, 'espelho 4x2 com keystone RJ45 etiquetado', 'm', 'middle');
      return svg(280, 180, o);
    } },
  { id: 'rack', secao: 'rede', nome: 'Rack', aula: ['infra-5', 'Rack, servidor e sala técnica'],
    texto: 'O armário de metal dos equipamentos de rede. A largura padrão é 19 polegadas, e a altura é contada em U: 1U tem 4,45 cm. Um switch ou um patch panel comum ocupa 1U.',
    falha: 'Rack sem ventilação esquenta switch e roteador. Cabos sem organização impedem de achar uma porta e derrubam outros cabos quando você puxa um.',
    svg: () => { let o = corpo(80, 14, 120, 200, '#2b2f36', 6) + r(92, 26, 96, 176, '#3a3f4a', 2, 1.2); o += painelPortas(96, 32, 12, 88, '#d9dbe0', false).replace(/height="34"/, 'height="20"'); o += corpo(96, 60, 88, 14, '#e9e9ec', 2) + corpo(96, 160, 88, 36, PRETO, 3) + r(104, 170, 24, 12, '#9ed1ff', 2, 1); for (let i = 0; i < 9; i++) o += c(98, 34 + i * 18, 1.4, '#9aa0aa', .6); return svg(330, 230, o + t(214, 40, 'patch panel', 'h') + t(214, 72, 'switch', 'h') + t(214, 184, 'nobreak', 'h')); } },
);

Object.assign(VAR, {
  cabo: { legenda: 'Os dois padrões de ordem das cores. Aqui no site usamos o T568A, que é o mais comum em instalações prediais no Brasil. O que importa é usar o mesmo nas duas pontas e em toda a rede.',
    svg: () => svg(330, 200, rj45(40, 20, T568A, 1.2) + t(76, 196, 'T568A', 'b2', 'middle') + rj45(200, 20, T568B, 1.2) + t(236, 196, 'T568B', 'b2', 'middle')),
    itens: [['T568A', 'Branco-verde, verde, branco-laranja, azul, branco-azul, laranja, branco-marrom, marrom.'], ['T568B', 'Branco-laranja, laranja, branco-verde, azul, branco-azul, verde, branco-marrom, marrom.'], ['Cat5e', 'Até 1 Gb/s em 100 m. Ainda resolve a maioria dos escritórios.'], ['Cat6', 'Até 1 Gb/s em 100 m e 10 Gb/s em trechos curtos, até uns 55 m.'], ['Cat6A', '10 Gb/s nos 100 m inteiros. Mais grosso e mais caro.'], ['Sólido ou flexível', 'Fio sólido no cabo fixo da parede, fio flexível nos patch cords. Crimpar conector comum em cabo sólido costuma dar mau contato.']] },
  switch: { legenda: 'Os tipos mais comuns no dia a dia.',
    svg: () => svg(560, 90, painelPortas(10, 20, 8, 170, '#e9e9ec', false) + t(95, 80, 'não gerenciável', 'm', 'middle') + painelPortas(195, 20, 8, 170, '#3a3f4a', false) + t(280, 80, 'gerenciável', 'm', 'middle') + painelPortas(380, 20, 8, 170, '#e9e9ec', false) + `<text x="465" y="16" class="mini" text-anchor="middle">PoE</text>` + t(465, 80, 'com PoE', 'm', 'middle')),
    itens: [['Não gerenciável', 'Liga e funciona, sem configuração. É o de casa e de escritório pequeno.'], ['Gerenciável', 'Tem uma página de configuração: separa a rede em VLANs, mostra o tráfego de cada porta e bloqueia loop.'], ['Com PoE', 'Manda energia pelo próprio cabo de rede. Alimenta câmeras, telefones IP e access points sem tomada perto deles.'], ['Hub', 'O antecessor do switch: repetia tudo para todas as portas e deixava a rede lenta. Se aparecer um, troque.']] },
  rack: { legenda: 'Os dois formatos de rack mais comuns.',
    svg: () => svg(420, 230, corpo(30, 30, 140, 90, '#2b2f36', 6) + r(42, 40, 116, 70, '#3a3f4a', 2, 1) + t(100, 140, 'de parede, 6U a 12U', 'm', 'middle') + corpo(250, 10, 110, 200, '#2b2f36', 6) + r(262, 20, 86, 180, '#3a3f4a', 2, 1) + t(305, 224, 'de piso, 24U a 44U', 'm', 'middle')),
    itens: [['De parede', 'Pequeno, preso na parede, para escritórios com um switch, um patch panel e o roteador.'], ['De piso', 'Alto, com rodinhas ou pés, para salas técnicas com vários switches, servidores e nobreak.'], ['Profundidade', 'Rack de parede costuma ter 45 ou 57 cm de fundo. Confira antes de comprar se o nobreak ou o switch cabem.']] },
});
for (const id of ['cabo', 'switch', 'rack']) peca(id).variacoes = VAR[id];


// ---------- montagem na página ----------
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
export function montarIlustracoes(raiz = document) {
  for (const el of raiz.querySelectorAll('[data-il]')) {
    const f = FIG[el.dataset.il] || PECAS.find(x => x.id === el.dataset.il);
    if (!f) continue;
    el.classList.add('il');
    el.innerHTML = f.svg() + `<figcaption>${esc(f.legenda || f.nome)}</figcaption>`;
  }
  for (const el of raiz.querySelectorAll('[data-passos]')) {
    const lista = PASSOS[el.dataset.passos]; if (!lista) continue;
    el.classList.add('il-passos');
    el.innerHTML = lista.map(([txt, desenho], i) => `<li><span class="n">${i + 1}</span>${desenho}<p>${esc(txt)}</p></li>`).join('');
  }
  const grade = raiz.querySelector('#grade-pecas');
  if (grade) {
    grade.innerHTML = `<nav class="secoes" aria-label="Seções do guia">${SECOES.map(([id, nome]) => `<button type="button" class="bt claro peq" data-secao="${id}">${esc(nome)}</button>`).join('')}</nav>` +
      SECOES.map(([id, nome, intro]) => `<section class="secao-pecas" id="secao-${id}"><h2>${esc(nome)}</h2><p>${esc(intro)}</p><div class="grade-pecas">${PECAS.filter(x => x.secao === id).map(x => `<article class="peca" id="card-${x.id}"><figure class="il">${x.svg()}</figure><h3>${esc(x.nome)}</h3><p>${esc(x.texto)}</p>${x.variacoes ? `<p class="n-var">${x.variacoes.itens.length} variações explicadas</p>` : ''}<p class="peca-links"><a class="bt peq" href="#peca-${x.id}">Como funciona por dentro</a><a href="#${x.aula[0]}">Aula: ${esc(x.aula[1])}</a></p></article>`).join('')}</div></section>`).join('');
    grade.querySelector('.secoes').addEventListener('click', e => { const b = e.target.closest('[data-secao]'); if (b) document.getElementById('secao-' + b.dataset.secao).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  }
}

// página de detalhe de uma peça (#peca-<id>)
export function montarDetalhe(el, id, DETALHE) {
  const ordem = SECOES.flatMap(([sec]) => PECAS.filter(z => z.secao === sec));
  const i = ordem.findIndex(z => z.id === id);
  if (i < 0) return false;
  const x = ordem[i], ant = ordem[i - 1], prox = ordem[i + 1];
  el.innerHTML = `<div class="txt">
    <a class="volta" href="#pecas">Voltar para as peças</a>
    <p class="onde">${esc((SECOES.find(z => z[0] === x.secao) || [, ''])[1])}</p>
    <h1>${esc(x.nome)}</h1>
    <p class="lead">${esc(x.texto)}</p>
    <figure class="il grande">${x.svg()}</figure>
    ${(DETALHE[id] || []).map(([h, ps]) => `<h2>${esc(h)}</h2>${ps.map(t => `<p>${esc(t)}</p>`).join('')}`).join('')}
    ${x.variacoes ? `<h2>Variações</h2><figure class="il grande">${x.variacoes.svg()}<figcaption>${esc(x.variacoes.legenda)}</figcaption></figure><dl class="variacoes">${x.variacoes.itens.map(([n, t]) => `<dt>${esc(n)}</dt><dd>${esc(t)}</dd>`).join('')}</dl>` : ''}
    <h2>Quando dá problema</h2><p>${esc(x.falha)}</p>
    <p><a class="bt" href="#${x.aula[0]}">Ver a aula: ${esc(x.aula[1])}</a></p>
    <div class="rodape-aula">${ant ? `<a href="#peca-${ant.id}">Anterior: ${esc(ant.nome)}</a>` : '<a href="#pecas">Todas as peças</a>'}${prox ? `<a class="bt" href="#peca-${prox.id}">Próxima: ${esc(prox.nome)}</a>` : '<a class="bt" href="#pecas">Todas as peças</a>'}</div>
  </div>`;
  return true;
}
