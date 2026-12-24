import './sqlSim.css';
import { criarLab, esc, htmlDuplo, ligarDuplo, piscar } from './lab.js';

const ORDEM_TABELAS = ['clientes', 'pedidos', 'produtos', 'categorias'];

const ESQUEMA = {
  clientes: {
    colunas: [
      { nome: 'id', tipo: 'INTEGER', pk: true },
      { nome: 'nome', tipo: 'TEXT' },
      { nome: 'cidade', tipo: 'TEXT' },
      { nome: 'ativo', tipo: 'INTEGER' },
    ],
  },
  pedidos: {
    colunas: [
      { nome: 'id', tipo: 'INTEGER', pk: true },
      { nome: 'cliente_id', tipo: 'INTEGER', fk: 'clientes.id' },
      { nome: 'produto_id', tipo: 'INTEGER', fk: 'produtos.id' },
      { nome: 'valor', tipo: 'REAL' },
      { nome: 'data', tipo: 'TEXT' },
      { nome: 'status', tipo: 'TEXT' },
    ],
  },
  produtos: {
    colunas: [
      { nome: 'id', tipo: 'INTEGER', pk: true },
      { nome: 'nome', tipo: 'TEXT' },
      { nome: 'preco', tipo: 'REAL' },
      { nome: 'estoque', tipo: 'INTEGER' },
      { nome: 'categoria_id', tipo: 'INTEGER', fk: 'categorias.id' },
    ],
  },
  categorias: {
    colunas: [
      { nome: 'id', tipo: 'INTEGER', pk: true },
      { nome: 'nome', tipo: 'TEXT' },
    ],
  },
};

const ids = (linhas) => linhas.map((l) => l.id).sort((a, b) => a - b).join();
const leu = (r, tabela) => ids((r.usadas?.[tabela] || []).map((id) => ({ id })));
const ehSelect = (r) => r.ast?.tipo === 'SELECT' && !r.explain;
const ordemDesc = (r) => r.ast.orderBy?.[0]?.dir === 'DESC';
const agrupa = (r, coluna, fn) => ehSelect(r) && r.ast.groupBy?.some((g) => g.coluna === coluna) && r.ast.colunas.some((c) => c.tipo === 'AGG' && c.fn === fn);
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const achar = (linhas, id) => linhas.find((l) => l.id === id);
/* Todo pedido tem uma linha no resultado com estes valores? */
const mostraPedidos = (e, r, valores) => ehSelect(r) && r.ast.joins.length > 0 && r.linhas.length === e.banco.pedidos.length && e.banco.pedidos.every((p) => r.linhas.some((l) => valores(p).every((v) => l.includes(v))));

const missao = (id, etapa, titulo, texto, dica, sql, feito, ok) => ({ id, etapa, titulo, texto, dica, cmds: sql && [sql], feito, ok, editor: 'o editor' });
const E1 = 'Consulte uma tabela';
const E2 = 'Faça resumos';
const E3 = 'Cruze as tabelas';
const E4 = 'Altere os dados';
const E5 = 'Cuide do banco';

/* `ok(estado, r)` recebe o resultado da consulta que acabou de rodar */
const MISSOES = [
  missao('ativos', E1, 'Clientes ativos',
    'O comercial quer a lista dos clientes ativos. Na tabela clientes, são os que têm ativo igual a 1.',
    'O WHERE filtra as linhas. Ele vem depois do nome da tabela.',
    'SELECT * FROM clientes\nWHERE ativo = 1;',
    'As linhas em amarelo passaram no filtro.',
    (e, r) => ehSelect(r) && leu(r, 'clientes') === ids(e.banco.clientes.filter((c) => c.ativo === 1))),
  missao('valor', E1, 'Maiores pedidos',
    'Mostre os pedidos acima de R$ 300, do maior valor para o menor.',
    'Filtre com WHERE e ordene com ORDER BY. A palavra DESC deixa do maior para o menor.',
    'SELECT * FROM pedidos\nWHERE valor > 300\nORDER BY valor DESC;',
    'Filtrou e ordenou em uma consulta só.',
    (e, r) => ehSelect(r) && leu(r, 'pedidos') === ids(e.banco.pedidos.filter((p) => p.valor > 300)) && ordemDesc(r) && r.ast.orderBy[0].ref.coluna === 'valor'),
  missao('like', E1, 'Busca por nome',
    'Alguém no balcão só lembra que o nome do produto começa com M. Encontre os produtos.',
    'O LIKE procura um pedaço do texto. O sinal % vale por qualquer coisa que venha depois.',
    "SELECT * FROM produtos\nWHERE nome LIKE 'M%';",
    'É assim que funciona a busca de muitos sistemas.',
    (e, r) => ehSelect(r) && leu(r, 'produtos') === ids(e.banco.produtos.filter((p) => /^m/i.test(p.nome)))),
  missao('between', E1, 'Pedidos de março',
    'A contabilidade precisa dos pedidos de março de 2026.',
    'BETWEEN pega tudo entre dois valores. As datas estão no formato ano-mês-dia, entre aspas simples.',
    "SELECT * FROM pedidos\nWHERE data BETWEEN '2026-03-01' AND '2026-03-31';",
    'No formato ano-mês-dia, a data ordena e filtra certo mesmo sendo texto.',
    (e, r) => ehSelect(r) && leu(r, 'pedidos') === ids(e.banco.pedidos.filter((p) => p.data.startsWith('2026-03')))),

  missao('groupby', E2, 'Pedidos por status',
    'Conte quantos pedidos existem em cada status.',
    'GROUP BY junta as linhas que têm o mesmo status. COUNT(*) conta quantas há em cada grupo.',
    'SELECT status, COUNT(*)\nFROM pedidos\nGROUP BY status;',
    'Oito pedidos viraram um resumo de três linhas.',
    (e, r) => agrupa(r, 'status', 'COUNT') && leu(r, 'pedidos') === ids(e.banco.pedidos)),
  missao('faturamento', E2, 'Total por status',
    'Some o valor dos pedidos de cada status, do maior total para o menor.',
    'É parecido com a contagem, mas com SUM(valor). Dê um nome ao total com AS para ordenar por ele.',
    'SELECT status, SUM(valor) AS total\nFROM pedidos\nGROUP BY status\nORDER BY total DESC;',
    'Esse é o tipo de número que aparece em relatório.',
    (e, r) => agrupa(r, 'status', 'SUM') && ordemDesc(r) && leu(r, 'pedidos') === ids(e.banco.pedidos)),
  missao('having', E2, 'Clientes que voltaram',
    'Mostre o cliente_id de quem fez mais de um pedido, com a quantidade.',
    'O WHERE filtra linhas, antes de agrupar. Para filtrar os grupos prontos, use HAVING depois do GROUP BY.',
    'SELECT cliente_id, COUNT(*) AS pedidos\nFROM pedidos\nGROUP BY cliente_id\nHAVING COUNT(*) > 1;',
    'Só os clientes 1 e 2 compraram mais de uma vez.',
    (e, r) => {
      const de = (p) => e.banco.pedidos.filter((x) => x.cliente_id === p.cliente_id).length;
      return agrupa(r, 'cliente_id', 'COUNT') && leu(r, 'pedidos') === ids(e.banco.pedidos.filter((p) => de(p) > 1));
    }),

  missao('join', E3, 'Quem fez cada pedido',
    'Mostre o nome do cliente junto com o valor e o status de cada pedido.',
    'O nome está em clientes, e o valor, em pedidos. Abra a aba Diagrama e clique na linha que liga as duas.',
    'SELECT clientes.nome, pedidos.valor, pedidos.status\nFROM clientes\nJOIN pedidos ON pedidos.cliente_id = clientes.id;',
    'Repare na tabela clientes: a Elena não acendeu, porque não tem pedido.',
    (e, r) => mostraPedidos(e, r, (p) => [achar(e.banco.clientes, p.cliente_id)?.nome, p.valor, p.status])),
  missao('sem_pedido', E3, 'Quem nunca comprou',
    'Descubra qual cliente nunca fez um pedido.',
    'O LEFT JOIN mantém todos os clientes. Quem não tem pedido fica com essa parte vazia, e IS NULL encontra o vazio.',
    'SELECT clientes.nome\nFROM clientes\nLEFT JOIN pedidos ON pedidos.cliente_id = clientes.id\nWHERE pedidos.id IS NULL;',
    'É a Elena. O marketing já pode mandar um cupom.',
    (e, r) => ehSelect(r) && r.ast.joins.some((j) => j.tipo === 'LEFT') && r.linhas.length > 0 && leu(r, 'clientes') === ids(e.banco.clientes.filter((c) => !e.banco.pedidos.some((p) => p.cliente_id === c.id)))),
  missao('tres', E3, 'O que cada um comprou',
    'Mostre o nome do cliente e o nome do produto de cada pedido.',
    'A tabela pedidos fica no meio. Comece por ela e faça dois JOIN: um com clientes e outro com produtos.',
    'SELECT clientes.nome, produtos.nome\nFROM pedidos\nJOIN clientes ON clientes.id = pedidos.cliente_id\nJOIN produtos ON produtos.id = pedidos.produto_id;',
    'Três tabelas em uma consulta. Os sistemas fazem isso o tempo todo.',
    (e, r) => mostraPedidos(e, r, (p) => [achar(e.banco.clientes, p.cliente_id)?.nome, achar(e.banco.produtos, p.produto_id)?.nome])),
  missao('categoria', E3, 'Vendas por categoria',
    'Some o valor vendido em cada categoria de produto, mostrando o nome da categoria.',
    'Siga o caminho no diagrama: pedidos, produtos e categorias. Depois, agrupe por categorias.nome.',
    'SELECT categorias.nome, SUM(pedidos.valor) AS total\nFROM pedidos\nJOIN produtos ON produtos.id = pedidos.produto_id\nJOIN categorias ON categorias.id = produtos.categoria_id\nGROUP BY categorias.nome;',
    'Você juntou JOIN e GROUP BY, que é a base de quase todo relatório.',
    (e, r) => {
      if (!ehSelect(r) || !r.ast.groupBy) return false;
      const total = {};
      for (const p of e.banco.pedidos) {
        const nome = achar(e.banco.categorias, achar(e.banco.produtos, p.produto_id)?.categoria_id)?.nome;
        total[nome] = (total[nome] || 0) + p.valor;
      }
      return Object.entries(total).every(([nome, v]) => r.linhas.some((l) => l.includes(nome) && l.includes(v)));
    }),

  missao('update', E4, 'Pedido 3 foi pago',
    "Mude o status do pedido 3 para 'pago', sem mexer nos outros.",
    'O UPDATE altera, o SET diz o novo valor, e o WHERE escolhe a linha. Sem WHERE, muda a tabela inteira.',
    "UPDATE pedidos\nSET status = 'pago'\nWHERE id = 3;",
    'Só o pedido 3 mudou.',
    (e, r) => r.acao === 'UPDATE' && !r.perigoProducao && criarBancoInicial().pedidos.every((p) => achar(e.banco.pedidos, p.id)?.status === (p.id === 3 ? 'pago' : p.status))),
  missao('insert', E4, 'Cliente novo',
    'Cadastre um cliente novo, com nome, cidade e ativo.',
    'O INSERT INTO recebe a tabela, as colunas entre parênteses e os valores na mesma ordem.',
    "INSERT INTO clientes (nome, cidade, ativo)\nVALUES ('Hugo Lima', 'Natal', 1);",
    'O banco criou o id sozinho.',
    (e, r) => r.acao === 'INSERT' && r.tabela === 'clientes'),
  missao('reajuste', E4, 'Reajuste de preço',
    'Aumente em 10% o preço dos produtos da categoria 1 (Periféricos).',
    'O SET aceita conta. Para somar 10%, multiplique o preço por 1.1. No SQL, a vírgula do número é um ponto.',
    'UPDATE produtos\nSET preco = preco * 1.1\nWHERE categoria_id = 1;',
    'Dois preços mudaram com um comando só.',
    (e, r) => r.acao === 'UPDATE' && criarBancoInicial().produtos.every((p) => Math.abs((achar(e.banco.produtos, p.id)?.preco ?? 0) - p.preco * (p.categoria_id === 1 ? 1.1 : 1)) < 0.01)),
  missao('delete', E4, 'Apague os cancelados',
    'Remova os pedidos cancelados. Os outros têm que continuar lá.',
    'Antes de apagar, rode um SELECT com o mesmo WHERE para conferir o que vai sair.',
    "DELETE FROM pedidos\nWHERE status = 'cancelado';",
    'Saiu só o pedido 4.',
    (e, r) => r.acao === 'DELETE' && !e.banco.pedidos.some((p) => p.status === 'cancelado') && criarBancoInicial().pedidos.every((p) => p.id === 4 || achar(e.banco.pedidos, p.id))),

  { ...missao('gravar', E5, 'Grave as mudanças',
    'Suas mudanças ainda não foram para o arquivo do banco. Grave tudo.',
    'No DB Browser, o botão Write Changes grava. No SQL, isso se chama COMMIT.',
    null,
    'Gravado. Este é o ponto para onde você consegue voltar.',
    (e) => igual(e.banco, e.gravado) && e.banco.pedidos.length > 0 && !e.gravado.pedidos.some((p) => p.status === 'cancelado')), onde: 'gravar' },
  { ...missao('desastre', E5, 'Conserte um desastre',
    'Simule o erro mais famoso: rode um DELETE em pedidos sem WHERE. Depois, recupere tudo sem usar o botão Desfazer.',
    'Enquanto você não gravar, o botão Revert Changes volta para a última gravação. No SQL, isso se chama ROLLBACK.',
    'DELETE FROM pedidos;',
    'Os pedidos voltaram, porque você não tinha gravado o erro.',
    (e) => e.desastre && igual(e.banco, e.gravado) && e.banco.pedidos.length > 0), onde: 'reverter' },
];

