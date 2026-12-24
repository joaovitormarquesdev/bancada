// Comandos de texto do Linux que leem linhas e devolvem linhas (grep, sort, cut...). Sem DOM e sem disco:
// quem chama entrega o texto. Usado pelo terminal e pelo simulador de pipe.
const COM_VALOR = { head: 'nc', tail: 'nc', cut: 'dfc', sort: 'kt', grep: 'eABCm', awk: 'F' };
const USO = {
  cat: 'cat: informe o nome de um arquivo. Exemplo: cat Documentos/relatorio.txt',
  grep: 'Uso: grep [-i] [-n] [-v] [-c] <texto> <arquivo>\nExemplo: grep -i erro Documentos/relatorio.txt',
  head: 'head: informe um arquivo. Exemplo: head -n 5 /var/log/syslog',
  tail: 'tail: informe um arquivo. Exemplo: tail -n 5 /var/log/syslog',
};
// 3,9G, 512K: o que o sort -h entende
const emBytes = t => { const m = /^\s*([\d.,]+)([KMGT]?)/.exec(t); return m ? parseFloat(m[1].replace(',', '.')) * 1024 ** ('KMGT'.indexOf(m[2] || '?') + 1) : 0; };
export const FILTROS = new Set(['cat', 'tac', 'head', 'tail', 'grep', 'wc', 'sort', 'uniq', 'cut', 'tr', 'awk', 'sed']);
const SEM_ARQUIVO = new Set(['tr']);
// quantos argumentos soltos vêm antes dos arquivos: o texto do grep, o programa do awk e do sed
const ANTES = { grep: 1, awk: 1, sed: 1 };

/** Separa opções, padrão e arquivos: "grep -in erro log" vira { op: { i, n }, soltos: ['erro'], arquivos: ['log'] } */
export function separar(cmd, args) {
  const op = {}, livres = [], valor = COM_VALOR[cmd] || '';
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (!/^-./.test(a) || (cmd === 'tr' && livres.length)) { livres.push(a); continue; }
    if (a.startsWith('--')) { op[a.slice(2)] = true; continue; }
    if ((cmd === 'head' || cmd === 'tail') && /^-\d+$/.test(a)) { op.n = a.slice(1); continue; }
    for (let j = 1; j < a.length; j++) {
      if (valor.includes(a[j])) { op[a[j]] = a.slice(j + 1) || args[++i]; break; }
      op[a[j]] = true;
    }
  }
  if (cmd === 'tr') return { op, soltos: livres, arquivos: [] };
  const n = cmd === 'grep' && op.e ? 0 : ANTES[cmd] || 0;
  return { op, soltos: livres.slice(0, n), arquivos: livres.slice(n) };
}

export const usoDe = cmd => USO[cmd] || `${cmd}: informe um arquivo ou use depois de um pipe. Exemplo: cat arquivo.txt | ${cmd}`;

function regex(padrao, op) {
  let fonte = padrao;
  if (op.F) fonte = padrao.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // no grep comum, + ? | ( ) { } são letras normais; com -E viram regra
  else if (!op.E) fonte = padrao.replace(/\\?[+?|(){}]/g, x => (x.length === 2 ? x[1] : '\\' + x));
  return new RegExp(op.w ? `\\b(?:${fonte})\\b` : fonte, op.i ? 'i' : '');
}
const posicoes = lista => {
  const faixas = String(lista).split(',').map(f => { const m = /^(\d*)(-?)(\d*)$/.exec(f); return m && (m[1] || m[3]) ? [+m[1] || 1, m[2] ? +m[3] || Infinity : +m[1]] : null; });
  return faixas.includes(null) ? null : n => faixas.some(([a, b]) => n >= a && n <= b);
};
const erro = saida => ({ ok: false, saida });

