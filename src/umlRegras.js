// Missões do modelador de UML e a correção de cada ligação. Sem tela, para poder testar.
export const LINHAS = {
  assoc: ['Associação', 'um conhece o outro'], comp: ['Composição', 'do todo para a parte que morre junto'], agreg: ['Agregação', 'do todo para a parte que vive sozinha'],
  heranca: ['Herança', 'da filha para a mãe'], realiza: ['Realização', 'da classe para a interface'], include: ['Include', 'do principal para o obrigatório'], extend: ['Extend', 'do extra para o principal'],
  sinc: ['Síncrona', 'quem chama espera'], assinc: ['Assíncrona', 'quem chama segue'], retorno: ['Retorno', 'a resposta voltando'], trans: ['Transição', 'do estado atual para o próximo'], fluxo: ['Fluxo', 'do passo para o próximo'], dep: ['Conexão', 'de quem chama para quem atende'],
};
export const MULT = ['1', '0..1', '1..*', '0..*'];
const semDirecao = t => t === 'assoc';
const cl = (id, x, y, nome, attrs, mets = [], extra = {}) => ({ id, t: 'classe', x, y, nome, attrs, mets, ...extra });
const no = (t, id, x, y, nome = '', extra = {}) => ({ id, t, x, y, nome, ...extra });
const li = (a, b, t, porque, extra = {}) => ({ a, b, t, porque, ...extra });

