// Aula: crimpar um conector RJ45, do corte do cabo ao teste. Medidas em mm; o cabo corre no eixo X.
import { Cabo } from '../three/cabo.js';
import { malha } from '../three/pecas.js';
import { controlador, etiqueta, V, THREE } from './kit.js';

export const META = {
  rotulo: 'Rede · crimpar', titulo: 'Cabo, conector e alicate', aria: 'Cabo de rede sendo desencapado, organizado e crimpado num conector RJ45, com alicate e testador',
  defeitoAjuda: 'Escolha um erro comum de crimpagem e veja onde ele aparece: na ordem dos fios, no conector ou nas luzes do testador.',
};

const Y = 14; // altura do cabo sobre a mesa
// ordem T568B: posição no conector -> [cor, cor da listra ou null, par]
const FIOS = [
  ['#f2ece2', 0xe8862a, 'laranja'], ['#e8862a', null, 'laranja'],
  ['#f2ece2', 0x3f9b5a, 'verde'], ['#2a59c9', null, 'azul'],
  ['#f2ece2', 0x2a59c9, 'azul'], ['#3f9b5a', null, 'verde'],
  ['#f2ece2', 0x7a4a2a, 'marrom'], ['#7a4a2a', null, 'marrom'],
];
// centro de cada par dentro da capa (y, z) e fase da trança
const PARES = { laranja: [1.3, -1.3], verde: [1.3, 1.3], azul: [-1.3, 1.3], marrom: [-1.3, -1.3] };
const PASSO_PINO = 1.02;

export const CENARIOS = {
  normal: { nome: 'Nenhum erro', desc: 'Ordem certa, fios cortados retos e capa dentro do conector.' },
  ordem: { nome: 'Dois fios trocados', desc: 'O branco-verde e o verde ficaram nas posições um do outro.' },
  curto: { nome: 'Fio curto', desc: 'O branco-marrom ficou mais curto e não chega no contato.' },
  capa: { nome: 'Capa fora do conector', desc: 'Os fios foram deixados compridos demais e a capa ficou para fora.' },
};
// posição final de cada fio no conector (índice do fio -> slot)
const slotDe = (i, cen) => cen === 'ordem' ? [0, 1, 5, 3, 4, 2, 6, 7][i] : i;

