import './gitSim.css';
import { compararLinhas } from './diffLinhas.js';
import { criarLab, esc, htmlDuplo, htmlTerminal, ligarDuplo, ligarTerminal, piscar, trocar } from './lab.js';

const CORES_LANE = ['#5753c9', '#3f9b5a', '#d97706', '#0284c7', '#c8423a'];

const ARQUIVO_README = '# Portal Interno\nSistema de acesso da equipe de suporte.\n';
const ARQUIVO_GITIGNORE = '.env\nnode_modules/\n';
const ARQUIVO_ENV = 'DB_PASS=segredo_local_nao_subir\nAPI_KEY=dev_99182\n';

const RELATORIO = "export const relatorio = (acessos) => acessos.length;\n";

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

/* `ok` olha o resultado, não o comando exato, porque há mais de um jeito certo de fazer. */
const MISSOES = [
  {
    id: 'status', etapa: 'Faça a correção', titulo: 'Veja o que mudou',
    texto: 'Alguém alterou um arquivo e não salvou no Git. Descubra qual foi.',
    dica: 'Existe um comando que mostra a branch atual e os arquivos alterados.',
    cmds: ['git status'],
    feito: 'O arquivo alterado é o login.js.',
    ok: (e) => e.usou.status,
  },
  {
    id: 'diff', etapa: 'Faça a correção', titulo: 'Compare as linhas',
    texto: 'Veja exatamente quais linhas do login.js mudaram.',
    dica: 'O comando compara o arquivo da sua pasta com o último commit. O nome vem de "diferença".',
    cmds: ['git diff'],
    feito: 'Em vermelho está o que saiu. Em verde, o que entrou.',
    ok: (e) => e.usou.diff,
  },
  {
    id: 'branch', etapa: 'Faça a correção', titulo: 'Crie uma branch',
    texto: 'Não mexa direto na main. Crie a branch fix/login e entre nela.',
    dica: 'O git switch cria e já entra na branch quando você usa a opção -c.',
    cmds: ['git switch -c fix/login'],
    feito: 'Você está na fix/login. A main ficou protegida.',
    ok: (e) => e.head === 'fix/login',
  },
  {
    id: 'commit', etapa: 'Faça a correção', titulo: 'Salve a correção',
    texto: 'Prepare o login.js e faça um commit com uma mensagem que explique a mudança.',
    dica: 'São dois comandos: git add prepara o arquivo, e git commit -m salva com a mensagem.',
    cmds: ['git add login.js', 'git commit -m "corrige o login"'],
    feito: 'Veja no desenho: a fix/login andou, e a main ficou parada.',
    ok: (e) => arquivoNaBranch(e, 'fix/login', 'login.js') === LOGIN_FIX,
  },
  {
    id: 'push', etapa: 'Abra o pull request', titulo: 'Envie a branch',
    texto: 'O commit só existe no seu computador. Envie a fix/login para o GitHub.',
    dica: 'Na primeira vez, o git push precisa saber para onde mandar: -u origin e o nome da branch.',
    cmds: ['git push -u origin fix/login'],
    feito: 'A branch chegou ao GitHub. Olhe o quadro ao lado do terminal.',
    ok: (e) => obterCommit(e, e.remoto['fix/login'])?.arquivos['login.js'] === LOGIN_FIX,
  },
  {
    id: 'pr', etapa: 'Abra o pull request', titulo: 'Abra o pull request', onde: 'painel',
    texto: 'Agora é no GitHub, não no terminal. Peça para juntar a fix/login na main.',
    dica: 'No quadro do GitHub, clique em "Compare & pull request" e depois em "Create pull request".',
    feito: 'Pedido aberto. Enquanto isso, a Ana enviou um commit para a main: as linhas se separaram.',
    ok: (e) => e.prs.some((p) => p.branch === 'fix/login'),
  },
  {
    id: 'aceitar', etapa: 'Abra o pull request', titulo: 'Faça o merge', onde: 'painel',
    texto: 'Espere os testes e a aprovação da Ana. Depois, aceite o pull request.',
    dica: 'O botão verde "Merge pull request" libera quando tudo estiver aprovado.',
    feito: 'As duas linhas se juntaram na main, mas por enquanto só no GitHub.',
    ok: (e) => obterCommit(e, e.remoto.main).arquivos['login.js'] === LOGIN_FIX,
  },
  {
    id: 'pull', etapa: 'Abra o pull request', titulo: 'Baixe as novidades',
    texto: 'Os commits tracejados estão só no GitHub. Volte para a main e baixe tudo.',
    dica: 'Primeiro troque de branch. Depois, use o comando que é o contrário de push.',
    cmds: ['git switch main', 'git pull'],
    feito: 'Sua main está igual à do GitHub.',
    ok: (e) => e.head === 'main' && arquivoNaBranch(e, 'main', 'login.js') === LOGIN_FIX && ehAncestral(e, e.remoto.main, e.branches.main),
  },
  {
    id: 'feat', etapa: 'Trabalhe junto com a equipe', titulo: 'Comece outra tarefa',
    texto: 'Crie a branch feat/relatorio. O arquivo relatorio.js vai aparecer pronto. Faça um commit com ele.',
    dica: 'É a mesma sequência de antes: criar a branch, preparar o arquivo e fazer o commit.',
    cmds: ['git switch -c feat/relatorio', 'git add relatorio.js', 'git commit -m "cria o relatorio"'],
    feito: 'Ao mesmo tempo, o Beto mudou a main no GitHub. As linhas se separaram de novo.',
    ok: (e) => Boolean(arquivoNaBranch(e, 'feat/relatorio', 'relatorio.js')),
  },
  {
    id: 'atualizar', etapa: 'Trabalhe junto com a equipe', titulo: 'Atualize a main',
    texto: 'Volte para a main e baixe o commit do Beto.',
    dica: 'São os mesmos dois comandos que você usou para baixar as novidades.',
    cmds: ['git switch main', 'git pull'],
    feito: 'Sua main já tem o commit do Beto, mas a feat/relatorio ainda não.',
    ok: (e) => e.eventos.beto && e.head === 'main' && ehAncestral(e, e.remoto.main, e.branches.main),
  },
  {
    id: 'merge', etapa: 'Trabalhe junto com a equipe', titulo: 'Atualize a sua branch',
    texto: 'Entre na feat/relatorio e junte a main nela, para testar com o código mais novo.',
    dica: 'O git merge traz a outra branch para onde você está. Por isso, entre na feat/relatorio primeiro.',
    cmds: ['git switch feat/relatorio', 'git merge main'],
    feito: 'Nasceu um commit de merge, com duas linhas chegando nele.',
    ok: (e) => e.head === 'feat/relatorio' && ehAncestral(e, e.remoto.main, e.branches['feat/relatorio']),
  },
  {
    id: 'entregar', etapa: 'Trabalhe junto com a equipe', titulo: 'Entregue o relatório', onde: 'painel',
    texto: 'Envie a feat/relatorio, abra o pull request e faça o merge.',
    dica: 'O push é no terminal. O resto é no quadro do GitHub, como da primeira vez.',
    cmds: ['git push -u origin feat/relatorio'],
    feito: 'Relatório entregue na main do GitHub.',
    ok: (e) => Boolean(obterCommit(e, e.remoto.main).arquivos['relatorio.js']),
  },
];

