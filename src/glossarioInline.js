// Glossário dentro do texto, estilo Wikipedia:
// marca a primeira ocorrência de cada termo técnico em cada aula/seção e abre um cartão
// com ilustração, resumo e link para a aula quando você passa o mouse (ou toca no celular).
import { TERMOS, CATEGORIAS } from './glossario.js';
import { FIG, PECAS } from './ilustra.js';
import { MODULOS, SECAO_MOD } from './catalogo.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PECAS_MAP = new Map(PECAS.map(p => [p.id, p]));

export function svgDoTermo(figKey) {
  if (!figKey) return '';
  const item = FIG[figKey] || PECAS_MAP.get(figKey);
  return item?.svg ? item.svg() : '';
}

// Monta a lista de expressões (aliases) ligadas ao índice de cada termo em TERMOS.
// Sigla ou comando todo em maiúsculas (AP, IP, SELECT, COMMIT) só vale escrito assim,
// para não disparar em palavras comuns: COMMIT é do SQL, commit é do Git.
const EXATOS = new Map(), LIVRES = new Map(); // texto -> índice
const listaPadroes = [];
// palavras que também existem fora do assunto: só são marcadas nas aulas da trilha do termo
const SO_NA_TRILHA = new Set(['imagem', 'imagens', 'volume', 'volumes', 'latest', 'atributo', 'atributos', 'método', 'métodos', 'instância', 'instâncias', 'construtor', 'visibilidade', 'private', 'public', 'protected', 'static', 'super', 'acoplado', 'acoplada', 'ator', 'atores', 'raia', 'raias', 'include', 'extend', 'implantação', 'conflito', 'conflitos', 'clone', 'push', 'pull', 'fork', 'forks', 'revert', 'diff', 'issue', 'issues', 'normalizar', 'normalização', 'root', 'distribuição', 'distribuições', 'soquete', 'clonar', 'timeout', 'token', 'tokens', 'segundo fator', 'herança', 'interface', 'interfaces', 'classe', 'classes', 'objeto', 'objetos', 'composição', 'agregação', 'transação', 'transações', 'índice', 'índices']);
const TRILHA_DE = new Map(Object.entries(MODULOS).flatMap(([m, l]) => l.map(([r]) => [r, SECAO_MOD[m]?.[0]])));

TERMOS.forEach((item, idx) => {
  for (const a of item[5] || []) {
    const caixa = /[A-Z]/.test(a) && !/\s/.test(a) && (a.length <= 5 || a === a.toUpperCase());
    const mapa = caixa ? EXATOS : LIVRES, k = caixa ? a : a.toLowerCase();
    if (mapa.has(k)) continue;
    mapa.set(k, idx);
    listaPadroes.push(a);
  }
});
export function termoDe(achado, rota) {
  const i = EXATOS.get(achado) ?? LIVRES.get(achado.toLowerCase());
  if (i === undefined) return -1;
  return SO_NA_TRILHA.has(achado.toLowerCase()) && TRILHA_DE.get(rota) !== TRILHA_DE.get(TERMOS[i][3]) ? -1 : i;
}

listaPadroes.sort((a, b) => b.length - a.length);
export const REGEX = listaPadroes.length
  ? new RegExp(`(?<![\\p{L}\\p{N}_-])(${listaPadroes.map(escRe).join('|')})(?![\\p{L}\\p{N}_-])`, 'giu')
  : null;

const IGNORAR = 'a,button,h1,h2,h3,h4,h5,h6,code,pre,kbd,summary,label,input,select,textarea,svg,script,style,.cmd,.term-wrap,.glo-pop,figure.il,.volta,.onde,.rodape-aula,.indice,[data-sem-glo]';

// Anota nós de texto dentro de um elemento, marcando no máximo uma vez cada termo em `vistos`.
export function anotarElemento(raiz, vistos = new Set()) {
  if (!REGEX || !raiz) return;
  const rota = raiz.closest('[data-rota]')?.dataset.rota;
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
      const idx = termoDe(achado, rota);
      if (idx < 0 || vistos.has(idx)) continue;

      vistos.add(idx);
      if (!frag) frag = document.createDocumentFragment();
      if (m.index > ultimo) frag.append(val.slice(ultimo, m.index));

      // span, e não button: assim o termo quebra de linha e a pontuação fica grudada nele
      const bt = document.createElement('span');
      bt.tabIndex = 0;
      bt.setAttribute('role', 'button');
      bt.className = 'termo-glo';
      bt.dataset.gloIdx = String(idx);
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
  const r = alvo.getClientRects()[0] || alvo.getBoundingClientRect();
  const margem = 12, topo = (document.querySelector('header')?.getBoundingClientRect().bottom || 60) + 8;
  const acima = r.top - 10 - Math.max(margem, topo), embaixo = innerHeight - r.bottom - 10 - margem;
  // fica do lado em que cabe; se não cabe em nenhum, a figura sai e o texto continua inteiro
  card.classList.remove('sem-fig');
  if (card.offsetHeight > Math.max(acima, embaixo)) card.classList.add('sem-fig');
  const cw = card.offsetWidth, ch = card.offsetHeight;
  const abaixo = ch > acima && embaixo > acima;
  const left = Math.max(margem, Math.min(innerWidth - cw - margem, r.left + r.width / 2 - cw / 2));
  const top = abaixo ? r.bottom + 10 : r.top - ch - 10;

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
          ? `<a class="glo-pop-ir" href="#${esc(rota)}">Abrir a aula</a>`
          : rota && rota === rotaAtual
            ? '<span class="glo-pop-aqui">Explicado nesta aula</span>'
            : '<span></span>'}
        <a class="glo-pop-all" href="#glossario" data-glo-buscar="${esc(termo)}">Ver no glossário</a>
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
  // cada termo é marcado uma vez por aula, na primeira aparição
  artigos.forEach(art => anotarElemento(art, new Set()));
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
      // com mouse, passar por cima já abriu o cartão: o clique mantém aberto em vez de fechar
      if (!hoverSuportado() && ativo === bt && pop && !pop.hidden) fechar();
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
    const termo = e.target.closest?.('.termo-glo');
    if (termo && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (ativo === termo && pop && !pop.hidden) fechar(); else abrir(termo); return; }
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
