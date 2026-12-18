// Aula: crimpar um conector RJ45, do corte do cabo ao teste. Medidas em mm; o cabo corre no eixo X.
import { Cabo } from '../three/cabo.js';
import { malha } from '../three/pecas.js';
import { controlador, etiqueta, V, THREE } from './kit.js';
import { alicateCrimpar, testadorCabo } from '../three/ferramentasRede.js';

export const META = {
  rotulo: 'Rede · crimpar', titulo: 'Cabo, conector e alicate', aria: 'Cabo de rede sendo desencapado, organizado e crimpado num conector RJ45, com alicate de passagem e testador',
  defeitoAjuda: 'Escolha um erro comum de crimpagem e veja onde ele aparece: na ordem dos fios, no conector ou nas luzes do testador.',
};

const Y = 14; // altura do cabo sobre a mesa
// ordem T568A: posição no conector -> [cor, cor da listra ou null, par]
const FIOS = [
  ['#f2ece2', 0x3f9b5a, 'verde'], ['#3f9b5a', null, 'verde'],
  ['#f2ece2', 0xe8862a, 'laranja'], ['#2a59c9', null, 'azul'],
  ['#f2ece2', 0x2a59c9, 'azul'], ['#e8862a', null, 'laranja'],
  ['#f2ece2', 0x7a4a2a, 'marrom'], ['#7a4a2a', null, 'marrom'],
];
// centro de cada par dentro da capa (y, z) e fase da trança
const PARES = { laranja: [1.3, -1.3], verde: [1.3, 1.3], azul: [-1.3, 1.3], marrom: [-1.3, -1.3] };
const PASSO_PINO = 1.02;

export const CENARIOS = {
  normal: { nome: 'Nenhum erro', desc: 'Ordem certa, fios cortados retos e capa dentro do conector.' },
  ordem: { nome: 'Dois fios trocados', desc: 'O branco-laranja e o laranja ficaram nas posições um do outro.' },
  curto: { nome: 'Fio curto', desc: 'O branco-marrom ficou mais curto e não chega no contato.' },
  capa: { nome: 'Capa fora do conector', desc: 'Os fios foram deixados compridos demais e a capa ficou para fora.' },
};
// posição final de cada fio no conector (índice do fio -> slot)
const slotDe = (i, cen) => cen === 'ordem' ? [0, 1, 5, 3, 4, 2, 6, 7][i] : i;

