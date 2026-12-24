// Pequeno escritório em corte, em centímetros (Y para cima). Sala técnica à esquerda (x 0 a 190),
// sala de trabalho à direita (x 200 a 560). Paredes do fundo (z = 0) e da esquerda (x = 0) inteiras;
// a divisória entre as salas é de vidro, para o cabo aparecer atravessando por cima.
import * as THREE from 'three';
import { malha, V } from './pecas.js';
import { montarPessoa } from './escritorioBase.js';
import { telaNavegador } from './telaNavegador.js';

const caixa = (w, h, d, cor, x, y, z, o) => { const g = malha(new THREE.BoxGeometry(w, h, d), cor, o); g.position.set(x, y, z); return g; };
const U = 4.445; // uma unidade de rack, em cm

// tubo seguindo uma linha poligonal (cabos); devolve a malha e a curva
function caboReto(pontos, raio, cor, segs = 200) {
  const curva = new THREE.CurvePath();
  for (let i = 1; i < pontos.length; i++) curva.add(new THREE.LineCurve3(pontos[i - 1], pontos[i]));
  const geo = new THREE.TubeGeometry(curva, segs, raio, 6);
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: cor }));
  m.castShadow = true;
  return { malha: m, curva, geo };
}

export function escritorio() {
  const g = new THREE.Group(), pecas = {}, pontos = {}, rotulos = {};
  const H = 270;
  // pisos
  g.add(caixa(190, 4, 320, 0xd9d6cf, 95, -2, 160, { contorno: false }));
  g.add(caixa(360, 4, 320, 0xc9a77a, 380, -2, 160, { contorno: false }));
  for (let x = 210; x < 560; x += 30) g.add(caixa(1, 0.2, 320, 0xb8946a, x, 0.1, 160, { contorno: false, sombra: false }));
  // paredes do fundo e da esquerda
  const paredeFundo = caixa(580, H, 10, 0xf2efe8, 280, H / 2, -5); g.add(paredeFundo); pecas.paredeFundo = paredeFundo;
  g.add(caixa(10, H, 330, 0xf2efe8, -5, H / 2, 155));
  // rodapé
  g.add(caixa(570, 8, 1.5, 0xe2ddd2, 285, 4, 0.8, { contorno: false }));
  // divisória de vidro com vão de porta (z 200 a 290)
  const vidro = new THREE.MeshLambertMaterial({ color: 0xbfd8e6, transparent: true, opacity: 0.28, depthWrite: false });
  for (const [z0, z1] of [[0, 200], [290, 320]]) {
    const geo = new THREE.BoxGeometry(6, H, z1 - z0);
    const m = new THREE.Mesh(geo, vidro); m.position.set(195, H / 2, (z0 + z1) / 2); g.add(m);
    const borda = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x6a7a86 })); borda.position.copy(m.position); g.add(borda);
  }
  g.add(caixa(6, 40, 90, 0xf2efe8, 195, H - 20, 245)); // bandeira acima da porta
  // janela na sala de trabalho
  g.add(caixa(90, 110, 2, 0x9cc3da, 300, 150, 0.5, { sombra: false }));
  g.add(caixa(2, 110, 3, 0xe9e9ec, 300, 150, 1));

  // ---------- sala técnica: rack de piso, 24U ----------
  const RX = 90, RZ = 32, RW = 60, RD = 60, RH = 24 * U + 12;
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(caixa(4, RH, 4, 0x2b2f36, RX + dx * (RW / 2 - 2), RH / 2, RZ + dz * (RD / 2 - 2)));
  g.add(caixa(RW, 4, RD, 0x2b2f36, RX, RH - 2, RZ));
  g.add(caixa(RW, 6, RD, 0x2b2f36, RX, 3, RZ));
  g.add(caixa(RW - 8, RH - 10, 1, 0x3a3f4a, RX, RH / 2, RZ - RD / 2 + 3, { contorno: false })); // fundo do rack
  const frente = RZ + RD / 2 - 6;
  const yU = n => 6 + (n - 0.5) * U; // centro da unidade n, contando de baixo
  // patch panel (U22), organizador (U21), switch (U20), bandeja com roteador (U17), nobreak (U1 e U2)
  const pp = caixa(48.3, U - 0.4, 8, 0xd9dbe0, RX, yU(22), frente - 4); g.add(pp);
  const portaX = n => RX - 21 + (n - 1) * (42 / 23);
  for (let n = 1; n <= 24; n++) g.add(caixa(1.3, 1.2, 0.4, 0x1c1d22, portaX(n), yU(22), frente, { contorno: false, sombra: false }));
  g.add(caixa(2.4, 2.2, 0.3, 0xf5c84b, portaX(7), yU(22), frente - 0.1, { contorno: false, sombra: false }));
  g.add(caixa(48.3, U - 0.4, 6, 0x1c1d22, RX, yU(21), frente - 3));
  g.add(caixa(44, U - 0.4, 26, 0xe9e9ec, RX, yU(20), frente - 13));
  const ledsSwitch = [];
  for (let n = 1; n <= 24; n++) {
    g.add(caixa(1.3, 1.2, 0.4, 0x1c1d22, portaX(n), yU(20) - 0.5, frente, { contorno: false, sombra: false }));
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.3), new THREE.MeshBasicMaterial({ color: n % 3 ? 0x6fd16a : 0x444a44 }));
    led.position.set(portaX(n), yU(20) + 1.2, frente + 0.1); g.add(led); ledsSwitch.push(led);
  }
  g.add(caixa(48.3, 1.5, 30, 0x2b2f36, RX, yU(16) - 2, frente - 15));
  g.add(caixa(24, 4, 16, 0xf2efe8, RX - 8, yU(16) + 1, frente - 12));
  const ledRot = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.3), new THREE.MeshBasicMaterial({ color: 0x6fd16a }));
  ledRot.position.set(RX - 8, yU(16) + 1.5, frente - 3.9); g.add(ledRot);
  g.add(caixa(44, 2 * U - 0.4, 42, 0x1c1d22, RX, yU(1.5), frente - 21));
  const visorNb = new THREE.Mesh(new THREE.BoxGeometry(9, 3.5, 0.3), new THREE.MeshBasicMaterial({ color: 0x9ed1ff }));
  visorNb.position.set(RX - 10, yU(1.5), frente + 0.2); g.add(visorNb);
  // tomada do nobreak na parede e o cabo dele
  g.add(caixa(8, 12, 3, 0xf2efe8, 150, 30, 1.5));
  g.add(caboReto([V(RX + 18, yU(1.5), frente - 40), V(RX + 18, 10, frente - 40), V(150, 10, 8), V(150, 26, 3)], 0.6, 0x1c1d22, 40).malha);
  pecas.ledsSwitch = ledsSwitch; pecas.visorNb = visorNb; pecas.ledRot = ledRot;
  rotulos.rack = ['rack de 19 polegadas, 24U', V(RX, RH + 14, RZ)];
  rotulos.pp = ['patch panel', V(RX - 34, yU(22) + 3, frente)];
  rotulos.sw = ['switch', V(RX - 34, yU(20), frente)];
  rotulos.rot = ['roteador', V(RX + 22, yU(16) + 4, frente)];
  rotulos.nb = ['nobreak', V(RX - 34, yU(1.5), frente)];
  rotulos.p7 = ['porta 07', V(portaX(7), yU(22) + 5, frente)];

  // patch cord do rack: porta 07 do patch panel até a porta 07 do switch, com folga
  const ini = V(portaX(7), yU(22), frente + 0.5), fim = V(portaX(7), yU(20) - 0.5, frente + 0.5);
  const curvaRack = new THREE.CatmullRomCurve3([ini, ini.clone().add(V(0, 0, 3)), V(portaX(7) + 6, (yU(22) + yU(20)) / 2, frente + 7), fim.clone().add(V(0, 0, 3)), fim]);
  const patchRack = new THREE.Mesh(new THREE.TubeGeometry(curvaRack, 30, 0.45, 6), new THREE.MeshLambertMaterial({ color: 0x2a59c9 }));
  g.add(patchRack); pecas.patchRack = patchRack;
  // ponta solta, para o defeito "patch cord fora da porta do switch"
  const curvaSolta = new THREE.CatmullRomCurve3([ini, ini.clone().add(V(0, 0, 3)), V(portaX(7) + 8, yU(21), frente + 9), V(portaX(7) + 12, yU(19) - 4, frente + 10)]);
  const patchSolto = new THREE.Mesh(new THREE.TubeGeometry(curvaSolta, 30, 0.45, 6), new THREE.MeshLambertMaterial({ color: 0x2a59c9 }));
  patchSolto.visible = false; g.add(patchSolto); pecas.patchSolto = patchSolto;

  // ---------- caminho do cabo fixo ----------
  const TY = 232, TZ = 16; // eletrocalha a 2,32 m do chão, encostada na parede do fundo
  g.add(caixa(370, 6, 20, 0xc9ccd3, 255, TY - 3, TZ, { sombra: true }));
  g.add(caixa(370, 0.5, 18, 0xb9bdc4, 255, TY - 5.5, TZ, { contorno: false, sombra: false }));
  for (const x of [100, 190, 280, 370]) g.add(caixa(2, 40, 2, 0x9aa0aa, x, TY + 17, TZ)); // tirantes
  // leito vertical do rack até a eletrocalha
  g.add(caixa(12, TY - RH, 4, 0xc9ccd3, RX - 18, (TY + RH) / 2, RZ - RD / 2 + 4));
  // canaleta na parede da sala de trabalho até a tomada
  const CX = 430;
  const canaleta = caixa(5, TY - 40, 2.6, 0xf5f2ea, CX, 20 + (TY - 40) / 2 + 12, 1.3); g.add(canaleta); pecas.canaleta = canaleta;
  // modo "por dentro da parede": eletroduto corrugado amarelo embutido até uma caixa 4x2, com o reboco transparente por cima
  const embutido = new THREE.Group(); embutido.visible = false; embutido.userData.movel = true;
  const corr = new THREE.CatmullRomCurve3([V(CX, TY - 2, 1.3), V(CX, TY - 30, 1.3), V(CX, 40, 1.3)]);
  embutido.add(new THREE.Mesh(new THREE.TubeGeometry(corr, 60, 2.4, 10), new THREE.MeshLambertMaterial({ color: 0xf0c419, transparent: true, opacity: 0.7 })));
  for (let y = 44; y < TY - 4; y += 6) { const anel = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.35, 4, 12), new THREE.MeshLambertMaterial({ color: 0xd9a515 })); anel.rotation.x = Math.PI / 2; anel.position.set(CX, y, 1.3); embutido.add(anel); }
  embutido.add(caixa(12, 7, 5, 0xe8862a, CX, 30, -0.5, { contorno: true }));
  const reboco = new THREE.Mesh(new THREE.BoxGeometry(40, TY, 3), new THREE.MeshLambertMaterial({ color: 0xf2efe8, transparent: true, opacity: 0.35, depthWrite: false }));
  reboco.position.set(CX, TY / 2, 3); embutido.add(reboco);
  g.add(embutido); pecas.embutido = embutido;
  rotulos.eletroduto = ['eletroduto dentro da parede', V(CX + 14, 150, 3)];
  rotulos.caixa42 = ['caixa 4x2 embutida', V(CX + 12, 22, 4)];
  const tomada = caixa(10, 10, 4.5, 0xf5f2ea, CX, 30, 2.3); g.add(tomada);
  g.add(caixa(1.6, 1.4, 0.4, 0x1c1d22, CX, 30, 4.7, { contorno: false, sombra: false }));
  rotulos.calha = ['eletrocalha', V(150, TY + 8, TZ)];
  rotulos.leito = ['subida do rack', V(RX - 18, 180, RZ - RD / 2 + 4)];
  rotulos.vidro = ['o cabo passa por cima da divisória', V(195, TY - 40, TZ + 10)];
  rotulos.canaleta = ['canaleta', V(CX + 10, 140, 3)];
  rotulos.tomada = ['tomada de rede 07', V(CX, 40, 5)];

  // trajeto: do fundo do patch panel, sobe pelo leito, corre na eletrocalha, desce na canaleta
  const P = {
    patch: V(portaX(7), yU(22), frente - 8),
    fundoRack: V(RX - 18, yU(22), RZ - RD / 2 + 6),
    topoRack: V(RX - 18, RH + 4, RZ - RD / 2 + 6),
    calhaIni: V(RX - 18, TY - 2, TZ),
    divisoria: V(195, TY - 2, TZ),
    calhaFim: V(CX, TY - 2, TZ),
    desce: V(CX, TY - 2, 1.3),
    tomada: V(CX, 34, 1.3),
  };
  const fixo = caboReto(Object.values(P), 0.55, 0x5b8fd6, 260);
  g.add(fixo.malha);
  // destaque amarelo que cresce pelo trajeto, conforme os passos
  const destaque = new THREE.Mesh(new THREE.TubeGeometry(fixo.curva, 260, 1.6, 8), new THREE.MeshBasicMaterial({ color: 0xf5c84b, transparent: true, opacity: 0.55, depthWrite: false }));
  destaque.geometry.setDrawRange(0, 0); g.add(destaque);
  // fração do caminho em cada ponto, para o destaque parar no lugar certo
  const fr = {}; let acc = 0; const pts = Object.entries(P), tot = pts.reduce((s, [, p], i) => i ? s + p.distanceTo(pts[i - 1][1]) : 0, 0);
  pts.forEach(([k, p], i) => { if (i) acc += p.distanceTo(pts[i - 1][1]); fr[k] = acc / tot; });
  pecas.destaque = destaque; pecas.fracao = fr;

  // ---------- sala de trabalho ----------
  // mesa
  g.add(caixa(150, 3, 70, 0xe9dcc4, 455, 74, 40));
  for (const [x, z] of [[384, 8], [526, 8], [384, 72], [526, 72]]) g.add(caixa(4, 72, 4, 0x8a8f9c, x, 36, z));
  // monitor
  g.add(caixa(56, 34, 2.5, 0x1c1d22, 450, 108, 22));
  const navegador = telaNavegador(); navegador.malha.position.set(450, 108, 23.6); g.add(navegador.malha); pecas.navegador = navegador;
  g.add(caixa(4, 14, 4, 0x2b2f36, 450, 82, 18)); g.add(caixa(20, 1.5, 14, 0x2b2f36, 450, 76, 20));
  g.add(caixa(44, 2, 15, 0x2b2f36, 450, 76.5, 48)); // teclado
  g.add(caixa(6, 2, 10, 0x2b2f36, 485, 76.5, 50));
  // gabinete no chão, com a luz da placa de rede atrás
  g.add(caixa(20, 44, 45, 0x2b2f36, 510, 22, 42));
  const ledPC = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 0.8), new THREE.MeshBasicMaterial({ color: 0x6fd16a }));
  ledPC.position.set(500 - 0.2, 30, 22); g.add(ledPC); pecas.ledPC = ledPC;
  g.add(caixa(0.4, 1.6, 1.6, 0x1c1d22, 499.8, 28, 20, { contorno: false, sombra: false }));
  // cadeira
  g.add(caixa(46, 6, 46, 0x2b2f36, 450, 37, 106)); g.add(caixa(42, 42, 5, 0x2b2f36, 450, 70, 126)); g.add(caixa(4, 32, 4, 0x8a8f9c, 450, 18, 106));
  for (const a of [0, 1.26, 2.51, 3.77, 5.03]) g.add(caixa(26, 3, 4, 0x1c1d22, 450 + Math.cos(a) * 12, 3, 106 + Math.sin(a) * 12));
  montarPessoa(g, 450, 104, { sentado: true, rotY: Math.PI, corCamisa: 0xe8792a, corCalca: 0x33405e });
  // vaso de planta
  g.add(caixa(26, 30, 26, 0xc8a27a, 250, 15, 30)); g.add(malha(new THREE.SphereGeometry(24, 12, 8), 0x5a8a5a).translateX(250).translateY(52).translateZ(30));
  // batente do vão da porta (a porta fica de fora para não tapar o rack)
  g.add(caixa(8, 210, 4, 0xc9a77a, 195, 105, 200)); g.add(caixa(8, 210, 4, 0xc9a77a, 195, 105, 290)); g.add(caixa(8, 4, 94, 0xc9a77a, 195, 212, 245));
  // patch cord da mesa: tomada até a placa de rede do PC
  const curvaMesa = new THREE.CatmullRomCurve3([V(CX, 30, 5), V(CX, 22, 12), V(470, 4, 14), V(495, 6, 18), V(499.5, 28, 20)]);
  const patchMesa = new THREE.Mesh(new THREE.TubeGeometry(curvaMesa, 40, 0.5, 6), new THREE.MeshLambertMaterial({ color: 0x2a59c9 }));
  g.add(patchMesa); pecas.patchMesa = patchMesa;
  rotulos.pc = ['placa de rede do PC', V(500, 40, 22)];
  rotulos.patchMesa = ['patch cord da mesa', V(465, 14, 16)];
  rotulos.tecnica = ['sala técnica', V(95, 4, 250)];
  rotulos.trabalho = ['sala de trabalho', V(360, 4, 250)];

  // ---------- saída para a internet ----------
  // patch cord do switch ao roteador, cabo até a ONU na parede e a fibra até a operadora
  const fioDe = (pts, raio, cor) => { const c = new THREE.CatmullRomCurve3(pts); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, raio, 6), new THREE.MeshLambertMaterial({ color: cor }))); return c.getPoints(24); };
  const yRot = yU(16) + 1, trechos = {};
  trechos.swRot = fioDe([V(portaX(1), yU(20) - 0.5, frente + 0.5), V(portaX(1) - 3, yU(19), frente + 7), V(RX - 16, yRot + 4, frente + 6), V(RX - 16, yRot, frente - 3.5)], 0.45, 0xf0c419);
  trechos.rotOnu = fioDe([V(RX - 4, yRot, frente - 3.5), V(RX - 10, yRot + 2, frente + 8), V(40, 92, 82), V(12, 118, 104), V(6, 138, 110)], 0.5, 0x5a8a5a);
  g.add(caixa(5, 20, 28, 0xfbfaf6, 3, 150, 110));
  const ledsOnu = [0, 1, 2, 3].map(i => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2, 2), new THREE.MeshBasicMaterial({ color: 0x6fd16a })); l.position.set(5.8, 153, 119 - i * 6); g.add(l); return l; });
  pecas.ledsOnu = ledsOnu; rotulos.onu = ['ONU: a fibra chega aqui', V(6, 166, 110)];
  // a internet: uma ilha ao lado do escritório, com a operadora e os dois servidores
  const piso = new THREE.Shape(), X0 = -560, X1 = -70, Z0 = 0, Z1 = 330, R = 46;
  piso.moveTo(X0 + R, Z0); piso.lineTo(X1 - R, Z0); piso.quadraticCurveTo(X1, Z0, X1, Z0 + R); piso.lineTo(X1, Z1 - R); piso.quadraticCurveTo(X1, Z1, X1 - R, Z1); piso.lineTo(X0 + R, Z1); piso.quadraticCurveTo(X0, Z1, X0, Z1 - R); piso.lineTo(X0, Z0 + R); piso.quadraticCurveTo(X0, Z0, X0 + R, Z0);
  const geoPiso = new THREE.ExtrudeGeometry(piso, { depth: 6, bevelEnabled: false }); geoPiso.rotateX(Math.PI / 2); g.add(malha(geoPiso, 0xbcd4f2));
  const OP = V(-215, 0, 130), DNS = V(-395, 0, 60), WEB = V(-430, 0, 255);
  // operadora: armário e poste por onde a fibra desce
  g.add(caixa(60, 76, 46, 0xe9e9ec, OP.x, 38, OP.z), caixa(5, 190, 5, 0x8a8f9c, OP.x + 44, 95, OP.z), caixa(36, 4, 4, 0x8a8f9c, OP.x + 44, 182, OP.z));
  for (let i = 0; i < 4; i++) g.add(caixa(44, 3, 0.6, 0x9aa0aa, OP.x, 24 + i * 12, OP.z + 23.4, { contorno: false, sombra: false }));
  // servidor: gabinete alto com gavetas e luzes
  const servidor = (p, cor, n) => {
    g.add(caixa(58, n * 15 + 12, 50, 0x2b2f36, p.x, (n * 15 + 12) / 2, p.z)); const luzes = [];
    for (let i = 0; i < n; i++) { g.add(caixa(50, 11, 1, cor, p.x, 13 + i * 15, p.z + 25.4, { contorno: false, sombra: false })); for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 0.6), new THREE.MeshBasicMaterial({ color: 0x8ff08a })); l.position.set(p.x + 8 + k * 6, 13 + i * 15, p.z + 26.2); g.add(l); luzes.push(l); } }
    return luzes;
  };
  pecas.ledsDns = servidor(DNS, 0x5b4bc4, 5); servidor(WEB, 0x2a59c9, 7);
  trechos.onuOp = fioDe([V(3, 158, 110), V(-10, 196, 110), V(-90, 176, OP.z), V(OP.x + 44, 180, OP.z), V(OP.x + 36, 120, OP.z), V(OP.x + 28, 70, OP.z)], 1, 0xe8a020);
  const chao = (a, b) => fioDe([V(a.x - 30, 10, a.z + 6), V((a.x + b.x) / 2, 4, (a.z + b.z) / 2 + 10), V(b.x + 30, 10, b.z + 6)], 1.6, 0x2a59c9);
  trechos.opDns = chao(OP, DNS); trechos.opSite = chao(V(OP.x, 0, OP.z + 14), WEB);
  rotulos.internet = ['internet', V(-190, 4, 290)];
  rotulos.op = ['operadora', V(OP.x, 84, OP.z)];
  rotulos.dns = ['servidor DNS', V(DNS.x, 96, DNS.z)];
  rotulos.site = ['servidor da loja', V(WEB.x, 126, WEB.z)];
  rotulos.monitor = ['quem vai abrir o site', V(450, 142, 100)];

  // pontos para o fluxo de dados (switch até o PC)
  pontos.dados = [fim.clone(), ...curvaRack.getPoints(12).reverse(), ...Object.values(P), ...curvaMesa.getPoints(14)];
  // o caminho inteiro em trechos, da placa de rede do PC até os servidores
  trechos.pcSw = [...pontos.dados].reverse();
  pontos.trechos = trechos;
  return { objeto: g, pecas, rotulos, pontos };
}

export { U };
