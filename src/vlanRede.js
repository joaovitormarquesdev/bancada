// Rede da empresa pequena usada na aula de VLAN e no laboratório do switch: por onde o quadro passa, onde ganha
// ou perde a etiqueta 802.1Q e por que ele morre. Também tem o console do switch (comandos no estilo Cisco IOS).
export const VLANS = { 1: ['de fábrica', '#6b7080'], 10: ['ADM', '#2f6bb8'], 20: ['Financeiro', '#2d7a47'], 30: ['Visitantes', '#c25a12'] };
export const corVlan = v => VLANS[v]?.[1] ?? '#6a4bbd';
export const APARELHOS = {
  adm1: { nome: 'PC-ADM01', porta: 1 }, adm2: { nome: 'PC-ADM02', porta: 2 }, fin1: { nome: 'PC-FIN01', porta: 5 }, imp: { nome: 'Impressora', porta: 6 },
  cel: { nome: 'Celular da equipe', porta: 23, ssid: 'Empresa', vlan: 10 }, vis: { nome: 'Celular do visitante', porta: 23, ssid: 'Visitantes', vlan: 30 },
};
export const nomeDe = id => (id === 'net' ? 'Internet' : APARELHOS[id].nome);
export const PORTAS = [1, 2, 5, 6, 23, 24], FW = 24;
const ac = vlan => ({ modo: 'access', vlan, permite: [], up: true }), tr = (...permite) => ({ modo: 'trunk', vlan: 1, permite, up: true });
export const redeCerta = () => ({ 1: ac(10), 2: ac(10), 5: ac(20), 6: ac(20), 23: tr(10, 30), 24: tr(10, 20, 30) });
export const redeDeFabrica = () => Object.fromEntries(PORTAS.map(n => [n, ac(1)]));

// quadro entrando no switch pela porta: em qual VLAN ele cai
function entrar(p, n, tag) {
  if (!p.up) return { erro: `A porta ${n} está desligada (shutdown).`, motivo: 'porta' };
  if (p.modo === 'access') return tag === null ? { v: p.vlan } : { erro: `A porta ${n} está em access. Ela espera quadro sem etiqueta e descarta o da VLAN ${tag}.`, motivo: 'access' };
  if (tag === null) return { erro: `A porta ${n} está em trunk e o quadro chegou sem etiqueta. Ele cai na VLAN nativa, a 1, onde não há ninguém.`, motivo: 'trunk' };
  return p.permite.includes(tag) ? { v: tag } : { erro: `O trunk da porta ${n} não leva a VLAN ${tag}.`, motivo: 'permite' };
}
// quadro da VLAN v saindo pela porta: com etiqueta, sem, ou não sai
function sair(p, n, v) {
  if (!p.up) return { erro: `A porta ${n} está desligada (shutdown).`, motivo: 'porta' };
  if (p.modo === 'access') return p.vlan === v ? { tag: null } : { erro: `A porta ${n} é da VLAN ${p.vlan}. O quadro da VLAN ${v} não sai por ela.`, motivo: 'vlan' };
  return p.permite.includes(v) ? { tag: v } : { erro: `O trunk da porta ${n} não leva a VLAN ${v}.`, motivo: 'permite' };
}

