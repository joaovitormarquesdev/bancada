// Desenha o roteiro de diagnóstico como fluxograma (SVG). Perguntas em losango, conclusões em caixa.
import { PASSOS, FINS, INICIO } from './diagnostico.js';

const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LX = 150, LY = 118;

function layout() {
  const pos = {}; let folha = 0; let fundo = 0;
  (function anda(id, prof) {
    fundo = Math.max(fundo, prof);
    const p = PASSOS[id];
    if (!p) { pos[id] = { x: folha++ * LX, y: prof * LY }; return; }
    anda(p.nao, prof + 1); anda(p.sim, prof + 1);
    pos[id] = { x: (pos[p.nao].x + pos[p.sim].x) / 2, y: prof * LY };
  })(INICIO, 0);
  return { pos, largura: folha * LX, altura: (fundo + 1) * LY };
}

function quebra(t, n = 18) {
  const palavras = t.split(' '), linhas = ['']; for (const w of palavras) { if ((linhas.at(-1) + ' ' + w).trim().length > n) linhas.push(w); else linhas[linhas.length - 1] = (linhas.at(-1) + ' ' + w).trim(); } return linhas;
}

export function desenharFluxo(host, aoEscolher) {
  const { pos, largura, altura } = layout();
  const m = 70;
  const ligacoes = [], nos = [];
  for (const [id, p] of Object.entries(PASSOS)) {
    for (const [r, rot] of [['nao', 'Não'], ['sim', 'Sim']]) {
      const a = pos[id], b = pos[p[r]];
      ligacoes.push(`<g data-lig="${id}-${p[r]}"><path d="M${a.x + m} ${a.y + m + 30} V${a.y + m + 58} H${b.x + m} V${b.y + m - 34}" fill="none" stroke="#23263a" stroke-width="1.4" marker-end="url(#seta)"/><text x="${(a.x + b.x) / 2 + m}" y="${a.y + m + 52}" text-anchor="middle" font-size="11" font-weight="700" fill="${r === 'sim' ? '#3f9b5a' : '#c8423a'}">${rot}</text></g>`);
    }
    const { x, y } = pos[id];
    const l = quebra(p.curto, 16);
    nos.push(`<g class="fx-no" data-no="${id}" tabindex="0" role="button" aria-label="${esc(p.pergunta)}" transform="translate(${x + m} ${y + m})"><path d="M0 -34 L64 0 L0 34 L-64 0 Z" fill="#fffdf8" stroke="#23263a" stroke-width="1.5"/>${l.map((t, i) => `<text y="${(i - (l.length - 1) / 2) * 12 + 4}" text-anchor="middle" font-size="10">${esc(t)}</text>`).join('')}${p.aula ? '<circle cx="54" cy="-26" r="6" fill="#5753c9"/>' : ''}</g>`);
  }
  for (const [id, f] of Object.entries(FINS)) {
    const { x, y } = pos[id]; const l = quebra(f.titulo, 18);
    const cor = { ok: '#bfe3c6', aviso: '#fbe7a6', perigo: '#f3c4bc' }[f.nivel];
    nos.push(`<g class="fx-no" data-no="${id}" tabindex="0" role="button" aria-label="${esc(f.titulo)}" transform="translate(${x + m} ${y + m})"><rect x="-64" y="-28" width="128" height="56" rx="14" fill="${cor}" stroke="#23263a" stroke-width="1.5"/>${l.map((t, i) => `<text y="${(i - (l.length - 1) / 2) * 12 + 4}" text-anchor="middle" font-size="10" font-weight="600">${esc(t)}</text>`).join('')}</g>`);
  }
  host.innerHTML = `<svg class="fx" viewBox="0 0 ${largura + 2 * m - LX + 140} ${altura + 2 * m - LY + 60}" width="${largura + 2 * m - LX + 140}" font-family="Geist, sans-serif" fill="#23263a">
    <defs><marker id="seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#23263a"/></marker></defs>
    ${ligacoes.join('')}${nos.join('')}</svg>`;
  const svg = host.firstElementChild;
  // arrastar com o mouse ou o dedo para mover o fluxograma; um arraste não conta como clique
  let arraste = null, arrastou = false;
  host.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    arraste = { x: e.clientX, y: e.clientY, sl: host.scrollLeft, st: host.scrollTop, id: e.pointerId }; arrastou = false;
  });
  host.addEventListener('pointermove', e => {
    if (!arraste) return;
    const dx = e.clientX - arraste.x, dy = e.clientY - arraste.y;
    if (!arrastou && Math.hypot(dx, dy) < 5) return;
    if (!arrastou) { arrastou = true; host.setPointerCapture(arraste.id); host.classList.add('arrastando'); }
    host.scrollLeft = arraste.sl - dx; host.scrollTop = arraste.st - dy;
  });
  const soltar = () => { arraste = null; host.classList.remove('arrastando'); };
  host.addEventListener('pointerup', soltar); host.addEventListener('pointercancel', soltar);
  const escolher = e => { if (arrastou) { arrastou = false; return; } const n = e.target.closest('[data-no]'); if (n) aoEscolher(n.dataset.no); };
  svg.addEventListener('click', escolher);
  svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolher(e); } });
  return {
    marcar(caminho, atual) {
      svg.querySelectorAll('.fx-no').forEach(n => { n.classList.toggle('no-caminho', caminho.includes(n.dataset.no)); n.classList.toggle('no-atual', n.dataset.no === atual); });
      svg.querySelectorAll('[data-lig]').forEach(l => { const [a, b] = l.dataset.lig.split('-'); const i = caminho.indexOf(a); l.classList.toggle('lig-caminho', i >= 0 && caminho[i + 1] === b); });
      const alvo = svg.querySelector(`[data-no="${atual}"]`);
      if (alvo) { const r = alvo.getBoundingClientRect(), h = host.getBoundingClientRect(); host.scrollBy({ left: r.left - h.left - h.width / 2 + r.width / 2, behavior: 'smooth' }); }
    },
  };
}
