import './adSim.css';
import {
  NIVEIS,
  OUS_INICIAIS,
  GRUPOS_PADRAO,
  USUARIOS_INICIAIS,
  PASTA_PADRAO,
  GRUPO_PASTA_PADRAO,
  calcularAcessoEfetivo,
} from './adCore.js';

const esc = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

const CARGOS_PADRAO = {
  'carla.mendes': 'Analista Financeiro',
  'marcos.lima': 'Analista de RH',
  'ana.paula': 'Assistente de Operação',
  'joao.ti': 'Administrador de TI',
};

const GRUPOS_EXTRAS = [
  { id: 'GRP_Operacao', rotulo: 'GRP_Operacao', desc: 'Acesso às pastas da equipe de Operação' },
  { id: 'GRP_TI', rotulo: 'GRP_TI', desc: 'Equipe de suporte e administração de TI' },
  { id: 'Domain Users', rotulo: 'Domain Users', desc: 'Todos os usuários autenticados do domínio' },
];

const COMPUTADORES_INICIAIS = [
  { nome: 'FIN-PC07', desc: 'Estação Windows 11 (Financeiro)' },
  { nome: 'REC-PC02', desc: 'Estação Windows 11 (Recepção)' },
  { nome: 'COM-PC11', desc: 'Estação Windows 11 (Comercial)' },
];

const SERVIDORES_INICIAIS = [
  { nome: 'SRV-ARQ01', desc: 'Servidor de Arquivos (\\\\SRV-ARQ01\\Financeiro) - duplo clique para Propriedades' },
  { nome: 'SRV-APP02', desc: 'Servidor de Aplicações internas' },
  { nome: 'SRV-BKP01', desc: 'Servidor de Backup diário' },
];

const DOMAIN_CONTROLLERS = [
  { nome: 'DC-01', desc: 'Controlador de Domínio Principal (AD DS / DNS)' },
];

const BUILTIN_OBJETOS = [
  { nome: 'Administrators', tipo: 'Grupo de segurança - Local de domínio', desc: 'Acesso completo e irrestrito ao domínio', icone: 'grupo' },
  { nome: 'Backup Operators', tipo: 'Grupo de segurança - Local de domínio', desc: 'Podem fazer backup e restaurar arquivos', icone: 'grupo' },
  { nome: 'Remote Desktop Users', tipo: 'Grupo de segurança - Local de domínio', desc: 'Acesso remoto via Área de Trabalho Remota', icone: 'grupo' },
  { nome: 'Users', tipo: 'Grupo de segurança - Local de domínio', desc: 'Usuários padrão com permissões limitadas', icone: 'grupo' },
];

const USERS_CONTAINER_OBJETOS = [
  { nome: 'Administrator', tipo: 'Usuário', desc: 'Conta interna para administrar o domínio', icone: 'usuario' },
  { nome: 'Convidado', tipo: 'Usuário', desc: 'Conta interna desabilitada por padrão', icone: 'usuario' },
  { nome: 'Domain Admins', tipo: 'Grupo de segurança - Global', desc: 'Administradores designados do domínio', icone: 'grupo' },
  { nome: 'Domain Users', tipo: 'Grupo de segurança - Global', desc: 'Todos os usuários do domínio', icone: 'grupo' },
];

const CONSULTAS_SALVAS = [
  { nome: 'Usuários com acesso ao Financeiro', tipo: 'Consulta salva', desc: 'Membros do grupo GRP_Financeiro', filtro: 'financeiro' },
  { nome: 'Todas as estações de trabalho', tipo: 'Consulta salva', desc: 'Computadores registrados em Computers', filtro: 'computers' },
];

const DESCRICAO_NOS = {
  Builtin: 'Contêiner padrão para contas internas',
  Computers: 'Contêiner padrão para computadores do domínio',
  'Domain Controllers': 'Contêiner padrão para controladores de domínio',
  Users: 'Contêiner padrão para usuários e grupos padrão',
  Financeiro: 'Unidade organizacional do setor Financeiro',
  RH: 'Unidade organizacional de Recursos Humanos',
  Operação: 'Unidade organizacional da equipe de Operação',
  TI: 'Unidade organizacional de Tecnologia da Informação',
  Grupos: 'Grupos de segurança para permissões de pastas',
  Servidores: 'Servidores de arquivos, aplicações e backup',
};

const NOS_DOMINIO = [
  { id: 'Builtin', nome: 'Builtin', tipo: 'builtinDomain', icone: 'pasta', isOu: false },
  { id: 'Computers', nome: 'Computers', tipo: 'Contêiner', icone: 'pasta', isOu: false },
  { id: 'Domain Controllers', nome: 'Domain Controllers', tipo: 'Unidade organizacional', icone: 'ou', isOu: true },
  { id: 'Users', nome: 'Users', tipo: 'Contêiner', icone: 'pasta', isOu: false },
  { id: 'Financeiro', nome: 'Financeiro', tipo: 'Unidade organizacional', icone: 'ou', isOu: true },
  { id: 'RH', nome: 'RH', tipo: 'Unidade organizacional', icone: 'ou', isOu: true },
  { id: 'Operação', nome: 'Operação', tipo: 'Unidade organizacional', icone: 'ou', isOu: true },
  { id: 'TI', nome: 'TI', tipo: 'Unidade organizacional', icone: 'ou', isOu: true },
  { id: 'Grupos', nome: 'Grupos', tipo: 'Unidade organizacional', icone: 'ou', isOu: true },
  { id: 'Servidores', nome: 'Servidores', tipo: 'Unidade organizacional', icone: 'ou', isOu: true },
];

const MISSOES = [
  {
    id: 'liberar-ana',
    titulo: '1. Liberar acesso para Ana Paula',
    desc: 'Abra Propriedades de ana.paula (OU Operação), marque GRP_Financeiro na aba Membro de e clique em OK.',
  },
  {
    id: 'pegadinha-smb',
    titulo: '2. Testar a pegadinha Share x NTFS',
    desc: 'Em Propriedades da Pasta, coloque Compartilhamento em Leitura e NTFS em Controle Total e veja o resultado cair para Somente Leitura.',
  },
  {
    id: 'regra-deny',
    titulo: '3. Confirmar que Negar (Deny) vence',
    desc: 'Marque Negar em Compartilhamento ou NTFS e confira na aba Acesso Efetivo que até quem está no grupo fica bloqueado.',
  },
  {
    id: 'gestao-conta',
    titulo: '4. Criar usuário ou desativar conta',
    desc: 'Use + Novo Usuário para criar uma conta ou desative uma conta na aba Conta das Propriedades do Usuário.',
  },
];

function rotuloSmb(nivel) {
  return nivel === 'Modificar' ? 'Alteração' : nivel;
}

function descNivelSmb(nivel) {
  switch (nivel) {
    case 'Nenhuma':
      return 'Sem entrada pela rede para este grupo';
    case 'Leitura':
      return 'Abrir e copiar arquivos pela rede, sem gravar';
    case 'Modificar':
      return 'Criar, editar e apagar arquivos pela rede (Alteração)';
    case 'Controle Total':
      return 'Acesso completo pela rede (ideal combinar com NTFS fino)';
    case 'Negar':
      return 'Bloqueio explícito (Deny) que vence qualquer Liberar';
    default:
      return '';
  }
}

function descNivelNtfs(nivel) {
  switch (nivel) {
    case 'Nenhuma':
      return 'Gaveta trancada no disco para este grupo';
    case 'Leitura':
      return 'Listar pasta e ler arquivos, sem alterar nada';
    case 'Modificar':
      return 'Ler, criar, editar e apagar arquivos (padrão do dia a dia)';
    case 'Controle Total':
      return 'Tudo do Modificar mais alterar permissões da pasta';
    case 'Negar':
      return 'Bloqueio explícito (Deny) que vence qualquer Liberar';
    default:
      return '';
  }
}

