import './pratica.css';
import { CASOS, AREAS } from './praticaData.js';

const CHAVE_STORAGE = 'bancada-pratica';

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

function lerResolvidos() {
  try {
    const bruto = localStorage.getItem(CHAVE_STORAGE);
    if (!bruto) return new Set();
    const arr = JSON.parse(bruto);
    if (!Array.isArray(arr)) return new Set();
    const validos = new Set(CASOS.map((c) => c.id));
    return new Set(arr.filter((id) => validos.has(id)));
  } catch {
    return new Set();
  }
}

function salvarResolvidos(conjunto) {
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify([...conjunto]));
  } catch {
    // storage indisponivel
  }
}

function rotuloTipo(tipo) {
  if (tipo === 'cmd') return 'Comando';
  if (tipo === 'medida') return 'Medida';
  if (tipo === 'painel') return 'Painel';
  return 'Visual';
}

function iniciais(nomeCompleto) {
  const limpo = String(nomeCompleto || '').split('(')[0].trim();
  const partes = limpo.split(/\s+/).filter(Boolean);
  if (!partes.length) return 'US';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

function extrairSetor(requerente, fallback) {
  const m = String(requerente || '').match(/\(([^)]+)\)/);
  return m ? m[1].trim() : fallback || 'Escritório';
}

function parseEquipamento(texto) {
  const partes = String(texto || '')
    .split('·')
    .map((p) => p.trim())
    .filter(Boolean);
  return {
    patrimonio: partes[0] || 'PAT-0000',
    hostname: partes[1] || partes[0] || 'Estação',
    endereco: partes[2] || 'Rede local'
  };
}

function classeUrgencia(urgencia) {
  if (urgencia === 'Alta') return 'urg-alta';
  if (urgencia === 'Média') return 'urg-media';
  return 'urg-baixa';
}

function anydeskIdParaCaso(caso, idx) {
  const base = 482000000 + (idx + 1) * 319107;
  const s = String(base).slice(0, 9);
  return `${s.slice(0, 3)} ${s.slice(3, 6)} ${s.slice(6, 9)}`;
}

function latenciaParaCaso(idx) {
  const valores = [14, 19, 18, 12, 22, 16, 15];
  return valores[idx % valores.length];
}