// passos: { a, b, tag, txt, morre }. Nós: id do aparelho, 'ap', 'fw', 'net' e 'p1', 'p24'...
export function trajeto(portas, de, para, { interno = true } = {}) {
  const passos = [], A = APARELHOS[de], B = APARELHOS[para];
  const anda = (a, b, tag, txt) => passos.push({ a, b, tag, txt });
  const morre = r => { if (passos.length) passos.at(-1).morre = true; return { ok: false, motivo: r.motivo, txt: r.erro, passos }; };
  let tag = null;
  if (A.ssid) { anda(de, 'ap', null, `${A.nome} entra na rede Wi-Fi ${A.ssid}.`); tag = A.vlan; anda('ap', `p${A.porta}`, tag, `O AP põe a etiqueta ${tag}, a VLAN dessa rede Wi-Fi.`); }
  else anda(de, `p${A.porta}`, null, `${A.nome} manda um quadro comum. Ele nem sabe que existe VLAN.`);
  const e = entrar(portas[A.porta], A.porta, tag); if (!e.v) return morre(e);
  const v = e.v;
  // entrega de um quadro da VLAN x ao destino, partindo da porta n
  const entregar = (n, x) => {
    const q = `p${B.porta}`; const s = sair(portas[B.porta], B.porta, x);
    if (n !== B.porta) anda(`p${n}`, q, x, `Dentro do switch o quadro pertence à VLAN ${x}. Só as portas dela servem de saída.`);
    if (s.erro) return morre(s);
    if (B.ssid) {
      anda(q, 'ap', s.tag, s.tag ? `O trunk mantém a etiqueta ${x} até o AP.` : 'A porta em access tirou a etiqueta.');
      if (!s.tag) return morre({ motivo: 'access', erro: 'O AP recebeu sem etiqueta e não sabe para qual rede Wi-Fi mandar.' });
      anda('ap', para, null, `O AP tira a etiqueta e transmite na rede ${B.ssid}.`);
    } else {
      anda(q, para, s.tag, s.tag ? 'O trunk entregou com etiqueta.' : `A porta access tira a etiqueta e entrega.`);
      if (s.tag) return morre({ motivo: 'trunk', erro: `${B.nome} não entende a etiqueta e joga o quadro fora. Aparelho comum pede porta access.` });
    }
    return null;
  };
  const vB = B ? B.ssid ? B.vlan : portas[B.porta].modo === 'access' ? portas[B.porta].vlan : null : 0;
  if (B && vB === null) return entregar(A.porta, v) ?? { ok: true, motivo: 'mesma', txt: '', passos };
  if (vB === v) return entregar(A.porta, v) ?? { ok: true, motivo: 'mesma', txt: `Mesma VLAN (${v}): o switch entrega direto, sem passar pelo firewall.`, passos };
  // outra rede: precisa do firewall, que é o gateway de cada VLAN
  const s = sair(portas[FW], FW, v);
  anda(`p${A.porta}`, `p${FW}`, v, `${B ? `${B.nome} está em outra rede` : 'A internet fica em outra rede'}. O quadro vai para o gateway, no firewall.`);
  if (s.erro) return morre(s);
  anda(`p${FW}`, 'fw', s.tag, s.tag ? `O trunk leva a etiqueta ${v} até o firewall.` : 'A porta em access tirou a etiqueta.');
  if (!s.tag) return morre({ motivo: 'access', erro: 'O firewall recebeu sem etiqueta e não sabe de qual VLAN veio. O uplink precisa ser trunk.' });
  if (v === 1) return morre({ motivo: 'gateway', erro: 'O firewall não tem gateway para a VLAN 1.' });
  if (!B) { anda('fw', 'net', null, 'O firewall confere a regra, troca o endereço (NAT) e manda para a internet.'); return { ok: true, motivo: 'internet', txt: `A VLAN ${v} saiu para a internet pelo firewall.`, passos }; }
  if (v === 30 || vB === 30) return morre({ motivo: 'regra', erro: 'Regra do firewall: Visitantes só saem para a internet. Nada entra nem sai para as redes internas.' });
  if (!interno) return morre({ motivo: 'regra', erro: `Regra do firewall: a VLAN ${v} não pode falar com a VLAN ${vB}.` });
  const volta = entrar(portas[FW], FW, vB);
  anda('fw', `p${FW}`, vB, `A regra permite. O firewall devolve o quadro com a etiqueta ${vB}.`);
  if (volta.erro) return morre(volta);
  return entregar(FW, vB) ?? { ok: true, motivo: 'roteado', txt: `VLANs diferentes (${v} e ${vB}): só conversaram porque o firewall roteou.`, passos };
}

