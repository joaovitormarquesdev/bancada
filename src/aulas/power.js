// Aula: testar a plaquinha do botão power de um notebook com o multímetro em →| (diodo/continuidade).
import { notebookAberto } from '../three/notebookAberto.js';
import { bancadaMedicao, controlador, etiqueta, V, THREE } from './kit.js';
import { leitura } from '../logic.js';
import { FIG } from '../ilustra.js';

export const META = {
  rotulo: 'Notebook · botão power', titulo: 'Plaquinha do botão na bancada',
  aria: 'Notebook aberto, plaquinha do botão power e multímetro',
};

const MM = V(250, 0, 40);
const NO_NOTE = V(150, 6.2, 34), MESA = V(120, 0.7, 175);
const FLAT_NOTE = V(128, 5.9, 34), FLAT_MESA = MESA.clone().add(V(-24, -0.4, 0));

export const CENARIOS = {
  normal: { nome: 'Nenhum defeito', desc: 'O botão abre e fecha o contato como deve.', solto: null, apertado: 0.4 },
  gasto: { nome: 'Botão gasto', desc: 'O contato de dentro gastou e não fecha mais ao apertar.', solto: null, apertado: null },
  preso: { nome: 'Botão em curto', desc: 'Sujeira ou oxidação deixou o contato sempre fechado.', solto: 0.4, apertado: 0.4 },
};

const NA_MESA = { zifAberto: true, naMesa: true };
const PRONTO = { ...NA_MESA, preta: 'com', vermelha: 'v', chave: 'diodo' };
export const PASSOS = [
  { titulo: 'Ache a plaquinha do botão', fig: 'flat', foco: [V(135, 0, 34), 2.6], rotulos: ['power', 'zif'], estado: {},
    texto: 'Em muitos notebooks o botão power não fica na placa-mãe. Ele vem numa plaquinha separada, ligada por um cabo flat a um conector com trava, o ZIF. Desligue o carregador e a bateria antes de mexer.' },
  { titulo: 'Por que apertar o botão liga', foco: [V(120, 0, 34), 3.2], rotulos: ['power', 'zif'], esquema: true, estado: {},
    texto: 'O botão não leva energia para lugar nenhum. Um dos fios fica em 3,3 V, puxado por um resistor na placa, e o outro é terra. Apertar junta os dois e o sinal cai para 0 V por um instante. Um chip que continua ligado mesmo com o notebook desligado, o controlador (EC), percebe essa queda e liga as outras tensões, uma de cada vez. Por isso encostar uma chave de fenda nos dois pinos liga o aparelho: é o mesmo curto que o botão faz.' },
  { titulo: 'Abra a trava do conector ZIF', fig: 'flat', foco: [V(110, 0, 34), 4], rotulos: ['zif'], estado: { zifAberto: true },
    texto: 'Levante a tampinha preta do conector com a unha ou uma espátula de plástico. Ela gira para cima e solta o cabo. Puxar o flat com a trava fechada rasga as trilhas.' },
  { titulo: 'Leve a plaquinha para a mesa', foco: [MESA, 3], estado: { ...NA_MESA },
    texto: 'Solte o parafuso que prende a plaquinha e tire ela junto com o cabo flat. Fora do notebook, o teste não corre risco de encostar em mais nada.' },
  { titulo: 'Encaixe as pontas no multímetro', foco: [MM.clone().add(V(10, 0, 30)), 2.6], estado: { ...NA_MESA, preta: 'com', vermelha: 'v' },
    texto: 'Preta no COM, vermelha no VΩmA, como para medir tensão. A mudança está só na chave.' },
  { titulo: 'Gire a chave para →|', foco: [MM.clone().add(V(-8, 0, 10)), 2.6], estado: { ...PRONTO },
    texto: 'A posição com o símbolo de diodo também serve para testar continuidade. Com as pontas soltas o visor mostra 1, que quer dizer circuito aberto.' },
  { titulo: 'Pontas nos dois pads do botão', foco: [MESA.clone().add(V(8, 0, 0)), 4], rotulos: ['pads'], medida: 'solto', estado: { ...PRONTO, pretaEm: 'padA', vermelhaEm: 'padB' },
    texto: 'Encoste uma ponta em cada pad de teste. Os pads ficam ligados aos dois lados do botão. Com o botão solto, o visor tem que continuar em 1.' },
  { titulo: 'Aperte o botão', foco: [MESA.clone().add(V(0, 0, 0)), 4], medida: 'apertado', estado: { ...PRONTO, pretaEm: 'padA', vermelhaEm: 'padB', apertado: true },
    texto: 'Com as pontas paradas, aperte o botão. Um botão bom fecha o contato e o visor cai para perto de 000. Este modelo de multímetro não apita, então o teste é ler o número.' },
  { titulo: 'Solte de novo', foco: [MESA.clone().add(V(0, 0, 0)), 4], medida: 'solto', estado: { ...PRONTO, pretaEm: 'padA', vermelhaEm: 'padB' },
    texto: 'Soltou, o visor volta para 1. Repita algumas vezes: um botão gasto às vezes fecha e às vezes não.' },
  { titulo: 'O que a leitura diz', foco: [MESA.clone().add(V(40, 0, -60)), 1.8], conclusao: true, estado: { ...PRONTO, pretaEm: 'padA', vermelhaEm: 'padB' } },
];

