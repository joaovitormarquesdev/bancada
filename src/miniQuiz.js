import './miniQuiz.css';

const QUIZZES = {
  'infra-enderecos': [
    {
      pergunta: 'Um PC ficou sem internet e no ipconfig apareceu o IP 169.254.42.18. O que isso indica na hora?',
      opcoes: [
        'Que o servidor DNS está fora do ar.',
        'Que o computador pediu um IP automático e ninguém (DHCP) respondeu.',
        'Que o cabo de internet da operadora rompeu na rua.',
      ],
      correta: 1,
      explicacao: 'Endereços 169.254.x.x (APIPA) significam que o DHCP não entregou IP ao PC. Confira o cabo, a porta do switch, a VLAN ou se a faixa do DHCP lotou.',
    },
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
      pergunta: 'Você precisa colocar IP fixo numa impressora de rede. O DHCP entrega de .100 até .200. Qual escolha evita conflito?',
      opcoes: [
        'Fixar 192.168.0.120 direto na impressora, pois está no meio da faixa.',
        'Deixar sem máscara de sub-rede para o roteador escolher.',
        'Fixar 192.168.0.50 (fora da faixa do DHCP) ou criar uma reserva de DHCP pelo MAC.',
      ],
      correta: 2,
      explicacao: 'IP fixo manual deve ficar sempre fora da faixa automática do DHCP, ou controlado por reserva de MAC no servidor DHCP, para evitar dois aparelhos brigando pelo mesmo IP.',
    },
  ],
  'infra-firewall': [
    {
      pergunta: 'Você criou uma regra liberando DNS (porta 53) para Visitantes, mas colocou ela ABAIXO de uma regra que bloqueia todo tráfego deles para a rede interna. O que acontece?',
      opcoes: [
        'O DNS continua bloqueado, porque o firewall lê de cima para baixo e para na primeira regra que bater.',
        'O DNS funciona normal, porque regras de Liberar sempre vencem regras de Bloquear.',
        'O firewall mistura as duas regras e libera metade dos pacotes.',
      ],
      correta: 0,
      explicacao: 'A regra de ouro do firewall é que a ordem importa: ele avalia linha por linha de cima para baixo e executa a primeira regra que combinar com o pacote.',
    },
    {
      pergunta: 'Um gerente pediu acesso remoto (RDP) de casa para o servidor Windows da empresa. Qual é o jeito seguro de fazer?',
      opcoes: [
        'Abrir a porta 3389 direto no firewall para a internet inteira.',
        'Manter a porta 3389 fechada para fora e exigir conexão por VPN antes de abrir o RDP.',
        'Desligar o Firewall do Windows no servidor para o acesso ficar mais rápido.',
      ],
      correta: 1,
      explicacao: 'Expor a porta 3389 na internet é uma das maiores portas de entrada de ransomware. O caminho seguro é conectar primeiro na VPN e usar o RDP por dentro do túnel.',
    },
  ],
  'sys-impressoras': [
    {
      pergunta: 'Toda segunda-feira após queda de luz a impressora do setor aparece como "Offline" nos PCs. Na aba Portas está marcada uma porta WSD. Como resolver de vez?',
      opcoes: [
        'Reinstalar o Windows nos computadores do setor.',
        'Trocar para uma Standard TCP/IP Port apontando para um IP fixo da impressora.',
        'Ligar a impressora no cabo USB de um PC da recepção.',
      ],
      correta: 1,
      explicacao: 'Portas WSD perdem o rastro facilmente em redes de empresa. Configurar IP fixo (ou reserva DHCP) e usar Standard TCP/IP Port acaba com o "Offline" recorrente.',
    },
    {
      pergunta: 'Um PDF travou na fila de impressão e faz 15 minutos que está preso em "Excluindo...". Qual sequência destrava o Spooler na hora?',
      opcoes: [
        'Parar o serviço spooler, apagar os arquivos dentro da pasta PRINTERS e iniciar o spooler de novo.',
        'Apagar a pasta C:\\Windows\\System32\\spool inteira e reiniciar o monitor.',
        'Mudar o papel de parede do Windows e clicar em Cancelar mais cinco vezes.',
      ],
      correta: 0,
      explicacao: 'Rodar net stop spooler, limpar apenas os arquivos dentro de C:\\Windows\\System32\\spool\\PRINTERS e rodar net start spooler zera a fila travada em segundos.',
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
      pergunta: 'Você quer copiar um arquivo de log chamado erro.log do seu PC para a pasta /tmp de um servidor Linux via túnel seguro (porta 22). Qual comando usar?',
      opcoes: [
        'scp erro.log suporte@192.168.10.20:/tmp/',
        'telnet erro.log 192.168.10.20',
        'ping -c 4 erro.log 192.168.10.20',
      ],
      correta: 0,
      explicacao: 'O scp (Secure Copy) usa a mesma autenticação e o mesmo túnel criptografado do SSH na porta 22 para enviar ou baixar arquivos pela rede.',
    },
    {
      pergunta: 'Ao configurar login sem senha com par de chaves SSH (Ed25519), qual arquivo você copia para o servidor remoto?',
      opcoes: [
        'A chave privada (id_ed25519), porque ela é a mais forte.',
        'A chave pública (id_ed25519.pub), mantendo a chave privada guardada só no seu PC.',
        'As duas chaves juntas dentro da pasta /tmp do servidor.',
      ],
      correta: 1,
      explicacao: 'A chave pública (.pub) é o cadeado que vai para o servidor (authorized_keys). A chave privada nunca deve sair do seu computador.',
    },
  ],
  'srv-email': [
    {
      pergunta: 'Os clientes recebem os e-mails da empresa, mas quase tudo está caindo direto na caixa de Spam depois que trocaram o sistema de envio. Qual registro DNS conferir primeiro?',
      opcoes: [
        'O registro SPF (TXT com v=spf1) e o DKIM, para ver se o novo servidor está autorizado.',
        'O papel de parede do servidor de arquivos.',
        'Apenas o cabo de rede do Outlook do financeiro.',
      ],
      correta: 0,
      explicacao: 'O SPF lista quais servidores podem enviar e-mails em nome do seu domínio e o DKIM assina a mensagem. Se o sistema novo ficou fora do v=spf1, o destino desconfia e joga no Spam.',
    },
    {
      pergunta: 'A empresa contratou uma nova ferramenta de boletos e você precisa autorizá-la no SPF. Como fazer no DNS?',
      opcoes: [
        'Criar um segundo registro TXT começando com v=spf1 só para essa ferramenta.',
        'Adicionar a cláusula include: dentro do único registro TXT v=spf1 que já existe.',
        'Apagar o registro MX e colocar o IP da ferramenta no lugar.',
      ],
      correta: 1,
      explicacao: 'Um domínio só pode ter um único registro SPF (v=spf1). Criar dois registros separados gera erro de validação e derruba a entrega dos e-mails.',
    },
  ],
  'git-basico': [
    {
      pergunta: 'Qual é a diferença prática entre Git e GitHub?',
      opcoes: [
        'Git é o programa no seu PC que controla o histórico; GitHub é o site na nuvem onde você hospeda e compartilha os repositórios.',
        'Git serve só para Windows e GitHub serve só para Linux.',
        'São dois nomes diferentes para o mesmo site.',
      ],
      correta: 0,
      explicacao: 'O Git roda localmente na sua máquina criando os commits (saves). O GitHub é a plataforma online onde você envia esses saves com git push para guardar e colaborar.',
    },
    {
      pergunta: 'Você editou um script na pasta do projeto e quer gravar o ponto de salvamento local e enviar para o GitHub. Qual é a ordem certa?',
      opcoes: [
        'git push, depois git clone e por fim git status.',
        'git add ., depois git commit -m "mensagem" e por fim git push.',
        'git pull, depois apagar a pasta .git.',
      ],
      correta: 1,
      explicacao: 'Primeiro você prepara as alterações (git add), grava o save no histórico local (git commit) e só então sobe para a nuvem (git push).',
    },
    {
      pergunta: 'Para que serve o arquivo .gitignore dentro de um projeto?',
      opcoes: [
        'Para apagar arquivos antigos do computador automaticamente.',
        'Para dizer ao Git quais arquivos (como .env com senhas ou node_modules) ele deve ignorar e não subir.',
        'Para bloquear outras pessoas de baixar o projeto com git clone.',
      ],
      correta: 1,
      explicacao: 'O .gitignore protege seu repositório de subir senhas, arquivos .env, logs e pastas pesadas que não devem ir para o histórico do Git.',
    },
  ],
  'seg-dia-a-dia': [
    {
      pergunta: 'Chegou um e-mail urgente dizendo "Sua conta será bloqueada em 2 horas" vindo de suporte@banc0-seguro.com com um botão azul. Qual é a atitude mais segura?',
      opcoes: [
        'Clicar rápido só para ver se o site tem o cadeado HTTPS.',
        'Responder o e-mail perguntando se é verdadeiro.',
        'Desconfiar do domínio falso e da urgência, não clicar no link e conferir acessando o site ou app oficial manualmente.',
      ],
      correta: 2,
      explicacao: 'Urgência exagerada e domínio parecido (banc0 com zero) são marcas clássicas de phishing. Sempre acesse o serviço digitando o endereço oficial ou pelo app.',
    },
    {
      pergunta: 'Entre as opções de autenticação em dois fatores (2FA) abaixo, qual é mais segura para o dia a dia?',
      opcoes: [
        'Código por aplicativo autenticador (Google/Microsoft Authenticator) ou chave física, em vez de SMS.',
        'Apenas código por SMS, porque não depende de nenhum aplicativo.',
        'Usar a mesma senha em todos os sites para não esquecer.',
      ],
      correta: 0,
      explicacao: 'O SMS pode ser alvo de golpes de troca de chip (SIM swap). Aplicativos autenticadores e chaves físicas geram códigos locais muito mais seguros.',
    },
    {
      pergunta: 'Um colega abriu um anexo estranho e os arquivos da área de trabalho começaram a ser renomeados (suspeita de ransomware). Qual é o PRIMEIRO passo nos primeiros 5 minutos?',
      opcoes: [
        'Reiniciar o computador várias vezes e rodar limpeza de disco.',
        'Desconectar o cabo de rede e desligar o Wi-Fi NA HORA, isolando o PC para não espalhar para o servidor.',
        'Esperar terminar de criptografar para ver quanto custa o resgate.',
      ],
      correta: 1,
      explicacao: 'Cortar a rede imediatamente impede que o ransomware continue criptografando pastas compartilhadas (SMB) no servidor. Depois, avise o time de TI e troque senhas de outro aparelho limpo.',
    },
  ],
  'rotina-ti': [
    {
      pergunta: 'Dois chamados chegam ao mesmo tempo: o servidor de arquivos caiu e parou 40 pessoas do financeiro, enquanto 1 pessoa marcou "urgente" numa dúvida de formatação de planilha. Qual atender primeiro?',
      opcoes: [
        'A dúvida da planilha, porque o usuário colocou a palavra "urgente" no título.',
        'O servidor de arquivos parado, porque combina alta urgência com alto impacto (40 pessoas paradas), avisando a outra pessoa da previsão.',
        'Nenhum dos dois até o almoço, para dar tempo de resolver sozinho.',
      ],
      correta: 1,
      explicacao: 'Prioridade na TI cruza Urgência com Impacto: um incidente que para dezenas de pessoas sempre passa na frente de uma dúvida individual, mas avisar o outro usuário da previsão evita frustração.',
    },
    {
      pergunta: 'Você testou cabo, IP e ping de um PC sem acesso a um sistema interno e descobriu que o bloqueio está no firewall (que só o Nível 2 administra). Qual é o jeito certo de escalar o chamado?',
      opcoes: [
        'Encaminhar o chamado só com o texto "não funciona, favor verificar".',
        'Formatar o computador do usuário primeiro para tentar resolver sozinho.',
        'Registrar no chamado o patrimônio, o IP, a mensagem de erro e os testes já feitos antes de transferir para o Nível 2.',
      ],
      correta: 2,
      explicacao: 'Escalar bem documentado economiza tempo do Nível 2, evita que o usuário tenha que repetir tudo e mostra domínio do processo de diagnóstico.',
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
      pergunta: 'Você quer testar uma alteração nova num projeto sem arriscar quebrar a branch principal (main). Qual comando cria e já muda para uma nova branch chamada ajuste-dns?',
      opcoes: [
        'git merge ajuste-dns',
        'git switch -c ajuste-dns',
        'git push ajuste-dns',
      ],
      correta: 1,
      explicacao: 'O comando git switch -c ajuste-dns (ou git checkout -b ajuste-dns) cria a nova branch e já entra nela para você trabalhar num rascunho seguro.',
    },
    {
      pergunta: 'Durante um merge, o Git colocou os marcadores <<<<<<< HEAD, ======= e >>>>>>> no meio do arquivo. O que isso significa?',
      opcoes: [
        'Que o projeto corrompeu e você precisa apagar tudo e clonar do zero.',
        'Que o GitHub saiu do ar durante o comando.',
        'Que duas branches editaram a mesma linha e o Git pediu para você escolher qual versão manter, apagar os marcadores e commitar.',
      ],
      correta: 2,
      explicacao: 'Conflito de merge é normal no trabalho em equipe: basta escolher o código certo, remover as linhas de marcação do Git, salvar e rodar git add e git commit.',
    },
  ],
  'git-rotina': [
    {
      pergunta: 'Você editou o arquivo script.ps1, quebrou a lógica dele e ainda não deu commit. Como voltar esse arquivo ao estado do último commit sem apagar a pasta do projeto?',
      opcoes: [
        'Rodando git restore script.ps1.',
        'Apagando a pasta .git do projeto.',
        'Rodando git push --force.',
      ],
      correta: 0,
      explicacao: 'O comando git restore devolve o arquivo para a última versão salva no Git em segundos, sem precisar clonar o repositório de novo.',
    },
    {
      pergunta: 'Qual comando mostra rapidamente a linha do tempo dos últimos commits (um por linha) e qual arquivo protege o repositório de subir senhas locais (.env)?',
      opcoes: [
        'git diff e o arquivo README.md.',
        'git log --oneline e o arquivo .gitignore.',
        'git status e a pasta node_modules.',
      ],
      correta: 1,
      explicacao: 'O git log --oneline resume o histórico de forma limpa, e o .gitignore impede que arquivos sensíveis como .env ou pastas pesadas entrem nos commits.',
    },
  ],
  'rotina-remoto': [
    {
      pergunta: 'Um colaborador está trabalhando de casa e precisa de ajuda para configurar a impressora. Qual é a ferramenta mais adequada?',
      opcoes: [
        'RDP direto pela internet, abrindo a porta 3389 no roteador da casa dele.',
        'Acesso assistido (AnyDesk ou RustDesk), pedindo licença antes de conectar e mostrando o que está fazendo.',
        'Pedir a senha do Windows dele por WhatsApp e acessar mais tarde.',
      ],
      correta: 1,
      explicacao: 'O acesso assistido funciona pela internet sem abrir porta e mostra a mesma tela para os dois. RDP exposto na internet é porta de entrada de ransomware, e senha nunca se pede por mensagem.',
    },
    {
      pergunta: 'Um usuário conta que recebeu ligação "do banco" e passou o código do AnyDesk. O que fazer primeiro?',
      opcoes: [
        'Desconectar a máquina da rede na hora, avisar a TI e trocar as senhas usando outro aparelho.',
        'Reiniciar o PC e continuar trabalhando normalmente.',
        'Desinstalar o AnyDesk e não comentar com ninguém.',
      ],
      correta: 0,
      explicacao: 'Cortar a rede encerra a sessão do golpista imediatamente. Depois, a TI investiga e as senhas usadas naquela máquina são trocadas a partir de um aparelho limpo.',
    },
  ],
  'rotina-inventario': [
    {
      pergunta: 'Qual nome de computador segue um bom padrão de inventário para o notebook 2 da Recepção?',
      opcoes: [
        'DESKTOP-8F3K2LQ',
        'Notebook da recepção nova',
        'REC-NB02',
      ],
      correta: 2,
      explicacao: 'O padrão SETOR-TIPO-NÚMERO diz na hora onde a máquina está, cabe no limite de 15 caracteres do Windows e não tem espaços nem acentos.',
    },
    {
      pergunta: 'Onde a equipe de TI deve guardar a senha do roteador e do administrador local das máquinas?',
      opcoes: [
        'Num arquivo senhas.txt na pasta pública, para todos da TI acharem fácil.',
        'Num gerenciador de senhas da equipe, como Bitwarden ou KeePass.',
        'Num post-it colado no monitor do servidor.',
      ],
      correta: 1,
      explicacao: 'O cofre de senhas é criptografado, controla quem tem acesso e continua disponível quando alguém sai de férias ou deixa a empresa.',
    },
  ],
  'linux-servicos': [
    {
      pergunta: 'Você ligou o nginx com sudo systemctl start nginx e tudo funcionou. Depois de uma queda de energia, o servidor voltou mas o site não. O que faltou?',
      opcoes: [
        'Rodar sudo systemctl enable nginx, para o serviço ligar sozinho em todo boot.',
        'Rodar kill -9 no nginx antes da queda.',
        'Instalar o htop.',
      ],
      correta: 0,
      explicacao: 'O start liga só agora. O enable faz o serviço subir em todo boot. Com enable --now você faz os dois de uma vez.',
    },
    {
      pergunta: 'O serviço caiu de madrugada. Qual comando mostra o que ele registrou antes de cair?',
      opcoes: [
        'free -h',
        'journalctl -u nginx --since "today"',
        'chmod +x nginx',
      ],
      correta: 1,
      explicacao: 'O journalctl -u filtra o log de um serviço específico, e o --since limita ao período que interessa. Leia o log antes de reiniciar, para não perder a pista.',
    },
  ],
  'seg-updates': [
    {
      pergunta: 'Por que adiar atualizações de segurança é perigoso?',
      opcoes: [
        'Porque o Windows deixa de abrir programas depois de 30 dias sem atualizar.',
        'Porque, depois que a correção sai, a falha (CVE) fica pública e os atacantes sabem exatamente o que explorar em quem não atualizou.',
        'Porque atualizações deixam o PC mais rápido.',
      ],
      correta: 1,
      explicacao: 'Toda correção publicada revela qual fechadura estava quebrada. Quem não atualiza vira alvo fácil de ataques automatizados.',
    },
    {
      pergunta: 'Um notebook com BitLocker teve a placa-mãe trocada e agora pede uma chave de 48 dígitos. Onde ela deveria estar?',
      opcoes: [
        'No Active Directory ou Entra ID da empresa (ou na conta Microsoft, em PC pessoal), salva antes do problema.',
        'Gravada na própria BIOS da placa nova.',
        'Em lugar nenhum: basta formatar que os arquivos voltam.',
      ],
      correta: 0,
      explicacao: 'Sem a chave de recuperação, nem a TI consegue ler o disco. Por isso a chave vai para o AD ou para a conta automaticamente, antes de qualquer manutenção.',
    },
  ],
  'srv-monitoramento': [
    {
      pergunta: 'Um PC reinicia sozinho. No Visualizador de Eventos aparece o ID 41 (Kernel-Power) e nenhum evento 1074. O que isso sugere?',
      opcoes: [
        'Que o usuário mandou reiniciar pelo menu Iniciar.',
        'Que o Windows Update reiniciou a máquina.',
        'Que a máquina desligou sem um desligamento correto: energia, fonte ou temperatura.',
      ],
      correta: 2,
      explicacao: 'O 1074 registra quem pediu o reinício. Sem ele, o 41 aponta para um desligamento brusco, típico de queda de energia, fonte ruim ou superaquecimento.',
    },
    {
      pergunta: 'Qual é a melhor forma de ser avisado antes de o disco do servidor de arquivos lotar?',
      opcoes: [
        'Esperar o financeiro ligar dizendo que não consegue salvar.',
        'Um gatilho no Zabbix para disco acima de 85%, com alerta por e-mail ou Telegram.',
        'Abrir o Explorador de Arquivos do servidor uma vez por mês.',
      ],
      correta: 1,
      explicacao: 'O monitoramento confere o disco a cada minuto e só chama a equipe quando passa do limite, dando tempo de agir antes de virar incidente.',
    },
  ],
};

