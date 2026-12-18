// Aula: o caminho de um ponto de rede, do rack até o computador, num escritório em 3D.
import { escritorio } from '../three/escritorio.js';
import { controlador, etiqueta, V, THREE } from './kit.js';

export const META = { rotulo: 'Rede · juntando tudo', titulo: 'Do cabo ao site', aria: 'Escritório pequeno em corte, com a sala técnica, o rack e o caminho do cabo de rede até o computador', defeitoAjuda: 'Escolha um caso e veja o que muda na cena: as luzes do switch e do computador e os cabos.' };

export const CONTROLES = [['parede', 'Ver por dentro da parede']];

export const CENARIOS = {
  normal: { nome: 'Nenhum defeito', desc: 'Tudo ligado. As luzes acendem nas duas pontas.', link: true },
  mesa: { nome: 'Patch cord da mesa estragado', desc: 'A travinha quebrou e o cabo solta da placa de rede.', link: false, onde: 'mesa' },
  rack: { nome: 'Cabo fora do switch', desc: 'Alguém mexeu no rack e o patch cord da porta 07 ficou solto.', link: false, onde: 'rack' },
  energia: { nome: 'Switch sem energia', desc: 'Depois de uma queda de luz, o switch ficou desligado.', link: false, onde: 'energia' },
};

const VISAO = V(0.55, 0.62, 1);
export const PASSOS = [
  { titulo: 'O caminho inteiro', fig: 'caminho', foco: [V(280, 60, 160), 1, VISAO], rotulos: ['tecnica', 'trabalho', 'tomada', 'pc'], ate: 'tomada',
    texto: 'Esta é a trilha inteira numa cena só. Vamos seguir o que acontece quando alguém nesta mesa abre um site: primeiro o caminho físico, do cabo até o switch, depois o endereço, a saída da rede e o nome do site.' },
  { titulo: 'O cabo e a luz da placa', fig: 'placaRede', foco: [V(480, 25, 25), 4, V(0.8, 0.45, 1)], rotulos: ['patchMesa', 'pc'], ate: 'tomada', medida: true,
    texto: 'Tudo começa no patch cord da mesa, crimpado no padrão T568A nas duas pontas. Atrás do PC, a luz da placa de rede só acende quando o caminho físico inteiro está ligado, até o switch. Luz apagada é problema de cabo, tomada ou switch, e nenhum comando resolve.' },
  { titulo: 'Tomada 07 e patch panel', fig: 'patchpanel', foco: [V(90, 98, 58), 6, V(0.5, 0.3, 1)], rotulos: ['pp', 'p7'], ate: 'tomada',
    texto: 'Da tomada 07 na parede, um cabo fixo vai até a sala técnica e chega atrás da porta 07 do patch panel. O número é o mesmo nas duas pontas: é assim que se acha o cabo certo sem desmontar nada.' },
  { titulo: 'O switch', fig: 'hubSwitch', foco: [V(90, 85, 55), 4.5, V(0.5, 0.35, 1)], rotulos: ['sw', 'p7'], ate: null, medida: true,
    texto: 'Um patch cord curto liga a porta 07 do patch panel ao switch. A luz da porta acende junto com a da placa do PC. O switch aprende o endereço físico (MAC) de cada aparelho e entrega os dados só para a porta certa.' },
  { titulo: 'O DHCP entrega o endereço', fig: 'dhcpDora', foco: [V(90, 85, 55), 4.5, V(0.5, 0.35, 1)], rotulos: ['rot', 'sw'], ate: null, logica: true,
    texto: 'Com a luz acesa, o PC pede um endereço. Quem responde é o DHCP, que aqui roda no roteador: ele empresta o IP 192.168.0.27, a máscara 255.255.255.0, o gateway 192.168.0.1 e o DNS. É isso que aparece no ipconfig.' },
  { titulo: 'O gateway: a porta de saída', fig: 'gatewaySaida', foco: [V(90, 85, 55), 4.5, V(0.5, 0.35, 1)], rotulos: ['rot'], ate: null, logica: true,
    texto: 'Para a impressora da sala, o PC fala direto pelo switch. Para qualquer site, o destino está fora da rede, então o pacote vai para o gateway, que é o roteador. Gateway vazio ou errado: a rede local funciona e a internet não.' },
  { titulo: 'O DNS traduz o nome', fig: 'dnsAgenda', foco: [V(280, 60, 160), 1, VISAO], rotulos: ['pc', 'rot'], ate: 'tomada', logica: true,
    texto: 'Antes de abrir google.com, o PC pergunta ao DNS qual é o número desse nome. Só depois vai até o site. Se o ping 8.8.8.8 responde e o ping google.com não, a falha está só aqui.' },
  { titulo: 'O roteador leva à internet', fig: 'redeCasa', foco: [V(90, 85, 55), 4.5, V(0.5, 0.35, 1)], rotulos: ['rot'], ate: null, logica: true,
    texto: 'O roteador troca o endereço privado do PC pelo IP público da operadora e manda o pedido para a internet, pela fibra que chega na ONU. Se ninguém do escritório navega, mas o ping no roteador responde, o problema está daqui para fora.' },
  { titulo: 'Onde procurar quando a rede cai', cmd: { normal: 'ipconfig', mesa: 'ipconfigMidia', rack: 'ipconfigMidia', energia: 'ipconfigMidia' }, foco: [V(280, 60, 160), 1, VISAO], rotulos: ['tecnica', 'trabalho'], ate: 'tomada', conclusao: true, medida: true },
];

