// Access point em 3D: o aparelho aberto camada por camada (mm) e o andar com o mapa de sinal (cm).
import * as THREE from 'three';
import { malha } from './pecas.js';
import { etiqueta } from './cena.js';
import { montarEscritorioBase } from './escritorioBase.js';
import { SALA } from '../apSalaRegras.js';
import { sinalDe, corSinal } from '../sinalWifi.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const por = (g, x, y, z) => { g.position.set(x, y, z); return g; };
const caixa = (w, h, d, cor, x, y, z, o) => por(malha(new THREE.BoxGeometry(w, h, d), cor, o), x, y, z);
const cil = (r1, r2, h, cor, x, y, z, o, n = 48) => por(malha(new THREE.CylinderGeometry(r1, r2, h, n), cor, o), x, y, z);
const LISO = { contorno: false };

// ---------- o aparelho ----------
// `sobe`: altura da camada com o AP todo aberto
export const PARTES = [
  { id: 'tampa', nome: 'Tampa', sobe: 205, texto: 'Plástico, porque metal bloquearia o sinal. O anel de luz mostra o estado: azul fixo está no ar, piscando está atualizando ou sem rede.' },
  { id: 'ant5', nome: 'Antenas de 5 GHz', sobe: 118, texto: 'Pequenas, porque a onda do 5 GHz é curta. São várias para mandar partes diferentes dos dados ao mesmo tempo, o MIMO.' },
  { id: 'ant24', nome: 'Antenas de 2,4 GHz', sobe: 118, texto: 'Maiores, porque a onda tem mais que o dobro do comprimento. Ela contorna obstáculos melhor e por isso vai mais longe.' },
  { id: 'radios', nome: 'Rádios', sobe: 72, texto: 'Um para cada faixa, embaixo dessas blindagens de metal. Como são separados, o AP atende 2,4 e 5 GHz ao mesmo tempo.' },
  { id: 'cpu', nome: 'Processador', sobe: 72, texto: 'Cuida da criptografia da senha, das redes (SSIDs) e das etiquetas de VLAN. É ele que cansa quando há aparelhos demais.' },
  { id: 'porta', nome: 'Porta de rede com PoE', sobe: 72, texto: 'Um cabo só traz os dados e a energia. No switch, essa porta costuma ficar em trunk para levar a VLAN de cada rede Wi-Fi.' },
  { id: 'base', nome: 'Base de alumínio', sobe: 26, texto: 'Puxa o calor da placa para fora. AP não tem ventilador, então não cubra nem prenda perto de luminária quente.' },
  { id: 'suporte', nome: 'Suporte de teto', sobe: 0, texto: 'Vai parafusado no forro. O AP encaixa e gira um pouco até travar. Para tirar, gire no sentido contrário.' },
];

