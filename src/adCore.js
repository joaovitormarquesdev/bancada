// Lógica pura do simulador de Active Directory (ADUC) e permissões de pasta (SMB + NTFS)

export const NIVEIS = ['Nenhuma', 'Leitura', 'Modificar', 'Controle Total', 'Negar'];

export const OUS_INICIAIS = ['Financeiro', 'RH', 'Operação', 'TI'];

export const GRUPOS_PADRAO = [
  { id: 'GRP_Financeiro', rotulo: 'GRP_Financeiro', desc: 'Acesso à pasta do Financeiro' },
  { id: 'GRP_RH', rotulo: 'GRP_RH', desc: 'Acesso à pasta de RH e folha' },
  { id: 'GRP_Todos', rotulo: 'GRP_Todos', desc: 'Comunicados e pasta pública' },
];

export const USUARIOS_INICIAIS = [
  {
    login: 'carla.mendes',
    nome: 'Carla Mendes',
    ou: 'Financeiro',
    grupos: ['GRP_Financeiro', 'GRP_Todos'],
  },
  {
    login: 'marcos.lima',
    nome: 'Marcos Lima',
    ou: 'RH',
    grupos: ['GRP_RH', 'GRP_Todos'],
  },
  {
    login: 'ana.paula',
    nome: 'Ana Paula',
    ou: 'Operação',
    grupos: ['GRP_Todos'],
  },
  {
    login: 'joao.ti',
    nome: 'João Silva',
    ou: 'TI',
    grupos: ['GRP_Financeiro', 'GRP_RH', 'GRP_Todos'],
  },
];

export const PASTA_PADRAO = '\\\\SRV-ARQ01\\Financeiro';
export const GRUPO_PASTA_PADRAO = 'GRP_Financeiro';

const PESO_PERMISSAO = {
  Nenhuma: 0,
  Leitura: 1,
  Modificar: 2,
  'Controle Total': 3,
};

const GRUPOS_CONHECIDOS = new Set(GRUPOS_PADRAO.map((g) => g.id));

function descobrirGrupoAlvo(pasta, grupoAlvo) {
  if (grupoAlvo) return grupoAlvo;
  if (typeof pasta === 'string' && /financeiro/i.test(pasta)) {
    return GRUPO_PASTA_PADRAO;
  }
  return null;
}

/**
 * Calcula o acesso efetivo pela rede (Windows Server: Compartilhamento SMB + NTFS).
 *
 * Regras:
 * 1. Se o usuário não pertence a nenhum grupo com permissão na pasta (ou se Share/NTFS for "Nenhuma"),
 *    retorna "Sem acesso".
 * 2. Se Share ou NTFS for "Negar", a regra explícita de Deny vence qualquer Liberar.
 * 3. Caso contrário, vence a permissão mais restritiva entre Compartilhamento (SMB) e NTFS.
 */
