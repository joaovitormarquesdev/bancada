import './httpSim.css';

const esc = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

function formatarJsonColorido(obj) {
  const texto = JSON.stringify(obj, null, 2);
  const escapado = esc(texto);
  return escapado.replace(
    /(&quot;(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\&])*?&quot;(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    (match) => {
      let cls = 'jn';
      if (/^&quot;/.test(match)) {
        cls = /:$/.test(match) ? 'jk' : 'js';
      } else if (/true|false|null/.test(match)) {
        cls = 'jb';
      }
      return `<span class="${cls}">${match}</span>`;
    }
  );
}

function classeNivel(nivel) {
  if (nivel === 'Intermediário') return 'sim-nivel-tag inter';
  if (nivel === 'Produção') return 'sim-nivel-tag prod';
  return 'sim-nivel-tag';
}

const PRODUTOS_INICIAIS = [
  { id: 1, nome: 'Teclado Mecânico ABNT2', categoria: 'Periféricos', preco: 289.9, estoque: 14 },
  { id: 2, nome: 'Switch Gigabit 8 Portas', categoria: 'Redes', preco: 179.0, estoque: 9 },
  { id: 3, nome: 'SSD NVMe 1TB', categoria: 'Armazenamento', preco: 399.5, estoque: 6 },
];

const CLIENTES_INICIAIS = [
  { id: 10, nome: 'Oficina Central Ltda', plano: 'Empresarial', ativo: true },
  { id: 11, nome: 'Clínica Vida Nova', plano: 'Profissional', ativo: true },
];

const PEDIDOS_INICIAIS = [
  { id: 101, cliente_id: 10, valor: 688.9, status: 'aprovado' },
  { id: 102, cliente_id: 11, valor: 179.0, status: 'faturado' },
];

const MISSOES = [
  {
    id: 'm1',
    nivel: 'Base',
    titulo: '1. Consultar o catálogo de produtos',
    desc: 'Faça uma requisição de leitura para listar os produtos disponíveis na API e confirme o retorno 200 OK.',
    dica: 'Use o método voltado apenas para leitura de dados e chame o recurso de produtos em api.loja.local.',
    cenario: {
      metodo: 'GET',
      url: 'https://api.loja.local/produtos',
      auth: '',
      contentType: 'application/json',
      origin: '',
      body: '',
    },
  },
  {
    id: 'm2',
    nivel: 'Base',
    titulo: '2. Corrigir uma URL que retorna 404',
    desc: 'O sistema está chamando a rota do cliente 10 e recebendo 404 Not Found. Descubra o erro no caminho e obtenha 200 OK.',
    dica: 'Em APIs REST, coleções costumam usar o nome no plural. Compare a URL quebrada com o padrão usado em /produtos.',
    cenario: {
      metodo: 'GET',
      url: 'https://api.loja.local/cliente/10',
      auth: '',
      contentType: 'application/json',
      origin: '',
      body: '',
    },
  },
  {
    id: 'm3',
    nivel: 'Intermediário',
    titulo: '3. Acessar rota protegida com autenticação',
    desc: 'Consulte a lista de pedidos em /pedidos enviando a credencial no cabeçalho HTTP correto para sair do erro 401.',
    dica: 'Quando a API devolve 401 Unauthorized, falta o cabeçalho Authorization no formato Bearer seguido do token de usuário padrão listado no painel.',
    cenario: {
      metodo: 'GET',
      url: 'https://api.loja.local/pedidos',
      auth: '',
      contentType: 'application/json',
      origin: '',
      body: '',
    },
  },
  {
    id: 'm4',
    nivel: 'Intermediário',
    titulo: '4. Criar um novo pedido com JSON válido',
    desc: 'Envie uma requisição de criação em /pedidos informando cliente_id e valor numéricos para obter 201 Created.',
    dica: 'Verifique se o método HTTP é o de criação, se o token Bearer está preenchido e se o Body JSON contém os dois campos obrigatórios sem erro de sintaxe.',
    cenario: {
      metodo: 'POST',
      url: 'https://api.loja.local/pedidos',
      auth: 'Bearer token-valido',
      contentType: 'application/json',
      origin: '',
      body: '{\n  "cliente_id": 10\n}',
    },
  },
  {
    id: 'm5',
    nivel: 'Intermediário',
    titulo: '5. Diferenciar 403 Forbidden de acesso administrativo',
    desc: 'Primeiro chame /admin/relatorios com a credencial comum para observar o 403 Forbidden; depois repita com a credencial de administrador para obter 200 OK.',
    dica: '403 significa que a API reconhece o usuário, mas o perfil não tem permissão. Faça uma chamada com o token comum e, em seguida, troque para o token de administrador.',
    cenario: {
      metodo: 'GET',
      url: 'https://api.loja.local/admin/relatorios',
      auth: 'Bearer token-valido',
      contentType: 'application/json',
      origin: '',
      body: '',
    },
  },
  {
    id: 'm6',
    nivel: 'Produção',
    titulo: '6. Diagnosticar 502 Bad Gateway e recuperar o serviço',
    desc: 'Investigue a falha em /pagamentos/status lendo os headers da resposta, recupere o serviço afetado no painel da API e confirme 200 OK.',
    dica: '502 indica que o proxy reverso está ativo, mas o serviço atrás dele parou. Leia o header X-Upstream-Service na resposta e reinicie o serviço no painel acima.',
    cenario: {
      metodo: 'GET',
      url: 'https://api.loja.local/pagamentos/status',
      auth: '',
      contentType: 'application/json',
      origin: '',
      body: '',
    },
  },
  {
    id: 'm7',
    nivel: 'Produção',
    titulo: '7. Resolver bloqueio de CORS no backend',
    desc: 'Teste /produtos simulando uma chamada vinda de https://painel.loja.local no header Origin, libere a origem no controle de CORS da API e obtenha 200 OK.',
    dica: 'O bloqueio de CORS é resolvido no servidor da API, não no navegador. Adicione a origem bloqueada no controle de CORS no painel superior e envie a requisição novamente.',
    cenario: {
      metodo: 'GET',
      url: 'https://api.loja.local/produtos',
      auth: '',
      contentType: 'application/json',
      origin: 'https://painel.loja.local',
      body: '',
    },
  },
];

function normalizarCaminho(urlBruta) {
  const limpa = String(urlBruta || '').trim();
  if (!limpa) return { valido: false, host: '', path: '' };
  if (limpa.startsWith('/')) {
    return { valido: true, host: 'api.loja.local', path: limpa.replace(/\/+$/, '') || '/' };
  }
  try {
    const u = new URL(limpa);
    return {
      valido: u.hostname === 'api.loja.local',
      host: u.hostname,
      path: u.pathname.replace(/\/+$/, '') || '/',
    };
  } catch {
    return { valido: false, host: '', path: '' };
  }
}

function normalizarOrigem(origem) {
  return String(origem || '').trim().toLowerCase().replace(/\/+$/, '');
}

function classeStatus(codigo) {
  if (codigo === 'CORS') return 's-cors';
  if (codigo >= 200 && codigo < 300) return 's-2xx';
  if (codigo >= 400 && codigo < 500) return 's-4xx';
  return 's-5xx';
}

function criarSimulador(host) {
  let estado = {
    pagamentosOnline: false,
    origensCors: ['https://app.loja.local'],
    pedidos: PEDIDOS_INICIAIS.map((p) => ({ ...p })),
    concluidas: new Set(),
    m5Viu403: false,
    m7ViuCors: false,
    ultimaResposta: null,
    mensagem: '',
    mensagemTipo: '',
    historico: [],
  };

  host.innerHTML = `
    <div class="http-sim">
      <div class="http-sim-topo">
        <div class="http-sim-titulo">
          <span>API &amp; HTTP Inspector</span>
          <span class="http-sim-badge">api.loja.local</span>
        </div>
        <div class="http-sim-topo-acoes">
          <span class="http-sim-pill prog" data-el="prog">0 / 7 missões</span>
          <span class="http-sim-pill erro" data-el="pill-srv">pagamentos: DOWN</span>
          <button type="button" class="http-sim-btn-reset" data-el="reset">Reiniciar lab</button>
        </div>
      </div>

      <div class="http-sim-infra">
        <div class="http-sim-infra-card">
          <div class="http-sim-infra-tit"><span>Credenciais de teste</span></div>
          <div class="http-sim-cred-lista">
            <span>Usuário comum: <code>token-valido</code></span>
            <span>Administrador: <code>token-admin</code></span>
          </div>
        </div>

        <div class="http-sim-infra-card">
          <div class="http-sim-infra-tit">
            <span>Status dos serviços</span>
            <span data-el="srv-badge">porta 3002</span>
          </div>
          <div class="http-sim-srv-linha">
            <span class="http-sim-srv-estado" data-el="srv-estado">
              <span class="http-sim-ponto off"></span> servico-pagamentos: parado
            </span>
            <button type="button" class="http-sim-btn-mini" data-el="btn-reiniciar-srv">
              Reiniciar serviço de pagamentos
            </button>
          </div>
        </div>

        <div class="http-sim-infra-card">
          <div class="http-sim-infra-tit"><span>Controle de CORS da API</span></div>
          <div class="http-sim-cors-form">
            <input type="text" data-el="cors-input" placeholder="https://origem-do-site" aria-label="Origem para liberar no CORS" />
            <button type="button" class="http-sim-btn-mini" data-el="btn-cors">Liberar</button>
          </div>
          <div class="http-sim-cors-tags" data-el="cors-tags"></div>
        </div>
      </div>

      <div class="http-sim-req">
        <div class="http-sim-barra">
          <select class="http-sim-metodo m-GET" data-el="metodo" aria-label="Método HTTP">
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>
          <input type="text" class="http-sim-url" data-el="url" value="https://api.loja.local/produtos" aria-label="URL da requisição" />
          <button type="button" class="http-sim-enviar" data-el="enviar">Enviar requisição</button>
        </div>

        <div class="http-sim-editores">
          <div class="http-sim-box">
            <div class="http-sim-box-cab">
              <span class="http-sim-sub">Headers da requisição</span>
            </div>
            <div class="http-sim-header-linha">
              <label for="http-h-auth">Authorization</label>
              <input id="http-h-auth" type="text" data-el="h-auth" placeholder="Bearer ..." autocomplete="off" />
            </div>
            <div class="http-sim-header-linha">
              <label for="http-h-ct">Content-Type</label>
              <input id="http-h-ct" type="text" data-el="h-ct" value="application/json" autocomplete="off" />
            </div>
            <div class="http-sim-header-linha">
              <label for="http-h-origin">Origin</label>
              <input id="http-h-origin" type="text" data-el="h-origin" placeholder="Opcional (ex.: https://...)" autocomplete="off" />
            </div>
          </div>

          <div class="http-sim-box">
            <div class="http-sim-box-cab">
              <span class="http-sim-sub">Body (JSON)</span>
              <span class="http-sim-json-status" data-el="json-status">Opcional em GET</span>
            </div>
            <textarea class="http-sim-body" data-el="body" spellcheck="false" placeholder='{"cliente_id": 10, "valor": 150}'></textarea>
          </div>
        </div>
      </div>

      <div class="http-sim-res" data-el="res-area">
        <div class="http-sim-res-topo">
          <span class="http-sim-sub">Resposta ao vivo</span>
          <div class="http-sim-res-meta" data-el="res-meta">
            <span class="http-sim-status-badge">Aguardando envio</span>
          </div>
        </div>
        <div class="http-sim-aviso" data-el="aviso" hidden></div>
        <div class="http-sim-res-grid">
          <div class="http-sim-res-bloco">
            <div class="http-sim-res-bloco-cab">Headers de resposta</div>
            <ul class="http-sim-res-headers" data-el="res-headers">
              <li>Clique em <strong>Enviar requisição</strong> para inspecionar os cabeçalhos.</li>
            </ul>
          </div>
          <div class="http-sim-res-bloco">
            <div class="http-sim-res-bloco-cab">Body (JSON)</div>
            <pre class="http-sim-res-json" data-el="res-json"><code>// Nenhuma resposta recebida ainda.</code></pre>
          </div>
        </div>
      </div>

      <div class="http-sim-missoes">
        <div class="http-sim-missoes-cab">
          <span class="http-sim-sub">Missões progressivas (Base -> Intermediário -> Produção)</span>
          <span class="http-sim-tempo" data-el="missoes-cont">0 de 7 concluídas</span>
        </div>
        <div class="http-sim-barra-prog"><span data-el="barra-prog" style="width:0%"></span></div>
        <div class="http-sim-fim" data-el="fim" hidden>
          Todas as 7 missões concluídas. Você diagnosticou rotas 404, autenticação 401, validação 400/201, permissão 403, falha de upstream 502 e bloqueio de CORS na prática.
        </div>
        <ul class="http-sim-lista-missoes" data-el="lista-missoes"></ul>
      </div>

      <div class="http-sim-hist">
        <span class="http-sim-sub">Histórico recente (Network)</span>
        <div class="http-sim-hist-lista" data-el="hist-lista">
          <span class="http-sim-tempo">Nenhuma requisição enviada ainda.</span>
        </div>
      </div>
    </div>
  `;

  const q = (nome) => host.querySelector(`[data-el="${nome}"]`);
  const elMetodo = q('metodo');
  const elUrl = q('url');
  const elAuth = q('h-auth');
  const elCt = q('h-ct');
  const elOrigin = q('h-origin');
  const elBody = q('body');
  const elJsonStatus = q('json-status');
  const elCorsInput = q('cors-input');

  function atualizarStatusJson() {
    const metodo = elMetodo.value;
    const raw = elBody.value.trim();
    if (!raw) {
      elJsonStatus.textContent = metodo === 'GET' || metodo === 'DELETE' ? 'Opcional em ' + metodo : 'Body vazio';
      elJsonStatus.className = 'http-sim-json-status';
      return;
    }
    try {
      JSON.parse(raw);
      elJsonStatus.textContent = 'JSON válido';
      elJsonStatus.className = 'http-sim-json-status ok';
    } catch {
      elJsonStatus.textContent = 'JSON inválido';
      elJsonStatus.className = 'http-sim-json-status erro';
    }
  }

  function renderInfra() {
    const pillSrv = q('pill-srv');
    const srvEstado = q('srv-estado');
    const btnSrv = q('btn-reiniciar-srv');

    if (estado.pagamentosOnline) {
      pillSrv.textContent = 'pagamentos: ONLINE';
      pillSrv.className = 'http-sim-pill ok';
      srvEstado.innerHTML = '<span class="http-sim-ponto on"></span> servico-pagamentos: online';
      btnSrv.disabled = true;
      btnSrv.textContent = 'Serviço ativo';
    } else {
      pillSrv.textContent = 'pagamentos: DOWN';
      pillSrv.className = 'http-sim-pill erro';
      srvEstado.innerHTML = '<span class="http-sim-ponto off"></span> servico-pagamentos: parado';
      btnSrv.disabled = false;
      btnSrv.textContent = 'Reiniciar serviço de pagamentos';
    }

    q('cors-tags').innerHTML = estado.origensCors
      .map((orig) => `<span class="http-sim-cors-tag">${esc(orig)}</span>`)
      .join('');
  }

  function renderMissoes() {
    const total = MISSOES.length;
    const feitas = estado.concluidas.size;
    q('prog').textContent = `${feitas} / ${total} missões`;
    q('missoes-cont').textContent = `${feitas} de ${total} concluídas`;
    q('barra-prog').style.width = `${Math.round((feitas / total) * 100)}%`;
    q('fim').hidden = feitas < total;

    q('lista-missoes').innerHTML = MISSOES.map((m) => {
      const ok = estado.concluidas.has(m.id);
      let etapaExtra = '';
      if (m.id === 'm5' && !ok && estado.m5Viu403) {
        etapaExtra = '<span class="http-sim-missao-etapa">Passo 1/2 concluído (403 observado). Agora teste com a credencial de administrador.</span>';
      }
      if (m.id === 'm7' && !ok && estado.m7ViuCors) {
        etapaExtra = '<span class="http-sim-missao-etapa">Bloqueio de CORS identificado. Libere a origem no painel superior e refaça o envio.</span>';
      }
      return `
        <li class="http-sim-missao ${ok ? 'feita' : ''}">
          <span class="http-sim-check" aria-hidden="true">${ok ? '✓' : '○'}</span>
          <div class="http-sim-missao-corpo">
            <div class="http-sim-missao-tit">
              <span class="${classeNivel(m.nivel)}">${esc(m.nivel)}</span>
              ${esc(m.titulo)}
            </div>
            <div class="http-sim-missao-sub">${esc(m.desc)}</div>
            ${etapaExtra}
            <details class="sim-dica-box">
              <summary>Ver dica</summary>
              <p>${esc(m.dica)}</p>
            </details>
          </div>
          <button type="button" class="http-sim-btn-cenario" data-carregar="${esc(m.id)}">Carregar cenário</button>
        </li>
      `;
    }).join('');
  }

  function renderHistorico() {
    const elHist = q('hist-lista');
    if (!estado.historico.length) {
      elHist.innerHTML = '<span class="http-sim-tempo">Nenhuma requisição enviada ainda.</span>';
      return;
    }
    elHist.innerHTML = estado.historico
      .map((h) => `<span class="http-sim-hist-item">${esc(h.metodo)} ${esc(h.path)} -> ${esc(h.statusTexto)}</span>`)
      .join('');
  }

  function renderResposta() {
    const r = estado.ultimaResposta;
    const elAviso = q('aviso');
    if (estado.mensagem) {
      elAviso.hidden = false;
      elAviso.className = `http-sim-aviso ${estado.mensagemTipo}`;
      elAviso.textContent = estado.mensagem;
    } else {
      elAviso.hidden = true;
    }

    if (!r) return;
    const badgeCls = classeStatus(r.status);
    q('res-meta').innerHTML = `
      <span class="http-sim-status-badge ${badgeCls}">${esc(r.statusTexto)}</span>
      <span class="http-sim-tempo">${r.ms} ms</span>
      <span class="http-sim-tempo">${r.bytes} B</span>
    `;

    q('res-headers').innerHTML = Object.entries(r.headers)
      .map(([k, v]) => `<li><span class="hk">${esc(k)}:</span> ${esc(v)}</li>`)
      .join('');

    q('res-json').innerHTML = `<code>${formatarJsonColorido(r.body)}</code>`;
  }

  function simularRequisicao() {
    const metodo = elMetodo.value;
    const urlInfo = normalizarCaminho(elUrl.value);
    const auth = elAuth.value.trim();
    const ct = elCt.value.trim();
    const originBruto = elOrigin.value.trim();
    const origin = normalizarOrigem(originBruto);
    const bodyTexto = elBody.value.trim();

    const tempoBase = 24 + Math.floor(Math.random() * 65);
    const headersBase = {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Server': 'api.loja.local',
      'X-Proxy': 'nginx/1.24',
    };

    const concluir = (id, msg) => {
      if (!estado.concluidas.has(id)) {
        estado.concluidas.add(id);
        estado.mensagem = msg;
        estado.mensagemTipo = 'ok';
      }
    };

    estado.mensagem = '';
    estado.mensagemTipo = '';

    // 1. Validar host
    if (!urlInfo.valido) {
      const res = {
        status: 404,
        statusTexto: '404 Not Found',
        ms: tempoBase,
        headers: headersBase,
        body: {
          erro: 'Host ou URL inválida',
          detalhe: 'Use o endereço https://api.loja.local seguido da rota desejada.',
        },
      };
      registrarResposta(metodo, urlInfo.path || elUrl.value, res);
      return;
    }

    const path = urlInfo.path;

    // 2. Checagem de CORS se o header Origin foi enviado
    if (origin) {
      if (!estado.origensCors.includes(origin)) {
        if (path === '/produtos' && origin === 'https://painel.loja.local') {
          estado.m7ViuCors = true;
          estado.mensagem = 'O navegador bloqueou a leitura da resposta por politica de CORS. Veja os detalhes e ajuste o controle de CORS da API.';
          estado.mensagemTipo = 'alerta';
        }
        const res = {
          status: 'CORS',
          statusTexto: 'CORS Blocked',
          ms: 14 + Math.floor(Math.random() * 20),
          headers: {
            'X-Browser-Security': 'CORS policy enforced',
            'Origin-Enviada': originBruto,
            'Access-Control-Allow-Origin': '(ausente para esta origem)',
          },
          body: {
            erro: 'Blocked by CORS policy',
            mensagem: `Access to fetch at 'https://api.loja.local${path}' from origin '${originBruto}' has been blocked by CORS policy.`,
            causa: 'O servidor da API não retornou Access-Control-Allow-Origin autorizando essa origem.',
          },
        };
        registrarResposta(metodo, path, res);
        return;
      } else {
        headersBase['Access-Control-Allow-Origin'] = origin;
        headersBase['Vary'] = 'Origin';
      }
    }

    // 3. Roteamento da API simulada
    let status = 200;
    let statusTexto = '200 OK';
    let body = {};
    const headers = { ...headersBase };

    if (path === '/produtos') {
      if (metodo === 'GET') {
        body = { total: PRODUTOS_INICIAIS.length, itens: PRODUTOS_INICIAIS };
        concluir('m1', 'Missão 1 concluída: catálogo de produtos retornado com 200 OK.');
        if (origin === 'https://painel.loja.local' && estado.origensCors.includes('https://painel.loja.local')) {
          concluir('m7', 'Missão 7 concluída: origem liberada no CORS e requisição respondida com 200 OK.');
        }
      } else {
        status = 403;
        statusTexto = '403 Forbidden';
        body = { erro: 'Operação não permitida', detalhe: 'A rota /produtos aceita apenas consultas GET neste ambiente.' };
      }
    } else if (path === '/cliente/10') {
      status = 404;
      statusTexto = '404 Not Found';
      body = {
        erro: 'Rota não encontrada',
        caminho_chamado: '/cliente/10',
        dica_servidor: 'Verifique a grafia do recurso na URL. Coleções desta API usam nomes no plural.',
      };
    } else if (/^\/clientes\/(\d+)$/.test(path)) {
      const id = Number(path.split('/')[2]);
      const cli = CLIENTES_INICIAIS.find((c) => c.id === id);
      if (!cli) {
        status = 404;
        statusTexto = '404 Not Found';
        body = { erro: 'Cliente não encontrado', id };
      } else if (metodo !== 'GET') {
        status = 400;
        statusTexto = '400 Bad Request';
        body = { erro: 'Use GET para consultar os dados do cliente.' };
      } else {
        body = cli;
        if (id === 10) {
          concluir('m2', 'Missão 2 concluída: URL corrigida para /clientes/10 retornando 200 OK.');
        }
      }
    } else if (path === '/pedidos') {
      const tokenValido = auth === 'Bearer token-valido' || auth === 'Bearer token-admin';
      if (!tokenValido) {
        status = 401;
        statusTexto = '401 Unauthorized';
        headers['WWW-Authenticate'] = 'Bearer realm="api.loja.local"';
        body = {
          erro: 'Não autenticado',
          detalhe: 'Envie o cabeçalho Authorization com um token Bearer válido.',
        };
      } else if (metodo === 'GET') {
        body = { total: estado.pedidos.length, pedidos: estado.pedidos };
        concluir('m3', 'Missão 3 concluída: rota protegida /pedidos acessada com Bearer token.');
      } else if (metodo === 'POST') {
        if (!ct.toLowerCase().includes('application/json')) {
          status = 400;
          statusTexto = '400 Bad Request';
          body = { erro: 'Content-Type inválido', detalhe: 'Defina Content-Type como application/json.' };
        } else {
          let parsed = null;
          try {
            parsed = JSON.parse(bodyTexto || '');
          } catch {
            parsed = null;
          }
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            status = 400;
            statusTexto = '400 Bad Request';
            body = { erro: 'JSON malformado', detalhe: 'Envie um objeto JSON válido no corpo da requisição.' };
          } else {
            const faltando = [];
            if (typeof parsed.cliente_id !== 'number' || Number.isNaN(parsed.cliente_id)) faltando.push('cliente_id (numérico)');
            if (typeof parsed.valor !== 'number' || Number.isNaN(parsed.valor) || parsed.valor <= 0) faltando.push('valor (numérico > 0)');
            if (faltando.length) {
              status = 400;
              statusTexto = '400 Bad Request';
              body = {
                erro: 'Campos obrigatórios ausentes ou inválidos',
                campos: faltando,
              };
            } else {
              const novo = {
                id: 100 + estado.pedidos.length + 1,
                cliente_id: parsed.cliente_id,
                valor: parsed.valor,
                status: 'criado',
              };
              estado.pedidos.push(novo);
              status = 201;
              statusTexto = '201 Created';
              headers['Location'] = `/pedidos/${novo.id}`;
              body = { mensagem: 'Pedido criado com sucesso', pedido: novo };
              concluir('m4', 'Missão 4 concluída: pedido criado via POST /pedidos com retorno 201 Created.');
            }
          }
        }
      } else {
        status = 400;
        statusTexto = '400 Bad Request';
        body = { erro: `Método ${metodo} não suportado em /pedidos.` };
      }
    } else if (path === '/admin/relatorios') {
      if (!auth || (auth !== 'Bearer token-valido' && auth !== 'Bearer token-admin')) {
        status = 401;
        statusTexto = '401 Unauthorized';
        headers['WWW-Authenticate'] = 'Bearer realm="api.loja.local"';
        body = { erro: 'Não autenticado', detalhe: 'Informe um token Bearer no header Authorization.' };
      } else if (auth === 'Bearer token-valido') {
        status = 403;
        statusTexto = '403 Forbidden';
        headers['X-Required-Role'] = 'admin';
        body = {
          erro: 'Acesso negado',
          perfil_atual: 'usuario-comum',
          detalhe: 'Sua sessão é válida, mas esta rota exige perfil de administrador.',
        };
        if (!estado.concluidas.has('m5')) {
          estado.m5Viu403 = true;
          estado.mensagem = '403 Forbidden observado com sucesso. Agora repita a chamada com a credencial de administrador.';
          estado.mensagemTipo = 'alerta';
        }
      } else {
        body = {
          relatorio: 'Fechamento mensal',
          perfil: 'admin',
          faturamento_total: 48920.5,
          pedidos_ativos: estado.pedidos.length,
        };
        if (estado.m5Viu403) {
          concluir('m5', 'Missão 5 concluída: você confirmou o 403 com usuário comum e liberou com perfil admin.');
        } else if (!estado.concluidas.has('m5')) {
          estado.mensagem = '200 OK obtido com admin. Para concluir a missão 5, teste também com token-valido para observar o 403 Forbidden e depois volte ao admin.';
          estado.mensagemTipo = 'alerta';
        }
      }
    } else if (path === '/pagamentos/status') {
      if (!estado.pagamentosOnline) {
        status = 502;
        statusTexto = '502 Bad Gateway';
        headers['X-Upstream-Service'] = 'servico-pagamentos';
        headers['X-Upstream-Target'] = '127.0.0.1:3002';
        headers['X-Upstream-Error'] = 'ECONNREFUSED';
        body = {
          erro: 'Bad Gateway',
          mensagem: 'O proxy reverso não conseguiu conectar ao serviço interno de pagamentos.',
          acao_sugerida: 'Verifique os headers de resposta e o status do serviço no painel da API.',
        };
      } else {
        headers['X-Upstream-Service'] = 'servico-pagamentos';
        headers['X-Upstream-Status'] = 'healthy';
        body = {
          servico: 'servico-pagamentos',
          status: 'online',
          gateway: 'operacional',
          latencia_ms: 19,
        };
        concluir('m6', 'Missão 6 concluída: serviço de pagamentos reiniciado e rota recuperada para 200 OK.');
      }
    } else if (path === '/erro-simulado') {
      status = 500;
      statusTexto = '500 Internal Server Error';
      body = { erro: 'Falha interna inesperada no servidor de aplicação.' };
    } else {
      status = 404;
      statusTexto = '404 Not Found';
      body = { erro: 'Endpoint não encontrado', caminho: path };
    }

    registrarResposta(metodo, path, { status, statusTexto, ms: tempoBase, headers, body });
  }

  function registrarResposta(metodo, path, res) {
    const bytes = new TextEncoder().encode(JSON.stringify(res.body)).length;
    estado.ultimaResposta = { ...res, bytes };
    estado.historico.unshift({ metodo, path, statusTexto: res.statusTexto });
    if (estado.historico.length > 6) estado.historico.pop();
    renderResposta();
    renderMissoes();
    renderHistorico();
  }

  // Eventos
  elMetodo.addEventListener('change', () => {
    elMetodo.className = `http-sim-metodo m-${elMetodo.value}`;
    atualizarStatusJson();
  });

  elBody.addEventListener('input', atualizarStatusJson);

  q('enviar').addEventListener('click', simularRequisicao);

  elUrl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') simularRequisicao();
  });

  q('btn-reiniciar-srv').addEventListener('click', () => {
    estado.pagamentosOnline = true;
    estado.mensagem = 'Serviço de pagamentos reiniciado na porta 3002. Reenvie a requisição para validar o 200 OK.';
    estado.mensagemTipo = 'alerta';
    renderInfra();
    renderResposta();
  });

  function adicionarOrigemCors() {
    const valor = normalizarOrigem(elCorsInput.value);
    if (!valor || !/^https?:\/\/.+/.test(valor)) {
      estado.mensagem = 'Informe uma origem válida começando com http:// ou https:// (sem barra no final).';
      estado.mensagemTipo = 'alerta';
      renderResposta();
      return;
    }
    if (!estado.origensCors.includes(valor)) {
      estado.origensCors.push(valor);
    }
    elCorsInput.value = '';
    estado.mensagem = `Origem ${valor} adicionada à lista de CORS da API. Reenvie a requisição para testar.`;
    estado.mensagemTipo = 'alerta';
    renderInfra();
    renderResposta();
  }

  q('btn-cors').addEventListener('click', adicionarOrigemCors);
  elCorsInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') adicionarOrigemCors();
  });

  q('lista-missoes').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-carregar]');
    if (!btn) return;
    const missao = MISSOES.find((m) => m.id === btn.dataset.carregar);
    if (!missao) return;
    elMetodo.value = missao.cenario.metodo;
    elMetodo.className = `http-sim-metodo m-${missao.cenario.metodo}`;
    elUrl.value = missao.cenario.url;
    elAuth.value = missao.cenario.auth;
    elCt.value = missao.cenario.contentType;
    elOrigin.value = missao.cenario.origin;
    elBody.value = missao.cenario.body;
    atualizarStatusJson();
    estado.mensagem = `Cenário carregado para "${missao.titulo}". Envie a requisição para investigar e resolver.`;
    estado.mensagemTipo = 'alerta';
    renderResposta();
    host.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  q('reset').addEventListener('click', () => {
    estado = {
      pagamentosOnline: false,
      origensCors: ['https://app.loja.local'],
      pedidos: PEDIDOS_INICIAIS.map((p) => ({ ...p })),
      concluidas: new Set(),
      m5Viu403: false,
      m7ViuCors: false,
      ultimaResposta: null,
      mensagem: '',
      mensagemTipo: '',
      historico: [],
    };
    elMetodo.value = 'GET';
    elMetodo.className = 'http-sim-metodo m-GET';
    elUrl.value = 'https://api.loja.local/produtos';
    elAuth.value = '';
    elCt.value = 'application/json';
    elOrigin.value = '';
    elBody.value = '';
    q('res-meta').innerHTML = '<span class="http-sim-status-badge">Aguardando envio</span>';
    q('res-headers').innerHTML = '<li>Clique em <strong>Enviar requisição</strong> para inspecionar os cabeçalhos.</li>';
    q('res-json').innerHTML = '<code>// Nenhuma resposta recebida ainda.</code>';
    atualizarStatusJson();
    renderInfra();
    renderMissoes();
    renderHistorico();
    renderResposta();
  });

  atualizarStatusJson();
  renderInfra();
  renderMissoes();
  renderHistorico();
}

export function montarHttpSim(raiz = document) {
  const hosts = raiz.querySelectorAll('[data-http-sim]');
  hosts.forEach((host) => {
    if (host.dataset.httpSimMontado === '1') return;
    host.dataset.httpSimMontado = '1';
    criarSimulador(host);
  });
}