const ATALHOS = ['ls', 'git branch', 'help', 'clear'];

function criarEstadoInicial() {
  return {
    head: 'main',
    branches: {
      main: 'e4f5g6h',
    },
    commits: [
      {
        hash: 'a1b2c3d',
        msg: 'início do projeto',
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
    usou: { status: false, diff: false },
    remoto: { main: 'e4f5g6h' }, // o que está no GitHub
    conhecido: { main: 'e4f5g6h' }, // o que o computador viu no último push, pull ou fetch
    prs: [],
    eventos: { ana: false, relatorio: false, beto: false },
    stashes: [],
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

function arquivoNaBranch(estado, branch, arq) {
  return obterCommit(estado, estado.branches[branch])?.arquivos[arq];
}

function arvoreLimpa(estado) {
  const st = calcularStatus(estado);
  return !st.staged.length && !st.modificados.length && !st.naoRastreados.length;
}

function correcaoExiste(estado) {
  return [estado.workingTree, estado.staged, ...estado.commits.map((c) => c.arquivos), ...estado.stashes.map((x) => x.mudancas)].some(
    (arqs) => arqs['login.js'] === LOGIN_FIX
  );
}

/* Quantos commits da branch ainda não foram enviados */
function commitsAFrente(estado, branch) {
  const enviados = new Set(listarAncestrais(estado, estado.remoto[branch] || estado.remoto.main).map((c) => c.hash));
  return listarAncestrais(estado, estado.branches[branch]).filter((c) => !enviados.has(c.hash)).length;
}

/* Junta os arquivos de dois commits: vale o lado que mudou desde o ponto em que se separaram */
function mesclarArquivos(estado, a, b) {
  const deB = new Set(listarAncestrais(estado, b.hash).map((c) => c.hash));
  const base = listarAncestrais(estado, a.hash).find((c) => deB.has(c.hash))?.arquivos || {};
  const juntos = { ...a.arquivos };
  for (const [arq, txt] of Object.entries(b.arquivos)) if (txt !== base[arq]) juntos[arq] = txt;
  return juntos;
}

/* Quais mudanças não salvas o merge de `origem` iria sobrescrever */
function riscoAoJuntar(estado, origem) {
  const atual = estado.branches[estado.head];
  if (ehAncestral(estado, origem, atual)) return [];
  return mudancasEmRisco(estado, mesclarArquivos(estado, obterCommit(estado, atual), obterCommit(estado, origem)));
}

/* Junta o commit `origem` na branch atual */
function juntar(estado, origem, msg) {
  const atual = estado.branches[estado.head];
  if (ehAncestral(estado, origem, atual)) return 'nada';
  if (ehAncestral(estado, atual, origem)) {
    trocarWorkingTree(estado, origem);
    estado.branches[estado.head] = origem;
    return 'direto';
  }
  const hash = gerarHash(estado, msg);
  estado.commits.push({
    hash,
    msg,
    parents: [atual, origem],
    branchOrigem: estado.head,
    data: 'Agora',
    arquivos: mesclarArquivos(estado, obterCommit(estado, atual), obterCommit(estado, origem)),
  });
  trocarWorkingTree(estado, hash);
  estado.branches[estado.head] = hash;
  return 'merge';
}

function commitDeColega(estado, autor, msg, arquivos) {
  const base = obterCommit(estado, estado.remoto.main);
  const hash = gerarHash(estado, msg);
  estado.commits.push({ hash, msg, autor, parents: [base.hash], branchOrigem: 'main', data: 'Agora', arquivos: { ...base.arquivos, ...arquivos } });
  estado.remoto.main = hash;
}

/* O que a equipe faz enquanto você trabalha. É isso que separa as linhas no desenho. */
function aconteceu(estado) {
  const ev = estado.eventos;
  const linhas = [];
  if (!ev.ana && estado.prs.some((p) => p.branch === 'fix/login')) {
    ev.ana = true;
    commitDeColega(estado, 'Ana', 'muda o rodapé', { 'rodape.html': '<footer>Suporte: ramal 200</footer>\n' });
    linhas.push({ tipo: 'aviso', txt: '[equipe] A Ana enviou um commit para a main no GitHub.' });
  }
  if (!ev.relatorio && estado.head === 'feat/relatorio') {
    ev.relatorio = true;
    estado.workingTree['relatorio.js'] = RELATORIO;
    linhas.push({ tipo: 'aviso', txt: '[simulador] O arquivo relatorio.js foi criado na sua pasta, como se você tivesse programado.' });
  }
  if (!ev.beto && arquivoNaBranch(estado, 'feat/relatorio', 'relatorio.js')) {
    ev.beto = true;
    commitDeColega(estado, 'Beto', 'atualiza README', { 'README.md': `${ARQUIVO_README}Dúvidas: fale com o Beto.\n` });
    linhas.push({ tipo: 'aviso', txt: '[equipe] O Beto enviou um commit para a main no GitHub.' });
  }
  return linhas;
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
  const linhas = compararLinhas(antes, depois);
  const conta = (sinal) => linhas.filter((l) => l.s !== sinal).length;
  const saida = [
    { tipo: 'diff-hdr', txt: `diff --git a/${nomeArq} b/${nomeArq}` },
    { tipo: 'diff-hdr', txt: `--- a/${nomeArq}` },
    { tipo: 'diff-hdr', txt: `+++ b/${nomeArq}` },
    { tipo: 'diff-hdr', txt: `@@ -1,${conta('+')} +1,${conta('-')} @@` },
  ];
  const tipos = { ' ': 'info', '-': 'diff-del', '+': 'diff-add' };
  for (const l of linhas) saida.push({ tipo: tipos[l.s], txt: `${l.s}${l.txt}` });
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

/* Arquivos com mudança não salva que a troca iria sobrescrever. O Git recusa nesses casos. */
function mudancasEmRisco(estado, destino) {
  const head = commitHead(estado)?.arquivos || {};
  return [...new Set([...Object.keys(head), ...Object.keys(destino)])].filter((a) => {
    const meu = estado.staged[a] ?? estado.workingTree[a];
    return !estado.ignorados.has(a) && meu !== undefined && meu !== head[a] && destino[a] !== head[a] && meu !== destino[a];
  });
}
const recusar = (arqs, acao) => ({
  linhas: [
    { tipo: 'err', txt: `error: Your local changes to the following files would be overwritten by ${acao}:` },
    ...arqs.map((a) => ({ tipo: 'err', txt: `        ${a}` })),
    { tipo: 'info', txt: 'Faça um commit ou guarde com git stash antes. Nada foi alterado.' },
  ],
});

function validarNomeBranch(nome) {
  return /^[a-zA-Z0-9._/-]+$/.test(nome) && !nome.startsWith('-') && !nome.includes('..');
}

function executarComando(estado, entradaBruta) {
  const texto = entradaBruta.trim();
  if (!texto) return { linhas: [] };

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
        { tipo: 'info', txt: '  git push [-u origin branch] envia os commits para o GitHub' },
        { tipo: 'info', txt: '  git pull                    baixa e junta os commits do GitHub' },
        { tipo: 'info', txt: '  git stash [pop|list]        guarda mudanças para depois' },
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
        { tipo: 'err', txt: `Comando não reconhecido: ${cmd}. Digite "help" para ver a lista.` },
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
    estado.usou.status = true;
    const { staged, modificados, naoRastreados } = calcularStatus(estado);
    const linhas = [{ tipo: 'info', txt: `On branch ${estado.head}` }];
    if (estado.conhecido[estado.head]) {
      const n = commitsAFrente(estado, estado.head);
      const meus = new Set(listarAncestrais(estado, estado.branches[estado.head]).map((c) => c.hash));
      const atras = listarAncestrais(estado, estado.conhecido[estado.head]).filter((c) => !meus.has(c.hash)).length;
      linhas.push({
        tipo: 'info',
        txt: atras
          ? n
            ? `Your branch and 'origin/${estado.head}' have diverged: ${n} aqui e ${atras} no GitHub.`
            : `Your branch is behind 'origin/${estado.head}' by ${atras} commit${atras > 1 ? 's' : ''}, and can be fast-forwarded. (use "git pull")`
          : n
          ? `Your branch is ahead of 'origin/${estado.head}' by ${n} commit${n > 1 ? 's' : ''}.`
          : `Your branch is up to date with 'origin/${estado.head}'.`,
      });
    }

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
    }

    if (subArgs.includes('--ignored')) {
      linhas.push({ tipo: 'info', txt: 'Ignored files (.gitignore): .env' });
    }

    return { linhas };
  }

  if (sub === 'diff') {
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
        linhas: [{ tipo: 'info', txt: 'Nenhuma diferença encontrada.' }],
      };
    }
    estado.usou.diff = true;
    return { linhas };
  }

  if (sub === 'stash') {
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
    if (subArgs.length > 1) return { linhas: subArgs.flatMap((a) => executarComando(estado, `git add "${a}"`).linhas) };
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
          linhas: [{ tipo: 'info', txt: 'Nenhuma alteração pendente para preparar (.env segue ignorado).' }],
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
          { tipo: 'info', txt: 'Boa prática: nunca suba arquivos .env com senhas para o repositório.' },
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
        linhas: [{ tipo: 'info', txt: `'${alvo}' não tem alterações pendentes.` }],
      };
    }

    estado.staged[alvo] = estado.workingTree[alvo];
    return {
      linhas: [{ tipo: 'ok', txt: `Arquivo '${alvo}' preparado para commit (staging).` }],
    };
  }

  if (sub === 'commit') {
    const idxM = subArgs.findIndex((a) => a === '-m' || a === '-am');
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

    if (subArgs[idxM] === '-am' || subArgs.includes('-a')) {
      for (const arq of calcularStatus(estado).modificados) estado.staged[arq] = estado.workingTree[arq];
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
      if (subArgs[0] === '-d' && !ehAncestral(estado, hashApagado, estado.branches[estado.head]) && !(estado.conhecido[alvo] && ehAncestral(estado, hashApagado, estado.conhecido[alvo]))) {
        return { linhas: [{ tipo: 'err', txt: `error: the branch '${alvo}' is not fully merged` }, { tipo: 'info', txt: `Ela tem commits que não estão em nenhum outro lugar. Para apagar mesmo assim: git branch -D ${alvo}` }] };
      }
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
      return {
        linhas: [{ tipo: 'info', txt: `Already on '${alvo}'` }],
      };
    }

    const risco = mudancasEmRisco(estado, obterCommit(estado, estado.branches[alvo]).arquivos);
    if (risco.length) return recusar(risco, 'checkout');
    trocarWorkingTree(estado, estado.branches[alvo]);
    estado.head = alvo;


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

    const antes = estado.branches[estado.head];
    const risco = riscoAoJuntar(estado, estado.branches[origem]);
    if (risco.length) return recusar(risco, 'merge');
    const como = juntar(estado, estado.branches[origem], `Merge ${origem}`);
    if (como === 'nada') return { linhas: [{ tipo: 'info', txt: 'Already up to date.' }] };
    const agora = estado.branches[estado.head];
    return {
      linhas:
        como === 'direto'
          ? [
              { tipo: 'info', txt: `Updating ${antes}..${agora}` },
              { tipo: 'ok', txt: `Fast-forward: a '${estado.head}' andou até o commit de '${origem}'.` },
            ]
          : [
              { tipo: 'ok', txt: `Merge made by the 'ort' strategy (${agora}).` },
              { tipo: 'info', txt: `A '${estado.head}' agora tem as mudanças de '${origem}'.` },
            ],
    };
  }

  if (sub === 'push') {
    const nomes = subArgs.filter((a) => !a.startsWith('-'));
    if (nomes[0] && nomes[0] !== 'origin') {
      return { linhas: [{ tipo: 'err', txt: `fatal: '${nomes[0]}' does not appear to be a git repository` }] };
    }
    const branch = nomes[1] || estado.head;
    if (!estado.branches[branch]) {
      return { linhas: [{ tipo: 'err', txt: `error: src refspec ${branch} does not match any` }] };
    }
    const antes = estado.remoto[branch];
    if (!antes && !nomes[1]) {
      return {
        linhas: [
          { tipo: 'err', txt: `fatal: The current branch ${branch} has no upstream branch.` },
          { tipo: 'info', txt: `Esta branch ainda não existe no GitHub. Use: git push -u origin ${branch}` },
        ],
      };
    }
    const agora = estado.branches[branch];
    if (branch === 'main' && antes !== agora && !ehAncestral(estado, agora, antes)) {
      return {
        linhas: [
          { tipo: 'err', txt: ' ! [remote rejected] main -> main (protected branch hook declined)' },
          { tipo: 'info', txt: 'Neste projeto, ninguém envia direto para a main. Envie a sua branch e abra um pull request.' },
        ],
      };
    }
    if (antes && antes !== agora && !ehAncestral(estado, antes, agora)) {
      return {
        linhas: [
          { tipo: 'err', txt: ` ! [rejected] ${branch} -> ${branch} (fetch first)` },
          { tipo: 'info', txt: 'O GitHub tem commits que você ainda não baixou. Rode git pull antes.' },
        ],
      };
    }
    if (antes === agora) return { linhas: [{ tipo: 'info', txt: 'Everything up-to-date' }] };
    estado.remoto[branch] = agora;
    estado.conhecido[branch] = agora;
    return {
      linhas: [
        { tipo: 'info', txt: 'To https://github.com/equipe-ti/portal.git' },
        { tipo: 'ok', txt: antes ? `   ${antes}..${agora}  ${branch} -> ${branch}` : ` * [new branch]      ${branch} -> ${branch}` },
      ],
    };
  }

  if (sub === 'fetch' || sub === 'pull') {
    const nomes = subArgs.filter((a) => !a.startsWith('-'));
    const branch = nomes[1] || estado.head;
    const novos = Object.keys(estado.remoto).filter((b) => estado.conhecido[b] !== estado.remoto[b]);
    const linhas = novos.length ? [{ tipo: 'info', txt: 'From https://github.com/equipe-ti/portal' }] : [];
    for (const b of novos) linhas.push({ tipo: 'info', txt: `   ${estado.conhecido[b] || '[new branch]'}..${estado.remoto[b]}  ${b} -> origin/${b}` });
    estado.conhecido = { ...estado.remoto };
    if (sub === 'fetch') return { linhas: linhas.length ? linhas : [{ tipo: 'info', txt: 'Nada novo no GitHub.' }] };
    if (!estado.remoto[branch]) {
      return { linhas: [...linhas, { tipo: 'err', txt: 'There is no tracking information for the current branch.' }, { tipo: 'info', txt: `A ${branch} não existe no GitHub. Para baixar novidades da main, entre nela com git switch main.` }] };
    }
    const risco = riscoAoJuntar(estado, estado.remoto[branch]);
    if (risco.length) return { linhas: [...linhas, ...recusar(risco, 'merge').linhas] };
    const como = juntar(estado, estado.remoto[branch], `Merge ${branch}`);
    const fim = { nada: 'Already up to date.', direto: `Fast-forward: a '${estado.head}' recebeu os commits do GitHub.`, merge: "Merge made by the 'ort' strategy." };
    return { linhas: [...linhas, { tipo: como === 'nada' ? 'info' : 'ok', txt: fim[como] }] };
  }

  if (sub === 'remote') {
    const url = 'https://github.com/equipe-ti/portal.git';
    return {
      linhas: subArgs.includes('-v')
        ? [{ tipo: 'info', txt: `origin  ${url} (fetch)` }, { tipo: 'info', txt: `origin  ${url} (push)` }]
        : [{ tipo: 'info', txt: 'origin' }],
    };
  }

  if (sub === 'log') {
    const oneline = subArgs.includes('--oneline');
    const lista = listarAncestrais(estado, estado.branches[estado.head]);
    const linhas = [];

    for (const c of lista) {
      const refs = Object.entries(estado.branches)
        .filter(([, h]) => h === c.hash)
        .map(([nome]) => (nome === estado.head ? `HEAD -> ${nome}` : nome))
        .concat(Object.keys(estado.conhecido).filter((b) => estado.conhecido[b] === c.hash).map((b) => `origin/${b}`));
      const dec = refs.length ? ` (${refs.join(', ')})` : '';

      if (oneline) {
        linhas.push({ tipo: 'info', txt: `${c.hash}${dec} ${c.msg}` });
      } else {
        linhas.push({ tipo: 'aviso', txt: `commit ${c.hash}${dec}` });
        linhas.push({ tipo: 'info', txt: `Author: ${c.autor || 'Você'}` });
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
        return { linhas: [{ tipo: 'info', txt: `'${arq}' não está no staging.` }] };
      }
      delete estado.staged[arq];
      return { linhas: [{ tipo: 'ok', txt: `'${arq}' retirado do staging.` }] };
    }

    if (arq === '.') {
      const { modificados } = calcularStatus(estado);
      return { linhas: modificados.length ? modificados.flatMap((a) => executarComando(estado, `git restore "${a}"`).linhas) : [{ tipo: 'info', txt: 'Nada para desfazer.' }] };
    }
    // volta ao que está preparado (staging); se não houver, ao último commit
    const headArquivos = { ...(commitHead(estado)?.arquivos || {}), ...estado.staged };
    if (headArquivos[arq] === undefined) {
      return { linhas: [{ tipo: 'err', txt: `error: pathspec '${arq}' did not match any file(s) known to git` }] };
    }
    estado.workingTree[arq] = headArquivos[arq];
    return {
      linhas: [{ tipo: 'ok', txt: `Alterações locais em '${arq}' descartadas.` }],
    };
  }

  return {
    linhas: [{ tipo: 'err', txt: `git: '${sub}' is not a git command. Digite "help" para ver os comandos.` }],
  };
}

