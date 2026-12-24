// Ativos (ficha do equipamento), base de conhecimento e estatísticas da central de chamados
import { CASOS, AREAS } from './praticaData.js';
import { CONSERTOS } from './praticaConsertos.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]);

// ficha: tipo, sistema, peças, caminho na rede, garantia, histórico [quando, o que houve]
const f = (tipo, sistema, pecas, rede, garantia, hist) => ({ tipo, sistema, pecas, rede, garantia, hist });
export const FICHAS = {
  'pc-sem-internet': f('Computador', 'Windows 11 Pro', [['Memória', '8 GB'], ['Disco', 'SSD 240 GB'], ['Rede', 'Placa integrada, 1 Gbps']], ['FIN-PC07', 'Tomada 07', 'Patch panel 07', 'SW-FIN-01, porta 07'], 'Até março de 2027', [['Ontem', 'Limpeza e organização do rack da sala'], ['Há 8 meses', 'Troca do HD por SSD']]),
  'loop-switch': f('Switch', 'Firmware do fabricante', [['Portas', '24 de 1 Gbps'], ['Gerenciável', 'Sim'], ['Spanning tree', 'Desligado']], ['SW-CORP-01', 'Porta 1', 'Roteador da operadora'], 'Vencida', [['Hoje', 'Reorganização dos cabos no rack da Sala 02'], ['Há 2 anos', 'Instalado no lugar de um switch não gerenciável']]),
  'impressora-dhcp': f('Computador', 'Windows 11 Pro', [['Memória', '8 GB'], ['Disco', 'SSD 240 GB'], ['Impressora', 'HP LaserJet Pro M404dn, em rede']], ['REC-PC02', 'Roteador 192.168.0.1', 'Impressora da recepção'], 'Até agosto de 2026', [['Há 1 semana', 'Impressora offline na segunda-feira. Voltou depois de reinstalada'], ['Há 2 semanas', 'Impressora offline na segunda-feira. Voltou depois de reinstalada']]),
  'pc-sem-video': f('Computador', 'Windows 11 Pro', [['Placa de vídeo', 'NVIDIA GeForce GTX 1650'], ['Memória', '16 GB'], ['Disco', 'SSD 480 GB'], ['Monitor', '1920 x 1080, HDMI']], ['COM-PC11', 'Tomada 11', 'Switch do Comercial'], 'Até maio de 2027', [['Hoje', 'Mudança de mesa, feita sem abrir chamado'], ['Há 1 ano', 'Placa de vídeo instalada para edição de catálogos']]),
  'notebook-tela-apagada': f('Notebook', 'Windows 11 Pro', [['Tela', '15,6 polegadas, LED'], ['Memória', '8 GB'], ['Disco', 'SSD 256 GB']], null, 'Vencida', [['Há 4 meses', 'Troca da dobradiça da tampa'], ['Há 3 anos', 'Entrega ao RH']]),
  'pilha-cmos-boot': f('Computador', 'Windows 11 Pro', [['Disco', 'SSD NVMe 500 GB, GPT'], ['Memória', '16 GB'], ['Placa-mãe', 'UEFI, com modo Legacy']], ['DIR-PC01', 'Tomada 01', 'Switch da Diretoria'], 'Vencida', [['Hoje', 'Troca da pilha CR2032'], ['Há 2 anos', 'Windows 11 instalado do zero, em modo UEFI']]),
  'falha-dns': f('Computador', 'Windows 11 Pro', [['Memória', '8 GB'], ['Disco', 'SSD 240 GB'], ['DNS anotado', '192.168.0.99, manual']], ['EXP-PC04', 'Switch da Expedição', 'Roteador 192.168.0.1'], 'Até janeiro de 2027', [['Semana passada', 'SRV-DNS-OLD (192.168.0.99) desligado e retirado do rack'], ['Há 3 anos', 'Rede configurada à mão na entrega']]),
  'pasta-acesso-negado': f('Servidor', 'Windows Server', [['Função', 'Servidor de arquivos'], ['Volume de dados', 'D:, NTFS'], ['Compartilhamentos', 'Financeiro, RH, Comercial']], ['SRV-ARQ01', 'Rack principal', 'SW-CORP-01'], 'Até novembro de 2027', [['Ontem', 'Compartilhamento Financeiro recriado depois da troca de disco'], ['Há 6 meses', 'Permissões passadas de pessoas para grupos']]),
  'spooler-travado': f('Computador', 'Windows 11 Pro', [['Memória', '8 GB'], ['Disco', 'SSD 240 GB'], ['Impressora', 'Brother Laser Comercial, 192.168.0.60']], ['COM-PC05', 'Tomada 05', 'Switch do Comercial'], 'Até maio de 2027', [['Há 3 meses', 'Fila parada por um PDF grande'], ['Há 1 ano', 'Impressora do Comercial trocada']]),
  'email-spam-dns': f('Domínio', 'Zona DNS externa', [['MX', 'mail-novo.empresa.com.br'], ['Servidor novo', '203.0.113.50'], ['Servidor antigo', '198.51.100.20']], null, 'Registro renovado até 2028', [['Ontem', 'Troca do servidor de e-mail. MX atualizado'], ['Há 4 anos', 'SPF publicado']]),
  'vlan-errada': f('Computador', 'Windows 11 Pro', [['Memória', '16 GB'], ['Disco', 'SSD 480 GB'], ['Rede prevista', 'VLAN 10, CORPORATIVO']], ['CTB-PC04', 'Tomada P-18', 'SW-AND2, porta Gi0/18'], 'Até setembro de 2027', [['Ontem', 'Mudança de mesa: saiu da tomada P-07 e foi para a P-18'], ['Há 5 meses', 'Sala de reunião do andar virou área de trabalho. Pontos P-18, P-21 e P-22']]),
  'ip-duplicado': f('Computador', 'Windows 11 Pro', [['Memória', '8 GB'], ['Disco', 'SSD 240 GB'], ['MAC', 'B4-2E-99-51-7D-20'], ['Endereço', 'Automático, pelo DHCP']], ['CMP-PC02', 'Switch de Compras', 'Roteador 192.168.0.1'], 'Até junho de 2026', [['Há 3 dias', 'Cabo e porta trocados, sem resultado'], ['Há 1 semana', 'Relógio de ponto instalado no corredor pela empresa terceirizada']]),
  'disco-cheio': f('Servidor', 'Ubuntu Server', [['Disco', 'sda2, 49 GB'], ['Aplicação', 'Entregas'], ['Monitoramento', 'Sem alerta de disco']], ['SRV-APP01', 'Rack principal', 'Rede de servidores'], 'Até novembro de 2027', [['Há 3 semanas', 'Log da aplicação passado para debug, a pedido do suporte'], ['Há 1 ano', 'Servidor criado']]),
  'portal-502': f('Servidor', 'Debian com Docker', [['Contêineres', 'portal-nginx, portal-api, portal-db'], ['Pasta', '/opt/portal'], ['Versão no ar', '2.4.0']], ['Internet', 'portal-nginx, 443', 'portal-api', 'portal-db'], 'Até novembro de 2027', [['Ontem, 22:10', 'Atualização do portal para a 2.4.0'], ['Há 2 meses', 'Atualização para a 2.3.0']]),
  'certificado-vencido': f('Servidor', 'Ubuntu Server', [['Site', 'loja.example.com'], ['Certificado', 'Let\'s Encrypt, pelo certbot'], ['Renovação', 'Automática, validação HTTP']], ['Internet', 'Firewall ufw', 'SRV-LOJA'], 'Até novembro de 2027', [['Há 2 meses', 'Regra do firewall alterada'], ['Há 3 meses', 'Certificado renovado sem intervenção']]),
  'conta-bloqueada': f('Computador', 'Windows 11 Pro', [['Memória', '32 GB'], ['Disco', 'SSD NVMe 1 TB'], ['Conta', 'vinicius.porto'], ['Outro aparelho', 'Celular no Wi-Fi corporativo']], ['ENG-PC03', 'Switch da Engenharia', 'SRV-DC01'], 'Até fevereiro de 2028', [['Hoje', 'Conta desbloqueada duas vezes pelo N1'], ['Ontem', 'Senha trocada pelo prazo de 90 dias']]),
  'ransomware-inicio': f('Computador', 'Windows 11 Pro', [['Memória', '16 GB'], ['Disco', 'SSD 480 GB'], ['Acesso', 'Pasta do Jurídico, com gravação'], ['Backup da pasta', 'Todo dia, às 12:00']], ['JUR-PC02', 'Cabo e Wi-Fi', 'Pasta do Jurídico'], 'Até setembro de 2027', [['Hoje', 'Nenhuma manutenção programada'], ['Há 2 meses', 'Treinamento sobre anexos']]),
  'pc-superaquece': f('Computador', 'Windows 11 Pro', [['Cooler', 'Torre, quatro pinos de pressão'], ['Memória', '32 GB'], ['Uso', 'Edição de vídeo']], ['MKT-PC01', 'Switch do Marketing'], 'Vencida', [['Semana passada', 'Limpeza interna. Cooler retirado e recolocado'], ['Há 1 ano', 'Memória ampliada']]),
  'notebook-nao-carrega': f('Notebook', 'Windows 11 Pro', [['Entrada', '19,5 V, 4,62 A (90 W)'], ['Memória', '16 GB'], ['Bateria', 'Trocada há 5 meses']], null, 'Até outubro de 2026', [['Há 2 dias', 'Voltou de um evento com outro carregador'], ['Há 5 meses', 'Bateria trocada']]),
  'consulta-lenta': f('Servidor', 'PostgreSQL no Linux', [['Base', 'loja'], ['Pedidos', '8,2 milhões de linhas'], ['Backup', '12:00 e 23:00']], ['SRV-DB01', 'Rede de servidores', 'Sistema do SAC'], 'Até novembro de 2027', [['Há 1 ano', 'Tabela pedidos com 1,9 milhão de linhas'], ['Há 2 anos', 'Servidor criado']]),
  'update-sem-where': null,
  'ssd-invisivel': f('Computador', 'Windows 11 Pro', [['Disco 0', 'SSD 480 GB, na SATA 1'], ['Disco 1', 'NVMe 1 TB, no slot M.2'], ['Memória', '32 GB']], ['PRJ-PC06', 'Switch de Projetos'], 'Até fevereiro de 2028', [['Hoje', 'SSD NVMe de 1 TB instalado'], ['Há 10 meses', 'Entrega para Projetos']]),
  'ssh-chave-recusada': f('Servidor', 'Debian', [['Função', 'Homologação'], ['Acesso', 'SSH, só com chave'], ['Contas', 'nina, deploy, root']], ['SRV-HOMOLOG', 'Rede de servidores'], 'Até novembro de 2027', [['Ontem', 'Script de manutenção rodado nas pastas em /home'], ['Há 7 meses', 'Login por senha desativado']]),
  'wifi-reuniao': f('Access point', 'Controladora de access points', [['Rádios', '2,4 GHz e 5 GHz'], ['Alimentação', 'PoE'], ['Lugar', 'Teto da sala de reunião']], ['AP-REUNIAO', 'Switch com PoE', 'Controladora 192.168.10.8'], 'Até abril de 2028', [['Há 2 semanas', 'Rádio de 5 GHz desligado em um teste'], ['Há 6 meses', 'Instalado']]),
};
// a mesma máquina aparece em dois chamados
FICHAS['update-sem-where'] = FICHAS['consulta-lenta'];

