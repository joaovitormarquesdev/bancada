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

export function montarGlossario() {
  const lista = $('#glo-lista'); if (!lista) return;
  const cats = $('.glo-cats'); let cat = '';
  const campo = $('#glo-q');
  cats.innerHTML = [['', 'Todos'], ...Object.entries(CATEGORIAS)].map(([k, n]) =>
    `<button type="button" class="bt claro peq" data-cat="${k}" aria-pressed="${k === ''}">${n}</button>`).join('');

  const ordem = [...TERMOS].sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));

  // barra A–Z para pular direto para uma letra
  let letrasBar = $('#glo-letras');
  if (!letrasBar) {
    letrasBar = document.createElement('nav');
    letrasBar.id = 'glo-letras';
    letrasBar.className = 'glo-letras';
    letrasBar.setAttribute('aria-label', 'Ir para a letra');
    $('#glo-cont')?.after(letrasBar);
  }

  const desenhar = () => {
    const q = normalizar(campo.value.trim());
    const vis = ordem.filter(([t, c, d, , , aliases]) => {
      if (cat && c !== cat) return false;
      if (!q) return true;
      const texto = t + ' ' + d + ' ' + (aliases ? aliases.join(' ') : '');
      return normalizar(texto).includes(q);
    });

    const letrasDisp = [...new Set(vis.map(([t]) => normalizar(t[0]).toUpperCase()))];
    letrasBar.innerHTML = letrasDisp.map(l => `<button type="button" data-letra="${l}">${l}</button>`).join('');
    letrasBar.hidden = letrasDisp.length < 2;

    let letra = '';
    lista.innerHTML = vis.map(([t, c, d, r, fig]) => {
      const l = normalizar(t[0]).toUpperCase();
      const cab = l !== letra ? `<div class="glo-letra" id="glo-L-${l}" role="presentation">${(letra = l)}</div>` : '';
      const svg = svgDe(fig);
      // o título vem da própria aula, que já está na página
      const aula = r ? document.querySelector(`[data-rota="${r}"] h1`)?.textContent.trim() : '';
      return `${cab}<div class="glo-item${svg ? ' com-fig' : ''}">${svg ? `<button type="button" class="glo-fig" aria-expanded="false" aria-label="Ampliar a figura de ${esc(t)}">${svg}</button>` : ''}<dt>${esc(t)} <span class="glo-cat">${esc(CATEGORIAS[c])}</span></dt><dd>${esc(d)}${r ? `<a class="glo-aula" href="#${esc(r)}">${aula ? 'Na aula: ' + esc(aula) : 'Ver na aula'} →</a>` : ''}</dd></div>`;
    }).join('');
    $('#glo-cont').textContent = vis.length
      ? `${vis.length} ${vis.length === 1 ? 'termo' : 'termos'}${q || cat ? (vis.length === 1 ? ' encontrado' : ' encontrados') : ''}`
      : 'Nenhum termo encontrado. Tente outra palavra ou escolha "Todos".';
  };

  cats.addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    cat = b.dataset.cat;
    cats.querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    desenhar();
  });
  letrasBar.addEventListener('click', e => {
    const b = e.target.closest('[data-letra]'); if (!b) return;
    document.getElementById('glo-L-' + b.dataset.letra)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  campo.addEventListener('input', desenhar);
  // clicar na figura abre o cartão na largura toda, com a figura grande e legível
  lista.addEventListener('click', e => {
    const b = e.target.closest('.glo-fig'); if (!b) return;
    const aberto = b.closest('.glo-item').classList.toggle('aberto');
    b.setAttribute('aria-expanded', String(aberto));
    b.setAttribute('aria-label', (aberto ? 'Reduzir' : 'Ampliar') + b.getAttribute('aria-label').replace(/^(Ampliar|Reduzir)/, ''));
  });

  // permite abrir o glossário já filtrado a partir do cartão flutuante no texto
  window.addEventListener('bancada:glo-buscar', e => {
    cat = '';
    cats.querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.cat === '')));
    campo.value = e.detail || '';
    desenhar();
  });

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