export function calcularAcessoEfetivo({
  usuario = '',
  gruposUsuario = [],
  pasta = PASTA_PADRAO,
  permShare = 'Nenhuma',
  permNtfs = 'Nenhuma',
  grupoAlvo = null,
} = {}) {
  const grupos = Array.isArray(gruposUsuario) ? gruposUsuario.filter(Boolean) : [];
  const nomeUsuario = usuario || 'este usuário';
  const caminhoPasta = pasta || PASTA_PADRAO;
  const alvo = descobrirGrupoAlvo(caminhoPasta, grupoAlvo);

  // Regra 1a: usuário sem grupo ou sem o grupo que tem entrada na pasta
  const semGrupos = grupos.length === 0;
  const faltaGrupoAlvo =
    alvo !== null &&
    !grupos.includes(alvo) &&
    (grupoAlvo !== null || grupos.every((g) => GRUPOS_CONHECIDOS.has(g)));

  if (semGrupos) {
    return {
      acesso: 'Sem acesso',
      nivel: 0,
      podeLer: false,
      podeGravar: false,
      motivo: `${nomeUsuario} não participa de nenhum grupo de segurança com permissão em ${caminhoPasta}. No AD, sem crachá do grupo certo a porta fica fechada.`,
    };
  }

  if (faltaGrupoAlvo) {
    return {
      acesso: 'Sem acesso',
      nivel: 0,
      podeLer: false,
      podeGravar: false,
      motivo: `${nomeUsuario} não está no grupo ${alvo}, que é o grupo configurado na pasta ${caminhoPasta}. Adicione o usuário ao grupo ${alvo} (e peça logoff/logon no Windows real) para liberar o acesso.`,
    };
  }

  // Regra 2: Negar explícito (Deny) sempre vence qualquer permissão de Liberar
  if (permShare === 'Negar' || permNtfs === 'Negar') {
    return {
      acesso: 'Acesso negado (Deny)',
      nivel: 0,
      podeLer: false,
      podeGravar: false,
      motivo: 'Regra explícita de Negar sempre vence qualquer permissão de Liberar.',
    };
  }

  // Regra 1b: se uma das duas trancas estiver como "Nenhuma" (ou inválida), não entra
  const rankShare = PESO_PERMISSAO[permShare] ?? 0;
  const rankNtfs = PESO_PERMISSAO[permNtfs] ?? 0;

  if (rankShare === 0 || rankNtfs === 0) {
    const qualTranca =
      rankShare === 0 && rankNtfs === 0
        ? 'tanto o Compartilhamento (SMB) quanto o NTFS estão sem permissão'
        : rankShare === 0
          ? 'o Compartilhamento (SMB) está como "Nenhuma", barrando quem tenta entrar pela rede'
          : 'a aba Segurança (NTFS) está como "Nenhuma", trancando os arquivos lá dentro';

    return {
      acesso: 'Sem acesso',
      nivel: 0,
      podeLer: false,
      podeGravar: false,
      motivo: `Sem acesso a ${caminhoPasta} porque ${qualTranca}. Para abrir pela rede, as duas trancas (Share e NTFS) precisam liberar entrada.`,
    };
  }

  // Regra 3: vence a mais restritiva entre Compartilhamento (SMB) e NTFS
  const nivel = Math.min(rankShare, rankNtfs);

  if (nivel === 1) {
    let detalhe = 'As duas trancas (Compartilhamento e NTFS) estão em Leitura.';
    if (rankShare < rankNtfs) {
      detalhe = `O Compartilhamento (SMB) está em Leitura, enquanto o NTFS está em ${permNtfs}. Pela rede, sempre vence a tranca mais restritiva.`;
    } else if (rankNtfs < rankShare) {
      detalhe = `O NTFS está em Leitura, enquanto o Compartilhamento (SMB) está em ${permShare}. Pela rede, sempre vence a tranca mais restritiva.`;
    }
    return {
      acesso: 'Somente Leitura',
      nivel: 1,
      podeLer: true,
      podeGravar: false,
      motivo: `${nomeUsuario} consegue abrir e copiar arquivos de ${caminhoPasta}, mas não consegue salvar nem apagar nada. ${detalhe}`,
    };
  }

  if (nivel === 2) {
    let detalhe = 'Tanto o Compartilhamento quanto o NTFS estão em Modificar, que é o ponto ideal para o dia a dia.';
    if (rankShare < rankNtfs) {
      detalhe = `O Compartilhamento (SMB) está em Modificar e o NTFS em ${permNtfs}. A regra mais restritiva (Modificar) vence: dá para criar, editar e apagar arquivos sem mexer nas permissões da pasta.`;
    } else if (rankNtfs < rankShare) {
      detalhe = `O Compartilhamento (SMB) está em ${permShare} e o NTFS em Modificar. Essa é inclusive a boa prática mais usada em empresas: Share aberto e controle fino no NTFS.`;
    }
    return {
      acesso: 'Leitura e Gravação',
      nivel: 2,
      podeLer: true,
      podeGravar: true,
      motivo: `${nomeUsuario} pode abrir, criar, editar e apagar arquivos em ${caminhoPasta}. ${detalhe}`,
    };
  }

  return {
    acesso: 'Leitura e Gravação (Controle Total)',
    nivel: 3,
    podeLer: true,
    podeGravar: true,
    motivo: `${nomeUsuario} tem Controle Total nas duas trancas (Share e NTFS) em ${caminhoPasta}. Além de ler e gravar, também pode alterar permissões da pasta. Em produção, reserve esse nível só para o TI.`,
  };
}
