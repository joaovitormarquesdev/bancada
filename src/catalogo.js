// Trilhas, módulos e aulas do site. Sem DOM: o build também lê este arquivo para gerar as páginas de cada aula.

// Trilhas independentes por assunto
const TODAS = [
  { id: 'sistema', nome: 'Hardware e manutenção', curto: 'Monte, formate e descubra o defeito de PCs e notebooks.', rota: 'trilha-sistema', grupo: 'hardware', nivel: 'Base', tag: 'Comece aqui', titulo: 'Hardware, Manutenção e Diagnóstico', resumo: 'Montagem de PC peça por peça, BIOS, backup e formatação, defeitos no PC de mesa e no notebook com multímetro, tela azul, disco com SMART e quatro laboratórios em 3D.', listas: ['lista-sys-hw', 'lista-sys', 'lista-desk', 'lista-note', 'lista-desk-sis'] },
  { id: 'rede', nome: 'Redes', curto: 'IP, portas, DNS, VLAN, firewall e cabeamento.', rota: 'trilha-rede', grupo: 'redes', nivel: 'Base', tag: 'Redes', titulo: 'Redes: Fundamentos, Protocolos e Cabeamento', resumo: 'MAC, IP e portas, modelo OSI, TCP/UDP, IP/CIDR, DHCP, DNS, NAT/CGNAT, switch, roteador, firewall, proxy, VPN, VLAN (802.1Q), localizador de cabos, crimpagem T568A/B, fibra e comandos.', listas: ['lista-infra-proto', 'lista-infra-eq', 'lista-infra-cabo', 'lista-infra-junta'] },
  { id: 'comandos', nome: 'Linux e terminal', curto: 'Pastas, permissões, serviços e os comandos do dia a dia.', rota: 'trilha-comandos', grupo: 'dev', nivel: 'Base', tag: 'Linux', titulo: 'Terminal e Linux', resumo: 'Pastas do Linux (/), escolha de distro, arquivos e nano, apt, rede, permissões (chmod/chown), pipes, --help, serviços (systemctl) e laboratório.', listas: ['lista-linux-base', 'lista-linux-dia', 'lista-linux', 'lista-linux-adm', 'lista-term-junta'] },
  { id: 'seguranca', nome: 'Segurança', curto: 'Leia logs e e-mails suspeitos, feche acessos e responda a um ataque.', rota: 'trilha-seguranca', grupo: 'dev', nivel: 'Intermediário', tag: 'Segurança', titulo: 'Segurança: Ataque, Defesa e Investigação', resumo: 'Leia cabeçalhos de e-mail, logs de login e eventos do Windows. SPF e DMARC, hash, MFA, permissões NTFS, CVE, ransomware e BitLocker.', listas: ['lista-seg-base', 'lista-seguranca', 'lista-seg-junta'] },
  { id: 'git', nome: 'Git e GitHub', curto: 'Commits, branches, conflitos e pull request.', rota: 'trilha-git', grupo: 'dev', nivel: 'Intermediário', tag: 'Git e GitHub', titulo: 'Git e GitHub na Prática', resumo: 'Os 6 comandos essenciais, histórico e .gitignore, branches, conflitos de merge, stash, reset vs revert, Pull Request e Git Sandbox.', listas: ['lista-git-base', 'lista-git', 'lista-git-junta'] },
  { id: 'web', nome: 'Web e APIs', curto: 'HTTP, JSON, login e o que o navegador mostra no F12.', rota: 'trilha-web', grupo: 'dados', nivel: 'Intermediário', tag: 'Web e APIs', titulo: 'Web, HTTP e APIs na Prática', resumo: 'Como a web funciona, métodos e códigos HTTP, APIs REST, JSON, Headers, Autenticação (Cookies, Session e JWT), DevTools e API Inspector.', listas: ['lista-web-base', 'lista-web', 'lista-web-junta'] },
  { id: 'dados', nome: 'Banco de dados e SQL', curto: 'Tabelas, JOIN, transações, índices e backup.', rota: 'trilha-dados', grupo: 'dados', nivel: 'Intermediário', tag: 'SQL e Dados', titulo: 'Bancos de Dados e SQL na Prática', resumo: 'Tabelas, PK/FK, DER, Relacional vs NoSQL, SELECT/WHERE, GROUP BY, JOIN sem erro, transações ACID, índices e SQL Sandbox ao vivo.', listas: ['lista-dados-mod', 'lista-dados', 'lista-dados-ops', 'lista-dados-junta'] },
  { id: 'uml', nome: 'UML e projetos', curto: 'Do requisito ao diagrama de classes, com modelador.', rota: 'trilha-uml', grupo: 'dados', nivel: 'Intermediário', tag: 'UML e Projetos', titulo: 'Análise de Sistemas, UML e Projetos', resumo: 'Requisitos (RF/RNF/RN), Casos de Uso, Sequência, Diagrama de Classes (OO) ligado ao Banco de Dados, Estados, Atividades, Arquitetura e Mermaid, com um modelador para desenhar.', listas: ['lista-uml-req', 'lista-uml', 'lista-uml-arq', 'lista-uml-junta'] },
  { id: 'poo', nome: 'Orientação a objetos', curto: 'Classes, interfaces e SOLID, com código em TypeScript.', rota: 'trilha-poo', grupo: 'dados', nivel: 'Intermediário', tag: 'POO', titulo: 'Programação Orientada a Objetos (POO)', resumo: 'Classes e objetos, encapsulamento, herança vs composição, polimorfismo, interfaces, abstração, SOLID sem decoreba e POO Workbench.', listas: ['lista-poo-base', 'lista-poo', 'lista-poo-junta'] },
  { id: 'cloud', nome: 'Docker', curto: 'Imagens, contêineres, volumes, redes e Compose.', rota: 'trilha-cloud', grupo: 'dados', nivel: 'Intermediário', tag: 'Docker', titulo: 'Docker na Prática', resumo: 'O que é Docker, Namespaces e Cgroups, Imagem vs Contêiner vs VM, comandos, portas (-p), volumes (-v), Dockerfile, Multi-stage Build, Compose, redes, produção e Docker Sandbox.', listas: ['lista-cloud-base', 'lista-cloud', 'lista-cloud-junta'] },
  { id: 'infra', nome: 'Infraestrutura de empresa', curto: 'Rack, nobreak, Wi-Fi e monitoramento.', rota: 'trilha-infra', grupo: 'redes', nivel: 'Avançado', tag: 'Empresa', titulo: 'Infraestrutura de Empresa', resumo: 'Rack 19" em 3D, nobreak, switch com VLANs e Wi-Fi, acesso a servidores por SSH, contas com PowerShell, monitoramento, incidentes, SLA e mudanças sem derrubar o sistema.', listas: ['lista-infra-seg', 'lista-infra-corp', 'lista-infra-serv', 'lista-infra-oper', 'lista-infra-real'] },
  { id: 'ad', nome: 'Windows Server e AD', curto: 'Domínio, grupos, GPOs e pastas de rede.', rota: 'trilha-ad', grupo: 'redes', nivel: 'Avançado', tag: 'Windows & AD', titulo: 'Active Directory e Windows Server', resumo: 'Prompt (CMD) e PowerShell no Windows, Domínio, OUs, grupos de segurança, GPOs, permissões SMB × NTFS e simulador ADUC ao vivo.', listas: ['lista-cmd', 'lista-ad-dominio', 'lista-ad-perm', 'lista-ad-junta'] },
  { id: 'servidores', nome: 'Servidores e homelab', curto: 'Proxmox, SSH e serviços rodando em casa.', rota: 'trilha-servidores', grupo: 'redes', nivel: 'Avançado', tag: 'Servidores e Homelab', titulo: 'Servidores Linux e Homelab na Prática', resumo: 'Como montar um homelab do zero (notebook antigo, Mini PC, conta de luz), Proxmox e VMs, SSH e scp, IP fixo, UFW, Fail2ban, fstab, serviços (Pi-hole, Immich, Jellyfin) e Tailscale.', listas: ['lista-servidores-infra', 'lista-servidores-ops'] },
  { id: 'eletronica', rota: 'trilha-eletronica', grupo: 'extra', nivel: 'Opcional', tag: 'Eletrônica', titulo: 'Eletrônica para o Diagnóstico', resumo: 'Aprofundamento opcional para medições em placa e fonte: tensão, corrente, Lei de Ohm, LED e o multímetro.', listas: ['lista-aulas', 'lista-aulas-junta'] },
];

