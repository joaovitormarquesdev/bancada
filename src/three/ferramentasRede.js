// Ferramentas de rede em mm: alicate de crimpar com catraca e testador de cabo (principal e remoto).
// Modelos genéricos, baseados nos tipos mais vendidos, sem marca.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { malha } from './pecas.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PRETO = 0x1f2126, ACO = 0x9aa0aa, AZUL = 0x2f7fd8, AMARELO = 0xf2c230, LARANJA_T = 0xf2a51c;
// ordem T568A, para a etiqueta de cores do alicate
export const ORDEM_A = [['#f2ece2', '#3f9b5a'], ['#3f9b5a'], ['#f2ece2', '#e8862a'], ['#2a59c9'], ['#f2ece2', '#2a59c9'], ['#e8862a'], ['#f2ece2', '#7a4a2a'], ['#7a4a2a']];

function caixa(w, h, d, cor, x, y, z, o) { const g = malha(new THREE.BoxGeometry(w, h, d), cor, o); g.position.set(x, y, z); return g; }
function arred(w, h, d, r, cor, x, y, z, o) { const g = malha(new RoundedBoxGeometry(w, h, d, 3, r), cor, { contorno: false, ...o }); g.position.set(x, y, z); return g; }
function cil(r, h, cor, x, y, z, lados = 16, o) { const g = malha(new THREE.CylinderGeometry(r, r, h, lados), cor, o); g.position.set(x, y, z); return g; }

function decal(w, h, pxmm, desenhar) {
  const c = document.createElement('canvas'); c.width = Math.round(w * pxmm); c.height = Math.round(h * pxmm);
  desenhar(c.getContext('2d'), c.width, c.height, pxmm);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
  return m;
}

