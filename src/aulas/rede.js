// Aula: alguém abre um site e a cena mostra o caminho todo, do cabo da mesa ao servidor, com cada pacote andando.
import { escritorio } from '../three/escritorio.js';
import { criarCarteiro } from '../three/carteiro.js';
import { controlador, etiqueta, V, THREE } from './kit.js';

export const META = { rotulo: 'Rede · juntando tudo', titulo: 'Do cabo ao site', aria: 'Escritório pequeno em corte, com uma pessoa abrindo um site, a sala técnica com o rack e, ao lado, a internet com a operadora, o servidor DNS e o servidor da loja', defeitoAjuda: 'Escolha um caso e veja até onde o pacote chega e o que aparece no navegador.' };

export const CONTROLES = [['parede', 'Ver por dentro da parede']];

// link: o caminho físico até o switch está inteiro
export const CENARIOS = {
  normal: { nome: 'Nenhum defeito', desc: 'Tudo ligado. O site abre.', link: true },
  mesa: { nome: 'Patch cord da mesa estragado', desc: 'A travinha quebrou e o cabo solta da placa de rede.', link: false, onde: 'mesa', conserto: 'Trocar o patch cord' },
  rack: { nome: 'Cabo fora do switch', desc: 'Alguém mexeu no rack e o patch cord da porta 07 ficou solto.', link: false, onde: 'rack', conserto: 'Ligar de volta no switch' },
  energia: { nome: 'Switch sem energia', desc: 'Depois de uma queda de luz, o switch ficou desligado.', link: false, onde: 'energia', conserto: 'Ligar o switch' },
  operadora: { nome: 'Fibra da operadora rompida', desc: 'A luz LOS da ONU ficou vermelha. Ninguém sai para a internet.', link: true, onde: 'operadora', conserto: 'Pedir o reparo da fibra' },
  dns: { nome: 'DNS fora do ar', desc: 'A internet funciona, mas nenhum nome vira número.', link: true, onde: 'dns', conserto: 'Configurar outro DNS' },
};

const FISICO = ['mesa', 'rack', 'energia'], ZUL = 0x2a59c9, ROXO = 0x5b4bc4, VERDE = 0x2d7a47, LARANJA = 0xc7631a, VERM = 0xc8423a;
const VISAO = V(0.55, 0.62, 1), RACK = V(0.5, 0.35, 1), TELA = V(0.75, 0.42, 1);
const TUDO = [V(20, 0, 140), 1.42, VISAO], SALAS = [V(270, 110, 100), 1.75, VISAO];
const espera = (texto, detalhe) => ({ modo: 'espera', texto, detalhe });
const IP = '192.168.0.27', PUB = '203.0.113.25', LOJA = '198.51.100.20';