// artigo: título, como reconhecer, causa. Os passos vêm do conserto.
export const ARTIGOS = {
  'pc-sem-internet': ['PC com IP 169.254: siga o cabo', 'Endereço 169.254.x.x e porta apagada no switch.', 'O patch cord saiu da porta. Sem sinal, o PC não alcança o DHCP e inventa um endereço.'],
  'loop-switch': ['Rede toda caiu: procure um laço no switch', 'Todos os LEDs piscam juntos e ninguém navega.', 'Um cabo ligou o switch nele mesmo. Os quadros de broadcast giram sem parar.'],
  'impressora-dhcp': ['Impressora some toda segunda: reserve o IP', 'Aparece offline no Windows, mas responde em outro endereço.', 'O DHCP deu um IP novo à impressora, e a porta do Windows ficou no antigo.'],
  'pc-sem-video': ['PC liga sem imagem: confira a saída de vídeo', 'O teclado responde e o monitor mostra "Sem sinal".', 'O cabo está na placa-mãe, mas quem gera a imagem é a placa de vídeo.'],
  'notebook-tela-apagada': ['Tela escura no notebook: teste com lanterna', 'A imagem aparece no monitor externo e, bem fraca, na tela interna.', 'O painel desenha, mas falta a luz de fundo. Comece pelo cabo flat e pelo conector.'],
  'pilha-cmos-boot': ['Sem boot depois da pilha: volte para UEFI', 'O disco aparece na BIOS, mas o Windows Boot Manager não.', 'Sem pilha, a BIOS voltou para Legacy, que não inicia disco GPT.'],
  'falha-dns': ['Ping responde e site não abre: é DNS', 'O 8.8.8.8 responde e o nslookup dá tempo esgotado.', 'O PC pergunta a um servidor DNS que não existe mais.'],
  'pasta-acesso-negado': ['Lê e não grava: compare SMB com NTFS', 'Os arquivos abrem, mas salvar dá "Acesso negado".', 'Pela rede vale a permissão mais restritiva entre o compartilhamento e o NTFS.'],
  'spooler-travado': ['Fila presa em "Excluindo": limpe o spool', 'Um documento não sai da fila e segura os outros.', 'O serviço mantém o arquivo aberto. É preciso parar, limpar e ligar de novo.'],
  'email-spam-dns': ['E-mail novo cai no spam: revise SPF e DKIM', 'O recebimento funciona e o envio falha na autenticação.', 'O DNS ainda autoriza só o servidor antigo.'],
  'vlan-errada': ['Internet sim, sistema não: olhe a VLAN', 'O IP é de outra faixa, e só os sistemas internos falham.', 'A porta do switch está na VLAN errada.'],
  'ip-duplicado': ['Rede cai e volta: procure IP repetido', 'O mesmo IP aparece com dois MACs no arp -a.', 'Um aparelho com IP fixo usa um número que o DHCP também entrega.'],
  'disco-cheio': ['Servidor sem espaço: contenha o log', 'O df mostra 100% e um arquivo de log ocupa quase tudo.', 'Log em debug, sem rotação, cresce até encher o disco.'],
  'portal-502': ['Erro 502: leia o log de quem está atrás do nginx', 'O nginx responde, e o contêiner da API reinicia sem parar.', 'Faltou uma variável obrigatória no .env da versão nova.'],
  'certificado-vencido': ['Certificado não renovou: confira a porta 80', 'O navegador avisa que a conexão não é segura.', 'A validação HTTP usa a porta 80, que foi fechada no firewall.'],
  'conta-bloqueada': ['Conta bloqueia de novo: ache a senha antiga', 'O bloqueio volta poucos minutos depois de liberar.', 'Outro aparelho continua tentando a senha velha.'],
  'ransomware-inicio': ['Arquivos mudando de extensão: isole primeiro', 'Extensão estranha e gravação em massa na pasta da rede.', 'Um programa criptografa tudo o que a conta alcança.'],
  'pc-superaquece': ['PC desliga em uso pesado: meça a temperatura', 'A temperatura dispara em segundos quando exige do processador.', 'O cooler mal encaixado não tira o calor.'],
  'notebook-nao-carrega': ['Na tomada e perdendo carga: leia os watts', 'A tensão está certa, mas a bateria cai durante o uso.', 'O carregador entrega menos potência do que o notebook pede.'],
  'consulta-lenta': ['Consulta lenta: leia o plano antes de mexer', 'O EXPLAIN mostra Seq Scan em uma tabela grande.', 'Sem índice na coluna do filtro, o banco lê a tabela inteira.'],
  'update-sem-where': ['UPDATE sem WHERE: recupere só a coluna', 'Todos os registros ficaram com o mesmo valor.', 'O comando não filtrou nada. Restaurar por cima apagaria o que veio depois.'],
  'ssd-invisivel': ['SSD novo não aparece: inicialize o disco', 'A BIOS vê o disco, e o Windows mostra "Não Inicializado".', 'Disco novo vem sem partição, sem formato e sem letra.'],
  'ssh-chave-recusada': ['SSH recusa a chave: confira as permissões', 'O log reclama de "bad ownership or modes".', 'O sshd ignora a chave se outras pessoas puderem alterar a pasta.'],
  'wifi-reuniao': ['Sinal cheio e Wi-Fi ruim: veja o canal', 'O sinal é ótimo, mas há reenvio e perda de pacotes.', 'Muitas redes dividem o mesmo canal em 2,4 GHz.'],
};

