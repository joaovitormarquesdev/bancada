// Scripts do bash no terminal simulado: variáveis, $(comando), if, for, exit e testes.
const NOME = /^[A-Za-z_]\w*$/;
export const DIA = 'qui 17 dez 2026 09:35:12 -03';
/** date +%F e companhia, no dia fixo do simulador. */
export function dataHora(formato, q) {
  if (!formato && !q) return DIA;
  const x = q || new Date(2026, 11, 17, 9, 35, 12), n = v => String(v).padStart(2, '0'), F = `${x.getFullYear()}-${n(x.getMonth() + 1)}-${n(x.getDate())}`, T = [x.getHours(), x.getMinutes(), x.getSeconds()].map(n).join(':');
  if (!formato) return `${F} ${T} -03`;
  const v = { F, Y: F.slice(0, 4), m: F.slice(5, 7), d: F.slice(8), H: T.slice(0, 2), M: T.slice(3, 5), S: T.slice(6), T, u: String(x.getDay() || 7), A: ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][x.getDay()], s: String(Math.floor(x / 1000)), '%': '%' };
  return formato.slice(1).replace(/%([A-Za-z%])/g, (t, l) => v[l] ?? t);
}
function conta(txt, vars) {
  const t = txt.replace(/\$?\b([A-Za-z_]\w*)\b/g, (_, n) => vars[n] || 0).match(/\d+|[-+*/%()]/g) || []; let i = 0;
  const fator = () => { if (t[i] === '(') { i++; const v = soma(); i++; return v; } if (t[i] === '-') { i++; return -fator(); } return +t[i++] || 0; };
  const termo = () => { let v = fator(); while (/^[*/%]$/.test(t[i] || '')) { const o = t[i++], b = fator(); v = o === '*' ? v * b : b ? (o === '/' ? Math.trunc(v / b) : v % b) : 0; } return v; };
  const soma = () => { let v = termo(); while (/^[-+]$/.test(t[i] || '')) v = t[i++] === '+' ? v + termo() : v - termo(); return v; };
  return String(soma());
}
/** Troca $VAR, ${VAR}, $1, $? e $(comando). O que está entre aspas simples fica como está. */
export function expandirVars(linha, vars, rodar) {
  let sai = '', simples = false, dupla = false;
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i];
    if (c === "'" && !dupla) simples = !simples; else if (c === '"' && !simples) dupla = !dupla;
    if (c !== '$' || simples) { sai += c; continue; }
    const resto = linha.slice(i + 1);
    if (resto[0] === '(') {
      let n = 0, f = 0; for (; f < resto.length; f++) { if (resto[f] === '(') n++; else if (resto[f] === ')' && !--n) break; }
      const dentro = resto.slice(1, f); i += f + 1;
      const v = dentro[0] === '(' ? conta(dentro.slice(1, -1), vars) : String(rodar(dentro).saida || '').replace(/\n+$/, '');
      sai += dupla ? v.replace(/"/g, '') : v.replace(/\s+/g, ' '); continue;
    }
    const m = /^(?:\{([A-Za-z_]\w*|\d|[?#@*])\}|([A-Za-z_]\w*|\d|[?#@*]))/.exec(resto);
    if (!m) { sai += c; continue; }
    sai += vars[m[1] || m[2]] ?? ''; i += m[0].length;
  }
  return sai;
}
/** Parte a linha em pedaços por ; && e ||, sem mexer no que está entre aspas ou em $( ). */
export function dividir(linha) {
  const o = []; let at = '', aspa = '', n = 0, sinal = ';';
  const fecha = prox => { if (at.trim()) o.push({ cmd: at.trim(), sinal }); at = ''; sinal = prox; };
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i], d = linha.slice(i, i + 2);
    if (aspa) { if (c === aspa) aspa = ''; at += c; continue; }
    if (c === '"' || c === "'") aspa = c; else if (d === '$(') n++; else if (c === ')' && n) n--;
    if (!n && c === '#' && /^$|\s$/.test(at)) break;
    if (!n && c === ';') fecha(';'); else if (!n && (d === '&&' || d === '||')) { fecha(d); i++; } else at += c;
  }
  fecha(';'); return o;
}
export function atribuicao(cmd) { const m = /^([A-Za-z_]\w*)=(.*)$/s.exec(cmd); return m && (/^(['"]).*\1$/s.test(m[2]) || /^[^\s'"]*$/.test(m[2]) || /^\S*\$\(.*\)\S*$/s.test(m[2])) ? [m[1], m[2]] : null; }
const semAspas = s => s.replace(/^(['"])([\s\S]*)\1$/, '$2').replace(/"/g, '');
function pecas(s) { return (s.match(/"[^"]*"|'[^']*'|\S+/g) || []).map(x => ({ v: semAspas(x), nu: !/^['"]/.test(x) })); }
/** [ -f arquivo ], [ "$a" = "b" ], [ $n -gt 80 ]. Devolve { ok, erro }. */
export function testar(texto, tipoDe) {
  let p = pecas(texto).map(x => x.v), nega = false;
  if (p[0] === '!') { nega = true; p = p.slice(1); }
  const r = v => ({ ok: nega ? !v : v });
  if (p.length === 1) return r(p[0] !== '');
  if (p.length === 2) {
    const t = tipoDe(p[1]);
    const f = { '-f': t === 'file', '-d': t === 'dir', '-e': Boolean(t), '-s': Boolean(t), '-z': p[1] === '', '-n': p[1] !== '' }[p[0]];
    return f === undefined ? { ok: false, erro: `[: ${p[0]}: esperava operador unário` } : r(f);
  }
  if (p.length !== 3) return p.length ? { ok: false, erro: '[: excesso de argumentos' } : r(false);
  const [a, o, b] = p;
  if (o === '=' || o === '==') return r(a === b);
  if (o === '!=') return r(a !== b);
  const f = { '-eq': (x, y) => x === y, '-ne': (x, y) => x !== y, '-gt': (x, y) => x > y, '-lt': (x, y) => x < y, '-ge': (x, y) => x >= y, '-le': (x, y) => x <= y }[o];
  if (!f) return { ok: false, erro: `[: ${o}: operador binário esperado` };
  for (const x of [a, b]) if (!/^-?\d+$/.test(x)) return { ok: false, erro: `[: ${x}: esperava expressão de número inteiro` };
  return r(f(+a, +b));
}

/** Transforma o texto em blocos. Lança { linha, msg } quando falta um fi, done ou then. */
export function lerScript(texto) {
  const fila = [];
  texto.split('\n').forEach((l, i) => {
    for (const p of dividir(l.trim())) {
      // "then comando", "do comando" e "else comando" na mesma linha viram dois pedaços
      const m = /^(then|do|else)\s+(.+)$/.exec(p.cmd);
      if (m) fila.push({ cmd: m[1], sinal: ';', n: i + 1 }, { cmd: m[2], sinal: ';', n: i + 1 }); else fila.push({ ...p, n: i + 1 });
    }
  });
  let i = 0; const fim = texto.split('\n').length;
  const falha = (t, extra) => { throw t ? { linha: t.n, msg: `erro de sintaxe próximo ao token inesperado \`${t.cmd.split(' ')[0]}'${extra ? `. ${extra}` : ''}` } : { linha: fim, msg: `erro de sintaxe: fim prematuro do arquivo. ${extra}` }; };
  const pega = (nome, extra) => { if (fila[i]?.cmd !== nome) falha(fila[i], extra); return fila[i++]; };
  const bloco = (...ate) => {
    const o = [];
    while (i < fila.length && !ate.includes(fila[i].cmd.split(' ')[0])) {
      const t = fila[i];
      if (/^if\s/.test(t.cmd)) {
        i++; const ramos = []; let senao = null, cond = [{ ...t, cmd: t.cmd.slice(3).trim() }];
        while (fila[i] && fila[i].sinal !== ';') cond.push(fila[i++]);
        pega('then', 'Faltou o then depois do if.'); ramos.push([cond, bloco('elif', 'else', 'fi')]);
        while (/^elif\s/.test(fila[i]?.cmd || '')) { cond = [{ ...fila[i], cmd: fila[i].cmd.slice(5).trim() }]; i++; while (fila[i] && fila[i].sinal !== ';') cond.push(fila[i++]); pega('then', 'Faltou o then depois do elif.'); ramos.push([cond, bloco('elif', 'else', 'fi')]); }
        if (fila[i]?.cmd === 'else') { i++; senao = bloco('fi'); }
        pega('fi', 'Faltou o fi que fecha o if.'); o.push({ tipo: 'if', ramos, senao, n: t.n });
      } else if (/^for\s/.test(t.cmd)) {
        const m = /^for\s+([A-Za-z_]\w*)\s+in\s+(.+)$/.exec(t.cmd); if (!m) falha(t, 'O formato é: for item in lista; do');
        i++; pega('do', 'Faltou o do depois do for.'); const corpo = bloco('done'); pega('done', 'Faltou o done que fecha o for.'); o.push({ tipo: 'for', v: m[1], lista: m[2], corpo, n: t.n });
      } else if (/^(then|do|done|fi|else|elif)\b/.test(t.cmd)) falha(t);
      else { i++; o.push({ tipo: 'cmd', ...t }); }
    }
    return o;
  };
  const r = bloco(); if (i < fila.length) falha(fila[i]); return r;
}

/** Roda o script. `rodar(linha)` executa um comando comum e devolve { saida, ok }. */
export function rodarTexto(texto, { nome, args = [], vars: fora, rodar, tipoDe, glob, traco }) {
  let blocos;
  try { blocos = lerScript(texto); } catch (e) { if (!e.msg) throw e; return { saida: `${nome}: linha ${e.linha}: ${e.msg}`, ok: false, codigo: 2 }; }
  const vars = { ...fora, 0: nome, '#': String(args.length), '@': args.join(' '), '*': args.join(' '), '?': '0' }; args.forEach((a, i) => { vars[i + 1] = a; });
  const saidas = []; let ok = true, parar = false, passos = 0, sair = null;
  const diz = s => { if (s !== undefined && s !== '') saidas.push(s); };
  const um = t => {
    if (++passos > 400) { diz(`${nome}: laço longo demais, interrompido.`); sair = 1; return false; }
    const bruto = t.cmd, at = atribuicao(bruto), roda = l => rodar(expandirVars(l, vars, roda));
    if (at) { vars[at[0]] = semAspas(expandirVars(at[1], vars, roda)); if (traco) diz(`+ ${at[0]}=${vars[at[0]]}`); vars['?'] = '0'; return true; }
    const linha = expandirVars(bruto, vars, roda).trim(); if (!linha) return true;
    if (traco) diz(`+ ${linha}`);
    let r; const q = /^\[\[?\s(.*)\s\]\]?$/s.exec(linha) || /^test\s(.*)$/s.exec(linha), ex = /^exit(?:\s+(\d+))?$/.exec(linha);
    if (ex) { sair = +(ex[1] ?? vars['?']); return sair === 0; }
    if (linha === 'set -e') { parar = true; return true; }
    if (/^(set|sleep|export|:)\b/.test(linha) || linha === 'true') { const e = atribuicao(linha.replace(/^export\s+/, '')); if (e) vars[e[0]] = semAspas(e[1]); return true; }
    if (/^\[/.test(linha) && !q) r = { ok: false, saida: /^\[\[?\s/.test(linha) ? "[: falta `]'" : `${linha.split(' ')[0]}: comando não encontrado` };
    else if (q) { const s = testar(q[1], tipoDe); r = { ok: s.ok, saida: s.erro }; }
    else r = rodar(linha);
    const erro = !r.ok && r.saida ? String(r.saida).replace(/^bash: /, '') : '';
    diz(erro ? `${nome}: linha ${t.n}: ${erro}` : r.saida); vars['?'] = r.ok ? '0' : r.saida && /não encontrado/.test(r.saida) ? '127' : '1';
    return r.ok;
  };
  const cadeia = l => { let v = true; for (const t of l) { if (sair !== null) break; if ((t.sinal === '&&' && !v) || (t.sinal === '||' && v)) continue; v = um(t); } return v; };
  const corre = bs => {
    for (let i = 0; i < bs.length && sair === null; i++) {
      const b = bs[i];
      if (b.tipo === 'if') { const r = b.ramos.find(([c]) => cadeia(c)); if (sair === null) corre(r ? r[1] : b.senao || []); continue; }
      if (b.tipo === 'for') { const roda = l => rodar(expandirVars(l, vars, roda)); for (const it of glob(expandirVars(b.lista, vars, roda))) { if (sair !== null) break; vars[b.v] = it; corre(b.corpo); } continue; }
      const grupo = [b]; while (bs[i + 1]?.tipo === 'cmd' && bs[i + 1].sinal !== ';') grupo.push(bs[++i]);
      ok = cadeia(grupo); if (parar && !ok && sair === null) sair = 1;
    }
  };
  corre(blocos);
  if (sair !== null) ok = sair === 0;
  return { saida: saidas.join('\n'), ok, codigo: sair ?? (ok ? 0 : 1) };
}
export { NOME };
