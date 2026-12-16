// Montagens das bancadas de cada aula.
import * as THREE from 'three';
import { protoboard, fonte, furo, fio, resistor, led, multimetro3d, arco, trecho, V, etiqueta } from './pecas.js';
import { ohm, serie, paralelo, fmt } from '../logic.js';

const VERMELHO = 0xc9362a, PRETO = 0x2b2f36;
const fmtV = v => String(v).replace('.', ',');
const velDe = mA => (mA > 0 ? Math.max(3, Math.min(70, mA * 1.6)) : 0);
const junta = (...listas) => listas.reduce((a, p) => a.concat(a.length ? p.slice(1) : p), []);
const solto = p => V(p.x - 3, p.y + 14, p.z - 8);

function grupo(...itens) { const g = new THREE.Group(); itens.forEach(i => i && g.add(i.objeto || i)); return g; }

export function cenaSimples({ v, r, solto: aberto }) {
  const F = fonte(fmtV(v)), A = furo(6, 'b'), B = furo(16, 'b');
  const R = resistor(A, B, r);
  const fv = fio(F.pos, aberto ? solto(furo(6, 'a')) : furo(6, 'a'), VERMELHO), fp = fio(furo(16, 'c'), F.neg, PRETO);
  const i = aberto ? 0 : ohm({ v, r }).i;
  const g = grupo(protoboard(), F, R, fv, fp);
  g.add(etiqueta(fmt(r, 'Ω'), R.topo));
  return { objeto: g, fluxos: [{ caminho: junta(fv.pts, [furo(6, 'a'), A], R.caminho, [B, furo(16, 'c')], fp.pts), vel: velDe(i * 1000) }] };
}

export function cenaLed({ v, r, vf, cor, rotulos = true, invertido, semR, queimado }) {
  const F = fonte(fmtV(v)), A = furo(6, 'b'), B = furo(14, 'b'), an = furo(14, 'd'), ca = furo(15, 'd');
  let mA = 0;
  if (!invertido && !queimado && !semR && r && v > vf) mA = (v - vf) / r * 1000;
  const L = invertido ? led(ca, an, cor, 0, queimado) : led(an, ca, cor, Math.min(1, mA / 18), queimado);
  const R = semR ? { objeto: fio(A, B, 0x8a8f9c, 3, 0.6).objeto, caminho: arco(A, B, 3), topo: V((A.x + B.x) / 2, A.y + 6, A.z) } : resistor(A, B, r || 220);
  const fv = fio(F.pos, furo(6, 'a'), VERMELHO), fp = fio(furo(15, 'a'), F.neg, PRETO);
  const g = grupo(protoboard(), F, R, L, fv, fp);
  if (rotulos) {
    g.add(etiqueta(semR ? 'fio no lugar do resistor' : fmt(r, 'Ω'), R.topo));
    g.add(etiqueta(queimado ? 'queimado' : invertido ? 'invertido' : mA ? fmt(mA / 1000, 'A') : 'apagado', L.topo, queimado ? 'perigo' : ''));
  }
  return { objeto: g, mA, fluxos: [{ caminho: junta(fv.pts, [furo(6, 'a'), A], R.caminho, [B, an], L.caminho, [ca, furo(15, 'a')], fp.pts), vel: velDe(mA) }] };
}