function criarBancoInicial() {
  const linhas = (tabela, dados) => dados.map((d) => Object.fromEntries(ESQUEMA[tabela].colunas.map((c, i) => [c.nome, d[i]])));
  return {
    clientes: linhas('clientes', [
      [1, 'Ana Silva', 'São Paulo', 1],
      [2, 'Bruno Costa', 'Curitiba', 1],
      [3, 'Carla Mendes', 'Belo Horizonte', 0],
      [4, 'Diego Rocha', 'Recife', 1],
      [5, 'Elena Souza', 'Porto Alegre', 1],
      [6, 'Gabi Nunes', 'Recife', 1],
    ]),
    pedidos: linhas('pedidos', [
      [1, 1, 1, 320, '2026-03-02', 'pago'],
      [2, 1, 2, 140, '2026-03-05', 'pago'],
      [3, 2, 3, 890, '2026-03-09', 'pendente'],
      [4, 3, 4, 210, '2026-03-14', 'cancelado'],
      [5, 4, 3, 890, '2026-03-20', 'pago'],
      [6, 2, 1, 320, '2026-04-02', 'pendente'],
      [7, 1, 4, 210, '2026-04-06', 'pago'],
      [8, 6, 2, 140, '2026-04-11', 'pago'],
    ]),
    produtos: linhas('produtos', [
      [1, 'Teclado Mecânico', 320, 14, 1],
      [2, 'Mouse Sem Fio', 140, 28, 1],
      [3, 'Monitor 24', 890, 6, 2],
      [4, 'Headset USB', 210, 19, 3],
      [5, 'Webcam HD', 180, 0, 2],
    ]),
    categorias: linhas('categorias', [
      [1, 'Periféricos'],
      [2, 'Vídeo'],
      [3, 'Áudio'],
    ]),
  };
}

// ---------- Motor SQL (Tokenizer, Parser e Executor) ----------

const KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'INNER', 'LEFT', 'OUTER', 'JOIN', 'ON',
  'AND', 'OR', 'NOT', 'LIKE', 'IS', 'NULL', 'AS',
  'GROUP', 'BY', 'ORDER', 'ASC', 'DESC', 'LIMIT',
  'HAVING', 'DISTINCT', 'IN', 'BETWEEN',
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE',
]);

/* Erro com o texto do SQLite (em inglês) e a explicação em português */
function falha(en, pt) {
  const e = new Error(pt);
  e.en = en;
  return e;
}

const NOMES_ESQUEMA = new Set(Object.entries(ESQUEMA).flatMap(([t, e]) => [t, ...e.colunas.map((c) => c.nome)]));
const AGG_FUNCS = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']);

function tokenizarSQL(sql) {
  const tokens = [];
  let i = 0;
  const n = sql.length;

  while (i < n) {
    const ch = sql[i];

    // Espacos
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Comentario de linha --
    if (ch === '-' && sql[i + 1] === '-') {
      while (i < n && sql[i] !== '\n') i++;
      continue;
    }

    // Strings com aspas simples ou duplas
    if (ch === "'" || ch === '"') {
      const aspa = ch;
      i++;
      let val = '';
      let fechou = false;
      while (i < n) {
        if (sql[i] === aspa) {
          if (sql[i + 1] === aspa) {
            val += aspa;
            i += 2;
          } else {
            fechou = true;
            i++;
            break;
          }
        } else {
          val += sql[i];
          i++;
        }
      }
      if (!fechou) {
        throw new Error('String não fechada na consulta SQL.');
      }
      // no SQLite, aspas duplas são para nome de coluna ou tabela; só vira texto se o nome não existir
      if (aspa === '"' && NOMES_ESQUEMA.has(val.toLowerCase())) tokens.push({ tipo: 'IDENT', valor: val, upper: val.toUpperCase() });
      else tokens.push({ tipo: 'STRING', valor: val });
      continue;
    }

    // Numeros (incluindo decimais)
    if (/[0-9]/.test(ch)) {
      let num = '';
      while (i < n && /[0-9.]/.test(sql[i])) {
        num += sql[i++];
      }
      if (Number.isNaN(Number(num))) {
        throw new Error(`Número inválido: ${num}`);
      }
      tokens.push({ tipo: 'NUMBER', valor: Number(num) });
      continue;
    }

    // Operadores de dois caracteres
    const par = sql.slice(i, i + 2);
    if (par === '!=' || par === '<>' || par === '>=' || par === '<=') {
      tokens.push({ tipo: 'OP', valor: par });
      i += 2;
      continue;
    }

    // Operadores de um caractere
    if (ch === '=' || ch === '>' || ch === '<') {
      tokens.push({ tipo: 'OP', valor: ch });
      i++;
      continue;
    }

    // Pontuacao
    if ('(),.*;-+/'.includes(ch)) {
      tokens.push({ tipo: 'PUNCT', valor: ch });
      i++;
      continue;
    }

    // Identificadores e palavras-chave
    if (/[A-Za-zÀ-ÿ_]/.test(ch)) {
      let ident = '';
      while (i < n && /[A-Za-zÀ-ÿ0-9_]/.test(sql[i])) {
        ident += sql[i++];
      }
      const upper = ident.toUpperCase();
      if (KEYWORDS.has(upper)) {
        tokens.push({ tipo: 'KW', valor: upper, raw: ident });
      } else {
        tokens.push({ tipo: 'IDENT', valor: ident, upper });
      }
      continue;
    }

    throw new Error(`Caractere inesperado no SQL: "${ch}"`);
  }

  return tokens;
}

class LeitorTokens {
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0;
  }

  peek(offset = 0) {
    return this.tokens[this.pos + offset] || null;
  }

  next() {
    return this.tokens[this.pos++] || null;
  }

  eof() {
    return this.pos >= this.tokens.length;
  }

  isKw(kw, offset = 0) {
    const t = this.peek(offset);
    return Boolean(t && t.tipo === 'KW' && t.valor === kw);
  }

  isPunct(ch, offset = 0) {
    const t = this.peek(offset);
    return Boolean(t && t.tipo === 'PUNCT' && t.valor === ch);
  }

  expectKw(kw) {
    const t = this.next();
    if (!t || t.tipo !== 'KW' || t.valor !== kw) {
      throw new Error(`Esperado "${kw}", encontrado "${t ? t.valor : 'fim da consulta'}".`);
    }
    return t;
  }

  expectPunct(ch) {
    const t = this.next();
    if (!t || t.tipo !== 'PUNCT' || t.valor !== ch) {
      throw new Error(`Esperado "${ch}", encontrado "${t ? t.valor : 'fim da consulta'}".`);
    }
    return t;
  }

  expectIdent(rotulo = 'identificador') {
    const t = this.next();
    if (!t || (t.tipo !== 'IDENT' && t.tipo !== 'KW')) {
      throw new Error(`Esperado ${rotulo}, encontrado "${t ? t.valor : 'fim da consulta'}".`);
    }
    return t.raw || t.valor;
  }
}

function parseColRef(leitor) {
  const primeiro = leitor.expectIdent('nome de coluna');
  if (leitor.isPunct('.')) {
    leitor.next();
    if (leitor.isPunct('*')) {
      leitor.next();
      return { tipo: 'STAR', tabela: primeiro.toLowerCase() };
    }
    const segundo = leitor.expectIdent('nome de coluna');
    return {
      tipo: 'COL',
      tabela: primeiro.toLowerCase(),
      coluna: segundo.toLowerCase(),
      rotuloOriginal: `${primeiro}.${segundo}`,
    };
  }
  return {
    tipo: 'COL',
    tabela: null,
    coluna: primeiro.toLowerCase(),
    rotuloOriginal: primeiro,
  };
}

function rotuloDe(e) {
  if (e.tipo === 'LIT') return typeof e.valor === 'string' ? `'${e.valor}'` : String(e.valor ?? 'NULL');
  if (e.tipo === 'BIN') return `${rotuloDe(e.left)} ${e.op} ${rotuloDe(e.right)}`;
  return e.padrao || e.rotuloOriginal;
}

