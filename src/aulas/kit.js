// Peças comuns das aulas animadas: multímetro com pontas e a animação entre dois estados.
import * as THREE from 'three';
import { multimetroReal, Ponta, BORNES } from '../three/multimetroReal.js';
import { V } from '../three/pecas.js';
import { etiqueta } from '../three/cena.js';
import { leitura } from '../logic.js';

// Multímetro na mesa com as duas pontas. `pontos` = onde as agulhas podem encostar.
export function bancadaMedicao(raiz, pos, pontos) {
  const M = multimetroReal(); M.objeto.position.copy(pos); raiz.add(M.objeto);
  const preta = new Ponta(0x2b2f36, raiz), verm = new Ponta(0xc9362a, raiz);
  const borne = k => BORNES[k].clone().add(pos).add(V(0, 1, 0));
  const mesa = {
    pretaPlug: pos.clone().add(V(70, 2, 70)), vermPlug: pos.clone().add(V(80, 2, 90)),
    pretaTip: pos.clone().add(V(-30, 3, 110)), vermTip: pos.clone().add(V(-20, 3, 125)),
  };
  const deitada = V(1, 0.12, 0.2);
  const visor = etiqueta('', pos.clone().add(V(0, 40, -50)), 'visor'); raiz.add(visor);
  return {
    M,
    alvo(est) {
      return {
        pretaPlug: est.preta === 'com' ? borne('com') : mesa.pretaPlug,
        vermPlug: est.vermelha === 'v' ? borne('v') : est.vermelha === 'a10' ? borne('a10') : mesa.vermPlug,
        pretaTip: est.pretaEm ? pontos[est.pretaEm] : mesa.pretaTip,
        vermTip: est.vermelhaEm ? pontos[est.vermelhaEm] : mesa.vermTip,
        pretaIncl: est.pretaEm ? (est.pretaIncl || V(0.3, 1, 0.5)) : deitada,
        vermIncl: est.vermelhaEm ? (est.vermIncl || V(0.55, 1, 0.35)) : deitada,
        chave: M.anguloDe(est.chave || 'off'),
      };
    },
    aplicar(e) {
      preta.colocar(e.pretaPlug, e.pretaTip, e.pretaIncl);
      verm.colocar(e.vermPlug, e.vermTip, e.vermIncl);
      M.chave.rotation.y = e.chave;
    },
    // L = resultado de leitura(); mostra no visor 3D e na etiqueta
    mostrar(L) { M.setVisor(L.visor, L.un); visor.element.textContent = L.visor ? `visor: ${L.visor} ${L.un}` : 'visor apagado'; },
  };
}

// Interpola cada campo de dois estados: vetores, números e o resto troca no fim
export function misturar(de, para, k) {
  const out = {};
  for (const key of Object.keys(para)) {
    const a = de[key], b = para[key];
    if (a?.isVector3 && b?.isVector3) out[key] = key.endsWith('Tip') && a.distanceTo(b) > 1 ? arco(a, b, k) : a.clone().lerp(b, k);
    else if (typeof a === 'number' && typeof b === 'number') out[key] = a + (b - a) * k;
    else out[key] = k < 1 ? a ?? b : b;
  }
  return out;
}
// A ponta sobe, vai e desce, em vez de atravessar as peças
function arco(a, b, k) { const p = a.clone().lerp(b, k); p.y += Math.sin(Math.PI * k) * 40; return p; }

// Leitura do multímetro quando a ponta vermelha encosta em um ponto com tensão `v`
export function medirTensao(est, v) {
  const pos = est.chave || 'off';
  if (pos === 'off') return { visor: '', un: '', nivel: 'ok', nota: '' };
  if (!est.pretaEm || !est.vermelhaEm || v == null) return leitura({ pos, alvo: { v: 0 } });
  return leitura({ pos, alvo: { v, fonte: true }, jack: est.vermelha === 'a10' ? 'a10' : 'v' });
}

// Controlador comum: guarda o estado atual, anima até o próximo e move a câmera
export function controlador(cena, { alvo, aplicar, aoPasso }) {
  let atual = null;
  return {
    async irPara(passo, cenario, animar = true) {
      const novo = alvo(passo.estado || {}, cenario);
      if (!atual) atual = novo;
      const info = aoPasso ? aoPasso(passo, cenario) : {};
      const de = atual;
      cena.pararTweens();
      await Promise.all([
        cena.focar(passo.foco[0], passo.foco[1], animar ? 1 : 0, passo.foco[2]),
        cena.tween(animar ? 1.3 : 0, k => aplicar(misturar(de, novo, k))),
      ]);
      atual = novo;
      return info;
    },
  };
}

export { V, etiqueta, THREE };
