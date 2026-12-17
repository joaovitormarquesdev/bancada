// Lógica pura do simulador de BIOS / UEFI (sem dependência de DOM)

export const MODOS_BOOT = ['UEFI', 'Legacy'];
export const MODOS_SATA = ['AHCI', 'IDE', 'RAID'];
export const OPCOES_AC_RECOVERY = ['Desligado', 'Ligar sempre', 'Último estado'];

export function novoEstadoBios() {
  return {
    bootMode: 'Legacy',
    csm: true,
    secureBoot: false,
    tpm: false,
    sataMode: 'IDE',
    vmd: true,
    ordemBoot: [
      'HD Interno (Windows)',
      'Pendrive USB (Ventoy)',
      'Rede (PXE)',
    ],
    bootUnico: null,
    fastBoot: true,
    virtualizacao: false,
    acRecovery: 'Desligado',
    salvo: false,
    hardware: {
      placa: 'Bancada B560M-Pro',
      cpu: 'Intel Core i5-10400',
      ram: '16 GB DDR4-2666',
      slotsRam: [
        'Slot A1: 8 GB DDR4-2666',
        'Slot B1: 8 GB DDR4-2666',
      ],
      ssd: 'NVMe Kingston 480 GB (GPT)',
      smartSsd: 'Saudável (98%)',
      usb: 'SanDisk 32 GB (Ventoy)',
      tempCpu: '42 °C',
      tensao12v: '12,05 V',
    },
  };
}

function clonarEstado(estado) {
  return {
    ...estado,
    ordemBoot: [...estado.ordemBoot],
    hardware: {
      ...estado.hardware,
      slotsRam: [...(estado.hardware?.slotsRam || [])],
    },
  };
}