function parseAgregado(leitor) {
  const fn = leitor.next().upper;
  leitor.expectPunct('(');
  let distinto = false;
  let arg;
  if (leitor.isPunct('*')) {
    leitor.next();
    arg = { tipo: 'STAR', tabela: null };
  } else {
    if (leitor.isKw('DISTINCT')) {
      leitor.next();
      distinto = true;
    }
    arg = parseLiteralOuCol(leitor);
  }
  leitor.expectPunct(')');
  const padrao = `${fn}(${distinto ? 'DISTINCT ' : ''}${arg.tipo === 'STAR' ? '*' : rotuloDe(arg)})`;
  return { tipo: 'AGG', fn, arg, distinto, padrao, rotuloOriginal: padrao };
}

/* Valor, coluna ou conta: preco, 'pago', preco * 1.1, SUM(valor) */
function parseLiteralOuCol(leitor) {
  return parseConta(leitor, '+-', () => parseConta(leitor, '*/', () => parseFator(leitor)));
}

function parseConta(leitor, ops, parte) {
  let left = parte();
  while (leitor.peek()?.tipo === 'PUNCT' && ops.includes(leitor.peek().valor)) {
    const op = leitor.next().valor;
    left = { tipo: 'BIN', op, left, right: parte() };
  }
  return left;
}

function parseFator(leitor) {
  const t = leitor.peek();
  if (!t) throw new Error('A consulta terminou no meio de uma expressão.');
  if (leitor.isPunct('(')) {
    leitor.next();
    const dentro = parseLiteralOuCol(leitor);
    leitor.expectPunct(')');
    return dentro;
  }
  if (t.tipo === 'IDENT' && AGG_FUNCS.has(t.upper) && leitor.isPunct('(', 1)) return parseAgregado(leitor);
  if (t.tipo === 'IDENT') return parseColRef(leitor);
  return { tipo: 'LIT', valor: parseLiteral(leitor) };
}

function parseLiteral(leitor) {
  const t = leitor.peek();
  if (!t) throw new Error('Valor literal esperado.');

  if (t.tipo === 'STRING') {
    leitor.next();
    return t.valor;
  }
  if (t.tipo === 'NUMBER') {
    leitor.next();
    return t.valor;
  }
  if (t.tipo === 'PUNCT' && t.valor === '-') {
    leitor.next();
    const num = leitor.next();
    if (!num || num.tipo !== 'NUMBER') {
      throw new Error('Esperado número após "-".');
    }
    return -num.valor;
  }
  if (t.tipo === 'KW' && t.valor === 'NULL') {
    leitor.next();
    return null;
  }
  throw new Error(`Valor inválido: "${t.valor}". Use aspas simples para textos.`);
}

function parseWhere(leitor) {
  return parseOr(leitor);
}

function parseOr(leitor) {
  let left = parseAnd(leitor);
  while (leitor.isKw('OR')) {
    leitor.next();
    const right = parseAnd(leitor);
    left = { tipo: 'OR', left, right };
  }
  return left;
}

function parseAnd(leitor) {
  let left = parseNot(leitor);
  while (leitor.isKw('AND')) {
    leitor.next();
    const right = parseNot(leitor);
    left = { tipo: 'AND', left, right };
  }
  return left;
}

function parseNot(leitor) {
  if (leitor.isKw('NOT')) {
    leitor.next();
    return { tipo: 'NOT', expr: parseNot(leitor) };
  }
  return parsePrimary(leitor);
}

function parsePrimary(leitor) {
  if (leitor.isPunct('(')) {
    leitor.next();
    const inner = parseOr(leitor);
    leitor.expectPunct(')');
    return inner;
  }

  const left = parseLiteralOuCol(leitor);

  // IS [NOT] NULL
  if (leitor.isKw('IS')) {
    leitor.next();
    let negated = false;
    if (leitor.isKw('NOT')) {
      leitor.next();
      negated = true;
    }
    leitor.expectKw('NULL');
    return { tipo: 'IS_NULL', left, negated };
  }

  // [NOT] LIKE
  if (leitor.isKw('NOT') && leitor.isKw('LIKE', 1)) {
    leitor.next();
    leitor.next();
    const right = parseLiteralOuCol(leitor);
    return { tipo: 'LIKE', left, right, negated: true };
  }
  if (leitor.isKw('LIKE')) {
    leitor.next();
    const right = parseLiteralOuCol(leitor);
    return { tipo: 'LIKE', left, right, negated: false };
  }

  // [NOT] IN (...) e [NOT] BETWEEN a AND b
  const nega = leitor.isKw('NOT') && (leitor.isKw('IN', 1) || leitor.isKw('BETWEEN', 1));
  if (nega) leitor.next();
  if (leitor.isKw('IN')) {
    leitor.next();
    leitor.expectPunct('(');
    const lista = [parseLiteral(leitor)];
    while (leitor.isPunct(',')) {
      leitor.next();
      lista.push(parseLiteral(leitor));
    }
    leitor.expectPunct(')');
    return { tipo: 'IN', left, lista, negated: nega };
  }
  if (leitor.isKw('BETWEEN')) {
    leitor.next();
    const de = parseLiteralOuCol(leitor);
    leitor.expectKw('AND');
    const e = { tipo: 'AND', left: { tipo: 'CMP', op: '>=', left, right: de }, right: { tipo: 'CMP', op: '<=', left, right: parseLiteralOuCol(leitor) } };
    return nega ? { tipo: 'NOT', expr: e } : e;
  }

  // Operador de comparacao
  const op = leitor.next();
  if (!op || op.tipo !== 'OP') {
    throw new Error(`Esperado operador (=, !=, >, <, >=, <=, LIKE, IN, BETWEEN ou IS NULL), encontrado "${op ? op.valor : 'fim'}".`);
  }
  const right = parseLiteralOuCol(leitor);
  return { tipo: 'CMP', op: op.valor, left, right };
}

function parseAliasOpcional(leitor) {
  if (leitor.isKw('AS')) {
    leitor.next();
    const t = leitor.peek();
    if (t && t.tipo === 'STRING') {
      leitor.next();
      return t.valor;
    }
    return leitor.expectIdent('alias');
  }
  const prox = leitor.peek();
  if (prox && prox.tipo === 'IDENT') {
    leitor.next();
    return prox.valor;
  }
  return null;
}

function parseSelect(leitor) {
  leitor.expectKw('SELECT');
  const distinto = leitor.isKw('DISTINCT');
  if (distinto) leitor.next();

  const colunas = [];
  do {
    if (leitor.isPunct('*')) {
      leitor.next();
      colunas.push({ tipo: 'STAR', tabela: null });
    } else {
      const ref = parseLiteralOuCol(leitor);
      if (ref.tipo === 'STAR') colunas.push(ref);
      else colunas.push({ ...ref, coluna: ref.coluna || rotuloDe(ref), alias: parseAliasOpcional(leitor) });
    }
    if (leitor.isPunct(',')) {
      leitor.next();
    } else {
      break;
    }
  } while (true);

  leitor.expectKw('FROM');
  const tabelaBase = leitor.expectIdent('nome da tabela').toLowerCase();
  const aliasBase = parseAliasOpcional(leitor);

  const joins = [];
  while (leitor.isKw('INNER') || leitor.isKw('LEFT') || leitor.isKw('JOIN')) {
    let tipoJoin = 'INNER';
    if (leitor.isKw('INNER')) {
      leitor.next();
      leitor.expectKw('JOIN');
    } else if (leitor.isKw('LEFT')) {
      leitor.next();
      if (leitor.isKw('OUTER')) leitor.next();
      leitor.expectKw('JOIN');
      tipoJoin = 'LEFT';
    } else {
      leitor.expectKw('JOIN');
    }

    const tabelaJoin = leitor.expectIdent('nome da tabela no JOIN').toLowerCase();
    const aliasJoin = parseAliasOpcional(leitor);
    leitor.expectKw('ON');
    const condicao = parseWhere(leitor);
    joins.push({
      tipo: tipoJoin,
      tabela: tabelaJoin,
      alias: aliasJoin ? aliasJoin.toLowerCase() : tabelaJoin,
      on: condicao,
    });
  }

  let where = null;
  if (leitor.isKw('WHERE')) {
    leitor.next();
    where = parseWhere(leitor);
  }

  let groupBy = null;
  if (leitor.isKw('GROUP')) {
    leitor.next();
    leitor.expectKw('BY');
    groupBy = [];
    do {
      groupBy.push(parseColRef(leitor));
      if (leitor.isPunct(',')) {
        leitor.next();
      } else {
        break;
      }
    } while (true);
  }

  let having = null;
  if (leitor.isKw('HAVING')) {
    leitor.next();
    having = parseWhere(leitor);
  }

  let orderBy = null;
  if (leitor.isKw('ORDER')) {
    leitor.next();
    leitor.expectKw('BY');
    orderBy = [];
    do {
      const ref = parseLiteralOuCol(leitor);
      let dir = 'ASC';
      if (leitor.isKw('ASC')) {
        leitor.next();
        dir = 'ASC';
      } else if (leitor.isKw('DESC')) {
        leitor.next();
        dir = 'DESC';
      }
      orderBy.push({ ref, dir });
      if (leitor.isPunct(',')) {
        leitor.next();
      } else {
        break;
      }
    } while (true);
  }

  let limit = null;
  if (leitor.isKw('LIMIT')) {
    leitor.next();
    const nTok = leitor.next();
    if (!nTok || nTok.tipo !== 'NUMBER' || !Number.isInteger(nTok.valor) || nTok.valor < 0) {
      throw new Error('LIMIT exige um número inteiro maior ou igual a zero.');
    }
    limit = nTok.valor;
  }

  return {
    tipo: 'SELECT',
    colunas,
    from: { tabela: tabelaBase, alias: aliasBase ? aliasBase.toLowerCase() : tabelaBase },
    joins,
    where,
    groupBy,
    having,
    distinto,
    orderBy,
    limit,
  };
}

function parseInsert(leitor) {
  leitor.expectKw('INSERT');
  leitor.expectKw('INTO');
  const tabela = leitor.expectIdent('nome da tabela').toLowerCase();

  let colunas = null;
  if (leitor.isPunct('(')) {
    leitor.next();
    colunas = [];
    do {
      colunas.push(leitor.expectIdent('nome de coluna').toLowerCase());
      if (leitor.isPunct(',')) {
        leitor.next();
      } else {
        break;
      }
    } while (true);
    leitor.expectPunct(')');
  }

  leitor.expectKw('VALUES');
  const linhas = [];
  do {
    if (linhas.length) leitor.next();
    leitor.expectPunct('(');
    const valores = [parseLiteral(leitor)];
    while (leitor.isPunct(',')) {
      leitor.next();
      valores.push(parseLiteral(leitor));
    }
    leitor.expectPunct(')');
    linhas.push(valores);
  } while (leitor.isPunct(','));

  return { tipo: 'INSERT', tabela, colunas, linhas };
}

function parseUpdate(leitor) {
  leitor.expectKw('UPDATE');
  const tabela = leitor.expectIdent('nome da tabela').toLowerCase();
  leitor.expectKw('SET');

  const atribuicoes = [];
  do {
    const coluna = leitor.expectIdent('nome de coluna').toLowerCase();
    const eq = leitor.next();
    if (!eq || eq.tipo !== 'OP' || eq.valor !== '=') {
      throw new Error(`Esperado "=" após coluna "${coluna}".`);
    }
    const valor = parseLiteralOuCol(leitor);
    atribuicoes.push({ coluna, valor });
    if (leitor.isPunct(',')) {
      leitor.next();
    } else {
      break;
    }
  } while (true);

  let where = null;
  if (leitor.isKw('WHERE')) {
    leitor.next();
    where = parseWhere(leitor);
  }

  return { tipo: 'UPDATE', tabela, atribuicoes, where };
}