function dome() {
  const p = [[0, 20], [40, 19.4], [70, 17], [90, 12], [98, 5], [100, 0], [97, 0], [94, 4], [86, 10], [68, 14.6], [40, 16.8], [0, 17.4]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(p, 64);
}
const antena = (w, h, cor) => { const g = new THREE.Group(); g.add(caixa(w, 1, 9, cor, 0, h, 0), caixa(1, h, 9, cor, -w / 2 + 0.5, h / 2, 0, LISO), caixa(1, h, 3, cor, w / 6, h / 2, 0, LISO)); return g; };

export function montarAparelho(cena, { aoEscolher }) {
  const raiz = new THREE.Group(), g = {};
  for (const p of PARTES) { g[p.id] = new THREE.Group(); g[p.id].userData.parte = p.id; raiz.add(g[p.id]); }
  // tampa com o anel de luz
  const tampa = malha(dome(), 0xf6f5f1); tampa.children[0].material.side = THREE.DoubleSide; g.tampa.add(tampa);
  const luz = new THREE.Mesh(new THREE.TorusGeometry(27, 1.5, 10, 64), new THREE.MeshBasicMaterial({ color: 0x3f9bff })); luz.rotation.x = Math.PI / 2; luz.position.y = 19.4; g.tampa.add(luz);
  // antenas de metal estampado
  for (const a of [0.4, 1.97, 3.54, 5.11]) { const n = antena(15, 7, 0xd8b45c); n.position.set(Math.cos(a) * 62, 0, Math.sin(a) * 62); n.rotation.y = -a + Math.PI / 2; g.ant5.add(n); }
  for (const a of [1.18, 4.32]) { const n = antena(36, 8, 0xc98a4b); n.position.set(Math.cos(a) * 68, 0, Math.sin(a) * 68); n.rotation.y = -a + Math.PI / 2; g.ant24.add(n); }
  // placa: vai junto dos rádios
  g.radios.add(cil(84, 84, 1.8, 0x1f6b4c, 0, 0, 0));
  for (const [x, z, w, d] of [[-34, -26, 38, 34], [-34, 24, 32, 28]]) { g.radios.add(caixa(w, 5, d, 0xc9ced6, x, 3.4, z)); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) g.radios.add(cil(1.1, 1.1, 0.3, 0x7e8592, x + i * 8, 6, z + j * 8, LISO, 10)); }
  g.cpu.add(caixa(24, 3, 24, 0x23262d, 14, 2.4, -8), caixa(17, 0.4, 17, 0x3a3f4a, 14, 4.1, -8, LISO), caixa(10, 2, 15, 0x23262d, 38, 2, -10), caixa(10, 2, 15, 0x23262d, 38, 2, 8));
  const miudos = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4, 1.4, 1.4), new THREE.MeshLambertMaterial({ color: 0xc9b184 }), 60), M = new THREE.Matrix4();
  for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 20 + (i * 17) % 55; M.makeRotationY(i % 2 ? 0 : Math.PI / 2).setPosition(Math.cos(a) * r, 1.4, Math.sin(a) * r); miudos.setMatrixAt(i, M); } g.radios.add(miudos);
  // porta RJ45 com o cabo saindo
  g.porta.add(caixa(17, 14, 22, 0xb9bfc9, 26, 7.6, 44), caixa(12, 8, 1, 0x15171c, 26, 7.4, 55.2, LISO), caixa(11.4, 7.4, 20, 0xe6eef8, 26, 7.4, 63), caixa(3, 1.4, 14, 0xd2deee, 26, 11.6, 62, LISO));
  const cabo = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(26, 7.4, 72), V(26, 7, 92), V(34, 0, 118), V(56, -6, 150)]), 40, 3, 10), new THREE.MeshLambertMaterial({ color: 0x2a62cf })); cabo.castShadow = true; g.porta.add(cabo);
  // base com aletas
  g.base.add(cil(97, 93, 5, 0xaab1bd, 0, 0, 0)); for (let i = -4; i <= 4; i++) g.base.add(caixa(2, 5, 2 * Math.sqrt(74 ** 2 - (i * 14) ** 2), 0x8d95a3, i * 14, 5, 0, LISO));
  // suporte: aro, travas e parafusos
  const aro = new THREE.Shape(); aro.absarc(0, 0, 62, 0, 7); const miolo = new THREE.Path(); miolo.absarc(0, 0, 34, 0, 7, true); aro.holes.push(miolo);
  const geoAro = new THREE.ExtrudeGeometry(aro, { depth: 3, bevelEnabled: false, curveSegments: 40 }); geoAro.rotateX(-Math.PI / 2); g.suporte.add(malha(geoAro, 0xe4e2da));
  for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.5; g.suporte.add(cil(4.6, 4.6, 2, 0x9aa1ad, Math.cos(a) * 48, 4, Math.sin(a) * 48, {}, 18), caixa(5, 0.5, 1.2, 0x4b505c, Math.cos(a) * 48, 5.1, Math.sin(a) * 48, LISO)); const t = caixa(16, 5, 6, 0xcfccc2, Math.cos(a + 1) * 57, 4, Math.sin(a + 1) * 57); t.rotation.y = -a - 1 + Math.PI / 2; g.suporte.add(t); }

  const FECHADO = { suporte: 0, base: 7, radios: 13, cpu: 13, porta: 13, ant5: 14, ant24: 14, tampa: 11 };
  const LADO = { tampa: [104, 12, 0], ant5: [-84, 8, 20], ant24: [40, 10, -76], radios: [-86, 2, 6], cpu: [88, 4, -14], porta: [58, 4, 112], base: [-100, 0, 0], suporte: [66, 2, 0] };
  const rotulos = PARTES.map(p => { const e = etiqueta(p.nome, V(...LADO[p.id])); e.center.set(p.id === 'ant5' || p.id === 'radios' || p.id === 'base' ? 1 : 0, 0.5); e.element.classList.add('ap-etq'); e.element.dataset.parte = p.id; g[p.id].add(e); return e; });
  let k = 0, sel = null;
  const ALVO = [V(0, 14, 0), V(4, 114, 10)], ZOOM = cena.aspecto < 1 ? [1.25, 1.08] : [1.6, 1.02];
  const abrir = v => {
    k = v; for (const p of PARTES) g[p.id].position.y = FECHADO[p.id] + p.sobe * v;
    rotulos.forEach((r, i) => { r.visible = PARTES[i].id === sel || (v > 0.55 && cena.aspecto > 1); });
    cena.renderer.shadowMap.needsUpdate = true; cena.pedir();
  };
  // o enquadramento é medido com o aparelho aberto
  abrir(1); cena.ajustado = false; cena.definir({ objeto: raiz, sombra: 260 }); cena.dir.set(1, 0.72, 1.35).normalize(); cena.resetar(); abrir(0);
  const pintar = id => {
    sel = id;
    for (const p of PARTES) g[p.id].traverse(o => { if (!o.isMesh || !o.material.emissive) return; o.material.transparent = !!id && p.id !== id; o.material.opacity = id && p.id !== id ? 0.28 : 1; o.material.needsUpdate = true; });
    rotulos.forEach((r, i) => r.element.classList.toggle('sel', PARTES[i].id === id)); abrir(k);
  };
  return {
    abrir: (v, dur = 1.1) => { const de = k; cena.pararTweens(); cena.focar(ALVO[v], ZOOM[v], dur); return cena.tween(dur, q => abrir(de + (v - de) * q)); },
    selecionar: pintar,
    toque(raio) { const h = raio.intersectObject(raiz, true).find(x => x.object.isMesh); let o = h?.object; while (o && !o.userData.parte) o = o.parent; if (o) aoEscolher(o.userData.parte); return false; },
    get aberto() { return k > 0.5; },
  };
}