// ---------- alicate de crimpar de passagem com catraca ----------
// Eixos locais: a cavidade 8P (RJ45) fica na origem e atravessa a cabeça no eixo Z;
// a face de entrada (etiquetas, peça amarela e furo desencapador) fica em +Z e os cabos saem para +X.
// `fechar(k)`: 0 aberto, 1 fechado até o fim do curso. `abrir(t)`: inverso (`fechar(1 - t)`).
export function alicateCrimpar() {
  const g = new THREE.Group(); g.userData.movel = true;
  const AZUL_ESC = 0x1d5aa6, PRATA = 0xd4d8e0, GRAF = 0x2d323c, AMARELO_ESC = 0xd9a81e;

  // helper para extrusão centrada em Z
  const extrudir = (shape, depth, cor, bevel = 0.8, opts = {}) => {
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: bevel > 1 ? 3 : 1,
      curveSegments: 18,
    });
    geo.translate(0, 0, -depth / 2);
    return malha(geo, cor, opts);
  };

  // --- 1. CABEÇA PRETA ROBUSTA (duas cavidades vazadas: 8P RJ45 e 6P RJ11) ---
  const cab = new THREE.Shape();
  cab.moveTo(-27, -15);
  cab.quadraticCurveTo(-27, -21, -21, -21);
  cab.lineTo(25, -21);
  cab.quadraticCurveTo(30, -21, 30, -15);
  cab.lineTo(30, 22);
  cab.quadraticCurveTo(30, 30, 22, 30);
  cab.lineTo(-19, 30);
  cab.quadraticCurveTo(-27, 30, -27, 22);
  cab.closePath();

  // cavidade 8P (RJ45) centrada em (0, 0), com rebaixo inferior para a trava do conector
  const f8 = new THREE.Path();
  f8.moveTo(-7, -5.5); f8.lineTo(-2.8, -5.5); f8.lineTo(-2.8, -7.6); f8.lineTo(2.8, -7.6);
  f8.lineTo(2.8, -5.5); f8.lineTo(7, -5.5); f8.lineTo(7, 6); f8.lineTo(-7, 6); f8.closePath();
  cab.holes.push(f8);

  // cavidade 6P (RJ11/RJ12) centrada em (16.5, 0.5), com rebaixo para a trava
  const f6 = new THREE.Path();
  f6.moveTo(11.5, -4); f6.lineTo(14.5, -4); f6.lineTo(14.5, -5.6); f6.lineTo(18.5, -5.6);
  f6.lineTo(18.5, -4); f6.lineTo(21.5, -4); f6.lineTo(21.5, 5); f6.lineTo(11.5, 5); f6.closePath();
  cab.holes.push(f6);

  g.add(extrudir(cab, 16.4, PRETO, 0.9));

  // chapas externas laterais (aspecto usinado em camadas do alicate de passagem)
  const chapa = new THREE.Shape();
  chapa.moveTo(-24, -18); chapa.lineTo(26, -18); chapa.lineTo(26, 26); chapa.quadraticCurveTo(26, 28, 24, 28);
  chapa.lineTo(-20, 28); chapa.quadraticCurveTo(-24, 28, -24, 24); chapa.closePath();
  chapa.holes.push(f8, f6);
  for (const zc of [-8.8, 8.8]) {
    const ch = extrudir(chapa, 0.8, 0x252830, 0, { contorno: false });
    ch.position.z = zc;
    g.add(ch);
  }

  // matriz de aço interna das cavidades 8P e 6P
  g.add(
    caixa(14, 0.8, 18.2, ACO, 0, -5.8, 0, { contorno: false }),
    caixa(0.9, 11.6, 18.2, ACO, -7.4, 0.3, 0, { contorno: false }),
    caixa(0.9, 11.6, 18.2, ACO, 7.4, 0.3, 0, { contorno: false }),
    caixa(10, 0.7, 18.2, ACO, 16.5, -4.3, 0, { contorno: false }),
    caixa(0.8, 9.2, 18.2, ACO, 11.2, 0.5, 0, { contorno: false }),
    caixa(0.8, 9.2, 18.2, ACO, 21.8, 0.5, 0, { contorno: false }),
  );

  // punção móvel (8 dentes para RJ45 + 6 dentes para RJ11) + lâmina passante na face -Z
  const puncao = new THREE.Group(); puncao.userData.movel = true;
  puncao.add(caixa(11.4, 2.4, 11, PRATA, 0, 6.8, 0));
  for (let i = 0; i < 8; i++) puncao.add(caixa(0.65, 1.4, 5.4, 0xe3e6ec, -3.5 + i * 1.0, 5.2, -1.5, { contorno: false }));
  puncao.add(caixa(7.6, 2.0, 9.5, PRATA, 16.5, 5.8, 0));
  for (let i = 0; i < 6; i++) puncao.add(caixa(0.6, 1.1, 4.6, 0xe3e6ec, 14.0 + i * 1.0, 4.5, -1.5, { contorno: false }));
  // lâmina passante (corta rente os fios do conector vazado na saída -Z)
  puncao.add(caixa(15.5, 3.2, 0.9, 0xe8ebf0, 0, 6.4, -9.8));
  g.add(puncao);

  // suporte fixo da lâmina passante na face de saída (-Z) com dois parafusos
  g.add(caixa(20, 4.2, 1.4, GRAF, 0, 11.5, -9.8));
  for (const sx of [-7, 7]) {
    const sc = cil(1.4, 1.2, PRATA, sx, 11.5, -10.5, 12, { contorno: false }); sc.rotation.x = Math.PI / 2; g.add(sc);
  }

  // rebites e parafusos Allen nas duas faces da cabeça
  for (const [x, y] of [[-20, 22], [22, 22], [-20, -14], [-13, 14], [9, 22]]) {
    for (const z of [9.5, -9.5]) {
      const p = cil(1.8, 1.2, 0x454b58, x, y, z, 12, { contorno: false }); p.rotation.x = Math.PI / 2; g.add(p);
      const miolo = cil(0.85, 1.4, 0x1a1c22, x, y, z, 6, { contorno: false }); miolo.rotation.x = Math.PI / 2; g.add(miolo);
    }
  }

  // gravações sutis na face de entrada (+Z): 8P, 6P, RJ45, RJ11 e guia compacto T568A/B
  const face = decal(52, 48, 9, (ctx, w, h, k) => {
    ctx.fillStyle = '#d6dae2'; ctx.textAlign = 'center';
    ctx.font = `700 ${3.8 * k}px Geist Mono, monospace`;
    ctx.fillText('8P', 24 * k, 41 * k); ctx.fillText('6P', 40.5 * k, 40 * k);
    ctx.font = `600 ${2.4 * k}px Geist Mono, monospace`;
    ctx.fillText('RJ45', 24 * k, 13 * k); ctx.fillText('RJ11', 40.5 * k, 15 * k);
    // guia T568A gravado no topo da cabeça
    ctx.fillStyle = 'rgba(214,218,226,0.75)';
    ctx.font = `600 ${2.0 * k}px Geist Mono, monospace`;
    ctx.textAlign = 'left'; ctx.fillText('T568A', 8 * k, 7.2 * k);
    ORDEM_A.forEach(([c1, c2], i) => {
      const bx = (18.5 + i * 3.1) * k;
      ctx.fillStyle = c1; ctx.fillRect(bx, 4.6 * k, 2.3 * k, 3.2 * k);
      if (c2) { ctx.fillStyle = c2; ctx.fillRect(bx + 0.75 * k, 4.6 * k, 0.8 * k, 3.2 * k); }
    });
  });
  face.position.set(2, 4.5, 9.45); g.add(face);

  // pivô principal (parafuso/porca sextavada grande nos dois lados)
  const P = V(24, -12, 0);
  for (const s of [1, -1]) {
    const porca = cil(5.0, 2.4, PRATA, P.x, P.y, s * 10.0, 6); porca.rotation.x = Math.PI / 2; g.add(porca);
    const eixo = cil(2.5, 3.2, 0x868c98, P.x, P.y, s * 10.3, 14); eixo.rotation.x = Math.PI / 2; g.add(eixo);
  }

  // --- 2. CORPO FIXO, PEÇA AMARELA E FURO REDONDO DESENCAPADOR ---
  const fixo = new THREE.Group();
  const HX = 43, HY = 0, HR = 3.9; // centro e raio do furo redondo de desencapar (cabo UTP tem raio 3 mm)
  const pontoDesencape = V(HX, HY, 0);

  // garganta de aço preto ligando a cabeça ao braço inferior, atravessada pelo furo redondo
  const garg = new THREE.Shape();
  garg.moveTo(26, -16); garg.lineTo(57, -15.5); garg.lineTo(57, 9.5);
  garg.quadraticCurveTo(57, 11.5, 53, 11.5); garg.lineTo(31, 11.5);
  garg.quadraticCurveTo(26, 11.5, 26, 7); garg.closePath();
  const furoAco = new THREE.Path(); furoAco.absarc(HX, HY, HR, 0, Math.PI * 2, true);
  garg.holes.push(furoAco);
  fixo.add(extrudir(garg, 10, PRETO, 0.4));

  // peça/bloco amarelo destacado nas duas laterais + ponte superior, emoldurando o furo redondo
  const blocoAm = new THREE.Shape();
  blocoAm.moveTo(30, -12);
  blocoAm.lineTo(55, -11.5);
  blocoAm.quadraticCurveTo(57, -11.5, 57, -8.5);
  blocoAm.lineTo(57, 8.5);
  blocoAm.quadraticCurveTo(57, 12.2, 52, 12.2);
  blocoAm.lineTo(33, 12.2);
  blocoAm.quadraticCurveTo(29.5, 12.2, 29.5, 8.5);
  blocoAm.lineTo(29.5, -9);
  blocoAm.quadraticCurveTo(29.5, -12, 30, -12);
  blocoAm.closePath();
  const furoAm = new THREE.Path(); furoAm.absarc(HX, HY, HR + 0.35, 0, Math.PI * 2, true);
  blocoAm.holes.push(furoAm);
  for (const s of [1, -1]) {
    const faceAm = extrudir(blocoAm, 2.8, AMARELO, 0.5);
    faceAm.position.z = s * 6.5;
    fixo.add(faceAm);
    // parafusos de fixação da peça amarela
    for (const [sx, sy] of [[34, 7.5], [52, -7.2]]) {
      const sc = cil(1.35, 1.0, 0x3a3f4a, sx, sy, s * 8.2, 10, { contorno: false }); sc.rotation.x = Math.PI / 2; fixo.add(sc);
    }
  }
  // ponte superior amarela e trava amarela de proteção na base da peça
  fixo.add(arred(24, 3.0, 15.6, 1.0, AMARELO, 43.2, 11.8, 0));
  fixo.add(arred(9.5, 6.2, 15.8, 1.2, AMARELO_ESC, 34.5, -13.5, 0)); // trava lateral amarela
  // sede metálica semicircular inferior dentro do furo redondo (apoio do cabo)
  fixo.add(caixa(5.6, 1.0, 7.2, ACO, HX, HY - 3.6, 0, { contorno: false }));

  // lâmina metálica interna visível dentro do furo redondo (desce levemente ao fechar)
  const laminaFuro = new THREE.Group(); laminaFuro.userData.movel = true;
  laminaFuro.position.set(HX, HY + 3.7, 0);
  laminaFuro.add(caixa(5.4, 2.0, 1.4, 0xe8ecf2, 0, 0.3, 0));
  laminaFuro.add(caixa(4.8, 0.7, 0.6, 0xffffff, 0, -0.7, 0, { contorno: false })); // fio de corte brilhante
  fixo.add(laminaFuro);

  // --- 3. BRAÇO FIXO INFERIOR + LÂMINA RETA DE CORTE ---
  const brFixo = new THREE.Shape();
  brFixo.moveTo(50, -16); brFixo.lineTo(98, -21); brFixo.lineTo(98, -11);
  brFixo.lineTo(54, -8); brFixo.closePath();
  fixo.add(extrudir(brFixo, 10.6, PRETO, 0.4));

  // lâmina reta de corte entre os braços (atrás da peça amarela)
  const CX = 66, CY = -1.8;
  const pontoCorte = V(CX, CY, 0);
  fixo.add(caixa(18, 6.5, 5.2, GRAF, CX, -6.8, 0));
  fixo.add(caixa(16.5, 4.6, 1.5, PRATA, CX, -3.6, 0)); // lâmina metálica reta
  fixo.add(caixa(16.5, 0.7, 0.6, 0xf2f4f8, CX, -1.4, 0, { contorno: false })); // fio polido
  for (const sx of [CX - 5.2, CX + 5.2]) {
    for (const sz of [2.9, -2.9]) {
      const p = cil(1.1, 0.8, PRATA, sx, -6.8, sz, 10, { contorno: false }); p.rotation.x = Math.PI / 2; fixo.add(p);
    }
  }

  // catraca: lingueta (pawl), pino e alavanca de destravamento rápido no braço fixo
  const pinoCat = cil(2.2, 12.2, PRATA, 81, -13, 0, 12); pinoCat.rotation.x = Math.PI / 2; fixo.add(pinoCat);
  fixo.add(caixa(10, 3.6, 5.5, 0x3b404c, 84, -10.5, 0));
  fixo.add(arred(7, 4.5, 6.5, 1.2, 0x4b5160, 82, -19.5, 0)); // gatilho de destrave

  // mola helicoidal visível entre os braços (comprime ao fechar)
  const molaCurva = new THREE.Curve();
  molaCurva.getPoint = t => V(Math.cos(t * Math.PI * 18) * 2.3, t * 34, Math.sin(t * Math.PI * 18) * 2.3);
  const mola = new THREE.Mesh(
    new THREE.TubeGeometry(molaCurva, 96, 0.5, 6),
    new THREE.MeshLambertMaterial({ color: 0xa6acb8 }),
  );
  mola.position.set(92, -13, 0);
  mola.rotation.z = -0.08;
  mola.userData.movel = true;
  fixo.add(mola);

  // cabo azul emborrachado ergonômico inferior (com aba de apoio para os dedos e ranhuras)
  const caboInf = new THREE.Shape();
  caboInf.moveTo(86, -12);
  caboInf.lineTo(132, -16.5);
  caboInf.quadraticCurveTo(164, -20.5, 184, -25.5);
  caboInf.quadraticCurveTo(191, -28, 189, -35.5);
  caboInf.quadraticCurveTo(186, -42, 177, -41);
  caboInf.quadraticCurveTo(148, -36.5, 118, -31.5);
  caboInf.quadraticCurveTo(100, -29.5, 92, -33.5); // aba ergonômica de proteção dos dedos
  caboInf.quadraticCurveTo(85, -35, 84, -28);
  caboInf.lineTo(84, -15);
  caboInf.quadraticCurveTo(84, -12, 86, -12);
  caboInf.closePath();
  fixo.add(extrudir(caboInf, 12.2, AZUL, 2.2, { contorno: false }));
  // painel lateral azul escuro + ranhuras de aderência no cabo inferior
  for (const s of [1, -1]) {
    for (let i = 0; i < 6; i++) {
      const gx = 104 + i * 12.5, gy = -24.5 - i * 1.9;
      const rib = arred(3.4, 11.5, 1.4, 0.6, AZUL_ESC, gx, gy, s * 8.1, { contorno: false });
      rib.rotation.z = -0.22;
      fixo.add(rib);
    }
  }
  g.add(fixo);

  // --- 4. BRAÇO MÓVEL SUPERIOR, CATRACA SERRILHADA E CABO AZUL ERGONÔMICO ---
  const movel = new THREE.Group(); movel.userData.movel = true; movel.position.copy(P);

  // braço de aço preto contornando por cima da peça amarela e descendo no batente de corte
  const brMov = new THREE.Shape();
  brMov.moveTo(-2, 4);
  brMov.lineTo(8, 25.5);
  brMov.lineTo(35, 25.5);
  brMov.lineTo(36, 12.5);
  brMov.lineTo(50, 12.5); // batente que encontra a lâmina reta de corte
  brMov.lineTo(54, 24);
  brMov.lineTo(76, 28);
  brMov.lineTo(74, 36.5);
  brMov.lineTo(32, 34);
  brMov.lineTo(2, 33);
  brMov.lineTo(-4, 14);
  brMov.closePath();
  movel.add(extrudir(brMov, 10.2, PRETO, 0.4));

  // pequeno batente interno de corte na mandíbula superior (contra-lâmina)
  movel.add(caixa(15, 2.2, 3.2, ACO, 42, 12.2, 0, { contorno: false }));

  // arco da catraca serrilhada preso ao braço móvel (gira centrado no pivô P)
  const cat = new THREE.Shape();
  cat.moveTo(57, 25); cat.lineTo(63, 25);
  cat.quadraticCurveTo(65, 10, 62, -4);
  cat.lineTo(56, -4);
  cat.quadraticCurveTo(58, 10, 57, 25);
  cat.closePath();
  movel.add(extrudir(cat, 4.2, 0x343944, 0.15));
  // dentes da catraca serrilhada
  for (let i = 0; i < 6; i++) {
    const dente = caixa(2.4, 2.0, 4.0, 0x4c5260, 56.2 + Math.sin(i * 0.3) * 0.6, -1 + i * 3.4, 0, { contorno: false });
    dente.rotation.z = -0.35;
    movel.add(dente);
  }

  // etiqueta de cores T568A no braço superior
  const cores = decal(34, 5.5, 10, (ctx, w, h, k) => {
    ctx.fillStyle = '#1f2126'; ctx.fillRect(0, 0, w, h);
    ORDEM_A.forEach(([c1, c2], i) => {
      const x = (1 + i * 4.1) * k;
      ctx.fillStyle = c1; ctx.fillRect(x, 0.9 * k, 3.2 * k, 3.7 * k);
      if (c2) { ctx.fillStyle = c2; ctx.fillRect(x + 1.15 * k, 0.9 * k, 0.9 * k, 3.7 * k); }
    });
  });
  cores.position.set(24, 29.5, 5.6); movel.add(cores);

  // cabo azul emborrachado ergonômico superior (com aba de apoio e ranhuras)
  const caboSup = new THREE.Shape();
  caboSup.moveTo(64, 26);
  caboSup.lineTo(110, 29);
  caboSup.quadraticCurveTo(142, 32, 160, 36.5);
  caboSup.quadraticCurveTo(168, 39, 166, 46.5);
  caboSup.quadraticCurveTo(163, 52.5, 154, 51.5);
  caboSup.quadraticCurveTo(124, 48, 94, 43.5);
  caboSup.quadraticCurveTo(78, 41.5, 70, 46); // aba ergonômica superior
  caboSup.quadraticCurveTo(63, 47.5, 62, 41);
  caboSup.lineTo(62, 29);
  caboSup.quadraticCurveTo(62, 26, 64, 26);
  caboSup.closePath();
  movel.add(extrudir(caboSup, 12.2, AZUL, 2.2, { contorno: false }));
  for (const s of [1, -1]) {
    for (let i = 0; i < 6; i++) {
      const gx = 82 + i * 12.5, gy = 37 + i * 1.65;
      const rib = arred(3.4, 11.5, 1.4, 0.6, AZUL_ESC, gx, gy, s * 8.1, { contorno: false });
      rib.rotation.z = 0.2;
      movel.add(rib);
    }
  }
  g.add(movel);

  const pontoCrimpar = V(0, 0, 0);
  const yPuncao0 = puncao.position.y;
  const yLamFuro0 = laminaFuro.position.y;

  function fechar(k) {
    const c = Math.max(0, Math.min(1, k));
    movel.rotation.z = 0.25 * (1 - c);
    puncao.position.y = yPuncao0 - 2.0 * c;
    laminaFuro.position.y = yLamFuro0 - 1.35 * c;
    mola.scale.y = 1.1 - 0.32 * c;
  }
  fechar(0.25);

  return {
    objeto: g,
    pontoCrimpar,
    pontoDesencape,
    pontoCorte,
    // alias mantido para compatibilidade
    lamina: pontoCorte.clone(),
    fechar,
    abrir(t) { fechar(1 - t); },
  };
}