const equip = (caso) => { const p = caso.equipamento.split('·').map((x) => x.trim()); return { pat: p[0], nome: p[1], ip: p[2] || '' }; };
export const ativos = () => CASOS.filter((c, i) => CASOS.findIndex((x) => equip(x).nome === equip(c).nome) === i);
export const ativoDoCaso = (caso) => ativos().find((c) => equip(c).nome === equip(caso).nome);
const doAtivo = (caso) => CASOS.filter((c) => equip(c).nome === equip(caso).nome);

export function ativosHTML(filtro) {
  const lista = ativos();
  const tipos = [...new Set(lista.map((c) => FICHAS[c.id].tipo))];
  const linhas = lista.filter((c) => !filtro || FICHAS[c.id].tipo === filtro).map((c) => {
    const e = equip(c);
    const ficha = FICHAS[c.id];
    const n = doAtivo(c).length;
    return `<button type="button" class="ga-linha" data-ativo="${c.id}"><b>${esc(e.nome)}</b><span>${ficha.tipo}</span><span class="ga-some">${esc(ficha.sistema)}</span><span class="ga-some">${esc(e.ip)}</span><span class="ga-some">${esc(c.requerente.match(/\((.+)\)/)[1])}</span><em>${n} ${n > 1 ? 'chamados' : 'chamado'}</em></button>`;
  }).join('');
  return `
    <div class="ga-tipos" role="group" aria-label="Filtrar por tipo">${[['', 'Todos', lista.length], ...tipos.map((x) => [x, x, lista.filter((c) => FICHAS[c.id].tipo === x).length])].map(([v, n, q]) => `<button type="button" data-tipo="${v}" aria-pressed="${v === filtro}">${n} <i>${q}</i></button>`).join('')}</div>
    <div class="ga-tabela"><div class="ga-cab" aria-hidden="true"><span>Nome</span><span>Tipo</span><span>Sistema</span><span>Endereço</span><span>Setor</span><span>Chamados</span></div><div class="ga-corpo">${linhas}</div></div>`;
}

