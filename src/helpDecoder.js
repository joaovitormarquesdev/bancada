import './helpDecoder.css';

const COMANDOS = [
  {
    id: 'ls',
    nome: 'ls',
    resumo: 'Lista arquivos e pastas do lugar onde você está.',
    prompt: 'ls --help',
    usagePrefix: 'Usage:',
    helpIntro: 'List information about the FILEs (the current directory by default).',
    tokens: [
      {
        texto: 'ls',
        tipo: 'cmd',
        rotulo: 'Comando',
        explicacao:
          'É o nome do programa que você quer executar (vem de "list"). Sempre vem primeiro na linha.',
        exemplos: [
          { cmd: 'ls', desc: 'lista os arquivos visíveis da pasta atual' },
          { cmd: 'ls /etc', desc: 'lista o que existe dentro da pasta /etc' },
        ],
      },
      {
        texto: '[OPTION]...',
        tipo: 'opt',
        rotulo: 'Opcional e repetível',
        explicacao:
          'Os colchetes [ ] significam que este pedaço é opcional, e você NUNCA digita os colchetes no terminal. Os três pontos ... dizem que você pode passar várias opções de uma vez (como -l, -a e -h).',
        exemplos: [
          { cmd: 'ls -l', desc: 'usa apenas uma opção (lista detalhada)' },
          { cmd: 'ls -lah', desc: 'junta três opções curtas num bloco só' },
        ],
      },
      {
        texto: '[FILE]...',
        tipo: 'arg',
        rotulo: 'Argumento opcional e repetível',
        explicacao:
          'Também está entre colchetes [ ], então você pode deixar em branco (o ls assume a pasta atual). Os três pontos ... indicam que dá para listar vários arquivos ou pastas num único comando.',
        exemplos: [
          { cmd: 'ls Documentos', desc: 'mostra o conteúdo da pasta Documentos' },
          { cmd: 'ls /etc /var/log', desc: 'lista duas pastas em sequência' },
        ],
      },
    ],
    opcoes: [
      {
        curta: '-a,',
        longa: '--all',
        arg: '',
        manual: 'do not ignore entries starting with .',
        explicacao:
          'Mostra arquivos ocultos. No Linux, qualquer arquivo ou pasta cujo nome começa com ponto (como .bashrc, .env ou .ssh) fica escondido por padrão; o -a revela tudo.',
        exemplos: [
          { cmd: 'ls -a ~', desc: 'mostra arquivos ocultos da sua pasta pessoal' },
          { cmd: 'ls -la', desc: 'combina lista detalhada com arquivos ocultos' },
        ],
      },
      {
        curta: '-l',
        longa: '',
        arg: '',
        manual: 'use a long listing format',
        explicacao:
          'Troca as colunas simples por uma tabela detalhada com permissões, dono, grupo, tamanho em bytes e data da última modificação.',
        exemplos: [
          { cmd: 'ls -l /etc/hosts', desc: 'mostra permissões e tamanho do arquivo hosts' },
        ],
      },
      {
        curta: '-h,',
        longa: '--human-readable',
        arg: '',
        manual: 'with -l and -s, print sizes like 1K 234M 2G etc.',
        explicacao:
          'Deixa os tamanhos fáceis para humanos lerem. Em vez de mostrar 15728640 bytes, o terminal exibe 15M. Funciona junto com -l.',
        exemplos: [
          { cmd: 'ls -lh /var/log', desc: 'lista os logs com tamanhos em KB e MB' },
        ],
      },
      {
        curta: '-S',
        longa: '',
        arg: '',
        manual: 'sort by file size, largest first',
        explicacao:
          'Ordena a lista colocando os maiores arquivos no topo. Muito útil quando o disco está enchendo e você quer achar o culpado rápido.',
        exemplos: [
          { cmd: 'ls -lhS /var/log', desc: 'mostra os maiores arquivos de log primeiro' },
        ],
      },
      {
        curta: '-t',
        longa: '',
        arg: '',
        manual: 'sort by time, newest first',
        explicacao:
          'Ordena pela data de modificação, trazendo os arquivos alterados mais recentemente para o topo da lista.',
        exemplos: [
          { cmd: 'ls -lt /var/log', desc: 'mostra quais logs acabaram de ser atualizados' },
        ],
      },
    ],
    montador: {
      chips: [
        { id: 'l', label: '-l', descCurta: 'lista detalhada', padrao: true },
        { id: 'a', label: '-a', descCurta: 'arquivos ocultos', padrao: false },
        { id: 'h', label: '-h', descCurta: 'tamanhos em KB/MB', padrao: true },
        { id: 'S', label: '-S', descCurta: 'maior primeiro', padrao: false },
      ],
      montar(ativos) {
        const letras = ['l', 'a', 'h', 'S'].filter((id) => ativos.has(id)).join('');
        const partes = [{ texto: 'ls' }];
        if (letras) partes.push({ texto: `-${letras}`, destaque: true });
        partes.push({ texto: '/var/log' });

        if (!letras) {
          return {
            partes,
            traducao:
              'Lista apenas os nomes dos arquivos visíveis dentro de /var/log, sem tamanho nem permissões.',
          };
        }
        const pedacos = [];
        if (ativos.has('l')) pedacos.push('em formato detalhado (permissões, dono, tamanho e data)');
        if (ativos.has('a')) pedacos.push('incluindo arquivos ocultos começando com ponto');
        if (ativos.has('h')) {
          pedacos.push(
            ativos.has('l')
              ? 'com tamanhos legíveis (KB, MB, GB)'
              : 'com tamanhos legíveis (adicione -l para exibir os tamanhos na lista)',
          );
        }
        if (ativos.has('S')) pedacos.push('ordenados do maior arquivo para o menor');
        return {
          partes,
          traducao: `Lista o conteúdo de /var/log ${pedacos.join(', ')}.`,
        };
      },
    },
  },
  {
    id: 'cp',
    nome: 'cp',
    resumo: 'Copia arquivos ou pastas de um lugar para outro.',
    prompt: 'cp --help',
    usagePrefix: 'Usage:',
    helpIntro: 'Copy SOURCE to DEST, or multiple SOURCE(s) to DIRECTORY.',
    tokens: [
      {
        texto: 'cp',
        tipo: 'cmd',
        rotulo: 'Comando',
        explicacao:
          'Vem de "copy". Serve para duplicar arquivos ou pastas inteiras mantendo o original intacto.',
        exemplos: [
          { cmd: 'cp nota.txt nota_copia.txt', desc: 'cria uma cópia do arquivo na mesma pasta' },
        ],
      },
      {
        texto: '[OPTION]...',
        tipo: 'opt',
        rotulo: 'Opcional e repetível',
        explicacao:
          'Flags opcionais para mudar o jeito da cópia. Por exemplo, -r para copiar pastas inteiras, -i para pedir confirmação antes de sobrescrever e -v para mostrar cada arquivo copiado.',
        exemplos: [
          { cmd: 'cp -r pasta/ backup/', desc: 'copia a pasta inteira e tudo dentro dela' },
          { cmd: 'cp -iv relatorio.txt backup/', desc: 'pede confirmação e imprime o resultado' },
        ],
      },
      {
        texto: 'SOURCE...',
        tipo: 'req',
        rotulo: 'Obrigatório e repetível',
        explicacao:
          'Não tem colchetes e está em MAIÚSCULAS: é obrigatório informar o que você quer copiar. Os três pontos ... avisam que você pode listar vários arquivos de origem antes do destino.',
        exemplos: [
          { cmd: 'cp foto1.jpg backup/', desc: 'uma única origem' },
          { cmd: 'cp foto1.jpg foto2.jpg backup/', desc: 'duas origens copiadas de uma vez para backup/' },
        ],
      },
      {
        texto: 'DIRECTORY',
        tipo: 'req',
        rotulo: 'Obrigatório',
        explicacao:
          'Sem colchetes e sem reticências: você precisa informar um único destino no final da linha (pode ser uma pasta existente ou um novo nome de arquivo).',
        exemplos: [
          { cmd: 'cp /etc/hosts ~/backup/', desc: 'copia o arquivo hosts para a pasta backup' },
        ],
      },
    ],
    opcoes: [
      {
        curta: '-r,',
        longa: '--recursive',
        arg: '',
        manual: 'copy directories recursively',
        explicacao:
          'Copia pastas inteiras com todas as subpastas e arquivos lá dentro. Sem -r, o cp recusa copiar diretórios e exibe erro.',
        exemplos: [
          { cmd: 'cp -r projetos/ backup/', desc: 'duplica a pasta projetos/ dentro de backup/' },
        ],
      },
      {
        curta: '-i,',
        longa: '--interactive',
        arg: '',
        manual: 'prompt before overwrite',
        explicacao:
          'Modo seguro: se já existir um arquivo com o mesmo nome no destino, o cp pausa e pergunta se você realmente quer sobrescrever.',
        exemplos: [
          { cmd: 'cp -i config.conf /etc/app/', desc: 'evita substituir a configuração sem querer' },
        ],
      },
      {
        curta: '-v,',
        longa: '--verbose',
        arg: '',
        manual: 'explain what is being done',
        explicacao:
          'Imprime na tela cada arquivo à medida que ele é copiado. Ótimo para confirmar que a cópia realmente aconteceu.',
        exemplos: [
          { cmd: 'cp -rv projetos/ backup/', desc: 'mostra o caminho de cada item copiado' },
        ],
      },
      {
        curta: '-p',
        longa: '',
        arg: '',
        manual: 'preserve mode, ownership, timestamps',
        explicacao:
          'Mantém as permissões originais e a data de modificação dos arquivos copiados, muito importante em backups de servidor.',
        exemplos: [
          { cmd: 'cp -rp /etc/nginx ~/backup-nginx', desc: 'faz backup preservando permissões e datas' },
        ],
      },
    ],
    montador: {
      chips: [
        { id: 'r', label: '-r', descCurta: 'copiar pasta inteira', padrao: true },
        { id: 'i', label: '-i', descCurta: 'confirmar sobrescrita', padrao: false },
        { id: 'v', label: '-v', descCurta: 'mostrar cada arquivo', padrao: true },
        { id: 'p', label: '-p', descCurta: 'preservar datas/permissões', padrao: false },
      ],
      montar(ativos) {
        const letras = ['r', 'i', 'v', 'p'].filter((id) => ativos.has(id)).join('');
        const origem = ativos.has('r') ? 'projetos/' : 'relatorio.txt';
        const partes = [{ texto: 'cp' }];
        if (letras) partes.push({ texto: `-${letras}`, destaque: true });
        partes.push({ texto: origem });
        partes.push({ texto: 'backup/' });

        const extras = [];
        if (ativos.has('i')) extras.push('perguntando antes de sobrescrever arquivos existentes');
        if (ativos.has('v')) extras.push('mostrando cada item copiado na tela');
        if (ativos.has('p')) extras.push('preservando permissões e datas originais');

        if (ativos.has('r')) {
          return {
            partes,
            traducao:
              extras.length > 0
                ? `Copia a pasta projetos/ inteira (com subpastas) para backup/, ${extras.join(', ')}.`
                : 'Copia a pasta projetos/ inteira (com subpastas) para backup/ em silêncio.',
          };
        }
        return {
          partes,
          traducao:
            extras.length > 0
              ? `Copia o arquivo relatorio.txt para backup/, ${extras.join(', ')}.`
              : 'Copia o arquivo relatorio.txt para backup/ em silêncio (sobrescreve sem perguntar se já existir).',
        };
      },
    },
  },
  {
    id: 'grep',
    nome: 'grep',
    resumo: 'Filtra e encontra palavras dentro de arquivos de texto e logs.',
    prompt: 'grep --help',
    usagePrefix: 'Usage:',
    helpIntro: 'Search for PATTERNS in each FILE.',
    tokens: [
      {
        texto: 'grep',
        tipo: 'cmd',
        rotulo: 'Comando',
        explicacao:
          'Ferramenta clássica de busca em texto. Você entrega uma palavra (ou padrão) e o grep devolve apenas as linhas que contêm aquilo.',
        exemplos: [
          { cmd: 'grep "erro" /var/log/syslog', desc: 'mostra só as linhas com a palavra erro' },
        ],
      },
      {
        texto: '[OPTION]...',
        tipo: 'opt',
        rotulo: 'Opcional e repetível',
        explicacao:
          'Os colchetes [ ] indicam que você não é obrigado a passar opções, e os três pontos ... deixam combinar várias de uma vez (como -i, -n e -r).',
        exemplos: [
          { cmd: 'grep -i "erro" syslog', desc: 'busca ignorando maiúsculas e minúsculas' },
          { cmd: 'grep -rn "dns" /etc/', desc: 'busca em toda a pasta /etc mostrando números de linha' },
        ],
      },
      {
        texto: 'PATTERNS',
        tipo: 'req',
        rotulo: 'Obrigatório',
        explicacao:
          'Sem colchetes e em MAIÚSCULAS: é o texto que você quer procurar, obrigatório em toda busca. Se tiver espaço no meio, coloque entre aspas (como "link down").',
        exemplos: [
          { cmd: 'grep "failed" auth.log', desc: 'procura a palavra failed' },
          { cmd: 'grep "link down" syslog', desc: 'usa aspas porque o texto tem espaço' },
        ],
      },
      {
        texto: '[FILE]...',
        tipo: 'arg',
        rotulo: 'Argumento opcional e repetível',
        explicacao:
          'É opcional porque o grep também pode receber texto vindo de outro comando através do pipe |. E os três pontos ... permitem pesquisar em vários arquivos ao mesmo tempo.',
        exemplos: [
          { cmd: 'grep -i "erro" syslog auth.log', desc: 'procura nos dois logs de uma vez' },
          { cmd: 'ls --help | grep -i size', desc: 'sem arquivo: filtra direto a saída do ls --help' },
        ],
      },
    ],
    opcoes: [
      {
        curta: '-i,',
        longa: '--ignore-case',
        arg: '',
        manual: 'ignore case distinctions in patterns and data',
        explicacao:
          'Ignora a diferença entre maiúsculas e minúsculas. Procurar "erro" encontra "erro", "Erro" e "ERRO".',
        exemplos: [
          { cmd: 'grep -i "error" /var/log/syslog', desc: 'acha Error, ERROR e error sem perder nada' },
        ],
      },
      {
        curta: '-n,',
        longa: '--line-number',
        arg: '',
        manual: 'print line number with output lines',
        explicacao:
          'Coloca o número da linha na frente de cada resultado encontrado, facilitando abrir o arquivo direto naquele ponto.',
        exemplos: [
          { cmd: 'grep -n "listen" /etc/nginx/nginx.conf', desc: 'mostra em qual linha a porta está configurada' },
        ],
      },
      {
        curta: '-r,',
        longa: '--recursive',
        arg: '',
        manual: 'read all files under each directory, recursively',
        explicacao:
          'Entra em todas as subpastas e pesquisa dentro de cada arquivo automaticamente. Essencial para investigar /etc ou projetos de código.',
        exemplos: [
          { cmd: 'grep -rn "timeout" /var/log/', desc: 'vasculha todos os logs de uma vez' },
        ],
      },
      {
        curta: '-v,',
        longa: '--invert-match',
        arg: '',
        manual: 'select non-matching lines',
        explicacao:
          'Inverte a busca: mostra todas as linhas que NÃO contêm o texto informado. Ótimo para esconder comentários (#) de arquivos de configuração.',
        exemplos: [
          { cmd: 'grep -v "^#" /etc/ssh/sshd_config', desc: 'mostra só as linhas ativas sem comentários' },
        ],
      },
      {
        curta: '-m,',
        longa: '--max-count',
        arg: '=NUM',
        manual: 'stop after NUM selected lines',
        explicacao:
          'Para a busca assim que achar a quantidade de linhas informada em NUM. Evita inundar a tela em arquivos gigantes.',
        exemplos: [
          { cmd: 'grep -m 5 -i "erro" /var/log/syslog', desc: 'exibe apenas as 5 primeiras ocorrências' },
        ],
      },
    ],
    montador: {
      chips: [
        { id: 'i', label: '-i', descCurta: 'ignorar maiúsculas', padrao: true },
        { id: 'n', label: '-n', descCurta: 'número da linha', padrao: true },
        { id: 'r', label: '-r', descCurta: 'pasta inteira', padrao: false },
        { id: 'v', label: '-v', descCurta: 'inverter busca', padrao: false },
      ],
      montar(ativos) {
        const letras = ['i', 'n', 'r', 'v'].filter((id) => ativos.has(id)).join('');
        const alvo = ativos.has('r') ? '/var/log/' : '/var/log/syslog';
        const partes = [{ texto: 'grep' }];
        if (letras) partes.push({ texto: `-${letras}`, destaque: true });
        partes.push({ texto: '"erro"' });
        partes.push({ texto: alvo });

        const modo = ativos.has('v') ? 'linhas que NÃO contêm "erro"' : 'linhas que contêm "erro"';
        const onde = ativos.has('r')
          ? 'em todos os arquivos dentro de /var/log/'
          : 'no arquivo /var/log/syslog';
        const detalhes = [];
        if (ativos.has('i')) detalhes.push('ignorando maiúsculas e minúsculas');
        if (ativos.has('n')) detalhes.push('mostrando o número de cada linha');

        return {
          partes,
          traducao:
            detalhes.length > 0
              ? `Procura ${modo} ${onde}, ${detalhes.join(' e ')}.`
              : `Procura ${modo} ${onde} (diferenciando maiúsculas e minúsculas).`,
        };
      },
    },
  },
  {
    id: 'tar',
    nome: 'tar',
    resumo: 'Empacota e extrai arquivos compactados (.tar e .tar.gz).',
    prompt: 'tar --help',
    usagePrefix: 'Usage:',
    helpIntro: 'GNU tar saves many files together into a single archive and restores them.',
    tokens: [
      {
        texto: 'tar',
        tipo: 'cmd',
        rotulo: 'Comando',
        explicacao:
          'Programa padrão do Linux para juntar vários arquivos e pastas num pacote único (muito usado em backups e downloads de código).',
        exemplos: [
          { cmd: 'tar -czvf backup.tar.gz pasta/', desc: 'cria um pacote compactado da pasta' },
        ],
      },
      {
        texto: '-c|-x',
        tipo: 'op',
        rotulo: 'Escolha um (OU)',
        explicacao:
          'A barra vertical | significa "ou um ou outro". Você nunca digita a barra: escolhe -c (create, para criar um pacote) OU -x (extract, para extrair um pacote).',
        exemplos: [
          { cmd: 'tar -cf pacote.tar pasta/', desc: 'usa -c para criar o pacote' },
          { cmd: 'tar -xf pacote.tar', desc: 'usa -x para extrair o pacote' },
        ],
      },
      {
        texto: '[-z]',
        tipo: 'opt',
        rotulo: 'Opcional',
        explicacao:
          'Flag opcional que liga a compressão gzip (arquivos que terminam com .tar.gz ou .tgz). Sem o -z, o tar apenas junta os arquivos sem diminuir o tamanho.',
        exemplos: [
          { cmd: 'tar -czf backup.tar.gz pasta/', desc: 'cria e comprime com gzip ao mesmo tempo' },
        ],
      },
      {
        texto: '[-v]',
        tipo: 'opt',
        rotulo: 'Opcional',
        explicacao:
          'Colchetes em volta de uma única flag indicam que ela é opcional. O -v (verbose) faz o tar listar na tela cada arquivo empacotado ou extraído.',
        exemplos: [
          { cmd: 'tar -xvf pacote.tar', desc: 'mostra na tela tudo que está sendo extraído' },
        ],
      },
      {
        texto: '-f ARCHIVE',
        tipo: 'req',
        rotulo: 'Flag com valor obrigatório',
        explicacao:
          'A flag -f (file) exige imediatamente o nome do arquivo .tar ou .tar.gz logo depois dela. Por isso, quando você junta flags (-czvf), o f precisa ficar por último!',
        exemplos: [
          { cmd: 'tar -czvf backup.tar.gz docs/', desc: 'o f fica no fim de -czvf, colado no nome backup.tar.gz' },
        ],
      },
      {
        texto: '[FILE]...',
        tipo: 'arg',
        rotulo: 'Argumento opcional e repetível',
        explicacao:
          'Quando você está criando (-c), informa aqui os arquivos ou pastas que vão entrar no pacote. Quando está extraindo (-x), pode deixar vazio para extrair tudo.',
        exemplos: [
          { cmd: 'tar -czf site.tar.gz index.html css/', desc: 'empacota um arquivo e uma pasta juntos' },
          { cmd: 'tar -xzf site.tar.gz', desc: 'sem alvo no final: extrai o pacote inteiro' },
        ],
      },
    ],
    opcoes: [
      {
        curta: '-c,',
        longa: '--create',
        arg: '',
        manual: 'create a new archive',
        explicacao:
          'Cria um arquivo de pacote novo a partir das pastas ou arquivos informados no final do comando.',
        exemplos: [
          { cmd: 'tar -czf backup.tar.gz pasta/', desc: 'empacota e compacta a pasta' },
        ],
      },
      {
        curta: '-x,',
        longa: '--extract',
        arg: '',
        manual: 'extract files from an archive',
        explicacao:
          'Extrai (desempacota) o conteúdo de um arquivo .tar ou .tar.gz na pasta atual.',
        exemplos: [
          { cmd: 'tar -xzvf backup.tar.gz', desc: 'extrai tudo mostrando os arquivos na tela' },
        ],
      },
      {
        curta: '-z,',
        longa: '--gzip',
        arg: '',
        manual: 'filter the archive through gzip',
        explicacao:
          'Ativa a compressão gzip (usada nos famosos arquivos .tar.gz). Reduz bastante o tamanho do backup.',
        exemplos: [
          { cmd: 'tar -czf logs.tar.gz /var/log/', desc: 'compacta os logs em .tar.gz' },
        ],
      },
      {
        curta: '-v,',
        longa: '--verbose',
        arg: '',
        manual: 'verbosely list files processed',
        explicacao:
          'Lista cada arquivo processado na tela. Ajuda a acompanhar o progresso de pacotes grandes.',
        exemplos: [
          { cmd: 'tar -xvf pacote.tar', desc: 'exibe o nome de cada arquivo extraído' },
        ],
      },
      {
        curta: '-f,',
        longa: '--file',
        arg: '=ARCHIVE',
        manual: 'use archive file or device ARCHIVE',
        explicacao:
          'Define o nome do arquivo .tar ou .tar.gz. Como exige o nome logo depois, sempre deixe o f por último quando juntar flags (ex: -czvf).',
        exemplos: [
          { cmd: 'tar -czvf backup.tar.gz docs/', desc: 'cria o arquivo chamado backup.tar.gz' },
        ],
      },
    ],
    montador: {
      dica: 'Repare que o "f" sempre fica por último no bloco de flags para ficar colado no nome do arquivo.',
      chips: [
        { id: 'x', label: '-x (extrair)', descCurta: 'troca criar por extrair', padrao: false },
        { id: 'z', label: '-z', descCurta: 'compressão gzip (.tar.gz)', padrao: true },
        { id: 'v', label: '-v', descCurta: 'listar arquivos na tela', padrao: true },
      ],
      montar(ativos) {
        const extrair = ativos.has('x');
        const gzip = ativos.has('z');
        const verbose = ativos.has('v');
        const bloco = `${extrair ? 'x' : 'c'}${gzip ? 'z' : ''}${verbose ? 'v' : ''}f`;
        const arquivo = gzip ? 'backup.tar.gz' : 'backup.tar';

        const partes = [
          { texto: 'tar' },
          { texto: `-${bloco}`, destaque: true },
          { texto: arquivo },
        ];
        if (!extrair) partes.push({ texto: 'pasta/' });

        const acao = extrair
          ? `Extrai todo o conteúdo de ${arquivo}`
          : `Empacota pasta/ dentro de ${arquivo}`;
        const extras = [];
        if (gzip) extras.push(extrair ? 'descomprimindo gzip' : 'com compressão gzip');
        if (verbose) extras.push('listando cada arquivo processado na tela');
        else extras.push('em silêncio');

        return {
          partes,
          traducao: `${acao}, ${extras.join(' e ')}.`,
        };
      },
    },
  },
  {
    id: 'ping',
    nome: 'ping',
    resumo: 'Testa se outro computador ou site responde na rede.',
    prompt: 'ping --help',
    usagePrefix: 'Usage:',
    helpIntro: 'Send ICMP ECHO_REQUEST to network hosts.',
    tokens: [
      {
        texto: 'ping',
        tipo: 'cmd',
        rotulo: 'Comando',
        explicacao:
          'Envia pacotes ICMP de teste para um IP ou domínio e mede quanto tempo leva para a resposta voltar (latência em milissegundos).',
        exemplos: [
          { cmd: 'ping -c 4 192.168.0.1', desc: 'testa a conexão até o roteador com 4 pacotes' },
        ],
      },
      {
        texto: '[options]',
        tipo: 'opt',
        rotulo: 'Opcional',
        explicacao:
          'Ajustes opcionais como quantidade de pacotes (-c), intervalo entre disparos (-i) e tempo máximo de espera (-W). Você pode combinar quantos precisar.',
        exemplos: [
          { cmd: 'ping -c 4 8.8.8.8', desc: 'para automaticamente depois de 4 pacotes' },
          { cmd: 'ping -c 3 -W 2 192.168.0.250', desc: 'envia 3 pacotes esperando no máximo 2s cada' },
        ],
      },
      {
        texto: '<destination>',
        tipo: 'req',
        rotulo: 'Obrigatório',
        explicacao:
          'Os sinais < > avisam que você precisa substituir por um destino real (sem digitar < nem >). Pode ser um endereço IP (8.8.8.8) ou um domínio (google.com).',
        exemplos: [
          { cmd: 'ping -c 4 8.8.8.8', desc: 'testa um IP direto (sem depender de DNS)' },
          { cmd: 'ping -c 4 google.com', desc: 'testa um nome de domínio (passa pelo DNS)' },
        ],
      },
    ],
    opcoes: [
      {
        curta: '-c',
        longa: '',
        arg: '<count>',
        manual: 'stop after <count> replies',
        explicacao:
          'Define quantos pacotes enviar. No Linux, sem -c o ping roda para sempre até você apertar Ctrl + C.',
        exemplos: [
          { cmd: 'ping -c 4 192.168.0.1', desc: 'dispara 4 pacotes e fecha com o resumo' },
        ],
      },
      {
        curta: '-i',
        longa: '',
        arg: '<interval>',
        manual: 'seconds between sending each packet',
        explicacao:
          'Altera o intervalo em segundos entre um pacote e outro (o padrão é 1 segundo).',
        exemplos: [
          { cmd: 'ping -c 5 -i 0.5 8.8.8.8', desc: 'envia 1 pacote a cada meio segundo' },
        ],
      },
      {
        curta: '-W',
        longa: '',
        arg: '<timeout>',
        manual: 'time to wait for response',
        explicacao:
          'Tempo máximo (em segundos) que o ping espera por uma resposta antes de considerar aquele pacote perdido.',
        exemplos: [
          { cmd: 'ping -c 3 -W 2 192.168.0.250', desc: 'não trava muito tempo se o host estiver offline' },
        ],
      },
      {
        curta: '-4',
        longa: '',
        arg: '',
        manual: 'use IPv4 only',
        explicacao:
          'Força o teste a usar apenas IPv4, útil quando um domínio resolve para IPv6 mas você quer diagnosticar a rota IPv4.',
        exemplos: [
          { cmd: 'ping -4 -c 4 google.com', desc: 'testa explicitamente o endereço IPv4 do site' },
        ],
      },
    ],
    montador: {
      chips: [
        { id: 'c4', label: '-c 4', descCurta: 'parar após 4 pacotes', padrao: true },
        { id: 'i05', label: '-i 0.5', descCurta: 'intervalo de 0.5s', padrao: false },
        { id: 'W2', label: '-W 2', descCurta: 'limite de 2s', padrao: false },
        { id: 'v4', label: '-4', descCurta: 'forçar IPv4', padrao: false },
      ],
      montar(ativos) {
        const partes = [{ texto: 'ping' }];
        if (ativos.has('v4')) partes.push({ texto: '-4', destaque: true });
        if (ativos.has('c4')) partes.push({ texto: '-c 4', destaque: true });
        if (ativos.has('i05')) partes.push({ texto: '-i 0.5', destaque: true });
        if (ativos.has('W2')) partes.push({ texto: '-W 2', destaque: true });
        partes.push({ texto: '8.8.8.8' });

        const detalhes = [];
        if (ativos.has('c4')) detalhes.push('enviando exatamente 4 pacotes e parando sozinho');
        else detalhes.push('enviando pacotes sem parar até você apertar Ctrl + C');
        if (ativos.has('i05')) detalhes.push('com intervalo de meio segundo entre cada envio');
        if (ativos.has('W2')) detalhes.push('esperando no máximo 2 segundos por resposta');
        if (ativos.has('v4')) detalhes.push('forçando protocolo IPv4');

        return {
          partes,
          traducao: `Testa a conectividade até 8.8.8.8 ${detalhes.join(', ')}.`,
        };
      },
    },
  },
  {
    id: 'ssh',
    nome: 'ssh',
    resumo: 'Conecta com segurança ao terminal de outro servidor Linux pela rede.',
    prompt: 'ssh -?',
    usagePrefix: 'usage:',
    helpIntro: 'OpenSSH remote login client (prints usage when called with -? or no arguments).',
    tokens: [
      {
        texto: 'ssh',
        tipo: 'cmd',
        rotulo: 'Comando',
        explicacao:
          'Cliente OpenSSH: abre uma sessão criptografada de terminal em outra máquina ou servidor na rede.',
        exemplos: [
          { cmd: 'ssh ana@192.168.0.50', desc: 'conecta no servidor como a usuária ana' },
        ],
      },
      {
        texto: '[-p port]',
        tipo: 'opt',
        rotulo: 'Opcional com valor',
        explicacao:
          'Colchetes indicam que é opcional: por padrão o SSH usa a porta 22. Só informe -p quando o servidor escuta em outra porta (como 2222).',
        exemplos: [
          { cmd: 'ssh -p 2222 ana@192.168.0.50', desc: 'conecta usando a porta 2222' },
        ],
      },
      {
        texto: '[-i identity_file]',
        tipo: 'opt',
        rotulo: 'Opcional com valor',
        explicacao:
          'Aponta qual arquivo de chave privada usar para autenticar sem digitar senha (muito comum em servidores na nuvem).',
        exemplos: [
          { cmd: 'ssh -i ~/.ssh/id_ed25519 ana@servidor', desc: 'autentica com a chave privada informada' },
        ],
      },
      {
        texto: 'destination',
        tipo: 'req',
        rotulo: 'Obrigatório',
        explicacao:
          'Sem colchetes: obrigatório informar o servidor de destino, geralmente no formato usuario@ip ou usuario@dominio.',
        exemplos: [
          { cmd: 'ssh root@10.0.0.12', desc: 'conecta no IP 10.0.0.12 como root' },
        ],
      },
      {
        texto: '[command]',
        tipo: 'arg',
        rotulo: 'Argumento opcional',
        explicacao:
          'Se você deixar vazio, o SSH abre um terminal interativo no servidor. Se passar um comando no final, ele executa só aquilo lá e já fecha a conexão.',
        exemplos: [
          { cmd: 'ssh ana@192.168.0.50 "uptime"', desc: 'roda uptime no servidor e volta pro seu terminal' },
        ],
      },
    ],
    opcoes: [
      {
        curta: '-p',
        longa: '',
        arg: 'port',
        manual: 'Port to connect to on the remote host',
        explicacao:
          'Troca a porta padrão (22) por outra porta configurada no servidor remoto. Muito comum em servidores expostos na internet.',
        exemplos: [
          { cmd: 'ssh -p 2222 ana@192.168.0.50', desc: 'conecta na porta 2222 em vez da 22' },
        ],
      },
      {
        curta: '-i',
        longa: '',
        arg: 'identity_file',
        manual: 'Selects a file from which the identity (private key) is read',
        explicacao:
          'Escolhe o arquivo da sua chave privada (por exemplo ~/.ssh/id_ed25519 ou chave.pem) para fazer login sem senha.',
        exemplos: [
          { cmd: 'ssh -i ~/.ssh/id_ed25519 ana@192.168.0.50', desc: 'usa sua chave privada Ed25519' },
        ],
      },
      {
        curta: '-v',
        longa: '',
        arg: '',
        manual: 'Verbose mode (print debugging messages about progress)',
        explicacao:
          'Mostra passo a passo o que o SSH está tentando fazer (qual chave testou, por que a conexão foi recusada). Salva vidas na hora de depurar erro de acesso.',
        exemplos: [
          { cmd: 'ssh -v ana@192.168.0.50', desc: 'mostra o log detalhado da tentativa de conexão' },
        ],
      },
      {
        curta: '-L',
        longa: '',
        arg: 'local:host:port',
        manual: 'Forward local port to remote address and port',
        explicacao:
          'Cria um túnel seguro: acessa um serviço interno do servidor (como um banco ou painel web) como se estivesse rodando no seu próprio computador.',
        exemplos: [
          { cmd: 'ssh -L 8080:localhost:80 ana@192.168.0.50', desc: 'abre a porta 80 do servidor em localhost:8080 na sua máquina' },
        ],
      },
    ],
    montador: {
      chips: [
        { id: 'p2222', label: '-p 2222', descCurta: 'porta 2222', padrao: false },
        { id: 'chave', label: '-i ~/.ssh/id_ed25519', descCurta: 'usar chave privada', padrao: true },
        { id: 'v', label: '-v', descCurta: 'modo debug', padrao: false },
        { id: 'L', label: '-L 8080:localhost:80', descCurta: 'túnel de porta', padrao: false },
      ],
      montar(ativos) {
        const partes = [{ texto: 'ssh' }];
        if (ativos.has('p2222')) partes.push({ texto: '-p 2222', destaque: true });
        if (ativos.has('chave')) partes.push({ texto: '-i ~/.ssh/id_ed25519', destaque: true });
        if (ativos.has('v')) partes.push({ texto: '-v', destaque: true });
        if (ativos.has('L')) partes.push({ texto: '-L 8080:localhost:80', destaque: true });
        partes.push({ texto: 'ana@192.168.0.50' });

        const detalhes = [];
        detalhes.push(ativos.has('p2222') ? 'pela porta 2222' : 'pela porta padrão 22');
        if (ativos.has('chave')) detalhes.push('autenticando com a chave privada ~/.ssh/id_ed25519');
        if (ativos.has('v')) detalhes.push('exibindo logs detalhados da conexão');
        if (ativos.has('L')) detalhes.push('criando um túnel de localhost:8080 até a porta 80 do servidor');

        return {
          partes,
          traducao: `Conecta por SSH no servidor 192.168.0.50 como ana, ${detalhes.join(', ')}.`,
        };
      },
    },
  },
];

