import assert from 'node:assert/strict';
import { novoEstado, conexao, conflitos, caminhada, MISSOES, pontoEm, CAMINHO } from '../src/wifiRede.js';
import { cobertura, SALA, sinalEm } from '../src/apSalaRegras.js';

const e = novoEstado(), ok = id => MISSOES.find(m => m.id === id).ok(e);
for (const m of MISSOES) assert.equal(m.ok(e), false, `${m.id} já nasce resolvida`);
assert.equal(conexao(e, 'tv').ok, false, 'sem o AP novo a reunião fica sem sinal');
e.aps[2].adotado = true;
assert.ok(ok('adotar')); assert.ok(conexao(e, 'tv').ok);
assert.equal(conflitos(e).length, 1);
e.aps[1].canal = 3; assert.equal(ok('canais'), false, 'canal 3 encosta no 1 e no 6');
e.aps[1].canal = 11; assert.ok(ok('canais'));
e.caminhou = true;
assert.ok(caminhada(e).travou > 0.05, 'em potência alta a chamada trava de forma visível');
for (const p of ['media', 'baixa']) { e.aps.forEach(a => { a.potencia = p; }); assert.equal(caminhada(e).travou, 0, p); assert.ok(caminhada(e).passos.some(x => x.trocou)); }
assert.ok(ok('andar'));
assert.ok(Math.hypot(pontoEm(1).x - CAMINHO.at(-1)[0], pontoEm(1).y - CAMINHO.at(-1)[1]) < 1e-6);
assert.ok(conexao(e, 'visita').servidor);
e.redes.push({ id: 'r3', nome: 'Visitantes', banda: 'dual', vlan: 30, isolar: false, ativo: true });
assert.equal(ok('visitas'), false); e.redes[2].isolar = true; assert.ok(ok('visitas'));
assert.equal(conexao(e, 'visita').servidor, false);
assert.match(conexao(e, 'cam').motivo, /2,4 GHz/);
e.redes[1].banda = '24'; assert.ok(ok('camera'));

// sala em 3D: a missão final não sai com um AP, mas sai com dois
const { w, h } = SALA; let um = 0, dois = 0;
const pts = []; for (let x = 0.5; x < w; x += 1) for (let y = 0.5; y < h; y += 1) pts.push({ x, y, potencia: 'media' });
for (const a of pts) um = Math.max(um, cobertura([a], 5));
for (let i = 0; i < pts.length; i += 3) for (let j = i + 1; j < pts.length; j += 3) dois = Math.max(dois, cobertura([pts[i], pts[j]], 5, 1));
console.log('cobertura: um AP', um.toFixed(2), 'dois', dois.toFixed(2), 'início', cobertura(SALA.ap, 5).toFixed(2));
assert.ok(um < 0.94); assert.ok(dois >= 0.95);
const [ini] = SALA.ap, L = SALA.lugares;
assert.ok(sinalEm([ini], L.recepcao, 5).dbm > -60); assert.ok(sinalEm([ini], L.suporte, 5).dbm < -67, 'o suporte começa sem sinal bom');
assert.ok(sinalEm([{ x: 5, y: 8.5, potencia: 'media' }], L.suporte, 5).dbm >= -67, 'dá para salvar o suporte mudando o AP');
assert.ok(cobertura([ini, ...SALA.novos.map(a => ({ ...a, potencia: 'media' }))], 5) < 0.99);
console.log('ok wifi');
