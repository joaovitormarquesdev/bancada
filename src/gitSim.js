import './gitSim.css';

const esc = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

const CORES_LANE = ['#5753c9', '#3f9b5a', '#d97706', '#0284c7', '#c8423a'];

const ARQUIVO_README = '# Portal Interno\nSistema de acesso da equipe de suporte.\n';
const ARQUIVO_GITIGNORE = '.env\nnode_modules/\n';
const ARQUIVO_ENV = 'DB_PASS=segredo_local_nao_subir\nAPI_KEY=dev_99182\n';

const LOGIN_V1 = [
  'export function autenticar(usuario, senha) {',
  '  if (!usuario) return false;',
  '  return senha === "1234";',
  '}',
].join('\n');

const LOGIN_V2 = [
  'export function autenticar(usuario, senha) {',
  '  if (!usuario || !senha) return false;',
  '  return usuario.trim() !== "" && senha.length >= 6;',
  '}',
].join('\n');

const LOGIN_FIX = [
  'export function autenticar(usuario, senha) {',
  '  if (!usuario || !senha) return false;',
  '  const emailValido = usuario.trim().includes("@");',
  '  return emailValido && senha.trim().length >= 8;',
  '}',
].join('\n');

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
    id: 'status',
    nivel: 'Base',
    texto: 'Descubra qual arquivo está modificado no repositório antes de mexer em qualquer coisa',
    dica: 'Use o comando que mostra a branch atual e os arquivos alterados ou não rastreados.',
  },
  {
    id: 'diff',
    nivel: 'Base',
    texto: 'Inspecione exatamente quais linhas mudaram em login.js antes de preparar o commit',
    dica: 'Use o subcomando do Git que compara as linhas modificadas no diretório de trabalho com o último commit.',
  },
  {
    id: 'branch',
    nivel: 'Intermediário',
    texto: 'Crie uma branch separada chamada fix/login e já entre nela',
    dica: 'Você pode criar e entrar numa branch nova com um único comando usando a flag -b (no checkout) ou -c (no switch).',
  },
  {
    id: 'commit',
    nivel: 'Intermediário',
    texto: 'Prepare a alteração de login.js e salve um commit com mensagem clara',
    dica: 'São duas etapas: primeiro coloque o arquivo na área de preparação (stage) e depois registre o commit com -m.',
  },
  {
    id: 'merge',
    nivel: 'Intermediário',
    texto: 'Volte para a branch main e traga a correção feita em fix/login com merge',
    dica: 'Primeiro troque o HEAD para main; estando nela, junte o histórico de fix/login usando o subcomando de mesclagem.',
  },
  {
    id: 'feat',
    nivel: 'Produção',
    texto: 'Crie uma segunda branch de funcionalidade chamada feat/relatorio',
    dica: 'Você pode criar uma nova branch sem apagar a anterior usando branch, checkout -b ou switch -c.',
  },
  {
    id: 'log',
    nivel: 'Produção',
    texto: 'Confira o histórico resumido exibindo apenas uma linha por commit',
    dica: 'Use o subcomando de histórico acompanhado da flag que compacta cada commit em uma única linha.',
  },
  {
    id: 'voltar_main',
    nivel: 'Produção',
    texto: 'Volte para main deixando o repositório limpo e conferido',
    dica: 'Garanta que não há arquivos pendentes e troque o HEAD de volta para a branch principal main.',
  },
];

const ATALHOS = [
  { rotulo: 'ls', cmd: 'ls' },
  { rotulo: 'git branch', cmd: 'git branch' },
  { rotulo: 'help', cmd: 'help' },
  { rotulo: 'clear', cmd: 'clear' },
  { rotulo: 'reset', cmd: 'reset', reset: true },
];

function criarEstadoInicial() {
  return {
    head: 'main',
    branches: {
      main: 'e4f5g6h',
    },
    commits: [
      {
        hash: 'a1b2c3d',
        msg: 'inicio do projeto',
        parents: [],
        branchOrigem: 'main',
        data: 'Seg 09:10',
        arquivos: {
          'README.md': ARQUIVO_README,
          '.gitignore': ARQUIVO_GITIGNORE,
          'login.js': LOGIN_V1,
        },
      },
      {
        hash: 'e4f5g6h',
        msg: 'tela de login',
        parents: ['a1b2c3d'],
        branchOrigem: 'main',
        data: 'Seg 10:25',
        arquivos: {
          'README.md': ARQUIVO_README,
          '.gitignore': ARQUIVO_GITIGNORE,
          'login.js': LOGIN_V2,
        },
      },
    ],
    workingTree: {
      'README.md': ARQUIVO_README,
      '.gitignore': ARQUIVO_GITIGNORE,
      'login.js': LOGIN_FIX,
      '.env': ARQUIVO_ENV,
    },
    staged: {},
    ignorados: new Set(['.env']),
    seqHash: 1,
    missoes: {
      status: false,
      diff: false,
      branch: false,
      commit: false,
      merge: false,
      feat: false,
      log: false,
      voltar_main: false,
    },
  };
}

function tokenizarComando(linha) {
  const tokens = [];
  let atual = '';
  let aspa = null;
  for (let i = 0; i < linha.length; i++) {
    const ch = linha[i];
    if (aspa) {
      if (ch === aspa) {
        aspa = null;
      } else {
        atual += ch;
      }
    } else if (ch === '"' || ch === "'") {
      aspa = ch;
    } else if (/\s/.test(ch)) {
      if (atual) {
        tokens.push(atual);
        atual = '';
      }
    } else {
      atual += ch;
    }
  }
  if (atual) tokens.push(atual);
  return { tokens, aspaAberta: aspa !== null };
}

