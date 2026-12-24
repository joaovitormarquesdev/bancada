// Casos do F12: o que a página mostra, o que passou na rede, o que saiu no console e o que está guardado.
const api = 'https://api.loja.com.br', js = v => ({ nome: `app.${v}.js`, tipo: 'script', status: 200, kb: '212 kB', ms: 64 });
const doc = { nome: 'loja.com.br', tipo: 'document', status: 200, kb: '1.8 kB', ms: 48 };
const h = (o, req = {}) => ({ res: o, req });
export const ACOES = [['perm', 'Pedir permissão de escrita para o usuário'], ['cors', 'Liberar esta origem na API'], ['limpar', 'Limpar os dados deste site no navegador'], ['consulta', 'Mandar para quem cuida da consulta no servidor'], ['https', 'Redirecionar o site de HTTP para HTTPS'], ['publicar', 'Publicar de novo, com todos os arquivos'], ['rede', 'Trocar o cabo de rede do usuário'], ['navegador', 'Reinstalar o navegador']];
export const CASOS_F12 = [
  { titulo: 'O botão Salvar não faz nada', pedido: 'Clique em Salvar, ache o pedido que falhou e resolva.', url: 'https://loja.com.br/clientes', gesto: 'Salvar', prova: ['clientes'], acao: 'perm', porque: 'O botão funciona. O servidor recusou com 403, e o corpo da resposta dizia o motivo.',
    dicas: ['Clique em Salvar com a aba Rede aberta. Surge uma linha nova.', 'Abra a linha vermelha e leia a aba Resposta.'],
    carga: () => [doc, js('9c1d'), { nome: 'eu', tipo: 'fetch', status: 200, kb: '212 B', ms: 38, ...h({ 'Content-Type': 'application/json' }), corpo: '{ "nome": "Lucas", "perfil": "leitura" }' }],
    clique: ok => [{ nome: 'clientes', metodo: 'POST', tipo: 'fetch', status: ok ? 201 : 403, kb: '96 B', ms: 52, ...h({ 'Content-Type': 'application/json' }, { Authorization: 'Bearer eyJhbGci...' }), envio: '{ "nome": "Padaria Sol", "telefone": "63 3333-0000" }', corpo: ok ? '{ "id": 88 }' : '{ "erro": "Perfil somente leitura não pode salvar" }' }],
    tela: (ok, clicou) => `<h5>Novo cliente</h5><p class="fc-campo">Padaria Sol</p>${ok && clicou ? '<p class="fc-ok">Cliente salvo.</p>' : ''}` },
  { titulo: 'A lista de produtos não aparece', pedido: 'A API está no ar e responde no Postman. Descubra por que a página não mostra nada.', url: 'https://loja.com.br/', prova: ['produtos', 'console'], acao: 'cors', porque: 'A resposta chegou, e o navegador não entregou para a página. Quem libera é a API, no cabeçalho dela.',
    dicas: ['O pedido saiu e voltou. Veja o que o Console diz sobre ele.', 'Compare a origem da página com o Access-Control-Allow-Origin da resposta.'],
    carga: ok => [doc, js('9c1d'), { nome: 'produtos', tipo: 'fetch', status: ok ? 200 : 'CORS error', kb: ok ? '1.2 kB' : '0 B', ms: 71, url: `${api}/produtos`, ...h({ 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': ok ? 'https://loja.com.br' : 'https://www.loja.com.br' }, { Origin: 'https://loja.com.br' }), corpo: ok ? '[{ "nome": "Mouse" }, { "nome": "Teclado" }]' : 'Failed to load response data' }],
    console: ok => ok ? [] : [`Access to fetch at '${api}/produtos' from origin 'https://loja.com.br' has been blocked by CORS policy: The 'Access-Control-Allow-Origin' header has a value 'https://www.loja.com.br' that is not equal to the supplied origin.`, 'Uncaught (in promise) TypeError: Failed to fetch'],
    tela: ok => `<h5>Produtos</h5>${ok ? '<p class="fc-campo">Mouse</p><p class="fc-campo">Teclado</p>' : '<p class="fc-nada">Nenhum produto.</p>'}` },
  { titulo: 'Preço antigo só neste PC', pedido: 'Nos outros computadores o mouse já custa R$ 79. Aqui não. Ache de onde vem o valor antigo.', url: 'https://loja.com.br/mouse', prova: ['precos.json'], acao: 'limpar', porque: 'O navegador usou a cópia do disco e nem perguntou ao servidor. Para não repetir, a API deve mandar no-cache nesse arquivo.',
    dicas: ['Olhe a coluna Tamanho. Uma das linhas não veio da rede.', 'Marque Desativar cache, recarregue e veja se o preço muda.'],
    carga: (ok, semCache) => [doc, js('9c1d'), { nome: 'precos.json', tipo: 'fetch', status: 200, kb: ok || semCache ? '148 B' : '(disk cache)', ms: ok || semCache ? 44 : 1, ...h({ 'Content-Type': 'application/json', 'Cache-Control': 'max-age=31536000' }), corpo: ok || semCache ? '{ "mouse": 79 }' : '{ "mouse": 99 }' }],
    guarda: ok => ({ 'Cache do navegador': ok ? [] : [['precos.json', 'guardado há 40 dias']] }), semCacheOk: true,
    tela: (ok, _, semCache) => `<h5>Mouse sem fio</h5><p class="fc-preco">R$ ${ok || semCache ? 79 : 99}</p>` },
  { titulo: 'O relatório demora demais', pedido: 'Dizem que a internet está lenta. Descubra em que parte o tempo é gasto.', url: 'https://loja.com.br/relatorio', gesto: 'Gerar relatório', prova: ['vendas?mes=11'], acao: 'consulta', porque: 'Baixar levou 12 ms. Os outros 18 segundos foram o servidor pensando, então a rede não tem culpa.',
    dicas: ['Gere o relatório e abra a linha mais demorada.', 'Na aba Tempo, compare a espera pelo servidor com o download.'],
    carga: () => [doc, js('9c1d'), { nome: 'logo.svg', tipo: 'svg', status: 200, kb: '3.1 kB', ms: 22 }],
    clique: ok => [{ nome: 'vendas?mes=11', tipo: 'fetch', status: 200, kb: '8.4 kB', ms: ok ? 240 : 18420, ...h({ 'Content-Type': 'application/json' }), corpo: '{ "total": 48210.50, "pedidos": 612 }' }],
    tela: (ok, clicou) => `<h5>Vendas de novembro</h5>${clicou ? `<p class="fc-preco">R$ 48.210,50</p><p class="fc-nada">Gerado em ${ok ? '0,2' : '18,4'} s</p>` : ''}` },
  { titulo: 'O login volta para o login', pedido: 'A senha está certa e a página pede de novo. Ache onde a sessão se perde.', url: 'http://loja.com.br/entrar', gesto: 'Entrar', prova: ['entrar'], acao: 'https', porque: 'O cookie tem a marca Secure, e o navegador o recusa em página HTTP. Sem cookie, o pedido seguinte leva 401.',
    dicas: ['O login respondeu 200. O que ele mandou guardar? E foi guardado?', 'Compare o Set-Cookie do login com o começo do endereço da página.'],
    carga: () => [{ ...doc, nome: 'entrar.html' }, js('9c1d')],
    clique: ok => [{ nome: 'entrar', metodo: 'POST', tipo: 'fetch', status: 200, kb: '310 B', ms: 88, alerta: !ok, ...h({ 'Set-Cookie': `sessao=7f3a91; Path=/; HttpOnly; Secure; SameSite=Lax${ok ? '' : '   [recusado pelo navegador]'}` }), envio: '{ "email": "ana@loja.com.br", "senha": "********" }', corpo: '{ "ok": true }' }, { nome: 'eu', tipo: 'fetch', status: ok ? 200 : 401, kb: '74 B', ms: 31, ...h({ 'Content-Type': 'application/json' }, ok ? { Cookie: 'sessao=7f3a91' } : {}), corpo: ok ? '{ "nome": "Ana" }' : '{ "erro": "Sem sessão" }' }],
    guarda: (ok, clicou) => ({ Cookies: ok && clicou ? [['sessao', '7f3a91']] : [] }), urlOk: 'https://loja.com.br/entrar',
    tela: (ok, clicou) => ok && clicou ? '<h5>Olá, Ana</h5><p class="fc-ok">Você entrou.</p>' : `<h5>Entrar</h5><p class="fc-campo">ana@loja.com.br</p><p class="fc-campo">••••••••</p>${clicou ? '<p class="fc-nada">Faça login para continuar.</p>' : ''}` },
  { titulo: 'Tela branca depois da atualização', pedido: 'A versão nova subiu há dez minutos, e a página ficou em branco para todos.', url: 'https://loja.com.br/', prova: ['app.b72e.js', 'console'], acao: 'publicar', porque: 'O HTML novo pede um arquivo que não foi enviado. Sem ele, não há código para montar a tela.',
    dicas: ['Recarregue e olhe os códigos. Qual arquivo não veio?', 'O HTML e os arquivos .js precisam ser da mesma publicação.'],
    carga: ok => [doc, { nome: 'estilo.51aa.css', tipo: 'stylesheet', status: 200, kb: '18 kB', ms: 30 }, { nome: 'app.b72e.js', tipo: 'script', status: ok ? 200 : 404, kb: ok ? '214 kB' : '153 B', ms: 41, ...h({ 'Content-Type': ok ? 'text/javascript' : 'text/html' }), corpo: ok ? 'import{c as e}from"./base.js";...' : '<html><title>404 Not Found</title></html>' }],
    console: ok => ok ? [] : ['GET https://loja.com.br/assets/app.b72e.js net::ERR_ABORTED 404 (Not Found)'],
    tela: ok => ok ? '<h5>Bem-vindo à loja</h5><p class="fc-campo">Mouse</p><p class="fc-campo">Teclado</p>' : '' },
];
export const falhou = l => typeof l.status !== 'number' || l.status >= 400;
export function pedidos(i, { ok = false, clicou = false, semCache = false } = {}) { const c = CASOS_F12[i]; return [...c.carga(ok, semCache), ...(clicou && c.clique ? c.clique(ok) : [])]; }
export function julgar(i, prova, acao) {
  const c = CASOS_F12[i]; if (!prova) return { ok: false, txt: 'Falta a prova. Clique na linha que mostra o problema.' };
  const p = c.prova.includes(prova), a = c.acao === acao; if (p && a) return { ok: true };
  if (!acao) return { ok: false, txt: 'Agora escolha o que fazer.' };
  return { ok: false, txt: p ? 'A prova é boa, mas isso não conserta o que ela mostra.' : a ? 'Pode ser isso, mas essa linha não prova. Procure a que mostra a causa.' : 'Essa linha não explica o problema. Continue procurando.' };
}