const NUVEM = 'M4 9h6.2a2.3 2.3 0 0 0 .3-4.6A3.4 3.4 0 0 0 4 3.9 2.6 2.6 0 0 0 4 9Z';

/* Desenha os commits em linhas, uma por branch. `vistos` guarda o que já estava na tela, para animar só o que é novo. */
function desenharGrafo(estado, vistos) {
  const lanes = new Map([['main', 0]]);
  for (const c of estado.commits) if (!lanes.has(c.branchOrigem)) lanes.set(c.branchOrigem, lanes.size);
  const linhas = lanes.size;
  for (const b of Object.keys(estado.branches)) if (!lanes.has(b)) lanes.set(b, lanes.size);
  const corDe = (branch) => CORES_LANE[(lanes.get(branch) ?? 0) % CORES_LANE.length];

  // Etiquetas: branch no computador, no GitHub ou nos dois
  const refs = new Map();
  const por = (hash, ref) => refs.set(hash, [...(refs.get(hash) || []), ref]);
  for (const [nome, h] of Object.entries(estado.branches)) por(h, { nome, nuvem: estado.remoto[nome] === h, aqui: true, head: nome === estado.head });
  for (const [nome, h] of Object.entries(estado.remoto)) if (estado.branches[nome] !== h) por(h, { nome, nuvem: true });

  const locais = new Set(Object.values(estado.branches).flatMap((h) => listarAncestrais(estado, h).map((c) => c.hash)));
  const dx = 118;
  const dy = 80;
  const topo = Math.max(30, ...estado.commits.map((c) => 26 + (refs.get(c.hash)?.length || 0) * 21 - lanes.get(c.branchOrigem) * dy));
  const pos = new Map(estado.commits.map((c, i) => [c.hash, { x: 70 + i * dx, y: topo + lanes.get(c.branchOrigem) * dy, cor: corDe(c.branchOrigem) }]));
  const largura = 140 + (estado.commits.length - 1) * dx + 20;
  const altura = topo + (linhas - 1) * dy + 46;

  const caminhos = [];
  const nos = [];
  for (const c of estado.commits) {
    const b = pos.get(c.hash);
    const novo = vistos.has(c.hash) ? '' : 'novo';
    c.parents.forEach((h, i) => {
      const a = pos.get(h);
      const s = 62;
      let d = `M${a.x} ${a.y}H${b.x}`;
      // ao separar, a curva fica perto do pai; ao juntar, perto do filho
      if (a.y !== b.y) {
        d = i === 0
          ? `M${a.x} ${a.y}C${a.x + s * 0.7} ${a.y} ${a.x + s * 0.3} ${b.y} ${a.x + s} ${b.y}H${b.x}`
          : `M${a.x} ${a.y}H${b.x - s}C${b.x - s * 0.3} ${a.y} ${b.x - s * 0.7} ${b.y} ${b.x} ${b.y}`;
      }
      const fora = locais.has(c.hash) ? '' : ' stroke-dasharray="5 5"';
      caminhos.push(`<path class="${fora ? 'surge' : 'traco'} ${novo}" ${fora || 'pathLength="1"'} d="${d}" fill="none" stroke="${i ? a.cor : b.cor}" stroke-width="3.5" stroke-linecap="round"/>`);
    });

    const aqui = locais.has(c.hash);
    const ehHead = c.hash === estado.branches[estado.head];
    const msg = c.msg.length > 17 ? `${c.msg.slice(0, 16)}…` : c.msg;
    const etiquetas = (refs.get(c.hash) || [])
      .sort((x, y) => (y.head ? 1 : 0) - (x.head ? 1 : 0))
      .map((r, i) => {
        const txt = r.head ? `HEAD → ${r.nome}` : r.nome;
        const w = txt.length * 6.7 + 18 + (r.nuvem ? 17 : 0);
        const y = b.y - 36 - i * 21;
        const cor = r.head ? '#fff' : '#23263a';
        const chave = `ref:${r.nome}:${r.aqui ? 'aqui' : 'nuvem'}:${c.hash}`;
        const mudou = vistos.has(chave) ? '' : 'novo';
        vistos.add(chave);
        return `<g class="etiqueta ${mudou}"><rect x="${b.x - w / 2}" y="${y}" width="${w}" height="18" rx="9" fill="${r.head ? '#23263a' : '#fffdf8'}" stroke="${r.head ? '#23263a' : corDe(r.nome)}" stroke-width="1.5" ${r.aqui ? '' : 'stroke-dasharray="4 3"'}/>
          <text x="${b.x - (r.nuvem ? 8 : 0)}" y="${y + 12.7}" text-anchor="middle" fill="${cor}" class="ref">${esc(txt)}</text>
          ${r.nuvem ? `<path transform="translate(${b.x + w / 2 - 21} ${y + 3})" d="${NUVEM}" fill="${cor}"/>` : ''}</g>`;
      })
      .join('');
    nos.push(`<g class="no ${novo}">
      ${ehHead ? `<circle cx="${b.x}" cy="${b.y}" r="14.5" fill="none" stroke="#23263a" stroke-width="1.8"/>` : ''}
      <circle cx="${b.x}" cy="${b.y}" r="9.5" fill="${aqui ? b.cor : '#fffdf8'}" stroke="${b.cor}" stroke-width="3" ${aqui ? '' : 'stroke-dasharray="4 3"'}/>
      <text x="${b.x}" y="${b.y + 27}" text-anchor="middle" class="msg">${esc(msg)}</text>
      <text x="${b.x}" y="${b.y + 40}" text-anchor="middle" class="hash">${esc(c.autor ? `${c.hash} · ${c.autor}` : c.hash)}</text>
      ${etiquetas}</g>`);
    vistos.add(c.hash);
  }

  const resumo = `Você está na ${estado.head}. ${estado.commits.length} commits. Branches: ${Object.keys(estado.branches).join(', ')}.`;
  return `<svg viewBox="0 0 ${largura} ${altura}" style="width:${largura}px;aspect-ratio:${largura}/${altura}" role="img" aria-label="${esc(resumo)}">${caminhos.join('')}${nos.join('')}</svg>`;
}