function gerarHash(estado, msg) {
  const existentes = new Set(estado.commits.map((c) => c.hash));
  let n = estado.seqHash++;
  let hash = '';
  do {
    let h = (2166136261 ^ n) >>> 0;
    const s = `${msg}:${n}:${estado.head}:${estado.commits.length}`;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    hash = h.toString(16).padStart(7, '0').slice(0, 7);
    n++;
  } while (existentes.has(hash));
  return hash;
}

function obterCommit(estado, hash) {
  return estado.commits.find((c) => c.hash === hash) || null;
}

function commitHead(estado) {
  return obterCommit(estado, estado.branches[estado.head]);
}

function ehAncestral(estado, possivelAncestral, alvo) {
  if (possivelAncestral === alvo) return true;
  const visitados = new Set();
  const fila = [alvo];
  while (fila.length) {
    const atual = fila.shift();
    if (visitados.has(atual)) continue;
    visitados.add(atual);
    const c = obterCommit(estado, atual);
    if (!c) continue;
    for (const p of c.parents) {
      if (p === possivelAncestral) return true;
      fila.push(p);
    }
  }
  return false;
}

function listarAncestrais(estado, inicioHash) {
  const mapa = new Map(estado.commits.map((c, idx) => [c.hash, { c, idx }]));
  const visitados = new Set();
  const fila = [inicioHash];
  const lista = [];
  while (fila.length) {
    const h = fila.shift();
    if (!h || visitados.has(h)) continue;
    visitados.add(h);
    const item = mapa.get(h);
    if (!item) continue;
    lista.push(item);
    for (const p of item.c.parents) {
      fila.push(p);
    }
  }
  lista.sort((a, b) => b.idx - a.idx);
  return lista.map((x) => x.c);
}

function calcularStatus(estado) {
  const headArquivos = commitHead(estado)?.arquivos || {};
  const staged = [];
  const modificados = [];
  const naoRastreados = [];

  const todos = new Set([
    ...Object.keys(headArquivos),
    ...Object.keys(estado.staged),
    ...Object.keys(estado.workingTree),
  ]);

  for (const arq of Array.from(todos).sort()) {
    if (estado.ignorados.has(arq)) continue;
    const noHead = headArquivos[arq];
    const noStaged = estado.staged[arq];
    const noWt = estado.workingTree[arq];

    if (noStaged !== undefined && noStaged !== noHead) {
      staged.push({
        arq,
        tipo: noHead === undefined ? 'new file' : 'modified',
      });
    }

    const baseComparacao = noStaged !== undefined ? noStaged : noHead;
    if (noWt !== undefined) {
      if (baseComparacao === undefined) {
        naoRastreados.push(arq);
      } else if (noWt !== baseComparacao) {
        modificados.push(arq);
      }
    }
  }

  return { staged, modificados, naoRastreados };
}

function gerarLinhasDiff(nomeArq, antes, depois) {
  const linhasA = (antes || '').split('\n');
  const linhasB = (depois || '').split('\n');
  const saida = [
    { tipo: 'diff-hdr', txt: `diff --git a/${nomeArq} b/${nomeArq}` },
    { tipo: 'diff-hdr', txt: `--- a/${nomeArq}` },
    { tipo: 'diff-hdr', txt: `+++ b/${nomeArq}` },
    { tipo: 'diff-hdr', txt: `@@ -1,${linhasA.length} +1,${linhasB.length} @@` },
  ];

  const max = Math.max(linhasA.length, linhasB.length);
  for (let i = 0; i < max; i++) {
    const a = linhasA[i];
    const b = linhasB[i];
    if (a === b) {
      if (a !== undefined) saida.push({ tipo: 'info', txt: ` ${a}` });
    } else {
      if (a !== undefined) saida.push({ tipo: 'diff-del', txt: `-${a}` });
      if (b !== undefined) saida.push({ tipo: 'diff-add', txt: `+${b}` });
    }
  }
  return saida;
}

function trocarWorkingTree(estado, hashDestino) {
  const headAntes = commitHead(estado)?.arquivos || {};
  const destino = obterCommit(estado, hashDestino)?.arquivos || {};
  const proximoWt = { ...estado.workingTree };

  const nomes = new Set([...Object.keys(headAntes), ...Object.keys(destino)]);
  for (const arq of nomes) {
    if (estado.ignorados.has(arq)) continue;
    const modificadoLocal =
      estado.workingTree[arq] !== headAntes[arq] || estado.staged[arq] !== undefined;
    if (!modificadoLocal) {
      if (destino[arq] !== undefined) {
        proximoWt[arq] = destino[arq];
      } else {
        delete proximoWt[arq];
      }
    }
  }
  estado.workingTree = proximoWt;
}

function validarNomeBranch(nome) {
  return /^[a-zA-Z0-9._/-]+$/.test(nome) && !nome.startsWith('-') && !nome.includes('..');
}

