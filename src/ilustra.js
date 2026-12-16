// Ilustrações em SVG no estilo do site: traço escuro, papel claro, anotações à mão em roxo.
// FIG: figuras soltas. PASSOS: sequências numeradas. PECAS: peças do dia a dia com texto.

const INK = '#23263a', ROXO = '#5753c9', B = '#fffdf8', CIN = '#d9d4c7', ESC = '#3a3f4a', PRETO = '#1c1d22';
const PCB = '#2f6b4a', OURO = '#d9b45a', AM = '#f0c419', VERM = '#c8423a', LAR = '#e8862a', ROX = '#7a4bb0', AZ = '#2a59c9', VERDE = '#3f9b5a';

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

// ---------- peças ----------
const ATX = { 1: LAR, 2: LAR, 12: LAR, 13: LAR, 4: VERM, 6: VERM, 21: VERM, 22: VERM, 23: VERM, 8: '#9aa0aa', 9: ROX, 10: AM, 11: AM, 14: AZ, 16: VERDE, 20: B };
function conector24(x, y, s = 13, numeros = true) {
  let o = r(x - 4, y - 4, 12 * s + 8, 2 * s + 8, '#f1efe8', 4);
  o += r(x + 5 * s, y - 12, 2 * s, 8, '#f1efe8', 2);
  for (let n = 1; n <= 24; n++) {
    const col = n <= 12 ? n - 1 : n - 13, lin = n <= 12 ? 1 : 0;
    o += r(x + col * s + 1.5, y + lin * s + 1.5, s - 3, s - 3, ATX[n] || PRETO, 2, 1.4);
  }
  if (numeros) o += t(x + s / 2, y + 2 * s + 16, '1', 'm', 'middle') + t(x + 11.5 * s, y + 2 * s + 16, '12', 'm', 'middle') + t(x + s / 2, y - 8, '13', 'm', 'middle') + t(x + 11.5 * s, y - 8, '24', 'm', 'middle');
  return o;
}
function pente(x, y, w = 200, h = 44) {
  let o = r(x, y, w, h, PCB, 2);
  for (let i = 0; i < 8; i++) o += r(x + 10 + i * (w - 20) / 8, y + 7, (w - 20) / 8 - 6, h - 22, PRETO, 1, 1);
  const n = Math.round(w * 0.42);
  o += `<rect x="${x + 4}" y="${y + h - 9}" width="${w - 8}" height="7" fill="${OURO}"/>`;
  o += `<rect x="${x + n}" y="${y + h - 10}" width="5" height="11" fill="${B}"/>`;
  return o;
}
function slot(x, y, w = 220, aberto = false) {
  let o = r(x, y, w, 12, PRETO, 2);
  o += aberto ? p(`M${x - 2} ${y + 6} l-12 -14`, 'none', INK, 5) + p(`M${x + w + 2} ${y + 6} l12 -14`, 'none', INK, 5)
    : p(`M${x - 2} ${y + 6} l-2 -24`, 'none', INK, 5) + p(`M${x + w + 2} ${y + 6} l2 -24`, 'none', INK, 5);
  return o;
}
function placaPequena(x, y, w, h) { return r(x, y, w, h, PCB, 3); }
function plugue(x, y) { return r(x, y, 26, 34, PRETO, 4) + l(x + 8, y + 34, x + 8, y + 46, '#9aa0aa', 3) + l(x + 18, y + 34, x + 18, y + 46, '#9aa0aa', 3); }

