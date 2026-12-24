// Editor de compose.yaml com terminal: o arquivo é livre, e o resultado sai do que a pessoa escreveu.
import { molde, montarTodos, esc } from './simMolde.js';
import './dockerSims.css';
import { CASOS_COMPOSE, subir, ps, curl, portaDa, venceuCompose } from './composeCore.js';
export const montarCompose = (raiz = document) => montarTodos(raiz, 'compose', montar);
function montar(host) {
  let r, sujo;
  const m = molde(host, { classe: 'cp', nome: 'Editor de compose.yaml com terminal', missoes: CASOS_COMPOSE, dica: (n, k) => CASOS_COMPOSE[n].dicas[Math.min(k, 1)],
    corpo: `<div class="cp-corpo"><div class="cp-ed"><div class="bd-arq">compose.yaml</div><div class="cp-txt"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="compose.yaml"></textarea></div></div>
      <div class="bd-term"><div class="cp-svs"></div><pre class="cp-sai" tabindex="0" aria-label="Terminal"></pre><div class="bd-acoes"><button type="button" class="ir" data-c="up">compose up -d</button><button type="button" data-c="ps">ps -a</button><button type="button" data-c="api">logs api</button><button type="button" data-c="banco">logs banco</button><button type="button" data-c="curl">curl</button></div></div></div>`,
    aoAbrir: i => { r = null; $('textarea').value = CASOS_COMPOSE[i].yaml; $('textarea').scrollTop = 0; sujo = false; num(); $('.cp-sai').innerHTML = ''; tela(); m.fala('Suba os serviços e procure a prova antes de mexer no arquivo.'); } });
  const { $ } = m;
  const num = () => { $('.cp-txt pre').textContent = $('textarea').value.split('\n').map((_, i) => i + 1).join('\n'); $('.cp-txt pre').scrollTop = $('textarea').scrollTop; };
  const diz = (c, t, mau) => { const p = $('.cp-sai'); p.insertAdjacentHTML('beforeend', `<i>$ ${esc(c)}</i>\n${mau ? `<u>${esc(t)}</u>` : esc(t)}\n\n`); p.scrollTop = p.scrollHeight; };
  const tela = () => { const oc = Object.entries(CASOS_COMPOSE[m.n].ocupada || {}).map(([p, n]) => `<li class="on"><b>${n}</b><span>de pé, porta ${p}</span></li>`).join(''); $('.cp-svs').innerHTML = `<ul>${oc}${['api', 'banco'].map(n => { const c = r?.s?.[n]; return `<li class="${c ? c.estado === 'Up' ? 'on' : 'off' : ''}"><b>${n}</b><span>${!c ? 'não subiu' : c.estado === 'Up' ? 'de pé' : c.estado === 'Created' ? 'criado, não ligou' : `parou, código ${c.cod}`}</span></li>`; }).join('')}</ul>`; };
  $('textarea').addEventListener('input', () => { sujo = true; num(); }); $('textarea').addEventListener('scroll', num);
  $('textarea').addEventListener('keydown', ev => { if (ev.key === 'Enter') { const t = ev.target, a = t.value.slice(0, t.selectionStart).split('\n').pop(), r = /^ */.exec(a)[0] + (a.trimEnd().endsWith(':') ? '  ' : ''); ev.preventDefault(); t.setRangeText(`\n${r}`, t.selectionStart, t.selectionEnd, 'end'); sujo = true; num(); } });
  host.addEventListener('click', ev => {
    const b = ev.target.closest('[data-c]'); if (!b) return; const c = b.dataset.c, caso = CASOS_COMPOSE[m.n];
    if (c === 'up') { const x = subir($('textarea').value, caso); sujo = false; if (x.erro) { diz('docker compose up -d', x.erro, true); return m.fala('O arquivo nem foi aceito. Os contêineres de antes continuam como estavam.', 'ruim'); } r = x; diz('docker compose up -d', Object.entries(r.s).map(([n, s]) => ` Container loja-${n}-1  ${s.estado === 'Created' ? 'Created' : 'Started'}`).join('\n')); if (r.trava) $('.cp-sai').insertAdjacentHTML('beforeend', `<u>${esc(r.trava)}</u>\n\n`); $('.cp-sai').scrollTop = 1e6; tela(); return m.fala(r.trava ? 'Um contêiner foi criado e não ligou.' : '"Started" só quer dizer que ligou. Confira se continua de pé e se a página abre.'); }
    if (sujo) m.fala('Você mudou o arquivo e ainda não rodou o up. O terminal mostra o que está no ar.'); else if (c !== 'curl') m.fala(c === 'ps' ? 'Olhe a coluna STATUS.' : 'Leia a última linha primeiro.');
    if (c === 'ps') return diz('docker compose ps -a', ps(r));
    if (c !== 'curl') { const s = r?.s?.[c]; return diz(`docker compose logs ${c}`, s ? s.log.map(l => `${c}-1  | ${l}`).join('\n') || '(sem saída)' : `no such service: ${c}`); }
    const porta = portaDa(r) || 8080, x = curl(r, porta, caso); diz(`curl -i localhost:${porta}`, x.txt, x.txt.startsWith('curl:'));
    const v = venceuCompose(m.n, r, porta); if (v.ok) { if (!m.venceu()) m.fala('A loja abre.', 'ok'); } else if (!sujo) m.fala(v.aviso || (x.ok ? 'Abriu, mas falta uma parte do pedido.' : caso.ocupada?.[porta] ? 'Quem respondeu foi o painel, e não a loja.' : 'A loja ainda não responde.'), 'ruim');
  });
  m.abrir(0);
}
