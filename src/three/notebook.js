// Notebook, carregador e monitor externo em 3D. Unidades em mm, Y para cima.
import * as THREE from 'three';
import { malha, fio, trecho, V, etiqueta, multimetro3d } from './pecas.js';

function textura(desenhar, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  desenhar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const caixa = (w, h, d, cor, x, y, z, o) => { const g = malha(new THREE.BoxGeometry(w, h, d), cor, o); g.position.set(x, y, z); return g; };

// O que aparece na tela
function telaTex(tipo) {
  return textura((c, W, H) => {
    const txt = (t, x, y, tam, cor = '#fff', peso = 600) => { c.fillStyle = cor; c.font = `${peso} ${tam}px Geist, sans-serif`; c.fillText(t, x, y); };
    if (tipo === 'windows') {
      const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2a62c9'); g.addColorStop(1, '#0f2f6e');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(20,24,36,.85)'; c.fillRect(0, H - 34, W, 34);
      c.fillStyle = '#fff'; for (let i = 0; i < 5; i++) c.fillRect(W / 2 - 60 + i * 26, H - 26, 16, 16);
      for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(20, 20 + i * 60, 34, 34); }
    } else if (tipo === 'bios') {
      c.fillStyle = '#1b3f8f'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#c9ccd2'; c.fillRect(0, 0, W, 34); txt('Setup Utility', 16, 24, 20, '#1b3f8f', 700);
      ['Main', 'Boot mode: UEFI', 'SATA: AHCI', 'Boot priority:', '  1. Windows Boot Manager', '  2. USB'].forEach((l, i) => txt(l, 24, 74 + i * 34, 19, '#fff', 500));
    } else if (tipo === 'azul') {
      c.fillStyle = '#1e5fb4'; c.fillRect(0, 0, W, H);
      txt(':(', 40, 120, 90); txt('Seu PC encontrou um problema', 40, 190, 22); txt('e precisa ser reiniciado.', 40, 220, 22);
    } else if (tipo === 'logo') {
      c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#2a8cf0'; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => c.fillRect(W / 2 - 42 + i * 44, H / 2 - 70 + j * 44, 40, 40));
      c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(W / 2, H / 2 + 80, 16, 0, 4.5); c.stroke();
    } else if (tipo === 'fraca') {
      c.fillStyle = '#05070b'; c.fillRect(0, 0, W, H);
      c.globalAlpha = 0.18; const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2a62c9'); g.addColorStop(1, '#0f2f6e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    } else { c.fillStyle = '#0d0f14'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, 0, W, H * 0.4); }
  }, 512, 320);
}

const texTeclado = textura((c, W, H) => {
  c.fillStyle = '#2b2e38'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#3c404c';
  for (let l = 0; l < 6; l++) for (let k = 0; k < 15; k++) c.fillRect(14 + k * 33, 12 + l * 30, 28, 24);
  c.fillStyle = '#353945'; c.fillRect(W / 2 - 80, 200, 160, 50);
}, 512, 260);

export function notebook(est = {}) {
  const g = new THREE.Group();
  const W = 330, D = 225, H = 18, cor = 0x8a8f9c;
  // base
  if (est.base === 'aberta') {
    g.add(caixa(W, 4, D, cor, 0, 2, 0));
    // placa-mãe e peças por dentro (vista de baixo, virado)
    g.add(caixa(W - 30, 2, D - 70, 0x2f7a4c, -10, 5, -20));
    const ram = [0, 1].map(i => caixa(70, 3, 30, 0x1d4f2e, 70, 7.5, 10 + i * 34, { }));
    ram.forEach(r => g.add(r));
    for (let i = 0; i < 2; i++) for (let k = 0; k < 4; k++) g.add(caixa(10, 2, 8, 0x1a1a1a, 45 + k * 16, 10, 10 + i * 34, { contorno: false }));
    g.add(caixa(80, 6, 22, 0x2b2f36, -90, 7, 60)); // SSD
    const fan = malha(new THREE.CylinderGeometry(26, 26, 10, 24), 0x3a3d48); fan.position.set(-100, 9, -50); g.add(fan);
    g.add(caixa(130, 3, 8, 0xc9813a, -40, 8, -50, { contorno: false })); // heatpipe
    g.add(caixa(90, 12, 70, 0x45484f, 10, 8, 70)); // bateria interna
    if (est.destaque) {
      const pos = { ram: V(70, 22, 27), ssd: V(-90, 18, 60), bateria: V(10, 22, 70), fan: V(-100, 22, -50) }[est.destaque];
      if (pos) g.add(etiqueta({ ram: 'memória RAM', ssd: 'SSD', bateria: 'bateria', fan: 'ventoinha' }[est.destaque], pos));
    }
    g.add(etiqueta('notebook aberto por baixo', V(0, 30, -D / 2)));
    return { objeto: g, dcjack: V(-W / 2, 9, 40) };
  }
  g.add(caixa(W, H, D, cor, 0, H / 2, 0));
  const tec = new THREE.Mesh(new THREE.PlaneGeometry(W - 40, D * 0.55), new THREE.MeshLambertMaterial({ map: texTeclado }));
  tec.rotation.x = -Math.PI / 2; tec.position.set(0, H + 0.05, -D * 0.12); g.add(tec);
  g.add(caixa(90, 0.4, 55, 0x9aa0ad, 0, H + 0.2, D * 0.3, { sombra: false })); // touchpad
  // LED de energia na lateral
  const ledOn = est.led;
  const led = malha(new THREE.SphereGeometry(1.8, 10, 8), ledOn ? 0x3ad16a : 0x444a44, { contorno: false, emissivo: ledOn ? { cor: 0x3ad16a, forca: 1 } : undefined });
  led.position.set(W / 2 - 30, H / 2, D / 2 + 0.5); g.add(led);
  // DC jack na lateral esquerda
  const jack = malha(new THREE.CylinderGeometry(3.4, 3.4, 4, 14), 0x1a1a1a); jack.rotation.z = Math.PI / 2; jack.position.set(-W / 2 - 1, H / 2, 40); g.add(jack);
  // tampa com dobradiça no fundo
  const ang = est.tampa === 'fechada' ? 0 : -1.85;
  const pivo = new THREE.Group(); pivo.position.set(0, H, -D / 2); pivo.rotation.x = ang;
  const tampa = caixa(W, 6, D, cor, 0, 3, D / 2);
  pivo.add(tampa);
  if (est.tampa !== 'fechada') {
    const tipo = est.tela || 'off';
    const mat = new THREE.MeshBasicMaterial({ map: telaTex(tipo) });
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(W - 24, D - 30), mat);
    tela.rotation.x = Math.PI / 2; tela.position.set(0, -0.05, D / 2 + 4);
    pivo.add(tela);
  }
  g.add(pivo);
  if (est.bateriaFora) g.add(etiqueta('bateria removida', V(0, H + 4, D / 2 + 10)));
  return { objeto: g, dcjack: V(-W / 2 - 3, H / 2, 40), led: V(W / 2 - 30, H + 4, D / 2) };
}

