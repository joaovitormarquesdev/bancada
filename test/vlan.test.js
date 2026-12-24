import assert from 'node:assert';
import * as R from '../src/vlanRede.js';

const ir = (p, a, b, o) => R.trajeto(p, a, b, o), certa = R.redeCerta();
// mesma VLAN: três trechos, e a etiqueta só existe dentro do switch
const r = ir(certa, 'adm1', 'adm2'); assert.ok(r.ok); assert.deepStrictEqual(r.passos.map(x => x.tag), [null, 10, null]);
// VLANs diferentes passam pelo firewall e voltam com outra etiqueta
const q = ir(certa, 'adm1', 'fin1'); assert.strictEqual(q.motivo, 'roteado'); assert.deepStrictEqual(q.passos.map(x => x.tag), [null, 10, 10, 20, 20, null]);
assert.strictEqual(ir(certa, 'adm1', 'fin1', { interno: false }).motivo, 'regra');
for (const d of Object.keys(R.APARELHOS)) assert.ok(ir(certa, d, 'net').ok, d);
for (const d of ['adm1', 'adm2', 'fin1', 'imp', 'cel']) { assert.strictEqual(ir(certa, 'vis', d).motivo, 'regra'); assert.strictEqual(ir(certa, d, 'vis').motivo, 'regra'); }
assert.ok(ir(certa, 'adm1', 'cel').ok && ir(certa, 'cel', 'adm1').ok);
const com = f => { const p = R.redeCerta(); f(p); return p; };
assert.strictEqual(ir(com(p => { p[23] = { modo: 'access', vlan: 10, permite: [], up: true }; }), 'vis', 'net').motivo, 'access');
assert.strictEqual(ir(com(p => { p[24].permite = [10, 30]; }), 'fin1', 'net').motivo, 'permite');
assert.strictEqual(ir(com(p => { p[2].modo = 'trunk'; p[2].permite = [10]; }), 'adm2', 'adm1').motivo, 'trunk');
assert.strictEqual(ir(com(p => { p[2].modo = 'trunk'; p[2].permite = [10]; }), 'adm1', 'adm2').motivo, 'trunk');
assert.strictEqual(ir(com(p => { p[6].up = false; }), 'fin1', 'imp').motivo, 'porta');
// todo trajeto que falha marca onde o quadro morreu
for (const p of [certa, R.redeDeFabrica()]) for (const a of Object.keys(R.APARELHOS)) for (const b of [...Object.keys(R.APARELHOS), 'net']) if (a !== b) { const t = ir(p, a, b); assert.strictEqual(!!t.passos.at(-1).morre, !t.ok, a + b); assert.ok(t.txt, a + b); }
// broadcast: de fábrica chega em todos os aparelhos com fio; separado, só na própria VLAN
assert.deepStrictEqual(R.broadcast(R.redeDeFabrica(), 'adm1').ids, ['adm2', 'fin1', 'imp']);
assert.deepStrictEqual(R.broadcast(certa, 'adm1').ids, ['adm2', 'cel']);
assert.deepStrictEqual(R.broadcast(certa, 'fin1').ids, ['imp']);

// console: seguir as sugestões completa as cinco missões
const st = R.novoSwitch(); let n = 0;
for (let c; (c = R.sugerir(st)) && n < 60; n++) assert.ok(R.executar(st, c), c);
assert.ok(R.MISSOES.every(m => m.ok(st)), `${n} comandos`); assert.ok(n < 25);
assert.deepStrictEqual(ir(st.portas, 'vis', 'net').ok, true);
// salvo sobrevive à queda de luz; não salvo, não
R.religar(st); assert.ok(R.MISSOES.every(m => m.ok(st)));
const s2 = R.novoSwitch(); for (const c of ['en', 'conf t', 'vlan 10', 'na ADM', 'int gi0/1', 'sw mo ac', 'sw ac vl 10']) assert.ok(R.executar(s2, c), c);
assert.strictEqual(s2.portas[1].vlan, 10); assert.ok(R.executar(s2, 'do wr mem')); assert.ok(!s2.mudou); assert.ok(R.executar(s2, 'do sh vlan br'));
assert.ok(R.executar(s2, 'interface GigabitEthernet0/24')); assert.ok(R.executar(s2, 'sw tr all vl 10,20')); assert.ok(R.executar(s2, 'sw tr all vl add 30')); assert.deepStrictEqual(s2.portas[24].permite, [10, 20, 30]);
assert.ok(R.executar(s2, 'sw tr all vl rem 20')); assert.deepStrictEqual(s2.portas[24].permite, [10, 30]);
R.religar(s2); assert.strictEqual(s2.portas[1].vlan, 10); assert.deepStrictEqual(s2.portas[24].permite, []);
// comando no modo errado avisa onde ele funciona
const s3 = R.novoSwitch(); assert.ok(!R.executar(s3, 'vlan 10')); assert.match(s3.linhas.at(-1).txt, /\(config\)#/); assert.ok(!R.executar(s3, 'xyz'));
assert.ok(!R.executar(s3, 'conf t')); R.executar(s3, 'en'); assert.ok(!R.executar(s3, 'show')); assert.match(s3.linhas.at(-1).txt, /Incomplete/);
assert.strictEqual(R.completar(s3, 'conf'), 'configure '); assert.strictEqual(R.completar(s3, 'sh int tr'), 'show interfaces trunk ');
// chamados começam quebrados e o conserto resolve
const conserto = [['int gi0/24', 'sw tr all vl add 20'], ['int gi0/2', 'sw ac vl 10'], ['int gi0/23', 'sw mo tr', 'sw tr all vl 10,30'], ['int gi0/6', 'no shut']];
R.CHAMADOS.forEach((c, k) => { const s = R.abrirChamado(k); assert.ok(!R.chamadoResolvido(s, k), c.fala); for (const x of ['en', 'conf t', ...conserto[k]]) assert.ok(R.executar(s, x), x); assert.ok(R.chamadoResolvido(s, k), c.fala); });
console.log('ok vlan');
