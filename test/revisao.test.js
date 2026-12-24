// Erros já encontrados nos simuladores: estes testes não deixam voltar
import assert from 'node:assert';
import { registerHooks } from 'node:module';
registerHooks({ load: (u, c, n) => (u.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : n(u, c)) });
globalThis.location = { hostname: 'localhost' }; globalThis.window = globalThis;
const { CLIENTES, cabo, cobertura } = await import('../src/escritorioSim.js');
const { dvrNoAr } = await import('../src/natSim.js');
const { MISSOES_HTTP, responder, cumpriu } = await import('../src/httpSim.js');

// escritório: cada cliente tem um lugar bom em que nenhum cabo passa de 90 m, e dá para cobrir 90% com até 8 APs
for (const c of CLIENTES) {
  assert.ok(c.locais.some(l => l.ok && c.pontos.every(p => cabo(l, p) <= 90)), `${c.id}: sem lugar possível`);
  const aps = [];
  while (aps.length < 8 && (aps.length ? cobertura(c, aps).pct : 0) < 90) {
    let m = null;
    for (let x = 1; x < c.w; x += c.w / 14) for (let y = 1; y < c.h; y += c.h / 9) { const a = { x: x + 0.13, y: y + 0.17, potencia: 'media' }, { pct } = cobertura(c, [...aps, a]); if (!m || pct > m.pct) m = { a, pct }; }
    aps.push(m.a);
  }
  assert.ok(cobertura(c, aps).pct >= 90, `${c.id}: Wi-Fi não chega a 90%`);
}
const conta = CLIENTES[0];
assert.strictEqual(Math.round(Math.max(...conta.pontos.map(p => cabo(conta.locais[1], p)))), 39);

// NAT: só vale se a página do DVR abrir de verdade
const regra = (interna, protocolo = 'TCP') => [{ nome: 'dvr', externa: 8080, ip: '192.168.0.50', interna, protocolo }];
assert.ok(dvrNoAr(regra(80)));
for (const r of [regra(99), regra(554), regra(80, 'UDP'), []]) assert.ok(!dvrNoAr(r));

// HTTP: responder 200 em outro endereço não fecha a missão
const pedidos = MISSOES_HTTP.find(m => m.t === 'Veja os pedidos'), q = { ...pedidos.q, path: '/produtos' };
assert.strictEqual(responder(q, {}).s, 200);
assert.ok(!cumpriu(pedidos, responder(q, {}), q));
const certo = { ...pedidos.q, headers: [['Authorization', 'Bearer tok-ana']] };
assert.ok(cumpriu(pedidos, responder(certo, {}), certo));
console.log('OK: revisão dos simuladores');
