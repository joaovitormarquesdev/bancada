import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { TERMOS, CATEGORIAS } from '../src/glossario.js';
import { normalizar } from '../src/apoio.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const nomes = new Set();
for (const [t, c, d, r] of TERMOS) {
  assert.ok(CATEGORIAS[c], `categoria ${c} de ${t}`);
  assert.ok(d.length > 20 && !/[—–]/.test(d), `definição de ${t}`);
  assert.ok(!nomes.has(t), `termo repetido: ${t}`); nomes.add(t);
  if (r) assert.ok(html.includes(`data-rota="${r}"`), `rota ${r} de ${t} não existe`);
}
assert.strictEqual(normalizar('Potência'), 'potencia');
console.log('OK glossário', TERMOS.length);
