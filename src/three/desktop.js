// Computador de mesa genérico com a lateral aberta. Medidas em mm, Y para cima.
// Lateral aberta voltada para +Z, frente do gabinete em +X, traseira em -X.
import * as THREE from 'three';
import { malha, V } from './pecas.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const caixa = (w, h, d, cor, x, y, z, o) => { const g = malha(new THREE.BoxGeometry(w, h, d), cor, o); g.position.set(x, y, z); return g; };
const cilindro = (r, h, cor, o) => malha(new THREE.CylinderGeometry(r, r, h, 18), cor, o);

// Cores e funções dos 24 pinos do conector ATX, na numeração da norma
export const ATX24 = (() => {
  const cor = { laranja: 0xe8862a, preto: 0x1c1d22, vermelho: 0xc9362a, cinza: 0x9aa0aa, roxo: 0x7a4bb0, amarelo: 0xf0c419, azul: 0x2a59c9, verde: 0x2f9a4e, branco: 0xeeeeee, vazio: 0xece6d4 };
  const p = {};
  for (const n of [1, 2, 12, 13]) p[n] = ['laranja', '3,3 V'];
  for (const n of [3, 5, 7, 15, 17, 18, 19, 24]) p[n] = ['preto', 'terra'];
  for (const n of [4, 6, 21, 22, 23]) p[n] = ['vermelho', '5 V'];
  p[8] = ['cinza', 'PWR_OK']; p[9] = ['roxo', '5 V de espera']; p[10] = p[11] = ['amarelo', '12 V'];
  p[14] = ['azul', '-12 V']; p[16] = ['verde', 'PS_ON']; p[20] = ['vazio', 'sem fio nas fontes atuais'];
  return { cor, pinos: p };
})();
const PASSO = 4.2;
// posição do pino n no conector, em coordenadas locais (topo da carcaça)
// os pinos 11, 12, 23 e 24 ficam num bloco de 4 que solta (conector 20 + 4)
const VAO = 1.2;
export const pinoLocal = n => { const c = n <= 12 ? n - 1 : n - 13, f = n <= 12 ? 0 : 1; return V((c - 5.5) * PASSO + (c >= 10 ? VAO : 0) - VAO / 2, 10, (f - 0.5) * PASSO); };

// Conector de 24 pinos (Molex Mini-Fit Jr., passo de 4,2 mm), dividido em 20 + 4, com os fios saindo
// para cima (+Y local) até o chicote. O pino 20 vem vazio e o 13 tem também o fio marrom de medição do 3,3 V.
export function conector24() {
  const g = new THREE.Group(); g.userData.movel = true;
  const NYLON = 0xece6d4, larg20 = 10 * PASSO + 2, larg4 = 2 * PASSO + 2, prof = 2 * PASSO + 3;
  const x20 = pinoLocal(1).x + 4.5 * PASSO, x4 = pinoLocal(11).x + PASSO / 2;
  g.add(caixa(larg20, 10, prof, NYLON, x20, 5, 0));
  g.add(caixa(larg4, 10, prof, NYLON, x4, 5, 0));
  // trava: lingueta em cima da face dos pinos 13 a 24, com o gancho na ponta
  g.add(caixa(9, 2, 1.6, NYLON, x20 - PASSO / 2, 8, prof / 2 + 0.9));
  g.add(caixa(9, 1.6, 2.6, NYLON, x20 - PASSO / 2, 1.5, prof / 2 + 1.4));
  // furos de entrada dos fios, escuros, no topo
  const furos = [];
  for (let n = 1; n <= 24; n++) { const p = pinoLocal(n); const f = new THREE.BoxGeometry(PASSO - 1.4, 0.4, PASSO - 1.4); f.translate(p.x, 10.1, p.z); furos.push(f); }
  g.add(new THREE.Mesh(mergeGeometries(furos), new THREE.MeshLambertMaterial({ color: 0x8c8676 })));
  // fios: um tubo por pino, todos juntos numa geometria só com cor por vértice
  const tubos = [], cor = new THREE.Color(), topo = V(0, 34, 0);
  const tubo = (n, cHex, dx = 0) => {
    const p = pinoLocal(n), ini = V(p.x + dx, 10, p.z);
    const fim = topo.clone().add(V(p.x * 0.22 + dx, 0, p.z * 0.4));
    const curva = new THREE.CatmullRomCurve3([ini, ini.clone().add(V(0, 9, 0)), V((ini.x + fim.x) / 2, 24, (ini.z + fim.z) / 2), fim]);
    const geo = new THREE.TubeGeometry(curva, 10, 1.15, 6);
    cor.setHex(cHex); const cores = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < cores.length; i += 3) { cores[i] = cor.r; cores[i + 1] = cor.g; cores[i + 2] = cor.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(cores, 3)); tubos.push(geo);
  };
  for (let n = 1; n <= 24; n++) { if (n === 20) continue; tubo(n, ATX24.cor[ATX24.pinos[n][0]]); }
  tubo(13, 0x7a4a2a, 1.1);
  g.add(new THREE.Mesh(mergeGeometries(tubos), new THREE.MeshLambertMaterial({ vertexColors: true })));
  // jumper: clipe entre o pino 16 (verde) e o 15 (preto)
  const a = pinoLocal(16), b = pinoLocal(15);
  const curva = new THREE.CatmullRomCurve3([a.clone().add(V(0.6, 0, 0)), a.clone().add(V(0.6, 7, 0)), b.clone().add(V(-0.6, 7, 0)), b.clone().add(V(-0.6, 0, 0))]);
  const jumper = malha(new THREE.TubeGeometry(curva, 16, 0.6, 6), 0xb9bdc4, { contorno: false });
  jumper.visible = false; g.add(jumper);
  return { objeto: g, jumper };
}