function executarComando(estado, entradaBruta) {
  const texto = entradaBruta.trim();
  if (!texto) return { linhas: [], limpar: false, resetou: false };

  const { tokens, aspaAberta } = tokenizarComando(texto);
  if (aspaAberta) {
    return {
      linhas: [{ tipo: 'err', txt: 'Erro de sintaxe: feche as aspas da mensagem.' }],
    };
  }

  const cmd = tokens[0];
  const args = tokens.slice(1);

  if (cmd === 'clear') {
    return { linhas: [], limpar: true };
  }

  if (cmd === 'reset') {
    return {
      linhas: [{ tipo: 'aviso', txt: 'Repositório reiniciado para o estado inicial.' }],
      resetou: true,
    };
  }

  if (cmd === 'help') {
    return {
      linhas: [
        { tipo: 'info', txt: 'Comandos disponíveis neste sandbox:' },
        { tipo: 'info', txt: '  git status                  mostra branch atual e arquivos alterados' },
        { tipo: 'info', txt: '  git diff [--staged]         mostra as linhas alteradas' },
        { tipo: 'info', txt: '  git add <arquivo|.>         prepara arquivos para o commit' },
        { tipo: 'info', txt: '  git commit -m "mensagem"    registra o commit na branch atual' },
        { tipo: 'info', txt: '  git branch [nome]           lista ou cria branches' },
        { tipo: 'info', txt: '  git checkout [-b] <branch>  troca ou cria+troca de branch' },
        { tipo: 'info', txt: '  git switch [-c] <branch>    atalho moderno para trocar/criar branch' },
        { tipo: 'info', txt: '  git merge <branch>          traz commits de outra branch para a atual' },
        { tipo: 'info', txt: '  git log [--oneline]         exibe o histórico de commits' },
        { tipo: 'info', txt: '  git restore [--staged] arq  desfaz alterações ou tira do staging' },
        { tipo: 'info', txt: '  ls [-a], clear, reset       utilitários da pasta e do terminal' },
      ],
    };
  }

  if (cmd === 'ls') {
    const mostraOcultos = args.includes('-a') || args.includes('-la') || args.includes('-al');
    const arquivos = Object.keys(estado.workingTree)
      .filter((a) => mostraOcultos || !a.startsWith('.'))
      .sort();
    return {
      linhas: [{ tipo: 'info', txt: arquivos.join('   ') }],
    };
  }

  if (cmd !== 'git') {
    return {
      linhas: [
        { tipo: 'err', txt: `Comando nao reconhecido: ${cmd}. Digite "help" para ver a lista.` },
      ],
    };
  }

  const sub = args[0];
  const subArgs = args.slice(1);

  if (!sub) {
    return {
      linhas: [{ tipo: 'info', txt: 'Uso: git <comando>. Digite "help" para ver os comandos.' }],
    };
  }

  if (sub === 'status') {
    estado.missoes.status = true;
    const { staged, modificados, naoRastreados } = calcularStatus(estado);
    const linhas = [{ tipo: 'info', txt: `On branch ${estado.head}` }];

    if (staged.length) {
      linhas.push({ tipo: 'ok', txt: 'Changes to be committed:' });
      linhas.push({ tipo: 'info', txt: '  (use "git restore --staged <arquivo>" para retirar)' });
      for (const item of staged) {
        linhas.push({ tipo: 'ok', txt: `        ${item.tipo}:   ${item.arq}` });
      }
    }

    if (modificados.length) {
      linhas.push({ tipo: 'aviso', txt: 'Changes not staged for commit:' });
      linhas.push({ tipo: 'info', txt: '  (use "git add <arquivo>" para preparar para o commit)' });
      for (const arq of modificados) {
        linhas.push({ tipo: 'err', txt: `        modified:   ${arq}` });
      }
    }

    if (naoRastreados.length) {
      linhas.push({ tipo: 'aviso', txt: 'Untracked files:' });
      for (const arq of naoRastreados) {
        linhas.push({ tipo: 'err', txt: `        ${arq}` });
      }
    }

    if (!staged.length && !modificados.length && !naoRastreados.length) {
      linhas.push({ tipo: 'ok', txt: 'nothing to commit, working tree clean' });
      if (estado.head === 'main' && estado.missoes.feat && estado.missoes.merge) {
        estado.missoes.voltar_main = true;
      }
    }

    if (subArgs.includes('--ignored')) {
      linhas.push({ tipo: 'info', txt: 'Ignored files (.gitignore): .env' });
    }

    return { linhas };
  }

  if (sub === 'diff') {
    estado.missoes.diff = true;
    const verStaged = subArgs.includes('--staged') || subArgs.includes('--cached');
    const headArquivos = commitHead(estado)?.arquivos || {};
    const linhas = [];

    for (const arq of Object.keys(estado.workingTree).sort()) {
      if (estado.ignorados.has(arq)) continue;
      if (verStaged) {
        if (estado.staged[arq] !== undefined && estado.staged[arq] !== headArquivos[arq]) {
          linhas.push(...gerarLinhasDiff(arq, headArquivos[arq], estado.staged[arq]));
        }
      } else {
        const base = estado.staged[arq] !== undefined ? estado.staged[arq] : headArquivos[arq];
        if (base !== undefined && estado.workingTree[arq] !== base) {
          linhas.push(...gerarLinhasDiff(arq, base, estado.workingTree[arq]));
        }
      }
    }

    if (!linhas.length) {
      return {
        linhas: [{ tipo: 'info', txt: 'Nenhuma diferenca encontrada.' }],
      };
    }
    return { linhas };
  }

  if (sub === 'stash') {
    if (!Array.isArray(estado.stashes)) estado.stashes = [];
    const acao = subArgs[0] || 'push';
    const headArquivos = commitHead(estado)?.arquivos || {};
    if (acao === 'list') {
      if (!estado.stashes.length) {
        return { linhas: [{ tipo: 'info', txt: '(nenhum rascunho salvo no stash)' }] };
      }
      return {
        linhas: estado.stashes.map((s, i) => ({
          tipo: 'info',
          txt: `stash@{${i}}: WIP on ${s.branch}: ${s.resumo}`,
        })),
      };
    }
    if (acao === 'pop' || acao === 'apply') {
      if (!estado.stashes.length) {
        return { linhas: [{ tipo: 'err', txt: 'error: No stash entries found.' }] };
      }
      const item = acao === 'pop' ? estado.stashes.shift() : estado.stashes[0];
      Object.assign(estado.workingTree, item.mudancas);
      return {
        linhas: [
          { tipo: 'ok', txt: `Restaurado stash@{0} (${item.resumo}) para a pasta de trabalho.` },
          { tipo: 'info', txt: acao === 'pop' ? 'Dropped refs/stash@{0}' : 'Mantido na pilha (apply).' },
        ],
      };
    }
    const mudancas = {};
    for (const [arq, conteudo] of Object.entries(estado.workingTree)) {
      if (estado.ignorados.has(arq)) continue;
      if (headArquivos[arq] !== conteudo) mudancas[arq] = conteudo;
    }
    const nomes = Object.keys(mudancas);
    if (!nomes.length) {
      return { linhas: [{ tipo: 'info', txt: 'No local changes to save' }] };
    }
    estado.stashes.unshift({ branch: estado.head, resumo: nomes.join(', '), mudancas });
    for (const arq of nomes) {
      if (headArquivos[arq] !== undefined) estado.workingTree[arq] = headArquivos[arq];
      else delete estado.workingTree[arq];
      delete estado.staged[arq];
    }
    return {
      linhas: [
        { tipo: 'ok', txt: `Saved working directory and index state WIP on ${estado.head}: ${nomes.join(', ')}` },
        { tipo: 'info', txt: 'Pasta limpa! Use "git stash pop" quando quiser trazer de volta.' },
      ],
    };
  }

  if (sub === 'add') {
    if (!subArgs.length) {
      return {
        linhas: [{ tipo: 'err', txt: 'Nada especificado. Use "git add login.js" ou "git add .".' }],
      };
    }
    const alvo = subArgs[0];
    const headArquivos = commitHead(estado)?.arquivos || {};

    if (alvo === '.' || alvo === '-A' || alvo === '--all') {
      const adicionados = [];
      for (const arq of Object.keys(estado.workingTree)) {
        if (estado.ignorados.has(arq)) continue;
        if (estado.workingTree[arq] !== headArquivos[arq]) {
          estado.staged[arq] = estado.workingTree[arq];
          adicionados.push(arq);
        }
      }
      if (!adicionados.length) {
        return {
          linhas: [{ tipo: 'info', txt: 'Nenhuma alteracao pendente para preparar (.env segue ignorado).' }],
        };
      }
      return {
        linhas: [
          {
            tipo: 'ok',
            txt: `Preparado para commit: ${adicionados.join(', ')} (.env ignorado pelo .gitignore).`,
          },
        ],
      };
    }

    if (estado.ignorados.has(alvo)) {
      return {
        linhas: [
          { tipo: 'aviso', txt: `The following paths are ignored by one of your .gitignore files: ${alvo}` },
          { tipo: 'info', txt: 'Boa pratica: nunca suba arquivos .env com senhas para o repositorio.' },
        ],
      };
    }

    if (estado.workingTree[alvo] === undefined) {
      return {
        linhas: [{ tipo: 'err', txt: `fatal: pathspec '${alvo}' did not match any files` }],
      };
    }

    if (estado.workingTree[alvo] === headArquivos[alvo]) {
      return {
        linhas: [{ tipo: 'info', txt: `'${alvo}' nao tem alteracoes pendentes.` }],
      };
    }

    estado.staged[alvo] = estado.workingTree[alvo];
    return {
      linhas: [{ tipo: 'ok', txt: `Arquivo '${alvo}' preparado para commit (staging).` }],
    };
  }

  if (sub === 'commit') {
    const idxM = subArgs.indexOf('-m');
    if (idxM === -1 || !subArgs[idxM + 1]) {
      return {
        linhas: [{ tipo: 'err', txt: 'Uso: git commit -m "mensagem do commit"' }],
      };
    }
    const msg = subArgs[idxM + 1].trim();
    if (!msg) {
      return {
        linhas: [{ tipo: 'err', txt: 'Aborting commit due to empty commit message.' }],
      };
    }

    const { staged } = calcularStatus(estado);
    if (!staged.length) {
      return {
        linhas: [
          {
            tipo: 'aviso',
            txt: 'nothing to commit (use "git add login.js" ou "git add ." antes de commitar)',
          },
        ],
      };
    }

    const pai = commitHead(estado);
    const novosArquivos = { ...(pai ? pai.arquivos : {}), ...estado.staged };
    const hash = gerarHash(estado, msg);

    estado.commits.push({
      hash,
      msg,
      parents: pai ? [pai.hash] : [],
      branchOrigem: estado.head,
      data: 'Agora',
      arquivos: novosArquivos,
    });
    estado.branches[estado.head] = hash;
    estado.staged = {};

    if (estado.head === 'fix/login' || staged.some((s) => s.arq === 'login.js')) {
      estado.missoes.commit = true;
    }

    return {
      linhas: [
        { tipo: 'ok', txt: `[${estado.head} ${hash}] ${msg}` },
        {
          tipo: 'info',
          txt: ` ${staged.length} file changed (${staged.map((s) => s.arq).join(', ')})`,
        },
      ],
    };
  }

  if (sub === 'branch') {
    if (!subArgs.length) {
      const linhas = Object.keys(estado.branches).map((b) => ({
        tipo: b === estado.head ? 'ok' : 'info',
        txt: `${b === estado.head ? '* ' : '  '}${b}`,
      }));
      return { linhas };
    }

    if (subArgs[0] === '-d' || subArgs[0] === '-D') {
      const alvo = subArgs[1];
      if (!alvo) return { linhas: [{ tipo: 'err', txt: 'Informe o nome da branch para apagar.' }] };
      if (!estado.branches[alvo]) {
        return { linhas: [{ tipo: 'err', txt: `error: branch '${alvo}' not found.` }] };
      }
      if (alvo === estado.head) {
        return {
          linhas: [{ tipo: 'err', txt: `error: cannot delete branch '${alvo}' checked out at current directory.` }],
        };
      }
      if (alvo === 'main') {
        return { linhas: [{ tipo: 'err', txt: "error: mantenha a branch 'main' no sandbox." }] };
      }
      const hashApagado = estado.branches[alvo];
      delete estado.branches[alvo];
      return {
        linhas: [{ tipo: 'ok', txt: `Deleted branch ${alvo} (was ${hashApagado}).` }],
      };
    }

    const nova = subArgs[0];
    if (!validarNomeBranch(nova)) {
      return { linhas: [{ tipo: 'err', txt: `fatal: '${nova}' is not a valid branch name.` }] };
    }
    if (estado.branches[nova]) {
      return { linhas: [{ tipo: 'err', txt: `fatal: a branch named '${nova}' already exists.` }] };
    }
    estado.branches[nova] = estado.branches[estado.head];
    if (nova === 'feat/relatorio') {
      estado.missoes.feat = true;
    }
    return {
      linhas: [{ tipo: 'ok', txt: `Branch '${nova}' criada em ${estado.branches[nova]}.` }],
    };
  }

  if (sub === 'checkout' || sub === 'switch') {
    const flagCriar = sub === 'checkout' ? '-b' : '-c';
    const criando = subArgs[0] === flagCriar;
    const alvo = criando ? subArgs[1] : subArgs[0];

    if (!alvo) {
      return {
        linhas: [{ tipo: 'err', txt: `Uso: git ${sub} [${flagCriar}] <branch>` }],
      };
    }

    if (criando) {
      if (!validarNomeBranch(alvo)) {
        return { linhas: [{ tipo: 'err', txt: `fatal: '${alvo}' is not a valid branch name.` }] };
      }
      if (estado.branches[alvo]) {
        return { linhas: [{ tipo: 'err', txt: `fatal: a branch named '${alvo}' already exists.` }] };
      }
      estado.branches[alvo] = estado.branches[estado.head];
      estado.head = alvo;
      if (alvo === 'fix/login') {
        estado.missoes.branch = true;
      }
      if (alvo === 'feat/relatorio') {
        estado.missoes.feat = true;
      }
      return {
        linhas: [{ tipo: 'ok', txt: `Switched to a new branch '${alvo}'` }],
      };
    }

    if (!estado.branches[alvo]) {
      return {
        linhas: [
          {
            tipo: 'err',
            txt: `error: pathspec '${alvo}' did not match any branch. Use "${sub} ${flagCriar} ${alvo}" para criar.`,
          },
        ],
      };
    }

    if (alvo === estado.head) {
      if (alvo === 'main' && estado.missoes.feat && estado.missoes.merge) {
        const st = calcularStatus(estado);
        if (!st.staged.length && !st.modificados.length && !st.naoRastreados.length) {
          estado.missoes.voltar_main = true;
        }
      }
      return {
        linhas: [{ tipo: 'info', txt: `Already on '${alvo}'` }],
      };
    }

    trocarWorkingTree(estado, estado.branches[alvo]);
    estado.head = alvo;

    if (alvo === 'fix/login') {
      estado.missoes.branch = true;
    }
    if (alvo === 'feat/relatorio') {
      estado.missoes.feat = true;
    }
    if (alvo === 'main' && (estado.missoes.feat || estado.branches['feat/relatorio'])) {
      const st = calcularStatus(estado);
      if (!st.staged.length && !st.modificados.length && !st.naoRastreados.length) {
        estado.missoes.voltar_main = true;
      }
    }

    return {
      linhas: [{ tipo: 'ok', txt: `Switched to branch '${alvo}'` }],
    };
  }

  if (sub === 'merge') {
    const origem = subArgs[0];
    if (!origem) {
      return { linhas: [{ tipo: 'err', txt: 'Uso: git merge <branch>' }] };
    }
    if (!estado.branches[origem]) {
      return { linhas: [{ tipo: 'err', txt: `merge: ${origem} - not something we can merge` }] };
    }
    if (origem === estado.head) {
      return { linhas: [{ tipo: 'info', txt: 'Already up to date.' }] };
    }

    const hashAtual = estado.branches[estado.head];
    const hashOrigem = estado.branches[origem];

    if (ehAncestral(estado, hashOrigem, hashAtual)) {
      return { linhas: [{ tipo: 'info', txt: 'Already up to date.' }] };
    }

    if (ehAncestral(estado, hashAtual, hashOrigem)) {
      trocarWorkingTree(estado, hashOrigem);
      estado.branches[estado.head] = hashOrigem;
      if (estado.head === 'main' && origem === 'fix/login') {
        estado.missoes.merge = true;
      }
      return {
        linhas: [
          { tipo: 'info', txt: `Updating ${hashAtual}..${hashOrigem}` },
          { tipo: 'ok', txt: `Fast-forward: branch '${estado.head}' agora inclui os commits de '${origem}'.` },
        ],
      };
    }

    // Merge real com 2 pais quando as branches divergiram
    const commitA = obterCommit(estado, hashAtual);
    const commitB = obterCommit(estado, hashOrigem);
    const arquivosCombinados = {
      ...(commitA ? commitA.arquivos : {}),
      ...(commitB ? commitB.arquivos : {}),
    };
    const msgMerge = `Merge branch '${origem}' into ${estado.head}`;
    const novoHash = gerarHash(estado, msgMerge);
    estado.commits.push({
      hash: novoHash,
      msg: msgMerge,
      parents: [hashAtual, hashOrigem],
      branchOrigem: estado.head,
      data: 'Agora',
      arquivos: arquivosCombinados,
    });
    trocarWorkingTree(estado, novoHash);
    estado.branches[estado.head] = novoHash;

    if (estado.head === 'main' && origem === 'fix/login') {
      estado.missoes.merge = true;
    }

    return {
      linhas: [
        { tipo: 'ok', txt: `Merge made by the 'ort' strategy (${novoHash}).` },
        { tipo: 'info', txt: `Branch '${estado.head}' agora tem as alteracoes de '${origem}'.` },
      ],
    };
  }

  if (sub === 'log') {
    const oneline = subArgs.includes('--oneline');
    if (oneline) {
      estado.missoes.log = true;
    }
    const lista = listarAncestrais(estado, estado.branches[estado.head]);
    const linhas = [];

    for (const c of lista) {
      const refs = Object.entries(estado.branches)
        .filter(([, h]) => h === c.hash)
        .map(([nome]) => (nome === estado.head ? `HEAD -> ${nome}` : nome));
      const dec = refs.length ? ` (${refs.join(', ')})` : '';

      if (oneline) {
        linhas.push({ tipo: 'info', txt: `${c.hash}${dec} ${c.msg}` });
      } else {
        linhas.push({ tipo: 'aviso', txt: `commit ${c.hash}${dec}` });
        linhas.push({ tipo: 'info', txt: 'Author: Tecnico <suporte@empresa.local>' });
        linhas.push({ tipo: 'info', txt: `Date:   ${c.data}` });
        linhas.push({ tipo: 'info', txt: `    ${c.msg}` });
      }
    }

    return { linhas };
  }

  if (sub === 'restore') {
    const doStaged = subArgs[0] === '--staged';
    const arq = doStaged ? subArgs[1] : subArgs[0];
    if (!arq) {
      return { linhas: [{ tipo: 'err', txt: 'Uso: git restore [--staged] <arquivo>' }] };
    }
    if (doStaged) {
      if (estado.staged[arq] === undefined) {
        return { linhas: [{ tipo: 'info', txt: `'${arq}' nao esta no staging.` }] };
      }
      delete estado.staged[arq];
      return { linhas: [{ tipo: 'ok', txt: `'${arq}' retirado do staging.` }] };
    }

    const headArquivos = commitHead(estado)?.arquivos || {};
    if (headArquivos[arq] === undefined) {
      return { linhas: [{ tipo: 'err', txt: `error: pathspec '${arq}' did not match any file(s) known to git` }] };
    }
    estado.workingTree[arq] = headArquivos[arq];
    return {
      linhas: [{ tipo: 'ok', txt: `Alteracoes locais em '${arq}' descartadas.` }],
    };
  }

  return {
    linhas: [{ tipo: 'err', txt: `git: '${sub}' is not a git command. Digite "help" para ver os comandos.` }],
  };
}

