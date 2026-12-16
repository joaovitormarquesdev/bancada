// Aula: testar a entrada de energia (DC jack) do ThinkPad T480 com o multímetro.
// Cada passo descreve o estado final da bancada; a troca de passo anima do estado atual até ele.
import * as THREE from 'three';
import { t480, carregadorUSBC } from '../three/t480.js';
import { Cabo } from '../three/cabo.js';
import { multimetroReal, Ponta, BORNES } from '../three/multimetroReal.js';
import { fio, V } from '../three/pecas.js';
import { etiqueta } from '../three/cena.js';
import { leitura } from '../logic.js';

const MM = V(250, 0, 40);                 // onde o multímetro fica na mesa
const CARR = V(-330, 0, -150);            // carregador
const PORTA_FORA = V(-215, 9, -84);       // plugue antes de encaixar
const PORTA_DENTRO = V(-175, 9, -84);      // plugue encaixado na USB-C de carga

export const CENARIOS = {
  normal: { nome: 'Tudo certo', vbus: 't480in', depois: 't480out' },
  conector: { nome: 'Conector USB-C danificado', vbus: 'zero', depois: 'zero' },
  negociacao: { nome: 'Negociação USB-C falhou', vbus: 'usbc5', depois: 'usbc5' },
  protecao: { nome: 'Energia não passa da proteção', vbus: 't480in', depois: 'zero' },
};

export const PASSOS = [
  {
    titulo: 'Conheça o T480 por baixo',
    texto: 'O notebook está virado e sem a tampa de baixo. O T480 carrega pela USB-C da lateral esquerda, a que tem o símbolo de energia. A energia entra pelo conector, que é soldado na placa, passa pela proteção de entrada e só então alimenta o resto.',
    foco: [V(-20, 0, 0), 1.35],
    rotulos: ['usbc', 'batTras', 'batInt', 'ram', 'm2', 'gaiola', 'fan', 'cmos'],
    estado: {},
  },
  {
    titulo: 'Tire a bateria traseira',
    texto: 'No T480 a bateria de trás sai por fora, com as duas travas. Com ela no lugar, a leitura mistura a tensão da bateria com a do carregador.',
    foco: [V(-10, 0, -86), 1.5],
    rotulos: ['batTras'],
    estado: { semBatTras: true },
  },
  {
    titulo: 'Solte o conector da bateria interna',
    texto: 'A bateria interna fica ligada na placa por este conector. Puxe pelas laterais, sem forçar os fios. Outra opção é desativar a bateria interna na BIOS (Config, Power, Disable built-in battery).',
    foco: [V(-40, 0, 40), 2.2],
    rotulos: ['conBat'],
    estado: { semBatTras: true, semBatInt: true },
  },
  {
    titulo: 'Encaixe as pontas no multímetro',
    texto: 'A ponta preta vai sempre no borne COM, o de baixo. A vermelha vai no VΩmA, o do meio. O borne 10A, o de cima, é só para corrente alta: com a ponta ali, medir tensão vira curto.',
    foco: [MM.clone().add(V(10, 0, 30)), 2.6],
    estado: { semBatTras: true, semBatInt: true, preta: 'com', vermelha: 'v' },
  },
  {
    titulo: 'Gire a chave para V⎓ 200',
    texto: 'O carregador USB-C da Lenovo chega a 20 V. Na escala de 20 o limite é 19,99, então 20,1 V estoura e aparece só um "1". A de 200 mostra até 199,9 V com uma casa decimal: é a certa aqui.',
    foco: [MM.clone().add(V(-8, 0, 10)), 2.6],
    estado: { semBatTras: true, semBatInt: true, preta: 'com', vermelha: 'v', chave: 'v200' },
  },
  {
    titulo: 'Ponta preta no terra',
    texto: 'O terra é qualquer parte metálica ligada ao negativo, como este parafuso da carcaça. A ponta preta fica parada aqui durante todas as medidas.',
    foco: [V(-130, 0, -56), 2.4],
    rotulos: ['terra'],
    estado: { semBatTras: true, semBatInt: true, preta: 'com', vermelha: 'v', chave: 'v200', pretaEm: 'terra' },
  },
  {
    titulo: 'Ligue o carregador USB-C',
    texto: 'Encaixe o plugue na USB-C de carga com o carregador na tomada. Um carregador USB-C começa entregando 5 V. Ele só sobe para 20 V depois de conversar com o notebook, pelo chip de negociação que fica perto do conector.',
    foco: [V(-150, 0, -88), 2.2],
    rotulos: ['usbc', 'pd'],
    estado: { semBatTras: true, semBatInt: true, preta: 'com', vermelha: 'v', chave: 'v200', pretaEm: 'terra', carregador: true },
  },
  {
    titulo: 'Meça o VBUS, ao lado do conector',
    texto: 'Os pinos da USB-C são pequenos demais para a ponta. Por isso se mede no capacitor do VBUS, a linha de energia, logo ao lado do conector. Perto de 20 V: o carregador entregou e a negociação deu certo. 5 V: a energia chega, mas a negociação falhou.',
    foco: [V(-145, 0, -80), 2.8],
    rotulos: ['vbus'],
    estado: { semBatTras: true, semBatInt: true, preta: 'com', vermelha: 'v', chave: 'v200', pretaEm: 'terra', carregador: true, vermelhaEm: 'vbus' },
    medida: 'vbus',
  },
  {
    titulo: 'Meça depois da proteção',
    texto: 'Agora encoste no capacitor logo depois da proteção de entrada. Se os 20 V aparecem aqui também, a energia passou para a placa.',
    foco: [V(-110, 0, -76), 2.8],
    rotulos: ['mosfet'],
    estado: { semBatTras: true, semBatInt: true, preta: 'com', vermelha: 'v', chave: 'v200', pretaEm: 'terra', carregador: true, vermelhaEm: 'depois' },
    medida: 'depois',
  },
  {
    titulo: 'O que as duas medidas dizem',
    texto: '',
    foco: [V(-60, 0, -20), 1.3],
    estado: { semBatTras: true, semBatInt: true, preta: 'com', vermelha: 'v', chave: 'v200', pretaEm: 'terra', carregador: true, vermelhaEm: 'depois' },
    conclusao: true,
  },
];

