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

const COMPUTADORES_INICIAIS = [
  { nome: 'FIN-PC07', desc: 'Estação Windows 11 (Financeiro)' },
  { nome: 'REC-PC02', desc: 'Estação Windows 11 (Recepção)' },
  { nome: 'COM-PC11', desc: 'Estação Windows 11 (Comercial)' },
];

const SERVIDORES_INICIAIS = [
  { nome: 'SRV-ARQ01', desc: 'Servidor de Arquivos (\\\\SRV-ARQ01\\Financeiro)' },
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

function clonarUsuariosIniciais() {
  return USUARIOS_INICIAIS.map((u) => ({
    ...u,
    desc: CARGOS_PADRAO[u.login] || `Usuário da OU ${u.ou}`,
    grupos: [...u.grupos],
  }));
}

function clonarGruposIniciais() {
  return GRUPOS_PADRAO.map((g) => ({ ...g }));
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
    return { classe: 'verde', rotulo: 'Leitura e Gravação' };
  }
  if (res.podeLer) {
    return { classe: 'amarelo', rotulo: 'Somente Leitura' };
  }
  return { classe: 'vermelho', rotulo: 'Acesso Negado' };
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
    noSelecionado: 'empresa.local',
    historico: [],
    raizAberta: true,
    dominioAberto: true,
    painelAtivo: null, // 'novo-usuario' | 'novo-grupo' | 'novo-computador' | 'localizar' | null
    termoBusca: '',
    statusMsg: 'Pronto. Clique em qualquer contêiner ou OU para explorar o domínio.',
    avisoForm: '',
    avisoTipo: '',
    permShare: 'Controle Total',
    permNtfs: 'Modificar',
    menuAjuda: false,
  };

  function usuarioAtual() {
    return (
      estado.usuarios.find((u) => u.login === estado.usuarioSelecionado) ||
      estado.usuarios[0]
    );
  }

  function navegarPara(noId, registrarHistorico = true) {
    if (registrarHistorico && estado.noSelecionado && estado.noSelecionado !== noId) {
      estado.historico.push(estado.noSelecionado);
      if (estado.historico.length > 20) estado.historico.shift();
    }
    estado.noSelecionado = noId;
    estado.termoBusca = '';
    if (estado.painelAtivo === 'localizar') {
      estado.painelAtivo = null;
    }
    estado.statusMsg = `Exibindo: ${rotuloNo(noId)}`;
  }

  function rotuloNo(noId) {
    if (noId === '__raiz__') return 'Usuários e Computadores do Active Directory';
    if (noId === '__consultas__') return 'Consultas salvas';
    return noId;
  }

  function obterLinhasTabela() {
    const busca = estado.termoBusca.trim().toLowerCase();
    if (busca) {
      const linhas = [];
      for (const u of estado.usuarios) {
        const texto = `${u.login} ${u.nome} ${u.ou} ${u.desc}`.toLowerCase();
        if (texto.includes(busca)) {
          linhas.push({
            id: `user:${u.login}`,
            nome: u.login,
            tipo: 'Usuário',
            desc: `${u.nome} (${u.desc} - OU ${u.ou})`,
            icone: 'usuario',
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
            tipo: 'Computador',
            desc: s.desc,
            icone: 'servidor',
            acao: 'abrir-no',
            valor: s.nome === 'DC-01' ? 'Domain Controllers' : 'Servidores',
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
        tipo: 'Computador',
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
        tipo: 'Computador',
        desc: s.desc,
        icone: 'servidor',
        acao: 'info',
        valor: `${s.nome}: ${s.desc}`,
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
          desc: `${g.desc} (${membros.length})`,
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
          desc: `${u.desc || u.nome} (${u.grupos.length} ${u.grupos.length === 1 ? 'grupo' : 'grupos'})`,
          icone: 'usuario',
          acao: 'selecionar-usuario',
          valor: u.login,
          selecionado: u.login === estado.usuarioSelecionado,
        }));
    }

    return [];
  }

  function renderPainelToolbar() {
    if (!estado.painelAtivo) return '';

    if (estado.painelAtivo === 'localizar') {
      return `
        <div class="mmc-drawer" role="region" aria-label="Localizar objetos no domínio">
          <div class="mmc-drawer-linha">
            <span class="mmc-drawer-tit">Localizar em empresa.local:</span>
            <input
              type="search"
              class="mmc-input"
              data-mmc-busca
              value="${esc(estado.termoBusca)}"
              placeholder="Digite login, grupo ou computador (ex.: carla, GRP, FIN-PC07)"
              aria-label="Pesquisar no domínio"
            >
            <button type="button" class="mmc-btn-sec" data-mmc-fechar-drawer>Fechar</button>
          </div>
        </div>
      `;
    }

    if (estado.painelAtivo === 'novo-usuario') {
      const ouPadrao = OUS_INICIAIS.includes(estado.noSelecionado)
        ? estado.noSelecionado
        : OUS_INICIAIS[0];
      const opcoesOu = OUS_INICIAIS.map(
        (ou) => `<option value="${esc(ou)}" ${ou === ouPadrao ? 'selected' : ''}>${esc(ou)}</option>`
      ).join('');
      return `
        <form class="mmc-drawer" data-mmc-form="usuario">
          <div class="mmc-drawer-cab">
            <strong>Novo Objeto: Usuário</strong>
            <button type="button" class="mmc-btn-x" data-mmc-fechar-drawer aria-label="Fechar formulário">×</button>
          </div>
          <div class="mmc-drawer-grid">
            <label>
              <span>Login (ex.: lucas.souza)</span>
              <input type="text" name="login" class="mmc-input" placeholder="lucas.souza" autocomplete="off" required>
            </label>
            <label>
              <span>Descrição / Cargo</span>
              <input type="text" name="desc" class="mmc-input" placeholder="Analista Júnior" autocomplete="off">
            </label>
            <label>
              <span>OU de destino</span>
              <select name="ou" class="mmc-input">${opcoesOu}</select>
            </label>
          </div>
          <div class="mmc-drawer-rod">
            <button type="submit" class="mmc-btn-pri">Criar usuário</button>
            <button type="button" class="mmc-btn-sec" data-mmc-fechar-drawer>Cancelar</button>
            <span class="mmc-form-msg ${esc(estado.avisoTipo)}" role="status">${esc(estado.avisoForm)}</span>
          </div>
        </form>
      `;
    }

    if (estado.painelAtivo === 'novo-grupo') {
      return `
        <form class="mmc-drawer" data-mmc-form="grupo">
          <div class="mmc-drawer-cab">
            <strong>Novo Objeto: Grupo de Segurança (OU Grupos)</strong>
            <button type="button" class="mmc-btn-x" data-mmc-fechar-drawer aria-label="Fechar formulário">×</button>
          </div>
          <div class="mmc-drawer-grid mmc-drawer-grid-2">
            <label>
              <span>Nome do grupo (ex.: GRP_Diretoria)</span>
              <input type="text" name="nome" class="mmc-input" placeholder="GRP_Diretoria" autocomplete="off" required>
            </label>
            <label>
              <span>Descrição</span>
              <input type="text" name="desc" class="mmc-input" placeholder="Acesso à pasta da Diretoria" autocomplete="off">
            </label>
          </div>
          <div class="mmc-drawer-rod">
            <button type="submit" class="mmc-btn-pri">Criar grupo</button>
            <button type="button" class="mmc-btn-sec" data-mmc-fechar-drawer>Cancelar</button>
            <span class="mmc-form-msg ${esc(estado.avisoTipo)}" role="status">${esc(estado.avisoForm)}</span>
          </div>
        </form>
      `;
    }

    if (estado.painelAtivo === 'novo-computador') {
      return `
        <form class="mmc-drawer" data-mmc-form="computador">
          <div class="mmc-drawer-cab">
            <strong>Novo Objeto: Computador (Contêiner Computers)</strong>
            <button type="button" class="mmc-btn-x" data-mmc-fechar-drawer aria-label="Fechar formulário">×</button>
          </div>
          <div class="mmc-drawer-grid mmc-drawer-grid-2">
            <label>
              <span>Nome do computador (ex.: RH-PC04)</span>
              <input type="text" name="nome" class="mmc-input" placeholder="RH-PC04" autocomplete="off" required>
            </label>
            <label>
              <span>Descrição</span>
              <input type="text" name="desc" class="mmc-input" placeholder="Estação Windows 11 (RH)" autocomplete="off">
            </label>
          </div>
          <div class="mmc-drawer-rod">
            <button type="submit" class="mmc-btn-pri">Cadastrar computador</button>
            <button type="button" class="mmc-btn-sec" data-mmc-fechar-drawer>Cancelar</button>
            <span class="mmc-form-msg ${esc(estado.avisoTipo)}" role="status">${esc(estado.avisoForm)}</span>
          </div>
        </form>
      `;
    }

    return '';
  }

  function renderPills(tipo, valorAtual) {
    return NIVEIS.map(
      (nivel) => `
        <button
          type="button"
          class="ad-pill"
          data-perm-tipo="${esc(tipo)}"
          data-nivel="${esc(nivel)}"
          aria-pressed="${valorAtual === nivel ? 'true' : 'false'}"
        >${esc(nivel)}</button>
      `
    ).join('');
  }

  function render() {
    const user = usuarioAtual();
    const res = calcularAcessoEfetivo({
      usuario: user.login,
      gruposUsuario: user.grupos,
      pasta: PASTA_PADRAO,
      permShare: estado.permShare,
      permNtfs: estado.permNtfs,
      grupoAlvo: GRUPO_PASTA_PADRAO,
    });
    const badge = badgeDoResultado(res);
    const temGrupoFin = user.grupos.includes(GRUPO_PASTA_PADRAO);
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
            class="mmc-row ${l.selecionado ? 'selecionada' : ''}"
            data-row-acao="${esc(l.acao)}"
            data-row-valor="${esc(l.valor)}"
            tabindex="0"
          >
            <td class="mmc-col-nome">
              <span class="mmc-cell-nome">
                ${svgIcone(l.icone)}
                <span>${esc(l.nome)}</span>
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
          `<option value="${esc(u.login)}" ${u.login === user.login ? 'selected' : ''}>empresa\\${esc(u.login)} (OU ${esc(u.ou)})</option>`
      )
      .join('');

    const gruposHtml = estado.grupos
      .map((g) => {
        const marcado = user.grupos.includes(g.id);
        return `
          <label class="ad-grupo-item">
            <input
              type="checkbox"
              data-toggle-grupo="${esc(g.id)}"
              ${marcado ? 'checked' : ''}
            >
            ${svgIcone('grupo')}
            <span class="ad-grupo-txt">
              <b>${esc(g.rotulo)}</b>
              <small>${esc(g.desc)}</small>
            </span>
          </label>
        `;
      })
      .join('');

    const ajudaBar = estado.menuAjuda
      ? `<div class="mmc-ajuda-bar">
          <span>Dica MMC: clique em <b>empresa.local</b> para ver contêineres e OUs, clique em uma OU (como <b>Financeiro</b>) para listar usuários e clique em um usuário para editar <b>Membro de</b> e testar o acesso em <code>${esc(PASTA_PADRAO)}</code>.</span>
          <button type="button" class="mmc-btn-x" data-mmc-fechar-ajuda aria-label="Fechar dica">×</button>
        </div>`
      : '';

    host.innerHTML = `
      <div class="ad-sim">
        <div class="mmc-janela" role="application" aria-label="Console Usuários e Computadores do Active Directory">
          <div class="mmc-titlebar">
            <div class="mmc-title-esq">
              ${svgIcone('aduc')}
              <span class="mmc-title-txt">Usuários e Computadores do Active Directory</span>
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
              class="mmc-tb-btn ${estado.painelAtivo === 'novo-usuario' ? 'ativo' : ''}"
              data-mmc-tool="novo-usuario"
              title="Criar novo usuário em uma OU"
            >
              <span class="mmc-tb-ico" aria-hidden="true">+👤</span>
              <span>Novo Usuário</span>
            </button>
            <button
              type="button"
              class="mmc-tb-btn ${estado.painelAtivo === 'novo-grupo' ? 'ativo' : ''}"
              data-mmc-tool="novo-grupo"
              title="Criar novo grupo de segurança"
            >
              <span class="mmc-tb-ico" aria-hidden="true">+👥</span>
              <span>Novo Grupo</span>
            </button>
            <button
              type="button"
              class="mmc-tb-btn ${estado.painelAtivo === 'novo-computador' ? 'ativo' : ''}"
              data-mmc-tool="novo-computador"
              title="Cadastrar novo computador em Computers"
            >
              <span class="mmc-tb-ico" aria-hidden="true">+💻</span>
              <span>Novo Computador</span>
            </button>
            <button
              type="button"
              class="mmc-tb-btn ${estado.painelAtivo === 'localizar' ? 'ativo' : ''}"
              data-mmc-tool="localizar"
              title="Localizar objetos no domínio"
            >
              <span class="mmc-tb-ico" aria-hidden="true">🔍</span>
              <span>Localizar</span>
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
          ${renderPainelToolbar()}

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
                      <span class="mmc-tree-lbl">Usuários e Computadores do Active Directory</span>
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
                <span class="mmc-lista-cont">${linhas.length} ${linhas.length === 1 ? 'objeto' : 'objetos'}</span>
              </div>
              <div class="mmc-tabela-wrap">
                <table class="mmc-tabela">
                  <thead>
                    <tr>
                      <th scope="col">Nome</th>
                      <th scope="col">Tipo</th>
                      <th scope="col">Descrição</th>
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

        <div class="ad-inferior">
          <div class="ad-prop-card">
            <div class="ad-prop-cab">
              <div class="ad-prop-tit">
                ${svgIcone('usuario')}
                <div>
                  <p class="ad-sec-tit">Propriedades do Usuário (aba Membro de)</p>
                  <strong class="ad-prop-nome">${esc(user.nome)}</strong>
                </div>
              </div>
              <label class="ad-user-picker">
                <span>Usuário em teste:</span>
                <select data-select-user-combo aria-label="Selecionar usuário em teste">
                  ${opcoesUsuarios}
                </select>
              </label>
            </div>
            <p class="ad-prop-meta">
              Conta: <code>empresa\\${esc(user.login)}</code> | OU: <b>${esc(user.ou)}</b> | Cargo: ${esc(user.desc || 'Colaborador')}
            </p>
            <div class="ad-grupo-lista">${gruposHtml}</div>
          </div>

          <div class="ad-perm-card">
            <div class="ad-pasta-cab">
              <div>
                <p class="ad-sec-tit">Testador de Acesso Efetivo (SMB x NTFS)</p>
                <span class="ad-pasta-caminho">${esc(PASTA_PADRAO)}</span>
              </div>
              <span class="ad-pasta-alvo">Grupo da pasta: ${esc(GRUPO_PASTA_PADRAO)}</span>
            </div>

            <div class="ad-tranca">
              <div class="ad-tranca-cab">
                <strong>Tranca 1: Compartilhamento (SMB)</strong>
                <span>Porta de entrada pela rede para ${esc(GRUPO_PASTA_PADRAO)}</span>
              </div>
              <div class="ad-pills" role="group" aria-label="Permissão de Compartilhamento SMB">
                ${renderPills('share', estado.permShare)}
              </div>
            </div>

            <div class="ad-tranca">
              <div class="ad-tranca-cab">
                <strong>Tranca 2: Segurança (NTFS)</strong>
                <span>Cadeado dos arquivos no disco para ${esc(GRUPO_PASTA_PADRAO)}</span>
              </div>
              <div class="ad-pills" role="group" aria-label="Permissão NTFS">
                ${renderPills('ntfs', estado.permNtfs)}
              </div>
            </div>

            <div class="ad-presets">
              <span class="ad-presets-tit">Testar cenários:</span>
              <button type="button" class="ad-preset-btn" data-preset="boa-pratica">Boa prática</button>
              <button type="button" class="ad-preset-btn" data-preset="pegadinha">Pegadinha clássica</button>
              <button type="button" class="ad-preset-btn" data-preset="deny">Regra de Negar (Deny)</button>
            </div>

            <div class="ad-resultado ${esc(badge.classe)}" aria-live="polite">
              <div class="ad-res-topo">
                <span class="ad-res-label">Acesso efetivo ao vivo</span>
                <span class="ad-badge ${esc(badge.classe)}">${esc(badge.rotulo)}</span>
              </div>
              <p class="ad-res-sub">empresa\\${esc(user.login)} em ${esc(PASTA_PADRAO)}: ${esc(res.acesso)}</p>
              <p class="ad-res-motivo">${esc(res.motivo)}</p>
              <div class="ad-res-trancas">
                <div class="ad-mini-card">
                  <span>Está em ${esc(GRUPO_PASTA_PADRAO)}?</span>
                  <strong>${temGrupoFin ? 'Sim' : 'Não'}</strong>
                </div>
                <div class="ad-mini-card">
                  <span>Share (SMB)</span>
                  <strong>${esc(estado.permShare)}</strong>
                </div>
                <div class="ad-mini-card">
                  <span>NTFS (Segurança)</span>
                  <strong>${esc(estado.permNtfs)}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function ativarLinha(tr) {
    const acao = tr.dataset.rowAcao;
    const valor = tr.dataset.rowValor;
    if (acao === 'abrir-no') {
      navegarPara(valor);
      render();
      return;
    }
    if (acao === 'selecionar-usuario') {
      estado.usuarioSelecionado = valor;
      estado.statusMsg = `Propriedades abertas para empresa\\${valor}.`;
      render();
      return;
    }
    if (acao === 'executar-consulta') {
      if (valor === 'financeiro') {
        estado.termoBusca = '';
        navegarPara('Financeiro');
        estado.statusMsg = 'Consulta executada: exibindo usuários do setor Financeiro.';
      } else if (valor === 'computers') {
        estado.termoBusca = '';
        navegarPara('Computers');
        estado.statusMsg = 'Consulta executada: exibindo estações de trabalho em Computers.';
      }
      render();
      return;
    }
    if (acao === 'info') {
      estado.statusMsg = valor;
      render();
    }
  }

  host.addEventListener('click', (ev) => {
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
      ativarLinha(tr);
      return;
    }

    const btnTool = ev.target.closest('[data-mmc-tool]');
    if (btnTool) {
      const tool = btnTool.dataset.mmcTool;
      estado.avisoForm = '';
      estado.avisoTipo = '';
      if (tool === 'voltar') {
        const anterior = estado.historico.pop();
        if (anterior) {
          navegarPara(anterior, false);
        }
      } else if (tool === 'atualizar') {
        estado.statusMsg = `Exibição atualizada (${rotuloNo(estado.noSelecionado)}).`;
      } else if (
        tool === 'novo-usuario' ||
        tool === 'novo-grupo' ||
        tool === 'novo-computador' ||
        tool === 'localizar'
      ) {
        estado.painelAtivo = estado.painelAtivo === tool ? null : tool;
        if (tool !== 'localizar') {
          estado.termoBusca = '';
        }
      }
      render();
      if (estado.painelAtivo === 'localizar') {
        host.querySelector('[data-mmc-busca]')?.focus();
      } else if (estado.painelAtivo) {
        host.querySelector('.mmc-drawer input')?.focus();
      }
      return;
    }

    const btnMenu = ev.target.closest('[data-mmc-menu]');
    if (btnMenu) {
      const m = btnMenu.dataset.mmcMenu;
      if (m === 'acao') {
        estado.painelAtivo = 'novo-usuario';
        estado.statusMsg = 'Menu Ação: criar novo objeto no Active Directory.';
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

    if (ev.target.closest('[data-mmc-fechar-drawer]')) {
      estado.painelAtivo = null;
      estado.termoBusca = '';
      estado.avisoForm = '';
      estado.avisoTipo = '';
      render();
      return;
    }

    if (ev.target.closest('[data-mmc-fechar-ajuda]')) {
      estado.menuAjuda = false;
      render();
      return;
    }

    const btnPerm = ev.target.closest('[data-perm-tipo]');
    if (btnPerm) {
      const { permTipo, nivel } = btnPerm.dataset;
      if (permTipo === 'share') estado.permShare = nivel;
      if (permTipo === 'ntfs') estado.permNtfs = nivel;
      render();
      return;
    }

    const btnPreset = ev.target.closest('[data-preset]');
    if (btnPreset) {
      const p = btnPreset.dataset.preset;
      if (p === 'boa-pratica') {
        estado.permShare = 'Controle Total';
        estado.permNtfs = 'Modificar';
      } else if (p === 'pegadinha') {
        estado.permShare = 'Leitura';
        estado.permNtfs = 'Controle Total';
      } else if (p === 'deny') {
        estado.permShare = 'Controle Total';
        estado.permNtfs = 'Negar';
      }
      render();
      return;
    }

    if (ev.target.closest('[data-ad-reset]')) {
      estado.usuarios = clonarUsuariosIniciais();
      estado.grupos = clonarGruposIniciais();
      estado.computadores = clonarComputadoresIniciais();
      estado.usuarioSelecionado = 'carla.mendes';
      estado.noSelecionado = 'empresa.local';
      estado.historico = [];
      estado.raizAberta = true;
      estado.dominioAberto = true;
      estado.painelAtivo = null;
      estado.termoBusca = '';
      estado.permShare = 'Controle Total';
      estado.permNtfs = 'Modificar';
      estado.avisoForm = '';
      estado.avisoTipo = '';
      estado.menuAjuda = false;
      estado.statusMsg = 'Simulador restaurado para o estado padrão.';
      render();
    }
  });

  host.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      const tr = ev.target.closest('tr[data-row-acao]');
      if (tr) {
        ev.preventDefault();
        ativarLinha(tr);
      }
    }
  });

  host.addEventListener('input', (ev) => {
    const campoBusca = ev.target.closest('[data-mmc-busca]');
    if (!campoBusca) return;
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
  });

  host.addEventListener('change', (ev) => {
    const comboUser = ev.target.closest('[data-select-user-combo]');
    if (comboUser) {
      estado.usuarioSelecionado = comboUser.value;
      estado.statusMsg = `Usuário em teste alterado para empresa\\${comboUser.value}.`;
      render();
      return;
    }

    const chk = ev.target.closest('[data-toggle-grupo]');
    if (!chk) return;
    const grupoId = chk.dataset.toggleGrupo;
    const user = usuarioAtual();
    if (!user) return;
    if (chk.checked) {
      if (!user.grupos.includes(grupoId)) user.grupos.push(grupoId);
      estado.statusMsg = `${user.login} adicionado ao grupo ${grupoId}.`;
    } else {
      user.grupos = user.grupos.filter((g) => g !== grupoId);
      estado.statusMsg = `${user.login} removido do grupo ${grupoId}.`;
    }
    render();
  });

  host.addEventListener('submit', (ev) => {
    const form = ev.target.closest('[data-mmc-form]');
    if (!form) return;
    ev.preventDefault();
    const tipo = form.dataset.mmcForm;

    if (tipo === 'usuario') {
      const login = normalizarLogin(form.querySelector('input[name="login"]')?.value);
      const descInformada = String(form.querySelector('input[name="desc"]')?.value || '').trim();
      const ou = form.querySelector('select[name="ou"]')?.value || OUS_INICIAIS[0];

      if (!login || login.length < 3) {
        estado.avisoForm = 'Digite um login com pelo menos 3 caracteres (ex.: lucas.souza).';
        estado.avisoTipo = '';
        render();
        return;
      }
      if (estado.usuarios.some((u) => u.login === login)) {
        estado.avisoForm = `O usuário "${login}" já existe no domínio.`;
        estado.avisoTipo = '';
        render();
        return;
      }

      estado.usuarios.push({
        login,
        nome: formatarNomeExibicao(login),
        ou,
        desc: descInformada || `Colaborador (${ou})`,
        grupos: ['GRP_Todos'],
      });
      estado.usuarioSelecionado = login;
      estado.painelAtivo = null;
      estado.avisoForm = '';
      estado.avisoTipo = '';
      navegarPara(ou);
      estado.statusMsg = `Usuário ${login} criado na OU ${ou}.`;
      render();
      return;
    }

    if (tipo === 'grupo') {
      const rawNome = normalizarIdentificador(form.querySelector('input[name="nome"]')?.value);
      const desc = String(form.querySelector('input[name="desc"]')?.value || '').trim();
      if (!rawNome || rawNome.length < 3) {
        estado.avisoForm = 'Digite um nome de grupo com pelo menos 3 caracteres (ex.: GRP_Diretoria).';
        estado.avisoTipo = '';
        render();
        return;
      }
      if (estado.grupos.some((g) => g.id.toLowerCase() === rawNome.toLowerCase())) {
        estado.avisoForm = `O grupo "${rawNome}" já existe na OU Grupos.`;
        estado.avisoTipo = '';
        render();
        return;
      }

      estado.grupos.push({
        id: rawNome,
        rotulo: rawNome,
        desc: desc || 'Grupo de segurança criado no console',
      });
      estado.painelAtivo = null;
      estado.avisoForm = '';
      estado.avisoTipo = '';
      navegarPara('Grupos');
      estado.statusMsg = `Grupo ${rawNome} criado na OU Grupos.`;
      render();
      return;
    }

    if (tipo === 'computador') {
      const rawNome = normalizarIdentificador(form.querySelector('input[name="nome"]')?.value).toUpperCase();
      const desc = String(form.querySelector('input[name="desc"]')?.value || '').trim();
      if (!rawNome || rawNome.length < 3) {
        estado.avisoForm = 'Digite um nome de computador válido (ex.: RH-PC04).';
        estado.avisoTipo = '';
        render();
        return;
      }
      if (estado.computadores.some((c) => c.nome.toUpperCase() === rawNome)) {
        estado.avisoForm = `O computador "${rawNome}" já está cadastrado em Computers.`;
        estado.avisoTipo = '';
        render();
        return;
      }

      estado.computadores.push({
        nome: rawNome,
        desc: desc || 'Estação Windows ingressada no domínio',
      });
      estado.painelAtivo = null;
      estado.avisoForm = '';
      estado.avisoTipo = '';
      navegarPara('Computers');
      estado.statusMsg = `Computador ${rawNome} cadastrado em Computers.`;
      render();
    }
  });

  render();
}