const MESA = { cortador: 0, decap: 0, giro: 0, ponta: 0, fios: 0, tranca: 1, abre: 0, alinha: 0, corte: 0, insere: 0, alicate: 0, crimpa: 0, testador: 0, teste: 0 };
export const PASSOS = [
  { titulo: 'O material', foco: [V(-10, 10, 0), 1, V(0.4, 0.8, 1)], rotulos: ['cabo', 'rj45', 'alicate', 'furo', 'guardado'], fig: 'alicate', estado: { ...MESA },
    texto: 'Para fazer um patch cord: cabo de fio flexível, dois conectores RJ45 da mesma categoria do cabo, o alicate de crimpar de passagem com catraca e o testador de duas partes. O próprio alicate já tem o furo redondo para desencapar o cabo. Se for usar capas de borracha (boots), passe as duas no cabo antes de tudo.',
    atencao: 'O alicate tem catraca: ele só abre depois de fechar até o fim. Isso garante a mesma força em todo conector.' },
  { titulo: 'Corte a ponta reta', foco: [V(0, Y, 10), 1.5, V(-1, 0.6, 0.55)], rotulos: ['lamina'], fig: 'caboCorte', estado: { ...MESA, cortador: 1 },
    texto: 'A ponta que vem do rolo costuma estar amassada ou torta. Corte uns 2 cm fora na lâmina reta do alicate, com o cabo bem reto entre os braços. Ponta torta é o começo de fios com tamanhos diferentes.' },
  { titulo: 'Desencape 3 cm', foco: [V(-26, Y + 52, 22), 2.3, V(-0.75, 0.5, 0.78)], rotulos: ['furo'], fig: 'alicate', estado: { ...MESA, decap: 1, giro: 1 },
    texto: 'Passe a ponta do cabo pelo furo redondo do alicate, deixando uns 3 cm para fora. Feche um pouco os braços e gire o alicate em volta do cabo uma ou duas vezes. A lâmina interna corta só a capa externa.',
    atencao: 'Apertar demais fere o isolamento dos fios. O cabo passa no teste e o defeito só aparece semanas depois.' },
  { titulo: 'Tire a capa', foco: [V(-10, Y, 0), 4, V(0.5, 0.6, 1)], estado: { ...MESA, decap: 0, giro: 1, ponta: 1, fios: 1 },
    texto: 'Solte o alicate e puxe o pedaço de capa para fora. Aparecem os quatro pares trançados: verde, laranja, azul e marrom, cada um com seu par branco listrado. Corte o fio de náilon que vem junto, se o cabo tiver.' },
  { titulo: 'Destrance os pares', foco: [V(-12, Y, 0), 5, V(0.4, 0.9, 1)], estado: { ...MESA, ponta: 1, fios: 1, tranca: 0, abre: 1 },
    texto: 'Desenrole cada par até a capa e abra os fios em leque. Estique cada um entre os dedos para tirar as ondulações: fio reto entra melhor no conector.' },
  { titulo: 'Alinhe na ordem T568A', foco: [V(-12, Y, 0), 5.5, V(0.25, 1, 0.6)], rotulos: ['ordem'], fig: 'ordemA', estado: { ...MESA, ponta: 1, fios: 1, tranca: 0, abre: 0, alinha: 1 },
    texto: 'Coloque os fios lado a lado, achatados, nesta ordem: branco-verde, verde, branco-laranja, azul, branco-azul, laranja, branco-marrom, marrom. O laranja pula o par azul e fica na posição 6.',
    atencao: 'Use o T568A nas duas pontas. Uma ponta em A e outra em B vira cabo cruzado.' },
  { titulo: 'Corte deixando 13 mm', foco: [V(-17, Y, 10), 1.7, V(-1, 0.6, 0.55)], rotulos: ['lamina'], estado: { ...MESA, cortador: 2, ponta: 1, fios: 1, tranca: 0, alinha: 1, corte: 1 },
    texto: 'Segurando os fios achatados entre os dedos, corte reto na lâmina reta do alicate deixando uns 13 mm para fora da capa. Os oito precisam ficar do mesmo tamanho.',
    atencao: 'Fio comprido demais deixa a capa fora do conector, e a trava interna não segura nada.' },
  { titulo: 'Empurre no conector', foco: [V(-25, Y, 0), 5, V(0.4, 0.7, 1)], rotulos: ['rj45'], fig: 'cabo', estado: { ...MESA, ponta: 1, fios: 1, tranca: 0, alinha: 1, corte: 1, insere: 1 },
    texto: 'Com a trava do RJ45 para baixo, empurre os fios até o fim. Olhe pela ponta: os oito têm que encostar na parede da frente, e a capa azul precisa entrar alguns milímetros no conector. Branco-verde fica no pino 1, à esquerda.' },
  { titulo: 'Crimpe com o alicate', foco: [V(-22, Y, 0), 3, V(-0.7, 0.55, 0.8)], rotulos: ['alicate', 'cavidade'], fig: 'alicate', estado: { ...MESA, ponta: 1, fios: 1, tranca: 0, alinha: 1, corte: 1, insere: 1, alicate: 1, crimpa: 1 },
    texto: 'Encaixe o conector na cavidade 8P, com a trava no rebaixo de baixo, e aperte até a catraca soltar. O punção desce, os oito contatos dourados furam o isolamento e uma cunha de plástico prende a capa.',
    atencao: 'Depois de crimpado não tem conserto: só cortando o conector e começando de novo.' },
  { titulo: 'Ligue as duas pontas', foco: [V(-30, Y, 25), 1.7, V(0.3, 1, 0.55)], rotulos: ['testador', 'remoto'], fig: 'testador', estado: { ...MESA, ponta: 1, fios: 1, tranca: 0, alinha: 1, corte: 1, insere: 1, crimpa: 1, testador: 1, teste: 1 },
    texto: 'Faça a outra ponta igual. Ligue uma no testador principal e a outra no remoto, e passe a chave para ON. As luzes de 1 a 8 acendem em sequência nas duas partes, ao mesmo tempo.',
    atencao: 'A luz G só acende em cabo blindado. Em cabo comum (UTP) ela fica apagada mesmo com o cabo bom.' },
  { titulo: 'O que o teste diz', foco: [V(-30, Y, 25), 1.7, V(0.3, 1, 0.55)], rotulos: ['remoto'], conclusao: true, estado: { ...MESA, ponta: 1, fios: 1, tranca: 0, alinha: 1, corte: 1, insere: 1, crimpa: 1, testador: 1, teste: 1 } },
];

