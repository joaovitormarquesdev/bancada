// Aula: PC sem sinal de vida, testar a fonte ATX pelo conector de 24 pinos com o multímetro.
import { desktop, conector24, pinoLocal, ATX24 } from '../three/desktop.js';
import { Cabo } from '../three/cabo.js';
import { bancadaMedicao, controlador, medirTensao, etiqueta, V, THREE } from './kit.js';
import { dentroATX } from '../logic.js';

export const META = {
  rotulo: 'Desktop · fonte ATX', titulo: 'Gabinete aberto e conector de 24 pinos',
  aria: 'Computador de mesa aberto, conector de 24 pinos da fonte e multímetro',
};

const MM = V(250, 0, 230), CON_MESA = V(60, 0, 190), CON_PLACA = V(40, 330, -80);
const Q_MESA = new THREE.Quaternion();
const Q_PLACA = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0)));
const TOMADA_FORA = V(-280, 6, 110);

const LINHA = { 9: '5VSB', 10: '12V', 6: '5V', 2: '3.3V' };
export const CENARIOS = {
  boa: { nome: 'Nenhum defeito', desc: 'Fonte boa. Todas as tensões dentro da faixa.', vsb: 5.05, on: { 10: 12.08, 6: 5.03, 2: 3.34, 8: 4.98 } },
  naoParte: { nome: 'Fonte não parte', desc: 'Tem os 5 V de espera, mas não liga com o jumper.', vsb: 5.05, on: {} },
  baixa12: { nome: '12 V baixo', desc: 'Liga, mas os 12 V ficam abaixo de 11,40 V.', vsb: 5.05, on: { 10: 11.21, 6: 5.02, 2: 3.33, 8: 4.97 } },
  semVSB: { nome: 'Sem os 5 V de espera', desc: 'Nada acontece: nem o roxo tem tensão.', vsb: 0, on: {} },
};
function tensao(est, cen, pino) {
  if (!est.tomada) return 0;
  if (pino === 9) return cen.vsb;
  if (!est.jumper || !cen.vsb) return 0;
  return cen.on[pino] ?? 0;
}

const MESA = { naMesa: true };
const PRONTO = { ...MESA, preta: 'com', vermelha: 'v', chave: 'v20', pretaEm: 24 };
const LIGADA = { ...PRONTO, tomada: true, jumper: true };
export const PASSOS = [
  { titulo: 'Conheça o computador por dentro', fig: 'fonte', foco: [V(0, 230, 0), 0.95, V(0.35, 0.5, 1)], rotulos: ['fonte', 'cooler', 'ram', 'gpu', 'soquete', 'cmos', 'ssd'], estado: { tomada: true },
    texto: 'Gabinete com a lateral aberta. A fonte fica embaixo, atrás, e manda energia para a placa-mãe por um conector grande de 24 pinos. Quando o PC não dá nenhum sinal de vida, a fonte é a primeira suspeita.' },
  { titulo: 'Tire da tomada e solte o conector', fig: 'con24', foco: [V(50, 160, 100), 0.85, V(0.35, 0.5, 1)], rotulos: ['soquete'], estado: { ...MESA },
    texto: 'Desligue o cabo de força. Aperte a trava do conector de 24 pinos e puxe reto, sem balançar. Deixe ele apoiado na mesa com os fios para cima, longe de qualquer metal.' },
  { titulo: 'Os pinos que vamos medir', fig: 'pinagem', foco: [CON_MESA, 4.5], rotulos: ['p9', 'p16', 'p10', 'p6', 'p2', 'p8', 'p24'], estado: { ...MESA },
    texto: 'Cada cor tem uma função. Roxo são os 5 V de espera, que existem mesmo com o PC desligado. Verde liga a fonte. Amarelo é 12 V, vermelho 5 V, laranja 3,3 V, cinza é o sinal de que a fonte está pronta e preto é terra.' },
  { titulo: 'Pontas e chave em V⎓ 20', foco: [MM.clone().add(V(0, 0, 20)), 2.4], estado: { ...MESA, preta: 'com', vermelha: 'v', chave: 'v20' },
    texto: 'Preta no COM, vermelha no VΩmA. A maior tensão do conector é 12 V, então a escala de 20 serve para todos os pinos e mostra duas casas.' },
  { titulo: 'Ponta preta num fio preto', foco: [CON_MESA, 4.5], rotulos: ['p24'], estado: { ...PRONTO },
    texto: 'Enfie a ponta preta por trás do conector, ao lado do fio preto do pino 24, até tocar o metal. Ela fica ali até o fim do teste.' },
  { titulo: 'Ligue na tomada e meça o roxo', foco: [CON_MESA, 4.5], rotulos: ['p9'], medida: 9, estado: { ...PRONTO, tomada: true, vermelhaEm: 9 },
    texto: 'Ligue o cabo de força e a chave atrás da fonte. Com a fonte ainda desligada, o roxo do pino 9 já precisa ter perto de 5 V. É dele que a placa-mãe tira energia para perceber o botão power.' },
  { titulo: 'Faça o jumper verde e preto', fig: 'pinagem', foco: [CON_MESA, 4.5], rotulos: ['p16'], partida: true, estado: { ...PRONTO, tomada: true, jumper: true },
    texto: 'Com um clipe, ligue o verde do pino 16 ao preto do pino 15. É isso que o botão power faz através da placa. A ventoinha da fonte começa a girar. Se não girar, a fonte não partiu.' },
  { titulo: 'Meça o amarelo, 12 V', foco: [CON_MESA, 4.5], rotulos: ['p10'], medida: 10, estado: { ...LIGADA, vermelhaEm: 10 },
    texto: 'Ponta vermelha no amarelo do pino 10. A norma ATX aceita 5% para mais ou para menos, ou seja, de 11,40 V a 12,60 V. Os 12 V alimentam o processador e a placa de vídeo.' },
  { titulo: 'Meça o vermelho, 5 V', foco: [CON_MESA, 4.5], rotulos: ['p6'], medida: 6, estado: { ...LIGADA, vermelhaEm: 6 },
    texto: 'Agora o vermelho do pino 6. A faixa aceita vai de 4,75 V a 5,25 V.' },
  { titulo: 'Meça o laranja, 3,3 V', foco: [CON_MESA, 4.5], rotulos: ['p2'], medida: 2, estado: { ...LIGADA, vermelhaEm: 2 },
    texto: 'O laranja do pino 2 tem que ficar entre 3,14 V e 3,47 V.' },
  { titulo: 'Meça o cinza, PWR_OK', foco: [CON_MESA, 4.5], rotulos: ['p8'], medida: 8, estado: { ...LIGADA, vermelhaEm: 8 },
    texto: 'O cinza do pino 8 avisa a placa-mãe que as tensões estabilizaram. Fonte boa coloca ali uns 5 V logo depois de ligar. Sem esse sinal, a placa não deixa o processador partir.' },
  { titulo: 'O que as medidas dizem', foco: [V(60, 150, 120), 0.8, V(0.35, 0.5, 1)], conclusao: true, estado: { ...LIGADA } },
];

