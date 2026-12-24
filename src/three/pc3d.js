// Peças do PC em milímetros. A placa-mãe é um grupo próprio: começa deitada na bancada e depois vai para o gabinete.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const Z = -70; // face da placa-mãe dentro do gabinete
// posição na placa: bx a partir da traseira, by a partir de baixo, dz para fora
export const L = (bx, by, dz = 0) => V(bx - 122, by - 152.5, dz);
export const CASA = V(-85, 280.5, Z);
export const W = (bx, by, dz = 0) => L(bx, by, dz).add(CASA);
export const SOQ = [112, 222], RAM = [172, 181, 190, 199], M2 = [74, 146], PCIE = 112;
export const FUROS = [[8, 298], [165, 298], [236, 298], [8, 140], [165, 140], [236, 140], [8, 10], [165, 10], [236, 10]];
export const X_TRAS = -214;

export function criarPc() {
  const geos = [], mats = [], texs = [], raiz = new THREE.Group();
  const G = g => (geos.push(g), g), M = m => (mats.push(m), m);
  const cor = (c, o = {}) => M(new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.1, ...o }));
  const luz = c => M(new THREE.MeshBasicMaterial({ color: c }));
  const linha = M(new THREE.LineBasicMaterial({ color: 0x23263a, transparent: true, opacity: 0.45 }));
  const m = {
    gab: cor(0xdfe2e8, { roughness: 0.42 }), gabIn: cor(0xb4bac6), aco: cor(0x9ba3b2, { metalness: 0.6, roughness: 0.4 }), prata: cor(0xd5dae3, { metalness: 0.75, roughness: 0.3 }), latao: cor(0xd9a53a, { metalness: 0.7, roughness: 0.35 }),
    cobre: cor(0xcf7a3e, { metalness: 0.7, roughness: 0.35 }), ouro: cor(0xe8b93c, { metalness: 0.6, roughness: 0.35 }), preto: cor(0x23262f), grafite: cor(0x3d4350), slot: cor(0x2b303c), claro: cor(0xe6e9ef), borracha: cor(0x2b2e36, { roughness: 0.95 }),
    pcb: cor(0x26346b), azul: cor(0x2f6bd0), verm: cor(0xcf3f35), verde: cor(0x2f9e55), amar: cor(0xe9b72c), laranja: cor(0xe8792a), roxo: cor(0x6a55c9), pasta: cor(0xaeb3bb, { roughness: 0.35, metalness: 0.3 }), branco: cor(0xffffff),
    madeira: cor(0xb98c58, { roughness: 0.85 }), manta: cor(0x2c5d7c, { roughness: 0.95 }), papelao: cor(0xb98f5e, { roughness: 0.95 }), vidro: M(new THREE.MeshPhysicalMaterial({ color: 0x9fb3c8, transparent: true, opacity: 0.28, roughness: 0.08 })),
    pelicula: M(new THREE.MeshStandardMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0.6, side: THREE.DoubleSide })), ledOff: cor(0x596173), led: luz(0x44d27a), rgb: luz(0x58b6ff), rgb2: luz(0xb58cff),
  };
  const box = (pai, w, h, d, mat, x = 0, y = 0, z = 0, { r = 0, borda = false } = {}) => {
    const g = G(r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d)), o = new THREE.Mesh(g, mat);
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (borda) o.add(new THREE.LineSegments(G(new THREE.EdgesGeometry(g, 25)), linha)); pai.add(o); return o;
  };
  const cil = (pai, r, h, mat, x = 0, y = 0, z = 0, eixo = 'z', lados = 16, r2 = r) => {
    const o = new THREE.Mesh(G(new THREE.CylinderGeometry(r, r2, h, lados)), mat); if (eixo === 'z') o.rotation.x = Math.PI / 2; else if (eixo === 'x') o.rotation.z = Math.PI / 2;
    o.position.set(x, y, z); o.castShadow = true; pai.add(o); return o;
  };
  const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texs.push(t); return t; };
  const placaTxt = (pai, w, h, f, x, y, z, basico) => { const t = tela(Math.round(w * 6), Math.round(h * 6), f), o = new THREE.Mesh(G(new THREE.PlaneGeometry(w, h)), M(basico ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }))); o.position.set(x, y, z); pai.add(o); return o; };
  // parafuso com fenda Phillips, cabeça virada para +z
  const parafuso = (pai, x, y, z, r = 3.6, mat = m.prata) => { const g = new THREE.Group(); cil(g, r, 2.6, mat, 0, 0, 1.3); box(g, r * 1.3, r * 0.32, 0.5, m.preto, 0, 0, 2.6); box(g, r * 0.32, r * 1.3, 0.5, m.preto, 0, 0, 2.6); g.position.set(x, y, z); pai.add(g); return g; };
  const fans = [], rgbs = [];
  // moldura com furo redondo, sete pás curvas, etiqueta no miolo e quatro parafusos
  function ventoinha(pai, tam, esp, x, y, z, ry = 0, rx = 0, cores = m.rgb) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(rx, ry, 0); pai.add(g); const q = tam / 2, a = q * 0.93, c = q * 0.14;
    const quadro = new THREE.Shape(); quadro.moveTo(-q + c, -q); quadro.lineTo(q - c, -q); quadro.quadraticCurveTo(q, -q, q, -q + c); quadro.lineTo(q, q - c); quadro.quadraticCurveTo(q, q, q - c, q); quadro.lineTo(-q + c, q); quadro.quadraticCurveTo(-q, q, -q, q - c); quadro.lineTo(-q, -q + c); quadro.quadraticCurveTo(-q, -q, -q + c, -q);
    const furo = new THREE.Path(); furo.absarc(0, 0, a, 0, Math.PI * 2, true); quadro.holes.push(furo);
    const geoQ = G(new THREE.ExtrudeGeometry(quadro, { depth: esp, bevelEnabled: false, curveSegments: 36 })), corpo = new THREE.Mesh(geoQ, m.grafite); corpo.position.z = -esp / 2; corpo.castShadow = corpo.receiveShadow = true; g.add(corpo);
    const aro = new THREE.Mesh(G(new THREE.TorusGeometry(a * 0.985, tam * 0.017, 8, 48)), m.ledOff); aro.position.z = esp / 2; g.add(aro); rgbs.push([aro, cores]);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (const l of [1, -1]) { box(g, tam * 0.13, tam * 0.13, 1.4, m.borracha, sx * q * 0.86, sy * q * 0.86, l * esp / 2, { r: 0.6 }); cil(g, tam * 0.022, 1, m.prata, sx * q * 0.86, sy * q * 0.86, l * (esp / 2 + 0.9)); }
    for (let i = 0; i < 4; i++) { const b = box(g, a * 0.76, tam * 0.028, 2, m.grafite, 0, 0, -esp / 2 + 1), t = i * Math.PI / 2 + 0.5; b.position.set(Math.cos(t) * a * 0.62, Math.sin(t) * a * 0.62, -esp / 2 + 1); b.rotation.z = t; }
    cil(g, q * 0.27, 2, m.grafite, 0, 0, -esp / 2 + 1.2);
    const rot = new THREE.Group(); cil(rot, q * 0.28, esp * 0.72, m.preto, 0, 0, 0, 'z', 28); cil(rot, q * 0.2, 0.6, m.prata, 0, 0, esp * 0.37, 'z', 28); cil(rot, q * 0.13, 0.7, m.azul, 0, 0, esp * 0.38, 'z', 28);
    const pa = new THREE.Shape(), r0 = q * 0.25, r1 = q * 0.88; pa.moveTo(r0, -q * 0.1); pa.quadraticCurveTo(q * 0.55, -q * 0.3, r1 * 0.97, -q * 0.12); pa.quadraticCurveTo(r1 * 1.03, q * 0.14, r1 * 0.86, q * 0.42); pa.quadraticCurveTo(q * 0.55, q * 0.2, r0, q * 0.14);
    const geoP = G(new THREE.ExtrudeGeometry(pa, { depth: 1.2, bevelEnabled: false, curveSegments: 8 }));
    for (let i = 0; i < 7; i++) { const eixo = new THREE.Group(), p = new THREE.Mesh(geoP, m.claro); p.rotation.x = 0.42; p.castShadow = true; eixo.rotation.z = i / 7 * Math.PI * 2; eixo.add(p); rot.add(eixo); }
    g.add(rot); fans.push(rot); return g;
  }
  // chapa perfurada: textura com furos transparentes, repetida na medida
  const furada = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.globalCompositeOperation = 'destination-out'; for (const [a, b] of [[16, 16], [48, 48], [-16, 48], [80, 16], [16, 80], [48, -16]]) { x.beginPath(); x.arc(a, b, 15, 0, 7); x.fill(); }
    return (pai, w, h, corM, px, py, pz, ry = 0, rx = 0, passo = 8) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / passo, h / passo); t.anisotropy = 8; texs.push(t); const o = new THREE.Mesh(G(new THREE.PlaneGeometry(w, h)), M(new THREE.MeshStandardMaterial({ color: corM, map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.35 }))); o.position.set(px, py, pz); o.rotation.set(rx, ry, 0); pai.add(o); return o; };
  })();

  /* ---------- bancada ---------- */
  box(raiz, 1900, 30, 760, m.madeira, 60, -29, 20, { borda: true });
  box(raiz, 560, 3, 470, m.manta, 545, -12, 60, { r: 1.5 });
  for (let i = 1; i < 9; i++) box(raiz, 556, 0.4, 0.8, m.gabIn, 545, -10.2, -175 + i * 52);
  const caixaPlaca = box(raiz, 282, 26, 338, m.papelao, 470, 3, 50, { borda: true });
  // monitor
  const mon = new THREE.Group(); mon.position.set(-560, -14, -60); mon.rotation.y = 0.32; raiz.add(mon);
  box(mon, 190, 8, 130, m.gab, 0, 4, 0, { r: 3 }); box(mon, 34, 130, 20, m.gab, 0, 70, -24); box(mon, 470, 280, 18, m.grafite, 0, 262, 0, { r: 5 });
  const post = (x, w, h) => { x.fillStyle = '#10204a'; x.fillRect(0, 0, w, h); x.fillStyle = '#f5c84b'; x.fillRect(0, 0, w, 120); x.fillStyle = '#10204a'; x.font = '800 74px sans-serif'; x.fillText('BANCADA B760', 60, 84); x.font = '600 62px monospace'; [['CPU', '14 núcleos, 34 °C'], ['Memória', '16 GB, dual channel'], ['M.2', 'NVMe 1 TB'], ['PCIe x16', 'placa de vídeo OK'], ['CPU_FAN', '980 RPM']].forEach(([a, b], i) => { x.fillStyle = '#9fc3ff'; x.fillText(a, 60, 260 + i * 128); x.fillStyle = '#fff'; x.fillText(b, 520, 260 + i * 128); }); x.fillStyle = '#7ee787'; x.fillText('Tudo certo. Entrando no sistema...', 60, 980); };
  const telas = {};
  for (const [k, f] of Object.entries({
    off: (x, w, h) => { x.fillStyle = '#0d1018'; x.fillRect(0, 0, w, h); },
    sinal: (x, w, h) => { x.fillStyle = '#0d1018'; x.fillRect(0, 0, w, h); x.fillStyle = '#23407c'; x.fillRect(w / 2 - 380, h / 2 - 110, 760, 220); x.fillStyle = '#fff'; x.font = '700 84px sans-serif'; x.textAlign = 'center'; x.fillText('Sem sinal HDMI', w / 2, h / 2 + 30); },
    post,
    calor: (x, w, h) => { x.fillStyle = '#5a1410'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '800 92px sans-serif'; x.fillText('CPU acima do limite', 80, 220); x.font = '800 250px sans-serif'; x.fillText('100 °C', 80, 560); x.font = '600 66px sans-serif'; x.fillText('CPU_FAN: 0 RPM', 80, 740); x.fillText('Desligando em 5 segundos', 80, 860); },
    ram: (x, w, h) => { post(x, w, h); x.fillStyle = '#10204a'; x.fillRect(500, 320, 1100, 90); x.fillStyle = '#ffb4a8'; x.font = '600 62px monospace'; x.fillText('8 GB, um canal', 520, 388); },
  })) telas[k] = M(new THREE.MeshBasicMaterial({ map: tela(1650, 1050, f) }));
  const visor = new THREE.Mesh(G(new THREE.PlaneGeometry(450, 260)), telas.off); visor.position.set(0, 262, 9.6); mon.add(visor);

  /* ---------- gabinete: traseira à esquerda, frente à direita ---------- */
  const gab = new THREE.Group(); raiz.add(gab);
  box(gab, 440, 8, 214, m.gab, 0, 4, 2, { r: 2.5, borda: true }); furada(gab, 150, 150, 0x3d4350, -140, -0.4, 0, 0, Math.PI / 2);
  // teto: moldura fixa e uma tampa com filtro que sai
  box(gab, 82, 8, 214, m.gab, 179, 456, 2, { r: 2.5 }); box(gab, 14, 8, 214, m.gab, -213, 456, 2); for (const z of [-98, 104]) box(gab, 350, 8, 10, m.gab, -33, 456, z);
  const teto = new THREE.Group(); raiz.add(teto); for (const [w, d, x, z] of [[342, 14, -34, -85], [342, 14, -34, 91], [14, 162, -198, 3], [14, 162, 130, 3], [6, 162, -34, 3]]) box(teto, w, 5, d, m.gab, x, 460, z, { r: 1.5 }); furada(teto, 316, 162, 0xaeb6c4, -34, 460.5, 3, 0, -Math.PI / 2, 6); for (const [x, z] of [[-190, -80], [122, -80], [-190, 86], [122, 86]]) cil(teto, 5, 3, m.preto, x, 456.5, z, 'y'); box(teto, 26, 4, 8, m.azul, -34, 462, 102, { r: 1 });
  box(gab, 428, 446, 5, m.gab, 0, 230, -102, { borda: true });
  // bandeja com recortes de borracha e a tampa da fonte
  box(gab, 428, 440, 3, m.gabIn, 0, 230, -82);
  // passa-fios de borracha com as abas cortadas, vincos da chapa e alças para abraçadeira
  const passaFio = (w, h, x, y) => { box(gab, w + 7, h + 7, 4, m.gab, x, y, -80.6, { r: 2 }); box(gab, w, h, 5, m.borracha, x, y, -79.8, { r: 2 }); const deitado = w > h, n = Math.round((deitado ? w : h) / 9); box(gab, deitado ? w - 6 : 1.2, deitado ? 1.2 : h - 6, 5.6, m.preto, x, y, -79.6); for (let i = 1; i < n; i++) { const d = -((deitado ? w : h) / 2) + i * (deitado ? w : h) / n; box(gab, deitado ? 0.8 : w - 5, deitado ? h - 5 : 0.8, 5.4, m.preto, x + (deitado ? d : 0), y + (deitado ? 0 : d), -79.6); } };
  passaFio(26, 64, 62, 370); passaFio(26, 64, 62, 262); passaFio(40, 12, -165, 444); passaFio(64, 10, -10, 121);
  for (const [w, h, x, y] of [[3, 250, 92, 316], [3, 250, 34, 316], [86, 3, 150, 200], [86, 3, 150, 430]]) box(gab, w, h, 2, m.gabIn, x, y, -80, { r: 0.9 });
  for (const [x, y] of [[84, 402], [84, 340], [84, 294], [84, 232], [-120, 446], [40, 446]]) { box(gab, 9, 2.4, 6, m.gab, x, y, -78, { r: 1 }); box(gab, 5, 3, 3, m.preto, x, y, -79.6); }
  // suporte de SSD de 2,5 polegadas, com um disco preso
  { const s = new THREE.Group(); s.position.set(134, 316, -78); gab.add(s); box(s, 78, 108, 3, m.gab, 0, 0, 0, { r: 1.4, borda: true }); box(s, 70, 100, 7, m.grafite, 0, 0, 5, { r: 1.6, borda: true }); placaTxt(s, 54, 40, (x, w, h) => { x.fillStyle = '#23262f'; x.fillRect(0, 0, w, h); x.fillStyle = '#58b6ff'; x.fillRect(0, 0, 16, h); x.fillStyle = '#fff'; x.font = '800 62px sans-serif'; x.fillText('SSD', 40, 90); x.font = '600 40px sans-serif'; x.fillText('SATA 2,5"', 40, 160); }, 0, 14, 8.7); for (const [x, y] of [[-34, 50], [34, 50], [-34, -50], [34, -50]]) parafuso(s, x, y, 1.6, 2.6); }
  box(gab, 428, 4, 196, m.gab, 0, 112, 0, { r: 1.5, borda: true }); box(gab, 428, 10, 4, m.gab, 0, 106, 98, { r: 1.5 }); for (let i = 0; i < 13; i++) for (let k = 0; k < 8; k++) if ((i + k) % 2) box(gab, 9, 0.6, 4, m.grafite, 20 + i * 13, 114.1, -34 + k * 15);
  box(gab, 150, 26, 0.8, m.preto, -120, 98, 96); for (const [x, z] of [[-200, 84], [200, 84], [200, -70]]) { const p = parafuso(gab, x, 113.8, z, 3); p.rotation.x = -Math.PI / 2; }
  box(gab, 5, 104, 190, m.gabIn, 0, 58, 0);
  for (const [x, z] of [[-185, -80], [185, -80], [-185, 84], [185, 84]]) { cil(gab, 17, 10, m.grafite, x, -5, z, 'y', 28); cil(gab, 14, 4, m.borracha, x, -12, z, 'y', 28); }
  // traseira com vãos: painel de conectores, 7 espelhos PCI, exaustor e fonte
  const T = X_TRAS, fundo = (h, d, y, z) => box(gab, 4, h, d, m.gab, T, y, z);
  fundo(22, 208, 441, 1); fundo(166, 6, 345, -98); fundo(166, 5, 345, -21); fundo(24, 208, 250, 1); fundo(140, 24, 180, -90); fundo(140, 62, 180, 73); fundo(14, 208, 106, 1); fundo(90, 24, 55, -90); fundo(90, 24, 55, 92);
  const espelhosPci = []; for (let i = 0; i < 6; i++) { const e = new THREE.Group(); box(e, 2.4, 17, 112, m.aco, 0, 0, 0); for (let k = 0; k < 7; k++) box(e, 3, 5, 8, m.grafite, 0, 0, -42 + k * 14); { const f = parafuso(e, -1.5, 4, 58, 3.2); f.rotation.y = -Math.PI / 2; } e.position.set(T, 230 - i * 20.3, -20); gab.add(e); espelhosPci.push(e); }
  furada(gab, 122, 126, 0x9ba3b2, T - 2.4, 346, 42, -Math.PI / 2, 0, 7); for (const y of [294, 398]) for (const z of [-10, 94]) { const f = parafuso(gab, T - 2, y, z, 3.4); f.rotation.y = -Math.PI / 2; }
  ventoinha(gab, 118, 24, T + 15, 346, 42, -Math.PI / 2);
  // frente: duas ventoinhas e botões em cima
  // frente vazada: moldura e tela, com as ventoinhas aparecendo
  for (const [h, d, y, z] of [[20, 208, 14, 1], [20, 208, 446, 1], [420, 14, 230, -96], [420, 14, 230, 98], [8, 186, 252, 1], [70, 186, 80, 1]]) box(gab, 6, h, d, m.gab, 217, y, z, { r: 1.5 }); furada(gab, 184, 332, 0xe2e5ea, 221, 278, 1, Math.PI / 2, 0, 6); for (const y of [186, 318]) ventoinha(gab, 126, 24, 199, y, 8, -Math.PI / 2, 0, m.rgb2);
  const botao = cil(gab, 9, 5, m.aco, 180, 462, 60, 'y'); const aroBotao = new THREE.Mesh(G(new THREE.TorusGeometry(10, 1.4, 8, 28)), m.ledOff); aroBotao.rotation.x = Math.PI / 2; aroBotao.position.set(180, 461, 60); gab.add(aroBotao);
  box(gab, 16, 2, 7, m.azul, 180, 461, 26); cil(gab, 3.5, 2, m.preto, 180, 461, 0, 'y');
  const geoRanhura = G(new THREE.BoxGeometry(0.9, 10, 0.9)); const tampa = new THREE.Group(); raiz.add(tampa); box(tampa, 436, 450, 5, m.vidro, 0, 230, 108, { borda: true }).castShadow = false; for (const [w, h, x, y] of [[436, 12, 0, 11], [436, 12, 0, 449], [12, 426, -212, 230], [12, 426, 212, 230]]) box(tampa, w, h, 0.8, m.preto, x, y, 105.2);
  const dedos = [440, 20].map(y => { const p = cil(tampa, 7, 13, m.prata, T - 8, y, 101, 'x', 14); for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2; const r = new THREE.Mesh(geoRanhura, m.aco); r.position.set(Math.cos(t) * 7, 1, Math.sin(t) * 7); p.add(r); } return p; });
  const espacadores = FUROS.map(([bx, by]) => { const p = W(bx, by), g = new THREE.Group(); cil(g, 3.4, 10, m.latao, 0, 0, 0, 'z', 6); cil(g, 1.5, 10.4, m.preto); g.position.set(p.x, p.y, -76); raiz.add(g); return g; });
  const espelho = new THREE.Group(); { const furos = [[62, 'usb'], [40, 'usb'], [16, 'hdmi'], [-8, 'usb'], [-34, 'rj'], [-60, 'som']]; box(espelho, 2, 158, 46, m.prata, 0, 0, 0, { borda: true }); for (const [y, t] of furos) box(espelho, 3, t === 'rj' ? 15 : 13, t === 'som' ? 26 : 17, m.preto, 0, y, t === 'usb' ? -8 : 0); }

  /* ---------- placa-mãe ---------- */
  const placa = new THREE.Group(); raiz.add(placa);
  const face = tela(976, 1220, (x, w, h) => {
    x.fillStyle = '#26346b'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a4c91'; x.lineWidth = 3;
    const t = (...p) => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
    for (let i = 0; i < 16; i++) { t([540, 250 + i * 10], [620, 250 + i * 10], [690, 220 + i * 13]); t([400, 430 + i * 0], [330 + i * 9, 540], [330 + i * 9, 760]); t([780, 860 + i * 8], [860, 860 + i * 8], [930, 800 + i * 14]); }
    for (let i = 0; i < 120; i++) { x.fillStyle = i % 3 ? '#c9b26a' : '#8fa0d8'; x.fillRect(60 + (i * 173) % 860, 40 + (i * 311) % 1140, 9, 5); }
    x.fillStyle = '#dfe7ff'; x.font = '700 25px sans-serif'; const n = (s, bx, by) => x.fillText(s, bx * 4, h - by * 4);
    n('CPU_PWR', 66, 293); n('CPU_FAN', 137, 283); n('ATX_PWR', 205, 160); n('M2_1', 74, 128); n('PCIEX16', 138, 104); n('SATA', 209, 45); n('F_PANEL', 188, 20); n('USB3', 212, 122); n('BANCADA B760', 20, 34); n('AUDIO', 26, 18);
    x.font = '700 22px sans-serif'; ['A1', 'A2', 'B1', 'B2'].forEach((s, i) => n(s, RAM[i] - 3, 143));
  });
  const pcb = new THREE.Mesh(G(new THREE.BoxGeometry(244, 305, 2)), [m.pcb, m.pcb, m.pcb, m.pcb, M(new THREE.MeshStandardMaterial({ map: face, roughness: 0.5 })), m.pcb]); pcb.position.z = -1; pcb.castShadow = pcb.receiveShadow = true; placa.add(pcb);
  const na = (w, h, d, mat, bx, by, dz, o) => { const p = L(bx, by, dz + d / 2); return box(placa, w, h, d, mat, p.x, p.y, p.z, o); };
  const nc = (r, h, mat, bx, by, dz = 0, l) => { const p = L(bx, by, dz + h / 2); return cil(placa, r, h, mat, p.x, p.y, p.z, 'z', l); };
  FUROS.forEach(([x, y]) => { nc(5, 0.3, m.prata, x, y); nc(2, 0.5, m.preto, x, y); });
  na(34, 158, 34, m.grafite, 18, 215, 0, { r: 2 }); for (const [y, h] of [[277, 14], [255, 14], [231, 13], [207, 14], [181, 15], [155, 13]]) na(8, h, 17, m.prata, -1, y, 8);
  na(20, 108, 26, m.prata, 50, 222, 0); for (let i = 0; i < 9; i++) na(22, 3, 28, m.aco, 50, 178 + i * 11, 0); na(74, 15, 24, m.prata, 112, 285, 0); for (let i = 0; i < 9; i++) na(3, 17, 26, m.aco, 80 + i * 8, 285, 0);
  for (let i = 0; i < 9; i++) na(8, 8, 5, m.grafite, 68, 178 + i * 10.5, 0); for (let i = 0; i < 6; i++) nc(3.1, 8, m.prata, 74, 190 + i * 11, 0);
  // soquete: contatos, moldura que abre e alavanca
  na(56, 62, 3, m.claro, ...SOQ, 0); na(40, 46, 1, m.ouro, ...SOQ, 3); for (let i = 0; i < 9; i++) for (let k = 0; k < 10; k++) if (Math.abs(i - 4) > 1 || Math.abs(k - 4.5) > 1.6) na(1.3, 1.3, 0.8, m.latao, SOQ[0] - 16 + i * 4, SOQ[1] - 19 + k * 4.2, 4);
  const triSoq = nc(3, 0.6, m.ouro, SOQ[0] - 24, SOQ[1] - 27, 3, 3);
  const aro = new THREE.Group(); aro.position.copy(L(SOQ[0], SOQ[1] + 30, 6)); placa.add(aro); for (const [w, h, x, y] of [[54, 8, 0, -4], [54, 8, 0, -56], [8, 60, -23, -30], [8, 60, 23, -30]]) box(aro, w, h, 1.6, m.prata, x, y, 0);
  const capa = box(aro, 40, 46, 3, m.preto, 0, -30, 2, { r: 1 }); placaTxt(capa, 32, 12, (x, w, h) => { x.fillStyle = '#23262f'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '700 44px sans-serif'; x.fillText('RETIRE', 14, 50); }, 0, 0, 1.7);
  const alavanca = new THREE.Group(); alavanca.position.copy(L(SOQ[0] + 32, SOQ[1] + 28, 7)); placa.add(alavanca); cil(alavanca, 1.2, 58, m.prata, 0, -29, 0, 'y', 8); cil(alavanca, 1.2, 12, m.prata, 5, -58, 0, 'x', 8);
  // slots
  const travas = RAM.map((x, i) => { na(5.6, 138, 8, i % 2 ? m.claro : m.slot, x, 220, 0); na(1.6, 130, 0.6, m.preto, x, 220, 8); return [1, -1].map(l => { const g = new THREE.Group(); g.position.copy(L(x, 220 + l * 70, 2)); box(g, 6.6, 5, 15, m.aco, 0, 0, 7.5, { r: 1 }); placa.add(g); g.userData.l = l; return g; }); });
  na(10, 52, 12, m.slot, 236, 195, 0); for (let i = 0; i < 12; i++) for (const d of [-2.2, 2.2]) na(2.6, 2.6, 0.8, m.ouro, 236 + d, 172 + i * 4.2, 12);
  na(20, 10, 12, m.slot, 48, 297, 0); for (let i = 0; i < 4; i++) for (const d of [-2.2, 2.2]) na(2.6, 2.6, 0.8, m.ouro, 41.7 + i * 4.2, 297 + d, 12);
  na(5, 23, 6, m.slot, M2[0] - 3, M2[1], 0); nc(2.6, 2.6, m.latao, M2[0] + 80, M2[1]);
  na(90, 7.5, 11, m.prata, 88, PCIE, 0); na(84, 2, 0.6, m.preto, 88, PCIE, 11); const travaPci = na(9, 9, 13, m.claro, 137, PCIE, 0, { r: 1 });
  na(26, 7, 11, m.slot, 56, 82, 0); na(90, 7.5, 11, m.slot, 88, 52, 0);
  na(46, 46, 9, m.prata, 192, 80, 0, { r: 2, borda: true }); for (let i = 0; i < 5; i++) na(40, 2, 1, m.aco, 192, 64 + i * 8, 9);
  nc(10, 4, m.prata, 160, 84); for (const y of [66, 50]) na(12, 13, 9, m.azul, 236, y, 0);
  na(11, 26, 9, m.azul, 236, 128, 0); na(24, 6, 8, m.slot, 32, 7, 0);
  na(13, 6, 7, m.slot, 144, 296, 0); for (let i = 0; i < 4; i++) na(0.9, 0.9, 5, m.ouro, 139.5 + i * 3, 296, 6);
  // F_PANEL: 9 pinos com cores por função
  [['verde', 0, 1], ['verde', 1, 1], ['laranja', 2, 1], ['laranja', 3, 1], ['verm', 0, 0], ['verm', 1, 0], ['azul', 2, 0], ['azul', 3, 0], ['claro', 4, 0]].forEach(([c, x, y]) => { na(4.6, 4.6, 2, m[c], 206 + x * 5, 5 + y * 5, 0); na(1, 1, 7, m.ouro, 206 + x * 5, 5 + y * 5, 2); });
  const parafPlaca = FUROS.map(([x, y]) => { const p = L(x, y, 0.4); return parafuso(placa, p.x, p.y, p.z); });

  /* ---------- peças soltas ---------- */
  const cpu = new THREE.Group(); box(cpu, 37.5, 45, 1.6, m.verde, 0, 0, 0.8); box(cpu, 33, 38, 3.4, m.prata, 0, 0, 3.2, { r: 1 });
  placaTxt(cpu, 28, 30, (x, w, h) => { x.fillStyle = '#d5dae3'; x.fillRect(0, 0, w, h); x.fillStyle = '#4a5162'; x.font = '700 27px sans-serif'; x.fillText('BANCADA', 14, 46); x.font = '700 38px sans-serif'; x.fillText('C5-14', 14, 92); x.font = '500 20px monospace'; x.fillText('3.50 GHZ', 14, 128); x.fillText('L236F481', 14, 156); }, 0, 0, 4.95);
  cil(cpu, 2.6, 0.5, m.ouro, -15.6, -19.6, 1.7, 'z', 3);
  const pente = c => { const g = new THREE.Group(); box(g, 1.3, 133, 30, m.pcb, 0, 0, 15); for (let i = 0; i < 30; i++) if (i !== 16) box(g, 1.7, 2.8, 3, m.ouro, 0, -63 + i * 4.3, 1.5); box(g, 6.4, 131, 27, c, 0, 0, 20.5, { r: 1.4, borda: true }); for (let i = 0; i < 4; i++) box(g, 6.8, 18, 3, m.prata, 0, -45 + i * 30, 17 + (i % 2) * 5); const l = box(g, 5, 129, 4, m.ledOff, 0, 0, 36, { r: 1.5 }); rgbs.push([l, m.rgb]); return g; };
  const ram1 = pente(m.grafite), ram2 = pente(m.grafite);
  const ssd = new THREE.Group(); box(ssd, 80, 22, 1, m.pcb, 40, 0, 0.5); for (let i = 0; i < 9; i++) if (i !== 6) box(ssd, 4, 1.5, 1.2, m.ouro, 1.5, -8 + i * 2, 0.5); box(ssd, 13, 14, 1.6, m.preto, 16, 0, 1.6); box(ssd, 18, 14, 1.6, m.preto, 36, 0, 1.6); box(ssd, 18, 14, 1.6, m.preto, 58, 0, 1.6);
  placaTxt(ssd, 54, 13, (x, w, h) => { x.fillStyle = '#e8792a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '800 46px sans-serif'; x.fillText('NVMe 1 TB', 16, 56); }, 42, 0, 2.6);
  const parafSsd = parafuso(ssd, 79.5, 0, 1, 2.6);
  const cooler = new THREE.Group(); box(cooler, 42, 42, 10, m.cobre, 0, 0, 6, { r: 1 }); box(cooler, 84, 14, 3, m.aco, 0, 0, 12); box(cooler, 14, 84, 3, m.aco, 0, 0, 12);
  for (const y of [-15, -5, 5, 15]) for (const x of [-15, 15]) cil(cooler, 3, 134, m.cobre, x, y * 1.6, 76, 'z', 10);
  const aletas = new THREE.InstancedMesh(G(new THREE.BoxGeometry(46, 118, 1)), m.prata, 26), mt = new THREE.Matrix4(); for (let i = 0; i < 26; i++) { mt.makeTranslation(0, 0, 40 + i * 4); aletas.setMatrixAt(i, mt); } aletas.castShadow = true; cooler.add(aletas); box(cooler, 50, 120, 4, m.grafite, 0, 0, 146, { r: 1, borda: true });
  placaTxt(cooler, 40, 14, (x, w, h) => { x.fillStyle = '#3d4350'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '800 44px sans-serif'; x.fillText('BANCADA', 12, 58); }, 0, 0, 148.2);
  ventoinha(cooler, 118, 22, 35, 0, 92, Math.PI / 2); const fanCooler = fans.length - 1;
  const pelicula = box(cooler, 44, 44, 0.8, m.pelicula, 0, 0, 0.4), aba = box(pelicula, 16, 10, 0.8, m.pelicula, 26, -14, 0);
  const parafCooler = [[-36, 0], [36, 0], [0, 36], [0, -36]].map(([x, y]) => { const g = parafuso(cooler, x, y, 13.4, 4.6); cil(g, 3, 12, m.aco, 0, 0, -6); return g; });
  const pasta = new THREE.Mesh(G(new THREE.SphereGeometry(1, 20, 12)), m.pasta); pasta.position.copy(L(...SOQ, 10.2)); placa.add(pasta);
  const seringa = new THREE.Group(); cil(seringa, 7, 58, m.branco, 0, 0, 48); cil(seringa, 4.6, 14, m.grafite, 0, 0, 12, 'z', 14, 1.6); const embolo = cil(seringa, 4, 46, m.azul, 0, 0, 88); cil(seringa, 9, 3, m.azul, 0, 0, 112); placaTxt(seringa, 12, 40, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#2f6bd0'; x.fillRect(0, 0, w, 50); }, 0, 0, 0).visible = false; raiz.add(seringa);
  // fonte: ventoinha para baixo, tomada e chave na traseira
  const fonte = new THREE.Group(); box(fonte, 140, 84, 150, m.grafite, 0, 0, 0, { r: 2, borda: true }); placaTxt(fonte, 118, 60, (x, w, h) => { x.fillStyle = '#23262f'; x.fillRect(0, 0, w, h); x.fillStyle = '#e9b72c'; x.fillRect(0, 0, 26, h); x.fillStyle = '#fff'; x.font = '800 130px sans-serif'; x.fillText('650 W', 70, 170); x.font = '600 58px sans-serif'; x.fillText('80 Plus Gold, modular', 70, 270); }, 0, 0, 75.4);
  for (let i = 0; i < 9; i++) for (let k = 0; k < 5; k++) box(fonte, 1.4, 6, 6, m.preto, -70, -26 + k * 13, -58 + i * 9.5); box(fonte, 3, 24, 30, m.preto, -70, 18, 50); for (const z of [43, 50, 57]) box(fonte, 5, 7, 2, m.prata, -70, 18, z); const chaveFonte = box(fonte, 5, 17, 12, m.verm, -71, -16, 50, { r: 1 });
  for (const [y, z, w] of [[20, -46, 44], [20, 6, 26], [20, 44, 26], [-14, -40, 30], [-14, 4, 30]]) box(fonte, 3, 14, w, m.preto, 70, y, z);
  const parafFonte = [[36, -68], [36, 68], [-36, -68], [-36, 40]].map(([y, z]) => { const g = parafuso(raiz, X_TRAS - 2, 55 + y, z, 4); g.rotation.y = -Math.PI / 2; return g; });
  // placa de vídeo: contatos para trás, ventoinhas para baixo
  const gpu = new THREE.Group(); box(gpu, 244, 2, 106, m.pcb, 0, 0, 54); for (let i = 0; i < 28; i++) box(gpu, 2, 2.4, 7, m.ouro, -78 + i * 2.95, 0, -2); box(gpu, 246, 36, 108, m.claro, 2, -20, 58, { r: 5, borda: true }); box(gpu, 246, 3, 108, m.grafite, 2, 2.6, 58, { r: 1 });
  placaTxt(gpu, 120, 22, (x, w, h) => { x.fillStyle = '#e6e9ef'; x.fillRect(0, 0, w, h); x.fillStyle = '#23263a'; x.font = '800 92px sans-serif'; x.fillText('BANCADA GX', 20, 98); }, -20, -20, 112.4); const ledGpu = box(gpu, 60, 4, 1.5, m.ledOff, 80, -20, 112.4); rgbs.push([ledGpu, m.rgb]);
  for (const x of [-62, 52]) ventoinha(gpu, 92, 8, x, -39, 58, 0, Math.PI / 2); box(gpu, 21, 9, 10, m.slot, 66, 6, 100); const suporte = box(gpu, 2.4, 40, 118, m.prata, -124, -18, 52); box(gpu, 12, 38, 2.4, m.prata, -129, -18, 111); for (const z of [24, 48, 72]) box(suporte, 3, 9, 18, m.preto, 0, 8, z - 52);
  const parafGpu = [-8, -28].map(y => parafuso(gpu, -129, y, 112.6, 3.6));
  // chave de fenda: ponta na origem
  const chave = new THREE.Group(); cil(chave, 1.8, 70, m.prata, 0, 0, 35, 'z', 10); cil(chave, 8, 52, m.amar, 0, 0, 96, 'z', 8, 6.5); cil(chave, 8.4, 8, m.preto, 0, 0, 120); chave.visible = false; raiz.add(chave);

  /* ---------- cabos ---------- */
  const tubo = (pai, pts, r, mat, seg = 44) => { const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), seg, r, 6), mat); o.castShadow = true; pai.add(o); return o; };
  // malha trançada que cobre cada fio
  const trama = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#e4e4e4'; x.fillRect(0, 0, 32, 32); x.lineWidth = 5; for (const [cr, l] of [['#ffffff', 1], ['#8d8d8d', -1]]) { x.strokeStyle = cr; for (let i = -32; i < 64; i += 16) { x.beginPath(); x.moveTo(i, l > 0 ? 0 : 32); x.lineTo(i + 32, l > 0 ? 32 : 0); x.stroke(); } } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; texs.push(t); return t; })();
  const mFio = cor(0xffffff, { vertexColors: true, map: trama, roughness: 0.78, metalness: 0 }), LADOS = 7;
  // chicote fio a fio em uma malha só: cols x lins fios que acompanham a curva sem torcer e chegam retos no plugue
  function feixe(pts, { cols, lins, passo, r, cores, solto = 0.5, pentes = [] }, seg = 54) {
    const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n = cols * lins, P = [], U = [], W2 = [], T0 = V(0, 0, 0), qr = new THREE.Quaternion();
    // o quadro (u, w) nasce alinhado ao plugue, no fim da curva, e é levado de volta até o começo
    let t0 = curva.getTangentAt(1), u = V(1, 0, 0), w = V(0, 1, 0);
    for (let k = seg; k >= 0; k--) { const t = curva.getTangentAt(k / seg, V(0, 0, 0)); qr.setFromUnitVectors(t0, t); u = u.clone().applyQuaternion(qr); w = w.clone().applyQuaternion(qr); t0 = t; P[k] = curva.getPointAt(k / seg); U[k] = u; W2[k] = w; }
    const pos = [], nor = [], uv = [], cr = [], idx = [], comp = curva.getLength(), c3 = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const cx = ((i % cols) - (cols - 1) / 2) * passo, cy = (Math.floor(i / cols) - (lins - 1) / 2) * passo, f1 = Math.sin(i * 12.9) * 6, f2 = Math.cos(i * 7.7) * 6; c3.copy(m[cores[i % cores.length]].color); const base = pos.length / 3;
      for (let k = 0; k <= seg; k++) {
        const t = k / seg, folga = Math.sin(Math.PI * t) ** 0.8 * solto * r, a = cx + Math.sin(t * 5 + f1) * folga, b = cy + Math.cos(t * 6 + f2) * folga; T0.copy(P[k]).addScaledVector(U[k], a).addScaledVector(W2[k], b);
        for (let q = 0; q <= LADOS; q++) { const g = q / LADOS * Math.PI * 2, x = Math.cos(g), y = Math.sin(g), nx = U[k].x * x + W2[k].x * y, ny = U[k].y * x + W2[k].y * y, nz = U[k].z * x + W2[k].z * y; pos.push(T0.x + nx * r, T0.y + ny * r, T0.z + nz * r); nor.push(nx, ny, nz); uv.push(t * comp / (r * 3.4), q / LADOS * 2); cr.push(c3.r, c3.g, c3.b); if (k < seg && q < LADOS) { const o = base + k * (LADOS + 1) + q, d = o + LADOS + 1; idx.push(o, o + 1, d, o + 1, d + 1, d); } }
      }
    }
    const geo = new THREE.BufferGeometry(); geo.setIndex(idx); for (const [k, v, q] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', cr, 3]]) geo.setAttribute(k, new THREE.Float32BufferAttribute(v, q));
    const fio = new THREE.Mesh(geo, mFio); fio.castShadow = true; fio.receiveShadow = true; fio.userData.cabo = true; const g = new THREE.Group(); g.add(fio);
    // pentes: a barrinha que mantém os fios lado a lado
    for (const t of pentes) { const k = Math.round(t * seg), b = new THREE.Mesh(new THREE.BoxGeometry(cols * passo + 2.4, lins * passo + 2.4, 3), m.preto); b.userData.cabo = true; b.castShadow = true; b.position.copy(P[k]); b.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(U[k], W2[k], U[k].clone().cross(W2[k]).normalize())); g.add(b); }
    return g;
  }
  // plugue com um alojamento por pino, trava lateral e o nome impresso
  const plugue = (w, h, d, mat, cols, lins, dica, trava = '') => {
    const g = new THREE.Group(); box(g, w, h, d, mat, 0, 0, d / 2, { r: 0.8, borda: true });
    for (let i = 0; i < cols; i++) for (let k = 0; k < lins; k++) { const x = (i - (cols - 1) / 2) * 4.2, y = (k - (lins - 1) / 2) * 4.2; if (w > 12 || h > 12) box(g, 3.5, 3.5, 2, mat, x, y, d + 0.6, { r: 0.5 }); box(g, 2, 2, 0.6, m.preto, x, y, d + 1.5); }
    for (let i = 1; i < 4; i++) if (d > 11) box(g, w + 0.5, h + 0.5, 0.5, m.preto, 0, 0, d * 0.35 + i * 1.7);
    if (trava) { const vert = trava === 'x', s = new THREE.Group(); s.position.set(vert ? w / 2 + 2 : 0, vert ? 0 : h / 2 + 2, 0); g.add(s); box(s, vert ? 1.6 : 7, vert ? 7 : 1.6, d + 1, mat, 0, 0, d / 2 - 1, { r: 0.6 }); box(s, vert ? 3 : 7, vert ? 7 : 3, 2, mat, 0, 0, -1, { r: 0.6 }); box(s, vert ? 3 : 4, vert ? 4 : 3, 3, mat, vert ? -1 : 0, vert ? 0 : -1, d * 0.55); }
    if (dica) placaTxt(g, Math.max(w, 18), 6, (x, a, b) => { x.fillStyle = '#fff'; x.fillRect(0, 0, a, b); x.fillStyle = '#23263a'; x.font = '800 26px sans-serif'; x.textAlign = 'center'; x.fillText(dica, a / 2, 28); }, trava === 'x' ? -w / 2 - 11 : 0, trava === 'x' ? 0 : h / 2 + (trava ? 9 : 5), d);
    return g;
  };
  // fios de fábrica das ventoinhas do gabinete, somem no passa-fios
  for (const y of [186, 318]) gab.add(feixe([V(186, y + 52, -4), V(176, y + 40, -40), V(120, y + 24, -70), V(66, y < 200 ? 262 : 370, -72), V(62, y < 200 ? 262 : 370, -90)], { cols: 4, lins: 1, passo: 1.7, r: 0.8, cores: ['preto', 'amar', 'verde', 'azul'] }, 34));
  gab.add(feixe([V(X_TRAS + 26, 398, -6), V(X_TRAS + 34, 424, -40), V(-168, 440, -66), V(-165, 444, -90)], { cols: 4, lins: 1, passo: 1.7, r: 0.8, cores: ['preto', 'amar', 'verde', 'azul'] }, 26));
  // cabo de força da tomada
  const forca = new THREE.Group(); raiz.add(forca); box(forca, 22, 24, 30, m.preto, X_TRAS - 13, 73, 50, { r: 2.5 }); box(forca, 14, 16, 18, m.preto, X_TRAS - 30, 73, 50, { r: 4 }); tubo(forca, [V(X_TRAS - 36, 73, 50), V(X_TRAS - 74, 62, 46), V(X_TRAS - 110, 4, 20), V(X_TRAS - 150, -9, -60), V(X_TRAS - 170, -9, -320)], 4.4, m.preto, 40); forca.visible = false;

  let timer = 0; const giro = { on: false, parado: new Set() };
  const energia = liga => { giro.on = liga; for (const [o, c] of rgbs) o.material = liga ? c : m.ledOff; aroBotao.material = liga ? m.led : m.ledOff; };
  return { raiz, m, forca, box, cil, tubo, feixe, plugue, telas, visor, tampa, teto, dedos, espacadores, espelho, espelhosPci, placa, caixaPlaca, aro, capa, alavanca, triSoq, travas, travaPci, parafPlaca, cpu, ram1, ram2, ssd, parafSsd, cooler, pelicula, aba, parafCooler, pasta, seringa, embolo, fonte, chaveFonte, parafFonte, gpu, parafGpu, chave, botao, energia, giro, fanCooler,
    iniciar(cena) { timer = setInterval(() => { if (!giro.on || !cena.visivel || cena.pausado || document.hidden) return; fans.forEach((f, i) => { if (!giro.parado.has(i)) f.rotation.z -= 0.5; }); cena.pedir(); }, 50); },
    destruir() { clearInterval(timer); geos.forEach(g => g.dispose()); mats.forEach(x => x.dispose()); texs.forEach(t => t.dispose()); } };
}
