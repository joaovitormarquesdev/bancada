// Cálculos puros usados pelos interativos. Sem DOM.
const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];

function ohm({ v, r }) {
  if (!(r > 0) || !isFinite(v)) return { i: null, curto: !(r > 0) };
  return { i: v / r, curto: false };
}

function resistorLed({ vf, vfonte, iMa }) {
  if (!(vfonte > vf) || !(iMa > 0)) return { r: null, p: null, ok: false };
  const i = iMa / 1000;
  const r = (vfonte - vf) / i;
  return { r, p: r * i * i, ok: true };
}

function serie(rs) {
  return rs.reduce((s, r) => s + r, 0);
}

function paralelo(rs) {
  if (rs.some((r) => !(r > 0))) return 0;
  return 1 / rs.reduce((s, r) => s + 1 / r, 0);
}

function proximoE12(r) {
  if (!(r > 0)) return null;
  let dec = Math.pow(10, Math.floor(Math.log10(r)));
  for (let k = 0; k < 2; k++, dec *= 10) {
    for (const b of E12) {
      const val = Math.round(b * dec * 1000) / 1000;
      if (val >= r - 1e-9) return val;
    }
  }
  return null;
}

function fmt(valor, unidade) {
  if (valor === null || !isFinite(valor)) return '--';
  const a = Math.abs(valor);
  const pref = a >= 1e6 ? [1e6, 'M'] : a >= 1e3 ? [1e3, 'k'] : a >= 1 || a === 0 ? [1, ''] : a >= 1e-3 ? [1e-3, 'm'] : [1e-6, 'µ'];
  const n = valor / pref[0];
  const txt = (Math.abs(n) >= 100 ? n.toFixed(0) : Math.abs(n) >= 10 ? n.toFixed(1) : n.toFixed(2)).replace('.', ',').replace(/,0+$/, '').replace(/(,\d*?)0+$/, '$1');
  return txt + ' ' + pref[1] + unidade;
}

// Faixas de cor de um resistor de 4 faixas: [1º dígito, 2º dígito, multiplicador (expoente de 10)]
function bandas(r) {
  if (!(r > 0)) return null;
  let exp = Math.floor(Math.log10(r)) - 1;
  let dois = Math.round(r / Math.pow(10, exp));
  if (dois >= 100) { dois = Math.round(dois / 10); exp += 1; }
  if (exp < -1) return null;
  return [Math.floor(dois / 10), dois % 10, exp];
}

