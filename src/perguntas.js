// "Perguntas rápidas" das aulas: a pessoa tenta responder, abre para conferir e marca se sabia.
// O que ela marca como "Quero rever" volta no resultado do teste do fim da aula (miniQuiz.js).
import './perguntas.css';

const CHAVE = 'bancada-perguntas';
const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { return {}; } };
const gravar = d => { try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch { /* sem armazenamento, vale só nesta visita */ } };
const estado = ler();
const textoDe = d => d.dataset.pergunta;

export function perguntasParaRever(art) {
  return art ? [...art.querySelectorAll('.pr-item.rever')].map(el => ({ texto: textoDe(el), el })) : [];
}

export function abrirPergunta(el) {
  el.open = true;
  if (el.closest('[data-painel][hidden]')) el.closest('.fim-aula').querySelector('[data-fx="perguntas"]').click();
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' });
  el.querySelector('summary').focus({ preventScroll: true });
}

function montar(sec, rota) {
  const itens = [...sec.querySelectorAll('.txt > details')];
  if (!itens.length || sec.dataset.prMontado) return;
  sec.dataset.prMontado = '1';
  const guardado = estado[rota] || (estado[rota] = {});

  const topo = document.createElement('div');
  topo.className = 'pr-topo';
  topo.innerHTML = '<p>Tente responder de cabeça. Depois abra para conferir.</p><span class="pr-cont" role="status"></span><button type="button" class="pr-todas"></button>';
  itens[0].before(topo);
  const cont = topo.querySelector('.pr-cont'), todas = topo.querySelector('.pr-todas');

  const atualizar = () => {
    const sabia = itens.filter(d => d.classList.contains('sabia')).length;
    const rever = itens.filter(d => d.classList.contains('rever')).length;
    cont.textContent = sabia + rever ? [sabia && `Você sabia ${sabia} de ${itens.length}`, rever && `${rever} para rever`].filter(Boolean).join(', ') : '';
    todas.textContent = itens.every(d => d.open) ? 'Fechar todas' : 'Abrir todas';
  };

  itens.forEach(d => {
    const sum = d.querySelector('summary');
    d.dataset.pergunta = sum.textContent.trim().replace(/\s+/g, ' ');
    d.classList.add('pr-item');
    const resp = document.createElement('div');
    resp.className = 'pr-resp';
    resp.append(...[...d.childNodes].filter(n => n !== sum));
    const ava = document.createElement('div');
    ava.className = 'pr-ava';
    ava.innerHTML = '<span>Você sabia?</span><button type="button" data-pr="sabia">Sabia</button><button type="button" data-pr="rever">Quero rever</button>';
    resp.append(ava);
    d.append(resp);

    const pintar = () => {
      const v = guardado[textoDe(d)];
      ['sabia', 'rever'].forEach(k => {
        d.classList.toggle(k, v === k);
        ava.querySelector(`[data-pr="${k}"]`).setAttribute('aria-pressed', String(v === k));
      });
    };
    ava.addEventListener('click', e => {
      const v = e.target.closest('[data-pr]')?.dataset.pr; if (!v) return;
      if (guardado[textoDe(d)] === v) delete guardado[textoDe(d)]; else guardado[textoDe(d)] = v;
      gravar(estado); pintar(); atualizar();
    });
    d.addEventListener('toggle', atualizar);
    pintar();
  });

  todas.addEventListener('click', () => { const abrir = !itens.every(d => d.open); itens.forEach(d => { d.open = abrir; }); });
  atualizar();
}

export function montarPerguntas(raiz = document) {
  raiz.querySelectorAll('article[data-rota] [data-aba="Perguntas rápidas"]').forEach(sec => montar(sec, sec.closest('article').dataset.rota));
}