function svgIcone(tipo) {
  switch (tipo) {
    case 'aduc':
      return `<svg class="mmc-svg" viewBox="0 0 16 16" aria-hidden="true">
        <rect x="1" y="2" width="14" height="12" rx="1.5" fill="#eaf2fb" stroke="#2b579a" stroke-width="1.2"/>
        <rect x="1" y="2" width="14" height="3.2" rx="1" fill="#2b579a"/>
        <circle cx="5.5" cy="8.4" r="1.4" fill="#2b579a"/>
        <path d="M3.2 12.2c.3-1.4 1.2-2.1 2.3-2.1s2 .7 2.3 2.1" fill="#2b579a"/>
        <rect x="9.3" y="7" width="4.2" height="1.2" fill="#5b7fb3"/>
        <rect x="9.3" y="9.2" width="4.2" height="1.2" fill="#5b7fb3"/>
        <rect x="9.3" y="11.4" width="3" height="1.2" fill="#5b7fb3"/>
      </svg>`;
    case 'consulta':
      return `<svg class="mmc-svg" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M1.5 4c0-.6.4-1 1-1h3.7l1.3 1.3h6c.6 0 1 .4 1 1v6.7c0 .6-.4 1-1 1h-11c-.6 0-1-.4-1-1V4z" fill="#f7d560" stroke="#b0861c" stroke-width="1"/>
        <circle cx="10.2" cy="9.2" r="2.3" fill="#ffffff" stroke="#1e5fa8" stroke-width="1.2"/>
        <line x1="11.9" y1="10.9" x2="14.2" y2="13.2" stroke="#1e5fa8" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`;
    case 'dominio':
      return `<svg class="mmc-svg" viewBox="0 0 16 16" aria-hidden="true">
        <polygon points="8,1.5 14.5,13 1.5,13" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.2" stroke-linejoin="round"/>
        <polygon points="8,4.6 11.7,11.4 4.3,11.4" fill="#60a5fa" opacity="0.65"/>
        <circle cx="8" cy="1.8" r="1.2" fill="#1d4ed8"/>
        <circle cx="2" cy="12.8" r="1.2" fill="#15803d"/>
        <circle cx="14" cy="12.8" r="1.2" fill="#15803d"/>
      </svg>`;
    case 'pasta':
      return `<svg class="mmc-svg" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M1.5 4.2c0-.6.4-1 1-1h3.8l1.2 1.3h6c.6 0 1 .4 1 1v6.5c0 .6-.4 1-1 1h-11c-.6 0-1-.4-1-1V4.2z" fill="#f7d560" stroke="#b0861c" stroke-width="1"/>
        <path d="M1.5 6h13" stroke="#d9aa2b" stroke-width="0.9"/>
      </svg>`;
    case 'ou':
      return `<svg class="mmc-svg" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M1.5 4.2c0-.6.4-1 1-1h3.8l1.2 1.3h6c.6 0 1 .4 1 1v6.5c0 .6-.4 1-1 1h-11c-.6 0-1-.4-1-1V4.2z" fill="#f7d560" stroke="#b0861c" stroke-width="1"/>
        <rect x="7.8" y="6.8" width="6.8" height="6.8" rx="0.8" fill="#ffffff" stroke="#1e5fa8" stroke-width="1"/>
        <line x1="11.2" y1="6.8" x2="11.2" y2="13.6" stroke="#1e5fa8" stroke-width="0.9"/>
        <line x1="8.9" y1="9" x2="10.4" y2="9" stroke="#64748b" stroke-width="0.8"/>
        <line x1="8.9" y1="10.8" x2="10.4" y2="10.8" stroke="#64748b" stroke-width="0.8"/>
        <line x1="12" y1="9" x2="13.6" y2="9" stroke="#64748b" stroke-width="0.8"/>
        <line x1="12" y1="10.8" x2="13.6" y2="10.8" stroke="#64748b" stroke-width="0.8"/>
      </svg>`;
    case 'usuario':
      return `<svg class="mmc-svg" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="5.2" r="2.7" fill="#60a5fa" stroke="#1e40af" stroke-width="1"/>
        <path d="M3 13.8c.4-3 2.2-4.6 5-4.6s4.6 1.6 5 4.6z" fill="#93c5fd" stroke="#1e40af" stroke-width="1" stroke-linejoin="round"/>
      </svg>`;
    case 'usuario-off':
      return `<svg class="mmc-svg" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="7.2" cy="5.2" r="2.6" fill="#cbd5e1" stroke="#64748b" stroke-width="1"/>
        <path d="M2.4 13.8c.4-2.8 2-4.4 4.8-4.4s4.4 1.6 4.8 4.4z" fill="#e2e8f0" stroke="#64748b" stroke-width="1" stroke-linejoin="round"/>
        <circle cx="12.2" cy="11.8" r="3.1" fill="#dc2626"/>
        <path d="M12.2 10.2v3.1m-1.3-1.2l1.3 1.3 1.3-1.3" stroke="#ffffff" stroke-width="1.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    case 'grupo':
      return `<svg class="mmc-svg" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="10.6" cy="5.2" r="2.2" fill="#cbd5e1" stroke="#334155" stroke-width="0.9"/>
        <path d="M7.2 13c.3-2.3 1.5-3.5 3.4-3.5 1.9 0 3.1 1.2 3.4 3.5z" fill="#e2e8f0" stroke="#334155" stroke-width="0.9"/>
        <circle cx="5.8" cy="5.6" r="2.4" fill="#60a5fa" stroke="#1e40af" stroke-width="0.95"/>
        <path d="M2 13.8c.3-2.6 1.7-4 3.8-4s3.5 1.4 3.8 4z" fill="#93c5fd" stroke="#1e40af" stroke-width="0.95"/>
      </svg>`;
    case 'computador':
      return `<svg class="mmc-svg" viewBox="0 0 16 16" aria-hidden="true">
        <rect x="2" y="2.5" width="12" height="8.2" rx="1" fill="#dbeafe" stroke="#334155" stroke-width="1.1"/>
        <rect x="3.5" y="4" width="9" height="5.2" fill="#3b82f6"/>
        <rect x="6.5" y="10.7" width="3" height="2" fill="#64748b"/>
        <rect x="4.2" y="12.5" width="7.6" height="1.3" rx="0.5" fill="#334155"/>
      </svg>`;
    case 'servidor':
      return `<svg class="mmc-svg" viewBox="0 0 16 16" aria-hidden="true">
        <rect x="3.2" y="1.8" width="9.6" height="12.4" rx="1" fill="#e2e8f0" stroke="#334155" stroke-width="1.1"/>
        <line x1="3.4" y1="5.8" x2="12.6" y2="5.8" stroke="#64748b" stroke-width="0.9"/>
        <line x1="3.4" y1="9.8" x2="12.6" y2="9.8" stroke="#64748b" stroke-width="0.9"/>
        <circle cx="5.3" cy="3.8" r="0.8" fill="#16a34a"/>
        <circle cx="5.3" cy="7.8" r="0.8" fill="#16a34a"/>
        <circle cx="5.3" cy="11.8" r="0.8" fill="#2563eb"/>
        <line x1="7.4" y1="3.8" x2="11" y2="3.8" stroke="#475569" stroke-width="0.9"/>
        <line x1="7.4" y1="7.8" x2="11" y2="7.8" stroke="#475569" stroke-width="0.9"/>
        <line x1="7.4" y1="11.8" x2="11" y2="11.8" stroke="#475569" stroke-width="0.9"/>
      </svg>`;
    default:
      return '';
  }
}

function clonarGruposIniciais() {
  const base = GRUPOS_PADRAO.filter((g) => g.id !== 'GRP_Todos').map((g) => ({ ...g }));
  const extras = GRUPOS_EXTRAS.map((g) => ({ ...g }));
  return [...base, ...extras];
}

function clonarUsuariosIniciais() {
  return USUARIOS_INICIAIS.map((u) => {
    const grupos = u.grupos.map((g) => (g === 'GRP_Todos' ? 'Domain Users' : g));
    if (u.login === 'ana.paula' && !grupos.includes('GRP_Operacao')) {
      grupos.unshift('GRP_Operacao');
    }
    if (u.login === 'joao.ti' && !grupos.includes('GRP_TI')) {
      grupos.unshift('GRP_TI');
    }
    if (!grupos.includes('Domain Users')) {
      grupos.push('Domain Users');
    }
    return {
      ...u,
      desc: CARGOS_PADRAO[u.login] || `Usuário da OU ${u.ou}`,
      grupos,
      ativa: true,
      deveTrocarSenha: false,
    };
  });
}

function clonarComputadoresIniciais() {
  return COMPUTADORES_INICIAIS.map((c) => ({ ...c }));
}

function normalizarLogin(valor) {
  return String(valor || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '.')
    .replace(/[^a-z0-9._-]/g, '');
}

function normalizarIdentificador(valor) {
  return String(valor || '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9._-]/g, '');
}

function formatarNomeExibicao(login) {
  return login
    .split(/[._-]+/)
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ');
}

function badgeDoResultado(res) {
  if (res.podeGravar) {
    return { classe: 'verde', rotulo: res.nivel === 3 ? 'Controle Total' : 'Leitura e Gravação' };
  }
  if (res.podeLer) {
    return { classe: 'amarelo', rotulo: 'Somente Leitura' };
  }
  return { classe: 'vermelho', rotulo: res.acesso === 'Conta desativada' ? 'Conta Desativada' : 'Bloqueado' };
}

function avaliarUsuario(user, permShare, permNtfs, grupoAlvo) {
  if (!user) {
    return {
      acesso: 'Sem acesso',
      nivel: 0,
      podeLer: false,
      podeGravar: false,
      motivo: 'Selecione um usuário para testar o acesso.',
      regra: 'Nenhum usuário selecionado',
    };
  }

  if (!user.ativa) {
    return {
      acesso: 'Conta desativada',
      nivel: 0,
      podeLer: false,
      podeGravar: false,
      motivo: `A conta empresa\\${user.login} está desativada no Active Directory. Mesmo participando de grupos, o acesso à pasta fica bloqueado até reativar.`,
      regra: 'Conta desativada no AD',
    };
  }

  const res = calcularAcessoEfetivo({
    usuario: user.login,
    gruposUsuario: user.grupos,
    pasta: PASTA_PADRAO,
    permShare,
    permNtfs,
    grupoAlvo,
  });

  let regra = '';
  if (!user.grupos.includes(grupoAlvo)) {
    regra = `Fora do grupo ${grupoAlvo}`;
  } else if (permShare === 'Negar' || permNtfs === 'Negar') {
    regra = 'Regra explícita Negar (Deny) vence Liberar';
  } else if (permShare === 'Nenhuma' || permNtfs === 'Nenhuma') {
    regra = permShare === 'Nenhuma' ? 'Share (SMB) em Nenhuma' : 'NTFS em Nenhuma';
  } else if (permShare !== permNtfs) {
    regra = `Mais restritiva entre SMB (${rotuloSmb(permShare)}) e NTFS (${permNtfs})`;
  } else {
    regra = `SMB (${rotuloSmb(permShare)}) e NTFS (${permNtfs}) liberam`;
  }

  return { ...res, regra };
}

export function montarAdSim(raiz = document) {
  const hosts = [...(raiz?.querySelectorAll?.('#sim-ad, [data-sim-ad]') || [])];
  for (const host of hosts) montarInstanciaAd(host);
}

function montarInstanciaAd(host) {
  if (!host || host.dataset.adSimMontado === '1') return;
  host.dataset.adSimMontado = '1';

  const estado = {
    usuarios: clonarUsuariosIniciais(),
    grupos: clonarGruposIniciais(),
    computadores: clonarComputadoresIniciais(),
    usuarioSelecionado: 'carla.mendes',
    linhaSelecionada: '',
    noSelecionado: 'empresa.local',
    historico: [],
    raizAberta: true,
    dominioAberto: true,
    buscaAberta: false,
    termoBusca: '',
    statusMsg: 'Pronto. Explore a árvore ou dê duplo clique em um usuário para abrir as Propriedades.',
    grupoAlvo: GRUPO_PASTA_PADRAO,
    permShare: 'Controle Total',
    permNtfs: 'Modificar',
    menuAjuda: false,
    modal: null,
    ctxMenu: null,
    missoesConcluidas: new Set(),
  };

  function usuarioAtual() {
    return (
      estado.usuarios.find((u) => u.login === estado.usuarioSelecionado) ||
      estado.usuarios[0]
    );
  }

  function atualizarMissoes() {
    const ana = estado.usuarios.find((u) => u.login === 'ana.paula');
    if (ana && ana.ativa && ana.grupos.includes(GRUPO_PASTA_PADRAO)) {
      estado.missoesConcluidas.add('liberar-ana');
    }

    if (
      (estado.permShare === 'Leitura' && estado.permNtfs === 'Controle Total') ||
      (estado.permShare === 'Controle Total' && estado.permNtfs === 'Leitura')
    ) {
      estado.missoesConcluidas.add('pegadinha-smb');
    }

    if (estado.permShare === 'Negar' || estado.permNtfs === 'Negar') {
      estado.missoesConcluidas.add('regra-deny');
    }

    if (
      estado.usuarios.length > USUARIOS_INICIAIS.length ||
      estado.usuarios.some((u) => !u.ativa)
    ) {
      estado.missoesConcluidas.add('gestao-conta');
    }
  }

  function navegarPara(noId, registrarHistorico = true) {
    if (registrarHistorico && estado.noSelecionado && estado.noSelecionado !== noId) {
      estado.historico.push(estado.noSelecionado);
      if (estado.historico.length > 20) estado.historico.shift();
    }
    estado.noSelecionado = noId;
    estado.termoBusca = '';
    estado.buscaAberta = false;
    estado.linhaSelecionada = '';
    estado.ctxMenu = null;
    estado.statusMsg = `Exibindo: ${rotuloNo(noId)}`;
  }

  function rotuloNo(noId) {
    if (noId === '__raiz__') return 'Usuários e Computadores do Active Directory';
    if (noId === '__consultas__') return 'Consultas salvas';
    return noId;
  }

  function abrirModalUsuario(login, abaInicial = 'geral') {
    const user = estado.usuarios.find((u) => u.login === login) || usuarioAtual();
    if (!user) return;
    estado.usuarioSelecionado = user.login;
    estado.ctxMenu = null;
    estado.modal = {
      tipo: 'usuario',
      login: user.login,
      aba: abaInicial,
      draft: {
        nome: user.nome,
        desc: user.desc || '',
        ou: user.ou,
        grupos: [...user.grupos],
        ativa: user.ativa,
        deveTrocarSenha: Boolean(user.deveTrocarSenha),
      },
      sujo: false,
      feedback: '',
      feedbackTipo: '',
    };
  }

  function abrirModalPasta(abaInicial = 'compartilhamento') {
    estado.ctxMenu = null;
    estado.modal = {
      tipo: 'pasta',
      aba: abaInicial,
      draft: {
        grupoAlvo: estado.grupoAlvo,
        permShare: estado.permShare,
        permNtfs: estado.permNtfs,
      },
      sujo: false,
    };
  }

  function abrirModalNovo(tipo) {
    estado.ctxMenu = null;
    estado.modal = {
      tipo,
      aviso: '',
    };
  }

  function aplicarDraftModal() {
    const m = estado.modal;
    if (!m) return;

    if (m.tipo === 'usuario') {
      const user = estado.usuarios.find((u) => u.login === m.login);
      if (!user) return;
      user.nome = m.draft.nome.trim() || user.nome;
      user.desc = m.draft.desc.trim() || `Colaborador (${m.draft.ou})`;
      user.ou = m.draft.ou;
      user.grupos = [...m.draft.grupos];
      user.ativa = Boolean(m.draft.ativa);
      user.deveTrocarSenha = Boolean(m.draft.deveTrocarSenha);
      m.sujo = false;
      m.feedback = 'Alterações aplicadas no Active Directory.';
      m.feedbackTipo = 'ok';
      estado.statusMsg = `Propriedades de empresa\\${user.login} atualizadas.`;
      atualizarMissoes();
      return;
    }

    if (m.tipo === 'pasta') {
      estado.grupoAlvo = m.draft.grupoAlvo;
      estado.permShare = m.draft.permShare;
      estado.permNtfs = m.draft.permNtfs;
      m.sujo = false;
      estado.statusMsg = `Permissões de ${PASTA_PADRAO} atualizadas (SMB: ${rotuloSmb(estado.permShare)} | NTFS: ${estado.permNtfs}).`;
      atualizarMissoes();
    }
  }

  function obterLinhasTabela() {
    const busca = estado.termoBusca.trim().toLowerCase();
    if (busca) {
      const linhas = [];
      for (const u of estado.usuarios) {
        const texto = `${u.login} ${u.nome} ${u.ou} ${u.desc} ${u.grupos.join(' ')}`.toLowerCase();
        if (texto.includes(busca)) {
          linhas.push({
            id: `user:${u.login}`,
            nome: u.login,
            tipo: 'Usuário',
            desc: `${u.nome} (${u.ou}) | Grupos: ${u.grupos.join(', ') || 'Nenhum'}`,
            icone: u.ativa ? 'usuario' : 'usuario-off',
            desativada: !u.ativa,
            acao: 'selecionar-usuario',
            valor: u.login,
            selecionado: u.login === estado.usuarioSelecionado,
          });
        }
      }
      for (const g of estado.grupos) {
        const texto = `${g.id} ${g.rotulo} ${g.desc}`.toLowerCase();
        if (texto.includes(busca)) {
          const membros = estado.usuarios.filter((u) => u.grupos.includes(g.id)).length;
          linhas.push({
            id: `group:${g.id}`,
            nome: g.rotulo,
            tipo: 'Grupo de segurança - Global',
            desc: `${g.desc} (${membros} ${membros === 1 ? 'membro' : 'membros'})`,
            icone: 'grupo',
            acao: 'abrir-no',
            valor: 'Grupos',
          });
        }
      }
      for (const c of estado.computadores) {
        const texto = `${c.nome} ${c.desc}`.toLowerCase();
        if (texto.includes(busca)) {
          linhas.push({
            id: `pc:${c.nome}`,
            nome: c.nome,
            tipo: 'Computador',
            desc: c.desc,
            icone: 'computador',
            acao: 'abrir-no',
            valor: 'Computers',
          });
        }
      }
      for (const s of [...SERVIDORES_INICIAIS, ...DOMAIN_CONTROLLERS]) {
        const texto = `${s.nome} ${s.desc}`.toLowerCase();
        if (texto.includes(busca)) {
          linhas.push({
            id: `srv:${s.nome}`,
            nome: s.nome,
            tipo: 'Servidor',
            desc: s.desc,
            icone: 'servidor',
            acao: s.nome === 'SRV-ARQ01' ? 'selecionar-servidor-arq' : 'abrir-no',
            valor: s.nome === 'SRV-ARQ01' ? 'SRV-ARQ01' : s.nome === 'DC-01' ? 'Domain Controllers' : 'Servidores',
            selecionado: estado.linhaSelecionada === `srv:${s.nome}`,
          });
        }
      }
      return linhas;
    }

    const no = estado.noSelecionado;

    if (no === '__raiz__') {
      return [
        {
          id: 'no:__consultas__',
          nome: 'Consultas salvas',
          tipo: 'Pasta',
          desc: 'Filtros LDAP reutilizáveis do console',
          icone: 'consulta',
          acao: 'abrir-no',
          valor: '__consultas__',
        },
        {
          id: 'no:empresa.local',
          nome: 'empresa.local',
          tipo: 'Domínio',
          desc: 'Domínio Active Directory principal',
          icone: 'dominio',
          acao: 'abrir-no',
          valor: 'empresa.local',
        },
      ];
    }

    if (no === '__consultas__') {
      return CONSULTAS_SALVAS.map((q) => ({
        id: `q:${q.filtro}`,
        nome: q.nome,
        tipo: q.tipo,
        desc: q.desc,
        icone: 'consulta',
        acao: 'executar-consulta',
        valor: q.filtro,
      }));
    }

    if (no === 'empresa.local') {
      const ordenados = [...NOS_DOMINIO].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      return ordenados.map((item) => ({
        id: `no:${item.id}`,
        nome: item.nome,
        tipo: item.tipo,
        desc: DESCRICAO_NOS[item.id] || '',
        icone: item.icone,
        acao: 'abrir-no',
        valor: item.id,
      }));
    }

    if (no === 'Builtin') {
      return BUILTIN_OBJETOS.map((o) => ({
        id: `builtin:${o.nome}`,
        nome: o.nome,
        tipo: o.tipo,
        desc: o.desc,
        icone: o.icone,
        acao: 'info',
        valor: `${o.nome}: ${o.desc}`,
      }));
    }

    if (no === 'Users') {
      return USERS_CONTAINER_OBJETOS.map((o) => ({
        id: `users:${o.nome}`,
        nome: o.nome,
        tipo: o.tipo,
        desc: o.desc,
        icone: o.icone,
        acao: 'info',
        valor: `${o.nome}: ${o.desc}`,
      }));
    }

    if (no === 'Computers') {
      return estado.computadores.map((c) => ({
        id: `pc:${c.nome}`,
        nome: c.nome,
        tipo: 'Computador',
        desc: c.desc,
        icone: 'computador',
        acao: 'info',
        valor: `Estação ${c.nome} ingressada no domínio empresa.local.`,
      }));
    }

    if (no === 'Domain Controllers') {
      return DOMAIN_CONTROLLERS.map((dc) => ({
        id: `dc:${dc.nome}`,
        nome: dc.nome,
        tipo: 'Controlador de Domínio',
        desc: dc.desc,
        icone: 'servidor',
        acao: 'info',
        valor: `${dc.nome}: responsável por autenticação Kerberos, LDAP e GPOs.`,
      }));
    }

    if (no === 'Servidores') {
      return SERVIDORES_INICIAIS.map((s) => ({
        id: `srv:${s.nome}`,
        nome: s.nome,
        tipo: 'Servidor',
        desc: s.desc,
        icone: 'servidor',
        acao: s.nome === 'SRV-ARQ01' ? 'selecionar-servidor-arq' : 'info',
        valor: s.nome === 'SRV-ARQ01' ? 'SRV-ARQ01' : `${s.nome}: ${s.desc}`,
        selecionado: estado.linhaSelecionada === `srv:${s.nome}`,
      }));
    }

    if (no === 'Grupos') {
      return estado.grupos.map((g) => {
        const membros = estado.usuarios.filter((u) => u.grupos.includes(g.id)).map((u) => u.login);
        const resumoMembros = membros.length ? `Membros: ${membros.join(', ')}` : 'Sem membros';
        return {
          id: `grp:${g.id}`,
          nome: g.rotulo,
          tipo: 'Grupo de segurança - Global',
          desc: `${g.desc} | ${resumoMembros}`,
          icone: 'grupo',
          acao: 'info',
          valor: `${g.rotulo} | ${resumoMembros}`,
        };
      });
    }

    if (OUS_INICIAIS.includes(no)) {
      return estado.usuarios
        .filter((u) => u.ou === no)
        .map((u) => ({
          id: `user:${u.login}`,
          nome: u.login,
          tipo: 'Usuário',
          desc: `${u.desc || u.nome} | Grupos: ${u.grupos.join(', ') || 'Nenhum'}`,
          icone: u.ativa ? 'usuario' : 'usuario-off',
          desativada: !u.ativa,
          acao: 'selecionar-usuario',
          valor: u.login,
          selecionado: u.login === estado.usuarioSelecionado,
        }));
    }

    return [];
  }

  function renderContextMenu() {
    const ctx = estado.ctxMenu;
    if (!ctx) return '';

    const left = Math.max(8, Math.min(ctx.x, (window.innerWidth || 1000) - 230));
    const top = Math.max(8, Math.min(ctx.y, (window.innerHeight || 700) - 210));

    let itens = '';
    if (ctx.alvoTipo === 'usuario') {
      const u = estado.usuarios.find((item) => item.login === ctx.valor);
      const rotuloToggle = u && !u.ativa ? 'Reativar conta' : 'Desativar conta';
      itens = `
        <button type="button" class="mmc-ctx-item destaque" data-ctx-acao="prop-usuario" data-ctx-val="${esc(ctx.valor)}">
          <span>Propriedades</span>
        </button>
        <button type="button" class="mmc-ctx-item" data-ctx-acao="toggle-ativa" data-ctx-val="${esc(ctx.valor)}">
          <span>${esc(rotuloToggle)}</span>
        </button>
        <button type="button" class="mmc-ctx-item" data-ctx-acao="reset-senha" data-ctx-val="${esc(ctx.valor)}">
          <span>Redefinir senha...</span>
        </button>
        <div class="mmc-ctx-sep"></div>
        <button type="button" class="mmc-ctx-item" data-ctx-acao="novo-usuario">
          <span>Novo &gt; Usuário</span>
        </button>
      `;
    } else if (ctx.alvoTipo === 'servidor-arq') {
      itens = `
        <button type="button" class="mmc-ctx-item destaque" data-ctx-acao="prop-pasta">
          <span>Propriedades da Pasta (SMB / NTFS)</span>
        </button>
        <div class="mmc-ctx-sep"></div>
        <button type="button" class="mmc-ctx-item" data-ctx-acao="novo-usuario">
          <span>Novo &gt; Usuário</span>
        </button>
      `;
    } else {
      itens = `
        <button type="button" class="mmc-ctx-item" data-ctx-acao="novo-usuario">
          <span>Novo &gt; Usuário</span>
        </button>
        <button type="button" class="mmc-ctx-item" data-ctx-acao="novo-grupo">
          <span>Novo &gt; Grupo</span>
        </button>
        <button type="button" class="mmc-ctx-item" data-ctx-acao="novo-computador">
          <span>Novo &gt; Computador</span>
        </button>
        <div class="mmc-ctx-sep"></div>
        <button type="button" class="mmc-ctx-item" data-ctx-acao="atualizar">
          <span>Atualizar</span>
        </button>
      `;
    }

    return `
      <div class="mmc-ctx-menu" style="left: ${left}px; top: ${top}px;" role="menu">
        ${itens}
      </div>
    `;
  }

  function renderModalUsuario(m) {
    const user = estado.usuarios.find((u) => u.login === m.login);
    if (!user) return '';
    const d = m.draft;

    const previewRes = avaliarUsuario(
      { ...user, nome: d.nome, ou: d.ou, grupos: d.grupos, ativa: d.ativa },
      estado.permShare,
      estado.permNtfs,
      estado.grupoAlvo
    );
    const previewBadge = badgeDoResultado(previewRes);

    let corpoAba = '';

    if (m.aba === 'geral') {
      const opcoesOu = OUS_INICIAIS.map(
        (ou) => `<option value="${esc(ou)}" ${ou === d.ou ? 'selected' : ''}>${esc(ou)}</option>`
      ).join('');
      corpoAba = `
        <div class="win-sheet-cab">
          ${svgIcone(d.ativa ? 'usuario' : 'usuario-off')}
          <div>
            <div class="win-sheet-cab-tit">${esc(d.nome || user.nome)}</div>
            <div class="win-sheet-cab-sub">Conta de domínio em empresa.local</div>
          </div>
        </div>
        <div class="win-form-grid">
          <div class="win-field">
            <label for="ad-prop-nome">Nome completo:</label>
            <input id="ad-prop-nome" type="text" class="mmc-input" data-user-field="nome" value="${esc(d.nome)}">
          </div>
          <div class="win-field">
            <span class="win-field-lbl">Login (UPN):</span>
            <div class="win-readonly">${esc(user.login)}@empresa.local</div>
          </div>
          <div class="win-field">
            <span class="win-field-lbl">Login pré-Win2000:</span>
            <div class="win-readonly">empresa\\${esc(user.login)}</div>
          </div>
          <div class="win-field">
            <label for="ad-prop-cargo">Cargo / Descrição:</label>
            <input id="ad-prop-cargo" type="text" class="mmc-input" data-user-field="desc" value="${esc(d.desc)}">
          </div>
          <div class="win-field">
            <label for="ad-prop-ou">Unidade Organizacional:</label>
            <select id="ad-prop-ou" class="mmc-input" data-user-field="ou">${opcoesOu}</select>
          </div>
        </div>
      `;
    } else if (m.aba === 'membro') {
      const gruposHtml = estado.grupos
        .map((g) => {
          const marcado = d.grupos.includes(g.id);
          return `
            <label class="win-grupo-item">
              <input type="checkbox" data-draft-grupo="${esc(g.id)}" ${marcado ? 'checked' : ''}>
              ${svgIcone('grupo')}
              <span class="win-grupo-info">
                <strong>${esc(g.rotulo)}</strong>
                <small>${esc(g.desc)}</small>
              </span>
            </label>
          `;
        })
        .join('');

      corpoAba = `
        <div class="win-lembrete">
          Marque ou desmarque os grupos de segurança de <strong>${esc(user.login)}</strong>. A pasta <code>${esc(PASTA_PADRAO)}</code> exige participação em <strong>${esc(estado.grupoAlvo)}</strong>.
        </div>
        <div class="win-grupo-lista">${gruposHtml}</div>
        <div class="win-impacto-box ${esc(previewBadge.classe)}">
          <strong>Impacto imediato em ${esc(PASTA_PADRAO)}: ${esc(previewBadge.rotulo)}</strong>
          <span>${esc(previewRes.motivo)}</span>
        </div>
      `;
    } else if (m.aba === 'conta') {
      corpoAba = `
        <div class="win-groupbox">
          <div class="win-groupbox-tit">Status da conta no Active Directory</div>
          <div class="win-conta-linha">
            <span>Status atual: <strong class="ad-status-pill ${d.ativa ? 'ativa' : 'desativada'}">${d.ativa ? 'Ativa' : 'Desativada'}</strong></span>
            <button type="button" class="win-btn" data-draft-toggle-ativa>
              ${d.ativa ? 'Desativar conta' : 'Reativar conta'}
            </button>
          </div>
          <small style="color: #4b5563;">Boa prática: quando alguém sai da empresa, desative a conta em vez de apagar para manter auditoria e arquivos.</small>
        </div>

        <div class="win-groupbox">
          <div class="win-groupbox-tit">Redefinir senha do usuário</div>
          <div class="win-field">
            <label for="ad-nova-senha">Nova senha:</label>
            <input id="ad-nova-senha" type="password" class="mmc-input" data-nova-senha value="Trocar@2026" autocomplete="off">
          </div>
          <label class="win-check-inline">
            <input type="checkbox" data-draft-trocar-senha ${d.deveTrocarSenha ? 'checked' : ''}>
            <span>O usuário deve alterar a senha no próximo logon</span>
          </label>
          <div>
            <button type="button" class="mmc-btn-pri" data-acao-redefinir-senha>Redefinir senha agora</button>
          </div>
        </div>
      `;
    }

    const feedbackHtml = m.feedback
      ? `<div class="win-feedback ${m.feedbackTipo === 'erro' ? 'erro' : ''}" role="status">${esc(m.feedback)}</div>`
      : '';

    return `
      <div class="win-modal-backdrop" data-modal-backdrop>
        <div class="win-dialog" role="dialog" aria-modal="true" aria-label="Propriedades de ${esc(user.nome)}">
          <div class="win-dlg-titlebar">
            <div class="win-dlg-title-esq">
              ${svgIcone('usuario')}
              <span class="win-dlg-title">Propriedades de ${esc(user.nome)}</span>
            </div>
            <button type="button" class="win-dlg-close" data-modal-fechar aria-label="Fechar janela">×</button>
          </div>

          <div class="win-dlg-body">
            <div class="win-tabs" role="tablist">
              <button type="button" role="tab" class="win-tab ${m.aba === 'geral' ? 'ativo' : ''}" data-modal-aba="geral" aria-selected="${m.aba === 'geral'}">Geral</button>
              <button type="button" role="tab" class="win-tab ${m.aba === 'membro' ? 'ativo' : ''}" data-modal-aba="membro" aria-selected="${m.aba === 'membro'}">Membro de</button>
              <button type="button" role="tab" class="win-tab ${m.aba === 'conta' ? 'ativo' : ''}" data-modal-aba="conta" aria-selected="${m.aba === 'conta'}">Conta</button>
            </div>
            <div class="win-sheet" role="tabpanel">
              ${corpoAba}
              ${feedbackHtml}
            </div>
          </div>

          <div class="win-dlg-footer">
            <button type="button" class="win-btn win-btn-ok" data-modal-ok>OK</button>
            <button type="button" class="win-btn" data-modal-fechar>Cancelar</button>
            <button type="button" class="win-btn" data-modal-aplicar ${m.sujo ? '' : 'disabled'}>Aplicar</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderModalPasta(m) {
    const d = m.draft;
    const opcoesGrupo = estado.grupos
      .map(
        (g) => `<option value="${esc(g.id)}" ${g.id === d.grupoAlvo ? 'selected' : ''}>${esc(g.rotulo)}</option>`
      )
      .join('');

    let corpoAba = '';

    if (m.aba === 'compartilhamento') {
      const radiosSmb = NIVEIS.map((nivel) => {
        const isNegar = nivel === 'Negar';
        return `
          <label class="win-perm-radio ${isNegar ? 'negar' : ''}">
            <span class="win-perm-radio-esq">
              <input type="radio" name="perm-smb" value="${esc(nivel)}" data-pasta-share="${esc(nivel)}" ${d.permShare === nivel ? 'checked' : ''}>
              <span>${esc(rotuloSmb(nivel))}</span>
            </span>
            <span class="win-perm-radio-desc">${esc(descNivelSmb(nivel))}</span>
          </label>
        `;
      }).join('');

      corpoAba = `
        <div class="win-lembrete">
          <strong>Compartilhamento (SMB):</strong> Porta da sala (porta TCP 445). Só é verificada quando o usuário entra pela rede (<code>${esc(PASTA_PADRAO)}</code>).
        </div>
        <div class="win-field">
          <label for="ad-pasta-grupo-smb">Grupo alvo da pasta:</label>
          <select id="ad-pasta-grupo-smb" class="mmc-input" data-pasta-grupo>${opcoesGrupo}</select>
        </div>
        <div class="win-perm-opcoes">${radiosSmb}</div>
        <div class="win-presets">
          <span class="win-presets-lbl">Cenários rápidos:</span>
          <button type="button" class="mmc-btn-sec" data-pasta-preset="boa-pratica">Boa prática</button>
          <button type="button" class="mmc-btn-sec" data-pasta-preset="pegadinha">Pegadinha Share x NTFS</button>
          <button type="button" class="mmc-btn-sec" data-pasta-preset="deny">Testar Negar (Deny)</button>
        </div>
      `;
    } else if (m.aba === 'ntfs') {
      const radiosNtfs = NIVEIS.map((nivel) => {
        const isNegar = nivel === 'Negar';
        return `
          <label class="win-perm-radio ${isNegar ? 'negar' : ''}">
            <span class="win-perm-radio-esq">
              <input type="radio" name="perm-ntfs" value="${esc(nivel)}" data-pasta-ntfs="${esc(nivel)}" ${d.permNtfs === nivel ? 'checked' : ''}>
              <span>${esc(nivel)}</span>
            </span>
            <span class="win-perm-radio-desc">${esc(descNivelNtfs(nivel))}</span>
          </label>
        `;
      }).join('');

      corpoAba = `
        <div class="win-lembrete">
          <strong>Segurança (NTFS):</strong> Cadeado da gaveta. Controla o que cada grupo pode ler, alterar ou apagar nos arquivos no disco do servidor.
        </div>
        <div class="win-field">
          <label for="ad-pasta-grupo-ntfs">Grupo alvo da pasta:</label>
          <select id="ad-pasta-grupo-ntfs" class="mmc-input" data-pasta-grupo>${opcoesGrupo}</select>
        </div>
        <div class="win-perm-opcoes">${radiosNtfs}</div>
      `;
    } else if (m.aba === 'efetivo') {
      const linhasEfetivo = estado.usuarios
        .map((u) => {
          const ev = avaliarUsuario(u, d.permShare, d.permNtfs, d.grupoAlvo);
          const b = badgeDoResultado(ev);
          return `
            <tr>
              <td>
                <strong>${esc(u.nome)}</strong><br>
                <small style="color:#4b5563;">empresa\\${esc(u.login)} (${esc(u.ou)})</small>
              </td>
              <td>${esc(u.grupos.join(', ') || 'Nenhum')}</td>
              <td><span class="win-ef-badge ${esc(b.classe)}">${esc(b.rotulo)}</span></td>
              <td>${esc(ev.regra)}</td>
            </tr>
          `;
        })
        .join('');

      corpoAba = `
        <div class="win-lembrete">
          Combinação atual para <strong>${esc(d.grupoAlvo)}</strong>: Compartilhamento (SMB) em <strong>${esc(rotuloSmb(d.permShare))}</strong> e Segurança (NTFS) em <strong>${esc(d.permNtfs)}</strong>.
        </div>
        <div class="win-efetivo-wrap">
          <table class="win-efetivo-tab">
            <thead>
              <tr>
                <th>Usuário</th>
                <th>Grupos</th>
                <th>Acesso Efetivo</th>
                <th>Regra que decidiu</th>
              </tr>
            </thead>
            <tbody>${linhasEfetivo}</tbody>
          </table>
        </div>
      `;
    }

    return `
      <div class="win-modal-backdrop" data-modal-backdrop>
        <div class="win-dialog largo" role="dialog" aria-modal="true" aria-label="Propriedades de Financeiro">
          <div class="win-dlg-titlebar">
            <div class="win-dlg-title-esq">
              ${svgIcone('pasta')}
              <span class="win-dlg-title">Propriedades de Financeiro (${esc(PASTA_PADRAO)})</span>
            </div>
            <button type="button" class="win-dlg-close" data-modal-fechar aria-label="Fechar janela">×</button>
          </div>

          <div class="win-dlg-body">
            <div class="win-tabs" role="tablist">
              <button type="button" role="tab" class="win-tab ${m.aba === 'compartilhamento' ? 'ativo' : ''}" data-modal-aba="compartilhamento" aria-selected="${m.aba === 'compartilhamento'}">Compartilhamento</button>
              <button type="button" role="tab" class="win-tab ${m.aba === 'ntfs' ? 'ativo' : ''}" data-modal-aba="ntfs" aria-selected="${m.aba === 'ntfs'}">Segurança (NTFS)</button>
              <button type="button" role="tab" class="win-tab ${m.aba === 'efetivo' ? 'ativo' : ''}" data-modal-aba="efetivo" aria-selected="${m.aba === 'efetivo'}">Acesso Efetivo</button>
            </div>
            <div class="win-sheet" role="tabpanel">
              ${corpoAba}
            </div>
          </div>

          <div class="win-dlg-footer">
            <button type="button" class="win-btn win-btn-ok" data-modal-ok>OK</button>
            <button type="button" class="win-btn" data-modal-fechar>Cancelar</button>
            <button type="button" class="win-btn" data-modal-aplicar ${m.sujo ? '' : 'disabled'}>Aplicar</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderModalNovo(m) {
    const avisoHtml = m.aviso
      ? `<div class="win-feedback erro" role="status">${esc(m.aviso)}</div>`
      : '';

    if (m.tipo === 'novo-usuario') {
      const ouPadrao = OUS_INICIAIS.includes(estado.noSelecionado)
        ? estado.noSelecionado
        : OUS_INICIAIS[0];
      const opcoesOu = OUS_INICIAIS.map(
        (ou) => `<option value="${esc(ou)}" ${ou === ouPadrao ? 'selected' : ''}>${esc(ou)}</option>`
      ).join('');
      return `
        <div class="win-modal-backdrop" data-modal-backdrop>
          <form class="win-dialog" data-mmc-form="usuario" role="dialog" aria-modal="true" aria-label="Novo Objeto: Usuário">
            <div class="win-dlg-titlebar">
              <div class="win-dlg-title-esq">
                ${svgIcone('usuario')}
                <span class="win-dlg-title">Novo Objeto: Usuário</span>
              </div>
              <button type="button" class="win-dlg-close" data-modal-fechar aria-label="Fechar janela">×</button>
            </div>
            <div class="win-dlg-body">
              <div class="win-sheet">
                <div class="win-sheet-cab">
                  ${svgIcone('usuario')}
                  <div>
                    <div class="win-sheet-cab-tit">Criar conta de usuário em empresa.local</div>
                    <div class="win-sheet-cab-sub">A nova conta começa em Domain Users e pode receber grupos em Propriedades.</div>
                  </div>
                </div>
                <div class="win-form-grid">
                  <div class="win-field">
                    <label for="ad-novo-nome">Nome completo:</label>
                    <input id="ad-novo-nome" type="text" name="nome" class="mmc-input" placeholder="Lucas Souza" autocomplete="off">
                  </div>
                  <div class="win-field">
                    <label for="ad-novo-login">Login de logon:</label>
                    <input id="ad-novo-login" type="text" name="login" class="mmc-input" placeholder="lucas.souza" autocomplete="off" required>
                  </div>
                  <div class="win-field">
                    <label for="ad-novo-cargo">Cargo / Descrição:</label>
                    <input id="ad-novo-cargo" type="text" name="desc" class="mmc-input" placeholder="Analista Financeiro Júnior" autocomplete="off">
                  </div>
                  <div class="win-field">
                    <label for="ad-novo-ou">OU de destino:</label>
                    <select id="ad-novo-ou" name="ou" class="mmc-input">${opcoesOu}</select>
                  </div>
                </div>
                ${avisoHtml}
              </div>
            </div>
            <div class="win-dlg-footer">
              <button type="submit" class="win-btn win-btn-ok">Criar usuário</button>
              <button type="button" class="win-btn" data-modal-fechar>Cancelar</button>
            </div>
          </form>
        </div>
      `;
    }

    if (m.tipo === 'novo-grupo') {
      return `
        <div class="win-modal-backdrop" data-modal-backdrop>
          <form class="win-dialog" data-mmc-form="grupo" role="dialog" aria-modal="true" aria-label="Novo Objeto: Grupo">
            <div class="win-dlg-titlebar">
              <div class="win-dlg-title-esq">
                ${svgIcone('grupo')}
                <span class="win-dlg-title">Novo Objeto: Grupo de Segurança</span>
              </div>
              <button type="button" class="win-dlg-close" data-modal-fechar aria-label="Fechar janela">×</button>
            </div>
            <div class="win-dlg-body">
              <div class="win-sheet">
                <div class="win-form-grid">
                  <div class="win-field">
                    <label for="ad-novo-grp">Nome do grupo:</label>
                    <input id="ad-novo-grp" type="text" name="nome" class="mmc-input" placeholder="GRP_Diretoria" autocomplete="off" required>
                  </div>
                  <div class="win-field">
                    <label for="ad-novo-grp-desc">Descrição:</label>
                    <input id="ad-novo-grp-desc" type="text" name="desc" class="mmc-input" placeholder="Acesso à pasta da Diretoria" autocomplete="off">
                  </div>
                </div>
                ${avisoHtml}
              </div>
            </div>
            <div class="win-dlg-footer">
              <button type="submit" class="win-btn win-btn-ok">Criar grupo</button>
              <button type="button" class="win-btn" data-modal-fechar>Cancelar</button>
            </div>
          </form>
        </div>
      `;
    }

    if (m.tipo === 'novo-computador') {
      return `
        <div class="win-modal-backdrop" data-modal-backdrop>
          <form class="win-dialog" data-mmc-form="computador" role="dialog" aria-modal="true" aria-label="Novo Objeto: Computador">
            <div class="win-dlg-titlebar">
              <div class="win-dlg-title-esq">
                ${svgIcone('computador')}
                <span class="win-dlg-title">Novo Objeto: Computador</span>
              </div>
              <button type="button" class="win-dlg-close" data-modal-fechar aria-label="Fechar janela">×</button>
            </div>
            <div class="win-dlg-body">
              <div class="win-sheet">
                <div class="win-form-grid">
                  <div class="win-field">
                    <label for="ad-novo-pc">Nome do computador:</label>
                    <input id="ad-novo-pc" type="text" name="nome" class="mmc-input" placeholder="RH-PC04" autocomplete="off" required>
                  </div>
                  <div class="win-field">
                    <label for="ad-novo-pc-desc">Descrição:</label>
                    <input id="ad-novo-pc-desc" type="text" name="desc" class="mmc-input" placeholder="Estação Windows 11 (RH)" autocomplete="off">
                  </div>
                </div>
                ${avisoHtml}
              </div>
            </div>
            <div class="win-dlg-footer">
              <button type="submit" class="win-btn win-btn-ok">Cadastrar</button>
              <button type="button" class="win-btn" data-modal-fechar>Cancelar</button>
            </div>
          </form>
        </div>
      `;
    }

    return '';
  }

  function renderModal() {
    if (!estado.modal) return '';
    if (estado.modal.tipo === 'usuario') return renderModalUsuario(estado.modal);
    if (estado.modal.tipo === 'pasta') return renderModalPasta(estado.modal);
    return renderModalNovo(estado.modal);
  }

  function render() {
    atualizarMissoes();

    const user = usuarioAtual();
    const res = avaliarUsuario(user, estado.permShare, estado.permNtfs, estado.grupoAlvo);
    const badge = badgeDoResultado(res);
    const linhas = obterLinhasTabela();
    const tituloPainelDir = estado.termoBusca.trim()
      ? `Resultados da busca: "${estado.termoBusca.trim()}"`
      : rotuloNo(estado.noSelecionado);

    const filhosDominioHtml = NOS_DOMINIO.map((n) => {
      const ativo = !estado.termoBusca.trim() && estado.noSelecionado === n.id;
      return `
        <li class="mmc-tree-li">
          <button
            type="button"
            class="mmc-tree-node ${ativo ? 'ativo' : ''}"
            data-mmc-node="${esc(n.id)}"
            aria-current="${ativo ? 'true' : 'false'}"
          >
            <span class="mmc-tree-spacer" aria-hidden="true"></span>
            ${svgIcone(n.icone)}
            <span class="mmc-tree-lbl">${esc(n.nome)}</span>
          </button>
        </li>
      `;
    }).join('');

    const linhasHtml = linhas.length
      ? linhas
          .map(
            (l) => `
          <tr
            class="mmc-row ${l.selecionado ? 'selecionada' : ''} ${l.desativada ? 'desativada' : ''}"
            data-row-id="${esc(l.id)}"
            data-row-acao="${esc(l.acao)}"
            data-row-valor="${esc(l.valor)}"
            tabindex="0"
          >
            <td class="mmc-col-nome">
              <span class="mmc-cell-nome">
                ${svgIcone(l.icone)}
                <span>${esc(l.nome)}</span>
                ${l.desativada ? '<span class="mmc-tag-off">Desativada</span>' : ''}
              </span>
            </td>
            <td class="mmc-col-tipo">${esc(l.tipo)}</td>
            <td class="mmc-col-desc">${esc(l.desc)}</td>
          </tr>
        `
          )
          .join('')
      : `<tr><td colspan="3" class="mmc-vazio">Nenhum objeto encontrado neste contêiner.</td></tr>`;

    const opcoesUsuarios = estado.usuarios
      .map(
        (u) =>
          `<option value="${esc(u.login)}" ${u.login === user.login ? 'selected' : ''}>empresa\\${esc(u.login)} (${esc(u.ou)})${u.ativa ? '' : ' [Desativada]'}</option>`
      )
      .join('');

    const chipsGrupos = user.grupos.length
      ? user.grupos
          .map(
            (g) => `<span class="ad-chip ${g === estado.grupoAlvo ? 'alvo' : ''}">${esc(g)}</span>`
          )
          .join('')
      : `<span class="ad-chip">Sem grupos</span>`;

    const ajudaBar = estado.menuAjuda
      ? `<div class="mmc-ajuda-bar">
          <span>Dica ADUC: clique em uma OU (como <b>Financeiro</b> ou <b>Operação</b>) e dê <b>duplo clique</b> (ou botão direito) em um usuário para abrir as Propriedades. Em <b>Servidores</b>, dê duplo clique em <b>SRV-ARQ01</b> para ajustar Share (SMB) e NTFS.</span>
          <button type="button" class="mmc-btn-x" data-mmc-fechar-ajuda aria-label="Fechar dica">×</button>
        </div>`
      : '';

    const barraBusca = estado.buscaAberta
      ? `<div class="mmc-drawer" role="region" aria-label="Localizar objetos no domínio">
          <div class="mmc-drawer-linha">
            <span class="mmc-drawer-tit">Localizar em empresa.local:</span>
            <input
              type="search"
              class="mmc-input"
              data-mmc-busca
              value="${esc(estado.termoBusca)}"
              placeholder="Digite login, grupo ou computador (ex.: ana, GRP_Financeiro, SRV-ARQ01)"
              aria-label="Pesquisar no domínio"
            >
            <button type="button" class="mmc-btn-sec" data-mmc-fechar-busca>Fechar</button>
          </div>
        </div>`
      : '';

    const totalConcluidas = estado.missoesConcluidas.size;
    const missoesHtml = MISSOES.map((ms) => {
      const ok = estado.missoesConcluidas.has(ms.id);
      return `
        <div class="ad-missao-item ${ok ? 'ok' : ''}">
          <span class="ad-missao-ico" aria-hidden="true">${ok ? '✓' : '•'}</span>
          <div class="ad-missao-txt">
            <strong>${esc(ms.titulo)}</strong>
            <span>${esc(ms.desc)}</span>
          </div>
        </div>
      `;
    }).join('');

    host.innerHTML = `
      <div class="ad-wrap">
        <div class="ad-sim">
          <div class="mmc-janela" role="application" aria-label="Console Usuários e Computadores do Active Directory">
            <div class="mmc-titlebar">
              <div class="mmc-title-esq">
                ${svgIcone('aduc')}
                <span class="mmc-title-txt">Usuários e Computadores do Active Directory (empresa.local)</span>
              </div>
              <div class="mmc-win-ctrls" aria-hidden="true">
                <span class="mmc-win-btn">_</span>
                <span class="mmc-win-btn">□</span>
                <span class="mmc-win-btn fechar">×</span>
              </div>
            </div>

            <div class="mmc-menubar" role="menubar">
              <button type="button" class="mmc-menu-item" data-mmc-menu="arquivo">Arquivo</button>
              <button type="button" class="mmc-menu-item" data-mmc-menu="acao">Ação</button>
              <button type="button" class="mmc-menu-item" data-mmc-menu="exibir">Exibir</button>
              <button type="button" class="mmc-menu-item" data-mmc-menu="ajuda">Ajuda</button>
            </div>

            <div class="mmc-toolbar" role="toolbar" aria-label="Barra de ferramentas do Active Directory">
              <button
                type="button"
                class="mmc-tb-btn"
                data-mmc-tool="voltar"
                ${estado.historico.length === 0 ? 'disabled' : ''}
                title="Voltar para o contêiner anterior"
              >
                <span class="mmc-tb-ico" aria-hidden="true">←</span>
                <span>Voltar</span>
              </button>
              <button
                type="button"
                class="mmc-tb-btn"
                data-mmc-tool="atualizar"
                title="Atualizar exibição"
              >
                <span class="mmc-tb-ico" aria-hidden="true">↻</span>
                <span>Atualizar</span>
              </button>
              <span class="mmc-tb-sep" aria-hidden="true"></span>
              <button
                type="button"
                class="mmc-tb-btn"
                data-mmc-tool="novo-usuario"
                title="Criar novo usuário em uma OU"
              >
                <span class="mmc-tb-ico" aria-hidden="true">+👤</span>
                <span>Novo Usuário</span>
              </button>
              <button
                type="button"
                class="mmc-tb-btn"
                data-mmc-tool="novo-grupo"
                title="Criar novo grupo de segurança"
              >
                <span class="mmc-tb-ico" aria-hidden="true">+👥</span>
                <span>Novo Grupo</span>
              </button>
              <button
                type="button"
                class="mmc-tb-btn"
                data-mmc-tool="novo-computador"
                title="Cadastrar novo computador em Computers"
              >
                <span class="mmc-tb-ico" aria-hidden="true">+💻</span>
                <span>Novo Computador</span>
              </button>
              <button
                type="button"
                class="mmc-tb-btn ${estado.buscaAberta ? 'ativo' : ''}"
                data-mmc-tool="localizar"
                title="Localizar objetos no domínio"
              >
                <span class="mmc-tb-ico" aria-hidden="true">🔍</span>
                <span>Localizar</span>
              </button>
              <span class="mmc-tb-sep" aria-hidden="true"></span>
              <button
                type="button"
                class="mmc-tb-btn"
                data-abrir-prop-usuario
                title="Abrir Propriedades do usuário selecionado"
              >
                <span>Propriedades do Usuário</span>
              </button>
              <button
                type="button"
                class="mmc-tb-btn"
                data-abrir-prop-pasta
                title="Abrir Propriedades de Compartilhamento e NTFS da pasta"
              >
                <span>Propriedades da Pasta</span>
              </button>
              <button
                type="button"
                class="mmc-tb-btn mmc-tb-reset"
                data-ad-reset
                title="Restaurar dados iniciais do laboratório"
              >
                <span>Restaurar padrão</span>
              </button>
            </div>

            ${ajudaBar}
            ${barraBusca}

            <div class="mmc-corpo">
              <aside class="mmc-arvore-painel" aria-label="Árvore do console Active Directory">
                <ul class="mmc-tree">
                  <li class="mmc-tree-li">
                    <div class="mmc-tree-row">
                      <button
                        type="button"
                        class="mmc-exp"
                        data-mmc-toggle="raiz"
                        aria-label="${estado.raizAberta ? 'Recolher raiz' : 'Expandir raiz'}"
                      >${estado.raizAberta ? '▾' : '▸'}</button>
                      <button
                        type="button"
                        class="mmc-tree-node ${!estado.termoBusca.trim() && estado.noSelecionado === '__raiz__' ? 'ativo' : ''}"
                        data-mmc-node="__raiz__"
                      >
                        ${svgIcone('aduc')}
                        <span class="mmc-tree-lbl">Active Directory</span>
                      </button>
                    </div>
                    ${
                      estado.raizAberta
                        ? `<ul class="mmc-tree-sub">
                            <li class="mmc-tree-li">
                              <button
                                type="button"
                                class="mmc-tree-node ${!estado.termoBusca.trim() && estado.noSelecionado === '__consultas__' ? 'ativo' : ''}"
                                data-mmc-node="__consultas__"
                              >
                                <span class="mmc-tree-spacer" aria-hidden="true"></span>
                                ${svgIcone('consulta')}
                                <span class="mmc-tree-lbl">Consultas salvas</span>
                              </button>
                            </li>
                            <li class="mmc-tree-li">
                              <div class="mmc-tree-row">
                                <button
                                  type="button"
                                  class="mmc-exp"
                                  data-mmc-toggle="dominio"
                                  aria-label="${estado.dominioAberto ? 'Recolher domínio' : 'Expandir domínio'}"
                                >${estado.dominioAberto ? '▾' : '▸'}</button>
                                <button
                                  type="button"
                                  class="mmc-tree-node ${!estado.termoBusca.trim() && estado.noSelecionado === 'empresa.local' ? 'ativo' : ''}"
                                  data-mmc-node="empresa.local"
                                >
                                  ${svgIcone('dominio')}
                                  <span class="mmc-tree-lbl">empresa.local</span>
                                </button>
                              </div>
                              ${
                                estado.dominioAberto
                                  ? `<ul class="mmc-tree-sub">${filhosDominioHtml}</ul>`
                                  : ''
                              }
                            </li>
                          </ul>`
                        : ''
                    }
                  </li>
                </ul>
              </aside>

              <section class="mmc-lista-painel" aria-label="Lista de objetos do contêiner selecionado">
                <div class="mmc-lista-cab">
                  <span class="mmc-lista-tit">${esc(tituloPainelDir)}</span>
                  <span class="mmc-lista-dica">${linhas.length} ${linhas.length === 1 ? 'objeto' : 'objetos'} | Duplo clique ou botão direito para Propriedades</span>
                </div>
                <div class="mmc-tabela-wrap">
                  <table class="mmc-tabela">
                    <thead>
                      <tr>
                        <th scope="col">Nome</th>
                        <th scope="col">Tipo</th>
                        <th scope="col">Descrição / Grupos</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${linhasHtml}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            <div class="mmc-statusbar" role="status">
              <span>${linhas.length} ${linhas.length === 1 ? 'objeto' : 'objetos'}</span>
              <span class="mmc-status-msg">${esc(estado.statusMsg)}</span>
            </div>
          </div>

          <div class="ad-teste-strip" aria-label="Painel de teste da pasta compartilhada">
            <div class="ad-teste-topo">
              <div class="ad-teste-tit-bloco">
                <p class="ad-sec-tit">Painel de Teste da Pasta</p>
                <span class="ad-pasta-pill">${esc(PASTA_PADRAO)}</span>
              </div>
              <div class="ad-teste-acoes">
                <button type="button" class="ad-acao-btn primario" data-abrir-prop-usuario>
                  Propriedades do Usuário
                </button>
                <button type="button" class="ad-acao-btn" data-abrir-prop-pasta>
                  Propriedades da Pasta (SMB / NTFS)
                </button>
                <button type="button" class="ad-acao-btn" data-mmc-tool="novo-usuario">
                  + Novo Usuário
                </button>
              </div>
            </div>

            <div class="ad-teste-grid">
              <div class="ad-info-box">
                <span class="ad-info-lbl">Usuário selecionado e grupos atuais</span>
                <div class="ad-user-row">
                  <select class="ad-user-select" data-select-user-combo aria-label="Selecionar usuário em teste">
                    ${opcoesUsuarios}
                  </select>
                  <span class="ad-status-pill ${user.ativa ? 'ativa' : 'desativada'}">${user.ativa ? 'Ativa' : 'Desativada'}</span>
                </div>
                <div class="ad-chips">${chipsGrupos}</div>
              </div>

              <div class="ad-info-box">
                <span class="ad-info-lbl">Permissões da pasta (${esc(estado.grupoAlvo)})</span>
                <div class="ad-trancas-resumo">
                  <div class="ad-tranca-mini">
                    <span>Share (SMB)</span>
                    <strong>${esc(rotuloSmb(estado.permShare))}</strong>
                  </div>
                  <div class="ad-tranca-mini">
                    <span>Segurança (NTFS)</span>
                    <strong>${esc(estado.permNtfs)}</strong>
                  </div>
                </div>
                <span class="ad-alvo-nota">Regra: entre SMB e NTFS vence a mais restritiva; Negar vence tudo.</span>
              </div>

              <div class="ad-resultado ${esc(badge.classe)}" aria-live="polite">
                <div class="ad-res-topo">
                  <span class="ad-info-lbl">Acesso efetivo ao vivo</span>
                  <span class="ad-badge ${esc(badge.classe)}">${esc(badge.rotulo)}</span>
                </div>
                <p class="ad-res-motivo">${esc(res.motivo)}</p>
              </div>
            </div>
          </div>

          <div class="ad-missoes" aria-label="Missões práticas guiadas">
            <div class="ad-missoes-cab">
              <p class="ad-sec-tit">Missões Práticas no Active Directory</p>
              <span class="ad-missoes-prog ${totalConcluidas === MISSOES.length ? 'completo' : ''}">
                ${totalConcluidas}/${MISSOES.length} concluídas
              </span>
            </div>
            <div class="ad-missoes-grid">
              ${missoesHtml}
            </div>
          </div>
        </div>
        ${renderContextMenu()}
        ${renderModal()}
      </div>
    `;
  }

  function selecionarLinha(tr, abrirSeDuplo = false) {
    const acao = tr.dataset.rowAcao;
    const valor = tr.dataset.rowValor;
    const rowId = tr.dataset.rowId || '';

    if (acao === 'abrir-no') {
      navegarPara(valor);
      render();
      return;
    }

    if (acao === 'selecionar-usuario') {
      estado.usuarioSelecionado = valor;
      estado.linhaSelecionada = rowId;
      if (abrirSeDuplo) {
        abrirModalUsuario(valor, 'geral');
      } else {
        estado.statusMsg = `Selecionado: empresa\\${valor}. Dê duplo clique ou clique em "Propriedades do Usuário".`;
      }
      render();
      return;
    }

    if (acao === 'selecionar-servidor-arq') {
      estado.linhaSelecionada = rowId;
      if (abrirSeDuplo) {
        abrirModalPasta('compartilhamento');
      } else {
        estado.statusMsg = `SRV-ARQ01 selecionado. Dê duplo clique para abrir Propriedades de ${PASTA_PADRAO}.`;
      }
      render();
      return;
    }

    if (acao === 'executar-consulta') {
      if (valor === 'financeiro') {
        navegarPara('Financeiro');
        estado.statusMsg = 'Consulta executada: exibindo usuários do setor Financeiro.';
      } else if (valor === 'computers') {
        navegarPara('Computers');
        estado.statusMsg = 'Consulta executada: exibindo estações de trabalho em Computers.';
      }
      render();
      return;
    }

    if (acao === 'info') {
      estado.linhaSelecionada = rowId;
      estado.statusMsg = valor;
      render();
    }
  }

  host.addEventListener('contextmenu', (ev) => {
    const corpo = ev.target.closest('.mmc-corpo');
    if (!corpo) return;
    ev.preventDefault();

    const tr = ev.target.closest('tr[data-row-acao]');
    if (tr && tr.dataset.rowAcao === 'selecionar-usuario') {
      estado.usuarioSelecionado = tr.dataset.rowValor;
      estado.ctxMenu = {
        x: ev.clientX,
        y: ev.clientY,
        alvoTipo: 'usuario',
        valor: tr.dataset.rowValor,
      };
      render();
      return;
    }

    if (tr && tr.dataset.rowAcao === 'selecionar-servidor-arq') {
      estado.linhaSelecionada = tr.dataset.rowId || '';
      estado.ctxMenu = {
        x: ev.clientX,
        y: ev.clientY,
        alvoTipo: 'servidor-arq',
        valor: 'SRV-ARQ01',
      };
      render();
      return;
    }

    estado.ctxMenu = {
      x: ev.clientX,
      y: ev.clientY,
      alvoTipo: 'geral',
      valor: '',
    };
    render();
  });

  host.addEventListener('dblclick', (ev) => {
    const tr = ev.target.closest('tr[data-row-acao]');
    if (!tr) return;
    selecionarLinha(tr, true);
  });

  host.addEventListener('click', (ev) => {
    const ctxBtn = ev.target.closest('[data-ctx-acao]');
    if (ctxBtn) {
      const acao = ctxBtn.dataset.ctxAcao;
      const val = ctxBtn.dataset.ctxVal || '';
      estado.ctxMenu = null;

      if (acao === 'prop-usuario') {
        abrirModalUsuario(val, 'geral');
      } else if (acao === 'reset-senha') {
        abrirModalUsuario(val, 'conta');
      } else if (acao === 'toggle-ativa') {
        const u = estado.usuarios.find((item) => item.login === val);
        if (u) {
          u.ativa = !u.ativa;
          estado.statusMsg = u.ativa
            ? `Conta empresa\\${u.login} reativada.`
            : `Conta empresa\\${u.login} desativada.`;
        }
      } else if (acao === 'prop-pasta') {
        abrirModalPasta('compartilhamento');
      } else if (acao === 'novo-usuario' || acao === 'novo-grupo' || acao === 'novo-computador') {
        abrirModalNovo(acao);
      } else if (acao === 'atualizar') {
        estado.statusMsg = `Exibição atualizada (${rotuloNo(estado.noSelecionado)}).`;
      }
      render();
      return;
    }

    if (estado.ctxMenu && !ev.target.closest('.mmc-ctx-menu')) {
      estado.ctxMenu = null;
      render();
    }

    if (ev.target.matches('[data-modal-backdrop]') || ev.target.closest('[data-modal-fechar]')) {
      estado.modal = null;
      render();
      return;
    }

    const tabBtn = ev.target.closest('[data-modal-aba]');
    if (tabBtn && estado.modal) {
      estado.modal.aba = tabBtn.dataset.modalAba;
      estado.modal.feedback = '';
      render();
      return;
    }

    if (ev.target.closest('[data-modal-aplicar]')) {
      aplicarDraftModal();
      render();
      return;
    }

    if (ev.target.closest('[data-modal-ok]')) {
      aplicarDraftModal();
      estado.modal = null;
      render();
      return;
    }

    if (ev.target.closest('[data-draft-toggle-ativa]') && estado.modal?.tipo === 'usuario') {
      estado.modal.draft.ativa = !estado.modal.draft.ativa;
      estado.modal.sujo = true;
      estado.modal.feedback = estado.modal.draft.ativa
        ? 'Conta marcada para reativação. Clique em OK ou Aplicar para confirmar.'
        : 'Conta marcada para desativação. Clique em OK ou Aplicar para confirmar.';
      estado.modal.feedbackTipo = 'ok';
      render();
      return;
    }

    if (ev.target.closest('[data-acao-redefinir-senha]') && estado.modal?.tipo === 'usuario') {
      const inp = host.querySelector('[data-nova-senha]');
      const senha = String(inp?.value || '').trim();
      if (senha.length < 6) {
        estado.modal.feedback = 'A nova senha precisa ter pelo menos 6 caracteres.';
        estado.modal.feedbackTipo = 'erro';
      } else {
        const avisoTroca = estado.modal.draft.deveTrocarSenha
          ? ' O usuário deverá trocar a senha no próximo logon.'
          : '';
        estado.modal.feedback = `Senha redefinida com sucesso para empresa\\${estado.modal.login}.${avisoTroca}`;
        estado.modal.feedbackTipo = 'ok';
        estado.statusMsg = `Senha de empresa\\${estado.modal.login} redefinida.`;
      }
      render();
      return;
    }

    const btnPastaPreset = ev.target.closest('[data-pasta-preset]');
    if (btnPastaPreset && estado.modal?.tipo === 'pasta') {
      const p = btnPastaPreset.dataset.pastaPreset;
      if (p === 'boa-pratica') {
        estado.modal.draft.permShare = 'Controle Total';
        estado.modal.draft.permNtfs = 'Modificar';
      } else if (p === 'pegadinha') {
        estado.modal.draft.permShare = 'Leitura';
        estado.modal.draft.permNtfs = 'Controle Total';
      } else if (p === 'deny') {
        estado.modal.draft.permShare = 'Controle Total';
        estado.modal.draft.permNtfs = 'Negar';
      }
      estado.modal.sujo = true;
      render();
      return;
    }

    if (ev.target.closest('[data-abrir-prop-usuario]')) {
      abrirModalUsuario(estado.usuarioSelecionado, 'geral');
      render();
      return;
    }

    if (ev.target.closest('[data-abrir-prop-pasta]')) {
      abrirModalPasta('compartilhamento');
      render();
      return;
    }

    const btnToggle = ev.target.closest('[data-mmc-toggle]');
    if (btnToggle) {
      if (btnToggle.dataset.mmcToggle === 'raiz') {
        estado.raizAberta = !estado.raizAberta;
      } else if (btnToggle.dataset.mmcToggle === 'dominio') {
        estado.dominioAberto = !estado.dominioAberto;
      }
      render();
      return;
    }

    const btnNode = ev.target.closest('[data-mmc-node]');
    if (btnNode) {
      navegarPara(btnNode.dataset.mmcNode);
      render();
      return;
    }

    const tr = ev.target.closest('tr[data-row-acao]');
    if (tr) {
      selecionarLinha(tr, false);
      return;
    }

    const btnTool = ev.target.closest('[data-mmc-tool]');
    if (btnTool) {
      const tool = btnTool.dataset.mmcTool;
      if (tool === 'voltar') {
        const anterior = estado.historico.pop();
        if (anterior) {
          navegarPara(anterior, false);
        }
      } else if (tool === 'atualizar') {
        estado.statusMsg = `Exibição atualizada (${rotuloNo(estado.noSelecionado)}).`;
      } else if (tool === 'localizar') {
        estado.buscaAberta = !estado.buscaAberta;
        if (!estado.buscaAberta) estado.termoBusca = '';
      } else if (tool === 'novo-usuario' || tool === 'novo-grupo' || tool === 'novo-computador') {
        abrirModalNovo(tool);
      }
      render();
      if (tool === 'localizar' && estado.buscaAberta) {
        host.querySelector('[data-mmc-busca]')?.focus();
      } else if (estado.modal) {
        host.querySelector('.win-dialog input')?.focus();
      }
      return;
    }

    const btnMenu = ev.target.closest('[data-mmc-menu]');
    if (btnMenu) {
      const m = btnMenu.dataset.mmcMenu;
      if (m === 'acao') {
        abrirModalNovo('novo-usuario');
      } else if (m === 'exibir') {
        estado.raizAberta = true;
        estado.dominioAberto = true;
        estado.statusMsg = 'Menu Exibir: árvore completa do domínio expandida.';
      } else if (m === 'ajuda') {
        estado.menuAjuda = !estado.menuAjuda;
      } else if (m === 'arquivo') {
        navegarPara('empresa.local');
        estado.statusMsg = 'Menu Arquivo: retornou à raiz do domínio empresa.local.';
      }
      render();
      return;
    }

    if (ev.target.closest('[data-mmc-fechar-busca]')) {
      estado.buscaAberta = false;
      estado.termoBusca = '';
      render();
      return;
    }

    if (ev.target.closest('[data-mmc-fechar-ajuda]')) {
      estado.menuAjuda = false;
      render();
      return;
    }

    if (ev.target.closest('[data-ad-reset]')) {
      estado.usuarios = clonarUsuariosIniciais();
      estado.grupos = clonarGruposIniciais();
      estado.computadores = clonarComputadoresIniciais();
      estado.usuarioSelecionado = 'carla.mendes';
      estado.linhaSelecionada = '';
      estado.noSelecionado = 'empresa.local';
      estado.historico = [];
      estado.raizAberta = true;
      estado.dominioAberto = true;
      estado.buscaAberta = false;
      estado.termoBusca = '';
      estado.grupoAlvo = GRUPO_PASTA_PADRAO;
      estado.permShare = 'Controle Total';
      estado.permNtfs = 'Modificar';
      estado.menuAjuda = false;
      estado.modal = null;
      estado.ctxMenu = null;
      estado.missoesConcluidas = new Set();
      estado.statusMsg = 'Simulador restaurado para o estado padrão.';
      render();
    }
  });

  host.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (estado.modal || estado.ctxMenu) {
        estado.modal = null;
        estado.ctxMenu = null;
        render();
        return;
      }
    }

    if (ev.key === 'Enter' || ev.key === ' ') {
      const tr = ev.target.closest('tr[data-row-acao]');
      if (tr) {
        ev.preventDefault();
        selecionarLinha(tr, ev.key === 'Enter');
      }
    }
  });

  host.addEventListener('input', (ev) => {
    const campoBusca = ev.target.closest('[data-mmc-busca]');
    if (campoBusca) {
      const pos = campoBusca.selectionStart;
      estado.termoBusca = campoBusca.value;
      render();
      const novoInput = host.querySelector('[data-mmc-busca]');
      if (novoInput) {
        novoInput.focus();
        if (typeof pos === 'number') {
          novoInput.setSelectionRange(pos, pos);
        }
      }
      return;
    }

    const userField = ev.target.closest('[data-user-field]');
    if (userField && estado.modal?.tipo === 'usuario') {
      const campo = userField.dataset.userField;
      estado.modal.draft[campo] = userField.value;
      if (!estado.modal.sujo) {
        estado.modal.sujo = true;
        const btnAplicar = host.querySelector('[data-modal-aplicar]');
        if (btnAplicar) btnAplicar.disabled = false;
      }
    }
  });

  host.addEventListener('change', (ev) => {
    const comboUser = ev.target.closest('[data-select-user-combo]');
    if (comboUser) {
      estado.usuarioSelecionado = comboUser.value;
      estado.statusMsg = `Usuário em teste alterado para empresa\\${comboUser.value}.`;
      render();
      return;
    }

    const userSelect = ev.target.closest('select[data-user-field]');
    if (userSelect && estado.modal?.tipo === 'usuario') {
      estado.modal.draft[userSelect.dataset.userField] = userSelect.value;
      estado.modal.sujo = true;
      render();
      return;
    }

    const chkGrupo = ev.target.closest('[data-draft-grupo]');
    if (chkGrupo && estado.modal?.tipo === 'usuario') {
      const gid = chkGrupo.dataset.draftGrupo;
      if (chkGrupo.checked) {
        if (!estado.modal.draft.grupos.includes(gid)) {
          estado.modal.draft.grupos.push(gid);
        }
      } else {
        estado.modal.draft.grupos = estado.modal.draft.grupos.filter((g) => g !== gid);
      }
      estado.modal.sujo = true;
      render();
      return;
    }

    const chkTroca = ev.target.closest('[data-draft-trocar-senha]');
    if (chkTroca && estado.modal?.tipo === 'usuario') {
      estado.modal.draft.deveTrocarSenha = chkTroca.checked;
      estado.modal.sujo = true;
      render();
      return;
    }

    const selPastaGrupo = ev.target.closest('[data-pasta-grupo]');
    if (selPastaGrupo && estado.modal?.tipo === 'pasta') {
      estado.modal.draft.grupoAlvo = selPastaGrupo.value;
      estado.modal.sujo = true;
      render();
      return;
    }

    const radShare = ev.target.closest('[data-pasta-share]');
    if (radShare && estado.modal?.tipo === 'pasta') {
      estado.modal.draft.permShare = radShare.dataset.pastaShare;
      estado.modal.sujo = true;
      render();
      return;
    }

    const radNtfs = ev.target.closest('[data-pasta-ntfs]');
    if (radNtfs && estado.modal?.tipo === 'pasta') {
      estado.modal.draft.permNtfs = radNtfs.dataset.pastaNtfs;
      estado.modal.sujo = true;
      render();
    }
  });

  host.addEventListener('submit', (ev) => {
    const form = ev.target.closest('[data-mmc-form]');
    if (!form) return;
    ev.preventDefault();
    const tipo = form.dataset.mmcForm;

    if (tipo === 'usuario') {
      const nomeInformado = String(form.querySelector('input[name="nome"]')?.value || '').trim();
      const login = normalizarLogin(form.querySelector('input[name="login"]')?.value);
      const descInformada = String(form.querySelector('input[name="desc"]')?.value || '').trim();
      const ou = form.querySelector('select[name="ou"]')?.value || OUS_INICIAIS[0];

      if (!login || login.length < 3) {
        estado.modal.aviso = 'Digite um login com pelo menos 3 caracteres (ex.: lucas.souza).';
        render();
        return;
      }
      if (estado.usuarios.some((u) => u.login === login)) {
        estado.modal.aviso = `O usuário "${login}" já existe no domínio.`;
        render();
        return;
      }

      estado.usuarios.push({
        login,
        nome: nomeInformado || formatarNomeExibicao(login),
        ou,
        desc: descInformada || `Colaborador (${ou})`,
        grupos: ['Domain Users'],
        ativa: true,
        deveTrocarSenha: false,
      });
      estado.usuarioSelecionado = login;
      estado.modal = null;
      navegarPara(ou);
      estado.statusMsg = `Usuário empresa\\${login} criado na OU ${ou}.`;
      render();
      return;
    }

    if (tipo === 'grupo') {
      const rawNome = normalizarIdentificador(form.querySelector('input[name="nome"]')?.value);
      const desc = String(form.querySelector('input[name="desc"]')?.value || '').trim();
      if (!rawNome || rawNome.length < 3) {
        estado.modal.aviso = 'Digite um nome de grupo com pelo menos 3 caracteres (ex.: GRP_Diretoria).';
        render();
        return;
      }
      if (estado.grupos.some((g) => g.id.toLowerCase() === rawNome.toLowerCase())) {
        estado.modal.aviso = `O grupo "${rawNome}" já existe na OU Grupos.`;
        render();
        return;
      }

      estado.grupos.push({
        id: rawNome,
        rotulo: rawNome,
        desc: desc || 'Grupo de segurança criado no console',
      });
      estado.modal = null;
      navegarPara('Grupos');
      estado.statusMsg = `Grupo ${rawNome} criado na OU Grupos.`;
      render();
      return;
    }

    if (tipo === 'computador') {
      const rawNome = normalizarIdentificador(form.querySelector('input[name="nome"]')?.value).toUpperCase();
      const desc = String(form.querySelector('input[name="desc"]')?.value || '').trim();
      if (!rawNome || rawNome.length < 3) {
        estado.modal.aviso = 'Digite um nome de computador válido (ex.: RH-PC04).';
        render();
        return;
      }
      if (estado.computadores.some((c) => c.nome.toUpperCase() === rawNome)) {
        estado.modal.aviso = `O computador "${rawNome}" já está cadastrado em Computers.`;
        render();
        return;
      }

      estado.computadores.push({
        nome: rawNome,
        desc: desc || 'Estação Windows ingressada no domínio',
      });
      estado.modal = null;
      navegarPara('Computers');
      estado.statusMsg = `Computador ${rawNome} cadastrado em Computers.`;
      render();
    }
  });

  render();
}
