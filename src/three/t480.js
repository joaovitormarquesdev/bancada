// ThinkPad T480 virado, sem a tampa de baixo. Medidas aproximadas em mm, Y para cima.
// Lado das dobradiças em -Z (fundo da cena), frente em +Z.
import * as THREE from 'three';
import { malha, V } from './pecas.js';
import { etiqueta } from './cena.js';

function textura(desenhar, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  desenhar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const caixa = (w, h, d, cor, x, y, z, o) => { const g = malha(new THREE.BoxGeometry(w, h, d), cor, o); g.position.set(x, y, z); return g; };
const placaTex = (w, h, desenhar) => new THREE.MeshLambertMaterial({ map: textura(desenhar, w, h) });
function tampoComTextura(w, d, y, x, z, mat) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; return p;
}

const texPlaca = textura((c, W, H) => {
  c.fillStyle = '#2f7a4c'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(190,230,190,.25)'; c.lineWidth = 2;
  for (let i = 0; i < 60; i++) { c.beginPath(); const x = (i * 97) % W, y = (i * 53) % H; c.moveTo(x, y); c.lineTo(x + 40 + (i % 5) * 20, y); c.lineTo(x + 60 + (i % 5) * 20, y + 20); c.stroke(); }
  c.fillStyle = '#1b1d22'; for (let i = 0; i < 40; i++) c.fillRect((i * 131) % W, (i * 71) % H, 10 + (i % 3) * 6, 8 + (i % 4) * 4);
  c.fillStyle = '#c9a227'; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc((i * 151) % W, (i * 89) % H, 4, 0, 7); c.fill(); }
}, 1024, 640);

const texBateria = (titulo, linhas) => textura((c, W, H) => {
  c.fillStyle = '#1c1d22'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#e9e9ec'; c.fillRect(W * 0.08, H * 0.12, W * 0.84, H * 0.76);
  c.fillStyle = '#1c1d22'; c.font = '700 40px Geist, sans-serif'; c.fillText(titulo, W * 0.12, H * 0.3);
  c.font = '500 24px Geist Mono, monospace'; linhas.forEach((l, i) => c.fillText(l, W * 0.12, H * 0.45 + i * 34));
}, 512, 220);

const texGaiola = textura((c, W, H) => {
  c.fillStyle = '#b7bcc4'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#7d828b'; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(40 + i * 70, 40 + j * 70, 14, 0, 7); c.fill(); }
}, 460, 320);

