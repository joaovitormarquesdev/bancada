// Endereço público de cada rota. A chave é o id interno (data-rota), que também guarda o progresso do aluno.
// Não mude um endereço depois de publicado: links e buscadores apontam para ele.
export const SITE = 'https://bancadati.vercel.app';

const PAGINAS = {
  inicio: '/', trilhas: '/trilhas', '3d': '/laboratorios', pratica: '/chamados',
  cola: '/cola-rapida', glossario: '/glossario', pecas: '/pecas', apoie: '/apoie',
};

const NOMES_TRILHA = {
  'trilha-sistema': 'hardware', 'trilha-rede': 'redes', 'trilha-comandos': 'terminal-e-linux',
  'trilha-seguranca': 'seguranca', 'trilha-git': 'git-e-github', 'trilha-web': 'web-e-apis', 'trilha-dados': 'banco-de-dados-e-sql',
  'trilha-uml': 'uml-e-projetos', 'trilha-poo': 'poo', 'trilha-cloud': 'docker', 'trilha-infra': 'infraestrutura',
  'trilha-ad': 'active-directory', 'trilha-servidores': 'servidores-e-homelab', 'trilha-eletronica': 'eletronica',
};

const NOMES_AULA = {
  'aula-1': 'tensao-corrente-e-resistencia', 'aula-2': 'lei-de-ohm', 'aula-3': 'led-e-resistor', 'aula-4': 'serie-e-paralelo', 'aula-5': 'multimetro', 'ele-junta': 'laboratorio-multimetro',
  comecando: 'ferramentas-e-seguranca', 'desk-montagem': 'montagem-de-pc', 'mont-cpu': 'montar-processador-e-cooler', 'mont-memoria': 'instalar-memoria-ram-e-ssd', 'mont-cabos': 'cabos-da-fonte-e-painel-frontal', 'mont-boot': 'fluxo-de-ar-e-primeiro-boot', 'sys-montar-3d': 'montar-pc-em-3d', 'sys-2': 'bios-e-uefi', 'sys-3': 'backup-e-clonagem', 'sys-1': 'pendrive-bootavel', 'sys-particoes': 'particoes-e-ssd-invisivel', 'sys-impressoras': 'impressoras-e-spooler', 'sys-junta': 'laboratorio-bios',
  'desk-1': 'pc-nao-liga-por-onde-comecar', fonteatx: 'testar-fonte-atx', 'desk-3': 'pc-sem-sinal-de-vida', 'desk-4': 'pc-liga-mas-nao-da-video', 'desk-6': 'windows-nao-inicia', 'desk-7': 'tela-azul-e-desligamentos', 'erro-sistema': 'reparar-windows-sfc-e-dism', 'erro-disco': 'disco-com-defeito-smart', 'desk-junta': 'laboratorio-pc-de-mesa',
  'note-abrir': 'como-abrir-notebook', 'note-2': 'testar-carregador-de-notebook', dcjack: 'dc-jack-do-notebook', power: 'botao-power-do-notebook', 'note-3': 'notebook-sem-sinal-de-vida', 'note-4': 'notebook-liga-sem-imagem', 'note-5': 'notebook-windows-nao-carrega', 'note-1': 'laboratorio-notebook',
  'infra-inicio': 'como-a-rede-funciona', 'infra-portas': 'portas-de-rede', 'infra-osi-tcp': 'modelo-osi', 'infra-tcp-udp': 'tcp-udp-e-portas', 'infra-enderecos': 'endereco-ip-e-cidr', 'infra-dhcp': 'dhcp-e-gateway', 'infra-dns': 'dns', 'infra-nat': 'nat-e-cgnat', 'infra-3': 'switch', 'infra-roteador': 'roteador', 'infra-firewall': 'firewall-proxy-e-vpn', 'infra-proxy': 'proxy', 'infra-vpn': 'vpn-na-pratica', 'infra-vlan': 'vlan', 'infra-patch': 'patch-panel', 'infra-6': 'crimpar-cabo-de-rede', 'infra-fibra': 'fibra-optica-e-sfp', 'infra-4': 'comandos-de-rede', 'infra-1': 'laboratorio-de-rede',
  'infra-5': 'rack-e-sala-tecnica', 'infra-2': 'nobreak', 'infra-planejar': 'planejar-rede-de-escritorio', 'infra-rack-lab': 'montar-rack-em-3d', 'infra-vlan-lab': 'configurar-vlan-no-switch', 'infra-ap': 'access-point-e-wifi', 'infra-controladora': 'controladora-wifi', 'srv-email': 'email-corporativo-mx-spf-dkim', 'srv-monitoramento': 'monitoramento-e-logs', 'infra-empresa-mapa': 'por-dentro-de-uma-empresa', 'infra-andar': 'laboratorio-andar-de-empresa',
  'cmd-1': 'comandos-do-windows-cmd', 'cmd-powershell': 'powershell', 'linux-funciona': 'como-o-linux-funciona', 'linux-porque': 'por-que-aprender-linux', 'linux-programas': 'programas-de-terminal-no-linux', 'linux-usuarios': 'usuarios-e-grupos-no-linux', 'linux-disco': 'disco-cheio-no-linux', 'linux-script': 'primeiro-script-bash', 'linux-cron': 'agendar-tarefas-com-cron', 'linux-pastas': 'pastas-do-linux', 'linux-1': 'primeiros-passos-no-linux', 'linux-arquivos': 'arquivos-no-linux', 'linux-apt': 'instalar-programas-no-linux', 'linux-rede': 'rede-no-linux', 'linux-escolher': 'qual-linux-escolher', 'linux-pipes-permissoes': 'pipes-grep-e-find', 'linux-permissoes': 'permissoes-no-linux', 'linux-help': 'como-ler-help-e-man', 'linux-servicos': 'processos-servicos-e-logs', 'lab-terminal': 'laboratorio-de-terminal',
  'git-basico': 'git-comandos-basicos', 'git-rotina': 'historico-e-gitignore', 'git-github': 'como-usar-o-github', 'git-branches': 'branches-e-merge', 'git-pr': 'pull-request', 'git-conflitos': 'conflitos-de-merge', 'git-readme': 'como-fazer-readme', 'git-junta': 'laboratorio-git',
  'web-como-funciona': 'como-a-web-funciona', 'web-http-apis': 'metodos-e-codigos-http', 'web-rest-json': 'api-rest-e-json', 'web-auth-headers': 'cookies-session-e-jwt', 'web-devtools': 'devtools', 'web-cors': 'cors', 'web-cache-cookies': 'cache-e-cookies', 'web-dominio-https': 'dominio-e-https', 'web-publicar': 'publicar-um-site', 'web-junta': 'laboratorio-api-http',
  'db-hash': 'hash-e-senhas-no-banco', 'db-fundamentos': 'chave-primaria-e-estrangeira', 'db-relacionamentos': 'relacionamentos-e-der', 'db-nosql': 'sql-vs-nosql', 'db-consultas': 'select-e-where', 'db-agregacao': 'group-by-e-having', 'db-joins': 'sql-join', 'db-ctes-case': 'cte-e-case-when', 'db-escrita-segura': 'insert-update-delete-e-transacoes', 'db-indices-backup': 'indices-e-backup', 'db-junta': 'laboratorio-sql',
  'uml-requisitos': 'requisitos-e-historias-de-usuario', 'uml-casos-sequencia': 'casos-de-uso-include-extend', 'uml-sequencia': 'diagrama-de-sequencia', 'uml-classes-oo': 'diagrama-de-classes', 'uml-estados-projetos': 'diagrama-de-estados', 'uml-gestao-projetos': 'scrum-e-kanban', 'uml-visao': 'o-que-e-uml', 'uml-atividades': 'diagrama-de-atividades', 'uml-arquitetura': 'diagrama-de-componentes-e-implantacao', 'uml-texto': 'mermaid-no-readme', 'uml-junta': 'laboratorio-uml',
  'poo-abstracao': 'abstracao-e-classe-abstrata', 'poo-classes-objetos': 'classes-e-objetos', 'poo-encapsulamento': 'encapsulamento', 'poo-heranca-polimorfismo': 'heranca-e-composicao', 'poo-polimorfismo-interfaces': 'polimorfismo-e-interfaces', 'poo-solid-boas-praticas': 'solid-s-o-l', 'poo-solid-contratos': 'solid-i-d', 'poo-junta': 'laboratorio-poo',
  'cloud-fundamentos': 'o-que-e-docker', 'cloud-containers': 'docker-portas-e-volumes', 'docker-imagens': 'imagens-docker', 'docker-redes': 'redes-docker', 'docker-nao-sobe': 'container-nao-sobe', 'cloud-finops': 'dockerfile', 'cloud-compose-env': 'docker-compose', 'cloud-cicd-deploy': 'docker-em-producao', 'cloud-junta': 'laboratorio-docker',
  'rotina-ti': 'chamados-e-sla', 'rotina-ambientes': 'dev-homologacao-e-producao', 'rotina-inventario': 'inventario-de-ti', 'rotina-remoto': 'acesso-remoto', 'rotina-conecta': 'dia-a-dia-da-equipe-de-ti', 'rotina-junta': 'laboratorio-rotina-de-ti',
  'seg-dia-a-dia': 'phishing', 'seg-senhas': 'senhas-e-2fa', 'seg-acessos': 'privilegio-minimo-e-vpn', 'seg-ransomware': 'ransomware', 'seg-updates': 'atualizacoes-e-edr', 'seg-bitlocker': 'bitlocker', 'seg-owasp': 'owasp-basico', 'seg-junta': 'laboratorio-seguranca',
  'sys-ad-pastas': 'dominio-windows', 'ad-instalar': 'instalar-active-directory', 'ad-dns-dhcp': 'dns-e-dhcp-windows-server', 'ad-entrar': 'colocar-pc-no-dominio', 'ad-login': 'problemas-de-login-no-dominio', 'ad-gpo': 'usuarios-grupos-e-ous', 'ad-smb': 'pastas-de-rede-smb-e-ntfs', 'ad-gpos': 'gpo', 'ad-junta': 'laboratorio-active-directory',
  'srv-homelab-inicio': 'como-montar-homelab', 'srv-virtualizacao': 'virtualizacao-e-proxmox', 'srv-ssh': 'ssh-e-scp', 'srv-homelab-config': 'configurar-servidor-linux', 'srv-homelab-servicos': 'servicos-para-homelab',
};

const CAMINHOS = {
  ...PAGINAS,
  ...Object.fromEntries(Object.entries(NOMES_TRILHA).map(([r, n]) => [r, '/trilha/' + n])),
  ...Object.fromEntries(Object.entries(NOMES_AULA).map(([r, n]) => [r, '/aula/' + n])),
};
const ROTAS = Object.fromEntries(Object.entries(CAMINHOS).map(([r, c]) => [c, r]));

export const caminhoDe = rota => rota.startsWith('peca-') ? '/peca/' + rota.slice(5) : CAMINHOS[rota] || null;

// páginas que se juntaram a outra: o endereço antigo continua valendo (no ar, o vercel.json redireciona)
const JUNTOU = { '/trilha/rotina-de-ti': 'trilha-infra' };

export function rotaDoCaminho(caminho) {
  const c = caminho.replace(/\/index\.html$/, '/').replace(/(.)\/+$/, '$1');
  if (JUNTOU[c]) return JUNTOU[c];
  if (c.startsWith('/peca/')) return 'peca-' + c.slice(6);
  return ROTAS[c] || null;
}