function horaRelogioRemoto(abertura) {
  const m = String(abertura || '').match(/(\d{2}):(\d{2})/);
  if (!m) return '09:12';
  const h = Number(m[1]);
  const min = Number(m[2]) + 7;
  const hh = String((h + Math.floor(min / 60)) % 24).padStart(2, '0');
  const mm = String(min % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function iconeSVG(nome, classe = 'glpi-ico') {
  if (nome === 'home') {
    return `<svg class="${classe}" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 9.5L10 3.5l7 6V17a1 1 0 01-1 1h-4v-5H8v5H4a1 1 0 01-1-1V9.5z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  }
  if (nome === 'ticket') {
    return `<svg class="${classe}" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 014.5 5h11A1.5 1.5 0 0117 6.5V8a2 2 0 000 4v1.5a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 013 13.5V12a2 2 0 000-4V6.5z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 5v10" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 2"/></svg>`;
  }
  if (nome === 'ativos') {
    return `<svg class="${classe}" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2.5" y="3" width="15" height="10" rx="1.8" stroke="currentColor" stroke-width="1.6"/><path d="M7 16.5h6M10 13v3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="14.5" cy="10.2" r="1" fill="currentColor"/></svg>`;
  }
  if (nome === 'clock') {
    return `<svg class="${classe}" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.4"/><path d="M8 4.8V8l2.2 1.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  if (nome === 'user') {
    return `<svg class="${classe}" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="5.5" r="2.5" stroke="currentColor" stroke-width="1.4"/><path d="M3.2 13.2c.8-2.2 2.4-3.2 4.8-3.2s4 .9 4.8 3.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  }
  if (nome === 'mail') {
    return `<svg class="${classe}" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="2" y="3.5" width="12" height="9" rx="1.4" stroke="currentColor" stroke-width="1.3"/><path d="M2.5 4.5L8 8.8l5.5-4.3" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  }
  if (nome === 'chat') {
    return `<svg class="${classe}" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 4.5h12a1.5 1.5 0 011.5 1.5v7a1.5 1.5 0 01-1.5 1.5H8.5L4.5 17v-2.5H4A1.5 1.5 0 012.5 13V6A1.5 1.5 0 014 4.5z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
  }
  if (nome === 'monitor') {
    return `<svg class="${classe}" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2" y="3" width="16" height="11" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M7 17h6M10 14v3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
  }
  if (nome === 'cmd') {
    return `<svg class="${classe}" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2" y="3" width="16" height="14" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M5.5 8l2.5 2-2.5 2M10 12h4.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  if (nome === 'rede') {
    return `<svg class="${classe}" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="4.5" r="2.2" stroke="currentColor" stroke-width="1.6"/><circle cx="4.5" cy="15.5" r="2.2" stroke="currentColor" stroke-width="1.6"/><circle cx="15.5" cy="15.5" r="2.2" stroke="currentColor" stroke-width="1.6"/><path d="M10 6.7v3.3m0 0l-4.2 3.7M10 10l4.2 3.7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  }
  if (nome === 'impressora') {
    return `<svg class="${classe}" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M6 7V3.5h8V7M5 14H3.5A1.5 1.5 0 012 12.5v-4A1.5 1.5 0 013.5 7h13A1.5 1.5 0 0118 8.5v4a1.5 1.5 0 01-1.5 1.5H15" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><rect x="5.5" y="11" width="9" height="6" rx="1" stroke="currentColor" stroke-width="1.6"/></svg>`;
  }
  if (nome === 'offline') {
    return `<svg class="${classe}" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.7"/><path d="M5 15L15 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
  }
  if (nome === 'wifi') {
    return `<svg class="${classe}" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M2.5 7.2a9.5 9.5 0 0113 0M5 10a6 6 0 018 0M7.6 12.8a2.3 2.3 0 012.8 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="9" cy="14.7" r="1" fill="currentColor"/></svg>`;
  }
  if (nome === 'som') {
    return `<svg class="${classe}" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M3 7.2h2.8L9.5 4v10l-3.7-3.2H3V7.2z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M12.2 6.8a3.2 3.2 0 010 4.4M14.2 5a5.8 5.8 0 010 8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  }
  if (nome === 'win') {
    return `<svg class="${classe}" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2.5" y="2.5" width="6.8" height="6.8" rx="1" fill="#4cc2ff"/><rect x="10.7" y="2.5" width="6.8" height="6.8" rx="1" fill="#4cc2ff"/><rect x="2.5" y="10.7" width="6.8" height="6.8" rx="1" fill="#2899f5"/><rect x="10.7" y="10.7" width="6.8" height="6.8" rx="1" fill="#2899f5"/></svg>`;
  }
  return `<svg class="${classe}" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2.5" y="3" width="15" height="14" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M2.5 7h15M6 10.5h8M6 13.5h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
}

function iconeDesktopSVG(tipo) {
  if (tipo === 'cmd') {
    return `<svg class="rdp-desk-svg" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect x="4" y="6" width="32" height="28" rx="4" fill="#14181f" stroke="#5b6678" stroke-width="1.6"/>
      <rect x="4" y="6" width="32" height="7" rx="4" fill="#2b3342"/>
      <path d="M10 19l5 4-5 4" stroke="#5be38b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M18 27h9" stroke="#e2e8f0" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`;
  }
  if (tipo === 'impressora') {
    return `<svg class="rdp-desk-svg" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect x="11" y="6" width="18" height="9" rx="1.5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>
      <rect x="5" y="14" width="30" height="14" rx="3" fill="#3b82f6" stroke="#1d4ed8" stroke-width="1.5"/>
      <rect x="11" y="23" width="18" height="11" rx="1.5" fill="#ffffff" stroke="#64748b" stroke-width="1.5"/>
      <path d="M14 27h12M14 30.5h8" stroke="#64748b" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="30" cy="19" r="1.7" fill="#86efac"/>
    </svg>`;
  }
  if (tipo === 'rede') {
    return `<svg class="rdp-desk-svg" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect x="5" y="6" width="30" height="28" rx="6" fill="#0ea5e9" stroke="#0369a1" stroke-width="1.5"/>
      <circle cx="20" cy="14" r="3.2" fill="#fff"/>
      <circle cx="12.5" cy="26.5" r="3.2" fill="#fff"/>
      <circle cx="27.5" cy="26.5" r="3.2" fill="#fff"/>
      <path d="M20 17.2v3.6m0 0l-6 4.2M20 20.8l6 4.2" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }
  return `<svg class="rdp-desk-svg" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <rect x="4" y="6" width="32" height="28" rx="4" fill="#f8fafc" stroke="#475569" stroke-width="1.5"/>
    <path d="M4 13h32" stroke="#cbd5e1" stroke-width="1.5"/>
    <circle cx="9" cy="9.5" r="1.4" fill="#ef4444"/>
    <circle cx="13.5" cy="9.5" r="1.4" fill="#f59e0b"/>
    <circle cx="18" cy="9.5" r="1.4" fill="#22c55e"/>
    <rect x="9" y="17" width="10" height="6" rx="1.5" fill="#3b82f6"/>
    <rect x="22" y="17" width="9" height="6" rx="1.5" fill="#cbd5e1"/>
    <rect x="9" y="26" width="22" height="3.5" rx="1.5" fill="#94a3b8"/>
  </svg>`;
}

function extrairUrlPainel(telaTitulo) {
  const m = String(telaTitulo || '').match(/https?:\/\/[^\s]+/i);
  if (m) return m[0];
  if (/SW-|Switch/i.test(telaTitulo)) return 'http://192.168.0.2/switch/ports';
  if (/Roteador|DHCP/i.test(telaTitulo)) return 'http://192.168.0.1/admin/dhcp';
  return null;
}

function formatarCorpoPainelHTML(conteudo) {
  const linhas = String(conteudo || '').split('\n');
  const blocos = [];

  for (const linhaBruta of linhas) {
    const linha = linhaBruta.trim();
    if (!linha) {
      blocos.push('<div class="rdp-p-gap"></div>');
      continue;
    }

    if (/^(Atenção|Dica):/i.test(linha)) {
      blocos.push(`<div class="rdp-p-alert warn">${esc(linha)}</div>`);
      continue;
    }
    if (/^(Observação|Nota técnica):/i.test(linha)) {
      blocos.push(`<div class="rdp-p-alert info">${esc(linha)}</div>`);
      continue;
    }

    const temErro =
      /SEM SINAL|Link Down|Offline|Nenhum monitor|Nenhuma cadastrada|192\.168\.0\.99|Cabo desconectado/i.test(
        linha
      );
    const temOk = /\bATIVA\b|\[OK\]/i.test(linha);

    if (/^\(x\)/i.test(linha)) {
      blocos.push(
        `<div class="rdp-p-radio"><span class="rdp-radio-dot" aria-hidden="true"></span><span>${esc(linha.replace(/^\(x\)\s*/i, ''))}</span></div>`
      );
      continue;
    }

    const idxDoisPontos = linha.indexOf(':');
    const ehParChaveValor =
      idxDoisPontos > 0 &&
      idxDoisPontos < 42 &&
      !linha.startsWith('http') &&
      !linha.startsWith('[');

    if (ehParChaveValor) {
      const chave = linha.slice(0, idxDoisPontos).trim();
      const valor = linha.slice(idxDoisPontos + 1).trim();
      const clsLinha = temErro ? ' is-warn' : temOk ? ' is-ok' : '';
      blocos.push(
        `<div class="rdp-p-row${clsLinha}"><span class="rdp-p-k">${esc(chave)}</span><span class="rdp-p-v">${valor ? esc(valor) : '&nbsp;'}</span></div>`
      );
      continue;
    }

    const clsTexto = temErro ? ' is-warn' : temOk ? ' is-ok' : '';
    blocos.push(`<div class="rdp-p-line${clsTexto}">${esc(linha)}</div>`);
  }

  return blocos.join('');
}

export function montarPratica(raiz = document) {
  const hosts = raiz.querySelectorAll('#pratica-app, [data-sim-pratica]');
  for (const host of hosts) {
    if (host.dataset.montado !== '1') montarInstanciaPratica(host);
  }
}

function montarInstanciaPratica(host) {
  host.dataset.montado = '1';

  const resolvidos = lerResolvidos();
  const sessao = new Map();
  let abaAtual = 'chamados';
  let filtro = 'Todos';
  let casoAtualId = null;
  let modalRemotoAberto = false;
  let acaoRemotaAtualId = null;

  function estadoCaso(id) {
    if (!sessao.has(id)) {
      sessao.set(id, {
        reveladas: [],
        remotas: [],
        timeline: [],
        escolhida: null,
        solucaoAberta: false
      });
    }
    return sessao.get(id);
  }

  function statusDoChamado(casoId) {
    if (resolvidos.has(casoId)) {
      return { rotulo: 'Solucionado', classe: 'st-ok' };
    }
    const st = sessao.get(casoId);
    if (st && (st.timeline.length > 0 || st.escolhida !== null)) {
      return { rotulo: 'Em atendimento', classe: 'st-atend' };
    }
    return { rotulo: 'Novo', classe: 'st-novo' };
  }

  function sidebarHTML() {
    const total = CASOS.length;
    const feitos = resolvidos.size;
    const pct = total ? Math.round((feitos / total) * 100) : 0;
    const abertos = total - feitos;
    const limparBtn =
      feitos > 0
        ? '<button type="button" class="glpi-sb-reset" data-acao="limpar-progresso">Zerar</button>'
        : '';

    return `
      <aside class="glpi-sidebar" aria-label="Menu principal do GLPI">
        <div class="glpi-brand">
          <span class="glpi-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/>
              <path d="M8.5 12.2l2.3 2.3 4.8-5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
          <span class="glpi-brand-txt">
            <strong>GLPI</strong>
            <small>Central de TI</small>
          </span>
        </div>

        <nav class="glpi-nav" aria-label="Seções do GLPI">
          <button
            type="button"
            class="glpi-nav-item${abaAtual === 'chamados' ? ' ativo' : ''}"
            data-nav="chamados"
            aria-current="${abaAtual === 'chamados' ? 'page' : 'false'}"
          >
            ${iconeSVG('ticket', 'glpi-nav-ico')}
            <span>Chamados</span>
            <span class="glpi-nav-badge">${abertos}</span>
          </button>

          <button
            type="button"
            class="glpi-nav-item${abaAtual === 'ativos' ? ' ativo' : ''}"
            data-nav="ativos"
            aria-current="${abaAtual === 'ativos' ? 'page' : 'false'}"
          >
            ${iconeSVG('ativos', 'glpi-nav-ico')}
            <span>Ativos</span>
            <span class="glpi-nav-badge muted">${total}</span>
          </button>
        </nav>

        <div class="glpi-sb-prog" aria-live="polite">
          <div class="glpi-sb-prog-top">
            <span>Progresso</span>
            <strong>${feitos}/${total}</strong>
          </div>
          <div class="glpi-sb-bar" aria-hidden="true">
            <i style="width:${pct}%"></i>
          </div>
          <div class="glpi-sb-prog-foot">
            <span>${feitos === total ? 'Fila zerada!' : `${feitos} solucionado${feitos === 1 ? '' : 's'}`}</span>
            ${limparBtn}
          </div>
        </div>
      </aside>
    `;
  }

  function topbarHTML(casoAtual) {
    let migalha = `
      <nav class="glpi-crumb" aria-label="Caminho da central">
        <span class="glpi-crumb-home">${iconeSVG('home', 'glpi-crumb-ico')} Início</span>
        <span class="glpi-sep" aria-hidden="true">&gt;</span>
        <strong>${abaAtual === 'ativos' ? 'Ativos' : 'Chamados'}</strong>
      </nav>
    `;

    if (casoAtual) {
      migalha = `
        <nav class="glpi-crumb" aria-label="Caminho do chamado">
          <span class="glpi-crumb-home">${iconeSVG('home', 'glpi-crumb-ico')} Início</span>
          <span class="glpi-sep" aria-hidden="true">&gt;</span>
          <button type="button" class="glpi-crumb-link" data-acao="voltar">Chamados</button>
          <span class="glpi-sep" aria-hidden="true">&gt;</span>
          <strong>${esc(casoAtual.numero)}</strong>
        </nav>
      `;
    }

    return `
      <header class="glpi-topbar">
        ${migalha}
        <div class="glpi-topbar-user">
          <span class="glpi-topbar-nome">Você · Suporte TI</span>
          <span class="glpi-user-sq" aria-hidden="true">TI</span>
        </div>
      </header>
    `;
  }

  function montarShellHTML(casoAtual, corpoHTML, extraHTML = '') {
    return `
      <div class="glpi-shell">
        ${sidebarHTML()}
        <div class="glpi-workspace">
          ${topbarHTML(casoAtual)}
          <div class="glpi-content">
            ${corpoHTML}
          </div>
        </div>
      </div>
      ${extraHTML}
    `;
  }

  function renderLista() {
    const areas = ['Todos', ...AREAS];
    const filtrados =
      filtro === 'Todos' ? CASOS : CASOS.filter((c) => c.area === filtro);

    const filtrosHTML = areas
      .map((a) => {
        const ativo = a === filtro;
        const qtd =
          a === 'Todos'
            ? CASOS.length
            : CASOS.filter((c) => c.area === a).length;
        return `<button type="button" class="pratica-filtro" data-filtro="${esc(a)}" aria-pressed="${ativo}">${esc(a)} (${qtd})</button>`;
      })
      .join('');

    const linhasHTML = filtrados
      .map((caso) => {
        const st = statusDoChamado(caso.id);
        const remotoOk = Boolean(caso.remoto && caso.remoto.disponivel);
        return `
          <button type="button" class="glpi-row${resolvidos.has(caso.id) ? ' solucionado' : ''}" data-abrir="${esc(caso.id)}">
            <span class="glpi-col-id">${esc(caso.numero)}</span>
            <span class="glpi-col-tit">
              <strong>${esc(caso.titulo)}</strong>
              <small>${esc(caso.requerente)} · ${esc(caso.categoria)} · ${esc(caso.abertura)}</small>
            </span>
            <span class="glpi-col-status">
              <span class="glpi-pill ${st.classe}">${esc(st.rotulo)}</span>
            </span>
            <span class="glpi-col-urg">
              <span class="glpi-urg ${classeUrgencia(caso.urgencia)}">${esc(caso.urgencia)}</span>
            </span>
            <span class="glpi-col-acesso">
              <span class="glpi-acesso ${remotoOk ? 'remoto' : 'presencial'}">
                ${remotoOk ? 'Remoto' : 'Presencial'}
              </span>
            </span>
          </button>
        `;
      })
      .join('');

    const corpoHTML = `
      <div class="glpi-page-card">
        <div class="glpi-subbar">
          <div class="pratica-filtros" role="group" aria-label="Filtrar chamados por área">
            ${filtrosHTML}
          </div>
        </div>
        <div class="glpi-tabela-wrap">
          <div class="glpi-thead" aria-hidden="true">
            <span>#ID</span>
            <span>Título e Requerente</span>
            <span>Status</span>
            <span>Urgência</span>
            <span>Acesso</span>
          </div>
          <div class="glpi-lista">
            ${linhasHTML}
          </div>
        </div>
      </div>
    `;

    host.innerHTML = montarShellHTML(null, corpoHTML);
  }

  function renderAtivos() {
    const onlineQtd = CASOS.filter((c) => c.remoto && c.remoto.disponivel).length;
    const offlineQtd = CASOS.length - onlineQtd;

    const linhasHTML = CASOS.map((caso) => {
      const eq = parseEquipamento(caso.equipamento);
      const setor = extrairSetor(caso.requerente, caso.area);
      const online = Boolean(caso.remoto && caso.remoto.disponivel);
      const st = statusDoChamado(caso.id);

      return `
        <div class="glpi-ativo-row">
          <span class="glpi-ativo-pat">${esc(eq.patrimonio)}</span>
          <span class="glpi-ativo-host">
            <strong>${esc(eq.hostname)}</strong>
            <small>${esc(setor)} · ${esc(caso.requerente.split('(')[0].trim())}</small>
          </span>
          <span class="glpi-ativo-ip">${esc(eq.endereco)}</span>
          <span class="glpi-ativo-st">
            <span class="glpi-net-dot ${online ? 'on' : 'off'}">${online ? 'Online' : 'Offline'}</span>
          </span>
          <span class="glpi-ativo-acao">
            <button type="button" class="glpi-ativo-btn" data-abrir="${esc(caso.id)}">
              ${esc(caso.numero)} · ${esc(st.rotulo)}
            </button>
          </span>
        </div>
      `;
    }).join('');

    const corpoHTML = `
      <div class="glpi-ativos-resumo">
        <div class="glpi-kpi">
          <span>Total de ativos</span>
          <strong>${CASOS.length}</strong>
        </div>
        <div class="glpi-kpi ok">
          <span>Acessíveis na rede</span>
          <strong>${onlineQtd}</strong>
        </div>
        <div class="glpi-kpi off">
          <span>Offline / Bancada</span>
          <strong>${offlineQtd}</strong>
        </div>
      </div>

      <div class="glpi-page-card">
        <div class="glpi-ativos-head" aria-hidden="true">
          <span>Patrimônio</span>
          <span>Equipamento e Setor</span>
          <span>IP / Localização</span>
          <span>Rede</span>
          <span>Chamado vinculado</span>
        </div>
        <div class="glpi-ativos-lista">
          ${linhasHTML}
        </div>
      </div>
    `;

    host.innerHTML = montarShellHTML(null, corpoHTML);
  }

  function renderModalRemotoHTML(caso, idx, st) {
    if (!modalRemotoAberto || !caso.remoto || !caso.remoto.disponivel) return '';

    const { remoto } = caso;
    const ehWindows = /windows/i.test(remoto.sistema || '');
    const acaoAtiva =
      remoto.acoes.find((a) => a.id === acaoRemotaAtualId) || null;
    const anydeskId = anydeskIdParaCaso(caso, idx);
    const latencia = latenciaParaCaso(idx);
    const relogio = horaRelogioRemoto(caso.abertura);

    const iconesDesktopHTML = remoto.acoes
      .map((a) => {
        const ativa = acaoAtiva && acaoAtiva.id === a.id;
        const feita = st.remotas.includes(a.id);
        return `
          <button
            type="button"
            class="rdp-desk-icon${ativa ? ' ativo' : ''}${feita ? ' feita' : ''}"
            data-remoto-acao="${esc(a.id)}"
            aria-pressed="${Boolean(ativa)}"
          >
            <span class="rdp-desk-icon-box">
              ${iconeDesktopSVG(a.icone)}
              ${feita ? '<span class="rdp-desk-check" aria-label="Inspecionado">✓</span>' : ''}
            </span>
            <span class="rdp-desk-label">${esc(a.rotulo)}</span>
          </button>
        `;
      })
      .join('');

    const taskbarAppsHTML = remoto.acoes
      .map((a) => {
        const ativa = acaoAtiva && acaoAtiva.id === a.id;
        const feita = st.remotas.includes(a.id);
        return `
          <button
            type="button"
            class="rdp-tb-app${ativa ? ' ativo' : ''}${feita ? ' feita' : ''}"
            data-remoto-acao="${esc(a.id)}"
            title="${esc(a.rotulo)}"
            aria-label="${esc(a.rotulo)}"
          >
            ${iconeSVG(a.icone, 'rdp-tb-ico')}
          </button>
        `;
      })
      .join('');

    let janelaHTML = `
      <div class="rdp-idle-card">
        <div class="rdp-idle-badge">Sessão remota pronta</div>
        <h4>Conectado em ${esc(remoto.alvo)}</h4>
        <p>Você está vendo a área de trabalho remota (${esc(remoto.sistema)}). Clique nos ícones da área de trabalho à esquerda ou na barra de tarefas para abrir o Prompt de Comando e os painéis do sistema.</p>
        <div class="rdp-idle-count">
          <span>${st.remotas.length} de ${remoto.acoes.length} verificações coletadas</span>
        </div>
      </div>
    `;

    if (acaoAtiva) {
      if (acaoAtiva.tipo === 'cmd') {
        janelaHTML = `
          <div class="rdp-win rdp-win-cmd">
            <div class="rdp-win-bar cmd">
              <div class="rdp-win-title">
                <span class="rdp-cmd-badge" aria-hidden="true">C:\\</span>
                <span>${esc(acaoAtiva.telaTitulo)}</span>
              </div>
              <div class="rdp-win-ctrls">
                <span class="rdp-ctrl-btn" aria-hidden="true">_</span>
                <span class="rdp-ctrl-btn" aria-hidden="true">□</span>
                <button type="button" class="rdp-ctrl-btn close" data-acao="fechar-janela-remota" aria-label="Fechar janela">×</button>
              </div>
            </div>
            <div class="rdp-win-body cmd">
              <pre class="rdp-cmd-pre">${esc(acaoAtiva.conteudo)}</pre>
            </div>
            <div class="rdp-win-foot">
              <span class="rdp-foot-ok">✓ Evidência anexada automaticamente na timeline do GLPI</span>
            </div>
          </div>
        `;
      } else {
        const urlPainel = extrairUrlPainel(acaoAtiva.telaTitulo);
        const subHeaderHTML = urlPainel
          ? `
            <div class="rdp-browser-addr">
              <span class="rdp-addr-nav" aria-hidden="true">← → ↻</span>
              <span class="rdp-addr-url">${esc(urlPainel)}</span>
            </div>
          `
          : `
            <div class="rdp-settings-sub">
              <span>${ehWindows ? 'Configurações do Windows' : 'Painel de Administração'}</span>
              <span class="rdp-settings-pill">Somente leitura</span>
            </div>
          `;

        janelaHTML = `
          <div class="rdp-win rdp-win-painel">
            <div class="rdp-win-bar painel">
              <div class="rdp-win-title">
                ${iconeSVG(acaoAtiva.icone, 'rdp-win-ico')}
                <span>${esc(acaoAtiva.telaTitulo)}</span>
              </div>
              <div class="rdp-win-ctrls">
                <span class="rdp-ctrl-btn" aria-hidden="true">_</span>
                <span class="rdp-ctrl-btn" aria-hidden="true">□</span>
                <button type="button" class="rdp-ctrl-btn close" data-acao="fechar-janela-remota" aria-label="Fechar janela">×</button>
              </div>
            </div>
            ${subHeaderHTML}
            <div class="rdp-win-body painel">
              ${formatarCorpoPainelHTML(acaoAtiva.conteudo)}
            </div>
            <div class="rdp-win-foot">
              <span class="rdp-foot-ok">✓ Evidência anexada automaticamente na timeline do GLPI</span>
            </div>
          </div>
        `;
      }
    }

    return `
      <div class="glpi-modal-backdrop" data-acao="backdrop-remoto" role="dialog" aria-modal="true" aria-label="Sessão remota em ${esc(remoto.alvo)}">
        <div class="rdp-modal">
          <div class="rdp-anydesk-bar">
            <div class="rdp-anydesk-left">
              <span class="rdp-anydesk-badge">AnyDesk</span>
              <span class="rdp-anydesk-id">ID ${esc(anydeskId)} · ${esc(remoto.alvo)}</span>
              <span class="rdp-anydesk-ping">
                <span class="glpi-led-pulse" aria-hidden="true"></span>
                Conectado · ${latencia} ms
              </span>
            </div>
            <button type="button" class="rdp-btn-desconectar" data-acao="fechar-remoto">Desconectar</button>
          </div>

          <div class="rdp-screen ${ehWindows ? 'wall-win11' : 'wall-admin'}">
            <div class="rdp-desktop-area">
              <div class="rdp-desktop-icons" role="toolbar" aria-label="Aplicativos da máquina remota">
                ${iconesDesktopHTML}
              </div>
              <div class="rdp-window-stage">
                ${janelaHTML}
              </div>
            </div>

            <div class="rdp-taskbar">
              <div class="rdp-tb-left">
                <span class="rdp-tb-os">${ehWindows ? 'Windows 11' : esc(remoto.sistema)}</span>
              </div>
              <div class="rdp-tb-center">
                <span class="rdp-tb-start" aria-hidden="true">${iconeSVG(ehWindows ? 'win' : 'monitor', 'rdp-tb-start-ico')}</span>
                ${taskbarAppsHTML}
              </div>
              <div class="rdp-tb-tray">
                ${iconeSVG('wifi', 'rdp-tray-ico')}
                ${iconeSVG('som', 'rdp-tray-ico')}
                <span class="rdp-tray-clock">${esc(relogio)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderCaso() {
    const idx = CASOS.findIndex((c) => c.id === casoAtualId);
    if (idx < 0) {
      casoAtualId = null;
      modalRemotoAberto = false;
      acaoRemotaAtualId = null;
      renderLista();
      return;
    }

    const caso = CASOS[idx];
    const st = estadoCaso(caso.id);
    const status = statusDoChamado(caso.id);
    const proximo = CASOS[(idx + 1) % CASOS.length];
    const remoto = caso.remoto || { disponivel: false, motivo: 'Acesso remoto indisponível.' };
    const setor = extrairSetor(caso.requerente, caso.area);
    const mostrarSolucao =
      st.solucaoAberta || st.escolhida !== null || resolvidos.has(caso.id);

    const botoesPistasHTML = caso.pistas
      .map((p) => {
        const jaViu = st.reveladas.includes(p.id);
        const tipo = p.tipo || 'olho';
        return `
          <button type="button" class="pratica-pista-btn" data-pista="${esc(p.id)}" ${jaViu ? 'disabled' : ''}>
            <span class="pratica-tipo-tag ${esc(tipo)}">${esc(rotuloTipo(tipo))}</span>
            <span>${esc(p.acao)}${jaViu ? ' (feito)' : ''}</span>
          </button>
        `;
      })
      .join('');

    const timelineItensHTML = st.timeline
      .map((item) => {
        const ehRemoto = item.origem === 'remoto';
        let corpo = `<p class="glpi-bubble-txt">${esc(item.conteudo)}</p>`;
        if (item.tipo === 'cmd') {
          corpo = `<pre class="pratica-nota-cmd">${esc(item.conteudo)}</pre>`;
        } else if (item.tipo === 'medida') {
          corpo = `<p class="pratica-nota-medida">${esc(item.conteudo)}</p>`;
        } else if (item.tipo === 'painel') {
          corpo = `<pre class="pratica-nota-painel">${esc(item.conteudo)}</pre>`;
        }

        const etiquetaRodape = ehRemoto
          ? `${iconeSVG('monitor', 'glpi-foot-ico')} Acesso Remoto`
          : `${iconeSVG('mail', 'glpi-foot-ico')} Acompanhamento`;

        return `
          <article class="glpi-tl-row">
            <span class="glpi-tl-avatar ${ehRemoto ? 'av-remoto' : 'av-ti'}" aria-hidden="true">TI</span>
            <div class="glpi-bubble glpi-bubble-tech">
              <div class="glpi-meta-pill">
                <span>Criado em:</span>
                <span class="glpi-meta-ic">${iconeSVG('clock', 'glpi-mini-ico')} Agora mesmo</span>
                <span>por</span>
                <span class="glpi-meta-ic">${iconeSVG('user', 'glpi-mini-ico')} Você (TI)</span>
              </div>
              <h4 class="glpi-bubble-title">${esc(item.titulo)}</h4>
              ${corpo}
              <div class="glpi-bubble-foot">
                <span class="glpi-tag-blue">${etiquetaRodape}</span>
                <span class="glpi-tag-sub">${esc(item.subtitulo || rotuloTipo(item.tipo))}</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    const timelineVazioHTML = st.timeline.length
      ? ''
      : `
        <div class="glpi-tl-vazio">
          Nenhum acompanhamento registrado ainda. ${remoto.disponivel ? 'Clique em "Acessar máquina remotamente" na barra lateral ou execute um teste presencial abaixo.' : 'Execute um teste presencial abaixo para investigar e registrar evidências na timeline.'}
        </div>
      `;

    const opcoesHTML = caso.opcoes
      .map((op) => {
        let cls = 'pratica-op';
        if (st.escolhida === op.id) {
          cls += op.correta ? ' correta' : ' errada';
        }
        return `
          <button type="button" class="${cls}" data-opcao="${esc(op.id)}">
            <span class="pratica-op-letra">${esc(op.id)}</span>
            <span>${esc(op.texto)}</span>
          </button>
        `;
      })
      .join('');

    const opSelecionada = caso.opcoes.find((o) => o.id === st.escolhida);
    const feedbackHTML = opSelecionada
      ? `
        <div class="pratica-feedback ${opSelecionada.correta ? 'ok' : 'err'}" role="status">
          <strong>${opSelecionada.correta ? 'Chamado solucionado! Diagnóstico certeiro.' : 'Ainda não é por aí. Vamos pensar juntos:'}</strong>
          <p>${esc(opSelecionada.feedback)}</p>
        </div>
      `
      : '';

    const aulasHTML = caso.aulas
      .map(([rota, titulo]) => `<a class="pratica-aula-link" href="#${esc(rota)}">${esc(titulo)}</a>`)
      .join('');

    const solucaoBlocoHTML = mostrarSolucao
      ? `
        <section class="glpi-solucao-card" id="glpi-bloco-solucao" tabindex="-1" aria-label="Solução do chamado">
          <div class="glpi-solucao-head">
            <h3>${iconeSVG('chat', 'glpi-ico')} Solução do chamado</h3>
            <span class="glpi-pill ${status.classe}">${esc(status.rotulo)}</span>
          </div>
          <p class="glpi-pergunta">${esc(caso.pergunta)}</p>
          <div class="pratica-opcoes">
            ${opcoesHTML}
          </div>
          ${feedbackHTML}
          <div class="pratica-aulas">
            <p class="pratica-aulas-tit">Aulas relacionadas para revisar</p>
            <div class="pratica-aulas-lista">
              ${aulasHTML}
            </div>
          </div>
          <div class="pratica-rodape">
            <button type="button" class="glpi-btn-sec" data-acao="voltar">Voltar para chamados</button>
            <button type="button" class="glpi-btn-next" data-abrir="${esc(proximo.id)}">Próximo chamado →</button>
          </div>
        </section>
      `
      : '';

    const cardRemotoHTML = remoto.disponivel
      ? `
        <div class="glpi-side-card glpi-remoto-card disponivel">
          <div class="glpi-side-tit">
            <h3>Acesso Remoto</h3>
            <span class="glpi-acesso remoto">Online</span>
          </div>
          <dl class="glpi-props">
            <dt>Ferramenta</dt>
            <dd>${esc(remoto.ferramenta)}</dd>
            <dt>Alvo</dt>
            <dd>${esc(remoto.alvo)}</dd>
            <dt>Sistema</dt>
            <dd>${esc(remoto.sistema)}</dd>
          </dl>
          <button type="button" class="glpi-btn-remoto" data-acao="abrir-remoto">
            ${iconeSVG('monitor')}
            <span>Acessar máquina remotamente</span>
          </button>
          <p class="glpi-remoto-dica">${st.remotas.length} de ${remoto.acoes.length} verificações remotas feitas</p>
        </div>
      `
      : `
        <div class="glpi-side-card glpi-remoto-card indisponivel">
          <div class="glpi-side-tit">
            <h3>Atendimento Presencial</h3>
            <span class="glpi-acesso presencial">Sem acesso remoto</span>
          </div>
          <button type="button" class="glpi-btn-remoto-off" disabled>
            ${iconeSVG('offline')}
            <span>Acesso remoto indisponível</span>
          </button>
          <p class="glpi-remoto-motivo">${esc(remoto.motivo)}</p>
        </div>
      `;

    const corpoHTML = `
      <div class="glpi-ticket-headbar">
        <div class="glpi-ticket-head-left">
          <button type="button" class="glpi-btn-voltar" data-acao="voltar">← Chamados</button>
          <span class="glpi-ticket-num">${esc(caso.numero)}</span>
          <span class="glpi-pill ${status.classe}">${esc(status.rotulo)}</span>
          <span class="glpi-urg ${classeUrgencia(caso.urgencia)}">Urgência ${esc(caso.urgencia)}</span>
        </div>
        <span class="glpi-ticket-area">${esc(caso.area)} · ${esc(caso.dificuldade)}</span>
      </div>

      <div class="glpi-grid">
        <div class="glpi-main">
          <div class="glpi-timeline-wrap" aria-live="polite">
            <article class="glpi-tl-row">
              <span class="glpi-tl-avatar av-req" aria-hidden="true">${esc(iniciais(caso.requerente))}</span>
              <div class="glpi-bubble glpi-bubble-req">
                <div class="glpi-meta-pill">
                  <span>Criado em:</span>
                  <span class="glpi-meta-ic">${iconeSVG('clock', 'glpi-mini-ico')} ${esc(caso.abertura)}</span>
                  <span>por</span>
                  <span class="glpi-meta-ic">${iconeSVG('user', 'glpi-mini-ico')} ${esc(caso.requerente)}</span>
                </div>
                <h2 class="glpi-req-title">${esc(caso.titulo)}</h2>
                <dl class="glpi-form-fields">
                  <div class="glpi-form-row">
                    <dt>1) Patrimônio / Equipamento:</dt>
                    <dd class="glpi-form-mono">${esc(caso.equipamento)}</dd>
                  </div>
                  <div class="glpi-form-row">
                    <dt>2) Categoria:</dt>
                    <dd>${esc(caso.categoria)}</dd>
                  </div>
                  <div class="glpi-form-row">
                    <dt>3) Local / Setor:</dt>
                    <dd>${esc(setor)}</dd>
                  </div>
                  <div class="glpi-form-row desc">
                    <dt>4) Descrição da Solicitação:</dt>
                    <dd>${esc(caso.cenario)}</dd>
                  </div>
                </dl>
              </div>
            </article>

            ${timelineItensHTML}
            ${timelineVazioHTML}
          </div>

          <section class="glpi-pistas-card" aria-label="Investigação presencial">
            <div class="glpi-pistas-head">
              <h3>Testes presenciais / bancada</h3>
              <span>${st.reveladas.length} de ${caso.pistas.length} feitos</span>
            </div>
            <div class="pratica-pistas-acoes">
              ${botoesPistasHTML}
            </div>
          </section>

          <div class="glpi-timeline-bar">
            <button type="button" class="glpi-btn-responder" data-acao="abrir-solucao">
              ${iconeSVG('chat', 'glpi-ico')}
              <span>Responder / Solucionar</span>
            </button>
            <span class="glpi-bar-hint">
              ${resolvidos.has(caso.id) ? 'Chamado encerrado como Solucionado.' : `${st.timeline.length} evidência${st.timeline.length === 1 ? '' : 's'} na timeline`}
            </span>
          </div>

          ${solucaoBlocoHTML}
        </div>

        <aside class="glpi-side" aria-label="Propriedades do chamado">
          ${cardRemotoHTML}

          <div class="glpi-side-card">
            <div class="glpi-side-tit">
              <h3>Propriedades do chamado</h3>
            </div>
            <dl class="glpi-props">
              <dt>Chamado</dt>
              <dd><strong>${esc(caso.numero)}</strong></dd>
              <dt>Status</dt>
              <dd><span class="glpi-pill ${status.classe}">${esc(status.rotulo)}</span></dd>
              <dt>Urgência</dt>
              <dd><span class="glpi-urg ${classeUrgencia(caso.urgencia)}">${esc(caso.urgencia)}</span></dd>
              <dt>Categoria</dt>
              <dd>${esc(caso.categoria)}</dd>
              <dt>Requerente</dt>
              <dd>${esc(caso.requerente)}</dd>
              <dt>Equipamento</dt>
              <dd class="glpi-mono">${esc(caso.equipamento)}</dd>
              <dt>Trilha e nível</dt>
              <dd>${esc(caso.area)} · ${esc(caso.dificuldade)}</dd>
            </dl>
          </div>
        </aside>
      </div>
    `;

    host.innerHTML = montarShellHTML(
      caso,
      corpoHTML,
      renderModalRemotoHTML(caso, idx, st)
    );
  }

  function render() {
    if (casoAtualId) {
      renderCaso();
    } else if (abaAtual === 'ativos') {
      renderAtivos();
    } else {
      renderLista();
    }
  }

  host.addEventListener('click', (ev) => {
    const btnNav = ev.target.closest('[data-nav]');
    if (btnNav) {
      abaAtual = btnNav.dataset.nav === 'ativos' ? 'ativos' : 'chamados';
      casoAtualId = null;
      modalRemotoAberto = false;
      acaoRemotaAtualId = null;
      render();
      return;
    }

    const btnFiltro = ev.target.closest('[data-filtro]');
    if (btnFiltro) {
      filtro = btnFiltro.dataset.filtro;
      renderLista();
      return;
    }

    const btnAbrir = ev.target.closest('[data-abrir]');
    if (btnAbrir) {
      abaAtual = 'chamados';
      casoAtualId = btnAbrir.dataset.abrir;
      modalRemotoAberto = false;
      acaoRemotaAtualId = null;
      renderCaso();
      host.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const btnVoltar = ev.target.closest('[data-acao="voltar"]');
    if (btnVoltar) {
      abaAtual = 'chamados';
      casoAtualId = null;
      modalRemotoAberto = false;
      acaoRemotaAtualId = null;
      renderLista();
      return;
    }

    const btnLimpar = ev.target.closest('[data-acao="limpar-progresso"]');
    if (btnLimpar) {
      resolvidos.clear();
      salvarResolvidos(resolvidos);
      sessao.clear();
      modalRemotoAberto = false;
      acaoRemotaAtualId = null;
      render();
      return;
    }

    const btnSolucao = ev.target.closest('[data-acao="abrir-solucao"]');
    if (btnSolucao && casoAtualId) {
      const st = estadoCaso(casoAtualId);
      st.solucaoAberta = true;
      renderCaso();
      const bloco = host.querySelector('#glpi-bloco-solucao');
      if (bloco) {
        bloco.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        bloco.focus({ preventScroll: true });
      }
      return;
    }

    const btnAbrirRemoto = ev.target.closest('[data-acao="abrir-remoto"]');
    if (btnAbrirRemoto && casoAtualId) {
      const caso = CASOS.find((c) => c.id === casoAtualId);
      if (caso && caso.remoto && caso.remoto.disponivel) {
        modalRemotoAberto = true;
        renderCaso();
      }
      return;
    }

    const btnFecharJanelaRemota = ev.target.closest('[data-acao="fechar-janela-remota"]');
    if (btnFecharJanelaRemota && modalRemotoAberto) {
      acaoRemotaAtualId = null;
      renderCaso();
      return;
    }

    const btnFecharRemoto = ev.target.closest('[data-acao="fechar-remoto"]');
    if (btnFecharRemoto && modalRemotoAberto) {
      modalRemotoAberto = false;
      renderCaso();
      return;
    }

    if (
      modalRemotoAberto &&
      ev.target instanceof Element &&
      ev.target.matches('[data-acao="backdrop-remoto"]')
    ) {
      modalRemotoAberto = false;
      renderCaso();
      return;
    }

    const btnRemotoAcao = ev.target.closest('[data-remoto-acao]');
    if (btnRemotoAcao && casoAtualId) {
      const caso = CASOS.find((c) => c.id === casoAtualId);
      if (!caso || !caso.remoto || !caso.remoto.disponivel) return;
      const aid = btnRemotoAcao.dataset.remotoAcao;
      const acao = caso.remoto.acoes.find((a) => a.id === aid);
      if (!acao) return;

      const st = estadoCaso(caso.id);
      acaoRemotaAtualId = acao.id;
      if (!st.remotas.includes(acao.id)) {
        st.remotas.push(acao.id);
        st.timeline.push({
          origem: 'remoto',
          id: acao.id,
          titulo: acao.rotulo,
          tipo: acao.tipo || 'painel',
          conteudo: acao.conteudo,
          subtitulo: caso.remoto.ferramenta
        });
      }
      renderCaso();
      return;
    }

    const btnPista = ev.target.closest('[data-pista]');
    if (btnPista && casoAtualId) {
      const caso = CASOS.find((c) => c.id === casoAtualId);
      if (!caso) return;
      const st = estadoCaso(casoAtualId);
      const pid = btnPista.dataset.pista;
      const pista = caso.pistas.find((p) => p.id === pid);
      if (pista && !st.reveladas.includes(pid)) {
        st.reveladas.push(pid);
        st.timeline.push({
          origem: 'presencial',
          id: pista.id,
          titulo: pista.acao,
          tipo: pista.tipo || 'olho',
          conteudo: pista.resultado,
          subtitulo: rotuloTipo(pista.tipo || 'olho')
        });
        renderCaso();
      }
      return;
    }

    const btnOp = ev.target.closest('[data-opcao]');
    if (btnOp && casoAtualId) {
      const caso = CASOS.find((c) => c.id === casoAtualId);
      if (!caso) return;
      const st = estadoCaso(casoAtualId);
      st.escolhida = btnOp.dataset.opcao;
      st.solucaoAberta = true;
      const escolhida = caso.opcoes.find((o) => o.id === st.escolhida);
      if (escolhida && escolhida.correta) {
        resolvidos.add(caso.id);
        salvarResolvidos(resolvidos);
      }
      renderCaso();
    }
  });

  const doc = host.ownerDocument || document;
  doc.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && modalRemotoAberto) {
      modalRemotoAberto = false;
      renderCaso();
    }
  });

  render();
}