/** Roda um comando sobre o texto recebido. */
export function filtrar(cmd, args, texto) {
  const { op, soltos } = separar(cmd, args);
  const limpo = String(texto ?? '').replace(/\n$/, '');
  const L = limpo === '' && cmd !== 'cat' ? [] : limpo.split('\n');
  const da = linhas => ({ ok: true, saida: linhas.join('\n') });
  if (cmd === 'cat') return da(op.n ? L.map((l, i) => `${String(i + 1).padStart(6)}  ${l}`) : L);
  if (cmd === 'tac') return da([...L].reverse());
  if (cmd === 'head' || cmd === 'tail') {
    const n = op.n === undefined ? 10 : parseInt(op.n, 10);
    if (Number.isNaN(n)) return erro(`${cmd}: número de linhas inválido: '${op.n}'`);
    return da(cmd === 'head' ? L.slice(0, n) : n ? L.slice(-n) : []);
  }
  if (cmd === 'grep') {
    const padrao = op.e || soltos[0];
    if (padrao === undefined) return erro(USO.grep);
    let rx;
    try { rx = regex(padrao, op); } catch { return erro('grep: expressão inválida'); }
    const achou = L.map((l, i) => [l, i + 1]).filter(([l]) => rx.test(l) !== Boolean(op.v));
    if (op.c) return da([String(achou.length)]);
    if (op.o) return da(achou.flatMap(([l]) => l.match(new RegExp(rx.source, rx.flags + 'g')) || []));
    return da(achou.map(([l, n]) => (op.n ? `${n}:${l}` : l)));
  }
  if (cmd === 'wc') {
    const palavras = limpo.split(/\s+/).filter(Boolean).length, letras = String(texto ?? '').length;
    const todos = !op.l && !op.w && !op.c;
    return da([[op.l || todos ? L.length : null, op.w || todos ? palavras : null, op.c || todos ? letras : null].filter(x => x !== null).join(' ')]);
  }
  if (cmd === 'sort') {
    const chave = l => (op.k ? l.trim().split(op.t || /\s+/)[parseInt(op.k, 10) - 1] || '' : l);
    const s = [...L].sort((a, b) => (op.h ? emBytes(chave(a)) - emBytes(chave(b)) : op.n ? (parseFloat(chave(a)) || 0) - (parseFloat(chave(b)) || 0) : 0) || chave(a).localeCompare(chave(b), 'pt-BR'));
    if (op.r) s.reverse();
    return da(op.u ? s.filter((l, i) => l !== s[i - 1]) : s);
  }
  if (cmd === 'uniq') {
    const g = [];
    for (const l of L) if (g.length && g.at(-1)[0] === l) g.at(-1)[1]++; else g.push([l, 1]);
    return da(g.filter(([, n]) => (op.d ? n > 1 : op.u ? n === 1 : true)).map(([l, n]) => (op.c ? `${String(n).padStart(7)} ${l}` : l)));
  }
  if (cmd === 'cut') {
    const quais = posicoes(op.f ?? op.c ?? '');
    if (!quais) return erro('cut: diga quais campos quer. Exemplo: cut -d" " -f1');
    const sep = op.f ? op.d || '\t' : '';
    return da(L.map(l => (op.f && !l.includes(sep) ? l : l.split(sep).filter((_, i) => quais(i + 1)).join(sep))));
  }
  if (cmd === 'tr') {
    const [de, para] = soltos, faixa = s => String(s).replace(/(\w)-(\w)/g, (_, a, b) => { let o = ''; for (let c = a.charCodeAt(0); c <= b.charCodeAt(0); c++) o += String.fromCharCode(c); return o; }).replace(/\\n/g, '\n');
    if (de === undefined || (para === undefined && !op.d && !op.s)) return erro('tr: informe o que trocar. Exemplo: tr a-z A-Z');
    const A = faixa(de), B = faixa(para ?? '');
    if (op.d) return da([[...limpo].filter(c => !A.includes(c)).join('')]);
    if (op.s && para === undefined) return da([[...limpo].filter((c, i, t) => !(A.includes(c) && t[i - 1] === c)).join('')]);
    return da([[...limpo].map(c => { const i = A.indexOf(c); return i < 0 ? c : B[Math.min(i, B.length - 1)]; }).join('')]);
  }
  if (cmd === 'awk') {
    const m = /^\s*(?:\/(.+)\/\s*)?\{\s*print\s*(.*?)\s*\}\s*$/.exec(soltos[0] || '');
    if (!m) return erro("awk: este laboratório só entende { print }. Exemplo: awk '{print $1}'");
    const rx = m[1] ? new RegExp(m[1]) : null;
    return da(L.filter(l => !rx || rx.test(l)).map(l => {
      const c = op.F ? l.split(op.F) : l.trim().split(/\s+/);
      return m[2] ? m[2].split(',').map(x => x.trim().replace(/\$(NF|\d+)|"([^"]*)"|\s+/g, (_, n, s) => (n ? (n === 'NF' ? c.at(-1) : n === '0' ? l : c[n - 1] ?? '') : s ?? ''))).join(' ') : l;
    }));
  }
  if (cmd === 'sed') {
    const s = soltos[0] || '', m = /^s(.)(.*?)\1(.*?)\1([gi]*)$/.exec(s), d = /^\/(.+)\/d$/.exec(s), p = /^(\d+)(?:,(\d+))?p$/.exec(s);
    if (m) return da(L.map(l => l.replace(new RegExp(m[2], m[4]), m[3].replace(/&/g, '$&'))));
    if (d) return da(L.filter(l => !new RegExp(d[1]).test(l)));
    if (p && op.n) return da(L.slice(p[1] - 1, p[2] || p[1]));
    return erro("sed: este laboratório entende a troca de texto. Exemplo: sed 's/velho/novo/g'");
  }
  return erro(`bash: ${cmd}: comando não encontrado`);
}