// Aulas de cada módulo: [rota, título, resumo, tem 3D ou animação]
export const MODULOS = {
  'lista-aulas': [
    ['aula-1', 'Tensão, corrente e resistência', 'O que cada grandeza quer dizer e por que um fio solto para tudo.'],
    ['aula-2', 'Lei de Ohm', 'A conta que liga as três, com uma calculadora na bancada.'],
    ['aula-3', 'LED e resistor', 'Por que o LED precisa de um resistor e como escolher o valor.'],
    ['aula-4', 'Série e paralelo', 'Dois jeitos de ligar e para onde vai a corrente em cada um.'],
    ['aula-5', 'Multímetro na prática', 'Chave, escalas, bornes e o que o "1" no visor quer dizer.'],
  ],
  'lista-aulas-junta': [
    ['ele-junta', 'Laboratório prático: o multímetro no PC de verdade', 'Bancada 3D com multímetro na fonte de PC e seis casos para diagnosticar.', true],
  ],
  'lista-desk': [
    ['desk-1', 'Por onde começar: tomada, cabos e inspeção visual', 'O mapa dos defeitos e os testes sem ferramenta que resolvem boa parte dos casos.'],
    ['fonteatx', 'Fonte ATX: medir e condenar com certeza', 'Como a fonte liga, tolerâncias, medida passo a passo em 3D e seis PCs para achar o defeito com o multímetro.', true],
    ['desk-3', 'Sem sinal de vida: o resto', 'Botão do gabinete, montagem mínima, curto na placa e processador.'],
    ['desk-4', 'Liga, mas não dá tela (e o que os bipes dizem)', 'Saída de vídeo certa, memória, CMOS, placa de vídeo e speaker.'],
    ['desk-junta', 'Laboratório prático: o PC na bancada', 'Bancada 3D e seis PCs com defeito para diagnosticar.', true],
  ],
  'lista-desk-sis': [
    ['desk-6', 'O Windows não inicia (BIOS, UEFI/Legacy e MBR/GPT)', 'Disco na BIOS, ordem de boot, tabela MBR vs GPT e conversão com mbr2gpt.'],
    ['desk-7', 'Tela azul, desligamento e perda de vídeo', 'Código de parada, temperatura, pasta térmica, fonte sob carga e caminho de vídeo.'],
    ['erro-sistema', 'Windows corrompido: eventos, SFC e DISM', 'Ler o Visualizador de Eventos, achar a causa de uma tela azul no log e reparar sem formatar.'],
    ['erro-disco', 'Disco com defeito: SMART e resgate', 'Setor pendente, desgaste de SSD, erro de cabo e como copiar os dados antes que o disco pare.'],
    ['note-5', 'O Windows não carrega', 'Disco na BIOS, modo de boot, tela azul e temperatura.'],
    ['sys-impressoras', 'Impressoras de rede e Spooler', 'Por que a impressora fica offline (WSD vs IP fixo), como destravar o Spooler e escolher o driver certo.'],
  ],
  'lista-infra-proto': [
    ['infra-inicio', 'Como a rede funciona: MAC, IP, porta, gateway e DNS', 'Os três endereços de um pacote e tudo que acontece quando você abre um site.'],
    ['infra-osi-tcp', 'Modelo OSI: as 7 camadas da rede sem decoreba', 'Por que a rede é dividida em 7 camadas, inspetor interativo e diagnóstico de baixo para cima.'],
    ['infra-tcp-udp', 'TCP vs UDP e as portas mais usadas na rede', 'Entrega garantida (3-way handshake) vs tempo real (UDP), simulador e testador de portas (22, 53, 80, 443, 445, 3389, 5432).'],
    ['infra-portas', 'Portas de rede: escutar, conectar e descobrir o que bloqueou', 'Porta de origem e destino, 127.0.0.1 ou 0.0.0.0, recusada ou sem resposta, e um servidor para consertar.', true],
    ['infra-enderecos', 'Endereço IP e Calculadora CIDR', 'IPv4, máscara, octetos em bits, comparador de sub-rede, faixas privadas, IPv6 e 169.254.'],
    ['infra-dhcp', 'DHCP e gateway', 'Quem entrega o endereço a cada aparelho, IP fixo e reservas sem conflito e a porta de saída da rede.'],
    ['infra-dns', 'DNS e registros essenciais', 'A agenda que traduz nomes em IPs, registros A/AAAA/CNAME/MX/TXT e simulador de consulta e cache (TTL).'],
    ['infra-nat', 'Portas, NAT, redirecionamento e CGNAT', 'Como vários aparelhos saem por um IP só, port forwarding seguro, CGNAT (100.64.x.x) em detalhes e duplo NAT, com painel simulado.'],
  ],
  'lista-infra-eq': [
    ['infra-3', 'Switch', 'Tabela de MAC, luzes, loop, gerenciável e PoE, e como fica numa empresa.'],
    ['infra-roteador', 'Roteador', 'WAN, LAN, DHCP, NAT e gateway, a ONU em bridge e o firewall da empresa.'],
    ['infra-firewall', 'Firewall: zonas, ordem das regras e NAT', 'Como o firewall lê a tabela, estado, DNAT, NGFW e quatro redes para consertar em um simulador.'],
    ['infra-proxy', 'Proxy: filtro, autenticação e leitura de log', 'Direto e reverso, inspeção TLS, um log do Squid para investigar e a configuração no apt, git e curl.'],
    ['infra-vpn', 'VPN na prática: túnel, rotas e diagnóstico', 'Acompanhe o pacote pelo túnel, compare full e split, leia uma configuração WireGuard e resolva o "conectou e nada abre".'],
    ['infra-vlan', 'VLANs: segmentação, 802.1Q e roteamento', 'Siga o quadro por sete casos: access, trunk, etiqueta 802.1Q, VLAN nativa e roteamento pelo firewall.'],
  ],
  'lista-infra-cabo': [
    ['infra-patch', 'Patch panel, tomada e localizador de cabos', 'As duas pontas do cabo fixo, punch down, certificação e simulador prático de localizador de cabos (gerador de tom).'],
    ['infra-6', 'Crimpar e testar cabo de rede', 'Em 3D, padrões T568A e T568B, do corte da capa ao teste nas duas pontas com desafio interativo.', true],
    ['infra-fibra', 'Fibra óptica e módulos SFP', 'Monomodo e multimodo, conectores SC e LC, verde (APC) x azul (UPC), módulos SFP e o roteiro do link que não sobe.'],
    ['infra-4', 'Diagnóstico e comandos de rede (Windows e Linux)', 'Triagem rápida, escada de testes e guia unificado de comandos (CMD, PowerShell e Linux).'],
  ],
  'lista-infra-seg': [
    ['infra-5', 'Rack 19", servidor e sala técnica', 'Medidas em U, ordem ideal dos equipamentos, etiquetadora, planilha de pontos, patch cords, servidor de rack e sala técnica.'],
    ['infra-2', 'Nobreak e proteção elétrica', 'Um nobreak aberto para derrubar a luz e seguir a energia, os três tipos, VA e W, modelos de rack e placa SNMP.'],
    ['infra-planejar', 'Planejar a infraestrutura de um escritório do zero', 'Escolha a sala técnica, cubra a planta com Wi-Fi, compre switch, rack e nobreak e veja a inauguração.', true],
    ['infra-rack-lab', 'Laboratório 3D: montando um rack 19" na prática', 'Porcas, parafusos, equipamentos, cabos e energia. Monte peça por peça e depois resolva os chamados que chegam.', true],
  ],
  'lista-infra-corp': [
    ['infra-vlan-lab', 'Configurando VLANs de uma empresa pequena no terminal', 'Digite os comandos no switch e veja a rede mudar no mapa. Depois, quatro chamados de VLAN para resolver.'],
    ['infra-ap', 'Access point e Wi-Fi 3D', 'Abra um AP por dentro, arraste pelo andar e veja o que cada parede faz com o sinal. Canais, PoE e gerações.'],
    ['infra-controladora', 'Controladora de access points', 'Adote um AP, separe os canais, ande sem derrubar a chamada e isole os visitantes em um painel no estilo Omada e UniFi.'],
  ],
  'lista-infra-junta': [
    ['infra-1', 'Laboratório prático: do cabo ao site', 'O escritório em 3D com o caminho de um pedido: cabo, switch, DHCP, DNS e roteador. E o desafio final: ache o defeito usando tudo o que viu na trilha.', true],
  ],
  'lista-infra-serv': [
    ['rotina-remoto', 'Acesso a servidores: SSH, salto, túnel e RDP', 'Chegue a um servidor que não está na internet, abra o banco por um túnel e saiba quando usar RDP.'],
    ['rotina-inventario', 'Inventário, contas e senhas com script', 'Inventário automático no GLPI, contas criadas por CSV no PowerShell, cofre de senhas e a ordem certa para revogar acessos.'],
    ['srv-email', 'E-mail corporativo e DNS (MX, SPF, DKIM)', 'Por que e-mails caem no spam, como configurar MX, SPF, DKIM e DMARC e diagnosticar com nslookup.'],
  ],
  'lista-infra-oper': [
    ['srv-monitoramento', 'Monitoramento e logs (Event Viewer e Zabbix)', 'IDs de evento que todo técnico usa, monitoramento com Zabbix e SNMP, gatilhos e alertas sem barulho.'],
    ['rotina-ti', 'Incidentes, prioridade e SLA', 'Investigue três quedas por gráficos e logs, aprenda SLA, RTO e RPO e escreva um post-mortem.'],
    ['rotina-ambientes', 'Como mudar um sistema sem derrubar a empresa', 'Dev, Homologação e Produção. Planeje uma atualização, aplique e veja se o sistema cai.'],
    ['rotina-conecta', 'Um dia operando a infraestrutura', 'Passe um expediente escolhendo a ferramenta certa, do monitoramento ao cofre de senhas.'],
  ],
  'lista-infra-real': [
    ['infra-empresa-mapa', 'Por dentro de uma empresa: conectando todas as peças', 'Como Redes, VLANs, Firewall, AD, Servidores, Backup 3-2-1, Zabbix e GLPI trabalham juntos no dia a dia de um escritório real.'],
    ['infra-andar', 'Laboratório prático: um andar de empresa', 'O andar em 3D por VLAN e o desafio final com 8 problemas de empresa.', true],
    ['rotina-junta', 'Laboratório prático: central de chamados', 'Investigue pistas, acesse máquinas remotamente e resolva casos reais no GLPI.'],
  ],
  'lista-note': [
    ['note-abrir', 'Abrir um notebook sem quebrar nada', 'Manual de serviço, mapa de parafusos, bateria, cabos flat e as trocas mais pedidas.'],
    ['note-2', 'Testar o carregador', 'Multímetro no plugue: centro positivo, perto de 19 V.'],
    ['dcjack', 'Entrada de energia: do carregador ao processador', 'Os seis pontos por onde a energia passa, como achar um curto e seis notebooks para medir.', true],
    ['power', 'Botão power', 'Tirar a plaquinha e testar o botão em continuidade.', true],
    ['note-3', 'Sem sinal de vida', 'Bateria, conector de carga e botão, nessa ordem.'],
    ['note-4', 'Liga, mas não dá imagem', 'Monitor externo, luz de fundo e memória.'],
    ['note-1', 'Laboratório prático: diagnóstico guiado', 'Bancada 3D e seis notebooks com defeito para diagnosticar.', true],
  ],
  'lista-cmd': [
    ['cmd-1', 'Comandos essenciais do Windows (CMD)', 'Abrir o Prompt, navegar por pastas, diagnosticar rede e usar comandos de reparo na prática.'],
    ['cmd-powershell', 'PowerShell essencial no dia a dia', 'Verbo-Substantivo, Get-Process, Get-Service, Test-NetConnection e pipes com objetos no Windows moderno.'],
  ],
  'lista-linux-base': [
    ['linux-porque', 'Por que aprender Linux', 'Onde ele já está, o que ensina sobre computadores, código aberto, comunidade, leveza e como experimentar sem apagar o Windows.'],
    ['linux-funciona', 'Como o Linux funciona (Kernel, Shell e "tudo é arquivo")', 'Entenda o motor do sistema, o papel do shell e por que tudo no Linux aparece como arquivo.'],
    ['linux-escolher', 'Distros e interfaces gráficas: o que são e qual escolher', 'Diferença entre motor e interface (Cinnamon, XFCE, GNOME, KDE), assistente interativo e as 6 distros confiáveis.'],
    ['linux-pastas', 'A árvore de pastas do Linux (/): por que não existe C:\\', 'Onde ficam seus arquivos (~), configurações (/etc), logs (/var/log), discos (/dev e /mnt) e caminho absoluto vs relativo.'],
  ],
  'lista-linux-dia': [
    ['linux-1', 'Primeiros passos no terminal: andar pelas pastas', 'Ler o prompt, usar pwd, ls e cd, entender caminho absoluto e relativo, completar com Tab e achar arquivos.', true],
    ['linux-arquivos', 'Criar, copiar, mover e editar arquivos', 'mkdir, touch, cp, mv e rm sem susto, ler arquivos com cat e less e editar no nano, com prática no terminal.', true],
    ['linux-apt', 'Instalar programas: sudo, apt e pacotes', 'O que o sudo faz, a diferença entre update e upgrade, instalar, remover e o que fazer com cada erro.', true],
    ['linux-programas', 'Programas que valem a pena no terminal', 'Dez ferramentas, cada uma ao lado do comando que ela melhora: btop, ncdu, tldr, bat, ripgrep, tmux, mtr, jq e mais.', true],
    ['linux-rede', 'Rede no Linux: ver, testar e consertar', 'ip, ping, ss e resolvectl na ordem certa, com uma máquina sem internet para você consertar.', true],
  ],
  'lista-linux': [
    ['linux-permissoes', 'Usuários e permissões no Linux (chmod, chown e rwx)', 'Entender rwx, 755, 644 e 600 sem chute e corrigir "Permission denied" sem cair no chmod 777.'],
    ['linux-pipes-permissoes', 'Pipes (|), redirecionamento, grep e find', 'Conectar comandos em cadeia, salvar saídas com > e >> e filtrar logs gigantes com grep e find.'],
    ['linux-help', 'Como decifrar o --help', 'A anatomia de um comando, os símbolos do --help, um decifrador interativo e o man sem travar.'],
  ],
  'lista-linux-adm': [
    ['linux-usuarios', 'Usuários e grupos: criar, organizar e bloquear', 'adduser, usermod -aG, pasta de equipe com setgid e o que fazer com a conta de quem saiu, com prática no terminal.', true],
    ['linux-disco', 'Disco cheio: achar o culpado e liberar espaço', 'df, du, ncdu e lsof em um servidor 100% cheio, com o jeito seguro de esvaziar logs e não deixar encher de novo.', true],
    ['linux-servicos', 'Processos, serviços e logs no Linux', 'ps, htop e kill, ligar e consertar serviços com systemctl e ler o que aconteceu com journalctl.'],
    ['linux-script', 'Seu primeiro script', 'Variáveis, aspas, if, for e código de saída em um backup que avisa quando falha, escrito no nano.', true],
    ['linux-cron', 'Agendar tarefas com cron', 'Os cinco campos, um montador de horário com a semana inteira e o roteiro para quando a tarefa não roda.', true],
  ],
  'lista-term-junta': [
    ['lab-terminal', 'Laboratório prático: laboratório de terminal', 'Duas missões de verdade, uma no Prompt e outra no Linux, o desafio de qual comando usar e o laboratório livre.'],
  ],
  'lista-git-base': [
    ['git-basico', 'Git, GitHub e os 6 comandos do dia a dia', 'Diferença entre Git e GitHub, clone, status, add, commit, push e pull explicados com calma.'],
    ['git-rotina', 'Histórico, .gitignore e projetos reais', 'git log, git diff, desfazer erros com git restore, proteger senhas no .gitignore e colaborar em open-source.'],
    ['git-github', 'Conhecendo o GitHub na prática: abas, Fork, instalação e deploy', 'Simulador Dark do GitHub (Code, Issues, PRs, Actions, Releases), o que é Fork, como instalar projetos e deploy no GitHub Pages/Vercel.'],
  ],
  'lista-git': [
    ['git-branches', 'Branches e merge sem medo', 'Crie rascunhos seguros com branch e junte mudanças com merge sem quebrar a main.'],
    ['git-pr', 'Pull Request (PR) na prática: revisão e Merge', 'Passo a passo de abrir um PR, Code Review linha a linha, ajustes na mesma branch e Merge vs Squash vs Rebase.'],
    ['git-conflitos', 'Conflitos de merge, stash e reset vs revert', 'Como ler marcadores <<<<<<< HEAD sem pânico, guardar rascunhos com stash e desfazer commits com segurança.'],
    ['git-readme', 'Organizando seu README (Projetos e Perfil)', 'Os 6 blocos de um bom README, exemplo visual de perfil com ícones das ferramentas e geradores como readme.so, Shields.io e Skill Icons.'],
  ],
  'lista-git-junta': [
    ['git-junta', 'Laboratório prático: Git Sandbox na prática', 'Resolva missões reais de branch, commit e merge no terminal com grafo ao vivo.'],
  ],
  'lista-web-base': [
    ['web-como-funciona', 'Como a Web funciona de ponta a ponta', 'Do Enter no navegador até a página abrir: DNS, HTTPS/TLS, cliente e servidor.'],
    ['web-http-apis', 'HTTP na prática: métodos (GET, POST, PUT, DELETE) e códigos de status', 'Os quatro verbos principais e os códigos 200, 400, 401, 403, 404, 500 e 502 sem mistério.'],
    ['web-rest-json', 'APIs REST e JSON: como sistemas conversam', 'Como funciona uma API REST, como ler JSON sem medo e exemplos reais de requisição e resposta.'],
  ],
  'lista-web': [
    ['web-auth-headers', 'Headers HTTP e Autenticação (Cookies, Session e JWT)', 'Content-Type, Authorization Bearer, diferença prática entre Cookie/Session e token JWT e como evitar vazamento.'],
    ['web-devtools', 'Investigando problemas no navegador (DevTools)', 'Rede, Console e Aplicativo, com seis chamados para resolver em um navegador com F12.', true],
    ['web-cors', 'CORS: por que o navegador bloqueia', 'O que é uma origem, o OPTIONS que aparece do nada e como liberar do jeito certo na API.'],
    ['web-cache-cookies', 'Cache e cookies: o que o navegador guarda', 'Cache-Control, 304, versão antiga na tela, cookie de login e localStorage.'],
    ['web-dominio-https', 'Domínio e HTTPS: do nome ao cadeado', 'Registro, zona de DNS, TTL, certificado gratuito e o que cada erro de cadeado quer dizer.'],
    ['web-publicar', 'Como um site vai para o ar', 'Onde hospedar, publicação automática, nginx, 404 no F5 e o que muda entre o seu PC e o servidor.'],
  ],
  'lista-web-junta': [
    ['web-junta', 'Laboratório prático: requisições HTTP', 'Dez missões para montar pedidos, ler cabeçalhos e resolver 401, 403, 415, 422, 304, 429, 502 e CORS.'],
  ],
  'lista-dados-mod': [
    ['db-fundamentos', 'Tabelas, colunas, tipos e Chaves (PK e FK)', 'Planilha bagunçada vs banco organizado, tipos de dados e o papel de PK e FK.'],
    ['db-relacionamentos', 'Relacionamentos (1:N, N:N), Normalização e leitura de DER', 'Como ligar tabelas com 1:N e N:N, evitar dados duplicados e ler diagramas Pé de Galinha.'],
    ['db-nosql', 'Relacional vs NoSQL (PostgreSQL, MongoDB e Redis)', 'Quando escolher tabelas ACID, documentos JSON ou cache ultrarrápido com TTL.'],
  ],
  'lista-dados': [
    ['db-consultas', 'Consultando dados: SELECT, WHERE, ORDER BY e LIMIT', 'Estrutura básica da consulta, filtros seguros, pegadinha do NULL e ordem real de execução.'],
    ['db-agregacao', 'Resumindo dados: COUNT, SUM, AVG, GROUP BY e HAVING', 'Contar e somar por grupos direto no banco e a diferença entre WHERE e HAVING.'],
    ['db-joins', 'Cruzando tabelas com JOIN (sem multiplicar linhas)', 'INNER JOIN vs LEFT JOIN na prática, apelidos e como evitar produto cartesiano.'],
    ['db-ctes-case', 'SQL Intermediário: Subqueries, CTEs (WITH) e CASE WHEN', 'Quebre consultas complexas em blocos legíveis com WITH e crie faixas/rótulos direto no SQL.'],
  ],
  'lista-dados-ops': [
    ['db-escrita-segura', 'Alteração segura (INSERT, UPDATE, DELETE) e Transações ACID', 'Roteiro seguro em 5 passos com BEGIN, SELECT antes, COMMIT e ROLLBACK.'],
    ['db-indices-backup', 'Índices, Performance e Backup com teste de restore', 'Full Table Scan vs Index Scan, EXPLAIN ANALYZE, pg_dump e regra 3-2-1.'],
    ['db-hash', 'Hash no banco: senhas, índices e integridade', 'Como guardar senha com bcrypt e sal, índice de hash, conferência de arquivo e um vazamento para simular.', true],
  ],
  'lista-dados-junta': [
    ['db-junta', 'Laboratório prático: SQL Sandbox', 'Escreva consultas reais no SQL Sandbox usando 3 tabelas relacionais ao vivo.'],
  ],
  'lista-uml-req': [
    ['uml-visao', 'O que é UML e qual diagrama usar', 'Seis diagramas, seis perguntas, estrutura e comportamento, e onde desenhar.'],
    ['uml-requisitos', 'Requisitos, Histórias de Usuário e Escopo de Projeto', 'RF, RNF e Regras de Negócio, histórias de usuário com critérios de aceitação e MVP.'],
    ['uml-casos-sequencia', 'Diagrama de Casos de Uso (include vs extend)', 'Atores, fronteira do sistema e 3 pares concretos para nunca confundir include e extend.'],
    ['uml-sequencia', 'Diagrama de Sequência (Síncrono, Assíncrono e Timeout)', 'Linhas de vida, timeline PIX passo a passo, timeout e proteção por idempotência.'],
  ],
  'lista-uml': [
    ['uml-classes-oo', 'Diagrama de Classes, OO e ponte com Banco de Dados', 'Associação, Multiplicidade, Agregação, Composição, Herança e tradução 1:1, 1:N e N:N para SQL.'],
    ['uml-estados-projetos', 'Diagrama de Estados (Máquina de Estados)', 'Ciclo de vida de Pedido e Chamado de TI com tabela de transições válidas no backend.'],
    ['uml-atividades', 'Diagrama de Atividades: decisões, paralelo e raias', 'Losango, barra e raias, e como o paralelo vira Promise.all no código.'],
  ],
  'lista-uml-arq': [
    ['uml-arquitetura', 'Arquitetura: Componentes, Implantação e C4', 'Quem depende de quem, em que máquina roda, que porta abre e o Docker Compose que sai do desenho.'],
    ['uml-texto', 'Diagrama em texto: Mermaid no README', 'Escreva o diagrama como código, com editor ao vivo.'],
    ['uml-gestao-projetos', 'Gestão de Projetos: Cascata, Scrum, Kanban e Débito Técnico', 'Rituais do Scrum, limite de WIP no Kanban destravando a equipe e débito técnico.'],
  ],
  'lista-uml-junta': [
    ['uml-junta', 'Modelador de UML: o sistema da pizzaria', 'Dez diagramas em uma ferramenta de desenho, com SQL, Java e PlantUML gerados na hora.'],
  ],
  'lista-poo-base': [
    ['poo-classes-objetos', 'Classes, Objetos, Atributos, Métodos e Memória', 'O molde e as instâncias na memória (Heap), estado, comportamento e ponte com UML.'],
    ['poo-encapsulamento', 'Encapsulamento e Visibilidade', 'Protegendo o estado do objeto com public, private, protected e métodos de negócio seguros.'],
    ['poo-heranca-polimorfismo', 'Herança ("é um") vs Composição ("tem um")', 'Evitando explosão de subclasses e montando objetos flexíveis por composição.'],
  ],
  'lista-poo': [
    ['poo-polimorfismo-interfaces', 'Polimorfismo e Interfaces (fim do if/else gigante)', 'Contratos limpos com exemplos de Checkout, Frete e Clínica Médica.'],
    ['poo-abstracao', 'Abstração, classe abstrata, super e static', 'Os quatro pilares lado a lado, classe abstrata ou interface, e a mesma ideia em Java, C#, TypeScript e Python.'],
    ['poo-solid-boas-praticas', 'SOLID Parte 1: S, O e L no código real', 'Responsabilidade Única, Aberto/Fechado e Substituição de Liskov com erro vs correção.'],
    ['poo-solid-contratos', 'SOLID Parte 2: I e D (Contratos e Testes sem Banco)', 'Segregação de Interfaces, Inversão de Dependência e testes com Mocks/Stubs.'],
  ],
  'lista-poo-junta': [
    ['poo-junta', 'Laboratório prático: POO Workbench', 'Sete etapas progressivas de encapsulamento, herança vs composição, polimorfismo, interfaces e SOLID.'],
  ],
  'lista-cloud-base': [
    ['cloud-fundamentos', 'O que é Docker, como funciona e o que ele resolve', 'Fim do "na minha máquina funciona", Namespaces, Cgroups, Kernel compartilhado, VM vs Contêiner, Imagens, Camadas e Registry.'],
    ['cloud-containers', 'Contêineres no dia a dia: comandos, portas (-p) e volumes (-v)', 'Cada flag do docker run, portas seguras, Volume Nomeado vs Bind Mount vs tmpfs, docker logs e docker exec.'],
  ],
  'lista-cloud': [
    ['docker-imagens', 'Imagens: nome, camadas e registry', 'Ler o nome de uma imagem, entender o que ocupa disco, levar do PC ao servidor e escolher a base.'],
    ['cloud-finops', 'Dockerfile na prática: cada instrução, cache e Multi-stage Build', 'FROM, WORKDIR, COPY, RUN, ENV, ARG, EXPOSE, USER, CMD vs ENTRYPOINT, .dockerignore, imagens enxutas e um simulador de cache.', true],
    ['cloud-compose-env', 'Docker Compose e variáveis de ambiente (.env)', 'Cada chave do docker-compose.yml, como esperar o banco ficar pronto e segredos fora do Git.'],
    ['docker-redes', 'Redes no Docker: quem enxerga quem', 'Nome do serviço como endereço, o erro do localhost, 0.0.0.0, bridge, host e rede entre dois composes.'],
    ['docker-nao-sobe', 'O contêiner não sobe: por onde começar', 'Roteiro de quatro perguntas, códigos de saída e seis arquivos de compose para consertar no simulador.', true],
    ['cloud-cicd-deploy', 'Docker em Produção: Proxy Reverso, Logs, Segurança e Rollback', 'Nginx/Traefik na porta 443, rotação de logs, limites de CPU/RAM, usuário não-root, tags fixas e rollback em segundos.'],
  ],
  'lista-cloud-junta': [
    ['cloud-junta', 'Laboratório prático: Docker Sandbox', 'Suba contêineres, leia logs e orquestre serviços com Compose no Docker Sandbox.'],
  ],
  'lista-sys-hw': [
    ['comecando', 'Ferramentas e segurança', 'O kit mínimo e os cuidados antes de abrir qualquer coisa.'],
    ['desk-montagem', 'Montagem 1: bancada, estática e placa-mãe', 'A ordem da montagem, formatos ATX, Micro-ATX e Mini-ITX, espelho e espaçadores.'],
    ['mont-cpu', 'Montagem 2: processador, pasta térmica e cooler', 'Soquetes AM4, AM5 e LGA 1700, encaixe sem força, dose da pasta, aperto em X e temperaturas.'],
    ['mont-memoria', 'Montagem 3: memória RAM e SSD', 'Slots A2 e B2, Dual-Channel, XMP e EXPO, M.2 NVMe e SATA.'],
    ['mont-cabos', 'Montagem 4: fonte, cabos e painel frontal', 'Quantos watts, 24 pinos, EPS, PCIe, cabos modulares e os fios do F_PANEL.'],
    ['mont-boot', 'Montagem 5: fluxo de ar e primeiro boot', 'Sentido das ventoinhas, conferência final e as luzes de CPU, DRAM, VGA e BOOT.'],
    ['sys-montar-3d', 'Laboratório 3D: montando um PC do zero', 'Parafuso, trava, pasta térmica e cabo, gesto por gesto, até o primeiro boot. Depois, três PCs com defeito para consertar.', true],
  ],
  'lista-sys': [
    ['sys-2', 'BIOS e UEFI na prática', 'Teclas de acesso, o que mexer ou evitar e um simulador clicável de BIOS clássica com tela de POST e missões.'],
    ['sys-3', 'Backup e clonagem', 'Onde as pessoas escondem arquivos, o backup que funciona e quando clonar o disco em vez de formatar.'],
    ['sys-1', 'Pendrive bootável', 'O que é a ISO, Rufus ou Ventoy e a combinação GPT com UEFI.'],
    ['sys-particoes', 'Partições e o SSD invisível', 'Ler a tela de partições sem apagar o disco errado e resolver o SSD que não aparece (Intel VMD).'],
    ['sys-junta', 'Laboratório prático: configurando a BIOS sem cola', 'Complete as missões práticas de inicialização e segurança direto no simulador de BIOS.'],
  ],
  'lista-seg-base': [
    ['seg-dia-a-dia', 'Phishing: ler o cabeçalho e bloquear a campanha', 'SPF, DKIM e DMARC em um e-mail real, IP de origem, sessões roubadas e regras de caixa de entrada.'],
    ['seg-senhas', 'Senhas e MFA: hash, ataques e o que cada fator segura', 'bcrypt e NTLM, spraying, credential stuffing, fadiga de MFA e um log de invasão para investigar.'],
    ['seg-acessos', 'Privilégio mínimo: auditar administradores e pastas', 'Ler o icacls, achar quem tem poder demais, LAPS e como tirar o acesso sem parar o trabalho.'],
  ],
  'lista-seguranca': [
    ['seg-ransomware', 'Ransomware: montar a linha do tempo e restaurar', 'Eventos 4624, 4720 e 7045, as fases do ataque, contenção e escolha do backup certo.'],
    ['seg-updates', 'Vulnerabilidades: CVE, CVSS e o que atualizar primeiro', 'Ler o vetor CVSS, usar KEV e EPSS, priorizar um relatório e atualizar em ondas.'],
    ['seg-bitlocker', 'BitLocker: TPM, chave de recuperação e troca de placa', 'FVEK e VMK, por que o PC pede a chave e os comandos manage-bde da bancada.'],
    ['seg-owasp', 'Segurança em Sistemas: OWASP básico', 'SQL Injection, XSS e segredos vazados no Git: como acontecem e como blindar o código.'],
  ],
  'lista-seg-junta': [
    ['seg-junta', 'Laboratório prático: Incidentes de Segurança', 'Analise cabeçalhos de phishing, logs suspeitos, BitLocker, ransomware e firewall em 7 incidentes progressivos.'],
  ],
  'lista-ad-dominio': [
    ['sys-ad-pastas', 'Domínio Windows (Active Directory)', 'Conta local ou de domínio e os problemas mais comuns de login.'],
    ['ad-instalar', 'Montar o primeiro controlador de domínio', 'O que decidir antes, instalar e promover o servidor, conferir com dcdiag e por que ter dois.'],
    ['ad-dns-dhcp', 'DNS e DHCP no Windows Server', 'Zona interna, encaminhador, registro SRV, faixas do DHCP e o que olhar quando o PC pega o endereço errado.'],
    ['ad-entrar', 'Colocar um PC no domínio', 'As cinco conferências do Windows, o erro de cada uma e cinco PCs para consertar no simulador.', true],
    ['ad-gpo', 'Usuários, grupos e OUs', 'A árvore de OUs, a regra de ouro dos grupos e o simulador de AD.'],
  ],
  'lista-ad-perm': [
    ['ad-smb', 'Pastas de rede (SMB) e permissões', 'Pastas no servidor, permissão pelo grupo certo e o Acesso negado.'],
    ['ad-gpos', 'GPOs na prática', 'Computador ou usuário, quem vence, gpupdate e gpresult, com cinco GPOs para consertar no simulador.', true],
    ['ad-login', 'Problemas de login no domínio', 'Conta, computador ou rede: eventos 4740 e 4625, conta que bloqueia sozinha e perfil temporário.'],
  ],
  'lista-servidores-infra': [
    ['srv-homelab-inicio', 'Como montar um Homelab do zero: hardware, energia e sistema', 'Notebook antigo, Mini PC usado ou Raspberry Pi, conta de luz real, BIOS Power On e Ubuntu Server vs Debian vs Proxmox.'],
    ['srv-virtualizacao', 'Virtualização e Proxmox no Homelab', 'Hypervisor, VirtualBox, Hyper-V, Proxmox, snapshots, rede NAT vs Bridge e como montar seu lab em 15 minutos.'],
    ['srv-ssh', 'SSH, chaves e cópia segura de arquivos (scp)', 'Acesso criptografado na porta 22, comando peça por peça, chaves pública/privada, PuTTY, WinSCP e SSH vs RDP.'],
  ],
  'lista-servidores-ops': [
    ['srv-homelab-config', 'Primeiros passos no servidor Linux: IP fixo, UFW, Fail2ban e discos', 'Checklist pós-instalação: reserva DHCP/Netplan, firewall UFW, blindagem SSH + Fail2ban e montagem de HDs no fstab com nofail.'],
    ['srv-homelab-servicos', 'O que rodar no Homelab e como acessar de fora com segurança', 'Pi-hole, Portainer, Immich, Jellyfin, Samba, Home Assistant, acesso externo via Tailscale/Cloudflare Tunnel e dicas 24/7.'],
  ],
  'lista-ad-junta': [
    ['ad-junta', 'Laboratório prático: Active Directory na prática', 'Resolva missões de usuários, OUs, grupos e permissões direto no simulador de AD.'],
  ],
};

