// Sala de escritório em cm com um access point no teto e as áreas de cobertura de 2,4 e 5 GHz.
import * as THREE from 'three';
import { malha } from './pecas.js';
import { etiqueta } from './cena.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const W = 1200, D = 800, H = 300, AP = V(520, H - 4, 400);

function caixa(w, h, d, cor, x, y, z, o) { const g = malha(new THREE.BoxGeometry(w, h, d), cor, o); g.position.set(x, y, z); return g; }

function mesa(g, x, z) {
  g.add(caixa(140, 4, 70, 0xd9c7a5, x, 74, z), caixa(4, 72, 64, 0xb9a585, x - 66, 37, z, { contorno: false }), caixa(4, 72, 64, 0xb9a585, x + 66, 37, z, { contorno: false }));
  g.add(caixa(54, 32, 3, 0x2b2f36, x, 100, z - 22), caixa(6, 14, 6, 0x2b2f36, x, 82, z - 22, { contorno: false }));
  g.add(caixa(46, 90, 46, 0x3a3f4a, x, 45, z + 60, { contorno: false })); // cadeira
}

// cúpula de cobertura: meia esfera para baixo e o círculo onde ela encosta no chão
function cobertura(raio, cor) {
  const g = new THREE.Group(); g.userData.movel = true;
  const cup = new THREE.Mesh(new THREE.SphereGeometry(raio, 40, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
  cup.position.copy(AP); g.add(cup);
  const rChao = Math.sqrt(raio * raio - AP.y * AP.y);
  const anel = new THREE.Mesh(new THREE.RingGeometry(rChao - 8, rChao, 64), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
  anel.rotation.x = -Math.PI / 2; anel.position.set(AP.x, 1.5, AP.z); g.add(anel);
  const disco = new THREE.Mesh(new THREE.CircleGeometry(rChao, 64), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.1, depthWrite: false }));
  disco.rotation.x = -Math.PI / 2; disco.position.set(AP.x, 1, AP.z); g.add(disco);
  return g;
}

export function montarSalaAP(cena) {
  const g = new THREE.Group();
  g.add(caixa(W, 4, D, 0xefe9dc, W / 2, -2, D / 2, { contorno: false }));
  // duas paredes ao fundo, para não tampar a vista
  g.add(caixa(W, H, 8, 0xf6f1e6, W / 2, H / 2, -4), caixa(8, H, D, 0xf6f1e6, -4, H / 2, D / 2));
  // divisória de uma sala fechada, com porta
  g.add(caixa(8, H, 520, 0xe4ddcd, 900, H / 2, 260), caixa(8, 90, 200, 0xe4ddcd, 900, H - 45, 640));
  // teto: só uma moldura e uma placa em volta do AP
  const teto = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshBasicMaterial({ color: 0x23263a, transparent: true, opacity: 0.04, side: THREE.DoubleSide, depthWrite: false }));
  teto.rotation.x = Math.PI / 2; teto.position.set(W / 2, H, D / 2); g.add(teto);
  g.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W, 0.1, D)), new THREE.LineBasicMaterial({ color: 0x9aa0aa })).translateX(W / 2).translateY(H).translateZ(D / 2));
  // access point de teto, maior que o real para aparecer na sala
  const ap = new THREE.Group(); ap.position.copy(AP);
  const corpo = malha(new THREE.CylinderGeometry(26, 28, 8, 40), 0xf5f2ea); ap.add(corpo);
  const led = new THREE.Mesh(new THREE.TorusGeometry(14, 1.2, 6, 40), new THREE.MeshBasicMaterial({ color: 0x5ab0ff })); led.rotation.x = Math.PI / 2; led.position.y = -4.2; ap.add(led);
  g.add(ap);
  // cabo de rede com PoE: sobe pelo teto até a parede, rumo ao rack
  const cabo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(AP.x, H, AP.z), V(AP.x, H + 20, AP.z), V(300, H + 20, 400), V(10, H + 20, 400), V(10, H - 60, 400)]), 60, 2.5, 8);
  g.add(new THREE.Mesh(cabo, new THREE.MeshLambertMaterial({ color: 0x2a59c9 })));
  // mesas
  for (const [x, z] of [[200, 180], [380, 180], [200, 520], [380, 520], [660, 180], [660, 520], [1050, 200], [1050, 480]]) mesa(g, x, z);

  const c24 = cobertura(760, 0xe8862a), c5 = cobertura(470, 0x5753c9);
  g.add(c24, c5);
  const rotulos = [
    etiqueta('access point no teto, com PoE', V(AP.x, H + 40, AP.z)),
    etiqueta('cabo de rede: dados e energia', V(160, H + 40, 400)),
    etiqueta('2,4 GHz: vai mais longe', V(AP.x + 560, 6, AP.z + 380)),
    etiqueta('5 GHz: menor e mais rápido', V(AP.x + 220, 6, AP.z + 260)),
    etiqueta('parede: o 5 GHz perde mais força', V(900, H + 20, 120)),
  ];
  rotulos[2].userData.banda = '24'; rotulos[3].userData.banda = '5';
  rotulos.forEach(r => g.add(r));
  cena.definir({ objeto: g, congelar: true, sombra: 800 });
  return {
    mostrar(banda, on) {
      (banda === '24' ? c24 : c5).visible = on;
      rotulos.filter(r => r.userData.banda === banda).forEach(r => { r.visible = on; });
      cena.pedir();
    },
  };
}