// ---------- testador de cabo ----------
// Eixos locais: frente para +Z, portas no topo (+Y). `principal`: corpo largo com RJ45 e RJ11; senão, o remoto estreito.
export function testadorCabo(principal) {
  const g = new THREE.Group(); g.userData.movel = true;
  const W = principal ? 62 : 30, H = 102, D = 27;
  g.add(arred(W, H, D, 4, LARANJA_T, 0, 0, 0));
  // painel preto da frente, com os textos e a régua de luzes
  const pw = W - 8, ph = H - 26;
  // posições em mm a partir do canto de cima, à esquerda, do painel
  const L = principal ? { y0: 26, dy: 5.6, num: 40, led: 45, col: 34 } : { y0: 16, dy: 6.2, num: 9, led: 14, col: 5 };
  const painel = decal(pw, ph, 9, (ctx, w, h, k) => {
    ctx.fillStyle = '#1c1d22'; ctx.beginPath(); ctx.roundRect(0, 0, w, h, 3 * k); ctx.fill();
    ctx.fillStyle = '#f5f1e6'; ctx.strokeStyle = '#f5f1e6'; ctx.lineWidth = 0.5 * k;
    const txt = (s2, x, y, tam, peso = 600, al = 'center', fam = 'Geist Mono, monospace') => { ctx.font = `${peso} ${tam * k}px ${fam}`; ctx.textAlign = al; ctx.fillText(s2, x * k, y * k); };
    if (principal) {
      txt('TESTADOR DE', 3, 7, 3.6, 700, 'left', 'Geist, sans-serif'); txt('CABO DE REDE', 3, 11.5, 3.6, 700, 'left', 'Geist, sans-serif');
      txt('RJ45+RJ11', 42, 17, 2.3); txt('PRINCIPAL', 42, 20.4, 2.3);
      txt('OFF  ON  S', 3, 62, 2.4, 600, 'left');
      ctx.beginPath(); ctx.arc(9 * k, 32 * k, 1.4 * k, 0, 7); ctx.fill();
      for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4; ctx.beginPath(); ctx.moveTo((9 + Math.cos(t) * 2.4) * k, (32 + Math.sin(t) * 2.4) * k); ctx.lineTo((9 + Math.cos(t) * 3.6) * k, (32 + Math.sin(t) * 3.6) * k); ctx.stroke(); }
    } else { txt('RJ45+RJ11', w / k / 2, 6, 2.3); txt('REMOTO', w / k / 2, 9.5, 2.3); }
    ['1', '2', '3', '4', '5', '6', '7', '8', 'G'].forEach((n, i) => txt(n, L.num, L.y0 + i * L.dy + 0.9, 2.6, 600, 'right'));
    const yf = L.y0 + 8 * L.dy;
    ctx.beginPath(); ctx.moveTo((L.col + 2) * k, (L.y0 - 2) * k); ctx.lineTo(L.col * k, (L.y0 - 2) * k); ctx.lineTo(L.col * k, (yf + 2) * k); ctx.lineTo((L.col + 2) * k, (yf + 2) * k); ctx.stroke();
  });
  painel.position.set(0, 4, D / 2 + 0.05); g.add(painel);
  // luzes 1 a 8 e G, numa coluna
  const leds = [];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.6, 0.8), new THREE.MeshBasicMaterial({ color: 0x3a3d36 }));
    m.position.set(-pw / 2 + L.led, 4 + ph / 2 - (L.y0 + i * L.dy), D / 2 + 0.3);
    g.add(m); leds.push(m);
  }
  // chave liga/desliga deslizante e a marca da tampa de pilhas
  if (principal) {
    g.add(caixa(4, 6, 1.6, 0xe8862a, -pw / 2 + 9, 4 + ph / 2 - 67, D / 2 + 0.6, { contorno: false }));
    g.add(arred(10, 6, 2, 2.5, 0x2b2f36, 0, -H / 2 + 7, D / 2, {}));
  }
  // portas no topo: RJ45 (e RJ11 no principal), com a blindagem de metal
  const portas = [];
  const porta = (x, larg) => {
    g.add(caixa(larg + 2, 1, 10, 0xb9bdc4, x, H / 2 + 0.2, 0, { contorno: false }));
    g.add(caixa(larg, 1.2, 8, 0x16171b, x, H / 2 + 0.5, 0, { contorno: false }));
    portas.push(V(x, H / 2, 0));
  };
  porta(principal ? -12 : 0, 13);
  if (principal) porta(13, 9);
  // trilho lateral onde o remoto encaixa para guardar
  if (principal) g.add(caixa(1.5, H - 20, 6, 0xd08a12, W / 2 + 0.4, 0, 0, { contorno: false }));
  return { objeto: g, leds, porta: portas[0], H, W, D };
}
