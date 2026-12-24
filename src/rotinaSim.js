// Situações de trabalho da trilha "Infraestrutura de Empresa". A pessoa decide e vê a consequência.
import './rotinaSim.css';
import { evento } from './analytics.js';

const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const hora = (min, base = 9 * 60) => { const t = base + min; return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function moldura(host, titulo, pedido, classe) {
  host.innerHTML = `<section class="rtn ${classe}" aria-label="${esc(titulo)}">
    <header class="rtn-topo"><div><h3>${esc(titulo)}</h3><p>${esc(pedido)}</p></div><button type="button" class="rtn-bt" data-a="zerar">Recomeçar</button></header>
    <div class="rtn-corpo"></div></section>`;
  return host.querySelector('.rtn-corpo');
}
// redesenhar troca os botões de lugar: devolve o foco para algo útil
const focar = (raiz, sel) => raiz.querySelector(sel)?.focus({ preventScroll: true });
// no celular o resultado pode nascer fora da tela
const mostrar = (raiz, sel) => raiz.querySelector(sel)?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

/* ---------- 1. a fila da segunda-feira ---------- */
const FILA = [
  { id: 'tv', quem: 'Diretoria', fala: 'URGENTE!!! A TV do corredor apagou', dur: 10, para: 0, ate: 240, pri: 'Baixa', nota: 'Pediu urgência, mas nada parou.' },
  { id: 'nota', quem: 'Faturamento', fala: 'A API da nota fiscal devolve erro 500', dur: 25, para: 6, ate: 60, pri: 'Alta', nota: 'Um setor inteiro sem trabalhar.' },
  { id: 'disco', quem: 'Zabbix', fala: 'Disco do servidor de backup em 86%', dur: 20, para: 0, ate: 120, pri: 'Média', nota: 'Ainda funciona, mas não pode ficar para amanhã.' },
  { id: 'srv', quem: 'Zabbix', fala: 'O servidor de arquivos não responde', dur: 40, para: 40, ate: 15, pri: 'Crítica', nota: 'Quarenta pessoas paradas de uma vez.' },
  { id: 'vlan', quem: 'Projetos', fala: 'Criar uma VLAN para as câmeras de amanhã', dur: 30, para: 0, ate: 300, pri: 'Baixa', nota: 'É um pedido com data, não uma falha.' },
  { id: 'ap', quem: 'Recepção', fala: 'O access point caiu, o caixa está sem rede', dur: 5, para: 1, ate: 75, pri: 'Alta', nota: 'Uma pessoa só, mas totalmente parada.' },
];
function contas(ordem) {
  let t = 0, paradas = 0;
  const itens = ordem.map(c => { const ini = t; t += c.dur; paradas += c.para * t; return { ...c, ini, fim: t, atrasou: ini > c.ate }; });
  return { itens, t, paradas, atrasos: itens.filter(i => i.atrasou).length };
}
const permutar = l => (l.length < 2 ? [l] : l.flatMap((x, i) => permutar([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [x, ...r])));
const horas = min => { const h = Math.floor(min / 60), m = min % 60; return m ? `${h} h ${m} min` : `${h} h`; };

function simFila(host) {
  const corpo = moldura(host, 'A fila da segunda-feira', 'São 9h e você está só. Clique nos chamados na ordem em que vai atender.', 'rtn-fila');
  let melhor = null, ordem = [];
  const total = FILA.reduce((s, c) => s + c.dur, 0);
  const desenhar = () => {
    const r = contas(ordem), fim = ordem.length === FILA.length;
    const parados = FILA.filter(c => !ordem.includes(c)).reduce((s, c) => s + c.para, 0);
    let resultado = '';
    if (fim) {
      melhor ??= Math.min(...permutar(FILA).map(contas).filter(x => !x.atrasos).map(x => x.paradas));
      const bom = !r.atrasos && r.paradas <= melhor * 1.05;
      resultado = `<div class="rtn-fim ${bom ? 'bom' : 'ruim'}" tabindex="-1"><strong>${bom ? 'Boa ordem.' : r.atrasos ? `${plural(r.atrasos, 'chamado começou', 'chamados começaram')} fora do prazo.` : 'Dentro do prazo, mas dava para parar menos gente.'}</strong>
        <p>Somando todo mundo, a empresa perdeu <b>${horas(r.paradas)}</b> de trabalho. Na melhor ordem seriam ${horas(melhor)}.</p>
        ${bom ? '<p>Quem para mais gente vem antes, e não quem escreve em maiúsculas.</p>' : '<p>Olhe quantas pessoas cada chamado deixa paradas, e não quem reclama mais alto.</p>'}</div>`;
    }
    corpo.innerHTML = `<div class="fi-lista" role="group" aria-label="Chamados abertos">${FILA.map(c => {
      const feito = r.itens.find(i => i.id === c.id);
      return `<button type="button" class="fi-ch${feito ? ' feito' : ''}" data-id="${c.id}"${feito ? ' disabled' : ''}>
        <b>${esc(c.quem)}${feito ? `, prioridade ${c.pri.toLowerCase()}` : ''}</b><span class="fi-fala">${esc(c.fala)}</span>
        <span class="fi-dados">${feito ? esc(c.nota) : `${c.para ? plural(c.para, 'pessoa parada', 'pessoas paradas') : 'Ninguém parado'}, leva ${c.dur} min`}</span>
        <span class="fi-num" aria-hidden="true">${feito ? ordem.indexOf(FILA.find(x => x.id === c.id)) + 1 : ''}</span></button>`;
    }).join('')}</div>
    <div class="fi-lado">
      <div class="fi-placar"><div><b>${hora(r.t)}</b><span>no relógio</span></div><div class="${parados ? 'alerta' : 'ok'}"><b>${parados}</b><span>${parados === 1 ? 'pessoa ainda parada' : 'pessoas ainda paradas'}</span></div></div>
      <ol class="fi-tempo" aria-label="Sua ordem de atendimento">${r.itens.map((i, k) => `<li class="${i.atrasou ? 'atrasou' : ''}${k === ordem.length - 1 ? ' novo' : ''}"><span>${hora(i.ini)}</span><i style="width:${Math.max(6, i.dur / total * 170)}px"></i><b>${esc(i.quem)}</b><small>${i.atrasou ? `devia começar até ${hora(i.ate)}` : 'no prazo'}</small></li>`).join('') || '<li class="vazio">Sua ordem aparece aqui.</li>'}</ol>
      ${resultado}
      ${ordem.length ? '<button type="button" class="rtn-bt" data-a="voltar">Desfazer o último</button>' : ''}
    </div>`;
    if (fim) { focar(corpo, '.rtn-fim'); mostrar(corpo, '.rtn-fim'); evento('Rotina', { sim: 'fila', atrasos: r.atrasos }); }
  };
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.id) { ordem.push(FILA.find(c => c.id === b.dataset.id)); desenhar(); if (ordem.length < FILA.length) focar(corpo, '.fi-ch:not(:disabled)'); }
    else if (b.dataset.a === 'voltar') { ordem.pop(); desenhar(); focar(corpo, '[data-a="voltar"], .fi-ch'); }
    else if (b.dataset.a === 'zerar') { ordem = []; desenhar(); }
  });
  desenhar();
}

