import { ohm, resistorLed, proximoE12, serie, paralelo, fmt, leitura, POSICOES } from './logic.js';
import { criarMultimetro, nomePosicao } from './multimetro.js';
import { PASSOS as DG, FINS as DG_FIM, INICIO as DG_INICIO } from './diagnostico.js';
import { desenharFluxo } from './fluxograma.js';

import { montarIlustracoes, montarDetalhe, FIG, PECAS } from './ilustra.js';
import { montarCmd, cmdHTML } from './cmd.js';
import { DETALHE } from './pecasDetalhe.js';
import { montarAbas, montarNobreak, montarVlan, montarPlanejar, montarCalcSubrede } from './redeUI.js';
import { montarSimOsi, montarSimTcpUdp, montarSimDns, montarSimToner } from './redeSims.js';
import { montarVlanCli } from './vlanCliSim.js';
import './vlanCliSim.css';
import { montarGithubSim } from './githubSim.js';
import './githubSim.css';
import './montarPcUI.css';
import { montarGlossario, montarApoie, carregarIssues } from './apoio.js';
import { montarGlossarioInline, anotarElemento } from './glossarioInline.js';
import { montarCrimparSim } from './crimparSim.js';
import { CASOS } from './praticaData.js';
import { TERMOS } from './glossario.js';
import { montarBusca } from './busca.js';
import './cola.css';
import { montarConstrutorRack, RACK_IDEAL } from './rackBuilder.js';
import { montarMiniQuizzes } from './miniQuiz.js';
import { montarPopupCelular, notificarAulaConcluida } from './popups.js';
import { montarPerfilAluno } from './perfilAluno.js';
import { paginaVista, evento } from './analytics.js';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// carrega automaticamente a Home (src/home/), todas as trilhas (src/trilhas/<trilha>/) e as páginas globais (src/paginas/)
const htmlHome = Object.values(import.meta.glob('./home/*.html', { query: '?raw', import: 'default', eager: true })).join('\n');
const htmlTrilhas = Object.values(import.meta.glob('./trilhas/**/*.html', { query: '?raw', import: 'default', eager: true })).join('\n');
const htmlPaginas = Object.values(import.meta.glob('./paginas/*.html', { query: '?raw', import: 'default', eager: true })).join('\n');
$('#conteudo')?.insertAdjacentHTML('beforeend', htmlHome + '\n' + htmlTrilhas + '\n' + htmlPaginas);

// Trilhas independentes por assunto (sem numeração forçada)
const TRILHAS = [
  { id: 'sistema', rota: 'trilha-sistema', grupo: 'hardware', nivel: 'Base', tag: 'Comece aqui', titulo: 'Hardware, Manutenção e Diagnóstico', resumo: 'Montagem de PC do zero, BIOS/UEFI, formatação, diagnóstico completo de PCs de mesa (fonte ATX, tela preta, boot, tela azul), manutenção de notebooks (carregador, DC jack, tela) e 3 laboratórios 3D.', listas: ['lista-sys-hw', 'lista-sys', 'lista-desk', 'lista-desk-sis', 'lista-note', 'lista-note-sintomas', 'lista-sys-junta', 'lista-desk-junta', 'lista-note-junta'] },
  { id: 'rede', rota: 'trilha-rede', grupo: 'redes', nivel: 'Base', tag: 'Redes', titulo: 'Redes: Fundamentos, Protocolos e Cabeamento', resumo: 'Modelo OSI, TCP/UDP, IP/CIDR, DHCP, DNS, NAT/CGNAT, switch, roteador, firewall, proxy, VPN, VLAN (802.1Q), localizador de cabos, crimpagem T568A/B, fibra e comandos.', listas: ['lista-infra-proto', 'lista-infra-eq', 'lista-infra-cabo', 'lista-infra-junta'] },
  { id: 'comandos', rota: 'trilha-comandos', grupo: 'dev', nivel: 'Base', tag: 'Terminal e Linux', titulo: 'Terminal e Linux', resumo: 'Prompt (CMD) e PowerShell no Windows, arquitetura e pastas do Linux (/), bash, pipes, permissões, --help e laboratório.', listas: ['lista-cmd', 'lista-linux-base', 'lista-linux', 'lista-term-junta'] },
  { id: 'rotina', rota: 'trilha-rotina', grupo: 'redes', nivel: 'Base', tag: 'Empresa', titulo: 'Ambiente de Empresa: Organização e Dia a Dia da TI', resumo: 'Como a equipe de TI se organiza na prática: GLPI e SLA, ambientes Dev/Homolog/Prod, inventário e onboarding, acesso remoto e como AD, redes e servidores aparecem nos chamados reais.', listas: ['lista-rotina-seg', 'lista-rotina-ferr', 'lista-rotina-junta'] },
  { id: 'seguranca', rota: 'trilha-seguranca', grupo: 'dev', nivel: 'Intermediário', tag: 'Segurança', titulo: 'Segurança no Dia a Dia', resumo: 'Phishing, senhas fortes, 2FA, reação a ransomware, privilégio mínimo, VPN, atualizações, EDR e BitLocker.', listas: ['lista-seg-base', 'lista-seguranca', 'lista-seg-junta'] },
  { id: 'git', rota: 'trilha-git', grupo: 'dev', nivel: 'Intermediário', tag: 'Git e GitHub', titulo: 'Git e GitHub na Prática', resumo: 'Os 6 comandos essenciais, histórico e .gitignore, branches, conflitos de merge, stash, reset vs revert, Pull Request e Git Sandbox.', listas: ['lista-git-base', 'lista-git', 'lista-git-junta'] },
  { id: 'web', rota: 'trilha-web', grupo: 'dados', nivel: 'Intermediário', tag: 'Web e APIs', titulo: 'Web, HTTP e APIs na Prática', resumo: 'Como a web funciona, métodos e códigos HTTP, APIs REST, JSON, Headers, Autenticação (Cookies, Session e JWT), DevTools e API Inspector.', listas: ['lista-web-base', 'lista-web', 'lista-web-junta'] },
  { id: 'dados', rota: 'trilha-dados', grupo: 'dados', nivel: 'Intermediário', tag: 'SQL e Dados', titulo: 'Bancos de Dados e SQL na Prática', resumo: 'Tabelas, PK/FK, DER, Relacional vs NoSQL, SELECT/WHERE, GROUP BY, JOIN sem erro, transações ACID, índices e SQL Sandbox ao vivo.', listas: ['lista-dados-mod', 'lista-dados', 'lista-dados-ops', 'lista-dados-junta'] },
  { id: 'uml', rota: 'trilha-uml', grupo: 'dados', nivel: 'Intermediário', tag: 'UML e Projetos', titulo: 'Análise de Sistemas, UML e Projetos', resumo: 'Requisitos (RF/RNF/RN), Casos de Uso, Sequência, Diagrama de Classes (OO) ligado ao Banco de Dados, Estados, Scrum/Kanban e UML Workbench.', listas: ['lista-uml-req', 'lista-uml', 'lista-uml-junta'] },
  { id: 'poo', rota: 'trilha-poo', grupo: 'dados', nivel: 'Intermediário', tag: 'POO', titulo: 'Programação Orientada a Objetos (POO)', resumo: 'Classes e objetos, encapsulamento, herança vs composição, polimorfismo, interfaces, SOLID sem decoreba e POO Workbench.', listas: ['lista-poo-base', 'lista-poo', 'lista-poo-junta'] },
  { id: 'cloud', rota: 'trilha-cloud', grupo: 'dados', nivel: 'Intermediário', tag: 'Docker', titulo: 'Docker na Prática', resumo: 'O que é Docker, Namespaces e Cgroups, Imagem vs Contêiner vs VM, comandos, portas (-p), volumes (-v), Dockerfile, Multi-stage Build, Compose, redes, produção e Docker Sandbox.', listas: ['lista-cloud-base', 'lista-cloud', 'lista-cloud-junta'] },
  { id: 'infra', rota: 'trilha-infra', grupo: 'redes', nivel: 'Avançado', tag: 'Infraestrutura', titulo: 'Infraestrutura Corporativa', resumo: 'Sala do rack 19" 3D, nobreak até 10 kVA, switch gerenciável com VLANs e porta Trunk, access points 3D, controladora Wi-Fi, e-mail corporativo (MX/SPF/DKIM), Zabbix e escritório 3D.', listas: ['lista-infra-seg', 'lista-infra-corp', 'lista-infra-real'] },
  { id: 'ad', rota: 'trilha-ad', grupo: 'redes', nivel: 'Avançado', tag: 'Active Directory', titulo: 'Active Directory e Windows Server', resumo: 'Domínio Windows, OUs, grupos de segurança, GPOs, permissões SMB × NTFS e simulador ADUC ao vivo.', listas: ['lista-ad-dominio', 'lista-ad-perm', 'lista-ad-junta'] },
  { id: 'servidores', rota: 'trilha-servidores', grupo: 'redes', nivel: 'Avançado', tag: 'Servidores e Homelab', titulo: 'Servidores Linux e Homelab na Prática', resumo: 'Como montar um homelab do zero (notebook antigo, Mini PC, conta de luz), Proxmox e VMs, SSH e scp, IP fixo, UFW, Fail2ban, fstab, serviços (Pi-hole, Immich, Jellyfin) e Tailscale.', listas: ['lista-servidores-infra', 'lista-servidores-ops'] },
  { id: 'eletronica', rota: 'trilha-eletronica', grupo: 'extra', nivel: 'Opcional', tag: 'Eletrônica', titulo: 'Eletrônica para o Diagnóstico', resumo: 'Aprofundamento opcional para medições em placa e fonte: tensão, corrente, Lei de Ohm, LED e o multímetro.', listas: ['lista-aulas', 'lista-aulas-junta'] },
];

