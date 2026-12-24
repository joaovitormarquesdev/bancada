// Cena interativa "Empresa Viva" construída sobre a planta arquitetônica base (escritorioBase.js).
// Adiciona as 6 pessoas em destaque clicáveis via Raycaster + marcadores discretos + projeção de tela para o card flutuante.
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { montarEscritorioBase, montarPessoa, V } from './escritorioBase.js';

export const PONTOS_EMPRESA = [
  {
    id: 'rack',
    num: 1,
    cor: '#5753c9',
    pos: [220, 260],
    rotY: -2.4,
    sentado: false,
    ferramenta: 'toner',
    pin: V(220, 198, 260),
    ancora: V(220, 130, 260),
    foco: [V(230, 110, 240), 3.0, V(0.95, 0.72, 1.15)],
    quem: 'Técnico de Infraestrutura',
    onde: 'Sala do Rack (CPD)',
    acao: 'Rastreando um cabo sem etiqueta no Patch Panel com o Localizador de Cabos (gerador de tom), ao lado do Switch PoE, Firewall Dual WAN e Nobreak.',
    ferramentas: ['Localizador de Cabos', 'Patch Panel + Switch', 'Firewall Dual WAN', 'Rack 19" + Nobreak'],
    porque: 'Coração físico da empresa: cabeamento etiquetado, energia protegida e redundância de links.',
    links: [
      ['#infra-patch', 'Localizador'],
      ['#infra-5', 'Rack 3D'],
      ['#infra-2', 'Nobreak'],
      ['#infra-firewall', 'Firewall/VPN'],
    ],
  },
  {
    id: 'bancada',
    num: 2,
    cor: '#d99b16',
    pos: [175, 715],
    rotY: Math.PI,
    sentado: false,
    ferramenta: 'multimetro',
    pin: V(175, 195, 715),
    ancora: V(175, 125, 715),
    foco: [V(210, 95, 690), 2.9, V(1.05, 0.76, 1.05)],
    quem: 'Técnico de Suporte',
    onde: 'Sala de Suporte TI',
    acao: 'Medindo a fonte de um PC aberto na manta ESD com o multímetro amarelo enquanto acompanha a fila de chamados no GLPI.',
    ferramentas: ['Multímetro', 'Hardware / BIOS', 'Manta ESD', 'GLPI + Inventário'],
    porque: 'Une diagnóstico de bancada com atendimento organizado por SLA e controle de patrimônio.',
    links: [
      ['#trilha-sistema', 'Hardware e Manutenção'],
      ['#fonteatx', 'Multímetro na fonte'],
      ['#rotina-ti', 'GLPI'],
    ],
  },
  {
    id: 'financeiro',
    num: 3,
    cor: '#4b83d6',
    pos: [905, 215],
    rotY: Math.PI,
    sentado: true,
    ferramenta: null,
    pin: V(905, 175, 215),
    ancora: V(905, 115, 215),
    foco: [V(910, 95, 240), 2.8, V(0.85, 0.78, 1.25)],
    quem: 'Analista do Financeiro',
    onde: 'Open-Space · VLAN 10',
    acao: 'Logada no domínio Active Directory com GPO aplicada, salvando planilhas na pasta SMB/NTFS protegida por Backup 3-2-1.',
    ferramentas: ['VLAN 10 (ADM)', 'Active Directory', 'GPO + NTFS', 'Backup 3-2-1'],
    porque: 'Rede isolada por VLAN, acesso controlado por grupos no AD e proteção real contra ransomware.',
    links: [
      ['#infra-vlan', 'VLANs'],
      ['#trilha-ad', 'Active Directory'],
    ],
  },
  {
    id: 'dev',
    num: 4,
    cor: '#2f9e44',
    pos: [1370, 1290],
    rotY: 0,
    sentado: true,
    ferramenta: null,
    pin: V(1370, 178, 1290),
    ancora: V(1370, 115, 1290),
    foco: [V(1380, 95, 1280), 2.8, V(0.75, 0.78, 1.3)],
    quem: 'Desenvolvedor / Infra Linux',
    onde: 'Sala Dev & Infra',
    acao: 'Analisando logs no Terminal Linux, versionando código no Git, subindo containers Docker e consultando SQL em Homologação.',
    ferramentas: ['Linux & SSH', 'Git / PR', 'Docker', 'SQL + Zabbix'],
    porque: 'Sistemas internos rodam em servidores Linux e bancos de dados monitorados antes de ir para Produção.',
    links: [
      ['#trilha-comandos', 'Linux'],
      ['#trilha-dados', 'SQL'],
      ['#trilha-cloud', 'Docker'],
      ['#trilha-servidores', 'Zabbix'],
    ],
  },
  {
    id: 'operacao',
    num: 5,
    cor: '#2b8a78',
    pos: [1465, 545],
    rotY: 1.5,
    sentado: false,
    ferramenta: null,
    pin: V(1465, 195, 545),
    ancora: V(1465, 125, 545),
    foco: [V(1490, 95, 550), 2.85, V(0.95, 0.78, 1.15)],
    quem: 'Colaborador da Operação',
    onde: 'Ilha de Impressão · VLAN 20',
    acao: 'Retirando documentos na impressora multifuncional de rede configurada com reserva de DHCP pelo MAC para nunca mudar de IP.',
    ferramentas: ['VLAN 20', 'Reserva DHCP', 'Impressora TCP/IP', 'Spooler'],
    porque: 'Elimina o chamado clássico de impressora offline após quedas de energia.',
    links: [
      ['#infra-dhcp', 'DHCP'],
      ['#sys-impressoras', 'Impressoras'],
      ['#infra-4', 'Comandos'],
    ],
  },
  {
    id: 'recepcao',
    num: 6,
    cor: '#e07b24',
    pos: [1920, 1140],
    rotY: 0.5,
    sentado: false,
    ferramenta: 'celular',
    pin: V(1920, 195, 1140),
    ancora: V(1920, 125, 1140),
    foco: [V(1980, 105, 1120), 2.65, V(0.8, 0.72, 1.2)],
    quem: 'Visitante na Recepção',
    onde: 'Recepção · Wi-Fi VLAN 30',
    acao: 'Conectado no Wi-Fi "Visitantes" (VLAN 30) transmitido pelo Access Point de teto PoE — navega na internet sem enxergar a rede interna.',
    ferramentas: ['Access Point PoE', 'Controladora', 'VLAN 30 Isolada', 'Client Isolation'],
    porque: 'Oferece Wi-Fi rápido na recepção mantendo Financeiro, servidores e impressoras blindados.',
    links: [
      ['#infra-ap', 'Access Point'],
      ['#infra-controladora', 'Controladora'],
      ['#infra-vlan', 'Trunk AP'],
    ],
  },
];

