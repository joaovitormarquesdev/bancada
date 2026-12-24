// Pacote com etiqueta que anda pelos trechos da cena. Entra em cena.fluxos, então só anda com a cena visível.
// viagens: [{ de, para, titulo, texto, cor, seg, tela, some }]; sem `de` é só uma pausa que muda a tela.
import * as THREE from 'three';
import { etiqueta } from './cena.js';

const NOS = ['pc', 'sw', 'rot', 'onu', 'op'], ARESTAS = ['pcSw', 'swRot', 'rotOnu', 'onuOp'];

export function criarCarteiro(cena, raiz, trechos, aoTela) {
  const g = new THREE.Group(); g.userData.movel = true; g.visible = false;
  const mat = new THREE.MeshBasicMaterial({ color: 0x2a59c9, depthTest: false }), papel = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false });
  // envelope sempre de frente para a câmera e por cima das paredes, para nunca sumir
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(26, 18), mat), frente = new THREE.Mesh(new THREE.PlaneGeometry(21, 13), papel), aba = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-10.5, 6.5, 0), new THREE.Vector3(0, -2, 0), new THREE.Vector3(10.5, 6.5, 0)]), mat);
  aba.geometry.setIndex([0, 1, 2]); [fundo, frente, aba].forEach((m, i) => { m.renderOrder = 50 + i; g.add(m); });
  const et = etiqueta('', new THREE.Vector3(0, 0, 0), 'pacote'); et.center.set(0.5, 1.55); g.add(et); raiz.add(g);
  const cache = {};
  function curva(de, para) {
    const id = de + para; if (cache[id]) return cache[id];
    const i = x => (NOS.includes(x) ? NOS.indexOf(x) : 5), volta = i(de) > i(para), [a, b] = volta ? [para, de] : [de, para], pts = [];
    for (let k = i(a); k < Math.min(i(b), 4); k++) pts.push(...trechos[ARESTAS[k]]);
    if (i(b) === 5) pts.push(...trechos[b === 'dns' ? 'opDns' : 'opSite']);
    if (volta) pts.reverse();
    const c = new THREE.CurvePath(); for (let k = 1; k < pts.length; k++) if (pts[k].distanceTo(pts[k - 1]) > 0.01) c.add(new THREE.LineCurve3(pts[k - 1], pts[k])); c.getLength(); return (cache[id] = c);
  }
  let lista = [], ini = null, atual = -1, repete = true;
  const PAUSA = 0.9, FIM = 1.8, escala = () => (cena.aspecto < 1 ? 1.5 : 1.15) * 1.25 / cena.camera.zoom;
  const fluxo = {
    vel: 0, mesh: g,
    posicionar(t) {
      if (!this.vel || !lista.length) return;
      if (ini === null) ini = t;
      let s = t - ini, n = 0;
      while (n < lista.length && s > lista[n].seg + PAUSA) { s -= lista[n].seg + PAUSA; n++; }
      if (n >= lista.length) { if (!repete) { this.vel = 0; g.visible = false; return; } if (s > FIM) { ini = t; atual = -1; } return; }
      const v = lista[n], k = Math.min(1, s / v.seg), anda = Boolean(v.de);
      if (n !== atual) { atual = n; g.visible = et.visible = anda; if (anda) { mat.color.set(v.cor || 0x2a59c9); et.element.innerHTML = `<b></b><span></span>`; et.element.firstChild.textContent = v.titulo; et.element.lastChild.textContent = v.texto || ''; et.element.style.setProperty('--c', '#' + mat.color.getHexString()); } }
      if (v.tela) aoTela({ ...v.tela, k: v.tela.k === undefined ? k : v.tela.k });
      if (!anda) return;
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      g.position.copy(curva(v.de, v.para).getPointAt(Math.min(0.9999, e))); g.quaternion.copy(cena.camera.quaternion);
      // pacote que se perde encolhe no fim do caminho
      g.scale.setScalar(escala() * (v.some && s > v.seg ? Math.max(0.01, 1 - (s - v.seg) / 0.5) : 1));
    },
  };
  return {
    fluxo,
    parar() { fluxo.vel = 0; lista = []; g.visible = et.visible = false; },
    rodar(viagens, emLaco = true) { lista = viagens; repete = emLaco; ini = null; atual = -1; fluxo.vel = lista.length ? 1 : 0; cena.pedir(); },
  };
}