export function textoDe(passo, cenario) {
  // sem link físico, nada do que depende do endereço acontece
  if (passo.logica && !CENARIOS[cenario].link) return 'Com o defeito simulado, este passo não acontece: sem a luz da placa acesa, o PC nem chega a pedir endereço ao DHCP. No ipconfig aparece "mídia desconectada". Volte para "Nenhum defeito" para ver o caminho completo.';
  if (!passo.conclusao) return passo.texto;
  return {
    normal: 'Luz acesa atrás do PC e na porta 07 do switch: o caminho físico está bom. Se mesmo assim não há internet, siga a ordem da trilha: o ipconfig mostra se o DHCP entregou endereço e gateway, o ping no roteador e no 8.8.8.8 mostra a saída, e o ping por nome mostra o DNS.',
    mesa: 'A luz atrás do PC está apagada e a porta 07 do switch também. Comece pela ponta mais perto do usuário: troque o patch cord da mesa por um que funciona. Aqui isso resolve.',
    rack: 'A luz do PC apaga e a porta 07 do switch também. O patch cord da mesa foi trocado e não mudou nada, então o próximo lugar é o rack: a porta 07 do patch panel precisa estar ligada a uma porta do switch.',
    energia: 'Todas as luzes do switch estão apagadas, não só a da porta 07. Quando muitos computadores caem juntos, olhe primeiro se o switch está ligado: a tomada, a fonte e o botão dele.',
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
  const onde = passo.logica ? 'endereço e internet' : ['Tomada 07 e patch panel', 'O switch'].includes(passo.titulo) ? 'sala técnica' : 'mesa';
  return [
    h.bay(1, 'Luzes', c.link ? 'link' : 'sem link', h.dl([['Placa de rede do PC', c.link ? 'acesa' : 'apagada'], ['Porta 07 do switch', c.onde === 'energia' ? 'switch desligado' : c.link ? 'acesa' : 'apagada']]), c.link ? '' : 'perigo'),
    passo.logica
      ? h.bay(2, 'O que o ipconfig mostra', onde, h.dl(c.link ? [['IPv4', '192.168.0.27'], ['Máscara', '255.255.255.0'], ['Gateway', '192.168.0.1'], ['DNS', '192.168.0.1']] : [['Estado', 'mídia desconectada']]), c.link ? '' : 'perigo')
      : h.bay(2, 'Caminho do ponto 07', onde, h.dl([['Patch cord da mesa', c.onde === 'mesa' ? 'com defeito' : 'ligado'], ['Tomada 07', 'na sala'], ['Patch panel, porta 07', 'na sala técnica'], ['Patch cord até o switch', c.onde === 'rack' ? 'solto' : 'ligado'], ['Switch, porta 07', c.onde === 'energia' ? 'desligado' : 'ligado']])),
    h.bay(3, 'Defeito simulado', c.nome, `<p class="sub">${c.desc}</p>`, cenario === 'normal' ? '' : 'aviso'),
  ].join('');
}

export function statusDe(passo, { c }) {
  if (!passo.medida) return null;
  return c.link ? ['Rede ligada', 'ok'] : ['Sem link', 'perigo'];
}
