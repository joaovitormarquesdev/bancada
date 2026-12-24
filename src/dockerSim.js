import './dockerSim.css';
import { criarLab, esc, htmlDuplo, htmlTerminal, ligarDuplo, ligarTerminal, piscar, trocar } from './lab.js';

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

const DOCKERFILE = ['FROM node:22-alpine', 'WORKDIR /app', 'COPY package*.json ./', 'RUN npm ci --omit=dev', 'COPY . .', 'EXPOSE 3000', 'CMD ["node", "server.js"]'].join('\n');

const doSite = (e) => e.conteineres.find((c) => c.nome === 'site');
const pilhaNoAr = (e) => ['api', 'banco'].every((n) => e.conteineres.some((c) => c.nome === n && c.status === 'running'));

/* `ok` olha o resultado, não o comando exato, porque há mais de um jeito certo de fazer. */
const MISSOES = [
  {
    id: 'ps', etapa: 'Coloque um site no ar', titulo: 'Veja o que existe',
    texto: 'Liste todos os contêineres do servidor, inclusive os que já pararam.',
    dica: 'O docker ps mostra só os que estão rodando. Uma opção faz ele mostrar todos.',
    cmds: ['docker ps -a'],
    feito: 'Existe um contêiner antigo parado: o web-nginx.',
    ok: (e) => e.usou.ps,
  },
  {
    id: 'run', etapa: 'Coloque um site no ar', titulo: 'Suba um site',
    texto: 'Rode a imagem nginx:alpine em segundo plano, com o nome site. A porta 8080 do servidor deve levar à porta 80 do contêiner.',
    dica: 'No docker run, -d roda em segundo plano, --name dá o nome e -p liga as portas, no formato servidor:contêiner.',
    cmds: ['docker run -d --name site -p 8080:80 nginx:alpine'],
    feito: 'O navegador ao lado já abre o site.',
    ok: (e) => {
      const c = doSite(e);
      return c?.status === 'running' && c.imagem.startsWith('nginx') && c.portas.some((p) => p.host === '8080' && p.cont === '80');
    },
  },
  {
    id: 'logs', etapa: 'Coloque um site no ar', titulo: 'Leia os registros',
    texto: 'Confira se o contêiner site começou sem erro.',
    dica: 'Os registros de um programa se chamam "logs" em inglês. Informe o nome do contêiner.',
    cmds: ['docker logs site'],
    feito: 'Quando algo não abre, comece sempre pelos logs.',
    ok: (e) => e.usou.logs,
  },
  {
    id: 'exec', etapa: 'Coloque um site no ar', titulo: 'Entre no contêiner',
    texto: 'Rode o comando hostname dentro do contêiner site.',
    dica: 'O docker exec roda um comando lá dentro. Primeiro vai o nome do contêiner, depois o comando.',
    cmds: ['docker exec site hostname'],
    feito: 'Por dentro, o contêiner se comporta como outra máquina.',
    ok: (e) => e.usou.exec,
  },
  {
    id: 'compose', etapa: 'Suba a loja completa', titulo: 'Suba tudo de uma vez',
    texto: 'O docker-compose.yml descreve a loja: uma API e um banco de dados. Suba os dois em segundo plano.',
    dica: 'O docker compose tem o comando "up". A opção -d deixa em segundo plano.',
    cmds: ['docker compose up -d'],
    feito: 'Nasceram dois contêineres, uma rede e um volume para guardar os dados.',
    ok: pilhaNoAr,
  },
  {
    id: 'ping', etapa: 'Suba a loja completa', titulo: 'Teste a conversa',
    texto: 'Dentro da api, faça um ping no banco. Eles se acham pelo nome porque estão na mesma rede.',
    dica: 'É o docker exec de novo: nome do contêiner, depois ping e o nome do outro.',
    cmds: ['docker exec api ping banco'],
    feito: 'Na mesma rede, o nome do contêiner funciona como endereço.',
    ok: (e) => e.usou.ping,
  },
  {
    id: 'stop', etapa: 'Faça a limpeza', titulo: 'Pare o site',
    texto: 'Pare o contêiner site sem apagar.',
    dica: 'É o contrário de start.',
    cmds: ['docker stop site'],
    feito: 'O contêiner continua lá, mas o navegador não abre mais o site.',
    ok: (e) => doSite(e)?.status === 'exited',
  },
  {
    id: 'rm', etapa: 'Faça a limpeza', titulo: 'Apague o antigo',
    texto: 'Remova o contêiner web-nginx, que não serve mais.',
    dica: 'O comando é a abreviação de "remove".',
    cmds: ['docker rm web-nginx'],
    feito: 'A imagem nginx continua guardada. Só o contêiner saiu.',
    ok: (e) => !e.conteineres.some((c) => c.nome === 'web-nginx'),
  },
  {
    id: 'compose_down', etapa: 'Faça a limpeza', titulo: 'Derrube a loja',
    texto: 'Tire a loja do ar, mas não perca os dados do banco.',
    dica: 'É o contrário de "up". Não use a opção -v, que apaga os volumes.',
    cmds: ['docker compose down'],
    feito: 'Os contêineres sumiram, e o volume pgdata continua com os dados.',
    ok: (e) => e.volumes.includes('pgdata') && !e.conteineres.some((c) => c.compose),
  },
];

