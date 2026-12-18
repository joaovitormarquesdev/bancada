import './helpDecoder.css';

const COMANDOS = [
  {
    id: 'ls',
    nome: 'ls',
    resumo: 'Lista arquivos e pastas do lugar onde você está.',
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
        texto: '[OPÇÃO]...',
        tipo: 'opt',
        rotulo: 'Opcional e repetível',
        explicacao:
          'Os colchetes [ ] significam que este pedaço é opcional, e você NUNCA digita os colchetes no terminal. Os três pontos ... dizem que você pode passar várias opções de uma vez (como -l, -a e -h).',
        exemplos: [
          { cmd: 'ls -l', desc: 'usa apenas uma opção (lista detalhada)' },
          { cmd: 'ls -l -a -h', desc: 'passa três opções separadas (ou juntas em ls -lah)' },
        ],
      },
      {
        texto: '[ARQUIVO]...',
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
    base: {
      cmd: 'ls',
      desc: 'Mostra só os nomes dos arquivos visíveis em colunas simples, sem tamanho nem arquivos ocultos.',
    },
    flags: [
      {
        flag: '-l',
        passo: 'Passo 1',
        cmdAntes: 'ls ',
        cmdDestaque: '-l',
        cmdDepois: '',
        desc: 'Troca as colunas simples por uma lista detalhada com permissões, dono, tamanho em bytes e data.',
      },
      {
        flag: '-la',
        passo: 'Passo 2',
        cmdAntes: 'ls ',
        cmdDestaque: '-la',
        cmdDepois: '',
        desc: 'Soma o -a (all) para revelar arquivos ocultos que começam com ponto, como .bashrc e .env.',
      },
      {
        flag: '-lh',
        passo: 'Passo 3',
        cmdAntes: 'ls ',
        cmdDestaque: '-lh',
        cmdDepois: '',
        desc: 'Soma o -h (human-readable) para trocar bytes crus como 15728640 por tamanhos fáceis de ler como 15M.',
      },
    ],
  },
  {
    id: 'cp',
    nome: 'cp',
    resumo: 'Copia arquivos ou pastas de um lugar para outro.',
    tokens: [
      {
        texto: 'cp',
        tipo: 'cmd',
        rotulo: 'Comando',
        explicacao:
          'Vem de "copy". Serve para duplicar arquivos ou pastas inteiras sem apagar o original.',
        exemplos: [
          { cmd: 'cp nota.txt nota_copia.txt', desc: 'cria uma cópia do arquivo na mesma pasta' },
        ],
      },
      {
        texto: '[OPÇÃO]...',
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
        texto: 'ORIGEM...',
        tipo: 'req',
        rotulo: 'Obrigatório e repetível',
        explicacao:
          'Repare que NÃO tem colchetes e está em MAIÚSCULAS: isso significa que é obrigatório informar o que você quer copiar. Os três pontos ... avisam que você pode listar vários arquivos de origem antes do destino.',
        exemplos: [
          { cmd: 'cp foto1.jpg backup/', desc: 'uma única origem' },
          { cmd: 'cp foto1.jpg foto2.jpg backup/', desc: 'duas origens copiadas de uma vez para backup/' },
        ],
      },
      {
        texto: 'DIRETÓRIO',
        tipo: 'req',
        rotulo: 'Obrigatório',
        explicacao:
          'Sem colchetes e sem reticências: você precisa informar um único destino no final da linha (pode ser uma pasta existente ou um novo nome de arquivo).',
        exemplos: [
          { cmd: 'cp /etc/hosts ~/backup/', desc: 'copia o arquivo hosts para a pasta backup' },
        ],
      },
    ],
    base: {
      cmd: 'cp relatorio.txt backup/',
      desc: 'Copia um arquivo em silêncio. Se já existir outro com o mesmo nome lá dentro, sobrescreve sem perguntar, e recusa copiar pastas.',
    },
    flags: [
      {
        flag: '-r',
        passo: 'Pastas',
        cmdAntes: 'cp ',
        cmdDestaque: '-r',
        cmdDepois: ' projetos/ backup/',
        desc: 'Ativa a cópia recursiva. Sem -r o cp dá erro ao tentar copiar uma pasta.',
      },
      {
        flag: '-i',
        passo: 'Segurança',
        cmdAntes: 'cp ',
        cmdDestaque: '-i',
        cmdDepois: ' nota.txt backup/',
        desc: 'Modo interativo: pergunta "sobrescrever?" antes de substituir um arquivo que já existe no destino.',
      },
      {
        flag: '-v',
        passo: 'Feedback',
        cmdAntes: 'cp ',
        cmdDestaque: '-rv',
        cmdDepois: ' projetos/ backup/',
        desc: 'Modo verboso: mostra na tela o nome de cada arquivo enquanto ele é copiado.',
      },
    ],
  },
  {
    id: 'grep',
    nome: 'grep',
    resumo: 'Filtra e encontra palavras dentro de arquivos de texto e logs.',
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
        texto: '[OPÇÃO]...',
        tipo: 'opt',
        rotulo: 'Opcional e repetível',
        explicacao:
          'Os colchetes [ ] indicam que você não é obrigado a passar opções, e os três pontos ... deixam combinar várias de uma vez (como -i, -n e -r).',
        exemplos: [
          { cmd: 'grep -i "erro" syslog', desc: 'busca ignorando maiúsculas e minúsculas' },
          { cmd: 'grep -rn "dns" /etc/', desc: 'busca em toda a pasta /etc mostrando os números das linhas' },
        ],
      },
      {
        texto: 'PADRÃO',
        tipo: 'req',
        rotulo: 'Obrigatório',
        explicacao:
          'Sem colchetes e em MAIÚSCULAS: é o texto que você quer procurar, obrigatório em toda busca. Se tiver espaço no meio, coloque entre aspas (como "porta fechada").',
        exemplos: [
          { cmd: 'grep "failed" auth.log', desc: 'procura a palavra failed' },
          { cmd: 'grep "link down" syslog', desc: 'usa aspas porque o texto tem espaço' },
        ],
      },
      {
        texto: '[ARQUIVO]...',
        tipo: 'arg',
        rotulo: 'Argumento opcional e repetível',
        explicacao:
          'É opcional porque o grep também pode receber texto vindo de outro comando através do pipe |. E os três pontos ... permitem pesquisar em vários arquivos ao mesmo tempo.',
        exemplos: [
          { cmd: 'grep -i "erro" syslog auth.log', desc: 'procura nos dois logs de uma vez' },
          { cmd: 'ls --help | grep -i size', desc: 'sem arquivo: lê direto a saída do comando ls --help' },
        ],
      },
    ],
    base: {
      cmd: 'grep "erro" syslog',
      desc: 'Procura exatamente "erro" em minúsculas dentro de um único arquivo e imprime só a linha encontrada.',
    },
    flags: [
      {
        flag: '-i',
        passo: 'Caixa alta',
        cmdAntes: 'grep ',
        cmdDestaque: '-i',
        cmdDepois: ' "erro" syslog',
        desc: 'Ignora diferença entre maiúsculas e minúsculas: encontra "erro", "Erro" e "ERRO".',
      },
      {
        flag: '-n',
        passo: 'Linha',
        cmdAntes: 'grep ',
        cmdDestaque: '-in',
        cmdDepois: ' "erro" syslog',
        desc: 'Coloca o número da linha na frente de cada resultado para você localizar rápido no arquivo.',
      },
      {
        flag: '-r',
        passo: 'Pasta toda',
        cmdAntes: 'grep ',
        cmdDestaque: '-rn',
        cmdDepois: ' "timeout" /var/log/',
        desc: 'Procura dentro de todos os arquivos e subpastas de /var/log/ sem precisar abrir um por um.',
      },
    ],
  },
  {
    id: 'tar',
    nome: 'tar',
    resumo: 'Empacota e extrai arquivos compactados (.tar e .tar.gz).',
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
        texto: '[-z]',
        tipo: 'opt',
        rotulo: 'Opcional',
        explicacao:
          'Flag opcional que liga a compressão gzip (arquivos que terminam com .tar.gz ou .tgz). Sem o -z, o tar apenas junta os arquivos sem comprimir.',
        exemplos: [
          { cmd: 'tar -czf backup.tar.gz pasta/', desc: 'cria e comprime com gzip ao mesmo tempo' },
        ],
      },
      {
        texto: '-f ARQUIVO',
        tipo: 'req',
        rotulo: 'Flag com valor obrigatório',
        explicacao:
          'A flag -f (file) exige imediatamente o nome do arquivo .tar ou .tar.gz logo depois dela. Por isso, quando você junta flags (-czvf), o f precisa ficar por último!',
        exemplos: [
          { cmd: 'tar -czvf backup.tar.gz docs/', desc: 'o f fica no fim de -czvf, colado no nome backup.tar.gz' },
        ],
      },
      {
        texto: '[ALVO]...',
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
    base: {
      cmd: 'tar -cf backup.tar pasta/',
      desc: 'Empacota a pasta num arquivo .tar sem comprimir o tamanho e sem imprimir nada na tela.',
    },
    flags: [
      {
        flag: '-z',
        passo: 'Comprimir',
        cmdAntes: 'tar ',
        cmdDestaque: '-czf',
        cmdDepois: ' backup.tar.gz pasta/',
        desc: 'Ativa a compressão gzip e diminui bastante o tamanho final do backup.',
      },
      {
        flag: '-v',
        passo: 'Acompanhar',
        cmdAntes: 'tar ',
        cmdDestaque: '-czvf',
        cmdDepois: ' backup.tar.gz pasta/',
        desc: 'Lista cada arquivo na tela conforme o pacote vai sendo montado.',
      },
      {
        flag: '-x',
        passo: 'Extrair',
        cmdAntes: 'tar ',
        cmdDestaque: '-xzvf',
        cmdDepois: ' backup.tar.gz',
        desc: 'Troca o -c (criar) por -x (extrair) para desempacotar tudo de volta.',
      },
    ],
  },
  {
    id: 'find',
    nome: 'find',
    resumo: 'Procura arquivos e pastas pelo nome, tipo, tamanho ou data.',
    tokens: [
      {
        texto: 'find',
        tipo: 'cmd',
        rotulo: 'Comando',
        explicacao:
          'Vasculha pastas e subpastas procurando arquivos que atendam aos filtros que você passar. Diferente do grep (que olha dentro do texto), o find olha os nomes e propriedades dos arquivos.',
        exemplos: [
          { cmd: 'find . -name "*.log"', desc: 'procura arquivos .log a partir da pasta atual' },
        ],
      },
      {
        texto: '[CAMINHO...]',
        tipo: 'arg',
        rotulo: 'Argumento opcional e repetível',
        explicacao:
          'Onde começar a busca. Os colchetes mostram que é opcional (se omitir, procura na pasta atual "."). Os três pontos ... deixam passar mais de uma pasta inicial.',
        exemplos: [
          { cmd: 'find /var/log -name "*.gz"', desc: 'procura só dentro de /var/log' },
          { cmd: 'find /etc /home -name "*.conf"', desc: 'procura em duas pastas de uma vez' },
        ],
      },
      {
        texto: '[EXPRESSÃO]',
        tipo: 'opt',
        rotulo: 'Filtros opcionais',
        explicacao:
          'Os critérios de busca, como -name (nome do arquivo), -type (arquivo ou pasta) e -size (tamanho). Sem nenhuma expressão, o find lista absolutamente tudo dentro do caminho.',
        exemplos: [
          { cmd: 'find . -type f -size +50M', desc: 'acha só arquivos maiores que 50 MB' },
          { cmd: 'find /home -iname "*relatorio*"', desc: 'acha nomes com "relatorio" ignorando maiúsculas' },
        ],
      },
    ],
    base: {
      cmd: 'find .',
      desc: 'Lista todos os arquivos e subpastas dentro da pasta atual, sem nenhum filtro.',
    },
    flags: [
      {
        flag: '-name',
        passo: 'Por nome',
        cmdAntes: 'find . ',
        cmdDestaque: '-name "*.log"',
        cmdDepois: '',
        desc: 'Traz só arquivos cujo nome termina em .log. Use -iname se não souber se tem maiúsculas.',
      },
      {
        flag: '-type',
        passo: 'Por tipo',
        cmdAntes: 'find /var/log ',
        cmdDestaque: '-type f',
        cmdDepois: ' -name "*.log"',
        desc: 'Filtra apenas arquivos comuns (f) ou apenas pastas (d).',
      },
      {
        flag: '-size',
        passo: 'Por tamanho',
        cmdAntes: 'find /home -type f ',
        cmdDestaque: '-size +100M',
        cmdDepois: '',
        desc: 'Encontra arquivos maiores que 100 MB, ótimo para descobrir o que está enchendo o disco.',
      },
    ],
  },
  {
    id: 'ping',
    nome: 'ping',
    resumo: 'Testa se outro computador ou site responde na rede.',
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
        texto: '[OPÇÃO]...',
        tipo: 'opt',
        rotulo: 'Opcional e repetível',
        explicacao:
          'Ajustes opcionais como quantidade de pacotes (-c), intervalo entre disparos (-i) e tempo máximo de espera (-W). Você pode combinar quantas precisar.',
        exemplos: [
          { cmd: 'ping -c 4 8.8.8.8', desc: 'para automaticamente depois de 4 pacotes' },
          { cmd: 'ping -c 3 -W 2 192.168.0.250', desc: 'envia 3 pacotes esperando no máximo 2s cada' },
        ],
      },
      {
        texto: 'DESTINO',
        tipo: 'req',
        rotulo: 'Obrigatório',
        explicacao:
          'Sem colchetes e em MAIÚSCULAS: você precisa dizer para onde mandar o ping. Pode ser um endereço IP (como 192.168.0.1) ou um nome de site (como google.com).',
        exemplos: [
          { cmd: 'ping -c 4 8.8.8.8', desc: 'testa um IP direto (sem depender de DNS)' },
          { cmd: 'ping -c 4 google.com', desc: 'testa um nome de domínio (passa pelo DNS)' },
        ],
      },
    ],
    base: {
      cmd: 'ping 192.168.0.1',
      desc: 'No Linux, dispara pacotes sem parar para sempre até você interromper com Ctrl + C.',
    },
    flags: [
      {
        flag: '-c 4',
        passo: 'Quantidade',
        cmdAntes: 'ping ',
        cmdDestaque: '-c 4',
        cmdDepois: ' 192.168.0.1',
        desc: 'Define a contagem (count): envia exatamente 4 pacotes e encerra com o resumo, igual ao Windows.',
      },
      {
        flag: '-i 0.5',
        passo: 'Intervalo',
        cmdAntes: 'ping -c 4 ',
        cmdDestaque: '-i 0.5',
        cmdDepois: ' 8.8.8.8',
        desc: 'Muda o intervalo entre um pacote e outro para meio segundo (o padrão é 1 segundo).',
      },
      {
        flag: '-W 2',
        passo: 'Tempo limite',
        cmdAntes: 'ping -c 4 ',
        cmdDestaque: '-W 2',
        cmdDepois: ' 192.168.0.250',
        desc: 'Espera no máximo 2 segundos por resposta de cada pacote quando o destino não responde.',
      },
    ],
  },
];

