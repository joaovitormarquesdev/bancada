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

function classeUrgencia(urgencia) {
  if (urgencia === 'Alta') return 'urg-alta';
  if (urgencia === 'Média') return 'urg-media';
  return 'urg-baixa';
}

function iconeSVG(nome) {
  if (nome === 'monitor') {
    return `<svg class="glpi-ico" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2" y="3" width="16" height="11" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M7 17h6M10 14v3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
  }
  if (nome === 'cmd') {
    return `<svg class="glpi-ico" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2" y="3" width="16" height="14" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M5.5 8l2.5 2-2.5 2M10 12h4.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  if (nome === 'rede') {
    return `<svg class="glpi-ico" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="4.5" r="2.2" stroke="currentColor" stroke-width="1.6"/><circle cx="4.5" cy="15.5" r="2.2" stroke="currentColor" stroke-width="1.6"/><circle cx="15.5" cy="15.5" r="2.2" stroke="currentColor" stroke-width="1.6"/><path d="M10 6.7v3.3m0 0l-4.2 3.7M10 10l4.2 3.7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  }
  if (nome === 'impressora') {
    return `<svg class="glpi-ico" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M6 7V3.5h8V7M5 14H3.5A1.5 1.5 0 012 12.5v-4A1.5 1.5 0 013.5 7h13A1.5 1.5 0 0118 8.5v4a1.5 1.5 0 01-1.5 1.5H15" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><rect x="5.5" y="11" width="9" height="6" rx="1" stroke="currentColor" stroke-width="1.6"/></svg>`;
  }
  if (nome === 'offline') {
    return `<svg class="glpi-ico" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.7"/><path d="M5 15L15 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
  }
  return `<svg class="glpi-ico" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2.5" y="3" width="15" height="14" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M2.5 7h15M6 10.5h8M6 13.5h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
}

export function montarPratica(raiz = document) {
  const host = raiz.querySelector('#pratica-app');
  if (!host || host.dataset.montado === '1') return;
  host.dataset.montado = '1';

  const resolvidos = lerResolvidos();
  const sessao = new Map();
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
        escolhida: null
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

  function topoGLPIHTML(casoAtual) {
    const total = CASOS.length;
    const feitos = resolvidos.size;
    const pct = total ? Math.round((feitos / total) * 100) : 0;
    const limparBtn =
      feitos > 0
        ? '<button type="button" class="glpi-limpar" data-acao="limpar-progresso">Zerar</button>'
        : '';

    const migalha = casoAtual
      ? `
        <nav class="glpi-crumb" aria-label="Caminho do chamado">
          <span>Início</span>
          <span class="glpi-sep" aria-hidden="true">&gt;</span>
          <button type="button" class="glpi-crumb-link" data-acao="voltar">Chamados</button>
          <span class="glpi-sep" aria-hidden="true">&gt;</span>
          <strong>${esc(casoAtual.numero)}</strong>
        </nav>
      `
      : `
        <nav class="glpi-crumb" aria-label="Caminho da central">
          <span>Início</span>
          <span class="glpi-sep" aria-hidden="true">&gt;</span>
          <strong>Chamados</strong>
        </nav>
      `;

    return `
      <div class="glpi-bar">
        <div class="glpi-bar-esq">
          <span class="glpi-logo">GLPI · Central de Chamados</span>
          ${migalha}
        </div>
        <div class="glpi-prog" aria-live="polite">
          <span class="glpi-prog-txt">${feitos} de ${total} solucionados</span>
          <span class="glpi-prog-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>
          ${limparBtn}
        </div>
      </div>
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

    host.innerHTML = `
      <div class="glpi-shell">
        ${topoGLPIHTML(null)}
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
  }

  function renderModalRemotoHTML(caso, st) {
    if (!modalRemotoAberto || !caso.remoto || !caso.remoto.disponivel) return '';

    const { remoto } = caso;
    const acaoAtiva =
      remoto.acoes.find((a) => a.id === acaoRemotaAtualId) || null;

    const barraAcoesHTML = remoto.acoes
      .map((a) => {
        const ativa = acaoAtiva && acaoAtiva.id === a.id;
        const feita = st.remotas.includes(a.id);
        return `
          <button
            type="button"
            class="glpi-rem-tool${ativa ? ' ativa' : ''}${feita ? ' feita' : ''}"
            data-remoto-acao="${esc(a.id)}"
            aria-pressed="${Boolean(ativa)}"
          >
            ${iconeSVG(a.icone)}
            <span>${esc(a.rotulo)}</span>
            ${feita ? '<i class="glpi-rem-check" aria-hidden="true">ok</i>' : ''}
          </button>
        `;
      })
      .join('');

    let telaHTML = `
      <div class="glpi-rem-vazio">
        ${iconeSVG('monitor')}
        <h4>Conectado em ${esc(remoto.alvo)}</h4>
        <p>Você está vendo a tela remota (${esc(remoto.sistema)}). Clique nos atalhos acima para abrir o Prompt de Comando ou os painéis do equipamento e coletar pistas sem sair da sua mesa.</p>
      </div>
    `;

    if (acaoAtiva) {
      const corpoTela =
        acaoAtiva.tipo === 'cmd'
          ? `<pre class="glpi-rem-cmd">${esc(acaoAtiva.conteudo)}</pre>`
          : `<pre class="glpi-rem-painel">${esc(acaoAtiva.conteudo)}</pre>`;

      telaHTML = `
        <div class="glpi-rem-janela">
          <div class="glpi-rem-janela-topo">
            <span>${esc(acaoAtiva.telaTitulo)}</span>
            <span class="glpi-rem-tipo">${esc(rotuloTipo(acaoAtiva.tipo))}</span>
          </div>
          <div class="glpi-rem-janela-corpo">
            ${corpoTela}
          </div>
          <div class="glpi-rem-janela-rod">
            <span class="glpi-rem-selo">Evidência anotada na timeline do chamado</span>
          </div>
        </div>
      `;
    }

    return `
      <div class="glpi-modal-backdrop" data-acao="backdrop-remoto" role="dialog" aria-modal="true" aria-label="Sessão remota em ${esc(remoto.alvo)}">
        <div class="glpi-modal">
          <div class="glpi-modal-topo">
            <div class="glpi-modal-status">
              <span class="glpi-led-pulse" aria-hidden="true"></span>
              <span class="glpi-modal-tit">Sessão remota ativa · ${esc(remoto.alvo)} · ${esc(remoto.sistema)}</span>
              <span class="glpi-modal-tag">${esc(remoto.ferramenta)}</span>
            </div>
            <button type="button" class="glpi-btn-desconectar" data-acao="fechar-remoto">Desconectar</button>
          </div>
          <div class="glpi-rem-toolbar" role="toolbar" aria-label="Ferramentas da máquina remota">
            ${barraAcoesHTML}
          </div>
          <div class="glpi-rem-monitor">
            ${telaHTML}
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

    const timelineHTML = st.timeline.length
      ? st.timeline
          .map((item, i) => {
            const ehRemoto = item.origem === 'remoto';
            let corpo = `<p class="pratica-nota-corpo">${esc(item.conteudo)}</p>`;
            if (item.tipo === 'cmd') {
              corpo = `<pre class="pratica-nota-cmd">${esc(item.conteudo)}</pre>`;
            } else if (item.tipo === 'medida') {
              corpo = `<p class="pratica-nota-medida">${esc(item.conteudo)}</p>`;
            } else if (item.tipo === 'painel') {
              corpo = `<pre class="pratica-nota-painel">${esc(item.conteudo)}</pre>`;
            }

            return `
              <article class="glpi-tl-item${ehRemoto ? ' is-remoto' : ''}">
                <div class="glpi-tl-head">
                  <div class="glpi-tl-who">
                    <span class="glpi-tl-badge ${ehRemoto ? 'remoto' : 'presencial'}">
                      ${ehRemoto ? 'Acompanhamento remoto' : 'Acompanhamento técnico'}
                    </span>
                    <strong>${i + 1}. ${esc(item.titulo)}</strong>
                  </div>
                  <span class="pratica-tipo-tag ${esc(item.tipo)}">${esc(item.subtitulo || rotuloTipo(item.tipo))}</span>
                </div>
                ${corpo}
              </article>
            `;
          })
          .join('')
      : `<p class="pratica-diario-vazio">Nenhum acompanhamento registrado ainda. ${remoto.disponivel ? 'Você pode conectar remotamente pela barra lateral ou rodar os testes presenciais acima.' : 'Clique nos testes presenciais acima para investigar e montar a timeline do chamado.'}</p>`;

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
            <h3>Acesso Remoto</h3>
            <span class="glpi-acesso presencial">Indisponível</span>
          </div>
          <button type="button" class="glpi-btn-remoto-off" disabled>
            ${iconeSVG('offline')}
            <span>Acesso remoto indisponível</span>
          </button>
          <p class="glpi-remoto-motivo">${esc(remoto.motivo)}</p>
        </div>
      `;

    host.innerHTML = `
      <div class="glpi-shell">
        ${topoGLPIHTML(caso)}

        <div class="glpi-ticket-bar">
          <button type="button" class="bt claro peq" data-acao="voltar">Voltar para chamados</button>
          <div class="glpi-ticket-meta">
            <span class="glpi-ticket-num">${esc(caso.numero)}</span>
            <span class="glpi-pill ${status.classe}">${esc(status.rotulo)}</span>
            <span class="glpi-urg ${classeUrgencia(caso.urgencia)}">Urgência ${esc(caso.urgencia)}</span>
          </div>
        </div>

        <div class="glpi-grid">
          <div class="glpi-main">
            <div class="glpi-bloco glpi-abertura">
              <div class="glpi-abertura-head">
                <span class="glpi-avatar" aria-hidden="true">${esc(iniciais(caso.requerente))}</span>
                <div>
                  <div class="glpi-req-linha">
                    <strong>${esc(caso.requerente)}</strong>
                    <span class="glpi-req-hora">abriu em ${esc(caso.abertura)}</span>
                  </div>
                  <h2>${esc(caso.titulo)}</h2>
                </div>
              </div>
              <p class="glpi-relato">${esc(caso.cenario)}</p>
            </div>

            <div class="glpi-bloco">
              <div class="pratica-sec-tit">
                <h3>Ações de investigação presencial</h3>
                <span>${st.reveladas.length} de ${caso.pistas.length} testes feitos</span>
              </div>
              <div class="pratica-pistas-acoes">
                ${botoesPistasHTML}
              </div>

              <div class="glpi-tl-sec">
                <div class="pratica-sec-tit">
                  <h3>Timeline de acompanhamentos</h3>
                  <span>${st.timeline.length} registro${st.timeline.length === 1 ? '' : 's'}</span>
                </div>
                <div class="glpi-timeline" aria-live="polite">
                  ${timelineHTML}
                </div>
              </div>
            </div>

            <div class="glpi-bloco glpi-solucao">
              <div class="pratica-sec-tit">
                <h3>Solução do chamado</h3>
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
                <button type="button" class="bt claro" data-acao="voltar">Voltar para chamados</button>
                <button type="button" class="bt" data-abrir="${esc(proximo.id)}">Próximo chamado →</button>
              </div>
            </div>
          </div>

          <aside class="glpi-side" aria-label="Propriedades do chamado">
            ${cardRemotoHTML}

            <div class="glpi-side-card">
              <div class="glpi-side-tit">
                <h3>Propriedades do chamado</h3>
              </div>
              <dl class="glpi-props">
                <dt>Chamado</dt>
                <dd>${esc(caso.numero)}</dd>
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
      </div>
      ${renderModalRemotoHTML(caso, st)}
    `;
  }

  function render() {
    if (casoAtualId) {
      renderCaso();
    } else {
      renderLista();
    }
  }

  host.addEventListener('click', (ev) => {
    const btnFiltro = ev.target.closest('[data-filtro]');
    if (btnFiltro) {
      filtro = btnFiltro.dataset.filtro;
      renderLista();
      return;
    }

    const btnAbrir = ev.target.closest('[data-abrir]');
    if (btnAbrir) {
      casoAtualId = btnAbrir.dataset.abrir;
      modalRemotoAberto = false;
      acaoRemotaAtualId = null;
      renderCaso();
      host.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const btnVoltar = ev.target.closest('[data-acao="voltar"]');
    if (btnVoltar) {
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

    const btnAbrirRemoto = ev.target.closest('[data-acao="abrir-remoto"]');
    if (btnAbrirRemoto && casoAtualId) {
      const caso = CASOS.find((c) => c.id === casoAtualId);
      if (caso && caso.remoto && caso.remoto.disponivel) {
        modalRemotoAberto = true;
        renderCaso();
      }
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
      const escolhida = caso.opcoes.find((o) => o.id === st.escolhida);
      if (escolhida && escolhida.correta) {
        resolvidos.add(caso.id);
        salvarResolvidos(resolvidos);
      }
      renderCaso();
    }
  });

  const doc = raiz.ownerDocument || document;
  doc.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && modalRemotoAberto) {
      modalRemotoAberto = false;
      renderCaso();
    }
  });

  render();
}
