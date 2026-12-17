// Aula: testar a entrada de energia (DC jack) de um notebook com o multímetro.
import { notebookAberto, carregador19 } from '../three/notebookAberto.js';
import { Cabo } from '../three/cabo.js';
import { bancadaMedicao, controlador, medirTensao, etiqueta, V, THREE } from './kit.js';

export const META = {
  rotulo: 'Notebook · DC jack', titulo: 'Notebook aberto por baixo',
  aria: 'Notebook aberto por baixo, carregador e multímetro',
  escala: 'V⎓ 20: até 19,99 V',
};

const MM = V(250, 0, 40), CARR = V(-330, 0, -160);
const PLUG_FORA = V(-215, 9, -96), PLUG_DENTRO = V(-181, 9, -96);

export const CENARIOS = {
  normal: { nome: 'Nenhum defeito', desc: 'Carregador, DC jack e placa bons. Serve de referência.', conector: 19.48, depois: 19.45 },
  cabinho: { nome: 'Cabinho do DC jack partido', desc: 'Um fio rompeu dentro da capa, perto do conector.', conector: 0, depois: 0 },
  protecao: { nome: 'Proteção de entrada queimada', desc: 'A energia chega na placa e para no primeiro componente.', conector: 19.48, depois: 0 },
};

const BASE = { semBatTras: true, semBatInt: true, preta: 'com', vermelha: 'v' };
const MEDINDO = { ...BASE, chave: 'v20', pretaEm: 'terra', carregador: true };
export const PASSOS = [
  { titulo: 'Conheça o notebook por baixo', fig: 'dcjack', foco: [V(-20, 0, 0), 1.35], rotulos: ['dcjack', 'batTras', 'batInt', 'ram', 'm2', 'fan', 'cmos'], estado: {},
    texto: 'O notebook está virado e sem a tampa de baixo. O carregador entra pelo DC jack, na lateral esquerda, e um cabinho leva a energia até um conector na placa. Dali ela passa pela proteção de entrada antes de seguir para o resto.' },
  { titulo: 'Tire a bateria externa', foco: [V(-10, 0, -86), 1.5], rotulos: ['batTras'], estado: { semBatTras: true },
    texto: 'Alguns modelos têm uma bateria que sai por fora, presa por travas. Com ela no lugar, a leitura mistura a tensão da bateria com a do carregador e você não sabe de onde veio.' },
  { titulo: 'Solte o conector da bateria interna', foco: [V(-40, 0, 40), 2.2], rotulos: ['conBat'], estado: { semBatTras: true, semBatInt: true },
    texto: 'A bateria interna liga na placa por este conector. Puxe pelas laterais, sem forçar os fios, e faça isso com o carregador fora da tomada.' },
  { titulo: 'Encaixe as pontas no multímetro', foco: [MM.clone().add(V(10, 0, 30)), 2.6], estado: { ...BASE },
    texto: 'A ponta preta vai no borne COM, o de baixo. A vermelha vai no VΩmA, o do meio. O 10A, o de cima, é só para corrente alta: com a ponta nele, medir tensão vira um curto.' },
  { titulo: 'Gire a chave para V⎓ 20', foco: [MM.clone().add(V(-8, 0, 10)), 2.6], estado: { ...BASE, chave: 'v20' },
    texto: 'A etiqueta do carregador diz 19,5 V. A escala de 20 vai até 19,99 V com duas casas, então serve. Para um carregador de 20 V ou mais, use a de 200.' },
  { titulo: 'Ponta preta no terra', foco: [V(-130, 0, -56), 2.4], rotulos: ['terra'], estado: { ...BASE, chave: 'v20', pretaEm: 'terra' },
    texto: 'Terra é qualquer metal ligado ao negativo, como este parafuso da carcaça. A ponta preta fica aqui nas duas medidas.' },
  { titulo: 'Ligue o carregador', fig: 'carregador', foco: [V(-180, 0, -100), 2.2], rotulos: ['dcjack'], estado: { ...BASE, chave: 'v20', pretaEm: 'terra', carregador: true },
    texto: 'Ligue o carregador na tomada e encaixe o plugue no DC jack. A luz dele acende. A partir daqui, só as pontas encostam na placa.' },
  { titulo: 'Meça no conector do cabinho', foco: [V(-128, 0, -82), 2.8], rotulos: ['conector'], medida: true, estado: { ...MEDINDO, vermelhaEm: 'conector' },
    texto: 'Encoste a ponta vermelha no pino do fio vermelho, onde o cabinho chega na placa. Perto de 19,5 V quer dizer que carregador, DC jack e cabinho estão entregando energia.' },
  { titulo: 'Meça depois da proteção', foco: [V(-104, 0, -82), 2.8], rotulos: ['mosfet'], medida: true, estado: { ...MEDINDO, vermelhaEm: 'depois' },
    texto: 'Agora encoste no capacitor logo depois da proteção de entrada. Se a tensão aparece aqui também, a energia entrou na placa.' },
  { titulo: 'O que as duas medidas dizem', foco: [V(-60, 0, -20), 1.3], conclusao: true, estado: { ...MEDINDO, vermelhaEm: 'depois' } },
];

