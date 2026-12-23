import './sqlSim.css';

const esc = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

const ORDEM_TABELAS = ['clientes', 'pedidos', 'produtos'];

const ESQUEMA = {
  clientes: {
    colunas: [
      { nome: 'id', tipo: 'INT', pk: true },
      { nome: 'nome', tipo: 'TEXT' },
      { nome: 'cidade', tipo: 'TEXT' },
      { nome: 'ativo', tipo: 'INT' },
    ],
  },
  pedidos: {
    colunas: [
      { nome: 'id', tipo: 'INT', pk: true },
      { nome: 'cliente_id', tipo: 'INT', fk: 'clientes.id' },
      { nome: 'produto_id', tipo: 'INT', fk: 'produtos.id' },
      { nome: 'valor', tipo: 'NUM' },
      { nome: 'status', tipo: 'TEXT' },
    ],
  },
  produtos: {
    colunas: [
      { nome: 'id', tipo: 'INT', pk: true },
      { nome: 'nome', tipo: 'TEXT' },
      { nome: 'preco', tipo: 'NUM' },
      { nome: 'estoque', tipo: 'INT' },
    ],
  },
};

function renderBadgeNivel(nivel) {
  const estilos = {
    Base: 'background:#e3f5e8;color:#1f6b36;border:1px solid #3f9b5a;',
    'Intermediário': 'background:#fff4d1;color:#8a5a00;border:1px solid #d99b00;',
    'Produção': 'background:#efedfb;color:#4743b3;border:1px solid #5753c9;',
  };
  const st = estilos[nivel] || estilos.Base;
  return `<span class="sim-nivel-tag" style="display:inline-block;font:700 10.5px var(--mono,monospace);text-transform:uppercase;letter-spacing:0.04em;padding:1px 7px;border-radius:999px;margin-right:6px;vertical-align:middle;${st}">${esc(nivel)}</span>`;
}

const MISSOES = [
  {
    id: 'ativos',
    nivel: 'Base',
    texto: 'O comercial pediu uma lista só com os clientes ativos (ativo = 1)',
    dica: 'Consulte a tabela clientes aplicando um filtro WHERE na coluna ativo.',
  },
  {
    id: 'valor',
    nivel: 'Base',
    texto: 'Mostre os pedidos acima de R$ 300, ordenados do maior valor para o menor',
    dica: 'Filtre a tabela pedidos com valor maior que 300 e ordene a coluna valor em ordem decrescente.',
  },
  {
    id: 'groupby',
    nivel: 'Base',
    texto: 'Conte quantos pedidos existem em cada status (pago, pendente, cancelado)',
    dica: 'Use a função de contagem agrupando os registros da tabela pedidos pela coluna status.',
  },
  {
    id: 'join',
    nivel: 'Intermediário',
    texto: 'Cruze clientes com pedidos trazendo nome, valor e status dos pedidos',
    dica: 'Faça uma junção interna (INNER JOIN) ligando a chave primária de clientes com a chave estrangeira em pedidos.',
  },
  {
    id: 'sem_pedido',
    nivel: 'Intermediário',
    texto: 'Descubra qual cliente cadastrado nunca fez nenhum pedido na loja',
    dica: 'Use LEFT JOIN partindo de clientes para pedidos e filtre onde o identificador do pedido for nulo (IS NULL).',
  },
  {
    id: 'faturamento',
    nivel: 'Intermediário',
    texto: 'Some o faturamento total por status ordenando do maior faturamento para o menor',
    dica: 'Combine a função de soma sobre a coluna valor com agrupamento por status e ordenação decrescente pelo total.',
  },
  {
    id: 'update',
    nivel: 'Produção',
    texto: "O pedido 3 foi pago agora. Atualize com segurança o status dele para 'pago' sem afetar os outros",
    dica: 'Use UPDATE na tabela pedidos definindo status e filtrando exatamente o id desejado com WHERE.',
  },
  {
    id: 'insert',
    nivel: 'Produção',
    texto: 'Cadastre um novo cliente na tabela clientes e confira o registro na tabela ao vivo',
    dica: 'Use INSERT INTO informando a tabela clientes, as colunas desejadas e os valores entre parênteses.',
  },
];

const ATALHOS = [
  {
    rotulo: 'Explorar clientes',
    query: 'SELECT * FROM clientes;',
  },
  {
    rotulo: 'Explorar pedidos',
    query: 'SELECT * FROM pedidos;',
  },
  {
    rotulo: 'Testar DELETE sem WHERE (alerta)',
    query: 'DELETE FROM pedidos;',
    perigo: true,
  },
];

function criarBancoInicial() {
  return {
    clientes: [
      { id: 1, nome: 'Ana Silva', cidade: 'Sao Paulo', ativo: 1 },
      { id: 2, nome: 'Bruno Costa', cidade: 'Curitiba', ativo: 1 },
      { id: 3, nome: 'Carla Mendes', cidade: 'Belo Horizonte', ativo: 0 },
      { id: 4, nome: 'Diego Rocha', cidade: 'Recife', ativo: 1 },
      { id: 5, nome: 'Elena Souza', cidade: 'Porto Alegre', ativo: 1 },
    ],
    produtos: [
      { id: 1, nome: 'Teclado Mecanico', preco: 320, estoque: 14 },
      { id: 2, nome: 'Mouse Sem Fio', preco: 140, estoque: 28 },
      { id: 3, nome: 'Monitor 24', preco: 890, estoque: 6 },
      { id: 4, nome: 'Headset USB', preco: 210, estoque: 19 },
    ],
    pedidos: [
      { id: 1, cliente_id: 1, produto_id: 1, valor: 320, status: 'pago' },
      { id: 2, cliente_id: 1, produto_id: 2, valor: 140, status: 'pago' },
      { id: 3, cliente_id: 2, produto_id: 3, valor: 890, status: 'pendente' },
      { id: 4, cliente_id: 3, produto_id: 4, valor: 210, status: 'cancelado' },
      { id: 5, cliente_id: 4, produto_id: 3, valor: 890, status: 'pago' },
      { id: 6, cliente_id: 2, produto_id: 1, valor: 320, status: 'pendente' },
    ],
  };
}

// ---------- Motor SQL (Tokenizer, Parser e Executor) ----------

const KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'INNER', 'LEFT', 'OUTER', 'JOIN', 'ON',
  'AND', 'OR', 'NOT', 'LIKE', 'IS', 'NULL', 'AS',
  'GROUP', 'BY', 'ORDER', 'ASC', 'DESC', 'LIMIT',
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE',
]);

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
        throw new Error('String nao fechada na consulta SQL.');
      }
      tokens.push({ tipo: 'STRING', valor: val });
      continue;
    }

    // Numeros (incluindo decimais)
    if (/[0-9]/.test(ch)) {
      let num = '';
      while (i < n && /[0-9.]/.test(sql[i])) {
        num += sql[i++];
      }
      if (Number.isNaN(Number(num))) {
        throw new Error(`Numero invalido: ${num}`);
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
    if ('(),.*;-'.includes(ch)) {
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

function parseLiteralOuCol(leitor) {
  const t = leitor.peek();
  if (!t) throw new Error('Expressao incompleta.');

  if (t.tipo === 'STRING') {
    leitor.next();
    return { tipo: 'LIT', valor: t.valor };
  }
  if (t.tipo === 'NUMBER') {
    leitor.next();
    return { tipo: 'LIT', valor: t.valor };
  }
  if (t.tipo === 'PUNCT' && t.valor === '-') {
    leitor.next();
    const num = leitor.next();
    if (!num || num.tipo !== 'NUMBER') {
      throw new Error('Esperado numero apos "-".');
    }
    return { tipo: 'LIT', valor: -num.valor };
  }
  if (t.tipo === 'KW' && t.valor === 'NULL') {
    leitor.next();
    return { tipo: 'LIT', valor: null };
  }
  if (t.tipo === 'IDENT' || t.tipo === 'KW') {
    return parseColRef(leitor);
  }
  throw new Error(`Token inesperado na expressao: "${t.valor}".`);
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
      throw new Error('Esperado numero apos "-".');
    }
    return -num.valor;
  }
  if (t.tipo === 'KW' && t.valor === 'NULL') {
    leitor.next();
    return null;
  }
  throw new Error(`Valor invalido: "${t.valor}". Use aspas simples para textos.`);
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

  // Operador de comparacao
  const op = leitor.next();
  if (!op || op.tipo !== 'OP') {
    throw new Error(`Esperado operador (=, !=, >, <, >=, <=, LIKE ou IS NULL), encontrado "${op ? op.valor : 'fim'}".`);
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

  const colunas = [];
  do {
    if (leitor.isPunct('*')) {
      leitor.next();
      colunas.push({ tipo: 'STAR', tabela: null });
    } else {
      const t = leitor.peek();
      if (t && t.tipo === 'IDENT' && AGG_FUNCS.has(t.upper) && leitor.isPunct('(', 1)) {
        const fn = t.upper;
        leitor.next();
        leitor.expectPunct('(');
        let arg = null;
        if (leitor.isPunct('*')) {
          leitor.next();
          arg = { tipo: 'STAR', tabela: null };
        } else {
          arg = parseColRef(leitor);
        }
        leitor.expectPunct(')');
        const alias = parseAliasOpcional(leitor);
        const padrao =
          arg.tipo === 'STAR'
            ? `${fn}(*)`
            : `${fn}(${arg.rotuloOriginal})`;
        colunas.push({ tipo: 'AGG', fn, arg, alias, padrao });
      } else {
        const ref = parseColRef(leitor);
        if (ref.tipo === 'STAR') {
          colunas.push(ref);
        } else {
          const alias = parseAliasOpcional(leitor);
          colunas.push({ ...ref, alias });
        }
      }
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

  let orderBy = null;
  if (leitor.isKw('ORDER')) {
    leitor.next();
    leitor.expectKw('BY');
    orderBy = [];
    do {
      const tOrd = leitor.peek();
      let ref;
      if (tOrd && tOrd.tipo === 'IDENT' && AGG_FUNCS.has(tOrd.upper) && leitor.isPunct('(', 1)) {
        const fn = tOrd.upper;
        leitor.next();
        leitor.expectPunct('(');
        let arg;
        if (leitor.isPunct('*')) {
          leitor.next();
          arg = { tipo: 'STAR', tabela: null };
        } else {
          arg = parseColRef(leitor);
        }
        leitor.expectPunct(')');
        const padrao = arg.tipo === 'STAR' ? `${fn}(*)` : `${fn}(${arg.rotuloOriginal})`;
        ref = { tipo: 'AGG', fn, arg, padrao, rotuloOriginal: padrao };
      } else {
        ref = parseColRef(leitor);
      }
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
      throw new Error('LIMIT exige um numero inteiro maior ou igual a zero.');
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
  leitor.expectPunct('(');
  const valores = [];
  do {
    valores.push(parseLiteral(leitor));
    if (leitor.isPunct(',')) {
      leitor.next();
    } else {
      break;
    }
  } while (true);
  leitor.expectPunct(')');

  return { tipo: 'INSERT', tabela, colunas, valores };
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
      throw new Error(`Esperado "=" apos coluna "${coluna}".`);
    }
    const valor = parseLiteral(leitor);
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
      `Comando "${primeiro.valor}" nao suportado. Use SELECT, INSERT, UPDATE ou DELETE.`
    );
  }

  if (leitor.isPunct(';')) {
    leitor.next();
  }
  if (!leitor.eof()) {
    const extra = leitor.peek();
    throw new Error(`Trecho inesperado apos a consulta: "${extra.valor}". Execute uma instrucao por vez.`);
  }

  return ast;
}

function validarTabela(banco, nome) {
  if (!Object.prototype.hasOwnProperty.call(banco, nome)) {
    throw new Error(
      `Tabela "${nome}" nao existe. Tabelas disponiveis: ${ORDEM_TABELAS.join(', ')}.`
    );
  }
}

function obterColunasEsquema(tabela) {
  return ESQUEMA[tabela].colunas.map((c) => c.nome);
}

function resolverColunaEmLinha(linhaCombinada, refs, colRef) {
  if (colRef.tabela) {
    const ref = refs.find((r) => r.alias === colRef.tabela || r.tabela === colRef.tabela);
    if (!ref) {
      throw new Error(`Tabela ou alias "${colRef.tabela}" nao foi incluida na consulta.`);
    }
    const colsTabela = obterColunasEsquema(ref.tabela);
    if (!colsTabela.includes(colRef.coluna)) {
      throw new Error(`Coluna "${colRef.coluna}" nao existe em "${ref.tabela}".`);
    }
    const obj = linhaCombinada[ref.alias];
    return obj ? obj[colRef.coluna] : null;
  }

  for (const ref of refs) {
    const colsTabela = obterColunasEsquema(ref.tabela);
    if (colsTabela.includes(colRef.coluna)) {
      const obj = linhaCombinada[ref.alias];
      return obj ? obj[colRef.coluna] : null;
    }
  }
  const disponiveis = refs.map((r) => `${r.tabela}(${obterColunasEsquema(r.tabela).join(', ')})`).join('; ');
  throw new Error(`Coluna "${colRef.coluna}" nao encontrada. Disponiveis: ${disponiveis}.`);
}

function avaliarOperando(expr, linhaCombinada, refs) {
  if (expr.tipo === 'LIT') return expr.valor;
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

function avaliarExpr(expr, linhaCombinada, refs) {
  if (!expr) return true;

  switch (expr.tipo) {
    case 'OR':
      return avaliarExpr(expr.left, linhaCombinada, refs) || avaliarExpr(expr.right, linhaCombinada, refs);
    case 'AND':
      return avaliarExpr(expr.left, linhaCombinada, refs) && avaliarExpr(expr.right, linhaCombinada, refs);
    case 'NOT':
      return !avaliarExpr(expr.expr, linhaCombinada, refs);
    case 'IS_NULL': {
      const v = avaliarOperando(expr.left, linhaCombinada, refs);
      const isNull = v === null || v === undefined;
      return expr.negated ? !isNull : isNull;
    }
    case 'LIKE': {
      const v = avaliarOperando(expr.left, linhaCombinada, refs);
      const p = avaliarOperando(expr.right, linhaCombinada, refs);
      const ok = likeMatch(v, p);
      return expr.negated ? !ok : ok;
    }
    case 'CMP': {
      const a = avaliarOperando(expr.left, linhaCombinada, refs);
      const b = avaliarOperando(expr.right, linhaCombinada, refs);
      if (a === null || a === undefined || b === null || b === undefined) {
        return false;
      }
      const na = typeof a === 'number';
      const nb = typeof b === 'number';
      const va = na && nb ? a : String(a);
      const vb = na && nb ? b : String(b);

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

function calcularAgregado(fn, arg, grupoLinhas, refs) {
  if (fn === 'COUNT') {
    if (arg.tipo === 'STAR') return grupoLinhas.length;
    let c = 0;
    for (const l of grupoLinhas) {
      const v = resolverColunaEmLinha(l, refs, arg);
      if (v !== null && v !== undefined) c++;
    }
    return c;
  }

  const valores = [];
  for (const l of grupoLinhas) {
    const v = resolverColunaEmLinha(l, refs, arg);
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
  if (aNull) return 1;
  if (bNull) return -1;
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

  const temAgg = ast.colunas.some((c) => c.tipo === 'AGG');
  const usaGrupo = Boolean(ast.groupBy && ast.groupBy.length) || temAgg;

  // Expandir * quando nao e agrupado
  const projecao = [];
  if (usaGrupo) {
    for (const c of ast.colunas) {
      if (c.tipo === 'STAR') {
        throw new Error('Nao use "*" diretamente junto com GROUP BY ou funcoes de agregacao.');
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
          throw new Error(`Tabela ou alias "${c.tabela}" nao encontrada no SELECT.`);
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
          val = calcularAgregado(p.spec.fn, p.spec.arg, grupo, refs);
        } else {
          val = grupo.length ? resolverColunaEmLinha(grupo[0], refs, p.spec) : null;
        }
        valores.push(val);
        mapaBusca[p.rotulo.toLowerCase()] = val;
        if (p.spec.tipo === 'AGG' && p.spec.padrao) {
          mapaBusca[p.spec.padrao.toLowerCase()] = val;
        }
        if (p.spec.coluna) mapaBusca[p.spec.coluna] = val;
        if (p.spec.alias) mapaBusca[p.spec.alias.toLowerCase()] = val;
      }
      registros.push({ valores, mapaBusca, origem: grupo[0] || null });
    }
  } else {
    for (const l of linhas) {
      const valores = [];
      const mapaBusca = {};
      for (const p of projecao) {
        const val = resolverColunaEmLinha(l, refs, p.spec);
        valores.push(val);
        mapaBusca[p.rotulo.toLowerCase()] = val;
        if (p.spec.alias) mapaBusca[p.spec.alias.toLowerCase()] = val;
      }
      registros.push({ valores, mapaBusca, origem: l });
    }
  }

  if (ast.orderBy && ast.orderBy.length) {
    registros.sort((a, b) => {
      for (const ord of ast.orderBy) {
        const chave =
          ord.ref.tipo === 'AGG'
            ? ord.ref.padrao.toLowerCase()
            : ord.ref.tabela
              ? `${ord.ref.tabela}.${ord.ref.coluna}`
              : ord.ref.coluna;
        let va;
        let vb;
        if (Object.prototype.hasOwnProperty.call(a.mapaBusca, chave)) {
          va = a.mapaBusca[chave];
          vb = b.mapaBusca[chave];
        } else if (a.origem && b.origem) {
          va = resolverColunaEmLinha(a.origem, refs, ord.ref);
          vb = resolverColunaEmLinha(b.origem, refs, ord.ref);
        } else {
          throw new Error(`Coluna "${ord.ref.rotuloOriginal}" nao disponivel no ORDER BY.`);
        }
        const cmp = compararValores(va, vb, ord.dir);
        if (cmp !== 0) return cmp;
      }
      return 0;
    });
  }

  if (ast.limit !== null) {
    registros = registros.slice(0, ast.limit);
  }

  return {
    tipo: 'SELECT',
    colunas: headers,
    linhas: registros.map((r) => r.valores),
    ast,
  };
}

function executarInsert(banco, ast) {
  validarTabela(banco, ast.tabela);
  const colsEsquema = obterColunasEsquema(ast.tabela);
  const colsAlvo = ast.colunas || colsEsquema;

  for (const c of colsAlvo) {
    if (!colsEsquema.includes(c)) {
      throw new Error(`Coluna "${c}" nao existe na tabela "${ast.tabela}".`);
    }
  }
  if (colsAlvo.length !== ast.valores.length) {
    throw new Error(
      `Numero de valores (${ast.valores.length}) diferente do numero de colunas (${colsAlvo.length}).`
    );
  }

  const novaLinha = {};
  for (const c of colsEsquema) {
    novaLinha[c] = null;
  }
  colsAlvo.forEach((c, idx) => {
    novaLinha[c] = ast.valores[idx];
  });

  if (novaLinha.id === null || novaLinha.id === undefined) {
    const maiorId = banco[ast.tabela].reduce((m, r) => Math.max(m, Number(r.id) || 0), 0);
    novaLinha.id = maiorId + 1;
  } else {
    const existe = banco[ast.tabela].some((r) => r.id === novaLinha.id);
    if (existe) {
      throw new Error(`Violacao de chave primaria (PK): ja existe id = ${novaLinha.id} em "${ast.tabela}".`);
    }
  }

  banco[ast.tabela].push(novaLinha);

  return {
    tipo: 'DML',
    acao: 'INSERT',
    tabela: ast.tabela,
    afetadas: 1,
    perigoProducao: false,
    mensagem: `1 linha inserida em "${ast.tabela}" (id = ${novaLinha.id}).`,
    ast,
  };
}

function executarUpdate(banco, ast) {
  validarTabela(banco, ast.tabela);
  const colsEsquema = obterColunasEsquema(ast.tabela);
  for (const atr of ast.atribuicoes) {
    if (!colsEsquema.includes(atr.coluna)) {
      throw new Error(`Coluna "${atr.coluna}" nao existe na tabela "${ast.tabela}".`);
    }
  }

  const refs = [{ tabela: ast.tabela, alias: ast.tabela }];
  const semWhere = !ast.where;
  let afetadas = 0;

  for (const row of banco[ast.tabela]) {
    const combinada = { [ast.tabela]: row };
    if (semWhere || avaliarExpr(ast.where, combinada, refs)) {
      for (const atr of ast.atribuicoes) {
        row[atr.coluna] = atr.valor;
      }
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

function executarSQL(banco, sql) {
  const mExp = String(sql || '').trim().match(/^EXPLAIN(?:\s+ANALYZE)?\s+([\s\S]+)$/i);
  if (mExp) {
    const innerSql = mExp[1];
    const ast = parseSQL(innerSql);
    const res = ast.tipo === 'SELECT' ? executarSelect(banco, ast) : null;
    const tabela = ast.from?.tabela || ast.tabela || 'tabela';
    const usaId = ast.where ? exprUsaColuna(ast.where, 'id') : false;
    const temJoin = Array.isArray(ast.joins) && ast.joins.length > 0;
    const linhasPlano = [
      [
        1,
        usaId ? `Index Scan using ${tabela}_pkey on ${tabela}` : `Seq Scan (Full Table Scan) on ${tabela}`,
        usaId ? '0.15..8.17' : '0.00..42.80',
        res ? res.linhas.length : 1,
        usaId ? 'Usou indice da chave primaria (rapido)' : 'Leu todas as linhas (em tabelas grandes, crie um INDEX na coluna do WHERE)',
      ],
    ];
    if (temJoin) {
      linhasPlano.push([
        2,
        `${ast.joins[0].tipo} Hash Join on ${ast.joins[0].tabela}`,
        '1.12..18.40',
        res ? res.linhas.length : 1,
        'Cruza chave estrangeira (FK) com chave primaria (PK)',
      ]);
    }
    return {
      tipo: 'SELECT',
      colunas: ['etapa', 'operacao', 'custo', 'linhas', 'nota'],
      linhas: linhasPlano,
      ast,
      explain: true,
    };
  }
  const ast = parseSQL(sql);
  if (ast.tipo === 'SELECT') return executarSelect(banco, ast);
  if (ast.tipo === 'INSERT') return executarInsert(banco, ast);
  if (ast.tipo === 'UPDATE') return executarUpdate(banco, ast);
  if (ast.tipo === 'DELETE') return executarDelete(banco, ast);
  throw new Error('Instrucao SQL nao suportada.');
}

// ---------- Verificacao semantica das missoes ----------

function exprUsaColuna(expr, nomeCol) {
  if (!expr) return false;
  if (expr.tipo === 'COL') return expr.coluna === nomeCol;
  if (expr.left && exprUsaColuna(expr.left, nomeCol)) return true;
  if (expr.right && exprUsaColuna(expr.right, nomeCol)) return true;
  if (expr.expr && exprUsaColuna(expr.expr, nomeCol)) return true;
  return false;
}

function exprTemIsNull(expr) {
  if (!expr) return false;
  if (expr.tipo === 'IS_NULL' && !expr.negated) return true;
  if (expr.left && exprTemIsNull(expr.left)) return true;
  if (expr.right && exprTemIsNull(expr.right)) return true;
  if (expr.expr && exprTemIsNull(expr.expr)) return true;
  return false;
}

function verificarMissoes(estado, res) {
  const { ast } = res;
  if (!ast) return;

  // Missao 1 (Base): SELECT clientes ativos
  if (
    ast.tipo === 'SELECT' &&
    ast.from.tabela === 'clientes' &&
    ast.where &&
    exprUsaColuna(ast.where, 'ativo') &&
    res.linhas.length > 0 &&
    res.linhas.length <= estado.banco.clientes.filter((c) => c.ativo === 1).length
  ) {
    estado.missoes.ativos = true;
  }

  // Missao 2 (Base): pedidos valor > 300 ORDER BY valor DESC
  if (
    ast.tipo === 'SELECT' &&
    ast.from.tabela === 'pedidos' &&
    ast.where &&
    exprUsaColuna(ast.where, 'valor') &&
    ast.orderBy &&
    ast.orderBy.some((o) => o.ref.coluna === 'valor' && o.dir === 'DESC')
  ) {
    estado.missoes.valor = true;
  }

  // Missao 3 (Base): Contar pedidos por status com GROUP BY
  if (
    ast.tipo === 'SELECT' &&
    ast.from.tabela === 'pedidos' &&
    ast.groupBy &&
    ast.groupBy.some((g) => g.coluna === 'status') &&
    ast.colunas.some((c) => c.tipo === 'AGG' && c.fn === 'COUNT')
  ) {
    estado.missoes.groupby = true;
  }

  // Missao 4 (Intermediario): INNER JOIN entre clientes e pedidos
  if (ast.tipo === 'SELECT' && ast.joins.length > 0) {
    const tabelasEnvolvidas = new Set([ast.from.tabela, ...ast.joins.map((j) => j.tabela)]);
    const temInner = ast.joins.some((j) => j.tipo === 'INNER');
    if (temInner && tabelasEnvolvidas.has('clientes') && tabelasEnvolvidas.has('pedidos')) {
      estado.missoes.join = true;
    }
  }

  // Missao 5 (Intermediario): Cliente sem pedido via LEFT JOIN + IS NULL
  if (
    ast.tipo === 'SELECT' &&
    ast.from.tabela === 'clientes' &&
    ast.joins.some((j) => j.tipo === 'LEFT' && j.tabela === 'pedidos') &&
    ast.where &&
    exprTemIsNull(ast.where) &&
    res.linhas.length > 0
  ) {
    estado.missoes.sem_pedido = true;
  }

  // Missao 6 (Intermediario): Faturamento total por status ordenado DESC
  if (
    ast.tipo === 'SELECT' &&
    ast.from.tabela === 'pedidos' &&
    ast.groupBy &&
    ast.groupBy.some((g) => g.coluna === 'status') &&
    ast.colunas.some((c) => c.tipo === 'AGG' && c.fn === 'SUM' && c.arg && c.arg.coluna === 'valor') &&
    ast.orderBy &&
    ast.orderBy.some((o) => o.dir === 'DESC')
  ) {
    estado.missoes.faturamento = true;
  }

  // Missao 7 (Producao): UPDATE seguro do pedido 3 para 'pago' com WHERE
  if (
    ast.tipo === 'UPDATE' &&
    ast.tabela === 'pedidos' &&
    !res.perigoProducao &&
    ast.where
  ) {
    const pedido3 = estado.banco.pedidos.find((p) => p.id === 3);
    if (pedido3 && pedido3.status === 'pago') {
      estado.missoes.update = true;
    }
  }

  // Missao 8 (Producao): INSERT INTO clientes
  if (
    ast.tipo === 'INSERT' &&
    ast.tabela === 'clientes' &&
    res.afetadas >= 1
  ) {
    estado.missoes.insert = true;
  }
}

// ---------- Renderizacao de celulas ----------

function renderCelula(colNome, val) {
  if (val === null || val === undefined) {
    return '<span class="sql-sim-null">NULL</span>';
  }
  const col = String(colNome || '').toLowerCase();
  if (col === 'status' || col.endsWith('.status')) {
    const s = String(val).toLowerCase();
    if (s === 'pago' || s === 'pendente' || s === 'cancelado') {
      return `<span class="sql-sim-status ${s}">${esc(val)}</span>`;
    }
  }
  return esc(val);
}

// ---------- Montagem da interface ----------

function montarInstancia(container) {
  const estado = {
    banco: criarBancoInicial(),
    abaAtiva: 'clientes',
    alertaProd: null,
    ultimoResultado: null,
    missoes: {
      ativos: false,
      valor: false,
      groupby: false,
      join: false,
      sem_pedido: false,
      faturamento: false,
      update: false,
      insert: false,
    },
  };

  const iconeDb = `<svg viewBox="0 0 24 24" class="db4s-ico" aria-hidden="true"><ellipse cx="12" cy="5.5" rx="8.5" ry="3.2" fill="#38bdf8" stroke="#0f172a" stroke-width="1.4"/><path d="M3.5 5.5v13c0 1.8 3.8 3.2 8.5 3.2s8.5-1.4 8.5-3.2v-13" fill="#0284c7" stroke="#0f172a" stroke-width="1.4"/><path d="M3.5 10c0 1.8 3.8 3.2 8.5 3.2s8.5-1.4 8.5-3.2M3.5 14.5c0 1.8 3.8 3.2 8.5 3.2s8.5-1.4 8.5-3.2" fill="none" stroke="#bae6fd" stroke-width="1.2"/></svg>`;

  const schemaTreeHtml = ORDEM_TABELAS.map((nome) => {
    const cols = ESQUEMA[nome].colunas
      .map((c) => {
        const tag = c.pk ? '<span class="db4s-k pk">PK</span>' : c.fk ? '<span class="db4s-k fk">FK</span>' : '';
        return `<li class="db4s-col-item">${tag}<span>${esc(c.nome)}</span><small>${esc(c.tipo)}</small></li>`;
      })
      .join('');
    return `
      <details class="db4s-tree-tbl" open>
        <summary>
          <button type="button" class="db4s-tree-btn" data-sql-ins="${esc(nome)}" title="Consultar SELECT * FROM ${esc(nome)}">▤ ${esc(nome)}</button>
        </summary>
        <ul>${cols}</ul>
      </details>
    `;
  }).join('');

  container.innerHTML = `
    <div class="sql-sim db4s-app" role="region" aria-label="Simulador interativo estilo DB Browser for SQLite">
      <div class="db4s-titlebar">
        <div class="db4s-title-esq">
          ${iconeDb}
          <strong>bancada.db - DB Browser for SQLite</strong>
        </div>
        <div class="db4s-win-btns" aria-hidden="true">
          <span>_</span><span>□</span><span class="x">×</span>
        </div>
      </div>

      <div class="db4s-toolbar" role="toolbar" aria-label="Barra de ferramentas SQLite">
        <button type="button" class="db4s-tb-btn primary" data-sql-executar title="Executar consulta SQL (Ctrl+Enter)">▶ Executar SQL</button>
        <button type="button" class="db4s-tb-btn" data-sql-explain title="Ver plano de execução (EXPLAIN)">⚡ EXPLAIN</button>
        <button type="button" class="db4s-tb-btn" data-sql-limpar title="Limpar editor SQL">Limpar</button>
        <span class="db4s-tb-sep" aria-hidden="true"></span>
        <button type="button" class="db4s-tb-btn" data-sql-reset title="Reverter alterações e restaurar backup">↺ Reverter banco</button>
        <button type="button" class="db4s-tb-btn" data-sql-reset-editor hidden>↺</button>
        <span class="db4s-tb-sep" aria-hidden="true"></span>
        <div class="db4s-atalhos" data-sql-atalhos>
          ${ATALHOS.map(
            (a, idx) =>
              `<button type="button" class="db4s-tb-chip${a.perigo ? ' perigo' : ''}" data-sql-atalho="${idx}">${esc(a.rotulo)}</button>`
          ).join('')}
        </div>
      </div>

      <div class="db4s-tabs" role="tablist" aria-label="Abas do DB Browser">
        <button type="button" class="db4s-tab" data-db4s-aba="estrutura" aria-selected="false">Database Structure</button>
        <button type="button" class="db4s-tab" data-db4s-aba="dados" aria-selected="false">Browse Data</button>
        <button type="button" class="db4s-tab" data-db4s-aba="der" aria-selected="false">Diagrama (DER)</button>
        <button type="button" class="db4s-tab ativo" data-db4s-aba="sql" aria-selected="true">Execute SQL</button>
        <button type="button" class="db4s-tab db4s-tab-missoes" data-db4s-aba="missoes" aria-selected="false">Missões <span class="db4s-prog-pill" data-sql-progresso>0/8</span></button>
      </div>

      <div class="db4s-workspace">
        <aside class="db4s-schema" aria-label="Estrutura das tabelas (DB Schema)">
          <div class="db4s-schema-cab">DB Schema · bancada.db</div>
          <div class="db4s-schema-body">${schemaTreeHtml}</div>
        </aside>

        <div class="db4s-main">
          <div class="sql-db4s-pane" data-db4s-pane="estrutura" hidden>
            <table class="sql-db4s-tree">
              <thead>
                <tr><th>Name</th><th>Type</th><th>Schema (SQL)</th></tr>
              </thead>
              <tbody>
                <tr class="grp"><td colspan="3">▼ Tables (3)</td></tr>
                <tr>
                  <td><button type="button" class="sql-db4s-link" data-sql-ins="clientes">clientes</button></td>
                  <td>table</td>
                  <td><code>CREATE TABLE clientes (id INTEGER PRIMARY KEY, nome TEXT, cidade TEXT, ativo INTEGER)</code></td>
                </tr>
                <tr>
                  <td><button type="button" class="sql-db4s-link" data-sql-ins="pedidos">pedidos</button></td>
                  <td>table</td>
                  <td><code>CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER REFERENCES clientes(id), produto_id INTEGER REFERENCES produtos(id), valor REAL, status TEXT)</code></td>
                </tr>
                <tr>
                  <td><button type="button" class="sql-db4s-link" data-sql-ins="produtos">produtos</button></td>
                  <td>table</td>
                  <td><code>CREATE TABLE produtos (id INTEGER PRIMARY KEY, nome TEXT, preco REAL, estoque INTEGER)</code></td>
                </tr>
                <tr class="grp"><td colspan="3">▼ Indices (3)</td></tr>
                <tr><td>sqlite_autoindex_clientes_1</td><td>index</td><td><code>PRIMARY KEY (id) ON clientes</code></td></tr>
                <tr><td>sqlite_autoindex_pedidos_1</td><td>index</td><td><code>PRIMARY KEY (id) ON pedidos</code></td></tr>
                <tr><td>sqlite_autoindex_produtos_1</td><td>index</td><td><code>PRIMARY KEY (id) ON produtos</code></td></tr>
              </tbody>
            </table>
          </div>

          <div class="sql-db4s-pane db4s-browse" data-db4s-pane="dados" hidden>
            <div class="db4s-browse-bar">
              <span class="db4s-lbl-tbl">Table:</span>
              <div class="sql-sim-abas" role="tablist" aria-label="Tabelas do banco" data-sql-abas></div>
              <div class="sql-sim-legenda-chaves">
                <span><span class="sql-sim-chave pk">PK</span> Primary Key</span>
                <span><span class="sql-sim-chave fk">FK</span> Foreign Key</span>
              </div>
            </div>
            <div class="sql-sim-grade-scroll" data-sql-tabela-live></div>
          </div>

          <div class="sql-db4s-pane sql-db4s-der" data-db4s-pane="der" hidden>
            <div class="sql-der-cab">
              <strong>Diagrama Entidade-Relacionamento (DER · bancada.db)</strong>
              <span>Use as pontas <code>||</code> (um) e <code>o&lt;</code> (zero ou muitos) para conferir qual <code>FK</code> liga em qual <code>PK</code> nos JOINs.</span>
            </div>
            <div class="sql-der-svg-wrap">
              <svg viewBox="0 0 840 245" width="840" height="245" role="img" aria-label="Diagrama DER das tabelas clientes, pedidos e produtos">
                <rect x="4" y="4" width="832" height="237" rx="8" fill="#fcfaf5" stroke="#cbd5e1" stroke-width="1.4"/>
                <rect x="20" y="30" width="210" height="148" rx="7" fill="#ffffff" stroke="#4f46e5" stroke-width="1.8"/>
                <rect x="20" y="30" width="210" height="28" rx="7" fill="#4f46e5"/>
                <rect x="21" y="48" width="208" height="10" fill="#4f46e5"/>
                <text x="125" y="49" fill="#ffffff" font-size="13" font-weight="700" font-family="monospace" text-anchor="middle">clientes</text>
                <text x="32" y="80" fill="#4f46e5" font-size="12" font-weight="700" font-family="monospace">PK  id (INTEGER)</text>
                <text x="32" y="102" fill="#1e293b" font-size="12" font-family="monospace">    nome (TEXT)</text>
                <text x="32" y="124" fill="#1e293b" font-size="12" font-family="monospace">    cidade (TEXT)</text>
                <text x="32" y="146" fill="#1e293b" font-size="12" font-family="monospace">    ativo (INTEGER)</text>

                <line x1="230" y1="96" x2="310" y2="96" stroke="#1e1b2e" stroke-width="2.2"/>
                <line x1="240" y1="86" x2="240" y2="106" stroke="#4f46e5" stroke-width="2.2"/>
                <line x1="248" y1="86" x2="248" y2="106" stroke="#4f46e5" stroke-width="2.2"/>
                <circle cx="286" cy="96" r="5" fill="#ffffff" stroke="#0f766e" stroke-width="2"/>
                <line x1="294" y1="96" x2="310" y2="86" stroke="#0f766e" stroke-width="2.2"/>
                <line x1="294" y1="96" x2="310" y2="106" stroke="#0f766e" stroke-width="2.2"/>
                <text x="270" y="78" fill="#1e293b" font-size="11" font-weight="700" font-family="monospace" text-anchor="middle">1 : N</text>

                <rect x="310" y="24" width="224" height="162" rx="7" fill="#ffffff" stroke="#0f766e" stroke-width="2"/>
                <rect x="310" y="24" width="224" height="28" rx="7" fill="#0f766e"/>
                <rect x="311" y="42" width="222" height="10" fill="#0f766e"/>
                <text x="422" y="43" fill="#ffffff" font-size="13" font-weight="700" font-family="monospace" text-anchor="middle">pedidos</text>
                <text x="322" y="74" fill="#4f46e5" font-size="12" font-weight="700" font-family="monospace">PK  id (INTEGER)</text>
                <text x="322" y="96" fill="#0f766e" font-size="12" font-weight="700" font-family="monospace">FK  cliente_id (INT)</text>
                <text x="322" y="118" fill="#d97706" font-size="12" font-weight="700" font-family="monospace">FK  produto_id (INT)</text>
                <text x="322" y="140" fill="#1e293b" font-size="12" font-family="monospace">    valor (REAL)</text>
                <text x="322" y="162" fill="#1e293b" font-size="12" font-family="monospace">    status (TEXT)</text>

                <line x1="534" y1="114" x2="614" y2="114" stroke="#1e1b2e" stroke-width="2.2"/>
                <line x1="550" y1="114" x2="534" y2="104" stroke="#d97706" stroke-width="2.2"/>
                <line x1="550" y1="114" x2="534" y2="124" stroke="#d97706" stroke-width="2.2"/>
                <circle cx="558" cy="114" r="5" fill="#ffffff" stroke="#d97706" stroke-width="2"/>
                <line x1="596" y1="104" x2="596" y2="124" stroke="#d97706" stroke-width="2.2"/>
                <line x1="604" y1="104" x2="604" y2="124" stroke="#d97706" stroke-width="2.2"/>
                <text x="574" y="96" fill="#1e293b" font-size="11" font-weight="700" font-family="monospace" text-anchor="middle">N : 1</text>

                <rect x="614" y="30" width="206" height="148" rx="7" fill="#ffffff" stroke="#d97706" stroke-width="1.8"/>
                <rect x="614" y="30" width="206" height="28" rx="7" fill="#d97706"/>
                <rect x="615" y="48" width="204" height="10" fill="#d97706"/>
                <text x="717" y="49" fill="#ffffff" font-size="13" font-weight="700" font-family="monospace" text-anchor="middle">produtos</text>
                <text x="626" y="80" fill="#4f46e5" font-size="12" font-weight="700" font-family="monospace">PK  id (INTEGER)</text>
                <text x="626" y="102" fill="#1e293b" font-size="12" font-family="monospace">    nome (TEXT)</text>
                <text x="626" y="124" fill="#1e293b" font-size="12" font-family="monospace">    preco (REAL)</text>
                <text x="626" y="146" fill="#1e293b" font-size="12" font-family="monospace">    estoque (INT)</text>

                <rect x="20" y="196" width="800" height="36" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.1"/>
                <text x="420" y="218" fill="#334155" font-size="10.5" font-family="monospace" text-anchor="middle">1 cliente -> 0..N pedidos (pedidos.cliente_id = clientes.id)  |  1 produto -> 0..N pedidos (pedidos.produto_id = produtos.id)</text>
              </svg>
            </div>
          </div>

          <div class="sql-db4s-pane db4s-sql-pane" data-db4s-pane="sql">
            <div class="db4s-editor-pane">
              <div class="db4s-editor-tab">SQL 1 · Ctrl+Enter para executar</div>
              <textarea
                class="db4s-textarea"
                data-sql-editor
                rows="6"
                spellcheck="false"
                aria-label="Editor de consultas SQL"
                placeholder="SELECT * FROM clientes WHERE ativo = 1;"
              >SELECT * FROM clientes;</textarea>
            </div>

            <div class="sql-sim-alerta-prod" data-sql-alerta-prod hidden>
              <div class="sql-sim-alerta-prod-txt" data-sql-alerta-txt></div>
              <button type="button" class="sql-sim-btn-backup" data-sql-reset-alerta>Reverter banco (Reset)</button>
            </div>

            <div class="db4s-result-pane">
              <div data-sql-resultado>
                <div class="sql-sim-msg info">Pressione <strong>Ctrl+Enter</strong> ou clique em <strong>▶ Executar SQL</strong>. Clique em qualquer tabela no DB Schema à esquerda para inspecionar.</div>
              </div>
            </div>

            <div class="db4s-log-pane" role="status">
              <span class="db4s-log-lbl">Log:</span>
              <span class="sql-sim-meta" data-sql-meta>Ready · SQLite 3.45 (bancada.db)</span>
            </div>
          </div>

          <div class="sql-db4s-pane db4s-missoes-pane" data-db4s-pane="missoes" hidden>
            <div class="db4s-missoes-top">
              <strong>Missões Práticas de SQL</strong>
              <span>Resolva os desafios na aba <strong>Execute SQL</strong>; o progresso marca automaticamente ao rodar a consulta certa.</span>
            </div>
            <ul class="sql-sim-lista" data-sql-lista-missoes></ul>
          </div>
        </div>
      </div>

      <div class="db4s-statusbar">
        <span>SQLite 3 · bancada.db</span>
        <span>Encoding: UTF-8</span>
        <span>3 tabelas (clientes, pedidos, produtos)</span>
      </div>
    </div>
  `;

  const elAbas = container.querySelector('[data-sql-abas]');
  const elTabelaLive = container.querySelector('[data-sql-tabela-live]');
  const elProgresso = container.querySelector('[data-sql-progresso]');
  const elListaMissoes = container.querySelector('[data-sql-lista-missoes]');
  const elAtalhos = container.querySelector('[data-sql-atalhos]');
  const elEditor = container.querySelector('[data-sql-editor]');
  const elBtnExecutar = container.querySelector('[data-sql-executar]');
  const elBtnResetTopo = container.querySelector('[data-sql-reset]');
  const elBtnResetEditor = container.querySelector('[data-sql-reset-editor]');
  const elBtnResetAlerta = container.querySelector('[data-sql-reset-alerta]');
  const elAlertaProd = container.querySelector('[data-sql-alerta-prod]');
  const elAlertaTxt = container.querySelector('[data-sql-alerta-txt]');
  const elMeta = container.querySelector('[data-sql-meta]');
  const elResultado = container.querySelector('[data-sql-resultado]');

  function renderAbasETabela() {
    elAbas.innerHTML = ORDEM_TABELAS.map((nome) => {
      const selecionada = estado.abaAtiva === nome;
      const qtd = estado.banco[nome].length;
      return `
        <button
          type="button"
          role="tab"
          class="sql-sim-aba"
          aria-selected="${selecionada ? 'true' : 'false'}"
          data-sql-aba="${nome}"
        >
          <span>${esc(nome)}</span>
          <span class="sql-sim-aba-cont">(${qtd})</span>
        </button>
      `;
    }).join('');

    const nomeTabela = estado.abaAtiva;
    const cols = ESQUEMA[nomeTabela].colunas;
    const rows = estado.banco[nomeTabela];

    const thead = `
      <thead>
        <tr>
          ${cols
            .map((c) => {
              let badge = '';
              if (c.pk) {
                badge = '<span class="sql-sim-chave pk" title="Chave primaria">PK</span>';
              } else if (c.fk) {
                badge = `<span class="sql-sim-chave fk" title="Chave estrangeira -> ${esc(c.fk)}">FK</span>`;
              }
              return `<th><span class="sql-sim-th-wrap">${esc(c.nome)}${badge}</span></th>`;
            })
            .join('')}
        </tr>
      </thead>
    `;

    if (!rows.length) {
      elTabelaLive.innerHTML = `
        <table class="sql-sim-tabela">${thead}</table>
        <div class="sql-sim-tabela-vazia">Tabela "${esc(nomeTabela)}" esta vazia (0 registros). Use "Restaurar backup (Reset)" para recuperar os dados iniciais.</div>
      `;
      return;
    }

    const tbody = `
      <tbody>
        ${rows
          .map(
            (r) =>
              `<tr>${cols.map((c) => `<td>${renderCelula(c.nome, r[c.nome])}</td>`).join('')}</tr>`
          )
          .join('')}
      </tbody>
    `;

    elTabelaLive.innerHTML = `<table class="sql-sim-tabela">${thead}${tbody}</table>`;
  }

  function renderMissoes() {
    const concluidas = Object.values(estado.missoes).filter(Boolean).length;
    elProgresso.textContent = `${concluidas}/${MISSOES.length} concluídas`;
    elProgresso.classList.toggle('completo', concluidas === MISSOES.length);

    elListaMissoes.innerHTML = MISSOES.map((m, idx) => {
      const feita = Boolean(estado.missoes[m.id]);
      return `
        <li>
          <div class="sql-sim-missao${feita ? ' feita' : ''}">
            <span class="sql-sim-missao-check" aria-hidden="true">${feita ? '&#10003;' : idx + 1}</span>
            <div class="sim-missao-corpo">
              <span class="sql-sim-missao-txt">${renderBadgeNivel(m.nivel)}${esc(m.texto)}</span>
              ${feita ? '' : `<details class="sim-dica-box"><summary>Ver dica</summary><p>${esc(m.dica)}</p></details>`}
            </div>
          </div>
        </li>
      `;
    }).join('');
  }

  function renderAlertaProd() {
    const ativo = Boolean(estado.alertaProd);
    elAlertaProd.hidden = !ativo;
    elBtnResetTopo.classList.toggle('destaque', ativo);
    elBtnResetEditor.classList.toggle('destaque', ativo);

    if (ativo) {
      elAlertaTxt.innerHTML = `
        <strong>ALERTA DE PRODUCAO: ${esc(estado.alertaProd.acao)} sem WHERE!</strong>
        Todas as ${estado.alertaProd.afetadas} linhas da tabela <code>${esc(estado.alertaProd.tabela)}</code> foram afetadas de uma vez. Em producao, sempre teste o filtro com <code>SELECT</code> antes de rodar <code>UPDATE</code> ou <code>DELETE</code>. Clique em "Restaurar backup (Reset)" para desfazer.
      `;
    }
  }

  function renderResultado() {
    const res = estado.ultimoResultado;
    if (!res) return;

    if (res.erro) {
      elMeta.textContent = `Erro de execucao (${res.tempoMs} ms)`;
      elMeta.className = 'sql-sim-meta erro';
      elResultado.innerHTML = `<div class="sql-sim-msg erro">${esc(res.erro)}</div>`;
      return;
    }

    if (res.tipo === 'SELECT') {
      const qtd = res.linhas.length;
      elMeta.textContent = `${qtd} ${qtd === 1 ? 'linha retornada' : 'linhas retornadas'} em ${res.tempoMs} ms`;
      elMeta.className = 'sql-sim-meta ok';

      if (!qtd) {
        elResultado.innerHTML = `<div class="sql-sim-msg info">Consulta executada com sucesso, mas nenhuma linha correspondeu ao filtro (0 linhas).</div>`;
        return;
      }

      const thead = `<thead><tr>${res.colunas.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>`;
      const tbody = `
        <tbody>
          ${res.linhas
            .map(
              (linha) =>
                `<tr>${linha.map((v, i) => `<td>${renderCelula(res.colunas[i], v)}</td>`).join('')}</tr>`
            )
            .join('')}
        </tbody>
      `;
      elResultado.innerHTML = `<div class="sql-sim-grade-scroll"><table class="sql-sim-tabela">${thead}${tbody}</table></div>`;
      return;
    }

    if (res.tipo === 'DML') {
      elMeta.textContent = `${res.afetadas} ${res.afetadas === 1 ? 'linha afetada' : 'linhas afetadas'} em ${res.tempoMs} ms`;
      elMeta.className = res.perigoProducao ? 'sql-sim-meta erro' : 'sql-sim-meta ok';
      elResultado.innerHTML = `<div class="sql-sim-msg ${res.perigoProducao ? 'erro' : 'ok'}">${esc(res.mensagem)}</div>`;
    }
  }

  function executarConsultaAtual() {
    const sql = elEditor.value.trim();
    const inicio = performance.now();

    try {
      const res = executarSQL(estado.banco, sql);
      const decorrido = Math.max(1, Math.round(performance.now() - inicio) + 2);
      res.tempoMs = decorrido;
      estado.ultimoResultado = res;

      if (res.tipo === 'DML') {
        estado.abaAtiva = res.tabela;
        if (res.perigoProducao) {
          estado.alertaProd = {
            acao: res.acao,
            tabela: res.tabela,
            afetadas: res.afetadas,
          };
        } else {
          estado.alertaProd = null;
        }
      }

      verificarMissoes(estado, res);
    } catch (err) {
      const decorrido = Math.max(1, Math.round(performance.now() - inicio) + 1);
      estado.ultimoResultado = {
        erro: err instanceof Error ? err.message : String(err),
        tempoMs: decorrido,
      };
    }

    renderAbasETabela();
    renderMissoes();
    renderAlertaProd();
    renderResultado();
  }

  function restaurarBackup() {
    estado.banco = criarBancoInicial();
    estado.alertaProd = null;
    estado.ultimoResultado = {
      tipo: 'DML',
      acao: 'RESET',
      tabela: estado.abaAtiva,
      afetadas: 15,
      perigoProducao: false,
      mensagem: 'Backup restaurado: tabelas clientes (5), pedidos (6) e produtos (4) voltaram ao estado original.',
      tempoMs: 2,
    };
    renderAbasETabela();
    renderAlertaProd();
    renderResultado();
  }

  elAbas.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-sql-aba]');
    if (!btn) return;
    estado.abaAtiva = btn.dataset.sqlAba;
    renderAbasETabela();
  });

  elListaMissoes.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-sql-missao]');
    if (!btn) return;
    const missao = MISSOES[Number(btn.dataset.sqlMissao)];
    if (!missao) return;
    elEditor.value = missao.query;
    elEditor.focus();
    elEditor.setSelectionRange(elEditor.value.length, elEditor.value.length);
  });

  elAtalhos.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-sql-atalho]');
    if (!btn) return;
    const atalho = ATALHOS[Number(btn.dataset.sqlAtalho)];
    if (!atalho) return;
    elEditor.value = atalho.query;
    elEditor.focus();
    executarConsultaAtual();
  });

  container.addEventListener('click', (e) => {
    const abaBtn = e.target.closest('button[data-db4s-aba]');
    if (abaBtn) {
      const alvo = abaBtn.dataset.db4sAba;
      container.querySelectorAll('button[data-db4s-aba]').forEach((b) => {
        const on = b === abaBtn;
        b.classList.toggle('ativo', on);
        b.setAttribute('aria-selected', String(on));
      });
      container.querySelectorAll('[data-db4s-pane]').forEach((p) => {
        p.hidden = p.dataset.db4sPane !== alvo;
      });
      return;
    }

    const btnLimpar = e.target.closest('button[data-sql-limpar]');
    if (btnLimpar) {
      container.querySelector('button[data-db4s-aba="sql"]')?.click();
      elEditor.value = '';
      elEditor.focus();
      return;
    }

    const expBtn = e.target.closest('button[data-sql-explain]');
    if (expBtn) {
      container.querySelector('button[data-db4s-aba="sql"]')?.click();
      const cur = elEditor.value.trim() || 'SELECT * FROM pedidos WHERE id = 3;';
      elEditor.value = /^EXPLAIN\b/i.test(cur) ? cur : `EXPLAIN ${cur}`;
      executarConsultaAtual();
      return;
    }

    const ins = e.target.closest('button[data-sql-ins]');
    if (!ins) return;
    const val = ins.dataset.sqlIns;
    container.querySelector('button[data-db4s-aba="sql"]')?.click();
    elEditor.value = `SELECT * FROM ${val} LIMIT 10;`;
    elEditor.focus();
    executarConsultaAtual();
  });

  elBtnExecutar.addEventListener('click', executarConsultaAtual);
  elBtnResetTopo.addEventListener('click', restaurarBackup);
  elBtnResetEditor.addEventListener('click', restaurarBackup);
  elBtnResetAlerta.addEventListener('click', restaurarBackup);

  elEditor.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      executarConsultaAtual();
    }
  });

  renderAbasETabela();
  renderMissoes();
  renderAlertaProd();
}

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
