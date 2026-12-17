// Página Apoie (issues do GitHub, compartilhar, Pix) e o glossário com busca.
import { TERMOS, CATEGORIAS } from './glossario.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const REPO = 'joaovitormarquesdev/bancada';
// Preencha com a chave Pix para mostrar o bloco de apoio financeiro. Vazio, o bloco fica escondido.
const PIX = '';

// sem acento e minúsculo, para a busca achar "potencia" em "potência"
export const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function montarGlossario() {
  const lista = $('#glo-lista'); if (!lista) return;
  const cats = $('.glo-cats'); let cat = '';
  cats.innerHTML = [['', 'Todos'], ...Object.entries(CATEGORIAS)].map(([k, n]) => `<button type="button" class="bt claro peq" data-cat="${k}" aria-pressed="${k === ''}">${n}</button>`).join('');
  const ordem = [...TERMOS].sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));
  const desenhar = () => {
    const q = normalizar($('#glo-q').value.trim());
    const vis = ordem.filter(([t, c, d]) => (!cat || c === cat) && (!q || normalizar(t + ' ' + d).includes(q)));
    let letra = '';
    lista.innerHTML = vis.map(([t, c, d, r]) => {
      const l = normalizar(t[0]).toUpperCase(), cab = l !== letra ? `<div class="glo-letra" aria-hidden="true">${(letra = l)}</div>` : '';
      return `${cab}<div class="glo-item"><dt>${esc(t)} <span class="glo-cat">${CATEGORIAS[c]}</span></dt><dd>${esc(d)}${r ? ` <a href="#${r}">Ver na aula</a>` : ''}</dd></div>`;
    }).join('');
    $('#glo-cont').textContent = vis.length ? `${vis.length} ${vis.length === 1 ? 'termo' : 'termos'}` : 'Nenhum termo encontrado. Tente outra palavra ou escolha "Todos".';
  };
  cats.addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    cat = b.dataset.cat;
    cats.querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    desenhar();
  });
  $('#glo-q').addEventListener('input', desenhar);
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
  const url = location.origin + location.pathname;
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
