// Trilha 09, aula final: o caminho de um ponto de rede, do rack (com nobreak e eletrocalha) até o computador, num escritório em 3D.
// A Trilha 04 usa a mesma cena (rede.js) com passos só do que ela ensina.
import { escritorio } from '../three/escritorio.js';
import { controlador, etiqueta, V, THREE } from './kit.js';

export const META = { rotulo: 'Infra · do rack até a mesa', titulo: 'Escritório em corte', aria: 'Escritório pequeno em corte, com a sala técnica, o rack e o caminho do cabo de rede até o computador', defeitoAjuda: 'Escolha um caso e veja o que muda na cena: as luzes do switch e do computador, os cabos e o nobreak.' };

export const CONTROLES = [['parede', 'Ver por dentro da parede']];

export const CENARIOS = {
  normal: { nome: 'Nenhum defeito', desc: 'Tudo ligado. As luzes acendem nas duas pontas.', link: true },
  mesa: { nome: 'Patch cord da mesa estragado', desc: 'A travinha quebrou e o cabo solta da placa de rede.', link: false, onde: 'mesa' },
  rack: { nome: 'Cabo fora do switch', desc: 'Alguém mexeu no rack e o patch cord da porta 07 ficou solto.', link: false, onde: 'rack' },
  energia: { nome: 'Switch sem energia', desc: 'A bateria do nobreak acabou durante uma queda de luz.', link: false, onde: 'energia' },
};

const VISAO = V(0.55, 0.62, 1);
export const PASSOS = [
  { titulo: 'O escritório inteiro', fig: 'caminho', foco: [V(280, 60, 160), 1, VISAO], rotulos: ['tecnica', 'trabalho', 'rack', 'tomada'], ate: 'tomada',
    texto: 'À esquerda fica a sala técnica, com o rack. À direita, a sala de trabalho. O cabo de rede faz um caminho fixo entre as duas: sai do rack, sobe, corre perto do teto e desce pela parede até a tomada ao lado da mesa.' },
  { titulo: 'O rack', fig: 'rackU', foco: [V(90, 60, 40), 2.6, V(0.5, 0.35, 1)], rotulos: ['rack'], ate: null,
    texto: 'O rack é o armário de metal dos equipamentos de rede. Todos têm 19 polegadas de largura, por isso qualquer switch ou patch panel de rack encaixa em qualquer rack. A altura é contada em U: 1U tem 4,45 cm, e este rack tem 24U.' },
  { titulo: 'O nobreak, embaixo', fig: 'nobreakDentro', foco: [V(90, 12, 50), 4.5, V(0.5, 0.35, 1)], rotulos: ['nb'], ate: null,
    texto: 'O nobreak fica embaixo porque é o mais pesado. Ele mantém switch e roteador ligados quando a luz cai. Se a internet de todo mundo cai junto com a energia e não volta, comece por ele: a bateria pode ter acabado.' },
  { titulo: 'Roteador e switch', fig: 'hubSwitch', foco: [V(90, 85, 55), 4.5, V(0.5, 0.35, 1)], rotulos: ['sw', 'rot'], ate: null,
    texto: 'O roteador liga a rede do escritório à internet. O switch distribui a rede entre os computadores: ele aprende qual aparelho está em cada porta e entrega os dados só para a porta certa. Cada porta tem uma luz que acende quando há um aparelho ligado na outra ponta.' },
  { titulo: 'Patch panel e patch cord', fig: 'patchpanel', foco: [V(90, 98, 58), 6, V(0.5, 0.3, 1)], rotulos: ['pp', 'p7', 'sw'], ate: null,
    texto: 'O patch panel é um painel só de tomadas, sem eletrônica. Atrás dele chegam os cabos fixos, um por porta. Na frente, um cabo curto, o patch cord, liga a porta 07 do patch panel à porta 07 do switch.' },
  { titulo: 'O cabo sai do rack', fig: 'caboCorte', foco: [V(80, 170, 20), 2.6, VISAO], rotulos: ['leito'], ate: 'calhaIni',
    texto: 'Atrás do patch panel começa o cabo fixo. Ele é rígido, de fio sólido, feito para ficar parado dentro da parede ou da eletrocalha. Aqui ele sobe pela lateral do rack até perto do teto.' },
  { titulo: 'Pela eletrocalha, por cima da divisória', fig: 'eletrocalha', foco: [V(250, 220, 20), 1.8, VISAO], rotulos: ['calha', 'vidro'], ate: 'calhaFim',
    texto: 'A eletrocalha é uma calha de metal presa no teto que carrega os cabos de uma sala para outra. Ela atravessa a divisória por cima. Cabos de rede devem correr separados dos cabos de energia, para evitar interferência.' },
  { titulo: 'Desce pela canaleta até a tomada', fig: 'tomada', foco: [V(430, 120, 10), 2.2, VISAO], rotulos: ['canaleta', 'tomada', 'eletroduto', 'caixa42'], ate: 'tomada',
    texto: 'Na sala de trabalho o cabo desce por uma canaleta presa na parede, comum em escritório já pronto. Em obra nova ele desce por um eletroduto dentro da parede: use o botão "Ver por dentro da parede" para comparar. Nos dois casos termina na tomada de rede. A tomada tem o mesmo número da porta no patch panel: o ponto 07 da sala é a porta 07 do rack. Do patch panel até aqui, o cabo fixo pode ter no máximo 90 metros.' },
  { titulo: 'Patch cord até o computador', fig: 'placaRede', foco: [V(480, 25, 25), 4, V(0.8, 0.45, 1)], rotulos: ['patchMesa', 'pc'], ate: 'tomada', medida: true,
    texto: 'Da tomada até a placa de rede vai outro patch cord. Atrás do PC, ao lado do conector, a luz da placa de rede acende quando o caminho inteiro está ligado. Com o caminho todo, os dois patch cords somados ao cabo fixo, o limite é de 100 metros.' },
  { titulo: 'Onde procurar quando a rede cai', cmd: { normal: 'ipconfig', mesa: 'ipconfigMidia', rack: 'ipconfigMidia', energia: 'ipconfigMidia' }, foco: [V(280, 60, 160), 1, VISAO], rotulos: ['tecnica', 'trabalho'], ate: 'tomada', conclusao: true, medida: true },
];