export const PECAS = [
  { id: 'fonte', nome: 'Fonte ATX', aula: ['fonteatx', 'Testar a fonte'],
    texto: 'Transforma os 127 V ou 220 V da tomada nas tensões baixas que o PC usa: 12 V, 5 V e 3,3 V. Fica embaixo ou em cima, na parte de trás do gabinete.',
    falha: 'Quando morre, o PC fica sem sinal nenhum. Quando enfraquece, o PC desliga no meio de um jogo ou trava.',
    svg: () => svg(300, 170,
      r(30, 30, 150, 100, ESC, 6) + c(105, 80, 38, PRETO) + c(105, 80, 26, ESC, 1.5) + c(105, 80, 12, ESC, 1.5) + l(67, 80, 143, 80, '#9aa0aa', 1.2) + l(105, 42, 105, 118, '#9aa0aa', 1.2) +
      r(190, 40, 40, 30, PRETO, 3) + l(200, 50, 200, 60, '#9aa0aa', 3) + l(210, 50, 210, 60, '#9aa0aa', 3) + l(220, 50, 220, 60, '#9aa0aa', 3) +
      r(196, 88, 28, 22, PRETO, 3) + t(203, 103, 'I', 'b') + t(214, 103, 'O', 'b') +
      t(150, 158, 'vista de trás', 'm', 'middle') +
      t(296, 30, 'cabo de força', 'h', 'end') + seta(262, 42, 232, 54, -14) + t(296, 132, 'chave I/O', 'h', 'end') + seta(252, 118, 226, 104, 10) + t(10, 22, 'ventoinha', 'h') + seta(40, 26, 74, 52, -10)) },
  { id: 'con24', nome: 'Conector de 24 pinos', aula: ['fonteatx', 'Testar a fonte'],
    texto: 'O cabo mais grosso que sai da fonte e entra na placa-mãe. Cada cor é uma tensão ou um sinal: amarelo 12 V, vermelho 5 V, laranja 3,3 V, roxo os 5 V de espera, verde liga a fonte e preto é terra.',
    falha: 'Mal encaixado, o PC liga e desliga ou nem liga. Confira se a trava estalou.',
    svg: () => svg(300, 150, conector24(40, 50) + t(70, 128, 'visto pelo lado dos fios', 'm') + t(214, 34, 'trava', 'h') + seta(212, 30, 178, 40, 12)) },
  { id: 'eps', nome: 'EPS do processador e PCIe da placa de vídeo', aula: ['desk-3', 'Sem sinal de vida: o resto'],
    texto: 'O EPS, de 4 ou 8 pinos, leva 12 V para o processador e fica no alto da placa, perto do cooler. O PCIe, de 6 ou 6+2 pinos, alimenta a placa de vídeo.',
    falha: 'Sem o EPS, as ventoinhas giram e nada aparece na tela. Os dois conectores parecem iguais, mas o formato dos pinos muda: se não entra fácil, é o conector errado.',
    svg: () => {
      let o = r(26, 46, 112, 64, '#f1efe8', 4);
      for (let i = 0; i < 4; i++) { o += r(32 + i * 26, 52, 22, 24, AM, 3, 1.4) + r(32 + i * 26, 80, 22, 24, PRETO, 3, 1.4); }
      o += t(82, 130, 'EPS 8 pinos, CPU', 'm', 'middle');
      o += r(170, 46, 86, 64, '#f1efe8', 4) + r(262, 46, 32, 64, '#f1efe8', 4);
      for (let i = 0; i < 3; i++) { o += r(176 + i * 26, 52, 22, 24, AM, 3, 1.4) + r(176 + i * 26, 80, 22, 24, PRETO, 3, 1.4); }
      o += r(266, 52, 22, 24, AM, 3, 1.4) + r(266, 80, 22, 24, PRETO, 3, 1.4);
      o += t(232, 130, 'PCIe 6+2, placa de vídeo', 'm', 'middle') + t(306, 26, 'parte solta', 'h', 'end') + seta(262, 34, 278, 44, 8);
      return svg(310, 150, o);
    } },
  { id: 'sata', nome: 'Cabos SATA', aula: ['desk-6', 'O Windows não inicia'],
    texto: 'SSD de 2,5 polegadas e HD usam dois cabos. O de dados, estreito e com 7 pinos, vai na placa-mãe. O de energia, mais largo e com 15 pinos, vem da fonte.',
    falha: 'Cabo de dados frouxo faz o disco sumir da BIOS de vez em quando. Troque o cabo antes de condenar o disco.',
    svg: () => svg(300, 160,
      r(20, 40, 260, 80, ESC, 6) + t(150, 92, 'SSD SATA 2,5"', 'b', 'middle') +
      r(40, 116, 52, 14, PRETO, 2) + p('M40 130 v6 h10', 'none', INK, 2) + r(108, 116, 90, 14, PRETO, 2) + p('M108 130 v6 h10', 'none', INK, 2) +
      t(40, 154, 'dados, 7 pinos', 'm') + t(200, 154, 'energia, 15 pinos', 'm', 'middle') +
      t(150, 24, 'formato em L, entra de um jeito só', 'h', 'middle') + seta(170, 32, 120, 112, 20)) },
  { id: 'ram', nome: 'Memória RAM', aula: ['desk-4', 'Liga, mas não dá tela'],
    texto: 'Guarda o que está em uso enquanto o PC está ligado. O chanfro fora do centro faz o pente entrar de um jeito só, e uma DDR4 não entra num slot de DDR5.',
    falha: 'Contato sujo ou pente mal encaixado dá tela preta com as ventoinhas girando, às vezes com bipes longos.',
    svg: () => svg(300, 150, pente(40, 40, 220, 52) + t(130, 128, 'chanfro fora do centro', 'h', 'middle') + seta(126, 116, 134, 96, -10) + t(150, 28, 'contatos dourados embaixo', 'm', 'middle')) },
  { id: 'm2', nome: 'SSD M.2', aula: ['desk-6', 'O Windows não inicia'],
    texto: 'Um pente fino preso direto na placa-mãe, sem cabo, com um parafuso na ponta. O mais comum tem 22 mm de largura e 80 mm de comprimento. O NVMe é bem mais rápido que o SATA.',
    falha: 'Sem o parafuso, ele fica levantado e pode não ser reconhecido. Alguns slots aceitam só NVMe.',
    svg: () => {
      let o = r(30, 60, 230, 40, PCB, 3) + `<rect x="31" y="62" width="10" height="36" fill="${OURO}"/>` + `<rect x="30" y="66" width="11" height="5" fill="${B}"/>`;
      o += r(60, 66, 44, 28, PRETO, 2, 1) + r(116, 66, 44, 28, PRETO, 2, 1) + r(172, 70, 30, 20, PRETO, 2, 1);
      o += `<path d="M260 72 a8 8 0 0 1 0 16" fill="${B}" stroke="${INK}" stroke-width="2"/>` + c(266, 80, 4, '#9aa0aa', 1.4);
      o += t(30, 46, 'encaixe com chave', 'h') + seta(70, 48, 38, 64, -10) + t(270, 128, 'parafuso', 'h', 'end') + seta(240, 118, 262, 88, 10);
      return svg(300, 150, o);
    } },
  { id: 'cmos', nome: 'Bateria do CMOS', aula: ['desk-4', 'Liga, mas não dá tela'],
    texto: 'Uma pilha CR2032 de 3 V que mantém o relógio e as configurações da BIOS quando o PC está fora da tomada.',
    falha: 'Quando gasta, o PC perde a data a cada desligamento e às vezes pede F1 para continuar.',
    svg: () => svg(300, 150, r(80, 34, 140, 90, PRETO, 45) + c(150, 79, 40, '#c9ccd3') + t(150, 76, 'CR2032', 'b', 'middle') + t(150, 94, '+  3V', 'm', 'middle') + p('M218 60 h18 v38 h-18', 'none', INK, 3) + t(250, 50, 'trava', 'h') + seta(256, 56, 236, 72, 8)) },
  { id: 'speaker', nome: 'Speaker', aula: ['desk-5', 'O que os bipes dizem'],
    texto: 'Alto-falante pequeno ligado em quatro pinos da placa-mãe. É por ele que a placa avisa, com bipes, o que falhou antes de existir imagem.',
    falha: 'Muitos gabinetes vêm sem ele. Sem speaker, você fica sem a pista dos bipes.',
    svg: () => svg(300, 150, c(80, 75, 34, PRETO) + c(80, 75, 10, ESC, 1.4) + p('M114 75 C150 75 160 60 196 60', 'none', VERM, 2.5) + p('M114 82 C150 82 160 74 196 74', 'none', PRETO, 2.5) + r(196, 52, 52, 30, PRETO, 2) + t(222, 104, 'SPEAKER na placa', 'm', 'middle')) },
  { id: 'painel', nome: 'Pinos do painel frontal', aula: ['desk-3', 'Sem sinal de vida: o resto'],
    texto: 'Onde chegam os fios do botão power, do reset e das luzes do gabinete. A ordem muda de placa para placa, por isso confira no manual ou nas letras impressas ao lado dos pinos.',
    falha: 'Fio do botão no par errado deixa o PC sem sinal de vida mesmo com todas as peças boas.',
    svg: () => {
      let o = r(70, 50, 160, 50, '#26362c', 3);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) o += (i === 4 && j === 0 ? '' : r(84 + i * 28, 58 + j * 22, 12, 12, OURO, 2, 1.2));
      o += r(80 + 2 * 28, 54 + 22, 48, 20, 'none', 6, 2).replace(`stroke="${INK}"`, `stroke="${ROXO}"`);
      o += t(90, 40, 'PLED', 'm', 'middle') + t(146, 40, 'PWR_SW', 'm', 'middle') + t(90, 122, 'HDLED', 'm', 'middle') + t(146, 122, 'RESET', 'm', 'middle');
      o += t(270, 120, 'botão power', 'h', 'end') + seta(250, 108, 168, 92, -12);
      return svg(300, 140, o);
    } },
  { id: 'saidas', nome: 'Saídas de vídeo', aula: ['desk-4', 'Liga, mas não dá tela'],
    texto: 'Com placa de vídeo instalada, o monitor vai nas saídas dela, mais embaixo na traseira do gabinete. As saídas da placa-mãe só funcionam com o vídeo integrado do processador.',
    falha: 'Cabo na saída errada é a causa mais comum de "liga, mas não dá tela".',
    svg: () => figSaidas() },
  { id: 'carregador', nome: 'Carregador de notebook', aula: ['note-2', 'Testar o carregador'],
    texto: 'Converte a tomada em uma tensão só, perto de 19 V na maioria dos notebooks. A etiqueta traz a tensão e um desenho que mostra se o centro do plugue é positivo.',
    falha: 'O defeito mais comum é o cabo partido perto do plugue, de tanto dobrar.',
    svg: () => svg(300, 150, r(20, 50, 110, 50, PRETO, 8) + r(36, 62, 70, 26, '#d9dbe0', 2, 1) + t(71, 79, '19,5V ⎓ 3,33A', 'm', 'middle') +
      p('M130 75 C170 75 180 110 220 110', 'none', PRETO, 4) + r(220, 103, 34, 14, PRETO, 3) + r(254, 106, 22, 8, '#b9bdc4', 2) +
      t(200, 40, 'centro positivo', 'h', 'middle') + seta(214, 48, 262, 100, -16)) },
  { id: 'dcjack', nome: 'DC jack', aula: ['dcjack', 'Testar a entrada de energia'],
    texto: 'A entrada do carregador no notebook. Em muitos modelos fica num cabinho que liga na placa por um conector pequeno, e aí a troca não pede solda.',
    falha: 'Folga com o tempo. O notebook passa a carregar só com o plugue numa certa posição.',
    svg: () => svg(300, 140, r(30, 50, 50, 30, PRETO, 4) + c(36, 65, 8, ESC) + c(36, 65, 2.5, OURO, 1) +
      p('M80 60 C130 60 140 80 200 80', 'none', VERM, 2.5) + p('M80 70 C130 70 140 88 200 88', 'none', PRETO, 2.5) + r(200, 72, 26, 22, '#e9e9ec', 2) + placaPequena(226, 50, 60, 70) +
      t(55, 110, 'jack', 'm', 'middle') + t(150, 120, 'cabinho', 'm', 'middle') + t(256, 136, 'placa', 'm', 'middle')) },
  { id: 'flat', nome: 'Cabo flat e conector ZIF', aula: ['power', 'Testar o botão power'],
    texto: 'Cabo fino e chato que liga teclado, touchpad e a plaquinha do botão. O conector ZIF prende o cabo com uma tampinha que gira para cima.',
    falha: 'Puxar o cabo com a tampinha fechada rasga as trilhas. Abra a tampinha antes.',
    svg: () => svg(300, 140, r(20, 60, 150, 26, '#e3a44a', 2) + l(30, 66, 160, 66, '#b9792a', 1) + l(30, 73, 160, 73, '#b9792a', 1) + l(30, 80, 160, 80, '#b9792a', 1) +
      r(170, 56, 40, 34, '#e9e9ec', 3) + p('M210 56 l22 -26', 'none', PRETO, 6) + placaPequena(210, 90, 80, 30) +
      t(296, 22, 'tampinha aberta', 'h', 'end') + seta(250, 28, 228, 38, -8)) },
];

