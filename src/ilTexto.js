// Aumenta a letra das figuras até onde a caixa e os textos vizinhos permitem.
// Calcula pelos atributos do desenho, sem depender de a aula estar aberta.
const BASE = { mini: [7.5, 600], chip: [7, 600], m: [10, 500], cmd: [11, 500], nota: [11.5, 500] };
const ALVO = 12.5, FONTE = '"Bricolage Grotesque", system-ui, sans-serif';
let regua;
const largura = (s, tam, peso, fam) => { regua ??= document.createElement('canvas').getContext('2d'); regua.font = `${peso} 100px ${fam}`; return regua.measureText(s).width * tam / 100; };
const num = (e, a) => parseFloat(e.getAttribute(a)) || 0;

export function ajustarTexto(svg) {
  // a figura já tem moldura: a do próprio desenho sobra
  const v = svg.viewBox.baseVal, m = svg.firstElementChild; if (m?.tagName === 'rect' && num(m, 'width') > v.width * 0.96 && num(m, 'height') > v.height * 0.9) { m.setAttribute('stroke', 'none'); m.setAttribute('fill', 'none'); }
  const fam = getComputedStyle(document.body).fontFamily || FONTE;
  const caixas = [...svg.querySelectorAll('rect')].map(e => ({ pai: e.parentNode, x: num(e, 'x'), y: num(e, 'y'), w: num(e, 'width'), h: num(e, 'height') })).filter(b => b.w > 24 && b.h > 11);
  const textos = [...svg.querySelectorAll('text')].filter(e => e.textContent.trim() && !e.getAttribute('transform') && !e.querySelector('tspan')).map(e => {
    const cls = ['mini', 'chip', 'nota', 'cmd', 'm'].find(k => e.classList.contains(k)), grande = e.classList.contains('g'), [tam, peso] = (!grande && BASE[cls]) || [13, 700], s = e.textContent.trim();
    const x = num(e, 'x'), y = num(e, 'y'), anc = e.getAttribute('text-anchor') || 'start', w = largura(s, tam, peso, fam) * (cls && !grande && cls !== 'nota' ? 1.12 : 1);
    return { e, pai: e.parentNode, cls: grande || e.getAttribute('font-size') || e.style.fontSize || cls === 'cmd' ? null : cls, tam, peso, s, x, y, anc, x0: anc === 'middle' ? x - w / 2 : anc === 'end' ? x - w : x, w };
  });
  const grupos = new Map();
  for (const t of textos) {
    if (!t.cls) continue;
    const cy = t.y - t.tam * 0.35, cx = t.x0 + t.w / 2;
    const cx0 = caixas.filter(b => b.pai === t.pai && cx > b.x && cx < b.x + b.w && cy > b.y && cy < b.y + b.h).sort((a, b) => a.w * a.h - b.w * b.h)[0];
    const vb = svg.viewBox.baseVal, cx1 = cx0 ?? { x: 0, y: 0, w: vb.width, h: vb.height };
    let esq = cx1.x + 5, dir = cx1.x + cx1.w - 5, cima = Math.min((t.y - cx1.y - 2) / 0.8, 99), baixo = (cx1.y + cx1.h - t.y - 1) / 0.24;
    for (const o of textos) {
      if (o === t || o.pai !== t.pai) continue; const dy = Math.abs(o.y - t.y);
      if (dy < 7) { if (o.x0 >= t.x0 + t.w - 2) dir = Math.min(dir, (t.x0 + t.w + o.x0) / 2 + (o.anc === 'start' ? (o.x0 - t.x0 - t.w) / 2 - 4 : 0)); else if (o.x0 + o.w <= t.x0 + 2) esq = Math.max(esq, (o.x0 + o.w + t.x0) / 2); }
      else if (dy < 26 && o.x0 < t.x0 + t.w + 4 && o.x0 + o.w > t.x0 - 4) cima = Math.min(cima, dy * 0.92);
    }
    // caixas vizinhas também seguram o texto que está solto no fundo
    for (const b of caixas) if (b !== cx0 && b.pai === t.pai && b.y < t.y && b.y + b.h > t.y - t.tam && b.w < cx1.w) { if (b.x >= t.x0 + t.w - 1) dir = Math.min(dir, b.x - 3); else if (b.x + b.w <= t.x0 + 1) esq = Math.max(esq, b.x + b.w + 3); }
    const cabe = t.anc === 'middle' ? 2 * Math.min(t.x - esq, dir - t.x) : t.anc === 'end' ? t.x - esq : dir - t.x;
    t.max = Math.min(ALVO, cima, baixo, cabe / largura(t.s, 1, t.peso, fam));
    const k = cx0 ? `${cx0.x},${cx0.y},${t.cls}` : `solto,${t.cls},${Math.round(t.y / 40)}`; grupos.set(k, [...(grupos.get(k) ?? []), t]);
  }
  for (const g of grupos.values()) {
    const menor = Math.min(...g.map(t => t.max));
    for (const t of g) { const novo = Math.min(t.max, Math.max(menor, 11)); if (novo <= t.tam + 0.2) continue; t.e.style.fontFamily = 'var(--texto)'; t.e.style.fontSize = `${novo.toFixed(1)}px`; t.e.setAttribute('y', (t.y + (novo - t.tam) * 0.3).toFixed(1)); }
  }
}