export function fichaHTML(caso, voltarPara, status) {
  const e = equip(caso);
  const x = FICHAS[caso.id];
  const dados = [['Patrimônio', e.pat], ['Usuário', caso.requerente], ['Endereço', e.ip], ['Sistema', x.sistema], ...x.pecas, ['Garantia', x.garantia]];
  return `
    <div class="gl-topo">
      <button type="button" class="gl-voltar" ${voltarPara ? `data-abrir="${voltarPara.id}"` : 'data-nav="ativos"'} aria-label="${voltarPara ? 'Voltar ao chamado' : 'Voltar para os ativos'}">←</button>
      <h2>${esc(e.nome)} <small>${x.tipo}</small></h2>
      ${voltarPara ? `<button type="button" class="ga-volta" data-abrir="${voltarPara.id}">Voltar ao chamado ${voltarPara.numero}</button>` : ''}
    </div>
    <div class="ga-ficha">
      ${x.rede ? `<div class="ga-rede"><h3>Caminho na rede</h3><ol>${x.rede.map((n) => `<li>${esc(n)}</li>`).join('')}</ol></div>` : ''}
      <dl>${dados.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <div class="ga-lado">
        <h3>Histórico</h3>
        <ol class="ga-hist">${x.hist.map(([q, o]) => `<li><b>${esc(q)}</b>${esc(o)}</li>`).join('')}</ol>
        <h3>Chamados</h3>
        ${doAtivo(caso).map((c) => `<button type="button" class="ga-cham" data-abrir="${c.id}"><b>${c.numero}</b><span>${esc(c.titulo)}</span><i>${esc(status(c.id))}</i></button>`).join('')}
      </div>
    </div>`;
}