export function cenaSerPar({ lig, r1, r2, semR2 }) {
  const F = fonte('9');
  const ok = r1 > 0 && r2 > 0;
  if (lig === 'serie') {
    const it = ok && !semR2 ? ohm({ v: 9, r: serie([r1, r2]) }).i * 1000 : 0;
    const R1 = resistor(furo(5, 'b'), furo(13, 'b'), r1), R2 = resistor(furo(13, 'd'), furo(21, 'd'), r2);
    const fv = fio(F.pos, furo(5, 'a'), VERMELHO), fp = fio(furo(21, 'a'), F.neg, PRETO);
    const g = grupo(protoboard(), F, R1, semR2 ? null : R2, fv, fp);
    g.add(etiqueta('R1 ' + fmt(r1, 'Ω'), R1.topo));
    g.add(etiqueta(semR2 ? 'sem R2' : 'R2 ' + fmt(r2, 'Ω'), R2.topo, semR2 ? 'perigo' : ''));
    return { objeto: g, fluxos: [{ caminho: junta(fv.pts, [furo(5, 'a'), furo(5, 'b')], R1.caminho, [furo(13, 'b'), furo(13, 'd')], R2.caminho, [furo(21, 'd'), furo(21, 'a')], fp.pts), vel: velDe(it) }] };
  }
  const R1 = resistor(furo(5, 'b'), furo(15, 'b'), r1), R2 = resistor(furo(5, 'e'), furo(15, 'e'), r2);
  const fv = fio(F.pos, furo(5, 'a'), VERMELHO), fp = fio(furo(15, 'a'), F.neg, PRETO);
  const i1 = ok ? 9 / r1 * 1000 : 0, i2 = ok && !semR2 ? 9 / r2 * 1000 : 0, it = i1 + i2;
  const g = grupo(protoboard(), F, R1, semR2 ? null : R2, fv, fp);
  g.add(etiqueta('R1 ' + fmt(i1 / 1000, 'A'), R1.topo));
  g.add(etiqueta(semR2 ? 'sem R2' : 'R2 ' + fmt(i2 / 1000, 'A'), V(R2.topo.x, R2.topo.y - 4, R2.topo.z + 3), semR2 ? 'perigo' : 'baixo'));
  return {
    objeto: g, fluxos: [
      { caminho: junta(fv.pts, [furo(5, 'a')]), vel: velDe(it) },
      { caminho: junta([furo(5, 'a'), furo(5, 'b')], R1.caminho, [furo(15, 'b'), furo(15, 'a')]), vel: velDe(i1) },
      { caminho: junta([furo(5, 'a'), furo(5, 'e')], R2.caminho, [furo(15, 'e'), furo(15, 'a')]), vel: velDe(i2) },
      { caminho: fp.pts, vel: velDe(it) },
    ],
  };
}

// Multímetro ao lado do circuito do LED. `pontas` diz onde as pontas estão.
export function cenaMulti({ alvo, jack, visor, correnteOn }) {
  const F = fonte(alvo === 'pilha' ? '1,5' : '9');
  const A = furo(6, 'b'), B = furo(14, 'b'), an = furo(14, 'd'), ca = furo(15, 'd');
  const emSerie = alvo === 'led', ledOn = !emSerie || correnteOn;
  const R = resistor(A, B, 470), L = led(an, ca, 0xd8342a, ledOn ? 0.85 : 0);
  const fv = fio(F.pos, furo(6, 'a'), VERMELHO);
  const M = multimetro3d(78, -10, visor);
  const r0 = V(16, 0, -16), r1 = V(36, 0, -16);
  const soltoR = resistor(r0, r1, alvo === 'r10k' ? 10000 : 220, 1.9);
  const jp0 = V(10, 0.8, -30), jp1 = V(56, 0.8, -30);
  const jumper = fio(jp0, jp1, 0x2f8a4e, 4, 0.7);
  const jR = jack === 'a10' ? M.jacks.a10 : M.jacks.v;
  const ponta = (de, para, cor) => { const f = fio(de, para, cor, 22); const corpo = trecho([para, V(para.x, para.y + 9, para.z)], cor, 1.2); return grupo(f, corpo); };
  const g = grupo(protoboard(), F, R, L, fv, M, soltoR, jumper);
  let caminho;
  if (emSerie) {
    const fa = fio(furo(15, 'a'), jR, VERMELHO, 18), fc = fio(M.jacks.com, F.neg, PRETO, 26);
    g.add(fa.objeto, fc.objeto);
    caminho = junta(fv.pts, [furo(6, 'a'), A], R.caminho, [B, an], L.caminho, [ca, furo(15, 'a')], fa.pts, fc.pts);
  } else {
    const fp = fio(furo(15, 'a'), F.neg, PRETO);
    g.add(fp.objeto);
    caminho = junta(fv.pts, [furo(6, 'a'), A], R.caminho, [B, an], L.caminho, [ca, furo(15, 'a')], fp.pts);
    const pernaE = V(r0.x - 0.5, 1.6, r0.z), pernaD = V(r1.x + 0.5, 1.6, r1.z);
    const tgt = { bat9: [F.pos, F.neg], pilha: [F.pos, F.neg], r220: [pernaD, pernaE], r10k: [pernaD, pernaE], fio: [jp1, jp0] }[alvo];
    g.add(ponta(jR, tgt[0], VERMELHO), ponta(M.jacks.com, tgt[1], PRETO));
  }
  g.add(etiqueta('10A', M.jacks.a10), etiqueta('VΩmA', M.jacks.v, 'baixo'), etiqueta('COM', M.jacks.com));
  return { objeto: g, fluxos: [{ caminho, vel: ledOn ? velDe(14.9) : 0 }] };
}