export function aplicarAcaoBios(estado, acao, valor) {
  if (acao === 'resetar') {
    return {
      estado: novoEstadoBios(),
      ok: true,
      aviso: '',
      mensagem: 'Configurações restauradas para o estado inicial do exercício.',
    };
  }

  const prox = clonarEstado(estado);

  if (acao === 'padraoFabrica') {
    const base = novoEstadoBios();
    base.bootMode = 'UEFI';
    base.csm = false;
    base.sataMode = 'AHCI';
    base.tpm = true;
    base.secureBoot = true;
    base.vmd = false;
    base.fastBoot = true;
    base.virtualizacao = false;
    base.acRecovery = 'Desligado';
    base.bootUnico = null;
    base.salvo = false;
    return {
      estado: base,
      ok: true,
      aviso: '',
      mensagem: 'Padrões otimizados de fábrica carregados (UEFI, AHCI, TPM 2.0 e Secure Boot). Salve com F10 para aplicar.',
    };
  }

  if (acao === 'bootMode') {
    if (!MODOS_BOOT.includes(valor)) {
      return { estado: prox, ok: false, aviso: 'Modo de boot inválido.', mensagem: '' };
    }
    const eraSecure = prox.secureBoot;
    prox.bootMode = valor;
    prox.csm = valor === 'Legacy';
    prox.salvo = false;

    if (valor === 'Legacy' && eraSecure) {
      prox.secureBoot = false;
      return {
        estado: prox,
        ok: true,
        aviso: 'Secure Boot foi desativado automaticamente porque o modo Legacy (CSM) não suporta esse recurso.',
        mensagem: 'Modo de boot alterado para Legacy.',
      };
    }

    return {
      estado: prox,
      ok: true,
      aviso: '',
      mensagem:
        valor === 'UEFI'
          ? 'Modo de boot alterado para UEFI (CSM desativado).'
          : 'Modo de boot alterado para Legacy (CSM ativado).',
    };
  }

  if (acao === 'csm') {
    const ativar = Boolean(valor);
    return aplicarAcaoBios(estado, 'bootMode', ativar ? 'Legacy' : 'UEFI');
  }

  if (acao === 'secureBoot') {
    const ativar = Boolean(valor);
    if (ativar && prox.bootMode !== 'UEFI') {
      return {
        estado: prox,
        ok: false,
        aviso: 'Não é possível ativar o Secure Boot no modo Legacy. Mude o Modo de Boot para UEFI na aba Boot primeiro.',
        mensagem: '',
      };
    }
    prox.secureBoot = ativar;
    prox.salvo = false;
    return {
      estado: prox,
      ok: true,
      aviso: '',
      mensagem: ativar ? 'Secure Boot ativado.' : 'Secure Boot desativado.',
    };
  }

  if (acao === 'tpm') {
    prox.tpm = Boolean(valor);
    prox.salvo = false;
    return {
      estado: prox,
      ok: true,
      aviso: '',
      mensagem: prox.tpm
        ? 'TPM 2.0 (fTPM / PTT) ativado. Requisito de segurança do Windows 11 atendido.'
        : 'TPM 2.0 desativado.',
    };
  }

  if (acao === 'sataMode') {
    if (!MODOS_SATA.includes(valor)) {
      return { estado: prox, ok: false, aviso: 'Modo SATA inválido.', mensagem: '' };
    }
    prox.sataMode = valor;
    prox.salvo = false;
    return {
      estado: prox,
      ok: true,
      aviso: '',
      mensagem: `Modo SATA alterado para ${valor}.`,
    };
  }

  if (acao === 'vmd') {
    prox.vmd = Boolean(valor);
    prox.salvo = false;
    return {
      estado: prox,
      ok: true,
      aviso: '',
      mensagem: prox.vmd
        ? 'Intel VMD / RST ativado. Na instalação do Windows será necessário carregar o driver IRST.'
        : 'Intel VMD / RST desativado. O instalador do Windows passa a enxergar o SSD NVMe direto.',
    };
  }

  if (acao === 'fastBoot') {
    prox.fastBoot = Boolean(valor);
    prox.salvo = false;
    return {
      estado: prox,
      ok: true,
      aviso: '',
      mensagem: prox.fastBoot ? 'Fast Boot ativado.' : 'Fast Boot desativado.',
    };
  }

  if (acao === 'virtualizacao') {
    prox.virtualizacao = Boolean(valor);
    prox.salvo = false;
    return {
      estado: prox,
      ok: true,
      aviso: '',
      mensagem: prox.virtualizacao ? 'Virtualização (Intel VT-x / AMD-V) ativada.' : 'Virtualização desativada.',
    };
  }

  if (acao === 'acRecovery') {
    if (!OPCOES_AC_RECOVERY.includes(valor)) {
      return { estado: prox, ok: false, aviso: 'Opção de energia após queda inválida.', mensagem: '' };
    }
    prox.acRecovery = valor;
    prox.salvo = false;
    return {
      estado: prox,
      ok: true,
      aviso: '',
      mensagem: `Energia após queda (AC Recovery) definida como "${valor}".`,
    };
  }

  if (acao === 'bootUnico') {
    if (valor === null || valor === '') {
      prox.bootUnico = null;
      return {
        estado: prox,
        ok: true,
        aviso: '',
        mensagem: 'Seleção de boot único (F12) limpa. Voltando à ordem de boot fixa.',
      };
    }
    if (!prox.ordemBoot.includes(valor)) {
      return {
        estado: prox,
        ok: false,
        aviso: 'Dispositivo de boot único não encontrado.',
        mensagem: '',
      };
    }
    prox.bootUnico = valor;
    return {
      estado: prox,
      ok: true,
      aviso: '',
      mensagem: `Menu de Boot (F12): iniciando uma única vez por "${valor}" sem alterar a ordem fixa.`,
    };
  }

  if (acao === 'moverBoot') {
    const indice = Number(valor?.indice);
    const dir = valor?.direcao === 'subir' ? -1 : valor?.direcao === 'descer' ? 1 : Number(valor?.direcao);
    const destino = indice + dir;

    if (
      !Number.isInteger(indice) ||
      !Number.isInteger(destino) ||
      indice < 0 ||
      indice >= prox.ordemBoot.length ||
      destino < 0 ||
      destino >= prox.ordemBoot.length ||
      dir === 0
    ) {
      return {
        estado: prox,
        ok: false,
        aviso: 'Este item já está no limite da ordem de boot.',
        mensagem: '',
      };
    }

    const item = prox.ordemBoot[indice];
    prox.ordemBoot[indice] = prox.ordemBoot[destino];
    prox.ordemBoot[destino] = item;
    prox.salvo = false;

    return {
      estado: prox,
      ok: true,
      aviso: '',
      mensagem: `${item} movido para a posição ${destino + 1}º.`,
    };
  }

  if (acao === 'salvar') {
    prox.salvo = true;
    return {
      estado: prox,
      ok: true,
      aviso: '',
      mensagem: 'Configurações salvas. Testando o boot do computador...',
    };
  }

  return { estado: prox, ok: false, aviso: `Ação desconhecida: ${acao}`, mensagem: '' };
}

