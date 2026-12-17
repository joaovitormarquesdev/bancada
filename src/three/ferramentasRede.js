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

// ---------- alicate de crimpar com catraca ----------
// Eixos locais: a cavidade 8P fica na origem e atravessa a cabeça no eixo Z;
// os cabos saem para +X. `fechar(k)`: 0 aberto, 1 fechado até o fim do curso.
export function alicateCrimpar() {
  const g = new THREE.Group(); g.userData.movel = true;
  // cabeça: chapa preta com a cavidade vazada, para ver o conector lá dentro
  const s = new THREE.Shape();
  s.moveTo(-26, -20); s.lineTo(30, -20); s.lineTo(30, 26); s.quadraticCurveTo(30, 30, 26, 30); s.lineTo(-22, 30); s.quadraticCurveTo(-26, 30, -26, 26); s.lineTo(-26, -20);
  const furo = new THREE.Path(); furo.moveTo(-7, -5); furo.lineTo(7, -5); furo.lineTo(7, 6); furo.lineTo(-7, 6); furo.lineTo(-7, -5); s.holes.push(furo);
  const furo6 = new THREE.Path(); furo6.moveTo(12, -3); furo6.lineTo(22, -3); furo6.lineTo(22, 5); furo6.lineTo(12, 5); furo6.lineTo(12, -3); s.holes.push(furo6);
  const geoCab = new THREE.ExtrudeGeometry(s, { depth: 18, bevelEnabled: true, bevelThickness: 0.8, bevelSize: 0.8, bevelSegments: 1 });
  geoCab.translate(0, 0, -9);
  g.add(malha(geoCab, PRETO));
  // matriz de aço dentro da cavidade (paredes) e o punção que desce na crimpagem
  g.add(caixa(14, 0.8, 18, ACO, 0, -5.4, 0, { contorno: false }), caixa(0.8, 11, 18, ACO, -7.4, 0.5, 0, { contorno: false }), caixa(0.8, 11, 18, ACO, 7.4, 0.5, 0, { contorno: false }));
  const puncao = caixa(10, 2.2, 8, 0xc9ccd3, 0, 7.4, -2); puncao.userData.movel = true; g.add(puncao);
  // parafusos e rebites das duas chapas
  for (const [x, y] of [[-20, 24], [20, 24], [-20, -14], [22, -14], [-3, 20]]) for (const z of [9.6, -9.6]) { const p = cil(1.8, 1.2, 0x3a3f4a, x, y, z, 12, { contorno: false }); p.rotation.x = Math.PI / 2; g.add(p); }
  // marcações gravadas na face de entrada (+Z): 8P, 6P e a seta de entrada
  const face = decal(52, 46, 8, (ctx, w, h, k) => {
    ctx.fillStyle = '#cfd3da'; ctx.font = `700 ${4 * k}px Geist Mono, monospace`; ctx.textAlign = 'center';
    ctx.fillText('8P', 26 * k, 40 * k); ctx.fillText('6P', 43 * k, 40 * k);
    ctx.font = `600 ${2.6 * k}px Geist Mono, monospace`; ctx.fillText('RJ45', 26 * k, 8 * k); ctx.fillText('RJ11', 43 * k, 12 * k);
  });
  face.position.set(2, 5, 9.85); g.add(face);
  // lâmina passante na face de saída (-Z): corta rente os fios do conector vazado
  g.add(caixa(16, 1.2, 0.8, 0xe3e5ea, 0, 7.6, -10));
  // pivô: porca sextavada grande
  const P = V(26, -16, 0);
  const porca = cil(5, 3, 0xb9bdc4, P.x, P.y, 10.5, 6); porca.rotation.x = Math.PI / 2; g.add(porca);
  const parafusoP = cil(2.4, 4, 0x8a8f9c, P.x, P.y, 11, 14); parafusoP.rotation.x = Math.PI / 2; g.add(parafusoP);

  // braço fixo (de baixo): aço preto, desencapador serrilhado e cabo azul
  const fixo = new THREE.Group(); fixo.position.copy(P); fixo.rotation.z = -0.1;
  fixo.add(caixa(78, 10, 12, PRETO, 36, -2, 0));
  // guia amarela de plástico, encaixada entre os braços
  const u = new THREE.Shape(); u.moveTo(0, 0); u.lineTo(14, 0); u.lineTo(14, 9); u.lineTo(10, 9); u.lineTo(10, 3); u.lineTo(4, 3); u.lineTo(4, 9); u.lineTo(0, 9); u.lineTo(0, 0);
  const guia = malha(new THREE.ExtrudeGeometry(u, { depth: 10, bevelEnabled: false }), AMARELO); guia.position.set(10, 3, -5); fixo.add(guia);
  // lâmina serrilhada de desencapar
  const lam = new THREE.Group(); lam.position.set(52, 4, 0);
  lam.add(caixa(16, 5, 1.6, 0x2b2f36, 0, 1.5, 0));
  for (let i = 0; i < 6; i++) lam.add(caixa(1.4, 1.6, 1.6, 0x2b2f36, -6.5 + i * 2.6, 4.6, 0, { contorno: false }));
  fixo.add(lam);
  // cabo azul de borracha, com a ponta arredondada
  fixo.add(arred(104, 17, 17, 6, AZUL, 118, -4, 0));
  fixo.add(arred(10, 20, 20, 4, AZUL, 66, -4, 0)); // aba do começo do cabo
  // catraca: roda dentada e a mola por dentro do cabo
  const roda = cil(4, 4, 0x2b2f36, 82, 7, 0, 10); roda.rotation.x = Math.PI / 2; fixo.add(roda);
  const mola = new THREE.Curve(); mola.getPoint = t => V(84 + t * 26, 6 + Math.sin(t * Math.PI * 18) * 1.6, Math.cos(t * Math.PI * 18) * 1.6);
  fixo.add(new THREE.Mesh(new THREE.TubeGeometry(mola, 90, 0.4, 5), new THREE.MeshLambertMaterial({ color: 0x8a8f9c })));
  fixo.add(caixa(30, 2, 3, 0x1c1d22, 100, 8, 0, { contorno: false })); // trilho da catraca
  g.add(fixo);

  // braço móvel (de cima): gira no pivô
  const movel = new THREE.Group(); movel.userData.movel = true; movel.position.copy(P);
  movel.add(caixa(74, 10, 11, PRETO, 34, 8, 0));
  // etiqueta das cores no braço, na ordem T568A
  const cores = decal(44, 7, 10, (ctx, w, h, k) => {
    ctx.fillStyle = '#1f2126'; ctx.fillRect(0, 0, w, h);
    ORDEM_A.forEach(([c1, c2], i) => {
      const x = (1 + i * 5.3) * k;
      ctx.fillStyle = c1; ctx.fillRect(x, 1.2 * k, 4.2 * k, 4.6 * k);
      if (c2) { ctx.fillStyle = c2; ctx.fillRect(x + 1.6 * k, 1.2 * k, 1 * k, 4.6 * k); }
    });
  });
  cores.position.set(38, 8, 5.6); movel.add(cores);
  movel.add(arred(100, 17, 17, 6, AZUL, 112, 10, 0));
  movel.add(arred(10, 20, 20, 4, AZUL, 62, 10, 0));
  g.add(movel);
  movel.userData.y0 = puncao.position.y;
  return {
    objeto: g,
    // ponto da lâmina de desencapar no sistema local, para posicionar o alicate no corte
    lamina: (fixo.updateMatrix(), lam.updateMatrix(), V(0, 6, 0).applyMatrix4(lam.matrix).applyMatrix4(fixo.matrix)),
    fechar(k) { movel.rotation.z = 0.28 * (1 - k) + 0.02; puncao.position.y = movel.userData.y0 - 1.6 * k; },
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