// ---------- o andar ----------
const TETO = SALA.pe * 100;

function pessoa() {
  const g = new THREE.Group();
  g.add(cil(38, 38, 2, 0xf5c84b, 0, 2, 0, LISO), cil(9, 8, 74, 0x33405e, -11, 40, 0, LISO, 14), cil(9, 8, 74, 0x33405e, 11, 40, 0, LISO, 14), cil(23, 19, 58, 0xe8792a, 0, 105, 0, {}, 20));
  g.add(por(malha(new THREE.SphereGeometry(17, 24, 18), 0xd9a27a, LISO), 0, 152, 0), por(malha(new THREE.SphereGeometry(18, 24, 12, 0, 7, 0, 1.45), 0x3b2a20, LISO), 0, 154, -1));
  const br = cil(6, 6, 44, 0xe8792a, 20, 116, 18, LISO, 12); br.rotation.x = 1.1; g.add(br);
  const cel = caixa(15, 28, 2.4, 0x15171c, 14, 128, 40); cel.rotation.x = -0.35; const tela = caixa(12.5, 24, 0.5, 0x8fc3ff, 14, 128.4, 38.6, LISO); tela.rotation.x = -0.35; g.add(cel, tela);
  g.scale.setScalar(1.25); return g;
}
function apDeTeto() {
  const g = new THREE.Group(); g.add(cil(38, 42, 10, 0xffffff, 0, 0, 0)); const l = new THREE.Mesh(new THREE.TorusGeometry(15, 2.6, 8, 40), new THREE.MeshBasicMaterial({ color: 0x3f9bff })); l.rotation.x = Math.PI / 2; l.position.y = 6; g.add(l);
  const fio = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, TETO, 6), new THREE.MeshBasicMaterial({ color: 0x23263a, transparent: true, opacity: 0.28 })); fio.position.y = -TETO / 2; g.add(fio);
  const pe = new THREE.Mesh(new THREE.RingGeometry(26, 32, 40), new THREE.MeshBasicMaterial({ color: 0x23263a, transparent: true, opacity: 0.5 })); pe.rotation.x = -Math.PI / 2; pe.position.y = 4 - TETO; g.add(pe);
  return g;
}