export function carregador(ligado = true) {
  const g = new THREE.Group();
  const tijolo = caixa(110, 30, 50, 0x2b2f36, 0, 15, 0);
  g.add(tijolo);
  const led = malha(new THREE.SphereGeometry(1.6, 10, 8), ligado ? 0x6fd16a : 0x444a44, { contorno: false, emissivo: ligado ? { cor: 0x6fd16a, forca: 1 } : undefined });
  led.position.set(40, 30.5, 10); g.add(led);
  const etq = textura((c, W, H) => { c.fillStyle = '#d9dbe0'; c.fillRect(0, 0, W, H); c.fillStyle = '#23263a'; c.font = '600 22px Geist Mono, monospace'; ['AC ADAPTER', 'INPUT 100-240V~', 'OUTPUT 19V ⎓ 3.42A', '⊖-◖-⊕'].forEach((t, i) => c.fillText(t, 16, 36 + i * 32)); }, 256, 150);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(64, 36), new THREE.MeshLambertMaterial({ map: etq })); p.rotation.x = -Math.PI / 2; p.position.set(-14, 30.06, 0); g.add(p);
  return { objeto: g, saida: V(-55, 15, 0), led: V(40, 34, 10) };
}

// Plugue P4 (barrel) da ponta do cabo: corpo + pino central
export function plugue(pos, dir = 1) {
  const g = new THREE.Group();
  const corpo = malha(new THREE.CylinderGeometry(4.5, 4.5, 26, 14), 0x2b2f36); corpo.rotation.z = Math.PI / 2; corpo.position.copy(pos); g.add(corpo);
  const ponta = malha(new THREE.CylinderGeometry(2.75, 2.75, 10, 14, 1, true), 0xb9bdc4); ponta.rotation.z = Math.PI / 2; ponta.position.set(pos.x + dir * 18, pos.y, pos.z); g.add(ponta);
  const furo = malha(new THREE.CylinderGeometry(1.2, 1.2, 10.2, 10), 0x1a1a1a, { contorno: false }); furo.rotation.z = Math.PI / 2; furo.position.set(pos.x + dir * 18, pos.y, pos.z); g.add(furo);
  return { objeto: g, centro: V(pos.x + dir * 23, pos.y, pos.z), fora: V(pos.x + dir * 17, pos.y + 2.75, pos.z) };
}

export function monitorExterno(imagem) {
  const g = new THREE.Group();
  g.add(caixa(240, 150, 10, 0x23263a, 0, 105, 0));
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(226, 136), new THREE.MeshBasicMaterial({ map: telaTex(imagem ? 'windows' : 'off') }));
  tela.position.set(0, 105, 5.1); g.add(tela);
  g.add(caixa(16, 30, 16, 0x23263a, 0, 15, 0));
  g.add(caixa(90, 4, 50, 0x23263a, 0, 2, 0));
  return { objeto: g };
}

export { fio, trecho, multimetro3d, V };