export function avaliarBoot(estado) {
  const primeiro = estado.bootUnico || estado.ordemBoot[0] || '';
  const viaF12 = Boolean(estado.bootUnico);

  if (primeiro.includes('Pendrive USB')) {
    const notas = [];
    if (estado.bootMode === 'Legacy') {
      notas.push('O modo atual é Legacy. Para instalar o Windows 11 no SSD GPT sem erro na tela de partições, troque o Modo de Boot para UEFI.');
    }
    if (estado.sataMode !== 'AHCI') {
      notas.push(`O controlador SATA está em ${estado.sataMode}. Troque para AHCI antes de formatar para evitar tela azul depois.`);
    }

    if (estado.vmd) {
      const avisoVmd =
        'Atenção: o Intel VMD / RST está ligado. Ao abrir o instalador do Windows, o SSD NVMe não vai aparecer na lista de discos até você carregar o driver Intel RST do pendrive ou desativar o VMD na aba Avançado.';
      const detalhe = [
        viaF12
          ? 'Boot único (F12) carregou o menu do Ventoy sem alterar a ordem fixa.'
          : 'O computador carregou o menu do Ventoy a partir do pendrive SanDisk 32 GB.',
        avisoVmd,
        ...notas,
      ].join(' ');

      return {
        ok: true,
        tipo: 'usb',
        telaTipo: 'vmd-aviso',
        telaAzul: false,
        titulo: 'Ventoy carregado (aviso Intel VMD)',
        mensagem: 'Iniciou pelo pendrive Ventoy, mas o SSD ficará oculto no instalador com Intel VMD ligado.',
        detalhe,
      };
    }

    const detalhe =
      notas.length > 0
        ? `${
            viaF12
              ? 'Boot único (F12) carregou o menu do Ventoy a partir do pendrive SanDisk 32 GB.'
              : 'O computador carregou o menu do Ventoy a partir do pendrive SanDisk 32 GB.'
          } ${notas.join(' ')}`
        : `${
            viaF12
              ? 'Boot único (F12) carregou o menu do Ventoy sem mexer na ordem fixa.'
              : 'O computador carregou o menu do Ventoy a partir do pendrive SanDisk 32 GB.'
          } Tudo pronto em UEFI + AHCI e sem bloqueio de VMD para instalar o Windows 11 ou subir o Linux Mint em modo live.`;

    return {
      ok: true,
      tipo: 'usb',
      telaTipo: 'ventoy',
      telaAzul: false,
      titulo: 'Menu Ventoy carregado',
      mensagem: viaF12
        ? 'Boot único (F12) iniciado pelo pendrive Ventoy: pronto para instalar o sistema!'
        : 'Iniciou pelo pendrive Ventoy: pronto para instalar o sistema!',
      detalhe,
    };
  }

  if (primeiro.includes('Rede (PXE)')) {
    return {
      ok: false,
      tipo: 'rede',
      telaTipo: 'erro-preto',
      telaAzul: false,
      titulo: 'PXE-E61: Media test failure',
      mensagem: 'Nenhum servidor de boot pela rede (PXE) respondeu.',
      detalhe:
        'O PC tentou buscar um sistema operacional pelo cabo de rede porque Rede (PXE) foi selecionado como primeira opção de boot.',
    };
  }

  // Dispositivo: HD Interno (Windows)
  if (estado.bootMode === 'Legacy') {
    return {
      ok: false,
      tipo: 'erro',
      telaTipo: 'erro-preto',
      telaAzul: false,
      titulo: 'No bootable device',
      mensagem: 'Erro: No bootable device (disco GPT precisa de modo UEFI)',
      detalhe:
        'O SSD interno usa tabela de partições GPT, mas o firmware está configurado em modo Legacy (CSM). Mude o Modo de Boot para UEFI na aba Boot.',
    };
  }

  if (estado.sataMode === 'IDE') {
    return {
      ok: false,
      tipo: 'erro',
      telaTipo: 'tela-azul',
      telaAzul: true,
      titulo: 'Tela azul: INACCESSIBLE_BOOT_DEVICE',
      mensagem: 'Tela azul INACCESSIBLE_BOOT_DEVICE: o Windows foi instalado em AHCI',
      detalhe:
        'O firmware UEFI achou o carregador do Windows, mas o modo SATA em IDE impediu o sistema de acessar o SSD. Troque o Modo SATA para AHCI na aba Avançado.',
    };
  }

  if (estado.sataMode === 'RAID') {
    return {
      ok: false,
      tipo: 'erro',
      telaTipo: 'tela-azul',
      telaAzul: true,
      titulo: 'Tela azul: INACCESSIBLE_BOOT_DEVICE',
      mensagem: 'Tela azul INACCESSIBLE_BOOT_DEVICE: controlador em modo RAID sem driver',
      detalhe:
        'O Windows não tem o driver RAID/IRST ativo para esse arranjo. Em máquinas com um único SSD, use o modo SATA em AHCI.',
    };
  }

  const completoWin11 = estado.secureBoot && estado.tpm;
  return {
    ok: true,
    tipo: 'windows',
    telaTipo: 'windows',
    telaAzul: false,
    titulo: 'Windows 11 iniciado',
    mensagem: 'Windows iniciou normalmente em 11 segundos!',
    detalhe: completoWin11
      ? 'UEFI, AHCI, Secure Boot e TPM 2.0 ativos: configuração redonda e completa para o Windows 11 no dia a dia.'
      : 'UEFI e AHCI corretos. Para cumprir todos os requisitos do Windows 11, ative também o Secure Boot e o TPM 2.0 na aba Segurança.',
  };
}