// ---------- multímetro digital de 3½ dígitos (até 1999 contagens) ----------
// Posições da chave. fs = fundo de escala na unidade mostrada; dec = casas decimais no visor.
const POSICOES = {
  off:    { tipo: 'off' },
  vac750: { tipo: 'vac', fs: 750, dec: 0, mult: 1, un: 'V~', rot: '750' },
  vac200: { tipo: 'vac', fs: 199.9, dec: 1, mult: 1, un: 'V~', rot: '200' },
  a200u:  { tipo: 'a', fs: 199.9, dec: 1, mult: 1e6, un: 'µA', rot: '200µ' },
  a2000u: { tipo: 'a', fs: 1999, dec: 0, mult: 1e6, un: 'µA', rot: '2000µ' },
  a20m:   { tipo: 'a', fs: 19.99, dec: 2, mult: 1000, un: 'mA', rot: '20m' },
  a200m:  { tipo: 'a', fs: 199.9, dec: 1, mult: 1000, un: 'mA', rot: '200m' },
  a10:    { tipo: 'a10', fs: 9.99, dec: 2, mult: 1, un: 'A', rot: '10' },
  hfe:    { tipo: 'hfe', un: 'hFE', rot: 'hFE' },
  diodo:  { tipo: 'diodo', un: 'mV', rot: '→|' },
  o200:   { tipo: 'o', fs: 199.9, dec: 1, mult: 1, un: 'Ω', rot: '200' },
  o2000:  { tipo: 'o', fs: 1999, dec: 0, mult: 1, un: 'Ω', rot: '2000' },
  o20k:   { tipo: 'o', fs: 19.99, dec: 2, mult: 0.001, un: 'kΩ', rot: '20k' },
  o200k:  { tipo: 'o', fs: 199.9, dec: 1, mult: 0.001, un: 'kΩ', rot: '200k' },
  o2000k: { tipo: 'o', fs: 1999, dec: 0, mult: 0.001, un: 'kΩ', rot: '2000k' },
  v200m:  { tipo: 'v', fs: 199.9, dec: 1, mult: 1000, un: 'mV', rot: '200m' },
  v2000m: { tipo: 'v', fs: 1999, dec: 0, mult: 1000, un: 'mV', rot: '2000m' },
  v20:    { tipo: 'v', fs: 19.99, dec: 2, mult: 1, un: 'V', rot: '20' },
  v200:   { tipo: 'v', fs: 199.9, dec: 1, mult: 1, un: 'V', rot: '200' },
  v1000:  { tipo: 'v', fs: 1000, dec: 0, mult: 1, un: 'V', rot: '1000' },
};
// Ordem da chave, no sentido horário a partir do OFF (como no multímetro amarelo comum)
const ORDEM_CHAVE = ['off','vac750','vac200','a200u','a2000u','a20m','a200m','a10','hfe','diodo','o200','o2000','o20k','o200k','o2000k','v200m','v2000m','v20','v200','v1000'];
// O que as pontas tocam. v = tensão entre as pontas; r = resistência; fonte = tem energia; serie = multímetro no lugar de um fio
const ALVOS = {
  bat9:  { v: 9.02, fonte: true },
  pilha: { v: 1.52, fonte: true },
  r220:  { r: 219 },
  r10k:  { r: 9960 },
  fio:   { r: 0.3 },
  led:   { serie: true, v: 7.4, i: 0.0149 },
  p4:    { v: 19.62, fonte: true },
  p4ruim:{ v: 0, fonte: true },
  t480in: { v: 20.12, fonte: true },
  t480out:{ v: 20.05, fonte: true },
  zero:  { v: 0, fonte: true },
  usbc5: { v: 5.02, fonte: true },
  dc19:  { v: 19.48, fonte: true },
  dc19b: { v: 19.45, fonte: true },
};

function noVisor(valor, pos) {
  const x = valor * pos.mult;
  if (Math.abs(x) > pos.fs) return { visor: '1', estouro: true };
  return { visor: x.toFixed(pos.dec), estouro: false };
}

