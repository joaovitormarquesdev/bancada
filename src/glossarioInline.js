// Glossário dentro do texto, estilo Wikipedia:
// marca a primeira ocorrência de cada termo técnico em cada aula/seção e abre um cartão
// com ilustração, resumo e link para a aula quando você passa o mouse (ou toca no celular).
import { TERMOS, CATEGORIAS } from './glossario.js';
import { FIG, PECAS } from './ilustra.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PECAS_MAP = new Map(PECAS.map(p => [p.id, p]));

export function svgDoTermo(figKey) {
  if (!figKey) return '';
  const item = FIG[figKey] || PECAS_MAP.get(figKey);
  return item?.svg ? item.svg() : '';
}

// Monta a lista de expressões (aliases) ligadas ao índice de cada termo em TERMOS.
// Siglas curtas com maiúsculas (ex.: AP, IP, PoE, STP, UTP, RAM, SSD) exigem maiúsculas exatas
// para não disparar em palavras comuns.
const ALIAS_MAP = new Map(); // lower -> { idx, sensivel, exato }
const listaPadroes = [];

TERMOS.forEach((item, idx) => {
  const aliases = item[5] || [];
  for (const a of aliases) {
    if (!a) continue;
    const key = a.toLowerCase();
    if (ALIAS_MAP.has(key)) continue;
    const sensivel = /[A-Z]/.test(a) && a.length <= 5 && !/\s/.test(a);
    ALIAS_MAP.set(key, { idx, sensivel, exato: a });
    listaPadroes.push(a);
  }
});

listaPadroes.sort((a, b) => b.length - a.length);
const REGEX = listaPadroes.length
  ? new RegExp(`(?<![\\p{L}\\p{N}_-])(${listaPadroes.map(escRe).join('|')})(?![\\p{L}\\p{N}_-])`, 'giu')
  : null;

const IGNORAR = 'a,button,h1,h2,h3,h4,h5,h6,code,pre,kbd,summary,label,input,select,textarea,svg,script,style,.cmd,.term-wrap,.glo-item,.glo-pop,.volta,.onde,.rodape-aula,.indice,[data-sem-glo]';

// Anota nós de texto dentro de um elemento, marcando no máximo uma vez cada termo em `vistos`.
export function anotarElemento(raiz, vistos = new Set()) {
  if (!REGEX || !raiz) return;
  const walker = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || node.nodeValue.trim().length < 2) return NodeFilter.FILTER_REJECT;
      const p = node.parentElement;
      if (!p || p.closest(IGNORAR) || p.classList.contains('termo-glo')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const nos = [];
  let n;
  while ((n = walker.nextNode())) nos.push(n);

  for (const textoNode of nos) {
    const val = textoNode.nodeValue;
    REGEX.lastIndex = 0;
    let m;
    let ultimo = 0;
    let frag = null;

    while ((m = REGEX.exec(val)) !== null) {
      const achado = m[0];
      const info = ALIAS_MAP.get(achado.toLowerCase());
      if (!info) continue;
      if (info.sensivel && achado !== info.exato) continue;
      if (vistos.has(info.idx)) continue;

      vistos.add(info.idx);
      if (!frag) frag = document.createDocumentFragment();
      if (m.index > ultimo) frag.append(val.slice(ultimo, m.index));

      const bt = document.createElement('button');
      bt.type = 'button';
      bt.className = 'termo-glo';
      bt.dataset.gloIdx = String(info.idx);
      bt.textContent = achado;
      bt.setAttribute('aria-haspopup', 'dialog');
      bt.setAttribute('aria-expanded', 'false');
      frag.append(bt);

      ultimo = m.index + achado.length;
    }

    if (frag) {
      if (ultimo < val.length) frag.append(val.slice(ultimo));
      textoNode.replaceWith(frag);
    }
  }
}

let pop = null;
let ativo = null;
let timerAbrir = 0;
let timerFechar = 0;
let montado = false;

function garantirPop() {
  if (pop) return pop;
  pop = document.createElement('div');
  pop.className = 'glo-pop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', 'Definição do glossário');
  pop.hidden = true;
  document.body.append(pop);

  pop.addEventListener('mouseenter', () => clearTimeout(timerFechar));
  pop.addEventListener('mouseleave', () => agendarFechar());
  pop.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (a) {
      const buscar = a.dataset.gloBuscar;
      if (buscar) {
        window.dispatchEvent(new CustomEvent('bancada:glo-buscar', { detail: buscar }));
      }
      fechar();
    }
  });
  return pop;
}

