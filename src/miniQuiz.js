import './miniQuiz.css';
import { evento } from './analytics.js';
import { perguntasParaRever, abrirPergunta } from './perguntas.js';

const QUIZZES = {
  'linux-funciona': [
    {
      "pergunta": "No Linux, qual peça conversa direto com o hardware?",
      "opcoes": [
        "O bash.",
        "O kernel.",
        "A interface gráfica."
      ],
      "correta": 1,
      "explicacao": "O kernel é o motor: controla processador, memória e dispositivos. O bash só traduz o que você digita."
    },
    {
      "pergunta": "Onde procurar primeiro quando um serviço para de funcionar no Linux?",
      "opcoes": [
        "Em /var/log, onde ficam os registros.",
        "Em /home.",
        "Em /dev."
      ],
      "correta": 0,
      "explicacao": "/var/log guarda o diário de bordo do sistema: erros, logins e serviços que reiniciaram."
    },
    {
      "pergunta": "Ubuntu, Linux Mint e Fedora são o quê?",
      "opcoes": [
        "Kernels diferentes.",
        "Distribuições: o mesmo kernel com programas e visual diferentes.",
        "Versões do bash."
      ],
      "correta": 1,
      "explicacao": "Todas usam o kernel Linux. Muda o conjunto de programas, o instalador e a interface: a carroceria."
    }
  ],
  'linux-help': [
    {
      "pergunta": "No --help, o que significam os colchetes em [OPÇÃO]?",
      "opcoes": [
        "Que é obrigatório.",
        "Que é opcional: pode ou não usar.",
        "Que precisa digitar os colchetes."
      ],
      "correta": 1,
      "explicacao": "Colchetes marcam o que é opcional. Você não digita os colchetes, só o que está dentro, se quiser."
    },
    {
      "pergunta": "Como achar rápido a opção certa no man de um comando?",
      "opcoes": [
        "Ler a página inteira do começo.",
        "Apertar / e digitar a palavra que procura.",
        "Reinstalar o comando."
      ],
      "correta": 1,
      "explicacao": "Dentro do man, / abre a busca. n vai para o próximo resultado e q sai."
    }
  ],
  'infra-nat': [
    {
      pergunta: 'O DVR foi instalado na loja e as câmeras abrem no Wi-Fi de lá, mas não no celular do dono, no 4G. Qual é a causa mais provável?',
      opcoes: [
        'O NAT do roteador descarta conexões que começam de fora, porque não existe regra de redirecionamento para o DVR.',
        'O celular do dono está com o DNS errado.',
        'O DVR só funciona com cabo de rede.',
      ],
      correta: 0,
      explicacao: 'De fora, o roteador só deixa entrar o que tiver uma regra de redirecionamento de porta (ou o DVR usar a nuvem do fabricante). Sem isso, o pacote é descartado.',
    },
    {
      pergunta: 'A regra de redirecionamento está certa, mas de fora não abre. No painel do roteador, a WAN mostra 100.72.18.4. O que isso indica?',
      opcoes: [
        'Que o roteador está com IP fixo.',
        'Que a operadora usa CGNAT: o IP da WAN não é público e o pacote de fora não chega no roteador.',
        'Que a regra precisa usar UDP.',
      ],
      correta: 1,
      explicacao: 'A faixa 100.64.0.0 a 100.127.255.255 é do CGNAT. A saída é pedir IP público à operadora, usar a nuvem do fabricante ou uma VPN iniciada de dentro.',
    },
    {
      pergunta: 'Um colega quer redirecionar a porta 3389 para trabalhar no servidor de casa. Qual é a resposta certa?',
      opcoes: [
        'Pode, desde que use uma porta externa diferente, como 33890.',
        'Pode, porque a senha do Windows já protege.',
        'Não: a Área de Trabalho Remota não deve ficar aberta para a internet. O acesso de fora deve ser por VPN.',
      ],
      correta: 2,
      explicacao: 'Robôs varrem a internet atrás de RDP aberto e testam senhas o dia todo, inclusive em portas trocadas. Use VPN.',
    },
  ],
  'infra-3': [
    {
      pergunta: 'A luz da porta do switch não acende com o cabo do computador ligado, mas acende quando você troca de porta. O que isso sugere?',
      opcoes: [
        'Que o DHCP está fora do ar.',
        'Que aquela porta do switch está com defeito ou desativada.',
        'Que o cabo está ótimo e o problema é o Windows.',
      ],
      correta: 1,
      explicacao: 'A luz da porta indica link físico. Se em outra porta acende com o mesmo cabo, o problema está na porta original.',
    },
    {
      pergunta: 'Alguém ligou as duas pontas de um mesmo cabo em duas portas do mesmo switch simples. O que costuma acontecer?',
      opcoes: [
        'Um loop: as luzes piscam sem parar e a rede inteira fica lenta ou cai.',
        'A velocidade da rede dobra.',
        'Nada, o switch ignora o cabo.',
      ],
      correta: 0,
      explicacao: 'Sem proteção contra loop, os pacotes ficam girando e a rede inteira para. Switches gerenciáveis detectam e bloqueiam a porta.',
    },
    {
      pergunta: 'Você vai ligar access points e câmeras no switch sem levar tomada até eles. O que o switch precisa ter?',
      opcoes: ['Portas de fibra.', 'PoE, que manda energia pelo próprio cabo de rede.', 'Wi-Fi embutido.'],
      correta: 1,
      explicacao: 'Com PoE, o mesmo cabo leva dados e energia. Confira se o total de watts do switch aguenta todos os aparelhos.',
    },
  ],
  'infra-roteador': [
    {
      pergunta: 'Como descobrir o endereço para abrir a página de configuração do roteador?',
      opcoes: ['É sempre 127.0.0.1.', 'É o gateway padrão que aparece no ipconfig.', 'É o DNS 8.8.8.8.'],
      correta: 1,
      explicacao: 'O gateway padrão é o próprio roteador. Os mais comuns são 192.168.0.1 e 192.168.1.1.',
    },
    {
      pergunta: 'A impressora some da rede de tempos em tempos porque muda de IP. Qual é a solução certa no roteador?',
      opcoes: ['Reiniciar o roteador toda semana.', 'Criar uma reserva de DHCP amarrando o MAC da impressora a um IP.', 'Desligar o DHCP.'],
      correta: 1,
      explicacao: 'A reserva faz o DHCP entregar sempre o mesmo IP para aquele MAC, e os computadores param de perder a impressora.',
    },
    {
      pergunta: 'A empresa colocou um roteador próprio atrás da ONU da operadora, que também roteia. O que é recomendado?',
      opcoes: ['Deixar assim: dois roteadores dão mais segurança.', 'Colocar a ONU em modo bridge, para não ter dois NATs seguidos.', 'Desligar o Wi-Fi do roteador.'],
      correta: 1,
      explicacao: 'Dois roteadores em sequência criam duplo NAT, que atrapalha câmeras, VPN e redirecionamento de portas.',
    },
  ],
  'infra-4': [
    {
      pergunta: 'Você está sem internet, mas o colega do lado navega normalmente e o celular no Wi-Fi do escritório também. Onde procurar primeiro?',
      opcoes: ['Na operadora.', 'No seu computador: cabo, Wi-Fi ou a própria máquina.', 'No site que você tentou abrir.'],
      correta: 1,
      explicacao: 'Se só você está sem rede, a internet do escritório está funcionando. O problema está entre o seu computador e a rede: cabo solto, Wi-Fi errado ou o próprio PC.',
    },
    {
      pergunta: 'O ping no roteador (192.168.0.1) responde, mas o ping 8.8.8.8 falha. Onde está o problema?',
      opcoes: ['No cabo do computador.', 'Na saída para a internet: roteador, ONU ou operadora.', 'No DNS.'],
      correta: 1,
      explicacao: 'A rede local está funcionando, porque o roteador responde. O que falhou foi o caminho do roteador para fora.',
    },
    {
      pergunta: 'No ipconfig, a placa de rede aparece como "Mídia desconectada". Qual é o primeiro passo?',
      opcoes: ['Trocar o DNS.', 'Conferir o cabo, a tomada e a luz da porta.', 'Rodar o tracert.'],
      correta: 1,
      explicacao: 'Mídia desconectada significa que não há link físico. O problema é no cabo, na tomada ou na porta do switch.',
    },
    {
      pergunta: 'Para que serve o tracert?',
      opcoes: ['Para mostrar por quais roteadores o pacote passa e em que ponto o caminho para.', 'Para trocar o IP do computador.', 'Para limpar o cache de DNS.'],
      correta: 0,
      explicacao: 'O tracert lista cada salto até o destino. O último que responde indica onde o caminho está interrompido.',
    },
  ],
  'infra-ap': [
    {
      pergunta: 'Qual faixa de Wi-Fi alcança mais longe e atravessa melhor as paredes?',
      opcoes: ['5 GHz.', '2,4 GHz.', 'As duas alcançam igual.'],
      correta: 1,
      explicacao: 'A 2,4 GHz vai mais longe e atravessa melhor as paredes. A 5 GHz é mais rápida, mas cobre uma área menor.',
    },
    {
      pergunta: 'Por que o access point no teto não precisa de tomada?',
      opcoes: ['Porque ele tem bateria.', 'Porque recebe energia pelo próprio cabo de rede (PoE).', 'Porque puxa energia da luminária.'],
      correta: 1,
      explicacao: 'O switch ou um injetor PoE manda energia e dados pelo mesmo cabo.',
    },
    {
      pergunta: 'Dois APs vizinhos usam o mesmo canal de 2,4 GHz. O que acontece?',
      opcoes: ['Eles se ajudam e o sinal fica mais forte.', 'Eles disputam o mesmo canal e a rede fica lenta.', 'Nada, o canal não importa.'],
      correta: 1,
      explicacao: 'Em 2,4 GHz, use os canais 1, 6 e 11, que não se sobrepõem, alternando entre APs vizinhos.',
    },
  ],
  'infra-2': [
    {
      pergunta: 'Para que serve a placa SNMP num nobreak de rack?',
      opcoes: ['Para carregar a bateria mais rápido.', 'Para o nobreak ganhar IP e mandar alertas e comandos de desligamento pela rede.', 'Para aumentar a autonomia.'],
      correta: 1,
      explicacao: 'Com a placa SNMP, o Zabbix ou o software do fabricante sabe quando o nobreak entrou em bateria e pode desligar os servidores com segurança.',
    },
    {
      pergunta: 'Na hora de escolher o nobreak, por que não basta olhar o número em VA?',
      opcoes: ['Porque VA é só a marca.', 'Porque a potência real que ele entrega (W) é menor que o VA, de acordo com o fator de potência.', 'Porque VA mede a bateria.'],
      correta: 1,
      explicacao: 'W = VA x fator de potência. Um nobreak de 1.200 VA com fator 0,6 entrega só 720 W.',
    },
    {
      pergunta: 'O PC tem fonte 80 Plus com PFC ativo. Toda vez que a luz cai ele reinicia, mesmo com a bateria do nobreak nova. Qual é a suspeita?',
      opcoes: ['O nobreak entrega onda aproximada e a fonte não aceita.', 'Falta estabilizador antes do nobreak.', 'O HD está com defeito.'],
      correta: 0,
      explicacao: 'O PFC ativo acompanha a curva da tomada. Nos degraus da onda aproximada ele pode desligar. Um nobreak de senoidal pura resolve.',
    },
    {
      pergunta: 'O comando upsc mostra ups.status: OB LB no nobreak do rack. O que está acontecendo?',
      opcoes: ['Está na tomada e carregando.', 'Está na bateria, e ela está acabando.', 'A placa de rede dele falhou.'],
      correta: 1,
      explicacao: 'OB é on battery e LB é low battery. É o sinal para desligar os servidores que ainda estiverem ligados.',
    },
  ],
  'infra-5': [
    {
      pergunta: 'O que significa "U" na medida de um rack?',
      opcoes: ['A largura do rack.', 'A unidade de altura: cada U tem 1,75 polegada (cerca de 4,45 cm).', 'O número de portas do switch.'],
      correta: 1,
      explicacao: 'Equipamentos de rack são medidos em U de altura. Um switch comum ocupa 1U, um servidor costuma ocupar 1U ou 2U.',
    },
    {
      pergunta: 'O servidor travou de madrugada e o técnico está em casa. O que permite ligar e ver a tela dele pela rede?',
      opcoes: ['A placa de gerência do servidor, como iDRAC (Dell) ou iLO (HPE).', 'O Wi-Fi do servidor.', 'O nobreak.'],
      correta: 0,
      explicacao: 'A placa de gerência funciona mesmo com o sistema travado e deixa ligar, desligar e ver a tela remotamente.',
    },
  ],
  'infra-vlan': [
    {
      pergunta: 'Um computador comum está ligado numa porta configurada como trunk. O que acontece?',
      opcoes: ['Ele recebe todas as VLANs e fica mais rápido.', 'Ele perde a rede, porque não entende as etiquetas das VLANs.', 'Nada muda.'],
      correta: 1,
      explicacao: 'Computadores, impressoras e câmeras comuns usam porta access. Trunk é para ligar switches, APs e o firewall.',
    },
    {
      pergunta: 'Por que o access point que transmite a rede da empresa e a de visitantes fica numa porta trunk?',
      opcoes: ['Porque ele precisa receber as duas VLANs pelo mesmo cabo.', 'Porque o trunk dá mais energia.', 'Porque o AP não aceita porta access.'],
      correta: 0,
      explicacao: 'Cada rede Wi-Fi vai numa VLAN diferente. Pelo trunk, as duas chegam no AP pelo mesmo cabo, cada uma com sua etiqueta.',
    },
  ],
  'infra-vlan-lab': [
    {
      pergunta: 'Você terminou de configurar as VLANs 10, 20 e 30 e os Trunks no switch, mas acabou a energia à noite e tudo voltou para a VLAN 1. O que faltou rodar?',
      opcoes: ['show vlan brief', 'write memory (ou copy running-config startup-config)', 'enable'],
      correta: 1,
      explicacao: 'Alterações feitas em configure terminal ficam apenas na RAM (running-config). O comando write memory grava tudo na NVRAM (startup-config).',
    },
    {
      pergunta: 'A porta gi0/24 liga o switch ao firewall que roteia as VLANs 10, 20 e 30. Qual configuração deve estar nessa porta?',
      opcoes: ['switchport mode access e switchport access vlan 10', 'switchport mode trunk e switchport trunk allowed vlan 10,20,30', 'Deixar na VLAN 1 padrão'],
      correta: 1,
      explicacao: 'O uplink para o firewall precisa ser Trunk (802.1Q) permitindo todas as VLANs que o firewall vai rotear.',
    },
  ],
  'infra-controladora': [
    {
      pergunta: 'Na chamada, a voz some no meio do corredor e volta perto do outro AP. Os dois estão em potência alta. O que fazer primeiro?',
      opcoes: ['Baixar a potência, para o celular trocar de AP mais cedo.', 'Dar um nome de rede diferente para cada AP.', 'Colocar os dois no mesmo canal.'],
      correta: 0,
      explicacao: 'O celular ainda ouvia o AP antigo e não quis trocar, mas o AP já não ouvia o celular. Com potência média, ele percebe a hora de trocar.',
    },
    {
      pergunta: 'A rede de visitantes já está na VLAN 30, separada da empresa. Por que ainda ligar o isolamento de clientes?',
      opcoes: ['Para os visitantes navegarem mais rápido.', 'Para o aparelho de um visitante não enxergar o do outro.', 'Para esconder o nome da rede.'],
      correta: 1,
      explicacao: 'A VLAN protege a empresa. O isolamento protege um visitante do outro, porque os dois estão na mesma VLAN.',
    },
  ],
  'infra-patch': [
    {
      pergunta: 'Para que serve a certificação do cabeamento depois da instalação?',
      opcoes: ['Para provar com um aparelho que cada ponto aguenta a categoria prometida.', 'Para registrar a marca do cabo.', 'Para aumentar a velocidade.'],
      correta: 0,
      explicacao: 'O certificador mede cada ponto e gera um relatório. É a garantia de que a instalação foi bem-feita.',
    },
    {
      pergunta: 'Qual é a forma mais rápida de achar no rack o cabo de uma tomada sem etiqueta?',
      opcoes: ['Puxar cabo por cabo até cair a rede de alguém.', 'Ligar um gerador de tom na tomada e passar a sonda no rack até apitar.', 'Trocar o switch.'],
      correta: 1,
      explicacao: 'O gerador de tom e a sonda acham o cabo sem derrubar ninguém. Depois, etiquete as duas pontas.',
    },
  ],
  'infra-6': [
    {
      pergunta: 'O cabo foi crimpado e funciona às vezes, às vezes não. O que é mais provável?',
      opcoes: ['Algum fio não chegou até o fim do conector ou ficou mal apertado.', 'O cabo é comprido demais.', 'O Windows precisa de atualização.'],
      correta: 0,
      explicacao: 'Fio curto ou crimpagem fraca causam mau contato. Passe no testador e refaça o conector se algum fio falhar.',
    },
    {
      pergunta: 'Por que usar o testador antes de entregar o cabo?',
      opcoes: ['Para conferir se os oito fios chegam em ordem nas duas pontas.', 'Para medir a velocidade da internet.', 'Para descobrir o IP do computador.'],
      correta: 0,
      explicacao: 'O testador acende os fios em sequência nas duas pontas e mostra fio rompido, trocado ou em curto.',
    },
  ],
  'infra-planejar': [
    {
      pergunta: 'O escritório tem 20 aparelhos com cabo. Por que passar mais pontos do que isso?',
      opcoes: ['Porque passar cabo depois custa muito mais do que passar a mais agora.', 'Porque o switch exige.', 'Porque o cabo perde sinal.'],
      correta: 0,
      explicacao: 'A regra é contar os aparelhos e somar uns 20% de reserva para crescimento e trocas de lugar.',
    },
    {
      pergunta: 'Qual é a distância máxima do cabo fixo, do patch panel até a tomada?',
      opcoes: ['30 metros.', '90 metros.', '500 metros.'],
      correta: 1,
      explicacao: 'São 90 metros de cabo fixo, mais os patch cords das duas pontas, até 100 metros no total. Acima disso, use fibra ou outro switch.',
    },
  ],
  'infra-inicio': [
    {
      tipo: 'ache-erro',
      pergunta: 'O PC 192.168.0.27/24 abre um site. Qual linha do pacote que sai do PC está errada?',
      tela: 'painel',
      tituloTela: 'Pacote no cabo do PC',
      linhas: [
        { rotulo: 'IP de origem', texto: '192.168.0.27' },
        { rotulo: 'IP de destino', texto: '203.0.113.80, o servidor do site' },
        { rotulo: 'MAC de destino', texto: 'O da placa do servidor do site', correto: true },
        { rotulo: 'Porta de destino', texto: '443' },
      ],
      explicacao: 'O MAC só vale até o próximo aparelho. Como o site está em outra rede, o MAC de destino é o do gateway.',
    },
  ],
  'infra-portas': [
    {
      tipo: 'ache-erro',
      pergunta: 'O app em outra máquina recebe "Connection refused" no banco. Qual linha explica?',
      tela: 'painel',
      tituloTela: 'Servidor 10.0.20.10',
      linhas: [
        { rotulo: 'ping 10.0.20.10', texto: 'Responde em 1 ms' },
        { rotulo: 'systemctl status postgresql', texto: 'active (running)' },
        { rotulo: 'ss -tlnp', texto: 'LISTEN 127.0.0.1:5432 postgres', correto: true },
        { rotulo: 'Regra no firewall', texto: 'Permitir 10.0.20.15 na 5432 TCP' },
      ],
      explicacao: 'Rodando, liberado no firewall, mas escutando só em 127.0.0.1. Quem vem de fora é recusado. Ajuste listen_addresses e reinicie o serviço.',
    },
  ],
  'poo-abstracao': [
    {
      tipo: 'ache-erro',
      pergunta: 'Quatro frases na revisão de código. Qual está errada?',
      tela: 'painel',
      tituloTela: 'Comentários do pull request',
      linhas: [
        { rotulo: 'Relatorio', texto: 'Abstrata: tem gerar() pronto e obriga a filha a escrever formatar()' },
        { rotulo: 'ContaComTarifa', texto: 'super.sacar() aproveita a regra de saldo da mãe' },
        { rotulo: 'Chamado.total', texto: 'É static, então cada chamado guarda o próprio total', correto: true },
        { rotulo: 'Imprimivel', texto: 'Interface: a mesma classe pode implementar outras junto' },
      ],
      explicacao: 'static é da classe, e todos os objetos enxergam o mesmo valor. O que cada objeto guarda sozinho é atributo comum.',
    },
  ],
  'db-hash': [
    {
      tipo: 'ache-erro',
      pergunta: 'Revise a tabela de usuários. Qual decisão deixa todas as senhas em risco?',
      tela: 'painel',
      tituloTela: 'Decisões do time',
      linhas: [
        { rotulo: 'Coluna', texto: 'senha_hash VARCHAR(255) NOT NULL' },
        { rotulo: 'Algoritmo', texto: 'SHA-256 sem sal, porque é mais rápido', correto: true },
        { rotulo: 'Login', texto: 'Busca pelo e-mail e compara na aplicação' },
        { rotulo: 'Erro', texto: '"E-mail ou senha incorretos" nos dois casos' },
      ],
      explicacao: 'Para senha, rápido é defeito: o invasor também calcula rápido. Sem sal, uma lista pronta quebra a tabela inteira de uma vez. Use Argon2id ou bcrypt.',
    },
  ],
  'infra-osi-tcp': [
    {
      tipo: 'ache-erro',
      pergunta: 'Um usuário reclama que nenhum site abre. Você testou de baixo para cima no Modelo OSI. Clique na linha onde está a falha:',
      tela: 'painel',
      tituloTela: 'Testes feitos de baixo para cima',
      linhas: [
        { rotulo: 'Camada 1 (Física)', texto: 'Cabo conectado, LED da porta aceso' },
        { rotulo: 'Camada 3 (Rede)', texto: 'IP 192.168.0.25 e ping 8.8.8.8 OK' },
        { rotulo: 'Camada 7 (Aplicação)', texto: 'nslookup google.com -> DNS request timed out', correto: true },
        { rotulo: 'Navegador', texto: 'Sem abrir nenhuma página' },
      ],
      explicacao: 'Cabo (Camada 1) e IP com ping externo (Camada 3) funcionaram. A falha está na tradução de nomes (DNS, Camada 7), que impede o navegador de achar o IP do site.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'O ping responde, mas o site não carrega. Monte o comando para testar se a porta 443 está aberta:',
      prompt: 'PS C:\\>',
      sequencia: ['Test-NetConnection', 'google.com', '-Port 443'],
      extras: ['ipconfig', '-Port 22'],
      saida: 'TcpTestSucceeded : True',
      explicacao: 'Test-NetConnection testa o handshake TCP numa porta específica (Camada 4). Quando volta True, a porta está aberta e o serviço está respondendo.',
    },
  ],
  'infra-enderecos': [
    {
      tipo: 'ache-erro',
      pergunta: 'Um PC ficou sem internet. Você rodou ipconfig. Clique na linha que entrega o problema na hora:',
      tela: 'terminal',
      tituloTela: 'C:\\> ipconfig',
      linhas: [
        { texto: 'Adaptador Ethernet Ethernet:' },
        { rotulo: 'Endereço IPv4 Autoconfiguração', texto: '169.254.42.11', correto: true },
        { rotulo: 'Máscara de Sub-rede', texto: '255.255.0.0' },
        { rotulo: 'Gateway Padrão', texto: '(em branco)' },
      ],
      explicacao: 'Endereços 169.254.x.x (APIPA) significam que o computador pediu um IP automático e nenhum servidor DHCP respondeu. Confira o cabo, a porta do switch, a VLAN ou se a faixa do DHCP lotou.',
    },
    {
      tipo: 'ache-erro',
      pergunta: 'Este PC imprime na sala, mas não sai para a internet. Clique no campo configurado errado:',
      tela: 'painel',
      tituloTela: 'Configuração IP manual (Rede 192.168.0.0/24)',
      linhas: [
        { rotulo: 'IP', texto: '192.168.0.50' },
        { rotulo: 'Máscara', texto: '255.255.255.0' },
        { rotulo: 'Gateway', texto: '192.168.1.1', correto: true },
        { rotulo: 'DNS', texto: '1.1.1.1' },
      ],
      explicacao: 'O gateway 192.168.1.1 está fora da faixa 192.168.0.0/24. Como o PC não alcança a porteira de saída, fica preso na rede local. O gateway precisa estar na mesma faixa (ex.: 192.168.0.1).',
    },
  ],
  'infra-dhcp': [
    {
      pergunta: 'Você precisa colocar IP fixo numa impressora de rede. O DHCP entrega de .100 até .200. Qual escolha evita conflito?',
      opcoes: [
        'Fixar 192.168.0.120 direto na impressora, pois está no meio da faixa.',
        'Deixar sem máscara de sub-rede para o roteador escolher.',
        'Fixar 192.168.0.50 (fora da faixa do DHCP) ou criar uma reserva de DHCP pelo MAC.',
      ],
      correta: 2,
      explicacao: 'IP fixo manual deve ficar sempre fora da faixa automática do DHCP, ou controlado por reserva de MAC no servidor DHCP, para evitar dois aparelhos brigando pelo mesmo IP.',
    },
    {
      pergunta: "Um PC imprime e abre a pasta do servidor da sala, mas nenhum site abre e o ping 8.8.8.8 falha. O que conferir primeiro?",
      opcoes: [
        "O DNS.",
        "O gateway padrão no ipconfig.",
        "O cabo de rede.",
      ],
      correta: 1,
      explicacao: "Se ele fala com quem está na mesma rede, o cabo e o IP estão bons. Sair da rede depende do gateway: em branco ou errado, o PC fica preso lá dentro.",
    },
    {
      pergunta: "O que o DHCP entrega para o computador, além do IP?",
      opcoes: [
        "Só o IP.",
        "A máscara, o gateway e o DNS.",
        "A senha do Wi-Fi.",
      ],
      correta: 1,
      explicacao: "O DHCP entrega o pacote completo: IP, máscara, gateway e DNS. Por isso um PC em automático sai navegando sem ninguém configurar nada.",
    },
  ],
  'infra-dns': [
    {
      pergunta: 'No prompt, o ping 8.8.8.8 responde normal, mas o ping google.com falha e nenhum site abre. Onde está o problema?',
      opcoes: [
        'No DNS (o PC não está conseguindo traduzir nomes em IP).',
        'No Gateway padrão (o PC não consegue sair da rede local).',
        'Na placa de rede queimada.',
      ],
      correta: 0,
      explicacao: 'Se o IP externo responde ao ping, a internet está viva. Falhou apenas a tradução de nomes (DNS): confira o DNS na placa e teste nslookup ou ipconfig /flushdns.',
    },
    {
      pergunta: "Para que serve o DNS?",
      opcoes: [
        "Para entregar IP aos aparelhos.",
        "Para traduzir nomes como google.com no número IP do site.",
        "Para bloquear sites.",
      ],
      correta: 1,
      explicacao: "Os computadores se encontram por número. O DNS é a agenda que diz qual número corresponde a cada nome.",
    },
    {
      pergunta: "Na empresa, o PC acessa a internet, mas não acha o servidor pelo nome (\\\\servidor). O DNS dele aponta para 8.8.8.8. O que está errado?",
      opcoes: [
        "Nada, 8.8.8.8 é o melhor DNS.",
        "Ele deveria usar o DNS interno da empresa, que conhece os nomes da rede.",
        "O gateway.",
      ],
      correta: 1,
      explicacao: "O DNS do Google só conhece nomes da internet. Nomes internos, como o do servidor, só o DNS da empresa sabe responder.",
    },
  ],
  'infra-empresa-mapa': [
    {
      pergunta: 'Um analista do Financeiro liga o PC na mesa 07 e reclama que "não abre a pasta compartilhada \\\\servidor\\Financeiro", mas navega na internet normalmente. Qual visão integrada ajuda a isolar mais rápido?',
      opcoes: [
        'Formatar o PC imediatamente.',
        'Checar em ordem: se o PC pegou IP da VLAN do Financeiro (Redes), se a porta 445 está liberada (Firewall) e se o usuário tem permissão NTFS/grupo certo (Active Directory).',
        'Reiniciar o nobreak do rack.',
      ],
      correta: 1,
      explicacao: 'Como a internet funciona, o cabo e o gateway estão ok. O bloqueio está entre VLAN/Firewall (porta 445) ou permissão no Active Directory/servidor de arquivos.',
    },
    {
      pergunta: 'O que define a regra de backup 3-2-1 numa empresa organizada?',
      opcoes: [
        '3 cópias dos dados, em 2 mídias diferentes, sendo pelo menos 1 fora da empresa (ex.: nuvem), sempre com testes periódicos de restauração.',
        '3 nobreaks, 2 switches e 1 roteador.',
        'Fazer backup 3 vezes por mês em 2 pastas do mesmo servidor.',
      ],
      correta: 0,
      explicacao: 'Manter uma cópia fora da empresa (e preferencialmente imutável) protege até contra incêndio, furto ou ransomware na rede local — mas só vale se o restore for testado.',
    },
    {
      pergunta: 'Qual é o primeiro passo recomendado ao assumir a TI de uma empresa que não tem nenhuma documentação?',
      opcoes: [
        'Resetar o firewall e o switch para começar do zero no meio do expediente.',
        'Mapear primeiro: fotografar o rack, levantar IPs/VLANs/contratos, confirmar se os backups estão válidos e só depois planejar melhorias em janela de manutenção.',
        'Desativar todas as VLANs para simplificar.',
      ],
      correta: 1,
      explicacao: 'Sem mapa e sem backup validado, qualquer mudança às cegas pode derrubar um sistema crítico sem plano de volta (rollback).',
    },
  ],
  'infra-firewall': [
    {
      tipo: 'ache-erro',
      pergunta: 'Os usuários não conseguem abrir nenhum site mesmo com HTTPS e DNS liberados. Clique na regra que está travando tudo:',
      tela: 'painel',
      tituloTela: 'Regras do Firewall (lidas de cima para baixo)',
      linhas: [
        { rotulo: 'Regra 1', texto: 'BLOQUEAR TUDO (ANY -> ANY)', correto: true },
        { rotulo: 'Regra 2', texto: 'LIBERAR HTTPS (porta 443)' },
        { rotulo: 'Regra 3', texto: 'LIBERAR DNS (porta 53)' },
      ],
      explicacao: 'O firewall lê de cima para baixo e para na primeira regra que bater. Com BLOQUEAR TUDO no topo, as regras de liberação abaixo dela nunca chegam a ser avaliadas.',
    },
    {
      tipo: 'ache-erro',
      pergunta: 'Você está revisando as portas abertas para a internet no firewall. Clique na que expõe a empresa a ransomware:',
      tela: 'painel',
      tituloTela: 'Portas expostas na internet (WAN)',
      linhas: [
        { rotulo: '443 HTTPS', texto: 'Site público' },
        { rotulo: '51820 UDP', texto: 'VPN WireGuard' },
        { rotulo: '3389 TCP', texto: 'RDP do servidor interno', correto: true },
      ],
      explicacao: 'Nunca exponha a porta 3389 (RDP) direto na internet. Robôs varrem essa porta o dia todo testando senhas. O acesso remoto deve entrar sempre por dentro da VPN.',
    },
  ],
  'infra-proxy': [
    {"pergunta": "No log do proxy aparece 407. O que falta?", "opcoes": ["Liberar o site.", "Usuário e senha do proxy.", "Abrir a porta 443."], "correta": 1, "explicacao": "407 pede autenticação no proxy. Bloqueio por política é 403."},
    {
      tipo: 'escolha',
      pergunta: 'No escritório, o navegador abre sites normalmente, mas o comando apt no Linux e um atualizador dizem que estão sem internet. Qual a causa mais provável?',
      opcoes: [
        'O cabo de rede está rompido',
        'A rede usa proxy configurado (explícito) e falta informar IP/porta do proxy nesses programas',
        'A placa de rede do computador queimou',
      ],
      correta: 1,
      explicacao: 'Com proxy explícito, o navegador recebe a configuração (via Windows/GPO), mas ferramentas de terminal e instaladores muitas vezes precisam do endereço do proxy configurado manualmente.',
    },
  ],
  'infra-vpn': [
    {"pergunta": "A VPN conecta e o ERP não abre. Em casa a rede é 10.0.10.0/24, igual à da empresa. O que está errado?", "opcoes": ["A senha da VPN.", "O notebook acha que o servidor está na rede de casa.", "O ERP está fora do ar."], "correta": 1, "explicacao": "Com faixas iguais, a rota local ganha e o pacote nem entra no túnel."},
    {
      tipo: 'escolha',
      pergunta: 'Uma empresa com 40 pessoas em home office quer que o tráfego para o ERP passe pela VPN, mas que YouTube e Google Meet saiam direto pela internet da casa de cada funcionário. Qual modo configurar?',
      opcoes: [
        'Full Tunnel (túnel completo)',
        'Split Tunnel (túnel dividido)',
        'Abrir a porta 3389 direto no roteador',
      ],
      correta: 1,
      explicacao: 'O Split Tunnel envia apenas as rotas internas da empresa pelo túnel VPN, evitando entupir o link de internet do escritório com vídeo-chamadas.',
    },
  ],
  'rotina-conecta': [
    {
      pergunta: 'A analista nova entrou no computador, mas não abre a pasta do Financeiro. Onde olhar primeiro?',
      opcoes: [
        'No Active Directory, para ver se ela está no grupo do setor.',
        'No firewall, para ver se existe bloqueio para a pasta.',
        'No servidor, para ver se o disco está cheio.',
      ],
      correta: 0,
      explicacao: 'O login funciona e ela é nova: o mais provável é faltar o grupo que dá acesso à pasta.',
    },
    {
      pergunta: 'Só uma sala está sem internet, e o resto do andar funciona. O que isso indica?',
      opcoes: [
        'Que a operadora está fora do ar naquela região.',
        'Que o servidor DNS da empresa parou de responder.',
        'Que o defeito está perto da sala, como o switch ou o AP.',
      ],
      correta: 2,
      explicacao: 'Operadora e DNS afetariam todo mundo. Quanto menor a área atingida, mais perto dela está a causa.',
    },
    {
      pergunta: 'Quando faz sentido o N1 passar um chamado para o N2?',
      opcoes: [
        'Sempre que o usuário pedir alguém mais experiente.',
        'Quando falta acesso para resolver e os testes já estão anotados.',
        'Só depois de tentar por um dia inteiro sem conseguir.',
      ],
      correta: 1,
      explicacao: 'O N2 recebe o que precisa de mais acesso, já com o diagnóstico feito. Esperar um dia só deixa a pessoa parada.',
    },
  ],
  'sys-impressoras': [
    {
      tipo: 'ache-erro',
      pergunta: 'Toda segunda-feira após queda de luz essa impressora aparece como "Offline". Clique na porta que causa o problema:',
      tela: 'painel',
      tituloTela: 'Propriedades da Impressora · Aba Portas',
      linhas: [
        { texto: 'Standard TCP/IP · 192.168.0.50' },
        { texto: 'WSD-94f2a8c1 (Selecionada)', correto: true },
        { texto: 'USB001 (Inativa)' },
      ],
      explicacao: 'Portas WSD perdem o rastro facilmente em redes de empresa. Trocar para Standard TCP/IP apontando para o IP fixo da impressora resolve o "Offline" recorrente.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Um PDF travou na fila em "Excluindo...". Monte o comando para parar o serviço de impressão:',
      prompt: 'C:\\Windows\\System32>',
      sequencia: ['net stop', 'spooler'],
      extras: ['net start', 'ipconfig', 'flushdns'],
      saida: 'O serviço Spooler de Impressão foi finalizado com êxito.',
      explicacao: 'Parar o spooler libera os arquivos travados dentro de C:\\Windows\\System32\\spool\\PRINTERS para você limpar e iniciar de novo com net start spooler.',
    },
  ],
  'srv-homelab-inicio': [
    {
      pergunta: 'Por que um Mini PC corporativo usado (como ThinkCentre Tiny ou OptiPlex Micro) costuma ser melhor para começar um homelab do que um servidor de rack usado?',
      opcoes: [
        'Porque gasta muito menos energia (~10 a 15 W), é silencioso, usa arquitetura x86 compatível com tudo e aguenta dezenas de contêineres Docker.',
        'Porque não precisa de sistema operacional.',
        'Porque funciona sem cabo de rede nem energia.',
      ],
      correta: 0,
      explicacao: 'Servidores de rack usados fazem muito barulho e consomem bastante energia. Mini PCs corporativos usados consomem menos de R$ 10/mês de luz e entregam ótimo desempenho.',
    },
    {
      pergunta: 'Qual opção da BIOS garante que o seu servidor de homelab ligue sozinho se a energia da rua cair e voltar de madrugada?',
      opcoes: [
        'Secure Boot.',
        'Restore on AC Power Loss -> Power On.',
        'Fast Boot.',
      ],
      correta: 1,
      explicacao: 'Ativar "Restore on AC Power Loss -> Power On" faz a placa-mãe religar o servidor automaticamente assim que a energia volta, sem você precisar apertar o botão.',
    },
  ],
  'srv-homelab-config': [
    {
      pergunta: 'Você acabou de instalar o UFW num servidor Linux administrado por SSH. Qual comando DEVE rodar ANTES de "sudo ufw enable"?',
      opcoes: [
        'sudo ufw allow 22/tcp (liberar a porta do SSH antes de ligar o firewall).',
        'sudo reboot.',
        'sudo ufw deny 22/tcp.',
      ],
      correta: 0,
      explicacao: 'Se você ativar o UFW com bloqueio padrão de entrada sem liberar a porta 22 antes, você se tranca para fora do acesso SSH.',
    },
    {
      pergunta: 'Ao adicionar um HD externo no /etc/fstab do servidor Linux, por que usar UUID e a opção "nofail"?',
      opcoes: [
        'Porque o UUID não muda de letra como /dev/sdb1 e o nofail impede o servidor de travar no boot se o HD desconectar.',
        'Para formatar o HD automaticamente todo dia.',
        'Para deixar o HD acessível pela internet sem senha.',
      ],
      correta: 0,
      explicacao: 'O UUID identifica exatamente aquela partição, e a opção nofail garante que o Linux termine o boot normalmente mesmo se o disco externo estiver desconectado.',
    },
  ],
  'srv-homelab-servicos': [
    {
      pergunta: 'Você quer acessar o Portainer, o SSH e o Immich do seu homelab pelo celular no 4G, mas sua operadora usa CGNAT. Qual é a forma mais segura e prática?',
      opcoes: [
        'Abrir a porta 22 e 9000 em DMZ no roteador.',
        'Usar Tailscale (VPN mesh privada que atravessa CGNAT sem abrir nenhuma porta no roteador).',
        'Desligar o firewall UFW do servidor.',
      ],
      correta: 1,
      explicacao: 'O Tailscale cria um túnel criptografado ponto a ponto que funciona perfeitamente atrás de CGNAT sem expor nenhuma porta do seu homelab para a internet.',
    },
    {
      pergunta: 'Se você subir o Pi-hole no seu homelab como único servidor DNS do roteador e o homelab desligar, o que acontece na casa?',
      opcoes: [
        'Nada muda.',
        'Os sites param de abrir porque ninguém consegue resolver nomes DNS até o servidor voltar (ou ter um DNS secundário configurado).',
        'O Wi-Fi muda de senha sozinho.',
      ],
      correta: 1,
      explicacao: 'Sem servidor DNS respondendo, o ping por IP funciona mas nenhum site abre. Manter o servidor em nobreak ou configurar um DNS reserva evita esse susto.',
    },
  ],
  'srv-virtualizacao': [
    {
      pergunta: 'Você subiu uma VM Linux no VirtualBox e quer acessar ela via SSH pelo seu PC e por outros computadores da sala. Qual modo de rede escolher?',
      opcoes: [
        'NAT, porque ele cria um IP da mesma faixa do roteador.',
        'Bridge (Placa em modo ponte), para a VM ganhar um IP próprio direto na sua rede local.',
        'Sem placa de rede, usando apenas o cabo USB.',
      ],
      correta: 1,
      explicacao: 'No modo Bridge, a VM entra direto no seu roteador como se fosse um PC físico na sala, facilitando testar SSH, ping e pastas compartilhadas pela rede.',
    },
    {
      pergunta: 'Um colega disse que não precisa fazer backup do servidor virtual porque tira um Snapshot toda semana e deixa lá. O que você responde?',
      opcoes: [
        'Que está perfeito, pois Snapshot guarda os arquivos em outro disco automaticamente.',
        'Que Snapshot só serve para Windows e não funciona no Linux.',
        'Que Snapshot não é backup: ele cresce sem parar no mesmo disco e serve só para testes curtos.',
      ],
      correta: 2,
      explicacao: 'Snapshot é ótimo para testar mudanças rápidas e voltar atrás se algo quebrar, mas nunca substitui backup real em outro armazenamento.',
    },
  ],
  'srv-ssh': [
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte o comando para abrir um terminal remoto seguro no servidor Linux:',
      prompt: '$',
      sequencia: ['ssh', 'suporte@192.168.10.20'],
      extras: ['telnet', 'ping', ':80'],
      saida: 'Welcome to Ubuntu 24.04 LTS (GNU/Linux)',
      explicacao: 'O ssh abre um terminal criptografado na porta 22 usando o formato ssh usuario@endereco.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Agora monte o comando para enviar backup.conf para /tmp/ no servidor:',
      prompt: '$',
      sequencia: ['scp', 'backup.conf', 'suporte@192.168.10.20:/tmp/'],
      extras: ['ssh', 'cp -r', '/var/log'],
      saida: 'backup.conf 100% 4.2KB 1.8MB/s 00:00',
      explicacao: 'O scp (Secure Copy) transfere arquivos pelo mesmo túnel criptografado do SSH na porta 22.',
    },
  ],
  'srv-email': [
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte o comando para conferir qual servidor recebe os e-mails do domínio:',
      prompt: 'C:\\>',
      sequencia: ['nslookup', '-type=mx', 'empresa.com.br'],
      extras: ['ping', '-type=a', 'ssh'],
      saida: 'empresa.com.br MX preference = 10, mail exchanger = mail.empresa.com.br',
      explicacao: 'Consultar o registro MX no DNS mostra qual servidor está configurado para receber os e-mails do domínio.',
    },
    {
      tipo: 'ache-erro',
      pergunta: 'Os boletos da empresa começaram a cair no Spam dos clientes. Clique no registro DNS que precisa de correção:',
      tela: 'painel',
      tituloTela: 'DNS público · boletos caindo no Spam',
      linhas: [
        { rotulo: 'MX', texto: 'mail.empresa.com.br (Recebimento OK)' },
        { rotulo: 'TXT SPF', texto: 'v=spf1 include:mail.empresa.com.br -all (sem IP do sistema de boletos)', correto: true },
        { rotulo: 'A', texto: '200.10.20.30 (Site no ar)' },
      ],
      explicacao: 'O registro SPF lista quais servidores podem enviar e-mails pelo domínio. Como o sistema de boletos ficou fora do v=spf1, os destinatários desconfiam e mandam para o Spam.',
    },
  ],
  'git-readme': [
    {
      pergunta: 'Como criar um README de apresentação que aparece automaticamente no topo do seu perfil no GitHub?',
      opcoes: ['Criar um repositório público com exatamente o mesmo nome do seu usuário e adicionar um README.md nele.', 'Renomear o arquivo para PERFIL.txt em qualquer repositório.', 'Pagar o plano GitHub Pro.'],
      correta: 0,
      explicacao: 'Um repositório público com o mesmo nome do seu username (ex.: joao/joao) ativa o README de perfil na página inicial da sua conta.',
    },
    {
      pergunta: 'O que torna o README.md de um projeto realmente útil para quem abre o repositório?',
      opcoes: ['Colocar 30 GIFs animados e deixar sem instruções.', 'Resumo claro em 1 frase, print real do projeto funcionando, tecnologias usadas, comandos para rodar e link do deploy.', 'Deixar o texto padrão gerado automaticamente pelo framework.'],
      correta: 1,
      explicacao: 'Quem visita seu repositório quer entender em segundos o que o projeto faz, ver como ele parece e saber como rodar ou testar.',
    },
  ],
  'git-pr': [
    {
      pergunta: 'Você abriu um Pull Request e um colega pediu para corrigir o nome de uma variável no Code Review. O que fazer?',
      opcoes: ['Fechar o PR, apagar tudo e começar outra branch do zero.', 'Fazer a correção na mesma branch no seu PC, dar commit e push: o PR se atualiza automaticamente.', 'Dar git push direto na main para pular a revisão.'],
      correta: 1,
      explicacao: 'Um PR acompanha a sua branch ao vivo. Qualquer novo commit enviado com git push para aquela branch aparece automaticamente no PR aberto.',
    },
    {
      pergunta: 'Qual a vantagem da opção "Squash and merge" ao finalizar um Pull Request?',
      opcoes: ['Junta vários commits pequenos de rascunho/ajuste da branch em 1 único commit limpo na main.', 'Apaga o código da branch sem salvar na main.', 'Cria conflito proposital para revisão extra.'],
      correta: 0,
      explicacao: 'O Squash and merge mantém o histórico da branch principal super organizado (1 Pull Request = 1 commit limpo).',
    },
  ],
  'git-github': [
    {
      pergunta: 'Você abriu um repositório no GitHub e só quer instalar o programa no Windows sem mexer em código ou terminal. Onde deve olhar primeiro?',
      opcoes: ['No botão verde "<> Code" -> Download ZIP.', 'Na seção "Releases" na coluna da direita, procurando arquivos prontos como .exe ou .msi.', 'Na aba "Actions".'],
      correta: 1,
      explicacao: 'Download ZIP baixa o código-fonte solto. Os instaladores prontos (quando o autor compila e publica) ficam sempre em Releases.',
    },
    {
      pergunta: 'Você clonou um projeto do GitHub e viu um arquivo package.json na pasta. O que isso indica?',
      opcoes: ['É um projeto Node.js/JavaScript: normalmente você roda npm install e depois npm start ou npm run dev.', 'É um instalador do Windows pronto para clicar.', 'É um projeto Python que usa pip install.'],
      correta: 0,
      explicacao: 'O arquivo package.json é a receita padrão de projetos Node.js. Já requirements.txt indica Python, e docker-compose.yml indica Docker.',
    },
    {
      pergunta: 'Qual a diferença entre Fork e Clone?',
      opcoes: ['São exatamente a mesma coisa.', 'Fork cria uma cópia na sua conta do GitHub (nuvem); Clone baixa o repositório para uma pasta no seu computador.', 'Fork apaga o repositório original.'],
      correta: 1,
      explicacao: 'Fork é nuvem -> nuvem (para sua conta no GitHub). Clone é nuvem -> seu computador (git clone).',
    },
  ],
  'git-basico': [
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte o comando para baixar o projeto do GitHub para o seu PC pela primeira vez:',
      prompt: '$',
      sequencia: ['git clone', 'https://github.com/user/site.git'],
      extras: ['git push', 'git status', 'origin main'],
      saida: 'Cloning into site... done.',
      explicacao: 'git clone cria uma cópia local completa do repositório remoto com todo o histórico do projeto.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Você já preparou os arquivos com git add . Agora monte o comando para salvar um ponto no histórico com mensagem:',
      prompt: '$',
      sequencia: ['git commit', '-m "ajusta menu"'],
      extras: ['git pull', 'git init', '--force'],
      saida: '[main a4f12c8] ajusta menu',
      explicacao: 'git commit -m "mensagem" grava o ponto de salvamento no histórico local do Git.',
    },
  ],
  'seg-dia-a-dia': [
    {"pergunta": "SPF e DKIM passaram e o DMARC falhou. O que isso quer dizer?", "opcoes": ["O domínio autenticado não é o que aparece no From.", "O e-mail foi alterado no caminho.", "O servidor de destino está com defeito."], "correta": 0, "explicacao": "O golpista autentica o próprio domínio. O DMARC compara com o que a pessoa vê."},
    {
      tipo: 'ache-erro',
      pergunta: 'Chegou um aviso urgente na caixa de entrada. Clique na linha do cabeçalho que entrega o golpe:',
      tela: 'email',
      tituloTela: 'Caixa de Entrada · Nova mensagem',
      linhas: [
        { rotulo: 'De', texto: 'suporte@banc0-seguro.com', correto: true },
        { rotulo: 'Para', texto: 'voce@empresa.com.br' },
        { rotulo: 'Data', texto: 'Hoje, 09:14' },
        { rotulo: 'Assunto', texto: 'Aviso de conta' },
      ],
      explicacao: 'O remetente usa um zero no lugar da letra "o" (banc0-seguro.com). Domínios parecidos combinados com urgência são sinal clássico de phishing.',
    },
    {
      tipo: 'ache-erro',
      pergunta: 'Você passou o mouse pelos elementos do e-mail sem clicar. Clique no item que confirma o phishing:',
      tela: 'email',
      tituloTela: 'Passe o mouse nos elementos do e-mail',
      linhas: [
        { texto: 'Logo azul da empresa' },
        { rotulo: 'Botão', texto: '"Confirmar agora" -> http://185.92.11.4/login-falso', correto: true },
        { rotulo: 'Rodapé', texto: 'Atendimento comercial' },
      ],
      explicacao: 'O botão mascara um destino falso apontando direto para um IP estranho. Sempre confira a URL real antes de clicar.',
    },
  ],
  'seg-senhas': [
    {"pergunta": "Um IP errou a senha uma vez em 40 contas diferentes. Qual é o ataque?", "opcoes": ["Força bruta.", "Password spraying.", "Credential stuffing."], "correta": 1, "explicacao": "Uma senha comum em muitas contas. O bloqueio por tentativas não percebe."},
    {"pergunta": "Qual segundo fator resiste a uma página falsa que repassa tudo na hora?", "opcoes": ["Código do aplicativo.", "Push com aprovação.", "Passkey ou chave FIDO2."], "correta": 2, "explicacao": "A assinatura da passkey depende do endereço verdadeiro do site."},
  ],
  'rotina-ti': [
    {
      pergunta: 'A memória de uma API sobe devagar por 30 minutos, zera e volta a subir. O contêiner mostra Restarting (137). O que é mais provável?',
      opcoes: [
        'Alguém está reiniciando o contêiner pela linha de comando.',
        'O programa consome memória sem devolver, e o Linux encerra o processo.',
        'O disco encheu, e o contêiner não consegue mais gravar.',
      ],
      correta: 1,
      explicacao: 'A subida lenta seguida de queda é o desenho de um vazamento de memória. O campo OOMKilled confirma.',
    },
    {
      pergunta: 'Um servidor parou 40 pessoas, e uma TV do corredor apagou com chamado "URGENTE". O que define a ordem?',
      opcoes: [
        'O texto do chamado, porque quem abriu conhece a gravidade.',
        'A hora em que cada chamado entrou na fila.',
        'Quantas pessoas pararam e se existe alternativa.',
      ],
      correta: 2,
      explicacao: 'Impacto e urgência decidem a prioridade. A palavra no título não muda quantas pessoas estão paradas.',
    },
    {
      pergunta: 'O contrato promete 99,9% de disponibilidade. Quanto tempo fora do ar isso permite por mês?',
      opcoes: [
        'Cerca de 43 minutos.',
        'Cerca de 7 horas.',
        'Cerca de 4 minutos.',
      ],
      correta: 0,
      explicacao: 'Um mês de 30 dias tem 43.200 minutos, e 0,1% disso dá 43. Com 99% seriam 7 horas, e com 99,99%, 4 minutos.',
    },
  ],
  'rotina-ambientes': [
    {
      pergunta: 'A atualização do ERP passou em Homologação. O que ainda falta antes de aplicar em Produção?',
      opcoes: [
        'Só escolher um horário, porque o teste já garantiu o resultado.',
        'Um snapshot, o plano de volta, a janela e o aviso aos setores.',
        'Pedir para o Financeiro testar primeiro em Produção.',
      ],
      correta: 1,
      explicacao: 'Homologação reduz o risco, mas não elimina. Se algo der errado, você precisa conseguir voltar e ninguém pode ser pego de surpresa.',
    },
    {
      pergunta: 'O que é um plano de rollback?',
      opcoes: [
        'Uma cópia completa do servidor guardada em outro prédio.',
        'A lista de quem aprovou a mudança e em que data.',
        'O passo a passo para desfazer a mudança se ela falhar.',
      ],
      correta: 2,
      explicacao: 'A cópia ajuda, mas o plano diz quem faz o quê, em que ordem e até que horas esperar antes de voltar atrás.',
    },
    {
      pergunta: 'Você tirou um snapshot da VM. Ainda precisa do backup?',
      opcoes: [
        'Sim, porque o snapshot fica no mesmo disco da máquina virtual.',
        'Não, porque o snapshot guarda a máquina inteira daquele momento.',
        'Só se a máquina virtual tiver banco de dados.',
      ],
      correta: 0,
      explicacao: 'O snapshot é ótimo para desfazer uma mudança recente. Se o disco falhar, ele se perde junto com a VM.',
    },
  ],
  'seg-ransomware': [
    {
      pergunta: 'Uma empresa faz backup todo dia num HD externo USB que fica plugado 24 horas atrás do servidor. O que acontece se um ransomware atingir esse servidor?',
      opcoes: [
        'O HD externo fica protegido automaticamente porque está conectado via USB.',
        'O ransomware criptografa também o HD externo, pois para o sistema ele é só mais um disco acessível.',
        'O Windows bloqueia qualquer escrita no HD externo quando detecta ransomware.',
      ],
      correta: 1,
      explicacao: 'Ransomwares varrem discos locais, HDs externos conectados e pastas de rede mapeadas. Por isso a regra 3-2-1 exige pelo menos 1 cópia offline (desconectada) ou imutável na nuvem.',
    },
    {
      pergunta: 'Um usuário avisa que clicou num anexo suspeito e os arquivos da pasta compartilhada começaram a mudar de nome. Qual deve ser a primeira ação imediata?',
      opcoes: [
        'Puxar o cabo de rede e desligar o Wi-Fi da máquina na hora para cortar o acesso ao servidor.',
        'Formatar o computador correndo antes de avisar o time de TI.',
        'Esperar o processo terminar para ver se o antivírus limpa sozinho.',
      ],
      correta: 0,
      explicacao: 'Isolar a máquina da rede imediatamente trava a criptografia das pastas SMB compartilhadas. Depois, avise a TI sem apagar evidências e troque senhas usando outro aparelho limpo.',
    },
  ],
  'seg-acessos': [
    {
      pergunta: 'Por que o Princípio do Privilégio Mínimo recomenda que usuários do dia a dia não tenham permissão de Administrador no Windows?',
      opcoes: [
        'Porque contas de administrador deixam a internet do escritório mais lenta.',
        'Porque sem privilégio de administrador, o UAC barra instalações silenciosas e limita o estrago caso alguém clique num arquivo malicioso.',
        'Porque contas padrão não conseguem abrir navegador nem planilhas.',
      ],
      correta: 1,
      explicacao: 'Com conta padrão, qualquer tentativa de instalar software ou mexer no sistema esbarra na tela do UAC pedindo credencial da TI, reduzindo muito o risco de infecção.',
    },
    {
      pergunta: 'Você precisa trabalhar de um café usando Wi-Fi público e acessar uma pasta interna do servidor da empresa. Qual é a combinação segura?',
      opcoes: [
        'Conectar na VPN corporativa antes de abrir os sistemas internos e travar a tela com Win + L sempre que levantar.',
        'Desligar o firewall do notebook para o Wi-Fi do café conectar mais rápido.',
        'Pedir a senha do administrador por telefone caso o acesso bloqueie.',
      ],
      correta: 0,
      explicacao: 'A VPN cria um túnel criptografado protegendo seus dados no Wi-Fi público, e o hábito de apertar Win + L evita acessos físicos indevidos quando você sai da mesa.',
    },
  ],
  'git-branches': [
    {
      tipo: 'montar-cmd',
      pergunta: 'Você quer testar uma tela nova sem mexer na main. Monte o comando para criar e entrar na branch nova-tela:',
      prompt: '$',
      sequencia: ['git switch', '-c', 'nova-tela'],
      extras: ['git push', 'main', '-d'],
      saida: "Switched to a new branch 'nova-tela'",
      explicacao: 'git switch -c cria uma branch nova e já entra nela para você trabalhar num rascunho seguro.',
    },
    {
      tipo: 'ache-erro',
      pergunta: 'O arquivo quebrou após um merge. Clique na linha inserida pelo Git que marca o conflito e precisa ser removida:',
      tela: 'terminal',
      tituloTela: 'index.html (conflito de merge)',
      linhas: [
        { texto: '<h1>Bancada</h1>' },
        { texto: '<<<<<<< HEAD', correto: true },
        { texto: '<p>Texto da página</p>' },
        { texto: '<footer>Rodapé</footer>' },
      ],
      explicacao: 'O marcador <<<<<<< HEAD é inserido pelo Git quando duas branches editam o mesmo trecho. Escolha qual versão manter, apague os marcadores, salve e dê commit.',
    },
  ],
  'git-rotina': [
    {
      tipo: 'ache-erro',
      pergunta: 'Antes de commitar, você conferiu o git status. Clique no arquivo que NÃO deve ir para o repositório:',
      tela: 'terminal',
      tituloTela: '$ git status (antes do commit)',
      linhas: [
        { texto: 'modified: index.html' },
        { texto: 'modified: src/style.css' },
        { texto: 'new file: .env (SENHA_BANCO=12345)', correto: true },
        { texto: 'modified: README.md' },
      ],
      explicacao: 'Arquivos .env guardam senhas e chaves privadas. Coloque .env no .gitignore para nunca subir credenciais no histórico do Git.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Você quebrou index.html localmente antes de commitar. Monte o comando para desfazer a alteração:',
      prompt: '$',
      sequencia: ['git restore', 'index.html'],
      extras: ['git push', 'git clone', '--hard'],
      saida: 'Alterações descartadas em index.html.',
      explicacao: 'git restore devolve o arquivo para a última versão salva no Git em segundos, sem mexer no resto do projeto.',
    },
  ],
  'rotina-remoto': [
    {
      pergunta: 'O banco só é acessível de dentro da rede. Como abrir no DBeaver do seu notebook?',
      opcoes: [
        'Liberando a porta 5432 no firewall só para o seu IP de casa.',
        'Com um túnel: ssh -L 5433:10.0.20.20:5432 ana@salto.empresa.com',
        'Com ssh -R 5433:10.0.20.20:5432 ana@salto.empresa.com',
      ],
      correta: 1,
      explicacao: 'O -L cria a porta no seu lado e leva até o banco. O -R abre a porta no servidor, e o IP de casa costuma mudar.',
    },
    {
      pergunta: 'Você mudou o sshd_config do servidor de salto. Qual é o jeito seguro de aplicar?',
      opcoes: [
        'Reiniciar o servidor inteiro para garantir que tudo recarregou.',
        'Fechar a sessão e entrar de novo para testar a mudança.',
        'Conferir com sshd -t, recarregar e testar em outra janela.',
      ],
      correta: 2,
      explicacao: 'Se o arquivo tiver erro, a sessão que ficou aberta é a sua única porta de volta.',
    },
    {
      pergunta: 'Quem trabalha de casa precisa usar RDP em um servidor Windows. Como liberar?',
      opcoes: [
        'Pela VPN, com o RDP aceito só de dentro da rede.',
        'Redirecionando a porta 3389 no roteador da empresa.',
        'Trocando a porta 3389 por outra menos conhecida.',
      ],
      correta: 0,
      explicacao: 'RDP exposto é atacado o dia inteiro. Trocar a porta não resolve, porque os robôs varrem todas.',
    },
  ],
  'rotina-inventario': [
    {
      pergunta: 'Uma pessoa saiu da empresa agora. O que vem primeiro nos acessos dela?',
      opcoes: [
        'Formatar o notebook, para ninguém ver os arquivos dela.',
        'Remover a licença, para a empresa parar de pagar.',
        'Bloquear a conta e encerrar as sessões abertas.',
      ],
      correta: 2,
      explicacao: 'Enquanto a conta estiver ativa, ela ainda acessa os dados da empresa pelo celular. O resto pode esperar alguns minutos.',
    },
    {
      pergunta: 'Qual nome serve para o notebook 2 da Recepção?',
      opcoes: [
        'REC-NB02',
        'RECEPCAO-NOTEBOOK-02',
        'DESKTOP-8F3K2LQ',
      ],
      correta: 0,
      explicacao: 'Ele mostra o setor, o tipo e o número, e cabe no limite de 15 caracteres do Windows. O segundo passa do limite.',
    },
    {
      pergunta: 'Onde guardar a senha do roteador?',
      opcoes: [
        'Em uma planilha na pasta da TI, com o nome disfarçado.',
        'Em um gerenciador de senhas compartilhado pela equipe.',
        'Só com a pessoa responsável, para não espalhar.',
      ],
      correta: 1,
      explicacao: 'O cofre é criptografado e controla quem acessa. Se só uma pessoa sabe a senha, a equipe trava quando ela sai de férias.',
    },
  ],
  'linux-servicos': [
    {
      tipo: 'montar-cmd',
      pergunta: 'O site caiu porque o serviço nginx parou. Monte o comando para reiniciar o serviço:',
      prompt: '$',
      sequencia: ['sudo systemctl', 'restart', 'nginx'],
      extras: ['apt install', 'status', 'kill -9'],
      saida: 'nginx.service: active (running)',
      explicacao: 'sudo systemctl restart reinicia o serviço no systemd. Use enable para garantir que ele também ligue sozinho em todo boot.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Você criou backup.sh e o Linux deu "Permissão negada". Monte o comando para dar permissão de execução:',
      prompt: '$',
      sequencia: ['chmod', '+x', 'backup.sh'],
      extras: ['chown', '-la', 'rm -f'],
      saida: '-rwxr-xr-x backup.sh',
      explicacao: 'chmod +x adiciona a permissão de execução (x) ao script para rodar com ./backup.sh.',
    },
  ],
  'seg-updates': [
    {"pergunta": "Uma falha tem CVSS 9.8 em um servidor isolado. Outra tem 7.5, está na internet e na lista KEV. Qual vem primeiro?", "opcoes": ["A de 9.8, porque a nota manda.", "A de 7.5, porque já é explorada e está exposta.", "Tanto faz."], "correta": 1, "explicacao": "CVSS mede gravidade. O risco junta exposição e exploração."},
    {
      pergunta: 'Qual é a principal diferença entre um antivírus tradicional e um EDR corporativo?',
      opcoes: [
        'O antivírus tradicional busca assinaturas de vírus conhecidos; o EDR analisa comportamento suspeito e consegue isolar a máquina e mostrar a linha do tempo do ataque.',
        'O EDR só funciona em servidores Linux e não existe para Windows.',
        'O EDR é apenas um segundo antivírus instalado junto com o Defender.',
      ],
      correta: 0,
      explicacao: 'Enquanto o antivírus comum compara arquivos com listas de ameaças conhecidas, o EDR vigia comportamentos anormais (como Word abrindo PowerShell e criptografando arquivos) mesmo em ataques novos.',
    },
    {
      pergunta: 'Uma atualização recente do Windows quebrou um sistema antigo da empresa. Qual é a conduta certa?',
      opcoes: [
        'Desativar o serviço do Windows Update para sempre em todas as máquinas.',
        'Desinstalar apenas aquela atualização específica e pausar por alguns dias enquanto o fabricante corrige, mantendo a rotina de patches ativa.',
        'Instalar dois antivírus pagos ao mesmo tempo para compensar.',
      ],
      correta: 1,
      explicacao: 'Desligar o Windows Update de vez deixa a rede exposta a novas CVEs. O correto é reverter só o patch problemático, pausar brevemente e testar antes de liberar em massa (via WSUS ou Intune).',
    },
  ],
  'seg-bitlocker': [
    {
      pergunta: 'Um notebook corporativo com BitLocker ligado foi roubado. Se o ladrão tirar o SSD e ligar em outro computador, o que acontece?',
      opcoes: [
        'Ele consegue ler todos os arquivos normalmente, porque a senha do Windows não protege o SSD.',
        'Os dados ficam completamente ilegíveis (embaralhados) sem a chave de recuperação.',
        'O SSD apaga todos os arquivos sozinho assim que sai do notebook.',
      ],
      correta: 1,
      explicacao: 'O BitLocker criptografa o disco inteiro. Sem o chip TPM original e sem a chave de recuperação de 48 dígitos, ninguém consegue ler o conteúdo do SSD.',
    },
    {
      pergunta: 'Você vai atualizar a BIOS ou trocar a placa-mãe de um notebook protegido com BitLocker. Qual é o cuidado obrigatório antes de mexer?',
      opcoes: [
        'Suspender a proteção do BitLocker (manage-bde -protectors -disable C:) e confirmar que a chave de 48 dígitos está salva no Active Directory/Entra ID ou na conta Microsoft.',
        'Não precisa fazer nada: a placa-mãe nova cria outra chave sozinha sem pedir nada.',
        'Desligar o notebook da tomada e formatar o SSD antes de abrir a tampa.',
      ],
      correta: 0,
      explicacao: 'Alterar a BIOS ou trocar a placa-mãe muda o chip TPM e faz o BitLocker pedir a chave de 48 dígitos no próximo boot. Suspender antes e ter a chave guardada evita perder os dados para sempre.',
    },
  ],
  'ad-smb': [
    {
      tipo: 'ache-erro',
      pergunta: 'Carla abre arquivos da pasta Financeiro, mas não consegue salvar pela rede. Clique na linha que está bloqueando:',
      tela: 'painel',
      tituloTela: '\\\\SRV-ARQ01\\Financeiro · Carla não consegue salvar',
      linhas: [
        { rotulo: 'Usuário', texto: 'carla.mendes (Ativa)' },
        { rotulo: 'Grupo', texto: 'GRP_Financeiro (Membro)' },
        { rotulo: 'Compartilhamento (SMB)', texto: 'Somente Leitura', correto: true },
        { rotulo: 'Segurança (NTFS)', texto: 'Controle Total' },
      ],
      explicacao: 'No acesso pela rede, Compartilhamento (SMB) e Segurança (NTFS) são avaliados juntos e sempre vence a permissão mais restritiva. Como o SMB está em Somente Leitura, o NTFS não libera gravação.',
    },
  ],
  'ad-gpos': [
    {
      tipo: 'montar-cmd',
      pergunta: 'Você acabou de criar uma GPO no servidor e quer que o Windows puxe a regra na hora. Monte o comando:',
      prompt: 'C:\\>',
      sequencia: ['gpupdate', '/force'],
      extras: ['ipconfig', '/flushdns', 'spooler'],
      saida: 'Atualização da Diretiva do Computador concluída com êxito.',
      explicacao: 'Por padrão o Windows atualiza GPOs a cada 90 minutos. gpupdate /force obriga a máquina a puxar as políticas do domínio imediatamente.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Agora monte o comando para ver o resumo das GPOs aplicadas nesse PC:',
      prompt: 'C:\\>',
      sequencia: ['gpresult', '/r'],
      extras: ['gpupdate', '/all', 'ping'],
      saida: 'Objetos de Política de Grupo Aplicados: GPO_Mapear_Financeiro',
      explicacao: 'gpresult /r lista o resumo das GPOs aplicadas. Rode o CMD como Administrador para exibir também as políticas de Computador.',
    },
  ],
  'srv-monitoramento': [
    {
      tipo: 'ache-erro',
      pergunta: 'Um PC reiniciou sozinho no meio do expediente. Clique no evento que aponta para queda brusca de energia, fonte ou temperatura:',
      tela: 'terminal',
      tituloTela: 'Visualizador de Eventos · PC reiniciou sozinho',
      linhas: [
        { rotulo: 'Info · ID 6005', texto: 'Serviço de log iniciado' },
        { rotulo: 'Crítico · ID 41', texto: 'Kernel-Power (desligamento inesperado sem 1074)', correto: true },
        { rotulo: 'Info · ID 7036', texto: 'Serviço Spooler em execução' },
      ],
      explicacao: 'O evento 1074 registra quem pediu um reinício normal. Sem ele, o ID 41 (Kernel-Power) indica desligamento brusco por queda de energia, fonte ruim ou superaquecimento.',
    },
  ],
  'infra-fibra': [
    {
      pergunta: 'Você ligou dois switches por fibra, os módulos são iguais, mas o link não sobe. Qual é o primeiro conserto a tentar?',
      opcoes: [
        'Inverter o par no conector LC de uma das pontas, para o transmissor chegar no receptor do outro lado.',
        'Olhar dentro do módulo para ver se a luz está saindo.',
        'Trocar a fibra por um cabo de rede comum de 300 metros.',
      ],
      correta: 0,
      explicacao: 'Par invertido é a causa mais comum de link de fibra que não sobe. E nunca olhe dentro da fibra: a luz é infravermelha e pode machucar o olho.',
    },
    {
      pergunta: 'A fibra que liga dois prédios a 2 km de distância tem capa amarela. Que módulo SFP combina com ela?',
      opcoes: [
        'Um módulo SX, de multimodo.',
        'Um módulo LX ou LR, de monomodo.',
        'Qualquer módulo, a cor da capa não importa.',
      ],
      correta: 1,
      explicacao: 'Capa amarela é fibra monomodo, feita para longas distâncias. Ela combina com módulos LX/LR. O SX é para multimodo, de curta distância.',
    },
  ],
  'sys-ad-pastas': [
    {
      pergunta: 'Na pasta do Financeiro, o Compartilhamento dá Leitura ao grupo e o NTFS dá Modificar. O que a pessoa consegue fazer pela rede?',
      opcoes: [
        'Modificar, porque o NTFS manda mais.',
        'Apenas ler, porque pela rede vence a permissão mais restritiva das duas.',
        'Nada, porque as duas permissões estão diferentes.',
      ],
      correta: 1,
      explicacao: 'Pela rede o Windows confere as duas trancas e vale a mais restritiva. Por isso muitas empresas deixam o Compartilhamento mais aberto e controlam tudo pelo NTFS.',
    },
    {
      pergunta: 'Qual é a principal vantagem de colocar os PCs da empresa num domínio (Active Directory) em vez de usar contas locais?',
      opcoes: [
        'O PC fica mais rápido.',
        'As contas e regras ficam centralizadas no servidor: a pessoa entra com o mesmo login em qualquer PC e a TI gerencia tudo de um lugar só.',
        'Não é mais preciso ter senha.',
      ],
      correta: 1,
      explicacao: 'Com domínio, a conta existe uma vez só no servidor. Criar, bloquear ou trocar a senha de alguém vale para todos os PCs ao mesmo tempo.',
    },
  ],
  'ad-gpo': [
    {
      pergunta: 'A Carla entrou no Financeiro e precisa acessar 12 pastas do setor. Qual é o jeito profissional de dar o acesso?',
      opcoes: [
        'Adicionar carla.mendes em cada uma das 12 pastas.',
        'Colocar a Carla no grupo GRP_Financeiro, que já tem permissão nas pastas.',
        'Dar a ela permissão de Administrador do Domínio.',
      ],
      correta: 1,
      explicacao: 'Permissão vai para o grupo, nunca para a pessoa. Quando alguém entra ou sai do setor, basta mexer no grupo, e todas as pastas acompanham.',
    },
    {
      pergunta: 'Você acabou de criar uma GPO e quer testar agora no PC do usuário, sem esperar nem reiniciar. Qual comando usar?',
      opcoes: [
        'gpupdate /force',
        'ipconfig /renew',
        'sfc /scannow',
      ],
      correta: 0,
      explicacao: 'O gpupdate /force puxa as políticas na hora. Depois, o gpresult /r mostra quais GPOs foram realmente aplicadas.',
    },
  ],
  'desk-4': [
    {
      pergunta: 'O PC tem placa de vídeo dedicada, liga, mas o monitor diz "sem sinal". O cabo está na saída de vídeo da placa-mãe. O que fazer primeiro?',
      opcoes: [
        'Trocar a fonte.',
        'Passar o cabo para a saída da placa de vídeo, nas saídas de baixo do gabinete.',
        'Reinstalar o Windows.',
      ],
      correta: 1,
      explicacao: 'Com placa de vídeo instalada, as saídas da placa-mãe ficam desativadas na maioria dos casos. É o teste mais barato e resolve muitos chamados.',
    },
    {
      pergunta: 'Qual é a causa mais comum de tela preta com as ventoinhas girando?',
      opcoes: [
        'Memória RAM mal encaixada ou com contatos sujos.',
        'Monitor queimado.',
        'Vírus no Windows.',
      ],
      correta: 0,
      explicacao: 'Tire os pentes, limpe os contatos com borracha branca e encaixe até as travas fecharem. Depois teste um pente por vez.',
    },
  ],
  'desk-6': [
    {
      pergunta: 'O PC diz que não há sistema. Você entra na BIOS e o SSD não aparece na lista. Por onde seguir?',
      opcoes: [
        'Reinstalar o Windows pelo pendrive.',
        'Tratar como problema físico: trocar o cabo SATA, a porta e conferir a energia do disco.',
        'Limpar a CMOS e mudar o modo para Legacy.',
      ],
      correta: 1,
      explicacao: 'Se a BIOS não enxerga o disco, o Windows não tem como iniciar. O problema é cabo, porta, energia ou o próprio SSD.',
    },
    {
      pergunta: 'O SSD aparece na BIOS, mas o PC diz que não há sistema. O disco é GPT. O que conferir?',
      opcoes: [
        'Se a placa está em modo UEFI, porque disco GPT precisa de UEFI.',
        'Se a pasta térmica está seca.',
        'Se o monitor está na entrada HDMI.',
      ],
      correta: 0,
      explicacao: 'Disco GPT precisa da placa em UEFI, e MBR precisa de Legacy. A combinação errada faz o PC procurar o sistema e não achar.',
    },
  ],
  'desk-7': [
    {
      pergunta: 'Um PC dá tela azul em momentos aleatórios, cada vez com um código diferente. Para onde isso aponta?',
      opcoes: [
        'Para um driver específico.',
        'Para peça: memória, disco ou temperatura.',
        'Para o papel de parede.',
      ],
      correta: 1,
      explicacao: 'Códigos diferentes em horas aleatórias apontam para peça. Tela azul que acontece sempre na mesma ação aponta para driver.',
    },
    {
      pergunta: 'O PC reinicia rápido demais e você não consegue ler o código da tela azul. O que fazer?',
      opcoes: [
        'Desativar a reinicialização automática nas configurações avançadas do sistema.',
        'Trocar o monitor por um maior.',
        'Desligar o PC da tomada durante o boot.',
      ],
      correta: 0,
      explicacao: 'Sem a reinicialização automática, a tela azul fica parada para você anotar ou fotografar o código de parada.',
    },
  ],
  'desk-8': [
    {
      pergunta: 'O PC apaga sozinho sempre que a pessoa abre um jogo pesado. Qual é o principal suspeito?',
      opcoes: [
        'O teclado.',
        'A fonte que não aguenta a carga, ou o processador esquentando demais.',
        'O antivírus.',
      ],
      correta: 1,
      explicacao: 'Desligamento sob carga aponta para fonte fraca ou superaquecimento. Meça os 12 V com o PC em uso e confira a temperatura.',
    },
    {
      pergunta: 'Medindo os 12 V da fonte com o PC em uso, você lê 11,1 V. O que isso indica?',
      opcoes: [
        'Está normal, qualquer valor perto de 12 V serve.',
        'Fonte fraca: abaixo de 11,40 V sob carga já está fora da norma.',
        'Que o multímetro está na escala errada.',
      ],
      correta: 1,
      explicacao: 'A norma aceita uma pequena variação nos 12 V. Abaixo de 11,40 V com carga, a fonte já não está entregando o que deveria.',
    },
  ],
  'aula-1': [
    {
      pergunta: 'Na comparação com a caixa d\'água, o que representa a tensão?',
      opcoes: [
        'A quantidade de água que passa pelo cano por segundo.',
        'A altura da caixa, a força que empurra a água.',
        'O trecho estreito do cano.',
      ],
      correta: 1,
      explicacao: 'A altura é a tensão (força que empurra), a quantidade de água é a corrente e o aperto no cano é a resistência.',
    },
    {
      pergunta: 'Um fio se solta no meio de um circuito simples. O que acontece com a corrente?',
      opcoes: [
        'Para no circuito todo.',
        'Continua só antes do ponto solto.',
        'Aumenta para compensar.',
      ],
      correta: 0,
      explicacao: 'A corrente só existe com o caminho fechado, de um polo ao outro. Abriu em qualquer ponto, para tudo.',
    },
  ],
  'aula-2': [
    {
      pergunta: 'Bateria de 9 V e resistor de 1 kΩ. Qual é a corrente?',
      opcoes: [
        '9 A',
        '9 mA',
        '0,9 mA',
      ],
      correta: 1,
      explicacao: 'I = V ÷ R = 9 ÷ 1000 = 0,009 A, que são 9 mA. Sempre converta 1 kΩ em 1000 Ω antes da conta.',
    },
    {
      pergunta: 'Você quer descobrir qual resistor usar. Qual fórmula da Lei de Ohm serve para isso?',
      opcoes: [
        'R = V ÷ I',
        'V = R ÷ I',
        'I = R × V',
      ],
      correta: 0,
      explicacao: 'Para achar a resistência, divida a tensão pela corrente que você quer. No triângulo, tampe o R e leia V sobre I.',
    },
  ],
  'aula-3': [
    {
      pergunta: 'Qual perna do LED vai no positivo?',
      opcoes: [
        'A mais curta, do lado chanfrado.',
        'A mais comprida, o ânodo.',
        'Tanto faz, o LED não tem lado.',
      ],
      correta: 1,
      explicacao: 'A perna comprida é o ânodo e vai no positivo. Ao contrário, o LED só não acende. Direto na bateria, sem resistor, ele queima.',
    },
    {
      pergunta: 'USB de 5 V, LED vermelho (cerca de 2 V) e 15 mA. A conta dá 200 Ω, que não existe na loja. Qual resistor usar?',
      opcoes: [
        '180 Ω, o próximo abaixo.',
        '220 Ω, o próximo valor comercial acima.',
        'Nenhum, ligue o LED direto.',
      ],
      correta: 1,
      explicacao: 'Arredonde sempre para cima: a corrente fica um pouco menor, o que é seguro. Para baixo, o LED recebe corrente demais.',
    },
  ],
  'aula-4': [
    {
      pergunta: 'Dois resistores de 1 kΩ ligados em paralelo dão quanto?',
      opcoes: [
        '2 kΩ',
        '1 kΩ',
        '500 Ω',
      ],
      correta: 2,
      explicacao: 'Em paralelo, dois resistores iguais dão a metade de um: 500 Ω. Em série, eles somariam 2 kΩ.',
    },
    {
      pergunta: 'Por que cada aparelho da sua casa recebe a tensão completa da tomada?',
      opcoes: [
        'Porque as tomadas estão ligadas em paralelo.',
        'Porque as tomadas estão ligadas em série.',
        'Porque cada aparelho tem a própria fonte de energia.',
      ],
      correta: 0,
      explicacao: 'Em paralelo, todos ficam ligados nos mesmos dois pontos e recebem a tensão inteira. A fonte do PC alimenta as peças do mesmo jeito.',
    },
  ],
  'aula-5': [
    {
      pergunta: 'Na escala de 20 V, o visor do multímetro mostra só um "1" do lado esquerdo. O que isso quer dizer?',
      opcoes: [
        'Que a tensão é de 1 V.',
        'Que a medida passou do limite da escala: gire para uma escala maior.',
        'Que o multímetro está sem bateria.',
      ],
      correta: 1,
      explicacao: 'O "1" sozinho é o aviso de que o valor não cabe na escala. Um sinal de menos, por outro lado, só indica pontas invertidas.',
    },
    {
      pergunta: 'Onde fica a ponta preta do multímetro?',
      opcoes: [
        'Sempre no borne COM.',
        'No 10A para medir tensão.',
        'No VΩmA, junto com a vermelha.',
      ],
      correta: 0,
      explicacao: 'A preta fica sempre no COM. A vermelha fica no VΩmA para quase tudo e só vai para o 10A ao medir corrente alta.',
    },
  ],
  'mont-cpu': [
    {"pergunta": "A CPU sobe a 90 °C poucos segundos depois de ligar. O que olhar primeiro?", "opcoes": ["Trocar a fonte.", "O contato do cooler: plástico na base, aperto torto ou falta de pasta.", "Pôr mais ventoinhas no gabinete."], "correta": 1, "explicacao": "Subida em segundos é falta de contato. Ar quente no gabinete aquece aos poucos."},
    {"pergunta": "Processador novo, mesma marca e mesmo soquete, mas sem imagem. Qual causa é comum?", "opcoes": ["A BIOS da placa ainda não conhece esse modelo.", "O processador precisa de driver.", "A memória é grande demais."], "correta": 0, "explicacao": "A lista de processadores no site da placa mostra a versão mínima da BIOS."},
  ],
  'mont-memoria': [
    {
      pergunta: 'A placa-mãe tem 4 slots de memória e você vai instalar 2 pentes. Onde eles vão, segundo quase todo fabricante?',
      opcoes: [
        'Nos dois primeiros slots, colados lado a lado.',
        'Nos slots A2 e B2, o segundo e o quarto contando a partir do processador.',
        'Em qualquer slot, não faz diferença.',
      ],
      correta: 1,
      explicacao: 'A2 e B2 ativam o Dual-Channel. Pentes colados lado a lado podem ficar no mesmo canal e perder desempenho.',
    },
    {"pergunta": "Comprou memória de 3200 e o Windows mostra 2400. O que falta?", "opcoes": ["Instalar o driver da memória.", "Ligar o perfil XMP ou EXPO na BIOS.", "Trocar os pentes de slot todo mês."], "correta": 1, "explicacao": "Sem o perfil, a memória liga na velocidade padrão, mais baixa e segura."},
  ],
  'mont-cabos': [
    {"pergunta": "Qual cabo de 8 pinos vai perto do processador?", "opcoes": ["O PCIe, que se divide em 6+2.", "O EPS, que se divide em 4+4.", "Qualquer um dos dois."], "correta": 1, "explicacao": "Os pinos de 12 V e terra são invertidos entre eles. Trocar pode causar curto."},
    {"pergunta": "A fonte modular queimou e a nova é de outra marca. Dá para aproveitar os cabos?", "opcoes": ["Sim, o conector é igual.", "Sim, se for a mesma potência.", "Não, a ligação do lado da fonte muda."], "correta": 2, "explicacao": "O lado da fonte não tem padrão. Um cabo errado leva 12 V para onde deveria ter 5 V."},
  ],
  'mont-boot': [
    {"pergunta": "A luz DRAM ficou acesa e não há imagem. Qual é o primeiro teste?", "opcoes": ["Deixar um pente só, no slot A2.", "Trocar o SSD.", "Reinstalar o Windows."], "correta": 0, "explicacao": "A luz mostra onde o autoteste parou. DRAM é a memória."},
    {"pergunta": "PC novo, recém-montado, com a luz BOOT acesa. O que isso quer dizer?", "opcoes": ["A placa-mãe queimou.", "O hardware passou e falta o sistema.", "A CPU está sem energia."], "correta": 1, "explicacao": "BOOT é a última etapa. Sem Windows instalado, é o esperado."},
  ],
  'note-abrir': [
    {"pergunta": "Abriu a tampa de baixo. O que fazer antes de mexer em qualquer peça?", "opcoes": ["Tirar a memória.", "Limpar a ventoinha.", "Desconectar a bateria da placa."], "correta": 2, "explicacao": "Com a bateria ligada a placa tem energia, mesmo com o notebook desligado."},
    {"pergunta": "Depois de fechar, o teclado não funciona. Qual é o suspeito?", "opcoes": ["O flat, com a trava ZIF aberta ou o cabo torto.", "O Windows corrompido.", "A bateria descarregada."], "correta": 0, "explicacao": "Trava aberta é o erro mais comum. Por isso se testa antes de pôr todos os parafusos."},
  ],
  'erro-sistema': [
    {"pergunta": "O sfc diz que achou erros e não conseguiu reparar. Qual é o próximo passo?", "opcoes": ["Formatar.", "Rodar o DISM com RestoreHealth e depois o sfc de novo.", "Rodar o sfc dez vezes."], "correta": 1, "explicacao": "O DISM conserta o estoque de arquivos que o sfc usa."},
    {"pergunta": "O evento Kernel-Power 41 diz qual foi o defeito?", "opcoes": ["Sim, é sempre a fonte.", "Sim, é sempre a memória.", "Não, só diz que o PC caiu sem desligar."], "correta": 2, "explicacao": "Procure o que foi registrado logo antes da queda."},
  ],
  'erro-disco': [
    {"pergunta": "O HD tem setores pendentes e os dados importam. O que vem primeiro?", "opcoes": ["chkdsk /r no disco original.", "Copiar os dados ou clonar com ddrescue.", "Desfragmentar."], "correta": 1, "explicacao": "O chkdsk /r força a leitura inteira e pode acabar de matar o disco."},
    {"pergunta": "O UDMA_CRC_Error_Count não para de subir. O que trocar?", "opcoes": ["O cabo SATA.", "O disco.", "O Windows."], "correta": 0, "explicacao": "CRC conta erro na viagem dos dados pelo cabo, não dentro do disco."},
  ],
  'desk-montagem': [
    {"pergunta": "Seu gabinete só aceita Micro-ATX e Mini-ITX. Qual placa não cabe?", "opcoes": ["A ATX.", "A Micro-ATX.", "A Mini-ITX."], "correta": 0, "explicacao": "A ATX tem 305 mm de altura, uns 6 cm a mais que a Micro-ATX."},
    {
      pergunta: 'Sobrou um espaçador (standoff) do gabinete bem embaixo de uma área da placa sem furo. O que fazer?',
      opcoes: [
        'Deixar, ele ajuda a segurar a placa.',
        'Retirar antes de instalar a placa, porque ele pode encostar na solda e causar curto.',
        'Colocar fita isolante em cima.',
      ],
      correta: 1,
      explicacao: 'Cada espaçador precisa coincidir com um furo da placa. Um espaçador sobrando encosta nas soldas de baixo e pode causar curto.',
    },
  ],
  'sys-1': [
    {
      "pergunta": "Qual é a vantagem do Ventoy sobre gravar o pendrive com o Rufus?",
      "opcoes": [
        "Você instala o Ventoy uma vez e depois só copia vários arquivos ISO para o pendrive.",
        "O Ventoy deixa a instalação do Windows mais rápida.",
        "O Ventoy dispensa o modo UEFI."
      ],
      "correta": 0,
      "explicacao": "Com o Ventoy, um pendrive guarda Windows, Linux e ferramentas de diagnóstico juntos, e aparece um menu para escolher no boot."
    },
    {
      "pergunta": "Vai gravar o Windows 11 no Rufus para um PC novo. Que combinação escolher?",
      "opcoes": [
        "MBR e BIOS (Legacy).",
        "GPT e UEFI.",
        "Tanto faz, o Windows ajusta sozinho."
      ],
      "correta": 1,
      "explicacao": "O Windows 11 exige UEFI, e UEFI trabalha com disco GPT. É a combinação padrão de qualquer PC dos últimos anos."
    },
    {
      "pergunta": "Copiou o arquivo .iso para um pendrive comum e o PC não inicia por ele. Por quê?",
      "opcoes": [
        "O pendrive precisa ser preparado por uma ferramenta como Rufus ou Ventoy.",
        "A ISO estava corrompida.",
        "O PC só inicia por DVD."
      ],
      "correta": 0,
      "explicacao": "O arquivo solto é só um arquivo. Rufus ou Ventoy criam no pendrive a estrutura que o computador reconhece na hora de iniciar."
    }
  ],
  'sys-particoes': [
    {
      "pergunta": "Num notebook Intel novo, a instalação do Windows não mostra nenhum SSD. Qual é a causa mais comum?",
      "opcoes": [
        "SSD queimado de fábrica.",
        "O Intel VMD ligado, que exige o driver Intel RST na hora da instalação (ou desativar o VMD na BIOS).",
        "Pendrive gravado em FAT32."
      ],
      "correta": 1,
      "explicacao": "Com o VMD ativo, o instalador só enxerga o SSD depois de carregar o driver IRST. A outra saída é desativar o VMD na BIOS."
    },
    {
      "pergunta": "Na tela de partições aparecem \"Unidade 0 Partição 3\" e \"Unidade 1 Partição 1\". O que isso diz?",
      "opcoes": [
        "São partes do mesmo disco.",
        "São dois discos físicos diferentes: o número da unidade separa os discos.",
        "A unidade 1 é o pendrive de instalação, sempre."
      ],
      "correta": 1,
      "explicacao": "Tudo que começa com Unidade 0 está no mesmo disco. Unidade 1 é outro disco físico. O tamanho ajuda a saber qual é qual."
    },
    {
      "pergunta": "O PC tem um HD de dados do cliente e você está inseguro na tela de partições. O que fazer?",
      "opcoes": [
        "Apagar tudo e restaurar do backup depois.",
        "Desligar da tomada e desconectar o cabo SATA do HD de dados antes de instalar.",
        "Instalar o Windows no HD de dados."
      ],
      "correta": 1,
      "explicacao": "Sem o cabo, o HD de dados nem aparece na lista: não há como apagá-lo por engano."
    }
  ],
  'sys-2': [
    {
      "pergunta": "Qual a diferença entre entrar na BIOS e abrir o Menu de Boot?",
      "opcoes": [
        "Nenhuma, são a mesma tela.",
        "A BIOS muda configurações; o Menu de Boot (F12, F11, Esc) só escolhe por onde iniciar uma vez, sem mudar nada.",
        "O Menu de Boot apaga a configuração da BIOS."
      ],
      "correta": 1,
      "explicacao": "Para instalar o Windows por um pendrive uma vez, o Menu de Boot basta. A BIOS é para mudar a ordem de boot de vez e outras opções."
    },
    {
      "pergunta": "Depois de trocar a bateria da placa (CMOS), o PC diz que não encontra o sistema. O que conferir primeiro?",
      "opcoes": [
        "A ordem de boot e o modo UEFI, que voltaram ao padrão.",
        "A memória RAM.",
        "A fonte."
      ],
      "correta": 0,
      "explicacao": "Limpar a CMOS volta tudo ao padrão de fábrica. A ordem de boot ou o modo UEFI/Legacy podem ter mudado, e o PC procura o sistema no lugar errado."
    },
    {
      "pergunta": "Por que não sair mudando opções de tensão e frequência na BIOS?",
      "opcoes": [
        "Porque não fazem diferença.",
        "Porque um valor errado pode impedir o PC de dar imagem ou deixá-lo instável.",
        "Porque apagam o Windows."
      ],
      "correta": 1,
      "explicacao": "Tensão e frequência erradas causam travamentos e tela preta. Se mexeu e deu problema, limpe a CMOS para voltar ao padrão."
    }
  ],
  'sys-3': [
    {
      "pergunta": "O cliente diz \"pode apagar tudo, não tem nada importante\". O que fazer?",
      "opcoes": [
        "Formatar logo, ele autorizou.",
        "Conferir mesmo assim as pastas do usuário, favoritos, certificados .pfx, e-mails .pst e pastas na raiz do C:.",
        "Copiar só a pasta Documentos."
      ],
      "correta": 1,
      "explicacao": "Dois dias depois a pessoa lembra da planilha ou do certificado digital. Conferir leva minutos e evita perda sem volta."
    },
    {
      "pergunta": "Quando clonar o disco antigo para o SSD novo é melhor que instalar do zero?",
      "opcoes": [
        "Quando o Windows antigo estava com vírus e tela azul.",
        "Quando o Windows está saudável e há programas e licenças difíceis de reinstalar.",
        "Sempre, clonar é mais rápido."
      ],
      "correta": 1,
      "explicacao": "A clonagem copia o Windows como está, inclusive os problemas. Com o sistema saudável e programas chatos de reinstalar, ela poupa horas."
    }
  ],
  'sys-drivers': [
    {
      "pergunta": "Depois de instalar o Windows, qual a ordem mais segura para os drivers?",
      "opcoes": [
        "Atualizador automático de drivers primeiro.",
        "Windows Update, depois o Gerenciador de Dispositivos e, para o que faltar, o site do fabricante.",
        "Só o site do fabricante, nunca o Windows Update."
      ],
      "correta": 1,
      "explicacao": "O Windows Update já traz a maioria dos drivers. O que sobrar com ponto de exclamação vem do site oficial do fabricante."
    },
    {
      "pergunta": "O notebook ficou sem Wi-Fi depois de formatar. Como conseguir internet para baixar o driver?",
      "opcoes": [
        "Não tem jeito, precisa de outro PC.",
        "Cabo de rede no roteador ou ancoragem USB do celular.",
        "Reinstalar o Windows de novo."
      ],
      "correta": 1,
      "explicacao": "Pelo cabo ou pela ancoragem USB do celular, o Windows Update ou o site do fabricante entregam o driver do Wi-Fi."
    }
  ],
  'web-como-funciona': [
    {
      tipo: 'ache-erro',
      pergunta: 'O sistema interno não abre no navegador. Você conferiu as etapas do Enter até a tela. Clique na etapa que falhou:',
      tela: 'painel',
      tituloTela: 'Diagnóstico da conexão · https://erp.empresa.com.br',
      linhas: [
        { rotulo: '1. DNS', texto: 'erp.empresa.com.br -> 200.10.20.30 (OK)' },
        { rotulo: '2. TCP', texto: 'Conexão na porta 443 estabelecida (OK)' },
        { rotulo: '3. TLS / HTTPS', texto: 'ERR_CERT_DATE_INVALID (certificado expirou ontem)', correto: true },
        { rotulo: '4. Navegador', texto: 'Bloqueou a página com aviso de conexão não segura' },
      ],
      explicacao: 'DNS e porta 443 responderam normal, mas o certificado TLS venceu. Renovar o certificado no servidor (e conferir se a data do PC está certa) resolve o erro.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte o comando para testar no terminal apenas os cabeçalhos e o status HTTP do site:',
      prompt: '$',
      sequencia: ['curl', '-I', 'https://erp.empresa.com.br'],
      extras: ['ping', '-r', 'http://localhost:22'],
      saida: 'HTTP/2 200\ncontent-type: text/html; charset=utf-8',
      explicacao: 'curl -I faz um pedido buscando apenas os cabeçalhos HTTP e o código de status, sem baixar a página inteira.',
    },
  ],
  'web-http-apis': [
    {
      tipo: 'ache-erro',
      pergunta: 'O sistema web caiu para todo o escritório. Você rodou curl -I no servidor. Clique na linha que entrega a causa:',
      tela: 'terminal',
      tituloTela: '$ curl -I https://api.empresa.com.br/pedidos',
      linhas: [
        { texto: 'HTTP/1.1 502 Bad Gateway', correto: true },
        { rotulo: 'Server', texto: 'nginx/1.24.0 (Ubuntu)' },
        { rotulo: 'Content-Type', texto: 'text/html' },
        { rotulo: 'Connection', texto: 'keep-alive' },
      ],
      explicacao: '502 Bad Gateway mostra que o nginx está no ar, mas a aplicação backend atrás dele caiu ou travou. O próximo passo é checar o serviço da aplicação no servidor.',
    },
    {
      tipo: 'ache-erro',
      pergunta: 'Uma analista já está logada no sistema, mas não consegue abrir a tela de relatórios. Clique na resposta que explica o bloqueio:',
      tela: 'painel',
      tituloTela: 'Resposta da API · GET /api/relatorios/faturamento',
      linhas: [
        { rotulo: 'Authorization', texto: 'Bearer token_valido_ana (sessão ativa)' },
        { rotulo: 'Status HTTP', texto: '403 Forbidden', correto: true },
        { rotulo: 'Content-Type', texto: 'application/json' },
        { rotulo: 'Body', texto: '{"erro": "Perfil sem acesso ao módulo financeiro"}' },
      ],
      explicacao: '403 Forbidden significa que o servidor reconheceu o login, mas o perfil da usuária não tem permissão para aquela rota. Não adianta limpar cache nem relogar: precisa ajustar o perfil de acesso.',
    },
  ],
  'db-fundamentos': [
    {
      tipo: 'ache-erro',
      pergunta: 'Você está revisando uma tabela de pedidos antes de subir o sistema. Clique na linha que quebra a integridade da Chave Estrangeira (FK):',
      tela: 'painel',
      tituloTela: 'Tabela pedidos (clientes cadastrados: id 10, 11 e 12)',
      linhas: [
        { rotulo: 'Pedido 501', texto: 'cliente_id: 10 | valor: R$ 890,00 | status: pago' },
        { rotulo: 'Pedido 502', texto: 'cliente_id: 11 | valor: R$ 240,00 | status: aberto' },
        { rotulo: 'Pedido 503', texto: 'cliente_id: 999 | valor: R$ 450,00 | status: pago', correto: true },
        { rotulo: 'Pedido 504', texto: 'cliente_id: 12 | valor: R$ 180,00 | status: pago' },
      ],
      explicacao: 'A chave estrangeira cliente_id = 999 aponta para um cliente que não existe na tabela clientes. O banco relacional bloqueia isso para impedir pedidos órfãos.',
    },
    {
      tipo: 'ache-erro',
      pergunta: 'A equipe escolheu qual banco usar para cada tarefa do sistema. Clique na escolha inadequada para o cenário:',
      tela: 'painel',
      tituloTela: 'Arquitetura de bancos do ERP',
      linhas: [
        { rotulo: 'Notas fiscais e contas a pagar', texto: 'PostgreSQL (Relacional com transações ACID)' },
        { rotulo: 'Cache de sessão de login', texto: 'Redis (Chave-valor em memória RAM)' },
        { rotulo: 'Controle financeiro de 50 mil pedidos', texto: 'Planilha de Excel na pasta compartilhada da rede', correto: true },
        { rotulo: 'Catálogo flexível de eventos', texto: 'MongoDB (Documentos JSON)' },
      ],
      explicacao: 'Planilha compartilhada não aguenta dezenas de acessos simultâneos, trava na rede e não garante tipos de dados nem chaves. Para 50 mil pedidos financeiros, use um banco relacional (PostgreSQL, MySQL ou SQL Server).',
    },
  ],
  'db-consultas': [
    {
      tipo: 'ache-erro',
      pergunta: 'O suporte rodou uma consulta para achar clientes sem telefone cadastrado, mas não voltou nenhuma linha mesmo existindo vários. Clique na linha com o erro:',
      tela: 'terminal',
      tituloTela: 'Consulta SQL · clientes sem telefone',
      linhas: [
        { texto: 'SELECT id, nome, email' },
        { texto: 'FROM clientes' },
        { texto: 'WHERE telefone = NULL', correto: true },
        { texto: 'ORDER BY nome ASC LIMIT 20;' },
      ],
      explicacao: 'No SQL, nada é "igual" a NULL. Para filtrar campos vazios, use sempre WHERE telefone IS NULL (ou IS NOT NULL).',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte a consulta SQL para listar nome e email apenas dos clientes ativos, limitando a 20 linhas:',
      prompt: 'sql>',
      sequencia: ['SELECT nome, email', 'FROM clientes', 'WHERE ativo = 1', 'LIMIT 20;'],
      extras: ['DELETE', 'DROP TABLE', 'GROUP BY'],
      saida: 'nome         | email\nAna Silva    | ana@empresa.com\nCarlos Lima  | carlos@empresa.com',
      explicacao: 'SELECT escolhe as colunas, FROM indica a tabela, WHERE filtra apenas os ativos e LIMIT 20 evita puxar linhas demais em produção.',
    },
  ],
  'db-joins': [
    {
      tipo: 'ache-erro',
      pergunta: 'O relatório de pedidos multiplicou o faturamento e trouxe clientes trocados. Clique na linha onde o JOIN foi escrito errado:',
      tela: 'terminal',
      tituloTela: 'Consulta SQL · pedidos com nome do cliente',
      linhas: [
        { texto: 'SELECT c.nome, p.id, p.valor' },
        { texto: 'FROM pedidos AS p' },
        { texto: 'INNER JOIN clientes AS c ON c.id = p.id', correto: true },
        { texto: 'ORDER BY p.valor DESC;' },
      ],
      explicacao: 'O JOIN ligou c.id com p.id (número do pedido) em vez da chave estrangeira p.cliente_id. O certo é ON c.id = p.cliente_id.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte a consulta para listar TODOS os clientes e seus pedidos, mantendo inclusive quem nunca comprou (NULL):',
      prompt: 'sql>',
      sequencia: ['SELECT c.nome, p.valor', 'FROM clientes AS c', 'LEFT JOIN pedidos AS p', 'ON p.cliente_id = c.id;'],
      extras: ['INNER JOIN', 'DELETE FROM', 'ON c.id = p.id'],
      saida: 'nome         | valor\nAna Silva    | 890.00\nLoja Sul     | NULL',
      explicacao: 'LEFT JOIN mantém todas as linhas da tabela da esquerda (clientes) mesmo quando não há correspondência em pedidos, preenchendo o lado direito com NULL.',
    },
  ],
  'db-escrita-segura': [
    {
      tipo: 'ache-erro',
      pergunta: 'Um técnico preparou quatro comandos SQL para rodar em produção. Clique na linha perigosa que apagaria a tabela inteira:',
      tela: 'terminal',
      tituloTela: 'Script SQL · banco producao_erp',
      linhas: [
        { texto: 'SELECT id, nome FROM clientes WHERE ativo = 0 LIMIT 10;' },
        { texto: 'UPDATE clientes SET ativo = 0 WHERE id = 842;' },
        { texto: 'DELETE FROM pedidos;', correto: true },
        { texto: 'SELECT COUNT(*) FROM pedidos WHERE status = \'cancelado\';' },
      ],
      explicacao: 'DELETE FROM pedidos; sem cláusula WHERE apaga todas as linhas da tabela inteira de uma vez. Sempre filtre com WHERE e teste antes com um SELECT.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Você abriu um BEGIN;, rodou um UPDATE e viu que alterou 500 linhas em vez de 1. Monte o comando para desfazer tudo na hora:',
      prompt: 'sql>',
      sequencia: ['ROLLBACK;'],
      extras: ['COMMIT;', 'DROP TABLE;', 'TRUNCATE;'],
      saida: 'ROLLBACK (0 linhas alteradas na tabela)',
      explicacao: 'Antes do COMMIT, o comando ROLLBACK desfaz todas as alterações feitas dentro da transação, devolvendo o banco ao estado exato de antes do BEGIN.',
    },
  ],
  'web-devtools': [
    {
      tipo: 'ache-erro',
      pergunta: 'A tela de cadastro abriu em branco. Você abriu o F12 na aba Console. Clique na linha que mostra o bloqueio real:',
      tela: 'terminal',
      tituloTela: 'DevTools · Console',
      linhas: [
        { texto: '[Info] App carregado em 180 ms' },
        { texto: 'Access to fetch at \'https://api.empresa.com/clientes\' blocked by CORS policy', correto: true },
        { texto: '[Info] Versão do frontend: 2.4.1' },
        { texto: 'DevTools conectado ao navegador' },
      ],
      explicacao: 'O erro de CORS indica que a API (backend) não autorizou o domínio do frontend no cabeçalho Access-Control-Allow-Origin. O ajuste é no servidor da API, não no PC do usuário.',
    },
    {
      tipo: 'ache-erro',
      pergunta: 'O usuário clica em "Gerar Relatório" e a tela fica girando até dar erro. Clique na linha da aba Network que aponta o gargalo no servidor:',
      tela: 'painel',
      tituloTela: 'DevTools · Network (Filtro: Fetch/XHR)',
      linhas: [
        { rotulo: '/api/usuario', texto: 'GET · 200 OK · 85 ms' },
        { rotulo: '/api/menu', texto: 'GET · 200 OK · 60 ms' },
        { rotulo: '/api/relatorios/vendas', texto: 'GET · 500 Internal Server Error · 6.4 s', correto: true },
        { rotulo: '/api/notificacoes', texto: 'GET · 200 OK · 92 ms' },
      ],
      explicacao: 'A chamada /api/relatorios/vendas demorou 6,4 s e voltou 500. Isso prova que o problema está no processamento dessa rota no backend ou na consulta SQL, e não no navegador.',
    },
  ],
  'cloud-fundamentos': [
    {
      tipo: 'ache-erro',
      pergunta: 'Um colega está comparando Contêiner Docker com Máquina Virtual (VM) na revisão da equipe. Clique na afirmação ERRADA:',
      tela: 'painel',
      tituloTela: 'Comparativo · Contêiner Docker vs VM',
      linhas: [
        { rotulo: 'Kernel', texto: 'O contêiner compartilha o kernel Linux do servidor host' },
        { rotulo: 'Isolamento', texto: 'Namespaces isolam processos/rede e Cgroups limitam CPU e RAM' },
        { rotulo: 'Sistema Operacional', texto: 'Cada contêiner carrega seu próprio kernel completo igual a uma VM', correto: true },
        { rotulo: 'Imagem vs Contêiner', texto: 'A imagem é o molde somente leitura; o contêiner é a instância rodando' },
      ],
      explicacao: 'Diferente da VM, o contêiner não carrega um kernel próprio: ele compartilha o kernel Linux do host usando Namespaces e Cgroups, por isso sobe em segundos consumindo pouca RAM.',
    },
    {
      tipo: 'ache-erro',
      pergunta: 'Você precisa explicar por que duas imagens baseadas em node:24-alpine ocupam pouco espaço no disco. Clique no conceito certo:',
      tela: 'painel',
      tituloTela: 'Arquitetura · Imagens e Camadas',
      linhas: [
        { rotulo: 'Camadas (Layers)', texto: 'Camadas somente leitura compartilhadas entre imagens reduzem disco e download', correto: true },
        { rotulo: 'Registry', texto: 'Apaga as imagens antigas automaticamente toda noite' },
        { rotulo: 'Docker CLI', texto: 'Executa o código sem usar memória RAM do servidor' },
        { rotulo: 'VM embutida', texto: 'Compacta o Windows inteiro dentro de cada contêiner' },
      ],
      explicacao: 'As imagens Docker são empilhadas em camadas somente leitura. Quando vários projetos usam a mesma base (como node:24-alpine), o Docker baixa e armazena essa camada uma única vez.',
    },
  ],
  'cloud-containers': [
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte o comando para subir um contêiner Nginx em segundo plano (-d), expondo a porta 8080 do seu PC para a porta 80 interna:',
      prompt: '$',
      sequencia: ['docker run', '-d', '-p 8080:80', 'nginx:1.27-alpine'],
      extras: ['docker stop', '-v 80:8080', 'git push'],
      saida: '9f3c2a1b8e4d... (Nginx acessível em http://localhost:8080)',
      explicacao: 'docker run -d sobe em segundo plano e -p 8080:80 mapeia a porta do host (esquerda) para a porta interna do contêiner (direita).',
    },
    {
      tipo: 'ache-erro',
      pergunta: 'A equipe atualizou a imagem do PostgreSQL e todos os clientes cadastrados sumiram. Clique na linha do comando original que causou a perda:',
      tela: 'terminal',
      tituloTela: 'Script que subiu o contêiner do banco',
      linhas: [
        { texto: 'docker run -d --name banco-erp \\' },
        { texto: '  -e POSTGRES_PASSWORD=segredo \\' },
        { texto: '  # (sem flag -v montando volume em /var/lib/postgresql/data)', correto: true },
        { texto: '  postgres:16-alpine' },
      ],
      explicacao: 'Sem montar um volume (-v dados_pg:/var/lib/postgresql/data), os dados ficam presos na camada temporária do contêiner e desaparecem assim que ele é removido ou recriado.',
    },
  ],
  'cloud-compose-env': [
    {
      tipo: 'ache-erro',
      pergunta: 'A API subiu no Docker Compose mas não consegue conectar no serviço "banco" (erro ECONNREFUSED 127.0.0.1:5432). Clique na variável errada no .env:',
      tela: 'terminal',
      tituloTela: 'Arquivo .env da aplicação no Docker Compose',
      linhas: [
        { rotulo: 'DB_HOST', texto: 'localhost', correto: true },
        { rotulo: 'DB_PORT', texto: '5432' },
        { rotulo: 'DB_NAME', texto: 'erp_producao' },
        { rotulo: 'DB_USER', texto: 'app_user' },
      ],
      explicacao: 'Dentro do contêiner da API, localhost aponta para a própria API. No Docker Compose, use o nome do serviço do banco (DB_HOST=banco), resolvido automaticamente pelo DNS interno do Docker.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Você terminou de ajustar o docker-compose.yml e o .env. Monte o comando para subir todos os serviços em segundo plano:',
      prompt: '$',
      sequencia: ['docker compose', 'up', '-d'],
      extras: ['down -v', 'rm -rf', 'docker ps'],
      saida: '[+] Running 2/2\n ✔ Container app-banco-1  Started\n ✔ Container app-api-1    Started',
      explicacao: 'docker compose up -d cria a rede interna, monta os volumes e sobe todos os serviços descritos no docker-compose.yml em segundo plano.',
    },
  ],
  'cloud-cicd-deploy': [
    {
      tipo: 'ache-erro',
      pergunta: 'Após o deploy, os usuários estão vendo "502 Bad Gateway" no navegador. Clique na linha do diagnóstico que explica a causa:',
      tela: 'painel',
      tituloTela: 'Diagnóstico do servidor de produção',
      linhas: [
        { rotulo: 'DNS e HTTPS (443)', texto: 'Certificado TLS válido e Nginx respondendo' },
        { rotulo: 'Proxy Reverso (Nginx)', texto: 'proxy_pass http://api:3000 configurado' },
        { rotulo: 'Contêiner api', texto: 'Exited (1) há 2 minutos · erro ao ler JWT_SECRET', correto: true },
        { rotulo: 'Banco PostgreSQL', texto: 'Up and healthy' },
      ],
      explicacao: '502 Bad Gateway significa que o Proxy Reverso está vivo, mas não conseguiu falar com a aplicação atrás dele porque o contêiner da API caiu.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'A nova versão api:v1.4.2 quebrou o login em produção. Monte o comando para ver os logs em tempo real do contêiner api antes de acionar o rollback:',
      prompt: '$',
      sequencia: ['docker logs', '-f', 'api'],
      extras: ['docker rm', '--force', 'ping'],
      saida: 'ERROR: Missing JWT_SECRET -> iniciando rollback para api:v1.4.1',
      explicacao: 'docker logs -f api lê a saída padrão (stdout/stderr) do contêiner em tempo real, mostrando exatamente por que a aplicação falhou antes de voltar para a imagem anterior.',
    },
  ],
  'uml-visao': [
    {
      tipo: 'ache-erro',
      pergunta: 'O time escolheu um diagrama para cada dúvida. Uma escolha não responde à pergunta. Qual?',
      tela: 'painel',
      tituloTela: 'Plano de documentação',
      linhas: [
        { rotulo: 'Que porta abrir no firewall?', texto: 'Diagrama de implantação' },
        { rotulo: 'Em que ordem a API chama o gateway e o banco?', texto: 'Diagrama de classes', correto: true },
        { rotulo: 'Dá para cancelar depois que saiu para entrega?', texto: 'Diagrama de estados' },
        { rotulo: 'Quais tabelas o banco vai ter?', texto: 'Diagrama de classes' },
      ],
      explicacao: 'Classes mostra o que existe, sem ordem. Quem mostra ordem de chamadas é o diagrama de sequência.',
    },
  ],
  'uml-atividades': [
    {
      tipo: 'ache-erro',
      pergunta: 'A entrega está saindo sem a bebida. Qual linha do processo causa isso?',
      tela: 'painel',
      tituloTela: 'Processo da cozinha',
      linhas: [
        { rotulo: 'Passo 1', texto: 'Losango: pago? Se não, cancelar' },
        { rotulo: 'Passo 2', texto: 'Barra abre: assar pizza e separar bebida' },
        { rotulo: 'Passo 3', texto: 'Assar pizza segue direto para entregar', correto: true },
        { rotulo: 'Passo 4', texto: 'Separar bebida chega na segunda barra' },
      ],
      explicacao: 'O caminho da pizza pulou a segunda barra. Sem as duas chegando nela, nada garante que a bebida ficou pronta.',
    },
  ],
  'uml-arquitetura': [
    {
      tipo: 'ache-erro',
      pergunta: 'Você compara o docker-compose com o diagrama de implantação. Qual linha abriu uma porta que o desenho não tem?',
      tela: 'terminal',
      tituloTela: 'docker-compose.yml',
      linhas: [
        { texto: 'nginx: ports: ["443:443"]' },
        { texto: 'api: expose: ["3000"]' },
        { texto: 'db: ports: ["5432:5432"]', correto: true },
        { texto: 'db: volumes: ["dados:/var/lib/postgresql/data"]' },
      ],
      explicacao: 'ports publica no servidor inteiro. No desenho, só a API chega ao banco, e pela rede interna. expose apenas documenta a porta, sem publicar.',
    },
  ],
  'uml-texto': [
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte a linha Mermaid em que o gateway avisa a API sem ninguém esperar:',
      prompt: 'mermaid>',
      sequencia: ['GW', '-)', 'API', ': pagamento confirmado'],
      extras: ['->>', '-->>', 'participant'],
      saida: 'GW-)API: pagamento confirmado',
      explicacao: 'O -) é a seta assíncrona. ->> espera resposta e -->> é a própria resposta.',
    },
  ],
  'uml-requisitos': [
    {
      tipo: 'ache-erro',
      pergunta: 'Você está revisando a lista de requisitos do novo sistema de pedidos. Clique na linha que foi classificada na categoria ERRADA:',
      tela: 'painel',
      tituloTela: 'Planilha de Requisitos · Sistema de Pedidos',
      linhas: [
        { rotulo: 'RF-01', texto: 'O sistema deve gerar o QR Code PIX ao finalizar o pedido.' },
        { rotulo: 'RNF-01', texto: 'A busca de pedidos por CPF deve responder em menos de 1 segundo.' },
        { rotulo: 'RF-02', texto: 'As senhas dos usuários devem ficar salvas com criptografia forte e HTTPS.', correto: true },
        { rotulo: 'RN-01', texto: 'Pedidos acima de R$ 200 pagos no PIX recebem 10% de desconto.' },
      ],
      explicacao: 'Criptografia de senhas e HTTPS definem segurança (como o sistema protege os dados), portanto é um Requisito Não Funcional (RNF), e não um Requisito Funcional (RF).',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte uma História de Usuário completa e bem estruturada para o time de desenvolvimento:',
      prompt: 'historia>',
      sequencia: ['Como vendedor,', 'quero buscar pedidos por CPF,', 'para responder rápido ao cliente.'],
      extras: ['Usar PostgreSQL 16,', 'Mudar cor do botão,', 'Em menos de 200ms'],
      saida: 'História válida: perfil + ação + benefício de negócio claros.',
      explicacao: 'Uma boa História de Usuário conecta quem usa (perfil), o que precisa fazer (ação) e o valor gerado (benefício), deixando detalhes técnicos para os critérios ou tarefas.',
    },
  ],
  'uml-casos-sequencia': [
    {
      tipo: 'ache-erro',
      pergunta: 'O time desenhou o Diagrama de Casos de Uso da loja online. Clique na relação que usou o estereótipo ERRADO:',
      tela: 'painel',
      tituloTela: 'Revisão · Diagrama de Casos de Uso',
      linhas: [
        { rotulo: 'Ator humano', texto: 'Cliente -> Fazer Pedido' },
        { rotulo: 'Ator externo', texto: 'Gateway PIX -> Pagar via PIX' },
        { rotulo: '<<include>>', texto: 'Fazer Pedido ---<<include>>---> Validar Estoque (sempre obrigatório)' },
        { rotulo: '<<include>>', texto: 'Fazer Pedido ---<<include>>---> Aplicar Cupom de Desconto (opcional)', correto: true },
      ],
      explicacao: 'Aplicar Cupom de Desconto é opcional (nem todo cliente tem cupom). Comportamento opcional ou condicional usa <<extend>> apontando do opcional para o caso principal, nunca <<include>>.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte a ordem correta das chamadas síncronas no Diagrama de Sequência de um pagamento PIX:',
      prompt: 'seq>',
      sequencia: ['Frontend -> API:', 'POST /pedidos', '-> Banco SQL:', 'INSERT aguardando', '-> Gateway PIX'],
      extras: ['DROP TABLE', 'Frontend -> Banco direto', 'DNS Lookup'],
      saida: 'Fluxo seguro: API grava o pedido no banco antes de chamar o Gateway PIX e devolve 201 Created com o QR Code.',
      explicacao: 'O Frontend nunca fala direto com o Banco SQL: ele chama a API, que persiste o pedido com status aguardando, solicita a cobrança ao Gateway PIX e retorna o QR Code.',
    },
  ],
  'uml-classes-oo': [
    {
      tipo: 'ache-erro',
      pergunta: 'Na tradução do Diagrama de Classes para o Banco Relacional, um estagiário cometeu um erro de modelagem. Clique na linha incorreta:',
      tela: 'painel',
      tituloTela: 'Mapeamento UML -> Tabelas SQL',
      linhas: [
        { rotulo: 'Classe Cliente', texto: 'vira tabela clientes com id (PK) e nome' },
        { rotulo: 'Pedido *..* Produto', texto: 'cria tabela intermediária itens_pedido com pedido_id (FK) e produto_id (FK)' },
        { rotulo: 'Cliente 1..* Pedido', texto: 'coloca a coluna pedido_id (FK) dentro da tabela clientes', correto: true },
        { rotulo: 'Composição', texto: 'Pedido ◆- ItemPedido: se apagar o pedido, os itens não existem sozinhos' },
      ],
      explicacao: 'Numa relação 1..* (um cliente tem vários pedidos), a Chave Estrangeira (FK) vai sempre na tabela do lado "muitos": cliente_id fica dentro de pedidos. Colocar pedido_id em clientes limitaria cada cliente a um único pedido.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte a tradução correta de um relacionamento Muitos para Muitos (Pedido *..* Produto) em UML para SQL:',
      prompt: 'model>',
      sequencia: ['Tabela itens_pedido', 'com pedido_id (FK)', 'e produto_id (FK)'],
      extras: ['Coluna lista_produtos em pedidos', 'Sem chave estrangeira', 'Herança simples'],
      saida: 'Relação N:N normalizada com sucesso: cada item liga um pedido a um produto sem repetir colunas.',
      explicacao: 'Relacionamentos *..* (muitos para muitos) sempre viram uma tabela intermediária contendo as duas chaves estrangeiras (pedido_id e produto_id), mais atributos da ligação como quantidade.',
    },
  ],
  'uml-estados-projetos': [
    {
      tipo: 'ache-erro',
      pergunta: 'A auditoria revisou o log de mudanças de status de um pedido no e-commerce. Clique na transição IMPOSSÍVEL que a Máquina de Estados deveria ter bloqueado:',
      tela: 'terminal',
      tituloTela: 'Auditoria · Transições de Estado do Pedido #842',
      linhas: [
        { texto: '[10:01] Criado -> Aguardando Pagamento (checkout finalizado)' },
        { texto: '[10:04] Aguardando Pagamento -> Pago (webhook PIX confirmado)' },
        { texto: '[14:20] Pago -> Enviado -> Entregue (transportadora confirmou)' },
        { texto: '[18:45] Entregue -> Cancelado (botão cancelar clicado na tela)', correto: true },
      ],
      explicacao: 'Entregue é um estado final do pedido. Depois que a mercadoria foi entregue, não existe transição direta para Cancelado (qualquer devolução exige um fluxo separado de estorno/devolução).',
    },
    {
      tipo: 'ache-erro',
      pergunta: 'Um time de suporte com 3 pessoas adotou Kanban, mas as tarefas continuam atrasando. Clique no diagnóstico que explica o gargalo no quadro:',
      tela: 'painel',
      tituloTela: 'Quadro Kanban · Equipe de 3 analistas',
      linhas: [
        { rotulo: 'A Fazer', texto: '18 chamados priorizados no backlog' },
        { rotulo: 'Fazendo', texto: '14 tarefas abertas ao mesmo tempo (sem limite de WIP)', correto: true },
        { rotulo: 'Revisão', texto: '1 tarefa aguardando validação' },
        { rotulo: 'Feito', texto: '2 tarefas entregues na semana' },
      ],
      explicacao: 'Sem limite de WIP na coluna Fazendo, cada analista fica pulando entre 4 ou 5 tarefas simultâneas e quase nada chega em Feito. Travar o WIP força o time a terminar antes de puxar coisa nova.',
    },
  ],
  'poo-classes-objetos': [
    {
      tipo: 'ache-erro',
      pergunta: 'Um dev quis criar uma segunda conta independente para o João, mas ao depositar na conta do João o saldo da Ana também mudou. Clique na linha que causou o bug:',
      tela: 'terminal',
      tituloTela: 'Revisão de código · contas.js',
      linhas: [
        { texto: 'const contaAna = new ContaBancaria("Ana Silva", 500);' },
        { texto: 'const contaJoao = contaAna;', correto: true },
        { texto: 'contaJoao.depositar(200);' },
        { texto: 'console.log(contaAna.saldo); // imprimiu 700 em vez de 500' },
      ],
      explicacao: 'Fazer contaJoao = contaAna copia apenas a referência de memória: as duas variáveis apontam para o mesmo objeto. Para criar uma instância independente, é preciso chamar new ContaBancaria(...).',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte o trecho que instancia um novo objeto Pedido usando o construtor e executa o método calcularTotal():',
      prompt: 'poo>',
      sequencia: ['const pedido =', 'new Pedido(101)', ';', 'pedido.calcularTotal()'],
      extras: ['Pedido.novo(101)', 'class Pedido(101)', 'SELECT * FROM pedidos'],
      saida: 'Objeto criado na memória (#0x4F) e método calcularTotal() executado sobre essa instância.',
      explicacao: 'O operador new chama o construtor da classe para criar o objeto na memória; depois chamamos os métodos diretamente sobre a instância criada (pedido.calcularTotal()).',
    },
  ],
  'poo-encapsulamento': [
    {
      tipo: 'ache-erro',
      pergunta: 'Na auditoria da classe ContaBancaria, um saldo negativo de R$ -9999 apareceu no banco de dados sem nenhum erro. Clique na linha que quebra o encapsulamento:',
      tela: 'painel',
      tituloTela: 'Code Review · ContaBancaria.ts',
      linhas: [
        { rotulo: 'Atributo', texto: 'public saldo: number = 0; // alterado direto por qualquer tela', correto: true },
        { rotulo: 'Leitura', texto: 'public consultarSaldo(): number { return this.saldo; }' },
        { rotulo: 'Depósito', texto: 'public depositar(valor: number) { if (valor <= 0) throw new Error(); ... }' },
        { rotulo: 'Saque', texto: 'public sacar(valor: number) { if (valor > this.saldo) throw new Error(); ... }' },
      ],
      explicacao: 'Com saldo marcado como public, qualquer parte do sistema pode escrever conta.saldo = -9999 pulando as validações de depositar() e sacar(). O atributo precisa ser private (-).',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte a proteção encapsulada correta para trancar o saldo e validar o saque dentro da classe:',
      prompt: 'encap>',
      sequencia: ['private saldo = 0;', 'public sacar(valor)', '{ if (valor > this.saldo)', 'throw new Error("Sem saldo"); }'],
      extras: ['public saldo = 0;', 'setSaldo(-9999);', 'GRANT ALL ON saldo'],
      saida: 'Estado protegido: nenhuma tela externa consegue deixar o saldo negativo por fora da regra.',
      explicacao: 'Marcar o atributo como private (-) impede escrita direta de fora, e o método de negócio sacar(valor) concentra a regra que bloqueia valores acima do saldo disponível.',
    },
  ],
  'poo-heranca-polimorfismo': [
    {
      tipo: 'ache-erro',
      pergunta: 'O time está revisando a modelagem OO de um e-commerce. Clique na decisão de arquitetura que viola o uso correto de Herança e Polimorfismo:',
      tela: 'painel',
      tituloTela: 'Revisão de Arquitetura · Loja Online',
      linhas: [
        { rotulo: 'Composição', texto: 'Pedido tem um Cliente e uma lista de ItemPedido.' },
        { rotulo: 'Herança ruim', texto: 'class Pedido extends Cliente (para herdar o nome do cliente)', correto: true },
        { rotulo: 'Interface', texto: 'interface MetodoPagamento { pagar(valor: number): void }' },
        { rotulo: 'Polimorfismo', texto: 'Checkout chama metodoPagamento.pagar(valor) sem if/else por tipo.' },
      ],
      explicacao: 'Um Pedido não "é um" Cliente, ele "tem um" Cliente. Usar herança só para reaproveitar campos cria acoplamento errado; nesse caso a relação correta é Composição.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte o contrato polimórfico que permite plugar PagamentoPix no Checkout sem usar if/else:',
      prompt: 'poli>',
      sequencia: ['interface MetodoPagamento', '{ pagar(valor): void }', 'class PagamentoPix', 'implements MetodoPagamento'],
      extras: ['if (tipo === "pix")', 'extends Checkout', 'DROP INTERFACE'],
      saida: 'Contrato aplicado: Checkout agora aceita PagamentoPix, Cartao ou Boleto usando apenas metodo.pagar(valor).',
      explicacao: 'Definir a interface MetodoPagamento e fazer PagamentoPix implementá-la garante o mesmo método pagar(valor), eliminando blocos gigantes de if/else no Checkout.',
    },
  ],
  'poo-solid-boas-praticas': [
    {
      tipo: 'ache-erro',
      pergunta: 'Uma alteração simples no rodapé do e-mail acabou quebrando o cálculo de impostos do pedido. Clique na classe que está violando o princípio S (Responsabilidade Única):',
      tela: 'painel',
      tituloTela: 'Diagnóstico SOLID · Serviços do Backend',
      linhas: [
        { rotulo: 'FreteSedex', texto: 'Calcula apenas prazo e valor de entrega via Sedex.' },
        { rotulo: 'PedidoTudoEmUm', texto: 'Calcula imposto, executa SQL, gera PDF e envia e-mail SMTP.', correto: true },
        { rotulo: 'PedidoRepo', texto: 'Apenas salva e busca pedidos no banco PostgreSQL.' },
        { rotulo: 'Checkout', texto: 'Recebe a interface MetodoPagamento e chama pagar(valor).' },
      ],
      explicacao: 'PedidoTudoEmUm é uma clássica "Classe Deus" com quatro motivos diferentes para mudar (regra fiscal, banco, PDF e e-mail). Separar cada responsabilidade evita efeitos colaterais.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte o construtor de PedidoService aplicando Inversão de Dependência (D do SOLID) para facilitar testes sem banco:',
      prompt: 'solid>',
      sequencia: ['class PedidoService', '{ constructor(repo: PedidoRepo)', '{ this.repo = repo; } }'],
      extras: ['new MySQLConnection("prod")', 'if (tipo === "mysql")', 'extends BancoDeDados'],
      saida: 'DIP aplicado: PedidoService depende da interface PedidoRepo, aceitando Postgres em produção e Memória nos testes.',
      explicacao: 'Na Inversão de Dependência (DIP), a classe de negócio recebe a interface do repositório no construtor em vez de dar new num driver fixo de banco dentro dela.',
    },
  ],
  'db-nosql': [
    {
      tipo: 'ache-erro',
      pergunta: 'O time escolheu bancos para 4 módulos da empresa. Clique na escolha inadequada para o caso:',
      tela: 'painel',
      tituloTela: 'Arquitetura de Bancos · Revisão',
      linhas: [
        { rotulo: 'Financeiro / ERP', texto: 'PostgreSQL (transações ACID e chaves PK/FK)' },
        { rotulo: 'Sessão e Carrinho', texto: 'Redis em memória com expiração automática (TTL)' },
        { rotulo: 'Notas Fiscais e Saldos', texto: 'Cache volátil em memória sem persistência nem transação', correto: true },
        { rotulo: 'Catálogo de produtos variados', texto: 'MongoDB com documentos JSON flexíveis' },
      ],
      explicacao: 'Notas fiscais e saldos exigem consistência forte e durabilidade em disco (banco relacional ACID). Cache volátil serve para acelerar leituras temporárias, nunca como fonte oficial de dinheiro.',
    },
  ],
  'db-indices-backup': [
    {
      tipo: 'montar-cmd',
      pergunta: 'O relatório de pedidos por cliente está travando a CPU em Full Table Scan. Monte o comando para criar o índice certo:',
      prompt: 'sql>',
      sequencia: ['CREATE INDEX', 'idx_pedidos_cliente', 'ON pedidos (cliente_id);'],
      extras: ['DROP TABLE', 'SELECT *', 'WHERE id = 1'],
      saida: 'CREATE INDEX · consulta caiu de 1.800 ms para 2 ms (Index Scan).',
      explicacao: 'Criar um índice na coluna mais filtrada no WHERE ou JOIN elimina o Full Table Scan e acelera a busca de segundos para milissegundos.',
    },
  ],
  'cloud-finops': [
    {
      tipo: 'ache-erro',
      pergunta: 'O docker build de uma API Node está reinstalando todos os pacotes do npm (3 minutos) a cada linha alterada no código. Clique na causa no Dockerfile:',
      tela: 'terminal',
      tituloTela: 'Dockerfile da API',
      linhas: [
        { texto: 'FROM node:24-alpine' },
        { texto: 'WORKDIR /app' },
        { texto: 'COPY . .   # copia o código inteiro ANTES do npm ci', correto: true },
        { texto: 'RUN npm ci --omit=dev' },
      ],
      explicacao: 'Como o cache de camadas invalida tudo abaixo da linha que mudou, copiar package*.json e rodar npm ci ANTES de COPY . . faz o Docker reaproveitar as dependências em cache.',
    },
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte o comando para construir uma imagem Docker chamada minha-api com a tag 1.0 usando o Dockerfile da pasta atual:',
      prompt: '$',
      sequencia: ['docker build', '-t minha-api:1.0', '.'],
      extras: ['docker run', '-p 80:80', 'compose down'],
      saida: '[+] Building 4.2s · naming to docker.io/library/minha-api:1.0',
      explicacao: 'docker build -t nome:tag . constrói a imagem usando o Dockerfile e o contexto de arquivos da pasta atual (.).',
    },
  ],
  'uml-sequencia': [
    {
      tipo: 'ache-erro',
      pergunta: 'Na revisão do Diagrama de Sequência do PIX, uma afirmação está errada. Clique nela:',
      tela: 'painel',
      tituloTela: 'Revisão · Diagrama de Sequência PIX',
      linhas: [
        { rotulo: 'Linha de vida', texto: 'Representa cada participante (Frontend, API, Banco, Gateway) ao longo do tempo' },
        { rotulo: 'Seta cheia', texto: 'Chamada síncrona onde quem chama aguarda a resposta' },
        { rotulo: 'Webhook de confirmação', texto: 'Deve travar a tela do usuário esperando o pagamento por até 2 horas', correto: true },
        { rotulo: 'Timeout e idempotência', texto: 'Evitam cobrança duplicada se o cliente clicar duas vezes' },
      ],
      explicacao: 'A confirmação do pagamento PIX chega de forma assíncrona via webhook. A tela nunca deve ficar travada em chamada síncrona esperando o cliente abrir o app do banco.',
    },
  ],
  'uml-gestao-projetos': [
    {
      tipo: 'ache-erro',
      pergunta: 'O quadro Kanban da equipe travou: 9 tarefas estão em "Fazendo" há duas semanas e nada vai para "Feito". Clique na causa raiz:',
      tela: 'painel',
      tituloTela: 'Diagnóstico do Fluxo · Equipe de TI',
      linhas: [
        { rotulo: 'Colunas do quadro', texto: 'A Fazer -> Fazendo -> Revisão -> Feito' },
        { rotulo: 'Limite de WIP', texto: 'Desativado: todo mundo puxa tarefa nova sem terminar a anterior', correto: true },
        { rotulo: 'Daily curta', texto: 'Alinhamento de 15 minutos sobre impedimentos' },
        { rotulo: 'Backlog priorizado', texto: 'Demandas ordenadas por valor e urgência' },
      ],
      explicacao: 'Sem limite de WIP (Work in Progress), o time acumula trabalho pela metade, troca de contexto o dia inteiro e para de concluir entregas.',
    },
  ],
  'poo-polimorfismo-interfaces': [
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte a assinatura de um método polimórfico que aceita qualquer forma de pagamento sem precisar de if/else:',
      prompt: 'poo>',
      sequencia: ['finalizar(pagamento: MetodoPagamento)', '{', 'pagamento.pagar(this.total); }'],
      extras: ['if (tipo === "PIX")', 'else if (tipo === "BOLETO")', 'switch (forma)'],
      saida: 'Polimorfismo aplicado: novas formas de pagamento entram sem alterar o Checkout.',
      explicacao: 'Ao depender da interface MetodoPagamento, o Checkout chama pagar() sem saber se por trás existe PIX, Cartão ou Boleto.',
    },
  ],
  'poo-solid-contratos': [
    {
      tipo: 'ache-erro',
      pergunta: 'Clique na prática que viola o princípio I (Segregação de Interfaces) do SOLID:',
      tela: 'painel',
      tituloTela: 'Revisão de Contratos (Interfaces)',
      linhas: [
        { rotulo: 'LeitorBoletim', texto: 'Interface enxuta só com verNotas() usada pelo Aluno' },
        { rotulo: 'GestorNotas', texto: 'Interface separada com lancarNota() usada pelo Professor' },
        { rotulo: 'UsuarioSuperInterface', texto: 'Uma única interface gigante obrigando Aluno a implementar lancarNota() lançando erro', correto: true },
        { rotulo: 'Notificador', texto: 'Interface injetada no construtor para permitir mock nos testes' },
      ],
      explicacao: 'Segregação de Interfaces (ISP) ensina que nenhuma classe deve ser forçada a implementar métodos que não usa.',
    },
  ],
  'git-conflitos': [
    {
      tipo: 'montar-cmd',
      pergunta: 'Você está no meio de uma alteração inacabada e precisa guardar tudo na gaveta temporária antes de trocar para a branch main:',
      prompt: '$',
      sequencia: ['git', 'stash'],
      extras: ['reset --hard', 'push', 'merge --abort'],
      saida: 'Saved working directory and index state WIP on feature/tela',
      explicacao: 'git stash guarda as alterações em aberto numa pilha temporária; quando voltar para a branch, rode git stash pop para recuperá-las.',
    },
  ],
  'web-auth-headers': [
    {
      tipo: 'ache-erro',
      pergunta: 'Clique na prática insegura ao trabalhar com autenticação na Web:',
      tela: 'painel',
      tituloTela: 'Auditoria de Autenticação HTTP',
      linhas: [
        { rotulo: 'Cookie de sessão', texto: 'Set-Cookie com flags HttpOnly, Secure e SameSite=Lax' },
        { rotulo: 'Header API', texto: 'Authorization: Bearer <token JWT com expiração curta>' },
        { rotulo: 'Payload JWT', texto: 'Guardar senha do usuário e chave secreta dentro do payload Base64 do JWT', correto: true },
        { rotulo: 'Erro 401 vs 403', texto: 'Retornar 401 quando falta login e 403 quando falta permissão de perfil' },
      ],
      explicacao: 'O payload do JWT é apenas Base64 legível por qualquer pessoa. Nunca coloque senhas ou segredos dentro dele.',
    },
  ],
  'cmd-powershell': [
    {
      tipo: 'montar-cmd',
      pergunta: 'Monte o comando PowerShell para testar se a porta TCP 443 está aberta no servidor 192.168.1.10:',
      prompt: 'PS>',
      sequencia: ['Test-NetConnection', '-ComputerName 192.168.1.10', '-Port 443'],
      extras: ['Get-Service', 'ipconfig', '-Force'],
      saida: 'TcpTestSucceeded : True',
      explicacao: 'Test-NetConnection testa conectividade em uma porta TCP específica, provando se o serviço ou firewall está respondendo.',
    },
  ],
  'linux-pipes-permissoes': [
    {
      tipo: 'montar-cmd',
      pergunta: 'O site está lento. Monte a linha que mostra os IPs que mais acessam, do maior para o menor. O IP é a primeira coluna do log:',
      prompt: '$',
      sequencia: ['cut -d" " -f1 access.log', '|', 'sort', '|', 'uniq -c', '|', 'sort -rn'],
      extras: ['wc -l', '>', 'find'],
      saida: '    412 203.0.113.45\n     37 192.168.0.31\n     12 192.168.0.10',
      explicacao: 'O cut separa a coluna do IP, o primeiro sort deixa os iguais juntos, o uniq -c conta cada um e o sort -rn põe o maior em cima.',
    },
  ],
  'db-ctes-case': [
    {
      tipo: 'ache-erro',
      pergunta: 'Clique na afirmação INCORRETA sobre CTEs (WITH) e CASE WHEN no SQL:',
      tela: 'painel',
      tituloTela: 'Revisão de SQL Intermediário',
      linhas: [
        { rotulo: 'CTE (WITH)', texto: 'Quebra consultas complexas em blocos nomeados lidos de cima para baixo' },
        { rotulo: 'Persistência', texto: 'A tabela criada no WITH fica gravada permanentemente no disco do banco', correto: true },
        { rotulo: 'CASE WHEN', texto: 'Permite classificar linhas em rótulos como VIP, Recorrente ou Iniciante direto no SELECT' },
        { rotulo: 'Múltiplas CTEs', texto: 'Você pode encadear várias CTEs separadas por vírgula após um único WITH' },
      ],
      explicacao: 'A CTE existe apenas durante a execução da consulta e some logo em seguida; ela não cria nenhuma tabela fixa no banco.',
    },
  ],
  'seg-owasp': [
    {
      tipo: 'ache-erro',
      pergunta: 'Clique na linha vulnerável a SQL Injection no backend:',
      tela: 'painel',
      tituloTela: 'Revisão de Segurança (OWASP)',
      linhas: [
        { rotulo: 'Query 1', texto: 'db.query("SELECT * FROM usuarios WHERE email = $1", [email])' },
        { rotulo: 'Query 2', texto: 'db.query("SELECT * FROM usuarios WHERE email = \'" + email + "\'")', correto: true },
        { rotulo: 'Saída HTML', texto: 'el.textContent = comentarioDoUsuario' },
        { rotulo: '.gitignore', texto: 'Ignorar .env e versionar apenas .env.example' },
      ],
      explicacao: 'Concatenar texto do usuário diretamente na string SQL abre brecha direta para SQL Injection. Use sempre Prepared Statements ($1 / ?).',
    },
  ],
  'linux-pastas': [
    {
      tipo: 'ache-erro',
      pergunta: 'Clique na afirmação INCORRETA sobre a árvore de pastas do Linux:',
      tela: 'painel',
      tituloTela: 'Mapa de Diretórios do Linux (/)',
      linhas: [
        { rotulo: '/etc', texto: 'Guarda arquivos de configuração do sistema e dos serviços em texto puro' },
        { rotulo: '/var/log', texto: 'Onde ficam os logs do sistema e dos serviços para investigar erros' },
        { rotulo: 'Discos externos', texto: 'Pendrives e segundos SSDs ganham letras D:\\ e E:\\ automaticamente no Linux', correto: true },
        { rotulo: 'Arquivos ocultos', texto: 'Nomes começando com ponto (como .bashrc e .env) só aparecem com ls -a' },
      ],
      explicacao: 'No Linux não existem letras de unidade (C:, D:). Discos e pendrives são montados dentro da árvore única em pastas como /media ou /mnt.',
    },
  ],
  'linux-permissoes': [
    {
      tipo: 'ache-erro',
      pergunta: 'Um colega está configurando permissões num servidor Linux. Clique na ação PERIGOSA ou incorreta:',
      tela: 'terminal',
      tituloTela: 'Revisão de permissões (chmod / chown)',
      linhas: [
        { rotulo: 'Chave SSH', texto: 'chmod 600 ~/.ssh/id_ed25519 (apenas o dono lê e edita)' },
        { rotulo: 'Script', texto: 'chmod +x backup.sh (libera execução do script)' },
        { rotulo: 'Site', texto: 'chmod -R 777 /var/www/meu-site para resolver erro 403 rápido', correto: true },
        { rotulo: 'Dono', texto: 'sudo chown -R www-data:www-data /var/www/meu-site' },
      ],
      explicacao: 'chmod 777 libera escrita e execução para qualquer usuário do servidor. O jeito certo é ajustar o dono (chown) e usar 755 em pastas e 644 em arquivos.',
    },
  ],
  'db-relacionamentos': [
    {
      tipo: 'ache-erro',
      pergunta: 'Você abriu o DER (Pé de Galinha) de um sistema de loja. Clique na afirmação INCORRETA:',
      tela: 'painel',
      tituloTela: 'Leitura de DER (clientes ||---o< pedidos)',
      linhas: [
        { rotulo: 'Lado clientes (||)', texto: 'Cada pedido pertence a exatamente 1 cliente obrigatório' },
        { rotulo: 'Lado pedidos (o<)', texto: 'Um cliente pode ter 0 ou muitos pedidos cadastrados' },
        { rotulo: 'Onde fica a FK', texto: 'A coluna pedido_id (FK) deve ficar dentro da tabela clientes', correto: true },
        { rotulo: 'Relacionamento N:N', texto: 'Pedidos e produtos usam uma tabela intermediária (itens_pedido) com duas FKs' },
      ],
      explicacao: 'Num relacionamento 1:N, a Chave Estrangeira (FK) mora sempre na tabela do lado Muitos (pé de galinha): cliente_id fica dentro de pedidos.',
    },
  ],
  'db-agregacao': [
    {
      tipo: 'ache-erro',
      pergunta: 'Esta consulta deveria mostrar apenas status com mais de 5 pedidos. Clique na linha que causa erro de SQL:',
      tela: 'terminal',
      tituloTela: 'Consulta de resumo (GROUP BY)',
      linhas: [
        { rotulo: '1', texto: 'SELECT status, COUNT(*) AS qtd, SUM(valor) AS total' },
        { rotulo: '2', texto: 'FROM pedidos' },
        { rotulo: '3', texto: 'WHERE COUNT(*) > 5', correto: true },
        { rotulo: '4', texto: 'GROUP BY status ORDER BY total DESC;' },
      ],
      explicacao: 'WHERE roda antes de agrupar e não aceita funções de agregação como COUNT(*) ou SUM(). Para filtrar grupos já somados, use HAVING COUNT(*) > 5 depois do GROUP BY.',
    },
  ],
  'web-rest-json': [
    {
      tipo: 'ache-erro',
      pergunta: 'Uma API rejeitou o JSON abaixo com 400 Bad Request. Clique na linha que quebra a sintaxe do JSON:',
      tela: 'terminal',
      tituloTela: 'Payload JSON enviado no POST /clientes',
      linhas: [
        { rotulo: '1', texto: '{ "nome": "Oficina Central",' },
        { rotulo: '2', texto: '  "ativo": true,' },
        { rotulo: '3', texto: '  "limite": 1500,' },
        { rotulo: '4', texto: '  "telefone": null, }', correto: true },
      ],
      explicacao: 'O padrão JSON não permite vírgula sobrando após o último campo do objeto (trailing comma). Removendo a vírgula depois de null, o JSON fica válido.',
    },
  ],
  'infra-tcp-udp': [
    {
      tipo: 'ache-erro',
      pergunta: 'Clique na associação INCORRETA entre protocolo/porta e uso no dia a dia:',
      tela: 'painel',
      tituloTela: 'Tabela de Protocolos e Portas',
      linhas: [
        { rotulo: 'Porta 22 (TCP)', texto: 'SSH para acesso remoto criptografado em servidores Linux' },
        { rotulo: 'Porta 443 (TCP)', texto: 'HTTPS para sites e APIs criptografadas com TLS' },
        { rotulo: 'UDP', texto: 'Faz handshake SYN/SYN-ACK/ACK e reenvia cada pacote perdido na ordem', correto: true },
        { rotulo: 'Porta 5432 (TCP)', texto: 'Conexão padrão com banco de dados PostgreSQL' },
      ],
      explicacao: 'Quem faz 3-way handshake e garante entrega/reenvio é o TCP. O UDP dispara pacotes direto sem confirmação para priorizar baixa latência (vídeo, voz, DNS).',
    },
  ],
};

