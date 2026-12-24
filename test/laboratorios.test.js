// Os laboratórios de SQL, Git e Docker respondem como as ferramentas de verdade, e toda missão tem solução.
import assert from 'node:assert';
import { registerHooks } from 'node:module';
registerHooks({ load: (url, ctx, prox) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : prox(url, ctx)) });
const { executarSQL, criarBancoInicial, MISSOES_SQL } = await import('../src/sqlSim.js');
const { executarGit, estadoGit, equipeGit, MISSOES_GIT } = await import('../src/gitSim.js');
const { executarDocker, estadoDocker, MISSOES_DOCKER } = await import('../src/dockerSim.js');

// ---------- SQL
{
  const b = criarBancoInicial(), q = (s) => executarSQL(b, s), col = (s) => q(s).linhas.map((l) => l[0]);
  const erro = (s, en) => assert.throws(() => q(s), (e) => (e.en || '').includes(en), s);
  assert.deepEqual(col("SELECT id FROM pedidos WHERE valor > '1000'"), []);
  assert.deepEqual(col('SELECT "nome" FROM categorias'), ['Periféricos', 'Vídeo', 'Áudio']);
  assert.equal(col('SELECT SUM(valor) / COUNT(*) FROM pedidos')[0], 390);
  assert.equal(col('SELECT COUNT(*) FROM pedidos WHERE valor > 99999')[0], 0);
  // comparar com NULL nunca é verdadeiro, nem com NOT
  assert.deepEqual(col('SELECT clientes.nome FROM clientes LEFT JOIN pedidos ON pedidos.cliente_id = clientes.id WHERE NOT pedidos.valor > 5000 AND clientes.id = 5'), []);
  assert.equal(col('SELECT pedidos.id FROM clientes LEFT JOIN pedidos ON pedidos.cliente_id = clientes.id ORDER BY pedidos.id')[0], null);
  assert.equal(col('SELECT pedidos.id FROM clientes LEFT JOIN pedidos ON pedidos.cliente_id = clientes.id ORDER BY pedidos.id DESC')[0], 8);
  erro('SELECT nome FROM clientes HAVING id > 1', 'GROUP BY clause is required');
  const antes = JSON.stringify(b);
  erro('DELETE FROM clientes WHERE id = 1', 'FOREIGN KEY'); erro('INSERT INTO pedidos (cliente_id, produto_id, valor) VALUES (99, 1, 10)', 'FOREIGN KEY'); erro('UPDATE clientes SET id = 2 WHERE id = 5', 'UNIQUE');
  assert.equal(JSON.stringify(b), antes, 'comando recusado não muda nada');
  const e = { banco: criarBancoInicial(), gravado: null };
  for (const m of MISSOES_SQL.filter((x) => x.cmds && x.id !== 'desastre')) assert.ok(m.ok(e, executarSQL(e.banco, m.cmds[0])), `SQL ${m.id}`);
}

// ---------- Git
{
  const roda = (e, ...cmds) => { let r; for (const c of cmds) { r = executarGit(e, c).linhas.map((l) => l.txt).join('\n'); equipeGit(e); } return r; };
  let e = estadoGit();
  roda(e, 'git switch -c fix/login', 'git add login.js', 'git commit -m "corrige"');
  assert.match(roda(e, 'git switch main', 'git branch -d fix/login'), /not fully merged/);
  e.workingTree['login.js'] = 'rascunho';
  assert.match(roda(e, 'git switch fix/login'), /would be overwritten/); assert.equal(e.head, 'main'); assert.equal(e.workingTree['login.js'], 'rascunho');
  assert.match(roda(e, 'git merge fix/login'), /would be overwritten/);
  assert.match(roda(e, 'git restore .', 'git status'), /working tree clean/);
  assert.match(roda(e, 'git merge fix/login'), /Fast-forward/); assert.match(roda(e, 'git branch -d fix/login'), /Deleted/);
  // restore volta ao que está preparado, e não ao último commit
  e = estadoGit(); const pronto = e.workingTree['login.js']; roda(e, 'git add login.js'); e.workingTree['login.js'] = 'x'; roda(e, 'git restore login.js'); assert.equal(e.workingTree['login.js'], pronto);
  e = estadoGit(); e.workingTree['a.js'] = '1'; roda(e, 'git add login.js a.js'); assert.deepEqual(Object.keys(e.staged).sort(), ['a.js', 'login.js']);
  // missões do terminal até a branch chegar ao GitHub
  e = estadoGit();
  for (const m of MISSOES_GIT.slice(0, 5)) { assert.ok(!m.ok(e), `Git ${m.id} começa pendente`); roda(e, ...m.cmds); assert.ok(m.ok(e), `Git ${m.id}`); }
  e.prs.push({ branch: 'fix/login', fase: 'aberto' }); equipeGit(e);
  assert.match(roda(e, 'git switch main', 'git fetch', 'git status'), /behind 'origin\/main' by 1/);
}