// quem recebe um broadcast (ARP, DHCP) mandado por um aparelho
export function broadcast(portas, de) {
  const A = APARELHOS[de], e = entrar(portas[A.porta], A.porta, A.ssid ? A.vlan : null);
  if (!e.v) return { vlan: null, portas: [], ids: [] };
  const abertas = PORTAS.filter(n => !sair(portas[n], n, e.v).erro);
  const ids = Object.keys(APARELHOS).filter(id => {
    const B = APARELHOS[id]; if (id === de || !abertas.includes(B.porta)) return false;
    return B.ssid ? portas[B.porta].modo === 'trunk' && B.vlan === e.v : portas[B.porta].modo === 'access';
  });
  return { vlan: e.v, portas: abertas.filter(n => n !== A.porta), ids };
}

/* ---------- console do switch ---------- */
const NOME = 'SW-CORP-01', gi = n => `gi0/${n}`;
export const novoSwitch = (portas = redeDeFabrica(), vlans = { 1: 'default' }, salvo = false) => {
  const st = { modo: 'user', vlan: null, ifs: [], vlans: { ...vlans }, portas: structuredClone(portas), inicio: null, mudou: false, linhas: [] };
  if (salvo) st.inicio = JSON.stringify([st.vlans, st.portas]);
  return st;
};
export const prompt = st => NOME + { user: '>', priv: '#', config: '(config)#', vlan: '(config-vlan)#', if: st.ifs.length > 1 ? '(config-if-range)#' : '(config-if)#' }[st.modo];
const CFG = ['config', 'vlan', 'if'], TODOS = ['user', 'priv'];
const diz = (st, tipo, txt) => st.linhas.push({ tipo, txt });
const lista = txt => { const ids = []; for (const x of txt.split(',')) { const [a, b = a] = x.split('-').map(Number); if (!(a >= 1 && b <= 4094 && a <= b && b - a < 100)) return null; for (let i = a; i <= b; i++) ids.push(i); } return [...new Set(ids)].sort((a, b) => a - b); };
function acharPortas(txt) {
  const out = [];
  for (const x of txt.toLowerCase().replace(/\s/g, '').split(',')) { const r = x.match(/^(?:g|gi|gig|gigabitethernet)(?:0\/)?(\d+)(?:-(?:g?i?0\/)?(\d+))?$/); if (!r) return null; for (let i = +r[1]; i <= +(r[2] ?? r[1]); i++) if (PORTAS.includes(i)) out.push(i); }
  return out.length ? out : null;
}
const mexer = (st, f) => { for (const n of st.ifs) f(st.portas[n], n); st.mudou = true; };
const precisa = (st, ids) => ids.filter(v => !st.vlans[v]).forEach(v => { st.vlans[v] = `VLAN${String(v).padStart(4, '0')}`; diz(st, 'aviso', `% Access VLAN does not exist. Creating vlan ${v}`); });

function mostrarVlan(st) {
  const l = ['VLAN Name             Status    Ports', '---- ---------------- --------- ----------------------'];
  for (const v of Object.keys(st.vlans).map(Number).sort((a, b) => a - b)) l.push(`${String(v).padEnd(4)} ${st.vlans[v].padEnd(16)} active    ${PORTAS.filter(n => st.portas[n].modo === 'access' && st.portas[n].vlan === v).map(gi).join(', ')}`);
  return l.join('\n');
}
function mostrarTrunk(st) {
  const t = PORTAS.filter(n => st.portas[n].modo === 'trunk'); if (!t.length) return '';
  return ['Port      Mode  Encapsulation  Status      Native', ...t.map(n => `${gi(n).padEnd(9)} on    802.1q         ${st.portas[n].up ? 'trunking' : 'down    '}    1`), '', 'Port      Vlans allowed on trunk', ...t.map(n => `${gi(n).padEnd(9)} ${st.portas[n].permite.join(',') || 'none'}`)].join('\n');
}
const DESC = { 1: 'PC-ADM01', 2: 'PC-ADM02', 5: 'PC-FIN01', 6: 'Impressora', 23: 'AP-Teto', 24: 'Uplink-Firewall' };
const mostrarStatus = st => ['Port      Name             Status       Vlan', ...PORTAS.map(n => { const p = st.portas[n]; return `${gi(n).padEnd(9)} ${DESC[n].padEnd(16)} ${(p.up ? 'connected' : 'disabled').padEnd(12)} ${p.modo === 'trunk' ? 'trunk' : p.vlan}`; })].join('\n');
function mostrarConfig(vlans, portas) {
  const l = [`hostname ${NOME}`, '!'];
  for (const [v, nome] of Object.entries(vlans)) if (+v !== 1) l.push(`vlan ${v}`, ` name ${nome}`, '!');
  for (const n of PORTAS) { const p = portas[n]; l.push(`interface ${gi(n)}`, ` description ${DESC[n]}`, ...(p.modo === 'trunk' ? [' switchport mode trunk', ` switchport trunk allowed vlan ${p.permite.join(',')}`] : [' switchport mode access', ...(p.vlan === 1 ? [] : [` switchport access vlan ${p.vlan}`])]), ...(p.up ? [] : [' shutdown']), '!'); }
  return l.join('\n');
}
export function religar(st) {
  const [vlans, portas] = st.inicio ? JSON.parse(st.inicio) : [{ 1: 'default' }, redeDeFabrica()];
  Object.assign(st, { modo: 'user', vlan: null, ifs: [], vlans, portas, mudou: false });
}
const salvar = st => { st.inicio = JSON.stringify([st.vlans, st.portas]); st.mudou = false; diz(st, 'ok', 'Building configuration...\n[OK]'); };

