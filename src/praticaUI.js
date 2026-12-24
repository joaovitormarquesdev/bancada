import './pratica.css';
import './glpi.css';
import { CASOS, AREAS } from './praticaData.js';
import { CONSERTOS } from './praticaConsertos.js';
import { ativosHTML, ativoDoCaso, fichaHTML, baseHTML, listaArtigosHTML, estatisticasHTML } from './praticaGestao.js';

const CHAVE_DADOS = 'bancada-pratica-dados';
function lerDados() {
  try { return JSON.parse(localStorage.getItem(CHAVE_DADOS)) || {}; } catch { return {}; }
}
function salvarDados(d) {
  try { localStorage.setItem(CHAVE_DADOS, JSON.stringify(d)); } catch { /* navegador sem armazenamento */ }
}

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

// Prazo de atendimento conforme a urgência, contado da abertura
const HORAS_SLA = { Alta: 4, Média: 8, Baixa: 24 };
function prazoDoCaso(caso) {
  const m = caso.abertura.match(/(\d{2}):(\d{2})/);
  const total = Number(m[1]) + HORAS_SLA[caso.urgencia];
  return `${total >= 24 ? 'Amanhã' : 'Hoje'}, ${String(total % 24).padStart(2, '0')}:${m[2]}`;
}

const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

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
      /SEM SINAL|Offline/i.test(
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
    const pedido = sessionStorage.getItem('bancada-abrir-chamado');
    if (pedido) host.dispatchEvent(new CustomEvent('abrir-chamado', { detail: pedido }));
  }
}

