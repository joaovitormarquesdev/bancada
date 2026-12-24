// O conserto de cada chamado, feito depois de escolher o caminho certo.
// terminal: comandos em ordem (ou em qualquer ordem, com livre). painel: campos para acertar. ordem: gestos na sequência.
const t = (janela, prompt, pede, passos, resto = {}) => ({ tipo: 'terminal', janela, prompt, pede, passos, ...resto });
const p = (janela, pede, campos, resto = {}) => ({ tipo: 'painel', janela, pede, campos, ...resto });
const o = (janela, pede, passos, extras) => ({ tipo: 'ordem', janela, pede, passos, extras });
// comando: [aceita, exemplo, saída, próximo prompt]
const c = (re, ex, sai = '', prompt) => ({ re, ex, sai, prompt });
// campo com lista: valor certo e explicação de cada valor errado
const sel = (nome, op, v, ok, dica) => ({ nome, op, v, ok: x => [].concat(ok).includes(x) || dica });
const txt = (nome, v, ok) => ({ nome, v, ok });
const limpa = x => x.trim().toUpperCase().replace(/:/g, '-');
const fim = ip => { const m = ip.trim().match(/^192\.168\.0\.(\d{1,3})$/); return m && +m[1] > 0 && +m[1] < 255 ? +m[1] : 0; };

