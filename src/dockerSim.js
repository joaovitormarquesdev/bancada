import './dockerSim.css';

const esc = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

const DOCKER_COMPOSE_YML = [
  'services:',
  '  banco:',
  '    image: postgres:16',
  '    container_name: banco',
  '    environment:',
  '      POSTGRES_DB: loja',
  '      POSTGRES_USER: app',
  '      POSTGRES_PASSWORD: segredo_dev',
  '    ports:',
  '      - "5432:5432"',
  '    volumes:',
  '      - pgdata:/var/lib/postgresql/data',
  '    networks:',
  '      - rede-app',
  '',
  '  api:',
  '    image: api-loja:1.0',
  '    container_name: api',
  '    depends_on:',
  '      - banco',
  '    ports:',
  '      - "3000:3000"',
  '    networks:',
  '      - rede-app',
  '',
  'volumes:',
  '  pgdata:',
  '',
  'networks:',
  '  rede-app:',
  '    driver: bridge',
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
    id: 'ps',
    nivel: 'Base',
    texto: 'Descubra quais contêineres existem no servidor, inclusive os que já pararam',
    dica: 'O comando de listagem de contêineres sem flags só mostra os ativos; adicione a flag que inclui os parados.',
  },
  {
    id: 'run',
    nivel: 'Base',
    texto: 'Suba a imagem nginx:alpine em segundo plano, com nome site, respondendo na porta 8080 do host (porta 80 interna)',
    dica: 'Use o comando de criação e execução com as flags de segundo plano (-d), publicação de porta (-p) e nome (--name).',
  },
  {
    id: 'logs',
    nivel: 'Base',
    texto: 'Confira a saída de inicialização do contêiner site para validar se subiu sem erro',
    dica: 'Use o subcomando que lê o stdout de um contêiner passando o nome dele.',
  },
  {
    id: 'compose',
    nivel: 'Intermediário',
    texto: 'Suba a pilha completa do docker-compose.yml (API + PostgreSQL com volume) em segundo plano',
    dica: 'Rode o comando do Docker Compose para levantar todos os serviços definidos no arquivo com a flag -d.',
  },
  {
    id: 'exec',
    nivel: 'Intermediário',
    texto: 'Execute um comando de inspeção dentro de um contêiner em execução (como hostname, whoami, env ou ls)',
    dica: 'Use o subcomando que abre/executa um processo dentro de um contêiner já ativo, informando o nome e o comando interno.',
  },
  {
    id: 'stop',
    nivel: 'Produção',
    texto: 'Pare o contêiner site com segurança sem apagá-lo',
    dica: 'Use o subcomando que envia o sinal de parada limpa para o contêiner site.',
  },
  {
    id: 'rm',
    nivel: 'Produção',
    texto: 'Limpe o contêiner antigo parado web-nginx para liberar o ambiente',
    dica: 'Use o subcomando de remoção de contêineres apontando para o contêiner parado web-nginx.',
  },
  {
    id: 'compose_down',
    nivel: 'Produção',
    texto: 'Derrube a pilha do Compose preservando os volumes de dados do PostgreSQL',
    dica: 'Use o subcomando do Docker Compose que remove os contêineres e a rede da pilha sem passar a flag de apagar volumes.',
  },
];

const ATALHOS = [
  { rotulo: 'docker images', cmd: 'docker images' },
  { rotulo: 'cat docker-compose.yml', cmd: 'cat docker-compose.yml' },
  { rotulo: 'help', cmd: 'help' },
  { rotulo: 'clear', cmd: 'clear' },
  { rotulo: 'reset', cmd: 'reset', reset: true },
];