export function textoDe(passo, cenario) {
  if (!passo.conclusao) return passo.texto;
  return {
    normal: 'Luz acesa atrás do PC e na porta 07 do switch: o caminho físico está bom. Se mesmo assim não há internet, o problema é de configuração, como endereço IP ou o roteador, e não de cabo.',
    mesa: 'A luz atrás do PC está apagada e a porta 07 do switch também. Comece pela ponta mais perto do usuário: troque o patch cord da mesa por um que funciona. Aqui isso resolve.',
    rack: 'A luz do PC apaga e a porta 07 do switch também. O patch cord da mesa foi trocado e não mudou nada, então o próximo lugar é o rack: a porta 07 do patch panel precisa estar ligada a uma porta do switch.',
    energia: 'Todas as luzes do switch estão apagadas, não só a da porta 07. Quando muitos computadores caem juntos, olhe primeiro a energia do rack: o nobreak, a tomada dele e o botão do switch.',
  }[cenario];
}

export function montarAula(cena) {
  const raiz = new THREE.Group();
  const E = escritorio(); raiz.add(E.objeto);
  const rotulos = {};
  for (const [k, [txt, p]] of Object.entries(E.rotulos)) { const e = etiqueta(txt, p); e.visible = false; rotulos[k] = e; raiz.add(e); }
  const { destaque, fracao, ledsSwitch, ledPC, visorNb, patchRack, patchSolto, patchMesa } = E.pecas;
  const total = destaque.geometry.index.count;
  let ultimo = null;
  const ctrl = controlador(cena, {
    alvo: est => ({ revela: est.ate ? fracao[est.ate] : 0 }),
    aplicar: e => destaque.geometry.setDrawRange(0, Math.round(total * e.revela / 6) * 6),
    aoPasso: (passo, cenario) => {
      const c = CENARIOS[cenario];
      for (const [k, el] of Object.entries(rotulos)) el.visible = (passo.rotulos || []).includes(k) && mostrarRotulo(k);
      ultimo = passo;
      ledsSwitch.forEach((led, i) => led.material.color.set(c.onde === 'energia' ? 0x2b2f36 : i === 6 ? (c.link ? 0x6fd16a : 0x444a44) : (i + 1) % 3 ? 0x6fd16a : 0x444a44));
      ledPC.material.color.set(c.link ? 0x6fd16a : 0x2b2f36);
      visorNb.material.color.set(c.onde === 'energia' ? 0x2b2f36 : 0x9ed1ff);
      patchRack.visible = c.onde !== 'rack'; patchSolto.visible = c.onde === 'rack';
      patchMesa.material.color.set(c.onde === 'mesa' ? 0xc8423a : 0x2a59c9);
      return { c };
    },
  });
  const { paredeFundo, canaleta, embutido } = E.pecas;
  const matParede = paredeFundo.children[0].material;
  let parede = false;
  const mostrarRotulo = k => k === 'canaleta' ? !parede : k === 'eletroduto' || k === 'caixa42' ? parede : true;
  cena.definir({ objeto: raiz, congelar: true, sombra: 340, fluxos: [{ caminho: E.pontos.dados, vel: 60, escala: 2.2, passo: 28 }] });
  return {
    alternar(id, ligado) {
      if (id !== 'parede') return;
      parede = ligado;
      matParede.transparent = ligado; matParede.opacity = ligado ? 0.45 : 1; matParede.depthWrite = !ligado; matParede.needsUpdate = true;
      canaleta.visible = !ligado; embutido.visible = ligado;
      if (ultimo) for (const [k, el] of Object.entries(rotulos)) el.visible = (ultimo.rotulos || []).includes(k) && mostrarRotulo(k);
      cena.renderer.shadowMap.needsUpdate = true; cena.pedir();
    },
    async irPara(passo, cenario, animar) {
      const info = await ctrl.irPara({ ...passo, estado: { ate: passo.ate } }, cenario, animar);
      // os dados só correm pelo caminho quando ele está inteiro
      for (const f of cena.fluxos) { f.vel = info.c.link ? 60 : 0; f.mesh.visible = info.c.link; }
      cena.pedir();
      return info;
    },
  };
}