export function montarAndar(cena, { aoMover }) {
  // o mesmo escritório das outras cenas, mobiliado e com gente
  const { objeto: g } = montarEscritorioBase({ mostrarCabos: false, mostrarWifi: false }), W = SALA.w * 100, D = SALA.h * 100;
  const tela = document.createElement('canvas'); tela.width = SALA.w * 5; tela.height = SALA.h * 5;
  const tex = new THREE.CanvasTexture(tela); tex.colorSpace = THREE.SRGBColorSpace;
  const mapa = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.62, depthWrite: false })); mapa.rotation.x = -Math.PI / 2; mapa.position.set(W / 2, 4, D / 2); g.add(mapa);
  const nomes = [['Sala do rack', 190, 60], ['Suporte', 190, 880], ['Banheiros', 210, 1400], ['Financeiro', 800, 60], ['Operação', 1400, 60], ['Reunião', 2040, 60], ['Copa', 800, 1330], ['Infra e dev', 1330, 1440], ['Recepção', 2010, 1330]].map(([t, x, z]) => { const e = etiqueta(t, V(x, 210, z)); e.element.classList.add('ap-etq'); g.add(e); return { e, x, z }; });

  const gente = pessoa(), aps = [apDeTeto(), apDeTeto(), apDeTeto()]; g.add(gente, ...aps);
  for (const o of [gente, ...aps]) o.userData.movel = true;
  const balao = etiqueta('', V(0, 205, 0)); balao.element.className = 'ap-balao'; balao.center.set(0.5, 1); gente.add(balao);
  const raioM = new THREE.MeshBasicMaterial({ color: 0x1f9d55 }), feixe = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1, 10), raioM); feixe.userData.movel = true; g.add(feixe);
  const furos = [0, 1, 2, 3, 4].map(() => { const e = etiqueta('', V(0, 0, 0)); e.element.className = 'ap-perda'; if (cena.aspecto < 1) e.center.set(1.55, 0.5); e.visible = false; g.add(e); return e; });
  cena.ajustado = false; const emPe = cena.aspecto < 1; if (emPe) cena.dir.set(1.1, 1.75, 0.12).normalize(); else cena.dir.set(0.34, 1.3, 1.2).normalize();
  cena.definir({ objeto: g, sombra: 1700, congelar: true }); cena.resetar(); cena.focar(V(W / 2, 40, D / 2), emPe ? 1.16 : 1.5, 0);
  // abre espaço para a missão: à direita na tela larga, em cima no celular
  { const c = cena.camera; c.updateMatrixWorld(); const lado = V(1, 0, 0).transformDirection(c.matrixWorld), cima = V(0, 1, 0).transformDirection(c.matrixWorld); cena.focar(V(W / 2, 40, D / 2).addScaledVector(lado, emPe ? 0 : (c.right - c.left) / c.zoom * 0.13).addScaledVector(cima, emPe ? (c.top - c.bottom) / c.zoom * 0.17 : 0), c.zoom, 0); }

  function piso2(lista, banda) {
    const c = tela.getContext('2d'), n = 5;
    for (let i = 0; i < tela.width; i++) for (let j = 0; j < tela.height; j++) { let m = -120; for (const a of lista) m = Math.max(m, sinalDe(a, { x: (i + 0.5) / n, y: (j + 0.5) / n }, SALA.paredes, banda)); c.fillStyle = corSinal(m); c.fillRect(i, j, 1, 1); }
    tex.needsUpdate = true;
  }
  let ap = [], pega = null, soltura = V(0, 0, 0);
  const plano = new THREE.Plane(V(0, 1, 0), 0), lim = (v, m) => Math.min(m - 0.4, Math.max(0.4, v));
  const dentro = (raio, o) => raio.intersectObject(o, true).some(x => x.object.isMesh);
  return {
    desenhar({ aps: lista, pessoa: p, banda, sinal, qualidade, mapa: refazer }) {
      ap = lista; if (refazer) piso2(lista, banda);
      aps.forEach((m, i) => { m.visible = !!lista[i]; if (lista[i]) m.position.set(lista[i].x * 100, TETO, lista[i].y * 100); });
      nomes.forEach(n => { n.e.visible = cena.aspecto > 1 && Math.hypot(n.x - p.x * 100, n.z - 60 - p.y * 100) > 260; });
      gente.position.set(p.x * 100, 0, p.y * 100);
      const a = V(sinal.ap.x * 100, TETO - 8, sinal.ap.y * 100), b = V(p.x * 100 + 14, 150, p.y * 100 + 40), d = b.clone().sub(a);
      feixe.position.copy(a).addScaledVector(d, 0.5); feixe.scale.set(1, d.length(), 1); feixe.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); raioM.color.set(corSinal(sinal.dbm));
      balao.element.innerHTML = `<b>${Math.round(sinal.dbm)} dBm</b>${qualidade}`; balao.element.style.setProperty('--c', corSinal(sinal.dbm));
      furos.forEach((e, i) => { const f = sinal.paredes[i]; e.visible = !!f; if (f) { e.position.set(f.x * 100, 60, f.y * 100); e.element.textContent = `${f.mat === 'drywall' ? 'parede leve' : f.mat} −${f.perda} dB`; } });
      cena.renderer.shadowMap.needsUpdate = true; cena.pedir();
    },
    toque(raio) {
      const i = aps.findIndex((m, n) => ap[n] && dentro(raio, m.children[0]));
      pega = i >= 0 ? { ap: i, y: TETO } : dentro(raio, gente) ? { y: 0 } : null; if (!pega) return false;
      plano.constant = -pega.y; raio.ray.intersectPlane(plano, soltura); const o = pega.ap >= 0 ? aps[pega.ap] : gente; pega.dx = o.position.x - soltura.x; pega.dz = o.position.z - soltura.z; return true;
    },
    arrasta(raio) { if (pega && raio.ray.intersectPlane(plano, soltura)) aoMover(pega.ap ?? -1, { x: lim((soltura.x + pega.dx) / 100, SALA.w), y: lim((soltura.z + pega.dz) / 100, SALA.h) }, false); },
    solta() { if (pega) aoMover(pega.ap ?? -1, null, true); pega = null; },
    pegavel(raio) { return aps.some((m, n) => ap[n] && dentro(raio, m.children[0])) || dentro(raio, gente); },
  };
}
