// Trilhas, módulos e aulas do site. Sem DOM: o build também lê este arquivo para gerar as páginas de cada aula.

// Trilhas independentes por assunto
export const TRILHAS = [
  { id: 'sistema', rota: 'trilha-sistema', grupo: 'hardware', nivel: 'Base', tag: 'Comece aqui', titulo: 'Hardware, Manutenção e Diagnóstico', resumo: 'Montagem de PC do zero, BIOS/UEFI, formatação, diagnóstico completo de PCs de mesa (fonte ATX, tela preta, boot, tela azul), manutenção de notebooks (carregador, DC jack, tela) e 3 laboratórios 3D.', listas: ['lista-sys-hw', 'lista-sys', 'lista-desk', 'lista-desk-sis', 'lista-note', 'lista-note-sintomas', 'lista-sys-junta', 'lista-desk-junta', 'lista-note-junta'] },
  { id: 'rede', rota: 'trilha-rede', grupo: 'redes', nivel: 'Base', tag: 'Redes', titulo: 'Redes: Fundamentos, Protocolos e Cabeamento', resumo: 'Modelo OSI, TCP/UDP, IP/CIDR, DHCP, DNS, NAT/CGNAT, switch, roteador, firewall, proxy, VPN, VLAN (802.1Q), localizador de cabos, crimpagem T568A/B, fibra e comandos.', listas: ['lista-infra-proto', 'lista-infra-eq', 'lista-infra-cabo', 'lista-infra-junta'] },
  { id: 'comandos', rota: 'trilha-comandos', grupo: 'dev', nivel: 'Base', tag: 'Linux', titulo: 'Terminal e Linux', resumo: 'Arquitetura e pastas do Linux (/), escolha de distro, bash, pipes, permissões (chmod/chown), --help, serviços (systemctl) e laboratório.', listas: ['lista-linux-base', 'lista-linux', 'lista-term-junta'] },
  { id: 'rotina', rota: 'trilha-rotina', grupo: 'redes', nivel: 'Base', tag: 'Empresa', titulo: 'Ambiente de Empresa: Organização e Dia a Dia da TI', resumo: 'Como a equipe de TI se organiza na prática: GLPI e SLA, ambientes Dev/Homolog/Prod, inventário e onboarding, acesso remoto e como AD, redes e servidores aparecem nos chamados reais.', listas: ['lista-rotina-seg', 'lista-rotina-ferr', 'lista-rotina-junta'] },
  { id: 'seguranca', rota: 'trilha-seguranca', grupo: 'dev', nivel: 'Intermediário', tag: 'Segurança', titulo: 'Segurança no Dia a Dia', resumo: 'Phishing, senhas fortes, 2FA, reação a ransomware, privilégio mínimo, VPN, atualizações, EDR e BitLocker.', listas: ['lista-seg-base', 'lista-seguranca', 'lista-seg-junta'] },
  { id: 'git', rota: 'trilha-git', grupo: 'dev', nivel: 'Intermediário', tag: 'Git e GitHub', titulo: 'Git e GitHub na Prática', resumo: 'Os 6 comandos essenciais, histórico e .gitignore, branches, conflitos de merge, stash, reset vs revert, Pull Request e Git Sandbox.', listas: ['lista-git-base', 'lista-git', 'lista-git-junta'] },
  { id: 'web', rota: 'trilha-web', grupo: 'dados', nivel: 'Intermediário', tag: 'Web e APIs', titulo: 'Web, HTTP e APIs na Prática', resumo: 'Como a web funciona, métodos e códigos HTTP, APIs REST, JSON, Headers, Autenticação (Cookies, Session e JWT), DevTools e API Inspector.', listas: ['lista-web-base', 'lista-web', 'lista-web-junta'] },
  { id: 'dados', rota: 'trilha-dados', grupo: 'dados', nivel: 'Intermediário', tag: 'SQL e Dados', titulo: 'Bancos de Dados e SQL na Prática', resumo: 'Tabelas, PK/FK, DER, Relacional vs NoSQL, SELECT/WHERE, GROUP BY, JOIN sem erro, transações ACID, índices e SQL Sandbox ao vivo.', listas: ['lista-dados-mod', 'lista-dados', 'lista-dados-ops', 'lista-dados-junta'] },
  { id: 'uml', rota: 'trilha-uml', grupo: 'dados', nivel: 'Intermediário', tag: 'UML e Projetos', titulo: 'Análise de Sistemas, UML e Projetos', resumo: 'Requisitos (RF/RNF/RN), Casos de Uso, Sequência, Diagrama de Classes (OO) ligado ao Banco de Dados, Estados, Scrum/Kanban e UML Workbench.', listas: ['lista-uml-req', 'lista-uml', 'lista-uml-junta'] },
  { id: 'poo', rota: 'trilha-poo', grupo: 'dados', nivel: 'Intermediário', tag: 'POO', titulo: 'Programação Orientada a Objetos (POO)', resumo: 'Classes e objetos, encapsulamento, herança vs composição, polimorfismo, interfaces, SOLID sem decoreba e POO Workbench.', listas: ['lista-poo-base', 'lista-poo', 'lista-poo-junta'] },
  { id: 'cloud', rota: 'trilha-cloud', grupo: 'dados', nivel: 'Intermediário', tag: 'Docker', titulo: 'Docker na Prática', resumo: 'O que é Docker, Namespaces e Cgroups, Imagem vs Contêiner vs VM, comandos, portas (-p), volumes (-v), Dockerfile, Multi-stage Build, Compose, redes, produção e Docker Sandbox.', listas: ['lista-cloud-base', 'lista-cloud', 'lista-cloud-junta'] },
  { id: 'infra', rota: 'trilha-infra', grupo: 'redes', nivel: 'Avançado', tag: 'Infraestrutura', titulo: 'Infraestrutura Corporativa', resumo: 'Sala do rack 19" 3D, nobreak até 10 kVA, switch gerenciável com VLANs e porta Trunk, access points 3D, controladora Wi-Fi, e-mail corporativo (MX/SPF/DKIM), Zabbix e escritório 3D.', listas: ['lista-infra-seg', 'lista-infra-corp', 'lista-infra-real'] },
  { id: 'ad', rota: 'trilha-ad', grupo: 'redes', nivel: 'Avançado', tag: 'Windows & AD', titulo: 'Active Directory e Windows Server', resumo: 'Prompt (CMD) e PowerShell no Windows, Domínio, OUs, grupos de segurança, GPOs, permissões SMB × NTFS e simulador ADUC ao vivo.', listas: ['lista-cmd', 'lista-ad-dominio', 'lista-ad-perm', 'lista-ad-junta'] },
  { id: 'servidores', rota: 'trilha-servidores', grupo: 'redes', nivel: 'Avançado', tag: 'Servidores e Homelab', titulo: 'Servidores Linux e Homelab na Prática', resumo: 'Como montar um homelab do zero (notebook antigo, Mini PC, conta de luz), Proxmox e VMs, SSH e scp, IP fixo, UFW, Fail2ban, fstab, serviços (Pi-hole, Immich, Jellyfin) e Tailscale.', listas: ['lista-servidores-infra', 'lista-servidores-ops'] },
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
    ['ele-junta', 'Laboratório prático: o multímetro no PC de verdade', 'Bancada 3D com multímetro na fonte de PC e sete erros clássicos para diagnosticar.', true],
  ],
  'lista-desk': [
    ['desk-1', 'Por onde começar: tomada, cabos e inspeção visual', 'O mapa dos defeitos e os testes sem ferramenta que resolvem boa parte dos casos.'],
    ['fonteatx', 'Sem sinal de vida: a fonte', 'Medir os pinos do conector de 24 pinos e fazer o jumper.', true],
    ['desk-3', 'Sem sinal de vida: o resto', 'Botão do gabinete, montagem mínima, curto na placa e processador.'],
    ['desk-4', 'Liga, mas não dá tela (e o que os bipes dizem)', 'Saída de vídeo certa, memória, CMOS, placa de vídeo e speaker.'],
  ],
  'lista-desk-sis': [
    ['desk-6', 'O Windows não inicia (BIOS, UEFI/Legacy e MBR/GPT)', 'Disco na BIOS, ordem de boot, tabela MBR vs GPT e conversão com mbr2gpt.'],
    ['desk-7', 'Tela azul, desligamento e perda de vídeo', 'Código de parada, temperatura, pasta térmica, fonte sob carga e caminho de vídeo.'],
  ],
  'lista-desk-junta': [
    ['desk-junta', 'Laboratório prático: o PC na bancada', 'Bancada 3D e desafio final com dez PCs com defeito para diagnosticar.', true],
  ],
  'lista-infra-proto': [
    ['infra-osi-tcp', 'Modelo OSI: as 7 camadas da rede sem decoreba', 'Por que a rede é dividida em 7 camadas, inspetor interativo e diagnóstico de baixo para cima.'],
    ['infra-tcp-udp', 'TCP vs UDP e as portas mais usadas na rede', 'Entrega garantida (3-way handshake) vs tempo real (UDP), simulador e testador de portas (22, 53, 80, 443, 445, 3389, 5432).'],
    ['infra-enderecos', 'Endereço IP e Calculadora CIDR', 'IPv4, máscara, octetos em bits, comparador de sub-rede, faixas privadas, IPv6 e 169.254.'],
    ['infra-dhcp', 'DHCP e gateway', 'Quem entrega o endereço a cada aparelho, IP fixo e reservas sem conflito e a porta de saída da rede.'],
    ['infra-dns', 'DNS e registros essenciais', 'A agenda que traduz nomes em IPs, registros A/AAAA/CNAME/MX/TXT e simulador de consulta e cache (TTL).'],
    ['infra-nat', 'Portas, NAT, redirecionamento e CGNAT', 'Como vários aparelhos saem por um IP só, port forwarding seguro, CGNAT (100.64.x.x) em detalhes e duplo NAT, com painel simulado.'],
  ],
  'lista-infra-eq': [
    ['infra-3', 'Switch', 'Tabela de MAC, luzes, loop, gerenciável e PoE, e como fica numa empresa.'],
    ['infra-roteador', 'Roteador', 'WAN, LAN, DHCP, NAT e gateway, a ONU em bridge e o firewall da empresa.'],
    ['infra-firewall', 'Firewall: zonas, regras e Stateful/NGFW', 'Zonas (WAN/LAN/DMZ/Guest), ordem das regras, Default Deny, Stateful/NGFW e Windows vs firewall no rack.'],
    ['infra-proxy', 'Proxy: filtro de navegação, logs e cache', 'Como o proxy controla e registra a navegação web, transparente vs configurado e a pegadinha dos programas de terminal.'],
    ['infra-vpn', 'VPN na prática: túneis, protocolos e Split Tunnel', 'Client-to-Site vs Site-to-Site, WireGuard, IPsec, OpenVPN, SSL-VPN, Split vs Full Tunnel e CGNAT.'],
    ['infra-vlan', 'VLANs: segmentação, 802.1Q e roteamento', 'Domínio de broadcast, Access vs Trunk, Tagged/Untagged, PVID, Native VLAN, Inter-VLAN (Router-on-a-Stick vs L3) e Voice VLAN.'],
  ],
  'lista-infra-cabo': [
    ['infra-patch', 'Patch panel, tomada e localizador de cabos', 'As duas pontas do cabo fixo, punch down, certificação e simulador prático de localizador de cabos (gerador de tom).'],
    ['infra-6', 'Crimpar e testar cabo de rede', 'Em 3D, padrões T568A e T568B, do corte da capa ao teste nas duas pontas com desafio interativo.', true],
    ['infra-fibra', 'Fibra óptica e módulos SFP', 'Monomodo e multimodo, conectores SC e LC, verde (APC) x azul (UPC), módulos SFP e o roteiro do link que não sobe.'],
    ['infra-4', 'Diagnóstico e comandos de rede (Windows e Linux)', 'Triagem rápida, escada de testes e guia unificado de comandos (CMD, PowerShell e Linux).'],
  ],
  'lista-infra-seg': [
    ['infra-5', 'Rack 19", servidor e sala técnica', 'Medidas em U, ordem ideal dos equipamentos, etiquetadora, planilha de pontos, patch cords, servidor de rack e sala técnica.'],
    ['infra-2', 'Nobreak e proteção elétrica', 'Tipos, nobreak de rack até 10 kVA, placa SNMP, VA, W e fator de potência, com calculadora.'],
    ['infra-planejar', 'Planejar a infraestrutura de um escritório do zero', 'Da contagem de aparelhos ao switch, patch panel, rack em U e nobreak com calculadora.'],
    ['infra-rack-lab', 'Laboratório 3D: montando um rack 19" na prática', 'Arraste equipamentos com pré-visualização para dentro do rack de piso na sala técnica, veja os cabos conectando e mova a câmera.', true],
  ],
  'lista-infra-corp': [
    ['infra-vlan-lab', 'Configurando VLANs de uma empresa pequena no terminal', 'Simulador CLI fiel de switch (SW-CORP-01): criar VLANs 10/20/30, portas Access, Trunks para AP/Firewall e salvar na NVRAM.'],
    ['infra-ap', 'Access point e Wi-Fi 3D', 'Cobertura de 2,4 e 5 GHz em 3D, canais 1/6/11, PoE, roaming e gerações de Wi-Fi.'],
    ['infra-controladora', 'Controladora de access points', 'Painel simulado (Omada/UniFi) para gerenciar SSIDs, VLANs, canais e potência de vários APs.'],
  ],
  'lista-infra-junta': [
    ['infra-1', 'Laboratório prático: do cabo ao site', 'O escritório em 3D com o caminho de um pedido: cabo, switch, DHCP, DNS e roteador. E o desafio final: ache o defeito usando tudo o que viu na trilha.', true],
  ],
  'lista-infra-real': [
    ['srv-email', 'E-mail corporativo e DNS (MX, SPF, DKIM)', 'Por que e-mails caem no spam, como configurar MX, SPF, DKIM e DMARC e diagnosticar com nslookup.'],
    ['srv-monitoramento', 'Monitoramento e logs (Event Viewer e Zabbix)', 'IDs de evento que todo técnico usa, monitoramento com Zabbix e SNMP, gatilhos e alertas sem barulho.'],
    ['infra-empresa-mapa', 'Por dentro de uma empresa: conectando todas as peças', 'Como Redes, VLANs, Firewall, AD, Servidores, Backup 3-2-1, Zabbix e GLPI trabalham juntos no dia a dia de um escritório real.'],
    ['infra-andar', 'Laboratório prático: um andar de empresa', 'O andar em 3D por VLAN, o caminho do rack até a mesa com nobreak e eletrocalha, e o desafio final com 8 problemas de empresa.', true],
  ],
  'lista-note': [
    ['note-2', 'Testar o carregador', 'Multímetro no plugue: centro positivo, perto de 19 V.'],
    ['dcjack', 'Entrada de energia', 'Abrir por baixo e medir no DC jack e depois da proteção.', true],
    ['power', 'Botão power', 'Tirar a plaquinha e testar o botão em continuidade.', true],
  ],
  'lista-note-sintomas': [
    ['note-3', 'Sem sinal de vida', 'Bateria, conector de carga e botão, nessa ordem.'],
    ['note-4', 'Liga, mas não dá imagem', 'Monitor externo, luz de fundo e memória.'],
    ['note-5', 'O Windows não carrega', 'Disco na BIOS, modo de boot, tela azul e temperatura.'],
  ],
  'lista-note-junta': [
    ['note-1', 'Laboratório prático: diagnóstico guiado', 'Bancada 3D e desafio final com nove notebooks com defeito para diagnosticar.', true],
  ],
  'lista-cmd': [
    ['cmd-1', 'Comandos essenciais do Windows (CMD)', 'Abrir o Prompt, navegar por pastas, diagnosticar rede e usar comandos de reparo na prática.'],
    ['cmd-powershell', 'PowerShell essencial no dia a dia', 'Verbo-Substantivo, Get-Process, Get-Service, Test-NetConnection e pipes com objetos no Windows moderno.'],
  ],
  'lista-linux-base': [
    ['linux-funciona', 'Como o Linux funciona (Kernel, Shell e "tudo é arquivo")', 'Entenda o motor do sistema, o papel do shell e por que tudo no Linux aparece como arquivo.'],
    ['linux-pastas', 'A árvore de pastas do Linux (/): por que não existe C:\\', 'Onde ficam seus arquivos (~), configurações (/etc), logs (/var/log), discos (/dev e /mnt) e caminho absoluto vs relativo.'],
    ['linux-1', 'Primeiros passos no terminal Linux', 'Comandos essenciais de navegação, criação e leitura de arquivos, sudo, apt e testes de rede no bash.'],
    ['linux-escolher', 'Distros e interfaces gráficas: o que são e qual escolher', 'Diferença entre motor e interface (Cinnamon, XFCE, GNOME, KDE), assistente interativo e as 6 distros confiáveis.'],
  ],
  'lista-linux': [
    ['linux-pipes-permissoes', 'Pipes (|), redirecionamento, grep e find', 'Conectar comandos em cadeia, salvar saídas com > e >> e filtrar logs gigantes com grep e find.'],
    ['linux-permissoes', 'Usuários e permissões no Linux (chmod, chown e rwx)', 'Entender rwx, 755, 644 e 600 sem chute e corrigir "Permission denied" sem cair no chmod 777.'],
    ['linux-help', 'Como decifrar o --help', 'A anatomia de um comando, os símbolos do --help, um decifrador interativo e o man sem travar.'],
    ['linux-servicos', 'Processos, serviços e logs no Linux', 'ps, htop e kill, ligar e consertar serviços com systemctl e ler o que aconteceu com journalctl.'],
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
    ['web-devtools', 'Investigando problemas no navegador (DevTools)', 'Aba Network, Console, CORS, cache e cookies para isolar falhas em segundos.'],
  ],
  'lista-web-junta': [
    ['web-junta', 'Laboratório prático: API & HTTP Inspector', 'Envie requisições GET/POST, ajuste headers, leia JSON e resolva 7 missões progressivas (401, 403, 404, 502 e CORS).'],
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
  ],
  'lista-dados-junta': [
    ['db-junta', 'Laboratório prático: SQL Sandbox', 'Escreva consultas reais no SQL Sandbox usando 3 tabelas relacionais ao vivo.'],
  ],
  'lista-uml-req': [
    ['uml-requisitos', 'Requisitos, Histórias de Usuário e Escopo de Projeto', 'RF, RNF e Regras de Negócio, histórias de usuário com critérios de aceitação e MVP.'],
    ['uml-casos-sequencia', 'Diagrama de Casos de Uso (include vs extend)', 'Atores, fronteira do sistema e 3 pares concretos para nunca confundir include e extend.'],
    ['uml-sequencia', 'Diagrama de Sequência (Síncrono, Assíncrono e Timeout)', 'Linhas de vida, timeline PIX passo a passo, timeout e proteção por idempotência.'],
  ],
  'lista-uml': [
    ['uml-classes-oo', 'Diagrama de Classes, OO e ponte com Banco de Dados', 'Associação, Multiplicidade, Agregação, Composição, Herança e tradução 1:1, 1:N e N:N para SQL.'],
    ['uml-estados-projetos', 'Diagrama de Estados (Máquina de Estados)', 'Ciclo de vida de Pedido e Chamado de TI com tabela de transições válidas no backend.'],
    ['uml-gestao-projetos', 'Gestão de Projetos: Cascata, Scrum, Kanban e Débito Técnico', 'Rituais do Scrum, limite de WIP no Kanban destravando a equipe e débito técnico.'],
  ],
  'lista-uml-junta': [
    ['uml-junta', 'Laboratório prático: UML Workbench', 'Sete etapas progressivas de requisitos, diagramas UML ao vivo, ponte SQL e gestão.'],
  ],
  'lista-poo-base': [
    ['poo-classes-objetos', 'Classes, Objetos, Atributos, Métodos e Memória', 'O molde e as instâncias na memória (Heap), estado, comportamento e ponte com UML.'],
    ['poo-encapsulamento', 'Encapsulamento e Visibilidade', 'Protegendo o estado do objeto com public, private, protected e métodos de negócio seguros.'],
    ['poo-heranca-polimorfismo', 'Herança ("é um") vs Composição ("tem um")', 'Evitando explosão de subclasses e montando objetos flexíveis por composição.'],
  ],
  'lista-poo': [
    ['poo-polimorfismo-interfaces', 'Polimorfismo e Interfaces (fim do if/else gigante)', 'Contratos limpos com exemplos de Checkout, Frete e Clínica Médica.'],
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
    ['cloud-finops', 'Dockerfile na prática: cada instrução, cache e Multi-stage Build', 'FROM, WORKDIR, COPY, RUN, ENV, ARG, EXPOSE, USER, CMD vs ENTRYPOINT, .dockerignore e imagens enxutas.'],
    ['cloud-compose-env', 'Docker Compose, redes internas e variáveis de ambiente (.env)', 'Cada chave do docker-compose.yml, redes bridge/host/none, DNS interno, depends_on com healthcheck e segredos fora do Git.'],
    ['cloud-cicd-deploy', 'Docker em Produção: Proxy Reverso, Logs, Segurança e Rollback', 'Nginx/Traefik na porta 443, rotação de logs, limites de CPU/RAM, usuário não-root, tags fixas e rollback em segundos.'],
  ],
  'lista-cloud-junta': [
    ['cloud-junta', 'Laboratório prático: Docker Sandbox', 'Suba contêineres, leia logs e orquestre serviços com Compose no Docker Sandbox.'],
  ],
  'lista-sys-hw': [
    ['comecando', 'Ferramentas e segurança', 'O kit mínimo e os cuidados antes de abrir qualquer coisa.'],
    ['desk-montagem', 'Montagem de PC do zero', 'Estática, espaçadores da placa-mãe, CPU, pasta térmica, Dual-Channel, cabos da fonte, painel frontal e fluxo de ar.'],
    ['sys-montar-3d', 'Laboratório 3D: montando um PC do zero', 'Abra o gabinete, encaixe o espelho, parafuse a placa-mãe, instale CPU, RAM, SSD M.2, fonte, GPU e conecte os cabos em 3D.', true],
    ['sys-2', 'BIOS e UEFI na prática', 'Teclas de acesso, o que mexer ou evitar e um simulador clicável de BIOS clássica com tela de POST e missões.'],
  ],
  'lista-sys': [
    ['sys-3', 'Backup e clonagem', 'Onde as pessoas escondem arquivos, o backup que funciona e quando clonar o disco em vez de formatar.'],
    ['sys-1', 'Pendrive bootável', 'O que é a ISO, Rufus ou Ventoy e a combinação GPT com UEFI.'],
    ['sys-particoes', 'Partições e o SSD invisível', 'Ler a tela de partições sem apagar o disco errado e resolver o SSD que não aparece (Intel VMD).'],
    ['sys-impressoras', 'Impressoras de rede e Spooler', 'Por que a impressora fica offline (WSD vs IP fixo), como destravar o Spooler e escolher o driver certo.'],
  ],
  'lista-sys-junta': [
    ['sys-junta', 'Laboratório prático: configurando a BIOS sem cola', 'Complete as missões práticas de inicialização e segurança direto no simulador de BIOS.'],
  ],
  'lista-rotina-seg': [
    ['rotina-ti', 'Dia a dia real na TI (chamados, SLA e incidentes)', 'Fluxo no GLPI, Incidente vs Requisição vs Problema, SLA, prioridade e escalonamento profissional.'],
    ['rotina-ambientes', 'Ambientes de trabalho (Dev, Homologação e Produção)', 'Por que nunca testar em produção, janela de manutenção, backup antes de mudar e plano de rollback.'],
    ['rotina-inventario', 'Inventário, licenças e ciclo de colaboradores', 'Patrimônio, inventário no GLPI, padrão de nomes, licenciamento (M365/Workspace) e onboarding/offboarding.'],
  ],
  'lista-rotina-ferr': [
    ['rotina-remoto', 'Acesso remoto na prática', 'AnyDesk, RustDesk, TeamViewer e RDP: quando usar cada um, etiqueta no atendimento e o golpe do falso suporte.'],
    ['rotina-conecta', 'Como tudo aparece no dia a dia da equipe de TI', 'Um expediente real das 9h às 18h conectando GLPI, Active Directory, VLANs, DNS, servidores, backup e documentação.'],
  ],
  'lista-rotina-junta': [
    ['rotina-junta', 'Laboratório prático: organização e rotina de TI', 'Investigue pistas, acesse máquinas remotamente e resolva demandas reais no GLPI.'],
  ],
  'lista-seg-base': [
    ['seg-dia-a-dia', 'Phishing: bater o olho e desconfiar', 'Os sinais que entregam o golpe em segundos e o que fazer quando alguém já clicou.'],
    ['seg-senhas', 'Senhas fortes e verificação em duas etapas', 'Senhas que ninguém adivinha, gerenciador de senhas e 2FA.'],
    ['seg-acessos', 'Privilégio mínimo, VPN e boas práticas', 'Por que usuário comum não deve ser Admin, Wi-Fi público com VPN, pendrives desconhecidos e engenharia social.'],
  ],
  'lista-seguranca': [
    ['seg-ransomware', 'Ransomware, malware e resposta a incidentes', 'Como o ransomware se espalha pela rede, os primeiros 5 minutos de reação e proteção com backup 3-2-1.'],
    ['seg-updates', 'Atualizações e antivírus/EDR', 'Por que atualizar não é opcional e a diferença entre antivírus e EDR.'],
    ['seg-bitlocker', 'BitLocker no notebook', 'Criptografia do disco, onde guardar a chave e o cuidado antes de trocar peça.'],
    ['seg-owasp', 'Segurança em Sistemas: OWASP básico', 'SQL Injection, XSS e segredos vazados no Git: como acontecem e como blindar o código.'],
  ],
  'lista-seg-junta': [
    ['seg-junta', 'Laboratório prático: Incidentes de Segurança', 'Analise cabeçalhos de phishing, logs suspeitos, BitLocker, ransomware e firewall em 7 incidentes progressivos.'],
  ],
  'lista-ad-dominio': [
    ['sys-ad-pastas', 'Domínio Windows (Active Directory)', 'Conta local ou de domínio e os problemas mais comuns de login.'],
    ['ad-gpo', 'Usuários, grupos e OUs', 'A árvore de OUs, a regra de ouro dos grupos e o simulador de AD.'],
  ],
  'lista-ad-perm': [
    ['ad-smb', 'Pastas de rede (SMB) e permissões', 'Pastas no servidor, permissão pelo grupo certo e o Acesso negado.'],
    ['ad-gpos', 'GPOs na prática', 'As GPOs do dia a dia e os comandos gpupdate e gpresult.'],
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
  'lista-sys-hw': ['trilha-sistema', 'Hardware, Manutenção e Diagnóstico', 'Hardware, montagem e BIOS'],
  'lista-sys': ['trilha-sistema', 'Hardware, Manutenção e Diagnóstico', 'Backup, formatação e pós-instalação'],
  'lista-desk': ['trilha-sistema', 'Hardware, Manutenção e Diagnóstico', 'PCs de mesa: energia e hardware'],
  'lista-desk-sis': ['trilha-sistema', 'Hardware, Manutenção e Diagnóstico', 'PCs de mesa: boot, tela azul e calor'],
  'lista-note': ['trilha-sistema', 'Hardware, Manutenção e Diagnóstico', 'Notebooks: energia e entradas'],
  'lista-note-sintomas': ['trilha-sistema', 'Hardware, Manutenção e Diagnóstico', 'Notebooks: sintomas e sistema'],
  'lista-sys-junta': ['trilha-sistema', 'Hardware, Manutenção e Diagnóstico', 'Laboratório 3D: BIOS'],
  'lista-desk-junta': ['trilha-sistema', 'Hardware, Manutenção e Diagnóstico', 'Laboratório 3D: PC na bancada'],
  'lista-note-junta': ['trilha-sistema', 'Hardware, Manutenção e Diagnóstico', 'Laboratório 3D: Notebook na bancada'],
  'lista-aulas': ['trilha-eletronica', 'Eletrônica para o Diagnóstico', 'Uma coisa de cada vez'],
  'lista-aulas-junta': ['trilha-eletronica', 'Eletrônica para o Diagnóstico', 'Laboratório prático'],
  'lista-infra-proto': ['trilha-rede', 'Redes: Fundamentos, Protocolos e Cabeamento', 'Protocolos, endereçamento e NAT/CGNAT'],
  'lista-infra-eq': ['trilha-rede', 'Redes: Fundamentos, Protocolos e Cabeamento', 'Equipamentos e segurança de borda'],
  'lista-infra-cabo': ['trilha-rede', 'Redes: Fundamentos, Protocolos e Cabeamento', 'Cabeamento físico, localizador e diagnóstico'],
  'lista-infra-seg': ['trilha-infra', 'Infraestrutura Corporativa', 'Sala técnica, rack e energia'],
  'lista-infra-corp': ['trilha-infra', 'Infraestrutura Corporativa', 'Switch gerenciável, VLANs e Wi-Fi corporativo'],
  'lista-infra-junta': ['trilha-rede', 'Redes: Fundamentos, Protocolos e Cabeamento', 'Laboratório prático'],
  'lista-infra-real': ['trilha-infra', 'Infraestrutura Corporativa', 'Serviços corporativos, monitoramento e empresa 3D'],
  'lista-cmd': ['trilha-ad', 'Active Directory e Windows Server', 'Windows: CMD e PowerShell'],
  'lista-linux-base': ['trilha-comandos', 'Terminal e Linux', 'Linux: escolha e primeiros passos'],
  'lista-linux': ['trilha-comandos', 'Terminal e Linux', 'Linux produtivo'],
  'lista-term-junta': ['trilha-comandos', 'Terminal e Linux', 'Laboratório prático'],
  'lista-rotina-seg': ['trilha-rotina', 'Ambiente de Empresa: Organização e Dia a Dia da TI', 'Organização da equipe e processos'],
  'lista-rotina-ferr': ['trilha-rotina', 'Ambiente de Empresa: Organização e Dia a Dia da TI', 'Ferramentas e tudo conectado na rotina'],
  'lista-rotina-junta': ['trilha-rotina', 'Ambiente de Empresa: Organização e Dia a Dia da TI', 'Laboratório prático'],
  'lista-seg-base': ['trilha-seguranca', 'Segurança no Dia a Dia', 'Ameaças, senhas e acessos'],
  'lista-seguranca': ['trilha-seguranca', 'Segurança no Dia a Dia', 'Defesa e resposta a incidentes'],
  'lista-seg-junta': ['trilha-seguranca', 'Segurança no Dia a Dia', 'Laboratório prático'],
  'lista-git-base': ['trilha-git', 'Git e GitHub na Prática', 'Fundamentos do dia a dia'],
  'lista-git': ['trilha-git', 'Git e GitHub na Prática', 'Branches, conflitos e equipe'],
  'lista-git-junta': ['trilha-git', 'Git e GitHub na Prática', 'Laboratório prático'],
  'lista-web-base': ['trilha-web', 'Web, HTTP e APIs na Prática', 'Web, HTTP e autenticação'],
  'lista-web': ['trilha-web', 'Web, HTTP e APIs na Prática', 'Diagnóstico em produção'],
  'lista-web-junta': ['trilha-web', 'Web, HTTP e APIs na Prática', 'Laboratório prático'],
  'lista-dados-mod': ['trilha-dados', 'Bancos de Dados e SQL na Prática', 'Modelagem e NoSQL'],
  'lista-dados': ['trilha-dados', 'Bancos de Dados e SQL na Prática', 'Consultas SQL, JOINs e CTEs'],
  'lista-dados-ops': ['trilha-dados', 'Bancos de Dados e SQL na Prática', 'Escrita segura, índices e backup'],
  'lista-dados-junta': ['trilha-dados', 'Bancos de Dados e SQL na Prática', 'Laboratório prático'],
  'lista-uml-req': ['trilha-uml', 'Análise de Sistemas, UML e Projetos', 'Requisitos e comportamento'],
  'lista-uml': ['trilha-uml', 'Análise de Sistemas, UML e Projetos', 'Classes, estados e gestão'],
  'lista-uml-junta': ['trilha-uml', 'Análise de Sistemas, UML e Projetos', 'Laboratório prático'],
  'lista-poo-base': ['trilha-poo', 'Programação Orientada a Objetos (POO)', 'Fundamentos de objetos'],
  'lista-poo': ['trilha-poo', 'Programação Orientada a Objetos (POO)', 'Polimorfismo e SOLID'],
  'lista-poo-junta': ['trilha-poo', 'Programação Orientada a Objetos (POO)', 'Laboratório prático'],
  'lista-cloud-base': ['trilha-cloud', 'Docker na Prática', 'Fundamentos e contêineres'],
  'lista-cloud': ['trilha-cloud', 'Docker na Prática', 'Dockerfile, Compose, redes e produção'],
  'lista-cloud-junta': ['trilha-cloud', 'Docker na Prática', 'Laboratório prático'],
  'lista-ad-dominio': ['trilha-ad', 'Active Directory e Windows Server', 'Domínio, usuários, grupos e OUs'],
  'lista-ad-perm': ['trilha-ad', 'Active Directory e Windows Server', 'Pastas SMB e GPOs'],
  'lista-ad-junta': ['trilha-ad', 'Active Directory e Windows Server', 'Laboratório prático'],
  'lista-servidores-infra': ['trilha-servidores', 'Servidores Linux e Homelab na Prática', 'Montando seu servidor e virtualização'],
  'lista-servidores-ops': ['trilha-servidores', 'Servidores Linux e Homelab na Prática', 'Configuração segura, discos e serviços'],
};