function parseDelete(leitor) {
  leitor.expectKw('DELETE');
  leitor.expectKw('FROM');
  const tabela = leitor.expectIdent('nome da tabela').toLowerCase();

  let where = null;
  if (leitor.isKw('WHERE')) {
    leitor.next();
    where = parseWhere(leitor);
  }

  return { tipo: 'DELETE', tabela, where };
}

function parseSQL(sql) {
  const tokens = tokenizarSQL(sql);
  if (!tokens.length) {
    throw new Error('Digite uma consulta SQL antes de executar.');
  }

  const leitor = new LeitorTokens(tokens);
  const primeiro = leitor.peek();
  let ast;

  if (primeiro.tipo === 'KW' && primeiro.valor === 'SELECT') {
    ast = parseSelect(leitor);
  } else if (primeiro.tipo === 'KW' && primeiro.valor === 'INSERT') {
    ast = parseInsert(leitor);
  } else if (primeiro.tipo === 'KW' && primeiro.valor === 'UPDATE') {
    ast = parseUpdate(leitor);
  } else if (primeiro.tipo === 'KW' && primeiro.valor === 'DELETE') {
    ast = parseDelete(leitor);
  } else {
    throw new Error(
      `Comando "${primeiro.valor}" não suportado. Use SELECT, INSERT, UPDATE ou DELETE.`
    );
  }

  if (leitor.isPunct(';')) {
    leitor.next();
  }
  if (!leitor.eof()) {
    const extra = leitor.peek();
    throw new Error(`Trecho inesperado após a consulta: "${extra.valor}". Execute uma instrução por vez.`);
  }

  return ast;
}

function validarTabela(banco, nome) {
  if (!Object.prototype.hasOwnProperty.call(banco, nome)) {
    throw falha(`no such table: ${nome}`, `A tabela "${nome}" não existe. As que existem são: ${ORDEM_TABELAS.join(', ')}.`);
  }
}

function obterColunasEsquema(tabela) {
  return ESQUEMA[tabela].colunas.map((c) => c.nome);
}

function resolverColunaEmLinha(linhaCombinada, refs, colRef) {
  if (colRef.tabela) {
    const ref = refs.find((r) => r.alias === colRef.tabela || r.tabela === colRef.tabela);
    if (!ref) {
      throw falha(`no such column: ${colRef.rotuloOriginal}`, `A tabela "${colRef.tabela}" não está no FROM nem em um JOIN.`);
    }
    const colsTabela = obterColunasEsquema(ref.tabela);
    if (!colsTabela.includes(colRef.coluna)) {
      throw falha(`no such column: ${colRef.rotuloOriginal}`, `A tabela ${ref.tabela} não tem a coluna "${colRef.coluna}".`);
    }
    const obj = linhaCombinada[ref.alias];
    return obj ? obj[colRef.coluna] : null;
  }

  const donas = refs.filter((ref) => obterColunasEsquema(ref.tabela).includes(colRef.coluna));
  if (donas.length > 1) {
    throw falha(`ambiguous column name: ${colRef.coluna}`, `Mais de uma tabela tem a coluna "${colRef.coluna}". Diga qual você quer, por exemplo ${donas[0].alias}.${colRef.coluna}.`);
  }
  for (const ref of refs) {
    const colsTabela = obterColunasEsquema(ref.tabela);
    if (colsTabela.includes(colRef.coluna)) {
      const obj = linhaCombinada[ref.alias];
      return obj ? obj[colRef.coluna] : null;
    }
  }
  const disponiveis = refs.map((r) => `${r.tabela}(${obterColunasEsquema(r.tabela).join(', ')})`).join('; ');
  throw falha(`no such column: ${colRef.rotuloOriginal}`, `A coluna "${colRef.coluna}" não existe. Colunas disponíveis: ${disponiveis}.`);
}

function avaliarOperando(expr, linhaCombinada, refs) {
  if (expr.tipo === 'LIT') return expr.valor;
  if (expr.tipo === 'BIN') {
    const a = avaliarOperando(expr.left, linhaCombinada, refs);
    const b = avaliarOperando(expr.right, linhaCombinada, refs);
    if (a === null || b === null || (expr.op === '/' && !Number(b))) return null;
    const v = { '+': Number(a) + Number(b), '-': a - b, '*': a * b, '/': a / b }[expr.op];
    return Math.round((v || 0) * 1e6) / 1e6;
  }
  if (expr.tipo === 'AGG') throw falha(`misuse of aggregate: ${expr.fn}()`, `${expr.fn} não funciona no WHERE. Para filtrar grupos, use HAVING depois do GROUP BY.`);
  return resolverColunaEmLinha(linhaCombinada, refs, expr);
}

function likeMatch(valor, padrao) {
  if (valor === null || valor === undefined || padrao === null || padrao === undefined) {
    return false;
  }
  const escaped = String(padrao).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regexStr = '^' + escaped.replace(/%/g, '.*').replace(/_/g, '.') + '$';
  return new RegExp(regexStr, 'i').test(String(valor));
}

/* valor > '300' compara como número, igual ao SQLite em coluna numérica */
function igualarTipos(a, b) {
  if (typeof a === typeof b) return [a, b];
  const [na, nb] = [a, b].map((x) => (String(x).trim() === '' ? NaN : Number(x)));
  return Number.isNaN(na) || Number.isNaN(nb) ? [String(a), String(b)] : [na, nb];
}

const temAgregado = (e) => Boolean(e) && (e.tipo === 'AGG' || (e.tipo === 'BIN' && (temAgregado(e.left) || temAgregado(e.right))));

function avaliarExpr(expr, linhaCombinada, refs) {
  if (!expr) return true;

  switch (expr.tipo) {
    case 'OR':
    case 'AND': {
      // comparar com NULL não dá verdadeiro nem falso: dá NULL, e a linha fica de fora
      const lados = [avaliarExpr(expr.left, linhaCombinada, refs), avaliarExpr(expr.right, linhaCombinada, refs)];
      const decide = expr.tipo === 'OR';
      return lados.includes(decide) ? decide : lados.includes(null) ? null : !decide;
    }
    case 'NOT': {
      const v = avaliarExpr(expr.expr, linhaCombinada, refs);
      return v === null ? null : !v;
    }
    case 'IS_NULL': {
      const v = avaliarOperando(expr.left, linhaCombinada, refs);
      const isNull = v === null || v === undefined;
      return expr.negated ? !isNull : isNull;
    }
    case 'LIKE': {
      const v = avaliarOperando(expr.left, linhaCombinada, refs);
      const p = avaliarOperando(expr.right, linhaCombinada, refs);
      if (v === null || v === undefined || p === null || p === undefined) return null;
      const ok = likeMatch(v, p);
      return expr.negated ? !ok : ok;
    }
    case 'IN': {
      const v = avaliarOperando(expr.left, linhaCombinada, refs);
      if (v === null || v === undefined) return null;
      const achou = expr.lista.some((x) => x !== null && igualarTipos(v, x).reduce((a, b) => a === b));
      return achou ? !expr.negated : expr.lista.includes(null) ? null : expr.negated;
    }
    case 'CMP': {
      const a = avaliarOperando(expr.left, linhaCombinada, refs);
      const b = avaliarOperando(expr.right, linhaCombinada, refs);
      if (a === null || a === undefined || b === null || b === undefined) {
        return null;
      }
      const [va, vb] = igualarTipos(a, b);

      switch (expr.op) {
        case '=':
          return va === vb;
        case '!=':
        case '<>':
          return va !== vb;
        case '>':
          return va > vb;
        case '<':
          return va < vb;
        case '>=':
          return va >= vb;
        case '<=':
          return va <= vb;
        default:
          return false;
      }
    }
    default:
      return false;
  }
}

/* No HAVING, troca SUM(...), COUNT(...) e apelidos pelo valor já calculado no grupo */
function fecharGrupo(e, grupo, refs, mapa) {
  if (!e || typeof e !== 'object') return e;
  if (e.tipo === 'AGG') return { tipo: 'LIT', valor: calcularAgregado(e.fn, e.arg, grupo, refs, e.distinto) };
  if (e.tipo === 'COL' && !e.tabela && e.coluna in mapa) return { tipo: 'LIT', valor: mapa[e.coluna] };
  return { ...e, left: fecharGrupo(e.left, grupo, refs, mapa), right: fecharGrupo(e.right, grupo, refs, mapa), expr: fecharGrupo(e.expr, grupo, refs, mapa) };
}

function calcularAgregado(fn, arg, grupoLinhas, refs, distinto) {
  if (distinto) {
    const vistos = new Set();
    grupoLinhas = grupoLinhas.filter((l) => {
      const v = avaliarOperando(arg, l, refs);
      return !vistos.has(v) && vistos.add(v);
    });
  }
  if (fn === 'COUNT') {
    if (arg.tipo === 'STAR') return grupoLinhas.length;
    let c = 0;
    for (const l of grupoLinhas) {
      const v = avaliarOperando(arg, l, refs);
      if (v !== null && v !== undefined) c++;
    }
    return c;
  }

  const valores = [];
  for (const l of grupoLinhas) {
    const v = avaliarOperando(arg, l, refs);
    if (v !== null && v !== undefined) valores.push(v);
  }
  if (!valores.length) return null;

  if (fn === 'SUM') {
    const soma = valores.reduce((acc, v) => acc + Number(v), 0);
    return Math.round(soma * 100) / 100;
  }
  if (fn === 'AVG') {
    const soma = valores.reduce((acc, v) => acc + Number(v), 0);
    return Math.round((soma / valores.length) * 100) / 100;
  }
  if (fn === 'MIN') {
    return valores.reduce((min, v) => (v < min ? v : min), valores[0]);
  }
  if (fn === 'MAX') {
    return valores.reduce((max, v) => (v > max ? v : max), valores[0]);
  }
  return null;
}

function compararValores(a, b, dir) {
  const mult = dir === 'DESC' ? -1 : 1;
  const aNull = a === null || a === undefined;
  const bNull = b === null || b === undefined;
  if (aNull && bNull) return 0;
  // no SQLite, NULL é o menor valor: vem primeiro no ASC e por último no DESC
  if (aNull) return -mult;
  if (bNull) return mult;
  if (typeof a === 'number' && typeof b === 'number') {
    return (a - b) * mult;
  }
  return String(a).localeCompare(String(b), 'pt-BR') * mult;
}

