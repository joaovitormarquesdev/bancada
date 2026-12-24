import assert from 'node:assert/strict';
import { ACOES, CASOS_F12, pedidos, falhou, julgar } from '../src/f12Core.js';
CASOS_F12.forEach((c, i) => {
  const antes = pedidos(i, { clicou: true }), depois = pedidos(i, { ok: true, clicou: true });
  assert.ok(c.prova.some(p => p === 'console' || antes.some(l => l.nome === p)), `${c.titulo}: a prova existe`);
  assert.ok(ACOES.some(([k]) => k === c.acao)); assert.ok(!depois.some(falhou), `${c.titulo}: conserto deixa tudo verde`); assert.equal(c.console?.(true).length || 0, 0);
  for (const p of c.prova) assert.ok(julgar(i, p, c.acao).ok);
  assert.ok(!julgar(i, 'loja.com.br', c.acao).ok); assert.ok(!julgar(i, c.prova[0], 'rede').ok); assert.ok(!julgar(i, '', c.acao).ok);
  assert.notEqual(c.tela(false, true, false), c.tela(true, true, false));
});