const MESA = { cortador: 0, decap: 0, giro: 0, ponta: 0, fios: 0, tranca: 1, abre: 0, alinha: 0, corte: 0, insere: 0, alicate: 0, crimpa: 0, testador: 0, teste: 0 };
export const PASSOS = [
  { titulo: 'O material', foco: [V(10, 10, 20), 1, V(0.4, 0.7, 1)], rotulos: ['cabo', 'rj45', 'alicate', 'decap', 'testador'], fig: 'cabo', estado: { ...MESA },
    texto: 'Para um patch cord você precisa de cabo de fio flexível, dois conectores RJ45 da mesma categoria do cabo, um desencapador, um alicate de crimpar e um testador. Capas de borracha (boots) protegem a trava, e entram no cabo antes de tudo.' },
  { titulo: 'Corte a ponta reta', foco: [V(0, Y, 0), 3.5, V(0.5, 0.6, 1)], fig: 'caboCorte', estado: { ...MESA, cortador: 1 },
    texto: 'A ponta que vem do rolo costuma estar amassada ou torta. Corte uns 2 cm fora com a lâmina do alicate, bem reto. Ponta torta é o começo de fios com tamanhos diferentes.' },
  { titulo: 'Desencape 3 cm', foco: [V(-20, Y, 0), 4, V(0.5, 0.6, 1)], rotulos: ['decap'], estado: { ...MESA, decap: 1, giro: 1 },
    texto: 'Coloque o desencapador a 3 cm da ponta e gire uma ou duas voltas. A lâmina corta só a capa externa. Se apertar demais, ela fere o isolamento dos fios, e o defeito só aparece semanas depois.' },
  { titulo: 'Tire a capa', foco: [V(-10, Y, 0), 4, V(0.5, 0.6, 1)], estado: { ...MESA, decap: 0, giro: 1, ponta: 1, fios: 1 },
    texto: 'Puxe o pedaço de capa para fora. Aparecem os quatro pares trançados: laranja, verde, azul e marrom, cada um com seu par branco listrado. Corte o fio de náilon que vem junto, se o cabo tiver.' },
  { titulo: 'Destrance os pares', foco: [V(-12, Y, 0), 5, V(0.4, 0.9, 1)], estado: { ...MESA, ponta: 1, fios: 1, tranca: 0, abre: 1 },
    texto: 'Desenrole cada par até a capa e abra os fios em leque. Estique cada um entre os dedos para tirar as ondulações: fio reto entra melhor no conector.' },
  { titulo: 'Alinhe na ordem T568B', foco: [V(-12, Y, 0), 5.5, V(0.25, 1, 0.6)], rotulos: ['ordem'], fig: 'cabo', estado: { ...MESA, ponta: 1, fios: 1, tranca: 0, abre: 0, alinha: 1 },
    texto: 'Coloque os fios lado a lado, achatados, nesta ordem: branco-laranja, laranja, branco-verde, azul, branco-azul, verde, branco-marrom, marrom. Repare que o verde pula o par azul. Use a mesma ordem nas duas pontas do cabo.' },
  { titulo: 'Corte deixando 13 mm', foco: [V(-20, Y, 0), 5.5, V(0.25, 1, 0.6)], estado: { ...MESA, cortador: 2, ponta: 1, fios: 1, tranca: 0, alinha: 1, corte: 1 },
    texto: 'Segurando os fios achatados, corte reto deixando uns 13 mm para fora da capa. Todos precisam ficar do mesmo tamanho. Fio comprido demais deixa a capa fora do conector, e a trava interna não segura nada.' },
  { titulo: 'Empurre no conector', foco: [V(-25, Y, 0), 5, V(0.4, 0.7, 1)], rotulos: ['rj45'], estado: { ...MESA, ponta: 1, fios: 1, tranca: 0, alinha: 1, corte: 1, insere: 1 },
    texto: 'Com a trava do RJ45 para baixo, empurre os fios até o fim. Olhe pela ponta: os oito fios têm que encostar na parede da frente, e a capa azul precisa entrar alguns milímetros no conector.' },
  { titulo: 'Crimpe com o alicate', foco: [V(-22, Y + 6, 0), 3.2, V(0.5, 0.5, 1)], rotulos: ['alicate'], estado: { ...MESA, ponta: 1, fios: 1, tranca: 0, alinha: 1, corte: 1, insere: 1, alicate: 1, crimpa: 1 },
    texto: 'Encaixe o conector no alicate e aperte até o fim do curso. Os oito contatos dourados descem e furam o isolamento de cada fio, e uma cunha de plástico prende a capa. Depois disso não dá para corrigir: só cortando o conector.' },
  { titulo: 'Teste o cabo', foco: [V(15, Y, -10), 2.4, V(0.4, 0.8, 1)], rotulos: ['testador'], fig: 'testador', estado: { ...MESA, ponta: 1, fios: 1, tranca: 0, alinha: 1, corte: 1, insere: 1, crimpa: 1, testador: 1, teste: 1 },
    texto: 'Faça a outra ponta igual e ligue uma em cada parte do testador. As luzes de 1 a 8 acendem em sequência nas duas. Luz que não acende é fio sem contato. Ordem diferente na parte remota é fio trocado.' },
  { titulo: 'O que o teste diz', foco: [V(0, 10, 0), 1.6, V(0.4, 0.7, 1)], conclusao: true, estado: { ...MESA, ponta: 1, fios: 1, tranca: 0, alinha: 1, corte: 1, insere: 1, crimpa: 1, testador: 1, teste: 1 } },
];

