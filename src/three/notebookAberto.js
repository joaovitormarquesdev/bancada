// Notebook genérico virado, sem a tampa de baixo (carcaça inspirada em um ThinkPad). Medidas em mm, Y para cima.
// Dobradiças em -Z (fundo da cena), frente em +Z. Carrega por um DC jack de plugue redondo, ligado à placa por um cabinho.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { malha, V } from './pecas.js';

function textura(desenhar, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  desenhar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const caixa = (w, h, d, cor, x, y, z, o) => { const g = malha(new THREE.BoxGeometry(w, h, d), cor, o); g.position.set(x, y, z); return g; };
const redonda = (w, h, d, r, cor, x, y, z, o) => { const g = malha(new RoundedBoxGeometry(w, h, d, 2, r), cor, { contorno: false, ...o }); g.position.set(x, y, z); return g; };
function adesivo(w, d, y, tex) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map: tex }));
  p.rotation.x = -Math.PI / 2; p.position.y = y; p.receiveShadow = true; return p;
}
const texto = (linhas, { fundo = '#e9e9ec', cor = '#1c1d22', w = 512, h = 220, tam = 26, titulo } = {}) => textura((c, W, H) => {
  c.fillStyle = fundo; c.fillRect(0, 0, W, H); c.fillStyle = cor;
  let y = H * 0.18;
  if (titulo) { c.font = `700 ${tam * 1.5}px Geist, sans-serif`; c.fillText(titulo, W * 0.06, y + tam); y += tam * 2; }
  c.font = `500 ${tam}px "Geist Mono", monospace`; linhas.forEach(l => { c.fillText(l, W * 0.06, y + tam); y += tam * 1.35; });
}, w, h);

const texPlaca = textura((c, W, H) => {
  c.fillStyle = '#2c6e46'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(200,235,200,.22)'; c.lineWidth = 2;
  for (let i = 0; i < 90; i++) { c.beginPath(); const x = (i * 97) % W, y = (i * 53) % H; c.moveTo(x, y); c.lineTo(x + 40 + (i % 5) * 20, y); c.lineTo(x + 60 + (i % 5) * 20, y + 20); c.stroke(); }
  c.fillStyle = '#16181c'; for (let i = 0; i < 70; i++) c.fillRect((i * 131) % W, (i * 71) % H, 8 + (i % 3) * 6, 6 + (i % 4) * 4);
  c.fillStyle = '#c9a227'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 151) % W, (i * 89) % H, 4, 0, 7); c.fill(); }
  c.fillStyle = '#d8d2c4'; for (let i = 0; i < 120; i++) c.fillRect((i * 173) % W, (i * 59) % H, 5, 3);
}, 1024, 640);

const texGaiola = textura((c, W, H) => {
  c.fillStyle = '#b7bcc4'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#7d828b'; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(40 + i * 70, 40 + j * 70, 13, 0, 7); c.fill(); }
}, 460, 320);

