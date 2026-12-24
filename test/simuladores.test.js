import assert from 'node:assert';
import { registerHooks } from 'node:module';
registerHooks({ load: (url, ctx, prox) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : prox(url, ctx)) });
const { MISSOES_HTTP, responder } = await import('../src/httpSim.js');
const { MISSOES_FW, decidir } = await import('../src/firewallSim.js');
const { rota } = await import('../src/vpnSim.js');
const { CIRCUITOS, leituraDe } = await import('../src/circuito.js');
const { PROVAS } = await import('../src/provasDados.js');

// HTTP: cada missão começa no erro esperado e tem solução
const env = (i, muda = {}, e = {}) => { const q = { ...structuredClone(MISSOES_HTTP[i].q), ...muda }, r = responder(q, e); return [r.s, MISSOES_HTTP[i].ok(r, q), r]; };
const J = ['Content-Type', 'application/json'], ANA = ['Authorization', 'Bearer tok-ana'], ADM = ['Authorization', 'Bearer tok-admin'];
assert.deepEqual(MISSOES_HTTP.map((x, i) => env(i, {}, { limite: x.limite })[0]), [200, 404, 401, 400, 415, 403, 200, 429, 502, 200]);
assert.ok(env(1, { path: '/produtos/2' })[1]); assert.ok(env(2, { headers: [ANA] })[1]);
assert.ok(env(3, { body: '{"cliente_id":10,"valor":150}' })[1]);
assert.equal(env(4, { headers: [J, ANA] })[0], 422); assert.ok(env(4, { headers: [J, ANA], body: '{"cliente_id":10,"valor":1}' })[1]);
assert.ok(env(5, { headers: [ADM] })[1]); assert.ok(!env(6)[1] && env(6, { headers: [['If-None-Match', '"v7"']] })[1]);
assert.ok(env(7)[1]); assert.ok(env(8, {}, { pagamentos: true })[1]); assert.ok(!env(9)[1] && env(9, {}, { cors: true })[1]);

// firewall: começa errado e a solução pensada resolve
const passa = (i, regras) => MISSOES_FW[i].pacotes.every(p => decidir(regras, p).acao === p.quer);
const R = (acao, de, para, porta) => ({ acao, de, para, porta });
MISSOES_FW.forEach((m, i) => assert.ok(!passa(i, m.regras), m.t));
const a = MISSOES_FW[0].regras; assert.ok(passa(0, [a[1], a[0], a[2]]));
assert.ok(passa(1, [...MISSOES_FW[1].regras, R('ok', 'guest', 'wan', 'udp/53')]));
assert.ok(passa(2, [R('ok', 'wan', 'dmz', 'tcp/443'), R('ok', 'lan', 'any', 'any')]));
assert.ok(passa(3, [R('ok', 'wan', 'vpn', 'udp/51820'), R('ok', 'vpn', 'lan', 'tcp/3389'), R('ok', 'lan', 'any', 'any')]));

assert.ok(!rota('sem', 'erp').chega && rota('split', 'erp').chega && !rota('full', 'erp', true).chega);
assert.equal(rota('full', 'video').via, 'volta'); assert.equal(rota('split', 'video').via, 'fora');

// circuito: todo caso difere do normal e aponta para uma peça que existe
for (const c of Object.values(CIRCUITOS)) for (const k of c.casos) {
  assert.ok(c.pecas[k.r]); assert.ok(Object.keys(c.pontos).some(p => [0, 1].some(e => leituraDe(c, k, p, e) !== c.pontos[p].ok[e])), k.q);
  for (const p of Object.keys(k.l)) assert.ok(c.pontos[p], p);
}
// provas: toda resposta aponta para uma linha, sem id repetido
for (const [n, p] of Object.entries(PROVAS)) {
  const ids = p.linhas.map(l => l.id).filter(Boolean); assert.equal(new Set(ids).size, ids.length, n);
  for (const q of p.perguntas) for (const c of [q.certa].flat()) assert.ok(ids.includes(c), `${n}: ${c}`);
}
console.log('ok simuladores');