export function textoDe(passo, cenario) {
  if (!passo.conclusao) return passo.texto;
  return {
    normal: 'As oito luzes acendem na ordem, nas duas partes. O cabo está pronto. A capa dentro do conector garante que um puxão não solte os fios.',
    ordem: 'Na parte remota, as luzes 3 e 6 acendem trocadas. O cabo até funciona a 100 Mb/s em alguns casos, mas o par verde ficou separado e a rede falha ou fica lenta. Corte o conector e refaça na ordem certa.',
    curto: 'A luz 7 não acende na parte remota: o branco-marrom não chegou no contato. Como a rede a 1 Gb/s usa os quatro pares, esse cabo ficaria preso em 100 Mb/s ou cairia. Refaça cortando todos os fios do mesmo tamanho.',
    capa: 'O testador passa, mas o cabo está ruim: a capa ficou fora do conector, e a cunha de plástico prendeu só os fios. No primeiro puxão eles se soltam dos contatos. Refaça deixando 13 mm de fio.',
  }[cenario];
}

function caixaM(w, h, d, cor, x, y, z, o) { const g = malha(new THREE.BoxGeometry(w, h, d), cor, o); g.position.set(x, y, z); return g; }

// alicate de crimpar visto de lado: cabeça com a matriz e dois cabos vermelhos
function alicate() {
  const g = new THREE.Group(); g.userData.movel = true;
  // cabeça semitransparente, para ver o conector e os contatos lá dentro durante a crimpagem
  const vidroMetal = new THREE.MeshLambertMaterial({ color: 0x8a8f9c, transparent: true, opacity: 0.35, depthWrite: false });
  const cab = new THREE.BoxGeometry(30, 26, 18);
  g.add(new THREE.Mesh(cab, vidroMetal), new THREE.LineSegments(new THREE.EdgesGeometry(cab), new THREE.LineBasicMaterial({ color: 0x3a3f4a })));
  const fixo = new THREE.Group(); fixo.add(caixaM(80, 8, 10, 0x8a8f9c, 52, -10, 0)); fixo.add(caixaM(60, 11, 13, 0xc8423a, 70, -11, 0)); g.add(fixo);
  const movel = new THREE.Group(); movel.userData.movel = true; movel.position.set(12, 10, 0);
  movel.add(caixaM(80, 8, 10, 0x8a8f9c, 40, 0, 0)); movel.add(caixaM(60, 11, 13, 0xc8423a, 58, 1, 0));
  movel.add(caixaM(12, 6, 11, 0xb9bdc4, -12, -4, 0)); // punção que empurra os contatos
  g.add(movel);
  // lâmina de corte na lateral
  g.add(caixaM(18, 2, 14, 0xd9dbe0, 30, 4, 0));
  return { objeto: g, movel };
}
function decapador() {
  const g = new THREE.Group(); g.userData.movel = true;
  const anel = malha(new THREE.TorusGeometry(7, 2.6, 8, 20), 0x2a59c9); anel.rotation.y = Math.PI / 2; g.add(anel);
  g.add(caixaM(4, 18, 6, 0x2a59c9, 0, -14, 0));
  g.add(caixaM(1.5, 3, 1, 0xd9dbe0, 0, 4.2, 0, { contorno: false })); // lâmina
  return g;
}
function testador() {
  const g = new THREE.Group(); g.userData.movel = true;
  const corpo = caixaM(44, 16, 66, 0x2b2f36, 0, 8, 0); g.add(corpo);
  g.add(caixaM(4, 10, 14, 0x1c1d22, -22, 8, 0, { contorno: false })); // porta RJ45
  const leds = [];
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 1, 10), new THREE.MeshBasicMaterial({ color: 0x444a44 }));
    m.position.set(10, 16.5, -21 + i * 6); g.add(m); leds.push(m);
  }
  return { objeto: g, leds };
}

