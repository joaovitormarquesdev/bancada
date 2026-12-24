// Leitura de agendamentos do cron: valida os cinco campos, explica em português e calcula as próximas vezes.
const CAMPOS = [['minuto', 'minute', 0, 59], ['hora', 'hour', 0, 23], ['dia do mês', 'day-of-month', 1, 31], ['mês', 'month', 1, 12], ['dia da semana', 'day-of-week', 0, 7]];
const MES = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], SEM = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const APELIDO = { '@hourly': '0 * * * *', '@daily': '0 0 * * *', '@midnight': '0 0 * * *', '@weekly': '0 0 * * 0', '@monthly': '0 0 1 * *', '@yearly': '0 0 1 1 *' };

function campo(txt, i) {
  const [, , min, max] = CAMPOS[i], nomes = i === 3 ? MES : i === 4 ? SEM : null, val = new Set();
  const num = s => { const n = nomes ? nomes.indexOf(s.toLowerCase()) : -1; return n >= 0 ? n + (i === 3 ? 1 : 0) : /^\d+$/.test(s) ? +s : NaN; };
  for (const p of txt.split(',')) {
    const m = /^(\*|[\da-z]+)(?:-([\da-z]+))?(?:\/(\d+))?$/i.exec(p); if (!m || (m[1] === '*' && m[2])) return null;
    const passo = m[3] === undefined ? 1 : +m[3], a = m[1] === '*' ? min : num(m[1]), b = m[1] === '*' ? (i === 4 ? 6 : max) : m[2] ? num(m[2]) : m[3] ? max : a;
    if (!(a >= min && b <= max && a <= b && passo >= 1)) return null;
    for (let v = a; v <= b; v += passo) val.add(i === 4 && v === 7 ? 0 : v);
  }
  return val;
}
/** "30 2 * * 1-5" vira { campos: [Set x5], txt: [...] } ou { erro, onde }. */
export function lerCron(expr) {
  const t = (APELIDO[expr.trim()] || expr).trim().split(/\s+/).filter(Boolean);
  if (t.length !== 5) return { erro: t.length < 5 ? `Faltam campos: tem ${t.length}, e são cinco.` : `Sobrou campo: tem ${t.length}, e são cinco.`, onde: Math.min(t.length, 4) };
  const campos = [];
  for (let i = 0; i < 5; i++) { const c = campo(t[i], i); if (!c) return { erro: `"${t[i]}" não vale em ${CAMPOS[i][0]}. Use de ${CAMPOS[i][2]} a ${CAMPOS[i][3]}.`, onde: i, ingles: `bad ${CAMPOS[i][1]}` }; campos.push(c); }
  return { campos, txt: t };
}
const diaBate = ({ campos: c, txt }, d) => {
  if (!c[3].has(d.getMonth() + 1)) return false;
  const m = c[2].has(d.getDate()), s = c[4].has(d.getDay()), lm = !txt[2].startsWith('*'), ls = !txt[4].startsWith('*');
  return lm && ls ? m || s : m && s;   // com os dois preenchidos, o cron roda se um deles bater
};
export function proximas(cron, de, n = 5) {
  const o = [], h = [...cron.campos[1]].sort((a, b) => a - b), mi = [...cron.campos[0]].sort((a, b) => a - b), d = new Date(de.getFullYear(), de.getMonth(), de.getDate());
  for (let k = 0; k < 1500 && o.length < n; k++, d.setDate(d.getDate() + 1)) if (diaBate(cron, d)) for (const a of h) for (const b of mi) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), a, b); if (x > de && o.length < n) o.push(x); }
  return o;
}
const lista = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} e ${a.at(-1)}`);
const dois = n => String(n).padStart(2, '0');
export function frase(cron) {
  const [mi, h, dm, me, ds] = cron.txt, [cm, ch, cd, cme, cs] = cron.campos.map(s => [...s].sort((a, b) => a - b));
  const passo = s => /^\*\/(\d+)$/.exec(s)?.[1];
  let quando;
  if (cm.length * ch.length <= 6 && h !== '*') quando = `às ${lista(ch.flatMap(a => cm.map(b => `${dois(a)}:${dois(b)}`)))}`;
  else {
    const min = mi === '*' ? 'a cada minuto' : passo(mi) ? `a cada ${passo(mi)} minutos` : cm.length === 1 && cm[0] === 0 ? 'na hora cheia' : `no minuto ${lista(cm)}`;
    const faixa = /^(\d+)-(\d+)$/.exec(h);
    quando = min + (h === '*' ? (/^a cada/.test(min) ? '' : ', de hora em hora') : passo(h) ? `, a cada ${passo(h)} horas` : faixa ? `, das ${faixa[1]}h às ${faixa[2]}h` : `, nas horas ${lista(ch)}`);
  }
  const partes = [];
  if (!dm.startsWith('*')) partes.push(cd.length > 1 ? `nos dias ${lista(cd)} do mês` : `no dia ${cd[0]} do mês`); else if (passo(dm)) partes.push(`a cada ${passo(dm)} dias, contando do dia 1`);
  if (ds !== '*') partes.push(cs.join() === '1,2,3,4,5' ? 'de segunda a sexta' : cs.join() === '0,6' ? 'no fim de semana' : `${/^[1-5]$/.test(cs[0]) ? 'toda' : 'todo'} ${lista(cs.map(x => DIAS[x]))}`);
  const dias = partes.length ? partes.join(' ou ') : 'todos os dias';
  return `${quando[0].toUpperCase()}${quando.slice(1)}, ${dias}${me === '*' ? '' : `, só em ${lista(cme.map(x => MESES[x - 1]))}`}.`;
}
/** Confere um crontab inteiro. Devolve { tarefas } ou { erro } no formato que o crontab escreve. */
export function lerCrontab(texto, arquivo = '/tmp/crontab.x7Kd2a/crontab') {
  const tarefas = [];
  for (const [i, l] of texto.split('\n').entries()) {
    const t = l.trim(); if (!t || t.startsWith('#') || /^[A-Z_]+\s*=/.test(t)) continue;
    const m = /^(@\w+|(?:\S+\s+){4}\S+)\s+(.+)$/.exec(t), c = m ? lerCron(m[1]) : { ingles: 'bad command' };
    if (!c.campos) return { erro: `"${arquivo}":${i + 1}: ${c.ingles || 'bad minute'}\nerrors in crontab file, can't install.` };
    tarefas.push({ expr: m[1], cron: c, cmd: m[2] });
  }
  return { tarefas };
}
export const DESAFIOS_CRON = [
  { pede: 'Backup todo dia às 2h30 da madrugada.', certo: '30 2 * * *', inicio: '* * * * *', dica: 'Primeiro o minuto, depois a hora.' },
  { pede: 'Conferir se o site responde, a cada 5 minutos.', certo: '*/5 * * * *', inicio: '5 * * * *', dica: 'O 5 sozinho quer dizer "no minuto 5", uma vez por hora. Para repetir, use a barra.' },
  { pede: 'Relatório de segunda a sexta, às 18h.', certo: '0 18 * * 1-5', inicio: '* 18 * * 1-5', dica: 'Com * no minuto, ele roda 60 vezes entre 18:00 e 18:59.' },
  { pede: 'Limpar arquivos temporários todo domingo, às 4h.', certo: '0 4 * * 0', inicio: '0 4 * * *', dica: 'Domingo é 0 ou 7.' },
  { pede: 'Fechar o mês: dia 1º, à meia-noite.', certo: '0 0 1 * *', inicio: '0 0 * * *', dica: 'O terceiro campo é o dia do mês.' },
  { pede: 'De hora em hora, das 8h às 18h, só em dia útil.', certo: '0 8-18 * * 1-5', inicio: '0 8,18 * * *', dica: 'Vírgula é lista: 8 e 18. Traço é faixa: de 8 até 18.' },
];
export const igual = (a, b) => { const x = lerCron(a), y = lerCron(b); return Boolean(x.campos && y.campos) && x.campos.every((s, i) => s.size === y.campos[i].size && [...s].every(v => y.campos[i].has(v))) && x.txt[2].startsWith('*') === y.txt[2].startsWith('*'); };
export { CAMPOS };