export function textoDe(passo, cenario) {
  if (!passo.conclusao) return passo.texto;
  return {
    boa: 'Todas as tensões dentro da faixa e o PWR_OK presente. A fonte está boa sem carga. Se o PC continua sem sinal de vida, olhe o cabo do botão no painel frontal e depois a placa-mãe. Lembre que este teste é sem carga: uma fonte fraca pode passar aqui e cair quando a placa de vídeo puxa energia.',
    naoParte: 'Os 5 V de espera estão lá, mas com o jumper a fonte não liga. O defeito está na própria fonte. Troque a fonte. Abrir uma fonte é perigoso, porque os capacitores guardam tensão alta mesmo desligados.',
    baixa12: 'A fonte liga, mas os 12 V estão em 11,21 V, abaixo dos 11,40 V que a norma aceita. Com a carga do PC funcionando a tensão cai ainda mais. Isso costuma dar travamentos e desligamentos. Troque a fonte.',
    semVSB: 'Sem os 5 V de espera a placa-mãe nem percebe o botão power, e o PC fica morto. Confira a tomada, o cabo de força e a chave atrás da fonte. Se tudo isso estiver certo, a fonte está com defeito.',
  }[cenario];
}

export function montarAula(cena) {
  const raiz = new THREE.Group();
  const D = desktop(); raiz.add(D.objeto);
  const C = conector24(); raiz.add(C.objeto);
  const pinos = {};
  for (let n = 1; n <= 24; n++) pinos[n] = CON_MESA.clone().add(pinoLocal(n));
  const B = bancadaMedicao(raiz, MM, pinos);
  const chicote = new Cabo(raiz, 0x1c1d22, 5, 24);
  const forca = new Cabo(raiz, 0x23263a, 2.5, 16);
  const plugue = new THREE.Mesh(new THREE.BoxGeometry(14, 20, 26), new THREE.MeshLambertMaterial({ color: 0x1c1d22 }));
  raiz.add(plugue);

  const rotulos = {};
  for (const [k, [txt, p]] of Object.entries(D.rotulos)) rotulos[k] = etiqueta(txt, p);
  // rótulos em leque, cada um numa altura, para não se encobrirem quando aparecem juntos
  [9, 16, 10, 6, 2, 8, 24].forEach((n, k) => {
    const [cor, funcao] = ATX24.pinos[n];
    rotulos['p' + n] = etiqueta(`pino ${n}, ${cor}: ${funcao}`, pinos[n].clone().add(V(0, 44 + k * 9, n <= 12 ? 14 : -14)));
  });
  for (const e of Object.values(rotulos)) { e.visible = false; raiz.add(e); }

  const fimChicote = new THREE.Vector3(), dir = new THREE.Vector3();
  const ctrl = controlador(cena, {
    alvo: est => ({
      ...B.alvo({ ...est, pretaIncl: V(0.15, 1, 0.6), vermIncl: V(-0.2, 1, 0.55) }),
      conPos: est.naMesa ? CON_MESA : CON_PLACA, conRot: est.naMesa ? 0 : 1,
      tomada: est.tomada ? D.pecas.tomadaFonte : TOMADA_FORA,
    }),
    aplicar: e => {
      B.aplicar(e);
      C.objeto.position.copy(e.conPos);
      C.objeto.quaternion.slerpQuaternions(Q_MESA, Q_PLACA, e.conRot);
      dir.set(0, 1, 0).applyQuaternion(C.objeto.quaternion);
      fimChicote.copy(e.conPos).addScaledVector(dir, 34);
      const s = D.pecas.saidaChicote;
      chicote.definir([s, s.clone().add(V(10, 0, 50)), fimChicote.clone().addScaledVector(dir, 60).add(V(0, 0, 30)), fimChicote.clone().addScaledVector(dir, 20), fimChicote]);
      plugue.position.copy(e.tomada).add(V(-8, 0, 0));
      forca.definir([V(-330, 2, 160), V(-300, 2, 130), e.tomada.clone().add(V(-40, 0, 0)), e.tomada.clone().add(V(-15, 0, 0))]);
    },
    aoPasso: (passo, cenario) => {
      const est = passo.estado, cen = CENARIOS[cenario];
      for (const [k, el] of Object.entries(rotulos)) el.visible = (passo.rotulos || []).includes(k);
      C.jumper.visible = !!est.jumper;
      const L = medirTensao(est, est.vermelhaEm ? tensao(est, cen, est.vermelhaEm) : null);
      B.mostrar(L);
      return { L, ligou: !!(est.tomada && est.jumper && cen.vsb && cen.on[10]) };
    },
  });
  cena.definir({ objeto: raiz, congelar: true });
  return ctrl;
}