export function paineis(passo, { c }, cenario, h) {
  const onde = ['O rack', 'O nobreak, embaixo', 'Roteador e switch', 'Patch panel e patch cord'].includes(passo.titulo) ? 'sala técnica' : passo.ate && passo.ate !== 'calhaIni' ? 'caminho do cabo' : 'escritório';
  return [
    h.bay(1, 'Luzes', c.link ? 'link' : 'sem link', h.dl([['Placa de rede do PC', c.link ? 'acesa' : 'apagada'], ['Porta 07 do switch', c.onde === 'energia' ? 'switch desligado' : c.link ? 'acesa' : 'apagada'], ['Nobreak', c.onde === 'energia' ? 'desligado' : 'ligado']]), c.link ? '' : 'perigo'),
    h.bay(2, 'Caminho do ponto 07', onde, h.dl([['Switch, porta 07', 'no rack'], ['Patch cord do rack', c.onde === 'rack' ? 'solto' : 'ligado'], ['Cabo fixo', 'até 90 m'], ['Tomada 07', 'na sala'], ['Patch cord da mesa', c.onde === 'mesa' ? 'com defeito' : 'ligado']])),
    h.bay(3, 'Defeito simulado', c.nome, `<p class="sub">${c.desc}</p>`, cenario === 'normal' ? '' : 'aviso'),
  ].join('');
}

export function statusDe(passo, { c }) {
  if (!passo.medida) return null;
  return c.link ? ['Rede ligada', 'ok'] : ['Sem link', 'perigo'];
}
