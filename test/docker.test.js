import assert from 'node:assert/strict';
import * as B from '../src/buildCore.js';
import * as C from '../src/composeCore.js';

// cache do build
{
  let e = B.novoBuild(0); B.construir(e); assert.ok(B.construir(e).passos.every(p => p.cache), 'sem mudança, tudo do cache');
  e.v.src++; let r = B.construir(e); assert.ok(!r.npm.cache && !B.venceuBuild(0, r));
  e.linhas = ['from', 'workdir', 'pkg', 'ci', 'tudo', 'build', 'cmd']; B.construir(e); e.v.src++; r = B.construir(e); assert.ok(r.npm.cache && B.venceuBuild(0, r) && r.total < 15);
  e.v.pkg++; assert.ok(!B.construir(e).npm.cache, 'pacote novo refaz o npm ci');
  e.linhas = ['from', 'ci', 'tudo']; assert.match(B.construir(e).erro, /package-lock/); e.linhas = ['workdir']; assert.match(B.construir(e).erro, /no build stage/);
  e = B.novoBuild(1); assert.ok(!B.venceuBuild(1, B.construir(e))); e.ignora = new Set(B.IGNORA); assert.ok(B.venceuBuild(1, B.construir(e)));
  e = B.novoBuild(2); assert.ok(!B.venceuBuild(2, B.construir(e))); e.ignora.add('.env'); assert.ok(B.venceuBuild(2, B.construir(e)));
  e = B.novoBuild(3); r = B.construir(e); assert.ok(r.mb > 1400 && !B.venceuBuild(3, r)); e.linhas.push('from2', 'dist'); r = B.construir(e); assert.ok(!r.erro && r.mb === 50 && B.venceuBuild(3, r), r.erro + r.mb);
  e.linhas.push('cmd'); assert.ok(!B.venceuBuild(3, B.construir(e)), 'npm não existe no nginx');
}
// compose
{
  const abre = (i, y) => { const r = C.subir(y, C.CASOS_COMPOSE[i]); return { r, v: C.venceuCompose(i, r, C.portaDa(r)).ok }; }, Y = C.CASOS_COMPOSE.map(c => c.yaml);
  Y.forEach((y, i) => assert.ok(!abre(i, y).v, `caso ${i + 1} começa quebrado`));
  const conserto = [y => y.replace('8080:', '8081:'), y => y.replace('alpine\n', 'alpine\n    environment:\n      POSTGRES_PASSWORD: segredo123\n'), y => y.replace('localhost', 'banco'), y => y.replace('8080:80"', '8080:3000"'), y => y.replace('- frente\n', '- frente\n      - interna\n'), y => y.replace('64m', '512m')];
  conserto.forEach((f, i) => { const x = abre(i, f(Y[i])); assert.ok(x.v, `caso ${i + 1} tem conserto: ${x.r.erro || x.r.trava}`); });
  assert.match(abre(0, Y[0]).r.trava, /already allocated/); assert.match(C.ps(abre(5, Y[5]).r), /Exited \(137\)/); assert.match(C.curl(abre(3, Y[3]).r, 8080, {}).txt, /reset by peer/);
  assert.match(C.subir('services:\n\tapi:', {}).erro, /line 2: found character/); assert.match(C.subir(Y[0].replace('ports:', 'port:'), {}).erro, /'port' not allowed/); assert.match(C.subir(Y[0].replace('\n  dados:', ''), {}).erro, /undefined volume dados/);
  assert.match(abre(2, Y[2].replace('DB_PASS: segredo123', 'DB_PASS: x').replace('localhost', 'banco')).r.s.api.log.join(), /password authentication/);
}
