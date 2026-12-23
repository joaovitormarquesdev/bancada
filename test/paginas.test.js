import assert from 'node:assert';
import { MODULOS, SECAO_MOD, TRILHAS } from '../src/catalogo.js';
import { caminhoDe, rotaDoCaminho } from '../src/caminhos.js';
import { extrairRotas, montarPaginas } from '../build/paginas.js';

assert.equal(extrairRotas('<section data-rota="a" hidden><section>x</section>y</section>').a.html, '<section>x</section>y');
assert.throws(() => extrairRotas('<section data-rota="a">'));

const paginas = montarPaginas(process.cwd());
const caminhos = new Set(paginas.map(p => p.caminho));
assert.equal(caminhos.size, paginas.length, 'dois endereços iguais');
for (const lista of Object.keys(MODULOS)) assert.ok(SECAO_MOD[lista], `${lista} sem trilha`);
for (const r of [...Object.values(MODULOS).flat().map(m => m[0]), ...TRILHAS.map(t => t.rota)]) {
  assert.ok(caminhos.has(caminhoDe(r)), `${r} sem página: inclua em src/caminhos.js`);
}
for (const p of paginas) {
  assert.equal(rotaDoCaminho(p.caminho + (p.caminho === '/' ? '' : '/')), p.rota);
  assert.ok(p.descricao.length > 20 && p.descricao.length <= 160, `descrição de ${p.rota}: ${p.descricao.length}`);
  assert.ok(/<h1/.test(p.corpo), `${p.rota} sem h1`);
  for (const [, h] of p.corpo.matchAll(/href="(\/[^"]*)"/g)) assert.ok(caminhos.has(h.split('#')[0]), `${p.rota} aponta para ${h}`);
}
console.log('OK páginas', paginas.length);
