// Motor puro do simulador de terminal (Prompt do Windows e Linux bash).
// Sem acesso ao DOM, para rodar tanto no navegador quanto nos testes em Node.
import { CMDS_CONTA, contas, contasIniciais, gruposIniciais, gravarContas, tamanhoDe, humano, discoCheio, usoDoDisco, df, du, encherDisco, soltarOuPrender, journal, TLDR } from './adminBash.js';
import { rodarTexto, lerScript, expandirVars, atribuicao, testar, dataHora } from './scriptBash.js';
import { lerCrontab, proximas } from './cronCore.js';
import { FILTROS, filtrar, separar, usoDe } from './filtrosBash.js';

function arq(conteudo, perms = '-rw-r--r--', mtime = 'dez 17 09:30') {
  return { tipo: 'arq', conteudo, perms, dono: 'aluno', grupo: 'aluno', mtime };
}

function dir(filhos = {}, perms = 'drwxr-xr-x', mtime = 'dez 17 09:30') {
  return { tipo: 'dir', filhos, perms, dono: 'aluno', grupo: 'aluno', mtime };
}

const HOSTS_PADRAO = {
  '127.0.0.1': { ip: '127.0.0.1', nome: 'localhost', ms: 0.04, ttl: 64, local: true },
  'localhost': { ip: '127.0.0.1', nome: 'localhost', ms: 0.04, ttl: 64, local: true },
  '192.168.0.1': { ip: '192.168.0.1', nome: 'roteador.local', ms: 0.6, ttl: 64, local: true },
  'roteador.local': { ip: '192.168.0.1', nome: 'roteador.local', ms: 0.6, ttl: 64, local: true },
  '192.168.0.10': { ip: '192.168.0.10', nome: 'servidor.local', ms: 1.1, ttl: 64, local: true },
  'servidor.local': { ip: '192.168.0.10', nome: 'servidor.local', ms: 1.1, ttl: 64, local: true },
  '192.168.0.15': { ip: '192.168.0.15', nome: 'impressora-rh', ms: 1.8, ttl: 64, local: true },
  '192.168.0.27': { ip: '192.168.0.27', nome: 'bancada-01', ms: 0.05, ttl: 64, local: true },
  'bancada-01': { ip: '192.168.0.27', nome: 'bancada-01', ms: 0.05, ttl: 64, local: true },
  '8.8.8.8': { ip: '8.8.8.8', nome: 'dns.google', ms: 12.4, ttl: 118, local: false },
  '1.1.1.1': { ip: '1.1.1.1', nome: 'one.one.one.one', ms: 10.8, ttl: 58, local: false },
  'google.com': { ip: '142.250.79.46', nome: 'google.com', ms: 14.2, ttl: 117, local: false },
  'www.google.com': { ip: '142.250.79.46', nome: 'www.google.com', ms: 14.2, ttl: 117, local: false },
  'github.com': { ip: '140.82.114.4', nome: 'github.com', ms: 38.5, ttl: 52, local: false },
  'uol.com.br': { ip: '200.147.35.149', nome: 'uol.com.br', ms: 21.3, ttl: 54, local: false },
  'linuxmint.com': { ip: '68.235.39.11', nome: 'linuxmint.com', ms: 112.0, ttl: 51, local: false },
};

// Log de acessos por SSH, com um ataque de senha no meio. Também abastece o simulador de pipe.
export const AUTH_LOG = [
  ['08:02:11', 1190, 'Accepted publickey', 'aluno', '192.168.0.10', 52410],
  ['08:14:02', 1201, 'Failed password', 'root', '203.0.113.45', 40122],
  ['08:14:05', 1201, 'Failed password', 'root', '203.0.113.45', 40128],
  ['08:14:09', 1204, 'Failed password', 'admin', '203.0.113.45', 40140],
  ['08:20:33', 1220, 'Failed password', 'aluno', '192.168.0.22', 51002],
  ['08:20:41', 1220, 'Accepted password', 'aluno', '192.168.0.22', 51002],
  ['08:31:17', 1236, 'Failed password', 'root', '198.51.100.7', 60311],
  ['08:31:20', 1236, 'Failed password', 'root', '198.51.100.7', 60317],
  ['08:47:50', 1251, 'Failed password', 'root', '203.0.113.45', 40519],
  ['08:47:54', 1251, 'Failed password', 'root', '203.0.113.45', 40525],
  ['09:03:28', 1266, 'Accepted publickey', 'ana', '192.168.0.31', 49870],
  ['09:29:10', 1244, 'Accepted publickey', 'aluno', '192.168.0.10', 52433],
].map(([h, pid, o, quem, ip, porta]) => `Dec 17 ${h} bancada-01 sshd[${pid}]: ${o} for ${quem} from ${ip} port ${porta} ssh2`).join('\n') + '\n';

const GRUPOS = { aluno: contasIniciais().aluno.grupos };
// quem está rodando o comando: o aluno, ou outra conta com sudo -u
let QUEM = { nome: 'aluno', grupos: GRUPOS.aluno };

function criarFsBash() {
  const raiz = montarFsBash();
  // fora da /home, tudo é do root, como num Linux de verdade
  (function assinar(no, fora) {
    if (fora) no.dono = no.grupo = 'root';
    for (const [k, f] of Object.entries(no.filhos || {})) assinar(f, fora && !(k === 'aluno' && f.tipo === 'dir'));
  })(raiz, true);
  for (const l of Object.values(raiz.filhos.var.filhos.log.filhos)) { l.grupo = 'adm'; l.perms = '-rw-r-----'; }
  raiz.filhos.etc.filhos.shadow.grupo = 'shadow';
  raiz.filhos.tmp.perms = 'drwxrwxrwt'; raiz.filhos.root.perms = 'drwx------';
  return raiz;
}

function montarFsBash() {
  return dir({
    home: dir({
      aluno: dir({
        Documentos: dir({
          'relatorio.txt': arq(
            [
              'RELATORIO SEMANAL DE SUPORTE',
              'Data: 17/12/2026',
              'Tecnico: aluno (bancada-01)',
              '',
              'Chamado #104: Ponto 07 sem rede. Patch cord com trava quebrada, trocado.',
              'Chamado #105: Impressora do RH mudou de IP. Criada reserva DHCP em 192.168.0.15.',
              'Chamado #106: Erro de DNS na recepcao. Gateway 192.168.0.1 reiniciado.',
              'Chamado #107: Notebook da sala 3 sem imagem. Memoria reencaixada, voltou normal.',
            ].join('\n'),
          ),
          'notas.txt': arq(
            [
              'Anotacoes da bancada:',
              '- Gateway da rede: 192.168.0.1',
              '- Servidor de arquivos: 192.168.0.10',
              '- Impressora RH: 192.168.0.15',
              '- DNS externo de teste: 8.8.8.8',
              '- VLAN 10: escritorio | VLAN 30: visitantes',
            ].join('\n'),
          ),
        }),
        Downloads: dir({
          'instalador.deb': arq('# Pacote Debian simulado: utilitario-rede_1.4_amd64.deb\n'),
        }),
        '.bashrc': arq(
          [
            '# ~/.bashrc: configuracao do terminal do usuario aluno',
            'export PS1="\\u@\\h:\\w\\$ "',
            'alias ll="ls -la"',
            'alias la="ls -A"',
          ].join('\n'),
        ),
        '.oculto': arq('Achou o arquivo oculto! No Linux, nomes que comecam com ponto ficam escondidos no ls comum.\n'),
      }),
    }),
    etc: dir({
      hostname: arq('bancada-01\n', '-rw-r--r--'),
      hosts: arq(
        [
          '127.0.0.1\tlocalhost',
          '127.0.1.1\tbancada-01',
          '192.168.0.1\troteador.local',
          '192.168.0.10\tservidor.local',
          '192.168.0.15\timpressora-rh',
        ].join('\n') + '\n',
      ),
      passwd: arq('root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\naluno:x:1000:1000:Aluno:/home/aluno:/bin/bash\nana:x:1001:1001:Ana:/home/ana:/bin/bash\nbruno:x:1002:1002:Bruno:/home/bruno:/bin/bash\n'),
      shadow: arq('root:!:20439:0:99999:7:::\naluno:$y$j9T$exemplo$hashDaSenhaFicaAqui:20439:0:99999:7:::\n', '-rw-r-----'),
      'os-release': arq('PRETTY_NAME="Linux Mint 22"\nNAME="Linux Mint"\nVERSION_ID="22"\nVERSION="22 (Wilma)"\n'),
    }),
    root: dir({}),
    var: dir({
      log: dir({
        'auth.log': arq(AUTH_LOG),
        syslog: arq(
          [
            'Dec 17 08:01:12 bancada-01 systemd[1]: Started Network Manager.',
            'Dec 17 08:01:14 bancada-01 NetworkManager[645]: <info> device (enp0s31f6): carrier: link connected',
            'Dec 17 08:01:15 bancada-01 NetworkManager[645]: <info> dhcp4 (enp0s31f6): address 192.168.0.27/24',
            'Dec 17 08:01:15 bancada-01 NetworkManager[645]: <info> dhcp4 (enp0s31f6): gateway 192.168.0.1',
            'Dec 17 08:02:03 bancada-01 sshd[812]: Server listening on 0.0.0.0 port 22.',
            'Dec 17 08:15:40 bancada-01 kernel: usb 1-2: new high-speed USB device number 3 using xhci_hcd',
            'Dec 17 08:42:11 bancada-01 sudo: aluno : TTY=pts/0 ; PWD=/home/aluno ; USER=root ; COMMAND=/usr/bin/apt update',
            'Dec 17 09:05:18 bancada-01 NetworkManager[645]: <warn> dns-mgr: fallback DNS 8.8.8.8 ativo',
            'Dec 17 09:18:02 bancada-01 cron[701]: (root) CMD (run-parts /etc/cron.hourly)',
            'Dec 17 09:25:44 bancada-01 kernel: eth0: link up 1000Mbps Full-Duplex',
            'Dec 17 09:29:10 bancada-01 sshd[1244]: Accepted publickey for aluno from 192.168.0.10 port 52410',
            'Dec 17 09:30:01 bancada-01 systemd[1]: Startup finished in 4.120s.',
          ].join('\n') + '\n',
        ),
      }),
    }),
    tmp: dir({}),
    srv: dir({}),
  });
}

function criarFsCmd() {
  return dir({
    Users: dir({
      Aluno: dir({
        Documentos: dir({
          'chamados.txt': arq(
            [
              'CHAMADOS ABERTOS NA BANCADA',
              '1. Sala 02 - Ponto 07 sem rede (testar patch cord e porta do switch)',
              '2. RH - Impressora 192.168.0.15 offline (checar cabo e fila de impressao)',
              '3. Recepcao - PC lento ao iniciar (conferir disco e processos no tasklist)',
            ].join('\n'),
          ),
        }),
        Downloads: dir({}),
        Desktop: dir({
          'atalho.lnk': arq('[Atalho do Windows] Destino: https://chamados.empresa.local\n'),
        }),
      }),
    }),
    Windows: dir({
      System32: dir({
        'cmd.exe': arq('[Executavel do Prompt de Comando]'),
        'ipconfig.exe': arq('[Utilitario de configuracao IP]'),
        'ping.exe': arq('[Utilitario de teste ICMP]'),
        'notepad.exe': arq('[Bloco de Notas]'),
        drivers: dir({
          etc: dir({
            hosts: arq('127.0.0.1 localhost\n192.168.0.1 roteador.local\n'),
          }),
        }),
      }),
    }),
  });
}

export function novoEstado(tipo = 'cmd') {
  const ehBash = tipo === 'bash';
  const estado = {
    tipo: ehBash ? 'bash' : 'cmd',
    fs: ehBash ? criarFsBash() : criarFsCmd(),
    contas: contasIniciais(),
    grupos: gruposIniciais(),
    cwd: ehBash ? '/home/aluno' : 'C:\\Users\\Aluno',
    cwdAnterior: ehBash ? '/home/aluno' : 'C:\\Users\\Aluno',
    home: ehBash ? '/home/aluno' : 'C:\\Users\\Aluno',
    usuario: ehBash ? 'aluno' : 'Aluno',
    hostname: 'bancada-01',
    rede: {
      ip: '192.168.0.27',
      prefixo: 24,
      mascara: '255.255.255.0',
      gateway: '192.168.0.1',
      dns: ['8.8.8.8', '192.168.0.1'],
      mac: 'A4-5E-60-B2-19-04',
      macLinux: 'a4:5e:60:b2:19:04',
      interfaceWin: 'Ethernet',
      interfaceLinux: 'enp0s31f6',
      hosts: { ...HOSTS_PADRAO },
    },
    pacotes: ['bash', 'coreutils', 'curl', 'git', 'iproute2', 'nano', 'net-tools', 'openssh-client', 'vim'],
    aptAtualizado: false,
    servicos: {
      ssh: { ativo: true, desc: 'OpenBSD Secure Shell server', pid: 812 },
      nginx: { ativo: false, desc: 'A high performance web server', pid: null },
      NetworkManager: { ativo: true, desc: 'Network Manager', pid: 645 },
    },
    processosWin: [
      { nome: 'System', pid: 4, sessao: 'Services', mem: '144 K' },
      { nome: 'svchost.exe', pid: 940, sessao: 'Services', mem: '28.412 K' },
      { nome: 'spoolsv.exe', pid: 1824, sessao: 'Services', mem: '16.208 K' },
      { nome: 'explorer.exe', pid: 2612, sessao: 'Console', mem: '74.820 K' },
      { nome: 'chrome.exe', pid: 3488, sessao: 'Console', mem: '248.912 K' },
      { nome: 'notepad.exe', pid: 4120, sessao: 'Console', mem: '11.640 K' },
      { nome: 'cmd.exe', pid: 5204, sessao: 'Console', mem: '6.420 K' },
    ],
    historico: [],
  };
  if (ehBash) gravarContas(estado, arq);
  return estado;
}

export function promptDe(tipo, estado) {
  if (tipo === 'cmd') return `${estado.cwd}>`;
  const c = estado.cwd === estado.home
    ? '~'
    : estado.cwd.startsWith(estado.home + '/')
      ? '~' + estado.cwd.slice(estado.home.length)
      : estado.cwd;
  return `${estado.usuario}@bancada:${c}$`;
}

// ---------- utilidades de caminho e sistema de arquivos ----------

function normalizarPartes(partes) {
  const res = [];
  for (const p of partes) {
    if (!p || p === '.') continue;
    if (p === '..') res.pop();
    else res.push(p);
  }
  return res;
}