function renderizarGrafoSvg(estado) {
  const lanes = new Map();
  lanes.set('main', 0);
  let proxLane = 1;

  for (const c of estado.commits) {
    if (!lanes.has(c.branchOrigem)) {
      lanes.set(c.branchOrigem, proxLane++);
    }
  }
  for (const b of Object.keys(estado.branches)) {
    if (!lanes.has(b)) {
      lanes.set(b, proxLane++);
    }
  }

  const totalLanes = Math.max(1, proxLane);
  const passoX = 126;
  const margemEsq = 58;
  const passoY = 66;
  const baseY = 66;

  const largura = Math.max(460, margemEsq * 2 + Math.max(estado.commits.length - 1, 1) * passoX + 46);
  const altura = baseY + (totalLanes - 1) * passoY + 58;

  const pos = new Map();
  estado.commits.forEach((c, idx) => {
    const lane = lanes.get(c.branchOrigem) ?? 0;
    pos.set(c.hash, {
      x: margemEsq + idx * passoX,
      y: baseY + lane * passoY,
      lane,
      cor: CORES_LANE[lane % CORES_LANE.length],
    });
  });

  // Arestas entre commits
  const arestas = [];
  for (const c of estado.commits) {
    const dest = pos.get(c.hash);
    if (!dest) continue;
    for (const pHash of c.parents) {
      const orig = pos.get(pHash);
      if (!orig) continue;
      const dx = (dest.x - orig.x) * 0.5;
      const d = `M ${orig.x} ${orig.y} C ${orig.x + dx} ${orig.y}, ${dest.x - dx} ${dest.y}, ${dest.x} ${dest.y}`;
      arestas.push(
        `<path d="${d}" fill="none" stroke="${dest.cor}" stroke-width="3" stroke-linecap="round" opacity="0.88" />`
      );
    }
  }

  // Agrupa refs (branches) por commit
  const refsPorCommit = new Map();
  for (const [nome, h] of Object.entries(estado.branches)) {
    if (!refsPorCommit.has(h)) refsPorCommit.set(h, []);
    refsPorCommit.get(h).push(nome);
  }

  const headHash = estado.branches[estado.head];
  const nos = [];

  for (const c of estado.commits) {
    const p = pos.get(c.hash);
    const ehHead = c.hash === headHash;
    const msgCurta = c.msg.length > 18 ? `${c.msg.slice(0, 17)}...` : c.msg;

    if (ehHead) {
      nos.push(
        `<circle cx="${p.x}" cy="${p.y}" r="14" fill="none" stroke="${p.cor}" stroke-width="2" stroke-dasharray="3 2.5" />`
      );
    }
    nos.push(
      `<circle cx="${p.x}" cy="${p.y}" r="9" fill="${p.cor}" stroke="#23263a" stroke-width="2.2" />`
    );
    nos.push(
      `<text x="${p.x}" y="${p.y + 24}" text-anchor="middle" class="commit-hash">${esc(c.hash)}</text>`
    );
    nos.push(
      `<text x="${p.x}" y="${p.y + 39}" text-anchor="middle" class="commit-msg">${esc(msgCurta)}</text>`
    );

    const refs = refsPorCommit.get(c.hash) || [];
    refs.sort((a, b) => (a === estado.head ? -1 : b === estado.head ? 1 : a.localeCompare(b)));

    refs.forEach((nomeBranch, rIdx) => {
      const ehAtual = nomeBranch === estado.head;
      const rotulo = ehAtual ? `HEAD -> ${nomeBranch}` : nomeBranch;
      const wPill = Math.max(54, rotulo.length * 6.8 + 16);
      const pillX = p.x - wPill / 2;
      const pillY = p.y - 34 - rIdx * 21;
      const corBranch = CORES_LANE[(lanes.get(nomeBranch) ?? 0) % CORES_LANE.length];
      const fill = ehAtual ? '#23263a' : '#fffdf8';
      const stroke = ehAtual ? '#23263a' : corBranch;
      const clsTxt = ehAtual ? 'ref-txt' : 'ref-txt-escuro';

      nos.push(
        `<rect x="${pillX}" y="${pillY}" width="${wPill}" height="18" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="1.4" />`
      );
      nos.push(
        `<text x="${p.x}" y="${pillY + 12.5}" text-anchor="middle" class="${clsTxt}">${esc(rotulo)}</text>`
      );
    });
  }

  const legendaHtml = Array.from(lanes.entries())
    .map(([nome, lane]) => {
      const cor = CORES_LANE[lane % CORES_LANE.length];
      return `<span class="git-sim-leg-item"><i class="git-sim-leg-ponto" style="background:${cor}"></i>${esc(nome)}</span>`;
    })
    .join('');

  const svgHtml = `<svg class="git-sim-svg" viewBox="0 0 ${largura} ${altura}" width="${largura}" height="${altura}" role="img" aria-label="Grafo de commits e branches do repositorio">${arestas.join('')}${nos.join('')}</svg>`;

  return { svgHtml, legendaHtml };
}

