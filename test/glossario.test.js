import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { TERMOS, CATEGORIAS } from '../src/glossario.js';
import { normalizar } from '../src/apoio.js';
import { FIG, PECAS } from '../src/ilustra.js';

const html = ['../index.html', '../src/paginas/comandos.html', '../src/paginas/linuxEscolher.html', '../src/paginas/linuxHelp.html', '../src/paginas/montagemPc.html', '../src/paginas/redeEmpresa.html', '../src/paginas/sistema.html', '../src/paginas/redeTeoria.html', '../src/paginas/diaAdia.html', '../src/paginas/adModulo.html', '../src/paginas/cola.html', '../src/paginas/pratica.html', '../src/paginas/extrasAuditoria.html', '../src/paginas/webDados.html', '../src/paginas/bancoDados.html', '../src/paginas/cloudDocker.html', '../src/paginas/umlProjetos.html', '../src/paginas/pooPratica.html']
  .map(p => readFileSync(new URL(p, import.meta.url), 'utf8')).join('\n');
const pecasIds = new Set(PECAS.map(p => p.id));
const nomes = new Set();
for (const [t, c, d, r, fig] of TERMOS) {
  assert.ok(CATEGORIAS[c], `categoria ${c} de ${t}`);
  assert.ok(d.length >= 45 && !/[—–]/.test(d), `definição de ${t} (${d.length} chars)`);
  assert.ok(!nomes.has(t), `termo repetido: ${t}`); nomes.add(t);
  assert.ok(r, `termo ${t} precisa apontar para uma aula/página válida`);
  assert.ok(html.includes(`data-rota="${r}"`), `rota ${r} de ${t} não existe`);
  assert.ok(fig, `termo ${t} precisa de uma ilustração`);
  assert.ok(FIG[fig] || pecasIds.has(fig), `ilustração ${fig} de ${t} não existe`);
}
assert.ok(nomes.has('Keystone'), 'Keystone deve existir no glossário');
assert.ok(nomes.has('SSH'), 'SSH deve existir no glossário');
assert.ok(nomes.has('Driver'), 'Driver deve existir no glossário');
const driverTermo = TERMOS.find(x => x[0] === 'Driver');
assert.strictEqual(driverTermo[3], 'sys-drivers', 'Driver deve apontar para a aula sys-drivers');
assert.strictEqual(normalizar('Potência'), 'potencia');
console.log('OK glossário', TERMOS.length);