// viagens: o que cada pacote carrega. pacote: os endereços, mostrados em Detalhes
export const PASSOS = [
  { titulo: 'Alguém abre um site', foco: [V(456, 100, 50), 6.6, TELA], rotulos: [], ate: 'tomada', umaVez: true,
    viagens: [{ seg: 2.6, tela: { modo: 'digitando' } }, { seg: 0.6, tela: espera('Abrindo o site', 'loja.example.com') }],
    texto: 'A pessoa digita loja.example.com e aperta Enter. O site abre em menos de um segundo, mas até lá o pedido passa por cabo, switch, roteador, DNS e servidor. Vamos seguir cada etapa.' },
  { titulo: 'O cabo e a luz da placa', fig: 'placaRede', foco: [V(480, 25, 25), 6, V(0.8, 0.45, 1)], rotulos: ['patchMesa', 'pc'], ate: 'tomada', medida: FISICO,
    texto: 'O pedido sai do PC pelo patch cord. A luz da placa de rede só acende quando o caminho até o switch está inteiro. Luz apagada é cabo, tomada ou switch, e nenhum comando resolve.' },
  { titulo: 'A tomada 07 e o cabo na parede', fig: 'tomada', foco: [V(430, 120, 10), 3.2, VISAO], rotulos: ['canaleta', 'tomada', 'eletroduto', 'caixa42'], ate: 'tomada',
    texto: 'Da tomada 07 sai um cabo fixo, que sobe pela canaleta. Em obra nova ele vai em um eletroduto: use "Ver por dentro da parede" para comparar. O cabo fixo pode ter no máximo 90 metros.' },
  { titulo: 'Pela eletrocalha até o rack', fig: 'eletrocalha', foco: [V(250, 200, 20), 2.6, VISAO], rotulos: ['calha', 'vidro'], ate: 'calhaFim',
    texto: 'A eletrocalha leva os cabos de uma sala para a outra, perto do teto. Cabo de rede corre separado do cabo de energia, para não sofrer interferência.' },
  { titulo: 'O patch panel', fig: 'patchpanel', foco: [V(90, 98, 58), 9, V(0.5, 0.3, 1)], rotulos: ['pp', 'p7'], ate: null,
    texto: 'O cabo fixo chega atrás da porta 07 do patch panel. O número é o mesmo da tomada: é assim que se acha o cabo certo sem desmontar nada.' },
  { titulo: 'O switch olha o MAC', fig: 'hubSwitch', foco: SALAS, rotulos: ['sw'], ate: null, logica: true,
    pacote: [['MAC de origem', '3C-52-82-1A-07-27 (o PC)'], ['MAC de destino', 'A4-2B-B0-10-00-01 (o roteador)'], ['Camada', '2, enlace']],
    viagens: [{ de: 'pc', para: 'sw', seg: 2.4, titulo: 'Quadro Ethernet', texto: 'para o MAC do roteador', cor: ZUL }, { de: 'sw', para: 'rot', seg: 1, titulo: 'Só na porta certa', texto: 'as outras portas não recebem', cor: ZUL }],
    texto: 'O switch lê o endereço físico (MAC) de destino e entrega o quadro só na porta onde aquele aparelho está. Ele aprende quem está em cada porta conforme os quadros passam.' },
  { titulo: 'O DHCP entrega o endereço', fig: 'dhcpDora', foco: SALAS, rotulos: [], ate: null, logica: true, tela: espera('Conectando à rede', 'pedindo um endereço'),
    pacote: [['Protocolo', 'DHCP, portas UDP 68 e 67'], ['Origem do primeiro', '0.0.0.0 (ainda sem IP)'], ['Destino do primeiro', '255.255.255.255 (todos)'], ['Recebe', `${IP}, máscara, gateway e DNS`]],
    viagens: [{ de: 'pc', para: 'rot', seg: 2, titulo: 'Discover', texto: 'tem algum DHCP aí?', cor: LARANJA }, { de: 'rot', para: 'pc', seg: 2, titulo: 'Offer', texto: `pode usar ${IP}`, cor: VERDE }, { de: 'pc', para: 'rot', seg: 2, titulo: 'Request', texto: 'quero esse', cor: LARANJA }, { de: 'rot', para: 'pc', seg: 2, titulo: 'Ack', texto: 'é seu por 24 horas', cor: VERDE }],
    texto: 'Isso aconteceu quando o PC foi ligado. Em quatro mensagens, o DHCP do roteador emprestou o IP, a máscara, o gateway e o DNS. É o que aparece no ipconfig.' },
  { titulo: 'O gateway: a porta de saída', fig: 'gatewaySaida', foco: SALAS, rotulos: [], ate: null, logica: true,
    pacote: [['Pergunta ARP', 'quem é 192.168.0.1?'], ['Resposta', 'A4-2B-B0-10-00-01'], ['Fica guardado', 'na tabela do arp -a']],
    viagens: [{ de: 'pc', para: 'rot', seg: 2.2, titulo: 'ARP', texto: 'quem é 192.168.0.1?', cor: LARANJA }, { de: 'rot', para: 'pc', seg: 2.2, titulo: 'ARP', texto: 'sou eu: A4-2B-B0-10-00-01', cor: VERDE }],
    texto: 'O PC usa a máscara para ver se o destino está na mesma rede. Se está fora, manda para o gateway, que é o roteador. Antes ele descobre o MAC do roteador com o ARP. Sem gateway, a rede local funciona e a internet não.' },
  { titulo: 'O NAT troca o endereço', fig: 'redeCasa', foco: [V(10, 118, 100), 3.1, VISAO], rotulos: ['rot', 'onu'], ate: null, logica: true, medida: ['operadora'],
    pacote: [['Dentro da empresa', `${IP}:51514`], ['Na internet', `${PUB}:40112`], ['Quem guarda a troca', 'a tabela NAT do roteador']],
    viagens: [{ de: 'sw', para: 'rot', seg: 1.6, titulo: 'De ' + IP, texto: 'porta 51514, IP privado', cor: ZUL }, { de: 'rot', para: 'op', seg: 2.4, titulo: 'De ' + PUB, texto: 'porta 40112, IP público', cor: ROXO }, { de: 'op', para: 'rot', seg: 2.4, titulo: 'Para ' + PUB, texto: 'porta 40112', cor: ROXO }, { de: 'rot', para: 'sw', seg: 1.6, titulo: 'Para ' + IP, texto: 'porta 51514', cor: ZUL }],
    operadora: [{ de: 'sw', para: 'rot', seg: 1.6, titulo: 'De ' + IP, texto: 'porta 51514, IP privado', cor: ZUL }, { de: 'rot', para: 'onu', seg: 1.4, titulo: 'Parou na ONU', texto: 'sem luz na fibra', cor: VERM, some: true }],
    texto: 'IP privado não circula na internet. O roteador troca o endereço do PC pelo IP público e anota a porta. Quando a resposta volta, ele olha a anotação e devolve ao PC certo. A ONU transforma o sinal do cabo em luz na fibra.' },
  { titulo: 'O DNS traduz o nome', fig: 'dnsAgenda', foco: TUDO, rotulos: ['dns'], ate: null, logica: true, medida: ['dns'], tela: espera('Procurando o endereço', 'consultando o DNS'),
    pacote: [['Pergunta', 'registro A de loja.example.com'], ['Resposta', LOJA], ['Porta', 'UDP 53'], ['Fica guardado', 'no cache, pelo tempo do TTL']],
    viagens: [{ de: 'pc', para: 'dns', seg: 4, titulo: 'Pergunta DNS', texto: 'qual o IP de loja.example.com?', cor: LARANJA }, { de: 'dns', para: 'pc', seg: 4, titulo: 'Resposta DNS', texto: `é ${LOJA}`, cor: VERDE }],
    dns: [{ de: 'pc', para: 'dns', seg: 4, titulo: 'Pergunta DNS', texto: 'qual o IP de loja.example.com?', cor: LARANJA }, { de: 'op', para: 'dns', seg: 1.2, titulo: 'Sem resposta', texto: 'o servidor DNS não atende', cor: VERM, some: true, tela: { modo: 'erro', texto: 'Site não encontrado', detalhe: 'ERR_NAME_NOT_RESOLVED', k: 1 } }],
    texto: 'O navegador só tem o nome, e a rede só entende número. Então o PC pergunta ao DNS qual é o IP de loja.example.com. Esta é a primeira viagem até a internet. O site ainda nem recebeu nada.' },
  { titulo: 'A conexão com o servidor', fig: 'portaConversa', foco: TUDO, rotulos: ['site'], ate: null, logica: true, tela: espera('Conectando', LOJA),
    pacote: [['Destino', `${LOJA}, porta 443`], ['Origem', `${IP}, porta 51514`], ['TCP', 'SYN, SYN-ACK, ACK'], ['TLS', 'confere o certificado e cifra tudo']],
    viagens: [{ de: 'pc', para: 'site', seg: 2.8, titulo: 'SYN', texto: 'podemos conversar? porta 443', cor: LARANJA }, { de: 'site', para: 'pc', seg: 2.8, titulo: 'SYN-ACK', texto: 'podemos', cor: VERDE }, { de: 'pc', para: 'site', seg: 2.8, titulo: 'ACK', texto: 'fechado', cor: LARANJA }, { de: 'site', para: 'pc', seg: 2.8, titulo: 'Certificado TLS', texto: 'sou mesmo loja.example.com', cor: ROXO }],
    texto: 'Com o IP em mãos, o PC abre uma conexão TCP na porta 443, a do HTTPS. São três mensagens. Depois o servidor mostra o certificado, e daí em diante tudo vai cifrado: é o cadeado do navegador.' },
  { titulo: 'O pedido da página', foco: TUDO, rotulos: ['site'], ate: null, logica: true, tela: espera('Aguardando resposta', 'loja.example.com'),
    pacote: [['Pedido', 'GET / HTTP/1.1'], ['Host', 'loja.example.com'], ['Dentro de', 'TLS, TCP, IP e Ethernet'], ['Tamanho máximo', '1500 bytes por pacote']],
    viagens: [{ de: 'pc', para: 'site', seg: 4.2, titulo: 'GET /', texto: 'me mande a página inicial', cor: LARANJA }],
    texto: 'Só agora vai o pedido da página: GET / com o nome do site. Ele passa por tudo o que você viu, cabo, switch, roteador com NAT, fibra e operadora, até chegar ao servidor da loja.' },
  { titulo: 'A resposta volta', foco: TUDO, rotulos: ['site'], ate: null, logica: true,
    pacote: [['Resposta', '200 OK'], ['Conteúdo', 'HTML, CSS, JavaScript e imagens'], ['Ordem', 'o TCP numera e remonta os pedaços']],
    viagens: [{ de: 'site', para: 'pc', seg: 3, titulo: '200 OK', texto: 'o HTML da página', cor: VERDE, tela: espera('Recebendo', 'loja.example.com') }, { de: 'site', para: 'pc', seg: 3, titulo: 'CSS e JavaScript', texto: 'o visual e o comportamento', cor: ROXO, tela: { modo: 'pagina', k: 0.2 } }, { de: 'site', para: 'pc', seg: 3, titulo: 'Imagens', texto: 'as fotos dos produtos', cor: LARANJA, tela: { modo: 'pagina', k: 0.4 } }],
    texto: 'O servidor responde 200 OK e manda o HTML. Ao ler o HTML, o navegador descobre que precisa de mais arquivos e pede o CSS, o JavaScript e as imagens. Cada um chega dividido em vários pacotes.' },
  { titulo: 'O site na tela', foco: [V(456, 100, 50), 6.6, TELA], rotulos: [], ate: null, logica: true, umaVez: true,
    viagens: [{ seg: 2.4, tela: { modo: 'pagina' } }],
    texto: 'O navegador monta a página conforme os arquivos chegam. No próximo acesso é mais rápido: o IP está no cache do DNS e as imagens já estão guardadas no computador.' },
  { titulo: 'Onde procurar quando o site não abre', cmd: { normal: 'ipconfig', mesa: 'ipconfigMidia', rack: 'ipconfigMidia', energia: 'ipconfigMidia', operadora: 'pingFalha', dns: 'pingNome' }, foco: TUDO, rotulos: ['tecnica', 'trabalho', 'internet', 'dns', 'site'], ate: 'tomada', conclusao: true },
];

