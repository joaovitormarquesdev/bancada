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
  return 'Visual';
}

export function montarPratica(raiz = document) {
  const host = raiz.querySelector('#pratica-app');
  if (!host || host.dataset.montado === '1') return;
  host.dataset.montado = '1';

  const resolvidos = lerResolvidos();
  const sessao = new Map();
  let filtro = 'Todos';
  let casoAtualId = null;

  function estadoCaso(id) {
    if (!sessao.has(id)) {
      sessao.set(id, { reveladas: [], escolhida: null });
    }
    return sessao.get(id);
  }

  function barraProgressoHTML() {
    const total = CASOS.length;
    const feitos = resolvidos.size;
    const pct = total ? Math.round((feitos / total) * 100) : 0;
    const limparBtn =
      feitos > 0
        ? '<button type="button" class="pratica-limpar" data-acao="limpar-progresso">Zerar progresso</button>'
        : '';
    return `
      <div class="pratica-prog" aria-live="polite">
        <span class="pratica-prog-txt">${feitos} de ${total} casos resolvidos</span>
        <span class="pratica-prog-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>
        ${limparBtn}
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
        const qtd = a === 'Todos' ? CASOS.length : CASOS.filter((c) => c.area === a).length;
        return `<button type="button" class="pratica-filtro" data-filtro="${esc(a)}" aria-pressed="${ativo}">${esc(a)} (${qtd})</button>`;
      })
      .join('');

    const cardsHTML = filtrados
      .map((caso) => {
        const idx = CASOS.findIndex((c) => c.id === caso.id) + 1;
        const num = String(idx).padStart(2, '0');
        const ok = resolvidos.has(caso.id);
        return `
          <button type="button" class="pratica-card${ok ? ' resolvido' : ''}" data-abrir="${esc(caso.id)}">
            <div class="pratica-card-topo">
              <span class="pratica-num">Caso ${num}</span>
              <span class="pratica-pill ${ok ? 'status-ok' : 'status-pend'}">${ok ? 'Resolvido' : 'Pendente'}</span>
            </div>
            <h3>${esc(caso.titulo)}</h3>
            <p>${esc(caso.cenario)}</p>
            <div class="pratica-badges">
              <span class="pratica-pill area">${esc(caso.area)}</span>
              <span class="pratica-pill dif">${esc(caso.dificuldade)}</span>
            </div>
            <div class="pratica-card-rod">
              <span>${ok ? 'Revisar investigação' : 'Investigar caso'}</span>
              <span aria-hidden="true">-></span>
            </div>
          </button>
        `;
      })
      .join('');

    host.innerHTML = `
      <div class="pratica-wrap">
        <div class="pratica-topo">
          ${barraProgressoHTML()}
          <div class="pratica-filtros" role="group" aria-label="Filtrar casos por área">
            ${filtrosHTML}
          </div>
        </div>
        <div class="pratica-grade">
          ${cardsHTML}
        </div>
      </div>
    `;
  }

  function renderCaso() {
    const idx = CASOS.findIndex((c) => c.id === casoAtualId);
    if (idx < 0) {
      casoAtualId = null;
      renderLista();
      return;
    }

    const caso = CASOS[idx];
    const num = String(idx + 1).padStart(2, '0');
    const st = estadoCaso(caso.id);
    const ok = resolvidos.has(caso.id);
    const proximo = CASOS[(idx + 1) % CASOS.length];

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

    const diarioHTML = st.reveladas.length
      ? st.reveladas
          .map((pid, i) => {
            const p = caso.pistas.find((item) => item.id === pid);
            if (!p) return '';
            const tipo = p.tipo || 'olho';
            let corpo = `<p class="pratica-nota-corpo">${esc(p.resultado)}</p>`;
            if (tipo === 'cmd') {
              corpo = `<pre class="pratica-nota-cmd">${esc(p.resultado)}</pre>`;
            } else if (tipo === 'medida') {
              corpo = `<p class="pratica-nota-medida">${esc(p.resultado)}</p>`;
            }
            return `
              <div class="pratica-nota">
                <div class="pratica-nota-topo">
                  <span>${i + 1}. ${esc(p.acao)}</span>
                  <span class="pratica-tipo-tag ${esc(tipo)}">${esc(rotuloTipo(tipo))}</span>
                </div>
                ${corpo}
              </div>
            `;
          })
          .join('')
      : '<p class="pratica-diario-vazio">Nenhuma pista investigada ainda. Clique nos testes acima para montar seu diário de investigação.</p>';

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
          <strong>${opSelecionada.correta ? 'Boa! Diagnóstico certeiro.' : 'Ainda não é por aí. Vamos pensar juntos:'}</strong>
          <p>${esc(opSelecionada.feedback)}</p>
        </div>
      `
      : '';

    const aulasHTML = caso.aulas
      .map(([rota, titulo]) => `<a class="pratica-aula-link" href="#${esc(rota)}">${esc(titulo)}</a>`)
      .join('');

    host.innerHTML = `
      <div class="pratica-wrap pratica-caso">
        ${barraProgressoHTML()}

        <div class="pratica-caso-nav">
          <button type="button" class="bt claro peq" data-acao="voltar">Voltar para os casos</button>
          <div class="pratica-badges">
            <span class="pratica-num">Caso ${num} de ${String(CASOS.length).padStart(2, '0')}</span>
            <span class="pratica-pill area">${esc(caso.area)}</span>
            <span class="pratica-pill dif">${esc(caso.dificuldade)}</span>
            <span class="pratica-pill ${ok ? 'status-ok' : 'status-pend'}">${ok ? 'Resolvido' : 'Pendente'}</span>
          </div>
        </div>

        <div class="pratica-bloco pratica-caso-cab">
          <h2>${esc(caso.titulo)}</h2>
          <p class="pratica-cenario">${esc(caso.cenario)}</p>
        </div>

        <div class="pratica-bloco">
          <div class="pratica-sec-tit">
            <h3>Investigar pistas</h3>
            <span>${st.reveladas.length} de ${caso.pistas.length} pistas abertas</span>
          </div>
          <div class="pratica-pistas-acoes">
            ${botoesPistasHTML}
          </div>
          <div class="pratica-diario" aria-live="polite">
            ${diarioHTML}
          </div>
        </div>

        <div class="pratica-bloco">
          <div class="pratica-sec-tit">
            <h3>${esc(caso.pergunta)}</h3>
          </div>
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
        </div>

        <div class="pratica-rodape">
          <button type="button" class="bt claro" data-acao="voltar">Voltar para os casos</button>
          <button type="button" class="bt" data-abrir="${esc(proximo.id)}">Próximo caso</button>
        </div>
      </div>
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
      renderCaso();
      host.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const btnVoltar = ev.target.closest('[data-acao="voltar"]');
    if (btnVoltar) {
      casoAtualId = null;
      renderLista();
      return;
    }

    const btnLimpar = ev.target.closest('[data-acao="limpar-progresso"]');
    if (btnLimpar) {
      resolvidos.clear();
      salvarResolvidos(resolvidos);
      sessao.clear();
      render();
      return;
    }

    const btnPista = ev.target.closest('[data-pista]');
    if (btnPista && casoAtualId) {
      const st = estadoCaso(casoAtualId);
      const pid = btnPista.dataset.pista;
      if (!st.reveladas.includes(pid)) {
        st.reveladas.push(pid);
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

  render();
}
