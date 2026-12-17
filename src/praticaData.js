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
      'O computador do financeiro amanheceu sem acesso à internet. Os outros PCs da sala e o Wi-Fi nos celulares continuam funcionando normalmente, mas nessa máquina o Windows mostra um globo no canto da tela com o aviso "Sem internet".',
    remoto: {
      disponivel: true,
      ferramenta: 'SSH / Web',
      alvo: 'Roteador e Switch (192.168.0.1)',
      sistema: 'Painel do Roteador',
      acoes: [
        {
          id: 'r1',
          rotulo: 'Status das portas do switch',
          icone: 'painel',
          telaTitulo: 'SW-FIN-01 · Status das Portas Ethernet',
          tipo: 'painel',
          conteudo:
            'Porta 05 (FIN-PC05): ATIVA · 1000 Mbps Full Duplex\nPorta 06 (FIN-PC06): ATIVA · 1000 Mbps Full Duplex\nPorta 07 (FIN-PC07): SEM SINAL (Link Down) · Cabo desconectado\nPorta 08 (FIN-PC08): ATIVA · 1000 Mbps Full Duplex'
        },
        {
          id: 'r2',
          rotulo: 'Tabela DHCP do roteador',
          icone: 'rede',
          telaTitulo: 'Roteador 192.168.0.1 · Concessões DHCP Ativas',
          tipo: 'painel',
          conteudo:
            '192.168.0.21  FIN-PC05  Ativo  (expira em 21h)\n192.168.0.24  FIN-PC06  Ativo  (expira em 19h)\n192.168.0.29  FIN-PC08  Ativo  (expira em 22h)\n\nObservação: o hostname FIN-PC07 não aparece em nenhuma concessão DHCP ativa hoje.'
        },
        {
          id: 'r3',
          rotulo: 'Testar ping para FIN-PC07',
          icone: 'cmd',
          telaTitulo: 'Diagnóstico SSH · root@roteador-escritorio:~#',
          tipo: 'cmd',
          conteudo:
            'root@roteador:~# ping -c 3 192.168.0.27\nPING 192.168.0.27 (192.168.0.27): 56 data bytes\n--- 192.168.0.27 ping statistics ---\n3 packets transmitted, 0 packets received, 100% packet loss\n\nConclusão: o PC não responde pela rede. O acesso remoto direto ao PC não conecta porque falta enlace físico na porta 07.'
        }
      ]
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Rodar ipconfig no PC',
        tipo: 'cmd',
        resultado:
          'Adaptador Ethernet Ethernet:\n\n   Sufixo DNS específico de conexão . . . :\n   Endereço IPv4 de Configuração Automática : 169.254.42.11\n   Máscara de Sub-rede . . . . . . . . . . . : 255.255.0.0\n   Gateway Padrão . . . . . . . . . . . . . :'
      },
      {
        id: 'p2',
        acao: 'Olhar a luz da placa de rede atrás do PC',
        tipo: 'olho',
        resultado:
          'Os LEDs da entrada RJ45 atrás do gabinete estão totalmente apagados, mesmo com o cabo encaixado na placa de rede.'
      },
      {
        id: 'p3',
        acao: 'Checar a porta 07 no rack da sala',
        tipo: 'olho',
        resultado:
          'O ponto da mesa está identificado como 07 no patch panel. Olhando no rack, o patch cord da porta 07 está solto e caído no fundo do gabinete.'
      },
      {
        id: 'p4',
        acao: 'Rodar ping 192.168.0.1 no Prompt',
        tipo: 'cmd',
        resultado:
          'Disparando 192.168.0.1 com 32 bytes de dados:\nPING: falha na transmissão. Falha geral.\n\nEstatísticas do Ping para 192.168.0.1:\n    Pacotes: Enviados = 4, Recebidos = 0, Perdidos = 4 (100% de perda)'
      }
    ],
    pergunta: 'Qual é a causa mais provável e o que você faz primeiro?',
    opcoes: [
      {
        id: 'a',
        texto: 'Ligar para a operadora de internet reclamando de queda no link.',
        correta: false,
        feedback:
          'Calma antes de ligar para a operadora! O Wi-Fi do celular e os outros computadores da sala estão navegando bem, então o link externo está no ar. O problema é local, entre esse PC e a rede interna.'
      },
      {
        id: 'b',
        texto: 'Formatar o Windows porque o driver da placa de rede corrompeu.',
        correta: false,
        feedback:
          'Formatar seria um tiro de canhão sem nem checar o cabo. O IP 169.254.x.x (APIPA) mostra que a placa de rede está ativa no Windows, mas não recebeu resposta do roteador porque o enlace físico está desconectado.'
      },
      {
        id: 'c',
        texto: 'Reconectar o patch cord da porta 07 no switch e conferir se o PC pega um IP válido.',
        correta: true,
        feedback:
          'Na mosca! O endereço 169.254.42.11 com gateway vazio é o sinal clássico de que o PC não conseguiu falar com o servidor DHCP. Com o LED apagado e o patch cord da porta 07 solto no rack, basta religar o cabo no switch e conferir com ipconfig se voltou para a faixa 192.168.x.x.'
      },
      {
        id: 'd',
        texto: 'Trocar o DNS do Windows para 8.8.8.8 nas configurações da placa.',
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
      'Alguém resolveu organizar os cabos do rack do escritório na hora do almoço. Dois minutos depois, nenhum computador abre sites, o sistema interno parou e até o Wi-Fi corporativo ficou travado.',
    remoto: {
      disponivel: false,
      motivo:
        'A tempestade de broadcast derrubou o switch inteiro e deixou toda a rede local sem resposta. Não há comunicação para acesso remoto: precisa ir presencialmente até o rack.'
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Olhar as luzes do switch no rack',
        tipo: 'olho',
        resultado:
          'Todos os LEDs de atividade do switch estão piscando juntos, em sincronia e em ritmo frenético, mesmo sem ninguém transferindo arquivos.'
      },
      {
        id: 'p2',
        acao: 'Seguir os patch cords que foram mexidos no switch',
        tipo: 'olho',
        resultado:
          'Um cabo amarelo curto sai da porta 11 do switch, passa pelo organizador lateral e entra direto na porta 14 do mesmo switch.'
      },
      {
        id: 'p3',
        acao: 'Rodar ping 192.168.0.1 de um computador da sala',
        tipo: 'cmd',
        resultado:
          'Disparando 192.168.0.1 com 32 bytes de dados:\nEsgotado o tempo limite do pedido.\nResposta de 192.168.0.1: bytes=32 tempo=842ms TTL=64\nEsgotado o tempo limite do pedido.\nEsgotado o tempo limite do pedido.'
      },
      {
        id: 'p4',
        acao: 'Testar um notebook ligado direto no modem da operadora',
        tipo: 'olho',
        resultado:
          'Fora do switch, ligado direto no modem, o notebook navega rápido e sem perda de pacotes.'
      }
    ],
    pergunta: 'O que derrubou a rede toda e qual é a ação imediata?',
    opcoes: [
      {
        id: 'a',
        texto: 'Um loop no switch causado pelo cabo ligando duas portas dele mesmo. Desconecte esse cabo imediatamente.',
        correta: true,
        feedback:
          'Exatamente! Quando um cabo liga duas portas do mesmo switch (sem proteção STP ativa), os quadros de broadcast ficam rodando em círculo sem parar e derrubam a rede inteira. Tirar o cabo entre as portas 11 e 14 resolve o problema em segundos.'
      },
      {
        id: 'b',
        texto: 'O switch queimou com estática na hora da limpeza e precisa ser trocado.',
        correta: false,
        feedback:
          'Antes de condenar o switch, olhe o comportamento dos LEDs e os cabos. Luzes piscando todas juntas sem parar depois de mexer nos cabos é a cara de um loop de rede, não de equipamento queimado.'
      },
      {
        id: 'c',
        texto: 'A operadora bloqueou o escritório por excesso de aparelhos conectados.',
        correta: false,
        feedback:
          'O teste direto no modem provou que a internet externa está ótima. O gargalo está dentro da rede local, no switch que ficou sobrecarregado pelo loop.'
      },
      {
        id: 'd',
        texto: 'Reiniciar todos os computadores da sala para limpar o cache de rede.',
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
      'A impressora de rede da recepção funciona bem durante a semana, mas quase toda segunda-feira ninguém consegue imprimir. No Windows ela aparece como "Offline", mesmo ligada e com o cabo de rede firme.',
    remoto: {
      disponivel: true,
      ferramenta: 'AnyDesk / RDP',
      alvo: 'REC-PC02 (192.168.0.34)',
      sistema: 'Windows 11',
      acoes: [
        {
          id: 'r1',
          rotulo: 'Impressoras e Dispositivos',
          icone: 'impressora',
          telaTitulo: 'Propriedades de HP LaserJet Recepção > Aba Portas',
          tipo: 'painel',
          conteudo:
            'Impressora: HP LaserJet Pro M404dn (Recepção)\nStatus na fila: Offline (3 documentos aguardando)\nPorta marcada: Standard TCP/IP Port -> 192.168.0.41\n\nAtenção: o Windows continua apontando para o IP 192.168.0.41.'
        },
        {
          id: 'r2',
          rotulo: 'Prompt de Comando (ping)',
          icone: 'cmd',
          telaTitulo: 'Prompt de Comando · REC-PC02',
          tipo: 'cmd',
          conteudo:
            'C:\\Users\\marcos>ping -n 2 192.168.0.41\nDisparando 192.168.0.41 com 32 bytes de dados:\nEsgotado o tempo limite do pedido.\nEsgotado o tempo limite do pedido.\n\nC:\\Users\\marcos>ping -n 2 192.168.0.58\nResposta de 192.168.0.58: bytes=32 tempo=2ms TTL=64\nResposta de 192.168.0.58: bytes=32 tempo=2ms TTL=64'
        },
        {
          id: 'r3',
          rotulo: 'Painel do Roteador (DHCP)',
          icone: 'painel',
          telaTitulo: 'Navegador · http://192.168.0.1/dhcp',
          tipo: 'painel',
          conteudo:
            'Faixa DHCP ativa: 192.168.0.20 até 192.168.0.150\nTempo de empréstimo (Lease Time): 24 horas\n\nDispositivo encontrado:\n  Nome: HP-M404-RECEPCAO\n  MAC: 3C-2A-F4-18-9B-02\n  IP atual: 192.168.0.58 (Dinâmico)\n  Reserva de IP fixo: Nenhuma cadastrada'
        }
      ]
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Imprimir a página de rede no painel da impressora',
        tipo: 'olho',
        resultado:
          'Folha de configuração: Endereço IPv4 atual 192.168.0.58 (obtido automaticamente via DHCP) | MAC: 3C-2A-F4-18-9B-02.'
      },
      {
        id: 'p2',
        acao: 'Ver qual IP está configurado na fila do Windows',
        tipo: 'olho',
        resultado:
          'Em Propriedades da Impressora > Portas, o Windows está tentando mandar os documentos para o IP 192.168.0.41.'
      },
      {
        id: 'p3',
        acao: 'Testar ping nos dois IPs pelo Prompt',
        tipo: 'cmd',
        resultado:
          'C:\\Users\\Aluno>ping -n 2 192.168.0.41\nEsgotado o tempo limite do pedido.\n\nC:\\Users\\Aluno>ping -n 2 192.168.0.58\nResposta de 192.168.0.58: bytes=32 tempo=2ms TTL=64'
      },
      {
        id: 'p4',
        acao: 'Conferir o DHCP no painel do roteador',
        tipo: 'olho',
        resultado:
          'O roteador distribui IPs de 192.168.0.20 a 192.168.0.150, mas não há nenhuma reserva de DHCP cadastrada para o MAC da impressora.'
      }
    ],
    pergunta: 'Por que ela some toda semana e como resolver de vez?',
    opcoes: [
      {
        id: 'a',
        texto: 'O cabo de rede da impressora está com mau contato e precisa ser crimpado de novo.',
        correta: false,
        feedback:
          'O ping para 192.168.0.58 respondeu em 2ms sem nenhuma perda, então o cabo e a placa de rede da impressora estão ótimos. O problema é de endereçamento, não físico.'
      },
      {
        id: 'b',
        texto: 'O IP dela muda pelo DHCP. Crie uma reserva no roteador pelo MAC (ou defina um IP fixo fora da faixa DHCP) e atualize a porta no Windows.',
        correta: true,
        feedback:
          'Isso aí! Quando a impressora desliga no fim de semana, o empréstimo do DHCP vence e na segunda ela pega outro IP. Reservando um IP fixo para o MAC dela no roteador, ela sempre volta no mesmo endereço e para de ficar offline.'
      },
      {
        id: 'c',
        texto: 'O driver da impressora expira a cada sete dias e precisa ser reinstalado.',
        correta: false,
        feedback:
          'Drivers não expiram semanalmente. Quando alguém reinstala a impressora, o assistente só encontra o novo IP por sorte, até a próxima troca do DHCP derrubar tudo de novo.'
      },
      {
        id: 'd',
        texto: 'Desligar o DHCP do roteador para que nenhum aparelho mude de IP na empresa.',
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
      'Um computador de mesa foi mudado de mesa agora há pouco. Ao apertar o botão power, as ventoinhas giram e os LEDs do gabinete acendem, mas o monitor mostra "Sem sinal" e entra em espera.',
    remoto: {
      disponivel: true,
      ferramenta: 'AnyDesk / RDP',
      alvo: 'COM-PC11 (192.168.0.48)',
      sistema: 'Windows 11',
      acoes: [
        {
          id: 'r1',
          rotulo: 'Gerenciador de Dispositivos',
          icone: 'painel',
          telaTitulo: 'Gerenciador de Dispositivos · Adaptadores de Vídeo',
          tipo: 'painel',
          conteudo:
            'Adaptadores de vídeo:\n  [OK] NVIDIA GeForce GTX 1650 (Placa dedicada ativa)\n\nNota técnica: o Windows subiu normalmente e a placa de vídeo dedicada está funcionando sem erro. A saída de vídeo da placa-mãe fica desativada quando há GPU dedicada instalada.'
        },
        {
          id: 'r2',
          rotulo: 'Configurações de Vídeo',
          icone: 'rede',
          telaTitulo: 'Configurações do Windows > Sistema > Tela',
          tipo: 'painel',
          conteudo:
            'Monitores físicos detectados na placa de vídeo: Nenhum monitor conectado na saída da GPU.\nSessão atual exibida via driver virtual de Acesso Remoto.\n\nDica: o computador ligou e carregou o Windows certinho, só não tem cabo de monitor plugado na placa de vídeo!'
        },
        {
          id: 'r3',
          rotulo: 'Prompt de Comando (tempo ligado)',
          icone: 'cmd',
          telaTitulo: 'Prompt de Comando · COM-PC11',
          tipo: 'cmd',
          conteudo:
            'C:\\Users\\anapaula>systeminfo | findstr /B /C:"Nome do host" /C:"Tempo de Inicialização"\nNome do host:                      COM-PC11\nTempo de Inicialização do Sistema: Hoje, 09:41:12\n\nConclusão: o PC completou o POST e iniciou o Windows normalmente. O problema não é fonte, RAM nem sistema.'
        }
      ]
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Olhar atrás do gabinete onde o cabo do monitor foi ligado',
        tipo: 'olho',
        resultado:
          'O PC tem uma placa de vídeo dedicada instalada nos slots de baixo, mas o cabo HDMI do monitor foi encaixado na saída da placa-mãe, lá em cima.'
      },
      {
        id: 'p2',
        acao: 'Testar o monitor com outro notebook',
        tipo: 'olho',
        resultado:
          'Ligando um notebook no mesmo monitor com o mesmo cabo HDMI, a imagem aparece limpa na hora.'
      },
      {
        id: 'p3',
        acao: 'Apertar Num Lock e Caps Lock no teclado',
        tipo: 'olho',
        resultado:
          'Cerca de 20 segundos após ligar, os LEDs de Num Lock e Caps Lock acendem e apagam normalmente quando você aperta as teclas.'
      },
      {
        id: 'p4',
        acao: 'Abrir a lateral e olhar placa de vídeo e memórias',
        tipo: 'olho',
        resultado:
          'A placa de vídeo está bem encaixada com o cabo de energia conectado, e os pentes de memória RAM estão firmes nas travas.'
      }
    ],
    pergunta: 'O que está acontecendo e qual é o primeiro passo?',
    opcoes: [
      {
        id: 'a',
        texto: 'O cabo HDMI foi ligado na placa-mãe em vez da placa de vídeo dedicada. Mude o cabo para a saída da placa de vídeo.',
        correta: true,
        feedback:
          'Acertou em cheio! Esse é um clássico depois de mudar o PC de lugar. Quando há placa de vídeo dedicada (ou processador sem vídeo integrado), a saída da placa-mãe fica desativada. O teclado respondendo ao Num Lock e o acesso remoto funcionando já entregaram que o PC subiu normalmente.'
      },
      {
        id: 'b',
        texto: 'A fonte ATX queimou e não tem força para mandar imagem ao monitor.',
        correta: false,
        feedback:
          'Se a fonte estivesse morta ou sem alimentar a placa, as ventoinhas não manteriam o PC ligado e o teclado nem responderia ao Num Lock. Sempre olhe os cabos externos antes de condenar a fonte.'
      },
      {
        id: 'c',
        texto: 'O monitor estragou no transporte e precisa ser substituído.',
        correta: false,
        feedback:
          'O teste com o notebook já descartou o monitor e o cabo HDMI. Os dois funcionaram perfeitamente.'
      },
      {
        id: 'd',
        texto: 'Tirar o processador do soquete para limpar os contatos.',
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
      'Um notebook chegou na mesa com o relato de que "não dá tela". Quando você aperta o botão power, o LED de energia acende, a ventoinha gira normalmente e o LED do disco pisca, mas o visor continua escuro.',
    remoto: {
      disponivel: false,
      motivo:
        'Notebook está fisicamente na bancada fora da rede corporativa e sem sessão aberta. Como a suspeita envolve tela, cabo flat ou backlight, o diagnóstico precisa ser presencial.'
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Conectar um monitor externo na saída HDMI',
        tipo: 'olho',
        resultado:
          'Poucos segundos depois de plugar o HDMI, a tela de login do Windows aparece normalmente no monitor externo.'
      },
      {
        id: 'p2',
        acao: 'Jogar a lanterna do celular bem de perto na tela do notebook',
        tipo: 'olho',
        resultado:
          'Iluminando o painel de lado, dá para ver bem fraquinho o papel de parede e o relógio do Windows no fundo escuro.'
      },
      {
        id: 'p3',
        acao: 'Medir a tensão do carregador com o multímetro',
        tipo: 'medida',
        resultado:
          '19,48 V DC na ponta do plugue. O carregador está entregando a tensão nominal direitinho.'
      },
      {
        id: 'p4',
        acao: 'Movimentar a tampa devagar observando o visor',
        tipo: 'olho',
        resultado:
          'A iluminação não pisca nem volta em nenhum ângulo, mantendo a imagem escura no painel interno.'
      }
    ],
    pergunta: 'O que esse conjunto de testes mostra sobre o defeito?',
    opcoes: [
      {
        id: 'a',
        texto: 'A placa-mãe morreu e o processador não está inicializando.',
        correta: false,
        feedback:
          'Se a placa-mãe não estivesse inicializando, não haveria Windows rodando no monitor externo! O HDMI provou que placa, processador, memória e sistema estão funcionando.'
      },
      {
        id: 'b',
        texto: 'O defeito está na iluminação da tela interna (backlight), no cabo flat ou no circuito que alimenta o backlight, não na placa-mãe inteira.',
        correta: true,
        feedback:
          'Excelente leitura! Ver imagem no monitor externo descarta falha geral da placa, e enxergar a imagem fraquinha com a lanterna prova que o LCD está desenhando a imagem, mas sem luz de fundo (backlight). O foco agora é inspecionar cabo flat, conector da tela e o próprio painel.'
      },
      {
        id: 'c',
        texto: 'O carregador está fraco e por isso não consegue acender a tela.',
        correta: false,
        feedback:
          'Você mediu 19,48 V no carregador e o notebook ligou o sistema inteiro sem desligar. O carregador está em ordem.'
      },
      {
        id: 'd',
        texto: 'O SSD queimou e impediu a imagem de aparecer no painel.',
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
      'O relógio do PC atrasava todo dia, então trocaram a pilha CR2032 da placa-mãe. Agora o computador liga, passa pelo logo da fabricante, mas para numa tela preta com a mensagem "Reboot and Select proper Boot device".',
    remoto: {
      disponivel: false,
      motivo:
        'A máquina trava antes de carregar o Windows (sem sistema operacional e sem rede ativa). Acesso remoto só funciona depois que o sistema sobe, então o ajuste na BIOS precisa ser presencial.'
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Entrar na BIOS/UEFI e checar os discos detectados',
        tipo: 'olho',
        resultado:
          'Na aba Storage, o SSD NVMe de 500 GB aparece normalmente com o nome completo do modelo.'
      },
      {
        id: 'p2',
        acao: 'Olhar o modo de boot e a data na BIOS/UEFI',
        tipo: 'olho',
        resultado:
          'A data voltou para 01/01/2020 e o Boot Mode voltou para "Legacy / CSM" (configuração padrão de fábrica dessa placa).'
      },
      {
        id: 'p3',
        acao: 'Checar a ordem de inicialização (Boot Priority)',
        tipo: 'olho',
        resultado:
          'A opção "Windows Boot Manager" não aparece na lista de boot enquanto o modo Legacy está ligado.'
      },
      {
        id: 'p4',
        acao: 'Ver o formato de partição do disco pelo pendrive de recuperação',
        tipo: 'cmd',
        resultado:
          'DISKPART> list disk\n\n  Disco ###  Status      Tamanho  Livre   Din  GPT\n  ---------  ----------  -------  ------  ---  ---\n  Disco 0    Online       465 GB     0 B        *'
      }
    ],
    pergunta: 'Por que o Windows parou de subir e como corrigir?',
    opcoes: [
      {
        id: 'a',
        texto: 'O SSD queimou na hora da troca da pilha e todos os arquivos foram perdidos.',
        correta: false,
        feedback:
          'Calma, os arquivos estão salvos! Tanto a BIOS quanto o diskpart enxergaram o SSD direitinho, com o asterisco na coluna GPT intacto.'
      },
      {
        id: 'b',
        texto: 'Tirar a pilha zerou a CMOS e voltou o boot para Legacy num disco GPT. Mude o modo de boot para UEFI, acerte data e hora e salve.',
        correta: true,
        feedback:
          'Perfeito! Quando a pilha sai, a placa-mãe volta às configurações de fábrica. Como o Windows foi instalado em disco GPT (que usa partição EFI), ele só sobe em modo UEFI. Voltando para UEFI, o "Windows Boot Manager" reaparece e o PC inicia normal.'
      },
      {
        id: 'c',
        texto: 'Formatar o SSD e instalar o Windows do zero porque a pilha apagou o sistema.',
        correta: false,
        feedback:
          'A pilha CR2032 só mantém a memória de configuração da placa-mãe (CMOS) e o relógio, ela nunca apaga arquivos do SSD. Não precisa formatar nada!'
      },
      {
        id: 'd',
        texto: 'Colocar a pilha velha de volta porque a nova tem tensão diferente.',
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
      'Um computador abre o sistema interno digitando o IP no navegador, mas qualquer site comum falha com erro de "Não é possível acessar esse site" (DNS_PROBE_FINISHED_BAD_CONFIG). O usuário acha que a internet caiu.',
    remoto: {
      disponivel: true,
      ferramenta: 'AnyDesk / RDP',
      alvo: 'EXP-PC04 (192.168.0.41)',
      sistema: 'Windows 11',
      acoes: [
        {
          id: 'r1',
          rotulo: 'Prompt de Comando (ping e nslookup)',
          icone: 'cmd',
          telaTitulo: 'Prompt de Comando · EXP-PC04',
          tipo: 'cmd',
          conteudo:
            'C:\\Users\\juliana>ping -n 2 8.8.8.8\nResposta de 8.8.8.8: bytes=32 tempo=14ms TTL=117\nResposta de 8.8.8.8: bytes=32 tempo=15ms TTL=117\n\nC:\\Users\\juliana>nslookup google.com\nServidor:  UnKnown\nAddress:  192.168.0.99\n*** Tempo limite esgotado para a solicitação a UnKnown.'
        },
        {
          id: 'r2',
          rotulo: 'Configurações de Rede (IPv4)',
          icone: 'rede',
          telaTitulo: 'Propriedades de Protocolo IP Versão 4 (TCP/IPv4)',
          tipo: 'painel',
          conteudo:
            '(x) Obter um endereço IP automaticamente (192.168.0.41)\n\n(x) Usar os seguintes endereços de servidor DNS:\n    Servidor DNS preferencial: 192.168.0.99\n    Servidor DNS alternativo:  (vazio)\n\nAtenção: o IP 192.168.0.99 era um servidor antigo que foi desligado na semana passada!'
        },
        {
          id: 'r3',
          rotulo: 'Testar DNS alternativo (1.1.1.1)',
          icone: 'cmd',
          telaTitulo: 'Prompt de Comando · Teste com nslookup',
          tipo: 'cmd',
          conteudo:
            'C:\\Users\\juliana>nslookup google.com 1.1.1.1\nServidor:  one.one.one.one\nAddress:  1.1.1.1\n\nNão é resposta autoritativa:\nNome:    google.com\nAddress:  142.250.79.46\n\nConclusão: a internet funciona perfeitamente, só o DNS manual 192.168.0.99 está fora do ar.'
        }
      ]
    },
    pistas: [
      {
        id: 'p1',
        acao: 'Rodar ping 8.8.8.8 no Prompt',
        tipo: 'cmd',
        resultado:
          'Disparando 8.8.8.8 com 32 bytes de dados:\nResposta de 8.8.8.8: bytes=32 tempo=14ms TTL=117\nResposta de 8.8.8.8: bytes=32 tempo=15ms TTL=117\n\nPacotes: Enviados = 4, Recebidos = 4, Perdidos = 0 (0% de perda)'
      },
      {
        id: 'p2',
        acao: 'Rodar nslookup google.com',
        tipo: 'cmd',
        resultado:
          'Servidor:  UnKnown\nAddress:  192.168.0.99\n\n*** Tempo limite esgotado para a solicitação a UnKnown (DNS request timed out).'
      },
      {
        id: 'p3',
        acao: 'Rodar ipconfig /all para ver o DNS configurado',
        tipo: 'cmd',
        resultado:
          'Adaptador Ethernet Ethernet:\n   DHCP Habilitado . . . . . . . . : Sim\n   Endereço IPv4 . . . . . . . . . : 192.168.0.34\n   Gateway Padrão  . . . . . . . . : 192.168.0.1\n   Servidores DNS  . . . . . . . . : 192.168.0.99 (definido manualmente)'
      },
      {
        id: 'p4',
        acao: 'Testar nslookup google.com 1.1.1.1',
        tipo: 'cmd',
        resultado:
          'Servidor:  one.one.one.one\nAddress:  1.1.1.1\n\nNão é resposta autoritativa:\nNome:    google.com\nAddress:  142.250.79.46'
      }
    ],
    pergunta: 'Onde está o problema e como resolver rápido?',
    opcoes: [
      {
        id: 'a',
        texto: 'A internet da empresa caiu e o cabo do roteador está rompido.',
        correta: false,
        feedback:
          'Se a internet tivesse caído, o ping para 8.8.8.8 não responderia com 0% de perda em 14ms! O caminho até a internet está aberto.'
      },
      {
        id: 'b',
        texto: 'O servidor DNS configurado manualmente (192.168.0.99) não responde. Volte o DNS para automático (ou use um DNS válido como 1.1.1.1 / 8.8.8.8) e limpe o cache com ipconfig /flushdns.',
        correta: true,
        feedback:
          'Certíssimo! O ping para 8.8.8.8 provou que há internet, e o nslookup mostrou que o DNS manual 192.168.0.99 não responde, enquanto o 1.1.1.1 traduziu google.com na hora. Corrigindo o DNS na placa de rede e rodando ipconfig /flushdns, os sites voltam a abrir.'
      },
      {
        id: 'c',
        texto: 'O navegador está desatualizado e precisa ser desinstalado.',
        correta: false,
        feedback:
          'O nslookup no Prompt de Comando também falhou usando o 192.168.0.99, então o problema não é do navegador, e sim da configuração de DNS do sistema.'
      },
      {
        id: 'd',
        texto: 'A placa de rede do computador está com defeito de hardware.',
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
  }
];
