// Laboratório de requisições: monta o pedido, vê até onde ele vai e quem respondeu.
import './praticas.css';
import './httpSim.css';
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const HOST = 'https://api.loja.example', ORIGEM = 'https://painel.example';
export const TOKENS = { 'tok-ana': 'comum', 'tok-admin': 'admin' };
const PROD = { 1: { id: 1, nome: 'Teclado ABNT2', preco: 289.9 }, 2: { id: 2, nome: 'Switch 8 portas', preco: 179 }, 3: { id: 3, nome: 'SSD NVMe 1 TB', preco: 399.5 } };
const NOMES = { 200: 'OK', 201: 'Created', 204: 'No Content', 304: 'Not Modified', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 415: 'Unsupported Media Type', 422: 'Unprocessable Content', 429: 'Too Many Requests', 502: 'Bad Gateway' };

// ate: 0 navegador, 1 proxy, 2 API, 3 banco. olhe: cabeçalho que explica a resposta
export function responder(q, e) {
  const h = Object.fromEntries(q.headers.map(([k, v]) => [k.trim().toLowerCase(), v.trim()])), path = q.path.trim().replace(/\/+$/, '') || '/';
  const r = (s, ate, porque, body = null, head = {}, olhe = null) => ({ s, nome: NOMES[s], ate, porque, body, head: { ...(body ? { 'content-type': 'application/json; charset=utf-8' } : {}), ...head }, olhe });
  if (e.limite && path === '/login' && q.metodo === 'POST') return r(429, 1, 'O proxy segurou você antes da API: foram tentativas demais. Ele diz quanto tempo esperar.', { erro: 'limite de tentativas' }, { 'retry-after': '5' }, 'retry-after');
  if (path.startsWith('/pagamentos')) return e.pagamentos ? r(200, 3, 'O proxy voltou a achar o serviço e a resposta veio até o fim.', { status: 'online', fila: 0 }) : r(502, 1, 'O proxy está de pé, mas o serviço atrás dele não atendeu. Mudar o seu pedido não resolve: o conserto é no servidor.', null, { server: 'nginx', 'content-type': 'text/html', 'x-upstream': 'pagamentos:3002 (connection refused)' }, 'x-upstream');
  if (h.origin && h.origin !== HOST && !e.cors) return { ...r(200, 2, 'A API respondeu 200, e mesmo assim o navegador não entregou os dados ao site. Falta ela dizer que aceita essa origem.', { bloqueado: 'o navegador escondeu esta resposta' }, {}, null), cors: true };
  const libera = h.origin ? { 'access-control-allow-origin': h.origin } : {};
  if (path === '/login') return q.metodo === 'POST' ? r(200, 3, 'Passou o tempo e o proxy deixou entrar de novo.', { token: 'tok-ana' }) : r(405, 2, 'O endereço existe, mas não com esse método.', { erro: 'use POST' }, { allow: 'POST' }, 'allow');
  const m = path.match(/^\/produtos(?:\/(\d+))?$/);
  if (!m && path !== '/pedidos') return r(404, 2, 'A API foi encontrada, mas não tem nada neste caminho. Confira plural, barra e número.', { erro: 'rota não encontrada', caminho: path });
  const perfil = TOKENS[(h.authorization || '').replace(/^Bearer\s+/i, '')], bearer = /^Bearer\s+\S/i.test(h.authorization || '');
  if ((path === '/pedidos' || q.metodo !== 'GET') && !(perfil && bearer)) return r(401, 2, 'A API não sabe quem você é. Falta a credencial, ou ela venceu.', { erro: 'token ausente ou inválido' }, { 'www-authenticate': 'Bearer' }, 'www-authenticate');
  if (q.metodo === 'GET') {
    if (path === '/pedidos') return r(200, 3, 'O token foi aceito. A API sabe quem é você e o que pode ver.', [{ id: 101, valor: 688.9 }, { id: 102, valor: 179 }]);
    if (!m[1]) return h['if-none-match'] === '"v7"' ? r(304, 2, 'Nada mudou desde a última vez. O navegador usa a cópia que já tem e o corpo nem viaja.', null, { etag: '"v7"' }, 'etag') : r(200, 3, 'Pedido entendido, dados no corpo. O ETag é a versão desta resposta.', Object.values(PROD), { etag: '"v7"', 'cache-control': 'no-cache', ...libera }, h.origin ? 'access-control-allow-origin' : 'etag');
    return PROD[m[1]] ? r(200, 3, 'O número no caminho escolhe um item da lista.', PROD[m[1]], libera) : r(404, 3, 'O caminho está certo, mas esse item não existe no banco.', { erro: 'produto não encontrado' });
  }
  if (q.metodo === 'DELETE') return m?.[1] ? (perfil === 'admin' ? r(204, 3, 'Apagado. O 204 avisa que não há corpo na resposta, e isso é normal.') : r(403, 2, 'A API sabe quem você é e mesmo assim não deixa. Entrar de novo não adianta: falta permissão.', { erro: 'exige perfil admin', perfil }, {})) : r(405, 2, 'Não dá para apagar a lista inteira.', { erro: 'informe o id' }, { allow: 'GET, POST' }, 'allow');
  if (q.metodo === 'POST' && path === '/pedidos') {
    if (!/^application\/json/.test(h['content-type'] || '')) return r(415, 2, 'O corpo pode até estar certo, mas o Content-Type diz que é outra coisa. A API nem tentou ler.', { erro: 'envie application/json' }, { accept: 'application/json' }, 'accept');
    let b; try { b = JSON.parse(q.body); } catch { return r(400, 2, 'O corpo não é um JSON válido. Procure aspas, vírgula ou chave faltando.', { erro: 'JSON malformado' }); }
    const falta = ['cliente_id', 'valor'].filter(k => typeof b?.[k] !== 'number');
    if (falta.length) return r(422, 2, 'O JSON está bem escrito, mas os dados não passam na regra. A API diz qual campo.', { erro: 'validação', campos: Object.fromEntries(falta.map(k => [k, 'obrigatório, número'])) });
    return r(201, 3, 'Criado no banco. O Location é o endereço do que acabou de nascer.', { id: 103, ...b }, { location: '/pedidos/103' }, 'location');
  }
  return r(405, 2, 'O caminho existe, mas não aceita esse método.', { erro: 'método não permitido' }, { allow: path === '/pedidos' ? 'GET, POST' : 'GET, DELETE' }, 'allow');
}
// a missão só fecha no endereço que ela pede: outro caminho que responda 200 não conta
const limpo = p => p.trim().replace(/\/+$/, '');
export const cumpriu = (mi, r, q) => mi.ok(r, q) && limpo(q.path) === (mi.alvo || limpo(mi.q.path));
const J = ['Content-Type', 'application/json'];
export const MISSOES_HTTP = [
  { t: 'Liste os produtos', d: 'Envie o pedido e veja até onde ele vai.', q: { metodo: 'GET', path: '/produtos', headers: [['Accept', 'application/json']], body: '' }, ok: r => r.s === 200, dica: 'Só clique em Enviar.' },
  { t: 'Abra só o produto 2', alvo: '/produtos/2', d: 'O link do sistema antigo dá 404. Corrija o caminho.', q: { metodo: 'GET', path: '/produto/2', headers: [['Accept', 'application/json']], body: '' }, ok: (r, q) => r.s === 200 && /\/2$/.test(q.path.trim()), dica: 'A lista era /produtos, no plural.' },
  { t: 'Veja os pedidos', d: 'Essa parte da API exige saber quem você é.', q: { metodo: 'GET', path: '/pedidos', headers: [['Accept', 'application/json']], body: '' }, ok: r => r.s === 200, dica: 'Use o botão "Token da Ana". Ele acrescenta o cabeçalho Authorization.' },
  { t: 'Conserte o JSON', d: 'Este pedido devia criar uma venda. Envie, leia o erro e corrija o corpo.', q: { metodo: 'POST', path: '/pedidos', headers: [J, ['Authorization', 'Bearer tok-ana']], body: '{\n  "cliente_id": 10\n  "valor": 150\n}' }, ok: r => r.s === 201, dica: 'Falta uma vírgula depois do 10.' },
  { t: 'Dois erros seguidos', d: 'Corrija o primeiro e a API mostra o segundo. Chegue ao 201.', q: { metodo: 'POST', path: '/pedidos', headers: [['Content-Type', 'text/plain'], ['Authorization', 'Bearer tok-ana']], body: '{\n  "cliente_id": 10\n}' }, ok: r => r.s === 201, dica: 'Content-Type vira application/json. Depois acrescente "valor": 150 no corpo, com vírgula antes.' },
  { t: 'Apague o produto 3', d: 'A Ana está logada e não consegue. Entenda o motivo e resolva.', q: { metodo: 'DELETE', path: '/produtos/3', headers: [['Authorization', 'Bearer tok-ana']], body: '' }, ok: r => r.s === 204, dica: '403 é falta de permissão. Use o token do administrador.' },
  { t: 'Não baixe de novo', d: 'Peça a lista e depois peça outra vez, provando que você já tem a versão atual. Chegue ao 304.', q: { metodo: 'GET', path: '/produtos', headers: [['Accept', 'application/json']], body: '' }, ok: r => r.s === 304, dica: 'Acrescente o cabeçalho If-None-Match com o valor do ETag, com aspas: "v7".' },
  { t: 'Bloqueado por insistir', d: 'O login foi tentado vezes demais. Descubra quanto esperar e tente de novo.', limite: true, q: { metodo: 'POST', path: '/login', headers: [J], body: '{ "usuario": "ana", "senha": "..." }' }, ok: r => r.s === 200, dica: 'O Retry-After está em segundos. Espere e envie outra vez.' },
  { t: 'Os pagamentos caíram', d: 'O cliente jura que o problema é a internet dele. Veja quem respondeu e conserte no lugar certo.', q: { metodo: 'GET', path: '/pagamentos/status', headers: [], body: '' }, ok: r => r.s === 200, dica: 'Depois do 502, ligue o serviço no próprio desenho.' },
  { t: 'Funciona no terminal, não no site', d: 'O painel da empresa chama a API de outro endereço. No curl abre, no navegador não.', q: { metodo: 'GET', path: '/produtos', headers: [['Origin', ORIGEM]], body: '' }, ok: r => r.s === 200 && !r.cors, dica: 'CORS se resolve na API. Libere a origem no desenho e envie de novo.' },
];
const curl = q => `curl -i${q.metodo === 'GET' ? '' : ` -X ${q.metodo}`} ${HOST}${q.path}${q.headers.filter(h => h[0]).map(([k, v]) => ` \\\n  -H '${k}: ${v}'`).join('')}${q.body.trim() && q.metodo !== 'GET' ? ` \\\n  -d '${q.body.replace(/\s+/g, ' ')}'` : ''}`;
const NOMES_NO = ['Navegador', 'Proxy, nginx', 'API', 'Banco de dados'];
// no celular os quatro pontos ficam mais juntos, para o desenho não encolher
const posicoes = () => (innerWidth < 700 ? [52, 162, 272, 382] : [70, 300, 530, 760]).map((x, i, l) => [x, l[3] < 400 && i === 3 ? 'Banco' : NOMES_NO[i]]);
export function montarHttpSim(raiz = document) {
  for (const h of raiz.querySelectorAll('[data-http-sim]')) if (!h.dataset.montado) { h.dataset.montado = '1'; montar(h); }
}
function montar(host) {
  let m = 0, q, e, res, feita, vendo = false, dica = false, espera = 0, indo = 0, relogio = 0;
  const abrir = i => { clearInterval(relogio); m = i; q = JSON.parse(JSON.stringify(MISSOES_HTTP[i].q)); e = { pagamentos: false, cors: false, limite: !!MISSOES_HTTP[i].limite }; res = null; feita = false; dica = false; espera = 0; indo = 0; };
  const cor = r => (r.cors ? 'ruim' : r.s < 400 ? 'ok' : r.s < 500 ? 'cli' : 'ruim');
  const mapa = () => {
    const NO = posicoes(), fimx = NO[3][0], ini = NO[0][0] + 44, alvo = res ? NO[res.ate][0] : 0, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desenho = [x => `<rect x="${x - 44}" y="42" width="88" height="60" rx="7" fill="#fff" stroke="#23263a" stroke-width="2.4"/><path d="M${x - 44} 58h88" stroke="#23263a" stroke-width="2"/><circle cx="${x - 34}" cy="50" r="3" fill="#c8423a"/><circle cx="${x - 24}" cy="50" r="3" fill="#f5c84b"/>`,
      x => `<rect x="${x - 40}" y="42" width="80" height="60" rx="7" fill="#d9ead9" stroke="#23263a" stroke-width="2.4"/><path d="M${x - 22} 62h34l-8-8M${x + 22} 82h-34l8 8" fill="none" stroke="#23263a" stroke-width="2.6"/>`,
      x => `<rect x="${x - 40}" y="42" width="80" height="60" rx="7" fill="#dcdaf7" stroke="#23263a" stroke-width="2.4"/><text x="${x}" y="80" text-anchor="middle" font-size="22" font-weight="700" fill="#23263a">{ }</text>`,
      x => `<path d="M${x - 34} 52v40c0 14 68 14 68 0V52" fill="#fbe6a6" stroke="#23263a" stroke-width="2.4"/><ellipse cx="${x}" cy="52" rx="34" ry="11" fill="#fff4cf" stroke="#23263a" stroke-width="2.4"/>`];
    return `<svg viewBox="0 0 ${fimx + (fimx > 500 ? 70 : 56)} 136" role="img" aria-label="${res ? `${NO[res.ate][1]} respondeu ${res.s}` : 'Navegador, proxy, API e banco'}"><path d="M${ini} 72H${fimx - 34}" stroke="#9aa0b0" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>${res ? `<path d="M${ini} 72H${alvo - 40}" stroke="${{ ok: '#2d9a55', cli: '#d98a00', ruim: '#c8423a' }[cor(res)]}" stroke-width="5"/>` : ''}
      ${NO.map(([x, n], i) => `<g opacity="${res && i > res.ate ? 0.38 : 1}">${desenho[i](x)}<text x="${x}" y="126" text-anchor="middle" font-size="15" font-weight="600" fill="#23263a">${n}</text></g>`).join('')}
      ${indo && res && !calmo ? `<g><animateMotion dur=".9s" fill="freeze" path="M${ini} 72H${alvo}" /><animate attributeName="opacity" values="1;1;0" keyTimes="0;.9;1" dur=".9s" fill="freeze"/><rect x="-15" y="-11" width="30" height="22" rx="4" fill="#f5c84b" stroke="#23263a" stroke-width="2.4"/><path d="M-15-9L0 3 15-9" fill="none" stroke="#23263a" stroke-width="2"/></g>` : ''}
      ${res ? `<g class="rq-selo${indo ? ' novo' : ''}" transform="translate(${alvo} 22)"><rect x="-38" y="-17" width="76" height="32" rx="16" fill="${{ ok: '#2d9a55', cli: '#f5c84b', ruim: '#c8423a' }[cor(res)]}" stroke="#23263a" stroke-width="2.4"/><text y="6" text-anchor="middle" font-size="18" font-weight="700" fill="${cor(res) === 'cli' ? '#23263a' : '#fff'}">${res.cors ? 'CORS' : res.s}</text></g>` : ''}</svg>
      ${res?.s === 502 && !e.pagamentos ? '<button type="button" class="pv-bt forte rq-no" style="--x:36.1%" data-a="ligar">Ligar o serviço de pagamentos</button>' : ''}${res?.cors && !e.cors ? `<button type="button" class="pv-bt forte rq-no" style="--x:63.9%" data-a="cors">Liberar ${ORIGEM.slice(8)} na API</button>` : ''}`;
  };
  const desenhar = foco => {
    const ms = MISSOES_HTTP[m], u = m === MISSOES_HTTP.length - 1;
    host.innerHTML = `<section class="cc rq" aria-label="Laboratório de requisições HTTP"><header class="cc-topo${feita ? ' feito' : ''}"><p role="status"><span>Missão ${m + 1} de ${MISSOES_HTTP.length}</span> <b>${feita ? 'Feito.' : ms.t + '.'}</b> ${feita ? (u ? 'Você passou pelos códigos que mais aparecem no trabalho.' : res.porque) : dica ? ms.dica : ms.d}</p>${feita ? `<button type="button" class="pv-bt forte" data-a="prox">${u ? 'Recomeçar' : 'Próxima missão'}</button>` : `<button type="button" class="pv-bt" data-a="dica">${dica ? 'Ver a missão' : 'Dica'}</button>`}</header>
      <div class="rq-mapa">${mapa()}</div>
      <div class="rq-lados"><form class="rq-ped"><div class="rq-linha"><select name="metodo" aria-label="Método" class="${q.metodo}">${['GET', 'POST', 'PUT', 'DELETE'].map(x => `<option${x === q.metodo ? ' selected' : ''}>${x}</option>`).join('')}</select><label class="rq-url"><span>api.loja.example</span><input name="path" value="${esc(q.path)}" aria-label="Caminho" spellcheck="false" autocomplete="off"></label><button class="pv-bt forte" data-a="enviar"${espera ? ' disabled' : ''}>${espera ? `Aguarde ${espera} s` : 'Enviar'}</button></div>
        <h4>Cabeçalhos</h4>${q.headers.map(([k, v], i) => `<div class="rq-h"><input data-h="${i}" data-c="0" value="${esc(k)}" aria-label="Nome do cabeçalho ${i + 1}" spellcheck="false" list="rq-nomes" autocomplete="off"><input data-h="${i}" data-c="1" value="${esc(v)}" aria-label="Valor do cabeçalho ${i + 1}" spellcheck="false" autocomplete="off"><button type="button" class="fw-x" data-tira="${i}" aria-label="Tirar cabeçalho ${i + 1}">×</button></div>`).join('')}
        <datalist id="rq-nomes">${['Accept', 'Authorization', 'Content-Type', 'If-None-Match', 'Origin'].map(x => `<option value="${x}">`).join('')}</datalist>
        <div class="rq-ch"><button type="button" data-a="novo">Novo cabeçalho</button><button type="button" data-t="tok-ana">Token da Ana</button><button type="button" data-t="tok-admin">Token do administrador</button></div>
        ${q.metodo === 'GET' || q.metodo === 'DELETE' ? '' : `<h4>Corpo</h4><textarea name="body" rows="4" spellcheck="false" aria-label="Corpo do pedido">${esc(q.body)}</textarea>`}
        <details class="rq-curl"${vendo ? ' open' : ''}><summary>O mesmo pedido no terminal</summary><pre>${esc(curl(q))}</pre></details></form>
      <div class="rq-res ${res ? cor(res) : ''}">${res ? `<p class="rq-st"><b>${res.s}</b> ${res.nome}</p><p class="rq-pq">${res.porque}</p><pre><span class="f">HTTP/1.1 ${res.s} ${res.nome}</span>\n${Object.entries(res.head).map(([k, v]) => `<span class="${k === res.olhe ? 'olhe' : ''}">${k}: ${esc(v)}</span>`).join('\n')}\n\n${res.body ? esc(JSON.stringify(res.body, null, 2)) : res.s === 502 ? '&lt;h1&gt;502 Bad Gateway&lt;/h1&gt;' : '(sem corpo)'}</pre>${res.cors ? '<pre class="rq-con">Console: blocked by CORS policy: No \'Access-Control-Allow-Origin\' header is present</pre>' : ''}` : '<p class="rq-vazio">A resposta aparece aqui, do jeito que chega pela rede.</p>'}</div></div></section>`;
    if (foco) host.querySelector(foco)?.focus({ preventScroll: true });
  };
  const enviar = () => {
    res = responder(q, e); indo = 1; if (cumpriu(MISSOES_HTTP[m], res, q)) feita = true; desenhar(feita ? '[data-a="prox"]' : '[data-a="enviar"]'); indo = 0;
    if (res.s === 429) { espera = 5; const bt = () => host.querySelector('[data-a="enviar"]'); bt().disabled = true; bt().textContent = 'Aguarde 5 s'; clearInterval(relogio); relogio = setInterval(() => { espera--; if (espera <= 0) { clearInterval(relogio); espera = 0; e.limite = false; } const b = bt(); if (b) { b.disabled = espera > 0; b.textContent = espera ? `Aguarde ${espera} s` : 'Enviar'; } }, 1000); }
  };
  host.addEventListener('submit', ev => { ev.preventDefault(); if (!espera) enviar(); });
  host.addEventListener('input', ev => { const t = ev.target, d = t.dataset; if (d.h) q.headers[d.h][d.c] = t.value; else if (t.name && t.name !== 'metodo') q[t.name] = t.value; const c = host.querySelector('.rq-curl pre'); if (c) c.textContent = curl(q); });
  host.addEventListener('change', ev => { if (ev.target.name === 'metodo') { q.metodo = ev.target.value; desenhar('[name="metodo"]'); } });
  host.addEventListener('toggle', ev => { if (ev.target.matches('.rq-curl')) vendo = ev.target.open; }, true);
  host.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.a === 'dica') { dica = !dica; desenhar('[data-a="dica"]'); } else if (d.a === 'prox') { abrir((m + 1) % MISSOES_HTTP.length); desenhar('[data-a="enviar"]'); }
    else if (d.a === 'novo') { q.headers.push(['', '']); desenhar(`[data-h="${q.headers.length - 1}"]`); } else if (d.tira) { q.headers.splice(+d.tira, 1); desenhar('[data-a="novo"]'); }
    else if (d.t) { const i = q.headers.findIndex(h => h[0].toLowerCase() === 'authorization'), v = ['Authorization', `Bearer ${d.t}`]; if (i < 0) q.headers.push(v); else q.headers[i] = v; desenhar(`[data-t="${d.t}"]`); }
    else if (d.a === 'ligar' || d.a === 'cors') { e[d.a === 'cors' ? 'cors' : 'pagamentos'] = true; enviar(); }
  });
  abrir(0); desenhar();
}