// Módulo: [rota da trilha, nome da trilha, nome do módulo]
export const SECAO_MOD = {
  'lista-sys-hw': ['trilha-sistema', 'Hardware, Manutenção e Diagnóstico', 'Montar um PC'],
  'lista-sys': ['trilha-sistema', 'Hardware, Manutenção e Diagnóstico', 'BIOS, backup e formatação'],
  'lista-desk': ['trilha-sistema', 'Hardware, Manutenção e Diagnóstico', 'Defeitos no PC de mesa'],
  'lista-desk-sis': ['trilha-sistema', 'Hardware, Manutenção e Diagnóstico', 'Erros do Windows, disco e impressora'],
  'lista-note': ['trilha-sistema', 'Hardware, Manutenção e Diagnóstico', 'Notebook'],
  'lista-aulas': ['trilha-eletronica', 'Eletrônica para o Diagnóstico', 'Uma coisa de cada vez'],
  'lista-aulas-junta': ['trilha-eletronica', 'Eletrônica para o Diagnóstico', 'Laboratório prático'],
  'lista-infra-proto': ['trilha-rede', 'Redes: Fundamentos, Protocolos e Cabeamento', 'Protocolos, endereçamento e NAT/CGNAT'],
  'lista-infra-eq': ['trilha-rede', 'Redes: Fundamentos, Protocolos e Cabeamento', 'Equipamentos e segurança de borda'],
  'lista-infra-cabo': ['trilha-rede', 'Redes: Fundamentos, Protocolos e Cabeamento', 'Cabeamento físico, localizador e diagnóstico'],
  'lista-infra-seg': ['trilha-infra', 'Infraestrutura de Empresa', 'Sala técnica, rack e energia'],
  'lista-infra-corp': ['trilha-infra', 'Infraestrutura de Empresa', 'Switch, VLANs e Wi-Fi'],
  'lista-infra-junta': ['trilha-rede', 'Redes: Fundamentos, Protocolos e Cabeamento', 'Laboratório prático'],
  'lista-infra-serv': ['trilha-infra', 'Infraestrutura de Empresa', 'Servidores, contas e e-mail'],
  'lista-infra-oper': ['trilha-infra', 'Infraestrutura de Empresa', 'Operação: monitorar, corrigir e mudar'],
  'lista-infra-real': ['trilha-infra', 'Infraestrutura de Empresa', 'A empresa completa'],
  'lista-cmd': ['trilha-ad', 'Active Directory e Windows Server', 'Windows: CMD e PowerShell'],
  'lista-linux-base': ['trilha-comandos', 'Terminal e Linux', 'Linux: como funciona e qual escolher'],
  'lista-linux-dia': ['trilha-comandos', 'Terminal e Linux', 'Primeiros comandos'],
  'lista-linux': ['trilha-comandos', 'Terminal e Linux', 'Linux produtivo'],
  'lista-linux-adm': ['trilha-comandos', 'Terminal e Linux', 'Cuidar de um servidor'],
  'lista-term-junta': ['trilha-comandos', 'Terminal e Linux', 'Laboratório prático'],
  'lista-seg-base': ['trilha-seguranca', 'Segurança: Ataque, Defesa e Investigação', 'Identidade: e-mail, senhas e permissões'],
  'lista-seguranca': ['trilha-seguranca', 'Segurança: Ataque, Defesa e Investigação', 'Ataque, correção e recuperação'],
  'lista-seg-junta': ['trilha-seguranca', 'Segurança: Ataque, Defesa e Investigação', 'Laboratório prático'],
  'lista-git-base': ['trilha-git', 'Git e GitHub na Prática', 'Fundamentos do dia a dia'],
  'lista-git': ['trilha-git', 'Git e GitHub na Prática', 'Branches, conflitos e equipe'],
  'lista-git-junta': ['trilha-git', 'Git e GitHub na Prática', 'Laboratório prático'],
  'lista-web-base': ['trilha-web', 'Web, HTTP e APIs na Prática', 'Web, HTTP e autenticação'],
  'lista-web': ['trilha-web', 'Web, HTTP e APIs na Prática', 'Navegador, domínio e publicação'],
  'lista-web-junta': ['trilha-web', 'Web, HTTP e APIs na Prática', 'Laboratório prático'],
  'lista-dados-mod': ['trilha-dados', 'Bancos de Dados e SQL na Prática', 'Modelagem e NoSQL'],
  'lista-dados': ['trilha-dados', 'Bancos de Dados e SQL na Prática', 'Consultas SQL, JOINs e CTEs'],
  'lista-dados-ops': ['trilha-dados', 'Bancos de Dados e SQL na Prática', 'Escrita segura, índices e backup'],
  'lista-dados-junta': ['trilha-dados', 'Bancos de Dados e SQL na Prática', 'Laboratório prático'],
  'lista-uml-req': ['trilha-uml', 'Análise de Sistemas, UML e Projetos', 'Requisitos e comportamento'],
  'lista-uml': ['trilha-uml', 'Análise de Sistemas, UML e Projetos', 'Classes, estados e atividades'],
  'lista-uml-arq': ['trilha-uml', 'Análise de Sistemas, UML e Projetos', 'Arquitetura e gestão'],
  'lista-uml-junta': ['trilha-uml', 'Análise de Sistemas, UML e Projetos', 'Laboratório prático'],
  'lista-poo-base': ['trilha-poo', 'Programação Orientada a Objetos (POO)', 'Fundamentos de objetos'],
  'lista-poo': ['trilha-poo', 'Programação Orientada a Objetos (POO)', 'Polimorfismo e SOLID'],
  'lista-poo-junta': ['trilha-poo', 'Programação Orientada a Objetos (POO)', 'Laboratório prático'],
  'lista-cloud-base': ['trilha-cloud', 'Docker na Prática', 'Fundamentos e contêineres'],
  'lista-cloud': ['trilha-cloud', 'Docker na Prática', 'Imagens, Compose, redes e produção'],
  'lista-cloud-junta': ['trilha-cloud', 'Docker na Prática', 'Laboratório prático'],
  'lista-ad-dominio': ['trilha-ad', 'Active Directory e Windows Server', 'Domínio, usuários, grupos e OUs'],
  'lista-ad-perm': ['trilha-ad', 'Active Directory e Windows Server', 'Pastas, GPOs e login'],
  'lista-ad-junta': ['trilha-ad', 'Active Directory e Windows Server', 'Laboratório prático'],
  'lista-servidores-infra': ['trilha-servidores', 'Servidores Linux e Homelab na Prática', 'Montando seu servidor e virtualização'],
  'lista-servidores-ops': ['trilha-servidores', 'Servidores Linux e Homelab na Prática', 'Configuração segura, discos e serviços'],
};

// Trilhas guardadas: ficam fora do site por enquanto, com o conteúdo inteiro nos arquivos. Para trazer de volta, tire o id daqui e os endereços de vercel.json.
const FORA = ['eletronica'];
export const TRILHAS = TODAS.filter(t => !FORA.includes(t.id));
export const GUARDADAS = new Set();
for (const t of TODAS) if (FORA.includes(t.id)) {
  GUARDADAS.add(t.rota);
  for (const l of t.listas) { MODULOS[l].forEach(([r]) => GUARDADAS.add(r)); delete MODULOS[l]; delete SECAO_MOD[l]; }
}