export const MISSOES = [
  { id: 'atores', tipo: 'uso', aba: 'Casos de uso', titulo: 'Quem usa o sistema da pizzaria?', pedido: 'Arraste os três elementos para a folha. Ator fica fora do retângulo, caso de uso fica dentro. Depois ligue cada um com quem ele conversa.', fronteira: [230, 30, 340, 420, 'Sistema Forno Quente'],
    nos: [no('uso', 'acomp', 400, 330, 'Acompanhar pedido'), no('uso', 'pix', 400, 230, 'Pagar com PIX'), no('ator', 'cli', 0, 0, 'Cliente', { bandeja: true, fora: true }), no('ator', 'gw', 0, 0, 'Gateway PIX', { bandeja: true, fora: true }), no('uso', 'pedir', 0, 0, 'Fazer pedido', { bandeja: true })],
    linhas: ['assoc'], alvo: [li('cli', 'pedir', 'assoc', 'O cliente começa o pedido.'), li('cli', 'acomp', 'assoc', 'O cliente consulta o andamento.'), li('gw', 'pix', 'assoc', 'Sistema de fora também é ator: ele confirma o pagamento.')],
    extras: { 'cli|pix': 'O pagamento acontece dentro do pedido. Na próxima missão ele entra como include.', 'gw|pedir': 'O gateway não faz pedidos. Ele só participa do pagamento.' }, dica: 'Pessoa ou sistema de fora vira boneco. O que o sistema faz vira oval.', fim: 'O escopo está na folha: tudo que ficou dentro do retângulo o time precisa construir.' },
  { id: 'include', tipo: 'uso', aba: 'Include e extend', titulo: 'O que é obrigatório e o que é extra?', pedido: 'Todo pedido calcula o frete e cobra no PIX. Cupom, só para quem tem. Ligue com include ou extend, no sentido certo.', fronteira: [170, 20, 600, 430, 'Sistema Forno Quente'],
    nos: [no('ator', 'cli', 80, 220, 'Cliente'), no('uso', 'pedir', 300, 220, 'Fazer pedido'), no('uso', 'frete', 620, 100, 'Calcular frete'), no('uso', 'pix', 620, 220, 'Pagar com PIX'), no('uso', 'cupom', 620, 350, 'Aplicar cupom')], fixas: [li('cli', 'pedir', 'assoc')],
    linhas: ['include', 'extend'], alvo: [li('pedir', 'frete', 'include', 'Sem frete calculado, o pedido não fecha.', { erro: 'Existe pedido sem frete? Não. Então é obrigatório: include.' }), li('pedir', 'pix', 'include', 'Pagar faz parte de todo pedido.', { erro: 'Todo pedido passa pelo pagamento, então é include.' }), li('cupom', 'pedir', 'extend', 'O pedido funciona igual sem cupom.', { erro: 'O pedido funciona sem cupom. Então é extra: extend, saindo do cupom.' })],
    dica: 'Leia a seta em voz alta: Fazer pedido inclui Calcular frete. Aplicar cupom estende Fazer pedido.', fim: 'Include sai do principal. Extend sai do extra.' },
  { id: 'classes', tipo: 'classe', aba: 'Classes', titulo: 'Quantos de cada lado?', pedido: 'Um cliente faz vários pedidos. Cada pedido tem um ou mais itens, que somem se o pedido for apagado. Cada item aponta para um produto. Ligue e escolha as quantidades.',
    nos: [cl('Cliente', 130, 95, 'Cliente', ['id: int', 'nome: String', 'telefone: String']), cl('Pedido', 610, 95, 'Pedido', ['id: int', 'status: String', 'criadoEm: Date'], ['total()']), cl('ItemPedido', 610, 350, 'ItemPedido', ['id: int', 'qtd: int', 'preco: Decimal'], ['subtotal()']), cl('Produto', 130, 350, 'Produto', ['id: int', 'nome: String', 'preco: Decimal'])],
    linhas: ['assoc', 'comp', 'agreg'], alvo: [li('Cliente', 'Pedido', 'assoc', 'A chave estrangeira cliente_id foi para pedido, o lado que repete.', { ma: ['1'], mb: ['0..*'], erro: 'Cliente e pedido só se conhecem. Apagar um não apaga o outro: associação.', q: 'Um cliente novo ainda tem zero pedidos. E cada pedido é de um cliente só.' }), li('Pedido', 'ItemPedido', 'comp', 'Veja o ON DELETE CASCADE no SQL: apagou o pedido, os itens vão junto.', { ma: ['1'], mb: ['1..*'], erro: 'O item some junto com o pedido. Isso é composição, com o losango cheio no pedido.', q: 'Pedido sem item não existe: do lado do item, no mínimo 1.' }), li('ItemPedido', 'Produto', 'assoc', 'O mesmo produto aparece em muitos itens.', { ma: ['0..*', '1..*'], mb: ['1'], erro: 'O produto continua no cardápio sem o item: associação.', q: 'Cada item é de um produto. O produto se repete em vários itens.' })],
    extras: { 'Cliente|ItemPedido': 'O cliente chega ao item passando pelo pedido.', 'Pedido|Produto': 'Ligar direto cria muitos para muitos. O ItemPedido existe para resolver isso.' }, dica: 'Clique na linha para escolher as quantidades de cada ponta.', fim: 'Compare o desenho com a aba SQL: cada linha do diagrama virou uma chave estrangeira.' },
  { id: 'heranca', tipo: 'classe', aba: 'Herança', titulo: 'É um, tem um ou cumpre o contrato?', pedido: 'PIX e cartão são tipos de pagamento. Todo pagamento cumpre o contrato Estornavel. A loja tem entregadores, que continuam existindo se a loja fechar.',
    nos: [cl('Estornavel', 130, 85, 'Estornavel', [], ['estornar()'], { interface: true }), cl('Pagamento', 420, 85, 'Pagamento', ['id: int', 'valor: Decimal'], ['confirmar()'], { abstrata: true }), cl('PagamentoPix', 290, 330, 'PagamentoPix', ['chave: String', 'txid: String']), cl('PagamentoCartao', 510, 330, 'PagamentoCartao', ['bandeira: String', 'parcelas: int']), cl('Loja', 700, 85, 'Loja', ['id: int', 'bairro: String']), cl('Entregador', 710, 330, 'Entregador', ['id: int', 'nome: String'])],
    linhas: ['heranca', 'realiza', 'agreg', 'comp'], alvo: [li('PagamentoPix', 'Pagamento', 'heranca', 'PIX é um pagamento.', { erro: 'Leia: PIX é um pagamento. "É um" pede herança, da filha para a mãe.' }), li('PagamentoCartao', 'Pagamento', 'heranca', 'Cartão é um pagamento.', { erro: 'Cartão é um pagamento: herança, da filha para a mãe.' }), li('Pagamento', 'Estornavel', 'realiza', 'A classe promete ter o método estornar().', { erro: 'Estornavel é interface: um contrato. Classe cumpre contrato com realização, a linha tracejada.' }), li('Loja', 'Entregador', 'agreg', 'Fechou a loja, o entregador segue cadastrado.', { ma: ['1', '0..1'], mb: ['0..*', '1..*'], erro: 'O entregador sobrevive sem a loja: agregação, losango vazio na loja.', q: 'Uma loja tem vários entregadores.' })],
    dica: 'A ponta da herança encosta na mãe. O losango encosta no todo.', fim: 'Abra a aba Java: extends, implements e a lista de entregadores saíram do desenho.' },
  { id: 'nn', tipo: 'classe', aba: 'Muitos para muitos', titulo: 'Uma pizza com vários sabores', pedido: 'Uma pizza leva até dois sabores e um sabor está em muitas pizzas. Uma coluna só não guarda isso. Arraste a classe que falta e ligue as duas pontas nela.',
    nos: [cl('Pizza', 100, 210, 'Pizza', ['id: int', 'tamanho: String']), cl('Sabor', 700, 210, 'Sabor', ['id: int', 'nome: String', 'preco: Decimal']), cl('PizzaSabor', 0, 0, 'PizzaSabor', ['fracao: String'], [], { bandeja: true })],
    linhas: ['assoc'], alvo: [li('Pizza', 'PizzaSabor', 'assoc', 'Uma linha para cada sabor da pizza.', { ma: ['1'], mb: ['1..*'], q: 'Cada linha de PizzaSabor é de uma pizza. A pizza tem um ou mais sabores.' }), li('Sabor', 'PizzaSabor', 'assoc', 'O sabor aparece em muitas linhas.', { ma: ['1'], mb: ['0..*'], q: 'Sabor novo ainda não foi pedido: pode ser zero.' })],
    extras: { 'Pizza|Sabor': 'Veja o SQL: muitos para muitos não cabe em uma coluna. Use a classe do meio.' }, dica: 'A classe do meio recebe as duas chaves estrangeiras.', fim: 'Todo muitos para muitos vira uma tabela no meio, com duas chaves estrangeiras.' },
  { id: 'pix', tipo: 'seq', aba: 'Sequência', titulo: 'Desenhe o pagamento por PIX', pedido: 'Transforme cada passo do roteiro em uma seta, na ordem.', nos: [no('vida', 'app', 130, 40, 'App'), no('vida', 'api', 400, 40, 'API'), no('vida', 'gw', 670, 40, 'Gateway PIX')], linhas: ['sinc', 'retorno', 'assinc'],
    alvo: [li('app', 'api', 'sinc', '', { nome: 'POST /pedidos', passo: 'O app manda o pedido para a API e espera.', ms: 80 }), li('api', 'gw', 'sinc', '', { nome: 'gerar cobrança', passo: 'A API pede a cobrança ao gateway e espera.', ms: 120 }), li('gw', 'api', 'retorno', '', { nome: 'QR Code', passo: 'O gateway devolve o QR Code.', ms: 400 }), li('api', 'app', 'retorno', '', { nome: '201 + QR Code', passo: 'A API responde ao app.', ms: 80 }), li('gw', 'api', 'assinc', '', { nome: 'webhook: pago', passo: 'Minutos depois, o cliente paga e o gateway avisa a API.', ms: 100 })],
    dica: 'Quem espera resposta usa síncrona. A resposta volta tracejada. Aviso que chega depois é assíncrono.', fim: 'Rode o diagrama: o app espera só até o 201. O pagamento chega depois, pelo webhook.' },
  { id: 'lento', tipo: 'seq', aba: 'Achar a lentidão', titulo: 'O botão demora quase 5 segundos', pedido: 'O cliente fica olhando a tela girar porque a API espera o e-mail sair. Clique na mensagem do e-mail e mude o que for preciso.', nos: [no('vida', 'app', 110, 40, 'App'), no('vida', 'api', 310, 40, 'API'), no('vida', 'db', 510, 40, 'Banco'), no('vida', 'mail', 700, 40, 'Fila de e-mail')], linhas: ['sinc', 'retorno', 'assinc'], relogio: true,
    iniciais: [['app', 'api', 'sinc', 'POST /pedidos', 80], ['api', 'db', 'sinc', 'INSERT pedido', 40], ['db', 'api', 'retorno', 'id 512', 40], ['api', 'mail', 'sinc', 'enviar e-mail', 100], ['mail', 'api', 'retorno', 'enviado', 4200], ['api', 'app', 'retorno', '201 Created', 80]].map(([a, b, t, nome, ms]) => ({ a, b, t, nome, ms })),
    alvo: [li('app', 'api', 'sinc', '', { nome: 'POST /pedidos', ms: 80 }), li('api', 'db', 'sinc', '', { nome: 'INSERT pedido', ms: 40 }), li('db', 'api', 'retorno', '', { nome: 'id 512', ms: 40 }), li('api', 'mail', 'assinc', '', { nome: 'enviar e-mail', ms: 20 }), li('api', 'app', 'retorno', '', { nome: '201 Created', ms: 80 })],
    dica: 'O pedido precisa do e-mail para existir? Se não precisa, a API não deve esperar. E quem não espera não recebe retorno.', fim: 'De 4,5 segundos para menos de 0,3. O e-mail sai do mesmo jeito, só que depois.' },
  { id: 'estados', tipo: 'estado', aba: 'Estados', titulo: 'O que pode acontecer com um pedido?', pedido: 'Recebido vai para o preparo, sai para entrega e é entregue. O cliente só pode cancelar antes de a pizza ir para o forno. Desenhe as transições.',
    nos: [no('ini', 'ini', 50, 120), no('estado', 'rec', 180, 120, 'Recebido'), no('estado', 'prep', 390, 120, 'Em preparo'), no('estado', 'saiu', 600, 120, 'Saiu'), no('estado', 'entr', 600, 330, 'Entregue'), no('estado', 'canc', 180, 330, 'Cancelado'), no('fim', 'fim', 390, 330)],
    fixas: [li('ini', 'rec', 'trans'), li('entr', 'fim', 'trans'), li('canc', 'fim', 'trans')], linhas: ['trans'],
    alvo: [li('rec', 'prep', 'trans', 'A cozinha aceitou.', { nome: 'aceitar' }), li('prep', 'saiu', 'trans', 'Pizza pronta e na moto.', { nome: 'despachar' }), li('saiu', 'entr', 'trans', 'Cliente recebeu.', { nome: 'entregar' }), li('rec', 'canc', 'trans', 'Ainda dá para desistir.', { nome: 'cancelar' })],
    extras: { 'prep|canc': 'A pizza já está no forno. Essa seta daria prejuízo todo dia.', 'saiu|canc': 'A pizza já está na rua. Aqui não se cancela mais.', 'rec|saiu': 'Assim a pizza sairia crua: faltou passar pelo preparo.', 'prep|entr': 'Antes de entregar, ela precisa sair da loja.' }, dica: 'Só existe uma seta para Cancelado.', fim: 'Agora teste os botões: o que não tem seta, a API recusa.' },
  { id: 'atividade', tipo: 'ativ', aba: 'Atividades', titulo: 'O caminho do pedido na cozinha', pedido: 'Se o pagamento falhar, cancele. Se passar, assar a pizza e separar a bebida acontecem ao mesmo tempo, e a entrega só sai com os dois prontos.',
    nos: [no('ini', 'ini', 40, 130), no('acao', 'rec', 150, 130, 'Receber pedido'), no('dec', 'dec', 290, 130, 'Pago?'), no('barra', 'fork', 390, 130), no('acao', 'assar', 510, 60, 'Assar pizza'), no('acao', 'beb', 510, 200, 'Separar bebida'), no('barra', 'join', 630, 130), no('acao', 'ent', 720, 290, 'Entregar'), no('acao', 'can', 290, 290, 'Cancelar'), no('fim', 'fim', 500, 390)],
    fixas: [li('ini', 'rec', 'fluxo'), li('rec', 'dec', 'fluxo'), li('can', 'fim', 'fluxo'), li('ent', 'fim', 'fluxo')], linhas: ['fluxo'],
    alvo: [li('dec', 'fork', 'fluxo', 'Pagamento confirmado.', { nome: 'sim' }), li('dec', 'can', 'fluxo', 'Sem pagamento, para aqui.', { nome: 'não' }), li('fork', 'assar', 'fluxo', 'A barra divide o caminho em dois ao mesmo tempo.'), li('fork', 'beb', 'fluxo', 'Os dois começam juntos.'), li('assar', 'join', 'fluxo', 'Chega na segunda barra e espera.'), li('beb', 'join', 'fluxo', 'A segunda barra só libera com os dois.'), li('join', 'ent', 'fluxo', 'Tudo pronto, sai a entrega.')],
    extras: { 'assar|beb': 'Assim a bebida só seria separada depois da pizza. Use as barras para fazer junto.', 'assar|ent': 'A entrega sairia sem a bebida. Passe pela segunda barra.', 'beb|ent': 'A entrega sairia sem a pizza. Passe pela segunda barra.', 'dec|assar': 'Falta a barra que divide o trabalho.', 'dec|beb': 'Falta a barra que divide o trabalho.' }, dica: 'Losango escolhe um caminho. Barra abre os dois.', roteiro: [['ini-rec'], ['rec-dec'], ['dec-fork'], ['fork-assar', 'fork-beb'], ['assar-join', 'beb-join'], ['join-ent'], ['ent-fim']], fim: 'Rode e veja os dois caminhos andando juntos até a segunda barra.' },
  { id: 'implanta', tipo: 'impl', aba: 'Implantação', titulo: 'Onde cada parte roda?', pedido: 'O app chega pela internet no nginx, que repassa para a API. A API usa o banco e chama o gateway de pagamento. Ligue quem chama em quem atende.', fronteira: [230, 30, 330, 420, 'Servidor da pizzaria'],
    nos: [no('comp', 'app', 110, 120, 'App do cliente', { sub: 'celular' }), no('comp', 'nginx', 400, 110, 'nginx', { sub: 'proxy, 443' }), no('comp', 'api', 400, 240, 'API', { sub: 'Node, 3000' }), no('comp', 'db', 400, 370, 'PostgreSQL', { sub: 'banco, 5432' }), no('comp', 'gw', 690, 240, 'Gateway PIX', { sub: 'outra empresa' })], linhas: ['dep'],
    alvo: [li('app', 'nginx', 'dep', 'Única porta aberta para a internet.', { nome: 'HTTPS 443' }), li('nginx', 'api', 'dep', 'Tráfego interno, sem sair do servidor.', { nome: 'HTTP 3000' }), li('api', 'db', 'dep', 'Só a API fala com o banco.', { nome: 'TCP 5432' }), li('api', 'gw', 'dep', 'Chamada de saída, com a chave guardada na API.', { nome: 'HTTPS 443' })],
    extras: { 'app|db': 'Banco aberto para a internet é invasão em poucas horas. Quem fala com o banco é a API.', 'app|api': 'A porta 3000 não fica exposta. O app entra pelo nginx.', 'app|gw': 'A chave do gateway ficaria dentro do celular do cliente. Quem chama é a API.', 'nginx|db': 'O nginx só repassa pedidos. Ele não conhece o banco.' }, dica: 'Siga o pedido: celular, nginx, API. Depois veja de quem a API depende.', fim: 'Este desenho já responde quais portas abrir no firewall: só a 443.' },
];

