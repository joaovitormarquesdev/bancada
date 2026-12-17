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
    return new Date().toLocaleTimeString('pt-BR', { hour12: false });
  } catch {
    return '20:12:12';
  }
}

function dataFormatada() {
  try {
    return new Date().toLocaleDateString('pt-BR');
  } catch {
    return '17/12/2026';
  }
}

function proximoValor(lista, atual) {
  const idx = lista.indexOf(atual);
  return lista[(idx + 1) % lista.length];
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
            'Bancada Megatrends BIOS v02.61 (Legacy CSM)',
            'NVMe0: Kingston 480 GB [GPT]',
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
        <div class="bios-bsod-txt">Ocorreu um problema no seu PC e ele precisa ser reiniciado.</div>
        <div class="bios-bsod-cod">Código de parada: INACCESSIBLE_BOOT_DEVICE</div>
      </div>
    `;
  }

  if (bootRes.telaTipo === 'ventoy' || bootRes.telaTipo === 'vmd-aviso') {
    const modo = estadoTestado.bootMode === 'UEFI' ? 'UEFI' : 'Legacy';
    const avisoVmd =
      bootRes.telaTipo === 'vmd-aviso'
        ? `<div class="bios-ventoy-alerta">Intel VMD ativo: o SSD NVMe não aparecerá no instalador do Windows até carregar o driver IRST ou desligar o VMD.</div>`
        : '';

    return `
      <div class="bios-post-ventoy">
        <div class="bios-ventoy-topo">
          <span>Ventoy 1.0.99</span>
          <span>${esc(modo)}</span>
        </div>
        <ul class="bios-ventoy-lista">
          <li class="ativo">&gt; Windows_11_PT-BR.iso</li>
          <li>&nbsp;&nbsp;linuxmint-22-cinnamon.iso</li>
          <li>&nbsp;&nbsp;memtest86-diagnostico.iso</li>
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
        <span>Iniciando Windows 11...</span>
      </div>
      <div class="bios-win-ok">Sistema iniciado com sucesso!</div>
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
        id: 'nvme0',
        tipo: 'info',
        seta: true,
        rotulo: 'NVMe0',
        valor: 'Kingston 480 GB (GPT)',
        ajuda:
          `SSD interno detectado no slot M.2 (${hw.smartSsd}). Como ele usa tabela de partições GPT, precisa do Boot Mode em UEFI na aba Boot para iniciar o Windows.`,
      },
      {
        id: 'usb1',
        tipo: 'info',
        seta: true,
        rotulo: 'USB 1',
        valor: hw.usb,
        ajuda:
          'Pendrive bootável conectado na porta USB traseira com Ventoy. Você pode colocar ele em 1º lugar na aba Boot ou chamar uma vez só pelo menu F12.',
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
          'Define como a placa conversa com os discos. AHCI é o padrão moderno para SSDs e Windows atual. IDE é modo antigo e causa tela azul INACCESSIBLE_BOOT_DEVICE. RAID exige driver extra.',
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
          'Escolhe o que o PC faz quando a energia volta depois de uma queda: continuar desligado, ligar sozinho (muito usado em servidores e caixas) ou voltar ao último estado.',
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
          ? `Primeira opção que o PC tenta iniciar: ${dev}. Use os botões [↑] e [↓] ou aperte Enter para mudar a prioridade de inicialização.`
          : `Dispositivo na posição ${i + 1}º da fila: ${dev}. Clique em [↑] ou aperte Enter para subir na ordem de boot.`,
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
      tipo: 'acao',
      seta: true,
      rotulo: 'Save Changes and Exit (F10)',
      valor: 'Enter',
      acao: 'salvar',
      ajuda:
        'Grava todas as mudanças feitas na CMOS da placa-mãe e reinicia o computador simulado para testar o boot na tela de POST ao lado.',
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

export function montarBiosSim(raiz = document) {
  const host = raiz.querySelector('#sim-bios');
  if (!host || host.dataset.biosMontado === '1') return;
  host.dataset.biosMontado = '1';

  let estado = novoEstadoBios();
  let abaAtiva = 'principal';
  let indiceSelecionado = 0;
  let indiceF12 = 0;
  let avisoAtual = '';
  let infoAtual = '';
  let estadoTestado = clonarParaTeste(estado);
  let menuF12Aberto = false;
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

  function despachar(acao, valor) {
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

    render();
  }

  function trocarAba(novaAba, focarJanela = false) {
    abaAtiva = novaAba;
    indiceSelecionado = 0;
    avisoAtual = '';
    infoAtual = '';
    animarBoot = false;
    render();
    if (focarJanela) {
      const jan = host.querySelector('.ami-screen');
      if (jan) jan.focus();
    }
  }

  function executarItem(item) {
    if (!item) return;
    if (item.tipo === 'toggle') {
      despachar(item.acao, !estado[item.acao]);
      return;
    }
    if (item.tipo === 'ciclo') {
      const prox = proximoValor(item.opcoes, estado[item.acao]);
      despachar(item.acao, prox);
      return;
    }
    if (item.tipo === 'acao') {
      despachar(item.acao, item.valorAcao);
      return;
    }
    if (item.tipo === 'f12') {
      menuF12Aberto = true;
      indiceF12 = 0;
      animarBoot = false;
      render();
      return;
    }
    if (item.tipo === 'ordem') {
      const dir = item.indice > 0 ? -1 : 1;
      despachar('moverBoot', { indice: item.indice, direcao: dir });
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
                  <button type="button" class="ami-ord-btn" data-bios-mover="${item.indice}" data-dir="-1" aria-label="Subir ${esc(item.valor)}"${topo ? ' disabled' : ''}>[↑]</button>
                  <button type="button" class="ami-ord-btn" data-bios-mover="${item.indice}" data-dir="1" aria-label="Descer ${esc(item.valor)}"${fundo ? ' disabled' : ''}>[↓]</button>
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
      <div class="ami-f12-overlay" role="dialog" aria-modal="true" aria-label="Menu rápido de Boot F12">
        <div class="ami-f12-box">
          <div class="ami-f12-topo">
            <span>Please select boot device:</span>
          </div>
          <ul class="ami-f12-lista">
            ${opcoes}
          </ul>
          <div class="ami-f12-rodape">
            <span>↑↓ Move &nbsp; Enter: Boot</span>
            <button type="button" class="ami-f12-fechar" data-bios-fechar-f12>ESC: Cancel</button>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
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
      return `
        <li class="bios-missao${feita ? ' feita' : ''}">
          <div class="bios-missao-top">
            <span class="bios-check" aria-hidden="true">${feita ? '✓' : ''}</span>
            <span>${esc(m.titulo)}</span>
          </div>
          <details>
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
        <div class="ami-screen" tabindex="0" aria-label="BIOS Setup Utility clássico American Megatrends">
          <div class="ami-titlebar">
            <span class="ami-title-txt">BIOS SETUP UTILITY</span>
            <span class="ami-save-flag${estado.salvo ? ' salvo' : ''}">${estado.salvo ? '[SAVED]' : '[UNSAVED]'}</span>
          </div>

          <div class="ami-tabs" role="tablist" aria-label="Abas da BIOS">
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
                  <div class="ami-help-title">Item Help</div>
                  <p class="ami-help-text" data-ami-ajuda>${esc(textoAjuda)}</p>
                </div>

                <div class="ami-keys-box" aria-label="Legenda de teclas">
                  <div class="ami-key-row"><span class="ami-k">←→</span><span>Select Screen</span></div>
                  <div class="ami-key-row"><span class="ami-k">↑↓</span><span>Select Item</span></div>
                  <div class="ami-key-row"><span class="ami-k">Enter</span><span>Change Option</span></div>
                  <button type="button" class="ami-key-btn" data-bios-acao="padraoFabrica"><span class="ami-k">F9</span><span>Setup Defaults</span></button>
                  <button type="button" class="ami-key-btn" data-bios-acao="salvar"><span class="ami-k">F10</span><span>Save and Exit</span></button>
                  <button type="button" class="ami-key-btn" data-bios-abrir-f12><span class="ami-k">F12</span><span>Boot Menu</span></button>
                  <button type="button" class="ami-key-btn" data-bios-aba="sair"><span class="ami-k">ESC</span><span>Exit</span></button>
                </div>
              </div>
            </div>
          </div>

          <div class="ami-footer">
            v02.61 (C) Copyright Bancada Megatrends, Inc.
          </div>

          ${renderPopupF12()}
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
  }

  host.addEventListener('mouseover', (ev) => {
    if (menuF12Aberto) return;
    const itemEl = ev.target.closest('[data-ami-idx]');
    if (!itemEl) return;
    const idx = Number(itemEl.dataset.amiIdx);
    if (idx !== indiceSelecionado) {
      atualizarDestaqueVisual(idx);
    }
  });

  host.addEventListener('click', (ev) => {
    const moverBtn = ev.target.closest('[data-bios-mover]');
    if (moverBtn) {
      ev.stopPropagation();
      despachar('moverBoot', {
        indice: Number(moverBtn.dataset.biosMover),
        direcao: Number(moverBtn.dataset.dir),
      });
      return;
    }

    const abaBtn = ev.target.closest('[data-bios-aba]');
    if (abaBtn) {
      trocarAba(abaBtn.dataset.biosAba);
      return;
    }

    if (ev.target.closest('[data-bios-abrir-f12]')) {
      menuF12Aberto = true;
      indiceF12 = 0;
      animarBoot = false;
      render();
      return;
    }

    if (ev.target.closest('[data-bios-fechar-f12]')) {
      menuF12Aberto = false;
      animarBoot = false;
      render();
      return;
    }

    const f12DevBtn = ev.target.closest('[data-bios-f12-dev]');
    if (f12DevBtn) {
      despachar('bootUnico', f12DevBtn.dataset.biosF12Dev);
      return;
    }

    const acaoBtn = ev.target.closest('[data-bios-acao]');
    if (acaoBtn) {
      despachar(acaoBtn.dataset.biosAcao);
      return;
    }

    const itemEl = ev.target.closest('[data-ami-idx]');
    if (itemEl) {
      const idx = Number(itemEl.dataset.amiIdx);
      const itens = obterItensSelecionaveis();
      indiceSelecionado = idx;
      const item = itens[idx];
      if (item && item.tipo !== 'info') {
        executarItem(item);
      } else {
        atualizarDestaqueVisual(idx);
      }
    }
  });

  host.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      if (menuF12Aberto) {
        menuF12Aberto = false;
        animarBoot = false;
        render();
      } else {
        trocarAba('sair', true);
      }
      return;
    }

    if (ev.key === 'F10') {
      ev.preventDefault();
      despachar('salvar');
      return;
    }

    if (ev.key === 'F9') {
      ev.preventDefault();
      despachar('padraoFabrica');
      return;
    }

    if (ev.key === 'F12') {
      ev.preventDefault();
      menuF12Aberto = !menuF12Aberto;
      indiceF12 = 0;
      animarBoot = false;
      render();
      return;
    }

    if (menuF12Aberto) {
      const total = estado.ordemBoot.length;
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        const dir = ev.key === 'ArrowDown' ? 1 : -1;
        indiceF12 = (indiceF12 + dir + total) % total;
        render();
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        const dev = estado.ordemBoot[indiceF12];
        if (dev) despachar('bootUnico', dev);
      }
      return;
    }

    if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
      ev.preventDefault();
      const idx = ABAS.findIndex((a) => a.id === abaAtiva);
      const dir = ev.key === 'ArrowRight' ? 1 : -1;
      const proxIdx = (idx + dir + ABAS.length) % ABAS.length;
      trocarAba(ABAS[proxIdx].id, true);
      return;
    }

    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      const itens = obterItensSelecionaveis();
      if (!itens.length) return;
      const dir = ev.key === 'ArrowDown' ? 1 : -1;
      const prox = (indiceSelecionado + dir + itens.length) % itens.length;
      atualizarDestaqueVisual(prox);
      return;
    }

    if (ev.key === 'Enter' || ev.key === ' ') {
      const tag = ev.target?.tagName;
      if (tag === 'SUMMARY' || tag === 'DETAILS') return;
      ev.preventDefault();
      const itens = obterItensSelecionaveis();
      executarItem(itens[indiceSelecionado]);
    }
  });

  render();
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