function figSaidas() {
  let o = r(60, 10, 160, 200, ESC, 4);
  o += r(76, 22, 60, 80, '#c9ccd3', 2) + r(86, 34, 28, 10, PRETO, 2, 1) + r(86, 52, 28, 10, PRETO, 2, 1) + r(86, 70, 38, 12, AZ, 2, 1);
  o += xis(150, 52, 12) + t(232, 40, 'placa-mãe', 'h') + t(232, 58, 'não use', 'm');
  o += r(76, 132, 128, 22, '#9aa0aa', 2) + r(86, 136, 26, 12, PRETO, 2, 1) + r(120, 136, 26, 12, PRETO, 2, 1) + r(154, 136, 26, 12, PRETO, 2, 1);
  o += r(76, 160, 128, 22, '#9aa0aa', 2);
  o += ok(220, 146) + t(232, 140, 'placa de vídeo', 'h') + t(232, 158, 'ligue aqui', 'm');
  o += t(140, 226, 'traseira do gabinete', 'm', 'middle');
  return svg(370, 232, o);
}

// ---------- figuras soltas ----------
export const FIG = {
  pinagem: { legenda: 'Os pinos do conector de 24 pinos vistos pelo lado dos fios. O verde do 16 e qualquer preto, como o 15, são os dois do jumper.',
    svg: () => svg(320, 140, conector24(50, 50) + p(`M${50 + 3 * 13 + 6} ${50 + 6} q 6 -30 13 0`, 'none', '#9aa0aa', 3) + t(70, 24, 'jumper 16 e 15', 'h') + seta(116, 22, 106, 44, 10)) },
  chaveFonte: { legenda: 'Traseira da fonte. A chave I/O desliga com um esbarrão. A seletora 127/220, quando existe, precisa bater com a tomada.',
    svg: () => svg(320, 160, r(40, 20, 200, 120, ESC, 6) + r(60, 40, 50, 36, PRETO, 3) + l(73, 52, 73, 64, '#9aa0aa', 3) + l(85, 52, 85, 64, '#9aa0aa', 3) + l(97, 52, 97, 64, '#9aa0aa', 3) +
      r(126, 44, 30, 26, PRETO, 3) + t(134, 62, 'I', 'b') + t(146, 62, 'O', 'b') + r(170, 92, 50, 22, '#c8423a', 3) + t(195, 107, '127', 'b', 'middle') +
      t(254, 32, 'chave I/O', 'h') + seta(268, 38, 160, 56, -18) + t(254, 136, 'seletora', 'h') + seta(268, 128, 224, 106, 10)) },
  saidas: { legenda: 'Com placa de vídeo, o monitor vai nas saídas de baixo. As saídas de cima, da placa-mãe, ficam desligadas.', svg: figSaidas },
  bios: { legenda: 'Tela de boot de uma BIOS genérica. O disco do sistema, ou o Windows Boot Manager, precisa estar em primeiro.',
    svg: () => {
      let o = r(20, 10, 280, 170, '#1d2a4a', 4) + `<rect x="20" y="10" width="280" height="22" fill="#2f4a86"/>` + `<text x="160" y="26" class="tela" text-anchor="middle">Boot</text>`;
      const itens = [['Boot Option #1', 'Windows Boot Manager'], ['Boot Option #2', 'USB: Pendrive'], ['Boot Mode', 'UEFI'], ['CSM', 'Disabled']];
      itens.forEach(([a, b], i) => { o += `<text x="36" y="${60 + i * 26}" class="tela">${a}</text><text x="290" y="${60 + i * 26}" class="tela" text-anchor="end">${b}</text>`; });
      o += r(28, 45, 264, 22, 'none', 2).replace(`stroke="${INK}"`, `stroke="${AM}"`);
      return svg(320, 190, o);
    } },
  telaAzul: { legenda: 'O que anotar numa tela azul: o código de parada, em letras maiúsculas, e o arquivo citado logo abaixo, quando aparece.',
    svg: () => svg(320, 190, r(20, 10, 280, 170, '#1764c0', 4) + `<text x="40" y="60" class="tela g">:(</text>` +
      `<text x="40" y="92" class="tela">Seu PC teve um problema e</text><text x="40" y="108" class="tela">precisa ser reiniciado.</text>` +
      `<text x="40" y="146" class="tela p">Código de parada: MEMORY_MANAGEMENT</text>` + r(36, 134, 252, 18, 'none', 2).replace(`stroke="${INK}"`, `stroke="${AM}"`)) },
};

// ---------- sequências de passos ----------
const P_W = 180, P_H = 120;
const painel = corpo => svg(P_W, P_H, corpo);
export const PASSOS = {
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
  if (grade) grade.innerHTML = PECAS.map(x => `<article class="peca" id="peca-${x.id}"><figure class="il">${x.svg()}</figure><h3>${esc(x.nome)}</h3><p>${esc(x.texto)}</p><p class="falha"><strong>Quando dá problema.</strong> ${esc(x.falha)}</p><a href="#${x.aula[0]}">Aula: ${esc(x.aula[1])}</a></article>`).join('');
}
