import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { TERMOS, CATEGORIAS } from '../src/glossario.js';
import { normalizar } from '../src/apoio.js';
import { FIG, PECAS } from '../src/ilustra.js';

const html = ['../index.html', '../src/paginas/comandos.html', '../src/paginas/linuxHelp.html', '../src/paginas/montagemPc.html', '../src/paginas/redeEmpresa.html', '../src/paginas/sistema.html', '../src/paginas/redeTeoria.html', '../src/paginas/diaAdia.html', '../src/paginas/adModulo.html', '../src/paginas/cola.html']
  .map(p => readFileSync(new URL(p, import.meta.url), 'utf8')).join('\n');
const pecasIds = new Set(PECAS.map(p => p.id));
const nomes = new Set();
for (const [t, c, d, r, fig] of TERMOS) {
  assert.ok(CATEGORIAS[c], `categoria ${c} de ${t}`);
  assert.ok(d.length > 20 && !/[—–]/.test(d), `definição de ${t}`);
  assert.ok(!nomes.has(t), `termo repetido: ${t}`); nomes.add(t);
  if (r) assert.ok(html.includes(`data-rota="${r}"`), `rota ${r} de ${t} não existe`);
  if (fig) assert.ok(FIG[fig] || pecasIds.has(fig), `ilustração ${fig} de ${t} não existe`);
}
assert.ok(nomes.has('Keystone'), 'Keystone deve existir no glossário');
assert.strictEqual(normalizar('Potência'), 'potencia');
console.log('OK glossário', TERMOS.length);