const DEPOIS_DO_DNS = ['A conexão com o servidor', 'O pedido da página', 'A resposta volta', 'O site na tela'];
// até onde o defeito deixa chegar
const parou = (passo, c) => passo.logica && (!c.link || (['dns', 'operadora'].includes(c.onde) && DEPOIS_DO_DNS.includes(passo.titulo)) || (c.onde === 'operadora' && passo.titulo === 'O DNS traduz o nome'));

export function textoDe(passo, cenario) {
  const c = CENARIOS[cenario];
  if (parou(passo, c)) return {
    dns: 'Este passo não acontece. Sem o DNS, o PC não sabe para qual número mandar o pedido, e o servidor da loja nunca fica sabendo que alguém tentou entrar.',
    operadora: 'Este passo não acontece. O pacote chega ao roteador e para na ONU, porque a fibra não tem luz. Dentro da empresa tudo continua funcionando.',
  }[c.onde] || 'Este passo não acontece. Sem a luz da placa acesa, o PC nem chega a falar com o switch. No ipconfig aparece "mídia desconectada".';
  if (passo.dns && c.onde === 'dns') return 'A pergunta sai, passa pelo roteador e pela operadora, mas o servidor DNS não responde. O navegador mostra ERR_NAME_NOT_RESOLVED. A internet está boa: o ping 8.8.8.8 responde.';
  if (passo.operadora && c.onde === 'operadora') return 'O roteador troca o endereço normalmente, mas o pacote para na ONU. A luz LOS vermelha avisa que não chega luz pela fibra. Daqui em diante é com a operadora.';
  if (!passo.conclusao) return passo.texto;
  return {
    normal: 'O site abriu porque cada etapa funcionou. Quando não abrir, teste na mesma ordem: a luz da placa, o ipconfig, o ping no roteador, o ping no 8.8.8.8 e o ping por nome. O primeiro que falhar mostra onde olhar.',
    mesa: 'A luz atrás do PC está apagada e a porta 07 do switch também. Comece pela ponta mais perto do usuário: troque o patch cord da mesa por um que funciona. Aqui isso resolve.',
    rack: 'A luz do PC e a da porta 07 do switch estão apagadas. O patch cord da mesa foi trocado e não mudou nada. O próximo lugar é o rack: a porta 07 do patch panel precisa estar ligada ao switch.',
    energia: 'Todas as luzes do switch estão apagadas, não só a da porta 07. Quando muitos computadores caem juntos, olhe primeiro a tomada, a fonte e o botão do switch.',
    operadora: 'O ping no roteador responde e o ping 8.8.8.8 não. Isso separa a rede da empresa, que está boa, da internet. Confira a luz LOS da ONU e abra um chamado na operadora.',
    dns: 'O ping 8.8.8.8 responde e o ping por nome não. A falha está só na tradução. Coloque outro DNS, como 1.1.1.1 ou 8.8.8.8, e limpe o cache com ipconfig /flushdns.',
  }[cenario];
}

