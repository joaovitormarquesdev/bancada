// Montagens do módulo de notebooks.
import * as THREE from 'three';
import { notebook, carregador, plugue, monitorExterno, fio, trecho, multimetro3d, V } from './notebook.js';
import { etiqueta } from './cena.js';

const g = (...xs) => { const gr = new THREE.Group(); xs.forEach(x => x && gr.add(x.objeto || x)); return gr; };
const ponta = (de, para, cor) => g(fio(de, para, cor, 60, 1.4), trecho([para, V(para.x, para.y + 18, para.z)], cor, 2.4));

// Notebook no passo do diagnóstico
export function cenaNotebook(est) {
  const N = notebook(est);
  const grupo = g(N);
  if (est.carregador && est.base !== 'aberta') {
    const C = carregador(true);
    // como na mesa de verdade: a fonte fica atrás, à esquerda, e o cabo vem até a lateral
    C.objeto.position.set(-300, 0, -170);
    grupo.add(C.objeto);
    const saida = V(-300 + 55, 15, -170);
    grupo.add(fio(saida, V(N.dcjack.x - 24, N.dcjack.y, N.dcjack.z), 0x2b2f36, 30, 1.6).objeto);
    grupo.add(plugue(V(N.dcjack.x - 16, N.dcjack.y, N.dcjack.z), 1).objeto);
    if (est.medir) grupo.add(etiqueta('medir o plugue', V(N.dcjack.x - 60, 40, N.dcjack.z)));
  }
  if (est.monitor) {
    const M = monitorExterno(est.monitorImagem);
    M.objeto.position.set(330, 0, -60);
    grupo.add(M.objeto);
    grupo.add(fio(V(165, 9, -20), V(330, 20, -60), 0x2b2f36, 40, 1.4).objeto);
    grupo.add(etiqueta('HDMI', V(250, 60, -40)));
  }
  if (est.led !== undefined && est.base !== 'aberta') grupo.add(etiqueta(est.led ? 'LED aceso' : 'LED apagado', N.led));
  return { objeto: grupo, fluxos: [] };
}

// Aula do carregador: plugue P4 medido com o multímetro amarelo
export function cenaCarregador({ alvo, jack, visor, invertido }) {
  const ligado = alvo === 'p4';
  const C = carregador(ligado);
  C.objeto.position.set(-40, 0, -90);
  const grupo = g(C);
  const P = plugue(V(-60, 4.5, 40), 1);
  grupo.add(P.objeto);
  grupo.add(fio(V(-95, 15, -90), V(-73, 4.5, 40), 0x2b2f36, 14, 1.6).objeto);
  const M = multimetro3d(0, 0, visor);
  M.objeto.scale.setScalar(2); M.objeto.position.set(30, 0, -40);
  grupo.add(M.objeto);
  const js = k => M.jacks[k].clone().multiplyScalar(2).add(V(30, 0, -40));
  const jR = js(jack === 'a10' ? 'a10' : 'v'), jC = js('com');
  const [aV, aP] = invertido ? [P.fora, P.centro] : [P.centro, P.fora];
  const ponta2 = (de, para, cor) => g(fio(de, para, cor, 30, 1.2), trecho([para, V(para.x - 14, para.y + 10, para.z + 4)], cor, 2.2));
  grupo.add(ponta2(jR, aV, 0xc9362a), ponta2(jC, aP, 0x2b2f36));
  grupo.add(etiqueta('centro (+)', V(P.centro.x, P.centro.y + 8, P.centro.z)), etiqueta('lado de fora (−)', V(P.fora.x - 8, P.fora.y + 4, P.fora.z + 10)));
  grupo.add(etiqueta(ligado ? 'LED da fonte aceso' : 'LED da fonte apagado', V(0, 34, -80), ligado ? '' : 'perigo'));
  return { objeto: grupo, fluxos: [] };
}