export const CONSERTOS = {
  'pc-sem-internet': { prova: 'C:\\Users\\carla>ping -n 2 192.168.0.1\nResposta de 192.168.0.1: bytes=32 tempo<1ms TTL=64\nResposta de 192.168.0.1: bytes=32 tempo<1ms TTL=64', etapas: [
    p('Rack da sala · SW-FIN-01', 'Encaixe o patch cord do ponto 07 no lugar certo.', [
      sel('Patch cord do ponto 07', ['Solto no rack', 'Porta 05', 'Porta 06', 'Porta 07', 'Porta 08'], 'Solto no rack', 'Porta 07', 'O LED da mesa da Carla continua apagado. As portas 05, 06 e 08 já têm dono, e o ponto dela é o 07.')], { botao: 'Encaixar' }),
    t('Prompt de Comando · FIN-PC07', 'C:\\Users\\carla>', 'O LED acendeu. Peça um endereço novo ao DHCP.', [
      c(/^ipconfig \/renew( \S+)?$/i, 'ipconfig /renew', 'Endereço IPv4 . . . . . . . . : 192.168.0.27\nMáscara de Sub-rede . . . . . : 255.255.255.0\nGateway Padrão. . . . . . . . : 192.168.0.1')], { errados: [
      [/^ipconfig( \/all)?$/i, 'Endereço IPv4 de Configuração Automática : 169.254.42.11', 'Esse comando só mostra o endereço. Falta a opção que renova a concessão.'],
      [/^ipconfig \/release$/i, 'Endereço IPv4 liberado.', 'Você soltou o endereço. Agora peça um novo.']] }),
  ] },
  'loop-switch': { prova: 'C:\\>ping -n 20 192.168.0.1\nMínimo = 0ms, Máximo = 1ms, Média = 0ms\nPerdidos = 0 (0% de perda)', etapas: [
    p('Rack da Sala 02 · SW-CORP-01', 'Qual cabo você retira?', [
      sel('Cabo a retirar', ['Escolha', 'Azul: porta 1 ao roteador', 'Cinza: porta 5 ao patch panel', 'Amarelo: porta 11 à porta 14', 'Preto: porta 24 ao access point'], 'Escolha', 'Amarelo: porta 11 à porta 14', 'Os LEDs continuam piscando juntos. Procure o cabo que sai do switch e volta para o mesmo switch.')], { botao: 'Retirar' }),
    t('Console · SW-CORP-01', 'SW-CORP-01#', 'A rede voltou. Ligue o spanning tree na VLAN 1 para um laço não derrubar tudo de novo.', [
      c(/^conf(igure)?( t(erminal)?)$/i, 'configure terminal', '', 'SW-CORP-01(config)#'),
      c(/^spanning-tree vlan 1$/i, 'spanning-tree vlan 1', 'Spanning tree ativo na VLAN 1')], { errados: [
      [/^spanning-tree/i, '% Comando incompleto ou no modo errado', 'Entre no modo de configuração primeiro e informe a VLAN.']] }),
  ] },
  'impressora-dhcp': { prova: 'Página de teste impressa.\nFila: 0 documentos\nImpressora: Pronta', etapas: [
    p('Roteador 192.168.0.1 · Reserva de DHCP', 'Crie a reserva para a impressora.', [
      txt('Endereço MAC', '', x => limpa(x) === '3C-2A-F4-18-9B-02' || 'Esse não é o MAC da impressora. Ele aparece na folha de rede que ela imprime.'),
      txt('Endereço IP', '', x => !fim(x) ? 'Use um endereço da rede 192.168.0.x.' : [1, 34, 41].includes(fim(x)) ? 'Esse endereço já é de outro aparelho. Escolha um livre.' : true)], { botao: 'Salvar reserva' }),
    p('REC-PC02 · Porta da impressora', 'Aponte o Windows para o endereço que você reservou.', [
      txt('IP da porta TCP/IP', '192.168.0.41', (x, antes) => x.trim() === antes[0][1].trim() || `O Windows precisa usar o mesmo endereço da reserva: ${antes[0][1].trim()}.`)], { botao: 'Aplicar' }),
  ] },
  'pc-sem-video': { prova: 'Monitor: 1920 x 1080, 60 Hz\nEntrada: HDMI\nImagem na tela', etapas: [
    p('Atrás do gabinete · COM-PC11', 'Ligue o cabo HDMI na saída certa.', [
      sel('Cabo HDMI do monitor', ['Placa-mãe, em cima', 'Placa de vídeo, embaixo', 'Solto'], 'Placa-mãe, em cima', 'Placa de vídeo, embaixo', 'O monitor segue em "Sem sinal". Com placa de vídeo dedicada, a saída que funciona é a dela.')], { botao: 'Encaixar' }),
  ] },
  'notebook-tela-apagada': { prova: 'A tela interna acendeu com brilho normal.\nCausa: conector do cabo flat mal encaixado na placa.', etapas: [
    o('Bancada · RH-NB03', 'Faça os passos na ordem segura para mexer no cabo da tela.', ['Desligar e tirar o carregador', 'Abrir a base e desconectar a bateria', 'Soltar e reencaixar o cabo flat da tela', 'Religar a bateria e testar a tela'], [
      ['Trocar o SSD', 'O Windows aparece no monitor externo. O SSD está bom.'], ['Regravar a BIOS', 'O notebook passa da BIOS e chega ao login. Não há por que correr esse risco.']]),
  ] },
  'pilha-cmos-boot': { prova: 'Windows Boot Manager encontrado\nCarregando o Windows...\nTela de login', etapas: [
    p('BIOS · DIR-PC01', 'Ajuste a BIOS, salve e reinicie.', [
      sel('Boot Mode', ['Legacy / CSM', 'UEFI'], 'Legacy / CSM', 'UEFI', 'Reboot and Select proper Boot device. O disco é GPT, e o modo Legacy não sabe iniciar por ele.'),
      sel('SATA Mode', ['AHCI', 'RAID'], 'AHCI', 'AHCI', 'Esse item estava certo. Mudar o modo do controlador pode dar tela azul na partida.'),
      sel('Boot Option #1', ['Pendrive USB', 'Windows Boot Manager', 'Rede (PXE)'], 'Pendrive USB', 'Windows Boot Manager', 'O PC procurou o sistema no lugar errado. O Windows inicia pelo Windows Boot Manager.'),
      sel('Data e hora', ['01/01/2020 00:14', 'Hoje, hora certa'], '01/01/2020 00:14', 'Hoje, hora certa', 'Com a data em 2020, sites seguros e o login no domínio falham. Acerte também.')], { botao: 'Salvar e reiniciar', escuro: true }),
  ] },
  'falha-dns': { prova: 'C:\\Users\\juliana>ping -n 1 google.com\nDisparando google.com com 32 bytes de dados:\nResposta: bytes=32 tempo=15ms TTL=117', etapas: [
    p('Propriedades de TCP/IPv4 · EXP-PC04', 'Corrija o DNS da placa de rede.', [
      sel('Endereço IP', ['Obter automaticamente', 'Usar o seguinte'], 'Obter automaticamente', 'Obter automaticamente', 'O endereço IP já estava funcionando. Deixe no automático.'),
      sel('Servidor DNS', ['Obter automaticamente', 'Usar os seguintes'], 'Usar os seguintes', ['Obter automaticamente', 'Usar os seguintes'], ''),
      txt('DNS preferencial', '192.168.0.99', (x, _, v) => v[1] === 'Obter automaticamente' || /^(1\.1\.1\.1|1\.0\.0\.1|8\.8\.8\.8|8\.8\.4\.4|9\.9\.9\.9)$/.test(x.trim()) || 'Esse servidor não responde às consultas. Volte para o automático ou use um DNS que você testou.')], { botao: 'OK' }),
    t('Prompt de Comando · EXP-PC04', 'C:\\Users\\juliana>', 'Limpe o cache de DNS do Windows.', [
      c(/^ipconfig \/flushdns$/i, 'ipconfig /flushdns', 'Configuração de IP do Windows\nLiberação do Cache do DNS Resolver bem-sucedida.')]),
  ] },
  'pasta-acesso-negado': { prova: 'C:\\Users\\patricia.gomes>echo teste > \\\\SRV-ARQ01\\Financeiro\\teste.txt\nC:\\Users\\patricia.gomes>dir /b \\\\SRV-ARQ01\\Financeiro\\teste.txt\nteste.txt', etapas: [
    p('SRV-ARQ01 · Permissões de Compartilhamento', 'Libere a gravação para o grupo, só com o necessário.', [
      sel('Grupo', ['Todos', 'GRP_Financeiro', 'Admins. do Domínio'], 'Todos', 'GRP_Financeiro', 'A permissão deve ir para o grupo do setor. Liberar para outro grupo abre a pasta para quem não precisa ou não ajuda a Patrícia.'),
      sel('Leitura', ['Permitir', 'Não marcado'], 'Permitir', 'Permitir', 'Sem Leitura ela nem abre as planilhas.'),
      sel('Alterar', ['Permitir', 'Não marcado'], 'Não marcado', 'Permitir', 'Acesso negado ao salvar. Falta a permissão que grava pela rede.'),
      sel('Controle Total', ['Permitir', 'Não marcado'], 'Não marcado', 'Não marcado', 'Funcionaria, mas o grupo também poderia mudar as permissões. Alterar já basta para salvar.')], { botao: 'Aplicar' }),
  ] },
  'spooler-travado': { prova: 'Fila de impressão: 0 documentos\nPágina de teste: impressa\nServiço Spooler: em execução', etapas: [
    t('Prompt de Comando (Administrador) · COM-PC05', 'C:\\Windows\\System32>', 'Pare o serviço, limpe a pasta de spool e ligue o serviço de novo.', [
      c(/^(net stop|sc stop) ("?spooler"?)$/i, 'net stop spooler', 'O serviço de Spooler de Impressão foi finalizado com êxito.'),
      c(/^del( \/[qfs])* "?(c:|%systemroot%|%windir%)?(\\windows\\system32)?(\\system32)?\\spool\\printers\\\*(\.\*)?"?( \/[qfs])*$/i, 'del /Q C:\\Windows\\System32\\spool\\PRINTERS\\*.*', '30 arquivos excluídos.'),
      c(/^(net start|sc start) ("?spooler"?)$/i, 'net start spooler', 'O serviço de Spooler de Impressão foi iniciado com êxito.')], { errados: [
      [/^del/i, 'O arquivo já está sendo usado por outro processo.', 'Pare o Spooler antes e confira o caminho: C:\\Windows\\System32\\spool\\PRINTERS.'],
      [/^net start/i, 'O serviço solicitado já foi iniciado.', 'Ainda falta uma etapa antes de ligar o serviço.']] }),
  ] },
  'email-spam-dns': { prova: 'Authentication-Results: destino.example\n  spf=pass (203.0.113.50)\n  dkim=pass (default)\n  dmarc=pass\nPasta: Caixa de entrada', etapas: [
    p('Zona DNS · empresa.com.br', 'Corrija o SPF para o servidor novo.', [
      txt('TXT em empresa.com.br', 'v=spf1 ip4:198.51.100.20 -all', x => !/^v=spf1 /.test(x.trim()) ? 'O registro precisa começar com v=spf1.' : !/ ip4:203\.0\.113\.50( |$)/.test(x.trim()) ? 'O IP do servidor novo ainda não está autorizado. Use ip4: e o endereço dele.' : !/ [-~]all$/.test(x.trim()) ? 'Termine com -all ou ~all, para recusar os servidores que não estão na lista.' : true)], { botao: 'Salvar registro' }),
    p('Zona DNS · Novo registro', 'Publique o DKIM, com o seletor default.', [
      txt('Nome', '', x => /^default\._domainkey(\.empresa\.com\.br\.?)?$/i.test(x.trim()) || 'O nome do DKIM é o seletor, seguido de ._domainkey.'),
      sel('Tipo', ['A', 'CNAME', 'MX', 'TXT'], 'A', 'TXT', 'A chave é um texto, e esse tipo não guarda texto.'),
      sel('Conteúdo', ['Escolha', 'Chave privada do servidor', 'Chave pública do servidor'], 'Escolha', 'Chave pública do servidor', 'No DNS vai a chave pública. A privada fica só no servidor de e-mail, para assinar as mensagens.')], { botao: 'Publicar' }),
  ] },
  'vlan-errada': { prova: 'C:\\Users\\bianca>ipconfig /renew\nEndereço IPv4 . . . . . : 192.168.10.112\nGateway Padrão. . . . . : 192.168.10.1\nSistema da contabilidade: conectado', etapas: [
    t('SSH · SW-AND2', 'SW-AND2#', 'Passe a porta Gi0/18 para a VLAN 10 e salve a configuração.', [
      c(/^conf(igure)?( t(erminal)?)$/i, 'configure terminal', '', 'SW-AND2(config)#'),
      c(/^int(erface)? ?(gi(gabitethernet)?) ?0\/18$/i, 'interface Gi0/18', '', 'SW-AND2(config-if)#'),
      c(/^sw(itchport)? ac(cess)? vl(an)? 10$/i, 'switchport access vlan 10', ''),
      c(/^(end|do wr(ite)?( memory)?)$/i, 'end', '', 'SW-AND2#'),
      c(/^(wr(ite)?( mem(ory)?)?|copy run(ning-config)? start(up-config)?)$/i, 'write memory', 'Configuração salva.\n[OK]')], { errados: [
      [/^int/i, '% Interface diferente da P-18', 'O ponto da Bianca é a porta 18. Entre nela depois do configure terminal.'],
      [/vlan \d+$/i, '% VLAN incorreta para este ponto', 'Veja no show vlan brief qual é o número da rede CORPORATIVO.']] }),
  ] },
  'ip-duplicado': { prova: 'arp -a (duas vezes)\n192.168.0.60   b4-2e-99-51-7d-20   dinâmico\n192.168.0.60   b4-2e-99-51-7d-20   dinâmico\nConflitos na última hora: 0', etapas: [
    p('Relógio de ponto · Menu de rede', 'Dê ao relógio um endereço que o DHCP nunca entregue.', [
      sel('Modo', ['IP fixo', 'DHCP'], 'IP fixo', 'IP fixo', 'No automático o endereço dele mudaria, e o sistema de ponto perderia o relógio. Só serviria com uma reserva.'),
      txt('Endereço IP', '192.168.0.60', x => { const n = fim(x); return !n ? 'Use um endereço da rede 192.168.0.x.' : n === 60 ? 'Esse é o endereço do PC do Otávio. O conflito continua.' : n >= 20 && n <= 150 ? 'Esse endereço está na faixa do DHCP, de .20 a .150. Um dia outro aparelho pode receber o mesmo.' : [1, 4, 10].includes(n) ? 'Esse endereço já é de um equipamento da rede. Escolha um livre.' : true; }),
      txt('Máscara', '255.255.255.0', x => x.trim() === '255.255.255.0' || 'A máscara da rede é 255.255.255.0.')], { botao: 'Gravar', escuro: true }),
  ] },
  'disco-cheio': { prova: 'suporte@srv-app01:~$ df -h /\nSist. Arq.   Tam. Usado Disp. Uso% Montado em\n/dev/sda2     49G   12G   35G  26% /\n\nPedido 88121 gravado.', etapas: [
    t('SSH · suporte@srv-app01', 'suporte@srv-app01:~$', 'Esvazie /var/log/entregas/entregas.log sem apagar o arquivo.', [
      c(/^sudo truncate (-s ?0|--size[= ]0) \/var\/log\/entregas\/entregas\.log$/, 'sudo truncate -s 0 /var/log/entregas/entregas.log', '')], { errados: [
      [/^(sudo )?rm /, '', 'O nome some da pasta, mas a aplicação ainda segura o arquivo aberto e o espaço não volta. Use truncate com tamanho 0.'],
      [/^truncate /, 'truncate: não foi possível abrir: Permissão negada', 'O arquivo é da aplicação. Esse comando precisa de sudo.'],
      [/^sudo truncate/, 'truncate: operando inválido', 'Confira o tamanho (-s 0) e o caminho completo do arquivo.']] }),
    p('Editor · configuração do log', 'Agora impeça que ele cresça de novo.', [
      sel('Nível do log da aplicação', ['debug', 'info', 'desligado'], 'debug', 'info', 'Em debug, ele grava 37 GB em três semanas. Desligado, você fica cego no próximo erro. O meio-termo é info.'),
      sel('logrotate: girar', ['nunca', 'daily', 'yearly'], 'nunca', 'daily', 'Nesse ritmo o arquivo cresceria demais antes de girar.'),
      sel('logrotate: manter', ['7 arquivos', '3650 arquivos'], '3650 arquivos', '7 arquivos', 'Guardar dez anos de log encheria o disco outra vez.')], { botao: 'Salvar', escuro: true }),
  ] },
  'portal-502': { prova: 'NAMES         STATUS\nportal-nginx  Up 12 hours\nportal-api    Up 9 seconds\nportal-db     Up 12 hours\n\nGET / : 200 OK', etapas: [
    p('Editor · /opt/portal/.env', 'O time mandou o valor: https://pagamento.example.com. Acrescente a linha que falta.', [
      txt('Linha 1', 'DB_HOST=portal-db', x => x.trim() === 'DB_HOST=portal-db' || 'Essa linha já estava certa. Volte para DB_HOST=portal-db.'),
      txt('Linha 2', '', x => /^PAGAMENTO_URL="?https:\/\/pagamento\.example\.com\/?"?$/.test(x.trim()) || 'Escreva NOME=valor, sem espaço em volta do igual. O nome é o que apareceu no log da API.')], { botao: 'Salvar', escuro: true }),
    t('SSH · /opt/portal', 'suporte@srv-web01:/opt/portal$', 'Recrie o contêiner da API com o .env novo.', [
      c(/^(sudo )?docker[ -]compose up -d( --force-recreate)?( portal-api)?$/, 'docker compose up -d', '[+] Running 3/3\n ✔ Container portal-db     Running\n ✔ Container portal-nginx  Running\n ✔ Container portal-api    Started')], { errados: [
      [/restart/, 'portal-api\n(o log repete: PAGAMENTO_URL não definida)', 'O restart usa o contêiner antigo, com as variáveis antigas. É preciso recriar.'],
      [/compose up$/, '', 'Sem -d, o terminal fica preso aos logs e o serviço para quando você sai.']] }),
  ] },
  'certificado-vencido': { prova: 'suporte@srv-loja:~$ sudo certbot certificates\n  Domains: loja.example.com\n  Expiry Date: daqui a 89 dias (VALID)\n\nNavegador: conexão segura', etapas: [
    t('SSH · suporte@srv-loja', 'suporte@srv-loja:~$', 'Abra a porta que a validação usa e renove o certificado.', [
      c(/^sudo ufw allow (80(\/tcp)?|http|'nginx full'|"nginx full")$/i, 'sudo ufw allow 80/tcp', 'Regra adicionada'),
      c(/^sudo certbot renew( --force-renewal)?$/, 'sudo certbot renew', 'Congratulations, all renewals succeeded:\n  /etc/letsencrypt/live/loja.example.com/fullchain.pem (success)')], { errados: [
      [/certbot renew/, 'Challenge failed: Timeout during connect (likely firewall problem)', 'A validação ainda não chega ao servidor. Libere a porta 80 antes, e use sudo.'],
      [/ufw disable/, '', 'Isso exporia todas as portas do servidor. Libere só a que falta.'],
      [/ufw allow/, 'ERRO: regra não resolve a validação', 'O endereço do desafio começa com http://. Qual porta ele usa? Lembre do sudo.']] }),
  ] },
  'conta-bloqueada': { prova: 'LockedOut     : False\nBadLogonCount : 0\nWi-Fi do celular: conectado\nBloqueios nas últimas 2 horas: 0', etapas: [
    p('Celular do Vinícius · Wi-Fi corporativo', 'Corrija a origem das tentativas.', [
      sel('Usuário', ['vinicius.porto', 'administrador'], 'vinicius.porto', 'vinicius.porto', 'Cada pessoa entra com a própria conta. Nunca deixe a do administrador em um celular.'),
      sel('Senha salva', ['Senha antiga', 'Senha nova'], 'Senha antiga', 'Senha nova', 'O celular continua errando a senha, e a conta vai bloquear outra vez.')], { botao: 'Conectar' }),
    t('PowerShell · SRV-DC01', 'PS C:\\>', 'Agora desbloqueie a conta vinicius.porto no AD.', [
      c(/^unlock-adaccount (-identity )?["']?vinicius\.porto["']?$/i, 'Unlock-ADAccount vinicius.porto', '')], { errados: [
      [/^enable-adaccount/i, '', 'Enable reativa uma conta desativada. A dele está bloqueada, que é outra coisa.'],
      [/^unlock-adaccount/i, 'Unlock-ADAccount: não é possível localizar o objeto', 'Informe o nome de usuário completo: vinicius.porto.']] }),
  ] },
  'ransomware-inicio': { prova: 'Get-SmbOpenFile: nenhum arquivo aberto por 192.168.10.71\nNovos arquivos .lockd nos últimos 5 minutos: 0\nPróximo passo: investigar a origem e restaurar o backup das 12:00', etapas: [
    p('JUR-PC02 e conta debora.lins', 'Contenha o ataque agora.', [
      sel('Cabo de rede', ['Conectado', 'Retirado'], 'Conectado', 'Retirado', 'O PC ainda alcança a pasta do setor e segue criptografando.'),
      sel('Wi-Fi', ['Ligado', 'Desligado'], 'Ligado', 'Desligado', 'Sem o cabo, o Windows passou para o Wi-Fi sozinho. O ataque continua por ali.'),
      sel('Energia do PC', ['Deixar ligado', 'Desligar'], 'Deixar ligado', 'Deixar ligado', 'Desligar apaga a memória, onde podem estar a chave e os rastros. Isole sem desligar.'),
      sel('Conta debora.lins', ['Ativa', 'Bloqueada'], 'Ativa', 'Bloqueada', 'A senha dela pode ter vazado e servir em outra máquina. Bloqueie a conta também.')], { botao: 'Aplicar' }),
  ] },
  'pc-superaquece': { prova: 'Repouso: 38 °C\nExportando vídeo por 10 minutos: 72 °C\nDesligamentos: 0', etapas: [
    o('Bancada · MKT-PC01', 'Refaça a montagem do cooler na ordem certa.', ['Desligar, tirar da tomada e soltar o cooler', 'Limpar a pasta térmica velha', 'Aplicar pasta térmica nova', 'Prender os quatro pinos em X', 'Ligar o cabo da ventoinha e medir a temperatura'], [
      ['Trocar a fonte', 'A fonte ficou estável em carga. Ela não é a causa.'], ['Aproveitar a pasta velha', 'A pasta que perdeu o contato fica com bolhas de ar e conduz mal o calor.']]),
  ] },
  'notebook-nao-carrega': { prova: 'Em uso, na tomada:\n14:40  bateria 38%\n15:10  bateria 59%\nCarregando', etapas: [
    p('Armário de carregadores', 'Escolha o carregador para o TRE-NB05.', [
      sel('Tensão', ['Escolha', '19,5 V', '20 V', '24 V'], 'Escolha', '19,5 V', 'A tensão precisa ser a da etiqueta do notebook: 19,5 V.'),
      sel('Potência', ['Escolha', '45 W', '65 W', '90 W'], 'Escolha', '90 W', 'O notebook pede 90 W. Com menos, a bateria completa a diferença e continua caindo.')], { botao: 'Entregar' }),
  ] },
  'consulta-lenta': { prova: 'loja=# EXPLAIN ANALYZE SELECT * FROM pedidos WHERE cpf = \'123.456.789-00\';\n Index Scan using idx_pedidos_cpf on pedidos  (rows=4)\n Execution Time: 0.081 ms', etapas: [
    t('psql · loja', 'loja=#', 'Crie o índice em pedidos(cpf) sem travar as gravações.', [
      c(/^create index concurrently( if not exists)?( \w+)? on pedidos( using btree)? ?\( ?cpf ?\) ?;$/i, 'CREATE INDEX CONCURRENTLY idx_pedidos_cpf ON pedidos (cpf);', 'CREATE INDEX')], { errados: [
      [/^create index (?!concurrently)/i, 'Cancelado: 14 gravações esperando a tabela pedidos', 'Sem CONCURRENTLY, ninguém grava pedido enquanto o índice é criado. Inclua essa palavra depois de INDEX.'],
      [/^create .*[^;]$/i, 'loja-#', 'Faltou o ponto e vírgula no fim. O psql ficou esperando o resto do comando.'],
      [/^create/i, 'ERRO: erro de sintaxe', 'O formato é CREATE INDEX CONCURRENTLY nome ON tabela (coluna);']] }),
  ] },
  'update-sem-where': { prova: 'loja=# SELECT COUNT(*), COUNT(DISTINCT telefone) FROM clientes;\n count | count\n  3414 |  3396\n\nPedidos depois das 14:58: 37 (preservados)', etapas: [
    p('Restaurar backup', 'Restaure sem tocar na base em uso.', [
      sel('Arquivo', ['loja_ontem_2300.dump', 'loja_hoje_1200.dump'], 'loja_ontem_2300.dump', 'loja_hoje_1200.dump', 'O backup de ontem não tem os cadastros desta manhã. Existe um mais novo, de antes do erro.'),
      sel('Base de destino', ['loja', 'loja_temp (nova)'], 'loja', 'loja_temp (nova)', 'Restaurar em cima da loja apagaria os 37 pedidos da tarde.')], { botao: 'Restaurar' }),
    t('psql · loja', 'loja=#', 'A tabela restaurada foi copiada para a loja como clientes_12h. Traga só os telefones, por id, em uma transação.', [
      c(/^(begin|start transaction)( transaction)?;$/i, 'BEGIN;', 'BEGIN', 'loja=*#'),
      c(/^update clientes( as)?( \w+)? set telefone ?= ?(\w+)\.telefone from clientes_12h( as)?( \w+)? where (\w+)\.id ?= ?(\w+)\.id;$/i, 'UPDATE clientes c SET telefone = b.telefone FROM clientes_12h b WHERE c.id = b.id;', 'UPDATE 3409'),
      c(/^commit;$/i, 'COMMIT;', 'COMMIT', 'loja=#')], { errados: [
      [/^update(?!.*where)/i, 'Cancelado antes de gravar', 'De novo sem WHERE. Junte as duas tabelas pelo id.'],
      [/^update/i, 'ERRO: confira a transação e o comando', 'Abra a transação com BEGIN; primeiro. Depois: UPDATE clientes c SET ... FROM clientes_12h b WHERE c.id = b.id;'],
      [/^commit/i, 'AVISO: nada para gravar ainda', 'Atualize os telefones antes de confirmar.'],
      [/[^;]$/, 'loja-#', 'Faltou o ponto e vírgula no fim.']] }),
  ] },
  'ssd-invisivel': { prova: 'Este Computador\nDisco Local (C:)  476 GB\nProjetos (D:)     931 GB livres', etapas: [
    p('Gerenciamento de Disco · PRJ-PC06', 'Prepare o SSD novo.', [
      sel('Disco', ['Disco 0 (476 GB)', 'Disco 1 (931 GB)'], 'Disco 0 (476 GB)', 'Disco 1 (931 GB)', 'Pare! O disco 0 é o do Windows, com todos os arquivos do Tiago. Confira o tamanho antes de preparar qualquer disco.'),
      sel('Estilo de partição', ['MBR', 'GPT'], 'MBR', 'GPT', 'MBR funcionaria nesse tamanho, mas é o padrão antigo. Em PC com UEFI, use GPT.'),
      sel('Sistema de arquivos', ['FAT32', 'NTFS'], 'FAT32', 'NTFS', 'FAT32 não aceita arquivo maior que 4 GB nem permissões. Para projetos, não serve.'),
      sel('Letra', ['Nenhuma', 'C:', 'D:'], 'Nenhuma', 'D:', 'Sem letra livre, o volume não aparece no Este Computador. A C: já é do Windows.')], { botao: 'Inicializar e formatar' }),
  ] },
  'ssh-chave-recusada': { prova: 'nina@dev-nb02:~$ ssh nina@192.168.10.40\nLinux srv-homolog\nnina@srv-homolog:~$', etapas: [
    t('Console · srv-homolog', 'root@srv-homolog:~#', 'Acerte a permissão da pasta .ssh e a do arquivo authorized_keys, com o caminho completo.', [
      c(/^(sudo )?chmod (0?700|u=rwx,go=) \/home\/nina\/\.ssh\/?$/, 'chmod 700 /home/nina/.ssh', ''),
      c(/^(sudo )?chmod (0?600|u=rw,go=) \/home\/nina\/\.ssh\/authorized_keys$/, 'chmod 600 /home/nina/.ssh/authorized_keys', '')], { livre: true, errados: [
      [/chmod -R/, '', 'Com -R, a pasta e o arquivo ficam com o mesmo número. A pasta precisa do x para abrir, e o arquivo não.'],
      [/chmod 777/, '', 'Foi o 777 que causou o problema.'],
      [/chmod/, '', 'A pasta usa 700, o arquivo usa 600, e o caminho começa em /home/nina.']] }),
  ] },
  'wifi-reuniao': { prova: 'C:\\>ping -n 20 192.168.10.1\nMínimo = 1ms, Máximo = 6ms, Média = 2ms\nPerdidos = 0 (0% de perda)\nConectado em: 5 GHz', etapas: [
    p('Controladora · AP-REUNIAO', 'Ajuste os rádios do access point.', [
      sel('Rádio 5 GHz', ['Desativado', 'Ativado'], 'Desativado', 'Ativado', 'Os 14 aparelhos continuam apertados no 2,4 GHz, com a faixa de 5 GHz vazia.'),
      sel('Canal em 2,4 GHz', ['1', '6', '11'], '6', ['1', '11'], 'O canal 6 tem 11 redes vizinhas. Veja na varredura quais estão mais livres.'),
      sel('Largura em 2,4 GHz', ['20 MHz', '40 MHz'], '40 MHz', '20 MHz', 'Com 40 MHz, o rádio ocupa quase toda a faixa de 2,4 GHz e bate com os vizinhos.'),
      sel('Potência', ['Automática', 'Máxima'], 'Automática', 'Automática', 'O sinal já era excelente. No máximo, ele só atrapalha os outros APs.')], { botao: 'Aplicar' }),
  ] },
};
