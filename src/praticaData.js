export const AREAS = ['Rede', 'Hardware', 'Notebook', 'Sistema', 'Comandos'];

export const CASOS = [
  {
    id: 'pc-sem-internet',
    numero: '#1041',
    urgencia: 'Alta',
    requerente: 'Carla Mendes (Financeiro)',
    equipamento: 'PAT-0118 · FIN-PC07 · 169.254.42.11',
    categoria: 'Rede > Sem acesso',
    abertura: 'Hoje, 08:42',
    titulo: 'Um PC sem internet, mas o Wi-Fi do celular funciona',
    area: 'Rede',
    dificuldade: 'Iniciante',
    cenario:
      'Bom dia! Meu computador aqui do financeiro amanheceu sem internet. No meu celular o Wi-Fi funciona normal e os outros PCs da sala também estão acessando tudo, mas aqui na minha tela aparece um globo no canto dizendo "Sem internet".',
    remoto: {
      disponivel: true,
      ferramenta: 'SSH / Web',
      alvo: 'Roteador e Switch (192.168.0.1)',
      sistema: 'Painel do Roteador',
      acoes: [
        {
          id: 'r1',
          rotulo: 'Olhei o status das portas no switch',
          icone: 'painel',
          telaTitulo: 'SW-FIN-01 · Status das Portas Ethernet',
          tipo: 'painel',
          conteudo:
            'Porta 05 (FIN-PC05): ATIVA · 1000 Mbps Full Duplex\nPorta 06 (FIN-PC06): ATIVA · 1000 Mbps Full Duplex\nPorta 07 (FIN-PC07): SEM SINAL (Link Down) · Cabo desconectado\nPorta 08 (FIN-PC08): ATIVA · 1000 Mbps Full Duplex\n\nMinha anotação: só a porta 07 do PC da Carla está sem sinal no switch.'
        },
        {
          id: 'r2',
          rotulo: 'Conferi a tabela DHCP do roteador',
          icone: 'rede',
          telaTitulo: 'Roteador 192.168.0.1 · Concessões DHCP Ativas',
          tipo: 'painel',
          conteudo:
            '192.168.0.21  FIN-PC05  Ativo  (expira em 21h)\n192.168.0.24  FIN-PC06  Ativo  (expira em 19h)\n192.168.0.29  FIN-PC08  Ativo  (expira em 22h)\n\nMinha anotação: procurei o hostname FIN-PC07 na lista e ele não pegou nenhuma concessão DHCP ativa hoje.'
        },
        {
          id: 'r3',
          rotulo: 'Testei ping para o FIN-PC07 via SSH',
          icone: 'cmd',
          telaTitulo: 'Diagnóstico SSH · root@roteador-escritorio:~#',
          tipo: 'cmd',
          conteudo:
            'root@roteador:~# ping -c 3 192.168.0.27\nPING 192.168.0.27 (192.168.0.27): 56 data bytes\n--- 192.168.0.27 ping statistics ---\n3 packets transmitted, 0 packets received, 100% packet loss\n\nMinha conclusão: o PC não me responde pela rede. Não consegui abrir acesso remoto direto na máquina porque falta enlace físico na porta 07.'
        }
      ]
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Rodei ipconfig no computador da Carla',
        tipo: 'cmd',
        resultado:
          'Adaptador Ethernet Ethernet:\n\n   Sufixo DNS específico de conexão . . . :\n   Endereço IPv4 de Configuração Automática : 169.254.42.11\n   Máscara de Sub-rede . . . . . . . . . . . : 255.255.0.0\n   Gateway Padrão . . . . . . . . . . . . . :'
      },
      {
        id: 'p2',
        acao: 'Olhei a luz da placa de rede atrás do gabinete',
        tipo: 'olho',
        resultado:
          'Conferi atrás do gabinete e vi que os LEDs da entrada RJ45 estão totalmente apagados, mesmo com o cabo bem encaixado na placa de rede.'
      },
      {
        id: 'p3',
        acao: 'Conferi a porta 07 no rack da sala',
        tipo: 'olho',
        resultado:
          'Segui a identificação do ponto da mesa (porta 07 no patch panel). Quando abri o rack, encontrei o patch cord da porta 07 solto e caído no fundo do gabinete.'
      },
      {
        id: 'p4',
        acao: 'Rodei ping 192.168.0.1 no Prompt',
        tipo: 'cmd',
        resultado:
          'Disparando 192.168.0.1 com 32 bytes de dados:\nPING: falha na transmissão. Falha geral.\n\nEstatísticas do Ping para 192.168.0.1:\n    Pacotes: Enviados = 4, Recebidos = 0, Perdidos = 4 (100% de perda)'
      }
    ],
    pergunta: 'Qual é a causa mais provável e o que você faz primeiro?',
    opcoes: [
      {
        id: 'a',
        texto: 'Ligo para a operadora de internet reclamando de queda no link.',
        correta: false,
        feedback:
          'Calma antes de ligar para a operadora! O Wi-Fi do celular e os outros computadores da sala estão navegando bem, então o link externo está no ar. O problema é local, entre esse PC e a rede interna.'
      },
      {
        id: 'b',
        texto: 'Formato o Windows porque o driver da placa de rede corrompeu.',
        correta: false,
        feedback:
          'Formatar seria um tiro de canhão sem nem checar o cabo. O IP 169.254.x.x (APIPA) mostra que a placa de rede está ativa no Windows, mas não recebeu resposta do roteador porque o enlace físico está desconectado.'
      },
      {
        id: 'c',
        texto: 'Reconecto o patch cord da porta 07 no switch e confiro se o PC pega um IP válido.',
        correta: true,
        feedback:
          'Na mosca! O endereço 169.254.42.11 com gateway vazio é o sinal clássico de que o PC não conseguiu falar com o servidor DHCP. Com o LED apagado e o patch cord da porta 07 solto no rack, basta religar o cabo no switch e conferir com ipconfig se voltou para a faixa 192.168.x.x.'
      },
      {
        id: 'd',
        texto: 'Troco o DNS do Windows para 8.8.8.8 nas configurações da placa.',
        correta: false,
        feedback:
          'Mudar o DNS só ajuda quando o PC já tem IP válido e consegue sair para a rede. Sem ligação física com o switch e sem gateway, nenhum pacote sai da máquina, nem mesmo para o 8.8.8.8.'
      }
    ],
    aulas: [
      ['infra-4', 'Testes de rede no prompt'],
      ['infra-patch', 'Patch panel e cabeamento'],
      ['infra-3', 'Switch na prática']
    ]
  },
  {
    id: 'loop-switch',
    numero: '#1042',
    urgencia: 'Alta',
    requerente: 'Lucas Rocha (Operação)',
    equipamento: 'PAT-0004 · SW-CORP-01 · Rack Sala 02',
    categoria: 'Rede > Switch e Rack',
    abertura: 'Hoje, 13:18',
    titulo: 'A rede inteira caiu logo depois que "arrumaram os cabos" no rack',
    area: 'Rede',
    dificuldade: 'Intermediário',
    cenario:
      'Pessoal, socorro! Agora na hora do almoço organizaram os cabos do rack aqui do escritório e, dois minutos depois, a rede inteira caiu. Nenhum computador da minha equipe abre site, o sistema interno parou e até o Wi-Fi corporativo ficou travado.',
    remoto: {
      disponivel: false,
      motivo:
        'A tempestade de broadcast derrubou o switch inteiro e deixou toda a rede local sem resposta. Não consigo acessar nada remotamente: preciso ir presencialmente até o rack.'
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Olhei as luzes do switch no rack',
        tipo: 'olho',
        resultado:
          'Quando cheguei no rack, vi todos os LEDs de atividade do switch piscando juntos, em sincronia e num ritmo frenético, mesmo sem ninguém transferindo arquivos.'
      },
      {
        id: 'p2',
        acao: 'Segui os patch cords que mexeram no switch',
        tipo: 'olho',
        resultado:
          'Fui acompanhando os cabos recém-organizados e achei um cabo amarelo curto saindo da porta 11 do switch, passando pelo organizador lateral e entrando direto na porta 14 do mesmo switch.'
      },
      {
        id: 'p3',
        acao: 'Rodei ping 192.168.0.1 de um computador da sala',
        tipo: 'cmd',
        resultado:
          'Disparando 192.168.0.1 com 32 bytes de dados:\nEsgotado o tempo limite do pedido.\nResposta de 192.168.0.1: bytes=32 tempo=842ms TTL=64\nEsgotado o tempo limite do pedido.\nEsgotado o tempo limite do pedido.'
      },
      {
        id: 'p4',
        acao: 'Testei meu notebook ligado direto no modem da operadora',
        tipo: 'olho',
        resultado:
          'Pluguei o notebook fora do switch, direto no modem, e naveguei rápido e sem nenhuma perda de pacotes.'
      }
    ],
    pergunta: 'O que derrubou a rede toda e qual é a ação imediata?',
    opcoes: [
      {
        id: 'a',
        texto: 'Desconecto imediatamente o cabo amarelo que está fechando um loop entre as portas 11 e 14 do switch.',
        correta: true,
        feedback:
          'Exatamente! Quando um cabo liga duas portas do mesmo switch (sem proteção STP ativa), os quadros de broadcast ficam rodando em círculo sem parar e derrubam a rede inteira. Tirar o cabo entre as portas 11 e 14 resolve o problema em segundos.'
      },
      {
        id: 'b',
        texto: 'Retiro o switch do rack para trocar porque ele queimou com estática na hora da limpeza.',
        correta: false,
        feedback:
          'Antes de condenar o switch, olhe o comportamento dos LEDs e os cabos. Luzes piscando todas juntas sem parar depois de mexer nos cabos é a cara de um loop de rede, não de equipamento queimado.'
      },
      {
        id: 'c',
        texto: 'Abro chamado na operadora porque bloquearam o escritório por excesso de aparelhos conectados.',
        correta: false,
        feedback:
          'O teste direto no modem provou que a internet externa está ótima. O gargalo está dentro da rede local, no switch que ficou sobrecarregado pelo loop.'
      },
      {
        id: 'd',
        texto: 'Reinicio todos os computadores da sala para limpar o cache de rede.',
        correta: false,
        feedback:
          'Mesmo reiniciando todos os PCs, o cabo fechado entre as portas 11 e 14 continuaria gerando a tempestade de broadcast no switch. O foco aqui é físico, direto no rack.'
      }
    ],
    aulas: [
      ['infra-3', 'Switch na prática'],
      ['infra-2', 'Rack e organização'],
      ['infra-patch', 'Patch panel']
    ]
  },
  {
    id: 'impressora-dhcp',
    numero: '#1043',
    urgencia: 'Média',
    requerente: 'Marcos Lima (Recepção)',
    equipamento: 'PAT-0205 · REC-PC02 · 192.168.0.34',
    categoria: 'Rede > Impressoras',
    abertura: 'Hoje, 09:05',
    titulo: 'Impressora da recepção some toda segunda-feira',
    area: 'Rede',
    dificuldade: 'Iniciante',
    cenario:
      'Oi, tudo bem? Toda segunda-feira eu passo pelo mesmo problema aqui na recepção: a impressora de rede funciona super bem durante a semana, mas hoje de manhã fui imprimir e apareceu "Offline" no meu Windows, mesmo ela estando ligada e com o cabo de rede bem firme.',
    remoto: {
      disponivel: true,
      ferramenta: 'AnyDesk / RDP',
      alvo: 'REC-PC02 (192.168.0.34)',
      sistema: 'Windows 11',
      acoes: [
        {
          id: 'r1',
          rotulo: 'Abri Impressoras e Dispositivos no PC do Marcos',
          icone: 'impressora',
          telaTitulo: 'Propriedades de HP LaserJet Recepção > Aba Portas',
          tipo: 'painel',
          conteudo:
            'Impressora: HP LaserJet Pro M404dn (Recepção)\nStatus na fila: Offline (3 documentos aguardando)\nPorta marcada: Standard TCP/IP Port -> 192.168.0.41\n\nMinha anotação: o Windows do Marcos continua apontando para o IP 192.168.0.41.'
        },
        {
          id: 'r2',
          rotulo: 'Testei ping no Prompt do REC-PC02',
          icone: 'cmd',
          telaTitulo: 'Prompt de Comando · REC-PC02',
          tipo: 'cmd',
          conteudo:
            'C:\\Users\\marcos>ping -n 2 192.168.0.41\nDisparando 192.168.0.41 com 32 bytes de dados:\nEsgotado o tempo limite do pedido.\nEsgotado o tempo limite do pedido.\n\nC:\\Users\\marcos>ping -n 2 192.168.0.58\nResposta de 192.168.0.58: bytes=32 tempo=2ms TTL=64\nResposta de 192.168.0.58: bytes=32 tempo=2ms TTL=64'
        },
        {
          id: 'r3',
          rotulo: 'Conferi o DHCP no painel do roteador',
          icone: 'painel',
          telaTitulo: 'Navegador · http://192.168.0.1/dhcp',
          tipo: 'painel',
          conteudo:
            'Faixa DHCP ativa: 192.168.0.20 até 192.168.0.150\nTempo de empréstimo (Lease Time): 24 horas\n\nDispositivo encontrado:\n  Nome: HP-M404-RECEPCAO\n  MAC: 3C-2A-F4-18-9B-02\n  IP atual: 192.168.0.58 (Dinâmico)\n  Reserva de IP fixo: Nenhuma cadastrada\n\nMinha conclusão: a impressora pegou um IP novo (192.168.0.58) porque não tem reserva no DHCP.'
        }
      ]
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Imprimi a página de rede direto no painel da impressora',
        tipo: 'olho',
        resultado:
          'Puxei a folha de configuração e vi que o IPv4 atual dela está em 192.168.0.58 (obtido automaticamente via DHCP), com MAC 3C-2A-F4-18-9B-02.'
      },
      {
        id: 'p2',
        acao: 'Olhei qual IP está configurado na fila do Windows',
        tipo: 'olho',
        resultado:
          'Abri Propriedades da Impressora > Portas no PC da recepção e vi que o Windows ainda está tentando mandar os documentos para o IP 192.168.0.41.'
      },
      {
        id: 'p3',
        acao: 'Testei ping nos dois IPs pelo Prompt',
        tipo: 'cmd',
        resultado:
          'C:\\Users\\Aluno>ping -n 2 192.168.0.41\nEsgotado o tempo limite do pedido.\n\nC:\\Users\\Aluno>ping -n 2 192.168.0.58\nResposta de 192.168.0.58: bytes=32 tempo=2ms TTL=64'
      },
      {
        id: 'p4',
        acao: 'Conferi o DHCP no painel do roteador',
        tipo: 'olho',
        resultado:
          'Entrei no roteador e vi que o DHCP distribui IPs de 192.168.0.20 a 192.168.0.150, mas não tem nenhuma reserva cadastrada para o MAC da impressora.'
      }
    ],
    pergunta: 'Por que ela some toda semana e como resolver de vez?',
    opcoes: [
      {
        id: 'a',
        texto: 'Crimpo um cabo de rede novo para a impressora porque o atual está com mau contato.',
        correta: false,
        feedback:
          'O ping para 192.168.0.58 respondeu em 2ms sem nenhuma perda, então o cabo e a placa de rede da impressora estão ótimos. O problema é de endereçamento, não físico.'
      },
      {
        id: 'b',
        texto: 'Crio uma reserva de IP no roteador pelo MAC da impressora (ou defino um IP fixo fora da faixa DHCP) e atualizo a porta no Windows.',
        correta: true,
        feedback:
          'Isso aí! Quando a impressora desliga no fim de semana, o empréstimo do DHCP vence e na segunda ela pega outro IP. Reservando um IP fixo para o MAC dela no roteador, ela sempre volta no mesmo endereço e para de ficar offline.'
      },
      {
        id: 'c',
        texto: 'Reinstalo o driver da impressora porque ele expira a cada sete dias.',
        correta: false,
        feedback:
          'Drivers não expiram semanalmente. Quando alguém reinstala a impressora, o assistente só encontra o novo IP por sorte, até a próxima troca do DHCP derrubar tudo de novo.'
      },
      {
        id: 'd',
        texto: 'Desligo o DHCP do roteador inteiro para que nenhum aparelho mude de IP na empresa.',
        correta: false,
        feedback:
          'Desligar o DHCP inteiro ia dar uma dor de cabeça enorme: celulares, notebooks e qualquer PC novo parariam de pegar IP automaticamente. Basta reservar o IP só da impressora.'
      }
    ],
    aulas: [
      ['infra-roteador', 'Roteador e DHCP'],
      ['infra-4', 'Testes de rede no prompt'],
      ['infra-6', 'Juntando a rede do escritório']
    ]
  },
  {
    id: 'pc-sem-video',
    numero: '#1044',
    urgencia: 'Média',
    requerente: 'Ana Paula (Comercial)',
    equipamento: 'PAT-0142 · COM-PC11 · 192.168.0.48',
    categoria: 'Hardware > Vídeo',
    abertura: 'Hoje, 09:47',
    titulo: 'PC liga as ventoinhas, mas a tela fica preta',
    area: 'Hardware',
    dificuldade: 'Iniciante',
    cenario:
      'Oi equipe! Mudei meu computador de mesa agora há pouco para o outro lado da sala. Quando eu aperto o botão de ligar, as ventoinhas giram e os LEDs do gabinete acendem, mas o meu monitor só mostra "Sem sinal" e entra em espera.',
    remoto: {
      disponivel: true,
      ferramenta: 'AnyDesk / RDP',
      alvo: 'COM-PC11 (192.168.0.48)',
      sistema: 'Windows 11',
      acoes: [
        {
          id: 'r1',
          rotulo: 'Abri o Gerenciador de Dispositivos remoto',
          icone: 'painel',
          telaTitulo: 'Gerenciador de Dispositivos · Adaptadores de Vídeo',
          tipo: 'painel',
          conteudo:
            'Adaptadores de vídeo:\n  [OK] NVIDIA GeForce GTX 1650 (Placa dedicada ativa)\n\nMinha anotação: consegui conectar remoto normal! O Windows subiu certinho e a GPU dedicada está ativa sem nenhum erro. Quando tem GPU dedicada, a saída de vídeo da placa-mãe fica desativada.'
        },
        {
          id: 'r2',
          rotulo: 'Chequei as Configurações de Vídeo no Windows',
          icone: 'rede',
          telaTitulo: 'Configurações do Windows > Sistema > Tela',
          tipo: 'painel',
          conteudo:
            'Monitores físicos detectados na placa de vídeo: Nenhum monitor conectado na saída da GPU.\nSessão atual exibida via driver virtual de Acesso Remoto.\n\nMinha conclusão: o PC ligou e carregou o Windows direitinho, só não detectou nenhum cabo de monitor plugado na placa de vídeo!'
        },
        {
          id: 'r3',
          rotulo: 'Conferi o tempo ligado pelo Prompt',
          icone: 'cmd',
          telaTitulo: 'Prompt de Comando · COM-PC11',
          tipo: 'cmd',
          conteudo:
            'C:\\Users\\anapaula>systeminfo | findstr /B /C:"Nome do host" /C:"Tempo de Inicialização"\nNome do host:                      COM-PC11\nTempo de Inicialização do Sistema: Hoje, 09:41:12\n\nMinha conclusão: o PC completou o POST e subiu o Windows normalmente. Já descartei fonte, memória RAM e problema no sistema.'
        }
      ]
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Olhei atrás do gabinete onde o cabo do monitor foi ligado',
        tipo: 'olho',
        resultado:
          'Dei a volta na mesa e vi que o PC tem uma placa de vídeo dedicada nos slots de baixo, mas o cabo HDMI do monitor foi encaixado na saída da placa-mãe, lá em cima.'
      },
      {
        id: 'p2',
        acao: 'Testei o monitor da Ana Paula com outro notebook',
        tipo: 'olho',
        resultado:
          'Pluguei um notebook no mesmo monitor usando o mesmo cabo HDMI e a imagem apareceu limpa na hora.'
      },
      {
        id: 'p3',
        acao: 'Apertei Num Lock e Caps Lock no teclado',
        tipo: 'olho',
        resultado:
          'Esperei uns 20 segundos depois de ligar e apertei Num Lock e Caps Lock: os LEDs acendem e apagam normalmente no teclado.'
      },
      {
        id: 'p4',
        acao: 'Abri a lateral do gabinete para conferir GPU e memórias',
        tipo: 'olho',
        resultado:
          'Olhei por dentro e vi que a placa de vídeo está bem encaixada com o cabo de energia conectado, e os pentes de memória RAM estão firmes nas travas.'
      }
    ],
    pergunta: 'O que está acontecendo e qual é o primeiro passo?',
    opcoes: [
      {
        id: 'a',
        texto: 'Tiro o cabo HDMI da saída da placa-mãe e ligo na saída da placa de vídeo dedicada.',
        correta: true,
        feedback:
          'Acertou em cheio! Esse é um clássico depois de mudar o PC de lugar. Quando há placa de vídeo dedicada (ou processador sem vídeo integrado), a saída da placa-mãe fica desativada. O teclado respondendo ao Num Lock e o acesso remoto funcionando já entregaram que o PC subiu normalmente.'
      },
      {
        id: 'b',
        texto: 'Troco a fonte ATX porque ela queimou e não tem força para mandar imagem ao monitor.',
        correta: false,
        feedback:
          'Se a fonte estivesse morta ou sem alimentar a placa, as ventoinhas não manteriam o PC ligado e o teclado nem responderia ao Num Lock. Sempre olhe os cabos externos antes de condenar a fonte.'
      },
      {
        id: 'c',
        texto: 'Solicito a troca do monitor porque ele estragou no transporte entre as mesas.',
        correta: false,
        feedback:
          'O teste com o notebook já descartou o monitor e o cabo HDMI. Os dois funcionaram perfeitamente.'
      },
      {
        id: 'd',
        texto: 'Tiro o processador do soquete para limpar os contatos e remontar.',
        correta: false,
        feedback:
          'Mexer no processador sem necessidade traz risco real de entortar pinos. Aqui o PC até completou a inicialização (o Num Lock provou isso), só o cabo de vídeo está na porta errada.'
      }
    ],
    aulas: [
      ['desk-4', 'Liga, mas não dá tela'],
      ['fonteatx', 'Testar a fonte ATX']
    ]
  },
  {
    id: 'notebook-tela-apagada',
    numero: '#1045',
    urgencia: 'Média',
    requerente: 'Fernanda Silva (RH)',
    equipamento: 'PAT-0319 · RH-NB03 · Sem rede na bancada',
    categoria: 'Notebook > Tela',
    abertura: 'Hoje, 10:22',
    titulo: 'Notebook liga o LED, mas a tela fica apagada',
    area: 'Notebook',
    dificuldade: 'Iniciante',
    cenario:
      'Oi pessoal, deixei meu notebook aí na bancada porque ele parou de dar tela. Quando eu aperto o botão de ligar, o LED de energia acende, escuto a ventoinha girar e a luz do disco pisca, mas o visor fica completamente escuro.',
    remoto: {
      disponivel: false,
      motivo:
        'O notebook está fisicamente na minha bancada, fora da rede corporativa e sem sessão aberta. Como a suspeita envolve tela, cabo flat ou backlight, preciso fazer o diagnóstico presencialmente.'
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Conectei um monitor externo na saída HDMI',
        tipo: 'olho',
        resultado:
          'Pluguei um monitor de bancada no HDMI e, poucos segundos depois, a tela de login do Windows apareceu normalmente no monitor externo.'
      },
      {
        id: 'p2',
        acao: 'Joguei a lanterna do celular bem de perto na tela do notebook',
        tipo: 'olho',
        resultado:
          'Iluminei o painel de lado com a lanterna e consegui enxergar bem fraquinho o papel de parede e o relógio do Windows lá no fundo escuro.'
      },
      {
        id: 'p3',
        acao: 'Medi a tensão do carregador com o multímetro',
        tipo: 'medida',
        resultado:
          'Medi 19,48 V DC na ponta do plugue. O carregador está entregando a tensão nominal direitinho.'
      },
      {
        id: 'p4',
        acao: 'Movimentei a tampa devagar observando o visor',
        tipo: 'olho',
        resultado:
          'Abri e fechei a tampa aos poucos para testar mau contato, mas a iluminação não piscou nem voltou em nenhum ângulo; o painel interno seguiu escuro.'
      }
    ],
    pergunta: 'O que esse conjunto de testes mostra sobre o defeito?',
    opcoes: [
      {
        id: 'a',
        texto: 'Condeno a placa-mãe porque ela morreu e o processador não está inicializando.',
        correta: false,
        feedback:
          'Se a placa-mãe não estivesse inicializando, não haveria Windows rodando no monitor externo! O HDMI provou que placa, processador, memória e sistema estão funcionando.'
      },
      {
        id: 'b',
        texto: 'Foco o diagnóstico na iluminação da tela interna (backlight), no cabo flat e no conector da tela, pois o resto da placa-mãe está funcionando.',
        correta: true,
        feedback:
          'Excelente leitura! Ver imagem no monitor externo descarta falha geral da placa, e enxergar a imagem fraquinha com a lanterna prova que o LCD está desenhando a imagem, mas sem luz de fundo (backlight). O foco agora é inspecionar cabo flat, conector da tela e o próprio painel.'
      },
      {
        id: 'c',
        texto: 'Troco o carregador porque ele está fraco e não consegue acender a tela.',
        correta: false,
        feedback:
          'Você mediu 19,48 V no carregador e o notebook ligou o sistema inteiro sem desligar. O carregador está em ordem.'
      },
      {
        id: 'd',
        texto: 'Substituo o SSD porque ele queimou e impediu a imagem de aparecer no painel.',
        correta: false,
        feedback:
          'Mesmo sem SSD nenhum, o notebook ainda mostraria a tela da BIOS com luz normal. E além disso, o Windows carregou direitinho no monitor externo.'
      }
    ],
    aulas: [
      ['note-4', 'Notebook liga, mas sem imagem'],
      ['note-1', 'Diagnóstico em notebooks'],
      ['dcjack', 'Entrada de energia do notebook']
    ]
  },
  {
    id: 'pilha-cmos-boot',
    numero: '#1046',
    urgencia: 'Alta',
    requerente: 'Roberto Alves (Diretoria)',
    equipamento: 'PAT-0087 · DIR-PC01 · Offline (Tela de BIOS)',
    categoria: 'Sistema > Inicialização',
    abertura: 'Hoje, 11:10',
    titulo: 'PC parou de entrar no Windows depois que trocaram a pilha da placa-mãe',
    area: 'Sistema',
    dificuldade: 'Intermediário',
    cenario:
      'Bom dia! O relógio do meu computador atrasava todo dia, então trocaram a pilha CR2032 da placa-mãe agora há pouco. Só que depois disso eu ligo o PC, ele passa pelo logo da fabricante e para numa tela preta escrito "Reboot and Select proper Boot device".',
    remoto: {
      disponivel: false,
      motivo:
        'A máquina trava antes de carregar o Windows (sem sistema operacional e sem rede ativa). Não consigo acessar remotamente antes de o sistema subir, então preciso ir presencialmente ajustar a BIOS.'
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Entrei na BIOS/UEFI e chequei os discos detectados',
        tipo: 'olho',
        resultado:
          'Na aba Storage da BIOS, confirmei que o SSD NVMe de 500 GB aparece normalmente com o nome completo do modelo.'
      },
      {
        id: 'p2',
        acao: 'Olhei o modo de boot e a data na BIOS/UEFI',
        tipo: 'olho',
        resultado:
          'Vi que a data zerou para 01/01/2020 e o Boot Mode voltou para "Legacy / CSM", que é o padrão de fábrica dessa placa.'
      },
      {
        id: 'p3',
        acao: 'Conferi a ordem de inicialização (Boot Priority)',
        tipo: 'olho',
        resultado:
          'Procurei a opção "Windows Boot Manager" na lista de boot, mas ela nem aparece enquanto o modo Legacy está ligado.'
      },
      {
        id: 'p4',
        acao: 'Verifiquei o formato de partição do disco pelo pendrive de recuperação',
        tipo: 'cmd',
        resultado:
          'DISKPART> list disk\n\n  Disco ###  Status      Tamanho  Livre   Din  GPT\n  ---------  ----------  -------  ------  ---  ---\n  Disco 0    Online       465 GB     0 B        *'
      }
    ],
    pergunta: 'Por que o Windows parou de subir e como corrigir?',
    opcoes: [
      {
        id: 'a',
        texto: 'Aviso o Roberto que o SSD queimou na troca da pilha e que os arquivos foram perdidos.',
        correta: false,
        feedback:
          'Calma, os arquivos estão salvos! Tanto a BIOS quanto o diskpart enxergaram o SSD direitinho, com o asterisco na coluna GPT intacto.'
      },
      {
        id: 'b',
        texto: 'Mudo o modo de boot na BIOS de Legacy para UEFI (já que o disco é GPT), acerto data e hora e salvo.',
        correta: true,
        feedback:
          'Perfeito! Quando a pilha sai, a placa-mãe volta às configurações de fábrica. Como o Windows foi instalado em disco GPT (que usa partição EFI), ele só sobe em modo UEFI. Voltando para UEFI, o "Windows Boot Manager" reaparece e o PC inicia normal.'
      },
      {
        id: 'c',
        texto: 'Formato o SSD e instalo o Windows do zero porque a pilha apagou o sistema.',
        correta: false,
        feedback:
          'A pilha CR2032 só mantém a memória de configuração da placa-mãe (CMOS) e o relógio, ela nunca apaga arquivos do SSD. Não precisa formatar nada!'
      },
      {
        id: 'd',
        texto: 'Coloco a pilha velha de volta porque a nova tem tensão diferente.',
        correta: false,
        feedback:
          'Toda CR2032 nova é de 3 V. O que causou o sintoma foi o reset natural da CMOS ao ficar sem bateria por alguns segundos, não defeito na pilha nova.'
      }
    ],
    aulas: [
      ['boot', 'BIOS, UEFI e ordem de boot'],
      ['desk-6', 'O Windows não inicia'],
      ['sys-2', 'Sistema e inicialização']
    ]
  },
  {
    id: 'falha-dns',
    numero: '#1047',
    urgencia: 'Baixa',
    requerente: 'Juliana Costa (Expedição)',
    equipamento: 'PAT-0264 · EXP-PC04 · 192.168.0.41',
    categoria: 'Rede > DNS',
    abertura: 'Hoje, 14:05',
    titulo: 'Site não abre pelo nome, mas o ping para 8.8.8.8 responde',
    area: 'Comandos',
    dificuldade: 'Iniciante',
    cenario:
      'Oi pessoal! Acho que a internet caiu aqui na minha máquina da expedição. Eu até consigo abrir nosso sistema interno digitando o número do IP no navegador, mas qualquer site normal falha com "Não é possível acessar esse site" (DNS_PROBE_FINISHED_BAD_CONFIG).',
    remoto: {
      disponivel: true,
      ferramenta: 'AnyDesk / RDP',
      alvo: 'EXP-PC04 (192.168.0.41)',
      sistema: 'Windows 11',
      acoes: [
        {
          id: 'r1',
          rotulo: 'Rodei ping e nslookup no Prompt da Juliana',
          icone: 'cmd',
          telaTitulo: 'Prompt de Comando · EXP-PC04',
          tipo: 'cmd',
          conteudo:
            'C:\\Users\\juliana>ping -n 2 8.8.8.8\nResposta de 8.8.8.8: bytes=32 tempo=14ms TTL=117\nResposta de 8.8.8.8: bytes=32 tempo=15ms TTL=117\n\nC:\\Users\\juliana>nslookup google.com\nServidor:  UnKnown\nAddress:  192.168.0.99\n*** Tempo limite esgotado para a solicitação a UnKnown.'
        },
        {
          id: 'r2',
          rotulo: 'Olhei as configurações de IPv4 da placa de rede',
          icone: 'rede',
          telaTitulo: 'Propriedades de Protocolo IP Versão 4 (TCP/IPv4)',
          tipo: 'painel',
          conteudo:
            '(x) Obter um endereço IP automaticamente (192.168.0.41)\n\n(x) Usar os seguintes endereços de servidor DNS:\n    Servidor DNS preferencial: 192.168.0.99\n    Servidor DNS alternativo:  (vazio)\n\nMinha anotação: achei o DNS fixado na mão para 192.168.0.99, que era um servidor antigo desligado na semana passada!'
        },
        {
          id: 'r3',
          rotulo: 'Testei um DNS alternativo (1.1.1.1) no nslookup',
          icone: 'cmd',
          telaTitulo: 'Prompt de Comando · Teste com nslookup',
          tipo: 'cmd',
          conteudo:
            'C:\\Users\\juliana>nslookup google.com 1.1.1.1\nServidor:  one.one.one.one\nAddress:  1.1.1.1\n\nNão é resposta autoritativa:\nNome:    google.com\nAddress:  142.250.79.46\n\nMinha conclusão: a internet está funcionando perfeitamente, só o DNS manual 192.168.0.99 é que está fora do ar.'
        }
      ]
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Rodei ping 8.8.8.8 no Prompt',
        tipo: 'cmd',
        resultado:
          'Disparando 8.8.8.8 com 32 bytes de dados:\nResposta de 8.8.8.8: bytes=32 tempo=14ms TTL=117\nResposta de 8.8.8.8: bytes=32 tempo=15ms TTL=117\n\nPacotes: Enviados = 4, Recebidos = 4, Perdidos = 0 (0% de perda)'
      },
      {
        id: 'p2',
        acao: 'Rodei nslookup google.com',
        tipo: 'cmd',
        resultado:
          'Servidor:  UnKnown\nAddress:  192.168.0.99\n\n*** Tempo limite esgotado para a solicitação a UnKnown (DNS request timed out).'
      },
      {
        id: 'p3',
        acao: 'Rodei ipconfig /all para conferir o DNS configurado',
        tipo: 'cmd',
        resultado:
          'Adaptador Ethernet Ethernet:\n   DHCP Habilitado . . . . . . . . : Sim\n   Endereço IPv4 . . . . . . . . . : 192.168.0.41\n   Gateway Padrão  . . . . . . . . : 192.168.0.1\n   Servidores DNS  . . . . . . . . : 192.168.0.99 (definido manualmente)'
      },
      {
        id: 'p4',
        acao: 'Testei nslookup google.com 1.1.1.1',
        tipo: 'cmd',
        resultado:
          'Servidor:  one.one.one.one\nAddress:  1.1.1.1\n\nNão é resposta autoritativa:\nNome:    google.com\nAddress:  142.250.79.46'
      }
    ],
    pergunta: 'Onde está o problema e como resolver rápido?',
    opcoes: [
      {
        id: 'a',
        texto: 'Troco o cabo do roteador porque a internet da empresa caiu.',
        correta: false,
        feedback:
          'Se a internet tivesse caído, o ping para 8.8.8.8 não responderia com 0% de perda em 14ms! O caminho até a internet está aberto.'
      },
      {
        id: 'b',
        texto: 'Volto o DNS da placa de rede para automático (ou coloco 1.1.1.1 / 8.8.8.8) e limpo o cache com ipconfig /flushdns.',
        correta: true,
        feedback:
          'Certíssimo! O ping para 8.8.8.8 provou que há internet, e o nslookup mostrou que o DNS manual 192.168.0.99 não responde, enquanto o 1.1.1.1 traduziu google.com na hora. Corrigindo o DNS na placa de rede e rodando ipconfig /flushdns, os sites voltam a abrir.'
      },
      {
        id: 'c',
        texto: 'Desinstalo e reinstalo o navegador porque ele está desatualizado.',
        correta: false,
        feedback:
          'O nslookup no Prompt de Comando também falhou usando o 192.168.0.99, então o problema não é do navegador, e sim da configuração de DNS do sistema.'
      },
      {
        id: 'd',
        texto: 'Troco a placa de rede do computador por defeito de hardware.',
        correta: false,
        feedback:
          'A placa de rede está enviando e recebendo pacotes normalmente, tanto para a rede interna quanto para 8.8.8.8 e 1.1.1.1. O ajuste aqui é puramente de configuração.'
      }
    ],
    aulas: [
      ['cmd-1', 'Comandos essenciais do Windows'],
      ['infra-4', 'Testes de rede no prompt'],
      ['linux-1', 'Primeiros passos no Linux']
    ]
  },
  {
    id: 'pasta-acesso-negado',
    numero: '#1048',
    urgencia: 'Alta',
    requerente: 'Patrícia Gomes (Financeiro)',
    equipamento: 'PAT-0310 · SRV-ARQ01 · 192.168.0.10',
    categoria: 'Servidores > Pastas de Rede',
    abertura: 'Hoje, 14:35',
    titulo: 'Usuária lê planilhas na pasta de rede, mas leva "Acesso negado" ao salvar',
    area: 'Sistema',
    dificuldade: 'Intermediário',
    cenario:
      'Oi pessoal, estou tentando atualizar minhas planilhas na pasta \\\\SRV-ARQ01\\Financeiro, mas está dando "Acesso negado" toda vez que tento salvar uma edição ou criar um arquivo novo. Para abrir e ler está funcionando normal.',
    remoto: {
      disponivel: true,
      ferramenta: 'RDP / AnyDesk',
      alvo: 'SRV-ARQ01 (192.168.0.10)',
      sistema: 'Windows Server',
      acoes: [
        {
          id: 'r1',
          rotulo: 'Conferi a aba Segurança (NTFS) no servidor',
          icone: 'painel',
          telaTitulo: 'Propriedades de Financeiro > Aba Segurança (NTFS)',
          tipo: 'painel',
          conteudo:
            'Pasta local: D:\\Compartilhamentos\\Financeiro\nGrupo: GRP_Financeiro\nPermissões NTFS: Modificar, Ler e executar, Listar conteúdo, Leitura, Gravação (Permitir)\n\nMinha anotação: aqui na aba Segurança (NTFS) o grupo GRP_Financeiro já tem permissão completa para editar e salvar.'
        },
        {
          id: 'r2',
          rotulo: 'Conferi a aba Compartilhamento (SMB)',
          icone: 'rede',
          telaTitulo: 'Propriedades de Financeiro > Aba Compartilhamento (SMB)',
          tipo: 'painel',
          conteudo:
            'Caminho de rede: \\\\SRV-ARQ01\\Financeiro\nGrupo: GRP_Financeiro\nPermissão de Compartilhamento (SMB): Somente Leitura\nPermissão Alterar / Controle Total: Desmarcada\n\nMinha conclusão: achei o bloqueio! Pela rede o Windows cruza NTFS e SMB e aplica a mais restritiva.'
        },
        {
          id: 'r3',
          rotulo: 'Chequei a conta da Patrícia no Active Directory',
          icone: 'painel',
          telaTitulo: 'Active Directory (ADUC) · Usuários e Grupos',
          tipo: 'painel',
          conteudo:
            'Usuário: patricia.gomes (Patrícia Gomes)\nStatus da conta: ATIVA\nMembro de: Usuários do Domínio, GRP_Financeiro\n\nMinha anotação: a conta patricia.gomes está ativa e corretamente dentro do grupo GRP_Financeiro no AD.'
        }
      ]
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Tentei salvar um arquivo na pasta \\\\SRV-ARQ01\\Financeiro pelo PC dela',
        tipo: 'olho',
        resultado:
          'Testei no computador da Patrícia: abri e li as planilhas sem erro, mas na hora de salvar ou criar um .txt simples apareceu "Acesso negado".'
      },
      {
        id: 'p2',
        acao: 'Conferi a aba Segurança (NTFS) da pasta no servidor SRV-ARQ01',
        tipo: 'olho',
        resultado:
          'Abri a aba Segurança de D:\\Compartilhamentos\\Financeiro no servidor e confirmei que o grupo GRP_Financeiro já tem Modificar e Gravação marcados.'
      },
      {
        id: 'p3',
        acao: 'Conferi a aba Compartilhamento (SMB) da pasta no servidor',
        tipo: 'olho',
        resultado:
          'Entrei em Compartilhamento Avançado > Permissões e vi que o grupo GRP_Financeiro só tem "Leitura" marcada; a caixa "Alterar" está desmarcada.'
      },
      {
        id: 'p4',
        acao: 'Rodei whoami /groups no Prompt da estação da Patrícia',
        tipo: 'cmd',
        resultado:
          'C:\\Users\\patricia.gomes>whoami /groups | findstr GRP_\nEMPRESA\\GRP_Financeiro   Grupo   S-1-5-21-381920-1104   Grupo habilitado'
      }
    ],
    pergunta: 'Por que a Patrícia não consegue salvar se o NTFS já libera Modificar?',
    opcoes: [
      {
        id: 'a',
        texto: 'Recrio a conta patricia.gomes no Active Directory porque ela foi desativada.',
        correta: false,
        feedback:
          'O ADUC e o comando whoami /groups mostraram que a conta está ativa e faz parte do grupo GRP_Financeiro. Se estivesse bloqueada, ela nem conseguiria abrir e ler as planilhas.'
      },
      {
        id: 'b',
        texto: 'Libero a permissão "Alterar" no Compartilhamento (SMB) para o GRP_Financeiro, pois pela rede prevalece a permissão mais restritiva entre NTFS e SMB.',
        correta: true,
        feedback:
          'Mandou bem! Essa é a pegadinha clássica de servidores Windows: quando o acesso vem pela rede (SMB), o sistema cruza as permissões de Compartilhamento e NTFS e aplica sempre a mais restritiva. Liberando "Alterar" no SMB (ou mantendo o controle fino no NTFS), ela volta a salvar na hora.'
      },
      {
        id: 'c',
        texto: 'Reinstalo o Excel no computador da Patrícia porque ele parou de gravar na rede.',
        correta: false,
        feedback:
          'Até um arquivo .txt simples pelo Bloco de Notas levou "Acesso negado" na pasta. O bloqueio está nas permissões do servidor SRV-ARQ01, não no Excel.'
      },
      {
        id: 'd',
        texto: 'Adiciono a Patrícia no grupo Administradores do Domínio para ela conseguir salvar.',
        correta: false,
        feedback:
          'Nunca dê permissão de Administrador do Domínio para resolver acesso a pasta! Isso viola o princípio do menor privilégio. O ajuste correto é apenas na permissão de Compartilhamento (SMB) da pasta Financeiro.'
      }
    ],
    aulas: [
      ['sys-ad-pastas', 'Active Directory e Pastas de Rede (SMB)'],
      ['ad-gpo', 'Usuários, Grupos, OUs e GPOs']
    ]
  },
  {
    id: 'spooler-travado',
    numero: '#1049',
    urgencia: 'Média',
    requerente: 'Diego Santos (Comercial)',
    equipamento: 'PAT-0144 · COM-PC05 · 192.168.0.52',
    categoria: 'Impressoras > Fila travada',
    abertura: 'Hoje, 15:10',
    titulo: 'PDF grande travou em "Excluindo" e segurou outros 14 documentos na fila',
    area: 'Sistema',
    dificuldade: 'Iniciante',
    cenario:
      'Gente, mandei imprimir um catálogo em PDF faz 40 minutos e ele ficou travado em "Excluindo" na fila aqui do meu PC. A impressora do Comercial está ligada e com papel, mas agora travou tudo e segurou outros 14 documentos da equipe sem sair nada.',
    remoto: {
      disponivel: true,
      ferramenta: 'AnyDesk / RDP',
      alvo: 'COM-PC05 (192.168.0.52)',
      sistema: 'Windows 11',
      acoes: [
        {
          id: 'r1',
          rotulo: 'Abri a Fila de Impressão no PC do Diego',
          icone: 'impressora',
          telaTitulo: 'Fila de Impressão · Brother Laser Comercial',
          tipo: 'painel',
          conteudo:
            'Documentos na fila: 15 arquivos presos\n1. catalogo_200mb.pdf | Status: Excluindo | 198 MB (travado há 40 min)\n2. proposta_comercial.pdf | Status: Na fila | 1,4 MB\n3. pedido_4412.docx | Status: Na fila | 420 KB\n\nMinha anotação: o primeiro PDF travou em "Excluindo" e está segurando os outros 14 arquivos atrás dele.'
        },
        {
          id: 'r2',
          rotulo: 'Olhei o Spooler no Serviços (services.msc)',
          icone: 'painel',
          telaTitulo: 'Serviços (services.msc) · Spooler de Impressão',
          tipo: 'painel',
          conteudo:
            'Serviço: Spooler de Impressão (Spooler)\nStatus: Em execução (travado ao descartar fila)\nTipo de inicialização: Automático\nPasta de spool: C:\\Windows\\System32\\spool\\PRINTERS\n\nMinha anotação: enquanto o serviço Spooler continuar rodando, o Windows segura travados os arquivos temporários (.SPL e .SHD) na pasta PRINTERS.'
        },
        {
          id: 'r3',
          rotulo: 'Limpei a fila e reiniciei o Spooler no Prompt',
          icone: 'cmd',
          telaTitulo: 'Prompt de Comando (Administrador) · COM-PC05',
          tipo: 'cmd',
          conteudo:
            'C:\\Windows\\System32>net stop spooler\nO serviço de Spooler de Impressão está sendo finalizado.\nO serviço de Spooler de Impressão foi finalizado com êxito.\n\nC:\\Windows\\System32>del /Q /F C:\\Windows\\System32\\spool\\PRINTERS\\*.*\n\nC:\\Windows\\System32>net start spooler\nO serviço de Spooler de Impressão foi iniciado com êxito.\n\nMinha conclusão: limpei a fila e destravei o Spooler sem nem precisar reiniciar o PC!'
        }
      ]
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Testei ping no IP da impressora pelo Prompt',
        tipo: 'cmd',
        resultado:
          'C:\\Users\\diego>ping -n 2 192.168.0.60\nResposta de 192.168.0.60: bytes=32 tempo=1ms TTL=64\nResposta de 192.168.0.60: bytes=32 tempo=2ms TTL=64'
      },
      {
        id: 'p2',
        acao: 'Abri a Fila de Impressão no Windows do Diego',
        tipo: 'olho',
        resultado:
          'Vi 15 documentos acumulados atrás do catalogo_200mb.pdf, que não sai do status "Excluindo" mesmo quando clico em Cancelar.'
      },
      {
        id: 'p3',
        acao: 'Tentei apagar os arquivos em C:\\Windows\\System32\\spool\\PRINTERS pelo Explorer',
        tipo: 'olho',
        resultado:
          'Tentei excluir direto pela pasta, mas o Windows bloqueou avisando que o arquivo está em uso pelo serviço Spooler de Impressão.'
      },
      {
        id: 'p4',
        acao: 'Conferi o serviço Spooler de Impressão no services.msc',
        tipo: 'olho',
        resultado:
          'Abri o services.msc e vi o Spooler de Impressão em execução, mas travado tentando processar o trabalho corrompido dentro da pasta PRINTERS.'
      }
    ],
    pergunta: 'Como destravar essa fila de impressão de forma limpa e rápida?',
    opcoes: [
      {
        id: 'a',
        texto: 'Troco o cabo de rede da impressora porque ela perdeu comunicação com a rede.',
        correta: false,
        feedback:
          'A impressora respondeu ao ping em 1ms sem perda de pacotes. A comunicação de rede está ótima; o travamento está na fila local do Windows.'
      },
      {
        id: 'b',
        texto: 'Paro o serviço do Spooler (net stop spooler), limpo os arquivos presos em C:\\Windows\\System32\\spool\\PRINTERS e inicio o serviço novamente (net start spooler).',
        correta: true,
        feedback:
          'Na mosca! Quando um trabalho trava em "Excluindo", o Spooler segura os arquivos .SPL e .SHD abertos. Parando o serviço, limpando a pasta PRINTERS e subindo o Spooler de novo, a fila volta zerada e pronta para imprimir.'
      },
      {
        id: 'c',
        texto: 'Formato o COM-PC05 porque o Windows 11 corrompeu o suporte a arquivos PDF.',
        correta: false,
        feedback:
          'Formatar por causa de uma fila de impressão travada seria exagero total. Esse problema se resolve em menos de um minuto limpando o Spooler.'
      },
      {
        id: 'd',
        texto: 'Desinstalo os navegadores do computador para liberar memória RAM.',
        correta: false,
        feedback:
          'Fechar ou remover navegadores não destrava o arquivo corrompido que ficou preso dentro da pasta de spool do Windows.'
      }
    ],
    aulas: [
      ['sys-impressoras', 'Impressoras de rede e Spooler'],
      ['cmd-1', 'Comandos essenciais do Windows']
    ]
  },
  {
    id: 'email-spam-dns',
    numero: '#1050',
    urgencia: 'Alta',
    requerente: 'Renata Oliveira (Diretoria)',
    equipamento: 'DNS · empresa.com.br · 192.168.0.1',
    categoria: 'E-mail > Entrega e DNS',
    abertura: 'Hoje, 15:48',
    titulo: 'Depois da troca do servidor de e-mail, todos os orçamentos caem no Spam',
    area: 'Rede',
    dificuldade: 'Intermediário',
    cenario:
      'Pessoal, preciso de ajuda urgente! Ontem trocaram o servidor de e-mail da empresa. Eu continuo recebendo mensagens normalmente, mas hoje vários clientes me avisaram que todos os meus orçamentos estão caindo direto no Spam, e alguns provedores até devolveram a mensagem recusada.',
    remoto: {
      disponivel: true,
      ferramenta: 'SSH / Web',
      alvo: 'Painel DNS / Terminal (empresa.com.br)',
      sistema: 'Painel DNS / Linux',
      acoes: [
        {
          id: 'r1',
          rotulo: 'Consultei o registro MX (nslookup -type=mx)',
          icone: 'cmd',
          telaTitulo: 'Terminal · nslookup -type=mx empresa.com.br',
          tipo: 'cmd',
          conteudo:
            'admin@dns-srv:~$ nslookup -type=mx empresa.com.br\nResposta não autoritativa:\nempresa.com.br  MX preference = 10, mail exchanger = mail-novo.empresa.com.br\nmail-novo.empresa.com.br  internet address = 203.0.113.50\n\nMinha conclusão: o registro MX já está atualizado apontando para o servidor novo (203.0.113.50), por isso o recebimento funciona.'
        },
        {
          id: 'r2',
          rotulo: 'Consultei os registros TXT de SPF e DKIM',
          icone: 'cmd',
          telaTitulo: 'Terminal · nslookup -type=txt empresa.com.br',
          tipo: 'cmd',
          conteudo:
            'admin@dns-srv:~$ nslookup -type=txt empresa.com.br\nResposta não autoritativa:\nempresa.com.br  text = "v=spf1 ip4:198.51.100.20 -all"\n\nadmin@dns-srv:~$ nslookup -type=txt default._domainkey.empresa.com.br\n*** Nenhum registro TXT (DKIM) encontrado.\n\nMinha anotação: achei o problema! O SPF ainda só autoriza o IP velho (198.51.100.20), não inclui o novo (203.0.113.50), e não tem nenhum registro DKIM publicado.'
        },
        {
          id: 'r3',
          rotulo: 'Analisei o cabeçalho de um e-mail devolvido',
          icone: 'painel',
          telaTitulo: 'Cabeçalho do e-mail devolvido · Análise de Autenticação',
          tipo: 'painel',
          conteudo:
            'Servidor remetente: mail-novo.empresa.com.br (203.0.113.50)\nSPF: FAIL (IP 203.0.113.50 não autorizado no registro TXT do domínio)\nDKIM: NONE (mensagem enviada sem assinatura DKIM válida)\nDMARC: FAIL (encaminhado para Spam ou recusado pelo destino)\n\nMinha conclusão: sem o SPF atualizado e sem DKIM, os provedores dos clientes tratam nosso novo servidor como remetente não autorizado.'
        }
      ]
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Consultei o registro MX com nslookup -type=mx empresa.com.br',
        tipo: 'cmd',
        resultado:
          'Conferi o MX e ele já aponta para mail-novo.empresa.com.br (203.0.113.50), por isso continuamos recebendo e-mails normalmente.'
      },
      {
        id: 'p2',
        acao: 'Consultei os registros TXT com nslookup -type=txt empresa.com.br',
        tipo: 'cmd',
        resultado:
          'Vi que o registro SPF publicado ainda está como "v=spf1 ip4:198.51.100.20 -all", listando apenas o IP do servidor antigo.'
      },
      {
        id: 'p3',
        acao: 'Chequei se existe chave DKIM publicada no DNS do domínio',
        tipo: 'cmd',
        resultado:
          'Consultei default._domainkey.empresa.com.br e não encontrei nenhum registro TXT; esqueceram de publicar o DKIM na migração.'
      },
      {
        id: 'p4',
        acao: 'Analisei o cabeçalho de um e-mail devolvido',
        tipo: 'olho',
        resultado:
          'Abri o código-fonte do e-mail recusado e vi no cabeçalho Authentication-Results o aviso de SPF: FAIL e DKIM: NONE para o IP 203.0.113.50.'
      }
    ],
    pergunta: 'O que faltou configurar na troca do servidor de e-mail e qual é a solução?',
    opcoes: [
      {
        id: 'a',
        texto: 'Volto o registro MX para o servidor antigo, já que o MX controla quem pode enviar e-mails.',
        correta: false,
        feedback:
          'O registro MX indica onde entregar os e-mails recebidos pelo domínio, não quem está autorizado a enviar. Quem valida o envio são os registros SPF e DKIM.'
      },
      {
        id: 'b',
        texto: 'Atualizo o registro TXT de SPF no DNS para incluir o IP do servidor novo (203.0.113.50) e publico a chave pública DKIM dele.',
        correta: true,
        feedback:
          'Perfeito! O registro SPF diz ao mundo quais servidores podem enviar e-mails em nome de empresa.com.br, e o DKIM assina criptograficamente cada mensagem. Atualizando o SPF com o novo IP e publicando o DKIM no DNS, a autenticação volta a passar e os orçamentos saem do Spam.'
      },
      {
        id: 'c',
        texto: 'Reinstalo o programa de e-mail nos computadores da diretoria porque o envio está corrompido.',
        correta: false,
        feedback:
          'O problema acontece no nível do domínio e do DNS externo (SPF: FAIL / DKIM: NONE), não nos computadores individuais dos usuários.'
      },
      {
        id: 'd',
        texto: 'Troco o DNS interno do roteador da empresa para 8.8.8.8.',
        correta: false,
        feedback:
          'O DNS do roteador local só afeta as consultas feitas de dentro do escritório. O que os clientes consultam para validar nossos e-mails é a zona DNS pública do domínio empresa.com.br.'
      }
    ],
    aulas: [
      ['srv-email', 'E-mail corporativo: MX, SPF, DKIM e DMARC'],
      ['infra-enderecos', 'IP, DHCP, Gateway, DNS e Proxy']
    ]
  }
];