export function notebookAberto() {
  const g = new THREE.Group();
  const W = 336, D = 232;
  const pecas = {}, pontos = {}, rotulos = {};

  // carcaça com bordas arredondadas
  g.add(redonda(W, 4, D, 2, 0x2b2d33, 0, 2, 0));
  for (const [w, d, x, z] of [[W, 4, 0, -D / 2 + 2], [W, 4, 0, D / 2 - 2], [4, D, -W / 2 + 2, 0], [4, D, W / 2 - 2, 0]]) g.add(caixa(w, 14, d, 0x2b2d33, x, 7, z, { contorno: false }));

  // placa-mãe com textura de trilhas e componentes
  const placa = new THREE.Mesh(new THREE.BoxGeometry(250, 1.6, 150), new THREE.MeshLambertMaterial({ color: 0x2c6e46 }));
  placa.position.set(0, 4.8, -30); placa.receiveShadow = true; g.add(placa);
  const topo = adesivo(250, 150, 5.65, texPlaca); topo.position.set(0, 5.65, -30); g.add(topo);

  // portas na lateral esquerda: USB-C de carga, USB-C/Thunderbolt, USB-A, HDMI
  const portasEsq = [['usbc', -76, 9, 3.6], ['usba', -54, 13, 6], ['hdmi', -30, 15, 6]];
  for (const [k, z, larg, alt] of portasEsq) {
    g.add(caixa(3, alt + 1.2, larg + 1.2, 0x8a8f9c, -W / 2 + 0.5, 9, z, { contorno: false }));
    g.add(caixa(3.2, alt, larg, 0x0a0a0a, -W / 2 + 0.4, 9, z, { contorno: false }));
  }
  // portas na lateral direita: áudio, USB-A, RJ45
  for (const [z, larg, alt] of [[-80, 6, 6], [-60, 13, 6], [-34, 16, 13]]) g.add(caixa(3.2, alt, larg, 0x0a0a0a, W / 2 - 0.4, 9, z, { contorno: false }));
  // DC jack na lateral esquerda, preso na carcaça, com cabinho até o conector da placa
  const jack = malha(new THREE.CylinderGeometry(4.5, 4.5, 12, 16), 0x111111); jack.rotation.z = Math.PI / 2; jack.position.set(-W / 2 + 7, 9, -96); g.add(jack);
  const pino = malha(new THREE.CylinderGeometry(1, 1, 12.2, 8), 0xd9a515, { contorno: false }); pino.rotation.z = Math.PI / 2; pino.position.set(-W / 2 + 7, 9, -96); g.add(pino);
  for (const [cor, dz] of [[0xc9362a, -1.2], [0x111111, 1.2]]) {
    const pts = new THREE.CatmullRomCurve3([V(-W / 2 + 14, 9, -96 + dz), V(-146, 8, -92 + dz), V(-136, 7, -86 + dz)]).getPoints(12);
    g.add(malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.9, 6), cor, { contorno: false }));
  }
  g.add(caixa(10, 4, 8, 0xe9e9ec, -132, 7, -86)); // conector do cabinho na placa
  for (let i = 0; i < 2; i++) g.add(caixa(5, 1.3, 5, 0x111111, -118 + i * 8, 6.3, -86, { contorno: false }));
  const capEntrada = malha(new THREE.CylinderGeometry(2.4, 2.4, 4, 12), 0x23263a); capEntrada.position.set(-98, 7.7, -86); g.add(capEntrada);
  rotulos.dcjack = ['DC jack: entrada do carregador', V(-W / 2, 20, -96)];
  rotulos.conector = ['conector do cabinho na placa', V(-132, 14, -86)];
  rotulos.mosfet = ['proteção de entrada', V(-112, 13, -86)];

  // plaquinha do botão power, ligada por cabo flat a um conector ZIF da placa
  const placaPower = new THREE.Group(); placaPower.userData.movel = true;
  placaPower.add(caixa(34, 1.4, 18, 0x2c6e46, 0, 0, 0));
  const botao = new THREE.Group(); botao.userData.movel = true;
  botao.add(caixa(7, 3, 7, 0x8a8f9c, 0, 2, 0));
  botao.add(malha(new THREE.CylinderGeometry(2, 2, 1.6, 12), 0x23263a, { contorno: false }));
  botao.children[1].position.y = 4.2;
  botao.position.set(-6, 0.7, 0); placaPower.add(botao);
  for (const dz of [-5, 5]) placaPower.add(caixa(2.4, 0.3, 2.4, 0xd9b45a, 8, 0.85, dz, { contorno: false })); // pads de teste
  placaPower.position.set(150, 6.2, 34); g.add(placaPower);
  const flat = caixa(30, 0.3, 9, 0xd99a3a, 128, 5.9, 34, { contorno: false }); flat.userData.movel = true; g.add(flat);
  const zif = new THREE.Group(); zif.userData.movel = true; zif.position.set(110, 6.2, 34);
  zif.add(caixa(4, 2, 12, 0xe9e9ec, 0, 0, 0)); const trava = caixa(2, 1, 12, 0x1c1d22, -2, 1.4, 0, { contorno: false }); zif.add(trava);
  g.add(zif);
  pecas.placaPower = placaPower; pecas.botao = botao; pecas.flat = flat; pecas.trava = trava;
  rotulos.power = ['plaquinha do botão power', V(150, 14, 34)];
  rotulos.zif = ['conector ZIF do cabo flat', V(110, 12, 34)];

  // bateria traseira (sai por fora) e bateria interna, com etiqueta
  const batTras = redonda(170, 9, 52, 2.5, 0x1c1d22, -10, 9, -86);
  batTras.add(adesivo(146, 38, 4.6, texto(['10.8V  24Wh  Li-ion'], { titulo: 'Bateria externa' })));
  batTras.userData.movel = true;
  g.add(batTras); pecas.batTras = batTras; rotulos.batTras = ['bateria traseira (sai por fora)', V(-10, 18, -86)];

  const batInt = redonda(186, 8, 66, 2.5, 0x1c1d22, 46, 8.5, 72);
  batInt.add(adesivo(166, 52, 4.1, texto(['11.4V  24Wh  Li-ion', 'Não perfure, não aqueça'], { titulo: 'Bateria' })));
  g.add(batInt); rotulos.batInt = ['bateria interna', V(46, 18, 72)];
  const conBat = caixa(22, 4, 8, 0xe9e9ec, -54, 7, 44); conBat.userData.movel = true;
  g.add(conBat); pecas.conBat = conBat; rotulos.conBat = ['conector da bateria interna', V(-54, 14, 44)];
  for (const [cor, dx] of [[0xc9362a, -4], [0x111111, 0], [0xc9362a, 4]]) g.add(caixa(1.2, 1.2, 10, cor, -54 + dx, 5.8, 53, { contorno: false }));

  // compartimento do HD/SSD de 2,5"
  const gaiola = redonda(102, 9, 72, 1.5, 0xb7bcc4, -112, 8.5, 72);
  gaiola.add(adesivo(100, 70, 4.6, texGaiola));
  g.add(gaiola); rotulos.gaiola = ['HD/SSD 2,5"', V(-112, 18, 72)];

  // memórias: duas, com chips e etiqueta
  const etqRam = texto(['8GB 1Rx8 PC4-2400T'], { w: 256, h: 64, tam: 18 });
  for (let i = 0; i < 2; i++) {
    g.add(caixa(68, 1.2, 30, 0x1d4f2e, 10, 6.5 + i * 3.4, -22));
    for (let k = 0; k < 4; k++) g.add(caixa(9, 1.2, 7, 0x1a1a1a, -12 + k * 15, 7.6 + i * 3.4, -28, { contorno: false }));
  }
  const er = adesivo(30, 8, 0, etqRam); er.position.set(25, 10.6, -16); g.add(er);
  rotulos.ram = ['memória RAM (2 slots)', V(10, 16, -22)];

  // SSD M.2 2280 com etiqueta
  g.add(caixa(22, 2, 80, 0x1a1a1a, -60, 6.6, -10));
  const em2 = adesivo(18, 50, 0, texto(['NVMe', '256GB'], { w: 128, h: 320, tam: 26, fundo: '#2a2c33', cor: '#e9e9ec' })); em2.position.set(-60, 7.65, -14); g.add(em2);
  rotulos.m2 = ['SSD M.2', V(-60, 12, -10)];

  // placa Wi-Fi com antenas
  g.add(caixa(22, 2, 30, 0x2a5b96, -118, 6.6, -40));
  for (const [cor, dz] of [[0x111111, -6], [0x9aa0ad, 6]]) g.add(caixa(60, 1.2, 1.2, cor, -148, 7.5, -40 + dz, { contorno: false }));
  rotulos.wifi = ['placa Wi-Fi', V(-118, 12, -40)];

  // CPU, heatpipe de cobre, dissipador com aletas e ventoinha com hélice
  g.add(caixa(46, 3, 36, 0x8a8f9c, 52, 7, -48));
  g.add(caixa(110, 2.5, 10, 0xc9813a, 92, 9, -48, { contorno: false }));
  const aletas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.6, 8, 26), new THREE.MeshLambertMaterial({ color: 0xb9bdc4 }), 16);
  const m = new THREE.Matrix4(); for (let i = 0; i < 16; i++) { m.makeTranslation(96 + i * 1.3, 9, -88); aletas.setMatrixAt(i, m); }
  g.add(aletas);
  const fan = malha(new THREE.CylinderGeometry(28, 28, 9, 28), 0x23263a); fan.position.set(124, 9, -46); g.add(fan);
  const helice = new THREE.Group(); helice.position.set(124, 13.8, -46);
  for (let i = 0; i < 9; i++) { const pa = caixa(16, 0.8, 5, 0x3a3d48, 13, 0, 0, { contorno: false }); const piv = new THREE.Group(); piv.rotation.y = i * 2 * Math.PI / 9; pa.rotation.x = 0.35; piv.add(pa); helice.add(piv); }
  const cubo = malha(new THREE.CylinderGeometry(6, 6, 2, 16), 0x2b2d33); helice.add(cubo);
  g.add(helice); pecas.helice = helice; rotulos.fan = ['ventoinha e dissipador', V(124, 20, -46)];

  // bateria da BIOS (CMOS) com fio
  const cmos = malha(new THREE.CylinderGeometry(10, 10, 3, 20), 0xc9ccd2); cmos.position.set(146, 7, -96); g.add(cmos);
  g.add(caixa(1.2, 1.2, 26, 0xe0b62a, 140, 6, -82, { contorno: false }));
  rotulos.cmos = ['bateria da BIOS', V(146, 12, -96)];

  // alto-falantes
  for (const x of [-150, 150]) g.add(redonda(22, 6, 40, 2, 0x1c1d22, x, 6, 92));

  // parafusos (cabeça Phillips)
  const posParaf = [[-150, -100], [-60, -110], [30, -110], [150, -60], [150, 20], [80, 20], [-20, 20], [-150, 30], [-150, -10], [100, 100], [-60, 100], [10, 40], [-128, -56]];
  const paraf = new THREE.InstancedMesh(new THREE.CylinderGeometry(2.4, 2.4, 1.6, 12), new THREE.MeshLambertMaterial({ color: 0xc9ccd2 }), posParaf.length);
  posParaf.forEach(([x, z], i) => { m.makeTranslation(x, 6.4, z); paraf.setMatrixAt(i, m); });
  g.add(paraf);
  rotulos.terra = ['terra: parafuso na carcaça', V(-128, 12, -56)];

  pontos.porta = V(-W / 2 - 6, 9, -96);
  pontos.conector = V(-132, 9.4, -86);
  pontos.depois = V(-98, 9.9, -86);
  pontos.terra = V(-128, 7.4, -56);

  return { objeto: g, pecas, pontos, rotulos };
}