function posicionar(alvo, card) {
  const r = alvo.getBoundingClientRect();
  const cw = card.offsetWidth || 330;
  const ch = card.offsetHeight || 180;
  const margem = 12;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let left = r.left + r.width / 2 - cw / 2;
  left = Math.max(margem, Math.min(vw - cw - margem, left));

  let top = r.top - ch - 10;
  let abaixo = false;
  if (top < 72) {
    top = r.bottom + 10;
    abaixo = true;
  }
  if (top + ch > vh - margem && !abaixo) {
    top = Math.max(margem, vh - ch - margem);
  }

  card.style.left = Math.round(left) + 'px';
  card.style.top = Math.round(top) + 'px';
  card.classList.toggle('abaixo', abaixo);
}

function abrir(bt) {
  clearTimeout(timerFechar);
  clearTimeout(timerAbrir);
  const idx = Number(bt.dataset.gloIdx);
  const item = TERMOS[idx];
  if (!item) return;
  const [termo, cat, def, rota, fig] = item;
  const card = garantirPop();

  if (ativo && ativo !== bt) ativo.setAttribute('aria-expanded', 'false');
  ativo = bt;
  bt.setAttribute('aria-expanded', 'true');

  const rotaAtual = bt.closest('[data-rota]')?.dataset.rota || '';
  const svg = svgDoTermo(fig);

  card.innerHTML =
    (svg ? `<div class="glo-pop-fig" aria-hidden="true">${svg}</div>` : '') +
    `<div class="glo-pop-corpo">
      <div class="glo-pop-topo"><strong>${esc(termo)}</strong><span class="glo-cat">${esc(CATEGORIAS[cat] || cat)}</span></div>
      <p>${esc(def)}</p>
      <div class="glo-pop-acoes">
        ${rota && rota !== rotaAtual
          ? `<a class="glo-pop-ir" href="#${esc(rota)}">Ver na aula →</a>`
          : rota && rota === rotaAtual
            ? '<span class="glo-pop-aqui">Explicado nesta aula</span>'
            : '<span></span>'}
        <a class="glo-pop-all" href="#glossario" data-glo-buscar="${esc(termo)}">Glossário</a>
      </div>
    </div>`;

  card.hidden = false;
  posicionar(bt, card);
}

export function fechar() {
  clearTimeout(timerAbrir);
  clearTimeout(timerFechar);
  if (ativo) {
    ativo.setAttribute('aria-expanded', 'false');
    ativo = null;
  }
  if (pop) pop.hidden = true;
}

function agendarFechar() {
  clearTimeout(timerAbrir);
  clearTimeout(timerFechar);
  timerFechar = setTimeout(fechar, 180);
}

// Percorre as aulas já no DOM e liga os eventos do cartão flutuante.
export function anotarAulas(escopo = document) {
  const artigos = escopo.querySelectorAll('article[data-rota]');
  artigos.forEach(art => {
    const partes = art.querySelectorAll('.parte-sec');
    if (partes.length) {
      // Na página corrida, anota o lead/topo e depois cada seção com seu próprio conjunto de vistos
      const topo = art.querySelector(':scope > .txt');
      if (topo) anotarElemento(topo, new Set());
      partes.forEach(sec => anotarElemento(sec, new Set()));
    } else {
      anotarElemento(art, new Set());
    }
  });
}

export function montarGlossarioInline() {
  anotarAulas(document);
  if (montado) return;
  montado = true;

  const hoverSuportado = () => matchMedia('(hover: hover)').matches;

  document.addEventListener('mouseover', e => {
    if (!hoverSuportado()) return;
    const bt = e.target.closest('.termo-glo');
    if (!bt) return;
    clearTimeout(timerFechar);
    clearTimeout(timerAbrir);
    timerAbrir = setTimeout(() => abrir(bt), 120);
  });

  document.addEventListener('mouseout', e => {
    if (!hoverSuportado()) return;
    const bt = e.target.closest('.termo-glo');
    if (!bt) return;
    if (e.relatedTarget && (e.relatedTarget.closest('.glo-pop') || e.relatedTarget === bt)) return;
    agendarFechar();
  });

  document.addEventListener('click', e => {
    const bt = e.target.closest('.termo-glo');
    if (bt) {
      e.preventDefault();
      if (ativo === bt && pop && !pop.hidden) fechar();
      else abrir(bt);
      return;
    }
    if (pop && !pop.hidden && !e.target.closest('.glo-pop')) fechar();
  });

  document.addEventListener('focusin', e => {
    const bt = e.target.closest('.termo-glo');
    if (bt && bt.matches(':focus-visible')) abrir(bt);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && pop && !pop.hidden) {
      const foco = ativo;
      fechar();
      foco?.focus();
    }
  });

  window.addEventListener('hashchange', fechar);
  window.addEventListener('resize', () => { if (ativo && pop && !pop.hidden) posicionar(ativo, pop); });
  window.addEventListener('scroll', () => { if (ativo && pop && !pop.hidden) posicionar(ativo, pop); }, { passive: true });
}
