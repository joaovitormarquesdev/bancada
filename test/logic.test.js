import assert from 'node:assert';
import * as L from '../src/logic.js';
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

near(L.ohm({ v: 9, r: 450 }).i, 0.02);
assert.deepStrictEqual(L.ohm({ v: 9, r: 0 }), { i: null, curto: true });
const led = L.resistorLed({ vf: 2, vfonte: 5, iMa: 15 });
near(led.r, 200); near(led.p, 0.045);
assert.strictEqual(L.resistorLed({ vf: 3, vfonte: 3, iMa: 15 }).ok, false);
near(L.serie([100, 220]), 320); near(L.paralelo([100, 100]), 50);
assert.strictEqual(L.paralelo([100, 0]), 0);
assert.strictEqual(L.proximoE12(200), 220); assert.strictEqual(L.proximoE12(9000), 10000);
assert.strictEqual(L.fmt(0.02, 'A'), '20 mA'); assert.strictEqual(L.fmt(4700, 'Ω'), '4,7 kΩ');
assert.deepStrictEqual(L.bandas(220), [2, 2, 1]); assert.deepStrictEqual(L.bandas(999), [1, 0, 2]);

// multímetro amarelo comum
const M = o => L.leitura(o);
assert.strictEqual(L.ORDEM_CHAVE.length, 20);
assert.ok(L.ORDEM_CHAVE.every(k => L.POSICOES[k]));
assert.strictEqual(M({ pos: 'v20', alvo: 'bat9' }).visor, '9.02');
assert.strictEqual(M({ pos: 'v2000m', alvo: 'bat9' }).visor, '1');
assert.strictEqual(M({ pos: 'v2000m', alvo: 'pilha' }).visor, '1520');
assert.strictEqual(M({ pos: 'v1000', alvo: 'bat9' }).visor, '9');
assert.strictEqual(M({ pos: 'v20', alvo: 'bat9', invertido: true }).visor, '-9.02');
assert.strictEqual(M({ pos: 'vac200', alvo: 'bat9' }).nivel, 'aviso');
assert.strictEqual(M({ pos: 'a20m', alvo: 'led' }).visor, '14.90');
assert.strictEqual(M({ pos: 'a200m', alvo: 'led' }).visor, '14.9');
assert.strictEqual(M({ pos: 'a2000u', alvo: 'led' }).visor, '1');
assert.strictEqual(M({ pos: 'a10', alvo: 'led', jack: 'a10' }).visor, '0.01');
assert.ok(M({ pos: 'a200m', alvo: 'bat9' }).queimaFusivel);
assert.strictEqual(M({ pos: 'a200m', alvo: 'led', fusivel: false }).nivel, 'perigo');
assert.ok(M({ pos: 'v20', alvo: 'bat9', jack: 'a10' }).curto);
assert.strictEqual(M({ pos: 'o200', alvo: 'r220' }).visor, '1');
assert.strictEqual(M({ pos: 'o2000', alvo: 'r220' }).visor, '219');
assert.strictEqual(M({ pos: 'o20k', alvo: 'r10k' }).visor, '9.96');
assert.strictEqual(M({ pos: 'o2000k', alvo: 'r10k' }).visor, '10');
assert.strictEqual(M({ pos: 'o200', alvo: 'bat9' }).nivel, 'perigo');
assert.ok(M({ pos: 'diodo', alvo: 'fio' }).bip);
assert.strictEqual(M({ pos: 'diodo', alvo: 'r10k' }).visor, '1');
assert.strictEqual(M({ pos: 'hfe', alvo: 'fio' }).nivel, 'aviso');
assert.strictEqual(M({ pos: 'off', alvo: 'bat9' }).visor, '');
// carregador de notebook (plugue P4)
assert.strictEqual(M({ pos: 'v20', alvo: 'p4' }).visor, '19.62');
assert.strictEqual(M({ pos: 'v200', alvo: 'p4' }).visor, '19.6');
assert.strictEqual(M({ pos: 'v20', alvo: 'p4', invertido: true }).visor, '-19.62');
assert.strictEqual(M({ pos: 'v20', alvo: 'p4ruim' }).visor, '0.00');
assert.strictEqual(M({ pos: 'v200', alvo: 't480in' }).visor, '20.1');
assert.strictEqual(M({ pos: 'v20', alvo: 't480in' }).visor, '1');
assert.strictEqual(M({ pos: 'v200', alvo: 'usbc5' }).visor, '5.0');
assert.strictEqual(M({ pos: 'v20', alvo: { v: 12.08, fonte: true } }).visor, '12.08');
assert.strictEqual(M({ pos: 'v20', alvo: 'dc19' }).visor, '19.48');
assert.strictEqual(L.dentroATX('12V', 12.08), true);
assert.strictEqual(L.dentroATX('12V', 11.21), false);
assert.strictEqual(L.dentroATX('3.3V', 3.34), true);
assert.strictEqual(L.dentroATX('5VSB', 4.70), false);
assert.strictEqual(M({ pos: 'diodo', alvo: {} }).un, '');
assert.strictEqual(M({ pos: 'v20', alvo: 'dc19' }).un, 'V');
console.log('OK');

// roteiro de diagnóstico: todo caminho leva a um passo ou a um fim existente
import { PASSOS, FINS, INICIO } from '../src/diagnostico.js';
assert.ok(PASSOS[INICIO]);
for (const [id, p] of Object.entries(PASSOS)) for (const k of ['sim', 'nao']) assert.ok(PASSOS[p[k]] || FINS[p[k]], `${id}.${k} -> ${p[k]}`);
const alcancados = new Set(); (function anda(id) { if (alcancados.has(id)) return; alcancados.add(id); const p = PASSOS[id]; if (p) { anda(p.sim); anda(p.nao); } })(INICIO);
for (const id of [...Object.keys(PASSOS), ...Object.keys(FINS)]) assert.ok(alcancados.has(id), 'inalcançável: ' + id);
console.log('OK diagnóstico');