export function conclusao(cenario) {
  return {
    normal: 'Os 20 V chegam no VBUS e passam pela proteção. A entrada de energia está boa: se o notebook não liga, o problema está mais à frente (botão power, circuito de carga, placa).',
    conector: 'Zero já no VBUS, com um carregador que funciona. A energia não entra: conector USB-C quebrado, com pino torto ou solda trincada. Olhe o conector com lupa antes de trocar.',
    negociacao: 'Só 5 V. O carregador entrega, mas não sobe para 20 V porque a negociação falhou. Teste outro carregador e outro cabo USB-C. Se continuar, o suspeito é o chip de negociação ou o próprio conector.',
    protecao: 'Os 20 V chegam no VBUS, mas somem depois da proteção. A energia entra e para ali: componente da proteção de entrada em curto ou aberto. É reparo de placa.',
  }[cenario];
}

// Monta a bancada e devolve o controlador da aula
export function montarAula(cena) {
  const raiz = new THREE.Group();
  const N = t480(); raiz.add(N.objeto);
  const M = multimetroReal(); M.objeto.position.copy(MM); raiz.add(M.objeto);
  const C = carregadorUSBC(); C.objeto.position.copy(CARR); raiz.add(C.objeto);
  raiz.add(C.plugue);
  const pontaPreta = new Ponta(0x2b2f36, raiz), pontaVerm = new Ponta(0xc9362a, raiz);

  const rotulos = {};
  for (const [k, [txt, p]] of Object.entries(N.rotulos)) { const e = etiqueta(txt, p); e.visible = false; rotulos[k] = e; raiz.add(e); }
  const etqVisor = etiqueta('', MM.clone().add(V(0, 40, -50)), 'visor'); raiz.add(etqVisor);

  // posições de cada estado
  const borne = k => BORNES[k].clone().add(MM).add(V(0, 1, 0));
  const MESA = { pretaPlug: MM.clone().add(V(70, 2, 70)), vermPlug: MM.clone().add(V(80, 2, 90)), pretaTip: MM.clone().add(V(-30, 3, 110)), vermTip: MM.clone().add(V(-20, 3, 125)) };
  const deitada = V(1, 0.12, 0.2);
  function alvoDe(est) {
    return {
      pretaPlug: est.preta === 'com' ? borne('com') : MESA.pretaPlug,
      vermPlug: est.vermelha === 'v' ? borne('v') : est.vermelha === 'a10' ? borne('a10') : MESA.vermPlug,
      pretaTip: est.pretaEm === 'terra' ? N.pontos.terra : MESA.pretaTip,
      vermTip: est.vermelhaEm ? N.pontos[est.vermelhaEm] : MESA.vermTip,
      pretaIncl: est.pretaEm ? V(0.3, 1, 0.5) : deitada,
      vermIncl: est.vermelhaEm ? V(0.55, 1, 0.35) : deitada,
      chave: M.anguloDe(est.chave || 'off'),
      plugue: est.carregador ? PORTA_DENTRO : PORTA_FORA,
      batTras: est.semBatTras ? -150 : -86,
      conBat: est.semBatInt ? 14 : 7,
    };
  }
  const lerpV = (a, b, k) => a.clone().lerp(b, k);
  let atual = alvoDe({});
  const caboCarr = new Cabo(raiz, 0x1c1d22, 1.5, 28);
  function aplicar(e) {
    pontaPreta.colocar(e.pretaPlug, e.pretaTip, e.pretaIncl);
    pontaVerm.colocar(e.vermPlug, e.vermTip, e.vermIncl);
    M.chave.rotation.y = e.chave;
    C.plugue.position.copy(e.plugue);
    N.pecas.batTras.position.z = e.batTras;
    N.pecas.conBat.position.y = e.conBat;
    const fim = e.plugue.clone().add(V(-22, 0, 0));
    caboCarr.definir([CARR.clone().add(V(50, 12, 0)), CARR.clone().add(V(90, 3, 40)), fim.clone().add(V(-40, -4, 10)), fim]);
  }
  aplicar(atual);
  cena.definir({ objeto: raiz, congelar: true });

  return {
    async irPara(passo, cenario, animar = true) {
      const est = passo.estado;
      const alvo = alvoDe(est);
      for (const [k, e] of Object.entries(rotulos)) e.visible = (passo.rotulos || []).includes(k);
      // LED do carregador
      C.led.children[0].material.emissive = new THREE.Color(est.carregador ? 0x6fd16a : 0x000000);
      C.led.children[0].material.color = new THREE.Color(est.carregador ? 0x6fd16a : 0x444a44);
      // visor
      const L = medir(est, cenario);
      M.setVisor(L.visor, L.un);
      etqVisor.element.textContent = L.visor ? `visor: ${L.visor} ${L.un}` : 'visor apagado';
      const de = atual;
      cena.pararTweens();
      const dur = animar ? 1.4 : 0;
      await Promise.all([
        cena.focar(passo.foco[0], passo.foco[1], animar ? 1 : 0),
        cena.tween(dur, k => {
          aplicar({
            pretaPlug: lerpV(de.pretaPlug, alvo.pretaPlug, k), vermPlug: lerpV(de.vermPlug, alvo.vermPlug, k),
            pretaTip: arcoEntre(de.pretaTip, alvo.pretaTip, k), vermTip: arcoEntre(de.vermTip, alvo.vermTip, k),
            pretaIncl: lerpV(de.pretaIncl, alvo.pretaIncl, k), vermIncl: lerpV(de.vermIncl, alvo.vermIncl, k),
            chave: de.chave + (alvo.chave - de.chave) * k, plugue: lerpV(de.plugue, alvo.plugue, k),
            batTras: de.batTras + (alvo.batTras - de.batTras) * k, conBat: de.conBat + (alvo.conBat - de.conBat) * k,
          });
        }),
      ]);
      atual = alvo;
      return L;
    },
  };
}

// A ponta sobe, vai e desce, em vez de atravessar as peças
function arcoEntre(a, b, k) {
  const p = a.clone().lerp(b, k);
  if (a.distanceTo(b) > 1) p.y += Math.sin(Math.PI * k) * 40;
  return p;
}

export function medir(est, cenario) {
  const pos = est.chave || 'off';
  if (pos === 'off') return { visor: '', un: '', nivel: 'ok', nota: 'Multímetro desligado.' };
  if (!est.pretaEm || !est.vermelhaEm || !est.carregador) {
    const L = leitura({ pos, alvo: 'zero' });
    return { ...L, nota: 'Sem as duas pontas no circuito, o visor fica em zero.' };
  }
  const alvo = CENARIOS[cenario][est.vermelhaEm];
  return leitura({ pos, alvo });
}
