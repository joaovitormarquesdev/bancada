import assert from 'node:assert';
import * as R from '../src/calcRede.js';

// nobreak: 2 PCs de 120 W e 2 monitores de 25 W = 290 W; com 30% de folga 377 W; FP 0,5 pede 754 VA
const d = R.dimensionarNobreak([{ w: 120, qtd: 2 }, { w: 25, qtd: 2 }], 0.5);
assert.strictEqual(d.w, 290);
assert.ok(Math.abs(d.wAlvo - 377) < 1e-9);
assert.ok(Math.abs(d.va - 754) < 1e-9);
assert.strictEqual(d.modelo, 800);
assert.strictEqual(d.wModelo, 400);
assert.strictEqual(R.dimensionarNobreak([], 0.5).modelo, 600);
assert.strictEqual(R.dimensionarNobreak([{ w: 9000, qtd: 1 }], 0.5).modelo, null);
assert.strictEqual(R.dimensionarNobreak([{ w: 'x', qtd: -3 }], 0.5).w, 0);
// autonomia cai mais que proporcionalmente com a carga
const a150 = R.autonomiaMin(150), a300 = R.autonomiaMin(300);
assert.ok(a150 > 8 && a150 < 20, String(a150));
assert.ok(a300 < a150 / 2);
assert.strictEqual(R.autonomiaMin(0), null);

// VLAN
const portas = { 1: { modo: 'access', vlan: 10 }, 2: { modo: 'access', vlan: 10 }, 3: { modo: 'access', vlan: 20 }, 8: { modo: 'trunk' } };
const pcA = { porta: 1 }, pcB = { porta: 2 }, rh = { porta: 3 }, visit = { porta: 8, ssid: 'Visitantes' }, cel = { porta: 8, ssid: 'Empresa' };
assert.deepStrictEqual(R.alcanca(pcA, pcB, portas), { ok: true, motivo: 'mesma' });
assert.strictEqual(R.alcanca(pcA, rh, portas).motivo, 'vlans-diferentes');
assert.strictEqual(R.alcanca(pcA, rh, portas, { roteamento: true }).motivo, 'roteado');
assert.strictEqual(R.alcanca(pcA, visit, portas, { roteamento: true }).motivo, 'bloqueado');
assert.strictEqual(R.alcanca(cel, pcA, portas).ok, true);
// AP numa porta access da VLAN 10: o SSID de visitantes fica sem rede
const apAccess = { ...portas, 8: { modo: 'access', vlan: 10 } };
assert.strictEqual(R.alcanca(visit, pcA, apAccess).motivo, 'sem-vlan');
assert.strictEqual(R.alcanca(cel, pcA, apAccess).ok, true);

// planejar: 15 PCs, 2 impressoras, 4 câmeras, 2 APs = 23 aparelhos; com 20% de reserva 28 pontos
const p = R.planejarRede({ pcs: 15, impressoras: 2, cameras: 4, aps: 2 });
assert.strictEqual(p.usados, 23);
assert.strictEqual(p.pontos, 28);
assert.strictEqual(p.poe, 6);
assert.deepStrictEqual(p.switches, [48]);
assert.strictEqual(p.patchPanels, 2);
assert.strictEqual(p.rackU, 10);
assert.deepStrictEqual(R.planejarRede({}).switches, []);
assert.deepStrictEqual(R.planejarRede({ pcs: 10 }).switches, [24]);
console.log('OK rede');

// sub-rede / CIDR e comparação entre dois IPs
{
  const sub = R.calcularSubrede('192.168.0.27', 24);
  assert.strictEqual(sub.mascara, '255.255.255.0');
  assert.strictEqual(sub.rede, '192.168.0.0');
  assert.strictEqual(sub.broadcast, '192.168.0.255');
  assert.strictEqual(sub.uteis, 254);
  assert.strictEqual(sub.octetosBin.length, 4);
  assert.strictEqual(sub.octetosBin[0], '11000000');
  assert.strictEqual(R.calcularSubrede('999.0.0.1', 24), null);

  assert.strictEqual(R.mesmaSubrede('192.168.0.27', '192.168.0.50', 24).mesma, true);
  assert.strictEqual(R.mesmaSubrede('192.168.0.27', '192.168.1.50', 24).mesma, false);
  assert.strictEqual(R.mesmaSubrede('192.168.0.27', '192.168.1.50', 23).mesma, true);
  assert.strictEqual(R.mesmaSubrede('192.168.0.27', 'invalido', 24), null);
  console.log('OK subrede');
}