export function passosDoArtigo(id) {
  return CONSERTOS[id].etapas.map((e) => ({
    texto: e.pede,
    comandos: e.tipo === 'terminal' ? e.passos.map((x) => x.ex) : [],
    itens: e.tipo === 'ordem' ? e.passos : e.tipo === 'painel' ? e.campos.filter((x) => x.op).map((x) => { const v0 = e.campos.map((y) => y.v); return `${x.nome}: ${x.op.find((v) => x.ok(v, [], v0) === true)}`; }) : [],
  }));
}

export function listaArtigosHTML(resolvidos, atual, busca) {
  const q = busca.trim().toLowerCase();
  const abertos = CASOS.filter((c) => resolvidos.has(c.id) && (!q || `${ARTIGOS[c.id].join(' ')} ${c.categoria}`.toLowerCase().includes(q)));
  const fechados = q ? [] : CASOS.filter((c) => !resolvidos.has(c.id));
  return (abertos.map((c) => `<button type="button" class="gb-item" data-artigo="${c.id}" aria-current="${c.id === atual}"><b>${esc(ARTIGOS[c.id][0])}</b><small>${esc(c.categoria)}</small></button>`).join('') || `<p class="gb-vazio">${q ? 'Nenhum artigo liberado com esse termo.' : 'Nenhum artigo liberado ainda.'}</p>`)
    + (fechados.length ? `<h3>Resolva para liberar</h3>${fechados.map((c) => `<button type="button" class="gb-item trancado" data-abrir="${c.id}"><b>${c.numero} ${esc(c.titulo)}</b></button>`).join('')}` : '');
}