function dividirCaminho(tipo, estado, entrada) {
  const bruto = String(entrada || '').trim();
  if (tipo === 'bash') {
    let caminho = bruto;
    if (caminho === '~') caminho = estado.home;
    else if (caminho.startsWith('~/')) caminho = estado.home + caminho.slice(1);
    const base = caminho.startsWith('/') ? [] : estado.cwd.split('/').filter(Boolean);
    const partes = normalizarPartes([...base, ...caminho.split('/')]);
    return partes;
  }
  // cmd
  let caminho = bruto.replace(/\//g, '\\');
  let base;
  if (/^[a-zA-Z]:/.test(caminho)) {
    caminho = caminho.slice(2);
    base = [];
  } else if (caminho.startsWith('\\')) {
    base = [];
  } else {
    base = estado.cwd.replace(/^[a-zA-Z]:/, '').split('\\').filter(Boolean);
  }
  return normalizarPartes([...base, ...caminho.split('\\')]);
}

function buscarChaveFilho(tipo, filhos, nome) {
  if (!filhos) return null;
  if (tipo === 'bash') return Object.prototype.hasOwnProperty.call(filhos, nome) ? nome : null;
  const alvo = nome.toLowerCase();
  return Object.keys(filhos).find(k => k.toLowerCase() === alvo) || null;
}

function resolverNo(tipo, estado, caminho) {
  const partes = dividirCaminho(tipo, estado, caminho);
  let atual = estado.fs;
  const reais = [];
  for (const p of partes) {
    if (!atual || atual.tipo !== 'dir') return { no: null, pai: null, nome: p, partesReais: reais };
    const k = buscarChaveFilho(tipo, atual.filhos, p);
    if (!k) return { no: null, pai: null, nome: p, partesReais: reais };
    atual = atual.filhos[k];
    reais.push(k);
  }
  return { no: atual, partesReais: reais };
}

function resolverPai(tipo, estado, caminho) {
  const partes = dividirCaminho(tipo, estado, caminho);
  if (!partes.length) return { pai: null, nome: '', partesReais: [] };
  const nome = partes[partes.length - 1];
  const paiPartes = partes.slice(0, -1);
  let atual = estado.fs;
  const reais = [];
  for (const p of paiPartes) {
    if (!atual || atual.tipo !== 'dir') return { pai: null, nome, partesReais: reais };
    const k = buscarChaveFilho(tipo, atual.filhos, p);
    if (!k) return { pai: null, nome, partesReais: reais };
    atual = atual.filhos[k];
    reais.push(k);
  }
  if (!atual || atual.tipo !== 'dir') return { pai: null, nome, partesReais: reais };
  return { pai: atual, nome, partesReais: reais };
}

function formatarCaminho(tipo, partesReais) {
  if (tipo === 'bash') return '/' + partesReais.join('/');
  return partesReais.length ? 'C:\\' + partesReais.join('\\') : 'C:\\';
}

function clonarNo(no) {
  if (no.tipo === 'arq') return { ...no };
  const filhos = {};
  for (const [k, v] of Object.entries(no.filhos)) filhos[k] = clonarNo(v);
  return { ...no, filhos };
}

// ---------- parser de linha de comando ----------

function parsearLinha(linha, bash = false) {
  const tokens = [];
  const citados = new Set();
  let atual = '';
  let aspa = null;
  let teveToken = false;
  let citado = false;

  const empurrar = () => {
    if (teveToken || atual.length > 0) {
      if (citado) citados.add(tokens.length);
      citado = false;
      tokens.push(atual);
      atual = '';
      teveToken = false;
    }
  };

  for (let i = 0; i < linha.length; i++) {
    const ch = linha[i];
    if (aspa) {
      if (ch === aspa) {
        aspa = null;
      } else {
        atual += ch;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      aspa = ch;
      teveToken = true;
      citado = true;
      continue;
    }
    if (bash && ch === '|') {
      empurrar();
      citados.add(-1 - tokens.length);
      tokens.push('|');
      continue;
    }
    if (bash && ch === '>' && atual === '2' && !citado) {
      atual = '';
      teveToken = false;
      if (linha[i + 1] === '>') i++;
      tokens.push('2>');
      continue;
    }
    if (ch === '>') {
      empurrar();
      if (linha[i + 1] === '>') {
        tokens.push('>>');
        i++;
      } else {
        tokens.push('>');
      }
      continue;
    }
    if (/\s/.test(ch)) {
      empurrar();
      continue;
    }
    atual += ch;
    teveToken = true;
  }
  empurrar();

  // Extrai redirecionamento (> ou >>) no final da linha
  let redir = null;
  let semErro = false;
  const partes = [[]];
  const limpos = [];
  for (let i = 0; i < tokens.length; i++) {
    if (bash && tokens[i] === '|' && citados.has(-1 - i)) {
      partes.push([]);
    } else if (bash && tokens[i] === '2>' && i + 1 < tokens.length) {
      semErro ||= !tokens[i + 1].startsWith('&');
      i++;
    } else if ((tokens[i] === '>' || tokens[i] === '>>') && i + 1 < tokens.length) {
      redir = { modo: tokens[i], destino: tokens[i + 1] };
      i++;
    } else {
      limpos.push(tokens[i]);
      partes.at(-1).push({ txt: tokens[i], citado: citados.has(i) });
    }
  }
  return { tokens: limpos, redir, partes, semErro };
}

// ---------- quem pode mexer em quê (dono, grupo e outros) ----------

function pode(no, bit, sudo) {
  if (sudo) return true;
  const base = no.dono === QUEM.nome ? 1 : QUEM.grupos.includes(no.grupo) ? 4 : 7;
  const letra = no.perms[base + { r: 0, w: 1, x: 2 }[bit]];
  return bit === 'x' ? 'xst'.includes(letra) : letra === bit;
}

// uma pasta sem x no caminho tranca tudo o que está dentro dela
function trancado(estado, caminho, sudo) {
  const partes = dividirCaminho('bash', estado, caminho);
  let no = estado.fs;
  for (const p of partes) {
    if (no?.tipo !== 'dir') return false;
    if (!pode(no, 'x', sudo)) return true;
    no = no.filhos[p];
  }
  return false;
}

// criar, renomear e apagar mudam a PASTA, por isso dependem do w e do x dela
const podeNaPasta = (estado, caminho, sudo) => {
  const { pai } = resolverPai('bash', estado, caminho);
  return !trancado(estado, caminho, sudo) && (!pai || (pode(pai, 'w', sudo) && pode(pai, 'x', sudo)));
};
const assinado = (no, sudo) => {
  no.dono = no.grupo = sudo ? 'root' : QUEM.nome;
  for (const f of Object.values(no.filhos || {})) assinado(f, sudo);
  return no;
};

// arquivo novo: em pasta com setgid (o s no grupo), ele herda o grupo da pasta
function nasce(pai, no, sudo) {
  assinado(no, sudo);
  if ('sS'.includes(pai.perms[6])) { no.grupo = pai.grupo; if (no.tipo === 'dir') no.perms = no.perms.slice(0, 6) + 's' + no.perms.slice(7); else if (!sudo) no.perms = '-rw-rw-r--'; }
  return no;
}

function podeGravar(estado, caminho, sudo) {
  const { no } = resolverNo('bash', estado, caminho);
  return no ? !trancado(estado, caminho, sudo) && pode(no, 'w', sudo) : podeNaPasta(estado, caminho, sudo);
}

// devolve o motivo da recusa, ou nada se a pessoa pode
function recusa(estado, cmd, args, sudo) {
  const alvos = args.filter(a => !/^-./.test(a));
  const nega = a => `${cmd}: ${a}: Permissão negada`;
  if (['touch', 'mkdir', 'rm', 'rmdir'].includes(cmd)) {
    for (const a of alvos) {
      const { no } = resolverNo('bash', estado, a);
      if (cmd === 'mkdir' && args.includes('-p')) {
        let c = a.replace(/\/+$/, '');
        while (c.includes('/') && !resolverPai('bash', estado, c).pai) c = c.slice(0, c.lastIndexOf('/')) || '/';
        if (!no && !podeNaPasta(estado, c, sudo)) return nega(a);
      } else if (cmd === 'touch' && no ? !podeGravar(estado, a, sudo) : !podeNaPasta(estado, a, sudo)) return nega(a);
    }
  }
  if (cmd === 'cp' || cmd === 'mv') {
    const destino = alvos.at(-1);
    for (const a of alvos.slice(0, -1)) {
      const { no } = resolverNo('bash', estado, a);
      if (trancado(estado, a, sudo) || (no && cmd === 'cp' && !pode(no, 'r', sudo)) || (no && cmd === 'mv' && !podeNaPasta(estado, a, sudo))) return nega(a);
    }
    if (alvos.length > 1) {
      const d = resolverNo('bash', estado, destino).no;
      if (d?.tipo === 'dir' ? !pode(d, 'w', sudo) || !pode(d, 'x', sudo) : !podeGravar(estado, destino, sudo)) return nega(destino);
    }
  }
  if (cmd === 'cd' && alvos[0] && alvos[0] !== '-') {
    const { no } = resolverNo('bash', estado, alvos[0]);
    if (trancado(estado, alvos[0], sudo) || (no?.tipo === 'dir' && !pode(no, 'x', sudo))) return `bash: cd: ${alvos[0]}: Permissão negada`;
  }
  if (cmd === 'ls' && !args.some(a => /^-\w*d/.test(a))) for (const a of alvos.length ? alvos : ['.']) {
    const { no } = resolverNo('bash', estado, a);
    if (trancado(estado, a, sudo) || (no?.tipo === 'dir' && !pode(no, 'r', sudo))) return `ls: não foi possível abrir o diretório '${a}': Permissão negada`;
  }
  if (cmd === 'chmod' || cmd === 'chown') for (const a of args.filter(x => x !== '-R').slice(1)) {
    const { no } = resolverNo('bash', estado, a);
    if (no && !sudo && (cmd === 'chown' || no.dono !== QUEM.nome)) return `${cmd}: alterando ${cmd === 'chmod' ? 'permissões' : 'o dono'} de '${a}': Operação não permitida`;
  }
  return '';
}

function aplicarRedirecionamento(tipo, estado, redir, texto) {
  if (!redir) return { ok: true, saida: texto };
  if (tipo === 'bash' && redir.destino === '/dev/null') return { ok: true, saida: '' };
  // quem grava é o shell, e ele roda como aluno: por isso "sudo echo ... > /etc/x" também é negado
  if (tipo === 'bash' && resolverPai('bash', estado, redir.destino).pai && resolverNo('bash', estado, redir.destino).no?.tipo !== 'dir' && !podeGravar(estado, redir.destino, false)) {
    return { ok: false, saida: `bash: ${redir.destino}: Permissão negada` };
  }
  if (texto && discoCheio(estado)) return { ok: false, saida: `bash: echo: erro de escrita: Não há espaço disponível no dispositivo` };
  const { pai, nome } = resolverPai(tipo, estado, redir.destino);
  if (!pai || !nome) {
    return {
      ok: false,
      saida: tipo === 'cmd'
        ? 'O sistema não pode encontrar o caminho especificado.'
        : `bash: ${redir.destino}: Arquivo ou diretório inexistente`,
    };
  }
  const existenteKey = buscarChaveFilho(tipo, pai.filhos, nome);
  const existente = existenteKey ? pai.filhos[existenteKey] : null;
  if (existente && existente.tipo === 'dir') {
    return {
      ok: false,
      saida: tipo === 'cmd' ? 'Acesso negado.' : `bash: ${redir.destino}: É um diretório`,
    };
  }
  const conteudoNovo = texto.endsWith('\n') || (tipo === 'bash' && !texto) ? texto : texto + '\n';
  if (redir.modo === '>>' && existente) {
    existente.conteudo += conteudoNovo;
  } else if (existente) {
    existente.conteudo = conteudoNovo; delete existente.tam;
  } else {
    pai.filhos[nome] = tipo === 'bash' ? nasce(pai, arq(conteudoNovo), false) : arq(conteudoNovo);
  }
  return { ok: true, saida: '' };
}

// ---------- helpers de rede simulada ----------

const RE_IPV4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

function ehIpv4Valido(str) {
  const m = RE_IPV4.exec(str);
  if (!m) return false;
  return m.slice(1).every(n => Number(n) >= 0 && Number(n) <= 255);
}

const DNS_BONS = ['8.8.8.8', '8.8.4.4', '1.1.1.1', '9.9.9.9', '192.168.0.1'];
const dnsFalha = estado => !estado.rede.dns.some(d => DNS_BONS.includes(d));

function resolverHost(estado, alvo) {
  const chave = alvo.toLowerCase();
  const ehLocal = ['127.0.0.1', 'localhost', estado.hostname].includes(chave);
  if (estado.rede.desligada && !ehLocal) return { encontrado: false, semRede: true, alcançavel: false, ip: null, nome: alvo };
  if (estado.tipo === 'bash' && dnsFalha(estado) && !ehIpv4Valido(chave) && !ehLocal && !estado.rede.hosts[chave]?.local) {
    return { encontrado: false, semDns: true, alcançavel: false, ip: null, nome: alvo };
  }
  if (estado.rede.hosts[chave]) {
    return { encontrado: true, alcançavel: true, ...estado.rede.hosts[chave] };
  }
  if (ehIpv4Valido(chave)) {
    // IP na LAN 192.168.0.x que não está na tabela não responde (timeout realista!)
    if (chave.startsWith('192.168.0.') || chave.startsWith('10.') || chave.startsWith('172.16.')) {
      return { encontrado: true, alcançavel: false, ip: chave, nome: chave, ms: null, ttl: 64, local: true };
    }
    // IP público genérico responde com latência plausível
    return { encontrado: true, alcançavel: true, ip: chave, nome: chave, ms: 24.5, ttl: 54, local: false };
  }
  // Domínio plausível com ponto (ex: site.com.br)
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(chave)) {
    let hash = 0;
    for (let i = 0; i < chave.length; i++) hash = (hash * 31 + chave.charCodeAt(i)) % 200;
    const ip = `104.21.${(hash % 90) + 10}.${((hash * 7) % 200) + 20}`;
    return { encontrado: true, alcançavel: true, ip, nome: chave, ms: 19.4, ttl: 56, local: false };
  }
  return { encontrado: false, alcançavel: false, ip: null, nome: alvo };
}

// ---------- execução: CMD (Windows) ----------

const AJUDA_CMD = `Comandos disponíveis neste laboratório do Prompt do Windows:

Navegação e arquivos:
  DIR         Lista arquivos e subpastas
  CD          Mostra ou muda a pasta atual (ex: cd Documentos, cd .., cd \\)
  MKDIR / MD  Cria uma nova pasta
  RMDIR / RD  Remove uma pasta vazia (ou /s para remover com conteúdo)
  TYPE        Mostra o conteúdo de um arquivo de texto
  ECHO        Exibe texto na tela (aceita > e >> para gravar em arquivo)
  COPY        Copia um arquivo
  MOVE        Move ou renomeia um arquivo ou pasta
  DEL         Apaga um arquivo
  TREE        Mostra a estrutura de pastas em árvore
  CLS         Limpa a tela

Rede:
  IPCONFIG    Mostra IP, máscara e gateway (/all, /flushdns, /release, /renew)
  PING        Testa conectividade com IP ou domínio (ex: ping -n 2 192.168.0.1)
  TRACERT     Mostra o caminho (saltos) até um destino
  NSLOOKUP    Consulta o servidor DNS para um domínio
  ARP         Mostra a tabela de IPs e endereços MAC (arp -a)
  NETSTAT     Lista conexões e portas de rede ativas
  GETMAC      Mostra o endereço físico (MAC) das placas de rede
  HOSTNAME    Mostra o nome deste computador

Sistema e suporte:
  WHOAMI      Mostra o usuário atual
  SYSTEMINFO  Exibe resumo de hardware e sistema
  TASKLIST    Lista os processos rodando agora
  TASKKILL    Encerra um processo (ex: taskkill /im notepad.exe /f)
  SFC         Verifica arquivos protegidos do Windows (sfc /scannow)
  CHKDSK      Verifica erros no sistema de arquivos do disco
  SHUTDOWN    Explica as opções de desligar e reiniciar (/r, /s, /t 0)
  VER         Mostra a versão do Windows`;

function desenharTreeCmd(no, prefixo = '', incluirArquivos = false) {
  const linhas = [];
  const nomes = Object.keys(no.filhos);
  const dirs = nomes.filter(n => no.filhos[n].tipo === 'dir');
  const arqs = incluirArquivos ? nomes.filter(n => no.filhos[n].tipo === 'arq') : [];

  for (const a of arqs) {
    linhas.push(`${prefixo}${dirs.length ? '|   ' : '    '}${a}`);
  }
  dirs.forEach((d, idx) => {
    const ultimo = idx === dirs.length - 1;
    linhas.push(`${prefixo}${ultimo ? '\\---' : '+---'}${d}`);
    linhas.push(...desenharTreeCmd(no.filhos[d], prefixo + (ultimo ? '    ' : '|   '), incluirArquivos));
  });
  return linhas;
}

function executarCmd(estado, cmdOriginal, args) {
  const cmd = cmdOriginal.toLowerCase();

  if (cmd === 'cls') {
    return { saida: '', limpar: true, comando: cmd, args, ok: true };
  }

  if (cmd === 'help') {
    return { saida: AJUDA_CMD, comando: cmd, args, ok: true };
  }

  if (cmd === 'ver') {
    return { saida: '\nMicrosoft Windows [versão 10.0.22631.4169]', comando: cmd, args, ok: true };
  }

  if (cmd === 'hostname') {
    return { saida: estado.hostname, comando: cmd, args, ok: true };
  }

  if (cmd === 'whoami') {
    return { saida: `${estado.hostname}\\${estado.usuario.toLowerCase()}`, comando: cmd, args, ok: true };
  }

  if (cmd === 'echo' || cmd === 'echo.') {
    if (cmd === 'echo.') return { saida: '', comando: 'echo', args, ok: true };
    if (!args.length) return { saida: 'ECHO está ativado.', comando: cmd, args, ok: true };
    return { saida: args.join(' '), comando: cmd, args, ok: true };
  }

  if (cmd === 'cd' || cmd === 'chdir') {
    if (!args.length) return { saida: estado.cwd, comando: cmd, args, ok: true };
    const alvo = args.join(' ');
    const { no, partesReais } = resolverNo('cmd', estado, alvo);
    if (!no) return { saida: 'O sistema não pode encontrar o caminho especificado.', comando: cmd, args, ok: false };
    if (no.tipo !== 'dir') return { saida: 'O nome do diretório é inválido.', comando: cmd, args, ok: false };
    estado.cwdAnterior = estado.cwd;
    estado.cwd = formatarCaminho('cmd', partesReais);
    return { saida: '', comando: cmd, args, ok: true };
  }

  if (cmd === 'dir') {
    const alvo = args.find(a => !a.startsWith('/')) || '.';
    const { no, partesReais } = resolverNo('cmd', estado, alvo);
    if (!no) return { saida: 'Arquivo não encontrado.', comando: cmd, args, ok: false };
    if (no.tipo === 'arq') {
      const tam = String(no.conteudo.length).padStart(14, ' ');
      return { saida: `17/12/2026  09:30    ${tam} ${partesReais[partesReais.length - 1]}`, comando: cmd, args, ok: true };
    }
    const caminhoFmt = formatarCaminho('cmd', partesReais);
    const linhas = [
      ' O volume na unidade C não tem nome.',
      ' O Número de Série do Volume é 4A8B-91C2',
      '',
      ` Pasta de ${caminhoFmt}`,
      '',
    ];
    if (partesReais.length > 0) {
      linhas.push('17/12/2026  09:30    <DIR>          .');
      linhas.push('17/12/2026  09:30    <DIR>          ..');
    }
    let qtdArq = 0;
    let qtdDir = partesReais.length > 0 ? 2 : 0;
    let totalBytes = 0;
    for (const [nome, item] of Object.entries(no.filhos)) {
      if (item.tipo === 'dir') {
        qtdDir++;
        linhas.push(`17/12/2026  09:30    <DIR>          ${nome}`);
      } else {
        qtdArq++;
        const bytes = item.conteudo.length;
        totalBytes += bytes;
        linhas.push(`17/12/2026  09:30    ${String(bytes).padStart(14, ' ')} ${nome}`);
      }
    }
    linhas.push(`               ${qtdArq} arquivo(s)   ${totalBytes} bytes`);
    linhas.push(`               ${qtdDir} pasta(s)   184.220.416.000 bytes disponíveis`);
    return { saida: linhas.join('\n'), comando: cmd, args, ok: true };
  }

  if (cmd === 'mkdir' || cmd === 'md') {
    if (!args.length) return { saida: 'A sintaxe do comando está incorreta.', comando: cmd, args, ok: false };
    for (const alvo of args) {
      const { pai, nome } = resolverPai('cmd', estado, alvo);
      if (!pai || !nome) return { saida: 'O sistema não pode encontrar o caminho especificado.', comando: cmd, args, ok: false };
      if (buscarChaveFilho('cmd', pai.filhos, nome)) {
        return { saida: `Já existe uma subpasta ou um arquivo ${nome}.`, comando: cmd, args, ok: false };
      }
      pai.filhos[nome] = dir({});
    }
    return { saida: '', comando: cmd, args, ok: true };
  }

  if (cmd === 'rmdir' || cmd === 'rd') {
    const recursivo = args.some(a => a.toLowerCase() === '/s');
    const alvos = args.filter(a => !a.startsWith('/'));
    if (!alvos.length) return { saida: 'A sintaxe do comando está incorreta.', comando: cmd, args, ok: false };
    for (const alvo of alvos) {
      const { pai, nome } = resolverPai('cmd', estado, alvo);
      if (!pai) return { saida: 'O sistema não pode encontrar o arquivo especificado.', comando: cmd, args, ok: false };
      const k = buscarChaveFilho('cmd', pai.filhos, nome);
      if (!k) return { saida: 'O sistema não pode encontrar o arquivo especificado.', comando: cmd, args, ok: false };
      if (pai.filhos[k].tipo !== 'dir') return { saida: 'O nome do diretório é inválido.', comando: cmd, args, ok: false };
      if (!recursivo && Object.keys(pai.filhos[k].filhos).length > 0) {
        return { saida: 'A pasta não está vazia.', comando: cmd, args, ok: false };
      }
      delete pai.filhos[k];
    }
    return { saida: '', comando: cmd, args, ok: true };
  }

  if (cmd === 'type') {
    if (!args.length) return { saida: 'A sintaxe do comando está incorreta.', comando: cmd, args, ok: false };
    const { no } = resolverNo('cmd', estado, args[0]);
    if (!no) return { saida: 'O sistema não pode encontrar o arquivo especificado.', comando: cmd, args, ok: false };
    if (no.tipo === 'dir') return { saida: 'Acesso negado.', comando: cmd, args, ok: false };
    return { saida: no.conteudo.replace(/\n$/, ''), comando: cmd, args, ok: true };
  }

  if (cmd === 'copy') {
    if (args.length < 2) return { saida: 'A sintaxe do comando está incorreta.', comando: cmd, args, ok: false };
    const orig = resolverNo('cmd', estado, args[0]);
    if (!orig.no || orig.no.tipo !== 'arq') {
      return { saida: 'O sistema não pode encontrar o arquivo especificado.', comando: cmd, args, ok: false };
    }
    const destExist = resolverNo('cmd', estado, args[1]);
    if (destExist.no && destExist.no.tipo === 'dir') {
      const nomeOrig = orig.partesReais[orig.partesReais.length - 1];
      destExist.no.filhos[nomeOrig] = clonarNo(orig.no);
    } else {
      const { pai, nome } = resolverPai('cmd', estado, args[1]);
      if (!pai || !nome) return { saida: 'O sistema não pode encontrar o caminho especificado.', comando: cmd, args, ok: false };
      const k = buscarChaveFilho('cmd', pai.filhos, nome);
      pai.filhos[k || nome] = clonarNo(orig.no);
    }
    return { saida: '        1 arquivo(s) copiado(s).', comando: cmd, args, ok: true };
  }

  if (cmd === 'move') {
    if (args.length < 2) return { saida: 'A sintaxe do comando está incorreta.', comando: cmd, args, ok: false };
    const { pai: paiOrig, nome: nomeOrig } = resolverPai('cmd', estado, args[0]);
    const kOrig = paiOrig && buscarChaveFilho('cmd', paiOrig.filhos, nomeOrig);
    if (!kOrig) return { saida: 'O sistema não pode encontrar o arquivo especificado.', comando: cmd, args, ok: false };
    const item = paiOrig.filhos[kOrig];
    const destExist = resolverNo('cmd', estado, args[1]);
    if (destExist.no && destExist.no.tipo === 'dir') {
      destExist.no.filhos[kOrig] = item;
    } else {
      const { pai: paiDest, nome: nomeDest } = resolverPai('cmd', estado, args[1]);
      if (!paiDest || !nomeDest) return { saida: 'O sistema não pode encontrar o caminho especificado.', comando: cmd, args, ok: false };
      const kDest = buscarChaveFilho('cmd', paiDest.filhos, nomeDest);
      paiDest.filhos[kDest || nomeDest] = item;
    }
    delete paiOrig.filhos[kOrig];
    return { saida: item.tipo === 'dir' ? '        1 pasta(s) movida(s).' : '        1 arquivo(s) movido(s).', comando: cmd, args, ok: true };
  }

  if (cmd === 'del' || cmd === 'erase') {
    if (!args.length) return { saida: 'A sintaxe do comando está incorreta.', comando: cmd, args, ok: false };
    for (const alvo of args.filter(a => !a.startsWith('/'))) {
      const { pai, nome } = resolverPai('cmd', estado, alvo);
      const k = pai && buscarChaveFilho('cmd', pai.filhos, nome);
      if (!k) return { saida: `Não foi possível encontrar ${alvo}`, comando: cmd, args, ok: false };
      if (pai.filhos[k].tipo === 'dir') return { saida: 'Para remover pastas, use rmdir.', comando: cmd, args, ok: false };
      delete pai.filhos[k];
    }
    return { saida: '', comando: cmd, args, ok: true };
  }

  if (cmd === 'tree') {
    const comArq = args.some(a => a.toLowerCase() === '/f');
    const alvo = args.find(a => !a.startsWith('/')) || '.';
    const { no, partesReais } = resolverNo('cmd', estado, alvo);
    if (!no || no.tipo !== 'dir') return { saida: 'Caminho inválido.', comando: cmd, args, ok: false };
    const linhas = [
      'Listagem de caminhos de pasta',
      `O número de série do volume é 4A8B-91C2`,
      formatarCaminho('cmd', partesReais).toUpperCase(),
      ...desenharTreeCmd(no, '', comArq),
    ];
    return { saida: linhas.join('\n'), comando: cmd, args, ok: true };
  }

  if (cmd === 'ipconfig') {
    const flag = (args[0] || '').toLowerCase();
    const r = estado.rede;
    if (flag === '/flushdns') {
      return { saida: '\nConfiguração de IP do Windows\n\nLiberação do Cache do DNS Resolver bem-sucedida.', comando: cmd, args, ok: true };
    }
    if (flag === '/release') {
      return {
        saida: `\nConfiguração de IP do Windows\n\nAdaptador Ethernet ${r.interfaceWin}:\n\n   Sufixo DNS específico de conexão. . . . . . :\n   Endereço IPv4 liberado temporariamente. Use ipconfig /renew para pedir um novo.`,
        comando: cmd, args, ok: true,
      };
    }
    if (flag === '/renew') {
      return {
        saida: [
          '',
          'Configuração de IP do Windows',
          '',
          `Adaptador Ethernet ${r.interfaceWin}:`,
          '',
          '   Sufixo DNS específico de conexão. . . . . . :',
          `   Endereço IPv4. . . . . . . . . . . . . . . : ${r.ip}`,
          `   Máscara de Sub-rede . . . . . . . . . . . . : ${r.mascara}`,
          `   Gateway Padrão. . . . . . . . . . . . . . . : ${r.gateway}`,
        ].join('\n'),
        comando: cmd, args, ok: true,
      };
    }
    if (flag === '/all') {
      return {
        saida: [
          '',
          'Configuração de IP do Windows',
          '',
          `   Nome do host. . . . . . . . . . . . . . . . : ${estado.hostname}`,
          '   Sufixo DNS primário . . . . . . . . . . . . :',
          '   Tipo de nó. . . . . . . . . . . . . . . . . : híbrido',
          '   Roteamento de IP ativado. . . . . . . . . . : não',
          '',
          `Adaptador Ethernet ${r.interfaceWin}:`,
          '',
          '   Sufixo DNS específico de conexão. . . . . . :',
          '   Descrição . . . . . . . . . . . . . . . . . : Intel(R) Ethernet Connection I219-V',
          `   Endereço Físico . . . . . . . . . . . . . . : ${r.mac}`,
          '   DHCP Habilitado . . . . . . . . . . . . . . : Sim',
          '   Configuração Automática Habilitada. . . . . : Sim',
          '   Endereço IPv6 de link local . . . . . . . . : fe80::1c2b:9a4f:3d11:7e20%12',
          `   Endereço IPv4. . . . . . . . . . . . . . . : ${r.ip}(Preferencial)`,
          `   Máscara de Sub-rede . . . . . . . . . . . . : ${r.mascara}`,
          `   Gateway Padrão. . . . . . . . . . . . . . . : ${r.gateway}`,
          `   Servidor DHCP . . . . . . . . . . . . . . . : ${r.gateway}`,
          `   Servidores DNS. . . . . . . . . . . . . . . : ${r.dns[0]}`,
          `                                                 ${r.dns[1]}`,
        ].join('\n'),
        comando: cmd, args, ok: true,
      };
    }
    return {
      saida: [
        '',
        'Configuração de IP do Windows',
        '',
        `Adaptador Ethernet ${r.interfaceWin}:`,
        '',
        '   Sufixo DNS específico de conexão. . . . . . :',
        '   Endereço IPv6 de link local . . . . . . . . : fe80::1c2b:9a4f:3d11:7e20%12',
        `   Endereço IPv4. . . . . . . . . . . . . . . : ${r.ip}`,
        `   Máscara de Sub-rede . . . . . . . . . . . . : ${r.mascara}`,
        `   Gateway Padrão. . . . . . . . . . . . . . . : ${r.gateway}`,
      ].join('\n'),
      comando: cmd, args, ok: true,
    };
  }

  if (cmd === 'ping') {
    let qtd = 4;
    let alvo = null;
    for (let i = 0; i < args.length; i++) {
      if (args[i].toLowerCase() === '-n' && args[i + 1]) {
        qtd = Math.max(1, Math.min(10, parseInt(args[i + 1], 10) || 4));
        i++;
      } else if (!args[i].startsWith('-')) {
        alvo = args[i];
      }
    }
    if (!alvo) {
      return { saida: 'Uso: ping [-n contagem] destino\nExemplo: ping 192.168.0.1', comando: cmd, args, ok: false };
    }
    const h = resolverHost(estado, alvo);
    if (!h.encontrado) {
      return {
        saida: `A solicitação ping não pôde encontrar o host ${alvo}. Verifique o nome e tente novamente.`,
        comando: cmd, args, ok: false,
      };
    }
    const cab = h.ip !== alvo
      ? `Disparando ${alvo} [${h.ip}] com 32 bytes de dados:`
      : `Disparando ${h.ip} com 32 bytes de dados:`;
    const linhas = ['', cab];
    if (!h.alcançavel) {
      for (let i = 0; i < qtd; i++) linhas.push('Esgotado o tempo limite do pedido.');
      linhas.push('');
      linhas.push(`Estatísticas do Ping para ${h.ip}:`);
      linhas.push(`    Pacotes: Enviados = ${qtd}, Recebidos = 0, Perdidos = ${qtd} (100% de perda),`);
      return { saida: linhas.join('\n'), comando: cmd, args, ok: true };
    }
    const tempos = [];
    for (let i = 0; i < qtd; i++) {
      const base = Math.round(h.ms + (i % 2 === 0 ? 0 : 1));
      tempos.push(base);
      const tStr = h.ms < 1 ? 'tempo<1ms' : `tempo=${base}ms`;
      linhas.push(`Resposta de ${h.ip}: bytes=32 ${tStr} TTL=${h.ttl}`);
    }
    const min = Math.min(...tempos);
    const max = Math.max(...tempos);
    const med = Math.round(tempos.reduce((a, b) => a + b, 0) / tempos.length);
    linhas.push('');
    linhas.push(`Estatísticas do Ping para ${h.ip}:`);
    linhas.push(`    Pacotes: Enviados = ${qtd}, Recebidos = ${qtd}, Perdidos = 0 (0% de perda),`);
    linhas.push('Aproximar um número redondo de vezes em milissegundos:');
    linhas.push(`    Mínimo = ${min}ms, Máximo = ${max}ms, Média = ${med}ms`);
    return { saida: linhas.join('\n'), comando: cmd, args, ok: true };
  }

  if (cmd === 'tracert') {
    const alvo = args.find(a => !a.startsWith('-'));
    if (!alvo) return { saida: 'Uso: tracert destino\nExemplo: tracert 8.8.8.8', comando: cmd, args, ok: false };
    const h = resolverHost(estado, alvo);
    if (!h.encontrado) return { saida: `Não é possível resolver o nome de sistema de destino ${alvo}.`, comando: cmd, args, ok: false };
    const linhas = [
      '',
      `Rastreando a rota para ${h.nome} [${h.ip}]`,
      'com no máximo 30 saltos:',
      '',
    ];
    if (h.local) {
      linhas.push(`  1    <1 ms    <1 ms    <1 ms  ${h.ip}`);
    } else {
      linhas.push('  1    <1 ms    <1 ms    <1 ms  192.168.0.1');
      linhas.push('  2     2 ms     1 ms     2 ms  192.168.100.1');
      linhas.push('  3     9 ms     8 ms     9 ms  100.64.0.1');
      linhas.push('  4    11 ms    10 ms    11 ms  187.85.12.33');
      linhas.push(`  5    ${Math.round(h.ms)} ms    ${Math.round(h.ms)} ms    ${Math.round(h.ms + 1)} ms  ${h.nome} [${h.ip}]`);
    }
    linhas.push('', 'Rastreamento concluído.');
    return { saida: linhas.join('\n'), comando: cmd, args, ok: true };
  }

  if (cmd === 'nslookup') {
    const alvo = args[0];
    const servidor = args[1] || estado.rede.dns[1];
    if (!alvo) {
      return {
        saida: `Servidor Padrão:  roteador.local\nAddress:  ${servidor}\n\nDica: informe um domínio, por exemplo: nslookup google.com`,
        comando: cmd, args, ok: true,
      };
    }
    const h = resolverHost(estado, alvo);
    if (!h.encontrado) {
      return {
        saida: `Servidor:  roteador.local\nAddress:  ${servidor}\n\n*** roteador.local não encontrou ${alvo}: Non-existent domain`,
        comando: cmd, args, ok: false,
      };
    }
    return {
      saida: [
        'Servidor:  roteador.local',
        `Address:  ${servidor}`,
        '',
        'Não é resposta autoritativa:',
        `Nome:    ${h.nome}`,
        `Address:  ${h.ip}`,
      ].join('\n'),
      comando: cmd, args, ok: true,
    };
  }

  if (cmd === 'arp') {
    if (args.some(a => a.toLowerCase() === '-a')) {
      return {
        saida: [
          '',
          `Interface: ${estado.rede.ip} --- 0xc`,
          '  Endereço IP           Endereço físico       Tipo',
          '  192.168.0.1           a4-2b-b0-1f-6c-22     dinâmico',
          '  192.168.0.10          00-1b-44-11-3a-b7     dinâmico',
          '  192.168.0.15          3c-52-82-9e-41-07     dinâmico',
          '  192.168.0.255         ff-ff-ff-ff-ff-ff     estático',
        ].join('\n'),
        comando: cmd, args, ok: true,
      };
    }
    return { saida: 'Uso: arp -a (mostra os endereços IP e MAC conhecidos na rede local).', comando: cmd, args, ok: true };
  }

  if (cmd === 'netstat') {
    return {
      saida: [
        '',
        'Conexões ativas',
        '',
        '  Proto  Endereço local         Endereço externo       Estado',
        `  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING`,
        `  TCP    0.0.0.0:445            0.0.0.0:0              LISTENING`,
        `  TCP    ${estado.rede.ip}:51420     142.250.79.46:443      ESTABLISHED`,
        `  TCP    ${estado.rede.ip}:51428     192.168.0.10:445       ESTABLISHED`,
        `  UDP    0.0.0.0:5353           *:*`,
      ].join('\n'),
      comando: cmd, args, ok: true,
    };
  }

  if (cmd === 'getmac') {
    if (args.some(a => a.toLowerCase() === '/v')) {
      return {
        saida: [
          'Nome da conexão Adaptador de rede               Endereço físico    Nome do transporte',
          '=============== =============================== ================== =========================================',
          `Ethernet        Intel(R) Ethernet I219-V        ${estado.rede.mac}  \\Device\\Tcpip_{6B1A5D7C-9E12-4A01}`,
          'Wi-Fi           Intel(R) Wi-Fi 6 AX201          A0-CE-C8-12-77-90  Mídia desconectada',
        ].join('\n'),
        comando: cmd, args, ok: true,
      };
    }
    return {
      saida: [
        '',
        'Endereço físico    Nome do transporte',
        '================== ==================================================',
        `${estado.rede.mac}  \\Device\\Tcpip_{6B1A5D7C-9E12-4A01}`,
        'A0-CE-C8-12-77-90  Mídia desconectada',
      ].join('\n'),
      comando: cmd, args, ok: true,
    };
  }

  if (cmd === 'systeminfo') {
    return {
      saida: [
        `Nome do host:                      ${estado.hostname}`,
        'Nome do sistema operacional:       Microsoft Windows 11 Pro',
        'Versão do sistema operacional:     10.0.22631 N/A Compilação 22631',
        'Fabricante do sistema:             Dell Inc.',
        'Modelo do sistema:                 OptiPlex 3080',
        'Tipo de sistema:                   x64-based PC',
        'Processador(es):                   1 processador(es) instalado(s): Intel64 Family 6 Core i5-10400 @ 2.90GHz',
        'Versão da BIOS:                    Dell Inc. 2.21.0 (UEFI)',
        'Memória física total:              16.384 MB',
        'Memória física disponível:         9.840 MB',
        `Placa(s) de Rede:                  Intel(R) Ethernet I219-V (${estado.rede.ip})`,
      ].join('\n'),
      comando: cmd, args, ok: true,
    };
  }

  if (cmd === 'tasklist') {
    const linhas = [
      '',
      'Nome da imagem                   PID Nome da sessão      Uso de mem.',
      '========================= ========== ================ ============',
    ];
    for (const p of estado.processosWin) {
      linhas.push(`${p.nome.padEnd(25)} ${String(p.pid).padStart(10)} ${p.sessao.padEnd(16)} ${p.mem.padStart(12)}`);
    }
    return { saida: linhas.join('\n'), comando: cmd, args, ok: true };
  }

  if (cmd === 'taskkill') {
    let alvoNome = null;
    let alvoPid = null;
    for (let i = 0; i < args.length; i++) {
      const a = args[i].toLowerCase();
      if (a === '/im' && args[i + 1]) { alvoNome = args[i + 1].toLowerCase(); i++; }
      else if (a === '/pid' && args[i + 1]) { alvoPid = parseInt(args[i + 1], 10); i++; }
    }
    if (!alvoNome && !alvoPid) {
      return { saida: 'Uso: taskkill /im notepad.exe /f  ou  taskkill /pid 4120 /f', comando: cmd, args, ok: false };
    }
    const idx = estado.processosWin.findIndex(p => (alvoNome && p.nome.toLowerCase() === alvoNome) || (alvoPid && p.pid === alvoPid));
    if (idx < 0) {
      return { saida: `ERRO: o processo "${alvoNome || alvoPid}" não foi encontrado.`, comando: cmd, args, ok: false };
    }
    const proc = estado.processosWin[idx];
    if (proc.pid === 4) {
      return { saida: 'ERRO: o processo "System" com PID 4 não pôde ser finalizado. Acesso negado.', comando: cmd, args, ok: false };
    }
    estado.processosWin.splice(idx, 1);
    return { saida: `ÊXITO: o processo "${proc.nome}" com PID ${proc.pid} foi finalizado.`, comando: cmd, args, ok: true };
  }

  if (cmd === 'sfc') {
    if (args.some(a => a.toLowerCase() === '/scannow')) {
      return {
        saida: [
          '',
          'Iniciando verificação de arquivos do sistema. Esse processo levará alguns minutos.',
          '',
          'Iniciando fase de verificação da verificação do sistema.',
          'Verificação 100% concluída.',
          '',
          'A Proteção de Recursos do Windows não encontrou nenhuma violação de integridade.',
        ].join('\n'),
        comando: cmd, args, ok: true,
      };
    }
    return {
      saida: 'Verificador de Arquivos do Sistema (SFC).\nNo Windows real, abra o Prompt como Administrador e rode: sfc /scannow',
      comando: cmd, args, ok: true,
    };
  }

  if (cmd === 'chkdsk') {
    return {
      saida: [
        'O tipo do sistema de arquivos é NTFS.',
        '',
        'Estágio 1: Examinando a estrutura básica do sistema de arquivos...',
        '  284160 registros de arquivo processados.',
        'Verificação de arquivo concluída.',
        'Estágio 2: Examinando o vínculo de nome de arquivo...',
        '  341028 entradas de índice processadas.',
        'Verificação de índice concluída.',
        'Estágio 3: Examinando descritores de segurança...',
        'Verificação de descritor de segurança concluída.',
        '',
        'O Windows verificou o sistema de arquivos e não encontrou problemas.',
        'Dica: para corrigir setores ruins no Windows real, usa-se chkdsk C: /f /r como Administrador.',
      ].join('\n'),
      comando: cmd, args, ok: true,
    };
  }

  if (cmd === 'shutdown') {
    const flags = args.map(a => a.toLowerCase());
    if (flags.includes('/r')) {
      return {
        saida: '[Simulado] Reinício agendado. Flags mais usadas: /r reinicia, /s desliga, /t 0 define o tempo em segundos, /a cancela.\nNada foi desligado aqui porque estamos no laboratório.',
        comando: cmd, args, ok: true,
      };
    }
    if (flags.includes('/s')) {
      return {
        saida: '[Simulado] Desligamento agendado (/s desliga o PC, /t 0 faz na hora, /a cancela se houver contagem).\nNada foi desligado aqui porque estamos no laboratório.',
        comando: cmd, args, ok: true,
      };
    }
    if (flags.includes('/a')) {
      return { saida: '[Simulado] Comando /a cancela um desligamento ou reinício agendado.', comando: cmd, args, ok: true };
    }
    return {
      saida: [
        'Opções principais do shutdown no suporte:',
        '  shutdown /s /t 0   Desliga o computador imediatamente',
        '  shutdown /r /t 0   Reinicia imediatamente',
        '  shutdown /r /t 60  Agenda reinício em 60 segundos',
        '  shutdown /a        Cancela um desligamento agendado',
      ].join('\n'),
      comando: cmd, args, ok: true,
    };
  }

  return {
    saida: `'${cmdOriginal}' não é reconhecido como um comando interno\nou externo, um programa operável ou um arquivo em lotes.`,
    comando: cmd,
    args,
    ok: false,
  };
}

// ---------- execução: BASH (Linux Mint) ----------

const AJUDA_BASH = `Comandos disponíveis neste laboratório do Linux (bash):

Navegação e arquivos:
  pwd           Mostra o caminho da pasta atual
  ls            Lista arquivos (-l detalhado, -a ocultos, -la, -lh)
  cd            Muda de pasta (cd Documentos, cd .., cd ~, cd /etc)
  mkdir         Cria pasta (-p cria pastas intermediárias)
  touch         Cria arquivo vazio
  cat           Mostra todo o conteúdo de um arquivo
  head / tail   Mostra as primeiras ou últimas linhas (-n N)
  nano          Edita um arquivo (Ctrl+O salva, Ctrl+X sai)
  grep          Busca um texto (-i ignora maiúsculas, -v inverte, -c conta, -n numera)
  sort / uniq   Ordena linhas (-n número, -r inverte) e junta repetidas (-c conta)
  cut / wc      Recorta colunas (cut -d" " -f1) e conta linhas (wc -l)
  echo          Escreve texto na tela (aceita > e >> para arquivos)
  cp / mv       Copia (-r para pastas) ou move/renomeia
  rm            Remove arquivo (-r para pasta, -f sem confirmar)
  find          Procura arquivos por nome (find . -name "*.txt")
  clear         Limpa a tela

Sistema e pacotes:
  whoami        Mostra o usuário logado
  hostname      Mostra o nome da máquina
  uname         Mostra informações do kernel (uname -a)
  lsb_release   Mostra a distribuição instalada (lsb_release -a)
  neofetch      Resumo do sistema e do ThinkPad T490 com Linux Mint
  df -h         Espaço livre nos discos
  free -h       Uso de memória RAM
  ps / top      Processos em execução (ps aux)
  chmod / chown Altera permissões (chmod 644 arq) e dono (sudo chown ana:equipe arq)
  id / groups   Mostra seu usuário e seus grupos
  du -sh        Mostra o tamanho de uma pasta
  sudo          Executa como administrador (sudo apt update/install, sudo systemctl)
  history       Histórico de comandos digitados
  man <cmd>     Resumo rápido em português sobre um comando

Rede:
  ip a / ip r   Mostra placas e IPs (ip a) ou tabela de rotas (ip r)
  ping          Testa conexão (ping -c 4 192.168.0.1)
  traceroute    Mostra os saltos até um destino
  nslookup/dig  Consulta DNS
  ss -tuln      Mostra portas escutando no sistema
  curl -I       Consulta os cabeçalhos HTTP de um endereço`;

const MAN_PAGES = {
  ls: 'ls [opções] [pasta]\nLista o conteúdo de uma pasta.\n  -l  Formato longo (permissões, dono, tamanho, data)\n  -a  Mostra também arquivos ocultos (começam com ponto)\n  -h  Tamanhos fáceis de ler (K, M, G)\nExemplo: ls -la',
  cd: 'cd [pasta]\nEntra em outra pasta.\n  cd Documentos   Entra na subpasta Documentos\n  cd ..           Volta um nível\n  cd ~  ou  cd    Volta para a sua pasta pessoal (/home/aluno)\n  cd /etc         Vai direto para um caminho absoluto',
  pwd: 'pwd\nImprime o caminho completo da pasta onde você está agora.',
  mkdir: 'mkdir [-p] <nome>\nCria uma pasta nova. Com -p cria também as pastas pai que não existirem.\nExemplo: mkdir lab',
  touch: 'touch <arquivo>\nCria um arquivo vazio novo ou atualiza a data de modificação se ele já existir.\nExemplo: touch lab/teste.txt',
  cat: 'cat <arquivo>\nMostra o conteúdo inteiro de um arquivo de texto na tela.\nExemplo: cat Documentos/relatorio.txt',
  head: 'head [-n N] <arquivo>\nMostra as primeiras N linhas (padrão 10) de um arquivo.\nExemplo: head -n 5 /var/log/syslog',
  tail: 'tail [-n N] <arquivo>\nMostra as últimas N linhas (padrão 10) de um arquivo. Muito usado para ler logs.\nExemplo: tail -n 5 /var/log/syslog',
  grep: 'grep [-i] [-n] <padrao> <arquivo>\nProcura linhas que contenham um texto dentro de um arquivo.\n  -i  Ignora maiúsculas e minúsculas\n  -n  Mostra o número da linha\nExemplo: grep -i erro Documentos/relatorio.txt',
  cp: 'cp [-r] <origem> <destino>\nCopia arquivos. Use -r para copiar pastas inteiras.',
  mv: 'mv <origem> <destino>\nMove um arquivo ou pasta para outro lugar, ou renomeia no mesmo lugar.',
  rm: 'rm [-r] [-f] <alvo>\nRemove arquivos sem mandar para a lixeira.\n  -r  Remove pastas e tudo dentro delas\n  -f  Não pede confirmação\nCuidado: confira sempre o caminho antes de apertar Enter.',
  chmod: 'chmod <modo> <arquivo>\nAltera permissões de leitura (r=4), escrita (w=2) e execução (x=1).\nExemplos: chmod +x script.sh  |  chmod 644 relatorio.txt  |  chmod 755 pasta',
  sudo: 'sudo <comando>\nExecuta um comando com permissão de administrador (root).\nNo suporte, aparece muito com apt (instalar programas) e systemctl (gerenciar serviços).',
  apt: 'apt <ação> [pacote]\nGerenciador de pacotes do Ubuntu, Debian e Linux Mint.\n  sudo apt update             Atualiza a lista de pacotes disponíveis\n  sudo apt upgrade            Atualiza os programas instalados\n  sudo apt install <pacote>   Instala um programa novo\n  sudo apt remove <pacote>    Remove um programa',
  ip: 'ip <subcomando>\nSubstitui o antigo ifconfig no Linux moderno.\n  ip a   (ou ip addr)   Mostra placas de rede, MAC e endereços IP\n  ip r   (ou ip route)  Mostra o gateway padrão e as rotas',
  ping: 'ping [-c N] <destino>\nEnvia pacotes ICMP para testar se um aparelho responde.\nNo Linux real, sem -c ele dispara sem parar até você apertar Ctrl+C.',
  nano: 'nano <arquivo>\nEditor de texto dentro do terminal.\n  Ctrl+O e Enter   Salva\n  Ctrl+X           Sai\nPara arquivos do sistema: sudo nano /etc/hosts',
  sort: 'sort [-n] [-r] [-u]\nOrdena as linhas.\n  -n  Por número\n  -r  Do maior para o menor\n  -u  Tira as repetidas',
  uniq: 'uniq [-c] [-d]\nJunta linhas repetidas que estão uma embaixo da outra. Por isso, use sort antes.\n  -c  Conta quantas vezes cada uma aparece',
  cut: 'cut -d<separador> -f<campos>\nRecorta colunas.\nExemplo: cut -d":" -f1 /etc/passwd',
  wc: 'wc [-l] [-w]\nConta linhas (-l) ou palavras (-w).\nExemplo: grep Failed /var/log/auth.log | wc -l',
  tee: 'tee [-a] <arquivo>\nMostra na tela e grava no arquivo ao mesmo tempo. Com -a, acrescenta no fim.',
  chown: 'sudo chown <dono>:<grupo> <arquivo>\nTroca o dono e o grupo. Com -R, vale para a pasta inteira.',
  resolvectl: 'resolvectl status\nMostra qual servidor DNS está em uso.\n  sudo resolvectl dns enp0s31f6 8.8.8.8   Troca o DNS da placa até reiniciar',
  nmcli: 'nmcli device\nMostra as placas de rede no NetworkManager.\n  nmcli device connect enp0s31f6   Liga a placa',
  ss: 'ss -tuln\nMostra quais portas TCP (-t) e UDP (-u) estão escutando (-l) em formato numérico (-n).',
  systemctl: 'systemctl <ação> <serviço>\nControla serviços em segundo plano no Linux.\n  systemctl status ssh\n  sudo systemctl start nginx\n  sudo systemctl restart NetworkManager',
  curl: 'curl [-I] <url>\nFaz requisições HTTP direto pelo terminal. Com -I mostra só os cabeçalhos de resposta.',
  find: 'find [caminho] [-name padrao]\nProcura arquivos e pastas descendo pelas subpastas.\nExemplo: find . -name "*.txt"',
  adduser: 'sudo adduser <usuário>\nCria a conta, a pasta em /home e pede a senha.\n  sudo adduser carla vendas   Põe a carla no grupo vendas',
  usermod: 'sudo usermod [opções] <usuário>\n  -aG grupo   Acrescenta a um grupo. Sem o a, sai de todos os outros\n  -L          Trava a senha\n  -e 1        Faz a conta vencer, e nem a chave SSH entra',
  passwd: 'passwd\nTroca a sua senha.\n  sudo passwd carla      Troca a senha de outra pessoa\n  sudo passwd -S carla   Mostra se está travada (L) ou com senha (P)',
  getent: 'getent passwd|group [nome]\nMostra as contas ou os grupos da máquina.',
  chgrp: 'sudo chgrp <grupo> <arquivo>\nTroca só o grupo.',
  du: 'du [-s] [-h] [--max-depth=N] [pasta]\nMostra quanto cada pasta ocupa.\n  -h             Em K, M e G\n  -s             Só o total\n  --max-depth=1  Só um nível abaixo\nExemplo: sudo du -xh --max-depth=1 / | sort -h',
  truncate: 'sudo truncate -s 0 <arquivo>\nEsvazia o arquivo sem apagar. É o jeito certo com log que está em uso.',
  lsof: 'sudo lsof +L1\nMostra arquivos apagados que um programa ainda segura aberto.',
  journalctl: 'journalctl -u <serviço>\nLê o registro de um serviço.\n  --disk-usage              Quanto o registro ocupa\n  --vacuum-size=200M        Corta o que passar disso (com sudo)',
  ncdu: 'ncdu [pasta]\nNavega pelo uso do disco. Setas andam, Enter entra, d apaga e q sai.',
  df: 'df -h\nMostra quanto espaço está usado e livre em cada partição de disco.',
  free: 'free -h\nMostra o total, uso e memória RAM disponível.',
  ps: 'ps aux\nLista os processos rodando na máquina com usuário, PID, CPU e memória.',
};


export function aplicarChmod(permsAtual, modo) {
  const tipoPrefix = permsAtual[0] || '-';
  if (modo.includes(',')) return modo.split(',').reduce((p, m) => p && aplicarChmod(p, m), permsAtual);
  // o s no grupo é o setgid; em pasta, um chmod de três números não tira ele
  const comS = (p, liga) => (liga ? p.slice(0, 6) + (p[6] === 'x' ? 's' : p[6] === '-' ? 'S' : p[6]) + p.slice(7) : p);
  if (/^[02]?[0-7]{3}$/.test(modo)) {
    const mapa = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'], d = modo.slice(-3);
    return comS(tipoPrefix + mapa[+d[0]] + mapa[+d[1]] + mapa[+d[2]], modo[0] === '2' && modo.length === 4 || (modo.length === 3 && tipoPrefix === 'd' && 'sS'.includes(permsAtual[6])));
  }
  if (/^g[+-]s$/.test(modo)) return modo[1] === '+' ? comS(permsAtual, true) : permsAtual.slice(0, 6) + (permsAtual[6] === 's' ? 'x' : permsAtual[6] === 'S' ? '-' : permsAtual[6]) + permsAtual.slice(7);
  const m = /^([ugoa]*)([+\-=])([rwx]+)$/.exec(modo);
  if (!m) return null;
  const quem = m[1] || 'a';
  const op = m[2];
  const bits = m[3];
  const arr = permsAtual.slice(1).split('');
  const grupos = [];
  if (quem.includes('u') || quem.includes('a')) grupos.push(0);
  if (quem.includes('g') || quem.includes('a')) grupos.push(3);
  if (quem.includes('o') || quem.includes('a')) grupos.push(6);
  for (const g of grupos) {
    if (op === '=') { arr[g] = '-'; arr[g + 1] = '-'; arr[g + 2] = '-'; }
    for (const b of bits) {
      const idx = b === 'r' ? 0 : b === 'w' ? 1 : 2;
      arr[g + idx] = op === '-' ? '-' : b;
    }
  }
  return tipoPrefix + arr.join('');
}

function globParaRegex(padrao) {
  const esc = padrao.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.');
  return new RegExp(`^${esc}$`);
}

function buscarFind(no, basePath, regexNome, out = []) {
  const nomeBase = basePath.split('/').filter(Boolean).pop() || basePath;
  if (!regexNome || regexNome.test(nomeBase)) out.push(basePath);
  if (no.tipo === 'dir') {
    for (const [k, filho] of Object.entries(no.filhos)) {
      const prox = basePath === '/' ? '/' + k : `${basePath}/${k}`;
      buscarFind(filho, prox, regexNome, out);
    }
  }
  return out;
}

// nome: [descrição, versão, tamanho]
const PACOTES = {
  btop: ['monitor de CPU, memória, disco e rede com gráficos', '1.3.0-1', '1.480 kB'],
  htop: ['monitor interativo de processos no terminal', '3.3.0-4build1', '171 kB'],
  ncdu: ['mostra o que ocupa espaço no disco', '1.19-0.1', '45,6 kB'],
  tldr: ['exemplos curtos de cada comando', '0.9.2-6', '1.120 kB'],
  tree: ['exibe pastas em formato de árvore', '2.1.1-2ubuntu3', '47,1 kB'],
  bat: ['cat com cores e números de linha (roda como batcat)', '0.24.0-1build1', '2.114 kB'],
  ripgrep: ['busca texto em pastas inteiras (roda como rg)', '14.1.0-1', '1.516 kB'],
  tmux: ['divide o terminal e mantém a sessão viva', '3.4-1build1', '429 kB'],
  mtr: ['ping e traceroute juntos, ao vivo', '0.95-1.1', '66,3 kB'],
  jq: ['lê e filtra respostas JSON', '1.7.1-3build1', '65,5 kB'],
  nmap: ['scanner de rede e portas', '7.94+git20230807-3build2', '1.694 kB'],
  nginx: ['servidor web e proxy reverso', '1.24.0-2ubuntu7', '521 kB'],
  curl: ['transferências HTTP pela linha de comando', '8.5.0-2ubuntu10.4', '227 kB'],
  git: ['sistema de controle de versão', '1:2.43.0-1ubuntu7', '3.680 kB'],
  vim: ['editor de texto no terminal', '2:9.1.0016-1ubuntu7', '1.881 kB'],
  'net-tools': ['utilitários antigos de rede (ifconfig, netstat)', '2.10-0.1ubuntu4', '204 kB'],
  neofetch: ['resumo do sistema com o logo da distro', '7.1.0-4', '78,1 kB'],
  'openssh-server': ['servidor SSH, para acessar esta máquina de outra', '1:9.6p1-3ubuntu13', '509 kB'],
};
// programa que o comando chama: pacote que o traz
const VEM_DE = { btop: 'btop', htop: 'htop', ncdu: 'ncdu', tldr: 'tldr', tree: 'tree', batcat: 'bat', rg: 'ripgrep', tmux: 'tmux', mtr: 'mtr', jq: 'jq', nmap: 'nmap' };

function executarApt(estado, args, comSudo) {
  const sub = args[0];
  const semFlags = args.slice(1).filter(a => !a.startsWith('-'));
  if (!sub) {
    return { saida: 'Uso: sudo apt update | upgrade | install <pacote> | remove <pacote> | search <termo>', ok: false };
  }
  if (sub === 'search' || sub === 'show') {
    const termo = (semFlags[0] || '').toLowerCase();
    if (sub === 'show') return PACOTES[termo] ? { saida: `Package: ${termo}\nVersion: ${PACOTES[termo][1]}\nDescription: ${PACOTES[termo][0]}`, ok: true } : { saida: `N: Não foi possível localizar o pacote ${termo}`, ok: false };
    const achados = Object.entries(PACOTES).filter(([n, [d]]) => !termo || n.includes(termo) || d.toLowerCase().includes(termo));
    return { saida: achados.length ? achados.map(([n, [d, v]]) => `${n}/noble ${v} amd64${estado.pacotes.includes(n) ? ' [instalado]' : ''}\n  ${d}`).join('\n') : 'Nenhum pacote encontrado.', ok: true };
  }
  if (sub === 'list') {
    if (args.includes('--upgradable')) return { saida: ['Listando... Pronto', ...(estado.aptAtualizado && !estado.aptEmDia ? ['curl/noble-updates 8.5.0-2ubuntu10.6 amd64 [atualizável de: 8.5.0-2ubuntu10.4]', 'iproute2/noble-updates 6.1.0-1ubuntu6.2 amd64 [atualizável de: 6.1.0-1ubuntu6]', 'openssl/noble-updates 3.0.13-0ubuntu3.5 amd64 [atualizável de: 3.0.13-0ubuntu3.4]'] : [])].join('\n'), ok: true };
    return { saida: ['Listando... Pronto', ...[...estado.pacotes].sort().map(n => `${n}/noble,now ${PACOTES[n]?.[1] || '1.0'} amd64 [instalado]`)].join('\n'), ok: true };
  }
  if (!comSudo) {
    return {
      saida: 'E: Não foi possível abrir o arquivo de trava /var/lib/apt/lists/lock - open (13: Permissão negada)\nDica: rode o comando com sudo na frente.',
      ok: false,
    };
  }
  if (sub === 'update') {
    if (estado.rede.desligada || dnsFalha(estado)) return { saida: "Err:1 http://archive.ubuntu.com/ubuntu noble InRelease\n  Falha temporária ao resolver 'archive.ubuntu.com'\nW: Falhou ao buscar alguns arquivos de índice. Eles foram ignorados ou os antigos foram usados.", ok: false };
    estado.aptAtualizado = true;
    return {
      saida: [
        'Atingido:1 http://archive.ubuntu.com/ubuntu noble InRelease',
        'Obter:2 http://packages.linuxmint.com wilma InRelease [24,2 kB]',
        'Atingido:3 http://security.ubuntu.com/ubuntu noble-security InRelease',
        'Baixados 24,2 kB em 1s (31,5 kB/s)',
        'Lendo listas de pacotes... Pronto',
        'Construindo árvore de dependências... Pronto',
        '3 pacotes podem ser atualizados. Rode "sudo apt upgrade" para atualizar.',
      ].join('\n'),
      ok: true,
    };
  }
  if (sub === 'upgrade' || sub === 'full-upgrade') {
    const tem = estado.aptAtualizado && !estado.aptEmDia;
    estado.aptEmDia = estado.aptEmDia || tem;
    return {
      saida: tem
        ? 'Lendo listas de pacotes... Pronto\nCalculando atualização... Pronto\nOs seguintes pacotes serão atualizados:\n  curl iproute2 openssl\n3 atualizados, 0 novos instalados, 0 a remover.\nConfigurando pacotes... Pronto.'
        : `Lendo listas de pacotes... Pronto\nCalculando atualização... Pronto\n0 atualizados, 0 novos instalados, 0 a remover.${estado.aptAtualizado ? '' : '\n(A lista deste PC está velha. Rode sudo apt update antes.)'}`,
      ok: true,
    };
  }
  if (sub === 'install' || sub === 'reinstall') {
    if (!semFlags.length) return { saida: 'Informe o nome do pacote. Exemplo: sudo apt install htop', ok: false };
    const topo = 'Lendo listas de pacotes... Pronto\nConstruindo árvore de dependências... Pronto';
    const ruins = semFlags.filter(p => !PACOTES[p] && !estado.pacotes.includes(p));
    if (ruins.length) return { saida: [topo, ...ruins.map(p => `E: Impossível encontrar o pacote ${p}`)].join('\n'), ok: false };
    if (estado.rede.desligada || dnsFalha(estado)) return { saida: `${topo}\nErr:1 http://archive.ubuntu.com/ubuntu noble/main\n  Falha temporária ao resolver 'archive.ubuntu.com'\nE: Falha ao baixar alguns arquivos`, ok: false };
    const novos = semFlags.filter(p => !estado.pacotes.includes(p));
    if (!novos.length) return { saida: `${semFlags.map(p => `${p} já é a versão mais nova.`).join('\n')}\n0 atualizados, 0 novos instalados, 0 a remover.`, ok: true };
    estado.pacotes.push(...novos);
    return {
      saida: [topo, `Os NOVOS pacotes a seguir serão instalados:\n  ${novos.join(' ')}`, `0 atualizados, ${novos.length} novos instalados, 0 a remover.`,
        ...novos.map((p, i) => `Obter:${i + 1} http://archive.ubuntu.com/ubuntu noble ${p} ${PACOTES[p][1]} [${PACOTES[p][2]}]`), ...novos.map(p => `Configurando ${p} (${PACOTES[p][1]}) ...`)].join('\n'),
      ok: true,
    };
  }
  if (sub === 'remove' || sub === 'purge') {
    if (!semFlags.length) return { saida: 'Informe o pacote a remover. Exemplo: sudo apt remove htop', ok: false };
    const fora = semFlags.find(p => !estado.pacotes.includes(p));
    if (fora) return { saida: `O pacote '${fora}' não está instalado, logo não foi removido.`, ok: false };
    estado.pacotes = estado.pacotes.filter(p => !semFlags.includes(p));
    return { saida: semFlags.map(p => `Removendo ${p}... Pronto.`).join('\n'), ok: true };
  }
  if (sub === 'autoremove') return { saida: '0 atualizados, 0 novos instalados, 0 a remover.', ok: true };
  return { saida: `E: Operação inválida ${sub}`, ok: false };
}

function executarSystemctl(estado, args, comSudo) {
  const agora = args.includes('--now'); args = args.filter(a => a !== '--now').map((a, i) => (i ? a.replace(/\.service$/, '') : a));
  const acao = args[0];
  const nome = args[1];
  if (!acao || !nome) {
    return { saida: 'Uso: sudo systemctl status|start|stop|restart|enable|disable <ssh|nginx|NetworkManager>', ok: false };
  }
  const srv = estado.servicos[nome];
  if (!srv) {
    return { saida: `Unit ${nome}.service could not be found.`, ok: false };
  }
  if (acao === 'status') {
    const st = srv.ativo ? 'active (running)' : 'inactive (dead)';
    const bolinha = srv.ativo ? '●' : '○';
    return {
      saida: [
        `${bolinha} ${nome}.service - ${srv.desc}`,
        `     Loaded: loaded (/lib/systemd/system/${nome}.service; ${srv.desabilitado ? 'disabled' : 'enabled'})`,
        `     Active: ${st} since Thu 2026-12-17 08:01:15 -03`,
        srv.ativo ? `   Main PID: ${srv.pid} (${nome})` : '   Main PID: -',
      ].join('\n'),
      ok: true,
    };
  }
  if (!comSudo) {
    return { saida: `Falha ao executar ${acao} em ${nome}.service: Permissão negada. Tente com sudo.`, ok: false };
  }
  if (acao === 'enable' || acao === 'disable') {
    srv.desabilitado = acao === 'disable';
    if (agora) { srv.ativo = acao === 'enable'; srv.pid = srv.ativo ? srv.pid || 1420 : null; }
    const elo = `/etc/systemd/system/multi-user.target.wants/${nome}.service`;
    return { saida: srv.desabilitado ? `Removed "${elo}".` : `Created symlink ${elo} → /usr/lib/systemd/system/${nome}.service.`, ok: true };
  }
  if (acao !== 'start' && estado.disco?.preso === nome) estado.disco.presos = 0;
  if (acao === 'start' || acao === 'restart') {
    srv.ativo = true;
    srv.pid = srv.pid || 1420;
    return { saida: '', ok: true };
  }
  if (acao === 'stop') {
    srv.ativo = false;
    srv.pid = null;
    return { saida: '', ok: true };
  }
  return { saida: `Operação desconhecida: ${acao}`, ok: false };
}

// Abre o nano: a tela do editor fica no terminal.js, que devolve o texto em salvarNano
function abrirNano(estado, args, sudo) {
  const alvo = args.find(a => !a.startsWith('-')) || '';
  const { no } = alvo ? resolverNo('bash', estado, alvo) : {};
  if (no?.tipo === 'dir') return { saida: `nano: "${alvo}" é um diretório`, ok: false };
  if (alvo && !no && !resolverPai('bash', estado, alvo).pai) return { saida: `nano: a pasta de "${alvo}" não existe. Crie com mkdir antes.`, ok: false };
  if (no && (trancado(estado, alvo, sudo) || !pode(no, 'r', sudo))) return { saida: `nano: erro ao ler ${alvo}: Permissão negada`, ok: false };
  return { saida: '', ok: true, nano: { caminho: alvo, texto: no ? no.conteudo.replace(/\n$/, '') : '', novo: !no, sudo, trava: Boolean(alvo) && !podeGravar(estado, alvo, sudo) } };
}
/** Conteúdo de uma pasta do maior para o menor, para a tela do ncdu. */
export function listarNcdu(estado, partes, sudo) {
  let no = estado.fs; for (const p of partes) no = no?.filhos?.[p];
  if (!no || !pode(no, 'r', sudo)) return null;
  return Object.entries(no.filhos).map(([nome, f]) => ({ nome, dir: f.tipo === 'dir', tam: tamanhoDe(f), txt: humano(tamanhoDe(f)) })).sort((a, b) => b.tam - a.tam);
}
export function salvarNano(estado, caminho, texto, sudo) {
  if (caminho === TMP_CRON) return instalarCron(estado, texto, sudo ? 'root' : estado.usuario);
  const { pai, nome } = resolverPai('bash', estado, caminho);
  if (!pai || !nome) return { ok: false, saida: `Erro ao gravar ${caminho}: Arquivo ou diretório inexistente` };
  if (pai.filhos[nome]?.tipo === 'dir') return { ok: false, saida: `Erro ao gravar ${caminho}: É um diretório` };
  if (!podeGravar(estado, caminho, sudo)) return { ok: false, saida: `Erro ao gravar ${caminho}: Permissão negada` };
  const conteudo = texto && !texto.endsWith('\n') ? texto + '\n' : texto;
  if (discoCheio(estado) && conteudo.length > (pai.filhos[nome]?.conteudo.length || 0)) return { ok: false, saida: `Erro ao gravar ${caminho}: Não há espaço disponível no dispositivo` };
  if (pai.filhos[nome]) { pai.filhos[nome].conteudo = conteudo; delete pai.filhos[nome].tam; }
  else pai.filhos[nome] = nasce(pai, arq(conteudo), sudo);
  const n = conteudo ? conteudo.split('\n').length - 1 : 0;
  return { ok: true, saida: n === 1 ? '1 linha gravada' : `${n} linhas gravadas` };
}

// Roda um arquivo de comandos com variáveis, if e for (ver scriptBash.js)
const ambiente = e => ({ ...e.vars, HOME: e.home, USER: e.usuario, PWD: e.cwd, HOSTNAME: e.hostname, SHELL: '/bin/bash', PATH: '/usr/local/bin:/usr/bin:/bin' });
function rodarScript(estado, no, sudo, nome, args = [], traco = false) {
  if ((estado.fundo = (estado.fundo || 0) + 1) > 5) { estado.fundo = 0; return { saida: 'bash: script chamando a si mesmo sem parar. Interrompido.', ok: false }; }
  const cwd = estado.cwd, antes = estado.cwdAnterior;
  const r = rodarTexto(no.conteudo, {
    nome, args, traco, vars: { HOME: estado.home, USER: sudo ? 'root' : estado.usuario, HOSTNAME: estado.hostname, get PWD() { return estado.cwd; } },
    rodar: l => { const x = rodarBash(estado, l, sudo); return x.nano || x.ncdu ? { saida: '', ok: true } : x; },
    tipoDe: c => resolverNo('bash', estado, c).no?.tipo, glob: l => parsearLinha(l, true).partes.flatMap(p => expandir(estado, p)),
  });
  estado.cwd = cwd; estado.cwdAnterior = antes; estado.fundo = Math.max(0, estado.fundo - 1);
  return r;
}
// O cron roda sozinho: aqui o relógio adianta até a hora marcada, e a prova fica no syslog
const TMP_CRON = '/tmp/crontab.x7Kd2a/crontab';
function instalarCron(estado, texto, dono) {
  const l = lerCrontab(texto); if (l.erro) return { ok: false, saida: l.erro };
  (estado.cron ||= {})[dono] = texto && !texto.endsWith('\n') ? texto + '\n' : texto;
  const log = acha(estado, '/var/log/syslog'), cwd = estado.cwd; let pid = 9120 + (estado.crons = (estado.crons || 0) + 10);
  for (const t of l.tarefas) {
    const [q] = proximas(t.cron, new Date(2026, 11, 17, 9, 35), 1); estado.cwd = dono === 'root' ? '/' : estado.home;
    const hora = q ? `Dec ${String(q.getDate()).padStart(2)} ${String(q.getHours()).padStart(2, '0')}:${String(q.getMinutes()).padStart(2, '0')}:01` : ''; if (!q) continue;
    estado.hoje = q;
    const res = rodarBash(estado, t.cmd, dono === 'root'); t.ok = res.ok;
    log.conteudo += `${hora} bancada-01 CRON[${++pid}]: (${dono}) CMD (${t.cmd})\n${res.saida ? `${hora} bancada-01 CRON[${pid}]: (CRON) info (No MTA installed, discarding output)\n` : ''}`;
  }
  delete estado.hoje; estado.cwd = cwd; estado.cronRodou = l.tarefas;
  return { ok: true, saida: `crontab: installing new crontab${l.tarefas.length ? '. O relógio do simulador já andou até a hora marcada' : ''}` };
}

function executarBash(estado, cmd, args, comSudo = false, entrada = undefined) {
  const volta = (saida, ok = true) => ({ saida, comando: cmd, args, ok });
  const negado = recusa(estado, cmd, args, comSudo);
  if (negado) return volta(negado, false);

  if (/^(\.{0,2}|~)\//.test(cmd) || cmd === 'bash' || cmd === 'sh') {
    const casca = cmd === 'bash' || cmd === 'sh', ops = casca ? args.filter((a, i) => a.startsWith('-') && !args.slice(0, i).some(x => !x.startsWith('-'))) : [];
    const alvo = casca ? args[ops.length] : cmd;
    if (!alvo) return volta('');
    const { no } = resolverNo('bash', estado, alvo);
    if (!no) return volta(`bash: ${alvo}: Arquivo ou diretório inexistente`, false);
    if (no.tipo === 'dir') return volta(`bash: ${alvo}: É um diretório`, false);
    // ./script precisa do x; bash script só precisa poder ler. Nem o root roda um arquivo sem nenhum x
    const semX = alvo === cmd && !(comSudo ? /[xs]/.test(no.perms) : pode(no, 'x'));
    if (trancado(estado, alvo, comSudo) || !pode(no, 'r', comSudo) || semX) return volta(`bash: ${alvo}: Permissão negada`, false);
    if (ops.includes('-n')) { try { lerScript(no.conteudo); return volta(''); } catch (e) { return volta(`${alvo}: linha ${e.linha}: ${e.msg}`, false); } }
    const r = rodarScript(estado, no, comSudo, alvo, casca ? args.slice(ops.length + 1) : args, ops.includes('-x'));
    return { ...volta(r.saida, r.ok), codigo: r.codigo, script: no.conteudo };
  }
  if (cmd === 'tar') {
    const op = (args[0] || '').replace(/^-/, ''), nome = args[1], alvos = args.slice(2);
    if (!/f$/.test(op) || !nome) return volta('tar: o f vem por último, colado no nome do arquivo. Exemplo: tar -czf copia.tar.gz pasta', false);
    if (op.includes('c')) {
      if (!alvos.length) return volta('tar: Recusando covardemente a criação de um arquivo vazio', false);
      const nos = alvos.map(a => [a, resolverNo('bash', estado, a).no]), falta = nos.find(([, n]) => !n);
      if (falta) return volta(`tar: ${falta[0]}: Não foi possível efetuar stat: Arquivo ou diretório inexistente`, false);
      const { pai, nome: base } = resolverPai('bash', estado, nome); if (!pai) return volta(`tar: ${nome}: Não foi possível open: Arquivo ou diretório inexistente`, false);
      if (!podeGravar(estado, nome, comSudo)) return volta(`tar: ${nome}: Não foi possível open: Permissão negada`, false);
      const lista = [], anda = (c, n) => { lista.push(c + (n.tipo === 'dir' ? '/' : '')); if (n.tipo === 'dir') Object.entries(n.filhos).forEach(([k, f]) => anda(`${c}/${k}`, f)); }; nos.forEach(([a, n]) => anda(a.replace(/^\//, '').replace(/\/$/, ''), n));
      pai.filhos[base] = nasce(pai, { ...arq('(arquivo compactado)\n'), tam: Math.max(512, Math.round(nos.reduce((t, [, n]) => t + tamanhoDe(n), 0) * 0.3)), dentro: { lista, nos: nos.map(([a, n]) => [a.replace(/\/$/, '').split('/').pop(), clonarNo(n)]) } }, comSudo);
      return volta(op.includes('v') ? lista.join('\n') : '');
    }
    const no = resolverNo('bash', estado, nome).no; if (!no) return volta(`tar: ${nome}: Não foi possível open: Arquivo ou diretório inexistente`, false);
    if (!no.dentro) return volta('tar: Isto não parece com um arquivo tar', false);
    if (op.includes('t')) return volta(no.dentro.lista.join('\n'));
    if (op.includes('x')) { const i = alvos.indexOf('-C'), { no: onde } = resolverNo('bash', estado, i >= 0 ? alvos[i + 1] || '' : '.'); if (onde?.tipo !== 'dir') return volta('tar: a pasta de destino não existe', false); no.dentro.nos.forEach(([k, n]) => { onde.filhos[k] = clonarNo(n); }); return volta(op.includes('v') ? no.dentro.lista.join('\n') : ''); }
    return volta('tar: use c (criar), t (listar) ou x (extrair)', false);
  }
  if (cmd === 'crontab') {
    const dono = comSudo ? 'root' : QUEM.nome || 'aluno', atual = estado.cron?.[dono];
    if (args[0] === '-l') return volta(atual ? atual.replace(/\n$/, '') : `no crontab for ${dono}`, Boolean(atual));
    if (args[0] === '-r') { if (estado.cron) delete estado.cron[dono]; return volta(''); }
    if (args[0] === '-e') return { ...volta(''), nano: { caminho: TMP_CRON, texto: (atual ?? '# m h  dom mon dow   comando\n').replace(/\n$/, '') + '\n', novo: false, sudo: comSudo, trava: false } };
    if (args[0] && !args[0].startsWith('-')) { const { no } = resolverNo('bash', estado, args[0]); if (!no) return volta(`${args[0]}: Arquivo ou diretório inexistente`, false); const g = instalarCron(estado, no.conteudo, dono); return volta(g.saida, g.ok); }
    return volta('Uso: crontab -e (editar)  crontab -l (listar)  crontab -r (apagar tudo, sem perguntar)', false);
  }

  if (cmd === 'nano') return { ...abrirNano(estado, args, comSudo), comando: cmd, args };

  if (FILTROS.has(cmd)) {
    const { op, soltos, arquivos } = separar(cmd, args);
    if (cmd === 'grep' && (op.r || op.R) && !arquivos.length) arquivos.push('.');
    if (!arquivos.length) {
      if (entrada === undefined) return volta(usoDe(cmd), false);
      const r = filtrar(cmd, args, entrada);
      return volta(r.saida, r.ok);
    }
    const lidos = [], avisos = [];
    const ler = (no, nome) => {
      if (no.tipo === 'dir') { for (const [k, f] of Object.entries(no.filhos)) ler(f, `${nome.replace(/\/$/, '')}/${k}`); return; }
      if (pode(no, 'r', comSudo)) lidos.push([nome, no.conteudo]); else avisos.push(`${cmd}: ${nome}: Permissão negada`);
    };
    for (const a of arquivos) {
      const { no } = resolverNo('bash', estado, a);
      if (trancado(estado, a, comSudo)) avisos.push(`${cmd}: ${a}: Permissão negada`);
      else if (!no) avisos.push(`${cmd}: ${a}: Arquivo ou diretório inexistente`);
      else if (no.tipo === 'dir' && !(cmd === 'grep' && (op.r || op.R))) avisos.push(`${cmd}: ${a}: É um diretório`);
      else ler(no, a);
    }
    if (!lidos.length) return volta(avisos.join('\n'), false);
    const flags = args.filter(a => !arquivos.includes(a) || soltos.includes(a));
    let saida;
    if (cmd === 'grep' && (lidos.length > 1 || op.r || op.R)) {
      saida = lidos.flatMap(([n, t]) => { const r = filtrar(cmd, flags, t).saida; return r ? r.split('\n').map(l => `${n}:${l}`) : []; }).join('\n');
    } else if (cmd === 'wc') {
      saida = lidos.map(([n, t]) => `${filtrar(cmd, flags, t).saida} ${n}`).join('\n');
    } else if ((cmd === 'head' || cmd === 'tail') && lidos.length > 1) {
      saida = lidos.map(([n, t]) => `==> ${n} <==\n${filtrar(cmd, flags, t).saida}`).join('\n\n');
    } else {
      const r = filtrar(cmd, flags, lidos.map(([, t]) => t.replace(/\n$/, '')).join('\n'));
      if (!r.ok) return volta(r.saida, false);
      saida = r.saida;
    }
    return { ...volta([...avisos, ...(saida ? [saida] : [])].join('\n'), !avisos.length), limpa: saida };
  }

  if (cmd === 'tee') {
    const alvos = args.filter(a => !a.startsWith('-'));
    for (const a of alvos) {
      if (!podeGravar(estado, a, comSudo)) return volta(`tee: ${a}: Permissão negada`, false);
      const antes = args.includes('-a') ? resolverNo('bash', estado, a).no?.conteudo || '' : '';
      const g = salvarNano(estado, a, antes + (entrada || ''), comSudo);
      if (!g.ok) return volta(`tee: ${a}: Arquivo ou diretório inexistente`, false);
    }
    return volta(entrada || '');
  }

  if (cmd === 'chown') {
    const rec = args.some(a => /^-\w*R/.test(a)), [quem, ...alvos] = args.filter(a => !a.startsWith('-'));
    if (!quem || !alvos.length) return volta('Uso: sudo chown <dono>:<grupo> <arquivo>\nExemplo: sudo chown ana:equipe relatorio.txt', false);
    const [dono, grupo] = quem.split(':');
    if (dono && !estado.contas[dono]) return volta(`chown: usuário inválido: '${dono}'`, false);
    if (grupo && !(grupo in estado.grupos)) return volta(`chown: grupo inválido: '${quem}'`, false);
    for (const a of alvos) {
      const { no } = resolverNo('bash', estado, a);
      if (!no) return volta(`chown: não foi possível acessar '${a}': Arquivo ou diretório inexistente`, false);
      (function troca(n) { if (dono) n.dono = dono; if (grupo) n.grupo = grupo; if (rec) Object.values(n.filhos || {}).forEach(troca); })(no);
    }
    return volta('');
  }

  if (cmd === 'id' || cmd === 'groups') {
    const u = args.find(x => !x.startsWith('-')) || (comSudo ? 'root' : QUEM.nome), c = estado.contas[u];
    if (!c) return volta(`${cmd}: '${u}': usuário inexistente`, false);
    // a sessão aberta só enxerga grupo novo depois de sair e entrar de novo
    const g = args.length || comSudo ? c.grupos : QUEM.grupos;
    if (cmd === 'groups' || args.includes('-nG')) return volta(args.length && cmd === 'groups' ? `${u} : ${g.join(' ')}` : g.join(' '));
    return volta(`uid=${c.uid}(${u}) gid=${estado.grupos[g[0]]}(${g[0]}) grupos=${g.map(x => `${estado.grupos[x]}(${x})`).join(',')}`);
  }
  if (CMDS_CONTA.has(cmd)) { const r = contas(estado, cmd, args, comSudo, { arq, dir }); return volta(r.saida, r.ok); }
  if (cmd === 'chgrp') return { ...executarBash(estado, 'chown', args.map((a, i) => (i === args.findIndex(x => !x.startsWith('-')) ? `:${a}` : a)), comSudo), comando: cmd, args };
  if (cmd === 'journalctl') { const r = journal(estado, args, comSudo); return volta(r.saida, r.ok); }
  if (cmd === 'truncate') {
    const i = args.indexOf('-s'), alvos = args.filter((a, k) => !a.startsWith('-') && k !== i + 1);
    if (i < 0 || args[i + 1] !== '0' || !alvos.length) return volta('Uso neste laboratório: truncate -s 0 <arquivo>  (esvazia sem apagar)', false);
    for (const a of alvos) {
      const { no } = resolverNo('bash', estado, a);
      if (no?.tipo === 'dir') return volta(`truncate: não foi possível abrir '${a}': É um diretório`, false);
      if (!podeGravar(estado, a, comSudo)) return volta(`truncate: não foi possível abrir '${a}' para escrita: Permissão negada`, false);
      if (no) { no.conteudo = ''; no.tam = 0; }
    }
    return volta('');
  }
  if (cmd === 'lsof') {
    const p = estado.disco?.presos ? `COMMAND  PID USER     FD   TYPE  SIZE/OFF    NLINK NAME\n${estado.disco.preso.padEnd(7)} ${estado.servicos[estado.disco.preso].pid} www-data 3w   REG   ${estado.disco.presos} 0     /var/log/loja/debug.log (deleted)` : '';
    return args.includes('+L1') ? volta(p) : volta('Uso neste laboratório: sudo lsof +L1  (arquivos apagados que um programa ainda segura)', false);
  }
  if (cmd === 'date') return volta(dataHora(args.find(a => a.startsWith('+')), estado.hoje));

  if (cmd === 'rmdir') {
    for (const a of args) {
      const { pai, nome } = resolverPai('bash', estado, a), no = pai?.filhos[nome];
      if (!no) return volta(`rmdir: falha ao remover '${a}': Arquivo ou diretório inexistente`, false);
      if (no.tipo !== 'dir') return volta(`rmdir: falha ao remover '${a}': Não é um diretório`, false);
      if (Object.keys(no.filhos).length) return volta(`rmdir: falha ao remover '${a}': Diretório não vazio`, false);
      delete pai.filhos[nome];
    }
    return volta('');
  }

  if (cmd === 'du') {
    const alvos = [], linhas = []; let max = Infinity;
    args.forEach((a, i) => { const m = /^--max-depth=(\d+)$/.exec(a) || /^-d(\d+)$/.exec(a); if (m) max = +m[1]; else if (a === '-d') max = +args[i + 1] || 0; else if (!a.startsWith('-') && args[i - 1] !== '-d') alvos.push(a); });
    const tem = l => args.some(x => new RegExp(`^-[a-z]*${l}`).test(x));
    for (const a of alvos.length ? alvos : ['.']) {
      const { no } = resolverNo('bash', estado, a);
      if (!no) return volta(`du: não foi possível acessar '${a}': Arquivo ou diretório inexistente`, false);
      linhas.push(...du(no, a.length > 1 ? a.replace(/\/$/, '') : a, { resumo: tem('s'), max, tudo: tem('a'), h: tem('h'), pode: n => pode(n, 'r', comSudo) }));
    }
    // o aviso de pasta fechada vai para a tela, e não para o pipe
    const limpas = linhas.filter(l => !l.startsWith('du: '));
    return { ...volta(linhas.join('\n')), limpa: limpas.join('\n') };
  }
  if (cmd === 'ncdu' && estado.pacotes.includes('ncdu')) {
    const alvo = args.find(a => !a.startsWith('-')) || '.', { no } = resolverNo('bash', estado, alvo);
    if (no?.tipo !== 'dir') return volta(`ncdu: não foi possível abrir ${alvo}`, false);
    return { ...volta(''), ncdu: { partes: dividirCaminho('bash', estado, alvo), sudo: comSudo } };
  }
  if (cmd === 'tldr' && estado.pacotes.includes('tldr')) return TLDR[args[0]] ? volta(TLDR[args[0]]) : volta(`Neste laboratório o tldr conhece: ${Object.keys(TLDR).join(', ')}`, false);

  if (cmd === 'file') {
    const { no } = resolverNo('bash', estado, args[0] || '');
    if (!args[0] || !no) return volta(`${args[0] || 'file'}: não foi possível abrir (Arquivo ou diretório inexistente)`, false);
    return volta(`${args[0]}: ${no.tipo === 'dir' ? 'directory' : !no.conteudo ? 'empty' : no.conteudo.startsWith('#!') ? 'Bourne-Again shell script, ASCII text executable' : 'ASCII text'}`);
  }

  if (cmd === 'which') {
    const n = args[0];
    const tem = VEM_DE[n] ? estado.pacotes.includes(VEM_DE[n]) : COMANDOS_BASH.includes(n) && n !== 'cd';
    return volta(tem ? `/usr/bin/${n}` : '', tem);
  }
  if (cmd === 'dpkg') {
    if (!args.includes('-l')) return volta('Uso neste laboratório: dpkg -l (lista os pacotes instalados)', false);
    return volta(['Nome             Versão', ...[...estado.pacotes].sort().map(n => `ii  ${n.padEnd(18)} ${PACOTES[n]?.[1] || '1.0'}`)].join('\n'));
  }

  if (cmd === 'nmcli') {
    const r = estado.rede, liga = r.desligada;
    if (/^d/.test(args[0] || '') && args[1] === 'connect') { r.desligada = false; return volta(`O dispositivo "${r.interfaceLinux}" foi ativado com sucesso.`); }
    if (/^d/.test(args[0] || '') && args[1] === 'disconnect') { r.desligada = true; return volta(`O dispositivo "${r.interfaceLinux}" foi desconectado.`); }
    return volta(`DEVICE     TYPE      STATE         CONNECTION\n${r.interfaceLinux}  ethernet  ${liga ? 'desconectado  --' : 'conectado     Rede cabeada'}\nlo         loopback  conectado     lo`);
  }

  if (cmd === 'resolvectl') {
    const r = estado.rede;
    if (args[0] === 'dns' && args.length > 2) {
      if (!comSudo) return volta('Failed to set DNS configuration: Acesso negado. Tente com sudo.', false);
      if (args[1] !== r.interfaceLinux) return volta(`Failed to resolve interface "${args[1]}": Dispositivo inexistente`, false);
      r.dns = args.slice(2);
      return volta('');
    }
    if (args[0] === 'flush-caches') return volta('');
    if (args[0] === 'query') return executarBash(estado, 'nslookup', args.slice(1));
    return volta(`Global\n  resolv.conf mode: stub\n\nLink 2 (${r.interfaceLinux})\n  Current Scopes: ${r.desligada ? 'none' : 'DNS'}\n${r.desligada ? '' : `  Current DNS Server: ${r.dns[0]}\n  DNS Servers: ${r.dns.join(' ')}`}`);
  }

  if (VEM_DE[cmd]) {
    if (!estado.pacotes.includes(VEM_DE[cmd])) return volta(`Comando '${cmd}' não encontrado, mas pode ser instalado com:\n\nsudo apt install ${VEM_DE[cmd]}`, false);
    if (cmd === 'tree') {
      const alvo = args.find((a, i) => !a.startsWith('-') && args[i - 1] !== '-L') || '.', { no } = resolverNo('bash', estado, alvo);
      if (no?.tipo !== 'dir') return volta(`${alvo}  [erro ao abrir a pasta]`, false);
      const max = +args[args.indexOf('-L') + 1] || 9, L = [alvo];
      (function anda(n, antes, nivel) { const k = Object.keys(n.filhos).filter(x => !x.startsWith('.') || args.includes('-a')).sort((a, b) => a.localeCompare(b)); k.forEach((x, i) => { const u = i === k.length - 1; L.push(`${antes}${u ? '└── ' : '├── '}${x}`); if (n.filhos[x].tipo === 'dir' && nivel < max) anda(n.filhos[x], antes + (u ? '    ' : '│   '), nivel + 1); }); })(no, '', 1);
      return volta(L.join('\n'));
    }
    if (cmd === 'htop' || cmd === 'btop') { const r = executarBash(estado, 'top', []); return volta(r.saida.replace('do top', `do ${cmd}`)); }
    if (cmd === 'batcat') return { ...executarBash(estado, 'cat', ['-n', ...args], comSudo, entrada), comando: cmd, args };
    if (cmd === 'rg') { const r = executarBash(estado, 'grep', ['-rn', ...args], comSudo, entrada); return { ...r, saida: r.saida.replace(/^grep:/gm, 'rg:'), comando: cmd, args }; }
    return volta(`${cmd} está instalado. A tela dele não funciona neste laboratório, mas o comando já está pronto para usar no seu Linux.`);
  }

  if (cmd === 'clear') {
    return { saida: '', limpar: true, comando: cmd, args, ok: true };
  }

  if (cmd === 'help') {
    return { saida: AJUDA_BASH, comando: cmd, args, ok: true };
  }

  if (cmd === 'man') {
    const alvo = args[0];
    if (!alvo) return { saida: 'Qual comando você quer consultar? Exemplo: man ls', comando: cmd, args, ok: false };
    const texto = MAN_PAGES[alvo];
    if (!texto) return { saida: `Não há resumo rápido para '${alvo}'. Digite help para ver a lista do laboratório.`, comando: cmd, args, ok: false };
    return { saida: texto, comando: cmd, args, ok: true };
  }

  if (cmd === 'whoami' && !comSudo && QUEM.nome !== 'aluno') return volta(QUEM.nome);
  if (cmd === 'pwd') {
    return { saida: estado.cwd, comando: cmd, args, ok: true };
  }

  if (cmd === 'whoami') {
    return { saida: comSudo ? 'root' : estado.usuario, comando: cmd, args, ok: true };
  }

  if (cmd === 'hostname') {
    return { saida: estado.hostname, comando: cmd, args, ok: true };
  }

  if (cmd === 'history') {
    const linhas = estado.historico.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`);
    return { saida: linhas.join('\n'), comando: cmd, args, ok: true };
  }

  if (cmd === 'echo') {
    const semQuebra = args[0] === '-n';
    const texto = (semQuebra ? args.slice(1) : args).join(' ');
    return { saida: texto, comando: cmd, args, ok: true };
  }

  if (cmd === 'cd') {
    let alvo = args[0];
    if (!alvo || alvo === '~') alvo = estado.home;
    else if (alvo === '-') alvo = estado.cwdAnterior || estado.home;
    const { no, partesReais } = resolverNo('bash', estado, alvo);
    if (!no) return { saida: `bash: cd: ${args[0]}: Arquivo ou diretório inexistente`, comando: cmd, args, ok: false };
    if (no.tipo !== 'dir') return { saida: `bash: cd: ${args[0]}: Não é um diretório`, comando: cmd, args, ok: false };
    estado.cwdAnterior = estado.cwd;
    estado.cwd = formatarCaminho('bash', partesReais);
    return { saida: args[0] === '-' ? estado.cwd : '', comando: cmd, args, ok: true };
  }

  if (cmd === 'ls') {
    const tem = f => args.some(a => /^-[^-]/.test(a) && a.includes(f));
    const flagL = tem('l'), flagA = tem('a') || args.includes('--all'), flagH = tem('h');
    const caminhos = args.filter(a => !/^-./.test(a));
    const linhaDe = (nome, no) => {
      const bytes = no.tipo === 'dir' ? 4096 : no.tam ?? no.conteudo.length;
      return `${no.perms} ${no.tipo === 'dir' ? 2 : 1} ${no.dono.padEnd(5)} ${no.grupo.padEnd(5)} ${(flagH ? humano(bytes) : String(bytes)).padStart(5)} ${no.mtime} ${nome}`;
    };
    const soltos = [], pastas = [], erros = [];
    for (const alvo of caminhos.length ? caminhos : ['.']) {
      const { no } = resolverNo('bash', estado, alvo);
      if (!no) erros.push(`ls: não foi possível acessar '${alvo}': Arquivo ou diretório inexistente`);
      else (no.tipo === 'arq' || tem('d') ? soltos : pastas).push([alvo, no]);
    }
    const blocos = [];
    if (soltos.length) blocos.push(flagL ? soltos.map(([n, no]) => linhaDe(n, no)).join('\n') : soltos.map(([n]) => n).join('  '));
    for (const [alvo, no] of pastas) {
      let entradas = Object.entries(no.filhos).filter(([n]) => flagA || !n.startsWith('.')).sort(([a], [b]) => a.localeCompare(b));
      if (flagA) entradas = [['.', no], ['..', resolverNo('bash', estado, `${alvo}/..`).no || no], ...entradas];
      const corpo = flagL
        ? [`total ${entradas.length * 4}`, ...entradas.map(([n, item]) => linhaDe(n, item))].join('\n')
        : entradas.map(([n, item]) => (item.tipo === 'dir' && n !== '.' && n !== '..' ? `${n}/` : n)).join('  ');
      blocos.push(pastas.length + soltos.length > 1 ? `${alvo}:\n${corpo}` : corpo);
    }
    return volta([...erros, ...blocos].join('\n'), !erros.length);
  }

  if (cmd === 'mkdir') {
    const criarPais = args.includes('-p');
    const alvos = args.filter(a => !a.startsWith('-'));
    if (!alvos.length) return { saida: 'mkdir: falta operando', comando: cmd, args, ok: false };
    for (const alvo of alvos) {
      if (criarPais) {
        const partes = dividirCaminho('bash', estado, alvo);
        let atual = estado.fs;
        for (const p of partes) {
          if (!atual.filhos[p]) atual.filhos[p] = nasce(atual, dir({}), comSudo);
          else if (atual.filhos[p].tipo !== 'dir') {
            return { saida: `mkdir: não foi possível criar o diretório '${alvo}': Arquivo existe`, comando: cmd, args, ok: false };
          }
          atual = atual.filhos[p];
        }
      } else {
        const { pai, nome } = resolverPai('bash', estado, alvo);
        if (!pai || !nome) return { saida: `mkdir: não foi possível criar o diretório '${alvo}': Arquivo ou diretório inexistente`, comando: cmd, args, ok: false };
        if (pai.filhos[nome]) return { saida: `mkdir: não foi possível criar o diretório '${alvo}': Arquivo existe`, comando: cmd, args, ok: false };
        pai.filhos[nome] = nasce(pai, dir({}), comSudo);
      }
    }
    return { saida: '', comando: cmd, args, ok: true };
  }

  if (cmd === 'touch') {
    const alvos = args.filter(a => !a.startsWith('-'));
    if (!alvos.length) return { saida: 'touch: falta operando de arquivo', comando: cmd, args, ok: false };
    for (const alvo of alvos) {
      const { pai, nome } = resolverPai('bash', estado, alvo);
      if (!pai || !nome) return { saida: `touch: não foi possível tocar '${alvo}': Arquivo ou diretório inexistente`, comando: cmd, args, ok: false };
      if (!pai.filhos[nome]) pai.filhos[nome] = nasce(pai, arq(''), comSudo);
      else pai.filhos[nome].mtime = 'dez 17 09:35';
    }
    return { saida: '', comando: cmd, args, ok: true };
  }

  if (cmd === 'cp' || cmd === 'mv') {
    const rec = args.some(a => /^-\w*[rRa]/.test(a)), pos = args.filter(a => !a.startsWith('-'));
    if (pos.length < 2) return volta(`${cmd}: falta o destino`, false);
    const destino = pos.pop(), pasta = resolverNo('bash', estado, destino).no;
    if (pos.length > 1 && pasta?.tipo !== 'dir') return volta(`${cmd}: o alvo '${destino}' não é um diretório`, false);
    for (const de of pos) {
      const orig = resolverNo('bash', estado, de), nomeOrig = orig.partesReais.at(-1);
      if (!orig.no) return volta(`${cmd}: não foi possível obter estado de '${de}': Arquivo ou diretório inexistente`, false);
      if (cmd === 'cp' && orig.no.tipo === 'dir' && !rec) return volta(`cp: -r não especificado; omitindo diretório '${de}'`, false);
      const alvo = pasta?.tipo === 'dir' ? { pai: pasta, nome: nomeOrig, partesReais: resolverNo('bash', estado, destino).partesReais } : resolverPai('bash', estado, destino);
      if (!alvo.pai || !alvo.nome) return volta(`${cmd}: não foi possível ${cmd === 'cp' ? 'criar' : 'mover para'} '${destino}': Arquivo ou diretório inexistente`, false);
      if (alvo.pai.filhos[alvo.nome] === orig.no) return volta(`${cmd}: '${de}' e '${destino}' são o mesmo arquivo`, false);
      const caminhoOrig = orig.partesReais.join('/') + '/', caminhoDest = [...alvo.partesReais, alvo.nome].join('/') + '/';
      if (orig.no.tipo === 'dir' && caminhoDest.startsWith(caminhoOrig)) return volta(`${cmd}: não é possível ${cmd === 'cp' ? 'copiar' : 'mover'} a pasta '${de}' para dentro dela mesma`, false);
      if (cmd === 'cp') alvo.pai.filhos[alvo.nome] = nasce(alvo.pai, clonarNo(orig.no), comSudo);
      else {
        const { pai } = resolverPai('bash', estado, de);
        delete pai.filhos[nomeOrig];
        alvo.pai.filhos[alvo.nome] = orig.no;
      }
    }
    return volta('');
  }

  if (cmd === 'rm') {
    let rec = false;
    let force = false;
    const alvos = [];
    for (const a of args) {
      if (a.startsWith('-') && a.length > 1) {
        if (a.includes('r') || a.includes('R')) rec = true;
        if (a.includes('f')) force = true;
      } else {
        alvos.push(a);
      }
    }
    if (!alvos.length) return { saida: 'rm: falta operando', comando: cmd, args, ok: false };
    for (const alvo of alvos) {
      const limpo = alvo.replace(/\/+$/, '') || '/';
      if (limpo === '/' || alvo === '/*' || limpo === '/home' || limpo === '/etc') {
        return {
          saida: [
            'Bloqueado pelo laboratório! Rodar rm -rf em / ou em pastas do sistema apaga o Linux inteiro sem confirmação e sem lixeira.',
            'No dia a dia de suporte, confira sempre o caminho com pwd e ls antes de usar rm -rf.',
          ].join('\n'),
          comando: cmd, args, ok: false,
        };
      }
      const { pai, nome } = resolverPai('bash', estado, alvo);
      if (!pai || !pai.filhos[nome]) {
        if (force) continue;
        return { saida: `rm: não foi possível remover '${alvo}': Arquivo ou diretório inexistente`, comando: cmd, args, ok: false };
      }
      if (pai.filhos[nome].tipo === 'dir' && !rec) {
        return { saida: `rm: não foi possível remover '${alvo}': É um diretório`, comando: cmd, args, ok: false };
      }
      soltarOuPrender(estado, pai.filhos[nome]);
      delete pai.filhos[nome];
    }
    return { saida: '', comando: cmd, args, ok: true };
  }

  if (cmd === 'find') {
    let inicio = '.';
    let padrao = null;
    let soTipo = '';
    let semCaixa = false;
    let tamMin = '';
    for (let i = 0; i < args.length; i++) {
      if (/^-i?name$/.test(args[i]) && args[i + 1]) { padrao = args[i + 1]; semCaixa = args[i] === '-iname'; i++; }
      else if (args[i] === '-type') { soTipo = args[++i]; }
      else if (args[i] === '-size') { tamMin = args[++i]; }
      else if (args[i].startsWith('-')) { i++; }
      else { inicio = args[i]; }
    }
    const { no } = resolverNo('bash', estado, inicio);
    if (!no) return { saida: `find: '${inicio}': Arquivo ou diretório inexistente`, comando: cmd, args, ok: false };
    const rx = padrao ? new RegExp(globParaRegex(padrao).source, semCaixa ? 'i' : '') : null;
    const base = inicio.endsWith('/') && inicio.length > 1 ? inicio.slice(0, -1) : inicio;
    const achados = buscarFind(no, base, rx, []).filter(c => !soTipo || (resolverNo('bash', estado, c).no?.tipo === 'dir') === (soTipo === 'd')).filter(c => { const m = /^([+-]?)(\d+)([kMG])$/.exec(tamMin); if (!m) return true; const n = resolverNo('bash', estado, c).no, q = m[2] * 1024 ** ('kMG'.indexOf(m[3]) + 1), t = n?.tipo === 'arq' ? n.tam ?? n.conteudo.length : 4096; return m[1] === '-' ? t < q : t > q; });
    return { saida: achados.join('\n'), comando: cmd, args, ok: true };
  }

  if (cmd === 'chmod') {
    // -x e -w sozinhos são modos ("tire o x"), e não opções
    const rec = args.includes('-R'), [modo, ...alvos] = args.filter(a => a !== '-R');
    if (!modo || !alvos.length) return volta('Uso: chmod <modo> <arquivo>\nExemplos: chmod +x script.sh  |  chmod 644 notas.txt', false);
    for (const alvo of alvos) {
      const { no } = resolverNo('bash', estado, alvo);
      if (!no) return volta(`chmod: não foi possível acessar '${alvo}': Arquivo ou diretório inexistente`, false);
      if (!aplicarChmod(no.perms, modo)) return volta(`chmod: modo inválido: '${modo}'`, false);
      (function troca(n) { n.perms = aplicarChmod(n.perms, modo); if (rec) Object.values(n.filhos || {}).forEach(troca); })(no);
    }
    return volta('');
  }

  if (cmd === 'uname') {
    if (args.includes('-a')) {
      return { saida: `Linux ${estado.hostname} 6.8.0-45-generic #45-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux`, comando: cmd, args, ok: true };
    }
    if (args.includes('-r')) return { saida: '6.8.0-45-generic', comando: cmd, args, ok: true };
    return { saida: 'Linux', comando: cmd, args, ok: true };
  }

  if (cmd === 'lsb_release') {
    return {
      saida: [
        'No LSB modules are available.',
        'Distributor ID:\tLinuxmint',
        'Description:\tLinux Mint 22',
        'Release:\t22',
        'Codename:\twilma',
      ].join('\n'),
      comando: cmd, args, ok: true,
    };
  }

  if (cmd === 'neofetch') {
    return {
      saida: [
        '             ...-:::::-...                 aluno@bancada-01',
        '          .-MMMMMMMMMMMMMMM-.              ----------------',
        '      .-MMMM`..-:::::::-..`MMMM-.          OS: Linux Mint 22 x86_64',
        '    .:MMMM.:MMMMMMMMMMMMMMM:.MMMM:.        Host: ThinkPad T490',
        '   -MMM-M---MMMMMMMMMMMMMMMMMMM.MMM-       Kernel: 6.8.0-45-generic',
        ' `:MMM:MM`  :MMMM:....::-...-MMMM:MMM:`    Uptime: 1 hour, 28 mins',
        ' :MMM:MMM`  :MM:`  ``    ``  `:MMM:MMM:    Packages: ' + (estado.pacotes.length + 1840) + ' (dpkg)',
        '.MMM.MMMM`  :MM.  -MM.  .MM-  `MMMM.MMM.   Shell: bash 5.2.21',
        ':MMM:MMMM`  :MM.  -MM-  .MM:  `MMMM-MMM:   DE: Cinnamon 6.2.9',
        ':MMM:MMMM`  :MM.  -MM-  .MM:  `MMMM:MMM:   CPU: Intel i5-8365U (8) @ 4.10GHz',
        ':MMM:MMMM`  :MM.  -MM-  .MM:  `MMMM-MMM:   Memory: 2418MiB / 15892MiB',
        '.MMM.MMMM`  :MM:--:MM:--:MM:  `MMMM.MMM.   Local IP: ' + estado.rede.ip,
        ' :MMM:MMM-  `-MMMMMMMMMMMM-`  -MMM-MMM:',
        '  :MMM:MMM:`                `:MMM:MMM:',
        '   .MMM.MMMM:--------------:MMMM.MMM.',
        '     "-MMMM.-MMMMMMMMMMMMMM-.MMMM-"',
        '       ".-MMMM``--:::::--``MMMM-."',
        '            "-MMMMMMMMMMMMM-"',
      ].join('\n'),
      comando: cmd, args, ok: true,
    };
  }

  if (cmd === 'df') return volta(df(estado, args));

  if (cmd === 'free') {
    return {
      saida: [
        '               total       usada       livre  compart.  buff/cache  disponível',
        'Mem.:           15Gi       2,4Gi       9,8Gi       210Mi       3,3Gi        12Gi',
        'Swap:          2,0Gi          0B       2,0Gi',
      ].join('\n'),
      comando: cmd, args, ok: true,
    };
  }

  if (cmd === 'ps') {
    if (args.some(a => a.includes('a') || a.includes('e'))) {
      const linhas = [
        'USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND',
        'root         1  0.0  0.1 168912 13200 ?        Ss   08:01   0:02 /sbin/init',
        'root       645  0.1  0.2 312400 22480 ?        Ssl  08:01   0:04 /usr/sbin/NetworkManager',
      ];
      if (estado.servicos.ssh.ativo) {
        linhas.push(`root       ${estado.servicos.ssh.pid}  0.0  0.0  15420  5840 ?        Ss   08:02   0:00 sshd: /usr/sbin/sshd -D`);
      }
      if (estado.servicos.nginx.ativo) {
        linhas.push(`www-data  ${estado.servicos.nginx.pid}  0.0  0.1  55120 11200 ?        S    09:10   0:00 nginx: worker process`);
      }
      linhas.push('aluno     1482  0.2  0.4 420100 64200 tty2     Sl+  08:03   0:18 cinnamon --replace');
      linhas.push('aluno     2104  0.0  0.0  10240  5120 pts/0    Ss   09:20   0:00 /bin/bash');
      linhas.push('aluno     2391  0.0  0.0   9840  3420 pts/0    R+   09:30   0:00 ps ' + args.join(' '));
      return { saida: linhas.join('\n'), comando: cmd, args, ok: true };
    }
    return {
      saida: '  PID TTY          TIME CMD\n 2104 pts/0    00:00:00 bash\n 2391 pts/0    00:00:00 ps',
      comando: cmd, args, ok: true,
    };
  }

  if (cmd === 'top') {
    return {
      saida: [
        'top - 09:30:14 up 1:28,  1 user,  load average: 0.14, 0.18, 0.12',
        'Tasks: 184 total,   1 running, 183 sleeping,   0 stopped,   0 zombie',
        '%Cpu(s):  2.4 us,  0.8 sy,  0.0 ni, 96.5 id,  0.3 wa',
        'MiB Mem :  15892.0 total,  10035.2 free,   2418.4 used,   3438.4 buff/cache',
        '',
        '  PID USER      PR  NI    VIRT    RES  %CPU  %MEM     TIME+ COMMAND',
        ' 1482 aluno     20   0  420100  64200   1.3   0.4   0:18.42 cinnamon',
        '  645 root      20   0  312400  22480   0.3   0.2   0:04.11 NetworkManager',
        ' 2104 aluno     20   0   10240   5120   0.0   0.0   0:00.12 bash',
        '',
        '(Resumo instantâneo do laboratório. No Linux real, aperte q para sair do top.)',
      ].join('\n'),
      comando: cmd, args, ok: true,
    };
  }

  if (cmd === 'apt' || cmd === 'apt-get') {
    if (args[0] === 'clean' || args[0] === 'autoclean') {
      if (!comSudo) return volta('E: Não foi possível abrir o arquivo de trava /var/cache/apt/archives/lock: Permissão negada', false);
      const c = resolverNo('bash', estado, '/var/cache/apt/archives').no; if (c) c.filhos = {};
      return { ...volta(''), comando: 'apt' };
    }
    if (args[0] === 'install' && comSudo && discoCheio(estado)) return { ...volta('E: Você não tem espaço suficiente em /var/cache/apt/archives/.', false), comando: 'apt' };
    const r = executarApt(estado, args, comSudo);
    return { saida: r.saida, comando: 'apt', args, ok: r.ok };
  }

  if (cmd === 'ifconfig') {
    const r = estado.rede;
    return {
      saida: [
        `${r.interfaceLinux}: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500`,
        `        inet ${r.ip}  netmask ${r.mascara}  broadcast 192.168.0.255`,
        `        ether ${r.macLinux}  txqueuelen 1000  (Ethernet)`,
        '',
        'lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536',
        '        inet 127.0.0.1  netmask 255.0.0.0',
      ].join('\n'),
      comando: 'ifconfig', args, ok: true,
    };
  }

  if (cmd === 'll') {
    return executarBash(estado, 'ls', ['-la', ...args], comSudo);
  }

  if (cmd === 'less' || cmd === 'more') {
    return executarBash(estado, 'cat', args, comSudo, entrada);
  }

  if (cmd === 'systemctl') {
    const r = executarSystemctl(estado, args, comSudo);
    return { saida: r.saida, comando: cmd, args, ok: r.ok };
  }

  if (cmd === 'sudo') {
    if (!args.length) {
      return { saida: 'Uso: sudo <comando>\nExemplos: sudo apt update | sudo apt install htop | sudo systemctl status ssh', comando: cmd, args, ok: false };
    }
    if (args[0] === '-u') {
      const c = estado.contas[args[1]];
      if (!c || !args[2]) return volta(c ? 'Uso: sudo -u <usuário> <comando>' : `sudo: usuário desconhecido: ${args[1] || ''}`, false);
      const antes = QUEM;
      try { if (args[1] !== 'root') QUEM = { nome: args[1], grupos: c.grupos }; return { ...executarBash(estado, args[2], args.slice(3), args[1] === 'root', entrada), comando: 'sudo', args }; } finally { QUEM = antes; }
    }
    const subCmd = args[0];
    const subArgs = args.slice(1);
    const res = executarBash(estado, subCmd, subArgs, true, entrada);
    return { ...res, comando: 'sudo', args };
  }

  if (cmd === 'ip') {
    const breve = args.some(a => /^-br/.test(a)), sub = args.find(a => !a.startsWith('-')), r = estado.rede;
    const pos = args.filter(a => !a.startsWith('-'));
    if (sub === 'link' && pos[1] === 'set') {
      const nome = pos[2] === 'dev' ? pos[3] : pos[2], acao = pos.at(-1);
      if (!comSudo) return volta('RTNETLINK answers: Operação não permitida', false);
      if (nome !== r.interfaceLinux) return volta(`Cannot find device "${nome}"`, false);
      if (!['up', 'down'].includes(acao)) return volta(`Uso: sudo ip link set ${r.interfaceLinux} up`, false);
      r.desligada = acao === 'down';
      return volta('');
    }
    if (breve && /^(a|addr|address|link|l)$/.test(sub || '')) return volta(`lo               UNKNOWN        127.0.0.1/8\n${r.interfaceLinux}        ${r.desligada ? 'DOWN' : `UP             ${r.ip}/${r.prefixo}`}`);
    if (r.desligada && /^(a|addr|address|link|l)$/.test(sub || '')) return volta(`1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN\n    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00\n    inet 127.0.0.1/8 scope host lo\n2: ${r.interfaceLinux}: <BROADCAST,MULTICAST> mtu 1500 qdisc fq_codel state DOWN\n    link/ether ${r.macLinux} brd ff:ff:ff:ff:ff:ff`);
    if (r.desligada && /^(r|route)$/.test(sub || '')) return volta('');
    if (sub === 'a' || sub === 'addr' || sub === 'address' || sub === 'link') {
      return {
        saida: [
          '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN',
          '    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00',
          '    inet 127.0.0.1/8 scope host lo',
          `2: ${r.interfaceLinux}: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP`,
          `    link/ether ${r.macLinux} brd ff:ff:ff:ff:ff:ff`,
          `    inet ${r.ip}/${r.prefixo} brd 192.168.0.255 scope global dynamic noprefixroute ${r.interfaceLinux}`,
          '    inet6 fe80::1c2b:9a4f:3d11:7e20/64 scope link',
        ].join('\n'),
        comando: cmd, args, ok: true,
      };
    }
    if (sub === 'r' || sub === 'route') {
      return {
        saida: [
          `default via ${r.gateway} dev ${r.interfaceLinux} proto dhcp src ${r.ip} metric 100`,
          `192.168.0.0/24 dev ${r.interfaceLinux} proto kernel scope link src ${r.ip} metric 100`,
        ].join('\n'),
        comando: cmd, args, ok: true,
      };
    }
    return { saida: 'Uso: ip a (ver IPs e placas)  ou  ip r (ver rotas e gateway)', comando: cmd, args, ok: false };
  }

  if (cmd === 'ping') {
    let qtd = 4;
    let passouC = false;
    let alvo = null;
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-c' && args[i + 1]) {
        qtd = Math.max(1, Math.min(10, parseInt(args[i + 1], 10) || 4));
        passouC = true;
        i++;
      } else if (!args[i].startsWith('-')) {
        alvo = args[i];
      }
    }
    if (!alvo) return { saida: 'Uso: ping [-c contagem] destino\nExemplo: ping -c 4 192.168.0.1', comando: cmd, args, ok: false };
    const h = resolverHost(estado, alvo);
    if (h.semRede && ehIpv4Valido(alvo)) return volta('ping: connect: A rede está fora de alcance', false);
    if (h.semRede || h.semDns) return volta(`ping: ${alvo}: Falha temporária na resolução de nome`, false);
    if (!h.encontrado) return { saida: `ping: ${alvo}: Nome ou serviço desconhecido`, comando: cmd, args, ok: false };
    const linhas = [`PING ${alvo} (${h.ip}) 56(84) bytes of data.`];
    if (!h.alcançavel) {
      linhas.push('');
      linhas.push(`--- ${alvo} ping statistics ---`);
      linhas.push(`${qtd} packets transmitted, 0 received, 100% packet loss, time ${qtd * 1000}ms`);
      return { saida: linhas.join('\n'), comando: cmd, args, ok: true };
    }
    for (let i = 1; i <= qtd; i++) {
      const t = (h.ms + (i % 2 === 0 ? 0.12 : 0.04)).toFixed(2);
      linhas.push(`64 bytes from ${h.ip}: icmp_seq=${i} ttl=${h.ttl} time=${t} ms`);
    }
    linhas.push('');
    linhas.push(`--- ${alvo} ping statistics ---`);
    linhas.push(`${qtd} packets transmitted, ${qtd} received, 0% packet loss, time ${(qtd - 1) * 1000 + 2}ms`);
    if (!passouC) {
      linhas.push('(No Linux real, o ping sem -c continua até você apertar Ctrl+C.)');
    }
    return { saida: linhas.join('\n'), comando: cmd, args, ok: true };
  }

  if (cmd === 'traceroute') {
    const alvo = args.find(a => !a.startsWith('-'));
    if (!alvo) return { saida: 'Uso: traceroute <destino>\nExemplo: traceroute 8.8.8.8', comando: cmd, args, ok: false };
    const h = resolverHost(estado, alvo);
    if (!h.encontrado) return { saida: `${alvo}: Nome ou serviço desconhecido`, comando: cmd, args, ok: false };
    const linhas = [`traceroute to ${alvo} (${h.ip}), 30 hops max, 60 byte packets`];
    if (h.local) {
      linhas.push(` 1  ${h.nome} (${h.ip})  0.62 ms  0.58 ms  0.61 ms`);
    } else {
      linhas.push(' 1  roteador.local (192.168.0.1)  0.61 ms  0.59 ms  0.64 ms');
      linhas.push(' 2  192.168.100.1 (192.168.100.1)  1.84 ms  1.92 ms  1.78 ms');
      linhas.push(' 3  100.64.0.1 (100.64.0.1)  8.40 ms  8.15 ms  8.22 ms');
      linhas.push(` 4  ${h.nome} (${h.ip})  ${h.ms.toFixed(2)} ms  ${(h.ms + 0.4).toFixed(2)} ms  ${(h.ms + 0.2).toFixed(2)} ms`);
    }
    return { saida: linhas.join('\n'), comando: cmd, args, ok: true };
  }

  if (cmd === 'nslookup' || cmd === 'dig') {
    const alvo = args.find(a => !a.startsWith('-') && !a.startsWith('@'));
    if (!alvo) return { saida: `Uso: ${cmd} <dominio>\nExemplo: ${cmd} google.com`, comando: cmd, args, ok: false };
    const h = resolverHost(estado, alvo);
    if (h.semRede || h.semDns) return volta(`;; communications error to ${estado.rede.dns[0]}#53: ${h.semRede ? 'rede fora de alcance' : 'timed out'}\n;; no servers could be reached`, false);
    if (!h.encontrado) return { saida: `** server can't find ${alvo}: NXDOMAIN`, comando: cmd, args, ok: false };
    if (cmd === 'dig') {
      return {
        saida: [
          `; <<>> DiG 9.18.28 <<>> ${alvo}`,
          ';; ANSWER SECTION:',
          `${h.nome}.\t\t300\tIN\tA\t${h.ip}`,
          '',
          `;; Query time: 11 msec`,
          `;; SERVER: ${estado.rede.dns[0]}#53(${estado.rede.dns[0]})`,
        ].join('\n'),
        comando: cmd, args, ok: true,
      };
    }
    return {
      saida: [
        `Server:\t\t${estado.rede.dns[0]}`,
        `Address:\t${estado.rede.dns[0]}#53`,
        '',
        'Non-authoritative answer:',
        `Name:\t${h.nome}`,
        `Address: ${h.ip}`,
      ].join('\n'),
      comando: cmd, args, ok: true,
    };
  }

  if (cmd === 'ss') {
    const linhas = [
      'Netid  State   Recv-Q  Send-Q   Local Address:Port   Peer Address:Port',
      'udp    UNCONN  0       0        127.0.0.53%lo:53     0.0.0.0:*',
      'udp    UNCONN  0       0              0.0.0.0:68     0.0.0.0:*',
    ];
    if (estado.servicos.ssh.ativo) {
      linhas.push('tcp    LISTEN  0       128            0.0.0.0:22     0.0.0.0:*');
    }
    if (estado.servicos.nginx.ativo) {
      linhas.push('tcp    LISTEN  0       511            0.0.0.0:80     0.0.0.0:*');
    }
    return { saida: linhas.join('\n'), comando: cmd, args, ok: true };
  }

  if (cmd === 'curl') {
    const soCabecalho = args.includes('-I') || args.includes('--head');
    const url = args.find(a => !a.startsWith('-'));
    if (!url) return { saida: 'curl: informe um endereço. Exemplo: curl -I https://google.com', comando: cmd, args, ok: false };
    const hostLimpo = url.replace(/^https?:\/\//i, '').split('/')[0];
    const h = resolverHost(estado, hostLimpo);
    if (!h.encontrado) return { saida: `curl: (6) Could not resolve host: ${hostLimpo}`, comando: cmd, args, ok: false };
    if (h.ip === '127.0.0.1') {
      if (!estado.servicos.nginx.ativo) return volta('curl: (7) Failed to connect to localhost port 80: Conexão recusada', false);
      return volta(soCabecalho ? 'HTTP/1.1 200 OK\nServer: nginx/1.24.0\nContent-Type: text/html' : '<!DOCTYPE html>\n<html><head><title>Welcome to nginx!</title></head></html>');
    }
    if (soCabecalho) {
      return {
        saida: [
          'HTTP/2 200',
          'content-type: text/html; charset=UTF-8',
          'date: Thu, 17 Dec 2026 12:30:00 GMT',
          'server: nginx/1.24.0',
          'cache-control: private, max-age=0',
        ].join('\n'),
        comando: cmd, args, ok: true,
      };
    }
    return {
      saida: `<!doctype html><html><head><title>${hostLimpo}</title></head><body>OK (${h.ip})</body></html>`,
      comando: cmd, args, ok: true,
    };
  }

  return {
    saida: `bash: ${cmd}: comando não encontrado`,
    comando: cmd,
    args,
    ok: false,
  };
}

// ---------- API principal ----------

function executarPowerShell(estado, linha) {
  const { tokens } = parsearLinha(linha);
  if (!tokens.length) return { saida: '', comando: '', args: [], ok: true };
  const cmd = tokens[0].toLowerCase();
  const args = tokens.slice(1);
  if (cmd === 'cls' || cmd === 'clear') return { saida: '', comando: cmd, args, ok: true, limpar: true };
  if (cmd === 'help') {
    return {
      ok: true, comando: 'help', args,
      saida: [
        'Comandos PowerShell disponiveis neste laboratorio:',
        '  Get-Process                               lista processos e uso de memoria',
        '  Get-Service [Spooler]                     mostra status dos servicos',
        '  Restart-Service Spooler                   reinicia a fila de impressao',
        '  Test-NetConnection <host> -Port <porta>   testa conectividade TCP na porta',
        '  Get-NetIPAddress                          mostra IPv4 da interface',
        '  Resolve-DnsName <dominio>                 consulta DNS do dominio',
        '  ipconfig, ping, dir, hostname, whoami, cls',
      ].join('\n'),
    };
  }
  if (cmd === 'get-process' || cmd === 'gps') {
    return {
      ok: true, comando: 'get-process', args,
      saida: [
        ' NPM(K)    PM(K)      WS(K)     CPU(s)      Id  ProcessName',
        ' ------    -----      -----     ------      --  -----------',
        '     48   184220     242100      18,40    4120  chrome',
        '     32    96400     128540       9,12    2844  Code',
        '     14    18200      26400       1,05    1120  spoolsv',
        '     12     8400      14200       0,32    5012  notepad',
      ].join('\n'),
    };
  }
  if (cmd === 'get-service' || cmd === 'gsv') {
    const alvo = (args.find(a => !a.startsWith('-')) || '').toLowerCase();
    const lista = [
      ['Running', 'Spooler', 'Print Spooler'],
      ['Running', 'Dnscache', 'DNS Client'],
      ['Running', 'LanmanWorkstation', 'Workstation'],
      ['Stopped', 'wuauserv', 'Windows Update'],
    ].filter(s => !alvo || s[1].toLowerCase().includes(alvo));
    return {
      ok: true, comando: 'get-service', args,
      saida: ['Status   Name               DisplayName', '------   ----               -----------', ...lista.map(s => `${s[0].padEnd(8)} ${s[1].padEnd(18)} ${s[2]}`)].join('\n'),
    };
  }
  if (cmd === 'restart-service') {
    const alvo = args.find(a => !a.startsWith('-')) || 'Spooler';
    return { ok: true, comando: 'restart-service', args, saida: `Servico '${alvo}' reiniciado com sucesso (Status: Running).` };
  }
  if (cmd === 'test-netconnection' || cmd === 'tnc') {
    const host = args.find((a, i) => !a.startsWith('-') && args[i - 1]?.toLowerCase() !== '-port') || '192.168.0.10';
    const pIdx = args.findIndex(a => a.toLowerCase() === '-port');
    const porta = pIdx >= 0 ? args[pIdx + 1] || '443' : '443';
    const okPorta = ['80', '443', '22', '3389', '5432', '8080'].includes(String(porta));
    return {
      ok: true, comando: 'test-netconnection', args,
      saida: [
        `ComputerName     : ${host}`,
        `RemoteAddress    : ${HOSTS_PADRAO[host]?.ip || '192.168.0.10'}`,
        `RemotePort       : ${porta}`,
        `InterfaceAlias   : Ethernet`,
        `SourceAddress    : 192.168.0.27`,
        `TcpTestSucceeded : ${okPorta ? 'True' : 'False'}`,
      ].join('\n'),
    };
  }
  if (cmd === 'get-netipaddress') {
    return {
      ok: true, comando: 'get-netipaddress', args,
      saida: [
        'InterfaceAlias  AddressFamily  IPAddress      PrefixLength',
        '--------------  -------------  ---------      ------------',
        'Ethernet        IPv4           192.168.0.27   24',
        'Loopback        IPv4           127.0.0.1      8',
      ].join('\n'),
    };
  }
  if (cmd === 'resolve-dnsname') {
    const dom = args[0] || 'google.com';
    const ip = HOSTS_PADRAO[dom]?.ip || '142.250.79.46';
    return {
      ok: true, comando: 'resolve-dnsname', args,
      saida: `Name                               Type   TTL   Section    IPAddress\n----                               ----   ---   -------    ---------\n${dom.padEnd(34)} A      300   Answer     ${ip}`,
    };
  }
  return executarCmd(estado, tokens[0], args);
}

// troca *.txt pelos nomes que existem e $HOME pelo valor, antes de o comando rodar
function expandir(estado, parte) {
  return parte.flatMap(({ txt, citado }) => {
    const t = txt.replace(/\$(HOME|USER|PWD|HOSTNAME)\b/g, (_, v) => ({ HOME: estado.home, USER: estado.usuario, PWD: estado.cwd, HOSTNAME: estado.hostname })[v]);
    if (citado || !/[*?]/.test(t)) return [t];
    const corte = t.lastIndexOf('/') + 1, pasta = t.slice(0, corte), rx = globParaRegex(t.slice(corte));
    const { no } = resolverNo('bash', estado, pasta || '.');
    const achados = no?.tipo === 'dir' ? Object.keys(no.filhos).filter(n => !n.startsWith('.') && rx.test(n)).sort((x, y) => x.localeCompare(y)) : [];
    return achados.length ? achados.map(n => pasta + n) : [t];
  });
}

/** Roda uma linha inteira do bash, com pipes e redirecionamento. */
function rodarBash(estado, crua, comSudo = false) {
  const at = atribuicao(crua.trim()), sub = l => rodarBash(estado, l, comSudo);
  if (at) { (estado.vars ||= {})[at[0]] = expandirVars(at[1], ambiente(estado), sub).replace(/^(['"])([\s\S]*)\1$/, '$2'); return { saida: '', comando: at[0], args: [], ok: true, linha: crua }; }
  const teste = /^\[\s(.*)\s\]$/.exec(crua.trim());
  const linha = expandirVars(crua, { ...ambiente(estado), '?': String(estado.ultimo ?? 0) }, sub).replace(/\s*\d?>&2/g, '');
  if (teste) { const t = testar(expandirVars(teste[1], { ...ambiente(estado), '?': String(estado.ultimo ?? 0) }, sub), c => resolverNo('bash', estado, c).no?.tipo); return { saida: t.erro || '', comando: '[', args: [], ok: t.ok, linha }; }
  const { partes, redir, semErro } = parsearLinha(linha, true);
  const etapas = partes.map(p => expandir(estado, p));
  if (etapas.length === 1 && !etapas[0].length) return { saida: '', comando: '', args: [], ok: true, linha };
  if (etapas.some(e => !e.length)) return { saida: "bash: erro de sintaxe próximo ao token '|'", comando: etapas[0][0] || '', args: [], ok: false, linha };
  let r = null, entrada, primeiro;
  const passos = [];
  for (const [i, [cmd, ...args]] of etapas.entries()) {
    r = executarBash(estado, cmd, args, comSudo, entrada);
    primeiro ??= r;
    if (r.limpar || r.nano) return { ...r, linha };
    if (!r.ok && r.limpa === undefined) { passos.push({ ok: false, saida: r.saida }); break; }
    entrada = r.limpa ?? r.saida;
    // dentro do pipe ou do arquivo, o ls escreve um nome por linha
    if (cmd === 'ls' && !args.some(a => /^-\w*l/.test(a)) && (i < etapas.length - 1 || redir)) entrada = entrada.split(/\s{2,}/).map(n => n.replace(/\/$/, '')).join('\n');
    passos.push({ ok: true, saida: entrada });
  }
  const fim = { ...primeiro, saida: r.saida, ok: r.ok, linha, etapas: etapas.map(e => e[0]), passos };
  if (redir && (r.ok || r.limpa !== undefined)) {
    const g = aplicarRedirecionamento('bash', estado, redir, entrada);
    return { ...fim, saida: g.saida || (r.ok || semErro ? '' : r.saida.slice(0, r.saida.length - (r.limpa?.length || 0)).trimEnd()), ok: g.ok && r.ok };
  }
  if (!r.ok && semErro) fim.saida = r.limpa ?? '';
  return fim;
}

export function executar(tipo, estado, linha) {
  const texto = String(linha || '').trim();
  if (!texto) return { saida: '', comando: '', args: [], ok: true };

  estado.historico.push(texto);
  if (tipo === 'ps') {
    return executarPowerShell(estado, texto);
  }
  if (tipo === 'bash') {
    // for e if escritos em uma linha só passam pelo mesmo leitor dos scripts
    const r = /^(for|if)\s/.test(texto) ? { ...rodarScript(estado, { conteudo: texto }, false, 'bash'), comando: texto.split(' ')[0], args: [] } : rodarBash(estado, texto);
    estado.ultimo = r.codigo ?? (r.ok ? 0 : /comando não encontrado/.test(r.saida) ? 127 : 1); return r; }

  const { tokens, redir } = parsearLinha(texto);
  if (!tokens.length) return { saida: '', comando: '', args: [], ok: true };

  const cmdOriginal = tokens[0];
  const args = tokens.slice(1);
  const res = executarCmd(estado, cmdOriginal, args);

  if (redir && res.ok && !res.limpar) {
    const r = aplicarRedirecionamento(tipo, estado, redir, res.saida);
    return { ...res, saida: r.saida, ok: r.ok };
  }
  return res;
}

const COMANDOS_CMD = [
  'dir', 'cd', 'mkdir', 'md', 'rmdir', 'rd', 'type', 'echo', 'copy', 'move', 'del', 'cls', 'tree',
  'ipconfig', 'ping', 'tracert', 'nslookup', 'arp', 'netstat', 'getmac', 'hostname',
  'whoami', 'systeminfo', 'tasklist', 'taskkill', 'sfc', 'chkdsk', 'shutdown', 'ver', 'help',
];

const COMANDOS_BASH = [
  ...CMDS_CONTA, 'crontab', 'chgrp', 'journalctl', 'truncate', 'lsof', 'ncdu', 'tldr',
  'ls', 'cd', 'pwd', 'mkdir', 'touch', 'cat', 'head', 'tail', 'grep', 'echo', 'cp', 'mv', 'rm', 'clear', 'find',
  'whoami', 'hostname', 'uname', 'lsb_release', 'neofetch', 'df', 'free', 'ps', 'top', 'chmod', 'sudo', 'apt',
  'systemctl', 'history', 'help', 'man',
  'ip', 'ping', 'traceroute', 'nslookup', 'dig', 'ss', 'curl', 'nmcli', 'resolvectl',
  'nano', 'less', 'chown', 'id', 'groups', 'rmdir', 'du', 'file', 'which', 'date', 'dpkg', 'bash',
  'wc', 'sort', 'uniq', 'cut', 'tr', 'tee', 'awk', 'sed', 'tac',
];

export function sugestoes(tipo, prefixo = '', estado = null) {
  const bruto = String(prefixo || '');
  const semEspaco = !bruto.includes(' ');
  const listaCmd = tipo === 'bash' ? COMANDOS_BASH : COMANDOS_CMD;

  if (semEspaco) {
    const p = tipo === 'bash' ? bruto : bruto.toLowerCase();
    return listaCmd.filter(c => (tipo === 'bash' ? c.startsWith(p) : c.toLowerCase().startsWith(p))).sort();
  }

  // Autocompletar de argumento (caminhos no VFS ou subcomandos conhecidos)
  const partes = bruto.split(/\s+/);
  const cmd = tipo === 'bash' ? partes[0] : partes[0].toLowerCase();
  const ultimo = partes[partes.length - 1];
  const base = bruto.slice(0, bruto.length - ultimo.length);

  if (tipo === 'cmd' && cmd === 'ipconfig' && ultimo.startsWith('/')) {
    return ['/all', '/flushdns', '/release', '/renew']
      .filter(f => f.startsWith(ultimo.toLowerCase()))
      .map(f => base + f);
  }
  if (tipo === 'bash' && cmd === 'sudo' && partes.length === 2) {
    return ['apt', 'systemctl', ...COMANDOS_BASH]
      .filter((v, i, a) => a.indexOf(v) === i && v.startsWith(ultimo))
      .sort()
      .map(c => base + c);
  }
  if (tipo === 'bash' && ((cmd === 'sudo' && partes[1] === 'apt' && partes.length === 3) || (cmd === 'apt' && partes.length === 2))) {
    return ['update', 'upgrade', 'install', 'remove', 'search', 'list', 'show']
      .filter(s => s.startsWith(ultimo))
      .map(s => base + s);
  }
  if (tipo === 'bash' && cmd === 'ip' && partes.length === 2) {
    return ['addr', 'route'].filter(s => s.startsWith(ultimo)).map(s => base + s);
  }

  if (estado) {
    const sep = tipo === 'bash' ? '/' : '\\';
    const norm = tipo === 'cmd' ? ultimo.replace(/\//g, '\\') : ultimo;
    const idxSep = norm.lastIndexOf(sep);
    const dirParte = idxSep >= 0 ? norm.slice(0, idxSep + 1) : '';
    const arqParte = idxSep >= 0 ? norm.slice(idxSep + 1) : norm;
    const alvoDir = dirParte || '.';
    const { no } = resolverNo(tipo, estado, alvoDir);
    if (no && no.tipo === 'dir') {
      return Object.keys(no.filhos)
        .filter(n => (tipo === 'bash' ? n.startsWith(arqParte) : n.toLowerCase().startsWith(arqParte.toLowerCase())))
        .sort()
        .map(n => base + dirParte + n + (no.filhos[n].tipo === 'dir' ? sep : ''));
    }
  }
  return [];
}

// ---------- roteiros guiados (missões verificadas automaticamente) ----------

function existePasta(no, alvo) {
  if (!no || no.tipo !== 'dir') return false;
  const alvoLow = alvo.toLowerCase();
  for (const [nome, filho] of Object.entries(no.filhos)) {
    if (filho.tipo === 'dir') {
      if (nome.toLowerCase() === alvoLow) return true;
      if (existePasta(filho, alvoLow)) return true;
    }
  }
  return false;
}

const acha = (estado, caminho) => resolverNo('bash', estado, caminho).no;

// missão que se completa quando o comando (e o argumento, se houver) roda sem erro
const comandoCom = (cmd, arg) => (comando, args, estado, res) => res.ok && comando.toLowerCase() === cmd && (!arg || args.some(x => x.toLowerCase() === arg));

export const ROTEIROS = {
  'final-cmd': {
    titulo: "Missão no Windows: o PC lento e sem internet",
    tipo: 'cmd',
    missoes: [
      { id: 'fc-lista', titulo: "Veja o que está rodando", dica: "tasklist", explicacao: "Procure o programa travado na lista e o quanto de memória ele usa.", verificar: comandoCom('tasklist', '') },
      { id: 'fc-mata', titulo: "Feche o Bloco de Notas travado à força", dica: "taskkill /im notepad.exe /f", explicacao: "O /f encerra mesmo travado. Antes, tente fechar pelo X e salvar o que der.", verificar: comandoCom('taskkill', '/f') },
      { id: 'fc-ip', titulo: "Confira se o PC pegou endereço", dica: "ipconfig", explicacao: "Endereço 192.168 com gateway: o PC está na rede.", verificar: comandoCom('ipconfig', '') },
      { id: 'fc-net', titulo: "Teste se a internet responde", dica: "ping 8.8.8.8", explicacao: "Respondeu: a saída para a internet funciona.", verificar: comandoCom('ping', '8.8.8.8') },
      { id: 'fc-sfc', titulo: "Verifique os arquivos do Windows", dica: "sfc /scannow", explicacao: "Depois de uma queda de luz, o sfc acha e conserta arquivos do sistema corrompidos.", verificar: comandoCom('sfc', '/scannow') },
    ],
  },
  'final-linux': {
    titulo: "Missão no Linux: o site do servidor caiu",
    tipo: 'bash',
    missoes: [
      { id: 'fl-status', titulo: "Veja o estado do servidor web", dica: "systemctl status nginx", explicacao: "Active: inactive (dead) diz que o serviço está parado.", verificar: comandoCom('systemctl', 'status') },
      { id: 'fl-log', titulo: "Leia o fim do log do sistema", dica: "tail -n 4 /var/log/syslog", explicacao: "As últimas linhas costumam dizer por que o serviço parou.", verificar: comandoCom('tail', '') },
      { id: 'fl-disco', titulo: "Confira se o disco não encheu", dica: "df -h", explicacao: "Disco com 100% de uso derruba serviços. Aqui ainda há espaço.", verificar: comandoCom('df', '') },
      { id: 'fl-start', titulo: "Ligue o servidor web de novo", dica: "sudo systemctl start nginx", explicacao: "O sudo dá permissão de administrador para mexer no serviço.", verificar: comandoCom('sudo', 'start') },
      { id: 'fl-porta', titulo: "Confirme que a porta 80 está escutando", dica: "ss -tuln", explicacao: "Apareceu :80 em LISTEN: o site voltou a atender.", verificar: comandoCom('ss', '') },
    ],
  },
  'rede-ip': {
    titulo: "Pratique no Prompt: o seu endereço",
    tipo: 'cmd',
    missoes: [
      { id: 'ip-ver', titulo: "Descubra o seu IPv4 e a máscara", dica: "ipconfig", explicacao: "Procure \"Endereço IPv4\" e \"Máscara de Sub-rede\": os três primeiros números são a rede.", verificar: comandoCom('ipconfig', '') },
      { id: 'ip-local', titulo: "Teste a sua própria placa de rede", dica: "ping 127.0.0.1", explicacao: "O 127.0.0.1 é o próprio computador. Se nem ele responde, o problema é no Windows ou na placa.", verificar: comandoCom('ping', '127.0.0.1') },
      { id: 'ip-vizinhos', titulo: "Veja os aparelhos da mesma rede que você", dica: "arp -a", explicacao: "Todos começam com 192.168.0: é a mesma \"rua\". Só o último número muda.", verificar: comandoCom('arp', '-a') },
    ],
  },
  'rede-dhcp': {
    titulo: "Pratique no Prompt: o empréstimo do DHCP",
    tipo: 'cmd',
    missoes: [
      { id: 'dhcp-all', titulo: "Ache quem é o servidor DHCP e o gateway", dica: "ipconfig /all", explicacao: "Procure \"Servidor DHCP\" e \"Gateway Padrão\". Em escritório pequeno, os dois são o roteador.", verificar: comandoCom('ipconfig', '/all') },
      { id: 'dhcp-release', titulo: "Devolva o endereço emprestado", dica: "ipconfig /release", explicacao: "O PC fica sem IP por um instante, como se tivesse saído da rede.", verificar: comandoCom('ipconfig', '/release') },
      { id: 'dhcp-renew', titulo: "Peça um endereço novo ao DHCP", dica: "ipconfig /renew", explicacao: "Resolve muito \"Sem internet\" depois que o roteador reiniciou.", verificar: comandoCom('ipconfig', '/renew') },
      { id: 'dhcp-gw', titulo: "Teste se o gateway responde", dica: "ping 192.168.0.1", explicacao: "Se o gateway responde, a saída da rede está ao alcance.", verificar: comandoCom('ping', '192.168.0.1') },
    ],
  },
  'rede-dns': {
    titulo: "Pratique no Prompt: a agenda do DNS",
    tipo: 'cmd',
    missoes: [
      { id: 'dns-ns', titulo: "Pergunte ao DNS o número de google.com", dica: "nslookup google.com", explicacao: "Mostra qual servidor respondeu e o IP do nome.", verificar: comandoCom('nslookup', '') },
      { id: 'dns-ping', titulo: "Faça um ping pelo nome", dica: "ping google.com", explicacao: "Repare no número entre colchetes: foi o DNS que traduziu.", verificar: comandoCom('ping', 'google.com') },
      { id: 'dns-flush', titulo: "Limpe a agenda guardada no computador", dica: "ipconfig /flushdns", explicacao: "Apaga respostas antigas do DNS que ficaram guardadas no Windows.", verificar: comandoCom('ipconfig', '/flushdns') },
    ],
  },
  'rede-testes': {
    titulo: "Pratique a ordem dos testes",
    tipo: 'cmd',
    missoes: [
      { id: 't-ip', titulo: "1. O computador tem endereço?", dica: "ipconfig", explicacao: "Endereço 192.168 com gateway: siga. 169.254 ou mídia desconectada: pare aqui.", verificar: comandoCom('ipconfig', '') },
      { id: 't-rot', titulo: "2. O roteador responde?", dica: "ping 192.168.0.1", explicacao: "Responde: a rede local está boa.", verificar: comandoCom('ping', '192.168.0.1') },
      { id: 't-net', titulo: "3. A internet responde?", dica: "ping 8.8.8.8", explicacao: "Responde: o roteador está saindo para a internet.", verificar: comandoCom('ping', '8.8.8.8') },
      { id: 't-dns', titulo: "4. O DNS traduz nomes?", dica: "ping google.com", explicacao: "Responde pelo nome: o DNS está funcionando.", verificar: comandoCom('ping', 'google.com') },
      { id: 't-rota', titulo: "5. Por onde o caminho passa?", dica: "tracert 8.8.8.8", explicacao: "O primeiro salto é o seu roteador. Se algum dia parar, a última linha que respondeu mostra onde.", verificar: comandoCom('tracert', '8.8.8.8') },
    ],
  },
  'rede-switch': {
    titulo: "Pratique no Prompt: endereços físicos (MAC)",
    tipo: 'cmd',
    missoes: [
      { id: 'sw-mac', titulo: "Descubra o MAC da sua placa de rede", dica: "getmac", explicacao: "É esse endereço físico que o switch anota na tabela, junto com a porta.", verificar: comandoCom('getmac', '') },
      { id: 'sw-arp', titulo: "Veja o MAC dos outros aparelhos da rede", dica: "arp -a", explicacao: "Cada IP da rede local aparece com o seu endereço físico.", verificar: comandoCom('arp', '-a') },
    ],
  },
  'rede-roteador': {
    titulo: "Pratique no Prompt: encontre o roteador",
    tipo: 'cmd',
    missoes: [
      { id: 'rot-gw', titulo: "Descubra o endereço do roteador", dica: "ipconfig", explicacao: "O \"Gateway Padrão\" é o roteador. É esse endereço que se digita no navegador para abrir o painel dele.", verificar: comandoCom('ipconfig', '') },
      { id: 'rot-ping', titulo: "Veja se ele responde", dica: "ping 192.168.0.1", explicacao: "Tempo de 1 ms ou menos: o roteador está logo ali, na mesma rede.", verificar: comandoCom('ping', '192.168.0.1') },
      { id: 'rot-rota', titulo: "Veja o roteador como primeiro salto até a internet", dica: "tracert 8.8.8.8", explicacao: "A linha 1 é o seu roteador. A linha 2 já costuma ser a ONU ou a operadora.", verificar: comandoCom('tracert', '8.8.8.8') },
    ],
  },
  'cmd-essencial': {
    titulo: 'Missões no Prompt do Windows',
    tipo: 'cmd',
    missoes: [
      {
        id: 'cmd-ip',
        titulo: 'Descubra o IP deste computador',
        dica: 'ipconfig',
        explicacao: 'Mostra o endereço IPv4, a máscara e o gateway padrão.',
        verificar: (comando, args, estado, res) => comando.toLowerCase() === 'ipconfig' && res.ok,
      },
      {
        id: 'cmd-ping',
        titulo: 'Teste a conexão com o roteador (192.168.0.1)',
        dica: 'ping 192.168.0.1',
        explicacao: 'Envia pacotes de teste até o gateway da rede local.',
        verificar: (comando, args, estado, res) => comando.toLowerCase() === 'ping' && res.ok && args.some(a => a.trim() === '192.168.0.1'),
      },
      {
        id: 'cmd-dns',
        titulo: 'Consulte um domínio no DNS',
        dica: 'nslookup google.com',
        explicacao: 'Confirma se o servidor DNS traduz o nome para um endereço IP.',
        verificar: (comando, args, estado, res) => comando.toLowerCase() === 'nslookup' && res.ok && args.length > 0,
      },
      {
        id: 'cmd-dir',
        titulo: 'Liste os arquivos da pasta atual',
        dica: 'dir',
        explicacao: 'Mostra todas as pastas e arquivos onde o prompt está aberto.',
        verificar: (comando, args, estado, res) => comando.toLowerCase() === 'dir' && res.ok,
      },
      {
        id: 'cmd-mkdir',
        titulo: 'Crie uma pasta chamada backup',
        dica: 'mkdir backup',
        explicacao: 'Use mkdir backup (ou md backup) para criar a subpasta.',
        verificar: (comando, args, estado, res) => res.ok && (existePasta(estado.fs, 'backup') || ((comando.toLowerCase() === 'mkdir' || comando.toLowerCase() === 'md') && args.some(a => a.replace(/[\\/]+$/, '').toLowerCase() === 'backup'))),
      },
      {
        id: 'cmd-tasklist',
        titulo: 'Veja os programas rodando agora',
        dica: 'tasklist',
        explicacao: 'Lista cada processo com o PID e o consumo de memória.',
        verificar: (comando, args, estado, res) => comando.toLowerCase() === 'tasklist' && res.ok,
      },
    ],
  },
  'linux-navegar': {
    titulo: 'Missões: ande pelas pastas',
    tipo: 'bash',
    atalhos: ['pwd', 'ls', 'ls -la', 'cd ~', 'history', 'clear'],
    missoes: [
      { id: 'nv-pwd', titulo: 'Descubra em qual pasta você está', dica: 'pwd', explicacao: 'Mostra o caminho completo, desde a raiz /.', verificar: comandoCom('pwd') },
      { id: 'nv-ocultos', titulo: 'Liste tudo, até os arquivos escondidos', dica: 'ls -la', explicacao: 'O -a revela nomes que começam com ponto, e o -l mostra os detalhes.', verificar: (c, a, e, r) => r.ok && (c === 'll' || (c === 'ls' && a.some(x => /^-\w*a|^--all$/.test(x)))) },
      { id: 'nv-entrar', titulo: 'Entre em Documentos usando um caminho relativo', dica: 'cd Documentos', explicacao: 'Digite cd Doc e aperte Tab: o terminal completa o resto.', verificar: (c, a, e, r) => r.ok && c === 'cd' && e.cwd === '/home/aluno/Documentos' && !a[0].startsWith('/') },
      { id: 'nv-voltar', titulo: 'Suba uma pasta', dica: 'cd ..', explicacao: 'Os dois pontos são a pasta de cima.', verificar: (c, a, e, r) => r.ok && c === 'cd' && /^\.\.\/?$/.test(a[0] || '') },
      { id: 'nv-absoluto', titulo: 'Vá direto para a pasta de logs do sistema', dica: 'cd /var/log', explicacao: 'Começou com barra, é caminho absoluto: funciona de qualquer lugar.', verificar: (c, a, e, r) => r.ok && c === 'cd' && e.cwd === '/var/log' },
      { id: 'nv-casa', titulo: 'Volte para a sua pasta pessoal em um comando', dica: 'cd ~', explicacao: 'O til é um apelido para /home/aluno. Só cd, sem nada, também volta.', verificar: (c, a, e, r) => r.ok && c === 'cd' && e.cwd === e.home && !/^\.\./.test(a[0] || '') },
      { id: 'nv-achar', titulo: 'Ache onde está o arquivo notas.txt', dica: 'find . -name "notas.txt"', explicacao: 'O ponto manda procurar daqui para dentro.', verificar: (c, a, e, r) => r.ok && c === 'find' && /notas\.txt/.test(r.saida) && a.some(x => /^-i?name$/.test(x)) },
    ],
  },
  'linux-arquivos': {
    titulo: 'Missões: organize um projeto',
    tipo: 'bash',
    atalhos: ['ls', 'ls projeto', 'cat projeto/tarefas.txt', 'pwd', 'clear'],
    missoes: [
      { id: 'aq-pastas', titulo: 'Crie a pasta projeto e, dentro dela, a pasta backup', dica: 'mkdir -p projeto/backup', explicacao: 'O -p cria as pastas do caminho que ainda não existem.', verificar: (c, a, e, r) => r.ok && acha(e, '~/projeto/backup')?.tipo === 'dir' },
      { id: 'aq-touch', titulo: 'Crie o arquivo vazio projeto/lista.txt', dica: 'touch projeto/lista.txt', explicacao: 'O touch cria o arquivo se ele não existir.', verificar: (c, a, e, r) => r.ok && acha(e, '~/projeto/lista.txt')?.tipo === 'arq' },
      { id: 'aq-nano', titulo: 'Abra a lista no nano, escreva uma linha e salve', dica: 'nano projeto/lista.txt', explicacao: 'Escreva, aperte Ctrl+O e Enter para salvar, e Ctrl+X para sair.', verificar: (c, a, e, r) => Boolean(r.gravou) && acha(e, '~/projeto/lista.txt')?.conteudo.trim().length > 0 },
      { id: 'aq-cp', titulo: 'Copie a lista para dentro de backup', dica: 'cp projeto/lista.txt projeto/backup/', explicacao: 'Destino que é pasta recebe o arquivo com o mesmo nome.', verificar: (c, a, e, r) => r.ok && c === 'cp' && acha(e, '~/projeto/backup/lista.txt')?.tipo === 'arq' },
      { id: 'aq-mv', titulo: 'Mude o nome de projeto/lista.txt para tarefas.txt', dica: 'mv projeto/lista.txt projeto/tarefas.txt', explicacao: 'Não existe comando de renomear: mover para outro nome é renomear.', verificar: (c, a, e, r) => r.ok && c === 'mv' && Boolean(acha(e, '~/projeto/tarefas.txt')) && !acha(e, '~/projeto/lista.txt') },
      { id: 'aq-rm', titulo: 'Apague a pasta backup inteira', dica: 'rm -r projeto/backup', explicacao: 'Pasta com conteúdo só sai com -r. Confira o caminho antes do Enter.', verificar: (c, a, e, r) => r.ok && c === 'rm' && a.some(x => /backup\/?$/.test(x)) && !acha(e, '~/projeto/backup') },
    ],
  },
  'linux-apt': {
    titulo: 'Missões: instale e remova um programa',
    tipo: 'bash',
    atalhos: ['tree', 'which tree', 'apt list --installed', 'clear'],
    missoes: [
      { id: 'ap-sem', titulo: 'Tente usar o tree antes de instalar', dica: 'tree', explicacao: 'O próprio terminal diz qual pacote traz o comando.', verificar: (c, a, e, r) => c === 'tree' && !r.ok },
      { id: 'ap-update', titulo: 'Atualize a lista de pacotes', dica: 'sudo apt update', explicacao: 'Só baixa a lista. Nenhum programa muda ainda.', verificar: (c, a, e) => e.aptAtualizado === true },
      { id: 'ap-lista', titulo: 'Veja quais programas têm versão nova', dica: 'apt list --upgradable', explicacao: 'Consultar não precisa de sudo.', verificar: (c, a, e, r) => r.ok && c === 'apt' && a.includes('--upgradable') && r.saida.includes('atualizável') },
      { id: 'ap-upgrade', titulo: 'Instale essas atualizações', dica: 'sudo apt upgrade', explicacao: 'Agora sim os programas mudam de versão.', verificar: (c, a, e) => e.aptEmDia === true },
      { id: 'ap-install', titulo: 'Instale o tree', dica: 'sudo apt install tree', explicacao: 'Leia o resumo antes de confirmar: ele diz o que entra e o que sai.', verificar: (c, a, e) => e.pacotes.includes('tree') },
      { id: 'ap-usar', titulo: 'Desenhe a árvore da sua pasta pessoal', dica: 'tree', explicacao: 'Sem caminho, o tree desenha a pasta onde você está.', verificar: (c, a, e, r) => r.ok && c === 'tree' },
      { id: 'ap-remove', titulo: 'Remova o tree', dica: 'sudo apt remove tree', explicacao: 'O remove deixa as configurações. O purge apaga tudo.', verificar: (c, a, e, r) => r.ok && c === 'sudo' && /^(remove|purge)$/.test(a[1] || '') && a.includes('tree') },
    ],
  },
  'linux-rede': {
    titulo: 'Missão: esta máquina está sem internet',
    tipo: 'bash',
    atalhos: ['help', 'man ip', 'man resolvectl', 'clear'],
    preparar: e => { e.rede.desligada = true; e.rede.dns = ['192.168.0.99']; },
    missoes: [
      { id: 'rd-ver', titulo: 'Olhe a placa de rede: ela tem endereço?', dica: 'ip a', explicacao: 'Procure o estado (UP ou DOWN) e a linha inet da enp0s31f6.', verificar: (c, a, e, r) => r.ok && c === 'ip' && a.some(x => /^a(ddr(ess)?)?$|^l(ink)?$/.test(x)) && !a.includes('set') },
      { id: 'rd-ligar', titulo: 'Ligue a placa', dica: 'sudo ip link set enp0s31f6 up', explicacao: 'O NetworkManager também faz isso: nmcli device connect enp0s31f6.', verificar: (c, a, e) => !e.rede.desligada },
      { id: 'rd-gw', titulo: 'Teste se o roteador responde', dica: 'ping -c 4 192.168.0.1', explicacao: 'O endereço dele aparece no ip r, depois de default via.', verificar: (c, a, e, r) => r.ok && c === 'ping' && a.includes('192.168.0.1') },
      { id: 'rd-ip', titulo: 'Teste a internet sem usar nome', dica: 'ping -c 4 8.8.8.8', explicacao: 'Se o número responde, a internet chega até aqui.', verificar: (c, a, e, r) => r.ok && c === 'ping' && a.some(x => /^(8\.8\.|1\.1\.|9\.9\.)/.test(x)) },
      { id: 'rd-dnsver', titulo: 'O nome google.com falha. Descubra qual DNS está em uso', dica: 'resolvectl status', explicacao: 'O 192.168.0.99 não existe nesta rede, então ninguém traduz os nomes.', verificar: (c, a, e, r) => r.ok && c === 'resolvectl' && (!a.length || a[0] === 'status' || (a[0] === 'dns' && a.length < 3)) },
      { id: 'rd-dns', titulo: 'Troque por um DNS que funciona', dica: 'sudo resolvectl dns enp0s31f6 8.8.8.8', explicacao: 'Vale até reiniciar. Para ficar, configure na conexão do NetworkManager.', verificar: (c, a, e) => !dnsFalha(e) },
      { id: 'rd-fim', titulo: 'Confirme com um nome', dica: 'ping -c 4 google.com', explicacao: 'Respondeu pelo nome: placa, roteador, internet e DNS estão bons.', verificar: (c, a, e, r) => r.ok && c === 'ping' && a.some(x => /[a-z]\.[a-z]/.test(x)) },
    ],
  },
  'linux-programas': {
    titulo: 'Missões: monte a sua caixa de ferramentas',
    tipo: 'bash',
    atalhos: ['ls', 'apt list --installed', 'clear'],
    missoes: [
      { id: 'pr-kit', titulo: 'Instale bat, ripgrep, ncdu e tldr de uma vez', dica: 'sudo apt install bat ripgrep ncdu tldr', explicacao: 'Vários nomes no mesmo comando, separados por espaço.', verificar: (c, a, e) => ['bat', 'ripgrep', 'ncdu', 'tldr'].every(p => e.pacotes.includes(p)) },
      { id: 'pr-bat', titulo: 'Leia o /etc/passwd com linhas numeradas', dica: 'batcat /etc/passwd', explicacao: 'No Ubuntu, no Debian e no Mint o comando do bat se chama batcat.', verificar: (c, a, e, r) => r.ok && c === 'batcat' && a.some(x => x.endsWith('passwd')) },
      { id: 'pr-rg', titulo: 'Descubra em qual arquivo de /etc aparece o IP 192.168.0.10', dica: 'rg "192.168.0.10" /etc', explicacao: 'O pacote se chama ripgrep, e o comando é rg. Ele já entra nas subpastas.', verificar: (c, a, e, r) => c === 'rg' && r.saida.includes('hosts') },
      { id: 'pr-tldr', titulo: 'Peça exemplos prontos do comando tar', dica: 'tldr tar', explicacao: 'Quando você sabe qual comando quer e só esqueceu as opções.', verificar: (c, a, e, r) => r.ok && c === 'tldr' && a[0] === 'tar' },
      { id: 'pr-ncdu', titulo: 'Abra o ncdu na sua pasta pessoal e passeie por ela', dica: 'ncdu ~', explicacao: 'Setas andam, Enter entra na pasta e q sai.', verificar: (c, a, e, r) => Boolean(r.ncdu) },
    ],
  },
  'linux-usuarios': {
    titulo: 'Missões: chegou gente nova na empresa',
    tipo: 'bash',
    atalhos: ['getent passwd', 'getent group', 'ls -l /srv', 'clear'],
    missoes: [
      { id: 'us-criar', titulo: 'Crie uma conta para a Carla, com pasta pessoal', dica: 'sudo adduser carla', explicacao: 'O adduser já cria a pasta e pede a senha. Com o useradd, você teria de pôr -m.', verificar: (c, a, e) => Boolean(e.contas.carla) && Boolean(e.fs.filhos.home.filhos.carla) },
      { id: 'us-grupo', titulo: 'Crie o grupo vendas', dica: 'sudo groupadd vendas', explicacao: 'O addgroup faz o mesmo e avisa o que fez.', verificar: (c, a, e) => 'vendas' in e.grupos },
      { id: 'us-carla', titulo: 'Ponha a Carla no grupo vendas', dica: 'sudo usermod -aG vendas carla', explicacao: 'Confira depois com: groups carla.', verificar: (c, a, e) => Boolean(e.contas.carla?.grupos.includes('vendas')) },
      { id: 'us-ana', titulo: 'A Ana também entra em vendas, sem sair do grupo equipe', dica: 'sudo usermod -aG vendas ana', explicacao: 'Se ela perdeu o equipe, faltou o a do -aG. Conserte com: sudo usermod -aG equipe,vendas ana.', verificar: (c, a, e) => ['vendas', 'equipe'].every(g => e.contas.ana?.grupos.includes(g)) },
      { id: 'us-pasta', titulo: 'Crie a pasta /srv/vendas e entregue ao grupo vendas', dica: 'sudo mkdir /srv/vendas', explicacao: 'Depois troque o grupo: sudo chgrp vendas /srv/vendas.', verificar: (c, a, e) => acha(e, '/srv/vendas')?.grupo === 'vendas' },
      { id: 'us-setgid', titulo: 'Só o grupo entra nela, e arquivo novo herda o grupo', dica: 'sudo chmod 2770 /srv/vendas', explicacao: 'O 2 da frente é o setgid. No ls -ld ele aparece como um s.', verificar: (c, a, e) => acha(e, '/srv/vendas')?.perms === 'drwxrws---' },
      { id: 'us-teste', titulo: 'Teste como se fosse a Carla: crie um arquivo lá dentro', dica: 'sudo -u carla touch /srv/vendas/metas.txt', explicacao: 'O sudo -u roda o comando com a conta de outra pessoa.', verificar: (c, a, e) => Object.values(acha(e, '/srv/vendas')?.filhos || {}).some(f => f.dono === 'carla' && f.grupo === 'vendas') },
      { id: 'us-sair', titulo: 'O Bruno saiu da empresa. Bloqueie a conta, sem apagar nada', dica: 'sudo usermod -L -e 1 bruno', explicacao: 'O -L trava a senha, e o -e 1 faz a conta vencer. Só travar a senha ainda deixa entrar por chave SSH.', verificar: (c, a, e) => e.contas.bruno?.vence !== undefined && e.contas.bruno.vence !== '' },
    ],
  },
  'linux-disco': {
    titulo: 'Missão: a loja parou de gravar pedidos',
    tipo: 'bash',
    atalhos: ['tail /var/log/loja/erro.log', 'df -h', 'ls -lh', 'clear'],
    preparar: e => { encherDisco(e, { arq, dir }); e.pacotes.push('ncdu'); },
    missoes: [
      { id: 'dc-df', titulo: 'Veja qual disco encheu', dica: 'df -h', explicacao: 'Olhe a coluna Uso% e, no fim da linha, onde ele está montado.', verificar: (c, a, e, r) => r.ok && c === 'df' && !a.some(x => /i/.test(x)) },
      { id: 'dc-du', titulo: 'Descubra qual pasta da raiz é a maior', dica: 'sudo du -xh --max-depth=1 / | sort -h', explicacao: 'A maior fica por último, logo acima do total. O ncdu mostra o mesmo com setas.', verificar: (c, a, e, r) => (Boolean(r.ncdu) || /\/var$/m.test(r.saida)) && /du/.test([c, ...a].join(' ') + (r.linha || '')) },
      { id: 'dc-achar', titulo: 'Ache os arquivos com mais de 1 GB dentro de /var', dica: 'sudo find /var -type f -size +1G', explicacao: 'Também dá para descer pasta por pasta com o du.', verificar: (c, a, e, r) => /debug\.log/.test(r.saida) && /find|du/.test([c, ...a].join(' ')) },
      { id: 'dc-log', titulo: 'Libere o espaço do debug.log. O programa da loja ainda está usando ele', dica: 'sudo truncate -s 0 /var/log/loja/debug.log', explicacao: 'Apagou com rm e o df não mudou? Veja com sudo lsof +L1 e reinicie: sudo systemctl restart loja.', verificar: (c, a, e) => !e.disco.presos && tamanhoDe(acha(e, '/var/log/loja/debug.log') || arq('')) < 1e6 },
      { id: 'dc-apt', titulo: 'Limpe os instaladores que o apt guardou', dica: 'sudo apt clean', explicacao: 'Os programas continuam instalados. Só saem os arquivos .deb já usados.', verificar: (c, a, e) => !Object.keys(acha(e, '/var/cache/apt/archives')?.filhos || {}).length },
      { id: 'dc-journal', titulo: 'Reduza o registro do sistema para 200 MB', dica: 'sudo journalctl --vacuum-size=200M', explicacao: 'Não apague a pasta journal na mão: o próprio journalctl corta os registros mais antigos.', verificar: (c, a, e) => tamanhoDe(acha(e, '/var/log/journal') || arq('')) < 0.3 * 1024 ** 3 },
      { id: 'dc-fim', titulo: 'Confirme que o disco voltou para menos de 50%', dica: 'df -h', explicacao: 'O backup antigo em Downloads fica: antes de apagar arquivo de alguém, pergunte.', verificar: (c, a, e, r) => r.ok && c === 'df' && usoDoDisco(e) < 50 },
    ],
  },
  'linux-script': {
    titulo: 'Missões: o backup que se faz sozinho',
    tipo: 'bash', atalhos: ['cat backup.sh', 'nano backup.sh', './backup.sh', 'bash -x backup.sh', 'echo $?'],
    preparar: e => { const c = acha(e, '~').filhos; c.site = dir({ 'index.html': arq('<h1>Loja da Ana</h1>\n'), 'app.js': arq('console.log("loja")\n') }); c['backup.sh'] = arq('#!/bin/bash\nORIGEM="$HOME/site"\nDESTINO="$HOME/backup"\n\ntar -czf $DESTINO/site.tar.gz $ORIGEM\necho "Backup pronto"\n'); },
    missoes: [
      { id: 'sc-roda', titulo: 'Deixe o backup.sh executável e rode', dica: 'chmod +x backup.sh  e depois  ./backup.sh', explicacao: 'Ele roda, mas olhe bem: deu erro no tar e mesmo assim disse "Backup pronto".', verificar: (c, a, e, r) => c.endsWith('/backup.sh') && Boolean(r.script) },
      { id: 'sc-pasta', titulo: 'Faça o script criar a pasta de destino antes do tar', dica: 'nano backup.sh  e coloque  mkdir -p "$DESTINO"  antes da linha do tar', explicacao: 'O -p não reclama se a pasta já existir. Por isso ele é o certo em script.', verificar: (c, a, e, r) => Boolean(r.script) && r.ok && Object.values(acha(e, '~/backup')?.filhos || {}).some(f => f.dentro) },
      { id: 'sc-data', titulo: 'Coloque a data no nome do arquivo, para um backup não apagar o outro', dica: 'DATA=$(date +%F)  e no tar  "$DESTINO/site-$DATA.tar.gz"', explicacao: 'O $( ) roda um comando e guarda a resposta.', verificar: (c, a, e, r) => Boolean(r.script) && Object.entries(acha(e, '~/backup')?.filhos || {}).some(([k, f]) => /2026-12-17/.test(k) && f.dentro) },
      { id: 'sc-se', titulo: 'Só diga "Backup pronto" se o tar deu certo. Se falhar, avise e saia com exit 1', dica: 'if tar -czf ... ; then  echo "Backup pronto"  else  echo "Falhou"; exit 1  fi', explicacao: 'Quem chama o script confia no código de saída. Zero é sucesso.', verificar: (c, a, e, r) => { if (!r.script || !r.ok || !/\bif\b|\|\||set -e/.test(r.script)) return false; const x = novoEstado('bash'); acha(x, '~').filhos['t.sh'] = arq(r.script, '-rwxr-xr-x'); const f = rodarBash(x, './t.sh'); return !f.ok && f.codigo > 0 && !/pronto/i.test(f.saida); } },
      { id: 'sc-prova', titulo: 'Confira o que ficou dentro do backup', dica: 'tar -tf backup/site-2026-12-17.tar.gz', explicacao: 'Backup que ninguém testou não é backup.', verificar: (c, a, e, r) => r.ok && c === 'tar' && /^-?\w*t/.test(a[0]) },
    ],
  },
  'linux-cron': {
    titulo: 'Missões: agende o backup da madrugada',
    tipo: 'bash', atalhos: ['crontab -l', 'crontab -e', 'grep CRON /var/log/syslog', 'ls backup'],
    preparar: e => { const c = acha(e, '~').filhos; c.site = dir({ 'index.html': arq('<h1>Loja da Ana</h1>\n') }); c.backup = dir({}); c.scripts = dir({ 'backup.sh': arq('#!/bin/bash\nDATA=$(date +%F)\nif tar -czf "$HOME/backup/site-$DATA.tar.gz" "$HOME/site"; then\n  echo "Backup pronto: site-$DATA.tar.gz"\nelse\n  echo "Backup falhou"\n  exit 1\nfi\n') }); },
    missoes: [
      { id: 'cr-lista', titulo: 'Veja o que já está agendado para você', dica: 'crontab -l', explicacao: 'Cada usuário tem a sua lista. A do root você vê com sudo crontab -l.', verificar: (c, a) => c === 'crontab' && a[0] === '-l' },
      { id: 'cr-mao', titulo: 'Rode o script na mão, pelo caminho completo', dica: 'chmod +x scripts/backup.sh  e depois  /home/aluno/scripts/backup.sh', explicacao: 'Se não roda na sua mão, não vai rodar sozinho às 2h30.', verificar: (c, a, e, r) => c === '/home/aluno/scripts/backup.sh' && r.ok },
      { id: 'cr-edita', titulo: 'Agende o backup para todo dia às 2h30, guardando a saída em backup.log', dica: 'crontab -e  e escreva  30 2 * * * /home/aluno/scripts/backup.sh >> /home/aluno/backup.log 2>&1', explicacao: 'Sem guardar a saída, a mensagem de erro se perde.', verificar: (c, a, e) => (e.cronRodou || []).some(t => t.cron.txt.join(' ') === '30 2 * * *' && /\/backup\.sh/.test(t.cmd) && />/.test(t.cmd) && t.ok) },
      { id: 'cr-prova', titulo: 'Prove que o cron rodou, olhando o registro do sistema', dica: 'grep CRON /var/log/syslog', explicacao: 'Essa linha só diz que ele começou. Se deu certo, quem conta é o seu log.', verificar: (c, a, e, r) => /CRON\[\d+\].*CMD/.test(r.saida) && c !== 'crontab' },
      { id: 'cr-log', titulo: 'Leia o log do seu script', dica: 'cat backup.log', explicacao: 'Se aqui aparecer um erro, é ele que você conserta, e não o agendamento.', verificar: (c, a, e, r) => r.ok && /Backup pronto/.test(r.saida) && a.some(x => /backup\.log$/.test(x)) },
    ],
  },
  'final-servidor': {
    titulo: 'Missão: o servidor herdado',
    tipo: 'bash', atalhos: ['df -h', 'ls -l /srv/site', 'systemctl status nginx', 'crontab -l', 'clear'],
    preparar: e => { encherDisco(e, { arq, dir }); e.servicos.nginx.desabilitado = true; acha(e, '/srv').filhos.site = dir({ 'index.html': arq('<h1>Loja da Ana</h1>\n', '-rw-------') }); acha(e, '~').filhos['limpar.sh'] = arq('#!/bin/bash\ntruncate -s 0 /var/log/loja/debug.log\n', '-rwxr-xr-x'); },
    missoes: [
      { id: 'fs-disco', titulo: 'A loja não grava pedido: descubra por quê e libere o disco para menos de 60%', dica: 'df -h, depois sudo du -xh --max-depth=1 /var/log | sort -h', explicacao: 'Log em uso se esvazia com truncate. Com rm, o espaço continua preso até reiniciar o serviço.', verificar: (c, a, e) => usoDoDisco(e) < 60 },
      { id: 'fs-nginx', titulo: 'O site está fora do ar: ligue o nginx e deixe ligado depois de reiniciar', dica: 'sudo systemctl enable --now nginx', explicacao: 'O start vale agora. O enable vale para o próximo boot.', verificar: (c, a, e, r) => e.servicos.nginx.ativo && !e.servicos.nginx.desabilitado },
      { id: 'fs-403', titulo: 'O site abre com erro 403: deixe o nginx ler /srv/site/index.html, sem usar 777', dica: 'sudo chmod 644 /srv/site/index.html', explicacao: 'Arquivo de site é 644: o dono edita, e os outros só leem.', verificar: (c, a, e) => /^-rw-r-?-?r--$/.test(acha(e, '/srv/site/index.html')?.perms || '') || acha(e, '/srv/site/index.html')?.perms === '-rw-r--r--' },
      { id: 'fs-bruno', titulo: 'O Bruno saiu da empresa: bloqueie a conta, inclusive para chave SSH', dica: 'sudo usermod -L -e 1 bruno', explicacao: 'Só travar a senha deixa a chave SSH funcionando.', verificar: (c, a, e, r) => r.ok && a.includes('bruno') && a.some(x => /^-\w*e|--expiredate/.test(x)) && a.includes('usermod') },
      { id: 'fs-cron', titulo: 'Não deixe acontecer de novo: agende o ~/limpar.sh como root, todo domingo às 4h', dica: 'sudo crontab -e  e escreva  0 4 * * 0 /home/aluno/limpar.sh', explicacao: 'O script mexe em /var/log, por isso vai no crontab do root.', verificar: (c, a, e) => /^0 4 \* \* (0|7|sun)\s+\/home\/aluno\/limpar\.sh/im.test(e.cron?.root || '') },
    ],
  },
  'linux-permissoes': {
    titulo: 'Missões: conserte as permissões do servidor',
    tipo: 'bash',
    atalhos: ['ls -l', 'ls -l site', 'id', './backup.sh', 'clear'],
    preparar: e => {
      const casa = resolverNo('bash', e, '~').no.filhos;
      casa['backup.sh'] = arq('#!/bin/bash\necho "Copiando arquivos..."\necho "Backup pronto"\n');
      casa['servidor.pem'] = arq('-----BEGIN PRIVATE KEY-----\n(exemplo, nao e uma chave real)\n-----END PRIVATE KEY-----\n');
      casa.site = dir({ 'index.html': arq('<h1>Site da loja</h1>\n', '-rw-------') });
    },
    missoes: [
      { id: 'pm-ver', titulo: 'Veja as permissões dos arquivos', dica: 'ls -l', explicacao: 'O backup.sh não tem nenhum x, e a chave pode ser lida por todos.', verificar: (c, a, e, r) => r.ok && (c === 'll' || (c === 'ls' && a.some(x => /^-\w*l/.test(x)))) },
      { id: 'pm-x', titulo: 'Faça o backup.sh rodar com ./backup.sh', dica: 'chmod +x backup.sh', explicacao: 'Depois rode ./backup.sh. O ./ avisa que o programa está nesta pasta.', verificar: (c, a, e, r) => r.ok && c.endsWith('/backup.sh') },
      { id: 'pm-chave', titulo: 'Deixe a chave servidor.pem só para você', dica: 'chmod 600 servidor.pem', explicacao: 'Se o grupo ou outros puderem ler, o ssh recusa a chave.', verificar: (c, a, e) => acha(e, '~/servidor.pem')?.perms === '-rw-------' },
      { id: 'pm-dono', titulo: 'Entregue a pasta site e tudo dentro dela ao www-data', dica: 'sudo chown -R www-data:www-data site', explicacao: 'O nginx roda como www-data. O -R vale para a pasta inteira.', verificar: (c, a, e) => { const s = acha(e, '~/site'); return s?.dono === 'www-data' && s.filhos['index.html']?.dono === 'www-data'; } },
      { id: 'pm-644', titulo: 'Deixe todos lerem o index.html, e só o dono editar', dica: 'sudo chmod 644 site/index.html', explicacao: 'O arquivo já não é seu, por isso precisa do sudo.', verificar: (c, a, e) => acha(e, '~/site/index.html')?.perms === '-rw-r--r--' },
    ],
  },
};