function leitura({ pos, alvo, jack = 'v', invertido = false, fusivel = true }) {
  const P = POSICOES[pos], A = typeof alvo === 'object' ? alvo : ALVOS[alvo];
  const sinal = invertido ? -1 : 1;
  // "1" sozinho é estouro de escala: o visor não mostra unidade nesse caso
  const r = (visor, nivel, nota, extra) => Object.assign({ visor, un: visor === '1' || !P ? '' : P.un || '', nivel, nota }, extra);
  if (!P || !A) return r('', 'ok', '');
  if (P.tipo === 'off') return r('', 'ok', 'Multímetro desligado.');
  if (P.tipo === 'hfe') return r('0', 'aviso', 'hFE testa o ganho de transistores no soquete azul. As pontas não são usadas aqui.');
  const ehA = P.tipo === 'a' || P.tipo === 'a10';
  // ponta vermelha no borne 10A com a chave fora de corrente: o aparelho vira um fio
  if (jack === 'a10' && !ehA) {
    if (A.fonte) return r('0.00', 'perigo', 'Ponta vermelha no borne 10A encostada na bateria: isso é um curto-circuito. Volte a ponta para VΩmA.', { curto: true });
    return r(P.tipo === 'o' || P.tipo === 'diodo' ? '1' : '0.00', 'aviso', 'A ponta vermelha está no borne 10A. Para medir tensão ou resistência ela precisa ficar no VΩmA.');
  }
  if (P.tipo === 'a10' && jack !== 'a10') return r('0.00', 'aviso', 'Na escala de 10 A a ponta vermelha vai no borne 10A. Com ela no VΩmA não passa corrente pelo medidor.');
  if (ehA) {
    if (A.fonte) {
      if (P.tipo === 'a') return r('0', 'perigo', 'Amperímetro direto na bateria é curto-circuito. O fusível interno queimou e o multímetro parou de medir corrente.', { queimaFusivel: true });
      return r('1', 'perigo', 'Curto-circuito pelo borne de 10 A: a corrente passa de alguns ampères e a bateria esquenta. Nunca meça corrente encostando nos polos da fonte.', { curto: true });
    }
    if (!A.serie) return r((0).toFixed(P.dec), 'aviso', 'Sem fonte no caminho não há corrente para medir.');
    if (P.tipo === 'a' && !fusivel) return r((0).toFixed(P.dec), 'perigo', 'O fusível está queimado: a escala de mA mostra zero mesmo com corrente passando. Troque o fusível.');
    const n = noVisor(sinal * A.i, P);
    if (n.estouro) return r('1', 'aviso', 'A corrente passou do limite desta escala. Gire para 20m ou 200m.');
    return r(n.visor, 'ok', P.tipo === 'a10' ? 'Funciona, mas na escala de 10 A sobra pouca resolução para correntes pequenas. A de 200 mA mostra mais casas.' : 'Corrente do circuito do LED. O multímetro está no lugar do fio que voltava para a bateria.');
  }
  if (P.tipo === 'v' || P.tipo === 'vac') {
    if (P.tipo === 'vac') return r('0', 'aviso', 'V~ mede tensão alternada, como a da tomada. Em pilha e bateria (contínua) mostra zero ou um número sem sentido. Use V⎓.');
    const v = A.v || 0;
    const n = noVisor(sinal * v, P);
    if (n.estouro) return r('1', 'aviso', 'O "1" sozinho à esquerda quer dizer que o valor passou do limite da escala. Gire para uma escala maior.');
    let nota = A.fonte ? 'Tensão entre as pontas.' : A.serie ? 'Aproximado: com o voltímetro no lugar do fio quase não passa corrente, então ele mostra quase toda a tensão que sobra no circuito aberto.' : 'Um componente sem fonte não tem tensão. Zero está certo.';
    if (invertido && v) nota = 'O sinal de menos mostra que as pontas estão invertidas. Não estraga nada.';
    else if (v && Math.abs(v * P.mult) < P.fs / 10) nota += ' Dá para ler com mais casas em uma escala menor.';
    return r(n.visor, 'ok', nota);
  }
  // resistência e continuidade
  if (A.fonte || A.serie) return r('1', 'perigo', 'Resistência só se mede com o circuito desligado. Com tensão nas pontas a leitura não vale e o aparelho pode estragar.');
  if (P.tipo === 'diodo') {
    if (A.r < 5) return r('000', 'ok', 'Perto de zero: as pontas estão ligadas por um fio. Este modelo não apita, então o teste de continuidade é ler o zero.', { bip: true });
    if (A.r < 1500) return r(String(Math.round(A.r)).padStart(3, '0'), 'ok', 'No teste de diodo o visor mostra a tensão em mV com uma corrente pequena. Em um resistor o número sobe junto com a resistência.');
    return r('1', 'ok', 'Fora da faixa: sem ligação, ou resistência alta demais para este teste.');
  }
  const n = noVisor(A.r, P);
  if (n.estouro) return r('1', 'aviso', 'O "1" à esquerda indica que o valor passou da escala. Gire para uma escala maior.');
  return r(n.visor, 'ok', P.un === 'kΩ' ? 'Leitura em kΩ: ' + n.visor.replace('.', ',') + ' kΩ.' : 'Leitura em ohms.');
}

// Tolerância das saídas de uma fonte ATX: 5% para mais ou para menos
const ATX = { '12V': 12, '5V': 5, '3.3V': 3.3, '5VSB': 5 };
function dentroATX(linha, v) { const n = ATX[linha]; return n ? Math.abs(v - n) <= n * 0.05 : null; }

export { dentroATX, leitura, POSICOES, ORDEM_CHAVE, bandas, ohm, resistorLed, serie, paralelo, proximoE12, fmt };