export function montarAula(cena) {
  const raiz = new THREE.Group();
  // cabo: capa fixa e o pedaço da ponta que sai
  const capaGeo = new THREE.CylinderGeometry(3, 3, 1, 18); capaGeo.rotateZ(Math.PI / 2);
  const matCapa = new THREE.MeshLambertMaterial({ color: 0x5b8fd6 });
  const capa = new THREE.Mesh(capaGeo, matCapa); capa.castShadow = true; capa.userData.movel = true; raiz.add(capa);
  const ponta = new THREE.Mesh(capaGeo, matCapa); ponta.castShadow = true; ponta.userData.movel = true; raiz.add(ponta);
  // fios
  const fios = FIOS.map(([cor]) => new Cabo(raiz, new THREE.Color(cor), 0.5, 34));
  const listras = FIOS.map(([, l]) => (l ? new Cabo(raiz, l, 0.52, 34) : null));
  // listras: segmentos alternados pintando um fio branco com a cor do par
  // conector RJ45 transparente, com trava embaixo e contatos em cima
  const rj = new THREE.Group(); rj.userData.movel = true;
  const corpoRj = new THREE.Mesh(new THREE.BoxGeometry(21, 8, 11.7), new THREE.MeshLambertMaterial({ color: 0xe8f1f6, transparent: true, opacity: 0.32, depthWrite: false }));
  rj.add(corpoRj); rj.add(new THREE.LineSegments(new THREE.EdgesGeometry(corpoRj.geometry), new THREE.LineBasicMaterial({ color: 0x5d7080 })));
  const trava = caixaM(10, 1.2, 4, 0xe8f1f6, -2, -4.8, 0, { contorno: true }); trava.rotation.z = 0.12; rj.add(trava);
  const contatos = new THREE.Group(); contatos.userData.movel = true;
  for (let i = 0; i < 8; i++) contatos.add(caixaM(3.2, 2.2, 0.4, 0xd9b45a, 7, 0, (i - 3.5) * PASSO_PINO, { contorno: false }));
  rj.add(contatos);
  raiz.add(rj);
  // alicate, desencapador e testador
  const A = alicate(); raiz.add(A.objeto);
  const D = decapador(); raiz.add(D);
  const T = testador(); raiz.add(T.objeto);
  const remoto = testador(); remoto.objeto.position.set(60, 0, 60); raiz.add(remoto.objeto);
  // conectores soltos e o rolo, para a cena ter o material todo na mesa
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(corpoRj.geometry, corpoRj.material); s.position.set(-60 + i * 14, 4, 40); raiz.add(s); }

  const rotulos = {
    cabo: etiqueta('cabo de rede, fio flexível', V(-70, Y + 10, 0)),
    rj45: etiqueta('conector RJ45, trava para baixo', V(-25, Y + 12, 0)),
    alicate: etiqueta('alicate de crimpar', V(60, 40, -50)),
    decap: etiqueta('desencapador', V(-30, Y + 22, 0)),
    testador: etiqueta('testador: principal e remoto', V(40, 26, 20)),
    ordem: etiqueta('1 a 8: br-laranja, laranja, br-verde, azul, br-azul, verde, br-marrom, marrom', V(-10, Y + 12, 0)),
  };
  for (const e of Object.values(rotulos)) { e.visible = false; raiz.add(e); }

  let cenario = 'normal';
  const tmp = new THREE.Vector3(), mtx = new THREE.Matrix4(), esc0 = new THREE.Vector3(1, 0.001, 1);
  // posição de um fio a uma distância x da ponta da capa, conforme o estado
  function ponto(i, x, ini, fim, e) {
    const [, , par] = FIOS[i], [py, pz] = PARES[par], primeiro = FIOS.findIndex(f => f[2] === par) === i;
    const u = Math.max(0, Math.min(1, (x - ini) / Math.max(1, fim - ini)));
    const ang = x * 0.7 + (primeiro ? 0 : Math.PI), rt = 0.55 * e.tranca;
    const leque = 1 + e.abre * 2.2 * u;
    let y = py * leque * (0.6 + 0.4 * u) + Math.sin(ang) * rt;
    let z = pz * leque * (0.6 + 0.4 * u) + Math.cos(ang) * rt + (primeiro ? -0.55 : 0.55) * (1 - e.tranca) * (0.4 + e.abre * u);
    const k = e.alinha * Math.min(1, u * 4 + 0.05);
    const slot = slotDe(i, cenario);
    y = y * (1 - k); z = z * (1 - k) + (slot - 3.5) * PASSO_PINO * k;
    return tmp.set(x, Y + y, z).clone();
  }
  // comprimento dos fios: 30 mm até cortar; depois 13 mm (ou 20 mm no erro da capa)
  const compr = (e, i) => {
    const alvo = cenario === 'capa' ? 26 : 13;
    let c = 30 + (alvo - 30) * e.corte;
    if (cenario === 'curto' && i === 6) c -= 5 * e.corte;
    return c;
  };

  const ctrl = controlador(cena, {
    alvo: est => ({ ...MESA, ...est }),
    aplicar: e => {
      // a capa principal vai de -190 a -30; a ponta, de -30 a 0, até ser puxada
      capa.scale.x = 160; capa.position.set(-110, Y, 0);
      ponta.scale.x = 30; ponta.position.set(-15 + e.ponta * 40, Y - e.ponta * (Y - 3), e.ponta * 25); ponta.rotation.y = e.ponta * 0.6;
      // fios: só aparecem depois que a ponta da capa sai
      const mostra = e.fios > 0.02;
      let ponteira = -30;
      fios.forEach((f, i) => {
        f.mesh.visible = f.juntas.visible = mostra;
        if (listras[i]) { listras[i].mesh.visible = mostra; listras[i].juntas.visible = false; }
        if (!mostra) return;
        const ini = -30, fim = ini + compr(e, i);
        if (i === 0) ponteira = fim;
        const pts = []; for (let n = 0; n <= 16; n++) pts.push(ponto(i, Math.max(ini, ini - 2 + (fim - ini + 2) * n / 16), ini, fim, e));
        f.definir(pts);
        if (listras[i]) {
          // listra: um segmento sim, outro não, por cima do fio branco
          listras[i].definir(pts);
          const m = listras[i].mesh;
          for (let s2 = 0; s2 < 34; s2 += 2) { m.getMatrixAt(s2, mtx); mtx.scale(esc0); m.setMatrixAt(s2, mtx); }
          m.instanceMatrix.needsUpdate = true;
        }
      });
      // conector: começa à frente dos fios e desliza sobre eles até a frente encostar nas pontas
      const centroRj = ponteira + 2 - 10.5;
      // 0 a 0,5: sai da mesa e para na frente dos fios; 0,5 a 1: desliza sobre eles
      const a1 = Math.min(1, e.insere * 2), a2 = Math.max(0, e.insere * 2 - 1);
      const mesa = tmp.set(-30, 4, 40), frente = V(centroRj + 36, Y + 0.6, 0);
      rj.position.copy(mesa.lerp(frente, a1)); rj.position.x -= 36 * a2;
      contatos.position.y = 4.6 - 1.4 * e.crimpa;
      // desencapador gira em volta da capa a 3 cm da ponta
      D.visible = e.decap > 0.01;
      D.position.set(-30, Y + (1 - e.decap) * 60, (1 - e.decap) * -40); D.rotation.x = e.giro * Math.PI * 4;
      // alicate: guardado ao fundo, na lâmina para cortar ou com a cabeça em volta do conector
      const emUso = e.alicate > 0.01 || e.cortador > 0.01;
      const xCorte = e.cortador > 1.5 ? ponteira : 0;
      A.objeto.position.set(...(e.alicate > 0.01 ? [centroRj, Y + 2, 0] : e.cortador > 0.01 ? [xCorte, Y + 2, -30] : [70, 18, -60]));
      A.objeto.rotation.set(0, emUso ? Math.PI / 2 : 0, 0);
      A.movel.rotation.z = -0.35 + 0.35 * Math.max(e.crimpa, emUso && e.alicate < 0.01 ? 1 : 0);
      // testador principal encosta no conector
      T.objeto.position.set(e.testador > 0.5 ? ponteira + 2 + 22 : 45, 0, e.testador > 0.5 ? 0 : -10);
      // luzes: acendem uma a uma conforme o teste avança
      const acesas = Math.floor(e.teste * 8.99);
      const ordemRemota = cenario === 'ordem' ? [0, 1, 5, 3, 4, 2, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
      T.leds.forEach((l, i) => l.material.color.set(i < acesas ? 0x6fd16a : 0x444a44));
      remoto.leds.forEach((l, i) => {
        const fio = ordemRemota.indexOf(i);
        const on = fio < acesas && !(cenario === 'curto' && i === 6);
        l.material.color.set(on ? (cenario === 'ordem' && (i === 2 || i === 5) ? 0xf5c84b : 0x6fd16a) : 0x444a44);
      });
    },
    aoPasso: (passo, cen) => {
      cenario = cen;
      for (const [k, el] of Object.entries(rotulos)) el.visible = (passo.rotulos || []).includes(k);
      return { cen };
    },
  });
  cena.definir({ objeto: raiz, congelar: true, sombra: 160 });
  return ctrl;
}