export function paineis(passo, { L, ligou }, cenario, h) {
  const est = passo.estado, pino = est.vermelhaEm;
  const v = parseFloat(L.visor);
  let faixa = '';
  if (pino && LINHA[pino] && !isNaN(v)) faixa = dentroATX(LINHA[pino], v) ? 'dentro da faixa' : 'fora da faixa';
  if (pino === 8 && !isNaN(v)) faixa = v > 2.4 ? 'sinal presente' : 'sem sinal';
  const nomePino = pino ? `${pino}, ${ATX24.pinos[pino][0]}` : '–';
  return [
    h.bay(1, 'Visor', faixa || (est.chave ? 'ligado' : 'desligado'), h.grande(L.visor || '–', L.un || '') + `<div class="sub">${est.chave ? 'V⎓ 20: até 19,99 V' : 'chave em OFF'}</div>`, faixa === 'fora da faixa' || faixa === 'sem sinal' ? 'perigo' : est.chave ? '' : 'off'),
    h.bay(2, 'Conector', est.naMesa ? 'na mesa' : 'na placa', h.dl([['Ponta preta', est.pretaEm ? `pino ${est.pretaEm}, preto` : 'fora'], ['Ponta vermelha', pino ? 'pino ' + nomePino : 'fora'], ['Jumper 16 e 15', est.jumper ? 'colocado' : 'sem']])),
    h.bay(3, 'Fonte', !est.tomada ? 'fora da tomada' : est.jumper ? (ligou ? 'ligada' : 'não partiu') : 'em espera', h.dl([['Defeito simulado', CENARIOS[cenario].nome], ['Ventoinha', ligou ? 'girando' : 'parada']]), est.tomada && est.jumper && !ligou ? 'aviso' : ''),
  ].join('');
}

export function statusDe(passo, { L, ligou }) {
  if (passo.partida) return ligou ? ['Ventoinha girando', 'ok'] : ['Fonte não partiu', 'perigo'];
  if (!passo.medida && !passo.conclusao) return null;
  if (passo.conclusao) return null;
  const v = parseFloat(L.visor), linha = LINHA[passo.medida];
  const ok = linha ? dentroATX(linha, v) : v > 2.4;
  return [ok ? 'Dentro do esperado' : 'Fora do esperado', ok ? 'ok' : 'perigo'];
}