// Módulos da página inicial: [rota, rótulo, título, resumo]. As animadas levam o selo de passo a passo.
const MODULOS = {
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
    ['infra-firewall', 'Firewall, Proxy e VPN', 'Zonas (WAN/LAN/DMZ/Guest), Stateful/NGFW, regras em ordem, proxy e VPN (WireGuard, IPsec, OpenVPN, Split vs Full Tunnel).'],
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
const ROTAS_MOD = Object.fromEntries(Object.entries(MODULOS).flatMap(([lista, itens]) => itens.filter(([r]) => r).map(([r]) => [r, lista])));
const META_AULAS = {
  'lab-terminal': { tempo: '~15 min', tipo: 'Terminal e desafio', classe: 'sim' },
  'ele-junta': { tempo: '~10 min', tipo: '3D e desafio', classe: 'sim' },
  'sys-junta': { tempo: '~12 min', tipo: 'Simulador e desafio', classe: 'sim' },
  'note-1': { tempo: '~12 min', tipo: '3D e desafio', classe: 'sim' },
  'desk-junta': { tempo: '~12 min', tipo: '3D e desafio', classe: 'sim' },
  comecando: { tempo: '~5 min' },
  'desk-montagem': { tempo: '~10 min' },
  'sys-1': { tempo: '~4 min', classe: 'quiz' },
  'sys-particoes': { tempo: '~5 min', classe: 'quiz' },
  'sys-2': { tempo: '~8 min', tipo: 'Simulador', classe: 'sim' },
  'sys-3': { tempo: '~5 min', classe: 'quiz' },
  'sys-montar-3d': { tempo: '~10 min', tipo: '3D Interativo', classe: 'sim' },
  'desk-1': { tempo: '~5 min' },
  'desk-2': { tempo: '~5 min' },
  fonteatx: { tempo: '~6 min', tipo: '3D', classe: 'sim' },
  'desk-3': { tempo: '~5 min' },
  'desk-4': { tempo: '~6 min' },
  'desk-5': { tempo: '~5 min' },
  boot: { tempo: '~7 min' },
  'desk-6': { tempo: '~6 min' },
  'desk-7': { tempo: '~6 min' },
  'desk-8': { tempo: '~5 min' },
  'desk-9': { tempo: '~5 min' },
  'note-2': { tempo: '~5 min', tipo: '3D', classe: 'sim' },
  dcjack: { tempo: '~6 min', tipo: '3D', classe: 'sim' },
  power: { tempo: '~6 min', tipo: '3D', classe: 'sim' },
  'note-3': { tempo: '~5 min' },
  'note-4': { tempo: '~5 min' },
  'note-5': { tempo: '~5 min' },
  'infra-osi-tcp': { tempo: '~5 min', tipo: 'Quiz', classe: 'quiz' },
  'infra-tcp-udp': { tempo: '~6 min', tipo: 'Quiz', classe: 'quiz' },
  'infra-enderecos': { tempo: '~5 min', tipo: 'Quiz', classe: 'quiz' },
  'infra-dhcp': { tempo: '~5 min', tipo: 'Quiz', classe: 'quiz' },
  'infra-dns': { tempo: '~4 min', tipo: 'Quiz', classe: 'quiz' },
  'infra-3': { tempo: '~6 min' },
  'infra-roteador': { tempo: '~6 min' },
  'infra-firewall': { tempo: '~10 min', tipo: 'Quiz', classe: 'quiz' },
  'infra-empresa-mapa': { tempo: '~8 min', tipo: 'Quiz', classe: 'quiz' },
  'infra-ap': { tempo: '~7 min', tipo: '3D', classe: 'sim' },
  'infra-patch': { tempo: '~6 min' },
  'infra-2': { tempo: '~7 min', tipo: 'Interativo', classe: 'sim' },
  'infra-5': { tempo: '~7 min', tipo: 'Quiz', classe: 'quiz' },
  'infra-rack-lab': { tempo: '~10 min', tipo: '3D Interativo', classe: 'sim' },
  'infra-1': { tempo: '~10 min', tipo: '3D e desafio', classe: 'sim' },
  'infra-6': { tempo: '~7 min', tipo: '3D', classe: 'sim' },
  'infra-fibra': { tempo: '~7 min', tipo: 'Quiz', classe: 'quiz' },
  'infra-nat': { tempo: '~10 min', tipo: 'Simulador', classe: 'sim' },
  'infra-4': { tempo: '~8 min' },
  'infra-vlan': { tempo: '~9 min', tipo: 'Quiz', classe: 'quiz' },
  'infra-vlan-lab': { tempo: '~10 min', tipo: 'Terminal CLI', classe: 'sim' },
  'infra-planejar': { tempo: '~7 min', tipo: 'Interativo', classe: 'sim' },
  'infra-andar': { tempo: '~15 min', tipo: '3D e desafio', classe: 'sim' },
  'infra-controladora': { tempo: '~7 min', tipo: 'Simulador', classe: 'sim' },
  'cmd-1': { tempo: '~7 min' },
  'linux-escolher': { tempo: '~7 min', tipo: 'Assistente', classe: 'sim' },
  'linux-funciona': { tempo: '~4 min', classe: 'quiz' },
  'linux-pastas': { tempo: '~6 min', tipo: 'Quiz', classe: 'quiz' },
  'linux-1': { tempo: '~8 min' },
  'linux-pipes-permissoes': { tempo: '~6 min', tipo: 'Quiz', classe: 'quiz' },
  'linux-permissoes': { tempo: '~6 min', tipo: 'Quiz', classe: 'quiz' },
  'linux-help': { tempo: '~6 min', tipo: 'Interativo', classe: 'sim' },
  'linux-servicos': { tempo: '~7 min', tipo: 'Quiz', classe: 'quiz' },
  'rotina-ti': { tempo: '~6 min', tipo: 'Quiz', classe: 'quiz' },
  'rotina-ambientes': { tempo: '~6 min', tipo: 'Quiz', classe: 'quiz' },
  'sys-impressoras': { tempo: '~7 min', tipo: 'Quiz', classe: 'quiz' },
  'rotina-remoto': { tempo: '~6 min', tipo: 'Quiz', classe: 'quiz' },
  'rotina-conecta': { tempo: '~8 min', tipo: 'Quiz', classe: 'quiz' },
  'rotina-inventario': { tempo: '~6 min', tipo: 'Quiz', classe: 'quiz' },
  'rotina-junta': { tempo: '~12 min', tipo: 'GLPI e desafio', classe: 'sim' },
  'seg-dia-a-dia': { tempo: '~7 min', tipo: 'Quiz', classe: 'quiz' },
  'seg-senhas': { tempo: '~6 min', tipo: 'Quiz', classe: 'quiz' },
  'seg-ransomware': { tempo: '~6 min', tipo: 'Quiz', classe: 'quiz' },
  'seg-acessos': { tempo: '~6 min', tipo: 'Quiz', classe: 'quiz' },
  'seg-updates': { tempo: '~7 min', tipo: 'Quiz', classe: 'quiz' },
  'seg-bitlocker': { tempo: '~6 min', tipo: 'Quiz', classe: 'quiz' },
  'seg-junta': { tempo: '~10 min', tipo: 'Desafio final', classe: 'sim' },
  'git-basico': { tempo: '~7 min', tipo: 'Quiz', classe: 'quiz' },
  'git-readme': { tempo: '~7 min', tipo: 'Quiz', classe: 'quiz' },
  'git-github': { tempo: '~10 min', tipo: 'Simulador', classe: 'sim' },
  'git-branches': { tempo: '~6 min', tipo: 'Quiz', classe: 'quiz' },
  'git-pr': { tempo: '~8 min', tipo: 'Quiz', classe: 'quiz' },
  'git-rotina': { tempo: '~6 min', tipo: 'Quiz', classe: 'quiz' },
  'git-junta': { tempo: '~12 min', tipo: 'Simulador e desafio', classe: 'sim' },
  'web-como-funciona': { tempo: '~6 min', tipo: 'Desafio', classe: 'quiz' },
  'web-http-apis': { tempo: '~6 min', tipo: 'Desafio', classe: 'quiz' },
  'web-rest-json': { tempo: '~6 min', tipo: 'Desafio', classe: 'quiz' },
  'web-devtools': { tempo: '~7 min', tipo: 'Desafio', classe: 'quiz' },
  'web-junta': { tempo: '~10 min', tipo: 'Desafio final', classe: 'sim' },
  'db-fundamentos': { tempo: '~6 min', tipo: 'Desafio', classe: 'quiz' },
  'db-relacionamentos': { tempo: '~7 min', tipo: 'Desafio', classe: 'quiz' },
  'db-nosql': { tempo: '~6 min', tipo: 'Desafio', classe: 'quiz' },
  'db-consultas': { tempo: '~6 min', tipo: 'Desafio', classe: 'quiz' },
  'db-agregacao': { tempo: '~6 min', tipo: 'Desafio', classe: 'quiz' },
  'db-joins': { tempo: '~7 min', tipo: 'Desafio', classe: 'quiz' },
  'db-escrita-segura': { tempo: '~7 min', tipo: 'Desafio', classe: 'quiz' },
  'db-indices-backup': { tempo: '~7 min', tipo: 'Desafio', classe: 'quiz' },
  'db-junta': { tempo: '~15 min', tipo: 'SQL Sandbox', classe: 'sim' },
  'uml-requisitos': { tempo: '~7 min', tipo: 'Desafio', classe: 'quiz' },
  'uml-casos-sequencia': { tempo: '~6 min', tipo: 'Desafio', classe: 'quiz' },
  'uml-sequencia': { tempo: '~6 min', tipo: 'Desafio', classe: 'quiz' },
  'uml-classes-oo': { tempo: '~9 min', tipo: 'Desafio', classe: 'quiz' },
  'uml-estados-projetos': { tempo: '~6 min', tipo: 'Desafio', classe: 'quiz' },
  'uml-gestao-projetos': { tempo: '~6 min', tipo: 'Desafio', classe: 'quiz' },
  'uml-junta': { tempo: '~14 min', tipo: 'UML Workbench', classe: 'sim' },
  'poo-classes-objetos': { tempo: '~7 min', tipo: 'Desafio', classe: 'quiz' },
  'poo-encapsulamento': { tempo: '~7 min', tipo: 'Desafio', classe: 'quiz' },
  'poo-heranca-polimorfismo': { tempo: '~7 min', tipo: 'Desafio', classe: 'quiz' },
  'poo-polimorfismo-interfaces': { tempo: '~7 min', tipo: 'Desafio', classe: 'quiz' },
  'poo-solid-boas-praticas': { tempo: '~7 min', tipo: 'Desafio', classe: 'quiz' },
  'poo-solid-contratos': { tempo: '~7 min', tipo: 'Desafio', classe: 'quiz' },
  'poo-junta': { tempo: '~14 min', tipo: 'POO Workbench', classe: 'sim' },
  'cloud-fundamentos': { tempo: '~6 min', tipo: 'Desafio', classe: 'quiz' },
  'cloud-finops': { tempo: '~6 min', tipo: 'Desafio', classe: 'quiz' },
  'cloud-containers': { tempo: '~8 min', tipo: 'Desafio', classe: 'quiz' },
  'cloud-compose-env': { tempo: '~8 min', tipo: 'Desafio', classe: 'quiz' },
  'cloud-cicd-deploy': { tempo: '~7 min', tipo: 'Desafio', classe: 'quiz' },
  'cloud-junta': { tempo: '~14 min', tipo: 'Simulador e desafio', classe: 'sim' },
  'sys-ad-pastas': { tempo: '~8 min' },
  'ad-smb': { tempo: '~7 min', tipo: 'Quiz', classe: 'quiz' },
  'ad-gpo': { tempo: '~9 min', tipo: 'Simulador', classe: 'sim' },
  'ad-gpos': { tempo: '~6 min', tipo: 'Quiz', classe: 'quiz' },
  'srv-homelab-inicio': { tempo: '~8 min', tipo: 'Quiz', classe: 'quiz' },
  'srv-virtualizacao': { tempo: '~7 min', tipo: 'Quiz', classe: 'quiz' },
  'srv-ssh': { tempo: '~7 min', tipo: 'Quiz', classe: 'quiz' },
  'srv-homelab-config': { tempo: '~9 min', tipo: 'Quiz', classe: 'quiz' },
  'srv-homelab-servicos': { tempo: '~8 min', tipo: 'Quiz', classe: 'quiz' },
  'srv-email': { tempo: '~7 min', tipo: 'Quiz', classe: 'quiz' },
  'srv-monitoramento': { tempo: '~7 min', tipo: 'Quiz', classe: 'quiz' },
  'ad-junta': { tempo: '~12 min', tipo: 'Simulador e desafio', classe: 'sim' },
  'aula-1': { tempo: '~6 min', tipo: '3D', classe: 'sim' },
  'aula-2': { tempo: '~6 min', tipo: '3D', classe: 'sim' },
  'aula-3': { tempo: '~6 min', tipo: '3D', classe: 'sim' },
  'aula-4': { tempo: '~6 min', tipo: '3D', classe: 'sim' },
  'aula-5': { tempo: '~8 min', tipo: '3D', classe: 'sim' },
};
// Vídeos de outros canais. Títulos e canais conferidos no YouTube.
const VIDEOS = {
  1: [['sEltu4swmAM', 'Eletrônica Básica para Iniciantes: Aula 01, Como a Eletricidade Funciona?', 'Maike Tech']],
  2: [['Dx8glwnHw9Q', 'Eletrônica Básica para Iniciantes: Aula 04, Lei de Ohm', 'Maike Tech'],
      ['R-mm4AHYRUw', 'Eletrônica Básica para Iniciantes: Aula 05, Lei de Ohm na Prática', 'Maike Tech'],
      ['JFUBx2QsEhg', 'CRC01: Introdução ao curso e Lei de Ohm', 'Me Salva! ENEM']],
  3: [['FVboQL03Ww8', 'Calcule o resistor para qualquer LED', 'WR Kits']],
  4: [['2q_Acg3WLpc', 'Revisão: Resistores em Série e Paralelo (exercícios resolvidos e teoria)', 'DaLuz Aulas']],
  5: [['zLUQmFZnJac', 'Como usar o multímetro (Atualizado)', 'Bruno Cerqueira']],
  n1: [['Iy_bvXkxPVo', 'Acer Nitro 5 não liga, mas acende LED: diagnóstico passo a passo', 'drinfohouse']],
  n2: [['BZ2inqKq77g', 'Como usar um multímetro para testar fontes de notebook', 'Dicas e Tutoriais Legais']],
  n4: [['aV5R7Uy22BE', 'Notebook liga a luz mas não acende a tela (5 soluções)', 'Flash Manutenção']],
};

// ---------- mini player ----------
const player = $('#player');
function tocar(id, titulo, canal) {
  $('#player-t').textContent = titulo;
  $('#player-c').textContent = 'Vídeo de ' + canal;
  $('#player-yt').href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(id);
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
  f.title = titulo;
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  $('#player-video').replaceChildren(f);
  player.classList.remove('min');
  player.hidden = false;
}
$('#player-fechar').addEventListener('click', () => { player.hidden = true; $('#player-video').replaceChildren(); });
$('#player-min').addEventListener('click', () => player.classList.toggle('min'));

$$('[data-videos]').forEach(el => {
  const lista = VIDEOS[el.dataset.videos] || [];
  el.innerHTML = lista.map(([id, t, canal]) => `<button type="button" class="video" data-id="${esc(id)}" data-t="${esc(t)}" data-c="${esc(canal)}"><span class="play" aria-hidden="true"><svg width="12" height="14" viewBox="0 0 12 14"><path d="M1 1l10 6-10 6z" fill="#fff"/></svg></span><span><b>${esc(t)}</b><span>Canal ${esc(canal)}. Toca aqui mesmo, no mini player.</span></span></button>`).join('');
  el.insertAdjacentHTML('afterend', '<p class="credito">Vídeos de outros canais, exibidos pelo player do YouTube. Créditos e direitos dos autores citados.</p>');
  el.addEventListener('click', e => { const b = e.target.closest('.video'); if (b) tocar(b.dataset.id, b.dataset.t, b.dataset.c); });
});

// ---------- progresso local ----------
const lidas = new Set((() => { try { return JSON.parse(localStorage.getItem('bancada-lidas') || '[]').map(n => typeof n === 'number' ? 'aula-' + n : n); } catch { return []; } })());
let ultimaAula = (() => { try { return localStorage.getItem('bancada-ultima') || ''; } catch { return ''; } })();
function salvarUltimaAula(n) {
  ultimaAula = n;
  try { localStorage.setItem('bancada-ultima', n); } catch { /* sem armazenamento */ }
}
function salvarLidas() {
  try { localStorage.setItem('bancada-lidas', JSON.stringify([...lidas])); } catch { /* sem armazenamento */ }
}
function resumoTrilha(t) {
  const rotas = t.listas.flatMap(id => (MODULOS[id] || []).filter(([r, , , , breve]) => r && !breve).map(([r]) => r));
  const feitas = rotas.filter(r => lidas.has(r)).length;
  return { total: rotas.length, feitas, pct: rotas.length ? Math.round((feitas / rotas.length) * 100) : 0 };
}
function contarGlpiResolvidos() {
  try {
    const validos = new Set(CASOS.map(c => c.id));
    const res = new Set();
    for (const chave of ['bancada-pratica', 'bancada_pratica_v1']) {
      const bruto = localStorage.getItem(chave);
      if (!bruto) continue;
      const dados = JSON.parse(bruto);
      if (Array.isArray(dados)) {
        dados.forEach(id => { if (validos.has(id)) res.add(id); });
      } else if (dados && typeof dados === 'object') {
        const lista = Array.isArray(dados.resolvidos) ? dados.resolvidos : Object.keys(dados).filter(k => dados[k]);
        lista.forEach(id => { if (validos.has(id)) res.add(id); });
      }
    }
    return res.size;
  } catch {
    return 0;
  }
}
function desenharLista() {
  for (const [id, itens] of Object.entries(MODULOS)) {
    const ol = document.getElementById(id); if (!ol) continue;
    ol.innerHTML = itens.map(([r, tit, txt, anim, breve]) => {
      if (breve) return `<li class="breve"><span class="item"><span class="tit">${tit}</span><span class="txt">${txt}</span><span class="tag">em breve</span></span></li>`;
      const meta = META_AULAS[r] || {};
      const tags = [];
      if (meta.tempo) tags.push(`<span class="tag tempo">${esc(meta.tempo)}</span>`);
      if (meta.tipo) tags.push(`<span class="tag ${esc(meta.classe || 'sim')}">${esc(meta.tipo)}</span>`);
      else if (anim) tags.push('<span class="tag">animada</span>');
      if (lidas.has(r)) tags.push('<span class="tag lida">concluída</span>');
      return `<li><a href="#${r}"><span class="tit">${tit}</span><span class="txt">${txt}</span><span class="tags-aula">${tags.join('')}</span></a></li>`;
    }).join('');
  }
  const ICONS_STACK = {
    git: '<svg viewBox="0 0 24 24"><path fill="#F05032" d="M23.546 10.93L13.067.452a1.55 1.55 0 0 0-2.188 0L8.708 2.627l2.76 2.76a1.838 1.838 0 0 1 2.327 2.341l2.658 2.66a1.838 1.838 0 1 1-1.103 1.036l-2.48-2.48v6.53a1.84 1.84 0 1 1-1.512-.054V8.83a1.84 1.84 0 0 1-.997-2.412L7.636 3.694.454 10.875a1.55 1.55 0 0 0 0 2.189l10.48 10.477a1.55 1.55 0 0 0 2.186 0l10.426-10.426a1.55 1.55 0 0 0 0-2.185z"/></svg>',
    github: '<svg viewBox="0 0 24 24"><path fill="#181717" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>',
    docker: '<svg viewBox="0 0 24 24"><path fill="#2496ED" d="M13.983 11.078h2.119a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.119a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185m-2.954-5.43h2.118a.186.186 0 00.186-.186V3.574a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.186m0 2.716h2.118a.187.187 0 00.186-.186V6.29a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.887c0 .102.082.185.185.186m-2.93 0h2.12a.186.186 0 00.184-.186V6.29a.185.185 0 00-.185-.185H8.1a.185.185 0 00-.185.185v1.887c0 .102.083.185.185.186m-2.964 0h2.119a.186.186 0 00.185-.186V6.29a.185.185 0 00-.185-.185H5.136a.186.186 0 00-.186.185v1.887c0 .102.084.185.186.186m5.893 2.715h2.118a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m-2.93 0h2.12a.185.185 0 00.184-.185V9.006a.185.185 0 00-.184-.186h-2.12a.185.185 0 00-.184.185v1.888c0 .102.083.185.185.185m-2.964 0h2.119a.185.185 0 00.185-.185V9.006a.185.185 0 00-.185-.186H5.136a.186.186 0 00-.186.185v1.888c0 .102.084.185.186.185m-2.92 0h2.12a.185.185 0 00.184-.185V9.006a.185.185 0 00-.184-.186h-2.12a.185.185 0 00-.184.185v1.888c0 .102.082.185.185.185M23.763 9.89c-.065-.051-.672-.51-1.954-.51-.338 0-.676.03-1.01.09-.248-1.7-1.653-2.53-1.716-2.566l-.344-.199-.226.327c-.284.438-.49.922-.612 1.43-.23.97-.09 1.882.403 2.661-.595.332-1.55.413-1.744.42H.751a.751.751 0 00-.75.748 11.376 11.376 0 00.692 4.062c.545 1.428 1.355 2.48 2.41 3.124 1.18.723 3.1 1.137 5.275 1.137.983 0 1.96-.085 2.93-.253a12.3 12.3 0 003.93-1.522 10.67 10.67 0 002.77-2.662c1.22-1.57 1.95-3.44 2.34-4.96h.21c1.26 0 2.04-.503 2.47-.926.29-.29.51-.65.64-1.05l.09-.28-.26-.21z"/></svg>',
    postgres: '<svg viewBox="0 0 32 32"><path fill="#2563EB" d="M5 9v14c0 2.8 4.9 5 11 5s11-2.2 11-5V9H5z"/><path fill="#1D4ED8" d="M5 14.2c0 2.6 4.9 4.8 11 4.8s11-2.2 11-4.8v2.2c0 2.6-4.9 4.8-11 4.8S5 19 5 16.4v-2.2zm0 5.3c0 2.6 4.9 4.8 11 4.8s11-2.2 11-4.8v2.2c0 2.6-4.9 4.8-11 4.8S5 24.3 5 21.7v-2.2z"/><ellipse cx="16" cy="9" rx="11" ry="4.5" fill="#60A5FA"/></svg>',
    mongo: '<svg viewBox="0 0 24 24"><path fill="#47A248" d="M12.3 2C9.1 5.8 7 9.1 7 13.1c0 3.7 2.2 6.5 4.6 7.5l.4 1.4h.7l.4-1.4c2.4-1 4.6-3.8 4.6-7.5C17.7 9.1 15.5 5.8 12.3 2z"/><path fill="#A6E3A1" d="M12.3 2v18.6c2.4-1 4.6-3.8 4.6-7.5 0-4-2.2-7.3-4.6-11.1z"/></svg>',
    redis: '<svg viewBox="0 0 24 24"><polygon fill="#DC382D" points="12,3 22,7.5 12,12 2,7.5"/><polygon fill="#A41E11" points="2,11.5 12,16 22,11.5 22,14 12,18.5 2,14"/><polygon fill="#DC382D" points="2,15.5 12,20 22,15.5 22,17.8 12,22 2,17.8"/><circle cx="12" cy="7.5" r="1.4" fill="#fff"/></svg>',
    windows: '<svg viewBox="0 0 24 24"><path fill="#0078D4" d="M2 3.5l9-1.3v9.2H2V3.5zm10.2-1.4L22 .7v10.7h-9.8V2.1zM2 12.6h9v9.2l-9-1.3v-7.9zm10.2 0H22v10.7l-9.8-1.4v-9.3z"/></svg>',
    powershell: '<svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="18" rx="3" fill="#012456"/><path fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M7 8l5 4-5 4M13 16h4.5"/></svg>',
    linux: '<svg viewBox="0 0 64 64"><path d="M10 10h26c12.2 0 22 9.8 22 22v22H32c-12.2 0-22-9.8-22-22V10z" fill="#69b53f"/><path d="M15 15h20c9.9 0 18 8.1 18 18v16H33c-9.9 0-18-8.1-18-18V15z" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linejoin="round"/><path d="M21 21v14c0 4.4 3.6 8 8 8h16V31c0-3.3-2.7-6-6-6-1.9 0-3.6.9-4.7 2.3A5.9 5.9 0 0 0 29.5 25c-1.8 0-3.3.7-4.5 1.9V21h-4zm4 13.8V31c0-1.4 1.1-2.5 2.5-2.5S30 29.6 30 31v7.5h4V31c0-1.4 1.1-2.5 2.5-2.5S39 29.6 39 31v8H29c-2.2 0-4-1.8-4-4.2z" fill="#ffffff"/></svg>',
    mint: '<svg viewBox="0 0 64 64"><path d="M10 10h26c12.2 0 22 9.8 22 22v22H32c-12.2 0-22-9.8-22-22V10z" fill="#69b53f"/><path d="M15 15h20c9.9 0 18 8.1 18 18v16H33c-9.9 0-18-8.1-18-18V15z" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linejoin="round"/><path d="M21 21v14c0 4.4 3.6 8 8 8h16V31c0-3.3-2.7-6-6-6-1.9 0-3.6.9-4.7 2.3A5.9 5.9 0 0 0 29.5 25c-1.8 0-3.3.7-4.5 1.9V21h-4zm4 13.8V31c0-1.4 1.1-2.5 2.5-2.5S30 29.6 30 31v7.5h4V31c0-1.4 1.1-2.5 2.5-2.5S39 29.6 39 31v8H29c-2.2 0-4-1.8-4-4.2z" fill="#ffffff"/></svg>',
    ubuntu: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#e95420"/><circle cx="32" cy="32" r="14.5" fill="none" stroke="#ffffff" stroke-width="5.2"/><line x1="32" y1="32" x2="10" y2="32" stroke="#e95420" stroke-width="3.2"/><line x1="32" y1="32" x2="43" y2="13" stroke="#e95420" stroke-width="3.2"/><line x1="32" y1="32" x2="43" y2="51" stroke="#e95420" stroke-width="3.2"/><circle cx="15" cy="32" r="5.2" fill="#ffffff" stroke="#e95420" stroke-width="2.6"/><circle cx="40.5" cy="17.3" r="5.2" fill="#ffffff" stroke="#e95420" stroke-width="2.6"/><circle cx="40.5" cy="46.7" r="5.2" fill="#ffffff" stroke="#e95420" stroke-width="2.6"/></svg>',
    fedora: '<svg viewBox="0 0 64 64"><path d="M32 4C16.5 4 4 16.5 4 32v20c0 4.4 3.6 8 8 8h20c15.5 0 28-12.5 28-28S47.5 4 32 4z" fill="#294172"/><path d="M40.5 14.5c-5.8 0-10.5 4.7-10.5 10.5v5.5h-5.5c-5.8 0-10.5 4.7-10.5 10.5S18.7 51.5 24.5 51.5 35 46.8 35 41v-5.5h5.5c5.8 0 10.5-4.7 10.5-10.5s-4.7-10.5-10.5-10.5zm0 16H35V25c0-3 2.5-5.5 5.5-5.5S46 22 46 25s-2.5 5.5-5.5 5.5zM24.5 46.5c-3 0-5.5-2.5-5.5-5.5s2.5-5.5 5.5-5.5H30V41c0 3-2.5 5.5-5.5 5.5z" fill="#51a2da"/><path d="M40.5 14.5c-5.8 0-10.5 4.7-10.5 10.5v16c0 3-2.5 5.5-5.5 5.5-2.4 0-4.4-1.5-5.2-3.6h-5.3c.9 5 5.3 8.6 10.5 8.6 5.8 0 10.5-4.7 10.5-10.5v-5.5h5.5v-5H35V25c0-3 2.5-5.5 5.5-5.5 2.4 0 4.4 1.5 5.2 3.6h5.2c-.9-5-5.2-8.6-10.4-8.6z" fill="#ffffff"/></svg>',
    pop: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#48b9c7"/><path d="M19.5 44.5L23.5 17.5h9.2c5.4 0 8.5 3 8 7.8-.5 4.9-4.2 8-9.8 8h-4.4l-1.7 11.2h-5.3zm7.8-15.6h3.5c2.7 0 4.4-1.3 4.6-3.5.2-2.1-1.1-3.3-3.7-3.3h-3.4l-1 6.8z" fill="#ffffff"/><path d="M45.5 17.5l-3.8 18.2h-4.4l3.8-18.2h4.4z" fill="#ffffff"/><circle cx="38.5" cy="41.2" r="2.9" fill="#ffffff"/><rect x="17" y="47.5" width="30" height="3.6" rx="1.8" fill="#ffffff"/></svg>',
    debian: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#ffffff"/><path d="M36.5 52.5C22.5 51.2 13 40.5 13.5 27.5 14 15.8 23.2 8.5 34.8 9.2c9.5.6 16.2 7.5 15.8 16.2-.4 7.8-6.4 13.4-13.8 13-6.2-.3-10.6-4.8-10.2-10.5.3-4.6 3.8-7.8 8.2-7.5 3.3.2 5.6 2.5 5.4 5.4-.2 2.2-1.8 3.6-3.9 3.5-1.5-.1-2.5-1.1-2.4-2.5" fill="none" stroke="#a80030" stroke-width="4.4" stroke-linecap="round"/></svg>',
    zorin: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#ffffff"/><polygon points="18,17 46,17 50,23 14,23" fill="#15a6f0"/><polygon points="14,41 50,41 46,47 18,47" fill="#15a6f0"/><polygon points="12,26 24,26 12,38" fill="#15a6f0"/><polygon points="52,26 52,38 40,38" fill="#15a6f0"/><polygon points="40,26 52,26 24,38 12,38" fill="#15a6f0"/></svg>',
    bash: '<svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="18" rx="3" fill="#293138"/><path fill="none" stroke="#4EAA25" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M6.5 9l4 3-4 3M12 15h5.5"/></svg>',
    nginx: '<svg viewBox="0 0 24 24"><polygon fill="#009639" points="12,1.5 21,6.7 21,17.3 12,22.5 3,17.3 3,6.7"/><path fill="#fff" d="M8.2 16.5V7.5h1.9l4 5.7V7.5h1.8v9h-1.9l-4-5.7v5.7z"/></svg>',
    proxmox: '<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="4" fill="#2B2F36"/><path fill="none" stroke="#E57000" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M6.5 7.5L10.5 12l-4 4.5M17.5 7.5L13.5 12l4 4.5"/></svg>',
    zabbix: '<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="3" fill="#D40000"/><path fill="#fff" d="M7 7h10v2l-6.8 6H17v2H7v-2l6.8-6H7z"/></svg>',
    ts: '<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="3" fill="#3178C6"/><text x="12" y="16.5" fill="#fff" font-size="10.5" font-weight="800" font-family="sans-serif" text-anchor="middle">TS</text></svg>',
    python: '<svg viewBox="0 0 24 24"><path fill="#3776AB" d="M11.9 2C7.8 2 8.1 3.8 8.1 3.8v2h4v.7H6.5S4 6.2 4 10.2s2.2 3.9 2.2 3.9h1.3v-1.9s-.1-2.2 2.2-2.2h3.8s2.1 0 2.1-2V4.3S15.9 2 11.9 2zm-2 1.4a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6z"/><path fill="#FFD43B" d="M12.1 22c4.1 0 3.8-1.8 3.8-1.8v-2h-4v-.7h5.6s2.5.3 2.5-3.7-2.2-3.9-2.2-3.9h-1.3v1.9s.1 2.2-2.2 2.2h-3.8s-2.1 0-2.1 2v3.7s-.3 2.3 3.7 2.3zm2-1.4a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6z"/></svg>',
    bios: '<svg viewBox="0 0 32 32"><rect x="2" y="4" width="28" height="24" rx="3.5" fill="#1D4ED8"/><rect x="4.5" y="9" width="23" height="16.5" rx="1.5" fill="#E2E8F0"/><rect x="4.5" y="5.5" width="7.5" height="3.5" rx=".8" fill="#93C5FD"/><rect x="6" y="11" width="20" height="3.5" rx="1" fill="#FACC15"/><rect x="6.5" y="16.5" width="11" height="2" rx="1" fill="#334155"/><rect x="19.5" y="16.5" width="6" height="2" rx="1" fill="#2563EB"/><rect x="6.5" y="20.5" width="9" height="2" rx="1" fill="#334155"/><rect x="19.5" y="20.5" width="6" height="2" rx="1" fill="#2563EB"/></svg>',
    firewall: '<svg viewBox="0 0 32 32"><path fill="#EF4444" d="M16 2.5L4.5 7v8.2c0 6.8 4.8 12.6 11.5 14.3 6.7-1.7 11.5-7.5 11.5-14.3V7L16 2.5z"/><path fill="#B91C1C" d="M16 2.5v27c6.7-1.7 11.5-7.5 11.5-14.3V7L16 2.5z" opacity=".3"/><rect x="9" y="11" width="14" height="3.2" rx="1.2" fill="#fff"/><rect x="9" y="16.5" width="14" height="3.2" rx="1.2" fill="#fff"/></svg>',
    wifi: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13.5" fill="#E0F2FE"/><circle cx="16" cy="16" r="8.5" fill="none" stroke="#0284C7" stroke-width="2.6"/><circle cx="16" cy="16" r="3.4" fill="#0284C7"/></svg>',
    switchNet: '<svg viewBox="0 0 32 32"><rect x="2" y="9" width="28" height="14" rx="3" fill="#1E293B"/><rect x="5" y="13.5" width="3.4" height="5.5" rx=".8" fill="#38BDF8"/><rect x="10" y="13.5" width="3.4" height="5.5" rx=".8" fill="#22C55E"/><rect x="15" y="13.5" width="3.4" height="5.5" rx=".8" fill="#22C55E"/><rect x="20" y="13.5" width="3.4" height="5.5" rx=".8" fill="#F59E0B"/><circle cx="26.5" cy="16" r="1.6" fill="#22C55E"/></svg>',
    rack: '<svg viewBox="0 0 32 32"><rect x="5" y="2" width="22" height="28" rx="3" fill="#1E293B"/><rect x="7.5" y="5" width="17" height="5.5" rx="1.2" fill="#334155"/><circle cx="10.5" cy="7.7" r="1.3" fill="#22C55E"/><rect x="13.5" y="6.8" width="9" height="1.8" rx=".8" fill="#64748B"/><rect x="7.5" y="12.5" width="17" height="5.5" rx="1.2" fill="#334155"/><circle cx="10.5" cy="15.2" r="1.3" fill="#38BDF8"/><rect x="13.5" y="14.3" width="9" height="1.8" rx=".8" fill="#64748B"/><rect x="7.5" y="20" width="17" height="7" rx="1.2" fill="#0F172A"/><rect x="10" y="22" width="7" height="3" rx=".8" fill="#2563EB"/><circle cx="21.5" cy="23.5" r="1.4" fill="#F59E0B"/></svg>',
    ups: '<svg viewBox="0 0 32 32"><rect x="6" y="2.5" width="20" height="27" rx="3.5" fill="#1E293B"/><rect x="9.5" y="6" width="13" height="6.5" rx="1.5" fill="#0284C7"/><polygon fill="#FACC15" points="17.5,15 11.5,21.5 15.5,21.5 14.5,27 20.5,20 16.5,20"/></svg>',
    rj45: '<svg viewBox="0 0 32 32"><rect x="12.5" y="21" width="7" height="9" rx="2" fill="#2563EB"/><path fill="#1D4ED8" d="M10 18.5h12l-1.5 5h-9z"/><path fill="#BAE6FD" d="M7.5 3h17v4.5H26v10.5a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 6 18V7.5h1.5z"/><rect x="9" y="4.5" width="2.2" height="6.5" rx=".6" fill="#EAB308"/><rect x="12.5" y="4.5" width="2.2" height="6.5" rx=".6" fill="#EAB308"/><rect x="16" y="4.5" width="2.2" height="6.5" rx=".6" fill="#EAB308"/><rect x="19.5" y="4.5" width="2.2" height="6.5" rx=".6" fill="#EAB308"/><rect x="9.5" y="14" width="13" height="3.5" rx="1.2" fill="#2563EB"/></svg>',
    fibra: '<svg viewBox="0 0 32 32"><path fill="none" stroke="#EAB308" stroke-width="4" stroke-linecap="round" d="M4 21c5.5 0 6.5-10 12-10s6.5 10 12 10"/><rect x="2" y="17.5" width="6" height="7" rx="1.5" fill="#16A34A"/><rect x="24" y="17.5" width="6" height="7" rx="1.5" fill="#2563EB"/></svg>',
    cpu: '<svg viewBox="0 0 32 32"><path stroke="#D97706" stroke-width="2.2" stroke-linecap="round" d="M11 2v4M16 2v4M21 2v4M11 26v4M16 26v4M21 26v4M2 11h4M2 16h4M2 21h4M26 11h4M26 16h4M26 21h4"/><rect x="6" y="6" width="20" height="20" rx="3.5" fill="#0F766E"/><rect x="10.5" y="10.5" width="11" height="11" rx="2" fill="#5EEAD4"/></svg>',
    multimetro: '<svg viewBox="0 0 32 32"><rect x="6" y="2" width="20" height="28" rx="4" fill="#F59E0B"/><rect x="9" y="5" width="14" height="6.5" rx="1.5" fill="#D1FAE5"/><circle cx="16" cy="18.5" r="4.8" fill="#1E293B"/><path stroke="#F8FAFC" stroke-width="2" stroke-linecap="round" d="M16 18.5l2.8-2.4"/><circle cx="11.5" cy="26.5" r="1.7" fill="#DC2626"/><circle cx="20.5" cy="26.5" r="1.7" fill="#1E293B"/></svg>',
    webGlobe: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#2563EB"/><ellipse cx="16" cy="16" rx="6" ry="13" fill="none" stroke="#DBEAFE" stroke-width="1.8"/><path fill="none" stroke="#DBEAFE" stroke-width="1.8" d="M3.5 12h25M3.5 20h25"/></svg>',
    http: '<svg viewBox="0 0 32 32"><rect x="2" y="5" width="28" height="22" rx="4" fill="#4F46E5"/><text x="16" y="19.5" fill="#fff" font-size="9.5" font-weight="800" font-family="monospace" text-anchor="middle">HTTP</text></svg>',
    json: '<svg viewBox="0 0 32 32"><rect x="2" y="4" width="28" height="24" rx="4" fill="#0F766E"/><text x="16" y="20.5" fill="#fff" font-size="14" font-weight="800" font-family="monospace" text-anchor="middle">{ }</text></svg>',
    jwt: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13.5" fill="#1E1B2E"/><path stroke="#D63AFF" stroke-width="2.6" stroke-linecap="round" d="M16 6.5v19"/><path stroke="#00F2E6" stroke-width="2.6" stroke-linecap="round" d="M7.8 11.2l16.4 9.6"/><path stroke="#FB015B" stroke-width="2.6" stroke-linecap="round" d="M24.2 11.2L7.8 20.8"/></svg>',
    devtools: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#4285F4"/><circle cx="16" cy="16" r="5.5" fill="#fff"/><path fill="#EA4335" d="M16 3a13 13 0 0 1 11.2 6.5H16z"/><path fill="#FBBC05" d="M27.2 9.5A13 13 0 0 1 16 29l5.5-9.5z"/><path fill="#34A853" d="M16 29A13 13 0 0 1 4.8 9.5l5.7 9.8z"/></svg>',
    glpi: '<svg viewBox="0 0 32 32"><rect x="2" y="4" width="28" height="24" rx="5" fill="#2563EB"/><text x="16" y="20" fill="#fff" font-size="10.5" font-weight="800" font-family="sans-serif" text-anchor="middle">GLPI</text></svg>',
    uml: '<svg viewBox="0 0 32 32"><path fill="none" stroke="#64748B" stroke-width="2.2" stroke-linecap="round" d="M10 14v9.5h7"/><rect x="3" y="3" width="14.5" height="10.5" rx="2.5" fill="#4F46E5"/><rect x="5.5" y="7.5" width="9.5" height="1.8" rx=".9" fill="#C7D2FE"/><rect x="16.5" y="18.5" width="12.5" height="10.5" rx="2.5" fill="#0D9488"/><rect x="19" y="23" width="7.5" height="1.8" rx=".9" fill="#99F6E4"/><polygon fill="#4F46E5" points="10,13.5 7,17.5 13,17.5"/></svg>',
    desktopPc: '<svg viewBox="0 0 32 32"><rect x="2" y="6" width="18" height="13.5" rx="2.5" fill="#334155"/><rect x="4" y="8" width="14" height="9.5" rx="1" fill="#38BDF8"/><rect x="9.2" y="19.5" width="3.6" height="4" fill="#64748B"/><rect x="6" y="23.5" width="10" height="2.4" rx="1.2" fill="#334155"/><rect x="22" y="5" width="8.5" height="21" rx="2" fill="#1E293B"/><rect x="24" y="8" width="4.5" height="1.8" rx=".9" fill="#64748B"/><rect x="24" y="11.5" width="4.5" height="1.5" rx=".7" fill="#475569"/><circle cx="26.2" cy="22" r="1.5" fill="#22C55E"/></svg>',
    notebookPc: '<svg viewBox="0 0 32 32"><rect x="5" y="5.5" width="22" height="14.5" rx="2.5" fill="#334155"/><rect x="7.2" y="7.5" width="17.6" height="10.5" rx="1.2" fill="#38BDF8"/><rect x="9.5" y="10.5" width="8" height="1.8" rx=".9" fill="#E0F2FE"/><rect x="9.5" y="13.8" width="12" height="1.8" rx=".9" fill="#BAE6FD"/><path fill="#64748B" d="M2 21.5h28a1 1 0 0 1 .9 1.4l-1.4 3.1a1.5 1.5 0 0 1-1.4.9H3.9a1.5 1.5 0 0 1-1.4-.9l-1.4-3.1A1 1 0 0 1 2 21.5z"/><rect x="12.5" y="23.2" width="7" height="1.6" rx=".8" fill="#CBD5E1"/></svg>',
    impressora: '<svg viewBox="0 0 32 32"><rect x="8" y="3" width="16" height="6" rx="1.5" fill="#CBD5E1"/><rect x="3" y="9" width="26" height="12" rx="3" fill="#334155"/><rect x="8" y="17" width="16" height="11" rx="1.8" fill="#F8FAFC"/><circle cx="24" cy="13" r="1.6" fill="#22C55E"/><rect x="11" y="20.5" width="10" height="1.8" rx=".9" fill="#94A3B8"/><rect x="11" y="24" width="7" height="1.8" rx=".9" fill="#94A3B8"/></svg>',
    nuvem: '<svg viewBox="0 0 32 32"><path fill="#0EA5E9" d="M9 24.5h14.5a5.8 5.8 0 0 0 1-11.5A7.8 7.8 0 0 0 9.4 10.5 5.4 5.4 0 0 0 9 24.5z"/></svg>',
    pooCubos: '<svg viewBox="0 0 32 32"><polygon fill="#6366F1" points="16,3 27.5,9.5 16,16 4.5,9.5"/><polygon fill="#0D9488" points="4.5,9.5 16,16 16,29 4.5,22.5"/><polygon fill="#F59E0B" points="27.5,9.5 16,16 16,29 27.5,22.5"/></svg>',
    escudoSeg: '<svg viewBox="0 0 32 32"><path fill="#EF4444" d="M16 2.5L4.5 7v8.2c0 6.8 4.8 12.6 11.5 14.3 6.7-1.7 11.5-7.5 11.5-14.3V7L16 2.5z"/><path fill="#B91C1C" d="M16 2.5v27c6.7-1.7 11.5-7.5 11.5-14.3V7L16 2.5z" opacity=".28"/><rect x="11.5" y="14.5" width="9" height="7.5" rx="1.8" fill="#fff"/><path fill="none" stroke="#fff" stroke-width="2.2" d="M13.5 14.5v-2.4a2.5 2.5 0 0 1 5 0v2.4"/></svg>',
    tuxTerminal: '<img src="./ico-linux-terminal.jpg" alt="" loading="lazy" />',
    crachaEmpresa: '<img src="./ico-empresa-cracha.jpg" alt="" loading="lazy" />',
    icoSistema: '<img src="./ico-hardware-bios.jpg" alt="" loading="lazy" />',
    icoPcMesa: '<img src="./ico-pc-mesa.jpg" alt="" loading="lazy" />',
    icoNotebooks: '<img src="./ico-notebooks.jpg" alt="" loading="lazy" />',
    icoRedes: '<img src="./ico-redes-rj45.jpg" alt="" loading="lazy" />',
    icoInfra: '<img src="./ico-infra-rack.jpg" alt="" loading="lazy" />',
    icoSeguranca: '<img src="./ico-seguranca.jpg" alt="" loading="lazy" />',
    icoWeb: '<img src="./ico-web-http.jpg" alt="" loading="lazy" />',
    icoDados: '<img src="./ico-banco-dados.jpg" alt="" loading="lazy" />',
    icoUml: '<img src="./ico-uml-projetos.jpg" alt="" loading="lazy" />',
    icoPoo: '<img src="./ico-poo-objetos.jpg" alt="" loading="lazy" />',
    icoEletronica: '<img src="./ico-eletronica-multimetro.jpg" alt="" loading="lazy" />',
    cadeado: '<svg viewBox="0 0 32 32"><rect x="6" y="14" width="20" height="14" rx="3.5" fill="#0D9488"/><path fill="none" stroke="#334155" stroke-width="2.8" d="M10.5 14v-4.2a5.5 5.5 0 0 1 11 0V14"/><circle cx="16" cy="21" r="2.2" fill="#fff"/></svg>',
  };
  const CARD_ICON_TRILHA = {
    sistema: 'icoSistema',
    manutencao: 'icoPcMesa',
    notebooks: 'icoNotebooks',
    rede: 'icoRedes',
    infra: 'icoInfra',
    comandos: 'tuxTerminal',
    rotina: 'crachaEmpresa',
    seguranca: 'icoSeguranca',
    git: 'github',
    web: 'icoWeb',
    dados: 'icoDados',
    uml: 'icoUml',
    poo: 'icoPoo',
    cloud: 'docker',
    ad: 'windows',
    servidores: 'proxmox',
    eletronica: 'icoEletronica',
  };
  const STACK_TRILHA = {
    sistema: [['cpu', 'Montagem & BIOS'], ['desktopPc', 'PCs de Mesa'], ['notebookPc', 'Notebooks'], ['windows', 'Formatação']],
    manutencao: [['desktopPc', 'PC de Mesa'], ['ups', 'Fonte ATX 24p'], ['multimetro', 'Bancada 3D']],
    notebooks: [['notebookPc', 'Notebooks'], ['multimetro', 'DC Jack 3D'], ['bios', 'Tela & Boot']],
    rede: [['rj45', 'Cabo T568A'], ['switchNet', 'Switch & MAC'], ['fibra', 'Fibra SC/LC'], ['http', 'IP / CIDR / DNS']],
    infra: [['rack', 'Rack 19" 3D'], ['firewall', 'Firewall & NAT'], ['wifi', 'Controladora Wi-Fi'], ['ups', 'Nobreak 10 kVA']],
    comandos: [['mint', 'Linux Mint'], ['ubuntu', 'Ubuntu'], ['fedora', 'Fedora'], ['bash', 'Bash & Pipes'], ['powershell', 'PowerShell'], ['windows', 'CMD']],
    rotina: [['glpi', 'GLPI'], ['impressora', 'Impressoras IP'], ['windows', 'Acesso Remoto']],
    seguranca: [['escudoSeg', 'Phishing & Ransomware'], ['cadeado', '2FA & BitLocker'], ['wifi', 'VPN']],
    git: [['git', 'Git'], ['github', 'GitHub'], ['bash', 'Branches & Conflitos']],
    web: [['http', 'HTTP & REST'], ['json', 'JSON'], ['jwt', 'Cookies & JWT'], ['devtools', 'DevTools (F12)']],
    dados: [['postgres', 'PostgreSQL'], ['json', 'SQL, JOINs & CTEs'], ['uml', 'Modelagem PK/FK']],
    uml: [['uml', 'UML 2.5'], ['postgres', 'Modelo -> SQL']],
    poo: [['pooCubos', 'Classes & Herança'], ['uml', 'Interfaces & SOLID'], ['json', 'Testes & Mocks']],
    cloud: [['docker', 'Docker'], ['nuvem', 'Cloud IaaS/PaaS'], ['postgres', 'Docker Compose'], ['bash', 'Volumes & .env']],
    ad: [['windows', 'Windows Server'], ['cadeado', 'ADUC & OUs'], ['firewall', 'GPOs']],
    servidores: [['proxmox', 'Proxmox & VMs'], ['bash', 'SSH & scp'], ['zabbix', 'Zabbix & Logs']],
    eletronica: [['multimetro', 'Multímetro 3D'], ['ups', 'Lei de Ohm']],
  };
  // Somente trilhas com logos reais de ferramentas/distros mostram fileira de badges no card (sem repetir o ícone principal)
  const CARD_LOGOS_REAIS = {
    comandos: ['mint', 'ubuntu', 'fedora', 'powershell'],
    git: ['git', 'bash'],
    web: ['json', 'jwt', 'devtools'],
    dados: ['json', 'uml'],
    cloud: ['nuvem', 'bash'],
    servidores: ['zabbix', 'bash'],
    rotina: ['glpi', 'impressora', 'windows'],
    infra: ['firewall', 'wifi', 'ups'],
    rede: ['switchNet', 'fibra'],
  };
  const filtroAtivo = $('#trilhas-filtros [aria-pressed="true"]')?.dataset.trilhaFiltro || 'todas';
  const renderCardTrilha = t => {
    const r = resumoTrilha(t);
    const ehComeco = t.id === 'sistema';
    const mainKey = CARD_ICON_TRILHA[t.id];
    const mainIco = mainKey ? (ICONS_STACK[mainKey] || '') : '';
    const extras = (CARD_LOGOS_REAIS[t.id] || []).map(k => {
      const pair = (STACK_TRILHA[t.id] || []).find(([sk]) => sk === k);
      const nome = pair ? pair[1] : k;
      return `<span class="tc-mini-ico" title="${esc(nome)}">${ICONS_STACK[k] || ''}</span>`;
    }).join('');
    return `<a class="trilha-card${ehComeco ? ' destaque-comeco' : ''}" data-trilha-grupo="${t.grupo}" href="#${t.rota}">
      <div class="tc-topo">
        ${mainIco ? `<span class="tc-ico" aria-hidden="true">${mainIco}</span>` : ''}
        <span class="tc-tag${ehComeco ? ' inicio' : ''}">${esc(t.tag)}</span>
        <span class="tc-nivel-txt">${esc(t.nivel)}</span>
      </div>
      <h3>${esc(t.titulo)}</h3>
      <p>${esc(t.resumo)}</p>
      ${extras ? `<div class="tc-stack" aria-hidden="true">${extras}</div>` : ''}
      <div class="tc-barra" aria-hidden="true"><i style="width:${r.pct}%"></i></div>
      <div class="tc-rod"><span>${r.total} ${r.total === 1 ? 'aula' : 'aulas'}${r.feitas ? ` · ${r.feitas} ${r.feitas === 1 ? 'concluída' : 'concluídas'}` : ''}</span><b>Abrir trilha →</b></div>
    </a>`;
  };
  const trilhasPrincipais = TRILHAS.filter(t => t.grupo !== 'extra');
  const trilhasExtras = TRILHAS.filter(t => t.grupo === 'extra');
  const filtroHome = $('#inicio-trilhas-filtros [aria-pressed="true"]')?.dataset.trilhaFiltroHome || 'todas';
  const FAIXAS_HOME = [
    { grupo: 'hardware', titulo: 'Hardware, PCs e Sistemas', desc: 'Montagem, BIOS, formatação e diagnóstico de PCs e notebooks.' },
    { grupo: 'redes', titulo: 'Redes, Infraestrutura e Servidores', desc: 'Cabeamento, IP/CIDR, firewall, Wi-Fi, Active Directory, servidores e rotina corporativa.' },
    { grupo: 'dev', titulo: 'Terminal, Git e Segurança', desc: 'Prompt, Linux, versionamento com Git/GitHub e segurança no dia a dia.' },
    { grupo: 'dados', titulo: 'Web, Dados, POO e Cloud', desc: 'HTTP/APIs, bancos de dados SQL/NoSQL, UML, orientação a objetos e Docker/Nuvem.' },
  ];
  $$('[data-trilhas-home]').forEach(el => {
    if (filtroHome === 'todas') {
      el.innerHTML = FAIXAS_HOME.map(f => {
        const itens = trilhasPrincipais.filter(t => t.grupo === f.grupo);
        if (!itens.length) return '';
        return `<div class="trilhas-faixa">
          <div class="trilhas-faixa-cab">
            <div><h3>${esc(f.titulo)}</h3><p>${esc(f.desc)}</p></div>
            <span class="tf-qtd">${itens.length} ${itens.length === 1 ? 'trilha' : 'trilhas'}</span>
          </div>
          <div class="trilhas-grade">${itens.map(renderCardTrilha).join('')}</div>
        </div>`;
      }).join('');
    } else {
      const filtradas = trilhasPrincipais.filter(t => t.grupo === filtroHome);
      el.innerHTML = `<div class="trilhas-grade">${filtradas.map(renderCardTrilha).join('')}</div>`;
    }
  });
  const inicioExtrasSec = $('#inicio-extras-sec');
  if (inicioExtrasSec) inicioExtrasSec.hidden = filtroHome !== 'todas';
  $$('[data-trilhas]').forEach(el => {
    const lista = el.id === 'grade-trilhas' && filtroAtivo !== 'todas'
      ? trilhasPrincipais.filter(t => t.grupo === filtroAtivo)
      : trilhasPrincipais;
    el.innerHTML = lista.map(renderCardTrilha).join('');
  });
  $$('[data-trilhas-extras]').forEach(el => {
    el.innerHTML = trilhasExtras.map(renderCardTrilha).join('');
  });
  const extrasSec = $('#trilhas-extras-sec');
  if (extrasSec) extrasSec.hidden = filtroAtivo !== 'todas';
  for (const t of TRILHAS) {
    const prog = $(`[data-prog="${t.id}"]`); if (!prog) continue;
    const r = resumoTrilha(t);
    const aulasTrilha = t.listas.flatMap(id => MODULOS[id]).filter(([rota, , , , breve]) => rota && !breve);
    const prox = aulasTrilha.find(([rota]) => !lidas.has(rota)) || aulasTrilha[0];
    const cta = prox ? `<a class="bt peq tp-cta" href="#${esc(prox[0])}">${r.feitas === 0 ? 'Começar trilha →' : r.feitas < r.total ? 'Continuar trilha →' : 'Revisar trilha →'}</a>` : '';
    prog.innerHTML = `<span>${r.feitas} de ${r.total} aulas concluídas</span><div class="tp-bar" aria-hidden="true"><i style="width:${r.pct}%"></i></div><span>${r.pct}%</span>${cta}`;
    // Logos reais das ferramentas/tecnologias integrados ao cabeçalho da trilha (sem caixa pesada)
    const sec = prog.closest('section.trilha-pag');
    const stack = STACK_TRILHA[t.id];
    const lead = $('.lead', sec);
    if (sec && stack && lead && !$('[data-trilha-stack]', sec)) {
      const bar = document.createElement('div');
      bar.className = 'trilha-logos';
      bar.dataset.trilhaStack = t.id;
      bar.setAttribute('aria-label', 'Ferramentas e tecnologias desta trilha');
      bar.innerHTML = stack.map(([ico, nome]) => `<span class="tl-item"><i class="tl-svg" aria-hidden="true">${ICONS_STACK[ico] || ICONS_STACK.cpu}</i><span>${esc(nome)}</span></span>`).join('');
      lead.insertAdjacentElement('afterend', bar);
    }
  }
  // Preenche icones inline de ferramentas/distros dentro das aulas (<i data-ico="mint"></i>)
  $$('i[data-ico]').forEach(el => {
    if (el.dataset.icoOk) return;
    const svg = ICONS_STACK[el.dataset.ico];
    if (!svg) return;
    el.classList.add('ico-inline');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = svg;
    el.dataset.icoOk = '1';
  });
  const todasRotas = Object.values(MODULOS).flat().filter(([r, , , , breve]) => r && !breve);
  const totalAulas = todasRotas.length;
  const feitasAulas = todasRotas.filter(([r]) => lidas.has(r)).length;
  const pctAulas = totalAulas ? Math.round((feitasAulas / totalAulas) * 100) : 0;
  const progGlobal = $('#progresso-global');
  if (progGlobal) {
    const totalGlpi = CASOS.length;
    const resolvidosGlpi = contarGlpiResolvidos();
    const pctGlpi = totalGlpi ? Math.round((resolvidosGlpi / totalGlpi) * 100) : 0;
    progGlobal.innerHTML = `<div class="prog-global" aria-label="Seu progresso geral">
      <div class="pg-item">
        <div class="pg-topo"><strong>Aulas concluídas</strong><span>${feitasAulas} de ${totalAulas} (${pctAulas}%)</span></div>
        <div class="pg-barra" aria-hidden="true"><i style="width:${pctAulas}%"></i></div>
      </div>
      <div class="pg-item">
        <div class="pg-topo"><strong>Chamados GLPI resolvidos</strong><span>${resolvidosGlpi} de ${totalGlpi}</span></div>
        <div class="pg-barra" aria-hidden="true"><i style="width:${pctGlpi}%"></i></div>
        <div class="pg-links">
          <a class="pg-link" href="#pratica">Ir para Prática →</a>
          <button type="button" class="pg-sync-btn" data-sync-toggle>Exportar / importar progresso</button>
        </div>
      </div>
    </div>
    <div class="pg-sync-box" data-sync-box hidden>
      <p class="pg-sync-desc">Sem login: copie seu código para continuar em outro computador, ou cole um código salvo abaixo.</p>
      <div class="pg-sync-acoes">
        <button type="button" class="bt claro peq" data-sync-copiar>Copiar meu código</button>
        <input type="text" class="pg-sync-input" data-sync-input placeholder="Cole o código de progresso aqui..." aria-label="Código de progresso para importar">
        <button type="button" class="bt peq" data-sync-importar>Importar</button>
      </div>
      <p class="pg-sync-msg" data-sync-msg aria-live="polite"></p>
    </div>`;
  }
  const caminhoHost = $('#caminho-sugerido-host');
  if (caminhoHost) {
    let perfil = null;
    try { perfil = JSON.parse(localStorage.getItem('bancada-perfil-aluno-v1') || 'null'); } catch { perfil = null; }
    const ROTAS_PERFIL = {
      'Hardware e BIOS': ['sistema', 'manutencao', 'notebooks', 'eletronica'],
      'Redes e Infra': ['rede', 'comandos', 'infra', 'ad'],
      'Linux e Terminal': ['comandos', 'rede', 'git', 'ad'],
      'Active Directory': ['rede', 'comandos', 'ad', 'seguranca'],
      'Rotina e Chamados': ['sistema', 'rotina', 'rede', 'seguranca'],
      'Segurança': ['rede', 'seguranca', 'comandos', 'web'],
      'Git e GitHub': ['comandos', 'git', 'web', 'dados'],
      'Web, HTTP e Bancos de Dados': ['rede', 'git', 'web', 'dados'],
    };
    if (perfil && perfil.foco && ROTAS_PERFIL[perfil.foco]) {
      const ids = perfil.nivel === 'Começando do zero' && !ROTAS_PERFIL[perfil.foco].includes('sistema')
        ? ['sistema', ...ROTAS_PERFIL[perfil.foco].slice(0, 3)]
        : ROTAS_PERFIL[perfil.foco];
      const itens = ids.map(id => TRILHAS.find(t => t.id === id)).filter(Boolean);
      caminhoHost.hidden = false;
      caminhoHost.innerHTML = `<div class="caminho-sug">
        <div class="cs-topo">
          <span class="cs-badge">Seu caminho sugerido</span>
          <span class="cs-meta">Baseado no seu foco em <strong>${esc(perfil.foco)}</strong>${perfil.nivel ? ` (${esc(perfil.nivel)})` : ''}</span>
        </div>
        <ol class="cs-passos">${itens.map((t, idx) => {
          const r = resumoTrilha(t);
          return `<li><a href="#${esc(t.rota)}"><span class="cs-n">${idx + 1}</span><span class="cs-t">${esc(t.titulo)}</span><span class="cs-p">${r.pct}%</span></a></li>`;
        }).join('')}</ol>
      </div>`;
    } else {
      caminhoHost.hidden = true;
      caminhoHost.innerHTML = '';
    }
  }
  const ult = ultimaAula && todasRotas.find(([r]) => r === ultimaAula);
  $$('[data-continuar]').forEach(el => {
    if (!ult) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = `<div class="continuar-card">
      <div class="continuar-info">
        <span class="continuar-tag">Continuar de onde parei</span>
        <span class="continuar-tit">${esc(ult[1])}</span>
        <span class="continuar-prog">${feitasAulas} de ${totalAulas} aulas concluídas no site (${pctAulas}%)</span>
      </div>
      <div class="continuar-acoes">
        <a class="bt" href="#${esc(ult[0])}">Voltar para a aula →</a>
      </div>
    </div>`;
  });
}
function atualizarProgresso() {
  desenharLista();
}
function atualizarBotoesConcluir(alvoRota) {
  const sel = alvoRota ? `[data-concluir="${alvoRota}"]` : '[data-concluir]';
  $$(sel).forEach(btn => {
    const feita = lidas.has(btn.dataset.concluir);
    btn.setAttribute('aria-pressed', String(feita));
    btn.classList.toggle('concluida', feita);
    btn.innerHTML = feita
      ? '<span class="bc-ico" aria-hidden="true">✓</span><span>Aula concluída</span>'
      : '<span class="bc-ico" aria-hidden="true">✓</span><span>Marcar aula como concluída</span>';
  });
}
function alternarConcluida(rotaAula) {
  let marcouAgora = false;
  if (lidas.has(rotaAula)) {
    lidas.delete(rotaAula);
  } else {
    lidas.add(rotaAula);
    marcouAgora = true;
  }
  salvarLidas();
  atualizarBotoesConcluir(rotaAula);
  atualizarProgresso();
  if (marcouAgora) { notificarAulaConcluida(lidas.size); evento('Aula concluída', { aula: rotaAula }); }
}
function montarBotoesConcluir() {
  for (const rotaAula of Object.keys(ROTAS_MOD)) {
    const sec = $(`[data-rota="${rotaAula}"]`);
    if (!sec || $('[data-concluir]', sec)) continue;
    const bloco = document.createElement('div');
    bloco.className = 'concluir-bloco';
    bloco.innerHTML = `<button type="button" class="bt-concluir" data-concluir="${esc(rotaAula)}" aria-pressed="false"></button>`;
    const rodape = $('.rodape-aula', sec);
    if (rodape) rodape.insertAdjacentElement('beforebegin', bloco);
    else (sec.querySelector('.txt:last-of-type') || sec).appendChild(bloco);
    $('[data-concluir]', bloco).addEventListener('click', () => alternarConcluida(rotaAula));
  }
  atualizarBotoesConcluir();
}

// ---------- painéis de dados (bays) ----------
function bay(n, titulo, pill, corpo, nivelPill = '') {
  return `<section class="bay"><div class="bh"><span>${String(n).padStart(2, '0')} · ${titulo}</span>${pill ? `<span class="pill ${nivelPill}">${pill}</span>` : ''}</div>${corpo}</section>`;
}
const grande = (v, un) => `<div class="grande">${v}<small>${un}</small></div>`;
const numUn = txt => { const m = String(txt).match(/^(-?[\d,]+|--)\s*(.*)$/); return m ? [m[1], m[2]] : [txt, '']; };
const dl = pares => `<dl>${pares.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
function passos(lista, feitos) {
  const total = lista.filter(([k]) => feitos.has(k)).length;
  return bay(4, 'Passos', `${total}/${lista.length}`, `<ul class="passos">${lista.map(([k, t]) => `<li class="${feitos.has(k) ? 'feito' : ''}">${t}</li>`).join('')}</ul>`, total === lista.length ? '' : 'off');
}
const corLed = { '#d8342a': 'vermelho', '#f0b323': 'amarelo', '#2f9a4e': 'verde', '#2a59c9': 'azul', '#e9eef7': 'branco' };

function status(host, txt, nivel = 'ok') { const el = $('.status', host.closest('.lab')); if (el) { el.textContent = txt; el.className = 'status ' + nivel; el.hidden = !txt; } }

// ---------- bancadas: cada uma cria a cena 3D quando a aula abre ----------
const bancadas = {};
const ativas = new Map();
let carregar3d = null;
const modulo3d = () => (carregar3d ||= Promise.all([import('./three/cena.js'), import('./three/cenas.js'), import('./three/cenasNote.js')]).then(([c, s, n]) => ({ Cena: c.Cena, ...s, ...n })));

function registrar(id, montar) {
  const b = { id, montar, cena: null, estado: null };
  bancadas[id] = b;
  b.atualizar = estado => { b.estado = estado; if (b.cena && b.cenas && typeof montar === 'string') b.cena.definir(b.cenas[montar](estado)); };
  return b;
}
async function ligar(id) {
  const b = bancadas[id]; if (!b || b.cena) return;
  const host = $(`[data-cena="${id}"]`);
  host.innerHTML = '<span class="carregando">carregando a bancada…</span>';
  const m = await modulo3d();
  if (!host.isConnected || host.closest('[hidden]')) { host.replaceChildren(); return; }
  host.replaceChildren();
  b.cenas = m; b.cena = new m.Cena(host);
  ativas.set(id, b);
  if (typeof b.montar === 'function') { await b.montar(b.cena); return; }
  if (b.estado) b.cena.definir(m[b.montar](b.estado));
}
function desligarTudo() { for (const [, b] of ativas) { b.cena.destruir(); b.cena = null; b.aoDesligar?.(); } ativas.clear(); }
$$('[data-vista]').forEach(btn => btn.addEventListener('click', () => bancadas[btn.dataset.vista]?.cena?.resetar()));
$$('[data-pausa]').forEach(btn => btn.addEventListener('click', () => {
  const c = bancadas[btn.dataset.pausa]?.cena; if (!c) return;
  c.pausar(!c.pausado);
  btn.setAttribute('aria-label', c.pausado ? 'Continuar a corrente' : 'Pausar a corrente');
  btn.innerHTML = c.pausado ? '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5l9 5.5-9 5.5z" fill="currentColor"/></svg>' : '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 2h3v10H3zM8 2h3v10H8z" fill="currentColor"/></svg>';
}));
const alternar = (btn, sim, nao) => { const on = btn.getAttribute('aria-pressed') !== 'true'; btn.setAttribute('aria-pressed', on); btn.textContent = on ? sim : nao; return on; };

// ---------- destaque da página inicial ----------
{
  let home = null;
  const b = registrar('c-hero', async cena => {
    const { montarBancadaHome } = await import('./three/bancadaHome.js');
    home = montarBancadaHome(cena);
  });
  b.aoDesligar = () => { home?.destruir(); home = null; };
}

// ---------- Aula 1 ----------
{
  const v = $('#b1-v'), r = $('#b1-r'), solta = $('#b1-solta'), b = registrar('c1', 'cenaSimples');
  let solto = false; const feitos = new Set();
  const PASSOS = [['v', 'Mudar a tensão'], ['r', 'Mudar a resistência'], ['solta', 'Soltar um fio'], ['volta', 'Fechar o circuito de novo']];
  function atualizar() {
    const V = +v.value, R = +r.value, i = solto ? 0 : ohm({ v: V, r: R }).i;
    $('#b1-vl').textContent = fmt(V, 'V'); $('#b1-rl').textContent = fmt(R, 'Ω');
    const [ni, ui] = numUn(fmt(i, 'A'));
    $('[data-bays="1"]').innerHTML =
      bay(1, 'Energia', solto ? 'aberto' : 'ligada', grande(String(V).replace('.', ','), 'V') + '<div class="sub">tensão da fonte</div>', solto ? 'aviso' : '') +
      bay(2, 'Corrente', solto ? '0' : 'passando', grande(solto ? '0' : ni, solto ? 'mA' : ui) + `<div class="sub">I = V ÷ R = ${String(V).replace('.', ',')} ÷ ${R}</div>`, solto ? 'off' : '') +
      bay(3, 'Resistor', fmt(R, 'Ω'), grande(fmt(V * i, 'W').split(' ')[0], fmt(V * i, 'W').split(' ')[1] || 'W') + `<div class="sub">potência ${V * i > 0.25 ? 'acima de 1/4 W' : 'dentro de 1/4 W'}</div>`, V * i > 0.25 ? 'aviso' : '') +
      passos(PASSOS, feitos);
    status($('[data-cena="c1"]'), solto ? 'Circuito aberto' : 'Corrente ' + fmt(i, 'A'), solto ? 'aviso' : 'ok');
    b.atualizar({ v: V, r: R, solto });
  }
  solta.addEventListener('click', () => { solto = alternar(solta, 'Encaixar o fio de volta', 'Soltar o fio vermelho'); feitos.add(solto ? 'solta' : 'volta'); atualizar(); });
  v.addEventListener('input', () => { feitos.add('v'); atualizar(); });
  r.addEventListener('input', () => { feitos.add('r'); atualizar(); });
  atualizar();
}

// ---------- Aula 2 ----------
{
  let alvo = 'i', interagiu = false; const feitos = new Set();
  const nomes = { i: 'corrente', r: 'resistor', v: 'tensão' };
  const campos = { v: $('#b2-v'), r: $('#b2-r'), i: $('#b2-i') };
  const b = registrar('c2', 'cenaSimples');
  const PASSOS = [['i', 'Achar uma corrente'], ['r', 'Achar um resistor'], ['v', 'Achar uma tensão'], ['quente', 'Passar de 1/4 W']];
  function calc() {
    const V = parseFloat(campos.v.value), R = parseFloat(campos.r.value), I = parseFloat(campos.i.value) / 1000;
    let txt = '--', P = null, aviso = '', vC = null, rC = null, iC = null;
    if (alvo === 'i') {
      if (!(V >= 0) || !(R > 0)) aviso = 'Preencha a tensão e uma resistência maior que zero.';
      else { iC = ohm({ v: V, r: R }).i; txt = fmt(iC, 'A'); P = V * iC; vC = V; rC = R; }
    } else if (alvo === 'r') {
      if (!(V >= 0) || !(I > 0)) aviso = 'Preencha a tensão e uma corrente maior que zero.';
      else { rC = V / I; txt = fmt(rC, 'Ω'); P = V * I; vC = V; iC = I; }
    } else if (!(R > 0) || !(I >= 0)) aviso = 'Preencha uma resistência maior que zero e a corrente.';
    else { vC = R * I; txt = fmt(vC, 'V'); P = vC * I; rC = R; iC = I; }
    if (!aviso && interagiu) feitos.add(alvo);
    const quente = !aviso && P > 0.25;
    if (quente) { aviso = 'Passa de 0,25 W: um resistor comum de 1/4 W vai esquentar demais.'; if (interagiu) feitos.add('quente'); }
    const al = $('#b2-alerta'); al.textContent = aviso; al.className = 'alerta ' + (quente ? '' : 'aviso');
    const [n, u] = numUn(txt), [np, up] = numUn(fmt(P, 'W'));
    $('[data-bays="2"]').innerHTML =
      bay(1, 'Entrada', 'você digita', dl([['V', vC !== null && alvo !== 'v' ? fmt(vC, 'V') : alvo === 'v' ? '?' : '--'], ['R', rC !== null && alvo !== 'r' ? fmt(rC, 'Ω') : alvo === 'r' ? '?' : '--'], ['I', iC !== null && alvo !== 'i' ? fmt(iC, 'A') : alvo === 'i' ? '?' : '--']])) +
      bay(2, 'Resultado', nomes[alvo], grande(n, u) + `<div class="sub">${alvo === 'i' ? 'I = V ÷ R' : alvo === 'r' ? 'R = V ÷ I' : 'V = R × I'}</div>`, aviso && !quente ? 'aviso' : '') +
      bay(3, 'Potência', quente ? 'esquenta' : 'ok', grande(np, up) + '<div class="sub">P = V × I · limite 1/4 W</div>', quente ? 'perigo' : '') +
      passos(PASSOS, feitos);
    status($('[data-cena="c2"]'), aviso ? (quente ? 'Resistor esquentando' : 'Faltam valores') : 'Potência ' + fmt(P, 'W'), aviso ? (quente ? 'perigo' : 'aviso') : 'ok');
    if (vC !== null && rC > 0) b.atualizar({ v: Math.round(vC * 10) / 10, r: rC });
  }
  $$('[data-calc]').forEach(bt => bt.addEventListener('click', () => {
    alvo = bt.dataset.calc; interagiu = true;
    $$('[data-calc]').forEach(x => x.setAttribute('aria-pressed', x === bt));
    $$('[data-campo]').forEach(l => { l.hidden = l.dataset.campo === alvo; });
    calc();
  }));
  Object.values(campos).forEach(c => c.addEventListener('input', () => { interagiu = true; calc(); }));
  calc();
}

// ---------- Aula 3 ----------
{
  const f = $('#b3-f'), c = $('#b3-c'), i = $('#b3-i'), inv = $('#b3-inv'), semr = $('#b3-semr'), novo = $('#b3-novo');
  const b = registrar('c3', 'cenaLed');
  let invertido = false, semR = false, queimado = false; const feitos = new Set();
  const PASSOS = [['fonte', 'Trocar a fonte'], ['corrente', 'Mudar a corrente'], ['inv', 'Inverter o LED'], ['queima', 'Tirar o resistor'], ['novo', 'Pôr um LED novo']];
  function calc() {
    const [vfTxt, cor] = c.value.split('|'), vf = parseFloat(vfTxt), vfonte = +f.value, iMa = +i.value;
    $('#b3-il').textContent = iMa + ' mA';
    const res = resistorLed({ vf, vfonte, iMa });
    const e = proximoE12(res.r);
    if (semR && !invertido && vfonte > vf) { queimado = true; feitos.add('queima'); }
    const mA = !queimado && !invertido && !semR && e && vfonte > vf ? (vfonte - vf) / e * 1000 : 0;
    let aviso = '', st = 'LED aceso', nivel = 'ok';
    if (queimado) { aviso = 'Sem resistor nada limitou a corrente e o LED queimou. Ponha o resistor de volta e um LED novo.'; st = 'LED queimado'; nivel = 'perigo'; }
    else if (invertido) { aviso = 'O LED está ao contrário. Ele não conduz, então não acende e nada queima.'; st = 'LED invertido'; nivel = 'aviso'; }
    else if (!res.ok) { aviso = 'A fonte não tem tensão suficiente para este LED. Ele não acende.'; st = 'LED apagado'; nivel = 'aviso'; }
    else if (vfonte - vf < 1) aviso = 'Sobra pouca tensão para o resistor. Funciona, mas o brilho muda muito conforme a pilha gasta.';
    const al = $('#b3-alerta'); al.textContent = aviso; al.className = 'alerta ' + (nivel === 'perigo' ? '' : 'aviso');
    novo.hidden = !queimado;
    const pR = e && mA ? Math.pow(mA / 1000, 2) * e : 0;
    const [nr, ur] = numUn(fmt(res.r, 'Ω'));
    $('[data-bays="3"]').innerHTML =
      bay(1, 'Energia', f.options[f.selectedIndex].text.split(' (')[0], grande(String(vfonte), 'V') + `<div class="sub">sobra ${res.ok ? fmt(vfonte - vf, 'V') : '0 V'} para o resistor</div>`) +
      bay(2, 'LED', queimado ? 'queimado' : invertido ? 'invertido' : mA ? 'aceso' : 'apagado', `<div class="led"><i style="background:${queimado ? '#6b6560' : mA ? cor : '#e4ddcd'}"></i>LED ${corLed[cor] || ''}</div>${dl([['Vf', '≈ ' + String(vf).replace('.', ',') + ' V'], ['Corrente', fmt(mA / 1000, 'A')], ['Limite', '20 mA']])}`, nivel === 'ok' ? '' : nivel) +
      bay(3, 'Resistor', semR ? 'fio' : fmt(e, 'Ω'), grande(nr, ur) + `<div class="sub">calculado · use ${fmt(e, 'Ω')} · ${fmt(pR, 'W')}</div>`, semR ? 'perigo' : '') +
      passos(PASSOS, feitos);
    status($('[data-cena="c3"]'), st, nivel);
    b.atualizar({ v: vfonte, r: e || 0, vf, cor: parseInt(cor.slice(1), 16), invertido, semR, queimado });
  }
  inv.addEventListener('click', () => { invertido = alternar(inv, 'Desvirar o LED', 'Inverter o LED'); feitos.add('inv'); calc(); });
  semr.addEventListener('click', () => { semR = alternar(semr, 'Pôr o resistor de volta', 'Trocar o resistor por um fio'); calc(); });
  novo.addEventListener('click', () => {
    if (semR) { semR = false; semr.setAttribute('aria-pressed', 'false'); semr.textContent = 'Trocar o resistor por um fio'; }
    queimado = false; feitos.add('novo'); calc();
  });
  f.addEventListener('input', () => { feitos.add('fonte'); calc(); });
  i.addEventListener('input', () => { feitos.add('corrente'); calc(); });
  c.addEventListener('input', calc);
  calc();
}

// ---------- Aula 4 ----------
{
  let lig = 'serie', semR2 = false; const feitos = new Set();
  const r1 = $('#b4-r1'), r2 = $('#b4-r2'), tira = $('#b4-tira'), b = registrar('c4', 'cenaSerPar');
  const PASSOS = [['serie', 'Ver em série'], ['paralelo', 'Ver em paralelo'], ['tiraS', 'Tirar R2 em série'], ['tiraP', 'Tirar R2 em paralelo']];
  function calc() {
    const a = parseFloat(r1.value), c = parseFloat(r2.value);
    feitos.add(lig);
    if (semR2) feitos.add(lig === 'serie' ? 'tiraS' : 'tiraP');
    if (!(a > 0) || !(c > 0)) {
      const al = $('#b4-alerta'); al.textContent = 'Use valores maiores que zero. Um resistor de 0 Ω é um fio, e em paralelo isso vira curto-circuito.'; al.className = 'alerta';
      status($('[data-cena="c4"]'), 'Valor inválido', 'aviso');
      return;
    }
    let req = semR2 ? (lig === 'serie' ? Infinity : a) : (lig === 'serie' ? serie([a, c]) : paralelo([a, c]));
    const I = isFinite(req) ? ohm({ v: 9, r: req }).i : 0;
    const i1 = lig === 'serie' ? I : 9 / a, i2 = semR2 ? 0 : lig === 'serie' ? I : 9 / c;
    const v1 = i1 * a, v2 = i2 * c;
    let aviso = '';
    if (semR2 && lig === 'serie') aviso = 'Em série, tirar um resistor abre o único caminho. A corrente para em tudo.';
    else if (semR2) aviso = 'Em paralelo, o R1 continua com a tensão inteira e a corrente dele não muda.';
    else if (9 * I > 0.25) aviso = 'A potência total passa de 0,25 W. Com resistores de 1/4 W, algum deles pode esquentar demais.';
    const al = $('#b4-alerta'); al.textContent = aviso; al.className = 'alerta aviso';
    const [nq, uq] = isFinite(req) ? numUn(fmt(req, 'Ω')) : ['aberto', ''];
    $('[data-bays="4"]').innerHTML =
      bay(1, 'Ligação', lig === 'serie' ? 'série' : 'paralelo', grande(nq, uq) + `<div class="sub">total · fonte entrega ${fmt(I, 'A')}</div>`, I ? '' : 'aviso') +
      bay(2, 'R1', fmt(a, 'Ω'), dl([['Corrente', fmt(i1, 'A')], ['Tensão', fmt(v1, 'V')], ['Potência', fmt(v1 * i1, 'W')]])) +
      bay(3, 'R2', semR2 ? 'fora' : fmt(c, 'Ω'), dl([['Corrente', fmt(i2, 'A')], ['Tensão', fmt(v2, 'V')], ['Potência', fmt(v2 * i2, 'W')]]), semR2 ? 'perigo' : '') +
      passos(PASSOS, feitos);
    status($('[data-cena="c4"]'), I ? 'Corrente ' + fmt(I, 'A') : 'Circuito aberto', I ? 'ok' : 'aviso');
    b.atualizar({ lig, r1: a, r2: c, semR2 });
  }
  $$('[data-lig]').forEach(btn => btn.addEventListener('click', () => { lig = btn.dataset.lig; $$('[data-lig]').forEach(x => x.setAttribute('aria-pressed', x === btn)); calc(); }));
  tira.addEventListener('click', () => { semR2 = alternar(tira, 'Pôr o R2 de volta', 'Tirar o R2'); calc(); });
  [r1, r2].forEach(x => x.addEventListener('input', calc));
  calc();
}

// ---------- Aula 5: multímetro ----------
{
  const b = registrar('c5', 'cenaMulti');
  let pos = 'off', jack = 'v', invertido = false, fusivel = true; const feitos = new Set();
  const PASSOS = [['bat', 'Medir a bateria em 20 V'], ['estouro', 'Ver o "1" de estouro'], ['ohm', 'Ler o resistor de 220 Ω'], ['ma', 'Medir a corrente do LED'], ['cont', 'Testar o fio']];
  const mm = criarMultimetro($('#mm-host'), p => { pos = p; atualizar(); });
  const ALVO_NOME = { bat9: 'bateria 9 V', pilha: 'pilha AA', r220: 'resistor 220 Ω', r10k: 'resistor 10 kΩ', fio: 'fio jumper', led: 'em série no LED' };
  function atualizar() {
    const alvo = $('#b5-alvo').value;
    const L = leitura({ pos, alvo, jack, invertido, fusivel });
    if (L.queimaFusivel) fusivel = false;
    if (L.nivel === 'ok' && alvo === 'bat9' && pos === 'v20' && !invertido) feitos.add('bat');
    if (L.visor === '1') feitos.add('estouro');
    if (L.nivel === 'ok' && alvo === 'r220' && ['o2000', 'o20k', 'o200k'].includes(pos)) feitos.add('ohm');
    if (L.nivel === 'ok' && alvo === 'led' && ['a20m', 'a200m'].includes(pos)) feitos.add('ma');
    if (alvo === 'fio' && L.bip) feitos.add('cont');
    mm.mostrar({ pos, visor: L.visor, un: L.un, bip: L.bip, jack, fusivel });
    const nota = $('#b5-nota');
    nota.textContent = (pos === 'off' ? '' : 'Chave em ' + nomePosicao(pos) + '. ') + L.nota;
    nota.className = 'alerta ' + (L.nivel === 'perigo' ? '' : L.nivel);
    $('#b5-fus').hidden = fusivel;
    const correnteOn = alvo === 'led' && (((pos === 'a20m' || pos === 'a200m' || pos === 'a2000u' || pos === 'a200u') && jack === 'v' && fusivel) || (pos === 'a10' && jack === 'a10'));
    const pill = L.nivel === 'perigo' ? (L.curto || L.queimaFusivel ? 'curto' : 'cuidado') : L.nivel === 'aviso' ? 'confira' : 'ok';
    $('[data-bays="5"]').innerHTML =
      bay(1, 'Visor', pill, grande(L.visor || '–', L.un) + `<div class="sub">${L.visor === '1' ? 'estouro de escala' : '3½ dígitos · até 1999'}</div>`, L.nivel === 'ok' ? '' : L.nivel) +
      bay(2, 'Chave', POSICOES[pos].rot || 'OFF', dl([['Modo', nomePosicao(pos)], ['Unidade', L.un || '–']])) +
      bay(3, 'Pontas', fusivel ? 'fusível ok' : 'fusível queimado', dl([['Vermelha', jack === 'a10' ? '10A' : 'VΩmA'], ['Preta', 'COM'], ['Onde', ALVO_NOME[alvo]], ['Sentido', invertido ? 'invertido' : 'normal']]), fusivel ? '' : 'perigo') +
      passos(PASSOS, feitos);
    status($('[data-cena="c5"]'), pill === 'ok' ? 'Leitura ok' : pill === 'confira' ? 'Confira a ligação' : pill === 'curto' ? 'Curto-circuito' : 'Cuidado', L.nivel);
    b.atualizar({ alvo, jack, visor: L.visor, correnteOn });
  }
  $$('[data-jack]').forEach(bt => bt.addEventListener('click', () => { jack = bt.dataset.jack; $$('[data-jack]').forEach(x => x.setAttribute('aria-pressed', x === bt)); atualizar(); }));
  $('#b5-alvo').addEventListener('input', atualizar);
  $('#b5-inv').addEventListener('click', e => { invertido = alternar(e.currentTarget, 'Desinverter as pontas', 'Inverter as pontas'); atualizar(); });
  $('#b5-fus').addEventListener('click', () => { fusivel = true; atualizar(); });
  atualizar();
}

// ---------- Notebook 01: diagnóstico guiado ----------
if ($('#dg-pergunta') && $('#fluxo')) {
  const b = registrar('cn1', 'cenaNotebook');
  let caminho = [DG_INICIO];
  const NIVEL = { ok: 'ok', aviso: 'aviso', perigo: 'perigo' };
  let mostrar = function () {
    const id = caminho[caminho.length - 1], p = DG[id], f = DG_FIM[id];
    const caixa = $('#dg-pergunta');
    if (p) {
      caixa.innerHTML = `<p style="font:500 13px var(--mono);color:var(--roxo);margin:0">Pergunta ${caminho.length}</p><h3 style="font-size:24px;margin:6px 0 8px">${esc(p.pergunta)}</h3><p style="margin:0;color:var(--tinta-2)">${esc(p.ajuda)}</p>`;
    } else {
      caixa.innerHTML = `<p style="font:500 13px var(--mono);color:var(--roxo);margin:0">Conclusão</p><h3 style="font-size:24px;margin:6px 0 8px">${esc(f.titulo)}</h3><p style="margin:0">${esc(f.texto)}</p>${f.aula ? `<p style="margin:10px 0 0"><a href="#${f.aula}">Abrir a aula que ajuda neste teste</a></p>` : ''}`;
    }
    $('#dg-sim').hidden = $('#dg-nao').hidden = !p;
    $('#dg-voltar').disabled = caminho.length < 2;
    const hist = caminho.slice(0, -1).map((k, i) => `<li class="feito">${esc(DG[k].pergunta.replace(/\?.*$/, '?'))} ${caminho[i + 1] === DG[k].sim ? 'Sim' : 'Não'}</li>`).join('');
    $('[data-bays="n1"]').innerHTML =
      bay(1, 'Situação', p ? 'investigando' : 'conclusão', grande(String(caminho.length - (p ? 0 : 1)), caminho.length === 2 && !p ? 'resposta' : 'respostas') + `<div class="sub">${p ? 'responda para avançar' : esc(f.titulo)}</div>`, p ? 'aviso' : NIVEL[f.nivel]) +
      bay(2, 'Caminho', '', `<ul class="passos">${hist || '<li>Nenhuma resposta ainda</li>'}</ul>`) +
      bay(3, 'Bancada', '', dl([['Carregador', (p || f).cena.carregador ? 'ligado' : '-'], ['Tela', { off: 'preta', windows: 'Windows', bios: 'BIOS', azul: 'tela azul', logo: 'logo', fraca: 'imagem fraca' }[(p || f).cena.tela] || '-'], ['Aberto', (p || f).cena.base === 'aberta' ? 'sim, por baixo' : 'não']]));
    status($('[data-cena="cn1"]'), p ? 'Pergunta ' + caminho.length : f.titulo, p ? 'aviso' : f.nivel);
    b.atualizar((p || f).cena);
  }
  const NOME_AULA = { 'note-2': 'Testar o carregador', 'note-3': 'Sem sinal de vida', 'note-4': 'Liga, mas não dá imagem', 'note-5': 'O Windows não carrega', dcjack: 'Testar a entrada de energia (animada)', power: 'Testar o botão power (animada)' };
  const caminhoAte = alvo => { const busca = (id, acc) => { const nv = [...acc, id]; if (id === alvo) return nv; const p = DG[id]; return p ? busca(p.sim, nv) || busca(p.nao, nv) : null; }; return busca(DG_INICIO, []); };
  const fluxo = desenharFluxo($('#fluxo'), id => { caminho = caminhoAte(id) || [DG_INICIO]; mostrar(); });
  const mostrarOrig = mostrar;
  mostrar = () => {
    mostrarOrig();
    const id = caminho[caminho.length - 1], p = DG[id], f = DG_FIM[id], aula = (p || f).aula;
    $('#fluxo-det').innerHTML = `<p style="font:500 12px var(--mono);color:var(--roxo);margin:0">${p ? 'Pergunta' : 'Conclusão'}</p><h3>${esc(p ? p.pergunta : f.titulo)}</h3><p>${esc(p ? p.ajuda : f.texto)}</p>${aula ? `<p><a href="#${aula}">Aula que ensina este teste: ${esc(NOME_AULA[aula] || aula)}</a></p>` : ''}`;
    fluxo.marcar(caminho, id);
  };
  const responder = r => { const p = DG[caminho[caminho.length - 1]]; if (p) { caminho.push(p[r]); mostrar(); } };
  $('#dg-sim').addEventListener('click', () => responder('sim'));
  $('#dg-nao').addEventListener('click', () => responder('nao'));
  $('#dg-voltar').addEventListener('click', () => { if (caminho.length > 1) { caminho.pop(); mostrar(); } });
  $('#dg-recomecar').addEventListener('click', () => { caminho = [DG_INICIO]; mostrar(); });
  mostrar();
}

// ---------- Notebook 02: carregador ----------
{
  const b = registrar('cn2', 'cenaCarregador');
  let pos = 'off', jack = 'v', invertido = false; const feitos = new Set();
  const PASSOS = [['v20', 'Chave em V⎓ 20'], ['mediu', 'Ler perto de 19 V'], ['inv', 'Ver o sinal de menos'], ['ruim', 'Testar um carregador ruim']];
  const mm = criarMultimetro($('#mm2-host'), p => { pos = p; atualizar(); });
  function atualizar() {
    const alvo = $('#n2-alvo').value;
    const L = leitura({ pos, alvo, jack, invertido, fusivel: true });
    if (pos === 'v20') feitos.add('v20');
    if (alvo === 'p4' && L.nivel === 'ok' && /^19/.test(L.visor)) feitos.add('mediu');
    if (/^-/.test(L.visor)) feitos.add('inv');
    if (alvo === 'p4ruim' && ['v20', 'v200'].includes(pos)) feitos.add('ruim');
    mm.mostrar({ pos, visor: L.visor, un: L.un, bip: L.bip, jack, fusivel: true });
    let nota = (pos === 'off' ? 'Gire a chave para começar. ' : 'Chave em ' + nomePosicao(pos) + '. ') + L.nota;
    if (alvo === 'p4ruim' && pos.startsWith('v') && L.nivel === 'ok') nota = 'Chave em ' + nomePosicao(pos) + '. Zero volt na saída: o carregador está com defeito, ou o cabo dele partiu. Teste outro carregador antes de abrir o notebook.';
    const al = $('#n2-nota'); al.textContent = nota; al.className = 'alerta ' + (L.nivel === 'perigo' ? '' : L.nivel);
    $('[data-bays="n2"]').innerHTML =
      bay(1, 'Visor', L.nivel === 'ok' ? 'ok' : L.nivel === 'aviso' ? 'confira' : 'curto', grande(L.visor || '–', L.un) + '<div class="sub">etiqueta: 19 V ⎓ 3,42 A</div>', L.nivel === 'ok' ? '' : L.nivel) +
      bay(2, 'Carregador', alvo === 'p4' ? 'LED aceso' : 'LED apagado', dl([['Saída', alvo === 'p4' ? '19,6 V sem carga' : '0 V'], ['Centro', 'positivo (+)'], ['Fora', 'negativo (−)']]), alvo === 'p4' ? '' : 'perigo') +
      bay(3, 'Pontas', invertido ? 'invertidas' : 'normal', dl([['Vermelha', (jack === 'a10' ? '10A' : 'VΩmA') + (invertido ? ', fora' : ', centro')], ['Preta', 'COM' + (invertido ? ', centro' : ', fora')]]), jack === 'a10' ? 'perigo' : '') +
      passos(PASSOS, feitos);
    status($('[data-cena="cn2"]'), L.nivel === 'perigo' ? 'Curto-circuito' : alvo === 'p4ruim' ? 'Carregador sem saída' : L.nivel === 'ok' && L.visor ? 'Leitura ok' : 'Confira a ligação', L.nivel === 'ok' && alvo === 'p4' ? 'ok' : L.nivel === 'perigo' ? 'perigo' : 'aviso');
    b.atualizar({ alvo, jack, visor: L.visor, invertido });
  }
  $('#n2-alvo').addEventListener('input', atualizar);
  $('#n2-inv').addEventListener('click', e => { invertido = alternar(e.currentTarget, 'Desinverter as pontas', 'Inverter as pontas'); atualizar(); });
  $$('[data-jack2]').forEach(bt => bt.addEventListener('click', () => { jack = bt.dataset.jack2; $$('[data-jack2]').forEach(x => x.setAttribute('aria-pressed', x === bt)); atualizar(); }));
  atualizar();
}

// ---------- Notebook 03 a 05: estados do notebook ----------
{
  const b3 = registrar('cn3', 'cenaNotebook');
  let bat = false, aberto = false;
  const at3 = () => {
    const est = aberto ? { base: 'aberta', destaque: 'bateria' } : { tampa: 'aberta', tela: bat ? 'windows' : 'off', led: bat, carregador: true, bateriaFora: bat };
    $('[data-bays="n3"]').innerHTML =
      bay(1, 'Bateria', bat ? 'fora' : 'no lugar', dl([['Teste', 'ligar só no carregador'], ['Resultado', bat ? 'ligou: a bateria era o problema' : 'sem sinal']]), bat ? '' : 'aviso') +
      bay(2, 'Conector de carga', 'DC jack', dl([['Sinal', 'folga, mau contato'], ['Troca', 'conector ou cabinho']])) +
      bay(3, 'Botão power', 'placa à parte', dl([['Teste', 'diodo: perto de zero'], ['Cuidado', 'cabo flat solto']]));
    status($('[data-cena="cn3"]'), bat ? 'Ligou sem a bateria' : 'Sem sinal de vida', bat ? 'ok' : 'aviso');
    b3.atualizar(est);
  };
  $('#n3-bat').addEventListener('click', e => { bat = alternar(e.currentTarget, 'Pôr a bateria de volta', 'Tirar a bateria'); at3(); });
  $('#n3-abrir').addEventListener('click', e => { aberto = alternar(e.currentTarget, 'Fechar', 'Abrir por baixo'); at3(); });
  at3();

  const b4 = registrar('cn4', 'cenaNotebook');
  let mon = false, img = false, ram = false;
  const at4 = () => {
    const est = ram ? { base: 'aberta', destaque: 'ram' } : { tampa: 'aberta', tela: mon && img ? 'fraca' : 'off', led: true, carregador: true, monitor: mon, monitorImagem: img };
    const conclusao = !mon ? 'Ligue o monitor externo' : img ? 'Defeito na tela, cabo flat ou luz de fundo' : 'Vá para a memória e a BIOS';
    $('[data-bays="n4"]').innerHTML =
      bay(1, 'Tela do notebook', 'preta', dl([['LED', 'aceso'], ['Lanterna', mon && img ? 'imagem fraca: luz de fundo' : 'nada']]), 'aviso') +
      bay(2, 'Monitor externo', mon ? (img ? 'com imagem' : 'sem imagem') : 'desligado', dl([['Cabo', 'HDMI'], ['Mostra', mon ? (img ? 'área de trabalho' : 'nada') : '-']]), mon && !img ? 'perigo' : mon ? '' : 'off') +
      bay(3, 'Conclusão', '', `<div class="sub" style="font-size:13px;color:var(--tinta)">${conclusao}</div>`);
    status($('[data-cena="cn4"]'), conclusao, mon && img ? 'ok' : 'aviso');
    b4.atualizar(est);
  };
  $('#n4-mon').addEventListener('click', e => { mon = alternar(e.currentTarget, 'Desligar monitor externo', 'Ligar monitor externo'); at4(); });
  $('#n4-img').addEventListener('click', e => { img = alternar(e.currentTarget, 'Monitor sem imagem', 'Monitor mostra imagem'); at4(); });
  $('#n4-ram').addEventListener('click', e => { ram = alternar(e.currentTarget, 'Fechar', 'Abrir e ver a memória'); at4(); });
  at4();

  const b5 = registrar('cn5', 'cenaNotebook');
  const TEXTO5 = { logo: 'Para no logo: confira se o disco aparece na BIOS.', bios: 'Na BIOS: disco listado, boot em UEFI, SATA em AHCI, Windows Boot Manager primeiro.', azul: 'Tela azul: teste o disco (SMART) e a memória antes de reinstalar.', ssd: 'SSD: encaixe firme e parafuso no lugar. Teste em outro PC com case USB.', fan: 'Ventoinha: poeira e pasta térmica seca derrubam o notebook quando ele esquenta.' };
  const at5 = k => {
    const est = k === 'ssd' || k === 'fan' ? { base: 'aberta', destaque: k } : { tampa: 'aberta', tela: k, led: true, carregador: true };
    $$('[data-tela]').forEach(x => x.setAttribute('aria-pressed', x.dataset.tela === k));
    $('[data-bays="n5"]').innerHTML =
      bay(1, 'Sintoma', { logo: 'logo', bios: 'BIOS', azul: 'tela azul', ssd: 'disco', fan: 'calor' }[k], `<div class="sub" style="font-size:13px;color:var(--tinta)">${TEXTO5[k]}</div>`) +
      bay(2, 'BIOS', 'F2 · Del · F10', dl([['Modo', 'UEFI'], ['SATA', 'AHCI'], ['1º boot', 'Windows Boot Manager']])) +
      bay(3, 'Antes de formatar', 'backup', dl([['Pergunte', 'arquivos do cliente'], ['Teste', 'SMART e memória']]), 'aviso');
    status($('[data-cena="cn5"]'), { logo: 'Para no logo', bios: 'BIOS', azul: 'Tela azul', ssd: 'Conferir o SSD', fan: 'Temperatura' }[k], k === 'azul' ? 'perigo' : 'aviso');
    b5.atualizar(est);
  };
  $$('[data-tela]').forEach(x => x.addEventListener('click', () => at5(x.dataset.tela)));
  at5('logo');
}

// ---------- aulas animadas (passo a passo) ----------
// Cada aula é um módulo em src/aulas com META, PASSOS, CENARIOS, textoDe, montarAula, paineis e statusDe.
const ANIMADAS = {
  dcjack: () => import('./aulas/dcjack.js'),
  power: () => import('./aulas/power.js'),
  fonteatx: () => import('./aulas/fonteatx.js'),
  rede: () => import('./aulas/rede.js'),
  'rack-mesa': () => import('./aulas/redeRack.js'),
  crimpar: () => import('./aulas/crimpar.js'),
};
const H = { bay, grande, dl };
const usosAnimada = {};
for (const host of $$('[data-animada]')) {
  // a mesma cena pode aparecer na aula e no final da trilha: cada cópia ganha um id próprio
  const id = host.dataset.animada, n = usosAnimada[id] = (usosAnimada[id] || 0) + 1, cid = 'ca-' + id + (n > 1 ? '-' + n : '');
  host.className = 'lab';
  host.innerHTML = `<div class="lab-topo"><span class="n"></span><span class="t"></span>
      <div class="ctl"><button type="button" class="bt claro peq" data-vista="${cid}">Vista inicial</button></div></div>
    <div class="palco">
      <div class="lab-cena"><div class="cena-host" data-cena="${cid}" tabindex="0" role="img"></div><span class="status"></span><span class="girar">Arraste para girar</span></div>
      <aside class="painel-passo">
        <nav class="trilho" aria-label="Passos da aula"></nav>
        <div class="pp-corpo">
          <div class="passo-txt" aria-live="polite"><p class="passo-n"></p><h2></h2><p class="passo-x"></p><p class="atencao" hidden></p></div>
          <figure class="passo-fig" hidden></figure>
          <details class="estado" open><summary>Como está agora</summary><div class="bays"></div></details>
        </div>
        <div class="passo-ctl">
          <button type="button" class="bt claro" data-a="ant" aria-label="Passo anterior">Anterior</button>
          <button type="button" class="bt claro" data-a="rep" aria-label="Repetir a animação do passo">Repetir</button>
          <button type="button" class="bt" data-a="prox">Próximo</button>
        </div>
      </aside>
    </div>
    <fieldset class="defeitos">
      <legend>Simular um defeito</legend>
      <p class="def-ajuda">Escolha um caso e refaça as medidas. As peças se movem igual, só a leitura do multímetro muda.</p>
      <div class="opcoes" role="radiogroup"></div>
      <p class="def-ir" hidden><span></span><button type="button" class="bt claro peq">Ir para a medida</button></p>
    </fieldset>`;
  const q = sel => $(sel, host);
  let ctrl = null, mod = null, i = 0, cenario = 'normal', vistos = new Set([0]); const ligados = {};
  const b = registrar(cid, async cena => {
    mod = await ANIMADAS[id]();
    if (!mod.CENARIOS[cenario]) cenario = Object.keys(mod.CENARIOS)[0];
    if (mod.META.defeitoAjuda) q('.def-ajuda').textContent = mod.META.defeitoAjuda;
    q('.lab-topo .n').textContent = mod.META.rotulo; q('.lab-topo .t').textContent = mod.META.titulo;
    q('.cena-host').setAttribute('aria-label', mod.META.aria + '. Arraste ou use as setas para girar.');
    q('.opcoes').innerHTML = Object.entries(mod.CENARIOS).map(([k, c], n) => `<label class="op${n ? ' defeito' : ''}"><input type="radio" name="def-${cid}" value="${k}"${k === cenario ? ' checked' : ''}><span class="led" aria-hidden="true"></span><span class="op-nome">${esc(c.nome)}</span><span class="op-desc">${esc(c.desc || '')}</span></label>`).join('');
    ctrl = mod.montarAula(cena);
    // controles extras da aula, como "ver por dentro da parede"
    const ctl = q('.lab-topo .ctl');
    ctl.querySelectorAll('[data-ctl]').forEach(b => b.remove());
    for (const [cid2, rot] of mod.CONTROLES || []) {
      const b2 = document.createElement('button');
      b2.type = 'button'; b2.className = 'bt claro peq'; b2.dataset.ctl = cid2; b2.textContent = rot;
      b2.setAttribute('aria-pressed', String(!!ligados[cid2]));
      b2.addEventListener('click', () => { ligados[cid2] = !ligados[cid2]; b2.setAttribute('aria-pressed', String(ligados[cid2])); ctrl?.alternar?.(cid2, ligados[cid2]); });
      ctl.prepend(b2);
      if (ligados[cid2]) ctrl.alternar?.(cid2, true);
    }
    ir(i, false);
  });
  b.aoDesligar = () => { ctrl = null; };
  const total = () => mod.PASSOS.length;
  async function ir(n, animar = true) {
    if (!mod || !ctrl) return;
    i = Math.max(0, Math.min(total() - 1, n)); vistos.add(i);
    const p = mod.PASSOS[i];
    q('.passo-n').textContent = `Passo ${i + 1} de ${total()}`;
    q('.passo-txt h2').textContent = p.titulo;
    // exemplo visual do passo: um desenho do guia (fig) ou uma janela do prompt de comando (cmd)
    const fig = q('.passo-fig');
    fig.hidden = !(p.fig || p.cmd);
    const cmdId = p.cmd && typeof p.cmd === 'object' ? p.cmd[cenario] : p.cmd;
    fig.hidden = !(p.fig || cmdId);
    fig.innerHTML = p.fig ? `<figure class="il">${(FIG[p.fig] || PECAS.find(x => x.id === p.fig) || { svg: () => '' }).svg()}</figure>` : cmdId ? `<figure class="cmd">${cmdHTML(cmdId)}</figure>` : '';
    q('.passo-x').textContent = mod.textoDe(p, cenario);
    anotarElemento(q('.passo-x'), new Set());
    const at = q('.atencao'); at.hidden = !p.atencao; at.textContent = p.atencao || '';
    q('.pp-corpo').scrollTop = 0;
    q('[data-a="ant"]').disabled = i === 0;
    q('[data-a="prox"]').textContent = i === total() - 1 ? 'Recomeçar' : 'Próximo';
    // trilho de passos no topo do painel: um botão por passo, com o título no rótulo
    q('.trilho').innerHTML = mod.PASSOS.map((x, k) => `<button type="button" data-ir="${k}" title="${esc(x.titulo)}" aria-label="Passo ${k + 1}: ${esc(x.titulo)}" ${k === i ? 'aria-current="step"' : ''} class="${vistos.has(k) ? 'feito' : ''}">${k + 1}</button>`).join('');
    const info = await ctrl.irPara(p, cenario, animar);
    q('.bays').innerHTML = mod.paineis(p, info, cenario, H);
    const st = mod.statusDe(p, info, cenario) || [`Passo ${i + 1}`, 'aviso'];
    status(q('.cena-host'), st[0], st[1]);
  }
  q('[data-vista]').addEventListener('click', () => b.cena?.resetar());
  q('[data-a="prox"]').addEventListener('click', () => ir(i === total() - 1 ? 0 : i + 1));
  q('[data-a="ant"]').addEventListener('click', () => ir(i - 1));
  q('[data-a="rep"]').addEventListener('click', async () => { if (!ctrl) return; const k = i; await ir(Math.max(0, k - 1), false); ir(k); });
  q('.opcoes').addEventListener('change', e => {
    cenario = e.target.value; ir(i, false);
    const p = mod.PASSOS[i], alvo = mod.PASSOS.findIndex(x => x.medida);
    const aviso = q('.def-ir');
    aviso.hidden = !!(p.medida || p.conclusao) || alvo < 0;
    if (!aviso.hidden) { aviso.dataset.alvo = alvo; $('span', aviso).textContent = `A diferença aparece a partir do passo ${alvo + 1}, ${mod.PASSOS[alvo].titulo.toLowerCase()}.`; }
  });
  q('.def-ir button').addEventListener('click', () => { const a = +q('.def-ir').dataset.alvo; q('.def-ir').hidden = true; ir(a); });
  q('.trilho').addEventListener('click', e => { const bt = e.target.closest('[data-ir]'); if (bt) ir(+bt.dataset.ir); });
  // setas do teclado com o foco no painel mudam de passo
  q('.painel-passo').addEventListener('keydown', e => {
    if (e.target.closest('input, summary')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); ir(i + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); ir(i - 1); }
  });
}

// sala com o access point em 3D, com os botões das faixas de 2,4 e 5 GHz
{
  let sala = null;
  const b = registrar('c-ap', async cena => {
    const m = await import('./three/apSala.js');
    sala = m.montarSalaAP(cena);
    $$('[data-ap]').forEach(bt => sala.mostrar(bt.dataset.ap, bt.getAttribute('aria-pressed') === 'true'));
  });
  b.aoDesligar = () => { sala = null; };
  $$('[data-ap]').forEach(bt => bt.addEventListener('click', () => {
    const on = bt.getAttribute('aria-pressed') !== 'true';
    bt.setAttribute('aria-pressed', String(on));
    sala?.mostrar(bt.dataset.ap, on);
  }));
}

// andar de empresa em 3D separado por VLANs
{
  let andar = null;
  let vlanAtual = 'todas';
  const b = registrar('c-andar', async cena => {
    const m = await import('./three/andarEmpresa.js');
    andar = m.montarAndarEmpresa(cena);
    andar.destacarVlan(vlanAtual);
  });
  b.aoDesligar = () => { andar = null; };
  $$('[data-andar-vlan]').forEach(bt => bt.addEventListener('click', () => {
    vlanAtual = bt.dataset.andarVlan;
    $$('[data-andar-vlan]').forEach(x => x.setAttribute('aria-pressed', String(x === bt)));
    andar?.destacarVlan(vlanAtual);
  }));
}

// protótipo 3D: Empresa Viva (escritório real com colegas, pessoas em destaque e card flutuante dentro da cena)
{
  const host = $('#proto-empresa-viva');
  if (host) {
    let empresa = null;
    let pontos = [];
    let ativo = null;
    const popEl = $('[data-ev-pop]', host);

    const posicionarPop = () => {
      if (!ativo || !empresa || !popEl || popEl.hidden) return;
      const p = empresa.posicaoTela(ativo);
      if (!p || p.w < 540) {
        popEl.style.left = '';
        popEl.style.top = '';
        popEl.dataset.lado = 'baixo';
        return;
      }
      const pw = popEl.offsetWidth || 300;
      const ph = popEl.offsetHeight || 220;
      const margem = 14;
      const espacoDir = p.w - (p.x + 42);
      const vaiDir = espacoDir >= pw + margem;
      const xBruto = vaiDir ? p.x + 42 : p.x - pw - 42;
      const x = Math.max(margem, Math.min(p.w - pw - margem, xBruto));
      const y = Math.max(margem, Math.min(p.h - ph - 34, p.y - ph * 0.48));
      popEl.style.left = `${Math.round(x)}px`;
      popEl.style.top = `${Math.round(y)}px`;
      popEl.dataset.lado = vaiDir ? 'dir' : 'esq';
    };

    const renderPop = id => {
      $$('[data-ev-btn]', host).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.evBtn === (id || 'geral'))));
      if (!id) {
        popEl.hidden = true;
        popEl.innerHTML = '';
        return;
      }
      const pt = pontos.find(p => p.id === id);
      if (!pt) return;
      popEl.style.setProperty('--cor', pt.cor);
      popEl.innerHTML = `<div class="ev-pop-cab">
          <div class="ev-pop-tit">
            <span class="ev-card-num">${esc(pt.onde)}</span>
            <h4>${esc(pt.quem)}</h4>
          </div>
          <button type="button" class="ev-pop-fechar" data-ev-fechar aria-label="Fechar e voltar à vista geral">&times;</button>
        </div>
        <p class="ev-pop-acao">${esc(pt.acao)}</p>
        <div class="ev-card-tags">${pt.ferramentas.map(f => `<span>${esc(f)}</span>`).join('')}</div>
        <p class="ev-card-porque"><strong>Na prática:</strong> ${esc(pt.porque)}</p>
        <div class="ev-card-links">
          ${pt.links.map(([href, rot]) => `<a class="bt claro peq" href="${href}">${esc(rot)} →</a>`).join('')}
        </div>`;
      popEl.hidden = false;
      requestAnimationFrame(posicionarPop);
    };

    const selecionar = id => {
      ativo = id === 'geral' ? null : id;
      renderPop(ativo);
      empresa?.focarPonto(ativo)?.then?.(() => posicionarPop());
    };

    const b = registrar('c-empresa-viva', async cena => {
      const m = await import('./three/empresaViva.js');
      pontos = m.PONTOS_EMPRESA;
      empresa = m.montarEmpresaViva(cena, id => selecionar(id));
      cena.controles.addEventListener('change', posicionarPop);
      if (ativo) {
        renderPop(ativo);
        empresa.focarPonto(ativo).then(posicionarPop);
      }
    });
    b.aoDesligar = () => { empresa?.destruir?.(); empresa = null; };

    $$('[data-ev-btn]', host).forEach(bt => bt.addEventListener('click', () => selecionar(bt.dataset.evBtn)));
    popEl.addEventListener('click', e => {
      if (e.target.closest('[data-ev-fechar]')) selecionar('geral');
    });
  }
}

// rack de piso 19" em 3D interativo ("Monte seu próprio rack")
{
  let rack = null;
  let estadoRack = { equipamentos: RACK_IDEAL, portaAberta: true };
  const btnPorta = $('#rack-porta');
  const hostBuilder = $('#rack-builder');
  const atualizarBotaoPorta = aberta => {
    if (!btnPorta) return;
    btnPorta.setAttribute('aria-pressed', String(aberta));
    btnPorta.textContent = aberta ? 'Fechar porta' : 'Abrir porta';
  };
  if (hostBuilder) {
    montarConstrutorRack(hostBuilder, st => {
      estadoRack = st;
      atualizarBotaoPorta(st.portaAberta);
      if (rack) {
        rack.atualizar(st.equipamentos, Boolean(st.animar));
        rack.abrirPorta(st.portaAberta, false);
      }
    });
  }
  $$('[data-rack-cam]').forEach(bt => {
    bt.addEventListener('click', () => rack?.moverCamera(bt.dataset.rackCam));
  });
  btnPorta?.addEventListener('click', () => {
    estadoRack = { ...estadoRack, portaAberta: !estadoRack.portaAberta };
    atualizarBotaoPorta(estadoRack.portaAberta);
    rack?.abrirPorta(estadoRack.portaAberta, false);
  });
  const b = registrar('c-rack', async cena => {
    const { montarRack3D } = await import('./three/rack3d.js');
    rack = montarRack3D(cena);
    rack.atualizar(estadoRack.equipamentos, false);
    rack.abrirPorta(estadoRack.portaAberta, true);
  });
  b.aoDesligar = () => { rack?.destruir(); rack = null; };
}

// Simulador 3D de montagem de PC do zero ("sys-montar-3d") com pop-up ancorado ao equipamento 3D
{
  let mpc = null;
  let etapa = 0;
  let subLabel = '';
  let caboAtivo = '';
  let listaAberta = false;
  let etapasLista = [];
  let ancoraAtual = { x: 420, y: 240, w: 900, h: 600, visivel: true };
  const hud = $('#mpc-hud');

  const posicionarCallout = () => {
    if (!hud) return;
    const card = hud.querySelector('.mpc-callout');
    const linha = hud.querySelector('.mpc-linha-traco');
    const ponto = hud.querySelector('.mpc-linha-ponto');
    if (!card || !ancoraAtual.w) return;
    const { x, y, w, h } = ancoraAtual;
    const cw = card.offsetWidth || 310;
    const ch = card.offsetHeight || 190;
    const pad = 16;
    // Posiciona o pop-up ao lado do equipamento sem tampar a peca
    const aEsquerda = x > w * 0.52;
    let left = aEsquerda ? x - cw - 54 : x + 54;
    let top = y - ch * 0.48;
    left = Math.max(pad, Math.min(w - cw - pad, left));
    top = Math.max(54, Math.min(h - ch - 68, top));
    card.style.left = `${Math.round(left)}px`;
    card.style.top = `${Math.round(top)}px`;
    if (linha && ponto) {
      const ax = Math.max(8, Math.min(w - 8, x));
      const ay = Math.max(8, Math.min(h - 8, y));
      const cx = aEsquerda ? left + cw : left;
      const cy = Math.max(top + 22, Math.min(top + ch - 22, ay));
      ponto.setAttribute('cx', ax);
      ponto.setAttribute('cy', ay);
      linha.setAttribute('d', `M ${ax} ${ay} L ${(ax + cx) / 2} ${cy} L ${cx} ${cy}`);
    }
  };

  const renderHud = () => {
    if (!hud || !etapasLista.length) return;
    const total = etapasLista.length;
    const concluido = etapa >= total;
    const prox = !concluido ? etapasLista[etapa] : null;
    const badgeTxt = concluido
      ? 'PC Ligado ✓'
      : caboAtivo
        ? `Conectando: ${caboAtivo} (clique no par laranja)`
        : subLabel || prox.acao;

    hud.innerHTML = `
      <svg class="mpc-linha-svg" aria-hidden="true">
        <path class="mpc-linha-traco" d=""></path>
        <circle class="mpc-linha-ponto" r="5.5" cx="0" cy="0"></circle>
      </svg>
      <div class="mpc-topbar">
        <span class="mpc-pop-pill">${concluido ? 'PC Ligado ✓' : `Passo ${etapa + 1}/${total}`}</span>
        <button type="button" class="rb-hud-toggle" data-mpc-lista>${listaAberta ? 'Fechar lista' : 'Passos ▾'}</button>
        <button type="button" class="rb-hud-toggle" data-mpc-reset title="Recomeçar montagem">↺</button>
      </div>
      ${listaAberta ? `
        <div class="mpc-lista-drop">
          <ol class="mpc-lista">
            ${etapasLista.map((it, idx) => {
              const n = idx + 1;
              const feita = etapa >= n;
              const ehProx = etapa === idx;
              return `<li><button type="button" class="mpc-step${feita ? ' feita' : ''}${ehProx ? ' prox' : ''}" data-mpc-ir="${n}">
                <span class="mpc-ico">${feita ? '✓' : n}</span>
                <span class="mpc-txt"><strong>${esc(it.titulo)}</strong></span>
              </button></li>`;
            }).join('')}
          </ol>
        </div>
      ` : ''}
      <div class="mpc-callout" role="region" aria-label="Instrução do equipamento atual">
        <span class="mpc-acao-badge${concluido ? ' verde' : ''}">${esc(badgeTxt)}</span>
        <div class="mpc-pop-body">
          <strong>${concluido ? 'PC montado e ligado com sucesso!' : esc(prox.titulo)}</strong>
          <p>${concluido ? 'Ventoinhas girando, LEDs ativos, pasta térmica aplicada, HD SATA e F_PANEL conectados. POST OK!' : esc(prox.desc)}</p>
          ${!concluido && prox.dica ? `<div class="mpc-pop-dica"><b>Dica:</b> ${esc(prox.dica)}</div>` : ''}
        </div>
        <div class="mpc-acoes">
          <button type="button" class="bt claro peq" data-mpc-ant ${etapa <= 0 ? 'disabled' : ''}>◀ Voltar</button>
          <button type="button" class="bt peq" data-mpc-prox ${concluido ? 'disabled' : ''}>${concluido ? 'Concluído ✓' : 'Fazer automático ▶'}</button>
        </div>
      </div>
    `;
    posicionarCallout();
  };

  hud?.addEventListener('click', ev => {
    if (ev.target.closest('[data-mpc-lista]')) {
      listaAberta = !listaAberta;
      renderHud();
      return;
    }
    if (ev.target.closest('[data-mpc-ant]')) {
      if (etapa > 0) {
        etapa--;
        mpc?.irPara(etapa);
      }
      return;
    }
    if (ev.target.closest('[data-mpc-prox]')) {
      if (etapa < etapasLista.length) {
        mpc?.irPara(etapa + 1);
      }
      return;
    }
    if (ev.target.closest('[data-mpc-reset]')) {
      etapa = 0;
      mpc?.irPara(0);
      return;
    }
    const btIr = ev.target.closest('[data-mpc-ir]');
    if (btIr) {
      etapa = Number(btIr.dataset.mpcIr);
      listaAberta = false;
      mpc?.irPara(etapa);
    }
  });
  $$('[data-mpc-cam]').forEach(bt => {
    bt.addEventListener('click', () => mpc?.moverCamera(bt.dataset.mpcCam));
  });
  const bm = registrar('c-montar-pc', async cena => {
    const mod = await import('./three/montarPc3d.js');
    etapasLista = mod.ETAPAS_PC;
    mpc = mod.montarPc3D(cena, {
      aoAtualizar: (st) => {
        etapa = st.etapa;
        subLabel = st.subLabel || '';
        caboAtivo = st.caboAtivo || '';
        renderHud();
      },
      aoAncora: (anc) => {
        ancoraAtual = anc;
        posicionarCallout();
      },
    });
    renderHud();
  });
  bm.aoDesligar = () => { mpc?.destruir(); mpc = null; };
}

function montarExpandir3D() {
  let backdrop = $('.lab-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'lab-backdrop';
    backdrop.hidden = true;
    document.body.appendChild(backdrop);
  }
  let labAtual = null;
  let btnAtual = null;

  const avisarResize = () => {
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    setTimeout(() => window.dispatchEvent(new Event('resize')), 120);
  };

  const fechar = () => {
    if (!labAtual) return;
    labAtual.classList.remove('expandido');
    if (btnAtual) {
      btnAtual.setAttribute('aria-pressed', 'false');
      btnAtual.textContent = 'Tela cheia';
      btnAtual.title = 'Abrir cena 3D em tela cheia';
    }
    backdrop.hidden = true;
    document.body.classList.remove('lab-aberto');
    labAtual = null;
    btnAtual = null;
    avisarResize();
  };

  const abrir = (lab, btn) => {
    if (labAtual && labAtual !== lab) fechar();
    labAtual = lab;
    btnAtual = btn;
    lab.classList.add('expandido');
    btn.setAttribute('aria-pressed', 'true');
    btn.textContent = 'Fechar tela cheia ✕';
    btn.title = 'Fechar cena 3D em tela cheia';
    backdrop.hidden = false;
    document.body.classList.add('lab-aberto');
    avisarResize();
  };

  $$('.lab').forEach(lab => {
    if (!$('.cena-host', lab)) return;
    const topo = $('.lab-topo', lab);
    if (!topo || $('[data-expandir-3d]', topo)) return;
    let ctl = $('.ctl', topo);
    if (!ctl) {
      ctl = document.createElement('div');
      ctl.className = 'ctl';
      topo.appendChild(ctl);
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bt claro peq bt-expandir-3d';
    btn.setAttribute('data-expandir-3d', '');
    btn.setAttribute('aria-pressed', 'false');
    btn.title = 'Abrir cena 3D em tela cheia';
    btn.textContent = 'Tela cheia';
    btn.addEventListener('click', () => {
      if (lab.classList.contains('expandido')) fechar();
      else abrir(lab, btn);
    });
    ctl.appendChild(btn);
  });

  backdrop.addEventListener('click', fechar);
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && labAtual) fechar(); });
  window.addEventListener('hashchange', fechar);
}

montarAbas();
montarNobreak();
montarVlan();
montarVlanCli();
montarGithubSim();
{
  const secCola = $('[data-rota="cola"]');
  if (secCola) {
    const inp = $('#cola-busca', secCola);
    const st = $('#cola-status', secCola);
    const cards = $$('.cola-card', secCola);
    inp?.addEventListener('input', () => {
      const q = inp.value.trim().toLowerCase();
      let vis = 0;
      cards.forEach(c => {
        const ok = !q || c.textContent.toLowerCase().includes(q);
        c.hidden = !ok;
        if (ok) vis++;
      });
      if (st) st.textContent = vis === cards.length ? `${cards.length} cartões` : `${vis} de ${cards.length} cartões`;
    });
    secCola.addEventListener('click', ev => {
      const code = ev.target.closest('.cola-card code');
      if (!code) return;
      const txt = code.textContent.trim();
      navigator.clipboard?.writeText(txt).catch(() => {});
      code.classList.add('copiado');
      if (st) st.textContent = `Copiado: ${txt}`;
      setTimeout(() => code.classList.remove('copiado'), 1100);
    });
  }
}
montarPlanejar();
montarCalcSubrede();
montarSimOsi();
montarSimTcpUdp();
montarSimDns();
montarSimToner();
montarGlossario();
montarApoie();
montarIlustracoes();
montarExpandir3D();
montarMiniQuizzes();
montarCmd();
montarCrimparSim();
// desafio "Monte você mesmo" em 3D: a mesma bancada da aula animada, com os fios na ordem que o aluno montou
{
  const host = $('#sim-crimpar');
  if (host) {
    let ctrl = null, PASSOS = null;
    // fios alinhados e cortados, prontos para entrar no conector, com a câmera do passo "alinhe na ordem"
    const alinhado = () => ({ foco: [PASSOS[5].foco[0], 10, PASSOS[5].foco[2]], rotulos: ['p1', 'p8'], estado: { ...PASSOS[6].estado, cortador: 0 } });
    const b = registrar('c-crimpar-mv', async cena => {
      const mod = await import('./aulas/crimpar.js');
      PASSOS = mod.PASSOS;
      ctrl = mod.montarAula(cena);
      ctrl.definirOrdem(host.slots3d());
      await ctrl.irPara(alinhado(), 'normal', false);
    });
    b.aoDesligar = () => { ctrl = null; };
    host.addEventListener('crimpar:ordem', () => { if (ctrl) { ctrl.definirOrdem(host.slots3d()); ctrl.irPara(alinhado(), 'normal'); } });
    // encaixar, crimpar e testar, os mesmos passos da aula animada
    host.animar3d = async () => { for (const n of [7, 8, 9]) { if (!ctrl) return; await ctrl.irPara(PASSOS[n], 'normal'); } };
  }
}
montarGlossarioInline();
montarPopupCelular();
montarPerfilAluno();

// cada módulo pertence a uma trilha com página própria
const SECAO_MOD = {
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
  'lista-cmd': ['trilha-comandos', 'Terminal e Linux', 'Windows: CMD e PowerShell'],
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
// cabeçalho "Trilha, módulo, aula N de M" e os links de volta de cada aula
for (const [id, [trilhaRota, secao, nome]] of Object.entries(SECAO_MOD)) MODULOS[id].forEach(([r, , , anim], n, itens) => {
  const art = r && $(`[data-rota="${r}"]`);
  if (!art) return;
  const el = $('.onde', art);
  if (el) el.textContent = `${secao}, ${nome}, aula ${n + 1} de ${itens.length}${anim ? ', animada' : ''}`;
  $$('a[href="#aulas"]', art).forEach(a => { a.href = '#' + trilhaRota; a.textContent = `Voltar para ${secao}`; });
});
// rodapé com a aula anterior e a próxima, dentro da mesma trilha, para as aulas marcadas com data-auto
{
  const ordem = ['lista-sys-hw', 'lista-sys', 'lista-sys-junta', 'lista-desk', 'lista-desk-junta', 'lista-note', 'lista-note-junta', 'lista-infra-proto', 'lista-infra-eq', 'lista-infra-cabo', 'lista-infra-junta', 'lista-cmd', 'lista-linux-base', 'lista-linux', 'lista-term-junta', 'lista-rotina-seg', 'lista-rotina-ferr', 'lista-rotina-junta', 'lista-seg-base', 'lista-seguranca', 'lista-seg-junta', 'lista-git-base', 'lista-git', 'lista-git-junta', 'lista-web-base', 'lista-web', 'lista-web-junta', 'lista-dados-mod', 'lista-dados', 'lista-dados-ops', 'lista-dados-junta', 'lista-uml-req', 'lista-uml', 'lista-uml-junta', 'lista-poo-base', 'lista-poo', 'lista-poo-junta', 'lista-cloud-base', 'lista-cloud', 'lista-cloud-junta', 'lista-infra-seg', 'lista-infra-corp', 'lista-infra-real', 'lista-ad-dominio', 'lista-ad-perm', 'lista-ad-junta', 'lista-servidores-infra', 'lista-servidores-ops', 'lista-aulas', 'lista-aulas-junta'];
  const aulas = ordem.flatMap(id => MODULOS[id].filter(([r, , , , breve]) => r && !breve).map(([r, tit]) => ({ r, tit, trilha: SECAO_MOD[id][0], secao: SECAO_MOD[id][1] })));
  aulas.forEach((a, i) => {
    const el = $(`[data-rota="${a.r}"] .rodape-aula`); if (!el) return;
    const ant = aulas[i - 1], prox = aulas[i + 1];
    const mesma = x => x && x.trilha === a.trilha;
    el.innerHTML = (mesma(ant) ? `<a href="#${ant.r}">Anterior: ${esc(ant.tit)}</a>` : '<span></span>') +
      (mesma(prox) ? `<a class="bt" href="#${prox.r}">Próxima: ${esc(prox.tit)}</a>` : `<a class="bt" href="#${a.trilha}">Voltar para ${esc(a.secao)}</a>`);
  });
}
montarBotoesConcluir();
// fim da aula: junta o teste, o botão de concluir e a navegação num painel só, largo como as figuras
for (const art of $$('article.aula')) {
  const concluir = $('.concluir-bloco', art); if (!concluir) continue;
  const quiz = [...art.querySelectorAll('[data-quiz]')].pop() || null, rodape = $('.rodape-aula', art);
  const sobra = quiz?.parentElement;
  const fim = document.createElement('section');
  fim.className = 'fim-aula';
  const aulaN = ($('.onde', art)?.textContent.match(/aula (\d+ de \d+)/) || [])[1];
  fim.innerHTML = `<h2>${quiz ? 'Antes de seguir' : 'Fim da aula'}</h2><div class="fa-grade${quiz ? ' com-quiz' : ''}"><div class="fa-lado">${aulaN ? `<p class="fa-onde">Aula ${aulaN}</p>` : ''}${quiz ? '<p class="fa-dica">Responda o teste ao lado. Depois, marque a aula e siga para a próxima.</p>' : ''}</div></div>`;
  const grade = $('.fa-grade', fim), lado = $('.fa-lado', fim);
  if (quiz) grade.prepend(quiz);
  lado.append(concluir);
  if (rodape) lado.append(rodape);
  art.append(fim);
  if (sobra && sobra !== art && !sobra.children.length && !sobra.textContent.trim()) sobra.remove();
  fim.addEventListener('quiz-fim', () => { fim.classList.add('quiz-feito'); const d = $('.fa-dica', fim); if (d) d.textContent = 'Teste feito. Marque a aula como concluída e siga.'; });
}
window.addEventListener('bancada:perfil-salvo', () => desenharLista());
document.addEventListener('click', async e => {
  const tog = e.target.closest?.('[data-sync-toggle]');
  if (tog) {
    const box = $('#progresso-global [data-sync-box]');
    if (box) box.hidden = !box.hidden;
    return;
  }
  const cop = e.target.closest?.('[data-sync-copiar]');
  if (cop) {
    const msg = $('#progresso-global [data-sync-msg]');
    const inp = $('#progresso-global [data-sync-input]');
    let pratica = [];
    try { pratica = JSON.parse(localStorage.getItem('bancada-pratica') || '[]'); } catch { pratica = []; }
    const payload = { v: 1, l: [...lidas], p: pratica };
    const code = 'BNC1:' + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    if (inp) inp.value = code;
    try { await navigator.clipboard.writeText(code); if (msg) msg.textContent = 'Código copiado! Guarde ou cole em outro computador para restaurar.'; }
    catch { if (msg) msg.textContent = 'Código gerado no campo ao lado. Selecione e copie.'; }
    return;
  }
  const imp = e.target.closest?.('[data-sync-importar]');
  if (imp) {
    const msg = $('#progresso-global [data-sync-msg]');
    const inp = $('#progresso-global [data-sync-input]');
    const raw = (inp?.value || '').trim();
    try {
      if (!raw.startsWith('BNC1:')) throw new Error('formato');
      const dados = JSON.parse(decodeURIComponent(escape(atob(raw.slice(5)))));
      if (!Array.isArray(dados.l)) throw new Error('invalido');
      dados.l.forEach(r => { if (typeof r === 'string') lidas.add(r); });
      salvarLidas();
      if (Array.isArray(dados.p) && dados.p.length) {
        let atual = [];
        try { atual = JSON.parse(localStorage.getItem('bancada-pratica') || '[]'); } catch { atual = []; }
        const merged = [...new Set([...(Array.isArray(atual) ? atual : []), ...dados.p])];
        try { localStorage.setItem('bancada-pratica', JSON.stringify(merged)); } catch {}
      }
      desenharLista();
      if (msg) msg.textContent = `Progresso importado (${lidas.size} aulas concluídas).`;
    } catch {
      if (msg) msg.textContent = 'Código inválido. Confira se copiou a linha completa começando com BNC1:.';
    }
  }
});
$('#trilhas-filtros')?.addEventListener('click', e => {
  const b = e.target.closest('[data-trilha-filtro]');
  if (!b) return;
  $$('#trilhas-filtros [data-trilha-filtro]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  desenharLista();
});
$('#inicio-trilhas-filtros')?.addEventListener('click', e => {
  const b = e.target.closest('[data-trilha-filtro-home]');
  if (!b) return;
  $$('#inicio-trilhas-filtros [data-trilha-filtro-home]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  desenharLista();
});

// busca global (Ctrl+K) reunindo trilhas, aulas, prática, peças e glossário
montarBusca([
  { tipo: 'Prática', titulo: 'Central de Chamados (GLPI)', sub: 'Investigue pistas, acesse máquinas remotamente e resolva 10 casos reais', rota: 'pratica', prio: 0, destaque: true },
  { tipo: 'Consulta', titulo: 'Cola rápida do dia a dia', sub: 'Cores T568A, teclas de BIOS, portas TCP, cmd × bash e faixas IP', rota: 'cola', prio: 0, destaque: true },
  ...TRILHAS.map(t => ({ tipo: 'Trilha', titulo: t.titulo, sub: t.resumo, rota: t.rota, prio: 1, destaque: ['manutencao', 'rede', 'comandos', 'sistema'].includes(t.id) })),
  ...Object.entries(MODULOS).flatMap(([lista, itens]) => itens.filter(([r, , , , breve]) => r && !breve).map(([r, tit, txt]) => ({
    tipo: 'Aula', titulo: tit, sub: txt, tags: SECAO_MOD[lista]?.[1] || '', rota: r, prio: 2,
    destaque: ['sys-2', 'infra-andar', 'lab-terminal'].includes(r),
  }))),
  ...CASOS.map(c => ({ tipo: 'Caso', titulo: c.titulo, sub: `${c.area} · ${c.dificuldade}`, tags: c.cenario, rota: 'pratica', prio: 3 })),
  ...PECAS.map(p => ({ tipo: 'Peça', titulo: p.nome, sub: p.texto, rota: 'peca-' + p.id, prio: 4 })),
  ...TERMOS.map(([t, c, d, r, , aliases]) => ({
    tipo: 'Glossário', titulo: t, sub: d, tags: (aliases || []).join(' ') + ' ' + c,
    rota: r || 'glossario', buscarGlossario: r ? '' : t, prio: 5,
  })),
]);

// ---------- rotas ----------
// Carregamento sob demanda de todos os simuladores pesados (code-splitting)
const loaders = {};
const lazy = (chave, fn) => (loaders[chave] ||= fn());
const ALIAS_ROTA = {
  manutencoes: 'trilha-sistema',
  'trilha-manutencao': 'trilha-sistema',
  'trilha-notebooks': 'trilha-sistema',
  'trilha-bancada': 'trilha-sistema',
  'sys-drivers': 'sys-particoes',
  guias: 'trilhas',
  aulas: 'trilhas',
  laboratorios: '3d',
  'desk-2': 'desk-1',
  'desk-5': 'desk-4',
  boot: 'desk-6',
  'desk-8': 'desk-7',
  'desk-9': 'desk-7',
  'web-sql': 'db-consultas',
};
function rota() {
  let h = location.hash.slice(1);
  if (h === '') h = 'inicio';
  if (ALIAS_ROTA[h]) h = ALIAS_ROTA[h];
  const ehPeca = h.startsWith('peca-') && montarDetalhe($('[data-rota="peca"]'), h.slice(5), DETALHE);
  const alvo = $(`[data-rota="${ehPeca ? 'peca' : h}"]`);
  if (!alvo) { if (!document.getElementById(h)) location.hash = '#inicio'; return; }
  const mudou = alvo.hidden || ehPeca;
  $$('[data-rota]').forEach(s => { s.hidden = s !== alvo; });
  const atual = h === 'pratica' ? '3d' : (h === 'pecas' || ehPeca || h === 'trilhas' || h.startsWith('trilha-') || ROTAS_MOD[h]) ? 'trilhas' : h;
  $$('[data-nav]').forEach(a => (a.dataset.nav === atual ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  if (ROTAS_MOD[h]) salvarUltimaAula(h);
  paginaVista(ehPeca ? 'peca' : h);
  if (h === 'apoie') carregarIssues();
  if ($('[data-bancada-desafio]', alvo)) lazy('bancada', () => import('./bancadaDesafio.js')).then(m => m.montarBancadasDesafio(alvo));
  if ($('[data-git-sim]', alvo)) lazy('git', () => import('./gitSim.js')).then(m => m.montarGitSim(alvo));
  if ($('[data-sql-sim]', alvo)) lazy('sql', () => import('./sqlSim.js')).then(m => m.montarSqlSim(alvo));
  if ($('[data-docker-sim]', alvo)) lazy('docker', () => import('./dockerSim.js')).then(m => m.montarDockerSim(alvo));
  if ($('[data-uml-sim]', alvo)) lazy('uml', () => import('./umlSim.js')).then(m => m.montarUmlSim(alvo));
  if ($('[data-http-sim]', alvo)) lazy('http', () => import('./httpSim.js')).then(m => m.montarHttpSim(alvo));
  if ($('[data-seg-sim]', alvo)) lazy('seg', () => import('./segSim.js')).then(m => m.montarSegSim(alvo));
  if ($('[data-poo-sim]', alvo)) lazy('poo', () => import('./pooSim.js')).then(m => m.montarPooSim(alvo));
  if ($('[data-terminal]', alvo)) lazy('terminal', () => import('./terminal.js')).then(m => m.montarTerminais(alvo));
  if ($('#sim-ad, [data-sim-ad]', alvo)) lazy('ad', () => import('./adSim.js')).then(m => m.montarAdSim(alvo));
  if ($('#pratica-app, [data-sim-pratica]', alvo)) lazy('pratica', () => import('./praticaUI.js')).then(m => m.montarPratica(alvo));
  if ($('#sim-bios, [data-sim-bios], #checklist-pos', alvo)) lazy('bios', () => import('./biosSim.js')).then(m => { m.montarBiosSim(alvo); m.montarChecklistPos(alvo); });
  if ($('#decifrador-help', alvo)) lazy('help', () => import('./helpDecoder.js')).then(m => m.montarHelpDecoder(alvo));
  if ($('#quiz-linux', alvo) && !$('#quiz-linux', alvo).dataset.montado) {
    $('#quiz-linux', alvo).dataset.montado = '1';
    lazy('linuxQuiz', () => import('./linuxQuiz.js')).then(m => m.montarLinuxQuiz(alvo));
  }
  if ($('#sim-controladora', alvo)) lazy('controladora', () => import('./controladoraUI.js')).then(m => m.montarControladora(alvo));
  if ($('#sim-nat', alvo) && !$('#sim-nat', alvo).dataset.montado) {
    $('#sim-nat', alvo).dataset.montado = '1';
    lazy('nat', () => import('./natSim.js')).then(m => m.montarNatSim());
  }
  if ($('[data-desafio]', alvo)) lazy('desafio', () => Promise.all([import('./desafio.js'), import('./desafio.css')]).then(([m]) => m)).then(m => m.montarDesafios(alvo));
  desenharLista();
  if (mudou || !ativas.size) { desligarTudo(); $$('[data-cena]', alvo).forEach(el => ligar(el.dataset.cena)); }
  window.scrollTo(0, 0);
  if (h !== 'inicio') $('#conteudo').focus({ preventScroll: true });
  document.title = h === 'inicio' ? 'Bancada: TI na prática no dia a dia' : (alvo.querySelector('h1')?.textContent || 'Bancada') + ' | Bancada';
}
window.addEventListener('hashchange', rota);
// mede o que mais chama atenção: primeiro toque em cada cena 3D e cliques vindos da vitrine
const cenasTocadas = new Set();
document.addEventListener('pointerdown', (e) => {
  const c = e.target.closest?.('[data-cena]')?.dataset.cena;
  if (c && !cenasTocadas.has(c)) { cenasTocadas.add(c); evento('Cena 3D', { cena: c, aula: location.hash.slice(1) }); }
});
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('[data-vitrine]');
  if (a) evento('Vitrine 3D', { destino: a.getAttribute('href').slice(1) });
  const fig = e.target.closest?.('.aula figure.il');
  if (fig && !fig.closest('.vt-prev') && fig.querySelector('svg')) {
    let lb = $('#svg-lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'svg-lightbox';
      lb.className = 'svg-lightbox';
      lb.hidden = true;
      lb.innerHTML = '<div class="svg-lightbox-box" role="dialog" aria-modal="true" aria-label="Figura ampliada"><div class="svg-lightbox-topo"><p data-lb-cap></p><button type="button" class="bt claro peq" data-lb-fechar>Fechar (Esc)</button></div><div class="il" data-lb-svg style="margin:0;padding:0;border:0;background:transparent"></div></div>';
      document.body.appendChild(lb);
      lb.addEventListener('click', ev => { if (ev.target === lb || ev.target.closest('[data-lb-fechar]')) lb.hidden = true; });
      window.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !lb.hidden) lb.hidden = true; });
    }
    const svgClone = fig.querySelector('svg').cloneNode(true);
    svgClone.removeAttribute('style');
    $('[data-lb-svg]', lb).replaceChildren(svgClone);
    $('[data-lb-cap]', lb).textContent = fig.querySelector('figcaption')?.textContent || '';
    lb.hidden = false;
  }
});
rota();