function criarElemento(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

export function montarHelpDecoder(raiz = document) {
  const hosts = raiz.querySelectorAll('#decifrador-help');
  hosts.forEach((host) => {
    if (host.dataset.hdMontado) return;
    host.dataset.hdMontado = '1';

    let cmdIdx = 0;
    let tokIdx = 1;

    const box = criarElemento('div', 'hd-box');
    const topo = criarElemento('div', 'hd-topo');
    const titulo = criarElemento('div', 'hd-titulo');
    titulo.appendChild(criarElemento('strong', '', 'Decifrador interativo de --help'));
    titulo.appendChild(criarElemento('small', '', 'Escolha um comando e clique em qualquer pedaço da linha de Uso'));

    const cmdsWrap = criarElemento('div', 'hd-cmds');
    cmdsWrap.setAttribute('role', 'group');
    cmdsWrap.setAttribute('aria-label', 'Selecionar comando');

    topo.appendChild(titulo);
    topo.appendChild(cmdsWrap);

    const tela = criarElemento('div', 'hd-tela');
    const telaLabel = criarElemento('p', 'hd-tela-label', 'Linha real de Uso (clique nos blocos coloridos)');
    const usoLinha = criarElemento('div', 'hd-uso-linha');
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

    tela.appendChild(telaLabel);
    tela.appendChild(usoLinha);
    tela.appendChild(legenda);

    const detalhe = criarElemento('div', 'hd-detalhe');
    const flagsSec = criarElemento('div', 'hd-flags');

    box.appendChild(topo);
    box.appendChild(tela);
    box.appendChild(detalhe);
    box.appendChild(flagsSec);
    host.appendChild(box);

    function renderizar() {
      const cmd = COMANDOS[cmdIdx];
      if (tokIdx >= cmd.tokens.length) tokIdx = 0;
      const tok = cmd.tokens[tokIdx];

      // Botões de comando
      cmdsWrap.innerHTML = '';
      COMANDOS.forEach((c, i) => {
        const bt = criarElemento('button', 'hd-cmd-btn', c.nome);
        bt.type = 'button';
        bt.setAttribute('aria-pressed', i === cmdIdx ? 'true' : 'false');
        bt.addEventListener('click', () => {
          cmdIdx = i;
          tokIdx = Math.min(1, COMANDOS[i].tokens.length - 1);
          renderizar();
        });
        cmdsWrap.appendChild(bt);
      });

      // Linha de Uso com tokens clicáveis
      usoLinha.innerHTML = '';
      usoLinha.appendChild(criarElemento('span', 'hd-uso-prefixo', 'Uso:'));
      cmd.tokens.forEach((t, i) => {
        const bt = criarElemento('button', `hd-token tipo-${t.tipo}`, t.texto);
        bt.type = 'button';
        bt.setAttribute('aria-pressed', i === tokIdx ? 'true' : 'false');
        bt.addEventListener('click', () => {
          tokIdx = i;
          renderizar();
        });
        usoLinha.appendChild(bt);
      });

      // Cartão de explicação do pedaço clicado
      detalhe.innerHTML = '';
      const detTopo = criarElemento('div', 'hd-det-topo');
      const detTit = criarElemento('div', 'hd-det-tit');
      detTit.appendChild(criarElemento('span', 'hd-det-codigo', tok.texto));
      detTit.appendChild(criarElemento('span', `hd-det-badge tipo-${tok.tipo}`, tok.rotulo));

      const nav = criarElemento('div', 'hd-nav');
      const btAnt = criarElemento('button', 'hd-nav-btn', 'Anterior');
      btAnt.type = 'button';
      btAnt.addEventListener('click', () => {
        tokIdx = (tokIdx - 1 + cmd.tokens.length) % cmd.tokens.length;
        renderizar();
      });

      const navPos = criarElemento('span', 'hd-nav-pos', `${tokIdx + 1}/${cmd.tokens.length}`);

      const btProx = criarElemento('button', 'hd-nav-btn', 'Próximo');
      btProx.type = 'button';
      btProx.addEventListener('click', () => {
        tokIdx = (tokIdx + 1) % cmd.tokens.length;
        renderizar();
      });

      nav.appendChild(btAnt);
      nav.appendChild(navPos);
      nav.appendChild(btProx);

      detTopo.appendChild(detTit);
      detTopo.appendChild(nav);
      detalhe.appendChild(detTopo);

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

      // Seção das 3 flags mais úteis com antes e depois
      flagsSec.innerHTML = '';
      flagsSec.appendChild(
        criarElemento('p', 'hd-flags-tit', `3 flags de ${cmd.nome} que você vai usar toda semana`),
      );
      flagsSec.appendChild(criarElemento('p', 'hd-flags-sub', cmd.resumo));

      const baseLinha = criarElemento('div', 'hd-base-linha');
      baseLinha.appendChild(criarElemento('span', 'hd-base-tag', 'Antes (padrão):'));
      baseLinha.appendChild(criarElemento('code', '', cmd.base.cmd));
      baseLinha.appendChild(document.createTextNode(cmd.base.desc));
      flagsSec.appendChild(baseLinha);

      const grade = criarElemento('div', 'hd-flags-grade');
      cmd.flags.forEach((f) => {
        const card = criarElemento('div', 'hd-flag-card');
        const fTopo = criarElemento('div', 'hd-flag-topo');
        fTopo.appendChild(criarElemento('span', 'hd-flag-nome', f.flag));
        fTopo.appendChild(criarElemento('span', 'hd-flag-passo', f.passo));

        const fCmd = criarElemento('div', 'hd-flag-cmd');
        fCmd.appendChild(document.createTextNode(f.cmdAntes));
        fCmd.appendChild(criarElemento('b', '', f.cmdDestaque));
        if (f.cmdDepois) fCmd.appendChild(document.createTextNode(f.cmdDepois));

        const fDesc = criarElemento('p', 'hd-flag-desc', f.desc);

        card.appendChild(fTopo);
        card.appendChild(fCmd);
        card.appendChild(fDesc);
        grade.appendChild(card);
      });
      flagsSec.appendChild(grade);
    }

    renderizar();
  });
}
