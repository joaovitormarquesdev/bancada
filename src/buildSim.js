// Editor de Dockerfile com docker build ao lado: dá para ver o que saiu do cache.
import { molde, montarTodos, esc } from './simMolde.js';
import './dockerSims.css';
import { LINHAS, IGNORA, MISSOES_BUILD, novoBuild, construir, venceuBuild } from './buildCore.js';
export const montarBuild = (raiz = document) => montarTodos(raiz, 'build', montar);
const s1 = n => `${n.toFixed(1).replace('.', ',')}s`;
function montar(host) {
  let e, corre = 0;
  const m = molde(host, { classe: 'bd', nome: 'Editor de Dockerfile com docker build', missoes: MISSOES_BUILD, dica: (n, k) => MISSOES_BUILD[n].dicas[Math.min(k, 1)],
    corpo: '<div class="bd-corpo"><div class="bd-ed"></div><div class="bd-term"><div class="bd-acoes"></div><pre tabindex="0" aria-label="Saída do docker build"></pre><div class="bd-soma"></div></div></div>',
    aoAbrir: i => { e = novoBuild(i); corre++; construir(e); desenha(); m.$('pre').textContent = '$ docker build -t site .\n\nJá foi construído uma vez.\nMude algo e construa de novo.'; m.$('.bd-soma').innerHTML = ''; m.fala('Use as setas para trocar a ordem das linhas.'); } });
  const { $ } = m;
  const desenha = () => {
    const falta = Object.keys(LINHAS).filter(k => !e.linhas.includes(k));
    $('.bd-ed').innerHTML = `<div class="bd-arq">Dockerfile</div><ol>${e.linhas.map((id, i) => `<li><code>${esc(LINHAS[id]).replace(/^(\w+)/, '<b>$1</b>')}</code><span><button type="button" data-sobe="${i}" aria-label="Subir linha ${i + 1}" ${i ? '' : 'disabled'}>↑</button><button type="button" data-desce="${i}" aria-label="Descer linha ${i + 1}" ${i < e.linhas.length - 1 ? '' : 'disabled'}>↓</button><button type="button" data-tira="${i}" aria-label="Apagar linha ${i + 1}">×</button></span></li>`).join('')}</ol>
      ${falta.length ? `<div class="bd-mais"><select aria-label="Linha nova"><option value="">Adicionar linha...</option>${falta.map(k => `<option value="${k}">${esc(LINHAS[k])}</option>`).join('')}</select></div>` : ''}
      <div class="bd-arq">.dockerignore</div><div class="bd-ign">${IGNORA.map(x => `<label><input type="checkbox" data-ign="${x}" ${e.ignora.has(x) ? 'checked' : ''}> <code>${x}</code></label>`).join('')}</div>`;
    $('.bd-acoes').innerHTML = '<button type="button" data-ed="src">Editar App.jsx</button><button type="button" data-ed="pkg">Instalar um pacote</button><button type="button" class="ir" data-build>docker build</button>';
  };
  const build = async () => {
    const r = construir(e), eu = ++corre, p = $('pre'), lento = !matchMedia('(prefers-reduced-motion: reduce)').matches; p.innerHTML = `<i>$ docker build -t site .</i>\n`;
    const poe = async (h, t) => { p.insertAdjacentHTML('beforeend', h + '\n'); p.scrollTop = p.scrollHeight; if (lento) await new Promise(k => setTimeout(k, t)); return eu === corre; };
    m.fala('Construindo...'); $('.bd-soma').innerHTML = '';
    if (!await poe(` => transferring context: ${r.ctx < 10 ? r.ctx.toFixed(1) : Math.round(r.ctx)}MB  ${s1(r.envio)}`, 150)) return;
    for (const [i, x] of r.passos.entries()) if (!await poe(x.erro ? `<u> => ERROR [${i + 1}/${e.linhas.length}] ${esc(LINHAS[x.id])}</u>\n<u>${esc(r.erro)}</u>` : x.cache ? `<em> => CACHED [${i + 1}/${e.linhas.length}] ${esc(LINHAS[x.id])}</em>` : ` => [${i + 1}/${e.linhas.length}] ${esc(LINHAS[x.id])}  <b>${s1(x.seg)}</b>`, x.cache ? 70 : 110 + x.seg * 14)) return;
    if (r.erro && !r.passos.length) await poe(`<u>${esc(r.erro)}</u>`, 0);
    const mx = Math.max(1, r.total);
    $('.bd-soma').innerHTML = r.erro ? '' : `<div class="bd-barra" role="img" aria-label="Tempo de cada passo">${[{ seg: r.envio, nome: 'contexto' }, ...r.passos.map(x => ({ ...x, nome: LINHAS[x.id] }))].filter(x => x.seg / mx > .02).map(x => `<i style="flex:${x.seg}" title="${esc(x.nome)}">${x.seg / mx > .24 ? esc(x.nome.split(' ').slice(0, 3).join(' ')) : ''}</i>`).join('')}</div><dl><div><dt>Tempo</dt><dd>${s1(r.total)}</dd></div><div><dt>Imagem</dt><dd>${r.mb > 999 ? `${(r.mb / 1000).toFixed(1).replace('.', ',')} GB` : `${r.mb} MB`}</dd></div><div class="${r.env ? 'mau' : ''}"><dt>.env dentro</dt><dd>${r.env ? 'sim' : 'não'}</dd></div></dl>`;
    if (r.erro) return m.fala('O build parou. A linha vermelha diz por quê.', 'ruim');
    if (venceuBuild(m.n, r)) { if (!m.venceu()) m.fala('Construiu, e o pedido continua atendido.', 'ok'); return; }
    m.fala(r.cmdQuebrado ? 'Construiu, mas o CMD usa npm, e a imagem final não tem npm. Ela já sobe o nginx sozinha.' : m.n === 0 && !r.soSrc ? 'Construiu. Agora edite o App.jsx e construa de novo para comparar.' : 'Construiu, mas o pedido ainda não foi atendido.', '');
  };
  host.addEventListener('change', ev => { const c = ev.target; if (c.dataset.ign) { c.checked ? e.ignora.add(c.dataset.ign) : e.ignora.delete(c.dataset.ign); m.fala('.dockerignore salvo. Construa para ver o efeito.'); } else if (c.closest('.bd-mais') && c.value) { e.linhas.push(c.value); desenha(); m.fala('Linha adicionada no fim. Leve para o lugar certo com as setas.'); } });
  host.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset, l = e.linhas, troca = (a, c) => { [l[a], l[c]] = [l[c], l[a]]; desenha(); const li = host.querySelectorAll('.bd-ed li')[c]; li.classList.add('moveu'); li.querySelector(d.sobe ? '[data-sobe]' : '[data-desce]').focus({ preventScroll: true }); };
    if (d.sobe) troca(+d.sobe, d.sobe - 1); else if (d.desce) troca(+d.desce, +d.desce + 1); else if (d.tira) { l.splice(+d.tira, 1); desenha(); }
    else if (d.ed) { e.v[d.ed]++; m.fala(d.ed === 'src' ? 'App.jsx mudou. O package.json continua igual.' : 'package.json mudou: o npm ci vai ter de rodar.'); } else if ('build' in d) build();
  });
  m.abrir(0);
}
