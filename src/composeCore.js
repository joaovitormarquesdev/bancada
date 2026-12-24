// docker compose de mentira: lê o YAML que a pessoa editou e sobe os serviços como o Docker faria.
export function lerYaml(txt) {
  const ls = txt.split('\n').map((t, i) => ({ t: t.replace(/(^|\s)#.*$/, ''), n: i + 1 })).filter(l => l.t.trim());
  const erro = (n, m) => { throw new Error(`yaml: line ${n}: ${m}`); };
  const val = (s, n) => { s = s.trim(); const m = /^(["'])(.*)\1$/.exec(s); if (m) return m[2]; if (/^["']/.test(s)) erro(n, 'found unexpected end of stream'); if (/^\[.*\]$/.test(s)) return s.slice(1, -1).split(',').map(x => val(x, n)).filter(x => x !== ''); return s; };
  for (const l of ls) { if (/^ *\t/.test(l.t)) erro(l.n, 'found character that cannot start any token'); l.r = l.t.search(/\S/); l.s = l.t.trim(); }
  let p = 0;
  const bloco = r => {
    const lista = ls[p].s.startsWith('- ') || ls[p].s === '-', o = lista ? [] : {};
    while (p < ls.length && ls[p].r === r) {
      const l = ls[p];
      if (lista) { if (!l.s.startsWith('-')) break; o.push(val(l.s.slice(1), l.n)); p++; if (ls[p]?.r > r) erro(ls[p].n, 'did not find expected \'-\' indicator'); continue; }
      const m = /^([^:\s][^:]*):(?:\s+(.*))?$/.exec(l.s); if (!m) erro(l.n, l.s.startsWith('-') ? 'did not find expected key' : 'could not find expected \':\'');
      if (m[1] in o) erro(l.n, `mapping key "${m[1]}" already defined`);
      p++; const seg = ls[p]; if (m[2]?.trim()) { o[m[1]] = val(m[2], l.n); if (seg?.r > r) erro(seg.n, 'mapping values are not allowed in this context'); } else if (seg && (seg.r > r || (seg.r === r && seg.s.startsWith('- ')))) o[m[1]] = bloco(seg.r); else o[m[1]] = null;
    }
    if (p < ls.length && ls[p].r > r) erro(ls[p].n, 'did not find expected key');
    return o;
  };
  if (!ls.length) return {}; const o = bloco(ls[0].r); if (p < ls.length) erro(ls[p].n, 'did not find expected key'); return o;
}
const base = ({ porta = '8080:3000', host = 'banco', senha = true, api = '', banco = '', fim = '' } = {}) => `services:
  api:
    image: loja-api:1.4
    ports:
      - "${porta}"
    environment:
      DB_HOST: ${host}
      DB_PASS: segredo123${api}

  banco:
    image: postgres:16-alpine
${senha ? '    environment:\n      POSTGRES_PASSWORD: segredo123\n' : ''}    volumes:
      - dados:/var/lib/postgresql/data${banco}

volumes:
  dados:${fim}`;
export const CASOS_COMPOSE = [
  { titulo: 'Porta ocupada', pedido: 'A loja não sobe neste servidor. O painel que já usa a 8080 precisa continuar no ar.', yaml: base(), ocupada: { 8080: 'painel' }, porque: 'Só o lado esquerdo muda. Dentro do contêiner, a porta continua a mesma.', dicas: ['Rode o up e leia o fim da mensagem: que porta já tem dono?', 'Em "8080:3000", o número da esquerda é o do servidor.'] },
  { titulo: 'Banco que não fica de pé', pedido: 'A API reclama do banco. Descubra por que ele parou e deixe a loja abrindo.', yaml: base({ senha: false }), porque: 'Na primeira vez, o Postgres se recusa a criar o banco sem senha. O log dele dizia isso.', dicas: ['Use ps -a: quem parou primeiro? Leia o log dele, e não o da API.', 'Falta a chave environment no banco, com POSTGRES_PASSWORD igual à senha que a API usa.'] },
  { titulo: 'Funcionava no meu PC', pedido: 'Fora do Docker a API achava o banco. Dentro dele, não acha mais.', yaml: base({ host: 'localhost' }), porque: 'Para um contêiner, localhost é ele mesmo. O banco atende pelo nome do serviço.', dicas: ['Leia o log da API. Em que endereço ela tentou?', 'Troque o DB_HOST pelo nome que o banco tem no arquivo.'] },
  { titulo: 'Tudo verde e não abre', pedido: 'Os dois contêineres estão de pé, e o navegador não abre a página na 8080.', yaml: base({ porta: '8080:80' }), porque: 'A porta da direita tem de ser a que o programa escuta, e quem diz qual é o log dele.', dicas: ['O log da API diz em que porta ela escuta.', 'O lado direito de ports aponta para dentro do contêiner.'] },
  { titulo: 'Redes separadas', pedido: 'Alguém organizou as redes, e a API parou de achar o banco. Conserte sem publicar a porta do banco.', yaml: base({ api: '\n    networks:\n      - frente', banco: '\n    networks:\n      - interna', fim: '\n\nnetworks:\n  frente:\n  interna:' }), rede: true, porque: 'O nome do serviço só é encontrado por quem está na mesma rede.', dicas: ['Compare as redes dos dois serviços.', 'A API pode estar em duas redes ao mesmo tempo.'] },
  { titulo: 'Morre sem dizer nada', pedido: 'A API cai segundos depois de subir, e o log não mostra erro nenhum.', yaml: base({ api: '\n    mem_limit: 64m' }), porque: 'Código 137 é o processo morto à força. Aqui foi o limite de memória, e por isso não houve log.', dicas: ['O log não ajuda. Veja o código de saída no ps -a.', '137 costuma ser falta de memória. Esta API precisa de uns 180 MB.'] },
];
const CHAVES = ['image', 'build', 'ports', 'environment', 'env_file', 'volumes', 'networks', 'depends_on', 'restart', 'mem_limit', 'cpus', 'healthcheck', 'container_name', 'command', 'logging', 'user'];
const mb = s => { const m = /^(\d+(?:\.\d+)?)\s*([kmg])?b?$/i.exec(String(s)); return m ? m[1] * ({ k: 1 / 1024, m: 1, g: 1024 }[(m[2] || '').toLowerCase()] ?? 1 / 1048576) : NaN; };
const lista = v => v == null ? [] : Array.isArray(v) ? v : typeof v === 'object' ? Object.keys(v) : [v];
const amb = v => Array.isArray(v) ? Object.fromEntries(v.map(x => { const i = x.indexOf('='); return i < 0 ? [x, ''] : [x.slice(0, i), x.slice(i + 1)]; })) : v && typeof v === 'object' ? v : {};
export function subir(txt, caso) {
  let y; try { y = lerYaml(txt); } catch (x) { return { erro: x.message }; }
  const sv = y.services; if (!sv || typeof sv !== 'object' || Array.isArray(sv)) return { erro: 'no configuration file provided: services must be a mapping' };
  const s = {}, portas = { ...(caso.ocupada || {}) };
  for (const [nome, c] of Object.entries(sv)) {
    if (!c || typeof c !== 'object' || Array.isArray(c)) return { erro: `services.${nome} must be a mapping` };
    for (const k of Object.keys(c)) if (!CHAVES.includes(k)) return { erro: `validating compose.yaml: services.${nome} additional properties '${k}' not allowed` };
    if (!c.image && !c.build) return { erro: `service "${nome}" has neither an image nor a build context specified: invalid compose project` };
    for (const v of lista(c.volumes)) { const a = String(v).split(':')[0]; if (!/^[./~]/.test(a) && !(y.volumes && a in y.volumes)) return { erro: `service "${nome}" refers to undefined volume ${a}: invalid compose project` }; }
    for (const r of lista(c.networks)) if (r !== 'default' && !(y.networks && r in y.networks)) return { erro: `service "${nome}" refers to undefined network ${r}: invalid compose project` };
    for (const d of lista(c.depends_on)) if (!(d in sv)) return { erro: `service "${nome}" depends on undefined service "${d}": invalid compose project` };
    if (c.mem_limit != null && Number.isNaN(mb(c.mem_limit))) return { erro: `services.${nome}.mem_limit invalid size: '${c.mem_limit}'` };
    const pub = []; for (const q of lista(c.ports)) { const m = /^(?:[\d.]+:)?(\d+):(\d+)(?:\/tcp)?$/.exec(q); if (!m) { if (/^\d+$/.test(q)) { pub.push([0, +q]); continue; } return { erro: `services.${nome}.ports invalid containerPort: ${q}` }; } if (+m[1] > 65535 || +m[2] > 65535) return { erro: `services.${nome}.ports invalid port: ${q}` }; pub.push([+m[1], +m[2]]); }
    s[nome] = { img: String(c.image || nome), tipo: /postgres/.test(c.image) ? 'banco' : /loja-api/.test(c.image) ? 'api' : '', env: amb(c.environment), pub, redes: c.networks ? lista(c.networks) : ['default'], mem: c.mem_limit != null ? mb(c.mem_limit) : Infinity, estado: 'Up', log: [] };
    if (!s[nome].tipo) return { erro: `Error response from daemon: pull access denied for ${s[nome].img}, repository does not exist or may require 'docker login'` };
  }
  let trava = '';
  for (const [nome, c] of Object.entries(s)) for (const [h] of c.pub) if (h) { if (portas[h]) { trava ||= `Error response from daemon: driver failed programming external connectivity on endpoint loja-${nome}-1: Bind for 0.0.0.0:${h} failed: port is already allocated`; c.estado = 'Created'; } else portas[h] = nome; }
  for (const c of Object.values(s)) if (c.tipo === 'banco' && c.estado === 'Up') { if (!c.env.POSTGRES_PASSWORD && c.env.POSTGRES_HOST_AUTH_METHOD !== 'trust') { c.estado = 'Exited'; c.cod = 1; c.log = ['Error: Database is uninitialized and superuser password is not specified.', '       You must specify POSTGRES_PASSWORD to a non-empty value for the', '       superuser. For example, "-e POSTGRES_PASSWORD=password" on "docker run".']; } else if (c.mem < 40) { c.estado = 'Exited'; c.cod = 137; } else c.log = ['PostgreSQL init process complete; ready for start up.', 'LOG:  listening on IPv4 address "0.0.0.0", port 5432', 'LOG:  database system is ready to accept connections']; }
  for (const c of Object.values(s)) if (c.tipo === 'api' && c.estado === 'Up') {
    const h = String(c.env.DB_HOST || 'localhost'), b = s[h], cai = l => { c.estado = 'Exited'; c.cod = 1; c.log.push(...l, `    at conectar (/app/banco.js:12:9)`); }; c.log = ['loja-api 1.4 iniciando'];
    if (c.mem < 180) { c.estado = 'Exited'; c.cod = 137; } else if (h === 'localhost' || h === '127.0.0.1' || b === c) cai(['Error: connect ECONNREFUSED 127.0.0.1:5432']);
    else if (!b || b.estado !== 'Up' || !b.redes.some(r => c.redes.includes(r))) cai([`Error: getaddrinfo ENOTFOUND ${h}`]);
    else if (b.env.POSTGRES_HOST_AUTH_METHOD !== 'trust' && c.env.DB_PASS !== b.env.POSTGRES_PASSWORD) cai(['error: password authentication failed for user "postgres"']);
    else c.log.push(`banco conectado em ${h}:5432`, 'ouvindo em 0.0.0.0:3000');
  }
  return { s, trava };
}
export const portaDa = r => Object.values(r?.s || {}).find(c => c.tipo === 'api')?.pub[0]?.[0] || 0;
export function curl(r, porta, caso) {
  if (caso.ocupada?.[porta]) return { txt: 'HTTP/1.1 200 OK\n\n<title>Painel do servidor</title>' };
  const c = Object.values(r?.s || {}).find(x => x.estado === 'Up' && x.pub.some(([h]) => h === porta));
  if (!c) return { txt: `curl: (7) Failed to connect to localhost port ${porta}: Connection refused` };
  const d = c.pub.find(([h]) => h === porta)[1]; if (c.tipo === 'api' && d === 3000) return { ok: true, txt: 'HTTP/1.1 200 OK\n\n<title>Loja</title>' };
  return { txt: c.tipo === 'banco' ? 'curl: (52) Empty reply from server' : 'curl: (56) Recv failure: Connection reset by peer' };
}
export function ps(r) {
  const l = Object.entries(r?.s || {}); if (!l.length) return 'NAME          STATUS                     PORTS';
  return ['NAME          STATUS                     PORTS', ...l.map(([n, c]) => `${`loja-${n}-1`.padEnd(14)}${(c.estado === 'Up' ? 'Up 8 seconds' : c.estado === 'Created' ? 'Created' : `Exited (${c.cod}) 5 seconds ago`).padEnd(27)}${c.estado === 'Up' ? c.pub.map(([h, d]) => h ? `0.0.0.0:${h}->${d}/tcp` : `${d}/tcp`).join(', ') || (c.tipo === 'banco' ? '5432/tcp' : '3000/tcp') : ''}`)].join('\n');
}
export function venceuCompose(i, r, porta) {
  const c = CASOS_COMPOSE[i]; if (!r?.s || r.trava || !curl(r, porta, c).ok) return { ok: false };
  const b = Object.values(r.s).find(x => x.tipo === 'banco'); if (!b || b.estado !== 'Up') return { ok: false };
  if (c.rede && b.pub.length) return { ok: false, aviso: 'A loja abriu, mas a porta do banco ficou aberta para fora. Tire o ports do banco.' };
  if (i !== 0 && porta !== 8080) return { ok: false, aviso: 'Abriu, só que o pedido era na porta 8080.' };
  return { ok: true };
}
