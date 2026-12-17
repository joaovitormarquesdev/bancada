import assert from 'node:assert';
import { PECAS, FIG, PASSOS } from '../src/ilustra.js';
const todos = [...PECAS.map(x => [x.id, x.svg()]), ...Object.entries(FIG).map(([k, f]) => [k, f.svg()]), ...Object.entries(PASSOS).flatMap(([k, l]) => l.map(([, d], i) => [k + i, d]))];
for (const [id, s] of todos) {
  assert.ok(s.startsWith('<svg') && s.endsWith('</svg>'), id);
  assert.ok(!/undefined|NaN/.test(s), id + ' tem valor faltando');
  assert.ok(!/[—–]/.test(s), id + ' tem travessão');
}
for (const x of PECAS) for (const k of ['nome', 'texto', 'falha']) assert.ok(!/[—–]/.test(x[k]), x.id + ' ' + k);
console.log('OK ilustrações', todos.length);
import { DETALHE } from '../src/pecasDetalhe.js';
for (const x of PECAS) {
  assert.ok(DETALHE[x.id]?.length, 'sem detalhe: ' + x.id);
  for (const [h, ps] of DETALHE[x.id]) for (const t of [h, ...ps]) assert.ok(!/[—–]/.test(t), x.id + ' detalhe com travessão');
}
console.log('OK detalhes', Object.keys(DETALHE).length);
for (const x of PECAS.filter(z => z.variacoes)) {
  const s = x.variacoes.svg();
  assert.ok(s.startsWith('<svg') && !/undefined|NaN/.test(s), 'variação ' + x.id);
  for (const t of [x.variacoes.legenda, ...x.variacoes.itens.flat()]) assert.ok(!/[—–]/.test(t), 'travessão em variação ' + x.id);
}
assert.ok(PECAS.every(x => x.secao), 'peça sem seção');
console.log('OK variações', PECAS.filter(z => z.variacoes).length);
import { CMD, cmdHTML } from '../src/cmd.js';
for (const [id, c] of Object.entries(CMD)) {
  const h = cmdHTML(id);
  assert.ok(h.includes('cmd-tela') && !/undefined/.test(h), 'cmd ' + id);
  for (const t of [c.titulo, ...c.notas]) assert.ok(!/[—–]/.test(t), 'travessão no cmd ' + id);
}
console.log('OK cmd', Object.keys(CMD).length);