export function montarEmpresaViva(cena, aoClicarPonto) {
  const { objeto: g } = montarEscritorioBase({
    mostrarCabos: true,
    mostrarWifi: true,
    mostrarColegas: true,
  });

  const clicaveis = [];
  const aneis = {};
  const pinBotoes = {};

  for (const pt of PONTOS_EMPRESA) {
    const corHex = parseInt(pt.cor.slice(1), 16);
    montarPessoa(g, pt.pos[0], pt.pos[1], {
      corCamisa: corHex,
      sentado: pt.sentado,
      rotY: pt.rotY,
      ferramenta: pt.ferramenta,
      destaqueCor: corHex,
      pessoaId: pt.id,
      clicaveis,
      aneis,
    });

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ev-dot';
    btn.style.setProperty('--cor', pt.cor);
    btn.title = `${pt.quem} (${pt.onde})`;
    btn.setAttribute('aria-label', `${pt.quem} — ${pt.onde}`);
    btn.textContent = String(pt.num);
    btn.addEventListener('click', e => {
      e.stopPropagation();
      aoClicarPonto?.(pt.id);
    });
    const obj = new CSS2DObject(btn);
    obj.position.copy(pt.pin);
    g.add(obj);
    pinBotoes[pt.id] = btn;
  }

  cena.definir({ objeto: g, congelar: true, sombra: 1600 });

  // Raycasting direto nas 6 pessoas em destaque
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const dom = cena.renderer.domElement;
  let downPos = null;
  let hoverId = null;

  const acharPessoa = ev => {
    const r = dom.getBoundingClientRect();
    pointer.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(pointer, cena.camera);
    const hits = raycaster.intersectObjects(clicaveis, false);
    return hits.length ? hits[0].object.userData.pessoaId : null;
  };

  const atualizarHover = id => {
    if (id === hoverId) return;
    if (hoverId && aneis[hoverId]) {
      aneis[hoverId].anelMat.opacity = 0.72;
      aneis[hoverId].discoMat.opacity = 0.14;
      pinBotoes[hoverId]?.classList.remove('hover');
    }
    hoverId = id;
    dom.style.cursor = id ? 'pointer' : '';
    if (hoverId && aneis[hoverId]) {
      aneis[hoverId].anelMat.opacity = 1;
      aneis[hoverId].discoMat.opacity = 0.3;
      pinBotoes[hoverId]?.classList.add('hover');
    }
    cena.pedir();
  };

  const onMove = ev => atualizarHover(acharPessoa(ev));
  const onDown = ev => { downPos = { x: ev.clientX, y: ev.clientY }; };
  const onUp = ev => {
    if (!downPos) return;
    const dist = Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y);
    downPos = null;
    if (dist > 6) return;
    const id = acharPessoa(ev);
    if (id) aoClicarPonto?.(id);
  };

  dom.addEventListener('pointermove', onMove);
  dom.addEventListener('pointerdown', onDown);
  dom.addEventListener('pointerup', onUp);

  return {
    destruir() {
      dom.removeEventListener('pointermove', onMove);
      dom.removeEventListener('pointerdown', onDown);
      dom.removeEventListener('pointerup', onUp);
      dom.style.cursor = '';
    },
    focarPonto(id) {
      Object.entries(pinBotoes).forEach(([k, b]) => b.classList.toggle('ativo', k === id));
      if (!id) {
        cena.resetar();
        return Promise.resolve();
      }
      const pt = PONTOS_EMPRESA.find(p => p.id === id);
      return pt ? cena.focar(pt.foco[0], pt.foco[1], 0.85, pt.foco[2]) : Promise.resolve();
    },
    posicaoTela(id) {
      const pt = PONTOS_EMPRESA.find(p => p.id === id);
      if (!pt) return null;
      const v = pt.ancora.clone().project(cena.camera);
      const w = cena.host.clientWidth, h = cena.host.clientHeight;
      return {
        x: (v.x * 0.5 + 0.5) * w,
        y: (-v.y * 0.5 + 0.5) * h,
        w,
        h,
      };
    },
  };
}