export function montarAula(cena) {
  const raiz = new THREE.Group();
  const E = escritorio(); raiz.add(E.objeto);
  const rotulos = {};
  for (const [k, [txt, p]] of Object.entries(E.rotulos)) { const e = etiqueta(txt, p); e.visible = false; rotulos[k] = e; raiz.add(e); }
  const { destaque, fracao, ledsSwitch, ledPC, visorNb, patchRack, patchSolto, patchMesa, ledsOnu, ledsDns, navegador } = E.pecas;
  const carteiro = criarCarteiro(cena, raiz, E.pontos.trechos, t => navegador.mostrar(t));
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
      ledsOnu.forEach((l, i) => l.material.color.set(c.onde === 'operadora' && i > 1 ? (i === 2 ? 0xe03a2e : 0x9aa0aa) : 0x6fd16a));
      ledsDns.forEach(l => l.material.color.set(c.onde === 'dns' ? 0xe03a2e : 0x8ff08a));
      patchRack.visible = c.onde !== 'rack'; patchSolto.visible = c.onde === 'rack';
      patchMesa.material.color.set(c.onde === 'mesa' ? 0xc8423a : 0x2a59c9);
      // o que o navegador mostra enquanto o passo corre
      const erro = c.link ? { dns: ['Site não encontrado', 'ERR_NAME_NOT_RESOLVED'], operadora: ['Sem acesso à internet', 'ERR_NAME_NOT_RESOLVED'] }[c.onde] : ['Sem internet', 'ERR_INTERNET_DISCONNECTED'];
      if (passo.conclusao) navegador.mostrar(erro ? { modo: 'erro', texto: erro[0], detalhe: erro[1] } : { modo: 'pagina' });
      else if (parou(passo, c)) navegador.mostrar({ modo: 'erro', texto: erro[0], detalhe: erro[1] });
      else navegador.mostrar(passo.tela || espera('Abrindo o site', 'loja.example.com'));
      return { c };
    },
  });
  const { paredeFundo, canaleta, embutido } = E.pecas;
  const matParede = paredeFundo.children[0].material;
  let parede = false, giro = 0;
  const mostrarRotulo = k => k === 'canaleta' ? !parede : k === 'eletroduto' || k === 'caixa42' ? parede : true;
  cena.definir({ objeto: raiz, congelar: true, sombra: 340, fluxos: [{ caminho: E.pontos.dados, vel: 60, escala: 2.2, passo: 28 }] });
  const [bolinhas] = cena.fluxos; cena.fluxos.push(carteiro.fluxo);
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
      carteiro.parar(); const vez = ++giro;
      // nos passos do cabo correm as bolinhas; nos outros, os pacotes com etiqueta
      const c = CENARIOS[cenario], corre = c.link && !passo.viagens && !passo.conclusao;
      bolinhas.vel = corre ? 60 : 0; bolinhas.mesh.visible = corre;
      const [alvo, zoom, dir] = passo.foco;
      const info = await ctrl.irPara({ ...passo, foco: [alvo, zoom * (cena.aspecto < 1 ? 0.8 : 1), dir], estado: { ate: passo.ate } }, cenario, animar);
      if (vez === giro && passo.viagens && !parou(passo, c)) carteiro.rodar(passo[c.onde] || passo.viagens, !passo.umaVez);
      cena.pedir();
      return info;
    },
  };
}