function criarEstadoInicial() {
  return {
    imagens: [
      {
        repo: 'nginx',
        tag: 'alpine',
        id: 'a6bd71f48f68',
        criada: '2 weeks ago',
        tamanho: '43.2MB',
      },
      {
        repo: 'postgres',
        tag: '16',
        id: 'f8c2d9a1b04e',
        criada: '3 weeks ago',
        tamanho: '412MB',
      },
      {
        repo: 'api-loja',
        tag: '1.0',
        id: '7d4e19c3b82a',
        criada: '2 days ago',
        tamanho: '128MB',
      },
    ],
    conteineres: [
      {
        id: 'c4a91f02b7e1',
        nome: 'web-nginx',
        imagem: 'nginx:alpine',
        status: 'exited',
        tempo: 'Exited (0) 2 hours ago',
        portas: [{ host: '8081', cont: '80' }],
        volumes: [],
        rede: 'bridge',
        compose: false,
        logs: [
          '2026-04-12T08:10:01Z [nginx] start worker processes',
          '2026-04-12T08:10:02Z [nginx] listening on 0.0.0.0:80',
          '2026-04-12T10:14:22Z [nginx] SIGQUIT received, shutting down gracefully',
        ],
      },
    ],
    redes: new Set(['bridge']),
    volumes: new Set(),
    seqId: 1,
    missoes: {
      ps: false,
      run: false,
      logs: false,
      compose: false,
      exec: false,
      stop: false,
      rm: false,
      compose_down: false,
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

function gerarId(estado, semente) {
  let n = estado.seqId++;
  let id = '';
  const usados = new Set(estado.conteineres.map((c) => c.id));
  do {
    let h1 = (2166136261 ^ n) >>> 0;
    let h2 = (374761393 ^ (n * 17)) >>> 0;
    const txt = `${semente}:${n}:${estado.conteineres.length}`;
    for (let i = 0; i < txt.length; i++) {
      h1 ^= txt.charCodeAt(i);
      h1 = Math.imul(h1, 16777619) >>> 0;
      h2 ^= txt.charCodeAt(i) + i;
      h2 = Math.imul(h2, 668265263) >>> 0;
    }
    id = (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).slice(0, 12);
    n++;
  } while (usados.has(id));
  return id;
}

function normalizarImagem(img) {
  return img.includes(':') ? img : `${img}:latest`;
}

function encontrarConteiner(estado, alvo) {
  if (!alvo) return null;
  return (
    estado.conteineres.find((c) => c.nome === alvo) ||
    estado.conteineres.find((c) => c.id.startsWith(alvo)) ||
    null
  );
}

function formatarPortasTabela(c) {
  if (!c.portas.length) return '';
  if (c.status !== 'running') {
    return c.portas.map((p) => `${p.cont}/tcp`).join(', ');
  }
  return c.portas.map((p) => `0.0.0.0:${p.host}->${p.cont}/tcp`).join(', ');
}

function criarLogsIniciais(imagem, nome) {
  const agora = '2026-04-12T12:00:00Z';
  if (imagem.startsWith('nginx')) {
    return [
      `${agora} [entrypoint] /docker-entrypoint.sh: Configuration complete; ready for start up`,
      `${agora} [nginx] worker processes started for ${nome}`,
      `${agora} [nginx] listening on 0.0.0.0:80 (HTTP/1.1)`,
    ];
  }
  if (imagem.startsWith('postgres')) {
    return [
      `${agora} [postgres] PostgreSQL 16 initializing cluster in /var/lib/postgresql/data`,
      `${agora} [postgres] database system is ready to accept connections on port 5432`,
    ];
  }
  if (imagem.startsWith('api-loja')) {
    return [
      `${agora} [api-loja] carregando rotas da loja...`,
      `${agora} [api-loja] conectado ao banco PostgreSQL em banco:5432 (rede-app)`,
      `${agora} [api-loja] servidor HTTP ativo na porta 3000`,
    ];
  }
  return [
    `${agora} [${nome}] container iniciado com imagem ${imagem}`,
    `${agora} [${nome}] processo principal ativo`,
  ];
}

function formatarTabela(cabecalhos, linhas) {
  const larguras = cabecalhos.map((h, idx) =>
    Math.max(h.length, ...linhas.map((l) => String(l[idx] ?? '').length))
  );
  const montarLinha = (cols) =>
    cols.map((val, idx) => String(val ?? '').padEnd(larguras[idx], ' ')).join('   ').trimEnd();

  return [
    { tipo: 'hdr', txt: montarLinha(cabecalhos) },
    ...linhas.map((l) => ({ tipo: 'info', txt: montarLinha(l) })),
  ];
}

function verificarConflitoPorta(estado, portas, ignorarId = null) {
  for (const p of portas) {
    const conflito = estado.conteineres.find(
      (c) =>
        c.status === 'running' &&
        c.id !== ignorarId &&
        c.portas.some((cp) => cp.host === p.host)
    );
    if (conflito) {
      return { porta: p.host, conteiner: conflito.nome };
    }
  }
  return null;
}

function executarDockerRun(estado, args) {
  let detached = false;
  let nome = '';
  let rede = 'bridge';
  const portas = [];
  const volumes = [];
  let imagem = '';

  for (let i = 0; i < args.length; i++) {
    const tok = args[i];
    if (tok === '-d' || tok === '--detach') {
      detached = true;
    } else if (tok === '-p' || tok === '--publish') {
      const val = args[++i];
      if (!val || !val.includes(':')) {
        return { linhas: [{ tipo: 'err', txt: 'Uso de porta invalido. Exemplo: -p 8080:80' }] };
      }
      const [host, cont] = val.split(':');
      portas.push({ host, cont });
    } else if (tok.startsWith('-p') && tok.length > 2 && tok.includes(':')) {
      const [host, cont] = tok.slice(2).split(':');
      portas.push({ host, cont });
    } else if (tok === '--name') {
      nome = args[++i] || '';
    } else if (tok.startsWith('--name=')) {
      nome = tok.slice('--name='.length);
    } else if (tok === '-v' || tok === '--volume') {
      const val = args[++i];
      if (!val || !val.includes(':')) {
        return { linhas: [{ tipo: 'err', txt: 'Uso de volume invalido. Exemplo: -v dados:/var/lib/data' }] };
      }
      volumes.push(val);
    } else if (tok.startsWith('--volume=')) {
      volumes.push(tok.slice('--volume='.length));
    } else if (tok === '--network' || tok === '--net') {
      rede = args[++i] || 'bridge';
    } else if (tok.startsWith('--network=')) {
      rede = tok.slice('--network='.length);
    } else if (tok === '-e' || tok === '--env') {
      i++;
    } else if (tok.startsWith('-')) {
      continue;
    } else if (!imagem) {
      imagem = tok;
    }
  }

  if (!imagem) {
    return {
      linhas: [
        { tipo: 'err', txt: 'Informe a imagem. Exemplo: docker run -d -p 8080:80 --name site nginx:alpine' },
      ],
    };
  }

  const imagemNorm = normalizarImagem(imagem);
  const [repo, tag] = imagemNorm.split(':');
  const linhas = [];

  const jaExisteImg = estado.imagens.some((im) => im.repo === repo && im.tag === tag);
  if (!jaExisteImg) {
    const imgId = gerarId(estado, imagemNorm);
    estado.imagens.push({
      repo,
      tag,
      id: imgId,
      criada: 'Just now',
      tamanho: '64.5MB',
    });
    linhas.push({ tipo: 'info', txt: `Unable to find image '${imagemNorm}' locally` });
    linhas.push({ tipo: 'info', txt: `${tag}: Pulling from library/${repo}` });
    linhas.push({ tipo: 'info', txt: `Status: Downloaded newer image for ${imagemNorm}` });
  }

  const nomeFinal = nome || `${repo.replace(/[^a-z0-9]/gi, '')}-${estado.seqId}`;
  if (estado.conteineres.some((c) => c.nome === nomeFinal)) {
    return {
      linhas: [
        {
          tipo: 'err',
          txt: `docker: Error response from daemon: Conflict. The container name "/${nomeFinal}" is already in use.`,
        },
        {
          tipo: 'info',
          txt: `Dica: use "docker rm -f ${nomeFinal}" ou escolha outro --name.`,
        },
      ],
    };
  }

  const conflito = verificarConflitoPorta(estado, portas);
  if (conflito) {
    return {
      linhas: [
        {
          tipo: 'err',
          txt: `docker: Error response from daemon: Bind for 0.0.0.0:${conflito.porta} failed: port is already allocated by "${conflito.conteiner}".`,
        },
      ],
    };
  }

  estado.redes.add(rede);
  for (const v of volumes) {
    estado.volumes.add(v.split(':')[0]);
  }

  const id = gerarId(estado, nomeFinal);
  const novo = {
    id,
    nome: nomeFinal,
    imagem: imagemNorm,
    status: 'running',
    tempo: 'Up Less than a second',
    portas,
    volumes,
    rede,
    compose: false,
    logs: criarLogsIniciais(imagemNorm, nomeFinal),
  };

  estado.conteineres.push(novo);

  if (
    detached &&
    imagemNorm.startsWith('nginx') &&
    portas.some((p) => p.host === '8080' && p.cont === '80')
  ) {
    estado.missoes.run = true;
  }

  linhas.push({ tipo: 'ok', txt: `${id}49a8b1c0e2f7a4d9` });
  if (!detached) {
    linhas.push({
      tipo: 'aviso',
      txt: 'Dica: sem -d o terminal ficaria preso aos logs. Aqui o conteiner foi mantido ativo para voce continuar testando.',
    });
  } else {
    const infoPorta = portas.length
      ? ` na porta ${portas.map((p) => `${p.host} -> ${p.cont}`).join(', ')}`
      : '';
    linhas.push({
      tipo: 'info',
      txt: `Conteiner "${nomeFinal}" (${imagemNorm}) rodando em segundo plano${infoPorta}.`,
    });
  }

  return { linhas };
}

function executarDockerCompose(estado, args) {
  const sub = args[0];

  if (sub === 'up') {
    const linhas = [];
    if (!estado.redes.has('rede-app')) {
      estado.redes.add('rede-app');
      linhas.push({ tipo: 'info', txt: '[+] Running 4/4' });
      linhas.push({ tipo: 'ok', txt: ' ✔ Network rede-app      Created' });
    } else {
      linhas.push({ tipo: 'info', txt: '[+] Running 3/3' });
    }

    if (!estado.volumes.has('pgdata')) {
      estado.volumes.add('pgdata');
      linhas.push({ tipo: 'ok', txt: ' ✔ Volume "pgdata"       Created' });
    }

    const definicoes = [
      {
        nome: 'banco',
        imagem: 'postgres:16',
        portas: [{ host: '5432', cont: '5432' }],
        volumes: ['pgdata:/var/lib/postgresql/data'],
        rede: 'rede-app',
      },
      {
        nome: 'api',
        imagem: 'api-loja:1.0',
        portas: [{ host: '3000', cont: '3000' }],
        volumes: [],
        rede: 'rede-app',
      },
    ];

    for (const def of definicoes) {
      const existente = estado.conteineres.find((c) => c.nome === def.nome);
      if (existente) {
        if (existente.status === 'running') {
          linhas.push({ tipo: 'info', txt: ` ✔ Container ${def.nome.padEnd(11, ' ')} Running` });
        } else {
          existente.status = 'running';
          existente.tempo = 'Up Less than a second';
          existente.compose = true;
          existente.rede = def.rede;
          existente.logs.push('2026-04-12T12:05:00Z [compose] container reiniciado via docker compose up');
          linhas.push({ tipo: 'ok', txt: ` ✔ Container ${def.nome.padEnd(11, ' ')} Started` });
        }
      } else {
        const conflito = verificarConflitoPorta(estado, def.portas);
        if (conflito) {
          return {
            linhas: [
              {
                tipo: 'err',
                txt: `Erro ao subir ${def.nome}: porta ${conflito.porta} ja esta em uso por "${conflito.conteiner}".`,
              },
            ],
          };
        }
        estado.conteineres.push({
          id: gerarId(estado, def.nome),
          nome: def.nome,
          imagem: def.imagem,
          status: 'running',
          tempo: 'Up Less than a second',
          portas: def.portas,
          volumes: def.volumes,
          rede: def.rede,
          compose: true,
          logs: criarLogsIniciais(def.imagem, def.nome),
        });
        linhas.push({ tipo: 'ok', txt: ` ✔ Container ${def.nome.padEnd(11, ' ')} Started` });
      }
    }

    estado.missoes.compose = true;
    return { linhas };
  }

  if (sub === 'down') {
    const removerVolumes = args.includes('-v') || args.includes('--volumes');
    const alvos = estado.conteineres.filter((c) => c.compose || c.nome === 'api' || c.nome === 'banco');
    if (!alvos.length && !estado.redes.has('rede-app')) {
      return { linhas: [{ tipo: 'info', txt: 'Nenhum servico do docker-compose.yml esta ativo.' }] };
    }

    const linhas = [{ tipo: 'info', txt: `[+] Running ${alvos.length + 1}/${alvos.length + 1}` }];
    for (const c of alvos) {
      linhas.push({ tipo: 'aviso', txt: ` ✔ Container ${c.nome.padEnd(11, ' ')} Removed` });
    }
    estado.conteineres = estado.conteineres.filter((c) => !alvos.includes(c));

    if (estado.redes.has('rede-app')) {
      estado.redes.delete('rede-app');
      linhas.push({ tipo: 'aviso', txt: ' ✔ Network rede-app      Removed' });
    }

    if (removerVolumes && estado.volumes.has('pgdata')) {
      estado.volumes.delete('pgdata');
      linhas.push({ tipo: 'aviso', txt: ' ✔ Volume "pgdata"       Removed' });
    } else {
      if (estado.volumes.has('pgdata')) {
        linhas.push({
          tipo: 'info',
          txt: 'Volume "pgdata" preservado (os dados do PostgreSQL continuam salvos).',
        });
      }
      if (!removerVolumes) {
        estado.missoes.compose_down = true;
      }
    }

    return { linhas };
  }

  if (sub === 'ps') {
    const lista = estado.conteineres.filter((c) => c.compose || c.nome === 'api' || c.nome === 'banco');
    if (!lista.length) {
      return { linhas: [{ tipo: 'info', txt: 'Nenhum conteiner do Compose rodando.' }] };
    }
    return {
      linhas: formatarTabela(
        ['NAME', 'IMAGE', 'STATUS', 'PORTS'],
        lista.map((c) => [c.nome, c.imagem, c.tempo, formatarPortasTabela(c)])
      ),
    };
  }

  return {
    linhas: [
      {
        tipo: 'err',
        txt: `Subcomando compose nao suportado: ${sub || '(vazio)'}. Use "docker compose up -d", "docker compose ps" ou "docker compose down".`,
      },
    ],
  };
}

function executarDockerExec(estado, args) {
  let idx = 0;
  while (idx < args.length && args[idx].startsWith('-')) {
    idx++;
  }
  const alvo = args[idx];
  const cmdInterno = args.slice(idx + 1);

  if (!alvo || !cmdInterno.length) {
    return {
      linhas: [
        { tipo: 'err', txt: 'Uso: docker exec <conteiner> <comando> (ex: docker exec site nginx -v)' },
      ],
    };
  }

  const c = encontrarConteiner(estado, alvo);
  if (!c) {
    return { linhas: [{ tipo: 'err', txt: `Error response from daemon: No such container: ${alvo}` }] };
  }
  if (c.status !== 'running') {
    return {
      linhas: [
        { tipo: 'err', txt: `Error response from daemon: Container ${c.nome} is not running` },
      ],
    };
  }

  estado.missoes.exec = true;

  const cmdTexto = cmdInterno.join(' ');
  const primeiro = cmdInterno[0];

  if (primeiro === 'whoami') {
    return { linhas: [{ tipo: 'ok', txt: c.imagem.startsWith('postgres') ? 'postgres' : 'root' }] };
  }
  if (primeiro === 'hostname') {
    return { linhas: [{ tipo: 'ok', txt: c.id }] };
  }
  if (primeiro === 'ls') {
    if (c.imagem.startsWith('nginx')) {
      return { linhas: [{ tipo: 'info', txt: 'bin  etc  home  tmp  usr  var' }] };
    }
    if (c.imagem.startsWith('postgres')) {
      return { linhas: [{ tipo: 'info', txt: 'PG_VERSION  base  global  pg_hba.conf  postgresql.conf' }] };
    }
    return { linhas: [{ tipo: 'info', txt: 'package.json  server.js  node_modules' }] };
  }
  if (cmdTexto.includes('nginx -v')) {
    return { linhas: [{ tipo: 'ok', txt: 'nginx version: nginx/1.27.3' }] };
  }
  if (cmdTexto.includes('psql')) {
    return { linhas: [{ tipo: 'ok', txt: 'psql (PostgreSQL) 16.4' }] };
  }
  if (primeiro === 'ping' && cmdInterno[1]) {
    const destino = cmdInterno[1];
    const alvoRede = estado.conteineres.find(
      (x) => x.nome === destino && x.status === 'running' && x.rede === c.rede
    );
    if (alvoRede) {
      return {
        linhas: [
          { tipo: 'ok', txt: `PING ${destino} (172.20.0.2): 56 data bytes` },
          { tipo: 'ok', txt: `64 bytes from 172.20.0.2: seq=0 ttl=64 time=0.24 ms (rede ${c.rede})` },
        ],
      };
    }
    return {
      linhas: [
        { tipo: 'err', txt: `ping: bad address '${destino}' (nao encontrado na rede ${c.rede})` },
      ],
    };
  }
  if (primeiro === 'sh' || primeiro === 'bash') {
    return {
      linhas: [
        {
          tipo: 'aviso',
          txt: `Shell interativo simulado em "${c.nome}". Passe o comando direto, por exemplo: docker exec ${c.nome} hostname`,
        },
      ],
    };
  }
  if (primeiro === 'env') {
    if (c.imagem.startsWith('postgres')) {
      return {
        linhas: [
          { tipo: 'info', txt: 'POSTGRES_DB=loja' },
          { tipo: 'info', txt: 'POSTGRES_USER=app' },
          { tipo: 'info', txt: 'PGDATA=/var/lib/postgresql/data' },
        ],
      };
    }
    return {
      linhas: [
        { tipo: 'info', txt: `HOSTNAME=${c.id}` },
        { tipo: 'info', txt: `IMAGE=${c.imagem}` },
        { tipo: 'info', txt: `NETWORK=${c.rede}` },
      ],
    };
  }

  return {
    linhas: [{ tipo: 'ok', txt: `[${c.nome}] comando executado: ${cmdTexto}` }],
  };
}

function executarComando(estado, entradaBruta) {
  const texto = entradaBruta.trim();
  if (!texto) return { linhas: [], limpar: false, resetou: false };

  const { tokens, aspaAberta } = tokenizarComando(texto);
  if (aspaAberta) {
    return { linhas: [{ tipo: 'err', txt: 'Erro de sintaxe: feche as aspas do comando.' }] };
  }

  const cmd = tokens[0];
  const args = tokens.slice(1);

  if (cmd === 'clear') {
    return { linhas: [], limpar: true };
  }

  if (cmd === 'reset') {
    return {
      linhas: [{ tipo: 'aviso', txt: 'Ambiente Docker reiniciado para o estado inicial.' }],
      resetou: true,
    };
  }

  if (cmd === 'help') {
    return {
      linhas: [
        { tipo: 'hdr', txt: 'Comandos disponiveis no Docker Sandbox:' },
        { tipo: 'info', txt: '  docker ps [-a]                         lista conteineres ativos (ou todos com -a)' },
        { tipo: 'info', txt: '  docker images                          lista as imagens baixadas localmente' },
        { tipo: 'info', txt: '  docker run -d -p 8080:80 --name site nginx:alpine' },
        { tipo: 'info', txt: '                                         cria e sobe um conteiner' },
        { tipo: 'info', txt: '  docker logs <nome>                     mostra os logs do conteiner' },
        { tipo: 'info', txt: '  docker exec <nome> <cmd>               roda um comando dentro do conteiner' },
        { tipo: 'info', txt: '  docker stop <nome> / start <nome>      para ou inicia um conteiner' },
        { tipo: 'info', txt: '  docker rm [-f] <nome>                  remove um conteiner' },
        { tipo: 'info', txt: '  docker compose up -d / down / ps       sobe ou derruba api + banco juntos' },
        { tipo: 'info', txt: '  cat docker-compose.yml                 mostra o arquivo do Compose' },
        { tipo: 'info', txt: '  ls, clear, reset                       utilitarios da pasta e do terminal' },
      ],
    };
  }

  if (cmd === 'ls') {
    return { linhas: [{ tipo: 'info', txt: 'docker-compose.yml' }] };
  }

  if (cmd === 'cat') {
    if (args[0] === 'docker-compose.yml' || args[0] === 'compose.yml') {
      return {
        linhas: DOCKER_COMPOSE_YML.split('\n').map((l) => ({ tipo: 'info', txt: l })),
      };
    }
    return {
      linhas: [{ tipo: 'err', txt: `cat: ${args[0] || '(arquivo)'}: No such file or directory` }],
    };
  }

  if (cmd === 'docker-compose') {
    return executarDockerCompose(estado, args);
  }

  if (cmd !== 'docker') {
    return {
      linhas: [{ tipo: 'err', txt: `Comando nao reconhecido: ${cmd}. Digite "help" para ver a lista.` }],
    };
  }

  const sub = args[0];
  const subArgs = args.slice(1);

  if (!sub) {
    return {
      linhas: [{ tipo: 'info', txt: 'Uso: docker <comando>. Digite "help" para ver os comandos.' }],
    };
  }

  if (sub === 'ps') {
    const todos = subArgs.includes('-a') || subArgs.includes('--all');
    if (todos) {
      estado.missoes.ps = true;
    }
    const lista = todos
      ? estado.conteineres
      : estado.conteineres.filter((c) => c.status === 'running');

    if (!lista.length) {
      return {
        linhas: [
          ...formatarTabela(['CONTAINER ID', 'IMAGE', 'STATUS', 'PORTS', 'NAMES'], []),
          {
            tipo: 'info',
            txt: todos
              ? '(nenhum conteiner criado)'
              : '(nenhum conteiner rodando; use "docker ps -a" para ver os parados)',
          },
        ],
      };
    }

    return {
      linhas: formatarTabela(
        ['CONTAINER ID', 'IMAGE', 'STATUS', 'PORTS', 'NAMES'],
        lista.map((c) => [c.id, c.imagem, c.tempo, formatarPortasTabela(c), c.nome])
      ),
    };
  }

  if (sub === 'images' || (sub === 'image' && subArgs[0] === 'ls')) {
    return {
      linhas: formatarTabela(
        ['REPOSITORY', 'TAG', 'IMAGE ID', 'CREATED', 'SIZE'],
        estado.imagens.map((im) => [im.repo, im.tag, im.id, im.criada, im.tamanho])
      ),
    };
  }

  if (sub === 'run') {
    return executarDockerRun(estado, subArgs);
  }

  if (sub === 'logs') {
    const alvo = subArgs.find((a) => !a.startsWith('-'));
    if (!alvo) {
      return { linhas: [{ tipo: 'err', txt: 'Uso: docker logs <nome-ou-id>' }] };
    }
    const c = encontrarConteiner(estado, alvo);
    if (!c) {
      return { linhas: [{ tipo: 'err', txt: `Error response from daemon: No such container: ${alvo}` }] };
    }
    if (c.nome === 'site') {
      estado.missoes.logs = true;
    }
    return {
      linhas: c.logs.map((l) => ({ tipo: 'info', txt: l })),
    };
  }

  if (sub === 'exec') {
    return executarDockerExec(estado, subArgs);
  }

  if (sub === 'inspect') {
    const alvo = subArgs.find((a) => !a.startsWith('-'));
    if (!alvo) {
      return { linhas: [{ tipo: 'err', txt: 'Uso: docker inspect <nome-ou-id>' }] };
    }
    const c = encontrarConteiner(estado, alvo);
    if (!c) {
      return { linhas: [{ tipo: 'err', txt: `Error: No such object: ${alvo}` }] };
    }
    const json = JSON.stringify([
      {
        Id: c.id,
        Name: '/' + c.nome,
        Image: c.imagem,
        State: { Status: c.status, Running: c.status === 'running' },
        NetworkSettings: {
          Networks: { [c.rede || 'bridge']: { IPAddress: c.ip || '172.18.0.2' } },
          Ports: c.portas || [],
        },
        Mounts: c.volumes || [],
      },
    ], null, 2);
    return { linhas: json.split('\n').map((l) => ({ tipo: 'info', txt: l })) };
  }

  if (sub === 'stop') {
    const alvo = subArgs[0];
    if (!alvo) {
      return { linhas: [{ tipo: 'err', txt: 'Uso: docker stop <nome-ou-id>' }] };
    }
    const c = encontrarConteiner(estado, alvo);
    if (!c) {
      return { linhas: [{ tipo: 'err', txt: `Error response from daemon: No such container: ${alvo}` }] };
    }
    if (c.status === 'exited') {
      return { linhas: [{ tipo: 'info', txt: `${c.nome} ja estava parado.` }] };
    }
    c.status = 'exited';
    c.tempo = 'Exited (0) Just now';
    c.logs.push(`2026-04-12T12:10:00Z [${c.nome}] SIGTERM recebido, encerrado com seguranca`);
    if (c.nome === 'site') {
      estado.missoes.stop = true;
    }
    return {
      linhas: [{ tipo: 'ok', txt: c.nome }],
    };
  }

  if (sub === 'start') {
    const alvo = subArgs[0];
    if (!alvo) {
      return { linhas: [{ tipo: 'err', txt: 'Uso: docker start <nome-ou-id>' }] };
    }
    const c = encontrarConteiner(estado, alvo);
    if (!c) {
      return { linhas: [{ tipo: 'err', txt: `Error response from daemon: No such container: ${alvo}` }] };
    }
    if (c.status === 'running') {
      return { linhas: [{ tipo: 'info', txt: `${c.nome} ja esta rodando.` }] };
    }
    const conflito = verificarConflitoPorta(estado, c.portas, c.id);
    if (conflito) {
      return {
        linhas: [
          {
            tipo: 'err',
            txt: `Error response from daemon: port ${conflito.porta} is already allocated by "${conflito.conteiner}".`,
          },
        ],
      };
    }
    c.status = 'running';
    c.tempo = 'Up Less than a second';
    c.logs.push(`2026-04-12T12:12:00Z [${c.nome}] container iniciado novamente`);
    return {
      linhas: [{ tipo: 'ok', txt: c.nome }],
    };
  }

  if (sub === 'rm') {
    const forcar = subArgs.includes('-f') || subArgs.includes('--force');
    const alvo = subArgs.find((a) => !a.startsWith('-'));
    if (!alvo) {
      return { linhas: [{ tipo: 'err', txt: 'Uso: docker rm [-f] <nome-ou-id>' }] };
    }
    const c = encontrarConteiner(estado, alvo);
    if (!c) {
      return { linhas: [{ tipo: 'err', txt: `Error response from daemon: No such container: ${alvo}` }] };
    }
    if (c.status === 'running' && !forcar) {
      return {
        linhas: [
          {
            tipo: 'err',
            txt: `Error response from daemon: You cannot remove a running container ${c.nome}. Stop the container before attempting removal or force remove (-f).`,
          },
        ],
      };
    }
    estado.conteineres = estado.conteineres.filter((x) => x.id !== c.id);
    if (c.nome === 'web-nginx') {
      estado.missoes.rm = true;
    }
    return {
      linhas: [{ tipo: 'ok', txt: c.nome }],
    };
  }

  if (sub === 'compose') {
    return executarDockerCompose(estado, subArgs);
  }

  return {
    linhas: [
      { tipo: 'err', txt: `docker: '${sub}' is not a docker command. Digite "help" para ver os comandos.` },
    ],
  };
}

function renderizarCardsConteineres(estado) {
  if (!estado.conteineres.length) {
    return '<div class="docker-sim-vazio">Nenhum contêiner criado no momento. Use docker run ou docker compose up -d.</div>';
  }

  return estado.conteineres
    .map((c) => {
      const portaTxt = c.portas.length
        ? c.portas.map((p) => `${p.host} -> ${p.cont}`).join(', ')
        : 'nenhuma';
      const volTxt = c.volumes.length ? c.volumes.join(', ') : 'sem volume';
      const clsEstado = c.status === 'running' ? 'running' : 'exited';

      return `
        <article class="docker-sim-card ${clsEstado}">
          <div class="docker-sim-card-topo">
            <span class="docker-sim-card-nome" title="${esc(c.nome)}">${esc(c.nome)}</span>
            <span class="docker-sim-estado ${clsEstado}">
              <i class="docker-sim-estado-dot" aria-hidden="true"></i>${esc(c.status)}
            </span>
          </div>
          <div class="docker-sim-meta">
            <div class="docker-sim-meta-linha">
              <span class="docker-sim-meta-k">img:</span>
              <span class="docker-sim-meta-v" title="${esc(c.imagem)}">${esc(c.imagem)}</span>
            </div>
            <div class="docker-sim-meta-linha">
              <span class="docker-sim-meta-k">porta:</span>
              <span class="docker-sim-meta-v porta" title="${esc(portaTxt)}">${esc(portaTxt)}</span>
            </div>
            <div class="docker-sim-meta-linha">
              <span class="docker-sim-meta-k">vol:</span>
              <span class="docker-sim-meta-v vol" title="${esc(volTxt)}">${esc(volTxt)}</span>
            </div>
            <div class="docker-sim-meta-linha">
              <span class="docker-sim-meta-k">rede:</span>
              <span class="docker-sim-meta-v rede" title="${esc(c.rede)}">${esc(c.rede)}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function montarInstancia(container) {
  let estado = criarEstadoInicial();
  const historico = [];
  let histIdx = 0;

  container.innerHTML = `
    <section class="docker-sim" aria-label="Docker Sandbox interativo">
      <header class="docker-sim-topo">
        <div class="docker-sim-titulo">
          <span>Docker Sandbox</span>
          <span class="docker-sim-badge">ao vivo</span>
        </div>
        <div class="docker-sim-status-topo">
          <span class="docker-sim-pill rodando" data-dk-rodando>0 rodando</span>
          <span class="docker-sim-pill parado" data-dk-parados>1 parado</span>
          <span class="docker-sim-pill imagens" data-dk-imagens>3 imagens</span>
        </div>
      </header>

      <div class="docker-sim-painel">
        <div class="docker-sim-painel-cab">
          <span class="docker-sim-sub">Contêineres ao vivo</span>
          <div class="docker-sim-legenda">
            <span class="docker-sim-leg-item"><i class="docker-sim-leg-ponto running"></i>running</span>
            <span class="docker-sim-leg-item"><i class="docker-sim-leg-ponto exited"></i>exited</span>
          </div>
        </div>
        <div class="docker-sim-grade" data-dk-grade></div>
        <details class="dk-files-box">
          <summary>Ver arquivos do projeto (docker-compose.yml &amp; Dockerfile)</summary>
          <div class="dk-files-grid">
            <pre><code># docker-compose.yml
services:
  api:
    build: .
    ports: ["3000:3000"]
    env_file: [.env]
    depends_on: [db]
  db:
    image: postgres:16-alpine
    volumes: ["pg_data:/var/lib/postgresql/data"]</code></pre>
            <pre><code># Dockerfile (api)
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]</code></pre>
          </div>
        </details>
      </div>

      <div class="docker-sim-term">
        <div class="docker-sim-atalhos" data-dk-atalhos>
          ${ATALHOS.map(
            (a) =>
              `<button type="button" class="docker-sim-atalho${a.reset ? ' reset' : ''}" data-cmd="${esc(a.cmd)}">${esc(a.rotulo)}</button>`
          ).join('')}
        </div>
        <div class="docker-sim-saida" data-dk-saida aria-live="polite"></div>
        <form class="docker-sim-prompt-form" data-dk-form autocomplete="off">
          <label class="docker-sim-prompt-label">devops@servidor:<span>~/app</span>$</label>
          <input
            class="docker-sim-input"
            type="text"
            data-dk-input
            placeholder="Digite um comando docker (ou help) e aperte Enter"
            aria-label="Comando Docker"
            spellcheck="false"
            autocapitalize="off"
            autocomplete="off"
          />
          <button type="submit" class="docker-sim-enviar">Executar</button>
        </form>
      </div>

      <div class="docker-sim-missoes">
        <div class="docker-sim-missoes-cab">
          <span class="docker-sim-sub">Missões práticas (digite os comandos no terminal acima)</span>
          <span class="docker-sim-progresso" data-dk-progresso>0/8 concluídas</span>
        </div>
        <ul class="docker-sim-lista" data-dk-lista></ul>
      </div>
    </section>
  `;

  const elRodando = container.querySelector('[data-dk-rodando]');
  const elParados = container.querySelector('[data-dk-parados]');
  const elImagens = container.querySelector('[data-dk-imagens]');
  const elGrade = container.querySelector('[data-dk-grade]');
  const elLista = container.querySelector('[data-dk-lista]');
  const elProgresso = container.querySelector('[data-dk-progresso]');
  const elSaida = container.querySelector('[data-dk-saida]');
  const elForm = container.querySelector('[data-dk-form]');
  const elInput = container.querySelector('[data-dk-input]');
  const elAtalhos = container.querySelector('[data-dk-atalhos]');

  function escreverLinhas(linhas) {
    for (const l of linhas) {
      const p = document.createElement('div');
      p.className = `docker-sim-linha ${l.tipo || 'info'}`;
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
        txt: 'Daemon Docker pronto. Ja existem 3 imagens locais (nginx:alpine, postgres:16, api-loja:1.0), 1 conteiner parado (web-nginx) e um docker-compose.yml na pasta.',
      },
      {
        tipo: 'info',
        txt: 'Complete as 8 missões abaixo ou teste comandos livremente (digite "help" para ver todos).',
      },
    ]);
  }

  function atualizarUI() {
    const qtdRodando = estado.conteineres.filter((c) => c.status === 'running').length;
    const qtdParados = estado.conteineres.length - qtdRodando;
    elRodando.textContent = `${qtdRodando} rodando`;
    elParados.textContent = `${qtdParados} parado${qtdParados === 1 ? '' : 's'}`;
    elImagens.textContent = `${estado.imagens.length} imagens`;

    elGrade.innerHTML = renderizarCardsConteineres(estado);

    const feitas = MISSOES.filter((m) => estado.missoes[m.id]).length;
    elProgresso.textContent = `${feitas}/${MISSOES.length} concluídas`;
    elProgresso.className = `docker-sim-progresso${feitas === MISSOES.length ? ' completo' : ''}`;

    elLista.innerHTML = MISSOES.map((m, idx) => {
      const ok = Boolean(estado.missoes[m.id]);
      return `
        <li>
          <div class="docker-sim-missao${ok ? ' feita' : ''}">
            <span class="docker-sim-missao-check" aria-hidden="true">${ok ? '✓' : idx + 1}</span>
            <div class="sim-missao-corpo">
              <span class="docker-sim-missao-txt">${renderBadgeNivel(m.nivel)}${esc(m.texto)}</span>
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
        html: `<span class="docker-sim-ps1">devops@servidor</span>:<span class="docker-sim-ps1-dir">~/app</span>$ ${esc(limpo)}`,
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

export function montarDockerSim(raiz = document) {
  const alvos = [];
  if (raiz instanceof Element && raiz.matches('[data-docker-sim]')) {
    alvos.push(raiz);
  } else if (raiz && typeof raiz.querySelectorAll === 'function') {
    alvos.push(...raiz.querySelectorAll('[data-docker-sim]'));
  }

  for (const el of alvos) {
    if (el.dataset.dockerSimMontado === '1') continue;
    el.dataset.dockerSimMontado = '1';
    montarInstancia(el);
  }
}
