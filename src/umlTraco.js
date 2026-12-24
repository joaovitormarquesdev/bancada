// Símbolos da UML em SVG: usados pelo modelador e pelas figuras das aulas.
import { LINHAS } from './umlRegras.js';

export const W = 800, H = 470;
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const INK = '#23263a', COR = { ok: '#2f7d4a', erro: '#c8423a', falta: '#b87a00', espera: '#5d6070', '': INK };
const TRACO = { include: 1, extend: 1, realiza: 1, retorno: 1, dep: 1 };
export const altura = n => (n.interface || n.abstrata ? 40 : 28) + (n.attrs.length ? n.attrs.length * 18 + 10 : 8) + (n.mets.length ? n.mets.length * 18 + 10 : 0);
export const caixa = n => ({ ator: [60, 86], uso: [168, 54], classe: [172, n.attrs ? altura(n) : 60], estado: [124, 44], ini: [22, 22], fim: [26, 26], acao: [130, 44], dec: [84, 58], barra: [10, 104], comp: [156, 62], vida: [136, 38], nota: [n.w, n.h] }[n.t]);

// ---------- desenho ----------
export function forma(n) {
  const [w, h] = caixa(n), x = -w / 2, y = -h / 2, r = (rx, f = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`, tx = (s, ty = 5, c = '') => `<text y="${ty}" text-anchor="middle" class="${c}">${esc(s)}</text>`;
  switch (n.t) {
    case 'ator': return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent" stroke="none"/><circle cy="-29" r="11" fill="#fdf0c2"/><path d="M0-18V8M-17-8H17M0 8L-13 28M0 8L13 28" fill="none"/>${tx(n.nome, 46, 'b')}`;
    case 'uso': return `<ellipse rx="${w / 2}" ry="${h / 2}" fill="#eef0fd"/>${tx(n.nome)}`;
    case 'classe': { const c = n.interface || n.abstrata ? 40 : 28; let o = r(3) + `<path d="M${x} ${y + c}H${-x}" /><rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${c - 2}" fill="${n.interface ? '#e4f2ea' : '#fdf0c2'}" stroke="none"/>` + (c === 40 ? tx(n.interface ? '«interface»' : '«abstract»', y + 15, 'p') : '') + tx(n.nome, y + c - 9, 'b'); let yy = y + c + 18; n.attrs.forEach(a => { o += `<text x="${x + 10}" y="${yy}" class="a">- ${esc(a)}</text>`; yy += 18; }); if (n.mets.length) { if (n.attrs.length) { o += `<path d="M${x} ${yy - 10}H${-x}"/>`; yy += 8; } n.mets.forEach(a => { o += `<text x="${x + 10}" y="${yy}" class="a">+ ${esc(a)}</text>`; yy += 18; }); } return o; }
    case 'estado': return r(16, '#eef0fd') + tx(n.nome);
    case 'acao': return r(22, '#eef0fd') + tx(n.nome);
    case 'ini': return `<circle r="11" fill="${INK}"/>`;
    case 'fim': return `<circle r="13" fill="#fff"/><circle r="7" fill="${INK}"/>`;
    case 'dec': return `<path d="M0 ${y}L${-x} 0L0 ${-y}L${x} 0Z" fill="#fdf0c2"/>${tx(n.nome)}`;
    case 'barra': return `<rect x="-22" y="${y}" width="44" height="${h}" fill="transparent" stroke="none"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${INK}"/>`;
    case 'comp': return `<path d="M${x} ${y}l8-8H${-x + 8}V${-y - 8}L${-x} ${-y}M${-x} ${y}l8-8" fill="#dfe3f7"/>` + r(2) + tx(n.nome, -3, 'b') + tx(n.sub, 16, 'p');
    case 'nota': return `<path d="M${x} ${y}H${-x - 14}L${-x} ${y + 14}V${-y}H${x}ZM${-x - 14} ${y}V${y + 14}H${-x}" fill="#fdf0c2" stroke-width="1.3"/>` + n.nome.split('|').map((s, i) => `<text x="${x + 12}" y="${y + 23 + i * 19}">${esc(s)}</text>`).join('');
    case 'vida': return `<path d="M0 ${-y}V${n.pe ?? H - 60}" stroke-dasharray="6 5" stroke="#8d90a0"/>` + r(3, '#eef0fd') + tx(n.nome, 5, 'b');
  }
}
// ponto onde a linha encosta na borda da forma
function borda(n, px, py) {
  const [w, h] = caixa(n), dx = px - n.x, dy = py - n.y, a = w / 2, b = h / 2; if (!dx && !dy) return [n.x, n.y];
  if (n.t === 'barra') { const y = Math.max(-b + 8, Math.min(b - 8, dy)); return [n.x + Math.sign(dx) * a, n.y + y]; }
  const k = n.t === 'uso' || n.t === 'ini' || n.t === 'fim' ? 1 / Math.hypot(dx / a, dy / b) : n.t === 'dec' ? 1 / (Math.abs(dx) / a + Math.abs(dy) / b) : 1 / Math.max(Math.abs(dx) / a, Math.abs(dy) / b);
  if (n.t === 'comp') { const X = dx * k, Y = dy * k; return [n.x + X + (X > a - 1 ? 8 : 0), n.y + Y - (Y < 1 - b ? 8 : 0)]; }
  return [n.x + dx * k, n.y + dy * k];
}
export const pontas = (l, i, m, N) => { const A = N(l.a), B = N(l.b); if (m.tipo === 'seq') { const y = 104 + i * 54; return [A.x, y, B.x, y]; } let p = borda(A, B.x, B.y), q = borda(B, p[0], p[1]); if (A.t === 'barra' || B.t === 'barra') p = borda(A, B.x, A.t === 'barra' ? B.y : B.y); return [...p, ...q]; };
function ponta(t, x, y, ang, cor) {
  const g = d => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})" stroke="${cor}">${d}</g>`;
  if (t === 'heranca' || t === 'realiza') return g('<path d="M0 0L-17-9V9Z" fill="#fff"/>'); if (t === 'sinc') return g(`<path d="M0 0L-13-6V6Z" fill="${cor}"/>`);
  return ['include', 'extend', 'assinc', 'retorno', 'trans', 'fluxo', 'dep'].includes(t) ? g('<path d="M-12-6L0 0L-12 6" fill="none"/>') : '';
}
export function linha(l, i, m, N, st, sel) {
  const [x1, y1, x2, y2] = pontas(l, i, m, N), ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, cor = COR[st ?? ''], L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
  let o = `<path d="M${x1} ${y1}L${x2} ${y2}" class="alvo"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${cor}" fill="none" ${TRACO[l.t] ? 'stroke-dasharray="8 5"' : ''}/>` + ponta(l.t, x2, y2, ang, cor);
  if (l.t === 'comp' || l.t === 'agreg') o += `<g transform="translate(${x1.toFixed(1)} ${y1.toFixed(1)}) rotate(${ang.toFixed(1)})"><path d="M0 0L12-7L24 0L12 7Z" fill="${l.t === 'comp' ? cor : '#fff'}" stroke="${cor}"/></g>`;
  const nome = l.t === 'include' || l.t === 'extend' ? `«${l.t}»` : l.nome ?? '', tag = (x, y, s, c = '') => { const w = s.length * 7.4 + 12; return `<g class="tag ${c}"><rect x="${(x - w / 2).toFixed(1)}" y="${(y - 11).toFixed(1)}" width="${w.toFixed(1)}" height="21" rx="4"/><text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle">${esc(s)}</text></g>`; };
  if (nome) o += m.tipo === 'seq' ? tag((x1 + x2) / 2, y1 - 14, nome) : tag((x1 + x2) / 2, (y1 + y2) / 2, nome);
  const px = -uy * 15, py = ux * 15, perto = L < 110 ? 1 : 0, em = (k, s) => (s ? tag(k === 1 ? x1 + ux * (perto ? 34 : 42) + px : x2 - ux * (perto ? 16 : 26) + (perto ? -px * 1.6 : px), k === 1 ? y1 + uy * (perto ? 34 : 42) + py : y2 - uy * (perto ? 16 : 26) + (perto ? -py * 1.6 : py), s, 'q') : ''); o += em(1, l.ma) + em(2, l.mb);
  if (st === 'erro' || st === 'falta') { const bx = m.tipo === 'seq' ? x1 + ux * 20 : (x1 + x2) / 2, by = m.tipo === 'seq' ? y1 : (y1 + y2) / 2 + (nome ? 22 : 0); o += `<circle cx="${bx}" cy="${by}" r="10" fill="${cor}" stroke="#fff"/><text x="${bx}" y="${by + 5}" text-anchor="middle" fill="#fff" class="b">${st === 'falta' ? '?' : '!'}</text>`; }
  return `<g class="um-l ${sel ? 'sel' : ''}" data-l="${i}" tabindex="0" role="button" aria-label="${esc(`${LINHAS[l.t][0]} de ${N(l.a).nome || l.a} para ${N(l.b).nome || l.b}`)}">${o}</g>`;
}
export const icone = t => { const l = { a: 'a', b: 'b', t }; return `<svg viewBox="0 0 54 22" aria-hidden="true"><path d="M${t === 'comp' || t === 'agreg' ? 26 : 3} 11H51" stroke="currentColor" stroke-width="2" ${TRACO[l.t] ? 'stroke-dasharray="6 4"' : ''}/><g stroke-width="2">${ponta(t, 51, 11, 0, 'currentColor')}${t === 'comp' || t === 'agreg' ? `<path d="M3 11L14 4L25 11L14 18Z" fill="${t === 'comp' ? 'currentColor' : '#fff'}" stroke="currentColor"/>` : ''}</g></svg>`; };

// diagrama parado, para as aulas
export function diagrama({ tipo, nos, linhas = [], fronteira, h = 400, antes = '', depois = '' }) {
  const N = id => nos.find(n => n.id === id), m = { tipo }, seq = tipo === 'seq', fr = fronteira ? `<rect x="${fronteira[0]}" y="${fronteira[1]}" width="${fronteira[2]}" height="${fronteira[3]}" rx="4" class="front"/><text x="${fronteira[0] + 12}" y="${fronteira[1] + 22}" class="b">${esc(fronteira[4])}</text>` : '';
  const ns = nos.map(n => `<g class="um-n" transform="translate(${n.x} ${n.y})">${forma({ attrs: [], mets: [], ...n })}</g>`).join(''), ls = linhas.map(([a, b, t, nome, ma, mb], i) => linha({ a, b, t, nome, ma, mb }, i, m, N, '').replace(/ data-l="\d+" tabindex="0" role="button" aria-label="[^"]*"/, '')).join('');
  return `<svg viewBox="0 0 ${W} ${h}" class="uml" aria-hidden="true" focusable="false">${antes}${fr}${seq ? ns + ls : ls + ns}${depois}</svg>`;
}