// [palavras, modos, ação, ajuda]. <x> é um valor e <x+> pega o resto da linha.
const GRAMATICA = [
  ['enable', ['user', 'priv'], st => { st.modo = 'priv'; }, 'entrar no modo privilegiado'],
  ['disable', ['priv'], st => { st.modo = 'user'; }, 'voltar ao modo usuário'],
  ['configure terminal', ['priv'], st => { st.modo = 'config'; diz(st, 'out', 'Enter configuration commands, one per line.\nEnd with CNTL/Z.'); }, 'começar a configurar'],
  ['show vlan brief', TODOS, st => diz(st, 'out', mostrarVlan(st)), 'VLANs e portas access'],
  ['show vlan', TODOS, st => diz(st, 'out', mostrarVlan(st))],
  ['show interfaces trunk', TODOS, st => diz(st, 'out', mostrarTrunk(st) || '(nenhuma porta em trunk)'), 'trunks e VLANs liberadas'],
  ['show interfaces status', TODOS, st => diz(st, 'out', mostrarStatus(st)), 'porta por porta: ligada, desligada, VLAN'],
  ['show running-config', ['priv'], st => diz(st, 'out', mostrarConfig(st.vlans, st.portas)), 'configuração em uso (RAM)'],
  ['show startup-config', ['priv'], st => diz(st, 'out', st.inicio ? mostrarConfig(...JSON.parse(st.inicio)) : 'startup-config is not present'), 'configuração salva (NVRAM)'],
  ['copy running-config startup-config', ['priv'], salvar, 'salvar na NVRAM'],
  ['write memory', ['priv'], salvar, 'salvar na NVRAM'], ['write', ['priv'], salvar],
  ['reload', ['priv'], st => { religar(st); diz(st, 'aviso', '*** System restarted ***'); }, 'reiniciar o switch'],
  ['vlan <id>', CFG, (st, [t]) => { const v = +t; if (!(Number.isInteger(v) && v >= 1 && v <= 4094)) return '% Bad VLAN list. Use um número de 1 a 4094.'; st.vlans[v] ??= `VLAN${String(v).padStart(4, '0')}`; st.vlan = v; st.modo = 'vlan'; st.mudou = true; }, 'criar uma VLAN ou entrar nela'],
  ['no vlan <id>', CFG, (st, [t]) => { if (+t === 1 || !st.vlans[t]) return '% Essa VLAN não existe ou não pode ser apagada.'; delete st.vlans[t]; st.mudou = true; st.modo = 'config'; }, 'apagar uma VLAN'],
  ['name <nome>', ['vlan'], (st, [t]) => { st.vlans[st.vlan] = t.slice(0, 16); st.mudou = true; }, 'dar nome à VLAN'],
  ['interface range <portas+>', CFG, (st, [t]) => { const p = acharPortas(t); if (!p) return `% Portas deste switch: ${PORTAS.map(gi).join(', ')}.`; st.ifs = p; st.modo = 'if'; }, 'entrar em várias portas (gi0/1-2)'],
  ['interface <porta+>', CFG, (st, [t]) => { const p = acharPortas(t); if (p?.length !== 1) return `% Portas deste switch: ${PORTAS.map(gi).join(', ')}.`; st.ifs = p; st.modo = 'if'; }, 'entrar em uma porta'],
  ['switchport mode access', ['if'], st => mexer(st, p => { p.modo = 'access'; }), 'porta de PC ou impressora'],
  ['switchport mode trunk', ['if'], st => mexer(st, p => { if (p.modo !== 'trunk' && !p.permite.length) p.permite = Object.keys(st.vlans).map(Number); p.modo = 'trunk'; }), 'porta de AP, firewall ou outro switch'],
  ['switchport access vlan <id>', ['if'], (st, [t]) => { const v = +t; if (!(Number.isInteger(v) && v >= 1 && v <= 4094)) return '% Use um número de 1 a 4094.'; precisa(st, [v]); mexer(st, p => { p.vlan = v; }); if (st.ifs.some(n => st.portas[n].modo === 'trunk')) diz(st, 'aviso', 'A porta está em trunk. A VLAN só vale depois de "switchport mode access".'); }, 'VLAN da porta access'],
  ['switchport trunk allowed vlan add <lista>', ['if'], (st, [t]) => { const l = lista(t); if (!l) return '% Bad VLAN list.'; mexer(st, p => { p.permite = [...new Set([...p.permite, ...l])].sort((a, b) => a - b); }); }, 'liberar mais uma VLAN no trunk'],
  ['switchport trunk allowed vlan remove <lista>', ['if'], (st, [t]) => { const l = lista(t); if (!l) return '% Bad VLAN list.'; mexer(st, p => { p.permite = p.permite.filter(v => !l.includes(v)); }); }, 'tirar uma VLAN do trunk'],
  ['switchport trunk allowed vlan <lista>', ['if'], (st, [t]) => { const l = lista(t); if (!l) return '% Bad VLAN list. Separe com vírgula, sem espaço: 10,20,30.'; mexer(st, p => { p.permite = l; }); if (st.ifs.some(n => st.portas[n].modo !== 'trunk')) diz(st, 'aviso', 'A lista foi gravada, mas a porta ainda está em access. Falta "switchport mode trunk".'); }, 'VLANs que o trunk leva (troca a lista toda)'],
  ['no shutdown', ['if'], st => mexer(st, p => { p.up = true; }), 'ligar a porta'],
  ['shutdown', ['if'], st => mexer(st, p => { p.up = false; }), 'desligar a porta'],
  ['exit', [...TODOS, ...CFG], st => { st.modo = { user: 'user', priv: 'user', config: 'priv', vlan: 'config', if: 'config' }[st.modo]; }, 'voltar um nível'],
  ['end', CFG, st => { st.modo = 'priv'; }, 'voltar direto ao #'],
].map(([p, ...r]) => [p.split(' '), ...r]);