export function paineis(passo, { cen }, cenario, h) {
  const e = passo.estado;
  const etapa = e.teste ? 'testado' : e.crimpa ? 'crimpado' : e.insere ? 'no conector' : e.corte ? 'cortado em 13 mm' : e.alinha ? 'alinhado' : e.fios ? 'desencapado' : 'inteiro';
  const remota = cenario === 'ordem' ? '1 2 6 4 5 3 7 8' : cenario === 'curto' ? '1 2 3 4 5 6 - 8' : '1 2 3 4 5 6 7 8';
  return [
    h.bay(1, 'Cabo', etapa, h.dl([['Capa tirada', e.fios ? (cenario === 'capa' && e.corte ? 'demais' : '3 cm') : 'não'], ['Fios', e.alinha ? (cenario === 'ordem' ? 'alinhados, 3 e 6 trocados' : 'na ordem T568B') : e.fios ? 'trançados' : 'dentro da capa'], ['Fora da capa', e.corte ? (cenario === 'capa' ? '26 mm' : '13 mm') : e.fios ? '30 mm' : '0']])),
    h.bay(2, 'Conector', e.crimpa ? 'crimpado' : e.insere ? 'encaixado' : 'na mesa', h.dl([['Fios na ponta', e.insere ? (cenario === 'curto' ? '7 de 8' : '8 de 8') : '-'], ['Capa dentro', e.insere ? (cenario === 'capa' ? 'não' : 'sim') : '-'], ['Contatos', e.crimpa ? 'baixados' : 'levantados']]), e.insere && cenario !== 'normal' && cenario !== 'ordem' ? 'aviso' : ''),
    h.bay(3, 'Testador', e.teste ? 'resultado' : 'desligado', h.dl([['Principal', e.teste ? '1 2 3 4 5 6 7 8' : '-'], ['Remoto', e.teste ? remota : '-']]), e.teste && cenario !== 'normal' && cenario !== 'capa' ? 'perigo' : ''),
  ].join('');
}

export function statusDe(passo, _info, cenario) {
  if (!passo.estado.teste) return null;
  if (cenario === 'normal') return ['Cabo bom', 'ok'];
  if (cenario === 'capa') return ['Passa, mas solta', 'aviso'];
  return ['Cabo com defeito', 'perigo'];
}