function criarElemento(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

function obterPadraoAtivos(cmd) {
  const ativos = new Set();
  cmd.montador.chips.forEach((chip) => {
    if (chip.padrao) ativos.add(chip.id);
  });
  return ativos;
}

export function montarHelpDecoder(raiz = document) {
  const hosts = raiz.querySelectorAll('#decifrador-help');
  hosts.forEach((host) => {
    if (host.dataset.hdMontado) return;
    host.dataset.hdMontado = '1';

    let cmdIdx = 0;
    // selecao: { tipo: 'token', idx: number } | { tipo: 'opcao', idx: number }
    let selecao = { tipo: 'token', idx: 1 };
    let ativosPorCmd = COMANDOS.map((c) => obterPadraoAtivos(c));

    const box = criarElemento('div', 'hd-box');

    // Topo com seletor de comandos
    const topo = criarElemento('div', 'hd-topo');
    const titulo = criarElemento('div', 'hd-titulo');
    titulo.appendChild(criarElemento('strong', '', 'Decifrador interativo de --help real'));
    titulo.appendChild(
      criarElemento('small', '', 'Clique nos blocos da linha Usage ou em qualquer linha de Options'),
    );

    const cmdsWrap = criarElemento('div', 'hd-cmds');
    cmdsWrap.setAttribute('role', 'group');
    cmdsWrap.setAttribute('aria-label', 'Selecionar comando');

    topo.appendChild(titulo);
    topo.appendChild(cmdsWrap);

    // Corpo principal: terminal fiel à esquerda + tradutor à direita
    const corpo = criarElemento('div', 'hd-corpo');

    const term = criarElemento('div', 'hd-term');
    const termBar = criarElemento('div', 'hd-term-bar');
    const termDots = criarElemento('div', 'hd-term-dots');
    termDots.appendChild(criarElemento('span', 'hd-dot hd-dot-r'));
    termDots.appendChild(criarElemento('span', 'hd-dot hd-dot-y'));
    termDots.appendChild(criarElemento('span', 'hd-dot hd-dot-g'));
    const termTitle = criarElemento('span', 'hd-term-title', 'usuario@bancada:~ (bash)');
    termBar.appendChild(termDots);
    termBar.appendChild(termTitle);

    const termBody = criarElemento('div', 'hd-term-body');
    const promptLine = criarElemento('div', 'hd-prompt-line');
    const usoLinha = criarElemento('div', 'hd-uso-linha');
    const helpIntro = criarElemento('p', 'hd-help-intro');
    const optsHeading = criarElemento('p', 'hd-opts-heading', 'Options:');
    const optsLista = criarElemento('div', 'hd-opts-lista');

    const legenda = criarElemento('div', 'hd-legenda');
    const tiposLegenda = [
      ['tipo-cmd', 'Comando'],
      ['tipo-opt', 'Opcional [ ]'],
      ['tipo-req', 'Obrigatório'],
      ['tipo-arg', 'Alvo opcional'],
      ['tipo-op', 'Escolha OU |'],
    ];
    tiposLegenda.forEach(([classe, label]) => {
      const item = criarElemento('span', 'hd-leg-item');
      item.appendChild(criarElemento('span', `hd-leg-cor ${classe}`));
      item.appendChild(document.createTextNode(label));
      legenda.appendChild(item);
    });

    termBody.appendChild(promptLine);
    termBody.appendChild(usoLinha);
    termBody.appendChild(helpIntro);
    termBody.appendChild(optsHeading);
    termBody.appendChild(optsLista);
    termBody.appendChild(legenda);

    term.appendChild(termBar);
    term.appendChild(termBody);

    const detalhe = criarElemento('div', 'hd-detalhe');

    corpo.appendChild(term);
    corpo.appendChild(detalhe);

    // Seção interativa "Monte o comando na prática"
    const montadorSec = criarElemento('div', 'hd-montador');

    box.appendChild(topo);
    box.appendChild(corpo);
    box.appendChild(montadorSec);
    host.appendChild(box);

    function totalItens(cmd) {
      return cmd.tokens.length + cmd.opcoes.length;
    }

    function indiceLinear(cmd) {
      return selecao.tipo === 'token' ? selecao.idx : cmd.tokens.length + selecao.idx;
    }

    function definirPorIndiceLinear(cmd, idxLinear) {
      const total = totalItens(cmd);
      const norm = ((idxLinear % total) + total) % total;
      if (norm < cmd.tokens.length) {
        selecao = { tipo: 'token', idx: norm };
      } else {
        selecao = { tipo: 'opcao', idx: norm - cmd.tokens.length };
      }
    }

    function renderizar() {
      const cmd = COMANDOS[cmdIdx];
      if (selecao.tipo === 'token' && selecao.idx >= cmd.tokens.length) {
        selecao = { tipo: 'token', idx: 0 };
      }
      if (selecao.tipo === 'opcao' && selecao.idx >= cmd.opcoes.length) {
        selecao = { tipo: 'opcao', idx: 0 };
      }

      // Botões de comando
      cmdsWrap.innerHTML = '';
      COMANDOS.forEach((c, i) => {
        const bt = criarElemento('button', 'hd-cmd-btn', c.nome);
        bt.type = 'button';
        bt.setAttribute('aria-pressed', i === cmdIdx ? 'true' : 'false');
        bt.addEventListener('click', () => {
          cmdIdx = i;
          selecao = { tipo: 'token', idx: Math.min(1, COMANDOS[i].tokens.length - 1) };
          renderizar();
        });
        cmdsWrap.appendChild(bt);
      });

      // Linha de prompt ($ comando --help)
      promptLine.innerHTML = '';
      promptLine.appendChild(criarElemento('span', 'hd-prompt-ps1', '$'));
      promptLine.appendChild(criarElemento('span', 'hd-prompt-cmd', cmd.prompt));

      // Linha de Usage com tokens clicáveis
      usoLinha.innerHTML = '';
      usoLinha.appendChild(criarElemento('span', 'hd-uso-prefixo', cmd.usagePrefix));
      cmd.tokens.forEach((t, i) => {
        const ativo = selecao.tipo === 'token' && selecao.idx === i;
        const bt = criarElemento('button', `hd-token tipo-${t.tipo}`, t.texto);
        bt.type = 'button';
        bt.setAttribute('aria-pressed', ativo ? 'true' : 'false');
        bt.addEventListener('click', () => {
          selecao = { tipo: 'token', idx: i };
          renderizar();
        });
        usoLinha.appendChild(bt);
      });

      // Descrição original em inglês
      helpIntro.textContent = cmd.helpIntro;

      // Tabela alinhada de Options clicáveis
      optsLista.innerHTML = '';
      cmd.opcoes.forEach((op, i) => {
        const ativo = selecao.tipo === 'opcao' && selecao.idx === i;
        const row = criarElemento('button', 'hd-opt-row');
        row.type = 'button';
        row.setAttribute('aria-pressed', ativo ? 'true' : 'false');

        const flagsCol = criarElemento('span', 'hd-opt-flags');
        if (op.curta) flagsCol.appendChild(criarElemento('span', 'hd-opt-short', op.curta));
        if (op.longa) {
          if (op.curta) flagsCol.appendChild(document.createTextNode(' '));
          flagsCol.appendChild(criarElemento('span', 'hd-opt-long', op.longa));
        }
        if (op.arg) {
          const sep = op.arg.startsWith('=') ? '' : ' ';
          flagsCol.appendChild(document.createTextNode(sep));
          flagsCol.appendChild(criarElemento('span', 'hd-opt-arg', op.arg));
        }

        const descCol = criarElemento('span', 'hd-opt-manual', op.manual);
        row.appendChild(flagsCol);
        row.appendChild(descCol);

        row.addEventListener('click', () => {
          selecao = { tipo: 'opcao', idx: i };
          renderizar();
        });
        optsLista.appendChild(row);
      });

      // Painel de explicação em português claro
      detalhe.innerHTML = '';
      const total = totalItens(cmd);
      const posAtual = indiceLinear(cmd);

      const detTopo = criarElemento('div', 'hd-det-topo');
      const detOrigem = criarElemento(
        'span',
        'hd-det-origem',
        selecao.tipo === 'token' ? 'Linha Usage' : 'Opção do manual',
      );

      const nav = criarElemento('div', 'hd-nav');
      const btAnt = criarElemento('button', 'hd-nav-btn', 'Anterior');
      btAnt.type = 'button';
      btAnt.addEventListener('click', () => {
        definirPorIndiceLinear(cmd, posAtual - 1);
        renderizar();
      });

      const navPos = criarElemento('span', 'hd-nav-pos', `${posAtual + 1}/${total}`);

      const btProx = criarElemento('button', 'hd-nav-btn', 'Próximo');
      btProx.type = 'button';
      btProx.addEventListener('click', () => {
        definirPorIndiceLinear(cmd, posAtual + 1);
        renderizar();
      });

      nav.appendChild(btAnt);
      nav.appendChild(navPos);
      nav.appendChild(btProx);

      detTopo.appendChild(detOrigem);
      detTopo.appendChild(nav);
      detalhe.appendChild(detTopo);

      if (selecao.tipo === 'token') {
        const tok = cmd.tokens[selecao.idx];
        const detTit = criarElemento('div', 'hd-det-tit');
        detTit.appendChild(criarElemento('span', 'hd-det-codigo', tok.texto));
        detTit.appendChild(criarElemento('span', `hd-det-badge tipo-${tok.tipo}`, tok.rotulo));
        detalhe.appendChild(detTit);
        detalhe.appendChild(criarElemento('p', 'hd-det-texto', tok.explicacao));

        const exBox = criarElemento('div', 'hd-exemplos');
        exBox.appendChild(criarElemento('p', 'hd-exemplos-tit', 'Na prática no terminal'));
        const exLista = document.createElement('ul');
        tok.exemplos.forEach((ex) => {
          const li = document.createElement('li');
          li.appendChild(criarElemento('code', '', ex.cmd));
          li.appendChild(document.createTextNode(ex.desc));
          exLista.appendChild(li);
        });
        exBox.appendChild(exLista);
        detalhe.appendChild(exBox);
      } else {
        const op = cmd.opcoes[selecao.idx];
        const rotuloOp = [op.curta.replace(',', ''), op.longa].filter(Boolean).join(' / ') + (op.arg ? ` ${op.arg}`.replace(' =', '=') : '');
        const detTit = criarElemento('div', 'hd-det-tit');
        detTit.appendChild(criarElemento('span', 'hd-det-codigo', rotuloOp));
        detTit.appendChild(criarElemento('span', 'hd-det-badge tipo-opt', 'Flag real'));
        detalhe.appendChild(detTit);

        const origLine = criarElemento('p', 'hd-det-orig');
        origLine.appendChild(criarElemento('strong', '', 'No manual: '));
        origLine.appendChild(document.createTextNode(`"${op.manual}"`));
        detalhe.appendChild(origLine);

        detalhe.appendChild(criarElemento('p', 'hd-det-texto', op.explicacao));

        const exBox = criarElemento('div', 'hd-exemplos');
        exBox.appendChild(criarElemento('p', 'hd-exemplos-tit', 'Na prática no terminal'));
        const exLista = document.createElement('ul');
        op.exemplos.forEach((ex) => {
          const li = document.createElement('li');
          li.appendChild(criarElemento('code', '', ex.cmd));
          li.appendChild(document.createTextNode(ex.desc));
          exLista.appendChild(li);
        });
        exBox.appendChild(exLista);
        detalhe.appendChild(exBox);
      }

      // Barra interativa: Monte o comando na prática
      renderizarMontador(cmd);
    }

    function renderizarMontador(cmd) {
      const ativos = ativosPorCmd[cmdIdx];
      montadorSec.innerHTML = '';

      const mTopo = criarElemento('div', 'hd-mont-topo');
      const mTitWrap = criarElemento('div', 'hd-mont-titwrap');
      mTitWrap.appendChild(criarElemento('strong', '', `Monte o comando ${cmd.nome} na prática`));
      mTitWrap.appendChild(
        criarElemento('small', '', 'Ligue ou desligue as opções abaixo e veja o comando real mudar ao vivo'),
      );

      const btReset = criarElemento('button', 'hd-reset-btn', 'Limpar opções');
      btReset.type = 'button';
      btReset.addEventListener('click', () => {
        ativosPorCmd[cmdIdx] = new Set();
        renderizarMontador(cmd);
      });

      mTopo.appendChild(mTitWrap);
      mTopo.appendChild(btReset);
      montadorSec.appendChild(mTopo);

      const chipsWrap = criarElemento('div', 'hd-chips');
      cmd.montador.chips.forEach((chip) => {
        const ligado = ativos.has(chip.id);
        const bt = criarElemento('button', 'hd-chip');
        bt.type = 'button';
        bt.setAttribute('aria-pressed', ligado ? 'true' : 'false');

        const check = criarElemento('span', 'hd-chip-check', ligado ? '✓' : '+');
        const label = criarElemento('span', 'hd-chip-flag', chip.label);
        const desc = criarElemento('span', 'hd-chip-desc', chip.descCurta);

        bt.appendChild(check);
        bt.appendChild(label);
        bt.appendChild(desc);

        bt.addEventListener('click', () => {
          if (ativos.has(chip.id)) ativos.delete(chip.id);
          else ativos.add(chip.id);
          renderizarMontador(cmd);
        });
        chipsWrap.appendChild(bt);
      });
      montadorSec.appendChild(chipsWrap);

      const resultado = cmd.montador.montar(ativos);

      const preview = criarElemento('div', 'hd-live-cmd');
      preview.appendChild(criarElemento('span', 'hd-live-ps1', '$'));
      resultado.partes.forEach((p, idx) => {
        if (idx > 0) preview.appendChild(document.createTextNode(' '));
        if (p.destaque) {
          preview.appendChild(criarElemento('mark', 'hd-live-flag', p.texto));
        } else {
          preview.appendChild(criarElemento('span', '', p.texto));
        }
      });
      montadorSec.appendChild(preview);

      const trad = criarElemento('p', 'hd-live-trad');
      trad.appendChild(criarElemento('strong', '', 'O que esse comando vai fazer: '));
      trad.appendChild(document.createTextNode(resultado.traducao));
      montadorSec.appendChild(trad);

      if (cmd.montador.dica) {
        montadorSec.appendChild(criarElemento('p', 'hd-live-dica', cmd.montador.dica));
      }
    }

    renderizar();
  });
}