function executarSelect(banco, ast) {
  validarTabela(banco, ast.from.tabela);

  const refs = [{ tabela: ast.from.tabela, alias: ast.from.alias }];
  let linhas = banco[ast.from.tabela].map((r) => ({ [ast.from.alias]: r }));

  for (const j of ast.joins) {
    validarTabela(banco, j.tabela);
    const refDireita = { tabela: j.tabela, alias: j.alias };
    const refsAteAqui = [...refs, refDireita];
    const proximas = [];

    for (const esq of linhas) {
      let encontrou = false;
      for (const dirRow of banco[j.tabela]) {
        const combinada = { ...esq, [j.alias]: dirRow };
        if (avaliarExpr(j.on, combinada, refsAteAqui)) {
          proximas.push(combinada);
          encontrou = true;
        }
      }
      if (!encontrou && j.tipo === 'LEFT') {
        proximas.push({ ...esq, [j.alias]: null });
      }
    }

    refs.push(refDireita);
    linhas = proximas;
  }

  if (ast.where) {
    linhas = linhas.filter((l) => avaliarExpr(ast.where, l, refs));
  }

  const temAgg = ast.colunas.some(temAgregado);
  const usaGrupo = Boolean(ast.groupBy && ast.groupBy.length) || temAgg;

  if (ast.having && !usaGrupo) throw falha('a GROUP BY clause is required before HAVING', 'O HAVING filtra grupos. Sem GROUP BY, use WHERE.');

  // Expandir * quando nao e agrupado
  const projecao = [];
  if (usaGrupo) {
    for (const c of ast.colunas) {
      if (c.tipo === 'STAR') {
        throw new Error('Não use "*" diretamente junto com GROUP BY ou funções de agregação.');
      }
      const rotulo =
        c.tipo === 'AGG'
          ? c.alias || c.padrao
          : c.alias || c.coluna;
      projecao.push({ spec: c, rotulo });
    }
  } else {
    // Contar nomes de colunas repetidos para qualificar quando houver JOIN
    const expandirColunas = [];
    for (const c of ast.colunas) {
      if (c.tipo === 'STAR') {
        const alvoRefs = c.tabela
          ? refs.filter((r) => r.alias === c.tabela || r.tabela === c.tabela)
          : refs;
        if (!alvoRefs.length) {
          throw new Error(`Tabela ou alias "${c.tabela}" não encontrada no SELECT.`);
        }
        for (const r of alvoRefs) {
          for (const colNome of obterColunasEsquema(r.tabela)) {
            expandirColunas.push({
              tipo: 'COL',
              tabela: r.alias,
              coluna: colNome,
              alias: null,
            });
          }
        }
      } else {
        expandirColunas.push(c);
      }
    }

    const contagem = {};
    for (const c of expandirColunas) {
      const base = c.alias || c.coluna;
      contagem[base] = (contagem[base] || 0) + 1;
    }

    for (const c of expandirColunas) {
      const base = c.alias || c.coluna;
      const rotulo =
        !c.alias && contagem[base] > 1 && c.tabela
          ? `${c.tabela}.${c.coluna}`
          : base;
      projecao.push({ spec: c, rotulo });
    }
  }

  const headers = projecao.map((p) => p.rotulo);
  let registros = [];

  if (usaGrupo) {
    const mapaGrupos = new Map();
    if (ast.groupBy && ast.groupBy.length) {
      for (const l of linhas) {
        const chaves = ast.groupBy.map((g) => resolverColunaEmLinha(l, refs, g));
        const keyStr = JSON.stringify(chaves);
        if (!mapaGrupos.has(keyStr)) {
          mapaGrupos.set(keyStr, []);
        }
        mapaGrupos.get(keyStr).push(l);
      }
    } else {
      mapaGrupos.set('__todos__', linhas);
    }

    for (const grupo of mapaGrupos.values()) {
      const valores = [];
      const mapaBusca = {};
      for (const p of projecao) {
        let val;
        if (p.spec.tipo === 'AGG') {
          val = calcularAgregado(p.spec.fn, p.spec.arg, grupo, refs, p.spec.distinto);
        } else {
          val = avaliarOperando(temAgregado(p.spec) ? fecharGrupo(p.spec, grupo, refs, {}) : p.spec, grupo[0] || {}, refs);
        }
        valores.push(val);
        mapaBusca[p.rotulo.toLowerCase()] = val;
        if (p.spec.tipo === 'AGG' && p.spec.padrao) {
          mapaBusca[p.spec.padrao.toLowerCase()] = val;
        }
        if (p.spec.coluna) mapaBusca[p.spec.coluna] = val;
        if (p.spec.alias) mapaBusca[p.spec.alias.toLowerCase()] = val;
      }
      if (ast.having && !avaliarExpr(fecharGrupo(ast.having, grupo, refs, mapaBusca), grupo[0], refs)) continue;
      registros.push({ valores, mapaBusca, grupo, origem: grupo[0] || null });
    }
  } else {
    for (const l of linhas) {
      const valores = [];
      const mapaBusca = {};
      for (const p of projecao) {
        const val = avaliarOperando(p.spec, l, refs);
        valores.push(val);
        mapaBusca[p.rotulo.toLowerCase()] = val;
        if (p.spec.alias) mapaBusca[p.spec.alias.toLowerCase()] = val;
      }
      registros.push({ valores, mapaBusca, origem: l });
    }
  }

  if (ast.distinto) {
    const vistos = new Set();
    registros = registros.filter((x) => {
      const chave = JSON.stringify(x.valores);
      return !vistos.has(chave) && vistos.add(chave);
    });
  }

  if (ast.orderBy && ast.orderBy.length) {
    registros.sort((a, b) => {
      for (const ord of ast.orderBy) {
        const chave = rotuloDe(ord.ref).toLowerCase();
        const pegar = (x) => {
          if (ord.ref.tipo === 'LIT' && Number.isInteger(ord.ref.valor)) return x.valores[ord.ref.valor - 1];
          if (Object.hasOwn(x.mapaBusca, chave)) return x.mapaBusca[chave];
          if (ord.ref.tipo === 'AGG') return calcularAgregado(ord.ref.fn, ord.ref.arg, x.grupo || [], refs, ord.ref.distinto);
          return x.origem ? avaliarOperando(ord.ref, x.origem, refs) : null;
        };
        const va = pegar(a);
        const vb = pegar(b);
        const cmp = compararValores(va, vb, ord.dir);
        if (cmp !== 0) return cmp;
      }
      return 0;
    });
  }

  if (ast.limit !== null) {
    registros = registros.slice(0, ast.limit);
  }

  // Linhas de cada tabela que entraram no resultado
  const usadas = {};
  for (const l of usaGrupo ? registros.flatMap((r) => r.grupo) : registros.map((r) => r.origem)) {
    for (const ref of refs) {
      const id = l[ref.alias]?.id;
      if (id === undefined) continue;
      usadas[ref.tabela] ??= [];
      if (!usadas[ref.tabela].includes(id)) usadas[ref.tabela].push(id);
    }
  }

  return {
    tipo: 'SELECT',
    colunas: headers,
    linhas: registros.map((r) => r.valores),
    usadas,
    ast,
  };
}

function executarInsert(banco, ast) {
  validarTabela(banco, ast.tabela);
  const colsEsquema = obterColunasEsquema(ast.tabela);
  const colsAlvo = ast.colunas || colsEsquema;

  for (const c of colsAlvo) {
    if (!colsEsquema.includes(c)) {
      throw falha(`table ${ast.tabela} has no column named ${c}`, `A tabela ${ast.tabela} não tem a coluna \"${c}\".`);
    }
  }
  const novas = [];
  for (const valores of ast.linhas) {
    if (colsAlvo.length !== valores.length) {
      throw falha(`${valores.length} values for ${colsAlvo.length} columns`, `Você informou ${valores.length} valores para ${colsAlvo.length} colunas. A quantidade precisa ser igual.`);
    }
    const nova = Object.fromEntries(colsEsquema.map((c) => [c, valores[colsAlvo.indexOf(c)] ?? null]));
    const todas = [...banco[ast.tabela], ...novas];
    if (nova.id === null) nova.id = Math.max(0, ...todas.map((l) => l.id)) + 1;
    else if (todas.some((l) => l.id === nova.id)) {
      throw falha(`UNIQUE constraint failed: ${ast.tabela}.id`, `Já existe uma linha com id ${nova.id}. A chave primária não pode repetir.`);
    }
    novas.push(nova);
  }
  banco[ast.tabela].push(...novas);

  return {
    tipo: 'DML',
    acao: 'INSERT',
    tabela: ast.tabela,
    afetadas: novas.length,
    perigoProducao: false,
    mensagem: novas.length === 1 ? `1 linha nova em ${ast.tabela}, com id ${novas[0].id}.` : `${novas.length} linhas novas em ${ast.tabela}.`,
    ast,
  };
}

function executarUpdate(banco, ast) {
  validarTabela(banco, ast.tabela);
  const colsEsquema = obterColunasEsquema(ast.tabela);
  for (const atr of ast.atribuicoes) {
    if (!colsEsquema.includes(atr.coluna)) {
      throw falha(`table ${ast.tabela} has no column named ${atr.coluna}`, `A tabela ${ast.tabela} não tem a coluna \"${atr.coluna}\".`);
    }
  }

  const refs = [{ tabela: ast.tabela, alias: ast.tabela }];
  const semWhere = !ast.where;
  let afetadas = 0;

  for (const row of banco[ast.tabela]) {
    const combinada = { [ast.tabela]: row };
    if (semWhere || avaliarExpr(ast.where, combinada, refs)) {
      const novos = {};
      for (const atr of ast.atribuicoes) {
        novos[atr.coluna] = avaliarOperando(atr.valor, combinada, refs);
      }
      Object.assign(row, novos);
      afetadas++;
    }
  }

  return {
    tipo: 'DML',
    acao: 'UPDATE',
    tabela: ast.tabela,
    afetadas,
    perigoProducao: semWhere && afetadas > 0,
    mensagem: `${afetadas} ${afetadas === 1 ? 'linha atualizada' : 'linhas atualizadas'} em "${ast.tabela}".`,
    ast,
  };
}

function executarDelete(banco, ast) {
  validarTabela(banco, ast.tabela);
  const refs = [{ tabela: ast.tabela, alias: ast.tabela }];
  const semWhere = !ast.where;
  const totalAntes = banco[ast.tabela].length;

  if (semWhere) {
    banco[ast.tabela] = [];
  } else {
    banco[ast.tabela] = banco[ast.tabela].filter((row) => !avaliarExpr(ast.where, { [ast.tabela]: row }, refs));
  }

  const afetadas = totalAntes - banco[ast.tabela].length;

  return {
    tipo: 'DML',
    acao: 'DELETE',
    tabela: ast.tabela,
    afetadas,
    perigoProducao: semWhere && afetadas > 0,
    mensagem: `${afetadas} ${afetadas === 1 ? 'linha removida' : 'linhas removidas'} de "${ast.tabela}".`,
    ast,
  };
}

/* Chave primária não repete, e chave estrangeira aponta para uma linha que existe */
function conferirRegras(banco) {
  for (const [tabela, { colunas }] of Object.entries(ESQUEMA)) {
    const chaves = banco[tabela].map((l) => l.id);
    if (new Set(chaves).size !== chaves.length) throw falha(`UNIQUE constraint failed: ${tabela}.id`, `Duas linhas de ${tabela} ficariam com o mesmo id. A chave primária não pode repetir.`);
    for (const c of colunas.filter((x) => x.fk)) {
      const [mae, col] = c.fk.split('.');
      const solta = banco[tabela].find((l) => l[c.nome] !== null && !banco[mae].some((m) => m[col] === l[c.nome]));
      if (solta) throw falha('FOREIGN KEY constraint failed', `A linha ${solta.id} de ${tabela} ficaria apontando para ${mae} com id ${solta[c.nome]}, que não existe. Nada mudou no banco.`);
    }
  }
}