/* ---------- 2. aplicar uma mudança em produção ---------- */
const QUANDO = [['ter', 'Terça, 10h', 'todo mundo trabalhando'], ['sex', 'Sexta, 17h', 'equipe e fornecedor saindo'], ['qui', 'Quinta, 20h', 'escritório vazio']];
const PREPARO = [['hml', 'Testar antes em Homologação'], ['snap', 'Tirar um snapshot da VM'], ['plano', 'Escrever como voltar atrás'], ['aviso', 'Avisar os setores']];
export function resultadoMudanca(q, p) {
  const log = [], aberto = q !== 'qui';
  const base = { ter: 600, sex: 1020, qui: 1200 }[q];
  let fora = 8, perdeu = false;
  log.push([0, 'Atualização iniciada. O sistema sai do ar.', '']);
  if (p.hml) {
    log.push([8, 'Tudo certo. O erro do relatório já tinha aparecido em Homologação e foi corrigido lá.', 'ok']);
  } else {
    log.push([8, 'O sistema voltou, mas ninguém consegue emitir nota. Esse erro só apareceu aqui.', 'erro']);
    if (p.snap && p.plano) { fora = 20; log.push([20, 'Você seguiu o plano e voltou o snapshot. Tudo como estava antes.', 'ok']); }
    else if (p.snap) { fora = 65; log.push([65, 'O snapshot existia, mas ninguém sabia a ordem dos passos. Voltou depois de uma hora.', 'aviso']); }
    else if (q === 'sex') { fora = 3780; perdeu = true; log.push([fora, 'Sem snapshot e sem fornecedor até segunda-feira. Voltou com o backup antigo.', 'erro']); }
    else { fora = 260; perdeu = true; log.push([fora, 'Sem snapshot, sobrou o backup da noite anterior. O que foi digitado depois dele se perdeu.', 'erro']); }
  }
  if (!p.aviso) log.push([fora, aberto ? 'Chegaram 23 chamados iguais: "o sistema caiu?". Ninguém foi avisado.' : 'Uma pessoa trabalhava de casa e perdeu o que estava fazendo. Ninguém foi avisado.', 'aviso']);
  const gente = aberto ? 80 : p.aviso ? 0 : 1;
  const nota = p.hml && p.snap && p.plano && p.aviso && q === 'qui' ? 'otimo' : perdeu || (fora > 30 && aberto) ? 'ruim' : 'medio';
  return { log, fora, gente, perdeu, nota, base };
}
function simMudanca(host) {
  const corpo = moldura(host, 'Atualize o sistema da empresa', 'O ERP tem uma versão nova, e 80 pessoas usam. Planeje, aplique e veja o que acontece.', 'rtn-mud');
  let q = 'ter', p = {}, res = null;
  const quandoFoi = (r, m) => (m >= 1440 ? 'seg.' : hora(m, r.base));
  const desenhar = () => {
    const falta = res && [...(q !== 'qui' ? ['um horário com o escritório vazio'] : []), ...PREPARO.filter(([k]) => !p[k]).map(([, t]) => t.toLowerCase().replace('homologação', 'Homologação').replace('vm', 'VM'))];
    corpo.innerHTML = `<div class="mu-plano">
      <fieldset><legend>Quando aplicar</legend><div class="mu-quando">${QUANDO.map(([id, t, d]) => `<label class="${q === id ? 'sel' : ''}"><input type="radio" name="mu-q" value="${id}"${q === id ? ' checked' : ''}><b>${t}</b><span>${d}</span></label>`).join('')}</div></fieldset>
      <fieldset><legend>O que fazer antes</legend><div class="mu-prep">${PREPARO.map(([id, t]) => `<label class="${p[id] ? 'sel' : ''}"><input type="checkbox" value="${id}"${p[id] ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
      <button type="button" class="rtn-bt forte" data-a="aplicar">${res ? 'Aplicar de novo' : 'Aplicar em Produção'}</button></div>
    <div class="mu-res ${res ? res.nota : ''}" role="status">${res ? `
      <div class="mu-nums"><div><b>${res.fora >= 1440 ? '2 dias e meio' : res.fora >= 60 ? horas(res.fora) : `${res.fora} min`}</b><span>fora do ar</span></div><div><b>${res.gente}</b><span>${res.gente === 1 ? 'pessoa atingida' : 'pessoas atingidas'}</span></div><div><b>${res.perdeu ? 'Sim' : 'Não'}</b><span>perdeu dados</span></div></div>
      <ol class="mu-log">${res.log.map(([m, t, c], i) => `<li class="${c}" style="--i:${i}"><time>${quandoFoi(res, m)}</time><span>${esc(t)}</span></li>`).join('')}</ol>
      <p class="mu-fecha">${res.nota === 'otimo' ? 'Mudança tranquila: quase ninguém percebe, e é assim que tem que ser.' : `${res.nota === 'ruim' ? 'A empresa sentiu.' : 'Passou, mas contou com a sorte.'} Faltou: ${esc(falta.join(', '))}.`}</p>`
      : '<div class="mu-espera"><b>Sistema no ar</b><span>O resultado aparece aqui depois que você aplicar.</span></div>'}</div>`;
  };
  host.addEventListener('change', e => {
    const i = e.target;
    if (i.type === 'radio') q = i.value; else p[i.value] = i.checked;
    res = null; desenhar(); focar(corpo, `input[value="${i.value}"]`);
  });
  host.addEventListener('click', e => {
    const a = e.target.closest('button')?.dataset.a; if (!a) return;
    if (a === 'aplicar') { res = resultadoMudanca(q, p); desenhar(); focar(corpo, '[data-a="aplicar"]'); mostrar(corpo, '.mu-res'); evento('Rotina', { sim: 'mudanca', nota: res.nota }); }
    if (a === 'zerar') { q = 'ter'; p = {}; res = null; desenhar(); }
  });
  desenhar();
}

/* ---------- 3. o desligamento ---------- */
const ACOES = [
  { id: 'bloq', t: 'Bloquear a conta', d: 'Disable-ADAccount marcos', dur: 2 },
  { id: 'sess', t: 'Encerrar sessões abertas', d: 'Revoke-MgUserSignInSession', dur: 3 },
  { id: 'arq', t: 'Passar os arquivos ao gestor', d: 'robocopy e caixa compartilhada', dur: 20 },
  { id: 'note', t: 'Recolher o notebook', d: 'Conferir o PAT-0231', dur: 10 },
  { id: 'form', t: 'Formatar o notebook', d: 'Imagem limpa pela rede', dur: 30 },
  { id: 'lic', t: 'Remover a licença', d: 'Set-MgUserLicense', dur: 2 },
  { id: 'inv', t: 'Atualizar o inventário', d: 'Estoque no GLPI', dur: 3 },
];
const ESTADO = [['conta', 'Conta da empresa'], ['cel', 'E-mail no celular'], ['arq', 'Arquivos de trabalho'], ['note', 'Notebook PAT-0231'], ['lic', 'Licença paga']];
export function desligar(ordem) {
  const f = new Set(), avisos = [];
  let t = 0;
  const e = { conta: ['Ativa', 'mal'], cel: ['Logado', 'mal'], arq: ['Só na conta e no notebook', 'neutro'], note: ['Com Marcos', 'neutro'], lic: ['Sendo cobrada', 'neutro'] };
  let vazou = false, perdeu = false;
  ordem.forEach(id => {
    const a = ACOES.find(x => x.id === id);
    if (id === 'form' && !f.has('note')) { avisos.push([t, 'Não dá para formatar: o notebook ainda está com Marcos.', 'aviso']); return; }
    if (id === 'inv' && !f.has('note')) { avisos.push([t, 'O notebook ainda não voltou, então não há o que atualizar.', 'aviso']); return; }
    t += a.dur; f.add(id);
    if (id === 'bloq') { e.conta = ['Bloqueada', 'bem']; if (!f.has('sess')) avisos.push([t, 'Conta bloqueada. Só que o celular ainda pode ficar logado por um tempo.', 'ok']); else avisos.push([t, 'Conta bloqueada. Nenhum login novo é aceito.', 'ok']); }
    if (id === 'sess') { if (f.has('bloq')) { e.cel = ['Desconectado', 'bem']; avisos.push([t, 'Sessões encerradas. O e-mail saiu do celular.', 'ok']); } else { f.delete('sess'); avisos.push([t, 'O celular saiu, mas a conta está ativa e Marcos entrou de novo com a senha.', 'erro']); } }
    if (id === 'arq') { if (perdeu) avisos.push([t, 'Você passou os e-mails. O que estava só no notebook já foi apagado.', 'aviso']); else { e.arq = ['Com o gestor', 'bem']; avisos.push([t, 'O gestor recebeu os e-mails e os documentos.', 'ok']); } }
    if (id === 'note') { e.note = ['Na sala da TI', 'bem']; avisos.push([t, 'Notebook recolhido, e a devolução foi assinada.', 'ok']); }
    if (id === 'form') { e.note = ['Limpo', 'bem']; if (!f.has('arq')) { perdeu = true; e.arq = ['Parte apagada', 'mal']; avisos.push([t, 'Notebook formatado antes de copiar os arquivos. A planilha de contratos só existia ali.', 'erro']); } else avisos.push([t, 'Notebook formatado e pronto para outra pessoa.', 'ok']); }
    if (id === 'lic') { e.lic = ['Liberada', 'bem']; avisos.push(f.has('arq') ? [t, 'Licença livre. A empresa para de pagar por ela.', 'ok'] : [t, 'Licença removida antes de salvar os e-mails. A caixa agora tem prazo para ser apagada.', 'aviso']); }
    if (id === 'inv') { avisos.push([t, 'Inventário em dia: PAT-0231 está no estoque.', 'ok']); }
    if (!vazou && t >= 8 && !(f.has('bloq') && f.has('sess'))) { vazou = true; avisos.push([t, f.has('bloq') ? 'Pelo celular ainda logado, Marcos encaminhou a lista de clientes para o e-mail pessoal.' : 'Com a conta ativa, Marcos baixou a lista de clientes.', 'erro']); }
  });
  return { e, avisos, t, vazou, perdeu, feitas: f, fim: ACOES.every(a => f.has(a.id)), cedo: f.has('lic') && f.has('arq') && ordem.indexOf('lic') < ordem.indexOf('arq') };
}
function simSaida(host) {
  const corpo = moldura(host, 'Revogue os acessos de uma conta', 'São 14h, e Marcos saiu da empresa. Execute as tarefas na ordem certa.', 'rtn-saida');
  let ordem = [];
  const desenhar = () => {
    const r = desligar(ordem);
    const limpo = !r.vazou && !r.perdeu && !r.cedo;
    corpo.innerHTML = `<div class="sa-acoes" role="group" aria-label="Tarefas">${ACOES.map(a => `<button type="button" data-id="${a.id}"${r.feitas.has(a.id) ? ' disabled class="feita"' : ''}><b>${a.t}</b><span>${a.d}</span></button>`).join('')}</div>
    <div class="sa-lado">
      <ul class="sa-estado" aria-label="Situação dos acessos">${ESTADO.map(([k, n]) => `<li class="${r.e[k][1]}"><span>${n}</span><b>${r.e[k][0]}</b></li>`).join('')}</ul>
      <ol class="mu-log" role="status">${r.avisos.slice(-4).map(([m, t, c], i, l) => `<li class="${c}${i === l.length - 1 ? ' novo' : ''}"><time>${hora(m, 840)}</time><span>${esc(t)}</span></li>`).join('') || '<li><time>14:00</time><span>Marcos saiu da sala com o notebook e o celular na mão.</span></li>'}</ol>
      ${r.fim ? `<div class="rtn-fim ${limpo ? 'bom' : 'ruim'}" tabindex="-1"><strong>${limpo ? 'Desligamento limpo.' : 'Terminou, mas teve prejuízo.'}</strong><p>${limpo ? 'Primeiro você fechou as portas, depois guardou o trabalho e só então limpou a máquina.' : `${r.vazou ? 'Feche a conta e as sessões antes de tudo. ' : ''}${r.perdeu ? 'Copie os arquivos antes de formatar. ' : ''}${r.cedo ? 'Salve os e-mails antes de tirar a licença.' : ''}`}</p></div>` : ''}
    </div>`;
    if (r.fim) { focar(corpo, '.rtn-fim'); mostrar(corpo, '.rtn-fim'); evento('Rotina', { sim: 'saida', limpo: String(limpo) }); }
  };
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.id) { ordem.push(b.dataset.id); desenhar(); if (!desligar(ordem).fim) focar(corpo, '.sa-acoes button:not(:disabled)'); }
    if (b.dataset.a === 'zerar') { ordem = []; desenhar(); }
  });
  desenhar();
}

/* ---------- plantão: três quedas para investigar ---------- */
const QUEDAS = [
  { titulo: 'A loja online responde 502', hora: '14:10', alerta: 'Alerta do Zabbix: 100% das páginas com erro.',
    graf: [['Páginas com erro', '%', [0, 0, 0, 0, 0, 0, 4, 18, 45, 80, 100, 100]], ['Memória da API', '%', [31, 30, 32, 31, 30, 45, 62, 80, 99, 40, 98, 99]], ['CPU do servidor', '%', [28, 30, 27, 29, 31, 30, 34, 33, 36, 32, 34, 31]]],
    cmds: [
      ['docker ps -a', 'NAMES   IMAGE            STATUS\nweb     nginx:1.27       Up 12 days\napi     loja-api:2.8.0   Restarting (137) 8 seconds ago\ndb      postgres:16      Up 12 days (healthy)'],
      ['docker logs --tail 3 api', '14:08:51 INFO  GET /produtos 200 4120ms\n14:08:58 WARN  cache com 1204551 itens\n14:09:02 INFO  GET /produtos 200 6893ms'],
      ["docker inspect -f '{{.State.OOMKilled}}' api", 'true'],
      ['docker images loja-api', 'REPOSITORY   TAG     CREATED\nloja-api     2.8.0   35 minutes ago\nloja-api     2.7.3   3 weeks ago'],
    ],
    acoes: [
      ['Voltar a API para a versão 2.7.3', true],
      ['Reiniciar o contêiner do nginx', 'O nginx está de pé há 12 dias. Ele só repassa o erro de quem está atrás dele.'],
      ['Dobrar a memória do contêiner', 'Segura por alguns minutos. O cache cresce sem limite e enche a memória de novo.'],
      ['Restaurar o backup do banco', 'O banco está saudável. Você perderia os pedidos de hoje e a API continuaria caindo.'],
    ],
    causa: 'O código 137 com OOMKilled em true quer dizer que o Linux matou o processo por falta de memória. O consumo só começou a subir depois da versão 2.8.0, que guarda tudo em cache e nunca limpa.',
    evitar: 'Limite de tamanho no cache e alerta de memória em 80%.', ver: ['cloud-cicd-deploy', 'Docker em produção'] },
  { titulo: 'O ERP não grava mais nada', hora: '03:20', alerta: 'Alerta do Zabbix: falha ao gravar no banco.',
    graf: [['Gravações com erro', '%', [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 100, 100]], ['Disco usado', '%', [61, 64, 68, 72, 76, 80, 84, 88, 93, 97, 100, 100]], ['CPU do servidor', '%', [12, 11, 13, 12, 14, 12, 11, 13, 12, 14, 9, 8]]],
    cmds: [
      ['df -h /', 'Filesystem  Size  Used  Avail  Use%  Mounted on\n/dev/sda2    50G   50G      0  100%  /'],
      ['du -sh /var/log/* | sort -h | tail -3', '180M  /var/log/journal\n210M  /var/log/nginx\n 38G  /var/log/erp'],
      ['ls -lh /var/log/erp', '-rw-r--r-- 1 erp erp  38G mar 14 03:19 debug.log\n-rw-r--r-- 1 erp erp  12M mar 14 03:10 app.log'],
      ['journalctl -u postgresql -n 2', 'postgres: ERROR: could not extend file: No space left on device\npostgres: HINT: Check free disk space.'],
    ],
    acoes: [
      ['Apagar o debug.log com rm', 'O arquivo some da lista, mas o ERP continua com ele aberto. O espaço só volta quando o programa for reiniciado.'],
      ['Esvaziar com truncate -s 0 debug.log', true],
      ['Apagar a pasta pg_wal do Postgres', 'Essa pasta guarda o que ainda não foi gravado de vez. Apagar ali corrompe o banco.'],
      ['Reiniciar o servidor', 'O disco continua cheio, e agora o Postgres nem consegue subir.'],
    ],
    causa: 'Alguém ligou o modo debug do ERP e esqueceu. O log cresceu até encher o disco, e o banco parou de gravar. O truncate zera o arquivo sem fechar, então o espaço volta na hora.',
    evitar: 'Desligar o debug, configurar o logrotate e alertar com o disco em 80%.', ver: ['linux-servicos', 'Processos, serviços e logs'] },
  { titulo: 'Os parceiros não acessam a API', hora: '00:20', alerta: 'Três empresas avisaram que a integração parou à meia-noite.',
    graf: [['Pedidos por minuto', '', [84, 80, 86, 82, 85, 81, 83, 80, 0, 0, 0, 0]], ['Memória do servidor', '%', [44, 45, 44, 46, 45, 44, 45, 44, 41, 41, 41, 41]], ['CPU do servidor', '%', [35, 33, 36, 34, 35, 34, 36, 33, 4, 3, 4, 3]]],
    cmds: [
      ['systemctl status nginx', '● nginx.service - A high performance web server\n   Active: active (running) since Mon; 3 weeks ago'],
      ['curl https://api.empresa.com', 'curl: (60) SSL certificate problem:\ncertificate has expired'],
      ['openssl x509 -noout -dates -in cert.pem', 'notBefore=Dec 15 00:00:00 2025 GMT\nnotAfter=Mar 14 23:59:59 2026 GMT'],
      ['certbot renew --dry-run', 'Challenge failed for domain api.empresa.com\nTimeout during connect (likely firewall problem)\nhttp://api.empresa.com:80'],
    ],
    acoes: [
      ['Reiniciar o nginx', 'Ele volta com o mesmo certificado vencido.'],
      ['Pedir para os parceiros usarem curl -k', 'O -k ignora a verificação. A conexão passaria a aceitar qualquer servidor falso no caminho.'],
      ['Criar um certificado autoassinado', 'Os sistemas dos parceiros não confiam em um certificado que você mesmo assinou.'],
      ['Liberar a porta 80 e rodar certbot renew', true],
    ],
    causa: 'O certificado venceu à meia-noite. A renovação automática vinha falhando porque uma regra nova do firewall fechou a porta 80, que o Let\'s Encrypt usa para conferir o domínio.',
    evitar: 'Alerta 20 dias antes de o certificado vencer, e não só quando cair.', ver: ['infra-firewall', 'Firewall'] },
];
const SLA_MIN = 30;
function grafico([nome, un, v]) {
  const max = Math.max(100, ...v), x = i => (i / (v.length - 1)) * 200, y = n => 44 - (n / max) * 40;
  const pts = v.map((n, i) => `${x(i).toFixed(1)},${y(n).toFixed(1)}`).join(' '), fim = v.at(-1);
  const ruim = Math.abs(fim - v[0]) > 25;
  return `<div class="pl-graf${ruim ? ' ruim' : ''}"><p><span>${nome}</span><b>${fim}${un}</b></p><svg viewBox="0 0 200 46" preserveAspectRatio="none" role="img" aria-label="${nome}: começou em ${v[0]}${un} e agora está em ${fim}${un}"><polygon points="0,46 ${pts} 200,46"/><polyline points="${pts}"/></svg></div>`;
}
function simPlantao(host) {
  const corpo = moldura(host, 'Você está de plantão', 'Três sistemas caíram. Investigue pelo terminal e escolha a correção.', 'rtn-plantao');
  let i, vistos, cmd, min, erradas, ultimo, certo, tempos;
  const caso = () => { vistos = new Set(); cmd = null; min = 0; erradas = {}; ultimo = ''; certo = false; };
  const zerar = () => { i = 0; tempos = []; caso(); };
  const desenhar = () => {
    if (i >= QUEDAS.length) {
      const dentro = tempos.filter(t => t <= SLA_MIN).length, media = Math.round(tempos.reduce((a, b) => a + b, 0) / tempos.length);
      corpo.innerHTML = `<div class="rtn-fim ${dentro === tempos.length ? 'bom' : 'ruim'}" tabindex="-1"><strong>Plantão encerrado: ${dentro} de ${tempos.length} dentro do SLA.</strong><p>Você levou em média ${media} minutos para trazer cada sistema de volta. Esse número tem nome: MTTR, o tempo médio de reparo.</p><p>${media > SLA_MIN ? 'Cada correção no chute custou 15 minutos. Ler mais uma saída no terminal custa 2.' : 'Você leu as pistas antes de mexer, e é isso que mantém o tempo baixo.'}</p><button type="button" class="rtn-bt forte" data-a="zerar">Fazer de novo</button></div>`;
      focar(corpo, '.rtn-fim'); evento('Rotina', { sim: 'plantao', dentro: `${dentro}/${tempos.length}` }); return;
    }
    const c = QUEDAS[i], estourou = min > SLA_MIN, saida = c.cmds.find(x => x[0] === cmd);
    corpo.innerHTML = `<div class="pl-esq">
        <div class="pl-topo"><div><b>${esc(c.titulo)}</b><span>${esc(c.hora)}. ${esc(c.alerta)}</span></div><div class="pl-sla${estourou ? ' ruim' : ''}"><b>${min} min</b><span>${estourou ? 'SLA estourado' : `SLA de ${SLA_MIN} min`}</span></div></div>
        ${c.graf.map(grafico).join('')}
      </div>
      <div class="pl-dir">
        <div class="pl-cmds" role="group" aria-label="Comandos">${c.cmds.map(([k]) => `<button type="button" data-c="${esc(k)}" class="${vistos.has(k) ? 'visto' : ''}"${k === cmd ? ' aria-pressed="true"' : ''}>${esc(k)}</button>`).join('')}</div>
        <pre class="pl-term" role="status">${saida ? `<b>$ ${esc(saida[0])}</b>\n${esc(saida[1])}` : 'Escolha um comando acima. Cada um leva 2 minutos.'}</pre>
        ${certo ? `<div class="rtn-fim bom"><strong>No ar de novo em ${min} minutos.</strong><p>${esc(c.causa)}</p><p><b>Para não repetir:</b> ${esc(c.evitar)} <a href="#${c.ver[0]}">Rever: ${esc(c.ver[1])}</a></p></div><button type="button" class="rtn-bt forte" data-a="prox">${i === QUEDAS.length - 1 ? 'Encerrar o plantão' : 'Próxima queda'}</button>`
      : `<p class="pl-perg">${ultimo ? `<span class="pl-erro">${esc(ultimo)} Foram mais 15 minutos fora do ar.</span>` : 'Qual correção você aplica?'}</p><div class="pl-acoes">${c.acoes.map(([t], k) => `<button type="button" data-k="${k}"${erradas[k] ? ' disabled' : ''}>${esc(t)}</button>`).join('')}</div>`}
      </div>`;
  };
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.c) { cmd = b.dataset.c; if (!vistos.has(cmd) && !certo) min += 2; vistos.add(cmd); desenhar(); focar(corpo, `[data-c="${CSS.escape(cmd)}"]`); }
    else if (b.dataset.k) {
      const r = QUEDAS[i].acoes[+b.dataset.k][1];
      if (r === true) { min += 5; certo = true; tempos.push(min); desenhar(); focar(corpo, '[data-a="prox"]'); mostrar(corpo, '.rtn-fim'); }
      else { min += 15; erradas[b.dataset.k] = r; ultimo = r; desenhar(); focar(corpo, '[data-k]:not(:disabled)'); }
    } else if (b.dataset.a === 'prox') { i += 1; if (i < QUEDAS.length) caso(); desenhar(); mostrar(corpo, '.pl-topo, .rtn-fim'); focar(corpo, '[data-c], .rtn-fim'); }
    else if (b.dataset.a === 'zerar') { zerar(); desenhar(); }
  });
  zerar(); desenhar();
}

/* ---------- SSH: salto e túnel ---------- */
const NOS = [['voce', 'Seu notebook', 'em casa'], ['salto', 'Servidor de salto', 'salto.empresa.com'], ['app', 'Servidor do ERP', '10.0.20.10'], ['db', 'Banco Postgres', '10.0.20.20:5432']];
const ROTAS_SSH = [
  { meta: 'Abra um terminal no servidor do ERP.', alvo: 'app', ops: [
    ['ssh ana@10.0.20.10', ['voce'], 'Tempo esgotado. O IP 10.0.20.10 é privado, e a internet não sabe chegar até ele.'],
    ['ssh ana@salto.empresa.com', ['voce', 'salto'], 'Você entrou, mas no servidor de salto. Ainda falta um pulo.'],
    ['ssh -J ana@salto.empresa.com ana@10.0.20.10', ['voce', 'salto', 'app'], true, 'O -J (ProxyJump) passa pelo salto e termina no ERP. Sua chave fica no notebook e nunca é copiada para o caminho.'],
  ] },
  { meta: 'Abra o banco no DBeaver do seu notebook, sem expor a porta 5432.', alvo: 'db', ops: [
    ['ssh -L 5433:10.0.20.20:5432 ana@salto.empresa.com', ['voce', 'salto', 'db'], true, 'O -L cria uma porta no seu notebook. O DBeaver conecta em localhost:5433, e o SSH leva até o banco por dentro da rede.'],
    ['ssh -R 5433:10.0.20.20:5432 ana@salto.empresa.com', ['voce', 'salto'], 'O -R faz o contrário: abre a porta no servidor de salto e traz a conexão para o seu lado.'],
    ['psql -h salto.empresa.com -p 5432', ['voce', 'salto'], 'Conexão recusada. O salto só aceita SSH, e não há banco rodando nele.'],
  ] },
  { meta: 'Traga o arquivo app.log do ERP para o seu notebook.', alvo: 'app', ops: [
    ['scp ana@10.0.20.10:/var/log/erp/app.log .', ['voce'], 'Tempo esgotado. Sem passar pelo salto, o endereço privado não responde.'],
    ['scp -J ana@salto.empresa.com app.log ana@10.0.20.10:/var/log/erp/', ['voce', 'salto', 'app'], 'O caminho está certo, mas o sentido não. A origem vem primeiro, então isto enviaria um arquivo seu.'],
    ['scp -J ana@salto.empresa.com ana@10.0.20.10:/var/log/erp/app.log .', ['voce', 'salto', 'app'], true, 'Origem primeiro, destino depois. O ponto no fim quer dizer "nesta pasta".'],
  ] },
];
function simTunel(host) {
  const corpo = moldura(host, 'Chegue aos servidores de dentro', 'Só o servidor de salto aceita conexão de fora. Escolha o comando de cada tarefa.', 'rtn-tunel');
  let i = 0, op = null;
  const desenhar = () => {
    const fim = i >= ROTAS_SSH.length, r = fim ? null : ROTAS_SSH[i], o = op === null || fim ? null : r.ops[op], ok = o?.[2] === true;
    const anda = o ? o[1] : ['voce'];
    corpo.innerHTML = `<div class="tu-mapa"><ol>${NOS.map(([id, n, d]) => `<li class="${anda.includes(id) && o ? 'passou' : ''}${!fim && r.alvo === id ? ' alvo' : ''}${id === 'voce' || id === 'salto' ? '' : ' dentro'}" style="--n:${anda.indexOf(id)}"><b>${n}</b><span>${d}</span></li>`).join('')}</ol><p>${o ? (ok ? 'Conexão completa.' : `Parou em: ${NOS.find(n => n[0] === anda.at(-1))[1].toLowerCase()}.`) : 'O tracejado é a rede interna: a internet não chega nela.'}</p></div>
    ${fim ? '<div class="rtn-fim bom" tabindex="-1"><strong>Você chegou a tudo sem abrir nenhuma porta nova.</strong><p>No firewall, só a porta do SSH do servidor de salto continua aberta. O ERP e o banco seguem invisíveis para a internet.</p></div>'
    : `<div class="tu-lado"><p class="tu-meta"><b>${i + 1} de ${ROTAS_SSH.length}.</b> ${esc(r.meta)}</p><div class="tu-ops">${r.ops.map(([c], k) => `<button type="button" data-k="${k}"${ok ? ' disabled' : ''} class="${k === op ? (ok ? 'certa' : 'errada') : ''}">${esc(c)}</button>`).join('')}</div>
      ${o ? `<div class="rtn-fim ${ok ? 'bom' : 'ruim'}" role="status"><p>${esc(ok ? o[3] : o[2])}</p></div>` : ''}${ok ? '<button type="button" class="rtn-bt forte" data-a="prox">Próxima tarefa</button>' : ''}</div>`}`;
  };
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) { op = +b.dataset.k; desenhar(); focar(corpo, ROTAS_SSH[i].ops[op][2] === true ? '[data-a="prox"]' : `[data-k="${op}"]`); }
    else if (b.dataset.a === 'prox') { i += 1; op = null; desenhar(); focar(corpo, '[data-k], .rtn-fim'); if (i === ROTAS_SSH.length) evento('Rotina', { sim: 'tunel' }); }
    else if (b.dataset.a === 'zerar') { i = 0; op = null; desenhar(); }
  });
  desenhar();
}

/* ---------- 5. um expediente ---------- */
const FERR = [
  ['mon', 'Monitoramento', 'Zabbix, Grafana', 'O monitoramento avisa que algo caiu, mas não resolve este pedido.'],
  ['ad', 'Active Directory', 'contas, grupos e GPO', 'O AD cuida de contas e permissões. Não é esse o caso aqui.'],
  ['rede', 'Painel de rede', 'switch, Wi-Fi, firewall', 'Nada indica falha de cabo, Wi-Fi ou VLAN neste pedido.'],
  ['ssh', 'Acesso remoto', 'SSH, RDP, AnyDesk', 'Você até consegue entrar em uma máquina, mas a resposta não está dentro dela.'],
  ['cofre', 'Cofre de senhas', 'Bitwarden, KeePass', 'Ninguém está precisando de uma senha guardada agora.'],
  ['glpi', 'Chamados', 'GLPI, Jira', 'O chamado registra o trabalho, mas aqui falta uma ação em outra ferramenta.'],
];
const DIA = [
  { h: '8h50', t: 'Você acabou de chegar. Ninguém reclamou de nada ainda.', p: 'Onde olhar primeiro?', f: 'mon', r: 'O painel mostra o backup da noite concluído e um disco em 88%. Você limpa os arquivos temporários antes que ele encha e pare o servidor.', l: ['srv-monitoramento', 'Monitoramento e logs'] },
  { h: '9h10', t: '"Uma analista nova começa hoje no Financeiro e não consegue entrar no computador."', p: 'Qual ferramenta resolve?', f: 'ad', r: 'Você cria a conta na OU do Financeiro e coloca no grupo GRP_Financeiro. A pasta do setor aparece sozinha no próximo login, por causa da GPO.', l: ['trilha-ad', 'Trilha de Active Directory'] },
  { h: '10h30', t: '"A sala de reunião está sem internet. No resto do andar funciona."', p: 'Onde está a pista?', f: 'rede', r: 'Só uma sala caiu, então o problema está perto dela. No painel, a porta do switch que atende a sala está na VLAN errada desde a troca de ontem.', l: ['infra-vlan', 'VLANs'] },
  { h: '14h00', t: '"O sistema interno mostra 502 Bad Gateway para todo mundo."', p: 'Por onde você entra?', f: 'ssh', r: 'O erro 502 diz que o servidor web está vivo, mas o programa atrás dele não responde. Por SSH, o docker ps -a mostra o contêiner da API parado, e o docker logs diz o motivo.', l: ['srv-ssh', 'SSH'] },
  { h: '16h15', t: 'A pessoa técnica da operadora chegou e precisa que você entre no roteador, que ninguém abre há um ano.', p: 'Onde está o que falta?', f: 'cofre', r: 'A senha está no cofre da equipe, com o número do contrato na nota. Você digita a senha no roteador e não a passa para ninguém.', l: ['rotina-inventario', 'Senhas e documentação'] },
  { h: '17h40', t: 'A causa do alerta de memória ainda não apareceu, e o próximo plantão começa em 20 minutos.', p: 'O que fazer antes de sair?', f: 'glpi', r: 'Você registra os gráficos, os comandos que já rodou e a próxima suspeita. O outro plantão continua do ponto em que você parou.', l: ['rotina-ti', 'Incidentes e SLA'] },
];
function simDia(host) {
  const corpo = moldura(host, 'Seu expediente', 'As seis ferramentas estão abertas. Em cada hora do dia, escolha a que resolve.', 'rtn-dia');
  let i = 0, certo = false, erro = null, vis = 0, primeira = 0, errou = false;
  const desenhar = () => {
    const c = DIA[i], fim = i === DIA.length - 1 && certo;
    corpo.innerHTML = `<ol class="di-linha" aria-label="Horários">${DIA.map((d, k) => `<li class="${k < vis || (k === i && certo) ? 'feito' : ''}${k === i ? ' atual' : ''}"${k === i ? ' aria-current="step"' : ''}><i></i>${d.h}</li>`).join('')}</ol>
    <div class="di-caso"><p class="di-texto">${esc(c.t)}</p>
      <div class="di-ret" role="status">${certo ? `<div class="rtn-fim bom"><strong>${esc(FERR.find(f => f[0] === c.f)[1])} resolve.</strong><p>${esc(c.r)}</p><p><a href="#${c.l[0]}">Rever: ${esc(c.l[1])}</a></p></div>` : erro ? `<div class="rtn-fim ruim"><strong>Ainda não.</strong><p>${esc(erro)}</p></div>` : `<p class="di-perg">${esc(c.p)}</p>`}</div>
      ${certo ? (fim ? `<p class="di-perg">Fim do expediente. Você acertou ${primeira} de ${DIA.length} na primeira tentativa.</p>` : '<button type="button" class="rtn-bt forte" data-a="prox">Avançar o relógio</button>') : ''}</div>
    <div class="di-ferr" role="group" aria-label="Ferramentas">${FERR.map(([id, n, d]) => `<button type="button" data-f="${id}"${certo ? ' disabled' : ''} class="${certo && id === c.f ? 'certa' : ''}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>`;
    if (fim) evento('Rotina', { sim: 'dia', primeira: `${primeira}/${DIA.length}` });
  };
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.f) {
      if (b.dataset.f === DIA[i].f) { certo = true; erro = null; if (!errou) primeira += 1; desenhar(); focar(corpo, '[data-a="prox"]'); }
      else { errou = true; erro = FERR.find(f => f[0] === b.dataset.f)[3]; desenhar(); focar(corpo, `[data-f="${b.dataset.f}"]`); }
    } else if (b.dataset.a === 'prox') { i += 1; vis = i; certo = false; erro = null; errou = false; desenhar(); focar(corpo, '[data-f]'); }
    else if (b.dataset.a === 'zerar') { i = 0; vis = 0; primeira = 0; certo = false; erro = null; errou = false; desenhar(); }
  });
  desenhar();
}

const SIMS = { fila: simFila, mudanca: simMudanca, saida: simSaida, plantao: simPlantao, tunel: simTunel, dia: simDia };
export function montarRotinaSims(raiz = document) {
  raiz.querySelectorAll('[data-rotina-sim]').forEach(h => {
    if (h.dataset.pronto) return;
    h.dataset.pronto = '1';
    SIMS[h.dataset.rotinaSim]?.(h);
  });
}