export const MISSOES_BIOS = [
  {
    id: 'pendrive-primeiro',
    titulo: 'Colocar o Pendrive USB em 1º na ordem de boot (ou usar o Menu F12)',
    dica: 'Abra a aba Boot e suba "Pendrive USB (Ventoy)" até o 1º lugar, ou clique em "Abrir Menu de Boot (F12)" e escolha o pendrive.',
    verificar: (estado) =>
      estado.ordemBoot[0] === 'Pendrive USB (Ventoy)' ||
      estado.bootUnico === 'Pendrive USB (Ventoy)',
  },
  {
    id: 'modo-uefi',
    titulo: 'Trocar o modo de boot para UEFI (para ler o disco GPT)',
    dica: 'Na aba Boot, mude a opção "Modo de Boot" de Legacy para UEFI (isso também desativa o CSM).',
    verificar: (estado) => estado.bootMode === 'UEFI',
  },
  {
    id: 'sata-ahci',
    titulo: 'Trocar o modo SATA para AHCI',
    dica: 'Abra a aba Avançado e troque "Modo SATA" de IDE para AHCI.',
    verificar: (estado) => estado.sataMode === 'AHCI',
  },
  {
    id: 'win11-seguranca',
    titulo: 'Ativar Secure Boot e TPM 2.0 (requisitos do Windows 11)',
    dica: 'Com o modo UEFI ativado, vá na aba Segurança e ligue tanto o Secure Boot quanto o TPM 2.0.',
    verificar: (estado) =>
      estado.bootMode === 'UEFI' && estado.secureBoot === true && estado.tpm === true,
  },
  {
    id: 'virtualizacao-vtx',
    titulo: 'Ativar Virtualização (Intel VT-x) para VMs, Docker e WSL',
    dica: 'Abra a aba Avançado e ative "Virtualização (Intel VT-x / AMD-V)".',
    verificar: (estado) => estado.virtualizacao === true,
  },
  {
    id: 'salvar-boot-ok',
    titulo: 'Salvar e testar o boot (F10) com Windows ou Ventoy sem erro',
    dica: 'Depois de corrigir as opções, clique em "F10: Salvar e testar boot" (ou aperte F10) e confirme que o sistema sobe sem erro.',
    verificar: (estado) => estado.salvo === true && avaliarBoot(estado).ok === true,
  },
];
