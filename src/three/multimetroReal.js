// Multímetro amarelo comum deitado na mesa, com chave giratória, visor e as duas pontas de prova.
import * as THREE from 'three';
import { malha, V } from './pecas.js';
import { POSICOES, ORDEM_CHAVE } from '../logic.js';

const W = 80, D = 150, H = 26;          // corpo
const DIAL = V(-8, H, 12), R_DIAL = 26; // centro da chave
export const BORNES = { a10: V(28, H, 26), v: V(28, H, 44), com: V(28, H, 62) };

function canvasTex(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return { c, ctx: c.getContext('2d'), t };
}

function desenharFace(ctx, Wp, Hp) {
  const s = Wp / W; // px por mm
  const px = (x, z) => [(x + W / 2) * s, (z + D / 2) * s];
  ctx.fillStyle = '#f2c230'; ctx.fillRect(0, 0, Wp, Hp);
  ctx.strokeStyle = '#d9a915'; ctx.lineWidth = 6; ctx.strokeRect(10, 10, Wp - 20, Hp - 20);
  ctx.fillStyle = '#3a3d48'; const [lx, ly] = px(-34, -66); ctx.fillRect(lx, ly, 68 * s, 30 * s);
  // marcações da chave
  const [cx, cy] = px(DIAL.x, DIAL.z);
  ctx.strokeStyle = '#23263a'; ctx.fillStyle = '#23263a'; ctx.lineWidth = 3;
  ctx.font = `600 ${3.3 * s}px Geist Mono, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ORDEM_CHAVE.forEach((k, i) => {
    const a = (-90 + i * 18) * Math.PI / 180;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (R_DIAL + 1) * s, cy + Math.sin(a) * (R_DIAL + 1) * s); ctx.lineTo(cx + Math.cos(a) * (R_DIAL + 4) * s, cy + Math.sin(a) * (R_DIAL + 4) * s); ctx.stroke();
    const r = R_DIAL + 9;
    ctx.fillText(k === 'off' ? 'OFF' : POSICOES[k].rot, cx + Math.cos(a) * r * s, cy + Math.sin(a) * r * s);
  });
  ctx.font = `700 ${4.6 * s}px Geist, sans-serif`;
  [['V⎓', -126], ['V~', -54], ['A⎓', 0], ['Ω', 140]].forEach(([t, ang]) => { const a = ang * Math.PI / 180; ctx.fillText(t, cx + Math.cos(a) * (R_DIAL + 17) * s, cy + Math.sin(a) * (R_DIAL + 17) * s); });
  // rótulos dos bornes
  ctx.textAlign = 'right'; ctx.font = `600 ${3.4 * s}px Geist Mono, monospace`;
  [['10A', BORNES.a10], ['VΩmA', BORNES.v], ['COM', BORNES.com]].forEach(([t, p]) => { const [x, y] = px(p.x - 8, p.z); ctx.fillText(t, x, y); });
  ctx.textAlign = 'left'; ctx.font = `700 ${5 * s}px Geist, sans-serif`;
  const [tx, ty] = px(-34, 68); ctx.fillText('DIGITAL MULTIMETER', tx, ty);
}

function desenharVisor(ctx, Wp, Hp, txt, un) {
  ctx.fillStyle = '#c5cfb1'; ctx.fillRect(0, 0, Wp, Hp);
  ctx.fillStyle = '#23263a';
  ctx.font = `600 ${Hp * 0.62}px "Geist Mono", monospace`; ctx.textBaseline = 'middle';
  if (txt === '1') { ctx.textAlign = 'left'; ctx.fillText('1', Wp * 0.08, Hp * 0.56); }
  else { ctx.textAlign = 'right'; ctx.fillText(txt || '', Wp * 0.95, Hp * 0.56); }
  ctx.textAlign = 'left'; ctx.font = `600 ${Hp * 0.16}px "Geist Mono", monospace`; ctx.fillText(un || '', Wp * 0.05, Hp * 0.18);
}

export function multimetroReal() {
  const g = new THREE.Group();
  const corpo = malha(new THREE.BoxGeometry(W, H, D), 0xf2c230);
  corpo.position.y = H / 2; g.add(corpo);
  // borracha de proteção (moldura um pouco maior)
  const moldura = malha(new THREE.BoxGeometry(W + 6, H - 6, D + 6), 0xe6b21c, { contorno: true }); moldura.position.y = (H - 6) / 2; g.add(moldura);

  const face = canvasTex(480, 900); desenharFace(face.ctx, 480, 900);
  const pFace = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshLambertMaterial({ map: face.t }));
  pFace.rotation.x = -Math.PI / 2; pFace.position.y = H + 0.05; g.add(pFace);

  const lcd = canvasTex(512, 200);
  const pLcd = new THREE.Mesh(new THREE.PlaneGeometry(62, 24), new THREE.MeshBasicMaterial({ map: lcd.t }));
  pLcd.rotation.x = -Math.PI / 2; pLcd.position.set(0, H + 0.12, -51); g.add(pLcd);

  // chave giratória: base redonda e alavanca
  const chave = new THREE.Group(); chave.position.copy(DIAL);
  const base = malha(new THREE.CylinderGeometry(R_DIAL - 4, R_DIAL - 4, 3, 32), 0xe9b81f); base.position.y = 1.5; chave.add(base);
  const alavanca = malha(new THREE.BoxGeometry(10, 6, 2 * (R_DIAL - 6)), 0xf6c93a); alavanca.position.y = 5; chave.add(alavanca);
  const seta = malha(new THREE.ConeGeometry(2.4, 5, 3), 0x23263a, { contorno: false }); seta.rotation.x = -Math.PI / 2; seta.position.set(0, 8.2, -(R_DIAL - 11)); chave.add(seta);
  g.add(chave);

  // bornes: anel colorido + furo escuro
  for (const [k, p] of Object.entries(BORNES)) {
    const anel = malha(new THREE.CylinderGeometry(5, 5, 3, 20), k === 'com' ? 0x1d1f2a : 0x9e2a22); anel.position.set(p.x, H + 1.5, p.z); g.add(anel);
    const furo = malha(new THREE.CylinderGeometry(2.2, 2.2, 3.2, 14), 0x050505, { contorno: false }); furo.position.set(p.x, H + 1.6, p.z); g.add(furo);
  }

  let posAtual = 'off';
  return {
    objeto: g,
    borne: k => BORNES[k].clone().add(V(0, 3, 0)).applyMatrix4(g.matrixWorld),
    setVisor(txt, un) { desenharVisor(lcd.ctx, 512, 200, txt, un); lcd.t.needsUpdate = true; },
    anguloDe: pos => -ORDEM_CHAVE.indexOf(pos) * 18 * Math.PI / 180,
    chave,
    get pos() { return posAtual; },
    set pos(p) { posAtual = p; },
  };
}

// Ponta de prova: pino banana (encaixa no borne), cabo e caneta com agulha.
export class Ponta {
  constructor(cor, pai) {
    this.cor = cor; this.pai = pai;
    this.banana = new THREE.Group();
    this.banana.add(malha(new THREE.CylinderGeometry(3.4, 3.4, 14, 14), cor));
    const pino = malha(new THREE.CylinderGeometry(1.8, 1.8, 8, 10), 0xb9bdc4, { contorno: false }); pino.position.y = -10; this.banana.add(pino);
    this.caneta = new THREE.Group();
    const corpo = malha(new THREE.CylinderGeometry(3.6, 3, 70, 14), cor); corpo.position.y = 43; this.caneta.add(corpo);
    const guarda = malha(new THREE.CylinderGeometry(5.2, 5.2, 2.4, 14), cor); guarda.position.y = 12; this.caneta.add(guarda);
    const agulha = malha(new THREE.CylinderGeometry(0.9, 0.3, 12, 8), 0xd9dce2, { contorno: false }); agulha.position.y = 5; this.caneta.add(agulha);
    pai.add(this.banana, this.caneta);
    this.cabo = null;
    this.matCabo = new THREE.MeshLambertMaterial({ color: cor });
    this.plug = V(0, 0, 0); this.ponta = V(0, 0, 0); this.incl = V(0.35, 1, 0.45).normalize();
  }
  // plug: onde está a ponta do pino banana; ponta: onde a agulha encosta
  colocar(plug, ponta, incl) {
    this.plug.copy(plug); this.ponta.copy(ponta); if (incl) this.incl.copy(incl).normalize();
    this.banana.position.copy(plug).add(V(0, 7, 0));
    this.caneta.position.copy(ponta);
    this.caneta.quaternion.setFromUnitVectors(V(0, 1, 0), this.incl);
    const topo = ponta.clone().addScaledVector(this.incl, 80);
    const meio = plug.clone().lerp(topo, 0.5); meio.y = Math.max(plug.y, topo.y) - 10;
    const sobe = plug.clone().add(V(0, 26, 0));
    const curva = new THREE.CatmullRomCurve3([sobe, sobe.clone().lerp(meio, 0.5).add(V(0, 10, 0)), meio, topo]);
    if (this.cabo) { this.pai.remove(this.cabo); this.cabo.geometry.dispose(); }
    this.cabo = new THREE.Mesh(new THREE.TubeGeometry(curva, 36, 1.4, 6), this.matCabo);
    this.cabo.castShadow = true;
    this.pai.add(this.cabo);
  }
}
