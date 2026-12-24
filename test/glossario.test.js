import assert from 'node:assert';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TERMOS, CATEGORIAS } from '../src/glossario.js';
import { normalizar } from '../src/apoio.js';
import { FIG, PECAS } from '../src/ilustra.js';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function lerHtmlRec(dir) {
  let out = '';
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out += lerHtmlRec(full);
    else if (ent.name.endsWith('.html')) out += '\n' + readFileSync(full, 'utf8');
  }
  return out;
}
const html = readFileSync(path.join(raiz, 'index.html'), 'utf8')
  + lerHtmlRec(path.join(raiz, 'src/home'))
  + lerHtmlRec(path.join(raiz, 'src/trilhas'))
  + lerHtmlRec(path.join(raiz, 'src/paginas'));
const pecasIds = new Set(PECAS.map(p => p.id));
const nomes = new Set();
for (const [t, c, d, r, fig] of TERMOS) {
  assert.ok(CATEGORIAS[c], `categoria ${c} de ${t}`);
  assert.ok(d.length >= 45 && !/[—–]/.test(d), `definição de ${t} (${d.length} chars)`);
  assert.ok(!nomes.has(t), `termo repetido: ${t}`); nomes.add(t);
  // sem rota só os termos de trilhas guardadas
  assert.ok(r || c === 'eletronica' || r === null, `termo ${t} precisa apontar para uma aula/página válida`);
  if (r) assert.ok(html.includes(`data-rota="${r}"`), `rota ${r} de ${t} não existe`);
  assert.ok(fig, `termo ${t} precisa de uma ilustração`);
  assert.ok(FIG[fig] || pecasIds.has(fig), `ilustração ${fig} de ${t} não existe`);
}
assert.ok(nomes.has('Keystone'), 'Keystone deve existir no glossário');
assert.ok(nomes.has('SSH'), 'SSH deve existir no glossário');
assert.ok(nomes.has('Driver'), 'Driver deve existir no glossário');
const driverTermo = TERMOS.find(x => x[0] === 'Driver');
assert.strictEqual(driverTermo[3], 'sys-particoes', 'Driver deve apontar para a aula sys-particoes');
assert.strictEqual(normalizar('Potência'), 'potencia');
// toda aula com texto precisa ter termos sublinhados (laboratório é prática, tem pouco texto)
const { REGEX, termoDe } = await import('../src/glossarioInline.js');
const { MODULOS } = await import('../src/catalogo.js');
const semTermos = [];
for (const [rota, titulo, , , guardada] of Object.values(MODULOS).flat()) {
  if (!rota || guardada || /^(Laboratório|Modelador)/.test(titulo)) continue;
  const i = html.indexOf(`data-rota="${rota}"`);
  if (i < 0) continue;
  const fim = html.indexOf('</article>', i);
  const texto = html.slice(i, fim).replace(/<(script|style|svg|pre|code|button|a|h\d)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
  const achados = new Set([...texto.matchAll(REGEX)].map(m => termoDe(m[0], rota)).filter(x => x >= 0));
  if (achados.size < 2) semTermos.push(`${rota} (${achados.size})`);
}
assert.deepStrictEqual(semTermos, [], 'aulas sem termos do glossário: ' + semTermos.join(', '));
console.log('OK glossário', TERMOS.length);