function executarSQL(banco, sql) {
  const explicar = String(sql || '').trim().match(/^EXPLAIN(?:\s+QUERY\s+PLAN)?\s+([\s\S]+)$/i);
  if (explicar) {
    const ast = parseSQL(explicar[1]);
    if (ast.tipo === 'SELECT') executarSelect(banco, ast);
    const base = ast.from?.tabela || ast.tabela;
    validarTabela(banco, base);
    const passo = (tabela, porChave) => (porChave ? `SEARCH ${tabela} USING INTEGER PRIMARY KEY (rowid=?)` : `SCAN ${tabela}`);
    const passos = ast.tipo === 'INSERT' ? [] : [passo(base, igualaId(ast.where, base))];
    for (const j of ast.joins || []) passos.push(passo(j.tabela, igualaId(j.on, j.alias)));
    if (ast.groupBy) passos.push('USE TEMP B-TREE FOR GROUP BY');
    if (ast.orderBy) passos.push('USE TEMP B-TREE FOR ORDER BY');
    return { tipo: 'SELECT', colunas: ['id', 'parent', 'notused', 'detail'], linhas: passos.map((p, i) => [i + 2, 0, 0, p]), ast, explain: true };
  }
  const ast = parseSQL(sql);
  if (ast.tipo === 'SELECT') return executarSelect(banco, ast);
  const mudar = { INSERT: executarInsert, UPDATE: executarUpdate, DELETE: executarDelete }[ast.tipo];
  if (!mudar) throw new Error('Instrução SQL não suportada.');
  // muda uma cópia: se quebrar alguma regra do banco, nada é gravado
  const copia = structuredClone(banco);
  const r = mudar(copia, ast);
  conferirRegras(copia);
  return Object.assign(banco, copia) && r;
}

/* A condição acha a linha pelo id? Então o banco não precisa ler a tabela inteira. */
function igualaId(e, alias) {
  if (!e) return false;
  if (e.tipo === 'AND') return igualaId(e.left, alias) || igualaId(e.right, alias);
  return e.tipo === 'CMP' && e.op === '=' && [e.left, e.right].some((x) => x.tipo === 'COL' && x.coluna === 'id' && (!x.tabela || x.tabela === alias));
}

// ---------- Interface ----------

const ICONES = {
  novo: '<path d="M3 1.5h7l3 3v10H3z" fill="#fff" stroke="#64748b"/><path d="M8 7v5M5.5 9.5h5" stroke="#2e7d32" stroke-width="1.8"/>',
  abrir: '<path d="M1.5 13V3.5h4l1.5 2h7V13z" fill="#f4c95d" stroke="#9a6b00"/>',
  gravar: '<ellipse cx="7" cy="3.5" rx="5" ry="2" fill="#cfe3f7" stroke="#2b5f94"/><path d="M2 3.5v8c0 1.1 2.2 2 5 2s5-.9 5-2v-8" fill="#8fbce6" stroke="#2b5f94"/><path d="M8 10.5l2.2 2.5L15 7.5" fill="none" stroke="#2e7d32" stroke-width="2.2"/>',
  reverter: '<ellipse cx="7" cy="3.5" rx="5" ry="2" fill="#cfe3f7" stroke="#2b5f94"/><path d="M2 3.5v8c0 1.1 2.2 2 5 2s5-.9 5-2v-8" fill="#8fbce6" stroke="#2b5f94"/><path d="M9 8l5.5 5.5M14.5 8L9 13.5" stroke="#c62828" stroke-width="2.2"/>',
  rodar: '<path d="M4 2l9 6-9 6z" fill="#2e9e3f" stroke="#1b5e20"/>',
  limpar: '<path d="M3 1.5h7l3 3v10H3z" fill="#fff" stroke="#64748b"/><path d="M5.5 7l5 5M10.5 7l-5 5" stroke="#c62828" stroke-width="1.6"/>',
  plano: '<circle cx="6.5" cy="6.5" r="4.5" fill="#e8f1fb" stroke="#2b5f94" stroke-width="1.5"/><path d="M10 10l4.5 4.5" stroke="#2b5f94" stroke-width="2.2"/>',
  csv: '<path d="M2 2h12v12H2z" fill="#fff" stroke="#64748b"/><path d="M2 6h12M2 10h12M6 2v12M10 2v12" stroke="#64748b"/>',
  tabela: '<path d="M1.5 2.500h13v11h-13z" fill="#fff" stroke="#2b5f94"/><path d="M1.5 2.500h13v3h-13z" fill="#5b9bd5"/><path d="M1.5 9.500h13M6 5.500v8" stroke="#2b5f94"/>',
  chave: '<circle cx="4.5" cy="8" r="3" fill="none" stroke="#b07a00" stroke-width="2"/><path d="M7.5 8H15M12.5 8v3.5" stroke="#b07a00" stroke-width="2"/>',
  elo: '<circle cx="4.5" cy="8" r="3" fill="none" stroke="#0f766e" stroke-width="2"/><path d="M7.5 8H15M12.5 8v3.5" stroke="#0f766e" stroke-width="2"/>',
  coluna: '<path d="M5 3h6v10H5z" fill="#e2e8f0" stroke="#94a3b8"/>',
};
const icone = (nome) => `<svg viewBox="0 0 16 16" aria-hidden="true">${ICONES[nome]}</svg>`;
const iconeColuna = (c) => icone(c.pk ? 'chave' : c.fk ? 'elo' : 'coluna');

function renderCelula(val) {
  return val === null || val === undefined ? '<i class="db-null">NULL</i>' : esc(val);
}

/* Dados ao vivo. `antes` é o banco antes da última ação, para mostrar o que entrou, mudou e saiu. */
function desenharTabelas(banco, antes, usadas, abertas) {
  return ORDEM_TABELAS.map((nome) => {
    const cols = ESQUEMA[nome].colunas;
    const n = banco[nome].length;
    const titulo = `<button type="button" data-db-dobrar="${nome}" aria-expanded="${abertas.has(nome)}">${icone('tabela')}${nome} <span>${n} ${n === 1 ? 'linha' : 'linhas'}</span></button>`;
    if (!abertas.has(nome)) return `<div class="db-tabela">${titulo}</div>`;
    const velhas = new Map((antes?.[nome] || banco[nome]).map((r) => [r.id, r]));
    const atuais = new Set(banco[nome].map((r) => r.id));
    const lidas = usadas?.[nome];
    const linhas = [...banco[nome], ...[...velhas.values()].filter((r) => !atuais.has(r.id))].sort((a, b) => a.id - b.id);
    const corpo = linhas
      .map((r) => {
        const velha = velhas.get(r.id);
        const cls = !atuais.has(r.id) ? 'saiu' : !velha ? 'entrou' : lidas?.includes(r.id) ? 'lida' : usadas ? 'fora' : '';
        const celulas = cols
          .map((c) => {
            const mudou = velha && atuais.has(r.id) && velha[c.nome] !== r[c.nome];
            return `<td${mudou ? ' class="mudou"' : ''}>${mudou ? `<s>${esc(velha[c.nome] ?? 'NULL')}</s> ` : ''}${renderCelula(r[c.nome])}</td>`;
          })
          .join('');
        return `<tr class="${cls}">${celulas}</tr>`;
      })
      .join('');
    return `<div class="db-tabela">${titulo}
      <table><thead><tr>${cols.map((c) => `<th${c.fk ? ` title="Aponta para ${c.fk}"` : ''}>${c.nome}</th>`).join('')}</tr></thead>
      <tbody>${corpo || `<tr><td colspan="${cols.length}">Tabela vazia</td></tr>`}</tbody></table></div>`;
  }).join('');
}