function montarInstancia(container) {
  let estado = criarEstadoInicial();
  const historico = [];
  let histIdx = 0;

  container.innerHTML = `
    <section class="git-sim" aria-label="Git Sandbox interativo">
      <header class="git-sim-topo">
        <div class="git-sim-titulo">
          <span>Git Sandbox</span>
          <span class="git-sim-badge">ao vivo</span>
        </div>
        <div class="git-sim-status-topo">
          <span class="git-sim-pill-head" data-git-head>HEAD -> main</span>
          <span class="git-sim-pill-wt" data-git-wt>1 modificado</span>
        </div>
      </header>

      <div class="git-sim-grafo-box">
        <div class="git-sim-grafo-cab">
          <span class="git-sim-sub">Grafo de commits</span>
          <div class="git-sim-legenda" data-git-legenda></div>
        </div>
        <div class="git-sim-svg-scroll" data-git-grafo></div>
      </div>

      <div class="git-sim-term">
        <div class="git-sim-atalhos" data-git-atalhos>
          ${ATALHOS.map(
            (a) =>
              `<button type="button" class="git-sim-atalho${a.reset ? ' reset' : ''}" data-cmd="${esc(a.cmd)}">${esc(a.rotulo)}</button>`
          ).join('')}
        </div>
        <div class="git-sim-saida" data-git-saida aria-live="polite"></div>
        <form class="git-sim-prompt-form" data-git-form autocomplete="off">
          <label class="git-sim-prompt-label" data-git-prompt>portal (<span>main</span>) $</label>
          <input
            class="git-sim-input"
            type="text"
            data-git-input
            placeholder="Digite um comando git (ou help) e aperte Enter"
            aria-label="Comando Git"
            spellcheck="false"
            autocapitalize="off"
            autocomplete="off"
          />
          <button type="submit" class="git-sim-enviar">Executar</button>
        </form>
      </div>

      <div class="git-sim-missoes">
        <div class="git-sim-missoes-cab">
          <span class="git-sim-sub">Missões práticas (digite os comandos no terminal acima)</span>
          <span class="git-sim-progresso" data-git-progresso>0/8 concluídas</span>
        </div>
        <ul class="git-sim-lista" data-git-lista></ul>
      </div>
    </section>
  `;

  const elHead = container.querySelector('[data-git-head]');
  const elWt = container.querySelector('[data-git-wt]');
  const elGrafo = container.querySelector('[data-git-grafo]');
  const elLegenda = container.querySelector('[data-git-legenda]');
  const elLista = container.querySelector('[data-git-lista]');
  const elProgresso = container.querySelector('[data-git-progresso]');
  const elSaida = container.querySelector('[data-git-saida]');
  const elForm = container.querySelector('[data-git-form]');
  const elInput = container.querySelector('[data-git-input]');
  const elPrompt = container.querySelector('[data-git-prompt]');
  const elAtalhos = container.querySelector('[data-git-atalhos]');

  function escreverLinhas(linhas) {
    for (const l of linhas) {
      const p = document.createElement('div');
      p.className = `git-sim-linha ${l.tipo || 'info'}`;
      if (l.html) {
        p.innerHTML = l.html;
      } else {
        p.textContent = l.txt;
      }
      elSaida.appendChild(p);
    }
    elSaida.scrollTop = elSaida.scrollHeight;
  }

  function escreverBoasVindas() {
    elSaida.innerHTML = '';
    escreverLinhas([
      {
        tipo: 'info',
        txt: 'Repositório local pronto. O arquivo login.js foi alterado e .env está protegido pelo .gitignore.',
      },
      {
        tipo: 'info',
        txt: 'Siga as 8 missões abaixo ou teste comandos livremente (digite "help" para ver todos).',
      },
    ]);
  }

  function atualizarUI() {
    elHead.textContent = `HEAD -> ${estado.head}`;
    elPrompt.innerHTML = `portal (<span>${esc(estado.head)}</span>) $`;

    const st = calcularStatus(estado);
    if (st.staged.length) {
      elWt.textContent = `${st.staged.length} no staging`;
      elWt.className = 'git-sim-pill-wt staged';
    } else if (st.modificados.length || st.naoRastreados.length) {
      const qtd = st.modificados.length + st.naoRastreados.length;
      elWt.textContent = `${qtd} modificado${qtd > 1 ? 's' : ''}`;
      elWt.className = 'git-sim-pill-wt';
    } else {
      elWt.textContent = 'árvore limpa';
      elWt.className = 'git-sim-pill-wt limpo';
    }

    const { svgHtml, legendaHtml } = renderizarGrafoSvg(estado);
    elGrafo.innerHTML = svgHtml;
    elLegenda.innerHTML = legendaHtml;

    const feitas = MISSOES.filter((m) => estado.missoes[m.id]).length;
    elProgresso.textContent = `${feitas}/${MISSOES.length} concluídas`;
    elProgresso.className = `git-sim-progresso${feitas === MISSOES.length ? ' completo' : ''}`;

    elLista.innerHTML = MISSOES.map((m, idx) => {
      const ok = Boolean(estado.missoes[m.id]);
      return `
        <li>
          <div class="git-sim-missao${ok ? ' feita' : ''}">
            <span class="git-sim-missao-check" aria-hidden="true">${ok ? '✓' : idx + 1}</span>
            <div class="sim-missao-corpo">
              <span class="git-sim-missao-txt">${renderBadgeNivel(m.nivel)}${esc(m.texto)}</span>
              ${ok ? '' : `<details class="sim-dica-box"><summary>Ver dica</summary><p>${esc(m.dica)}</p></details>`}
            </div>
          </div>
        </li>
      `;
    }).join('');
  }

  function rodar(cmdTexto) {
    const limpo = cmdTexto.trim();
    if (!limpo) return;

    historico.push(limpo);
    histIdx = historico.length;

    const branchAntes = estado.head;
    const res = executarComando(estado, limpo);

    if (res.limpar) {
      elSaida.innerHTML = '';
      atualizarUI();
      return;
    }

    if (res.resetou) {
      estado = criarEstadoInicial();
      escreverBoasVindas();
      escreverLinhas(res.linhas);
      atualizarUI();
      return;
    }

    escreverLinhas([
      {
        tipo: 'cmd',
        html: `<span class="git-sim-ps1">portal</span> (<span class="git-sim-ps1-branch">${esc(branchAntes)}</span>) $ ${esc(limpo)}`,
      },
      ...res.linhas,
    ]);
    atualizarUI();
  }

  elForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = elInput.value;
    elInput.value = '';
    rodar(val);
    elInput.focus();
  });

  elInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') {
      if (!historico.length) return;
      e.preventDefault();
      histIdx = Math.max(0, histIdx - 1);
      elInput.value = historico[histIdx] || '';
      elInput.setSelectionRange(elInput.value.length, elInput.value.length);
    } else if (e.key === 'ArrowDown') {
      if (!historico.length) return;
      e.preventDefault();
      histIdx = Math.min(historico.length, histIdx + 1);
      elInput.value = historico[histIdx] || '';
      elInput.setSelectionRange(elInput.value.length, elInput.value.length);
    }
  });

  elAtalhos.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cmd]');
    if (!btn) return;
    rodar(btn.dataset.cmd);
    elInput.focus();
  });

  elLista.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-missao-cmd]');
    if (!btn) return;
    elInput.value = btn.dataset.missaoCmd;
    elInput.focus();
    elInput.setSelectionRange(elInput.value.length, elInput.value.length);
  });

  elSaida.addEventListener('click', () => {
    const sel = window.getSelection();
    if (!sel || !sel.toString()) {
      elInput.focus();
    }
  });

  escreverBoasVindas();
  atualizarUI();
}

export function montarGitSim(raiz = document) {
  const alvos = [];
  if (raiz instanceof Element && raiz.matches('[data-git-sim]')) {
    alvos.push(raiz);
  } else if (raiz && typeof raiz.querySelectorAll === 'function') {
    alvos.push(...raiz.querySelectorAll('[data-git-sim]'));
  }

  for (const el of alvos) {
    if (el.dataset.gitSimMontado === '1') continue;
    el.dataset.gitSimMontado = '1';
    montarInstancia(el);
  }
}