function montarInstanciaPratica(host) {
  host.dataset.montado = '1';

  const resolvidos = lerResolvidos();
  const sessao = new Map();
  let abaAtual = 'chamados';
  let filtro = 'Todos';
  let filtroStatus = '';
  let busca = '';
  let rolagemLista = 0;
  let painel = 'testes';
  let ultimosItens = '';
  let consertoAberto = false;
  const dados = lerDados();
  let tipoAtivo = '';
  let ativoAtual = null;
  let origemAtivo = null;
  let artigoAtual = null;
  let buscaArtigo = '';
  let casoAtualId = null;
  let modalRemotoAberto = false;
  let acaoRemotaAtualId = null;

  function estadoCaso(id) {
    if (!sessao.has(id)) {
      sessao.set(id, {
        reveladas: [],
        remotas: [],
        timeline: [],
        tentativas: []
      });
      // Chamado resolvido em outra visita: mostra a solução que ficou registrada
      if (resolvidos.has(id)) {
        const certa = CASOS.find((c) => c.id === id).opcoes.find((o) => o.correta);
        sessao.get(id).timeline.push({ origem: 'solucao', op: certa });
        sessao.get(id).tentativas.push(certa.id);
      }
    }
    return sessao.get(id);
  }

  function statusDoChamado(casoId) {
    if (resolvidos.has(casoId)) {
      return { rotulo: 'Solucionado', classe: 'st-ok' };
    }
    const st = sessao.get(casoId);
    if (st && st.timeline.length > 0) {
      return { rotulo: 'Em atendimento (atribuído)', classe: 'st-atend' };
    }
    return { rotulo: 'Novo', classe: 'st-novo' };
  }

  function sidebarHTML() {
    const total = CASOS.length;
    const feitos = resolvidos.size;
    const item = (nav, nome, extra = '') => `<button type="button" class="gm-item${abaAtual === nav ? ' ativo' : ''}" data-nav="${nav}">${nome}${extra}</button>`;
    const secao = (ico, nome) => `<span class="gm-sec">${iconeSVG(ico, 'glpi-nav-ico')}${nome}</span>`;
    return `
      <aside class="glpi-sidebar">
        <strong class="gm-logo">GLPI</strong>
        <nav class="gm-nav" aria-label="Menu do GLPI">
          <button type="button" class="gm-sec gm-ativos${abaAtual === 'ativos' ? ' ativo' : ''}" data-nav="ativos">${iconeSVG('ativos', 'glpi-nav-ico')}Ativos</button>
          <div class="gm-grupo">
            ${secao('ticket', 'Assistência')}
            ${item('chamados', 'Chamados', ` <i>${total - feitos}</i>`)}
            ${item('estatisticas', 'Estatísticas')}
          </div>
          <div class="gm-grupo">
            ${secao('cmd', 'Ferramentas')}
            ${item('base', 'Base de conhecimento', feitos ? ` <i>${feitos}</i>` : '')}
          </div>
        </nav>
        <div class="glpi-sb-prog" aria-live="polite">
          <div class="glpi-sb-prog-top"><span>${feitos === total ? 'Fila zerada!' : 'Solucionados'}</span><strong>${feitos}/${total}</strong></div>
          <div class="glpi-sb-bar" aria-hidden="true"><i style="width:${Math.round((feitos / total) * 100)}%"></i></div>
          ${feitos ? '<button type="button" class="glpi-sb-reset" data-acao="limpar-progresso">Zerar</button>' : ''}
        </div>
      </aside>`;
  }

  function topbarHTML(casoAtual) {
    const sep = '<span class="glpi-sep" aria-hidden="true">/</span>';
    const caminho = abaAtual === 'ativos'
      ? (ativoAtual ? `<button type="button" class="glpi-crumb-link" data-nav="ativos">Ativos</button>${sep}<strong>${esc(parseEquipamento(CASOS.find((c) => c.id === ativoAtual).equipamento).hostname)}</strong>` : '<strong>Ativos</strong>')
      : abaAtual === 'base' ? `<span>Ferramentas</span>${sep}<strong>Base de conhecimento</strong>`
      : abaAtual === 'estatisticas' ? `<span>Assistência</span>${sep}<strong>Estatísticas</strong>`
      : `<span>Assistência</span>${sep}${casoAtual ? `<button type="button" class="glpi-crumb-link" data-acao="voltar">Chamados</button>${sep}<strong>${esc(casoAtual.numero.slice(1))}</strong>` : '<strong>Chamados</strong>'}`;
    return `
      <header class="glpi-topbar">
        <nav class="glpi-crumb" aria-label="Caminho">${iconeSVG('home', 'glpi-crumb-ico')}<span>Home</span>${sep}${caminho}</nav>
        <div class="glpi-topbar-user"><span class="glpi-topbar-nome">Técnico<small>Entidade raiz</small></span><span class="glpi-user-sq" aria-hidden="true">TI</span></div>
      </header>`;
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

  function casosFiltrados() {
    const alvo = semAcento(busca.trim());
    return CASOS.filter((c) =>
      (filtro === 'Todos' || c.area === filtro) &&
      (!filtroStatus || statusDoChamado(c.id).classe === filtroStatus) &&
      (!alvo || semAcento(`${c.numero} ${c.titulo} ${c.requerente} ${c.categoria} ${c.equipamento}`).includes(alvo))
    );
  }

  function linhasHTML() {
    const lista = casosFiltrados();
    if (!lista.length) {
      return '<p class="gl-vazio">Nenhum chamado com esse filtro. <button type="button" data-acao="limpar-filtros">Mostrar todos</button></p>';
    }
    return lista.map((caso) => {
      const st = statusDoChamado(caso.id);
      return `
        <button type="button" class="gl-linha" data-abrir="${esc(caso.id)}">
          <span class="gl-id">${esc(caso.numero.slice(1))}</span>
          <span class="gl-tit"><strong>${esc(caso.titulo)}</strong><small>${esc(caso.requerente)} · ${esc(caso.categoria)}</small></span>
          <span class="gl-st ${st.classe}">${esc(st.rotulo)}</span>
          <span class="gl-abre">${esc(caso.abertura)}</span>
          <span class="gl-prio ${classeUrgencia(caso.urgencia)}">${esc(caso.urgencia)}</span>
          <span class="gl-req">${esc(caso.requerente)}</span>
          <span class="gl-cat">${esc(caso.categoria)}</span>
          <span class="gl-prazo">${esc(prazoDoCaso(caso))}</span>
        </button>`;
    }).join('');
  }

  function rodapeLista() {
    const n = casosFiltrados().length;
    return n ? `Exibindo 1 a ${n} de ${n} ${n === 1 ? 'linha' : 'linhas'}` : 'Nenhuma linha';
  }

  function renderLista() {
    const conta = (classe) => CASOS.filter((c) => statusDoChamado(c.id).classe === classe).length;
    const numeros = [['', 'Chamados', CASOS.length], ['st-novo', 'Novos', conta('st-novo')], ['st-atend', 'Em atendimento', conta('st-atend')], ['st-ok', 'Solucionados', conta('st-ok')]]
      .map(([v, nome, n]) => `<button type="button" class="gl-num ${v || 'st-todos'}" data-status="${v}" aria-pressed="${filtroStatus === v}"><strong>${n}</strong><span>${nome}</span></button>`)
      .join('');
    const areas = ['Todos', ...AREAS]
      .map((a) => `<option value="${esc(a)}"${a === filtro ? ' selected' : ''}>${a === 'Todos' ? 'Todas as áreas' : esc(a)}</option>`)
      .join('');

    host.innerHTML = montarShellHTML(null, `
      <div class="gl-nums" role="group" aria-label="Filtrar por status">${numeros}</div>
      <div class="gl-tabela">
        <div class="gl-busca">
          <input type="search" data-busca value="${esc(busca)}" placeholder="Pesquisar título, requerente ou patrimônio" aria-label="Buscar chamado">
          <select data-area aria-label="Área">${areas}</select>
        </div>
        <div class="gl-cab" aria-hidden="true"><span>ID</span><span>Título</span><span>Status</span><span class="gl-abre">Data de abertura</span><span>Prioridade</span><span class="gl-req">Requerente</span><span class="gl-cat">Categoria</span><span class="gl-prazo">Tempo para solução</span></div>
        <div class="gl-linhas" tabindex="-1">${linhasHTML()}</div>
        <p class="gl-pe" role="status">${rodapeLista()}</p>
      </div>
    `);
    host.querySelector('.gl-linhas').scrollTop = rolagemLista;
  }

  function renderAtivos() {
    const caso = CASOS.find((c) => c.id === ativoAtual);
    host.innerHTML = montarShellHTML(null, caso
      ? fichaHTML(caso, CASOS.find((c) => c.id === origemAtivo), (id) => statusDoChamado(id).rotulo.replace(' (atribuído)', ''))
      : ativosHTML(tipoAtivo));
  }

  function renderModalRemotoHTML(caso, idx, st) {
    if (!modalRemotoAberto || !caso.remoto || !caso.remoto.disponivel) return '';

    const { remoto } = caso;
    const ehWindows = /windows/i.test(remoto.sistema || '');
    const ehAnydesk = /anydesk/i.test(remoto.ferramenta);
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
        <p>Você está vendo a área de trabalho remota (${esc(remoto.sistema)}). Abra os ícones para investigar. O que você achar entra na conversa do chamado.</p>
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
                <span class="rdp-cmd-badge" aria-hidden="true">${ehWindows ? 'C:\\\\' : '&gt;_'}</span>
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
              <span class="rdp-foot-ok">✓ Anexado à conversa do chamado</span>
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
              <span class="rdp-foot-ok">✓ Anexado à conversa do chamado</span>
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
              <span class="rdp-anydesk-badge">${esc(ehAnydesk ? 'AnyDesk' : remoto.ferramenta)}</span>
              <span class="rdp-anydesk-id">${ehAnydesk ? `ID ${esc(anydeskId)} · ` : ''}${esc(remoto.alvo)}</span>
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

  // Conserto: a pessoa executa o que escolheu, na ferramenta do caso
  function novoConserto() {
    return { etapa: 0, feitos: [], linhas: [], erros: 0, total: 0, dica: '', prompt: '', valores: [], registro: [], pronto: false };
  }

  function valoresDaEtapa(etapa, f) {
    return f.valores[f.etapa] || etapa.campos.map((x) => x.v);
  }

  function consertoHTML(caso, st) {
    if (!consertoAberto || !st.conserto) return '';
    const plano = CONSERTOS[caso.id];
    const f = st.conserto;
    const etapa = plano.etapas[f.etapa];
    let corpo;
    if (f.pronto) {
      corpo = `
        <p class="conserto-pede ok"><b>Funcionou.</b> Este é o teste depois do conserto:</p>
        <pre class="conserto-prova">${esc(plano.prova)}</pre>
        <div class="conserto-pe"><button type="button" class="gl-bt" data-cs="concluir">Registrar solução no chamado</button></div>`;
    } else {
      let ferramenta;
      if (etapa.tipo === 'terminal') {
        const linhas = f.linhas.map((l) => `<div class="${l.erro ? 'conserto-erro' : ''}">${esc(l.txt)}</div>`).join('');
        ferramenta = `
          <div class="conserto-term">${linhas}
            <form class="conserto-linha"><label for="conserto-cmd">${esc(f.prompt || etapa.prompt)}</label><input id="conserto-cmd" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Digite o comando"></form>
          </div>`;
      } else if (etapa.tipo === 'painel') {
        const v = valoresDaEtapa(etapa, f);
        ferramenta = `
          <form class="conserto-painel${etapa.escuro ? ' escuro' : ''}">
            ${etapa.campos.map((x, i) => `<label><span>${esc(x.nome)}</span>${x.op
              ? `<select data-campo="${i}">${x.op.map((y) => `<option${y === v[i] ? ' selected' : ''}>${esc(y)}</option>`).join('')}</select>`
              : `<input data-campo="${i}" value="${esc(v[i])}" autocomplete="off" autocapitalize="off" spellcheck="false">`}</label>`).join('')}
            <button type="submit">${esc(etapa.botao)}</button>
          </form>`;
      } else {
        const todos = [...etapa.passos, ...etapa.extras.map(([x]) => x)].sort((a, b) => a.length % 7 - b.length % 7 || a.localeCompare(b));
        ferramenta = `
          <div class="conserto-ordem">
            <ol>${f.feitos.map((x) => `<li>${esc(etapa.passos[x])}</li>`).join('')}</ol>
            <div>${todos.filter((x) => !f.feitos.some((y) => etapa.passos[y] === x)).map((x) => `<button type="button" data-gesto="${esc(x)}">${esc(x)}</button>`).join('')}</div>
          </div>`;
      }
      const falta = etapa.tipo === 'terminal' ? etapa.passos.find((_, i) => !f.feitos.includes(i)) : null;
      corpo = `
        <p class="conserto-pede">${esc(etapa.pede)}</p>
        ${ferramenta}
        ${f.dica ? `<p class="conserto-dica" role="status">${esc(f.dica)}</p>` : ''}
        ${falta && f.erros > 1 ? '<div class="conserto-pe"><button type="button" class="conserto-ver" data-cs="exemplo">Ver o comando</button></div>' : ''}`;
    }
    const n = plano.etapas.length;
    return `
      <div class="glpi-modal-backdrop" data-cs="fundo" role="dialog" aria-modal="true" aria-label="Conserto do chamado ${esc(caso.numero)}">
        <div class="conserto-janela">
          <div class="conserto-topo"><strong>${esc(f.pronto ? 'Teste final' : etapa.janela)}</strong>${n > 1 && !f.pronto ? `<span>Etapa ${f.etapa + 1} de ${n}</span>` : ''}<button type="button" data-cs="fechar" aria-label="Fechar">×</button></div>
          <div class="conserto-corpo">${corpo}</div>
        </div>
      </div>`;
  }

  function desenharConserto(foco) {
    renderCaso();
    const term = host.querySelector('.conserto-term');
    if (term) term.scrollTop = term.scrollHeight;
    const alvo = host.querySelector(foco || '#conserto-cmd, .conserto-painel [data-campo], .conserto-ordem button, .conserto-janela .gl-bt');
    if (alvo) alvo.focus({ preventScroll: true });
  }

  function avancarConserto(caso, f, registro) {
    const plano = CONSERTOS[caso.id];
    f.registro.push(...registro);
    f.dica = '';
    f.erros = 0;
    if (f.etapa + 1 < plano.etapas.length) {
      Object.assign(f, { etapa: f.etapa + 1, feitos: [], linhas: [], prompt: '' });
    } else f.pronto = true;
    desenharConserto();
  }

  function errarConserto(f, dica, foco) {
    f.erros += 1;
    f.total += 1;
    f.dica = dica;
    desenharConserto(foco);
  }

  function enviarConserto(form) {
    const caso = CASOS.find((c) => c.id === casoAtualId);
    const f = estadoCaso(caso.id).conserto;
    const etapa = CONSERTOS[caso.id].etapas[f.etapa];
    if (etapa.tipo === 'painel') {
      const v = [...form.querySelectorAll('[data-campo]')].map((x) => x.value);
      f.valores[f.etapa] = v;
      const respostas = etapa.campos.map((x, i) => x.ok(v[i], f.valores, v));
      const ruim = respostas.findIndex((r) => r !== true);
      if (ruim >= 0) return errarConserto(f, respostas[ruim], `[data-campo="${ruim}"]`);
      return avancarConserto(caso, f, etapa.campos.map((x, i) => `${x.nome}: ${v[i]}`));
    }
    const cmd = form.querySelector('input').value.trim().replace(/\s+/g, ' ');
    if (!cmd) return undefined;
    const prompt = f.prompt || etapa.prompt;
    f.linhas.push({ txt: `${prompt} ${cmd}`.replace(/> /, '>') });
    const abertos = etapa.passos.map((_, i) => i).filter((i) => !f.feitos.includes(i));
    const certo = (etapa.livre ? abertos : abertos.slice(0, 1)).find((i) => etapa.passos[i].re.test(cmd));
    if (certo === undefined) {
      const conhecido = (etapa.errados || []).find(([re]) => re.test(cmd));
      const repetido = f.feitos.some((i) => etapa.passos[i].re.test(cmd));
      const saida = repetido ? '' : conhecido ? conhecido[1] : 'Comando não reconhecido neste terminal.';
      if (saida) f.linhas.push({ txt: saida, erro: true });
      return errarConserto(f, repetido ? 'Esse comando já foi feito. Siga para o próximo.' : conhecido ? conhecido[2] : 'Esse comando não resolve esta etapa. Releia o pedido acima e confira a escrita.');
    }
    const passo = etapa.passos[certo];
    f.feitos.push(certo);
    f.dica = '';
    f.erros = 0;
    if (passo.sai) f.linhas.push({ txt: passo.sai });
    if (passo.prompt) f.prompt = passo.prompt;
    f.registro.push(cmd);
    if (f.feitos.length === etapa.passos.length) return avancarConserto(caso, f, []);
    return desenharConserto();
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

    const rolagem = host.querySelector('.gl-conversa')?.scrollTop || 0;
    const ativo = host.contains(document.activeElement) ? document.activeElement : null;
    const dado = ativo && [...ativo.attributes].find((a) => a.name.startsWith('data-'));
    const foco = dado ? `[${dado.name}="${dado.value}"]:not(:disabled)` : '';

    const caso = CASOS[idx];
    const st = estadoCaso(caso.id);
    const status = statusDoChamado(caso.id);
    const { remoto } = caso;
    const resolvido = resolvidos.has(caso.id);
    const ordem = [...CASOS.slice(idx + 1), ...CASOS.slice(0, idx)];
    const proximo = ordem.find((c) => !resolvidos.has(c.id));

    const testesHTML = caso.pistas
      .map((p) => {
        const jaViu = st.reveladas.includes(p.id);
        const ico = p.tipo === 'cmd' ? 'cmd' : p.tipo === 'medida' ? 'clock' : 'user';
        return `<button type="button" class="gl-teste" data-pista="${esc(p.id)}" ${jaViu ? 'disabled' : ''}>${jaViu ? '<b class="gl-ok" aria-label="Feito">✓</b>' : iconeSVG(ico, 'gl-ic')}<span>${esc(p.acao)}</span></button>`;
      })
      .join('');

    const itemHTML = (item, i) => {
      const novo = i === st.timeline.length - 1 ? ' novo' : '';
      if (item.origem === 'solucao') {
        const ok = item.op.correta;
        return `
          <article class="glpi-tl-row tec${novo}">
            <span class="glpi-tl-avatar av-ti" aria-hidden="true">TI</span>
            <div class="glpi-bubble gl-solucao ${ok ? 'aceita' : 'recusada'}">
              <p class="gl-quem"><span>${iconeSVG('clock', 'gl-ic')}Agora</span><span>${iconeSVG('user', 'gl-ic')}<b>Você</b></span><em>${ok ? 'Solução aceita' : 'Solução recusada'}</em></p>
              <p class="glpi-bubble-txt">${esc(item.op.texto)}</p>
              ${item.feito ? `<pre class="gl-feito">${esc(item.feito.join('\n'))}</pre>` : ''}
            </div>
          </article>
          <article class="glpi-tl-row${novo}">
            <span class="glpi-tl-avatar av-req" aria-hidden="true">${esc(iniciais(caso.requerente))}</span>
            <div class="glpi-bubble glpi-bubble-req">
              <p class="gl-quem"><span>${iconeSVG('clock', 'gl-ic')}Agora</span><span>${iconeSVG('user', 'gl-ic')}<b>${esc(caso.requerente.split('(')[0].trim())}</b></span></p>
              <p class="glpi-bubble-txt">${ok ? 'Testei aqui e voltou a funcionar. Obrigado!' : 'O problema continua do mesmo jeito.'}</p>
            </div>
          </article>`;
      }
      const corpo = item.tipo === 'cmd'
        ? `<pre class="pratica-nota-cmd">${esc(item.conteudo)}</pre>`
        : item.tipo === 'medida' ? `<p class="pratica-nota-medida">${esc(item.conteudo)}</p>`
        : item.tipo === 'painel' ? `<pre class="pratica-nota-painel">${esc(item.conteudo)}</pre>`
        : `<p class="glpi-bubble-txt">${esc(item.conteudo)}</p>`;
      const ehRemoto = item.origem === 'remoto';
      return `
        <article class="glpi-tl-row tec${novo}">
          <span class="glpi-tl-avatar ${ehRemoto ? 'av-remoto' : 'av-ti'}" aria-hidden="true">TI</span>
          <div class="glpi-bubble glpi-bubble-tech">
            <p class="gl-quem"><span>${iconeSVG('clock', 'gl-ic')}Agora</span><span>${iconeSVG('user', 'gl-ic')}<b>Você</b></span><em>${ehRemoto ? 'Acesso remoto' : 'No local'}</em></p>
            <h4 class="glpi-bubble-title">${esc(item.titulo)}</h4>
            ${corpo}
          </div>
        </article>`;
    };

    const ultima = caso.opcoes.find((o) => o.id === st.tentativas[st.tentativas.length - 1]);
    const evidencias = st.reveladas.length + st.remotas.length;
    const opcoesHTML = caso.opcoes
      .map((op) => {
        const usada = st.tentativas.includes(op.id);
        return `<button type="button" class="gl-op" data-opcao="${esc(op.id)}" ${usada ? 'disabled' : ''}>${usada ? '<b aria-label="Recusada">×</b>' : ''}<span>${esc(op.texto)}</span></button>`;
      })
      .join('');
    const aulasHTML = caso.aulas
      .map(([rota, titulo]) => `<a href="#${esc(rota)}">${esc(titulo)}</a>`)
      .join('');

    const painelHTML = resolvido
      ? `<div class="gl-fecho" role="status">
          <h3>Chamado solucionado</h3>
          <p>${esc(caso.opcoes.find((o) => o.correta).feedback)}</p>
          <div class="gl-fecho-pe"><span class="gl-aulas">Para revisar: ${aulasHTML}</span>
          <button type="button" class="ga-volta" data-artigo="${esc(caso.id)}">Ler o artigo liberado</button>
          ${proximo ? `<button type="button" class="gl-bt" data-abrir="${esc(proximo.id)}">Próximo chamado</button>` : '<button type="button" class="gl-bt" data-acao="voltar">Ver a fila zerada</button>'}</div>
        </div>`
      : painel === 'solucao' && st.conserto
        ? `<div class="gl-resp gl-plano"><p class="gl-perg">Caminho certo. Agora faça o conserto.</p>
            <p>${esc(caso.opcoes.find((x) => x.correta).texto)}</p>
            <button type="button" class="gl-bt" data-cs="abrir">${st.conserto.registro.length || st.conserto.pronto ? 'Continuar o conserto' : 'Fazer o conserto'}</button></div>`
      : painel === 'solucao'
        ? `<div class="gl-resp">
            ${ultima ? `<p class="gl-dica" role="status">${esc(ultima.feedback)}</p>` : ''}
            <p class="gl-perg">${esc(caso.pergunta)}${evidencias ? '' : ' <span>Você ainda não fez nenhum teste.</span>'}</p>
            <div class="gl-ops">${opcoesHTML}</div>
          </div>`
        : `<div class="gl-testes">${testesHTML}</div>`;

    const abasHTML = resolvido ? '' : `
      <div class="gl-abas" role="group" aria-label="Ações do chamado">
        <button type="button" data-painel="testes" aria-pressed="${painel === 'testes'}">Testar no local <i>${st.reveladas.length}/${caso.pistas.length}</i></button>
        ${remoto.disponivel ? `<button type="button" data-acao="abrir-remoto">${iconeSVG('monitor', 'gl-ic')}Acessar remotamente <i>${st.remotas.length}/${remoto.acoes.length}</i></button>` : ''}
        <button type="button" class="gl-solucionar" data-painel="solucao" aria-pressed="${painel === 'solucao'}">Adicionar uma solução</button>
      </div>`;

    const eq = parseEquipamento(caso.equipamento);
    const corpoHTML = `
      <div class="gl-topo">
        <button type="button" class="gl-voltar" data-acao="voltar" aria-label="Voltar para a fila">←</button>
        <h2>${esc(caso.titulo)} <small>(${esc(caso.numero.slice(1))})</small></h2>
        <span class="gl-st ${status.classe}">${esc(status.rotulo)}</span>
      </div>
      <div class="gl-caso">
        <div class="gl-main">
          <div class="gl-conversa" tabindex="-1" aria-live="polite">
            <article class="glpi-tl-row">
              <span class="glpi-tl-avatar av-req" aria-hidden="true">${esc(iniciais(caso.requerente))}</span>
              <div class="glpi-bubble glpi-bubble-req">
                <p class="gl-quem"><span>${iconeSVG('clock', 'gl-ic')}${esc(caso.abertura)}</span><span>${iconeSVG('user', 'gl-ic')}<b>${esc(caso.requerente)}</b></span></p>
                <p class="glpi-bubble-txt">${esc(caso.cenario)}</p>
              </div>
            </article>
            ${remoto.disponivel ? '' : `<p class="gl-aviso">${iconeSVG('offline', 'gl-ic')}<span><b>Sem acesso remoto.</b> ${esc(remoto.motivo)}</span></p>`}
            ${st.timeline.map(itemHTML).join('')}
          </div>
          <div class="gl-acoes">${abasHTML}${painelHTML}</div>
        </div>
        <aside class="gl-lado" aria-label="Dados do chamado">
          <details open><summary>${iconeSVG('ticket', 'gl-ic')}Chamado</summary><dl>
            <dt>Data de abertura</dt><dd>${esc(caso.abertura)}</dd>
            <dt>Tipo</dt><dd>Incidente</dd>
            <dt>Categoria</dt><dd>${esc(caso.categoria)}</dd>
            <dt>Status</dt><dd class="gl-st ${status.classe}">${esc(status.rotulo)}</dd>
            <dt>Prioridade</dt><dd class="gl-prio ${classeUrgencia(caso.urgencia)}">${esc(caso.urgencia)}</dd>
            <dt>Local</dt><dd>${esc(extrairSetor(caso.requerente, ''))}</dd>
          </dl></details>
          <details open><summary>${iconeSVG('user', 'gl-ic')}Atores</summary><dl>
            <dt>Requerente</dt><dd>${esc(caso.requerente.split('(')[0].trim())}</dd>
            <dt>Atribuído</dt><dd>Você (Técnico)</dd>
          </dl></details>
          <details open><summary>${iconeSVG('ativos', 'gl-ic')}Itens</summary><dl>
            <dt>Nome</dt><dd>${esc(eq.hostname)}</dd>
            <dt>Patrimônio</dt><dd>${esc(eq.patrimonio)}</dd>
            <dt>Endereço</dt><dd>${esc(eq.endereco)}</dd>
          </dl><button type="button" class="ga-volta gl-ficha" data-ativo="${esc(ativoDoCaso(caso).id)}">Abrir a ficha</button></details>
          <details open><summary>${iconeSVG('clock', 'gl-ic')}Nível de serviço</summary><dl>
            <dt>Tempo para solução</dt><dd>${esc(prazoDoCaso(caso))}</dd>
          </dl></details>
        </aside>
      </div>
    `;

    host.innerHTML = montarShellHTML(
      caso,
      corpoHTML,
      renderModalRemotoHTML(caso, idx, st) + consertoHTML(caso, st)
    );
    const conversa = host.querySelector('.gl-conversa');
    const itens = `${caso.id}:${st.timeline.length}`;
    if (itens !== ultimosItens && st.timeline.length) conversa.scrollTop = conversa.scrollHeight;
    else if (itens === ultimosItens) conversa.scrollTop = rolagem;
    ultimosItens = itens;
    if (foco) (host.querySelector(foco) || conversa).focus({ preventScroll: true });
  }

  function render() {
    if (casoAtualId) {
      renderCaso();
    } else if (abaAtual === 'ativos') {
      renderAtivos();
    } else if (abaAtual === 'base') {
      host.innerHTML = montarShellHTML(null, baseHTML(resolvidos, artigoAtual, buscaArtigo));
    } else if (abaAtual === 'estatisticas') {
      host.innerHTML = montarShellHTML(null, estatisticasHTML(resolvidos, dados));
    } else {
      renderLista();
    }
    // no celular o menu rola de lado: deixa a aba aberta à vista
    const nav = host.querySelector('.gm-nav');
    const aba = nav.querySelector('.ativo');
    if (aba) nav.scrollLeft = aba.offsetLeft - nav.offsetLeft - 40;
  }

  host.addEventListener('click', (ev) => {
    const cs = ev.target.closest('[data-cs]')?.dataset.cs;
    if (cs && casoAtualId) {
      const caso = CASOS.find((c) => c.id === casoAtualId);
      const st = estadoCaso(caso.id);
      if (cs === 'abrir') {
        consertoAberto = true;
        desenharConserto();
      } else if (cs === 'fechar' || (cs === 'fundo' && ev.target.matches('[data-cs="fundo"]'))) {
        consertoAberto = false;
        renderCaso();
      } else if (cs === 'exemplo') {
        const f = st.conserto;
        const etapa = CONSERTOS[caso.id].etapas[f.etapa];
        f.dica = `Digite: ${etapa.passos.find((_, i) => !f.feitos.includes(i)).ex}`;
        desenharConserto();
      } else if (cs === 'concluir') {
        consertoAberto = false;
        st.timeline.push({ origem: 'solucao', op: caso.opcoes.find((x) => x.correta), feito: st.conserto.registro });
        resolvidos.add(caso.id);
        salvarResolvidos(resolvidos);
        dados[caso.id] = { erros: st.tentativas.length, testes: st.reveladas.length + st.remotas.length, conserto: st.conserto.total };
        salvarDados(dados);
        renderCaso();
      } else if (ev.target.closest('.conserto-term')) host.querySelector('#conserto-cmd').focus();
      const gesto = cs === 'fundo' && ev.target.closest('[data-gesto]')?.dataset.gesto;
      if (gesto) {
        const f = st.conserto;
        const etapa = CONSERTOS[caso.id].etapas[f.etapa];
        const i = etapa.passos.indexOf(gesto);
        if (i === f.feitos.length) {
          f.feitos.push(i);
          f.dica = '';
          if (f.feitos.length === etapa.passos.length) avancarConserto(caso, f, etapa.passos);
          else desenharConserto();
        } else errarConserto(f, i < 0 ? etapa.extras.find(([x]) => x === gesto)[1] : 'Ainda não. Falta um passo antes desse.');
      }
      return;
    }

    const btnTipo = ev.target.closest('[data-tipo]');
    if (btnTipo) {
      tipoAtivo = btnTipo.dataset.tipo;
      render();
      host.querySelector(`[data-tipo="${tipoAtivo}"]`).focus();
      return;
    }
    const btnAtivo = ev.target.closest('[data-ativo]');
    if (btnAtivo) {
      ativoAtual = btnAtivo.dataset.ativo;
      origemAtivo = casoAtualId;
      casoAtualId = null;
      abaAtual = 'ativos';
      render();
      host.querySelector('.gl-voltar').focus({ preventScroll: true });
      return;
    }
    const btnArtigo = ev.target.closest('[data-artigo]');
    if (btnArtigo) {
      artigoAtual = btnArtigo.dataset.artigo;
      casoAtualId = null;
      abaAtual = 'base';
      const rolagem = host.querySelector('.gb-rola')?.scrollTop || 0;
      render();
      host.querySelector('.gb-rola').scrollTop = rolagem;
      host.querySelector('.gb-artigo').focus({ preventScroll: true });
      return;
    }

    const btnNav = ev.target.closest('[data-nav]');
    if (btnNav) {
      abaAtual = btnNav.dataset.nav;
      ativoAtual = null;
      origemAtivo = null;
      if (abaAtual === 'base') artigoAtual = null;
      casoAtualId = null;
      modalRemotoAberto = false;
      acaoRemotaAtualId = null;
      render();
      return;
    }

    const btnStatus = ev.target.closest('[data-status]');
    if (btnStatus) {
      filtroStatus = btnStatus.dataset.status;
      rolagemLista = 0;
      renderLista();
      host.querySelector(`[data-status="${filtroStatus}"]`).focus({ preventScroll: true });
      return;
    }

    if (ev.target.closest('[data-acao="limpar-filtros"]')) {
      filtro = 'Todos';
      filtroStatus = '';
      busca = '';
      renderLista();
      return;
    }

    const btnPainel = ev.target.closest('[data-painel]');
    if (btnPainel) {
      painel = btnPainel.dataset.painel;
      renderCaso();
      return;
    }

    const btnAbrir = ev.target.closest('[data-abrir]');
    if (btnAbrir) {
      abaAtual = 'chamados';
      rolagemLista = host.querySelector('.gl-linhas')?.scrollTop ?? rolagemLista;
      casoAtualId = btnAbrir.dataset.abrir;
      painel = 'testes';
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
      for (const k of Object.keys(dados)) delete dados[k];
      salvarDados(dados);
      artigoAtual = null;
      salvarResolvidos(resolvidos);
      sessao.clear();
      modalRemotoAberto = false;
      acaoRemotaAtualId = null;
      render();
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
      const escolhida = caso.opcoes.find((o) => o.id === btnOp.dataset.opcao);
      st.tentativas.push(escolhida.id);
      if (escolhida.correta) {
        st.conserto = novoConserto();
        consertoAberto = true;
        desenharConserto();
        return;
      }
      st.timeline.push({ origem: 'solucao', op: escolhida });
      renderCaso();
    }
  });

  // veio do fim de uma aula, com o chamado já escolhido
  host.addEventListener('abrir-chamado', (ev) => {
    sessionStorage.removeItem('bancada-abrir-chamado');
    if (!CASOS.some((c) => c.id === ev.detail)) return;
    abaAtual = 'chamados';
    casoAtualId = ev.detail;
    painel = 'testes';
    modalRemotoAberto = false;
    consertoAberto = false;
    acaoRemotaAtualId = null;
    renderCaso();
    host.scrollIntoView({ block: 'start' });
  });

  host.addEventListener('submit', (ev) => {
    if (!ev.target.closest('.conserto-janela')) return;
    ev.preventDefault();
    enviarConserto(ev.target);
  });

  host.addEventListener('input', (ev) => {
    if (ev.target.matches('[data-busca-artigo]')) {
      buscaArtigo = ev.target.value;
      host.querySelector('.gb-rola').innerHTML = listaArtigosHTML(resolvidos, artigoAtual, buscaArtigo);
      return;
    }
    if (ev.target.matches('[data-busca]')) busca = ev.target.value;
    else if (ev.target.matches('[data-area]')) filtro = ev.target.value;
    else return;
    const linhas = host.querySelector('.gl-linhas');
    linhas.innerHTML = linhasHTML();
    host.querySelector('.gl-pe').textContent = rodapeLista();
    linhas.scrollTop = 0;
  });

  const doc = host.ownerDocument || document;
  doc.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && consertoAberto) {
      consertoAberto = false;
      renderCaso();
    } else if (ev.key === 'Escape' && modalRemotoAberto) {
      modalRemotoAberto = false;
      renderCaso();
    }
  });

  render();
}
