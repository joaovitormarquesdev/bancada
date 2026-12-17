// Lógica pura do simulador de BIOS / UEFI (sem dependência de DOM)

export const MODOS_BOOT = ['UEFI', 'Legacy'];
export const MODOS_SATA = ['AHCI', 'IDE', 'RAID'];

export function novoEstadoBios() {
  return {
    bootMode: 'Legacy',
    secureBoot: false,
    sataMode: 'IDE',
    ordemBoot: [
      'HD Interno (Windows)',
      'Pendrive USB (Ventoy)',
      'Rede (PXE)',
    ],
    fastBoot: true,
    virtualizacao: false,
    salvo: false,
    hardware: {
      cpu: 'Intel Core i5-10400',
      ram: '16 GB DDR4-2666',
      ssd: 'NVMe Kingston 480 GB (GPT)',
      usb: 'SanDisk 32 GB (Ventoy)',
    },
  };
}

function clonarEstado(estado) {
  return {
    ...estado,
    ordemBoot: [...estado.ordemBoot],
    hardware: { ...estado.hardware },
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

  if (acao === 'bootMode') {
    if (!MODOS_BOOT.includes(valor)) {
      return { estado: prox, ok: false, aviso: 'Modo de boot inválido.', mensagem: '' };
    }
    const eraSecure = prox.secureBoot;
    prox.bootMode = valor;
    prox.salvo = false;

    if (valor === 'Legacy' && eraSecure) {
      prox.secureBoot = false;
      return {
        estado: prox,
        ok: true,
        aviso: 'Secure Boot foi desativado automaticamente porque o modo Legacy não suporta esse recurso.',
        mensagem: 'Modo de boot alterado para Legacy.',
      };
    }

    return {
      estado: prox,
      ok: true,
      aviso: '',
      mensagem: `Modo de boot alterado para ${valor}.`,
    };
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
      mensagem: prox.virtualizacao ? 'Virtualização (VT-x / AMD-V) ativada.' : 'Virtualização desativada.',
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
  const primeiro = estado.ordemBoot[0] || '';

  if (primeiro.includes('Pendrive USB')) {
    let detalhe = 'O computador carregou o menu do Ventoy a partir do pendrive SanDisk 32 GB.';
    if (estado.bootMode === 'Legacy') {
      detalhe += ' Dica: o modo atual é Legacy. Para instalar o Windows 11 no SSD GPT sem erro na tela de partições, troque o Modo de Boot para UEFI.';
    } else if (estado.sataMode !== 'AHCI') {
      detalhe += ` Dica: o controlador SATA está em ${estado.sataMode}. Troque para AHCI antes de formatar para evitar tela azul depois.`;
    } else {
      detalhe += ' Tudo pronto em UEFI + AHCI para instalar o Windows ou subir um Linux Mint em modo live.';
    }

    return {
      ok: true,
      tipo: 'usb',
      telaAzul: false,
      titulo: 'Menu Ventoy carregado',
      mensagem: 'Iniciou pelo pendrive Ventoy: pronto para instalar o sistema!',
      detalhe,
    };
  }

  if (primeiro.includes('Rede (PXE)')) {
    return {
      ok: false,
      tipo: 'rede',
      telaAzul: false,
      titulo: 'PXE-E61: Media test failure',
      mensagem: 'Nenhum servidor de boot pela rede (PXE) respondeu.',
      detalhe: 'O PC tentou buscar um sistema operacional pelo cabo de rede porque Rede (PXE) está em 1º lugar na ordem de boot.',
    };
  }

  // Primeiro dispositivo: HD Interno (Windows)
  if (estado.bootMode === 'Legacy') {
    return {
      ok: false,
      tipo: 'erro',
      telaAzul: false,
      titulo: 'No bootable device',
      mensagem: 'Erro: No bootable device (disco GPT precisa de modo UEFI)',
      detalhe: 'O SSD interno usa tabela de partições GPT, mas o firmware está configurado em modo Legacy. Mude o Modo de Boot para UEFI na aba Boot.',
    };
  }

  if (estado.sataMode === 'IDE') {
    return {
      ok: false,
      tipo: 'erro',
      telaAzul: true,
      titulo: 'Tela azul: INACCESSIBLE_BOOT_DEVICE',
      mensagem: 'Tela azul INACCESSIBLE_BOOT_DEVICE: o Windows foi instalado em AHCI',
      detalhe: 'O firmware UEFI achou o carregador do Windows, mas o modo SATA em IDE impediu o sistema de acessar o SSD. Troque o Modo SATA para AHCI na aba Avançado.',
    };
  }

  if (estado.sataMode === 'RAID') {
    return {
      ok: false,
      tipo: 'erro',
      telaAzul: true,
      titulo: 'Tela azul: INACCESSIBLE_BOOT_DEVICE',
      mensagem: 'Tela azul INACCESSIBLE_BOOT_DEVICE: controlador em modo RAID sem driver',
      detalhe: 'O Windows não tem o driver RAID/IRST ativo para esse arranjo. Em máquinas com um único SSD, use o modo SATA em AHCI.',
    };
  }

  return {
    ok: true,
    tipo: 'windows',
    telaAzul: false,
    titulo: 'Windows 11 iniciado',
    mensagem: 'Windows iniciou normalmente em 11 segundos!',
    detalhe: estado.secureBoot
      ? 'UEFI, AHCI e Secure Boot ativos: configuração redonda para o Windows 11 no dia a dia.'
      : 'UEFI e AHCI corretos. Se quiser cumprir todos os requisitos do Windows 11, ative também o Secure Boot na aba Segurança.',
  };
}

export const MISSOES_BIOS = [
  {
    id: 'pendrive-primeiro',
    titulo: 'Colocar o Pendrive USB em 1º na ordem de boot',
    dica: 'Abra a aba Boot e clique no botão + ao lado de "Pendrive USB (Ventoy)" até ele ficar em 1º lugar.',
    verificar: (estado) => estado.ordemBoot[0] === 'Pendrive USB (Ventoy)',
  },
  {
    id: 'modo-uefi',
    titulo: 'Trocar o modo de boot para UEFI (para ler o disco GPT)',
    dica: 'Na aba Boot, mude a opção "Modo de Boot" de Legacy para UEFI.',
    verificar: (estado) => estado.bootMode === 'UEFI',
  },
  {
    id: 'sata-ahci',
    titulo: 'Trocar o modo SATA para AHCI',
    dica: 'Abra a aba Avançado e troque "Modo SATA" de IDE para AHCI.',
    verificar: (estado) => estado.sataMode === 'AHCI',
  },
  {
    id: 'secure-salvar',
    titulo: 'Ativar Secure Boot e clicar em Salvar e testar boot',
    dica: 'Com o modo UEFI ativado, vá na aba Segurança, ligue o Secure Boot e clique em "F10: Salvar e testar boot".',
    verificar: (estado) => estado.bootMode === 'UEFI' && estado.secureBoot === true && estado.salvo === true,
  },
];