// cada palavra pode vir abreviada, como no switch de verdade: "conf t", "sw mo tr"
function casar(pal, t) {
  const cap = [];
  for (let i = 0; i < pal.length; i++) {
    if (t[i] === undefined) return null;
    if (pal[i].endsWith('+>')) return [...cap, t.slice(i).join('')];
    if (pal[i][0] === '<') cap.push(t[i]); else if (!pal[i].startsWith(t[i].toLowerCase())) return null;
  }
  return t.length === pal.length ? cap : null;
}
const acharComando = (t, modo) => { for (const g of GRAMATICA) if (!modo || g[1].includes(modo)) { const c = casar(g[0], t); if (c) return [g, c]; } return null; };
const MODO = { user: '>', priv: '#', config: '(config)#', vlan: '(config-vlan)#', if: '(config-if)#' };

export function executar(st, bruto) {
  const cmd = bruto.trim(); diz(st, 'cmd', `${prompt(st)} ${cmd}`); if (!cmd) return true;
  let t = cmd.split(/\s+/), modo = st.modo;
  if (/^(clear|cls)$/i.test(cmd)) { st.linhas = []; return true; }
  if (cmd === '?' || /^help$/i.test(cmd)) { diz(st, 'out', ajuda(st.modo)); return true; }
  // do: roda um comando do modo # sem sair da configuração
  const doModo = t[0].toLowerCase() === 'do' && CFG.includes(modo); if (doModo) { t = t.slice(1); modo = 'priv'; }
  const r = acharComando(t, modo);
  if (r) { const erro = r[0][2](st, r[1]); if (typeof erro === 'string') { diz(st, 'err', erro); return false; } return true; }
  const outro = acharComando(t);
  if (outro) {
    const m = outro[0][1], q = m.includes('priv') && CFG.includes(modo) ? `Aqui, use "do ${cmd}" ou volte com "end".` : m.includes('if') && m.length === 1 ? 'Entre primeiro na porta: interface gi0/1.' : m.includes('vlan') && m.length === 1 ? 'Entre primeiro na VLAN: vlan 10.' : modo === 'user' ? 'Digite "enable" primeiro.' : modo === 'priv' ? 'Digite "configure terminal" primeiro.' : '';
    diz(st, 'err', `% Invalid input detected.\nEsse comando existe, mas no modo ${MODO[m[0]]}. ${q}`);
  } else {
    const comeco = GRAMATICA.some(g => g[1].includes(modo) && g[0].length > t.length && casar(g[0].slice(0, t.length), t));
    diz(st, 'err', comeco ? '% Incomplete command. Digite ? para ver o que falta.' : '% Invalid input detected. Digite ? para ver os comandos deste modo.');
  }
  return false;
}
export const ajuda = modo => GRAMATICA.filter(g => g[1].includes(modo) && g[3]).map(g => `${g[0].join(' ').replace(/\+>/g, '>')}\n    ${g[3]}`).join('\n') + (CFG.includes(modo) ? '\ndo <comando>\n    rodar um comando do modo # sem sair daqui' : '');
export function completar(st, txt) {
  const doM = /^do\s+/i.exec(txt), corpo = doM ? txt.slice(doM[0].length) : txt, t = corpo.split(/\s+/), i = t.length - 1; if (!t[i]) return txt;
  const g = GRAMATICA.find(x => x[1].includes(doM ? 'priv' : st.modo) && x[0][i] && x[0][i][0] !== '<' && x[0][i].startsWith(t[i].toLowerCase()) && (i === 0 || casar(x[0].slice(0, i), t.slice(0, i))));
  return g ? (doM ? 'do ' : '') + [...g[0].slice(0, i).map((w, k) => (w[0] === '<' ? t[k] : w)), g[0][i]].join(' ') + ' ' : txt;
}