export function desktop() {
  const g = new THREE.Group(), pecas = {}, rotulos = {};
  const L = 420, A = 450, P = 200, CHAPA = 0x3a3f4a;
  // gabinete: fundo, teto, frente, traseira e parede da placa
  g.add(caixa(L, 3, P, CHAPA, 0, 1.5, 0));
  g.add(caixa(L, 3, P, CHAPA, 0, A - 1.5, 0));
  g.add(caixa(3, A, P, 0x2b2f36, L / 2 - 1.5, A / 2, 0));
  g.add(caixa(3, A, P, CHAPA, -L / 2 + 1.5, A / 2, 0));
  g.add(caixa(L, A, 3, 0x30343c, 0, A / 2, -P / 2 + 1.5));
  for (const z of [-P / 2 + 10, P / 2 - 10]) for (const x of [-170, 170]) g.add(caixa(30, 10, 20, 0x1c1d22, x, -5, z, { contorno: false }));
  // botão power no topo, perto da frente
  const btn = cilindro(7, 3, 0x8a8f9c); btn.position.set(L / 2 - 30, A + 1.5, 40); g.add(btn);
  rotulos.botao = ['botão power do gabinete', V(L / 2 - 30, A + 8, 40)];

  // placa-mãe ATX na parede
  const zP = -P / 2 + 10;
  g.add(caixa(244, 305, 2, 0x26362c, -68, 283, zP));
  const zc = zP + 1;
  // cooler de torre
  g.add(caixa(40, 40, 6, 0xb9bdc4, -90, 360, zc + 3));
  g.add(caixa(50, 120, 110, 0x9aa0aa, -90, 360, zc + 70));
  const ventCooler = caixa(25, 120, 120, 0x23263a, -50, 360, zc + 70); g.add(ventCooler);
  rotulos.cooler = ['processador com cooler', V(-120, 430, zc + 110)];
  // memórias
  for (const x of [-22, -10]) g.add(caixa(5, 133, 32, 0x23263a, x, 350, zc + 16));
  rotulos.ram = ['memórias RAM', V(-16, 290, zc + 34)];
  // soquete de 24 pinos na borda da frente da placa
  g.add(caixa(14, 56, 10, 0xe9e9ec, 40, 330, zc + 5));
  pecas.soquete24 = V(40, 330, zc + 10);
  rotulos.soquete = ['soquete de 24 pinos', V(40, 368, zc + 12)];
  // EPS de 8 pinos do processador, no alto
  g.add(caixa(22, 12, 10, 0xe9e9ec, -150, 425, zc + 5));
  // placa de vídeo
  g.add(caixa(270, 40, 115, 0x1c1d22, -55, 230, zc + 58));
  for (const x of [-120, -30]) { const f = cilindro(38, 3, 0x30343c); f.position.set(x, 208, zc + 58); g.add(f); }
  g.add(caixa(3, 40, 115, 0x9aa0aa, -192, 230, zc + 58));
  rotulos.gpu = ['placa de vídeo', V(-55, 256, zc + 100)];
  // bateria do CMOS, speaker e pinos do painel frontal
  const cmos = cilindro(10, 3, 0xc9ccd3); cmos.rotation.x = Math.PI / 2; cmos.position.set(-10, 180, zc + 2); g.add(cmos);
  rotulos.cmos = ['bateria do CMOS', V(-10, 192, zc + 4)];
  g.add(caixa(12, 12, 10, 0x1c1d22, 20, 150, zc + 5));
  rotulos.speaker = ['speaker', V(20, 160, zc + 8)];
  g.add(caixa(20, 6, 6, 0xd9b45a, 40, 140, zc + 3, { contorno: false }));
  rotulos.painel = ['pinos do painel frontal', V(40, 132, zc + 6)];

  // fonte embaixo, atrás
  const fonte = new THREE.Group();
  fonte.add(caixa(150, 86, 140, 0x2b2f36, 0, 43, 0));
  const grade = cilindro(55, 2, 0x1c1d22, { contorno: false }); grade.position.set(0, 87, 0); fonte.add(grade);
  fonte.add(caixa(3, 20, 14, 0x1c1d22, -76, 60, 40));               // chave I/O na traseira
  fonte.add(caixa(3, 22, 30, 0x111111, -76, 30, 30));               // entrada do cabo de força
  fonte.add(caixa(40, 30, 3, 0x111111, 40, 50, 71, { contorno: false })); // saída do chicote
  fonte.position.set(-L / 2 + 80, 3, -10); g.add(fonte);
  pecas.fonte = fonte;
  pecas.saidaChicote = V(-L / 2 + 120, 53, 64);
  pecas.tomadaFonte = V(-L / 2 - 2, 33, 20);
  rotulos.fonte = ['fonte ATX', V(-L / 2 + 80, 100, 40)];
  // SSD SATA na frente
  g.add(caixa(100, 7, 70, 0x23263a, 140, 20, 10));
  rotulos.ssd = ['SSD SATA', V(140, 30, 10)];

  return { objeto: g, pecas, rotulos };
}