export function textoDe(passo, cenario) {
  if (!passo.conclusao) return passo.texto;
  return {
    normal: 'Abre solto e fecha apertado: o botão está bom. Se o notebook não liga, confira o cabo flat contra a luz e depois siga para a placa.',
    gasto: 'Apertado, o visor continua em 1. O contato do botão não fecha mais. Troque a plaquinha ou só a chave tátil, que custa centavos mas pede solda.',
    preso: 'Mesmo solto o visor fica perto de 000. O botão está em curto, como se alguém segurasse ele apertado. Alguns notebooks nem ligam assim, outros desligam sozinhos depois de alguns segundos.',
  }[cenario];
}

function medir(est, cenario) {
  const pos = est.chave || 'off';
  if (pos === 'off') return { visor: '', un: '' };
  if (!est.pretaEm || !est.vermelhaEm) return leitura({ pos, alvo: {} });
  const r = CENARIOS[cenario][est.apertado ? 'apertado' : 'solto'];
  return leitura({ pos, alvo: r == null ? {} : { r } });
}

export function montarAula(cena) {
  const raiz = new THREE.Group();
  const N = notebookAberto(); raiz.add(N.objeto);
  const { placaPower, botao, flat, trava } = N.pecas;
  const pads = { padA: V(0, 0, 0), padB: V(0, 0, 0) };
  const B = bancadaMedicao(raiz, MM, pads);
  const rotulos = {};
  for (const k of ['power', 'zif']) { const [txt, p] = N.rotulos[k]; rotulos[k] = etiqueta(txt, p); raiz.add(rotulos[k]); }
  rotulos.pads = etiqueta('pads de teste do botão', MESA.clone().add(V(8, 10, -14))); raiz.add(rotulos.pads);

  const ctrl = controlador(cena, {
    alvo: est => {
      const base = est.naMesa ? MESA : NO_NOTE;
      pads.padA = base.clone().add(V(8, 1.2, -5)); pads.padB = base.clone().add(V(8, 1.2, 5));
      return { ...B.alvo(est), placa: base.clone(), flat: est.naMesa ? FLAT_MESA : FLAT_NOTE, trava: est.zifAberto ? -1.2 : 0, botaoY: est.apertado ? -0.3 : 0.7 };
    },
    aplicar: e => {
      B.aplicar(e);
      placaPower.position.copy(e.placa); flat.position.copy(e.flat);
      trava.rotation.z = e.trava; botao.position.y = e.botaoY;
    },
    aoPasso: (passo, cenario) => {
      for (const [k, el] of Object.entries(rotulos)) el.visible = (passo.rotulos || []).includes(k);
      const L = medir(passo.estado, cenario); B.mostrar(L); return L;
    },
  });
  cena.definir({ objeto: raiz, congelar: true });
  return ctrl;
}

export function paineis(passo, L, cenario, h) {
  const est = passo.estado;
  if (passo.esquema) return h.bay(1, 'Como o botão liga', 'sinal PWR_BTN#', `<figure class="il">${FIG.botaoSinal.svg()}</figure>`).replace('class="bay', 'class="bay largo');
  return [
    h.bay(1, 'Visor', est.chave ? 'ligado' : 'desligado', h.grande(L.visor || '–', L.un || '') + `<div class="sub">${est.chave ? '1 é aberto, 000 é fechado' : 'chave em OFF'}</div>`, est.chave ? '' : 'off'),
    h.bay(2, 'Botão', est.apertado ? 'apertado' : 'solto', h.dl([['Plaquinha', est.naMesa ? 'na mesa' : 'no notebook'], ['Trava do ZIF', est.zifAberto ? 'aberta' : 'fechada'], ['Pontas', est.pretaEm ? 'nos pads' : est.preta ? 'encaixadas' : 'na mesa']])),
    h.bay(3, 'Defeito simulado', CENARIOS[cenario].nome, h.dl([['Solto, esperado', '1'], ['Apertado, esperado', '000']]), cenario === 'normal' ? '' : 'aviso'),
  ].join('');
}

export function statusDe(passo, L) {
  if (!passo.medida && !passo.conclusao) return null;
  const fechado = L.visor && L.visor !== '1';
  return [fechado ? 'Contato fechado' : 'Contato aberto', fechado ? 'ok' : 'aviso'];
}
