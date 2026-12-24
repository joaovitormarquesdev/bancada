// Página Apoie (issues do GitHub, compartilhar, Pix) e o glossário com busca, categorias e ilustrações.
import { TERMOS, CATEGORIAS } from './glossario.js';
import { FIG, PECAS } from './ilustra.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const REPO = 'joaovitormarquesdev/bancada';
// Preencha com a chave Pix para mostrar o bloco de apoio financeiro. Vazio, o bloco fica escondido.
const PIX = '';
const PECAS_MAP = new Map(PECAS.map(p => [p.id, p]));

// sem acento e minúsculo, para a busca achar "potencia" em "potência"
export const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function svgDe(figKey) {
  if (!figKey) return '';
  const item = FIG[figKey] || PECAS_MAP.get(figKey);
  return item?.svg ? item.svg() : '';
}

const semPonto = t => t.replace(/^[^\p{L}\p{N}]+/u, ''); // ".gitignore" fica na letra G

export function montarGlossario() {
  const host = $('#glo-app'); if (!host) return;
  const campo = $('#glo-q'), assunto = $('#glo-cat'), lista = $('#glo-lista'), ficha = $('#glo-ficha');
  const ordem = TERMOS.map((t, i) => [t, i]).sort((a, b) => semPonto(a[0][0]).localeCompare(semPonto(b[0][0]), 'pt-BR'));
  const tituloDe = r => document.querySelector(`[data-rota="${r}"] h1`)?.textContent.trim() || '';
  const estreito = matchMedia('(max-width: 820px)');
  let atual = -1;

  const conta = c => TERMOS.filter(t => t[1] === c).length;
  assunto.innerHTML = `<option value="">Todos os assuntos (${TERMOS.length})</option>` + Object.entries(CATEGORIAS).map(([k, n]) => `<option value="${k}">${n} (${conta(k)})</option>`).join('');

  const abrir = (i, foco) => {
    const antes = atual;
    atual = estreito.matches && antes === i ? -1 : i;
    lista.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-expanded', String(+b.dataset.t === atual)));
    const bt = lista.querySelector(`[data-t="${atual}"]`);
    if (atual < 0) { ficha.hidden = true; return; }
    const [t, c, d, r, fig] = TERMOS[atual], svg = svgDe(fig);
    const outras = [...new Set([...document.querySelectorAll(`.termo-glo[data-glo-idx="${atual}"]`)].map(e => e.closest('[data-rota]')?.dataset.rota))].filter(x => x && x !== r && tituloDe(x));
    const perto = ordem.filter(([x, k]) => k !== atual && x[1] === c).sort((a, b) => (b[0][3] === r) - (a[0][3] === r)).slice(0, 6);
    ficha.hidden = false;
    ficha.innerHTML = `<p class="gx-cat">${esc(CATEGORIAS[c])}</p><h2>${esc(t)}</h2><p class="gx-def">${esc(d)}</p>
      ${r ? `<a class="bt peq" href="#${esc(r)}">Abrir a aula: ${esc(tituloDe(r))}</a>` : ''}
      ${svg ? `<figure class="glo-fig">${svg}</figure>` : ''}
      ${outras.length ? `<h3>Também aparece em</h3><ul>${outras.slice(0, 5).map(x => `<li><a href="#${esc(x)}">${esc(tituloDe(x))}</a></li>`).join('')}</ul>` : ''}
      <h3>Do mesmo assunto</h3><div class="gx-perto">${perto.map(([x, k]) => `<button type="button" data-ir="${k}">${esc(x[0])}</button>`).join('')}</div>`;
    // no celular a explicação abre logo abaixo do termo tocado; no computador, ao lado
    if (estreito.matches && bt) bt.after(ficha); else host.append(ficha);
    ficha.scrollTop = 0;
    if (foco) bt?.scrollIntoView({ block: 'nearest' });
  };

  const desenhar = () => {
    const q = normalizar(campo.value.trim()), cat = assunto.value;
    const nota = ([t, , d, , , al]) => { const n = normalizar(t); return n.startsWith(q) || (al || []).some(a => normalizar(a) === q) ? 0 : n.includes(q) || (al || []).some(a => normalizar(a).includes(q)) ? 1 : normalizar(d).includes(q) ? 2 : 9; };
    let vis = ordem.filter(([t]) => (!cat || t[1] === cat) && (!q || nota(t) < 9));
    if (q) vis = vis.map(x => [x, nota(x[0])]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
    host.append(ficha);
    let letra = '';
    lista.innerHTML = vis.map(([t, i]) => { const l = normalizar(semPonto(t[0]))[0].toUpperCase(), cab = !q && l !== letra ? `<p class="gx-letra">${(letra = l)}</p>` : ''; return `${cab}<button type="button" data-t="${i}" aria-expanded="false">${esc(t[0])}</button>`; }).join('');
    lista.scrollTop = 0;
    $('#glo-cont').textContent = vis.length ? `${vis.length} ${vis.length === 1 ? 'termo' : 'termos'}` : 'Nenhum termo encontrado. Tente outra palavra ou outro assunto.';
    atual = -1;
    if (vis.length && !estreito.matches) abrir(vis[0][1]); else ficha.hidden = true;
  };
  const irPara = i => { if (!lista.querySelector(`[data-t="${i}"]`)) { campo.value = ''; assunto.value = ''; desenhar(); } atual = -1; abrir(i, true); };

  campo.addEventListener('input', desenhar);
  assunto.addEventListener('change', desenhar);
  estreito.addEventListener('change', desenhar);
  host.addEventListener('click', e => {
    const b = e.target.closest('[data-t]'), v = e.target.closest('[data-ir]');
    if (b) abrir(+b.dataset.t); else if (v) irPara(+v.dataset.ir);
  });
  lista.addEventListener('keydown', e => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const l = [...lista.querySelectorAll('[data-t]')], n = l[l.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1)];
    if (!n) return; e.preventDefault(); n.focus(); if (!estreito.matches) abrir(+n.dataset.t);
  });
  window.addEventListener('bancada:glo-buscar', e => { const i = TERMOS.findIndex(t => t[0] === e.detail); if (i >= 0) irPara(i); });
  desenhar();
}