export function textoDe(passo, cenario) {
  if (!passo.conclusao) return passo.texto;
  return {
    normal: 'A tensão chega no conector e passa pela proteção, então a entrada de energia está boa. Se o notebook não liga, o problema está mais à frente: botão power, circuito de carga ou placa.',
    cabinho: 'Não chega nada no conector, mesmo com um carregador bom. A energia se perde no DC jack ou no cabinho dele. Na maioria dos notebooks com cabinho a peça sai inteira e a troca não pede solda.',
    protecao: 'A tensão chega no conector e some depois da proteção. A energia entra na placa e para ali, com algum componente da proteção em curto ou aberto. Isso já é reparo de placa.',
  }[cenario];
}

export function montarAula(cena) {
  const raiz = new THREE.Group();
  const N = notebookAberto(); raiz.add(N.objeto);
  const C = carregador19(); C.objeto.position.copy(CARR); raiz.add(C.objeto, C.plugue);
  const B = bancadaMedicao(raiz, MM, N.pontos);
  const cabo = new Cabo(raiz, 0x1c1d22, 1.5, 28);
  const rotulos = {};
  for (const [k, [txt, p]] of Object.entries(N.rotulos)) { const e = etiqueta(txt, p); e.visible = false; rotulos[k] = e; raiz.add(e); }
  const ledMat = C.led.children[0]?.material || C.led.material;

  const ctrl = controlador(cena, {
    alvo: est => ({ ...B.alvo(est), plugue: est.carregador ? PLUG_DENTRO : PLUG_FORA, batTras: est.semBatTras ? -150 : -86, conBat: est.semBatInt ? 14 : 7 }),
    aplicar: e => {
      B.aplicar(e);
      C.plugue.position.copy(e.plugue);
      N.pecas.batTras.position.z = e.batTras;
      N.pecas.conBat.position.y = e.conBat;
      const fim = e.plugue.clone().add(V(-24, 0, 0));
      cabo.definir([CARR.clone().add(V(50, 12, 0)), CARR.clone().add(V(90, 3, 40)), fim.clone().add(V(-40, -4, 10)), fim]);
    },
    aoPasso: (passo, cenario) => {
      const est = passo.estado;
      for (const [k, e] of Object.entries(rotulos)) e.visible = (passo.rotulos || []).includes(k);
      ledMat.color.set(est.carregador ? 0x6fd16a : 0x444a44); ledMat.emissive?.set(est.carregador ? 0x2f8a2a : 0x000000);
      const L = medirTensao(est, est.carregador && est.vermelhaEm ? CENARIOS[cenario][est.vermelhaEm] : null);
      B.mostrar(L);
      return L;
    },
  });
  cena.definir({ objeto: raiz, congelar: true });
  return ctrl;
}

const ONDE = { terra: 'parafuso de terra', conector: 'conector do cabinho', depois: 'depois da proteção' };
export function paineis(passo, L, cenario, h) {
  const est = passo.estado;
  return [
    h.bay(1, 'Visor', est.chave ? 'ligado' : 'desligado', h.grande(L.visor || '–', L.un || '') + `<div class="sub">${est.chave ? META.escala : 'chave em OFF'}</div>`, est.chave ? '' : 'off'),
    h.bay(2, 'Pontas', est.preta ? 'encaixadas' : 'soltas', h.dl([['Preta', est.preta ? 'COM' + (est.pretaEm ? ', ' + ONDE[est.pretaEm] : '') : 'na mesa'], ['Vermelha', est.vermelha ? 'VΩmA' + (est.vermelhaEm ? ', ' + ONDE[est.vermelhaEm] : '') : 'na mesa']]), est.preta ? '' : 'off'),
    h.bay(3, 'Bancada', CENARIOS[cenario].nome, h.dl([['Bateria externa', est.semBatTras ? 'fora' : 'no lugar'], ['Bateria interna', est.semBatInt ? 'desconectada' : 'ligada'], ['Carregador', est.carregador ? '19,5 V ligado' : 'fora']]), cenario === 'normal' ? '' : 'aviso'),
  ].join('');
}

export function statusDe(passo, L) {
  if (!passo.medida && !passo.conclusao) return null;
  const tem = parseFloat(L.visor) > 1;
  return [tem ? 'Chegou energia' : 'Sem energia', tem ? 'ok' : 'perigo'];
}