export function textoDe(passo, cenario) {
  if (!passo.conclusao) return passo.texto;
  return {
    normal: 'As oito luzes acendem na mesma ordem nas duas partes, e a G fica apagada porque o cabo não é blindado. O cabo está pronto. A capa dentro do conector garante que um puxão não solte os fios.',
    ordem: 'No remoto, as luzes 3 e 6 acendem trocadas: quando o principal acende a 3, o remoto acende a 6. O cabo até funciona a 100 Mb/s em alguns casos, mas o par laranja ficou separado e a rede falha ou fica lenta. Corte o conector e refaça na ordem certa.',
    curto: 'A luz 7 não acende no remoto: o branco-marrom não chegou no contato. Como a rede a 1 Gb/s usa os quatro pares, esse cabo ficaria preso em 100 Mb/s ou cairia. Refaça cortando todos os fios do mesmo tamanho.',
    capa: 'O testador passa, mas o cabo está ruim: a capa ficou fora do conector, e a cunha de plástico prendeu só os fios. No primeiro puxão eles se soltam dos contatos. Refaça deixando 13 mm de fio.',
  }[cenario];
}

function caixaM(w, h, d, cor, x, y, z, o) { const g = malha(new THREE.BoxGeometry(w, h, d), cor, o); g.position.set(x, y, z); return g; }

// testador deitado na mesa, com a frente para cima e as portas viradas para -X
function deitado(t) {
  const fora = new THREE.Group(); fora.userData.movel = true;
  t.objeto.rotation.x = -Math.PI / 2; fora.add(t.objeto); fora.rotation.y = Math.PI / 2;
  // posição da porta em relação ao centro do grupo de fora
  fora.userData.porta = V(-t.H / 2, 0, -t.porta.x);
  return fora;
}
// coloca o testador com a porta num ponto da mesa
function naPorta(fora, destino) { fora.position.copy(destino).sub(fora.userData.porta); }

