// Peças da bancada em three.js. Unidades em mm, eixo Y para cima.
import * as THREE from 'three';
import { TINTA, etiqueta } from './cena.js';
import { bandas } from '../logic.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const matLinha = new THREE.LineBasicMaterial({ color: TINTA });

export function malha(geo, cor, { contorno = true, sombra = true, emissivo } = {}) {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: cor });
  if (emissivo) { mat.emissive = new THREE.Color(emissivo.cor); mat.emissiveIntensity = emissivo.forca; }
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = sombra; m.receiveShadow = true;
  g.add(m);
  if (contorno) g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 35), matLinha));
  return g;
}

function caixa(w, h, d, cor, pos, opts) { const g = malha(new THREE.BoxGeometry(w, h, d), cor, opts); g.position.copy(pos); return g; }

function textura(desenhar, w = 256, h = 256) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  desenhar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// ---------- protoboard ----------
export const PB = { w: 66, d: 56, h: 9, passo: 2.54 };
const LINHAS = { '+': 3.2, '-': 5.8, a: 11, b: 13.54, c: 16.08, d: 18.62, e: 21.16, f: 34.84, g: 37.38, h: 39.92, i: 42.46, j: 45 };
export const furo = (col, linha) => V(5 + col * PB.passo, PB.h, LINHAS[linha]);

export function protoboard() {
  const g = new THREE.Group();
  g.add(caixa(PB.w, PB.h, PB.d, 0xf3efe6, V(PB.w / 2, PB.h / 2, PB.d / 2)));
  g.add(caixa(PB.w - 8, 0.3, 3.2, 0xddd5c4, V(PB.w / 2, PB.h + 0.05, 28), { contorno: false, sombra: false }));
  // trilhos de alimentação
  for (const [z, cor] of [[1.6, 0xc8423a], [7.4, 0x2f5ec4]]) g.add(caixa(PB.w - 8, 0.05, 0.5, cor, V(PB.w / 2, PB.h + 0.03, z), { contorno: false, sombra: false }));
  const pos = [];
  for (let c = 0; c < 23; c++) for (const l of 'abcdefghij') pos.push(furo(c, l));
  for (let c = 0; c < 23; c++) if (c % 6 !== 5) { pos.push(furo(c, '+')); pos.push(furo(c, '-')); }
  const furos = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.12, 1), new THREE.MeshBasicMaterial({ color: 0x4a4a52 }), pos.length);
  const m = new THREE.Matrix4();
  pos.forEach((p, i) => { m.setPosition(p.x, p.y + 0.02, p.z); furos.setMatrixAt(i, m); });
  g.add(furos);
  return g;
}