const LETRAS = ['A', 'B', 'C', 'D'];
const SIMULADORES_SEL = '.cena-host, #sim-bios, [data-sim-bios], #sim-ad, [data-sim-ad], [data-terminal], #rack-builder, [data-bancada-desafio], #decifrador-help, #quiz-linux, [data-sim-vlan], [data-sim-vlan-cli], [data-sim-escritorio], [data-sim-nobreak], [data-sim-chmod], [data-sim-cron], [data-sim-f12], [data-sim-build], [data-sim-compose], [data-sim-dominio], [data-sim-gpo], [data-sim-programas], [data-sim-pipe], #pc-builder, #sim-controladora, [data-sim-github], #sim-nat, #sim-ctrl, #sim-crimpar, [data-animada]';
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function embaralhar(lista) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ordem em que as opções aparecem, para a resposta certa não cair sempre no mesmo lugar
const prepararOrdem = perguntas => perguntas.map(q => (q.opcoes ? embaralhar(q.opcoes.map((_, i) => i)) : null));

const CHAVE_NOTAS = 'bancada-quiz';
const lerNotas = () => { try { return JSON.parse(localStorage.getItem(CHAVE_NOTAS)) || {}; } catch { return {}; } };
function guardarNota(aula, n, total) {
  const notas = lerNotas();
  notas[aula] = [n, total];
  try { localStorage.setItem(CHAVE_NOTAS, JSON.stringify(notas)); } catch { /* sem armazenamento */ }
}