// ---------- correção ----------
const mesmoPar = (x, a, b) => (x.a === a && x.b === b) || (x.a === b && x.b === a);
export function avaliarLinha(m, l, i = 0) {
  if (m.tipo === 'seq') {
    const c = m.alvo[i]; if (!c && !m.iniciais) return { st: 'erro', msg: 'O roteiro já acabou. Esta seta está sobrando.' };
    if (c && l.a === c.a && l.b === c.b && l.t === c.t) return { st: 'ok', alvo: c, msg: '' };
    if (m.iniciais) return l.t === 'retorno' && l.a === 'mail' ? { st: 'erro', msg: 'Se ninguém espera, este retorno não existe. Apague.' } : l.b === 'mail' ? { st: 'erro', msg: 'A API fica parada aqui por 4,2 segundos. Precisa mesmo esperar?' } : m.alvo.some(x => x.a === l.a && x.b === l.b && x.t === l.t) ? { st: 'espera', msg: '' } : { st: 'erro', msg: 'Esta mensagem mudou o que o sistema fazia. Desfaça.' };
    if (l.a === c.a && l.b === c.b) return { st: 'erro', msg: { sinc: 'Quem chamou fica esperando a resposta: síncrona.', retorno: 'Isto é uma resposta voltando: retorno, tracejado.', assinc: 'Ninguém estava esperando este aviso: assíncrona.' }[c.t] };
    return { st: 'erro', msg: `O passo ${i + 1} é outro: ${c.passo}` };
  }
  const c = m.alvo.find(x => mesmoPar(x, l.a, l.b)); if (!c) return { st: 'erro', msg: m.extras?.[`${l.a}|${l.b}`] ?? m.extras?.[`${l.b}|${l.a}`] ?? 'Estes dois não se ligam direto. Releia o pedido.' };
  if (l.t !== c.t) return { st: 'erro', msg: c.erro ?? `Aqui a linha é ${LINHAS[c.t][0].toLowerCase()}.` };
  const virado = l.a !== c.a; if (virado && !semDirecao(c.t)) return { st: 'erro', msg: `Sentido trocado. ${LINHAS[c.t][0]} vai ${LINHAS[c.t][1]}.`, inverter: true };
  if (c.ma) { const [ma, mb] = virado ? [l.mb, l.ma] : [l.ma, l.mb]; if (!ma || !mb) return { st: 'falta', msg: 'Escolha a quantidade de cada ponta.' }; if (!c.ma.includes(ma) || !c.mb.includes(mb)) return { st: 'erro', msg: c.q }; }
  return { st: 'ok', alvo: c, msg: c.porque };
}
export function noLugar(m, n) {
  if (!m.fronteira) return true; const [x, y, w, h] = m.fronteira, dentro = n.x > x && n.x < x + w && n.y > y && n.y < y + h;
  return n.t === 'ator' ? !dentro : n.t === 'uso' ? dentro : true;
}
export function situacao(m, nos, linhas) {
  const r = linhas.map((l, i) => avaliarLinha(m, l, i)), ok = r.filter(x => x.st === 'ok').length, faltam = m.alvo.filter((c, i) => (m.tipo === 'seq' ? r[i]?.st !== 'ok' : !r.some(x => x.alvo === c)));
  const lugar = nos.filter(n => !n.guardado && !noLugar(m, n)), guardados = nos.filter(n => n.guardado);
  return { r, ok, faltam, lugar, guardados, pronto: !faltam.length && !lugar.length && !guardados.length && r.every(x => x.st === 'ok') };
}
// tempo que o app espera, em ms: tudo até a resposta para ele
export const espera = (m, linhas) => { let s = 0; for (const l of linhas) { s += l.ms ?? 50; if (l.t === 'retorno' && l.b === 'app') break; } return s; };