const LETRAS = ['A', 'B', 'C', 'D'];

function criarElemento(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

function renderizarQuiz(container, perguntas) {
  let indiceAtual = 0;
  const respostas = new Array(perguntas.length).fill(null);

  const card = criarElemento('section', 'mq-card');
  card.setAttribute('aria-label', 'Teste em 30 segundos');

  const topo = criarElemento('div', 'mq-topo');
  const titulo = criarElemento('div', 'mq-titulo');
  titulo.append(
    criarElemento('span', 'mq-badge', 'Teste em 30 segundos'),
    criarElemento('span', 'mq-sub', 'Fixe o que acabou de ler')
  );
  const pillsHost = criarElemento('div', 'mq-pills');
  pillsHost.setAttribute('role', 'tablist');
  pillsHost.setAttribute('aria-label', 'Perguntas do teste');
  topo.append(titulo, pillsHost);

  const corpo = criarElemento('div', 'mq-corpo');
  card.append(topo, corpo);

  function totalAcertos() {
    return respostas.reduce((acc, resp, i) => acc + (resp === perguntas[i].correta ? 1 : 0), 0);
  }

  function todasRespondidas() {
    return respostas.every((resp) => resp !== null);
  }

  function atualizar() {
    pillsHost.innerHTML = '';
    perguntas.forEach((p, idx) => {
      const pill = criarElemento('button', 'mq-pill', String(idx + 1));
      pill.type = 'button';
      pill.setAttribute('aria-label', `Pergunta ${idx + 1} de ${perguntas.length}`);
      if (idx === indiceAtual) {
        pill.classList.add('atual');
        pill.setAttribute('aria-current', 'step');
      }
      if (respostas[idx] !== null) {
        pill.classList.add(respostas[idx] === p.correta ? 'certa' : 'errada');
      }
      pill.addEventListener('click', () => {
        indiceAtual = idx;
        atualizar();
      });
      pillsHost.append(pill);
    });

    const atual = perguntas[indiceAtual];
    const escolhida = respostas[indiceAtual];
    const respondida = escolhida !== null;
    const acertou = respondida && escolhida === atual.correta;

    corpo.innerHTML = '';

    const pergEl = criarElemento('p', 'mq-pergunta', `${indiceAtual + 1}. ${atual.pergunta}`);
    const opcoesHost = criarElemento('div', 'mq-opcoes');

    atual.opcoes.forEach((textoOpcao, idxOpcao) => {
      const btn = criarElemento('button', 'mq-opcao');
      btn.type = 'button';
      btn.disabled = respondida;

      if (respondida) {
        if (idxOpcao === escolhida) {
          btn.classList.add(acertou ? 'certa' : 'errada');
        } else if (idxOpcao === atual.correta) {
          btn.classList.add('revelada');
        }
      }

      const letra = criarElemento('span', 'mq-letra', LETRAS[idxOpcao] || String(idxOpcao + 1));
      const texto = criarElemento('span', '', textoOpcao);
      btn.append(letra, texto);

      btn.addEventListener('click', () => {
        if (respostas[indiceAtual] !== null) return;
        respostas[indiceAtual] = idxOpcao;
        atualizar();
      });

      opcoesHost.append(btn);
    });

    corpo.append(pergEl, opcoesHost);

    if (respondida) {
      const fb = criarElemento('div', `mq-feedback ${acertou ? 'certa' : 'errada'}`);
      fb.setAttribute('role', 'status');
      const tituloFb = criarElemento(
        'strong',
        '',
        acertou ? 'Boa! Resposta certa.' : 'Quase! Olha o porquê:'
      );
      const textoFb = criarElemento('span', '', atual.explicacao);
      fb.append(tituloFb, textoFb);
      corpo.append(fb);
    }

    const rodape = criarElemento('div', 'mq-rodape');
    const concluido = todasRespondidas();

    if (concluido) {
      const acertos = totalAcertos();
      const total = perguntas.length;
      const placar = criarElemento(
        'span',
        `mq-placar${acertos === total ? '' : ' parcial'}`,
        `${acertos}/${total} acertadas!`
      );
      rodape.append(placar);
    }

    const acoes = criarElemento('div', 'mq-acoes');
    const proximaNaoRespondida = respostas.findIndex((r, i) => r === null && i > indiceAtual);
    const algumaNaoRespondida = respostas.findIndex((r) => r === null);

    if (respondida && !concluido) {
      const proximoIdx = proximaNaoRespondida !== -1 ? proximaNaoRespondida : algumaNaoRespondida;
      const btnProx = criarElemento('button', 'mq-btn', 'Próxima →');
      btnProx.type = 'button';
      btnProx.addEventListener('click', () => {
        indiceAtual = proximoIdx;
        atualizar();
      });
      acoes.append(btnProx);
    }

    if (concluido) {
      const btnReset = criarElemento('button', 'mq-btn sec', 'Tentar de novo');
      btnReset.type = 'button';
      btnReset.addEventListener('click', () => {
        respostas.fill(null);
        indiceAtual = 0;
        atualizar();
      });
      acoes.append(btnReset);
    }

    if (rodape.childNodes.length > 0 || acoes.childNodes.length > 0) {
      if (acoes.childNodes.length > 0) rodape.append(acoes);
      corpo.append(rodape);
    }
  }

  atualizar();
  container.innerHTML = '';
  container.append(card);
}

export function montarMiniQuizzes(raiz = document) {
  if (!raiz || typeof raiz.querySelectorAll !== 'function') return 0;
  const alvos = raiz.querySelectorAll('[data-quiz]');
  let montados = 0;

  alvos.forEach((el) => {
    if (el.dataset.quizMontado === '1') return;
    const chave = el.getAttribute('data-quiz');
    const perguntas = QUIZZES[chave];
    if (!perguntas || !perguntas.length) return;
    renderizarQuiz(el, perguntas);
    el.dataset.quizMontado = '1';
    montados += 1;
  });

  return montados;
}