const grade = (colunas, linhas) => `<table class="db-grade"><thead><tr><th></th>${colunas.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>
  <tbody>${linhas.map((l, i) => `<tr style="animation-delay:${Math.min(i, 8) * 40}ms"><th>${i + 1}</th>${l.map((v) => `<td${typeof v === 'number' ? ' class="num"' : ''}>${renderCelula(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

/* Painel de mensagens, com o texto que o DB Browser mostra e a explicação em português */
function desenharMensagem(r, sql) {
  const n = r.linhas?.length;
  const cab = r.erro
    ? `Execution finished with errors.\nResult: ${r.erroEn}`
    : `Execution finished without errors.\nResult: ${r.tipo === 'SELECT' ? `${n} rows returned in ${r.ms}ms` : `query executed successfully. Took ${r.ms}ms, ${r.afetadas} rows affected`}`;
  let pt = '';
  if (r.erro) pt = r.erro;
  else if (r.explain) pt = 'SCAN lê a tabela inteira. SEARCH vai direto na linha pela chave, que é bem mais rápido.';
  else if (r.perigoProducao) pt = `Cuidado: ${r.acao} sem WHERE! A tabela ${r.tabela} inteira foi afetada. Clique em Revert Changes para voltar à última gravação.`;
  else if (r.tipo === 'DML') pt = `${r.mensagem} A mudança ainda não foi gravada no arquivo.`;
  else if (!n) pt = 'A consulta funcionou, mas nenhuma linha passou no filtro.';
  return `${pt ? `<p class="${r.erro || r.perigoProducao ? 'erro' : ''}">${esc(pt)}</p>` : ''}<pre>${esc(cab)}\nAt line 1:\n${esc(sql)}</pre>`;
}

const LEGENDAS = {
  SELECT: 'Amarelo: linhas usadas',
  INSERT: 'Verde: linha nova',
  UPDATE: 'Laranja: valor mudou',
  DELETE: 'Vermelho: apagadas',
};

/* Colore o SQL enquanto a pessoa digita */
function colorir(sql) {
  const partes = /(--[^\n]*)|('(?:[^']|'')*'?|"[^"]*"?)|(\b\d+(?:\.\d+)?\b)|([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)|([^])/g;
  return sql.replace(partes, (t, coment, texto, num, nome) => {
    const cls = coment ? 'c' : texto ? 's' : num ? 'n' : !nome ? '' : KEYWORDS.has(t.toUpperCase()) || /^(explain|query|plan|commit|rollback)$/i.test(t) ? 'k' : AGG_FUNCS.has(t.toUpperCase()) ? 'f' : ESQUEMA[t.toLowerCase()] ? 't' : '';
    return cls ? `<span class="sq-${cls}">${esc(t)}</span>` : esc(t);
  });
}

/* ---------- Aba Database Structure ---------- */
const criarTabela = (nome) => `CREATE TABLE "${nome}" (${ESQUEMA[nome].colunas.map((c) => `"${c.nome}" ${c.tipo}${c.pk ? ' PRIMARY KEY' : ''}${c.fk ? ` REFERENCES ${c.fk.replace('.', '(')})` : ''}`).join(', ')})`;
const ESTRUTURA = `<div class="db-rolar"><table class="db-arvore"><thead><tr><th>Name</th><th>Type</th><th>Schema</th></tr></thead>
  <tbody><tr><td><b>▾ Tables (${ORDEM_TABELAS.length})</b></td><td></td><td></td></tr></tbody>
  ${ORDEM_TABELAS.map((t) => `<tbody><tr><td class="n1"><button type="button" data-db-ramo aria-expanded="${t === 'pedidos'}">${icone('tabela')}${t}</button></td><td></td><td><code>${esc(criarTabela(t))}</code></td></tr>
    ${ESQUEMA[t].colunas.map((c) => `<tr class="filho"><td class="n2">${iconeColuna(c)}${c.nome}</td><td>${c.tipo}</td><td><code>"${c.nome}" ${c.tipo}${c.pk ? ' PRIMARY KEY' : c.fk ? ` → ${c.fk}` : ''}</code></td></tr>`).join('')}</tbody>`).join('')}
  </table></div>`;

/* ---------- Aba Diagrama ---------- */
const RELACOES = ORDEM_TABELAS.flatMap((t) => ESQUEMA[t].colunas.filter((c) => c.fk).map((c) => ({ de: t, coluna: c.nome, para: c.fk.split('.')[0] })));
const POSICOES = { clientes: [28, 30], pedidos: [300, 56], produtos: [572, 24], categorias: [800, 150] };
const LARG = 186;
const CAB = 27;
const LIN = 23;

function montarDiagrama(alvo, usar) {
  const pos = structuredClone(POSICOES);
  let zoom = 1;
  let marcada = -1;
  alvo.innerHTML = `<div class="er-barra">
      <button type="button" data-er="menos" aria-label="Diminuir">−</button><output>100%</output><button type="button" data-er="mais" aria-label="Aumentar">+</button>
      <button type="button" data-er="arrumar">Arrumar</button>
      <p role="status">Arraste as tabelas pelo título. Clique em uma ligação para ver o JOIN.</p>
    </div>
    <div class="er-tela" tabindex="0" role="region" aria-label="Diagrama do banco"><div class="er-folha"><svg></svg>
      ${ORDEM_TABELAS.map((t) => `<div class="er-tab" data-er-tab="${t}"><h3>${icone('tabela')}${t}</h3><ul>${ESQUEMA[t].colunas.map((c) => `<li data-col="${c.nome}" class="${c.pk ? 'pk' : ''}">${iconeColuna(c)}<span>${c.nome}</span><small>${c.tipo}</small></li>`).join('')}</ul></div>`).join('')}
    </div></div>`;
  const folha = alvo.querySelector('.er-folha');
  const svg = folha.querySelector('svg');
  const meio = (t, col) => pos[t][1] + CAB + (ESQUEMA[t].colunas.findIndex((c) => c.nome === col) + 0.5) * LIN + 1;

  function desenhar() {
    for (const t of ORDEM_TABELAS) folha.querySelector(`[data-er-tab="${t}"]`).style.translate = `${pos[t][0]}px ${pos[t][1]}px`;
    const larg = Math.max(...ORDEM_TABELAS.map((t) => pos[t][0])) + LARG + 24;
    const alt = Math.max(...ORDEM_TABELAS.map((t) => pos[t][1] + CAB + ESQUEMA[t].colunas.length * LIN)) + 24;
    folha.style.cssText = `width:${larg}px;height:${alt}px;zoom:${zoom}`;
    alvo.querySelector('output').textContent = `${Math.round(zoom * 100)}%`;
    svg.innerHTML = RELACOES.map((r, i) => {
      const [x1, x2] = [pos[r.de][0], pos[r.para][0]];
      const y1 = meio(r.de, r.coluna);
      const y2 = meio(r.para, 'id');
      // cada ponta sai do lado que olha para a outra tabela; se uma está em cima da outra, as duas saem pela direita
      const longe = Math.abs(x1 - x2) > LARG + 30;
      const s1 = longe && x2 < x1 ? -1 : 1;
      const s2 = longe && x2 > x1 ? -1 : 1;
      const a = x1 + (s1 > 0 ? LARG : 0);
      const b = x2 + (s2 > 0 ? LARG : 0);
      const m = longe ? (a + b) / 2 : Math.max(a, b) + 34;
      const linha = `M${a} ${y1}H${m}V${y2}H${b}`;
      return `<g data-er-rel="${i}" class="${i === marcada ? 'marcada' : ''}"><path class="alvo" d="${linha}"/><path d="${linha}"/>
        <path d="M${a} ${y1 - 7}L${a + 13 * s1} ${y1}L${a} ${y1 + 7}"/><circle cx="${a + 18 * s1}" cy="${y1}" r="4.5"/>
        <path d="M${b + 8 * s2} ${y2 - 7}v14M${b + 14 * s2} ${y2 - 7}v14"/></g>`;
    }).join('');
    folha.querySelectorAll('li').forEach((li) => {
      const t = li.closest('.er-tab').dataset.erTab;
      const r = RELACOES[marcada];
      li.classList.toggle('marcada', Boolean(r) && ((r.de === t && r.coluna === li.dataset.col) || (r.para === t && li.dataset.col === 'id')));
    });
  }

  function marcar(i) {
    marcada = i;
    const r = RELACOES[i];
    const on = `${r.para}.id = ${r.de}.${r.coluna}`;
    alvo.querySelector('p').innerHTML = `Um registro de ${r.para} pode ter vários em ${r.de}. <code>JOIN ${r.para} ON ${on}</code> <button type="button" data-er-usar>Usar no editor</button>`;
    alvo.querySelector('[data-er-usar]').onclick = () => usar(`SELECT *\nFROM ${r.de}\nJOIN ${r.para} ON ${on};`);
    desenhar();
  }

  alvo.querySelector('.er-barra').addEventListener('click', (e) => {
    const acao = e.target.closest('[data-er]')?.dataset.er;
    if (!acao) return;
    if (acao === 'arrumar') Object.assign(pos, structuredClone(POSICOES));
    else zoom = Math.min(1.6, Math.max(0.5, zoom + (acao === 'mais' ? 0.1 : -0.1)));
    desenhar();
  });
  svg.addEventListener('click', (e) => {
    const g = e.target.closest('[data-er-rel]');
    if (g) marcar(Number(g.dataset.erRel));
  });
  folha.addEventListener('click', (e) => {
    // clicar na coluna de ligação faz o mesmo que clicar na linha
    const li = e.target.closest('li');
    const i = li ? RELACOES.findIndex((r) => r.de === li.closest('.er-tab').dataset.erTab && r.coluna === li.dataset.col) : -1;
    if (i >= 0) marcar(i);
  });
  folha.addEventListener('pointerdown', (e) => {
    const cab = e.target.closest('h3');
    if (!cab) return;
    e.preventDefault();
    const t = cab.parentElement.dataset.erTab;
    const [x, y] = pos[t];
    cab.setPointerCapture(e.pointerId);
    cab.onpointermove = (m) => {
      pos[t] = [Math.max(6, x + (m.clientX - e.clientX) / zoom), Math.max(6, y + (m.clientY - e.clientY) / zoom)];
      desenhar();
    };
    cab.onpointerup = cab.onpointercancel = () => (cab.onpointermove = null);
  });
  desenhar();
}

/* ---------- Aba Browse Data ---------- */
function montarNavegar(alvo, banco) {
  let tabela = 'clientes';
  let ordem = null;
  alvo.innerHTML = `<div class="nd-barra"><label>Table: <select>${ORDEM_TABELAS.map((t) => `<option>${t}</option>`).join('')}</select></label><span role="status"></span></div><div class="db-rolar"></div>`;
  const corpo = alvo.querySelector('.db-rolar');
  function linhas() {
    const cols = ESQUEMA[tabela].colunas;
    const filtros = [...corpo.querySelectorAll('input')].map((i) => i.value.trim().toLowerCase());
    const lista = banco()[tabela].filter((r) => cols.every((c, i) => !filtros[i] || String(r[c.nome] ?? '').toLowerCase().includes(filtros[i])));
    if (ordem) lista.sort((a, b) => compararValores(a[ordem.col], b[ordem.col], ordem.dir));
    corpo.querySelector('tbody').innerHTML = lista.map((r, i) => `<tr><th>${i + 1}</th>${cols.map((c) => `<td>${renderCelula(r[c.nome])}</td>`).join('')}</tr>`).join('');
    alvo.querySelector('[role=status]').textContent = `${lista.length ? 1 : 0} - ${lista.length} of ${banco()[tabela].length}`;
    corpo.querySelectorAll('[data-ordem]').forEach((b) => (b.querySelector('i').textContent = ordem?.col === b.dataset.ordem ? (ordem.dir === 'ASC' ? ' ▲' : ' ▼') : ''));
  }
  function abrir() {
    ordem = null;
    const cols = ESQUEMA[tabela].colunas;
    corpo.innerHTML = `<table class="db-grade"><thead><tr><th></th>${cols.map((c) => `<th><button type="button" data-ordem="${c.nome}" title="Ordenar">${c.nome}<i></i></button></th>`).join('')}</tr>
      <tr><th></th>${cols.map((c) => `<th><input placeholder="Filter" aria-label="Filtrar ${c.nome}"></th>`).join('')}</tr></thead><tbody></tbody></table>`;
    linhas();
  }
  alvo.querySelector('select').onchange = (e) => {
    tabela = e.target.value;
    abrir();
  };
  corpo.addEventListener('input', linhas);
  corpo.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ordem]');
    if (!b) return;
    ordem = { col: b.dataset.ordem, dir: ordem?.col === b.dataset.ordem && ordem.dir === 'ASC' ? 'DESC' : 'ASC' };
    linhas();
  });
  abrir();
}

const ABAS = { estrutura: 'Database Structure', navegar: 'Browse Data', diagrama: 'Diagrama', sql: 'Execute SQL' };
const INICIO = '<p>Escreva a consulta em cima e clique no botão verde, ou aperte Ctrl+Enter.</p>';

function montarInstancia(container) {
  let antes = null;
  let usadas = null;
  let ultimo = null;
  let abertas = new Set(['clientes', 'pedidos']);
  let relogio = 0;
  let duplo;

  const lab = criarLab(container, {
    rotulo: 'Laboratório de SQL',
    missoes: MISSOES,
    criarEstado: () => ({ banco: criarBancoInicial(), gravado: criarBancoInicial(), desastre: false }),
    final: {
      titulo: 'Laboratório concluído',
      texto: 'Você consultou, resumiu, cruzou tabelas, alterou dados e recuperou o banco de um erro. O DB Browser de verdade é gratuito e funciona do mesmo jeito.',
    },
    area: `<div class="dbb">
      <div class="dbb-titulo"><svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="5.5" rx="8.5" ry="3.2" fill="#cfe3f7" stroke="#2b5f94" stroke-width="1.4"/><path d="M3.5 5.500v13c0 1.8 3.8 3.2 8.5 3.200s8.5-1.4 8.5-3.200v-13" fill="#5b9bd5" stroke="#2b5f94" stroke-width="1.4"/></svg><span>DB Browser for SQLite - /home/aluno/bancada.db<b data-db="sujo"></b></span></div>
      <div class="dbb-barra">
        <button type="button" disabled title="Desligado neste laboratório">${icone('novo')}New Database</button>
        <button type="button" disabled title="Desligado neste laboratório">${icone('abrir')}Open Database</button>
        <i></i>
        <button type="button" data-db-acao="gravar" title="Grava as mudanças no arquivo (COMMIT)">${icone('gravar')}Write Changes</button>
        <button type="button" data-db-acao="reverter" title="Volta para a última gravação (ROLLBACK)">${icone('reverter')}Revert Changes</button>
      </div>
      <div class="dbb-abas">${Object.entries(ABAS).map(([id, nome]) => `<button type="button" data-db-aba="${id}" aria-pressed="${id === 'sql'}">${nome}</button>`).join('')}</div>
      <div class="dbb-sql" data-db-tela="sql">
        <aside class="dbb-doca"><header><strong>Dados ao vivo</strong><span data-db="legenda" role="status"></span></header>
          <div class="lm-visual db-visual" data-db="visual" tabindex="0" role="region" aria-label="Dados ao vivo"></div></aside>
        ${htmlDuplo(
          `<div class="db-editor">
            <div class="db-acoes">
              <button type="button" data-db-acao="rodar" title="Executar (Ctrl+Enter ou F5)">${icone('rodar')}Executar</button>
              <button type="button" data-db-acao="limpar" title="Limpar o editor">${icone('limpar')}Limpar</button>
              <button type="button" data-db-acao="plano" title="Mostra como o banco busca os dados (EXPLAIN QUERY PLAN)">${icone('plano')}Plano</button>
              <button type="button" data-db-acao="csv" title="Baixar o resultado em CSV" disabled>${icone('csv')}CSV</button>
            </div>
            <div class="db-codigo"><pre class="db-num" data-db="num" aria-hidden="true"></pre><div><pre class="db-cor" data-db="cor" aria-hidden="true"></pre>
              <textarea data-db="editor" wrap="off" spellcheck="false" autocapitalize="off" aria-label="Editor de consultas SQL">SELECT * FROM clientes;</textarea></div></div>
          </div>`,
          `<div class="db-saida"><div class="db-resultado" data-db="resultado" role="region" aria-label="Resultado" tabindex="0"></div>
            <div class="db-mensagem" data-db="mensagem" role="status" tabindex="0"></div></div>`,
          'Resultado',
          'Editor'
        )}
      </div>
      <div class="dbb-tela" data-db-tela="outra" hidden></div>
    </div>`,
    usar: colocar,
    desenhar,
    aoRecomecar: () => {
      colocar('SELECT * FROM clientes;');
      voltar(INICIO);
    },
    aoDesfazer: () => voltar('<p>Pronto, voltei para antes da última mudança. Este botão só existe no laboratório.</p>'),
  });
  const el = (nome) => container.querySelector(`[data-db="${nome}"]`);
  const botao = (nome) => container.querySelector(`[data-db-acao="${nome}"]`);
  const editor = el('editor');

  function pintar() {
    el('cor').innerHTML = `${colorir(editor.value)}\n`;
    el('num').textContent = editor.value.split('\n').map((_, i) => i + 1).join('\n');
    rolar();
  }
  function rolar() {
    el('cor').scrollTop = el('num').scrollTop = editor.scrollTop;
    el('cor').scrollLeft = editor.scrollLeft;
  }
  function colocar(sql) {
    abrirAba('sql');
    duplo.mostrar('a');
    editor.value = sql;
    pintar();
    editor.focus({ preventScroll: true });
  }

  function voltar(html) {
    usadas = null;
    ultimo = null;
    el('visual').querySelectorAll('.lida, .fora').forEach((l) => l.classList.remove('lida', 'fora'));
    el('legenda').textContent = '';
    el('resultado').innerHTML = '';
    el('mensagem').innerHTML = html;
    botao('csv').disabled = true;
  }

  function abrirAba(qual) {
    container.querySelectorAll('[data-db-aba]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dbAba === qual)));
    const outra = container.querySelector('[data-db-tela="outra"]');
    container.querySelector('[data-db-tela="sql"]').hidden = qual !== 'sql';
    outra.hidden = qual === 'sql';
    outra.innerHTML = '';
    // troca o elemento para não acumular eventos da aba anterior
    const tela = outra.appendChild(document.createElement('div'));
    if (qual === 'estrutura') tela.innerHTML = ESTRUTURA;
    if (qual === 'navegar') montarNavegar(tela, () => lab.estado().banco);
    if (qual === 'diagrama') montarDiagrama(tela, colocar);
  }

  function desenhar(estado) {
    clearTimeout(relogio);
    abrirAba('sql');
    const visual = el('visual');
    // abre as tabelas que participaram e fecha as outras, para caber tudo
    const mudaram = antes ? ORDEM_TABELAS.filter((t) => !igual(antes[t], estado.banco[t])) : [];
    const mexidas = mudaram.length ? mudaram : Object.keys(usadas || {});
    if (mexidas.length) abertas = new Set(mexidas);
    visual.innerHTML = desenharTabelas(estado.banco, antes, usadas, abertas);
    const alvo = visual.querySelector('.entrou, .mudou, .saiu') || visual.querySelector('.lida');
    if (alvo) {
      const linha = alvo.closest('tr');
      const topo = linha.getBoundingClientRect().bottom - visual.getBoundingClientRect().top + visual.scrollTop;
      visual.scrollTo({ left: alvo.matches('.mudou') ? alvo.offsetLeft - 60 : 0, top: topo > visual.clientHeight ? topo - visual.clientHeight / 2 : 0, behavior: 'smooth' });
    }
    if (visual.querySelector('.saiu')) {
      relogio = setTimeout(() => (visual.innerHTML = desenharTabelas(lab.estado().banco, null, null, abertas)), 1700);
    }
    antes = structuredClone(estado.banco);
    const pendente = !igual(estado.banco, estado.gravado);
    botao('gravar').disabled = botao('reverter').disabled = !pendente;
    el('sujo').textContent = pendente ? ' *' : '';
    if (pendente) el('sujo').title = 'Há mudanças não gravadas';
  }

  function gravar() {
    lab.agir((e) => {
      e.gravado = structuredClone(e.banco);
      if (!e.banco.pedidos.length) e.desastre = false;
      usadas = null;
    });
    const vazio = !lab.estado().banco.pedidos.length;
    voltar(vazio ? '<p class="erro">Você gravou a tabela pedidos vazia. Agora o Revert Changes não ajuda. Na vida real, só um backup resolveria. Aqui, use o botão Desfazer.</p>' : '<p>Mudanças gravadas no arquivo bancada.db.</p><pre>COMMIT;</pre>');
  }
  function reverter() {
    lab.agir((e) => {
      e.banco = structuredClone(e.gravado);
      usadas = null;
    });
    const falta = MISSOES[lab.estado().missao]?.id === 'gravar';
    voltar(`<p>O banco voltou para a última gravação.${falta ? ' O pedido cancelado também voltou: apague de novo antes de gravar.' : ''}</p><pre>ROLLBACK;</pre>`);
  }

  function rodar() {
    const sql = editor.value.trim();
    if (/^commit\s*;?$/i.test(sql)) return gravar();
    if (/^rollback\s*;?$/i.test(sql)) return reverter();
    const r = {};
    const inicio = performance.now();
    lab.agir((e) => {
      try {
        Object.assign(r, executarSQL(e.banco, sql));
        if (r.perigoProducao && r.acao === 'DELETE' && r.tabela === 'pedidos') e.desastre = true;
      } catch (err) {
        r.erro = err.message;
        const perto = err.message.match(/"([^"]*)"[^"]*$/)?.[1];
        r.erroEn = err.en || (!perto || perto.startsWith('fim') ? 'incomplete input' : `near "${perto}": syntax error`);
      }
      r.ms = Math.round(performance.now() - inicio);
      usadas = r.tipo === 'SELECT' && !r.explain ? r.usadas : null;
    }, r);
    ultimo = r.tipo === 'SELECT' ? r : null;
    botao('csv').disabled = !ultimo;
    el('legenda').textContent = r.erro || r.explain ? '' : LEGENDAS[r.acao || 'SELECT'];
    el('resultado').innerHTML = ultimo ? grade(r.colunas, r.linhas) : '';
    el('resultado').scrollTop = el('mensagem').scrollTop = 0;
    el('mensagem').innerHTML = desenharMensagem(r, sql);
    piscar(container.querySelector('.db-saida'));
    duplo.mostrar('b');
  }

  function baixarCsv() {
    const campo = (v) => (/[",\n]/.test(v ?? '') ? `"${String(v).replaceAll('"', '""')}"` : (v ?? ''));
    const texto = [ultimo.colunas, ...ultimo.linhas].map((l) => l.map(campo).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff', texto], { type: 'text/csv' }));
    a.download = 'resultado.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const ACOES = {
    rodar,
    gravar,
    reverter,
    csv: baixarCsv,
    limpar: () => colocar(''),
    plano: () => {
      if (!/^\s*EXPLAIN\b/i.test(editor.value)) colocar(`EXPLAIN QUERY PLAN\n${editor.value.trim() || 'SELECT * FROM pedidos WHERE id = 3;'}`);
      rodar();
    },
  };

  duplo = ligarDuplo(lab.raiz);
  container.addEventListener('click', (e) => {
    const b = e.target.closest('[data-db-acao], [data-db-aba], [data-db-dobrar], [data-db-ramo]');
    if (!b) return;
    if (b.dataset.dbAcao) ACOES[b.dataset.dbAcao]();
    else if (b.dataset.dbAba) abrirAba(b.dataset.dbAba);
    else if (b.dataset.dbDobrar) {
      const t = b.dataset.dbDobrar;
      if (!abertas.delete(t)) abertas.add(t);
      clearTimeout(relogio);
      el('visual').innerHTML = desenharTabelas(lab.estado().banco, null, usadas, abertas);
      el('visual').querySelector(`[data-db-dobrar="${t}"]`).focus({ preventScroll: true });
    } else b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true'));
  });
  editor.addEventListener('input', pintar);
  editor.addEventListener('scroll', rolar);
  editor.addEventListener('keydown', (e) => {
    if (((e.ctrlKey || e.metaKey) && e.key === 'Enter') || e.key === 'F5') {
      e.preventDefault();
      rodar();
    }
  });
  pintar();
  voltar(INICIO);
  lab.redesenhar();
}

export { executarSQL, criarBancoInicial, MISSOES as MISSOES_SQL };

export function montarSqlSim(raiz = document) {
  const alvos = [];
  if (raiz instanceof Element && raiz.matches('[data-sql-sim]')) {
    alvos.push(raiz);
  } else if (raiz && typeof raiz.querySelectorAll === 'function') {
    alvos.push(...raiz.querySelectorAll('[data-sql-sim]'));
  }

  for (const el of alvos) {
    if (el.dataset.sqlSimMontado === '1') continue;
    el.dataset.sqlSimMontado = '1';
    montarInstancia(el);
  }
}