// ---------- código que nasce do desenho ----------
const snake = s => s.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase();
const SQLT = { int: 'INT', String: 'VARCHAR(120)', Decimal: 'NUMERIC(10,2)', Date: 'TIMESTAMP' };
const muitos = m => m?.includes('*');
export function sql(nos, linhas) {
  const t = new Map(), notas = [], cls = nos.filter(n => n.t === 'classe' && !n.guardado && !n.interface);
  for (const n of cls) t.set(n.id, { nome: snake(n.nome), cols: n.attrs.map(a => a.split(': ')).map(([c, k]) => (c === 'id' ? 'id SERIAL PRIMARY KEY' : `${snake(c)} ${SQLT[k]} NOT NULL`)), fks: 0, temId: n.attrs.some(a => a.startsWith('id:')) });
  for (const l of linhas) {
    const A = t.get(l.a), B = t.get(l.b); if (!A || !B) continue;
    if (l.t === 'heranca') { A.cols.unshift(`id INT PRIMARY KEY REFERENCES ${B.nome}(id)`); A.temId = true; continue; }
    if (!l.ma || !l.mb) { notas.push(`-- ${A.nome} e ${B.nome}: escolha as quantidades`); continue; }
    if (muitos(l.ma) && muitos(l.mb)) { notas.push(`-- ${A.nome} e ${B.nome}: muitos para muitos\n-- não cabe em uma coluna, falta a tabela do meio`); continue; }
    const [um, n, mult] = muitos(l.ma) ? [B, A, l.mb] : [A, B, l.ma]; n.fks++;
    n.cols.push(`${um.nome}_id INT${mult === '0..1' || l.t === 'agreg' ? '' : ' NOT NULL'} REFERENCES ${um.nome}(id)${l.t === 'comp' ? ' ON DELETE CASCADE' : ''}${muitos(l.ma) || muitos(l.mb) ? '' : ' UNIQUE'}`);
  }
  for (const x of t.values()) if (!x.temId && x.fks > 1) x.cols.push(`PRIMARY KEY (${x.cols.filter(c => c.includes('REFERENCES')).map(c => c.split(' ')[0]).join(', ')})`);
  // tabela citada por outra precisa nascer antes
  const falta = [...t.values()], fora = []; while (falta.length) { const i = Math.max(0, falta.findIndex(x => !falta.some(y => y !== x && x.cols.some(c => c.includes(`REFERENCES ${y.nome}(`))))); fora.push(...falta.splice(i, 1)); }
  return [...fora.map(x => `CREATE TABLE ${x.nome} (\n  ${x.cols.join(',\n  ')}\n);`), ...notas].join('\n\n');
}
export function java(nos, linhas) {
  return nos.filter(n => n.t === 'classe' && !n.guardado).map(n => {
    if (n.interface) return `interface ${n.nome} {\n${n.mets.map(x => `  void ${x};`).join('\n')}\n}`;
    const mae = linhas.find(l => l.t === 'heranca' && l.a === n.id), itf = linhas.filter(l => l.t === 'realiza' && l.a === n.id), c = n.attrs.map(a => a.split(': ')).map(([x, k]) => `  private ${k === 'Decimal' ? 'BigDecimal' : k === 'Date' ? 'LocalDateTime' : k} ${x};`);
    for (const l of linhas) if (['assoc', 'comp', 'agreg'].includes(l.t)) for (const [eu, ele, q] of [[l.a, l.b, l.mb], [l.b, l.a, l.ma]]) if (eu === n.id && q && (l.t === 'assoc' || eu === l.a)) { const v = ele[0].toLowerCase() + ele.slice(1); c.push(muitos(q) ? `  private List<${ele}> ${v}s;` : `  private ${ele} ${v};`); }
    return `${n.abstrata ? 'abstract ' : ''}class ${n.nome}${mae ? ` extends ${mae.b}` : ''}${itf.length ? ` implements ${itf.map(l => l.b).join(', ')}` : ''} {\n${c.join('\n')}${n.mets.length ? `\n\n${n.mets.map(x => `  public ${/total|subtotal/.test(x) ? 'BigDecimal' : 'void'} ${x} { ... }`).join('\n')}` : ''}\n}`;
  }).join('\n\n');
}
export function plantuml(m, nos, linhas) {
  const vis = nos.filter(n => !n.guardado), nome = id => vis.find(n => n.id === id)?.nome ?? id, tem = id => vis.some(n => n.id === id), o = ['@startuml'], todas = [...(m.fixas ?? []), ...linhas].filter(l => tem(l.a) && tem(l.b));
  if (m.tipo === 'uso') { vis.filter(n => n.t === 'ator').forEach(n => o.push(`actor "${n.nome}" as ${n.id}`)); o.push(`rectangle "${m.fronteira[4]}" {`, ...vis.filter(n => n.t === 'uso' && noLugar(m, n)).map(n => `  usecase "${n.nome}" as ${n.id}`), '}'); todas.forEach(l => o.push(l.t === 'assoc' ? `${l.a} -- ${l.b}` : `${l.a} ..> ${l.b} : <<${l.t}>>`)); }
  if (m.tipo === 'classe') { vis.forEach(n => o.push(`${n.interface ? 'interface' : n.abstrata ? 'abstract class' : 'class'} ${n.nome}`)); todas.forEach(l => o.push(l.t === 'heranca' ? `${l.b} <|-- ${l.a}` : l.t === 'realiza' ? `${l.b} <|.. ${l.a}` : `${l.a}${l.ma ? ` "${l.ma}"` : ''} ${{ assoc: '--', comp: '*--', agreg: 'o--' }[l.t]} ${l.mb ? `"${l.mb}" ` : ''}${l.b}`)); }
  if (m.tipo === 'seq') { vis.forEach(n => o.push(`participant "${n.nome}" as ${n.id}`)); linhas.forEach((l, i) => o.push(`${l.a} ${{ sinc: '->', assinc: '->>', retorno: '-->' }[l.t]} ${l.b} : ${l.nome ?? (avaliarLinha(m, l, i).alvo?.nome || '?')}`)); }
  if (m.tipo === 'estado') { const e = id => (id === 'ini' || id === 'fim' ? '[*]' : nome(id).replace(/ /g, '')); todas.forEach(l => { const n = m.alvo.find(x => x.a === l.a && x.b === l.b)?.nome; o.push(`${e(l.a)} --> ${e(l.b)}${n ? ` : ${n}` : ''}`); }); }
  if (m.tipo === 'ativ') todas.forEach(l => { const e = id => ({ ini: '(*)', fim: '(*)', fork: '===DIVIDE===', join: '===JUNTA===', dec: '"Pago?"' })[id] ?? `"${nome(id)}"`, n = m.alvo.find(x => x.a === l.a && x.b === l.b)?.nome; o.push(`${e(l.a)} -->${n ? `[${n}]` : ''} ${e(l.b)}`); });
  if (m.tipo === 'impl') { vis.forEach(n => o.push(`node "${n.nome}" as ${n.id}`)); todas.forEach(l => { const n = m.alvo.find(x => x.a === l.a && x.b === l.b)?.nome; o.push(`${l.a} --> ${l.b}${n ? ` : ${n}` : ''}`); }); }
  return [...o, '@enduml'].join('\n');
}
export function codigoEstados(m, linhas) {
  const nome = id => m.nos.find(n => n.id === id).nome.toUpperCase().replace(/ /g, '_'), est = m.nos.filter(n => n.t === 'estado');
  return `const PODE_IR = {\n${est.map(e => `  ${nome(e.id)}: [${linhas.filter(l => l.a === e.id).map(l => `'${nome(l.b)}'`).join(', ')}],`).join('\n')}\n};\n\nfunction mudar(pedido, novo) {\n  if (!PODE_IR[pedido.status].includes(novo))\n    throw new Conflito(409, 'Mudança não permitida');\n  pedido.status = novo;\n}`;
}
