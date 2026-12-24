// Navegador com o F12 aberto: a página em cima, a Rede, o Console e o Aplicativo embaixo.
import { molde, montarTodos, esc } from './simMolde.js';
import './f12Sim.css';
import { ACOES, CASOS_F12, pedidos, falhou, julgar } from './f12Core.js';
export const montarF12 = (raiz = document) => montarTodos(raiz, 'f12', montar);
const tempo = ms => ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(2).replace('.', ',')} s`;
function montar(host) {
  let c, est, linhas, aba, det, sel, prova, soFetch, novas;
  const m = molde(host, { classe: 'fc', nome: 'Navegador com ferramentas do desenvolvedor', missoes: CASOS_F12, dica: (n, k) => CASOS_F12[n].dicas[Math.min(k, 1)],
    corpo: `<div class="fc-nav"><div class="fc-url"><button type="button" data-f5 aria-label="Recarregar a página">↻</button><span></span></div><div class="fc-pag"></div></div>
      <div class="fc-dev"><div class="fc-abas" role="tablist"></div><div class="fc-cont"></div></div>
      <div class="fc-fim"><span class="fc-prova"></span><select aria-label="O que fazer"><option value="">O que fazer?</option>${ACOES.map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select><button type="button" class="ls-bt" data-aplica>Aplicar</button></div>`,
    aoAbrir: i => { c = CASOS_F12[i]; est = { ok: false, clicou: false, semCache: false }; linhas = pedidos(i, est); novas = 0; aba = 'rede'; det = 'cab'; sel = -1; prova = ''; soFetch = false; m.$('select').value = ''; m.$('.fc-pag').classList.remove('mudou'); tudo(); m.fala(c.gesto ? `Use a página: clique em ${c.gesto} e veja o que aparece embaixo.` : 'A página já carregou. Clique em uma linha para abrir.'); } });
  const { $ } = m;
  const pagina = () => { const u = est.ok && c.urlOk || c.url, seguro = u.startsWith('https'); $('.fc-url span').innerHTML = `<i class="${seguro ? '' : 'mau'}">${seguro ? 'Seguro' : 'Não seguro'}</i>${esc(u)}`; $('.fc-pag').innerHTML = c.tela(est.ok, est.clicou, est.semCache) + (c.gesto && !(est.ok && est.clicou && c.acao === 'https') ? `<button type="button" data-gesto>${c.gesto}</button>` : ''); };
  const cab = o => Object.entries(o || {}).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
  const DET = {
    cab: l => `<dl><dt>URL</dt><dd>${esc(l.url || new URL(l.tipo === 'fetch' ? `/api/${l.nome}` : l.tipo === 'document' ? '/' : `/assets/${l.nome}`, est.ok && c.urlOk || c.url).href)}</dd><dt>Método</dt><dd>${l.metodo || 'GET'}</dd><dt>Status</dt><dd>${l.status}</dd></dl><h6>Resposta</h6><dl>${cab(l.res) || '<dt>Content-Type</dt><dd>padrão do arquivo</dd>'}</dl>${Object.keys(l.req || {}).length ? `<h6>Pedido</h6><dl>${cab(l.req)}</dl>` : ''}`,
    envio: l => `<pre>${esc(l.envio || 'Este pedido não enviou corpo.')}</pre>`, corpo: l => `<pre>${esc(l.corpo || 'Conteúdo do arquivo.')}</pre>`,
    tempo: l => { const d = l.kb === '(disk cache)' ? 0 : 12, r = l.ms < 20 ? 0 : 8, e = Math.max(0, l.ms - d - r); return `<ul class="fc-tempo">${[['Conexão', r, 'a'], ['Espera pelo servidor', e, 'b'], ['Download', Math.min(d, l.ms), 'c']].map(([t, v, k]) => `<li><span>${t}</span><i class="${k}" style="width:${Math.max(1, v / l.ms * 100)}%"></i><b>${tempo(v)}</b></li>`).join('')}</ul>`; },
  };
  const rede = () => {
    const mx = Math.max(200, ...linhas.map(l => l.ms)), l = linhas[sel];
    return `<div class="fc-filtros"><button type="button" data-xhr aria-pressed="${soFetch}">Fetch/XHR</button><label><input type="checkbox" data-sc ${est.semCache ? 'checked' : ''}> Desativar cache</label></div><div class="fc-rede ${l ? 'aberta' : ''}"><div class="fc-tab"><table><thead><tr><th>Nome</th><th>Status</th><th>Tipo</th><th>Tamanho</th><th>Tempo</th><th></th></tr></thead><tbody>${linhas.map((x, i) => soFetch && x.tipo !== 'fetch' ? '' : `<tr class="${falhou(x) ? 'mau' : ''} ${i >= linhas.length - novas ? 'nova' : ''}" aria-selected="${i === sel}"><td><button type="button" data-l="${i}">${esc(x.nome)}</button></td><td>${x.status}</td><td>${x.tipo}</td><td>${x.kb}</td><td>${tempo(x.ms)}</td><td><i style="width:${Math.max(3, x.ms / mx * 100)}%"></i></td></tr>`).join('')}</tbody></table></div>${l ? `<div class="fc-det"><div class="fc-dabas" role="tablist">${[['cab', 'Cabeçalhos'], ['envio', 'Envio'], ['corpo', 'Resposta'], ['tempo', 'Tempo']].map(([k, t]) => `<button type="button" role="tab" data-det="${k}" aria-selected="${det === k}">${t}</button>`).join('')}<button type="button" data-fecha aria-label="Fechar detalhes">×</button></div>${DET[det](l)}</div>` : ''}</div>`;
  };
  const erros = () => c.console?.(est.ok) || [];
  const dev = () => {
    const er = erros(), g = c.guarda?.(est.ok, est.clicou) || { Cookies: [['sessao', '7f3a91']] };
    $('.fc-abas').innerHTML = [['rede', 'Rede'], ['console', 'Console'], ['app', 'Aplicativo']].map(([k, t]) => `<button type="button" role="tab" data-aba="${k}" aria-selected="${aba === k}">${t}${k === 'console' && er.length ? ` <b>${er.length}</b>` : ''}</button>`).join('');
    $('.fc-cont').innerHTML = aba === 'rede' ? rede() : aba === 'console' ? `<div class="fc-con">${er.map(t => `<button type="button" data-con aria-pressed="${prova === 'console'}">${esc(t)}</button>`).join('') || '<p>Nenhuma mensagem.</p>'}</div>` : `<div class="fc-app">${Object.entries(g).map(([t, v]) => `<h6>${t}</h6>${v.length ? `<table><tbody>${v.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>` : '<p>Nada guardado.</p>'}`).join('')}<button type="button" class="ls-bt claro" data-limpa>Limpar dados do site</button></div>`;
    $('.fc-prova').innerHTML = prova ? `Prova: <b>${esc(prova === 'console' ? 'mensagem do Console' : prova)}</b>` : 'Prova: nenhuma linha escolhida';
  };
  const tudo = () => { pagina(); dev(); };
  const recarrega = t => { est.clicou = false; linhas = pedidos(m.n, est); novas = linhas.length; sel = -1; tudo(); if (t) m.fala(t); };
  const aplica = acao => {
    if (m.feita() && est.ok) return m.fala('Este já está resolvido.', 'ok');
    const r = julgar(m.n, prova, acao); if (!r.ok) return m.fala(r.txt, 'ruim');
    est.ok = true; est.semCache = false; est.clicou = !!c.gesto; linhas = pedidos(m.n, est); novas = linhas.length; sel = -1; aba = 'rede'; tudo(); $('.fc-pag').classList.remove('mudou'); void $('.fc-pag').offsetWidth; $('.fc-pag').classList.add('mudou'); if (!m.venceu()) m.fala('Resolvido de novo.', 'ok');
  };
  host.addEventListener('change', ev => { if ('sc' in ev.target.dataset) { est.semCache = ev.target.checked; m.fala('Vale a partir da próxima vez que a página carregar.'); } });
  host.addEventListener('click', ev => {
    const b = ev.target.closest('button'), tr = ev.target.closest('.fc-tab tbody tr'); const d = b?.dataset || {};
    if (tr) { sel = +tr.querySelector('[data-l]').dataset.l; prova = linhas[sel].nome; novas = 0; dev(); return m.fala('Leia os detalhes. Se esta linha explica o problema, escolha o que fazer.'); }
    if (!b) return;
    if ('f5' in d) { const v = est.semCache; recarrega(v && c.semCacheOk && !est.ok ? 'Sem o cache, o preço mudou. O servidor já tem o valor certo.' : 'Página recarregada.'); }
    else if ('gesto' in d) { est.clicou = true; linhas = [...pedidos(m.n, { ...est, clicou: false }), ...c.clique(est.ok)]; novas = c.clique(est.ok).length; aba = 'rede'; sel = -1; tudo(); m.fala(novas > 1 ? 'Saíram dois pedidos.' : 'Saiu um pedido.'); }
    else if (d.aba) { aba = d.aba; novas = 0; dev(); } else if (d.det) { det = d.det; novas = 0; dev(); } else if ('fecha' in d) { sel = -1; novas = 0; dev(); }
    else if ('xhr' in d) { soFetch = !soFetch; novas = 0; dev(); } else if ('con' in d) { prova = 'console'; dev(); m.fala('Mensagem escolhida como prova.'); }
    else if ('limpa' in d) { if (c.acao === 'limpar') { if (!prova) m.fala('Antes de limpar, ache na aba Rede a linha que veio do disco. Depois não dá mais para ver.', 'ruim'); else aplica('limpar'); } else m.fala('Limpou. O problema continua, então não era algo guardado aqui.', 'ruim'); }
    else if ('aplica' in d) aplica($('select').value);
  });
  m.abrir(0);
}