export function baseHTML(resolvidos, atual, busca) {
  const caso = resolvidos.has(atual) && CASOS.find((c) => c.id === atual);
  const a = caso && ARTIGOS[atual];
  return `
    <div class="gb${caso ? ' lendo' : ''}">
      <div class="gb-lista"><input type="search" data-busca-artigo value="${esc(busca)}" placeholder="Pesquisar na base" aria-label="Pesquisar na base de conhecimento"><div class="gb-rola">${listaArtigosHTML(resolvidos, atual, busca)}</div></div>
      <article class="gb-artigo" tabindex="-1">${caso ? `
        <button type="button" class="gb-voltar" data-nav="base">← Todos os artigos</button>
        <h2>${esc(a[0])}</h2>
        <h3>Como reconhecer</h3><p>${esc(a[1])}</p>
        <h3>Causa</h3><p>${esc(a[2])}</p>
        <h3>Como resolver</h3><ol>${passosDoArtigo(atual).map((x) => `<li>${esc(x.texto)}${x.itens.length ? `<ul>${x.itens.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}${x.comandos.length ? `<pre>${esc(x.comandos.join('\n'))}</pre>` : ''}</li>`).join('')}</ol>
        <h3>Teste final</h3><pre>${esc(CONSERTOS[atual].prova)}</pre>
        <p class="gb-aulas">Aulas: ${caso.aulas.map(([r, t]) => `<a href="#${r}">${esc(t)}</a>`).join('')}</p>
        <button type="button" class="ga-volta" data-abrir="${caso.id}">Ver o chamado ${caso.numero}</button>`
    : `<div class="gb-convite"><h2>Base de conhecimento</h2><p>${resolvidos.size ? 'Escolha um artigo na lista.' : 'Cada chamado solucionado libera um artigo com a causa, os comandos e o teste final.'}</p></div>`}</article>
    </div>`;
}

export function resumo(resolvidos, dados) {
  const areas = AREAS.map((area) => {
    const casos = CASOS.filter((c) => c.area === area);
    const feitos = casos.filter((c) => resolvidos.has(c.id));
    const erros = casos.reduce((s, c) => s + (dados[c.id]?.erros || 0) + (dados[c.id]?.conserto || 0), 0);
    return { area, casos, feitos, erros };
  });
  const medidos = CASOS.filter((c) => resolvidos.has(c.id) && dados[c.id]);
  // onde errou mais; no empate, onde falta mais chamado
  const fraca = [...areas].filter((a) => a.erros).sort((a, b) => b.erros - a.erros || (b.casos.length - b.feitos.length) - (a.casos.length - a.feitos.length))[0] || null;
  return { areas, medidos, primeira: medidos.filter((c) => !dados[c.id].erros).length, testes: medidos.length ? medidos.reduce((s, c) => s + dados[c.id].testes, 0) / medidos.length : 0, conserto: medidos.reduce((s, c) => s + dados[c.id].conserto, 0), fraca };
}

export function estatisticasHTML(resolvidos, dados) {
  const r = resumo(resolvidos, dados);
  const n = r.medidos.length;
  const nums = [[`${resolvidos.size}/${CASOS.length}`, 'solucionados'], [n ? `${Math.round((r.primeira / n) * 100)}%` : '0', 'acerto na primeira resposta'], [n ? r.testes.toFixed(1).replace('.', ',') : '0', 'testes por chamado'], [r.conserto, r.conserto === 1 ? 'erro no conserto' : 'erros no conserto']];
  const alvo = r.fraca;
  const pior = alvo && [...alvo.casos].sort((a, b) => ((dados[b.id]?.erros || 0) + (dados[b.id]?.conserto || 0)) - ((dados[a.id]?.erros || 0) + (dados[a.id]?.conserto || 0)))[0];
  const prox = CASOS.find((c) => !resolvidos.has(c.id) && (!alvo || c.area === alvo.area)) || CASOS.find((c) => !resolvidos.has(c.id));
  return `
    <div class="ge">
      <p class="ge-nums">${nums.map(([v, k]) => `<span><strong>${v}</strong>${k}</span>`).join('')}</p>
      <div class="ge-areas"><h2>Por área</h2><table><thead><tr><th scope="col">Área</th><th scope="col">Solucionados</th><th scope="col">Erros</th></tr></thead><tbody>${r.areas.map((a) => `<tr><th scope="row">${esc(a.area)}</th><td><span class="ge-barra" aria-hidden="true">${a.casos.map((c) => `<i class="${resolvidos.has(c.id) ? 'ok' : ''}"></i>`).join('')}</span>${a.feitos.length} de ${a.casos.length}</td><td>${a.erros}</td></tr>`).join('')}</tbody></table></div>
      <div class="ge-rever"><h2>${alvo ? `Reveja ${esc(alvo.area)}` : resolvidos.size ? 'Continue a fila' : 'Comece pela fila'}</h2>
        <p>${alvo ? `Foi onde você mais errou: ${alvo.erros} ${alvo.erros > 1 ? 'vezes' : 'vez'}. O chamado ${pior.numero} pesou mais.` : resolvidos.size ? 'Nenhum erro registrado até agora.' : 'Seus acertos, testes e erros aparecem aqui depois do primeiro chamado.'}</p>
        ${alvo ? `<p class="gb-aulas">${pior.aulas.map(([rota, t]) => `<a href="#${rota}">${esc(t)}</a>`).join('')}</p>` : ''}
        ${prox ? `<button type="button" class="gl-bt" data-abrir="${prox.id}">Abrir o chamado ${prox.numero}</button>` : ''}
      </div>
    </div>`;
}
