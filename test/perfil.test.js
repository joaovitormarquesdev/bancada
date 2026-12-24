// O endereço /api/perfil só aceita as quatro respostas completas e limpa o texto livre
import assert from 'node:assert';
import handler from '../api/perfil.js';

delete process.env.PERFIL_WEBHOOK_URL;
const log = console.log; let registro = null;
async function chamar(method, body) {
  const r = { setHeader() {}, status(c) { this.codigo = c; return this; }, json(j) { this.corpo = j; return this; }, end() { return this; } };
  console.log = (_, t) => { registro = JSON.parse(t); };
  try { await handler({ method, body }, r); } finally { console.log = log; }
  return r.codigo;
}
const ok = { momento: 'Faço faculdade', objetivo: 'Mudar de área', foco: 'Redes', origem: 'Google' };
assert.strictEqual(await chamar('GET'), 405);
assert.strictEqual(await chamar('POST', { ...ok, origem: '' }), 400);
assert.strictEqual(await chamar('POST', 'não é json'), 400);
assert.strictEqual(registro, null);
assert.strictEqual(await chamar('POST', { ...ok, sugestao: `  a\n\tb ${'x'.repeat(400)}`, extra: 'fora' }), 200);
assert.deepStrictEqual(Object.keys(registro), ['ts', 'momento', 'objetivo', 'foco', 'origem', 'sugestao']);
assert.ok(registro.sugestao.startsWith('a b x') && registro.sugestao.length === 240);
console.log('OK: respostas do perfil validadas');