// ---------- fonte (bateria) ----------
export function fonte(volts, x = -24, z = 10) {
  const w = 15, d = 23, h = 36;
  const g = new THREE.Group();
  g.add(caixa(w, h, d, 0x2f5ec4, V(x + w / 2, h / 2, z + d / 2)));
  g.add(caixa(w + 0.02, 3, d + 0.02, 0xc9ccd2, V(x + w / 2, h + 1.5, z + d / 2)));
  const rot = textura((c, W, H) => { c.fillStyle = '#2f5ec4'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = '700 110px Geist, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(volts + 'V', W / 2, H / 2 + 6); }, 256, 160);
  for (const [px, pz, ry, ww] of [[x + w + 0.06, z + d / 2, Math.PI / 2, d], [x + w / 2, z + d + 0.06, 0, w]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(ww * 0.86, ww * 0.54), new THREE.MeshLambertMaterial({ map: rot }));
    p.position.set(px, h * 0.58, pz); p.rotation.y = ry; g.add(p);
  }
  const pos = V(x + w / 2, h + 3, z + d * 0.28), neg = V(x + w / 2, h + 3, z + d * 0.72);
  const tp = malha(new THREE.CylinderGeometry(2.8, 2.8, 3, 14), 0xb9bdc4); tp.position.set(pos.x, h + 4.5, pos.z); g.add(tp);
  g.add(caixa(6, 3, 6, 0xb9bdc4, V(neg.x, h + 4.5, neg.z)));
  return { objeto: g, pos: V(pos.x, h + 6, pos.z), neg: V(neg.x, h + 6, neg.z), topo: V(x + w / 2, h + 8, z + d / 2) };
}

// ---------- fio ----------
export function arco(a, b, alt = 14, n = 20) {
  const m = V((a.x + b.x) / 2, Math.max(a.y, b.y) + alt, (a.z + b.z) / 2);
  return new THREE.QuadraticBezierCurve3(a, m, b).getPoints(n);
}
export function fio(a, b, cor, alt = 14, raio = 0.75) {
  const pts = arco(a, b, alt);
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, raio, 7);
  const g = malha(geo, cor, { contorno: false });
  return { objeto: g, pts };
}
export function trecho(pts, cor, raio = 0.32) {
  const curva = new THREE.CurvePath();
  for (let i = 1; i < pts.length; i++) curva.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
  return malha(new THREE.TubeGeometry(curva, pts.length * 4, raio, 6), cor, { contorno: false });
}

// ---------- resistor ----------
const CORES_FAIXA = [0x1f1f1f, 0x7a4a22, 0xd23a2c, 0xe8792a, 0xf2c21b, 0x2f8a4e, 0x2a59c9, 0x7b4bb3, 0x8a8a8a, 0xf4f4f4];
const OURO = 0xc9a227;
export function resistor(a, b, ohms, alt = 6.5) {
  const g = new THREE.Group();
  const eixoX = Math.abs(b.x - a.x) > Math.abs(b.z - a.z);
  const m = V((a.x + b.x) / 2, a.y + alt, (a.z + b.z) / 2);
  const len = 10, dir = b.clone().sub(a).setY(0).normalize();
  const e1 = m.clone().addScaledVector(dir, -len / 2), e2 = m.clone().addScaledVector(dir, len / 2);
  g.add(trecho([a, V(a.x, m.y, a.z), e1], 0xb9bdc4));
  g.add(trecho([e2, V(b.x, m.y, b.z), b], 0xb9bdc4));
  const corpo = malha(new THREE.CylinderGeometry(1.9, 1.9, len, 14), 0xe3c28f);
  corpo.position.copy(m); corpo.rotation.set(eixoX ? 0 : Math.PI / 2, 0, eixoX ? Math.PI / 2 : 0);
  g.add(corpo);
  const bd = bandas(ohms);
  if (bd) {
    const cores = [CORES_FAIXA[bd[0]], CORES_FAIXA[bd[1]], bd[2] < 0 ? OURO : CORES_FAIXA[bd[2]], OURO];
    [-3.4, -1.8, -0.2, 3.2].forEach((o, i) => {
      const f = malha(new THREE.CylinderGeometry(1.98, 1.98, 0.85, 14), cores[i], { contorno: false });
      f.position.copy(m).addScaledVector(dir, o); f.rotation.copy(corpo.rotation);
      g.add(f);
    });
  }
  return { objeto: g, caminho: [a, V(a.x, m.y, a.z), e1, e2, V(b.x, m.y, b.z), b], topo: V(m.x, m.y + 3, m.z) };
}

// ---------- LED ----------
const texBrilho = textura((c, W, H) => {
  const gr = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = gr; c.fillRect(0, 0, W, H);
}, 128, 128);
export function led(anodo, catodo, cor, brilho, queimado) {
  const g = new THREE.Group();
  const m = V((anodo.x + catodo.x) / 2, anodo.y, (anodo.z + catodo.z) / 2);
  const base = m.y + 7;
  const acesa = !queimado && brilho > 0.02;
  const c = new THREE.Color(queimado ? 0x6b6560 : cor);
  if (!acesa && !queimado) c.lerp(new THREE.Color(0xf6f1e6), 0.35);
  g.add(trecho([anodo, V(anodo.x, base + 1, anodo.z)], 0xb9bdc4, 0.28));
  g.add(trecho([catodo, V(catodo.x, base - 1, catodo.z), V(catodo.x, base + 1, catodo.z)], 0xb9bdc4, 0.28));
  const emi = acesa ? { cor, forca: 0.35 + 0.65 * brilho } : undefined;
  const aro = malha(new THREE.CylinderGeometry(3.1, 3.1, 1.2, 20), c, { emissivo: emi }); aro.position.set(m.x, base + 0.6, m.z); g.add(aro);
  const corpo = malha(new THREE.CylinderGeometry(2.6, 2.6, 6, 20, 1, true), c, { emissivo: emi, contorno: false }); corpo.position.set(m.x, base + 4.2, m.z); g.add(corpo);
  const cupula = malha(new THREE.SphereGeometry(2.6, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), c, { emissivo: emi, contorno: false }); cupula.position.set(m.x, base + 7.2, m.z); g.add(cupula);
  if (acesa) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrilho, color: cor, transparent: true, opacity: 0.35 + 0.5 * brilho, depthWrite: false }));
    s.scale.setScalar(14 + 26 * brilho); s.position.set(m.x, base + 6, m.z); g.add(s);
  }
  return { objeto: g, caminho: [anodo, V(anodo.x, base, anodo.z), V(catodo.x, base, catodo.z), catodo], topo: V(m.x, base + 11, m.z) };
}

// ---------- multímetro amarelo (deitado na mesa) ----------
export function multimetro3d(x, z, visor) {
  const g = new THREE.Group();
  const w = 44, d = 72, h = 12;
  g.add(caixa(w, h, d, 0xf2c230, V(x + w / 2, h / 2, z + d / 2)));
  const face = textura((c, W, H) => {
    c.fillStyle = '#f2c230'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#c9d3b6'; c.strokeStyle = '#23263a'; c.lineWidth = 6;
    c.beginPath(); c.roundRect(24, 24, W - 48, 120, 10); c.fill(); c.stroke();
    c.fillStyle = '#23263a'; c.font = '600 84px "Geist Mono", monospace'; c.textAlign = 'right'; c.textBaseline = 'middle';
    c.fillText(visor || '', W - 44, 88);
    c.fillStyle = '#e9b81f'; c.beginPath(); c.arc(W / 2, 290, 88, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#f2c230'; c.beginPath(); c.roundRect(W / 2 - 22, 200, 44, 180, 18); c.fill(); c.stroke();
  }, 256, 420);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 2, d - 2), new THREE.MeshLambertMaterial({ map: face }));
  p.rotation.x = -Math.PI / 2; p.position.set(x + w / 2, h + 0.05, z + d / 2);
  g.add(p);
  const jacks = {};
  [['a10', z + d - 22], ['v', z + d - 14], ['com', z + d - 6]].forEach(([k, jz]) => {
    const j = malha(new THREE.CylinderGeometry(2.2, 2.2, 1.6, 12), 0x2b2f36); j.position.set(x + w - 6, h + 0.8, jz); g.add(j);
    jacks[k] = V(x + w - 6, h + 1.8, jz);
  });
  return { objeto: g, jacks };
}

export { V, etiqueta };