function prepararBlocos(perguntas) {
  return perguntas.map((q) => {
    if (q.tipo !== 'montar-cmd') return null;
    const base = Array.isArray(q.blocos) ? q.blocos : [...q.sequencia, ...(q.extras || [])];
    return embaralhar(base.map((texto, id) => ({ id, texto })));
  });
}

function acertouItem(q, r) {
  if (r === null) return false;
  if (q.tipo === 'ache-erro') return Boolean(q.linhas[r]?.correto);
  if (q.tipo === 'montar-cmd') return Boolean(r && r.ok);
  return r === q.correta;
}

function respostaCertaTexto(q) {
  if (q.tipo === 'ache-erro') {
    const l = q.linhas.find(x => x.correto);
    if (!l) return '';
    return l.rotulo ? `${l.rotulo}: ${l.texto}` : l.texto;
  }
  if (q.tipo === 'montar-cmd') return q.sequencia.join(' ');
  return q.opcoes[q.correta].replace(/\.$/, '');
}

function badgeDoItem(q, fim) {
  if (fim) return 'Resumo';
  if (q.tipo === 'ache-erro') return 'Ache o erro';
  if (q.tipo === 'montar-cmd') return 'Monte o comando';
  return 'Teste rápido';
}

// Teste do fim da aula: suporta desafios interativos ("ache-erro" e "montar-cmd") e perguntas de múltipla escolha.
function renderizarQuiz(container, perguntas) {
  const total = perguntas.length;
  const respostas = new Array(total).fill(null);
  let montados = perguntas.map(() => []);
  let blocos = prepararBlocos(perguntas);
  let ordem = prepararOrdem(perguntas);
  let atual = 0, fim = false, contado = false;
  const anterior = lerNotas()[container.dataset.quiz];
  const temInterativo = perguntas.some(q => q.tipo === 'ache-erro' || q.tipo === 'montar-cmd');
  const certa = i => acertouItem(perguntas[i], respostas[i]);
  const acertos = () => respostas.filter((r, i) => r !== null && certa(i)).length;

  const card = document.createElement('section');
  card.className = 'mq-card';
  card.setAttribute('aria-label', temInterativo ? 'Desafio prático da aula' : 'Teste rápido da aula');
  container.replaceChildren(card);

  function barra() {
    return `<div class="mq-barra" role="group" aria-label="Etapas do teste">${perguntas.map((_, i) => {
      const est = respostas[i] === null ? '' : certa(i) ? ' certa' : ' errada';
      return `<button type="button" class="mq-seg${est}${!fim && i === atual ? ' atual' : ''}" data-ir="${i}" aria-label="Etapa ${i + 1}${est ? (certa(i) ? ', acertou' : ', errou') : ''}"${!fim && i === atual ? ' aria-current="step"' : ''}></button>`;
    }).join('')}</div>`;
  }

  function renderizarCorpoItem(q, r) {
    const resp = r !== null;
    if (q.tipo === 'ache-erro') {
      const telaCls = q.tela === 'email' ? 'mq-tela-email' : q.tela === 'painel' ? 'mq-tela-painel' : 'mq-tela-terminal';
      const pontos = q.tela === 'email'
        ? '<span class="mq-ico-tela" aria-hidden="true">✉</span>'
        : '<span class="mq-pontos" aria-hidden="true"><i></i><i></i><i></i></span>';
      const linhasHtml = q.linhas.map((l, i) => {
        const ehCorreta = Boolean(l.correto);
        const cls = !resp ? '' : i === r ? (ehCorreta ? ' certa' : ' errada') : ehCorreta ? ' revelada' : '';
        const marca = !resp ? '' : (i === r ? (ehCorreta ? '<span class="mq-linha-st" aria-hidden="true">✓</span>' : '<span class="mq-linha-st" aria-hidden="true">✗</span>') : (ehCorreta ? '<span class="mq-linha-st" aria-hidden="true">✓</span>' : ''));
        const conteudo = l.rotulo
          ? `<span class="mq-rotulo">${esc(l.rotulo)}</span><span class="mq-val">${esc(l.texto)}</span>`
          : `<span class="mq-val">${esc(l.texto)}</span>`;
        return `<button type="button" class="mq-linha${cls}" data-linha="${i}"${resp ? ' disabled' : ''}><span class="mq-linha-txt">${conteudo}</span>${marca}</button>`;
      }).join('');
      return `<div class="mq-tela ${telaCls}">
        <div class="mq-tela-topo">${pontos}<span class="mq-tela-tit">${esc(q.tituloTela || 'Tela')}</span></div>
        <div class="mq-tela-corpo" role="group" aria-label="${esc(q.tituloTela || 'Linhas da tela')}">${linhasHtml}</div>
      </div>`;
    }

    if (q.tipo === 'montar-cmd') {
      const lista = blocos[atual] || [];
      const escolhidos = montados[atual] || [];
      const pronto = escolhidos.length === q.sequencia.length;
      const slots = q.sequencia.map((_, k) => {
        const chipId = escolhidos[k];
        if (chipId === undefined) return `<span class="mq-slot vazio" aria-hidden="true">___</span>`;
        const chip = lista.find(c => c.id === chipId);
        const texto = chip ? chip.texto : '';
        if (resp) {
          const bate = texto === q.sequencia[k];
          return `<span class="mq-slot preenchido ${bate ? 'certa' : 'errada'}">${esc(texto)}</span>`;
        }
        return `<button type="button" class="mq-slot preenchido" data-tirar="${k}" title="Clique para remover">${esc(texto)}<span class="mq-slot-x" aria-hidden="true">×</span></button>`;
      }).join('');

      const chipsHtml = lista.map((c) => {
        const usado = escolhidos.includes(c.id);
        return `<button type="button" class="mq-chip${usado ? ' usado' : ''}" data-chip="${c.id}"${resp || usado ? ' disabled' : ''}>${esc(c.texto)}</button>`;
      }).join('');

      const saidaHtml = resp
        ? (r.ok
          ? `<pre class="mq-cmd-saida ok">${esc(q.saida || 'OK')}</pre>`
          : `<pre class="mq-cmd-saida err">Comando incorreto.\nEsperado: ${esc(q.prompt || '$')} ${esc(q.sequencia.join(' '))}\nSaída esperada: ${esc(q.saida || 'OK')}</pre>`)
        : '';

      const controles = resp ? '' : `<div class="mq-cmd-acoes">
        ${escolhidos.length ? `<button type="button" class="mq-btn sec mq-btn-sm" data-a="limpar">Limpar</button>` : ''}
        <button type="button" class="mq-btn mq-btn-sm" data-a="executar"${pronto ? '' : ' disabled'}>Executar</button>
      </div>`;

      return `<div class="mq-cmd-box">
        <div class="mq-tela-topo"><span class="mq-pontos" aria-hidden="true"><i></i><i></i><i></i></span><span class="mq-tela-tit">Terminal interativo</span></div>
        <div class="mq-cmd-linha"><span class="mq-prompt">${esc(q.prompt || '$')}</span><div class="mq-slots">${slots}</div>${!resp && !pronto ? '<span class="mq-cursor" aria-hidden="true"></span>' : ''}</div>
        ${saidaHtml}
      </div>
      <div class="mq-chips" role="group" aria-label="Blocos do comando">${chipsHtml}</div>
      ${controles}`;
    }

    const opc = ordem[atual].map((i, pos) => {
      const cls = !resp ? '' : i === r ? (certa(atual) ? ' certa' : ' errada') : i === q.correta ? ' revelada' : '';
      const selo = cls === ' certa' ? 'Certa' : cls === ' errada' ? 'Sua resposta' : cls === ' revelada' ? 'Certa' : '';
      return `<button type="button" class="mq-opcao${cls}" data-op="${i}"${resp ? ' disabled' : ''}><span class="mq-letra">${cls === ' errada' ? '✗' : cls ? '✓' : LETRAS[pos] || pos + 1}</span><span>${esc(q.opcoes[i])}</span>${selo ? `<span class="mq-selo">${selo}</span>` : ''}</button>`;
    }).join('');
    return `<div class="mq-opcoes">${opc}</div>`;
  }

  function telaFim() {
    const n = acertos(), erros = total - n;
    const msg = !erros ? 'Acertou tudo. Pode seguir para a próxima aula.' : n >= total / 2 ? 'Quase lá. Veja abaixo o que errou e tente de novo.' : 'Vale reler a aula. As explicações abaixo ajudam.';
    const rever = perguntasParaRever(container.closest('article'));
    const temProxima = Boolean(container.closest('.fim-aula')?.querySelector('.rodape-aula .bt'));
    return `<div class="mq-corpo mq-fim">
      <div class="mq-placar${erros ? '' : ' cheio'}" tabindex="-1">
        <div class="mq-anel" style="--p:${Math.round(n / total * 100)}" aria-hidden="true"><b>${n}</b><span>de ${total}</span></div>
        <p><strong>Você acertou ${n} de ${total}</strong>${esc(msg)}</p>
      </div>
      <ol class="mq-revisao">${perguntas.map((q, i) => `<li class="${certa(i) ? 'certa' : 'errada'}"><span class="mq-marca" aria-hidden="true">${certa(i) ? '✓' : '✗'}</span><div><b>${esc(q.pergunta)}</b>${certa(i) ? '' : `<p><strong>Resposta:</strong> ${esc(respostaCertaTexto(q))}</p><p>${esc(q.explicacao)}</p>`}</div></li>`).join('')}</ol>
      ${rever.length ? `<div class="mq-rever"><b>Você marcou para rever</b>${rever.map((x, i) => `<button type="button" data-rever="${i}">${esc(x.texto)}</button>`).join('')}</div>` : ''}
      <div class="mq-acoes">
        <button type="button" class="mq-btn sec" data-a="refazer">Refazer tudo</button>
        ${erros ? `<button type="button" class="mq-btn${erros === total ? ' sec' : ''}" data-a="erradas"${erros === total ? ' hidden' : ''}>Refazer ${erros === 1 ? 'a que errei' : `as ${erros} que errei`}</button>` : ''}
        ${!erros && temProxima ? '<button type="button" class="mq-btn" data-a="concluir">Concluir aula e seguir</button>' : ''}
      </div></div>`;
  }

  function desenhar(foco, anima = '') {
    card.classList.toggle('mq-troca', anima === 'troca');
    card.classList.toggle('mq-respondeu', anima === 'resposta');
    const qAtual = perguntas[atual];
    const rotuloCont = temInterativo ? `Desafio ${atual + 1} de ${total}` : `Pergunta ${atual + 1} de ${total}`;
    const topo = `<div class="mq-topo"><span class="mq-badge">${esc(badgeDoItem(qAtual, fim))}</span><span class="mq-cont">${fim ? 'Resultado' : rotuloCont}${!fim && anterior && !contado ? `<small>Da última vez: ${anterior[0]} de ${anterior[1]}</small>` : ''}</span></div>${barra()}`;
    if (fim) {
      card.innerHTML = `${topo}${telaFim()}`;
    } else {
      const q = perguntas[atual], r = respostas[atual], resp = r !== null;
      const ultima = respostas.every(x => x !== null);
      const rotuloSeguir = ultima ? 'Ver resultado' : (temInterativo ? 'Próximo desafio' : 'Próxima pergunta');
      card.innerHTML = `${topo}<div class="mq-corpo">
        <p class="mq-pergunta" tabindex="-1">${esc(q.pergunta)}</p>
        ${renderizarCorpoItem(q, r)}
        ${resp ? `<div class="mq-feedback ${certa(atual) ? 'certa' : 'errada'}" role="status"><strong>${certa(atual) ? 'Certo.' : 'Não é essa.'}</strong> ${esc(q.explicacao)}</div>
        <div class="mq-acoes"><button type="button" class="mq-btn" data-a="seguir">${rotuloSeguir}</button></div>` : ''}</div>`;
    }
    if (foco) card.querySelector(foco)?.focus();
  }

  function registrarFimSeCompleto() {
    if (respostas.every(x => x !== null)) {
      guardarNota(container.dataset.quiz, acertos(), total);
      // só a primeira tentativa conta na estatística
      if (!contado) evento('Quiz', { aula: container.dataset.quiz, acertos: `${acertos()}/${total}` });
      contado = true;
    }
  }

  card.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.op !== undefined) {
      if (respostas[atual] !== null) return;
      respostas[atual] = +b.dataset.op;
      registrarFimSeCompleto();
      desenhar('[data-a="seguir"]', 'resposta');
    } else if (b.dataset.linha !== undefined) {
      if (respostas[atual] !== null) return;
      respostas[atual] = +b.dataset.linha;
      registrarFimSeCompleto();
      desenhar('[data-a="seguir"]', 'resposta');
    } else if (b.dataset.chip !== undefined) {
      if (respostas[atual] !== null) return;
      const q = perguntas[atual];
      const id = +b.dataset.chip;
      if (montados[atual].includes(id) || montados[atual].length >= q.sequencia.length) return;
      montados[atual].push(id);
      desenhar(montados[atual].length === q.sequencia.length ? '[data-a="executar"]' : null);
    } else if (b.dataset.tirar !== undefined) {
      if (respostas[atual] !== null) return;
      montados[atual].splice(+b.dataset.tirar, 1);
      desenhar();
    } else if (b.dataset.a === 'limpar') {
      if (respostas[atual] !== null) return;
      montados[atual] = [];
      desenhar();
    } else if (b.dataset.a === 'executar') {
      if (respostas[atual] !== null) return;
      const q = perguntas[atual];
      if (montados[atual].length < q.sequencia.length) return;
      const lista = blocos[atual] || [];
      const textos = montados[atual].map(id => lista.find(c => c.id === id)?.texto ?? '');
      const ok = textos.length === q.sequencia.length && textos.every((t, k) => t === q.sequencia[k]);
      respostas[atual] = { montado: textos, ok };
      registrarFimSeCompleto();
      desenhar('[data-a="seguir"]', 'resposta');
    } else if (b.dataset.a === 'seguir') {
      const prox = respostas.findIndex(x => x === null);
      if (prox === -1) { fim = true; desenhar('.mq-placar', 'troca'); container.dispatchEvent(new CustomEvent('quiz-fim', { bubbles: true })); }
      else { atual = prox; desenhar('.mq-pergunta', 'troca'); }
    } else if (b.dataset.a === 'refazer') {
      respostas.fill(null);
      montados = perguntas.map(() => []);
      blocos = prepararBlocos(perguntas);
      ordem = prepararOrdem(perguntas);
      atual = 0; fim = false;
      desenhar('.mq-pergunta', 'troca');
    } else if (b.dataset.a === 'erradas') {
      const novos = prepararBlocos(perguntas), novaOrdem = prepararOrdem(perguntas);
      const erradas = perguntas.map((_, i) => i).filter(i => !certa(i));
      erradas.forEach(i => { respostas[i] = null; montados[i] = []; blocos[i] = novos[i]; ordem[i] = novaOrdem[i]; });
      atual = erradas[0]; fim = false;
      desenhar('.mq-pergunta', 'troca');
    } else if (b.dataset.a === 'concluir') {
      container.dispatchEvent(new CustomEvent('quiz-concluir', { bubbles: true }));
    } else if (b.dataset.rever !== undefined) {
      const x = perguntasParaRever(container.closest('article'))[+b.dataset.rever];
      if (x) abrirPergunta(x.el);
    } else if (b.dataset.ir !== undefined) {
      atual = +b.dataset.ir; fim = false;
      desenhar('.mq-pergunta', 'troca');
    }
  });
  desenhar();
}

export function montarMiniQuizzes(raiz = document) {
  if (!raiz || typeof raiz.querySelectorAll !== 'function') return 0;
  const alvos = raiz.querySelectorAll('[data-quiz]');
  let montados = 0;

  alvos.forEach((el) => {
    if (el.dataset.quizMontado === '1') return;
    const art = el.closest('article[data-rota]');
    if (art && art.querySelector(SIMULADORES_SEL)) {
      el.hidden = true;
      el.dataset.quizOmitido = el.getAttribute('data-quiz') || '1';
      el.removeAttribute('data-quiz');
      return;
    }
    const chave = el.getAttribute('data-quiz');
    const perguntas = QUIZZES[chave];
    if (!perguntas || !perguntas.length) return;
    renderizarQuiz(el, perguntas);
    el.dataset.quizMontado = '1';
    montados += 1;
  });

  return montados;
}
