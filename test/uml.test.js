import assert from 'node:assert/strict';
import { MISSOES, LINHAS, situacao, avaliarLinha, sql, java, plantuml, espera } from '../src/umlRegras.js';
const nosDe = m => m.nos.map(n => (n.bandeja ? { ...n, x: n.fora ? 60 : 400, y: 130 } : { ...n }));
const certa = c => ({ a: c.a, b: c.b, t: c.t, ma: c.ma?.[0], mb: c.mb?.[0], ms: c.ms });
for (const m of MISSOES) {
  const ids = new Set(m.nos.map(n => n.id)); for (const c of [...m.alvo, ...(m.fixas ?? [])]) { assert(ids.has(c.a) && ids.has(c.b), m.id); assert(LINHAS[c.t]); }
  for (const k of Object.keys(m.extras ?? {})) assert(k.split('|').every(x => ids.has(x)), k);
  const l = m.alvo.map(certa); assert(situacao(m, nosDe(m), l).pronto, `${m.id} fecha com a resposta certa`);
  assert(!situacao(m, nosDe(m), l.slice(1)).pronto); assert(!situacao(m, nosDe(m), m.iniciais ?? []).pronto);
  if (m.tipo !== 'seq') for (const c of m.alvo) if (c.t !== 'assoc') assert.equal(avaliarLinha(m, { ...certa(c), a: c.b, b: c.a }).st, 'erro', `${m.id} invertida`);
  assert(plantuml(m, nosDe(m), l).split('\n').length > 3); assert(!/undefined/.test(plantuml(m, nosDe(m), l) + java(nosDe(m), l)));
}
const m = id => MISSOES.find(x => x.id === id), s = sql(nosDe(m('classes')), m('classes').alvo.map(certa));
assert(s.includes('cliente_id INT NOT NULL REFERENCES cliente(id)') && s.includes('ON DELETE CASCADE')); assert(s.indexOf('CREATE TABLE pedido ') < s.indexOf('CREATE TABLE item_pedido'));
assert(sql(nosDe(m('nn')), m('nn').alvo.map(certa)).includes('PRIMARY KEY (pizza_id, sabor_id)')); assert(sql(m('nn').nos, [{ a: 'Pizza', b: 'Sabor', t: 'assoc', ma: '0..*', mb: '1..*' }]).includes('não cabe'));
assert(java(nosDe(m('heranca')), m('heranca').alvo.map(certa)).includes('abstract class Pagamento implements Estornavel'));
assert(espera(m('lento'), m('lento').iniciais) > 4400 && espera(m('lento'), m('lento').alvo) < 300);
console.log('ok uml');
import { ler, INICIAL, TAREFAS, desenhar } from '../src/umlTexto.js';
{ const r = ler(INICIAL); assert(!r.erros.length); assert(!TAREFAS.some(t => t[1](r))); const f = ler(INICIAL.replace('GW->>API', 'GW-->>API').replace('participant App', 'participant DB as Banco\n  participant App') + '\n  API-->>App: 201\n  API->>DB: INSERT\n  GW-)API: pago'); assert(!f.erros.length && TAREFAS.every(t => t[1](f))); assert(desenhar(f).includes('Banco')); }