/* ---------- o que o laboratório pede ---------- */
const igual = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const acc = (st, n, v) => st.portas[n].modo === 'access' && st.portas[n].vlan === v, trk = (st, n, l) => st.portas[n].modo === 'trunk' && igual(st.portas[n].permite, l);
export const MISSOES = [
  { t: 'Crie as três VLANs', x: 'ADM é a 10, FINANCEIRO a 20 e VISITANTES a 30. Hoje o switch está como saiu da caixa: todo mundo na VLAN 1, enxergando todo mundo.', ok: st => ['ADM', 'FINANCEIRO', 'VISITANTES'].every((n, i) => st.vlans[(i + 1) * 10]?.toUpperCase() === n) },
  { t: 'Ponha cada PC na VLAN dele', x: 'gi0/1 e gi0/2 são do ADM (10). gi0/5 e gi0/6 são do financeiro (20). Aparelho comum é sempre porta access.', ok: st => acc(st, 1, 10) && acc(st, 2, 10) && acc(st, 5, 20) && acc(st, 6, 20) },
  { t: 'Trunk para o access point', x: 'O AP em gi0/23 transmite duas redes Wi-Fi: Empresa (10) e Visitantes (30). Libere só essas duas.', ok: st => trk(st, 23, [10, 30]) },
  { t: 'Trunk para o firewall', x: 'gi0/24 sobe para o firewall, que é o gateway das três redes. Libere a 10, a 20 e a 30, e deixe a 1 de fora.', ok: st => trk(st, 24, [10, 20, 30]) },
  { t: 'Salve na NVRAM', x: 'Até aqui tudo está só na RAM. Se a luz cair agora, o switch volta zerado. Se quiser ver, use o botão de queda de luz.', ok: st => MISSOES.slice(0, 4).every(m => m.ok(st)) && !!st.inicio && !st.mudou },
];
export function sugerir(st) {
  const k = MISSOES.findIndex(m => !m.ok(st)); if (k < 0) return null;
  if (st.modo === 'user') return 'enable';
  if (k === 4) return st.modo === 'priv' ? 'write memory' : 'end';
  if (st.modo === 'priv') return 'configure terminal';
  if (k === 0) { const i = ['ADM', 'FINANCEIRO', 'VISITANTES'].findIndex((n, j) => st.vlans[(j + 1) * 10]?.toUpperCase() !== n), v = (i + 1) * 10; return st.modo === 'vlan' && st.vlan === v ? `name ${['ADM', 'FINANCEIRO', 'VISITANTES'][i]}` : `vlan ${v}`; }
  if (k === 1) {
    const [a, b, v] = acc(st, 1, 10) && acc(st, 2, 10) ? [5, 6, 20] : [1, 2, 10];
    if (st.modo !== 'if' || !igual(st.ifs, [a, b])) return `interface range gi0/${a}-${b}`;
    return st.ifs.some(n => st.portas[n].modo !== 'access') ? 'switchport mode access' : `switchport access vlan ${v}`;
  }
  const [n, l] = k === 2 ? [23, '10,30'] : [24, '10,20,30'];
  if (st.modo !== 'if' || !igual(st.ifs, [n])) return `interface gi0/${n}`;
  return st.portas[n].modo !== 'trunk' ? 'switchport mode trunk' : `switchport trunk allowed vlan ${l}`;
}