let issuesCarregadas = false;
export async function carregarIssues() {
  const host = $('#issues'); if (!host || issuesCarregadas) return;
  issuesCarregadas = true;
  const link = `<a href="https://github.com/${REPO}/issues" target="_blank" rel="noopener">ver as issues no GitHub</a>`;
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/issues?state=open&per_page=20`, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error(String(r.status));
    // a API devolve pull requests junto: ficam de fora
    const lista = (await r.json()).filter(i => !i.pull_request);
    host.innerHTML = lista.length
      ? `<ul class="issues-lista">${lista.map(i => `<li><a href="${esc(i.html_url)}" target="_blank" rel="noopener"><span class="n">#${i.number}</span>${esc(i.title)}</a>${i.labels.map(l => `<span class="etq-issue">${esc(l.name)}</span>`).join('')}</li>`).join('')}</ul>`
      : `<p class="issues-msg">Nenhuma issue aberta agora. A primeira pode ser a sua.</p>`;
  } catch {
    issuesCarregadas = false;
    host.innerHTML = `<p class="issues-msg">Não deu para carregar a lista agora. Você pode ${link}.</p>`;
  }
}

export function montarApoie() {
  const bt = $('#compartilhar'); if (!bt) return;
  const url = location.origin + '/';
  bt.addEventListener('click', async () => {
    const ok = $('#compartilhar-ok');
    try {
      if (navigator.share) { await navigator.share({ title: 'Bancada', text: 'Introdução à TI prática para o dia a dia', url }); return; }
      await navigator.clipboard.writeText(url);
      ok.textContent = 'Link copiado.';
    } catch (e) {
      if (e?.name !== 'AbortError') ok.textContent = `Copie o link: ${url}`;
    }
  });
  if (PIX) {
    $('#apoio-financeiro').hidden = false;
    $('#pix-chave').textContent = PIX;
    $('#pix-copiar').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(PIX); $('#pix-copiar').textContent = 'Copiada'; } catch { /* a chave continua visível para copiar à mão */ }
    });
  }
}
