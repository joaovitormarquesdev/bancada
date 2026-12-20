// Motor puro do simulador de terminal (Prompt do Windows e Linux bash).
// Sem acesso ao DOM, para rodar tanto no navegador quanto nos testes em Node.

function arq(conteudo, perms = '-rw-r--r--', mtime = 'dez 17 09:30') {
  return { tipo: 'arq', conteudo, perms, dono: 'aluno', mtime };
}

function dir(filhos = {}, perms = 'drwxr-xr-x', mtime = 'dez 17 09:30') {
  return { tipo: 'dir', filhos, perms, dono: 'aluno', mtime };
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

function criarFsBash() {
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
      'os-release': arq('PRETTY_NAME="Linux Mint 22"\nNAME="Linux Mint"\nVERSION_ID="22"\nVERSION="22 (Wilma)"\n'),
    }),
    var: dir({
      log: dir({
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
  return {
    tipo: ehBash ? 'bash' : 'cmd',
    fs: ehBash ? criarFsBash() : criarFsCmd(),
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

function parsearLinha(linha) {
  const tokens = [];
  let atual = '';
  let aspa = null;
  let teveToken = false;

  const empurrar = () => {
    if (teveToken || atual.length > 0) {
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
  const limpos = [];
  for (let i = 0; i < tokens.length; i++) {
    if ((tokens[i] === '>' || tokens[i] === '>>') && i + 1 < tokens.length) {
      redir = { modo: tokens[i], destino: tokens[i + 1] };
      i++;
    } else {
      limpos.push(tokens[i]);
    }
  }
  return { tokens: limpos, redir };
}

function aplicarRedirecionamento(tipo, estado, redir, texto) {
  if (!redir) return { ok: true, saida: texto };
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
  const conteudoNovo = texto.endsWith('\n') ? texto : texto + '\n';
  if (redir.modo === '>>' && existente) {
    existente.conteudo += conteudoNovo;
  } else {
    pai.filhos[existenteKey || nome] = arq(conteudoNovo);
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

function resolverHost(estado, alvo) {
  const chave = alvo.toLowerCase();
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
  grep          Busca um texto dentro de um arquivo (-i ignora maiúsculas)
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
  chmod         Altera permissões de arquivo (chmod +x arq, chmod 644 arq)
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
  ss: 'ss -tuln\nMostra quais portas TCP (-t) e UDP (-u) estão escutando (-l) em formato numérico (-n).',
  systemctl: 'systemctl <ação> <serviço>\nControla serviços em segundo plano no Linux.\n  systemctl status ssh\n  sudo systemctl start nginx\n  sudo systemctl restart NetworkManager',
  curl: 'curl [-I] <url>\nFaz requisições HTTP direto pelo terminal. Com -I mostra só os cabeçalhos de resposta.',
  find: 'find [caminho] [-name padrao]\nProcura arquivos e pastas descendo pelas subpastas.\nExemplo: find . -name "*.txt"',
  df: 'df -h\nMostra quanto espaço está usado e livre em cada partição de disco.',
  free: 'free -h\nMostra o total, uso e memória RAM disponível.',
  ps: 'ps aux\nLista os processos rodando na máquina com usuário, PID, CPU e memória.',
};

function fmtTamanhoHumano(bytes) {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}K`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}M`;
}

function aplicarChmod(permsAtual, modo) {
  const tipoPrefix = permsAtual[0] || '-';
  if (/^[0-7]{3}$/.test(modo)) {
    const mapa = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
    return tipoPrefix + mapa[+modo[0]] + mapa[+modo[1]] + mapa[+modo[2]];
  }
  const m = /^([ugoa]*)([+-=])([rwx]+)$/.exec(modo);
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

function executarApt(estado, args, comSudo) {
  const sub = args[0];
  const semFlags = args.slice(1).filter(a => !a.startsWith('-'));
  if (!sub) {
    return { saida: 'Uso: sudo apt update | upgrade | install <pacote> | remove <pacote> | search <termo>', ok: false };
  }
  if (sub === 'search') {
    const termo = (semFlags[0] || '').toLowerCase();
    const catalogo = [
      ['htop', 'monitor interativo de processos no terminal'],
      ['nmap', 'scanner de rede e portas'],
      ['tree', 'exibe pastas em formato de arvore'],
      ['nginx', 'servidor web e proxy reverso'],
      ['tmux', 'multiplexador de terminais'],
      ['curl', 'ferramenta de linha de comando para transferencias HTTP'],
      ['git', 'sistema de controle de versao'],
      ['vim', 'editor de texto no terminal'],
      ['net-tools', 'utilitarios classicos de rede (ifconfig, netstat)'],
    ];
    const achados = catalogo.filter(([n, d]) => !termo || n.includes(termo) || d.includes(termo));
    return {
      saida: achados.length
        ? achados.map(([n, d]) => `${n}/wilma 2026 amd64\n  ${d}`).join('\n')
        : 'Nenhum pacote encontrado.',
      ok: true,
    };
  }
  if (!comSudo) {
    return {
      saida: 'E: Não foi possível abrir o arquivo de trava /var/lib/apt/lists/lock - open (13: Permissão negada)\nDica: rode o comando com sudo na frente.',
      ok: false,
    };
  }
  if (sub === 'update') {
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
  if (sub === 'upgrade') {
    return {
      saida: [
        'Lendo listas de pacotes... Pronto',
        'Calculando atualização... Pronto',
        'Os seguintes pacotes serão atualizados:',
        '  curl iproute2 openssl',
        '3 atualizados, 0 novos instalados, 0 a remover.',
        'Desempacotando e configurando pacotes... Pronto.',
      ].join('\n'),
      ok: true,
    };
  }
  if (sub === 'install') {
    const pct = semFlags[0];
    if (!pct) return { saida: 'Informe o nome do pacote. Exemplo: sudo apt install htop', ok: false };
    if (estado.pacotes.includes(pct)) {
      return { saida: `${pct} já é a versão mais nova.\n0 atualizados, 0 novos instalados, 0 a remover.`, ok: true };
    }
    estado.pacotes.push(pct);
    return {
      saida: [
        'Lendo listas de pacotes... Pronto',
        'Construindo árvore de dependências... Pronto',
        `Os NOVOS pacotes a seguir serão instalados:\n  ${pct}`,
        `Baixando ${pct}... 100%`,
        `Desempacotando ${pct}...`,
        `Configurando ${pct}... Pronto!`,
      ].join('\n'),
      ok: true,
    };
  }
  if (sub === 'remove') {
    const pct = semFlags[0];
    if (!pct) return { saida: 'Informe o pacote a remover. Exemplo: sudo apt remove htop', ok: false };
    const idx = estado.pacotes.indexOf(pct);
    if (idx < 0) return { saida: `O pacote '${pct}' não está instalado, logo não foi removido.`, ok: false };
    estado.pacotes.splice(idx, 1);
    return { saida: `Removendo ${pct}... Pronto.`, ok: true };
  }
  return { saida: `E: Operação inválida ${sub}`, ok: false };
}

function executarSystemctl(estado, args, comSudo) {
  const acao = args[0];
  const nome = args[1];
  if (!acao || !nome) {
    return { saida: 'Uso: sudo systemctl status|start|stop|restart <ssh|nginx|NetworkManager>', ok: false };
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
        `     Loaded: loaded (/lib/systemd/system/${nome}.service; enabled)`,
        `     Active: ${st} since Thu 2026-12-17 08:01:15 -03`,
        srv.ativo ? `   Main PID: ${srv.pid} (${nome})` : '   Main PID: -',
      ].join('\n'),
      ok: true,
    };
  }
  if (!comSudo) {
    return { saida: `Falha ao executar ${acao} em ${nome}.service: Permissão negada. Tente com sudo.`, ok: false };
  }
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

function executarBash(estado, cmd, args, comSudo = false) {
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
    let flagL = false;
    let flagA = false;
    let flagH = false;
    const caminhos = [];
    for (const a of args) {
      if (a === '--all') flagA = true;
      else if (a.startsWith('-') && a.length > 1) {
        if (a.includes('l')) flagL = true;
        if (a.includes('a')) flagA = true;
        if (a.includes('h')) flagH = true;
      } else {
        caminhos.push(a);
      }
    }
    const alvo = caminhos[0] || '.';
    const { no, partesReais } = resolverNo('bash', estado, alvo);
    if (!no) return { saida: `ls: não foi possível acessar '${alvo}': Arquivo ou diretório inexistente`, comando: cmd, args, ok: false };
    if (no.tipo === 'arq') {
      const nome = partesReais[partesReais.length - 1];
      if (!flagL) return { saida: nome, comando: cmd, args, ok: true };
      const tam = flagH ? fmtTamanhoHumano(no.conteudo.length) : String(no.conteudo.length);
      return { saida: `${no.perms} 1 ${no.dono} ${no.dono} ${tam.padStart(5)} ${no.mtime} ${nome}`, comando: cmd, args, ok: true };
    }
    let entradas = Object.entries(no.filhos);
    if (!flagA) entradas = entradas.filter(([n]) => !n.startsWith('.'));
    entradas.sort(([a], [b]) => a.localeCompare(b));
    if (flagA) {
      entradas = [
        ['.', { tipo: 'dir', perms: no.perms, dono: no.dono, mtime: no.mtime, conteudo: '' }],
        ['..', { tipo: 'dir', perms: 'drwxr-xr-x', dono: no.dono, mtime: no.mtime, conteudo: '' }],
        ...entradas,
      ];
    }
    if (!flagL) {
      return {
        saida: entradas.map(([n, item]) => (item.tipo === 'dir' && n !== '.' && n !== '..' ? `${n}/` : n)).join('  '),
        comando: cmd, args, ok: true,
      };
    }
    const linhas = [`total ${entradas.length * 4}`];
    for (const [n, item] of entradas) {
      const bytes = item.tipo === 'dir' ? 4096 : item.conteudo.length;
      const tam = flagH ? fmtTamanhoHumano(bytes) : String(bytes);
      linhas.push(`${item.perms} 1 ${item.dono} ${item.dono} ${tam.padStart(5)} ${item.mtime} ${n}`);
    }
    return { saida: linhas.join('\n'), comando: cmd, args, ok: true };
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
          if (!atual.filhos[p]) atual.filhos[p] = dir({});
          else if (atual.filhos[p].tipo !== 'dir') {
            return { saida: `mkdir: não foi possível criar o diretório '${alvo}': Arquivo existe`, comando: cmd, args, ok: false };
          }
          atual = atual.filhos[p];
        }
      } else {
        const { pai, nome } = resolverPai('bash', estado, alvo);
        if (!pai || !nome) return { saida: `mkdir: não foi possível criar o diretório '${alvo}': Arquivo ou diretório inexistente`, comando: cmd, args, ok: false };
        if (pai.filhos[nome]) return { saida: `mkdir: não foi possível criar o diretório '${alvo}': Arquivo existe`, comando: cmd, args, ok: false };
        pai.filhos[nome] = dir({});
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
      if (!pai.filhos[nome]) pai.filhos[nome] = arq('');
      else pai.filhos[nome].mtime = 'dez 17 09:35';
    }
    return { saida: '', comando: cmd, args, ok: true };
  }

  if (cmd === 'cat') {
    if (!args.length) return { saida: 'cat: informe o nome de um arquivo. Exemplo: cat Documentos/relatorio.txt', comando: cmd, args, ok: false };
    const partes = [];
    for (const alvo of args) {
      const { no } = resolverNo('bash', estado, alvo);
      if (!no) return { saida: `cat: ${alvo}: Arquivo ou diretório inexistente`, comando: cmd, args, ok: false };
      if (no.tipo === 'dir') return { saida: `cat: ${alvo}: É um diretório`, comando: cmd, args, ok: false };
      partes.push(no.conteudo.replace(/\n$/, ''));
    }
    return { saida: partes.join('\n'), comando: cmd, args, ok: true };
  }

  if (cmd === 'head' || cmd === 'tail') {
    let n = 10;
    const alvos = [];
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-n' && args[i + 1]) { n = Math.max(1, parseInt(args[i + 1], 10) || 10); i++; }
      else if (/^-\d+$/.test(args[i])) { n = Math.max(1, parseInt(args[i].slice(1), 10)); }
      else alvos.push(args[i]);
    }
    if (!alvos.length) return { saida: `${cmd}: informe um arquivo. Exemplo: ${cmd} -n 5 /var/log/syslog`, comando: cmd, args, ok: false };
    const { no } = resolverNo('bash', estado, alvos[0]);
    if (!no || no.tipo !== 'arq') return { saida: `${cmd}: não foi possível abrir '${alvos[0]}' para leitura`, comando: cmd, args, ok: false };
    const linhas = no.conteudo.replace(/\n$/, '').split('\n');
    const recorte = cmd === 'head' ? linhas.slice(0, n) : linhas.slice(-n);
    return { saida: recorte.join('\n'), comando: cmd, args, ok: true };
  }

  if (cmd === 'grep') {
    let ignorarCase = false;
    let numerar = false;
    const pos = [];
    for (const a of args) {
      if (a.startsWith('-') && a.length > 1) {
        if (a.includes('i')) ignorarCase = true;
        if (a.includes('n')) numerar = true;
      } else {
        pos.push(a);
      }
    }
    if (pos.length < 2) {
      return { saida: 'Uso: grep [-i] [-n] <padrao> <arquivo>\nExemplo: grep -i erro Documentos/relatorio.txt', comando: cmd, args, ok: false };
    }
    const [padrao, arquivo] = pos;
    const { no } = resolverNo('bash', estado, arquivo);
    if (!no || no.tipo !== 'arq') return { saida: `grep: ${arquivo}: Arquivo ou diretório inexistente`, comando: cmd, args, ok: false };
    const busca = ignorarCase ? padrao.toLowerCase() : padrao;
    const achadas = [];
    no.conteudo.replace(/\n$/, '').split('\n').forEach((linha, idx) => {
      const comp = ignorarCase ? linha.toLowerCase() : linha;
      if (comp.includes(busca)) achadas.push(numerar ? `${idx + 1}:${linha}` : linha);
    });
    return { saida: achadas.join('\n'), comando: cmd, args, ok: true };
  }

  if (cmd === 'cp') {
    const rec = args.some(a => a === '-r' || a === '-R' || a === '-rf');
    const pos = args.filter(a => !a.startsWith('-'));
    if (pos.length < 2) return { saida: 'cp: falta o destino', comando: cmd, args, ok: false };
    const orig = resolverNo('bash', estado, pos[0]);
    if (!orig.no) return { saida: `cp: não foi possível obter estado de '${pos[0]}': Arquivo ou diretório inexistente`, comando: cmd, args, ok: false };
    if (orig.no.tipo === 'dir' && !rec) return { saida: `cp: -r não especificado; omitindo diretório '${pos[0]}'`, comando: cmd, args, ok: false };
    const destExist = resolverNo('bash', estado, pos[1]);
    if (destExist.no && destExist.no.tipo === 'dir') {
      const nomeOrig = orig.partesReais[orig.partesReais.length - 1];
      destExist.no.filhos[nomeOrig] = clonarNo(orig.no);
    } else {
      const { pai, nome } = resolverPai('bash', estado, pos[1]);
      if (!pai || !nome) return { saida: `cp: não foi possível criar '${pos[1]}': Arquivo ou diretório inexistente`, comando: cmd, args, ok: false };
      pai.filhos[nome] = clonarNo(orig.no);
    }
    return { saida: '', comando: cmd, args, ok: true };
  }

  if (cmd === 'mv') {
    const pos = args.filter(a => !a.startsWith('-'));
    if (pos.length < 2) return { saida: 'mv: falta o destino', comando: cmd, args, ok: false };
    const { pai: paiOrig, nome: nomeOrig } = resolverPai('bash', estado, pos[0]);
    if (!paiOrig || !paiOrig.filhos[nomeOrig]) {
      return { saida: `mv: não foi possível obter estado de '${pos[0]}': Arquivo ou diretório inexistente`, comando: cmd, args, ok: false };
    }
    const item = paiOrig.filhos[nomeOrig];
    const destExist = resolverNo('bash', estado, pos[1]);
    if (destExist.no && destExist.no.tipo === 'dir') {
      destExist.no.filhos[nomeOrig] = item;
    } else {
      const { pai: paiDest, nome: nomeDest } = resolverPai('bash', estado, pos[1]);
      if (!paiDest || !nomeDest) return { saida: `mv: não foi possível mover para '${pos[1]}': Arquivo ou diretório inexistente`, comando: cmd, args, ok: false };
      paiDest.filhos[nomeDest] = item;
    }
    delete paiOrig.filhos[nomeOrig];
    return { saida: '', comando: cmd, args, ok: true };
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
      delete pai.filhos[nome];
    }
    return { saida: '', comando: cmd, args, ok: true };
  }

  if (cmd === 'find') {
    let inicio = '.';
    let padrao = null;
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-name' && args[i + 1]) { padrao = args[i + 1]; i++; }
      else if (!args[i].startsWith('-')) { inicio = args[i]; }
    }
    const { no } = resolverNo('bash', estado, inicio);
    if (!no) return { saida: `find: '${inicio}': Arquivo ou diretório inexistente`, comando: cmd, args, ok: false };
    const rx = padrao ? globParaRegex(padrao) : null;
    const base = inicio.endsWith('/') && inicio.length > 1 ? inicio.slice(0, -1) : inicio;
    const achados = buscarFind(no, base, rx, []);
    return { saida: achados.join('\n'), comando: cmd, args, ok: true };
  }

  if (cmd === 'chmod') {
    if (args.length < 2) return { saida: 'Uso: chmod <modo> <arquivo>\nExemplos: chmod +x script.sh  |  chmod 644 notas.txt', comando: cmd, args, ok: false };
    const [modo, alvo] = args;
    const { no } = resolverNo('bash', estado, alvo);
    if (!no) return { saida: `chmod: não foi possível acessar '${alvo}': Arquivo ou diretório inexistente`, comando: cmd, args, ok: false };
    const nova = aplicarChmod(no.perms, modo);
    if (!nova) return { saida: `chmod: modo inválido: '${modo}'`, comando: cmd, args, ok: false };
    no.perms = nova;
    return { saida: '', comando: cmd, args, ok: true };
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

  if (cmd === 'df') {
    return {
      saida: [
        'Sist. Arq.      Tam. Usado Disp. Uso% Montado em',
        '/dev/nvme0n1p2  238G   42G  184G  19% /',
        'tmpfs           7,8G  1,6M  7,8G   1% /run',
        '/dev/nvme0n1p1  511M   12M  500M   3% /boot/efi',
      ].join('\n'),
      comando: cmd, args, ok: true,
    };
  }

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
    return executarBash(estado, 'cat', args, comSudo);
  }

  if (cmd === 'systemctl') {
    const r = executarSystemctl(estado, args, comSudo);
    return { saida: r.saida, comando: cmd, args, ok: r.ok };
  }

  if (cmd === 'sudo') {
    if (!args.length) {
      return { saida: 'Uso: sudo <comando>\nExemplos: sudo apt update | sudo apt install htop | sudo systemctl status ssh', comando: cmd, args, ok: false };
    }
    const subCmd = args[0];
    const subArgs = args.slice(1);
    const res = executarBash(estado, subCmd, subArgs, true);
    return { ...res, comando: 'sudo', args };
  }

  if (cmd === 'ip') {
    const sub = args[0];
    const r = estado.rede;
    if (sub === 'a' || sub === 'addr' || sub === 'address') {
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

function aplicarPipeBash(saidaAnterior, segmento) {
  const { tokens } = parsearLinha(segmento);
  if (!tokens.length) return saidaAnterior;
  const cmd = tokens[0];
  const args = tokens.slice(1);
  let linhas = String(saidaAnterior || '').split('\n');
  if (cmd === 'grep') {
    const icase = args.includes('-i');
    const termo = args.find(a => !a.startsWith('-')) || '';
    linhas = linhas.filter(l => (icase ? l.toLowerCase().includes(termo.toLowerCase()) : l.includes(termo)));
    return linhas.join('\n');
  }
  if (cmd === 'tail' || cmd === 'head') {
    const nIdx = args.indexOf('-n');
    const n = nIdx >= 0 ? Math.max(1, Number(args[nIdx + 1]) || 5) : 5;
    return (cmd === 'head' ? linhas.slice(0, n) : linhas.slice(-n)).join('\n');
  }
  if (cmd === 'wc') {
    const count = linhas.filter(l => l.length > 0).length;
    return `${count}`;
  }
  return saidaAnterior;
}

export function executar(tipo, estado, linha) {
  const texto = String(linha || '').trim();
  if (!texto) return { saida: '', comando: '', args: [], ok: true };

  estado.historico.push(texto);
  if (tipo === 'ps') {
    return executarPowerShell(estado, texto);
  }
  if (tipo === 'bash' && texto.includes('|')) {
    const segmentos = texto.split('|').map(s => s.trim()).filter(Boolean);
    const { tokens } = parsearLinha(segmentos[0]);
    if (!tokens.length) return { saida: '', comando: '', args: [], ok: true };
    const primeiro = executarBash(estado, tokens[0], tokens.slice(1));
    if (!primeiro.ok) return primeiro;
    let saida = primeiro.saida;
    for (let i = 1; i < segmentos.length; i++) {
      saida = aplicarPipeBash(saida, segmentos[i]);
    }
    return { ...primeiro, saida };
  }

  const { tokens, redir } = parsearLinha(texto);
  if (!tokens.length) return { saida: '', comando: '', args: [], ok: true };

  const cmdOriginal = tokens[0];
  const args = tokens.slice(1);
  const res = tipo === 'bash'
    ? executarBash(estado, cmdOriginal, args)
    : executarCmd(estado, cmdOriginal, args);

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
  'ls', 'cd', 'pwd', 'mkdir', 'touch', 'cat', 'head', 'tail', 'grep', 'echo', 'cp', 'mv', 'rm', 'clear', 'find',
  'whoami', 'hostname', 'uname', 'lsb_release', 'neofetch', 'df', 'free', 'ps', 'top', 'chmod', 'sudo', 'apt',
  'systemctl', 'history', 'help', 'man',
  'ip', 'ping', 'traceroute', 'nslookup', 'dig', 'ss', 'curl',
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
    return ['update', 'upgrade', 'install', 'remove', 'search']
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

function existePastaLabComArquivo(no) {
  if (!no || no.tipo !== 'dir') return false;
  for (const [nome, filho] of Object.entries(no.filhos)) {
    if (filho.tipo === 'dir') {
      if (nome.toLowerCase() === 'lab' && Object.values(filho.filhos).some(x => x.tipo === 'arq')) return true;
      if (existePastaLabComArquivo(filho)) return true;
    }
  }
  return false;
}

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
  'linux-basico': {
    titulo: 'Missões no terminal do Linux',
    tipo: 'bash',
    missoes: [
      {
        id: 'lnx-pwd',
        titulo: 'Veja em qual pasta você está',
        dica: 'pwd',
        explicacao: 'Imprime o caminho completo desde a raiz /.',
        verificar: (comando, args, estado, res) => comando === 'pwd' && res.ok,
      },
      {
        id: 'lnx-ls-a',
        titulo: 'Liste todos os arquivos, inclusive os ocultos',
        dica: 'ls -la',
        explicacao: 'A opção -a revela arquivos que começam com ponto, como .bashrc e .oculto.',
        verificar: (comando, args, estado, res) => res.ok && (comando === 'll' || (comando === 'ls' && args.some(a => /^-[a-zA-Z]*a[a-zA-Z]*$/.test(a) || a === '--all'))),
      },
      {
        id: 'lnx-cat',
        titulo: 'Entre em Documentos e leia o arquivo relatorio.txt',
        dica: 'cd Documentos  e depois  cat relatorio.txt',
        explicacao: 'Navegue até Documentos com cd e exiba o texto com cat.',
        verificar: (comando, args, estado, res) => res.ok && ['cat', 'head', 'tail', 'less', 'more'].includes(comando) && args.some(a => a.toLowerCase().endsWith('relatorio.txt')),
      },
      {
        id: 'lnx-lab',
        titulo: 'Crie a pasta lab e um arquivo dentro dela',
        dica: 'mkdir lab  e depois  touch lab/teste.txt',
        explicacao: 'Use mkdir lab e depois crie qualquer arquivo dentro com touch.',
        verificar: (comando, args, estado, res) => res.ok && existePastaLabComArquivo(estado.fs),
      },
      {
        id: 'lnx-ip',
        titulo: 'Veja o IP da placa de rede',
        dica: 'ip a',
        explicacao: 'Mostra as interfaces, o endereço MAC e o IPv4 da máquina.',
        verificar: (comando, args, estado, res) => res.ok && (comando === 'ifconfig' || (comando === 'ip' && args.some(a => ['a', 'addr', 'address'].includes(a))) || (comando === 'hostname' && args.includes('-I'))),
      },
      {
        id: 'lnx-ping',
        titulo: 'Teste a conexão de rede com ping',
        dica: 'ping -c 4 192.168.0.1',
        explicacao: 'Use -c para limitar quantos pacotes enviar.',
        verificar: (comando, args, estado, res) => comando === 'ping' && res.ok,
      },
      {
        id: 'lnx-apt',
        titulo: 'Atualize a lista de pacotes com apt',
        dica: 'sudo apt update',
        explicacao: 'Atualizar os repositórios exige permissão de administrador com sudo.',
        verificar: (comando, args, estado, res) => res.ok && estado.aptAtualizado === true,
      },
    ],
  },
};