// ---------- Docker
{
  const roda = (e, ...cmds) => { let r; for (const c of cmds) r = executarDocker(e, c).linhas.map((l) => l.txt).join('\n'); return r; };
  let e = estadoDocker(); const acha = (n) => e.conteineres.find((c) => c.nome === n);
  // o comando da aula
  roda(e, 'docker run -d --name site-web -p 8080:80 --restart unless-stopped nginx:1.27-alpine');
  assert.equal(acha('site-web').imagem, 'nginx:1.27-alpine'); assert.equal(acha('site-web').status, 'running');
  roda(e, 'docker run -dp 127.0.0.1:9000:80 --name b nginx'); assert.deepEqual(acha('b').portas, [{ host: '9000', cont: '80' }]);
  assert.match(roda(e, 'docker run -d -p abc:80 nginx'), /invalid port/);
  // nome só funciona em rede criada
  assert.match(roda(e, 'docker exec b ping site-web'), /bad address/);
  assert.match(roda(e, 'docker run -d --name c --network loja nginx'), /network loja not found/);
  roda(e, 'docker network create loja', 'docker run -d --name c --network loja nginx', 'docker run -d --name d --network loja nginx');
  assert.match(roda(e, 'docker exec c ping d'), /64 bytes/); assert.match(roda(e, 'docker network rm loja'), /in use/);
  // pasta do servidor não vira volume, e postgres sem senha não sobe
  roda(e, 'docker run -d --name f -v ./site:/usr/share/nginx/html nginx', 'docker run -d --name g -v dados:/x nginx'); assert.deepEqual(e.volumes, ['dados']);
  roda(e, 'docker run -d --name pg postgres:16'); assert.equal(acha('pg').status, 'exited'); assert.match(roda(e, 'docker logs pg'), /POSTGRES_PASSWORD/);
  roda(e, 'docker rm pg', 'docker run -d --name pg -e POSTGRES_PASSWORD=x postgres:16'); assert.equal(acha('pg').status, 'running');
  const n = e.conteineres.length; assert.match(roda(e, 'docker run --rm alpine ls /'), /etc/); assert.equal(e.conteineres.length, n);
  roda(e, 'docker stop f g'); assert.ok(acha('f').status === 'exited' && acha('g').status === 'exited');
  e = estadoDocker();
  for (const m of MISSOES_DOCKER) { assert.ok(!m.ok(e), `Docker ${m.id} começa pendente`); roda(e, ...m.cmds); assert.ok(m.ok(e), `Docker ${m.id}`); }
}
console.log('ok laboratórios');

// ---------- Linux: montador de permissões e linha de montagem
{
  const { MISSOES_CHMOD, octal, falta, efeito } = await import('../src/chmodSim.js'), { MISSOES_PIPE, rodarPipe, separarEtapas } = await import('../src/pipeSim.js');
  assert.deepEqual(MISSOES_CHMOD.map((m) => octal(m.quer)), ['644', '755', '600', '640', '770', '751']);
  for (const m of MISSOES_CHMOD) { assert.ok(falta(m.inicio, m) && !falta(m.quer, m), m.nome); assert.ok(m.porque.includes(octal(m.quer)), m.nome); }
  assert.deepEqual(efeito('rw-', { nome: 'p', dir: true }).map((x) => x[1]), [false, false, false], 'pasta sem x tranca tudo');
  for (const [i, m] of MISSOES_PIPE.entries()) { assert.ok(rodarPipe(m.linha, m).certo, m.pedido); assert.ok(!rodarPipe('cat auth.log', m).certo, m.pedido); assert.equal(rodarPipe(m.linha, m).passos.length, separarEtapas(m.linha).length, String(i)); }
  assert.ok(rodarPipe('grep -c Failed auth.log', MISSOES_PIPE[1]).certo, 'outro caminho com o mesmo resultado também vale');
  assert.deepEqual(separarEtapas('grep "a|b" x | wc -l'), ['grep "a|b" x', 'wc -l']);
}
console.log('ok linux');