export function t480(opcoes = {}) {
  const g = new THREE.Group();
  const W = 336, D = 232;
  const pecas = {}, pontos = {}, rotulos = {};

  // carcaça (base de alumínio/magnésio escura) com borda
  g.add(caixa(W, 4, D, 0x2b2d33, 0, 2, 0));
  for (const [w, d, x, z] of [[W, 4, 0, -D / 2 + 2], [W, 4, 0, D / 2 - 2], [4, D, -W / 2 + 2, 0], [4, D, W / 2 - 2, 0]]) g.add(caixa(w, 14, d, 0x2b2d33, x, 7, z));

  // placa-mãe
  const placa = new THREE.Mesh(new THREE.BoxGeometry(250, 1.6, 150), [null, null, new THREE.MeshLambertMaterial({ map: texPlaca }), null, null, null].map(m => m || new THREE.MeshLambertMaterial({ color: 0x2f7a4c })));
  placa.position.set(0, 4.8, -30); placa.receiveShadow = true; g.add(placa);

  // bateria traseira (removível por fora) e bateria interna
  const batTras = caixa(170, 9, 52, 0x1c1d22, -10, 9, -86);
  batTras.add(tampoComTextura(150, 40, 4.6, 0, 0, new THREE.MeshLambertMaterial({ map: texBateria('Battery 61+', ['10.8V  24Wh', 'Li-ion']) })));
  g.add(batTras); pecas.batTras = batTras; rotulos.batTras = ['bateria traseira (sai por fora)', V(-10, 18, -86)];

  const batInt = caixa(186, 8, 66, 0x1c1d22, 46, 8.5, 72);
  batInt.add(tampoComTextura(170, 54, 4.1, 0, 0, new THREE.MeshLambertMaterial({ map: texBateria('Lenovo', ['11.46V  24Wh', 'Li-ion  01AV421']) })));
  g.add(batInt); pecas.batInt = batInt; rotulos.batInt = ['bateria interna', V(46, 18, 72)];
  // conector da bateria interna (o que se solta antes de mexer)
  const conBat = caixa(22, 4, 8, 0xe9e9ec, -54, 7, 44);
  g.add(conBat); pecas.conBat = conBat; rotulos.conBat = ['conector da bateria interna', V(-54, 14, 44)];
  g.add(caixa(4, 2, 14, 0x23263a, -50, 6, 54, { contorno: false }));

  // compartimento do HD/SSD de 2,5"
  const gaiola = caixa(102, 9, 72, 0xb7bcc4, -112, 8.5, 72);
  gaiola.add(tampoComTextura(102, 72, 4.6, 0, 0, new THREE.MeshLambertMaterial({ map: texGaiola })));
  g.add(gaiola); pecas.gaiola = gaiola; rotulos.gaiola = ['HD/SSD 2,5"', V(-112, 18, 72)];

  // memórias (duas, uma sobre a outra, com blindagem)
  for (let i = 0; i < 2; i++) g.add(caixa(68, 1.2, 30, 0x1d4f2e, 10, 6.5 + i * 3.4, -22));
  for (let k = 0; k < 4; k++) g.add(caixa(9, 1.4, 7, 0x1a1a1a, -12 + k * 15, 10.4, -22, { contorno: false }));
  rotulos.ram = ['memória RAM (2 slots)', V(10, 16, -22)];

  // SSD M.2
  g.add(caixa(22, 2, 80, 0x1a1a1a, -60, 6.6, -10));
  rotulos.m2 = ['SSD M.2', V(-60, 12, -10)];

  // placa Wi-Fi com antenas
  g.add(caixa(22, 2, 30, 0x2a5b96, -118, 6.6, -40));
  for (const [cor, dz] of [[0x111111, -6], [0x9aa0ad, 6]]) g.add(caixa(60, 1.2, 1.2, cor, -148, 7.5, -40 + dz, { contorno: false }));
  rotulos.wifi = ['placa Wi-Fi', V(-118, 12, -40)];

  // CPU, heatpipe, ventoinha
  g.add(caixa(46, 3, 36, 0x8a8f9c, 52, 7, -48));
  g.add(caixa(110, 2.5, 10, 0xc9813a, 92, 9, -48, { contorno: false }));
  const fan = malha(new THREE.CylinderGeometry(28, 28, 9, 28), 0x23263a); fan.position.set(124, 9, -46); g.add(fan);
  const helice = malha(new THREE.CylinderGeometry(20, 20, 1, 9), 0x3a3d48, { contorno: true }); helice.position.set(124, 13.8, -46); g.add(helice);
  pecas.helice = helice; rotulos.fan = ['ventoinha e dissipador', V(124, 20, -46)];

  // bateria da BIOS (CMOS)
  const cmos = malha(new THREE.CylinderGeometry(10, 10, 3, 20), 0xc9ccd2); cmos.position.set(146, 7, -96); g.add(cmos);
  g.add(caixa(1.2, 1.2, 26, 0xe0b62a, 140, 6, -82, { contorno: false }));
  rotulos.cmos = ['bateria da BIOS', V(146, 12, -96)];

  // alto-falantes
  for (const x of [-150, 150]) g.add(caixa(22, 6, 40, 0x1c1d22, x, 6, 92));

  // entrada de energia (DC-in) na lateral esquerda, cabinho até a placa
  const porta = caixa(6, 6, 12, 0x111111, -W / 2 - 1, 9, -72);
  g.add(porta);
  const pinoPorta = caixa(2, 2.4, 7, 0xd9a515, -W / 2 + 1.5, 9, -72, { contorno: false });
  g.add(pinoPorta);
  const cabo = new THREE.CatmullRomCurve3([V(-W / 2 + 4, 9, -70), V(-150, 9, -66), V(-136, 7, -64)]);
  for (const [cor, dz] of [[0xc9362a, -1.2], [0x111111, 1.2]]) {
    const pts = cabo.getPoints(10).map(p => p.clone().add(V(0, 0, dz)));
    g.add(malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.9, 6), cor, { contorno: false }));
  }
  const conDC = caixa(10, 4, 8, 0xe9e9ec, -132, 7, -64); g.add(conDC);
  rotulos.dcin = ['DC-in: entrada do carregador', V(-W / 2, 20, -72)];
  // proteção de entrada: MOSFETs e capacitor logo depois do conector
  for (let i = 0; i < 2; i++) g.add(caixa(5, 1.4, 6, 0x111111, -116 + i * 8, 6.2, -64, { contorno: false }));
  const capac = malha(new THREE.CylinderGeometry(2.6, 2.6, 5, 12), 0x23263a); capac.position.set(-98, 8, -64); g.add(capac);
  rotulos.mosfet = ['proteção de entrada', V(-112, 12, -64)];
  // parafuso de terra (metal da carcaça)
  const terra = malha(new THREE.CylinderGeometry(2.4, 2.4, 2, 12), 0xc9ccd2); terra.position.set(-128, 6.2, -44); g.add(terra);
  rotulos.terra = ['terra (parafuso na carcaça)', V(-128, 12, -44)];

  pontos.porta = V(-W / 2 - 4, 9, -72);
  pontos.conector = V(-132, 9.4, -64);
  pontos.depois = V(-98, 10.8, -64);
  pontos.terra = V(-128, 7.4, -44);
  pontos.conBat = V(-54, 9.4, 44);

  return { objeto: g, pecas, pontos, rotulos, largura: W, profundidade: D };
}

// Carregador Lenovo (20 V) com plugue retangular "slim tip"
export function carregadorLenovo() {
  const g = new THREE.Group();
  g.add(caixa(110, 28, 50, 0x1c1d22, 0, 14, 0));
  const etq = textura((c, W, H) => { c.fillStyle = '#d9dbe0'; c.fillRect(0, 0, W, H); c.fillStyle = '#23263a'; c.font = '600 22px Geist Mono, monospace'; ['AC ADAPTER', 'OUTPUT 20V ⎓ 3.25A', '65W'].forEach((t, i) => c.fillText(t, 16, 38 + i * 34)); }, 256, 130);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(64, 32), new THREE.MeshLambertMaterial({ map: etq })); p.rotation.x = -Math.PI / 2; p.position.set(-14, 28.06, 0); g.add(p);
  const led = malha(new THREE.SphereGeometry(1.6, 10, 8), 0x444a44, { contorno: false });
  led.position.set(40, 28.5, 10); g.add(led);
  const plugue = new THREE.Group();
  plugue.add(caixa(26, 7, 11, 0x1c1d22, -13, 0, 0));
  plugue.add(caixa(9, 4.5, 8, 0xd9a515, 4.5, 0, 0, { contorno: false }));
  return { objeto: g, led, plugue, ponta: V(9, 0, 0) };
}