export function paineis(passo, { c }, cenario, h) {
  return [
    passo.pacote && !parou(passo, c) ? h.bay(1, 'O que vai no pacote', 'neste passo', h.dl(passo.pacote)) : '',
    h.bay(2, 'O que o ipconfig mostra', c.link ? 'com endereço' : 'sem link', h.dl(c.link ? [['IPv4', IP], ['Máscara', '255.255.255.0'], ['Gateway', '192.168.0.1'], ['DNS', '8.8.8.8']] : [['Estado', 'mídia desconectada']]), c.link ? '' : 'perigo'),
    h.bay(3, 'Luzes', c.link ? 'link' : 'sem link', h.dl([['Placa de rede do PC', c.link ? 'acesa' : 'apagada'], ['Porta 07 do switch', c.onde === 'energia' ? 'switch desligado' : c.link ? 'acesa' : 'apagada'], ['LOS da ONU', c.onde === 'operadora' ? 'vermelha: sem fibra' : 'apagada, fibra boa']]), c.link && c.onde !== 'operadora' ? '' : 'perigo'),
  ].join('');
}

// partes da cena (em fração) que o balão não pode tapar: o caminho dos pacotes
export const livre = passo => (passo.foco === TUDO ? [[0.05, 0.08, 0.9, 0.44], [0.5, 0.1, 0.46, 0.84]] : passo.foco === SALAS ? [[0.3, 0.1, 0.5, 0.8]] : null);

export function statusDe(passo, { c }) {
  if (!c.link) return [c.onde === 'energia' ? 'Switch desligado' : 'Sem link na porta 07', 'perigo'];
  if (c.onde === 'operadora') return ['Rede local ligada, sem internet', 'perigo'];
  if (c.onde === 'dns') return ['Internet ligada, sem DNS', 'perigo'];
  return ['Rede ligada', 'ok'];
}