const prAberto = (estado) => estado.prs.find((p) => p.fase !== 'aceito');
const semPr = (estado) =>
  Object.keys(estado.remoto).find((b) => b !== 'main' && !ehAncestral(estado, estado.remoto[b], estado.remoto.main) && !estado.prs.some((p) => p.branch === b && p.fase !== 'aceito'));

/* O GitHub sugere a mensagem do commit como título */
const tituloDoPr = (estado, branch) =>
  listarAncestrais(estado, estado.remoto[branch]).find((c) => c.branchOrigem === branch && c.parents.length === 1)?.msg || branch;

function desenharGithub(estado, form) {
  const topo = `<div class="gp-topo"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.82-.26.82-.57v-2.04c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.81 5.63-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.69.82.57A12 12 0 0 0 12 .3"/></svg><span>equipe-ti / <strong>portal</strong></span></div>`;
  const de = (b) => `<code>main</code> ← <code>${esc(b)}</code>`;
  let corpo;
  const pr = prAberto(estado);
  const branch = semPr(estado);
  if (pr) {
    const pronto = pr.fase === 'pronto';
    corpo = `<h3>${esc(pr.titulo)} <span>#${pr.n}</span></h3>
      <p><b class="gp-selo aberto">Open</b> ${de(pr.branch)}</p>
      <ul>
        <li class="${pronto ? 'ok' : 'espera'}">${pronto ? 'All checks have passed' : 'Testes rodando…'}</li>
        <li class="${pronto ? 'ok' : 'espera'}">${pronto ? 'Ana aprovou: "Ficou ótimo!"' : 'Ana está revisando…'}</li>
      </ul>
      <button type="button" class="gp-verde" data-gp="merge" ${pronto ? '' : 'disabled'}>Merge pull request</button>`;
  } else if (branch && form === branch) {
    corpo = `<h3>Open a pull request</h3><p>${de(branch)}</p>
      <label>Add a title<input type="text" data-gp-titulo maxlength="80" value="${esc(tituloDoPr(estado, branch))}"></label>
      <button type="button" class="gp-verde" data-gp="criar" data-v="${esc(branch)}">Create pull request</button>`;
  } else if (branch) {
    corpo = `<div class="gp-aviso"><p><strong>${esc(branch)}</strong> had recent pushes</p>
      <button type="button" class="gp-verde" data-gp="abrir" data-v="${esc(branch)}">Compare &amp; pull request</button></div>
      <p>Pull request é o pedido para juntar a sua branch na main.</p>`;
  } else {
    const ultimo = estado.prs.at(-1);
    corpo = ultimo
      ? `<h3>${esc(ultimo.titulo)} <span>#${ultimo.n}</span></h3><p><b class="gp-selo aceito">Merged</b> ${de(ultimo.branch)}</p>
        <p>Pull request successfully merged and closed.</p>
        ${estado.remoto[ultimo.branch] ? `<button type="button" class="gp-cinza" data-gp="apagar" data-v="${esc(ultimo.branch)}">Delete branch</button>` : `<p>A branch ${esc(ultimo.branch)} foi apagada do GitHub.</p>`}`
      : '<h3>Pull requests</h3><p>Nenhum pull request ainda. Quando você enviar uma branch, ela aparece aqui.</p>';
  }
  return `${topo}<div class="gp-corpo">${corpo}</div>`;
}