// Carregador comum de 19 V com plugue redondo
export function carregador19() {
  const g = new THREE.Group();
  g.add(redonda(100, 28, 50, 6, 0x1c1d22, 0, 14, 0));
  const etq = adesivo(64, 34, 28.06, texto(['INPUT 100-240V~', 'OUTPUT 19.5V⎓3.33A', '⊖-◖-⊕  centro positivo'], { titulo: 'AC ADAPTER', w: 360, h: 190, tam: 22, fundo: '#d9dbe0' }));
  etq.position.set(-10, 28.06, 0); g.add(etq);
  const led = malha(new THREE.SphereGeometry(1.6, 10, 8), 0x444a44, { contorno: false });
  led.position.set(38, 28.5, 12); g.add(led);
  const plugue = new THREE.Group(); plugue.userData.movel = true;
  const corpo = malha(new THREE.CylinderGeometry(4.5, 4.5, 24, 14), 0x1c1d22); corpo.rotation.z = Math.PI / 2; corpo.position.x = -12; plugue.add(corpo);
  const ponta = malha(new THREE.CylinderGeometry(2.75, 2.75, 10, 14, 1, true), 0xb9bdc4, { contorno: false }); ponta.rotation.z = Math.PI / 2; ponta.position.x = 5; plugue.add(ponta);
  return { objeto: g, led, plugue };
}