// NAT: redirecionamento de porta
{
  const disp = [{ ip: '192.168.0.50', nome: 'DVR', portas: [80] }];
  const regra = { externa: 8080, ip: '192.168.0.50', interna: 80 };
  assert.strictEqual(R.acessoExterno({ regras: [regra], porta: 8080, dispositivos: disp }).chega, true);
  assert.strictEqual(R.acessoExterno({ regras: [regra], porta: 8081, dispositivos: disp }).motivo, 'sem-regra');
  assert.strictEqual(R.acessoExterno({ regras: [{ ...regra, ip: '192.168.0.51' }], porta: 8080, dispositivos: disp }).motivo, 'ip-errado');
  assert.strictEqual(R.acessoExterno({ regras: [{ ...regra, interna: 8080 }], porta: 8080, dispositivos: disp }).motivo, 'porta-interna');
  assert.strictEqual(R.acessoExterno({ regras: [regra], porta: 8080, dispositivos: disp, cgnat: true }).motivo, 'cgnat');
  assert.strictEqual(R.acessoExterno({ regras: [{ ...regra, externa: '8080', interna: '80', ip: ' 192.168.0.50 ' }], porta: '8080', dispositivos: disp }).chega, true);
  assert.strictEqual(R.acessoExterno({ regras: [{ ...regra, protocolo: 'UDP' }], porta: 8080, dispositivos: disp }).motivo, 'protocolo');
  console.log('OK nat');
}

// desafio final: cada caso tem que ter solução pela ordem de testes ensinada na trilha
{
  const D = await import('../src/desafioRede.js');
  for (const caso of D.CASOS) {
    assert.ok(D.OPCOES[caso.resposta], 'resposta sem opção: ' + caso.resposta);
    assert.strictEqual(D.deduzir(caso.p), caso.resposta, 'caso sem solução pelas pistas: ' + caso.relato);
    assert.strictEqual(D.pistas(caso.p).length, 8);
  }
  assert.strictEqual(new Set(D.CASOS.map(c => c.resposta)).size, D.CASOS.length, 'dois casos com a mesma resposta');
  console.log('OK desafio', D.CASOS.length);
}

// desafios das outras trilhas: toda resposta tem opção e todo "Revise" aponta para uma aula que existe
{
  const { DESAFIOS } = await import('../src/desafiosTrilhas.js');
  const { readFileSync, readdirSync } = await import('node:fs');
  const lerRec = dir => readdirSync(dir, { withFileTypes: true }).map(e => e.isDirectory() ? lerRec(`${dir}/${e.name}`) : e.name.endsWith('.html') ? readFileSync(`${dir}/${e.name}`, 'utf8') : '').join('');
  const html = readFileSync('index.html', 'utf8') + lerRec('src/home') + lerRec('src/trilhas') + lerRec('src/paginas');
  const SIM_FINAIS = {
    sys: 'data-sim-bios',
    rotina: 'data-sim-pratica',
    git: 'data-git-sim',
    ad: 'data-sim-ad',
    db: 'data-sql-sim',
    cloud: 'data-docker-sim',
    web: 'data-http-sim',
    seg: 'data-seg-sim',
  };
  for (const [id, D] of Object.entries(DESAFIOS)) {
    for (const o of Object.values(D.opcoes)) assert.ok(html.includes(`data-rota="${o.aula[0]}"`), `${id}: aula inexistente ${o.aula[0]}`);
    const simAttr = SIM_FINAIS[id];
    assert.ok(
      html.includes(`data-desafio="${id}"`) || html.includes(`data-bancada-desafio="${id}"`) || (simAttr && html.includes(simAttr)),
      `${id}: nenhuma aula mostra este desafio`
    );
  }
  console.log('OK desafios das trilhas', Object.keys(DESAFIOS).length);
}