function desenharFluxo(estado) {
  const st = calcularStatus(estado);
  const pasta = [...st.modificados, ...st.naoRastreados];
  const falta = commitsAFrente(estado, estado.head);
  const caixa = (nome, valor, tom) => `<div class="gf-caixa ${tom}"><strong>${nome}</strong> <span>${esc(valor)}</span></div>`;
  return [
    caixa('Sua pasta', pasta.join(', ') || 'nada mudou', pasta.length ? 'mudou' : ''),
    caixa('Preparado', st.staged.map((s) => s.arq).join(', ') || 'vazio', st.staged.length ? 'pronto' : ''),
    caixa('Commits para enviar', falta ? `${falta} na ${estado.head}` : 'nenhum', falta ? 'salvo' : ''),
  ].join('<i class="gf-seta" aria-hidden="true"></i>');
}

function montarInstancia(container) {
  let vistos = new Set();
  let form = null;
  let relogio = 0;
  let term;
  let duplo;

  const lab = criarLab(container, {
    rotulo: 'Laboratório de Git',
    missoes: MISSOES,
    criarEstado: criarEstadoInicial,
    final: {
      titulo: 'Laboratório concluído',
      texto: 'Você trabalhou como em uma equipe de verdade: branch, commit, pull request e merge. Siga o desenho com o dedo e veja onde as linhas se separam e se juntam.',
    },
    area: `
      <div class="lm-visual git-grafo" data-git="grafo" tabindex="0" role="region" aria-label="Desenho dos commits e branches"></div>
      <div class="git-legenda"><div class="git-fluxo" data-git="fluxo"></div><span><svg viewBox="0 0 14 12" aria-hidden="true"><path d="${NUVEM}" fill="currentColor"/></svg> está no GitHub</span></div>
      ${htmlDuplo(htmlTerminal('Comando Git', ATALHOS), '<div class="gp" data-git="github"></div>', 'GitHub')}`,
    usar: (cmd) => {
      duplo.mostrar('a');
      term.usar(cmd);
    },
    desenhar,
    aoRecomecar: () => {
      vistos = new Set();
      form = null;
      term.inicio();
      duplo.mostrar('a');
      desenhar(lab.estado());
    },
    aoDesfazer: () => term.escrever([{ tipo: 'aviso', txt: 'Voltei para antes da última mudança. Este botão só existe no laboratório.' }]),
  });

  const el = (nome) => lab.raiz.querySelector(`[data-git="${nome}"]`);

  function desenhar(estado) {
    term?.prompt(`portal (<b>${esc(estado.head)}</b>) $`);
    const grafo = lab ? el('grafo') : null;
    if (!grafo) return;
    // o HTML de comparação ignora o que é só animação
    const chave = JSON.stringify([estado.commits.map((c) => c.hash), estado.branches, estado.remoto, estado.head]);
    if (grafo.dataset.chave !== chave) {
      const primeira = !grafo.dataset.chave;
      grafo.dataset.chave = chave;
      grafo.innerHTML = desenharGrafo(estado, vistos);
      grafo.scrollTo({ left: grafo.scrollWidth, behavior: primeira ? 'auto' : 'smooth' });
      if (!primeira) piscar(grafo);
    }
    trocar(el('fluxo'), desenharFluxo(estado));
    if (trocar(el('github'), desenharGithub(estado, form)) && duplo) duplo.avisar('b');

    clearTimeout(relogio);
    if (estado.prs.some((p) => p.fase === 'testando')) {
      relogio = setTimeout(() => {
        lab.estado().prs.forEach((p) => p.fase === 'testando' && (p.fase = 'pronto'));
        lab.redesenhar();
      }, 2200);
    }
  }

  function terminar({ retorno, concluidas }, escrever, commitsAntes) {
    const estado = lab.estado();
    escrever([...retorno, ...(estado.novidades || [])]);
    delete estado.novidades;
    term.missoes(concluidas);
    const vez = MISSOES[estado.missao];
    if (!concluidas.length && vez?.id === 'commit' && estado.commits.length > commitsAntes && estado.head !== 'fix/login') {
      term.escrever([{ tipo: 'aviso', txt: `Este commit foi para a ${estado.head}, mas a missão pede na fix/login. Clique em Desfazer e entre na fix/login antes.` }]);
    } else if (!concluidas.length && estado.missao <= 3 && !correcaoExiste(estado)) {
      term.escrever([{ tipo: 'aviso', txt: 'A correção do login.js foi descartada, e as próximas missões precisam dela. Clique em Desfazer para trazer de volta.' }]);
    }
    if (concluidas.length) duplo.mostrar(vez?.onde === 'painel' && vez.id !== 'entregar' ? 'b' : 'a');
  }

  term = ligarTerminal(lab.raiz, {
    boasVindas: 'Você abriu a pasta do projeto "portal". Digite help para ver todos os comandos.',
    rodar: (cmd, escrever) => {
      if (cmd === 'reset') return lab.recomecar();
      const antes = lab.estado().commits.length;
      terminar(lab.agir((e) => [...executarComando(e, cmd).linhas, ...aconteceu(e)], cmd), escrever, antes);
    },
  });
  duplo = ligarDuplo(lab.raiz);

  el('github').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-gp]');
    if (!b) return;
    const branch = b.dataset.v;
    if (b.dataset.gp === 'abrir') {
      form = branch;
      desenhar(lab.estado());
      el('github').querySelector('input')?.focus({ preventScroll: true });
      return;
    }
    const titulo = el('github').querySelector('[data-gp-titulo]')?.value.trim();
    const acoes = {
      criar: (e) => {
        const n = e.prs.length + 1;
        e.prs.push({ n, branch, titulo: titulo || branch, fase: 'testando' });
        form = null;
        return [{ tipo: 'info', txt: `[GitHub] Pull request #${n} aberto.` }, ...aconteceu(e)];
      },
      merge: (e) => {
        const pr = prAberto(e);
        pr.fase = 'aceito';
        const a = obterCommit(e, e.remoto.main);
        const c = obterCommit(e, e.remoto[pr.branch]);
        const msg = `Merge PR #${pr.n}`;
        const hash = gerarHash(e, msg);
        e.commits.push({ hash, msg, parents: [a.hash, c.hash], branchOrigem: 'main', data: 'Agora', arquivos: mesclarArquivos(e, a, c) });
        e.remoto.main = hash;
        return [{ tipo: 'info', txt: `[GitHub] Pull request #${pr.n} aceito. A ${pr.branch} entrou na main.` }];
      },
      apagar: (e) => {
        delete e.remoto[branch];
        delete e.conhecido[branch];
        return [{ tipo: 'info', txt: `[GitHub] Branch ${branch} apagada do GitHub.` }];
      },
    };
    terminar(lab.agir(acoes[b.dataset.gp]), term.escrever, Infinity);
    el('github').querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
  });

  lab.redesenhar();
}

export { executarComando as executarGit, criarEstadoInicial as estadoGit, aconteceu as equipeGit, MISSOES as MISSOES_GIT };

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