const ATALHOS = ['docker images', 'cat docker-compose.yml', 'help', 'clear'];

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
    redes: ['bridge'],
    volumes: [],
    seqId: 1,
    usou: {},
  };
}

const incluir = (lista, item) => lista.includes(item) || lista.push(item);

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

const COM_VALOR = new Set(['-p', '--publish', '--name', '-v', '--volume', '--network', '--net', '-e', '--env', '--env-file', '--restart', '--mount', '-w', '--workdir', '-u', '--user', '-m', '--memory', '--cpus', '-h', '--hostname', '--entrypoint', '-l', '--label']);
// volume tem nome; o que começa com ponto, barra ou ~ é uma pasta do servidor (bind mount)
const ehVolume = (v) => /^[a-z0-9]/i.test(v);
// imagens sem um serviço rodando: fazem o que foi pedido e param
const SEM_SERVICO = /^(alpine|ubuntu|debian|busybox|hello-world|node|python)$/;

function executarDockerRun(estado, args) {
  let detached = false;
  let nome = '';
  let rede = 'bridge';
  const portas = [];
  const volumes = [];
  let imagem = '';

  const env = {};
  let apagarNoFim = false;
  let i = 0;
  for (; i < args.length && !imagem; i++) {
    let tok = args[i];
    let val;
    if (!tok.startsWith('-')) {
      imagem = tok;
      continue;
    }
    if (tok.startsWith('--') && tok.includes('=')) [tok, val] = [tok.slice(0, tok.indexOf('=')), tok.slice(tok.indexOf('=') + 1)];
    else if (/^-p\S*\d/.test(tok)) [tok, val] = ['-p', tok.slice(2)];
    else if (/^-[a-z]{2,}$/.test(tok)) {
      // opções curtas juntas, como -it e -dp
      if (tok.includes('d')) detached = true;
      const ultima = `-${tok.at(-1)}`;
      if (!COM_VALOR.has(ultima)) continue;
      tok = ultima;
    }
    if (COM_VALOR.has(tok) && val === undefined) {
      val = args[++i];
      if (val === undefined) return { linhas: [{ tipo: 'err', txt: `flag needs an argument: ${tok}` }] };
    }
    if (tok === '-d' || tok === '--detach') detached = true;
    else if (tok === '--rm') apagarNoFim = true;
    else if (tok === '--name') nome = val;
    else if (tok === '--network' || tok === '--net') rede = val;
    else if (tok === '-e' || tok === '--env') env[val.split('=')[0]] = val.split('=').slice(1).join('=');
    else if (tok === '-p' || tok === '--publish') {
      // aceita 8080:80 e também 127.0.0.1:8080:80
      const [cont, host] = val.replace(/\/(tcp|udp)$/, '').split(':').reverse();
      const vale = (n) => /^\d+$/.test(n || '') && +n > 0 && +n < 65536;
      if (!vale(cont) || !vale(host)) return { linhas: [{ tipo: 'err', txt: `docker: invalid port: ${val}. Exemplo: -p 8080:80, sempre servidor:contêiner.` }] };
      portas.push({ host, cont });
    } else if (tok === '-v' || tok === '--volume') {
      if (!val.includes(':')) return { linhas: [{ tipo: 'err', txt: 'Uso de volume inválido. Exemplo: -v dados:/var/lib/data' }] };
      volumes.push(val);
    }
  }
  const comando = args.slice(i);

  if (!imagem) {
    return {
      linhas: [
        { tipo: 'err', txt: 'Informe a imagem. Exemplo: docker run -d -p 8080:80 --name site nginx:alpine' },
      ],
    };
  }

  if (!estado.redes.includes(rede)) {
    return { linhas: [{ tipo: 'err', txt: `docker: Error response from daemon: network ${rede} not found.` }, { tipo: 'info', txt: `Crie a rede antes: docker network create ${rede}` }] };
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

  for (const v of volumes) {
    const origem = v.split(':')[0];
    if (ehVolume(origem)) incluir(estado.volumes, origem);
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

  if (repo === 'postgres' && !env.POSTGRES_PASSWORD && env.POSTGRES_HOST_AUTH_METHOD !== 'trust') {
    Object.assign(novo, { status: 'exited', tempo: 'Exited (1) Less than a second ago', logs: ['Error: Database is uninitialized and superuser password is not specified.', '       You must specify POSTGRES_PASSWORD to a non-empty value for the superuser.'] });
    estado.conteineres.push(novo);
    return { linhas: [...linhas, { tipo: 'ok', txt: `${id}49a8b1c0e2f7a4d9` }, { tipo: 'aviso', txt: `O contêiner "${nomeFinal}" parou logo depois de subir. Veja o motivo com: docker logs ${nomeFinal}` }] };
  }
  if (comando.length || SEM_SERVICO.test(repo)) {
    const saida = repo === 'hello-world' ? ['Hello from Docker!', 'This message shows that your installation appears to be working correctly.']
      : comando[0] === 'echo' ? [comando.slice(1).join(' ')]
      : comando[0] === 'ls' ? ['bin    dev    etc    home   lib    media  mnt    opt    proc   root   run    sbin   srv    sys    tmp    usr    var']
      : comando[0] === 'hostname' ? [id] : [];
    Object.assign(novo, { status: 'exited', tempo: 'Exited (0) Less than a second ago', logs: saida });
    if (!apagarNoFim) estado.conteineres.push(novo);
    return { linhas: [...linhas, ...(detached ? [`${id}49a8b1c0e2f7a4d9`] : saida).map((txt) => ({ tipo: 'ok', txt })), { tipo: 'info', txt: `O comando terminou, então o contêiner parou.${apagarNoFim ? ' O --rm já o apagou.' : ' Ele aparece no docker ps -a.'}` }] };
  }

  estado.conteineres.push(novo);

  linhas.push({ tipo: 'ok', txt: `${id}49a8b1c0e2f7a4d9` });
  if (!detached) {
    linhas.push({
      tipo: 'aviso',
      txt: 'Dica: sem -d o terminal ficaria preso aos logs. Aqui o contêiner foi mantido ativo para você continuar testando.',
    });
  } else {
    const infoPorta = portas.length
      ? ` na porta ${portas.map((p) => `${p.host} -> ${p.cont}`).join(', ')}`
      : '';
    linhas.push({
      tipo: 'info',
      txt: `Contêiner "${nomeFinal}" (${imagemNorm}) rodando em segundo plano${infoPorta}.`,
    });
  }

  return { linhas };
}

function executarDockerCompose(estado, args) {
  const sub = args[0];

  if (sub === 'up') {
    const linhas = [];
    if (!estado.redes.includes('rede-app')) {
      incluir(estado.redes, 'rede-app');
      linhas.push({ tipo: 'info', txt: '[+] Running 4/4' });
      linhas.push({ tipo: 'ok', txt: ' ✔ Network rede-app      Created' });
    } else {
      linhas.push({ tipo: 'info', txt: '[+] Running 3/3' });
    }

    if (!estado.volumes.includes('pgdata')) {
      incluir(estado.volumes, 'pgdata');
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
                txt: `Erro ao subir ${def.nome}: porta ${conflito.porta} já está em uso por "${conflito.conteiner}".`,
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

    return { linhas };
  }

  if (sub === 'down') {
    const removerVolumes = args.includes('-v') || args.includes('--volumes');
    const alvos = estado.conteineres.filter((c) => c.compose || c.nome === 'api' || c.nome === 'banco');
    if (!alvos.length && !estado.redes.includes('rede-app')) {
      return { linhas: [{ tipo: 'info', txt: 'Nenhum serviço do docker-compose.yml está ativo.' }] };
    }

    const linhas = [{ tipo: 'info', txt: `[+] Running ${alvos.length + 1}/${alvos.length + 1}` }];
    for (const c of alvos) {
      linhas.push({ tipo: 'aviso', txt: ` ✔ Container ${c.nome.padEnd(11, ' ')} Removed` });
    }
    estado.conteineres = estado.conteineres.filter((c) => !alvos.includes(c));

    if (estado.redes.includes('rede-app')) {
      estado.redes = estado.redes.filter((x) => x !== 'rede-app');
      linhas.push({ tipo: 'aviso', txt: ' ✔ Network rede-app      Removed' });
    }

    if (removerVolumes && estado.volumes.includes('pgdata')) {
      estado.volumes = estado.volumes.filter((x) => x !== 'pgdata');
      linhas.push({ tipo: 'aviso', txt: ' ✔ Volume "pgdata"       Removed' });
    } else {
      if (estado.volumes.includes('pgdata')) {
        linhas.push({
          tipo: 'info',
          txt: 'Volume "pgdata" preservado (os dados do PostgreSQL continuam salvos).',
        });
      }
    }

    return { linhas };
  }

  if (sub === 'ps') {
    const lista = estado.conteineres.filter((c) => c.compose || c.nome === 'api' || c.nome === 'banco');
    if (!lista.length) {
      return { linhas: [{ tipo: 'info', txt: 'Nenhum contêiner do Compose rodando.' }] };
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
        txt: `Subcomando compose não suportado: ${sub || '(vazio)'}. Use "docker compose up -d", "docker compose ps" ou "docker compose down".`,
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
        { tipo: 'err', txt: 'Uso: docker exec <contêiner> <comando> (ex: docker exec site nginx -v)' },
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

  if (c.nome === 'site') estado.usou.exec = true;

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
    if (destino === 'localhost' || destino === '127.0.0.1') return { linhas: [{ tipo: 'ok', txt: '64 bytes from 127.0.0.1: seq=0 ttl=64 time=0.04 ms' }, { tipo: 'info', txt: 'localhost, aqui dentro, é o próprio contêiner, e não o servidor.' }] };
    const alvoRede = estado.conteineres.find(
      (x) => x.nome === destino && x.status === 'running' && x.rede === c.rede
    );
    // a rede bridge padrão não tem DNS: os nomes só funcionam em rede criada por você ou pelo Compose
    if (alvoRede && c.rede === 'bridge') {
      return { linhas: [{ tipo: 'err', txt: `ping: bad address '${destino}'` }, { tipo: 'info', txt: 'Na rede bridge padrão, os contêineres não se acham pelo nome. Crie uma rede com docker network create e use --network nos dois.' }] };
    }
    if (alvoRede) {
      if (c.nome === 'api' && destino === 'banco') estado.usou.ping = true;
      return {
        linhas: [
          { tipo: 'ok', txt: `PING ${destino} (172.20.0.2): 56 data bytes` },
          { tipo: 'ok', txt: `64 bytes from 172.20.0.2: seq=0 ttl=64 time=0.24 ms (rede ${c.rede})` },
        ],
      };
    }
    return {
      linhas: [
        { tipo: 'err', txt: `ping: bad address '${destino}' (não encontrado na rede ${c.rede})` },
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
  if (!texto) return { linhas: [] };

  const { tokens, aspaAberta } = tokenizarComando(texto);
  if (aspaAberta) {
    return { linhas: [{ tipo: 'err', txt: 'Erro de sintaxe: feche as aspas do comando.' }] };
  }

  const cmd = tokens[0];
  const args = tokens.slice(1);

  if (cmd === 'help') {
    return {
      linhas: [
        { tipo: 'hdr', txt: 'Comandos disponíveis no Docker Sandbox:' },
        { tipo: 'info', txt: '  docker ps [-a]                         lista contêineres ativos (ou todos com -a)' },
        { tipo: 'info', txt: '  docker images                          lista as imagens baixadas localmente' },
        { tipo: 'info', txt: '  docker run -d -p 8080:80 --name site nginx:alpine' },
        { tipo: 'info', txt: '                                         cria e sobe um contêiner' },
        { tipo: 'info', txt: '  docker logs <nome>                     mostra os logs do contêiner' },
        { tipo: 'info', txt: '  docker exec <nome> <cmd>               roda um comando dentro do contêiner' },
        { tipo: 'info', txt: '  docker stop <nome> / start <nome>      para ou inicia um contêiner' },
        { tipo: 'info', txt: '  docker rm [-f] <nome>                  remove um contêiner' },
        { tipo: 'info', txt: '  docker network ls / create / rm        cuida das redes (volume funciona igual)' },
        { tipo: 'info', txt: '  docker pull <imagem> / restart <nome>  baixa uma imagem ou reinicia um contêiner' },
        { tipo: 'info', txt: '  docker compose up -d / down / ps       sobe ou derruba api + banco juntos' },
        { tipo: 'info', txt: '  cat docker-compose.yml                 mostra o arquivo do Compose' },
        { tipo: 'info', txt: '  ls, clear, reset                       utilitários da pasta e do terminal' },
      ],
    };
  }

  if (cmd === 'ls') {
    return { linhas: [{ tipo: 'info', txt: 'Dockerfile   docker-compose.yml' }] };
  }

  if (cmd === 'cat') {
    if (args[0] === 'docker-compose.yml' || args[0] === 'compose.yml') {
      return {
        linhas: DOCKER_COMPOSE_YML.split('\n').map((l) => ({ tipo: 'info', txt: l })),
      };
    }
    if (args[0] === 'Dockerfile') return { linhas: DOCKERFILE.split('\n').map((l) => ({ tipo: 'info', txt: l })) };
    return {
      linhas: [{ tipo: 'err', txt: `cat: ${args[0] || '(arquivo)'}: No such file or directory` }],
    };
  }

  if (cmd === 'docker-compose') {
    return executarDockerCompose(estado, args);
  }

  if (cmd !== 'docker') {
    return {
      linhas: [{ tipo: 'err', txt: `Comando não reconhecido: ${cmd}. Digite "help" para ver a lista.` }],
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
      estado.usou.ps = true;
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
              ? '(nenhum contêiner criado)'
              : '(nenhum contêiner rodando; use "docker ps -a" para ver os parados)',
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
      estado.usou.logs = true;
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

  if (['stop', 'start', 'rm'].includes(sub)) {
    // aceita vários nomes de uma vez, como no Docker
    const opcoes = subArgs.filter((a) => a.startsWith('-'));
    const nomes = subArgs.filter((a) => !a.startsWith('-'));
    if (nomes.length > 1) return { linhas: nomes.flatMap((n) => executarComando(estado, ['docker', sub, ...opcoes, n].join(' ')).linhas) };
  }

  if (sub === 'restart') {
    const c = encontrarConteiner(estado, subArgs[0]);
    if (!c) return { linhas: [{ tipo: 'err', txt: `Error response from daemon: No such container: ${subArgs[0] || ''}` }] };
    if (c.status === 'running') executarComando(estado, `docker stop ${c.nome}`);
    return executarComando(estado, `docker start ${c.nome}`);
  }

  if (sub === 'pull') {
    if (!subArgs[0]) return { linhas: [{ tipo: 'err', txt: 'Uso: docker pull <imagem>. Exemplo: docker pull nginx:alpine' }] };
    const img = normalizarImagem(subArgs[0]);
    const [repo, tag] = img.split(':');
    const tem = estado.imagens.some((im) => im.repo === repo && im.tag === tag);
    if (!tem) estado.imagens.push({ repo, tag, id: gerarId(estado, img), criada: 'Just now', tamanho: '64.5MB' });
    return { linhas: [{ tipo: 'info', txt: `${tag}: Pulling from library/${repo}` }, { tipo: 'ok', txt: `Status: ${tem ? 'Image is up to date' : 'Downloaded newer image'} for ${img}` }] };
  }

  if (sub === 'network' || sub === 'volume') {
    const [acao = 'ls', nome] = subArgs;
    const rede = sub === 'network';
    const lista = rede ? estado.redes : estado.volumes;
    if (acao === 'ls') return { linhas: formatarTabela(rede ? ['NAME', 'DRIVER'] : ['DRIVER', 'VOLUME NAME'], lista.map((n) => (rede ? [n, 'bridge'] : ['local', n]))) };
    if (!nome) return { linhas: [{ tipo: 'err', txt: `Uso: docker ${sub} ls, docker ${sub} create <nome> ou docker ${sub} rm <nome>` }] };
    if (acao === 'create') {
      if (rede && lista.includes(nome)) return { linhas: [{ tipo: 'err', txt: `Error response from daemon: network with name ${nome} already exists` }] };
      incluir(lista, nome);
      return { linhas: [{ tipo: 'ok', txt: nome }] };
    }
    if (acao === 'rm') {
      if (!lista.includes(nome)) return { linhas: [{ tipo: 'err', txt: `Error response from daemon: ${rede ? `network ${nome} not found` : `get ${nome}: no such volume`}` }] };
      const emUso = estado.conteineres.find((c) => (rede ? c.rede === nome : c.volumes.some((v) => v.startsWith(`${nome}:`))));
      if (emUso || nome === 'bridge') return { linhas: [{ tipo: 'err', txt: `Error response from daemon: remove ${nome}: ${nome === 'bridge' ? 'bridge is a pre-defined network and cannot be removed' : `${sub} is in use by ${emUso.nome}`}` }] };
      estado[rede ? 'redes' : 'volumes'] = lista.filter((n) => n !== nome);
      return { linhas: [{ tipo: 'ok', txt: nome }] };
    }
  }

  if (['build', 'push', 'tag', 'login', 'rmi', 'stats', 'top', 'cp', 'system', 'history', 'info', 'version', 'kill', 'network', 'volume', 'image', 'container', 'attach', 'commit', 'save', 'load', 'prune'].includes(sub)) {
    return { linhas: [{ tipo: 'aviso', txt: `docker ${sub} existe no Docker de verdade, mas esta parte não funciona neste laboratório. Digite "help" para ver o que dá para usar.` }] };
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
      return { linhas: [{ tipo: 'info', txt: `${c.nome} já estava parado.` }] };
    }
    c.status = 'exited';
    c.tempo = 'Exited (0) Just now';
    c.logs.push(`2026-04-12T12:10:00Z [${c.nome}] SIGTERM recebido, encerrado com segurança`);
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
      return { linhas: [{ tipo: 'info', txt: `${c.nome} já está rodando.` }] };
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

/* Portas que o navegador consegue abrir agora */
const portasAbertas = (estado) =>
  estado.conteineres.filter((c) => c.status === 'running').flatMap((c) => c.portas.map((p) => ({ porta: p.host, c })));

function desenharServidor(estado, vistos, saindo) {
  const cartao = (c, sai) => {
    const chave = `${c.id}:${c.status}`;
    const cls = sai ? 'sai' : vistos.has(chave) ? '' : vistos.has(c.id) ? 'mudou' : 'novo';
    if (!sai) {
      vistos.add(chave);
      vistos.delete(`${c.id}:${c.status === 'running' ? 'exited' : 'running'}`);
      vistos.add(c.id);
    }
    const vivo = c.status === 'running' && !sai;
    const volume = c.volumes.map((v) => v.split(':')[0]).join(', ');
    return `<div class="dk-cont ${vivo ? 'vivo' : 'parado'} ${cls}">
      <strong>${esc(c.nome)}</strong>
      <span class="dk-estado">${sai ? 'removido' : vivo ? 'rodando' : 'parado'}</span>
      <small>${esc(c.imagem)}</small>
      ${c.portas.map((p) => `<span class="dk-porta">${vivo ? `${esc(p.host)} → ${esc(p.cont)}` : 'porta fechada'}</span>`).join('')}
      ${volume ? `<span class="dk-usa">usa ${esc(volume)}</span>` : ''}
    </div>`;
  };
  const todos = [...estado.conteineres.map((c) => [c, false]), ...saindo.map((c) => [c, true])];
  const nomesRedes = [...new Set([...estado.redes, ...saindo.map((c) => c.rede)])];
  const redes = nomesRedes
    .map((r) => {
      const dentro = todos.filter(([c]) => c.rede === r);
      const novo = vistos.has(`rede:${r}`) ? '' : 'novo';
      vistos.add(`rede:${r}`);
      return `<div class="dk-rede ${novo} ${estado.redes.includes(r) ? '' : 'sai'}" style="flex-grow:${Math.max(1, dentro.length)}"><h3>Rede ${esc(r)}</h3><div>${dentro.map(([c, s]) => cartao(c, s)).join('') || '<p>Nenhum contêiner aqui.</p>'}</div></div>`;
    })
    .join('');
  const emUso = (im) => estado.conteineres.some((c) => c.imagem === `${im.repo}:${im.tag}`);
  const imagens = estado.imagens
    .map((im) => {
      const nome = `${im.repo}:${im.tag}`;
      const novo = vistos.has(`img:${nome}`) ? '' : 'novo';
      vistos.add(`img:${nome}`);
      return `<li class="${novo} ${emUso(im) ? 'uso' : ''}">${esc(nome)}</li>`;
    })
    .join('');
  const volumes = estado.volumes
    .map((v) => {
      const novo = vistos.has(`vol:${v}`) ? '' : 'novo';
      vistos.add(`vol:${v}`);
      const usado = estado.conteineres.some((c) => c.volumes.some((x) => x.startsWith(`${v}:`)));
      return `<li class="${novo} uso"><strong>${esc(v)}</strong> ${usado ? 'em uso' : 'dados guardados'}</li>`;
    })
    .join('');
  return `<div class="dk-lado"><h3>Imagens</h3><ul>${imagens}</ul><h3>Volumes</h3><ul>${volumes || '<li>nenhum</li>'}</ul></div><div class="dk-redes">${redes}</div>`;
}

function desenharNavegador(estado, porta) {
  const abertas = portasAbertas(estado);
  const alvo = abertas.find((a) => a.porta === porta);
  const opcoes = [...new Set(['8080', ...abertas.map((a) => a.porta).filter((p) => p !== '5432'), porta])];
  const abas = opcoes.map((p) => `<button type="button" data-nav="${esc(p)}" aria-pressed="${p === porta}">:${esc(p)}</button>`).join('');
  let pagina = `<div class="nv-erro"><strong>Não foi possível acessar este site</strong><p>Nenhum contêiner responde na porta ${esc(porta)}.</p></div>`;
  if (alvo) {
    const { imagem } = alvo.c;
    const banco = estado.conteineres.some((c) => c.nome === 'banco' && c.status === 'running');
    if (imagem.startsWith('nginx')) pagina = `<div class="nv-ok"><strong>Welcome to nginx!</strong><p>Quem respondeu foi o contêiner ${esc(alvo.c.nome)}.</p></div>`;
    else if (imagem.startsWith('api-loja'))
      pagina = banco
        ? '<div class="nv-ok"><strong>API da loja no ar</strong><pre>{ "banco": "conectado",\n  "produtos": 4 }</pre></div>'
        : '<div class="nv-erro"><strong>Erro 500</strong><p>A API está no ar, mas não achou o banco.</p></div>';
    else pagina = `<div class="nv-ok"><strong>${esc(alvo.c.nome)}</strong><p>O contêiner respondeu na porta ${esc(porta)}.</p></div>`;
  }
  return `<div class="nv-barra"><span>http://localhost:<b>${esc(porta)}</b></span></div><div class="nv-abas">${abas}</div>${pagina}`;
}

function montarInstancia(container) {
  let vistos = new Set();
  let porta = '8080';
  let anteriores = null;
  let relogio = 0;
  let term;
  let duplo;

  const lab = criarLab(container, {
    rotulo: 'Laboratório de Docker',
    missoes: MISSOES,
    criarEstado: criarEstadoInicial,
    final: {
      titulo: 'Laboratório concluído',
      texto: 'Você colocou um site no ar, subiu uma loja completa e limpou o servidor sem perder os dados.',
    },
    area: `<div class="lm-visual dk-servidor" data-dk="servidor" tabindex="0" role="region" aria-label="O que existe no servidor"></div>
      ${htmlDuplo(htmlTerminal('Comando Docker', ATALHOS), '<div class="nv" data-dk="navegador"></div>', 'Navegador')}`,
    usar: (cmd) => {
      duplo.mostrar('a');
      term.usar(cmd);
    },
    desenhar,
    aoRecomecar: () => {
      term.inicio();
      duplo.mostrar('a');
    },
    aoDesfazer: () => term.escrever([{ tipo: 'aviso', txt: 'Voltei para antes da última mudança. Este botão só existe no laboratório.' }]),
  });
  const el = (nome) => lab.raiz.querySelector(`[data-dk="${nome}"]`);

  function desenhar(estado) {
    if (!lab) return;
    const servidor = el('servidor');
    const chave = JSON.stringify([estado.conteineres.map((c) => [c.id, c.status]), estado.redes, estado.volumes, estado.imagens.length]);
    if (servidor.dataset.chave !== chave) {
      const primeira = !anteriores;
      const saindo = (anteriores || []).filter((a) => !estado.conteineres.some((c) => c.id === a.id));
      servidor.dataset.chave = chave;
      servidor.innerHTML = desenharServidor(estado, vistos, saindo);
      if (!primeira) piscar(servidor);
      // no celular, o quadro é baixo: rola até o contêiner que mudou
      const mexeu = servidor.querySelector('.dk-cont:is(.novo, .mudou, .sai)');
      if (!primeira && mexeu) servidor.scrollTo({ top: mexeu.offsetTop - 40, behavior: 'smooth' });
      clearTimeout(relogio);
      if (saindo.length) {
        saindo.forEach((c) => [c.id, `${c.id}:running`, `${c.id}:exited`].forEach((k) => vistos.delete(k)));
        // deixa o contêiner sumindo por um instante, para dar para ver o que saiu
        relogio = setTimeout(() => (servidor.innerHTML = desenharServidor(lab.estado(), vistos, [])), 1300);
      }
      for (const k of vistos) {
        const [tipo, nome] = k.split(/:(.*)/);
        if (tipo === 'rede' && !estado.redes.includes(nome)) vistos.delete(k);
        if (tipo === 'vol' && !estado.volumes.includes(nome)) vistos.delete(k);
      }
      // o navegador vai para a porta que acabou de abrir
      const antes = new Set(portasAbertas({ conteineres: anteriores || [] }).map((a) => a.porta));
      const nova = portasAbertas(estado).map((a) => a.porta).find((p) => !antes.has(p) && p !== '5432');
      const fechou = [...antes].find((p) => p !== '5432' && !portasAbertas(estado).some((a) => a.porta === p));
      if (!primeira && (nova || fechou)) porta = nova || fechou;
      anteriores = structuredClone(estado.conteineres);
    }
    if (trocar(el('navegador'), desenharNavegador(estado, porta))) duplo?.avisar('b');
  }

  term = ligarTerminal(lab.raiz, {
    boasVindas: 'Você entrou no servidor. Há um docker-compose.yml nesta pasta. Digite help para ver os comandos.',
    rodar: (cmd, escrever) => {
      if (cmd === 'reset') return lab.recomecar();
      const { retorno, concluidas } = lab.agir((e) => executarComando(e, cmd).linhas, cmd);
      escrever(retorno);
      term.missoes(concluidas);
      const vez = MISSOES[lab.estado().missao]?.id;
      if (vez === 'compose_down' && !lab.estado().volumes.includes('pgdata')) {
        term.escrever([{ tipo: 'aviso', txt: 'A opção -v apagou o volume com os dados do banco. Clique em Desfazer e tente sem ela.' }]);
      } else if (vez === 'stop' && !doSite(lab.estado())) {
        term.escrever([{ tipo: 'aviso', txt: 'O contêiner site foi apagado, e a missão pede só para parar. Clique em Desfazer.' }]);
      }
    },
  });
  term.prompt('<b>~/loja</b> $');
  duplo = ligarDuplo(lab.raiz);
  el('navegador').addEventListener('click', (e) => {
    const b = e.target.closest('[data-nav]');
    if (!b) return;
    porta = b.dataset.nav;
    desenhar(lab.estado());
    el('navegador').querySelector(`[data-nav="${porta}"]`)?.focus({ preventScroll: true });
  });
  lab.redesenhar();
}

export { executarComando as executarDocker, criarEstadoInicial as estadoDocker, MISSOES as MISSOES_DOCKER };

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
