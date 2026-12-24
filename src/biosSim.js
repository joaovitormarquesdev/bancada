import './biosSim.css';
import {
  novoEstadoBios,
  aplicarAcaoBios,
  avaliarBoot,
  MISSOES_BIOS,
  MODOS_BOOT,
  MODOS_SATA,
  OPCOES_AC_RECOVERY,
} from './biosCore.js';

const ABAS = [
  { id: 'principal', rotulo: 'Main' },
  { id: 'avancado', rotulo: 'Advanced' },
  { id: 'boot', rotulo: 'Boot' },
  { id: 'seguranca', rotulo: 'Security' },
  { id: 'sair', rotulo: 'Exit' },
];

const esc = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function clonarParaTeste(estado) {
  return {
    ...estado,
    ordemBoot: [...estado.ordemBoot],
    hardware: {
      ...estado.hardware,
      slotsRam: [...(estado.hardware?.slotsRam || [])],
    },
  };
}

function horaFormatada() {
  try {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  } catch {
    return '20:12:12';
  }
}

function dataFormatada() {
  try {
    const d = new Date();
    const wd = d.toLocaleDateString('en-US', { weekday: 'short' });
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${wd} ${mm}/${dd}/${yyyy}`;
  } catch {
    return 'Fri 12/18/2026';
  }
}

function proximoValor(lista, atual, passo = 1) {
  const idx = lista.indexOf(atual);
  if (idx === -1) return lista[0];
  return lista[(idx + passo + lista.length) % lista.length];
}

function renderMonitorBoot(bootRes, estadoTestado) {
  if (bootRes.telaTipo === 'erro-preto') {
    const linhas =
      bootRes.tipo === 'rede'
        ? [
            'Intel(R) Boot Agent GE v1.5.72',
            'CLIENT MAC ADDR: 4C CC 6A 28 B1 09',
            'PXE-E61: Media test failure, check cable',
            'PXE-M0F: Exiting PXE ROM.',
          ]
        : [
            'American Megatrends BIOS v02.61 (Legacy CSM)',
            'SATA1: Kingston 480GB [GPT]',
            'No bootable device: insert boot disk',
            'and press any key to retry',
          ];

    return `
      <div class="bios-post-preto">
        ${linhas.map((l) => `<div>${esc(l)}</div>`).join('')}
        <span class="bios-cursor" aria-hidden="true">_</span>
      </div>
    `;
  }

  if (bootRes.telaTipo === 'tela-azul') {
    return `
      <div class="bios-post-bsod">
        <div class="bios-bsod-rosto" aria-hidden="true">:(</div>
        <div class="bios-bsod-txt">Your PC ran into a problem and needs to restart.</div>
        <div class="bios-bsod-cod">Stop code: INACCESSIBLE_BOOT_DEVICE</div>
      </div>
    `;
  }

  if (bootRes.telaTipo === 'ventoy' || bootRes.telaTipo === 'vmd-aviso') {
    const modo = estadoTestado.bootMode === 'UEFI' ? 'UEFI' : 'Legacy';
    const avisoVmd =
      bootRes.telaTipo === 'vmd-aviso'
        ? `<div class="bios-ventoy-alerta">WARNING: Intel VMD enabled. NVMe SSD hidden in Windows Setup without IRST driver.</div>`
        : '';

    return `
      <div class="bios-post-ventoy">
        <div class="bios-ventoy-topo">
          <span>Ventoy 1.0.99</span>
          <span>${esc(modo)}</span>
        </div>
        <ul class="bios-ventoy-lista">
          <li class="ativo">&gt; Windows_11_24H2_x64.iso</li>
          <li>&nbsp;&nbsp;linuxmint-22-cinnamon.iso</li>
          <li>&nbsp;&nbsp;memtest86-diagnostic.iso</li>
        </ul>
        <div class="bios-ventoy-rodape">Enter: Boot &middot; F2: Browse &middot; F4: Local</div>
        ${avisoVmd}
      </div>
    `;
  }

  return `
    <div class="bios-post-win">
      <div class="bios-win-logo" aria-hidden="true">
        <i></i><i></i><i></i><i></i>
      </div>
      <div class="bios-win-load">
        <span class="bios-spinner" aria-hidden="true"></span>
        <span>Starting Windows 11...</span>
      </div>
      <div class="bios-win-ok">Boot OK - System Ready</div>
    </div>
  `;
}

function montarItensAba(abaAtiva, estado) {
  const hw = estado.hardware;

  if (abaAtiva === 'principal') {
    return [
      {
        id: 'time',
        tipo: 'info',
        rotulo: 'System Time',
        valor: horaFormatada(),
        relogio: true,
        ajuda:
          'Relógio interno da placa-mãe (RTC), mantido pela bateria CR2032 mesmo com o PC fora da tomada. Se ele zerar sempre que você desliga, a pilha da placa-mãe acabou.',
      },
      {
        id: 'date',
        tipo: 'info',
        rotulo: 'System Date',
        valor: dataFormatada(),
        ajuda:
          'Data atual gravada na placa-mãe. Data muito errada pode fazer sites HTTPS e o Windows Update acusarem erro de certificado.',
      },
      { tipo: 'sep' },
      {
        id: 'sata1',
        tipo: 'info',
        seta: true,
        rotulo: 'SATA 1',
        valor: 'Kingston 480GB (GPT)',
        ajuda:
          `SSD com o Windows, ligado por cabo na porta SATA 1 (${hw.smartSsd}). Como ele usa tabela de partições GPT, precisa do Boot Mode em UEFI na aba Boot para iniciar o Windows.`,
      },
      {
        id: 'm2',
        tipo: 'info',
        seta: true,
        rotulo: 'M.2 Slot 1',
        valor: '1TB NVMe (Empty)',
        ajuda: estado.vmd
          ? 'SSD NVMe novo, ainda sem sistema. Com o Intel VMD ligado na aba Advanced, o instalador do Windows não mostra este disco sem o driver Intel RST.'
          : 'SSD NVMe novo, ainda sem sistema. Com o Intel VMD desligado, o instalador do Windows enxerga este disco direto.',
      },
      {
        id: 'usb1',
        tipo: 'info',
        seta: true,
        rotulo: 'USB 1',
        valor: 'SanDisk 32GB (Ventoy)',
        ajuda:
          'Pendrive bootável conectado na porta USB traseira com Ventoy. Você pode colocar ele em 1st Boot Device na aba Boot ou chamar uma vez só pelo menu F12.',
      },
      {
        id: 'sata2',
        tipo: 'info',
        seta: true,
        rotulo: 'SATA 2',
        valor: 'Not Detected',
        ajuda: 'Porta SATA 2 livre, sem HD, SSD SATA ou leitor de DVD conectado no momento.',
      },
      {
        id: 'sata3',
        tipo: 'info',
        seta: true,
        rotulo: 'SATA 3',
        valor: 'Not Detected',
        ajuda: 'Porta SATA 3 livre, pronta para receber um disco secundário de arquivos ou backup.',
      },
      {
        id: 'sata4',
        tipo: 'info',
        seta: true,
        rotulo: 'SATA 4',
        valor: 'Not Detected',
        ajuda: 'Porta SATA 4 livre. Em várias placas-mãe, portas SATA extras podem ser desativadas quando um SSD M.2 SATA está em uso.',
      },
      { tipo: 'sep' },
      {
        id: 'cpu',
        tipo: 'info',
        seta: true,
        rotulo: 'CPU',
        valor: hw.cpu,
        ajuda:
          `Processador instalado na placa ${hw.placa}. Temperatura atual: ${hw.tempCpu}, linha +12V em ${hw.tensao12v}.`,
      },
      {
        id: 'mem',
        tipo: 'info',
        seta: true,
        rotulo: 'Memory',
        valor: '16384 MB (DDR4-2666)',
        ajuda:
          `Total de memória RAM reconhecida em dual-channel: ${hw.slotsRam.join(' + ')}. Se um pente mal encaixado falhar, aparece metade aqui.`,
      },
    ];
  }

  if (abaAtiva === 'avancado') {
    return [
      {
        id: 'sataMode',
        tipo: 'ciclo',
        seta: true,
        rotulo: 'SATA Configuration',
        valor: estado.sataMode,
        acao: 'sataMode',
        opcoes: MODOS_SATA,
        ajuda:
          'Define como a placa conversa com os discos ligados nas portas SATA. O NVMe do slot M.2 não usa esta opção. AHCI é o padrão moderno para SSDs e Windows atual. IDE é modo antigo e causa tela azul INACCESSIBLE_BOOT_DEVICE. RAID exige driver extra.',
      },
      {
        id: 'vmd',
        tipo: 'toggle',
        seta: true,
        rotulo: 'Intel VMD Controller',
        valor: estado.vmd ? 'Enabled' : 'Disabled',
        acao: 'vmd',
        ajuda:
          'Controlador Intel VMD / RST. Quando fica Enabled sem o driver IRST no pendrive, o instalador do Windows mostra a lista de discos vazia e não enxerga o SSD NVMe.',
      },
      {
        id: 'virtualizacao',
        tipo: 'toggle',
        seta: true,
        rotulo: 'Intel Virtualization Tech',
        valor: estado.virtualizacao ? 'Enabled' : 'Disabled',
        acao: 'virtualizacao',
        ajuda:
          'Liga o suporte de virtualização por hardware (Intel VT-x / AMD-V). É obrigatório para rodar VirtualBox, VMware, Docker Desktop e WSL2.',
      },
      {
        id: 'fastBoot',
        tipo: 'toggle',
        seta: true,
        rotulo: 'Fast Boot',
        valor: estado.fastBoot ? 'Enabled' : 'Disabled',
        acao: 'fastBoot',
        ajuda:
          'Pula verificações demoradas do POST para o PC ligar mais rápido. Se estiver difícil entrar na BIOS apertando Del ou F2, deixe em Disabled.',
      },
      {
        id: 'acRecovery',
        tipo: 'ciclo',
        seta: true,
        rotulo: 'AC Power Loss Recovery',
        valor: estado.acRecovery,
        acao: 'acRecovery',
        opcoes: OPCOES_AC_RECOVERY,
        ajuda:
          'Escolhe o que o PC faz quando a energia volta depois de uma queda: Power Off (continua desligado), Power On (liga sozinho, muito usado em servidores) ou Last State (volta ao último estado).',
      },
    ];
  }

  if (abaAtiva === 'boot') {
    const ordens = ['1st Boot Device', '2nd Boot Device', '3rd Boot Device'];
    const itensBoot = estado.ordemBoot.map((dev, i) => ({
      id: `boot-${i}`,
      tipo: 'ordem',
      seta: true,
      rotulo: ordens[i] || `${i + 1}th Boot Device`,
      valor: dev,
      indice: i,
      ajuda:
        i === 0
          ? `Primeira opção que o PC tenta iniciar: ${dev}. Use + / -, os botões [↑] e [↓] ou aperte Enter para mudar a prioridade de inicialização.`
          : `Dispositivo na posição ${i + 1}º da fila: ${dev}. Aperte +, clique em [↑] ou aperte Enter para subir na ordem de boot.`,
    }));

    const lista = [
      {
        id: 'bootMode',
        tipo: 'ciclo',
        seta: true,
        rotulo: 'Boot Mode',
        valor: estado.bootMode,
        acao: 'bootMode',
        opcoes: MODOS_BOOT,
        ajuda:
          'UEFI é o modo moderno que lê discos GPT e libera o Secure Boot. Legacy (CSM) serve só para sistemas antigos em MBR e dá "No bootable device" nesse SSD GPT.',
      },
      {
        id: 'csm',
        tipo: 'toggle',
        seta: true,
        rotulo: 'CSM Support',
        valor: estado.csm ? 'Enabled' : 'Disabled',
        acao: 'csm',
        ajuda:
          'Compatibility Support Module: camada que emula a BIOS antiga (Legacy). Para Windows 11 e Secure Boot, deixe Disabled (modo UEFI puro).',
      },
      { tipo: 'titulo', texto: 'Boot Option Priorities' },
      ...itensBoot,
    ];

    if (estado.bootUnico) {
      lista.push({
        id: 'limpar-f12',
        tipo: 'acao',
        seta: true,
        rotulo: 'F12 One-Time Override',
        valor: `${estado.bootUnico} (Clear)`,
        acao: 'bootUnico',
        valorAcao: null,
        ajuda:
          'Você escolheu um dispositivo único pelo menu F12 sem mexer na ordem fixa. Clique aqui ou aperte Enter para limpar e voltar a usar a 1st Boot Device.',
      });
    }

    lista.push(
      { tipo: 'sep' },
      {
        id: 'abrir-f12',
        tipo: 'f12',
        seta: true,
        rotulo: 'Quick Boot Menu',
        valor: 'F12 Boot Menu',
        ajuda:
          'Abre o menu rápido de boot (F12) para iniciar uma única vez pelo pendrive ou outro disco sem alterar a ordem fixa da BIOS.',
      }
    );

    return lista;
  }

  if (abaAtiva === 'seguranca') {
    const prontoWin11 = estado.bootMode === 'UEFI' && estado.secureBoot && estado.tpm;
    return [
      {
        id: 'secureBoot',
        tipo: 'toggle',
        seta: true,
        rotulo: 'Secure Boot',
        valor: estado.secureBoot ? 'Enabled' : 'Disabled',
        acao: 'secureBoot',
        ajuda:
          estado.bootMode === 'Legacy'
            ? 'Bloqueado no modo Legacy! Vá primeiro na aba Boot, mude Boot Mode para UEFI e depois volte aqui para ligar o Secure Boot.'
            : 'Confere a assinatura digital do sistema operacional antes de carregar para barrar rootkits. Exigido pelo Windows 11 e por jogos com anti-cheat moderno.',
      },
      {
        id: 'tpm',
        tipo: 'toggle',
        seta: true,
        rotulo: 'TPM 2.0 Device',
        valor: estado.tpm ? 'Enabled' : 'Disabled',
        acao: 'tpm',
        ajuda:
          'Chip ou módulo de segurança no processador (Intel PTT / AMD fTPM). Obrigatório para instalar o Windows 11 oficialmente e usar criptografia BitLocker.',
      },
      {
        id: 'supervisorPass',
        tipo: 'info',
        seta: true,
        rotulo: 'Supervisor Password',
        valor: 'Not Installed',
        ajuda:
          'Senha de administrador da BIOS. Na bancada de manutenção, o ideal é deixar sem senha para não trancar o acesso futuro ao setup.',
      },
      { tipo: 'sep' },
      {
        id: 'win11Status',
        tipo: 'info',
        rotulo: 'Windows 11 Readiness',
        valor: prontoWin11 ? 'Ready (UEFI+SB+TPM)' : 'Pending Requirements',
        ajuda: prontoWin11
          ? 'Tudo certo! UEFI, Secure Boot e TPM 2.0 estão ativos e o computador atende aos requisitos de segurança do Windows 11.'
          : 'Ainda falta cumprir os requisitos de segurança do Windows 11: ative UEFI na aba Boot, depois ligue Secure Boot e TPM 2.0 aqui.',
      },
    ];
  }

  // Exit
  return [
    {
      id: 'salvar',
      tipo: 'confirmar-salvar',
      seta: true,
      rotulo: 'Save Changes and Exit (F10)',
      valor: 'Enter',
      ajuda:
        'Abre a confirmação para gravar todas as mudanças feitas na CMOS da placa-mãe e reiniciar o computador simulado para testar o boot na tela de POST ao lado.',
    },
    {
      id: 'padraoFabrica',
      tipo: 'acao',
      seta: true,
      rotulo: 'Load Setup Defaults (F9)',
      valor: 'Enter',
      acao: 'padraoFabrica',
      ajuda:
        'Carrega os padrões otimizados de fábrica de uma vez: UEFI, AHCI, TPM 2.0, Secure Boot ativados e Intel VMD desativado. Depois salve com F10.',
    },
    {
      id: 'resetar',
      tipo: 'acao',
      seta: true,
      rotulo: 'Discard Changes',
      valor: 'Enter',
      acao: 'resetar',
      ajuda:
        'Descarta suas alterações e volta o simulador para o cenário inicial com problema (Legacy, IDE, TPM desligado e VMD ligado) para praticar de novo.',
    },
  ];
}

// a aula de BIOS e o final da trilha têm cada um o seu simulador, com estado próprio
export function montarBiosSim(raiz = document) {
  for (const host of raiz.querySelectorAll('#sim-bios, [data-sim-bios]')) montarUmaBios(host);
}

function montarUmaBios(host) {
  if (host.dataset.biosMontado === '1') return;
  host.dataset.biosMontado = '1';

  let estado = novoEstadoBios();
  let abaAtiva = 'principal';
  let indiceSelecionado = 0;
  let indiceF12 = 0;
  let avisoAtual = '';
  let infoAtual = '';
  let estadoTestado = clonarParaTeste(estado);
  let menuF12Aberto = false;
  let popupOpcoes = null;
  let confirmarSalvarAberto = false;
  let confirmarSalvarIdx = 0;
  let animarBoot = false;

  const timerRelogio = window.setInterval(() => {
    if (!host.isConnected) {
      window.clearInterval(timerRelogio);
      return;
    }
    const el = host.querySelector('[data-bios-relogio]');
    if (el) el.textContent = `[${horaFormatada()}]`;
  }, 1000);

  function obterItensSelecionaveis() {
    return montarItensAba(abaAtiva, estado).filter((it) => it.tipo !== 'sep' && it.tipo !== 'titulo');
  }

  function atualizarBadgeFoco(ativo) {
    const badge = host.querySelector('[data-ami-kb-badge]');
    if (badge) {
      badge.textContent = ativo ? '[KB: ARROWS ACTIVE]' : '[CLICK FOR ARROWS]';
      badge.classList.toggle('ativo', ativo);
    }
  }

  function focarTelaBios() {
    const jan = host.querySelector('.ami-screen');
    if (jan) {
      jan.focus({ preventScroll: true });
      atualizarBadgeFoco(true);
    }
  }

  function fecharModais() {
    menuF12Aberto = false;
    popupOpcoes = null;
    confirmarSalvarAberto = false;
  }

  function abrirPopupOpcoes(item, manterFoco = true) {
    if (!item) return;
    let opcoes = [];
    let atualIdx = 0;

    if (item.tipo === 'toggle') {
      opcoes = [
        { rotulo: 'Enabled', valor: true },
        { rotulo: 'Disabled', valor: false },
      ];
      atualIdx = estado[item.acao] ? 0 : 1;
    } else if (item.tipo === 'ciclo') {
      opcoes = item.opcoes.map((v) => ({ rotulo: v, valor: v }));
      atualIdx = Math.max(0, item.opcoes.indexOf(estado[item.acao]));
    } else {
      return;
    }

    fecharModais();
    popupOpcoes = {
      titulo: item.rotulo,
      acao: item.acao,
      opcoes,
      indice: atualIdx,
    };
    animarBoot = false;
    render(manterFoco);
  }

  function abrirConfirmarSalvar(manterFoco = true) {
    fecharModais();
    confirmarSalvarAberto = true;
    confirmarSalvarIdx = 0;
    animarBoot = false;
    render(manterFoco);
  }

  function abrirMenuF12(manterFoco = true) {
    fecharModais();
    menuF12Aberto = true;
    indiceF12 = 0;
    animarBoot = false;
    render(manterFoco);
  }

  function despachar(acao, valor, manterFoco = true) {
    const res = aplicarAcaoBios(estado, acao, valor);
    estado = res.estado;
    avisoAtual = res.aviso || '';
    infoAtual = res.ok ? res.mensagem || '' : '';

    if (acao === 'salvar' || acao === 'resetar' || acao === 'bootUnico') {
      estadoTestado = clonarParaTeste(estado);
      animarBoot = true;
    } else {
      animarBoot = false;
    }

    if (acao === 'bootUnico') {
      menuF12Aberto = false;
    }

    render(manterFoco);
    return res;
  }

  function trocarAba(novaAba, manterFoco = true) {
    fecharModais();
    abaAtiva = novaAba;
    indiceSelecionado = 0;
    avisoAtual = '';
    infoAtual = '';
    animarBoot = false;
    render(manterFoco);
  }

  function moverOrdemEseguir(indice, direcao, manterFoco = true) {
    const res = despachar('moverBoot', { indice, direcao }, manterFoco);
    if (res.ok) {
      const itens = obterItensSelecionaveis();
      const novoAlvo = itens.findIndex((it) => it.tipo === 'ordem' && it.indice === indice + direcao);
      if (novoAlvo !== -1) {
        atualizarDestaqueVisual(novoAlvo);
      }
    }
  }

  function alterarDireto(item, passo, manterFoco = true) {
    if (!item) return;
    if (item.tipo === 'toggle') {
      despachar(item.acao, !estado[item.acao], manterFoco);
      return;
    }
    if (item.tipo === 'ciclo') {
      const prox = proximoValor(item.opcoes, estado[item.acao], passo);
      despachar(item.acao, prox, manterFoco);
      return;
    }
    if (item.tipo === 'ordem') {
      const direcao = passo > 0 ? -1 : 1;
      moverOrdemEseguir(item.indice, direcao, manterFoco);
    }
  }

  function executarItem(item, manterFoco = true) {
    if (!item) return;
    if (item.tipo === 'toggle' || item.tipo === 'ciclo') {
      abrirPopupOpcoes(item, manterFoco);
      return;
    }
    if (item.tipo === 'confirmar-salvar') {
      abrirConfirmarSalvar(manterFoco);
      return;
    }
    if (item.tipo === 'acao') {
      despachar(item.acao, item.valorAcao, manterFoco);
      return;
    }
    if (item.tipo === 'f12') {
      abrirMenuF12(manterFoco);
      return;
    }
    if (item.tipo === 'ordem') {
      const dir = item.indice > 0 ? -1 : 1;
      moverOrdemEseguir(item.indice, dir, manterFoco);
    }
  }

  function atualizarDestaqueVisual(novoIndice) {
    const itens = obterItensSelecionaveis();
    if (!itens.length) return;
    indiceSelecionado = Math.max(0, Math.min(novoIndice, itens.length - 1));

    const linhas = host.querySelectorAll('[data-ami-idx]');
    linhas.forEach((el) => {
      const idx = Number(el.dataset.amiIdx);
      el.classList.toggle('ativo', idx === indiceSelecionado);
    });

    const ajudaEl = host.querySelector('[data-ami-ajuda]');
    const item = itens[indiceSelecionado];
    if (ajudaEl && item) {
      ajudaEl.textContent = item.ajuda;
    }
  }

  function renderListaEsquerda() {
    const todos = montarItensAba(abaAtiva, estado);
    const selecionaveis = todos.filter((it) => it.tipo !== 'sep' && it.tipo !== 'titulo');
    if (indiceSelecionado >= selecionaveis.length) {
      indiceSelecionado = Math.max(0, selecionaveis.length - 1);
    }

    let idxSel = 0;
    return todos
      .map((item) => {
        if (item.tipo === 'sep') {
          return '<div class="ami-sep" aria-hidden="true"></div>';
        }
        if (item.tipo === 'titulo') {
          return `<div class="ami-subtit">${esc(item.texto)}</div>`;
        }

        const atualIdx = idxSel++;
        const ativo = atualIdx === indiceSelecionado;
        const seta = item.seta ? '<span class="ami-tri" aria-hidden="true">▸</span>' : '<span class="ami-tri vazio" aria-hidden="true"></span>';
        const valAttr = item.relogio ? ' data-bios-relogio' : '';

        if (item.tipo === 'ordem') {
          const topo = item.indice === 0;
          const fundo = item.indice === estado.ordemBoot.length - 1;
          return `
            <div class="ami-item${ativo ? ' ativo' : ''}" data-ami-idx="${atualIdx}" role="button" tabindex="-1">
              <span class="ami-label">${seta}${esc(item.rotulo)}</span>
              <span class="ami-val-wrap">
                <span class="ami-val">[${esc(item.valor)}]</span>
                <span class="ami-ord-btns">
                  <button type="button" class="ami-ord-btn" data-bios-mover="${item.indice}" data-dir="-1" aria-label="Move ${esc(item.valor)} up"${topo ? ' disabled' : ''}>[↑]</button>
                  <button type="button" class="ami-ord-btn" data-bios-mover="${item.indice}" data-dir="1" aria-label="Move ${esc(item.valor)} down"${fundo ? ' disabled' : ''}>[↓]</button>
                </span>
              </span>
            </div>
          `;
        }

        const clicavelCls = item.tipo === 'info' ? ' info' : ' editavel';
        return `
          <div class="ami-item${clicavelCls}${ativo ? ' ativo' : ''}" data-ami-idx="${atualIdx}" role="button" tabindex="-1">
            <span class="ami-label">${seta}${esc(item.rotulo)}</span>
            <span class="ami-val"${valAttr}>[${esc(item.valor)}]</span>
          </div>
        `;
      })
      .join('');
  }

  function renderPopupF12() {
    if (!menuF12Aberto) return '';
    const opcoes = estado.ordemBoot
      .map((dev, i) => {
        const selecionado = i === indiceF12;
        const ativoF12 = estado.bootUnico === dev;
        return `
          <li>
            <button type="button" class="ami-f12-item${selecionado ? ' selecionado' : ''}" data-bios-f12-dev="${esc(dev)}" data-f12-idx="${i}">
              <span>${esc(dev)}${ativoF12 ? ' *' : ''}</span>
            </button>
          </li>
        `;
      })
      .join('');

    return `
      <div class="ami-f12-overlay" data-bios-overlay-fechar role="dialog" aria-modal="true" aria-label="Boot Menu F12">
        <div class="ami-f12-box">
          <div class="ami-f12-topo">
            <span>Please select boot device:</span>
          </div>
          <ul class="ami-f12-lista">
            ${opcoes}
          </ul>
          <div class="ami-f12-rodape">
            <span>↑↓ Move &nbsp; Enter: Boot</span>
            <button type="button" class="ami-f12-fechar" data-bios-fechar-modal>ESC: Cancel</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderPopupOpcoes() {
    if (!popupOpcoes) return '';
    const opcoesHtml = popupOpcoes.opcoes
      .map((op, i) => {
        const sel = i === popupOpcoes.indice;
        return `
          <li>
            <button type="button" class="ami-f12-item${sel ? ' selecionado' : ''}" data-bios-opt-idx="${i}">
              <span>${sel ? '▸ ' : '  '}[${esc(op.rotulo)}]</span>
            </button>
          </li>
        `;
      })
      .join('');

    return `
      <div class="ami-f12-overlay" data-bios-overlay-fechar role="dialog" aria-modal="true" aria-label="Options for ${esc(popupOpcoes.titulo)}">
        <div class="ami-f12-box ami-opt-box">
          <div class="ami-f12-topo">
            <span>${esc(popupOpcoes.titulo)}</span>
          </div>
          <ul class="ami-f12-lista">
            ${opcoesHtml}
          </ul>
          <div class="ami-f12-rodape">
            <span>↑↓ Select &nbsp; Enter: Apply</span>
            <button type="button" class="ami-f12-fechar" data-bios-fechar-modal>ESC: Cancel</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderPopupConfirmarSalvar() {
    if (!confirmarSalvarAberto) return '';
    return `
      <div class="ami-f12-overlay" data-bios-overlay-fechar role="dialog" aria-modal="true" aria-label="Save configuration changes">
        <div class="ami-f12-box ami-confirm-box">
          <div class="ami-f12-topo">
            <span>Save &amp; Exit Setup</span>
          </div>
          <div class="ami-confirm-body">
            <p class="ami-confirm-msg">Save configuration changes and exit now?</p>
            <div class="ami-confirm-btns">
              <button type="button" class="ami-confirm-btn${confirmarSalvarIdx === 0 ? ' selecionado' : ''}" data-bios-confirm-save="yes">[ Yes ]</button>
              <button type="button" class="ami-confirm-btn${confirmarSalvarIdx === 1 ? ' selecionado' : ''}" data-bios-confirm-save="no">[ No ]</button>
            </div>
          </div>
          <div class="ami-f12-rodape">
            <span>←→ Select &nbsp; Enter: Confirm</span>
            <button type="button" class="ami-f12-fechar" data-bios-fechar-modal>ESC: Cancel</button>
          </div>
        </div>
      </div>
    `;
  }

  function render(manterFoco = false) {
    const telaAntes = host.querySelector('.ami-screen');
    const estavaNaTela = Boolean(telaAntes && telaAntes.contains(document.activeElement));
    const focoNoLado = Boolean(host.querySelector('.bios-lado')?.contains(document.activeElement));
    const focarTela = (manterFoco || estavaNaTela) && !focoNoLado;

    const dicasAbertas = new Set(
      Array.from(host.querySelectorAll('details[data-missao-id][open]')).map((el) => el.dataset.missaoId)
    );

    const bootRes = avaliarBoot(estadoTestado);
    const concluidas = MISSOES_BIOS.filter((m) => m.verificar(estado)).length;
    const pct = Math.round((concluidas / MISSOES_BIOS.length) * 100);
    const itensSel = obterItensSelecionaveis();
    const itemAtual = itensSel[Math.min(indiceSelecionado, Math.max(0, itensSel.length - 1))];
    const textoAjuda = itemAtual ? itemAtual.ajuda : '';

    const abasHtml = ABAS.map(
      (a) =>
        `<button type="button" class="ami-aba" role="tab" aria-selected="${abaAtiva === a.id}" data-bios-aba="${a.id}">${a.rotulo}</button>`
    ).join('');

    const missoesHtml = MISSOES_BIOS.map((m) => {
      const feita = m.verificar(estado);
      const abertaAttr = dicasAbertas.has(m.id) ? ' open' : '';
      return `
        <li class="bios-missao${feita ? ' feita' : ''}">
          <div class="bios-missao-top">
            <span class="bios-check" aria-hidden="true">${feita ? '✓' : ''}</span>
            <span>${esc(m.titulo)}</span>
          </div>
          <details data-missao-id="${m.id}"${abertaAttr}>
            <summary>Ver dica</summary>
            <p>${esc(m.dica)}</p>
          </details>
        </li>
      `;
    }).join('');

    const alertaHtml = avisoAtual
      ? `<div class="ami-msg erro" role="alert">! ${esc(avisoAtual)}</div>`
      : infoAtual
      ? `<div class="ami-msg info" role="status">&gt; ${esc(infoAtual)}</div>`
      : '';

    const statusBadge =
      bootRes.telaTipo === 'vmd-aviso'
        ? { texto: 'Aviso VMD', cls: ' aviso' }
        : bootRes.ok
        ? { texto: 'OK', cls: ' ok' }
        : { texto: 'Falha', cls: ' erro' };

    const ledCls =
      bootRes.telaTipo === 'vmd-aviso' ? 'aviso' : bootRes.ok ? 'ok' : 'erro';

    host.innerHTML = `
      <div class="bios-wrap">
        <div class="ami-stage">
          <div class="ami-screen" tabindex="0" aria-label="American Megatrends BIOS Setup Utility">
            <div class="ami-titlebar">
              <span class="ami-kb-badge${focarTela ? ' ativo' : ''}" data-ami-kb-badge>${focarTela ? '[KB: ARROWS ACTIVE]' : '[CLICK FOR ARROWS]'}</span>
              <span class="ami-title-txt">BIOS SETUP UTILITY</span>
              <span class="ami-save-flag${estado.salvo ? ' salvo' : ''}">${estado.salvo ? '[SAVED]' : '[UNSAVED]'}</span>
            </div>

            <div class="ami-tabs" role="tablist" aria-label="BIOS Tabs">
              ${abasHtml}
            </div>

            <div class="ami-body-outer">
              <div class="ami-body-frame" role="tabpanel">
                <div class="ami-col-left">
                  ${alertaHtml}
                  <div class="ami-list">
                    ${renderListaEsquerda()}
                  </div>
                </div>

                <div class="ami-col-right">
                  <div class="ami-help-box">
                    <div class="ami-help-title">Item Help (PT-BR)</div>
                    <p class="ami-help-text" data-ami-ajuda>${esc(textoAjuda)}</p>
                  </div>

                  <div class="ami-keys-box" aria-label="Key Legend">
                    <div class="ami-key-row"><span class="ami-k">←→</span><span>Select Screen</span></div>
                    <div class="ami-key-row"><span class="ami-k">↑↓</span><span>Select Item</span></div>
                    <div class="ami-key-row"><span class="ami-k">Enter</span><span>Select / Options</span></div>
                    <div class="ami-key-row"><span class="ami-k">+ / -</span><span>Change / Reorder</span></div>
                    <button type="button" class="ami-key-btn" data-bios-acao="padraoFabrica"><span class="ami-k">F9</span><span>Setup Defaults</span></button>
                    <button type="button" class="ami-key-btn" data-bios-confirmar-f10><span class="ami-k">F10</span><span>Save and Exit</span></button>
                    <button type="button" class="ami-key-btn" data-bios-abrir-f12><span class="ami-k">F12</span><span>Boot Menu</span></button>
                    <button type="button" class="ami-key-btn" data-bios-aba="sair"><span class="ami-k">ESC</span><span>Exit</span></button>
                  </div>
                </div>
              </div>
            </div>

            <div class="ami-footer">
              v02.61 (C) Copyright American Megatrends, Inc.
            </div>

            ${renderPopupF12()}
            ${renderPopupOpcoes()}
            ${renderPopupConfirmarSalvar()}
          </div>

          <p class="ami-kb-tip">Clique na tela azul para controlar pelo teclado: ← → abas &middot; ↑ ↓ itens &middot; Enter escolher &middot; + / - ordem de boot &middot; F9 padrões &middot; F10 salvar &middot; F12 boot rápido</p>
        </div>

        <aside class="bios-lado">
          <section class="bios-card" aria-live="polite">
            <h3>
              <span>Tela de inicialização (POST)</span>
              <span class="bios-badge${statusBadge.cls}">${statusBadge.texto}</span>
            </h3>
            <div class="bios-monitor">
              <div class="bios-monitor-tela${animarBoot ? ' flash' : ''}">
                ${renderMonitorBoot(bootRes, estadoTestado)}
              </div>
              <div class="bios-monitor-base">
                <span class="bios-monitor-titulo">${esc(bootRes.titulo)}</span>
                <span class="bios-led ${ledCls}" aria-hidden="true"></span>
              </div>
            </div>
            <p class="bios-tela-det">${esc(bootRes.detalhe)}</p>
            ${
              !estado.salvo
                ? '<p class="bios-aviso-salvar">Há alterações pendentes. Aperte F10 ou clique em "F10 Save and Exit" para aplicar.</p>'
                : ''
            }
          </section>

          <section class="bios-card">
            <h3>
              <span>Missões práticas</span>
              <span class="bios-badge${concluidas === MISSOES_BIOS.length ? ' ok' : ''}">${concluidas}/${MISSOES_BIOS.length}</span>
            </h3>
            <div class="bios-prog" aria-hidden="true"><i style="width:${pct}%"></i></div>
            <ul class="bios-missoes">
              ${missoesHtml}
            </ul>
          </section>
        </aside>
      </div>
    `;

    if (focarTela) {
      focarTelaBios();
    }
  }

  host.addEventListener('focusin', (ev) => {
    const naTela = Boolean(ev.target.closest('.ami-screen'));
    atualizarBadgeFoco(naTela);
  });

  host.addEventListener('focusout', (ev) => {
    const proximo = ev.relatedTarget;
    const continuaNaTela = Boolean(proximo && host.querySelector('.ami-screen')?.contains(proximo));
    atualizarBadgeFoco(continuaNaTela);
  });

  host.addEventListener('mouseover', (ev) => {
    if (menuF12Aberto || popupOpcoes || confirmarSalvarAberto) return;
    const itemEl = ev.target.closest('[data-ami-idx]');
    if (!itemEl) return;
    const idx = Number(itemEl.dataset.amiIdx);
    if (idx !== indiceSelecionado) {
      atualizarDestaqueVisual(idx);
    }
  });

  host.addEventListener('click', (ev) => {
    if (ev.target.closest('.bios-lado')) {
      return;
    }

    if (ev.target.closest('[data-bios-fechar-modal]')) {
      fecharModais();
      animarBoot = false;
      render(true);
      return;
    }

    const optBtn = ev.target.closest('[data-bios-opt-idx]');
    if (optBtn && popupOpcoes) {
      const idx = Number(optBtn.dataset.biosOptIdx);
      const escolhida = popupOpcoes.opcoes[idx];
      const acao = popupOpcoes.acao;
      popupOpcoes = null;
      if (escolhida) {
        despachar(acao, escolhida.valor, true);
      } else {
        render(true);
      }
      return;
    }

    const confirmBtn = ev.target.closest('[data-bios-confirm-save]');
    if (confirmBtn) {
      const escolha = confirmBtn.dataset.biosConfirmSave;
      confirmarSalvarAberto = false;
      if (escolha === 'yes') {
        despachar('salvar', undefined, true);
      } else {
        animarBoot = false;
        render(true);
      }
      return;
    }

    const f12DevBtn = ev.target.closest('[data-bios-f12-dev]');
    if (f12DevBtn) {
      despachar('bootUnico', f12DevBtn.dataset.biosF12Dev, true);
      return;
    }

    if (ev.target.matches('[data-bios-overlay-fechar]')) {
      fecharModais();
      animarBoot = false;
      render(true);
      return;
    }

    const moverBtn = ev.target.closest('[data-bios-mover]');
    if (moverBtn) {
      ev.stopPropagation();
      moverOrdemEseguir(
        Number(moverBtn.dataset.biosMover),
        Number(moverBtn.dataset.dir),
        true
      );
      return;
    }

    const abaBtn = ev.target.closest('[data-bios-aba]');
    if (abaBtn) {
      trocarAba(abaBtn.dataset.biosAba, true);
      return;
    }

    if (ev.target.closest('[data-bios-abrir-f12]')) {
      abrirMenuF12(true);
      return;
    }

    if (ev.target.closest('[data-bios-confirmar-f10]')) {
      abrirConfirmarSalvar(true);
      return;
    }

    const acaoBtn = ev.target.closest('[data-bios-acao]');
    if (acaoBtn) {
      despachar(acaoBtn.dataset.biosAcao, undefined, true);
      return;
    }

    const itemEl = ev.target.closest('[data-ami-idx]');
    if (itemEl) {
      const idx = Number(itemEl.dataset.amiIdx);
      const itens = obterItensSelecionaveis();
      indiceSelecionado = idx;
      const item = itens[idx];
      if (item && item.tipo !== 'info') {
        executarItem(item, true);
      } else {
        atualizarDestaqueVisual(idx);
        focarTelaBios();
      }
      return;
    }

    if (ev.target.closest('.ami-screen')) {
      focarTelaBios();
    }
  });

  host.addEventListener('keydown', (ev) => {
    if (ev.target.closest('.bios-lado')) {
      return;
    }

    const key = ev.key;

    if (key === 'Escape') {
      ev.preventDefault();
      if (popupOpcoes || confirmarSalvarAberto || menuF12Aberto) {
        fecharModais();
        animarBoot = false;
        render(true);
      } else {
        trocarAba('sair', true);
      }
      return;
    }

    if (key === 'F10') {
      ev.preventDefault();
      abrirConfirmarSalvar(true);
      return;
    }

    if (key === 'F9') {
      ev.preventDefault();
      fecharModais();
      despachar('padraoFabrica', undefined, true);
      return;
    }

    if (key === 'F12') {
      ev.preventDefault();
      if (menuF12Aberto) {
        menuF12Aberto = false;
        animarBoot = false;
        render(true);
      } else {
        abrirMenuF12(true);
      }
      return;
    }

    if (confirmarSalvarAberto) {
      if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'Tab') {
        ev.preventDefault();
        confirmarSalvarIdx = confirmarSalvarIdx === 0 ? 1 : 0;
        render(true);
      } else if (key === 'ArrowUp' || key === 'ArrowDown') {
        ev.preventDefault();
      } else if (key === 'Enter' || key === ' ') {
        ev.preventDefault();
        const salvar = confirmarSalvarIdx === 0;
        confirmarSalvarAberto = false;
        if (salvar) {
          despachar('salvar', undefined, true);
        } else {
          animarBoot = false;
          render(true);
        }
      } else if (key === 'y' || key === 'Y') {
        ev.preventDefault();
        confirmarSalvarAberto = false;
        despachar('salvar', undefined, true);
      } else if (key === 'n' || key === 'N') {
        ev.preventDefault();
        confirmarSalvarAberto = false;
        animarBoot = false;
        render(true);
      }
      return;
    }

    if (popupOpcoes) {
      const total = popupOpcoes.opcoes.length;
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        ev.preventDefault();
        const dir = key === 'ArrowDown' ? 1 : -1;
        popupOpcoes.indice = (popupOpcoes.indice + dir + total) % total;
        render(true);
      } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
        ev.preventDefault();
      } else if (key === 'Enter' || key === ' ') {
        ev.preventDefault();
        const escolhida = popupOpcoes.opcoes[popupOpcoes.indice];
        const acao = popupOpcoes.acao;
        popupOpcoes = null;
        if (escolhida) {
          despachar(acao, escolhida.valor, true);
        } else {
          render(true);
        }
      }
      return;
    }

    if (menuF12Aberto) {
      const total = estado.ordemBoot.length;
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        ev.preventDefault();
        const dir = key === 'ArrowDown' ? 1 : -1;
        indiceF12 = (indiceF12 + dir + total) % total;
        render(true);
      } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
        ev.preventDefault();
      } else if (key === 'Enter' || key === ' ') {
        ev.preventDefault();
        const dev = estado.ordemBoot[indiceF12];
        if (dev) despachar('bootUnico', dev, true);
      }
      return;
    }

    if (key === 'ArrowRight' || key === 'ArrowLeft') {
      ev.preventDefault();
      const idx = ABAS.findIndex((a) => a.id === abaAtiva);
      const dir = key === 'ArrowRight' ? 1 : -1;
      const proxIdx = (idx + dir + ABAS.length) % ABAS.length;
      trocarAba(ABAS[proxIdx].id, true);
      return;
    }

    if (key === 'ArrowDown' || key === 'ArrowUp') {
      ev.preventDefault();
      const itens = obterItensSelecionaveis();
      if (!itens.length) return;
      const dir = key === 'ArrowDown' ? 1 : -1;
      const prox = (indiceSelecionado + dir + itens.length) % itens.length;
      atualizarDestaqueVisual(prox);
      return;
    }

    if (key === '+' || key === '=' || key === '-' || key === '_') {
      ev.preventDefault();
      const itens = obterItensSelecionaveis();
      const passo = key === '+' || key === '=' ? 1 : -1;
      alterarDireto(itens[indiceSelecionado], passo, true);
      return;
    }

    if (key === ' ') {
      ev.preventDefault();
      const itens = obterItensSelecionaveis();
      const item = itens[indiceSelecionado];
      if (!item) return;
      if (item.tipo === 'toggle' || item.tipo === 'ciclo') {
        alterarDireto(item, 1, true);
      } else {
        executarItem(item, true);
      }
      return;
    }

    if (key === 'Enter') {
      ev.preventDefault();
      const itens = obterItensSelecionaveis();
      executarItem(itens[indiceSelecionado], true);
    }
  });

  render(false);
}

const CHAVE_CHECKLIST = 'bancada-checklist-pos-v1';

const ITENS_CHECKLIST = [
  {
    id: 'update',
    titulo: 'Rodar o Windows Update até zerar as atualizações',
    desc: 'Ele já baixa a maioria dos drivers de rede, áudio, touchpad e vídeo sem você precisar caçar instalador.',
  },
  {
    id: 'gerenciador',
    titulo: 'Conferir o Gerenciador de Dispositivos',
    desc: 'Abra com Win + X e verifique se sobrou algum item com triângulo amarelo ou "Dispositivo desconhecido".',
  },
  {
    id: 'drivers',
    titulo: 'Instalar drivers oficiais que faltaram',
    desc: 'Baixe chipset, vídeo e Wi-Fi direto do site da placa-mãe ou do fabricante do notebook, usando o modelo exato.',
  },
  {
    id: 'ativacao',
    titulo: 'Conferir ativação do Windows e fuso horário',
    desc: 'Veja se a licença digital reativou sozinha com a internet ligada e se data, hora e teclado ABNT2 estão corretos.',
  },
  {
    id: 'backup',
    titulo: 'Restaurar o backup nas pastas certas',
    desc: 'Devolva Área de Trabalho, Documentos, Downloads, Imagens e favoritos do navegador, e confira se os arquivos abrem.',
  },
  {
    id: 'programas',
    titulo: 'Instalar os programas essenciais do cliente',
    desc: 'Navegador, leitor de PDF, compactador (7-Zip ou WinRAR), pacote Office ou LibreOffice e ferramentas de trabalho.',
  },
  {
    id: 'certificado',
    titulo: 'Instalar certificados digitais e sistemas específicos',
    desc: 'Se o cliente usa certificado A1 (.pfx), sistema contábil, emissor de nota ou VPN, teste o login antes de encerrar.',
  },
  {
    id: 'perifericos',
    titulo: 'Testar áudio, microfone, câmera, Wi-Fi e impressora',
    desc: 'Abra um vídeo curto, teste uma impressão de página de teste e confira se as pastas de rede mapeadas voltaram.',
  },
  {
    id: 'restauracao',
    titulo: 'Criar um ponto de restauração do sistema',
    desc: 'Com tudo limpo e funcionando, criar um ponto de restauração salva horas se um driver ou atualização der problema depois.',
  },
  {
    id: 'pendrive',
    titulo: 'Remover o pendrive de instalação e reiniciar uma última vez',
    desc: 'Garante que a máquina liga direto no Windows rápido, sem travar na tela de boot e sem deixar seu pendrive para trás.',
  },
];

function lerMarcados() {
  try {
    const salvo = window.localStorage.getItem(CHAVE_CHECKLIST);
    const arr = salvo ? JSON.parse(salvo) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function gravarMarcados(conjunto) {
  try {
    window.localStorage.setItem(CHAVE_CHECKLIST, JSON.stringify([...conjunto]));
  } catch {
    // ignora erro se o navegador bloquear armazenamento local
  }
}

export function montarChecklistPos(raiz = document) {
  const host = raiz.querySelector('#checklist-pos');
  if (!host || host.dataset.chkMontado === '1') return;
  host.dataset.chkMontado = '1';

  const marcados = lerMarcados();

  function render() {
    const total = ITENS_CHECKLIST.length;
    const feitos = ITENS_CHECKLIST.filter((item) => marcados.has(item.id)).length;
    const pct = Math.round((feitos / total) * 100);

    const itensHtml = ITENS_CHECKLIST.map((item) => {
      const ok = marcados.has(item.id);
      return `
        <li class="chk-item${ok ? ' marcado' : ''}">
          <label>
            <input type="checkbox" data-chk-id="${item.id}"${ok ? ' checked' : ''}>
            <span>
              <span class="chk-tit">${esc(item.titulo)}</span>
              <span class="chk-desc">${esc(item.desc)}</span>
            </span>
          </label>
        </li>
      `;
    }).join('');

    host.innerHTML = `
      <div class="chk-card">
        <div class="chk-topo">
          <h3>Checklist de pós-formatação</h3>
          <span class="chk-cont">${feitos} de ${total} concluídos (${pct}%)</span>
        </div>
        <div class="chk-barra" aria-hidden="true"><i style="width:${pct}%"></i></div>
        <ul class="chk-lista">
          ${itensHtml}
        </ul>
        <div class="chk-rodape">
          <span>${feitos === total ? 'Tudo conferido: máquina pronta para entregar!' : 'Seu progresso fica salvo automaticamente neste navegador.'}</span>
          <button type="button" class="bt claro peq" data-chk-limpar${feitos === 0 ? ' disabled' : ''}>Limpar checklist</button>
        </div>
      </div>
    `;
  }

  host.addEventListener('change', (ev) => {
    const cb = ev.target.closest('[data-chk-id]');
    if (!cb) return;
    if (cb.checked) {
      marcados.add(cb.dataset.chkId);
    } else {
      marcados.delete(cb.dataset.chkId);
    }
    gravarMarcados(marcados);
    render();
  });

  host.addEventListener('click', (ev) => {
    const limpar = ev.target.closest('[data-chk-limpar]');
    if (!limpar) return;
    marcados.clear();
    gravarMarcados(marcados);
    render();
  });

  render();
}