// chamados: alguém mexeu no switch que estava certo
export const CHAMADOS = [
  { fala: 'O financeiro ficou sem internet depois que o estagiário mexeu no switch. O resto da empresa está normal.', de: 'fin1', para: 'net', quebra: p => { p[24].permite = [10, 30]; }, dica: 'Só uma VLAN parou, então o cabo está bom. Compare as VLANs liberadas: show interfaces trunk.', fim: 'A VLAN 20 tinha saído do trunk do firewall. Trocar a lista em vez de usar "add" é o jeito clássico de derrubar um setor.' },
  { fala: 'O PC-ADM02 mudou de mesa e não acha mais nada na rede. O PC-ADM01, do lado, funciona.', de: 'adm2', para: 'adm1', quebra: p => { p[2].vlan = 1; }, dica: 'Um PC só: olhe a porta dele. Em qual VLAN gi0/2 aparece no show vlan brief?', fim: 'A porta tinha voltado para a VLAN 1, de fábrica.' },
  { fala: 'O Wi-Fi parou para todo mundo, equipe e visitantes. O AP está ligado e aceso.', de: 'cel', para: 'net', quebra: p => { p[23].modo = 'access'; p[23].vlan = 10; }, dica: 'As duas redes Wi-Fi caíram juntas: o ponto em comum é a porta do AP. Ela aparece em show interfaces trunk?', fim: 'A porta do AP estava em access. AP com mais de uma rede precisa de trunk.' },
  { fala: 'A impressora sumiu para todos. Já troquei o cabo e o papel.', de: 'fin1', para: 'imp', quebra: p => { p[6].up = false; }, dica: 'A VLAN está certa. Veja se a porta está ligada: show interfaces status.', fim: 'A porta estava em shutdown. Um "no shutdown" resolveu.' },
];
export const abrirChamado = k => { const p = redeCerta(); const st = novoSwitch(p, { 1: 'default', 10: 'ADM', 20: 'FINANCEIRO', 30: 'VISITANTES' }); CHAMADOS[k].quebra(st.portas); st.inicio = JSON.stringify([st.vlans, st.portas]); return st; };
export const chamadoResolvido = (st, k) => trajeto(st.portas, CHAMADOS[k].de, CHAMADOS[k].para).ok;