// conector já crimpado, para a outra ponta do cabo
function conectorPronto(geo, mat) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, mat), new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x5d7080 })));
  FIOS.forEach(([cor], i) => { const f = new THREE.Mesh(new THREE.BoxGeometry(14, 0.9, 0.8), new THREE.MeshLambertMaterial({ color: cor })); f.position.set(-3, -0.6, (i - 3.5) * PASSO_PINO); g.add(f); });
  for (let i = 0; i < 8; i++) g.add(caixaM(3.2, 2.2, 0.4, 0xd9b45a, 7, 3.2, (i - 3.5) * PASSO_PINO, { contorno: false }));
  return g;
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
  // alicate de passagem e testador
  const A = alicateCrimpar(); raiz.add(A.objeto);
  const T = testadorCabo(true), TF = deitado(T); raiz.add(TF);
  const remoto = testadorCabo(false), RF = deitado(remoto); raiz.add(RF);
  // a outra ponta do cabo: sai do fim da capa, dá a volta e entra no remoto
  const XR = -45, ZR = 82;
  const volta = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-190, Y, 0), V(-212, Y, 18), V(-208, Y, 62), V(-180, Y, ZR), V(-110, Y, ZR), V(XR - 6, Y + 0.6, ZR)]), 60, 3, 10), matCapa);
  volta.castShadow = true; volta.userData.movel = true; raiz.add(volta);
  const outra = conectorPronto(corpoRj.geometry, corpoRj.material); outra.userData.movel = true; outra.position.set(XR + 4.5, Y + 0.6, ZR); raiz.add(outra);
  // conectores soltos e o rolo, para a cena ter o material todo na mesa
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(corpoRj.geometry, corpoRj.material); s.position.set(-60 + i * 14, 4, 40); raiz.add(s); }

  const rotulos = {
    cabo: etiqueta('cabo de rede, fio flexível', V(-70, Y + 10, 0)),
    rj45: etiqueta('conector RJ45, trava para baixo', V(-25, Y + 12, 0)),
    alicate: etiqueta('alicate de crimpar de passagem', V(-82, 26, -66)),
    lamina: etiqueta('lâmina reta de corte: o cabo passa aqui', V(0, 0, 0)),
    furo: etiqueta('furo de desencapar: o cabo passa por dentro', V(0, 0, 0)),
    cavidade: etiqueta('cavidade 8P: trava do conector para baixo', V(-22, Y + 22, -10)),
    testador: etiqueta('testador principal', V(30, 34, 55)),
    guardado: etiqueta('testador: principal e remoto encaixados', V(95, 34, -60)),
    remoto: etiqueta('remoto: a outra ponta do cabo', V(0, 34, 95)),
    // pontas da fileira de fios, para o desafio ligar a cena aos botões numerados
    p1: etiqueta('pino 1', V(-14, Y + 2, -11)),
    p8: etiqueta('pino 8', V(-14, Y + 2, 11)),
    ordem: etiqueta('T568A, 1 a 8: br-verde, verde, br-laranja, azul, br-azul, laranja, br-marrom, marrom', V(-10, Y + 12, 0)),
  };
  for (const e of Object.values(rotulos)) { e.visible = false; raiz.add(e); }

  let cenario = 'normal';
  // ordem livre dos fios (fio na ordem T568A -> pino), usada pelo desafio "Monte você mesmo"
  let ordemSlots = null;
  const slot = i => (ordemSlots ? ordemSlots[i] : slotDe(i, cenario));
  const tmp = new THREE.Vector3(), mtx = new THREE.Matrix4(), esc0 = new THREE.Vector3(1, 0.001, 1);
  const eul = new THREE.Euler(0, 0, 0, 'XYZ');
  const qMesa = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const qEreto = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.PI / 2, 0));
  const qDecap = new THREE.Quaternion();
  const posM = V(-190, 10, -78), posC = new THREE.Vector3(), posD = new THREE.Vector3(), posA = new THREE.Vector3();
  const vAux = new THREE.Vector3();

  // posição de um fio a uma distância x da ponta da capa, conforme o estado
  function ponto(i, x, ini, fim, e, yBase) {
    const [, , par] = FIOS[i], [py, pz] = PARES[par], primeiro = FIOS.findIndex(f => f[2] === par) === i;
    const u = Math.max(0, Math.min(1, (x - ini) / Math.max(1, fim - ini)));
    const ang = x * 0.7 + (primeiro ? 0 : Math.PI), rt = 0.55 * e.tranca;
    const leque = 1 + e.abre * 2.2 * u;
    let y = py * leque * (0.6 + 0.4 * u) + Math.sin(ang) * rt;
    let z = pz * leque * (0.6 + 0.4 * u) + Math.cos(ang) * rt + (primeiro ? -0.55 : 0.55) * (1 - e.tranca) * (0.4 + e.abre * u);
    const k = e.alinha * Math.min(1, u * 4 + 0.05);
    y = y * (1 - k); z = z * (1 - k) + (slot(i) - 3.5) * PASSO_PINO * k;
    return tmp.set(x, yBase + y, z).clone();
  }
  // comprimento dos fios: 30 mm até cortar; depois 13 mm (ou 26 mm no erro da capa)
  const compr = (e, i) => {
    const alvo = cenario === 'capa' ? 26 : 13;
    let c = 30 + (alvo - 30) * e.corte;
    if (cenario === 'curto' && i === 6) c -= 5 * e.corte;
    return c;
  };

  const ctrl = controlador(cena, {
    alvo: est => ({ ...MESA, ...est }),
    aplicar: e => {
      // durante o desencape, o cabo sobe um pouco da bancada para o alicate girar em volta sem bater na mesa
      const yCabo = Y + 52 * e.decap;
      // a capa principal vai de -190 a -30; a ponta, de -30 a 0, até ser puxada
      capa.scale.x = 160; capa.position.set(-110, yCabo, 0);
      ponta.scale.x = 30; ponta.position.set(-15 + e.ponta * 40, yCabo - e.ponta * (yCabo - 3), e.ponta * 25); ponta.rotation.y = e.ponta * 0.6;
      // fios: só aparecem depois que a ponta da capa sai
      const mostra = e.fios > 0.02;
      let ponteira = -30;
      fios.forEach((f, i) => {
        f.mesh.visible = f.juntas.visible = mostra;
        if (listras[i]) { listras[i].mesh.visible = mostra; listras[i].juntas.visible = false; }
        if (!mostra) return;
        const ini = -30, fim = ini + compr(e, i);
        if (i === 0) ponteira = fim;
        const pts = []; for (let n = 0; n <= 16; n++) pts.push(ponto(i, Math.max(ini, ini - 2 + (fim - ini + 2) * n / 16), ini, fim, e, yCabo));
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
      const mesa = tmp.set(-30, 4, 40), frente = V(centroRj + 36, yCabo + 0.6, 0);
      rj.position.copy(mesa.lerp(frente, a1)); rj.position.x -= 36 * a2;
      contatos.position.y = 4.6 - 1.4 * e.crimpa;
      rotulos.rj45.position.copy(rj.position).add(V(0, 12, 0));

      // alicate: mistura suave entre mesa, lâmina reta de corte, furo redondo de desencapar e cavidade 8P
      const wCorte = Math.min(1, e.cortador);
      const wDecap = Math.min(1, e.decap);
      const wCrimpa = Math.min(1, e.alicate);
      const wMesa = Math.max(0, 1 - wCorte - wDecap - wCrimpa);
      const wTot = wMesa + wCorte + wDecap + wCrimpa || 1;

      const xc = e.cortador > 1.5 ? ponteira : 2;
      posC.set(xc, yCabo, 0).sub(vAux.copy(A.pontoCorte).applyQuaternion(qEreto));
      const kCorte = e.cortador > 1.01 ? Math.min(1, e.cortador - 1) : e.cortador;
      const fC = 0.2 + 0.8 * kCorte;

      // desencape: cabo entra no furo redondo e o alicate gira por cima em volta da capa
      const giroPico = Math.sin(Math.PI * Math.max(0, Math.min(1, (e.giro - 0.12) / 0.88)));
      const angGiro = -0.22 - giroPico * 2.55;
      qDecap.setFromEuler(eul.set(angGiro, -Math.PI / 2, 0));
      posD.set(-30, yCabo, 0).sub(vAux.copy(A.pontoDesencape).applyQuaternion(qDecap));
      const fD = 0.52;

      posA.set(centroRj, yCabo + 0.6, 0).sub(vAux.copy(A.pontoCrimpar).applyQuaternion(qEreto));
      const fA = 0.3 + 0.7 * e.crimpa;

      A.objeto.position.set(0, 0, 0)
        .addScaledVector(posM, wMesa / wTot)
        .addScaledVector(posC, wCorte / wTot)
        .addScaledVector(posD, wDecap / wTot)
        .addScaledVector(posA, wCrimpa / wTot);

      const ativas = [[qMesa, wMesa], [qEreto, wCorte], [qDecap, wDecap], [qEreto, wCrimpa]].filter(([, w]) => w > 1e-4);
      if (ativas.length === 1) A.objeto.quaternion.copy(ativas[0][0]);
      else if (ativas.length >= 2) A.objeto.quaternion.copy(ativas[0][0]).slerp(ativas[1][0], ativas[1][1] / (ativas[0][1] + ativas[1][1]));

      A.fechar((0.25 * wMesa + fC * wCorte + fD * wDecap + fA * wCrimpa) / wTot);

      // etiquetas presas exatamente na lâmina reta e no furo redondo do alicate
      rotulos.lamina.position.copy(A.pontoCorte).applyQuaternion(A.objeto.quaternion).add(A.objeto.position).add(V(0, 10, 0));
      rotulos.furo.position.copy(A.pontoDesencape).applyQuaternion(A.objeto.quaternion).add(A.objeto.position).add(V(0, e.decap > 0.5 ? 20 : 18, e.decap > 0.5 ? 0 : -14));

      // testadores: guardados juntos no fundo ou ligados nas duas pontas do cabo
      const ligado = e.testador > 0.5;
      volta.visible = outra.visible = ligado;
      // com o alicate na mão, os testadores saem de cena para não tampar o corte nem o desencape
      TF.visible = RF.visible = ligado || (e.cortador < 0.01 && e.decap < 0.01 && e.alicate < 0.01);
      if (ligado) { naPorta(TF, V(ponteira + 2 - 15, Y + 0.6, 0)); naPorta(RF, V(XR, Y + 0.6, ZR)); }
      else { TF.position.set(95, 13.5, -66); RF.position.set(95, 13.5, -112); }
      // luzes: acendem uma a uma conforme o teste avança
      const acesas = Math.floor(e.teste * 8.99);
      const ordemRemota = FIOS.map((_, i) => slot(i));
      T.leds.forEach((l, i) => l.material.color.set(i < 8 && i < acesas ? 0x6fd16a : 0x3a3d36));
      remoto.leds.forEach((l, i) => {
        if (i === 8) return;
        const fio = ordemRemota.indexOf(i);
        const on = fio < acesas && !(cenario === 'curto' && i === 6);
        l.material.color.set(on ? (fio !== i ? 0xf5c84b : 0x6fd16a) : 0x3a3d36);
      });
    },
    aoPasso: (passo, cen) => {
      cenario = cen;
      for (const [k, el] of Object.entries(rotulos)) el.visible = (passo.rotulos || []).includes(k);
      return { cen };
    },
  });
  cena.definir({ objeto: raiz, congelar: true, sombra: 220 });
  ctrl.definirOrdem = s => { ordemSlots = s; };
  return ctrl;
}

export function paineis(passo, { cen }, cenario, h) {
  const e = passo.estado;
  const etapa = e.teste ? 'testado' : e.crimpa ? 'crimpado' : e.insere ? 'no conector' : e.corte ? 'cortado em 13 mm' : e.alinha ? 'alinhado' : e.fios ? 'desencapado' : 'inteiro';
  const remota = cenario === 'ordem' ? '1 2 6 4 5 3 7 8' : cenario === 'curto' ? '1 2 3 4 5 6 - 8' : '1 2 3 4 5 6 7 8';
  return [
    h.bay(1, 'Cabo', etapa, h.dl([['Capa tirada', e.fios ? (cenario === 'capa' && e.corte ? 'demais' : '3 cm') : 'não'], ['Fios', e.alinha ? (cenario === 'ordem' ? 'alinhados, 3 e 6 trocados' : 'na ordem T568A') : e.fios ? 'trançados' : 'dentro da capa'], ['Fora da capa', e.corte ? (cenario === 'capa' ? '26 mm' : '13 mm') : e.fios ? '30 mm' : '0']])),
    h.bay(2, 'Conector', e.crimpa ? 'crimpado' : e.insere ? 'encaixado' : 'na mesa', h.dl([['Fios na ponta', e.insere ? (cenario === 'curto' ? '7 de 8' : '8 de 8') : '-'], ['Capa dentro', e.insere ? (cenario === 'capa' ? 'não' : 'sim') : '-'], ['Contatos', e.crimpa ? 'baixados' : 'levantados']]), e.insere && cenario !== 'normal' && cenario !== 'ordem' ? 'aviso' : ''),
    h.bay(3, 'Testador', e.teste ? 'resultado' : 'desligado', h.dl([['Principal', e.teste ? '1 2 3 4 5 6 7 8' : '-'], ['Remoto', e.teste ? remota : '-'], ['Luz G', e.teste ? 'apagada, cabo UTP' : '-']]), e.teste && cenario !== 'normal' && cenario !== 'capa' ? 'perigo' : ''),
  ].join('');
}

export function statusDe(passo, _info, cenario) {
  if (!passo.estado.teste) return null;
  if (cenario === 'normal') return ['Cabo bom', 'ok'];
  if (cenario === 'capa') return ['Passa, mas solta', 'aviso'];
  return ['Cabo com defeito', 'perigo'];
}
