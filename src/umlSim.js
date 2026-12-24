// Modelador de UML: folha, formas, conectores e o código que nasce do desenho.
import './umlSim.css';
import { W, H, esc, caixa, forma, pontas, linha, icone } from './umlTraco.js';
import { MISSOES, LINHAS, MULT, situacao, avaliarLinha, noLugar, espera, sql, java, plantuml, codigoEstados } from './umlRegras.js';

const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- a ferramenta ----------
function montar(el) {
  let feitas; try { feitas = new Set(JSON.parse(localStorage.getItem('bancada-uml') || '[]')); } catch { feitas = new Set(); }
  let k = Math.max(0, MISSOES.findIndex(m => !feitas.has(m.id))), m, nos, linhas, hist, ferr, sel, de, dica, aba, venceu, rodando = 0, token, arr = null, recado = '', vista = -1;
  el.innerHTML = `<div class="um"><header class="um-topo"><b>forno-quente.uml</b><div class="um-barra"><button type="button" data-a="desfazer">Desfazer</button><button type="button" data-a="limpar">Limpar folha</button><button type="button" data-a="dica">Dica</button><button type="button" data-a="cheia">Tela cheia</button></div></header>
    <div class="um-missao" aria-live="polite"></div><div class="um-meio"><aside class="um-formas"></aside><div class="um-folha"><div class="um-rola"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Folha do diagrama"></svg><div class="um-pop" hidden></div></div><div class="um-roda"></div></div>
    <aside class="um-cod"><div class="um-abas"></div><pre tabindex="0"><code></code></pre></aside></div><nav class="um-pags" aria-label="Páginas do arquivo"></nav></div>`;
  const q = s => el.querySelector(s), svg = q('svg'), pop = q('.um-pop'), N = id => nos.find(n => n.id === id), copia = () => JSON.stringify([nos, linhas]);
  if (!document.fullscreenEnabled) q('[data-a=cheia]').remove(); else q('.um').addEventListener('fullscreenchange', () => { q('[data-a=cheia]').textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; });
  const salvar = () => { hist.push(copia()); if (hist.length > 60) hist.shift(); };
  const pt = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };

  function abrir(i) { k = i; m = MISSOES[i]; nos = m.nos.map(n => ({ ...n, guardado: Boolean(n.bandeja) })); linhas = (m.iniciais ?? []).map(l => ({ ...l })); hist = []; ferr = m.nos.some(n => n.bandeja) || m.iniciais ? 'mover' : m.linhas[0]; sel = de = null; dica = false; recado = ''; token = null; rodando++; venceu = false; aba = m.tipo === 'classe' ? 'SQL' : m.tipo === 'estado' ? 'Regra' : 'PlantUML'; vista = -1; tela(); }

  function folha(mira) {
    const s = situacao(m, nos, linhas), vis = nos.filter(n => !n.guardado), alvo = dica && s.faltam[0]; let o = '<g class="um-fixo">';
    if (m.fronteira) { const [x, y, w, h, t] = m.fronteira; o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="front"/><text x="${x + 12}" y="${y + 22}" class="b">${esc(t)}</text>`; }
    const temNo = l => !N(l.a).guardado && !N(l.b).guardado; const vidas = m.tipo === 'seq'; if (vidas) o += vis.map(n => `<g class="um-n" data-n="${n.id}" transform="translate(${n.x} ${n.y})">${forma(n)}</g>`).join('') + ativacoes();
    o += (m.fixas ?? []).filter(temNo).map((l, i) => linha(l, i, m, N, '').replace(/data-l="\d+" tabindex="0" role="button"/, '').replace('um-l', 'um-f')).join('') + '</g>';
    const nomeada = (l, i) => { const a = avaliarLinha(m, l, i).alvo?.nome; return a ? { ...l, nome: a } : m.tipo === 'seq' && !l.nome ? { ...l, nome: '?' } : l; };
    o += linhas.map((l, i) => linha(nomeada(l, i), i, m, N, s.r[i].st, sel === i)).join('');
    if (!vidas) o += vis.map(n => `<g class="um-n ${de === n.id ? 'de' : ''} ${noLugar(m, n) ? '' : 'fora'} ${alvo && (alvo.a === n.id || alvo.b === n.id) ? 'dica' : ''} ${token === n.id ? 'token' : ''}" data-n="${n.id}" tabindex="0" role="button" aria-label="${esc(n.nome || (n.t === 'ini' ? 'Início' : n.t === 'fim' ? 'Fim' : 'Barra'))}" transform="translate(${n.x} ${n.y})">${forma(n)}</g>`).join('');
    else if (alvo) o += [alvo.a, alvo.b].map((id, i) => `<circle cx="${N(id).x}" cy="${104 + linhas.length * 54}" r="${i ? 7 : 11}" class="um-aqui"/>`).join('');
    if (mira) o += `<path d="M${mira.join(' ')}" class="mira"/>`;
    svg.innerHTML = o + '<g class="um-pts"></g>'; svg.classList.toggle('ligando', ferr !== 'mover');
    return s;
  }
  // barra de ativação: do pedido até o retorno dele
  function ativacoes() { let o = ''; linhas.forEach((l, i) => { if (l.t !== 'sinc') return; let f = linhas.findIndex((x, j) => j > i && x.t === 'retorno' && x.a === l.b && x.b === l.a); if (f < 0) f = Math.min(i + 0.6, linhas.length); o += `<rect x="${N(l.b).x - 6}" y="${104 + i * 54}" width="12" height="${(f - i) * 54}" class="ativa"/>`; }); return o; }

  function tela() {
    const s = folha(), classe = m.tipo === 'classe';
    if (s.pronto && !venceu) { venceu = true; feitas.add(m.id); try { localStorage.setItem('bancada-uml', JSON.stringify([...feitas])); } catch { /* sem armazenamento */ } sel = de = null; folha(); if (m.tipo === 'estado') token = 'rec'; }
    q('.um-missao').innerHTML = venceu ? `<p class="ok"><b>Diagrama certo.</b> ${esc(m.fim)}</p>${m.tipo === 'seq' || m.roteiro ? '<button type="button" class="um-bt" data-a="rodar">Rodar o diagrama</button>' : ''}${k < MISSOES.length - 1 ? '<button type="button" class="um-bt forte" data-a="prox">Próxima página</button>' : `<b class="um-fimtudo">${feitas.size} de ${MISSOES.length} diagramas prontos</b>`}`
      : `<p><b>${esc(m.titulo)}</b> ${esc(m.pedido)}</p><span class="um-conta">${s.ok} de ${m.alvo.length}</span>${m.relogio ? `<span class="um-relogio">Espera na tela: <b>${(espera(m, linhas) / 1000).toFixed(1).replace('.', ',')} s</b></span>` : ''}`;
    q('.um-missao').classList.toggle('feita', venceu);
    const guard = nos.filter(n => n.guardado), passo = m.tipo === 'seq' && !m.iniciais;
    q('.um-formas').innerHTML = `${m.nos.some(n => n.bandeja) ? `<h4>Formas</h4>${guard.length ? guard.map(n => { const [w, h] = caixa(n); return `<button type="button" class="um-forma" data-g="${n.id}"><svg viewBox="${-w / 2 - 6} ${-h / 2 - 8} ${w + 12} ${h + 18}" aria-hidden="true"><g class="um-n">${forma({ ...n, nome: '' })}</g></svg><span>${esc(n.nome)}</span></button>`; }).join('') : '<p class="um-nota">Tudo na folha.</p>'}` : ''}
      <h4>Linhas</h4><button type="button" class="um-fer" data-f="mover" aria-pressed="${ferr === 'mover'}"><svg viewBox="0 0 54 22" aria-hidden="true"><path d="M20 2l14 9-7 1 4 7-4 2-4-7-3 5z" fill="currentColor"/></svg><span>Mover</span></button>${m.linhas.map(t => `<button type="button" class="um-fer" data-f="${t}" aria-pressed="${ferr === t}" title="${esc(LINHAS[t][1])}">${icone(t)}<span>${LINHAS[t][0]}</span></button>`).join('')}
      ${ferr !== 'mover' ? `<p class="um-nota">${LINHAS[ferr][0]}: ${LINHAS[ferr][1]}.</p>` : ''}${passo ? `<h4>Roteiro</h4><ol class="um-passos">${m.alvo.map((c, i) => `<li class="${s.r[i]?.st === 'ok' ? 'ok' : i === linhas.length ? 'agora' : ''}">${esc(c.passo)}</li>`).join('')}</ol>` : ''}`;
    const abas = classe ? ['SQL', 'Java', 'PlantUML'] : m.tipo === 'estado' ? ['Regra', 'PlantUML'] : ['PlantUML']; q('.um-abas').innerHTML = abas.map(a => `<button type="button" data-aba="${a}" aria-pressed="${a === aba}">${a === 'Regra' ? 'JavaScript' : a}</button>`).join('');
    const novo = aba === 'SQL' ? sql(nos, linhas) : aba === 'Java' ? java(nos, linhas) : aba === 'Regra' ? codigoEstados(m, linhas) : plantuml(m, nos, linhas), antes = new Set((q('code').dataset.t ?? '').split('\n')), mudou = q('code').dataset.p === `${k}${aba}`;
    if (q('code').dataset.t !== novo) { q('code').innerHTML = novo.split('\n').map(x => `<span class="${mudou && x.trim() && !antes.has(x) ? 'novo' : ''}">${esc(x) || ' '}</span>`).join(''); q('code').dataset.t = novo; const nv = q('code .novo'); if (nv) nv.closest('pre').scrollTop = Math.max(0, nv.offsetTop - 60); } q('code').dataset.p = `${k}${aba}`;
    q('.um-pags').innerHTML = MISSOES.map((x, i) => `<button type="button" data-p="${i}" ${i === k ? 'aria-current="page"' : ''}>${feitas.has(x.id) ? '<i>✓</i>' : ''}${esc(x.aba)}</button>`).join('');
    if (vista !== k) { vista = k; const a = q('.um-pags [aria-current]'); a.parentNode.scrollLeft = a.offsetLeft - 60; q('.um-rola').scrollLeft = 0; }
    q('.um-roda').innerHTML = venceu && m.tipo === 'estado' ? `<p>${recado ? esc(recado) : `Pedido 512 está em <b>${esc(N(token).nome)}</b>. O que o cliente ou a cozinha tenta fazer?`}</p>${['aceitar', 'despachar', 'entregar', 'cancelar'].map(x => `<button type="button" class="um-bt" data-ev="${x}">${x}</button>`).join('')}<button type="button" class="um-bt" data-ev="novo">novo pedido</button>` : dica && !venceu ? `<p><b>Dica.</b> ${esc(m.dica)}</p>` : recado ? `<p>${esc(recado)}</p>` : '';
    balao(s);
  }

  function balao(s) {
    const l = linhas[sel]; if (!l) { pop.hidden = true; return; }
    const [x1, y1, x2, y2] = pontas(l, sel, m, N), a = s.r[sel], my = (y1 + y2) / 2, baixo = my < 235, sels = (c, n) => `<label>${esc(N(n).nome)}<select data-m="${c}"><option value="">?</option>${MULT.map(v => `<option ${l[c] === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
    pop.innerHTML = `${a.msg ? `<p class="${a.st}">${esc(a.msg)}</p>` : ''}${m.linhas.length > 1 ? `<div class="um-tipos">${m.linhas.map(t => `<button type="button" data-t="${t}" aria-pressed="${l.t === t}" title="${LINHAS[t][0]}">${icone(t)}<span>${LINHAS[t][0]}</span></button>`).join('')}</div>` : ''}${m.tipo === 'classe' && !['heranca', 'realiza'].includes(l.t) ? `<div class="um-mult">${sels('ma', l.a)}${sels('mb', l.b)}</div>` : ''}<div class="um-acoes">${l.t !== 'assoc' ? '<button type="button" data-a="virar">Inverter</button>' : ''}<button type="button" data-a="apagar">Apagar</button><button type="button" data-a="fechar">Fechar</button></div>`;
    pop.hidden = false; pop.style.left = `${Math.max(17, Math.min(83, (x1 + x2) / 2 / W * 100))}%`; pop.style.top = baixo ? `${(my + 24) / H * 100}%` : 'auto'; pop.style.bottom = baixo ? 'auto' : `${(H - my + 24) / H * 100}%`;
  }

  function ligar(a, b) {
    if (a === b) return; if (m.tipo !== 'seq' && [...linhas, ...(m.fixas ?? [])].some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a))) { recado = 'Estes dois já estão ligados. Clique na linha para mudar.'; de = null; tela(); return; }
    salvar(); recado = ''; linhas.push({ a, b, t: ferr }); de = null; const st = avaliarLinha(m, linhas.at(-1), linhas.length - 1).st; sel = st === 'ok' ? null : linhas.length - 1; tela();
  }
  // ---------- rodar ----------
  async function andar(itens, ms, vez) {
    const g = q('.um-pts'); g.innerHTML = itens.map(() => '<circle r="8"/>').join(''); const cs = [...g.children];
    if (calmo()) { cs.forEach((c, i) => { c.setAttribute('cx', itens[i][2]); c.setAttribute('cy', itens[i][3]); }); await new Promise(r => setTimeout(r, 350)); return vez === rodando; }
    const t0 = performance.now(); return new Promise(fim => { const f = t => { if (vez !== rodando || !el.isConnected) return fim(false); const u = Math.min(1, (t - t0) / ms); cs.forEach((c, i) => { const [a, b, x, y] = itens[i]; c.setAttribute('cx', a + (x - a) * u); c.setAttribute('cy', b + (y - b) * u); }); if (u < 1) requestAnimationFrame(f); else fim(true); }; requestAnimationFrame(f); });
  }
  const dizer = t => { q('.um-roda').innerHTML = `<p>${t}</p>`; };
  async function rodar() {
    const vez = ++rodando; folha();
    if (m.roteiro) { const todas = [...m.fixas, ...linhas], fala = ['O pedido chegou.', 'Conferindo o pagamento.', 'Pago: segue pelo sim.', 'A barra abriu dois caminhos ao mesmo tempo.', 'A segunda barra espera os dois.', 'Os dois prontos: sai a entrega.', 'Fim.']; for (const [i, g] of m.roteiro.entries()) { dizer(fala[i]); if (!await andar(g.map(x => { const [a, b] = x.split('-'); return pontas(todas.find(l => l.a === a && l.b === b), 0, m, N); }), 1000, vez)) return; } }
    else { let t = 0, livre = false; for (const [i, l] of linhas.entries()) { const c = m.alvo[i]; if (livre && l.t === 'assinc') dizer('O cliente paga no banco dele. Minutos depois...'); if (!await andar([pontas(l, i, m, N)], 900, vez)) return; if (!livre) t += c.ms; if (l.t === 'retorno' && l.b === 'app') livre = true; dizer(`${esc(c.nome)}. ${livre ? l.t === 'assinc' ? 'A API marca o pedido como pago, sem ninguém esperando.' : `O app foi liberado em ${t} ms.` : `O app está esperando há ${t} ms.`}`); await new Promise(r => setTimeout(r, 500)); if (vez !== rodando) return; } }
    q('.um-pts') && (q('.um-pts').innerHTML = '');
  }
  async function evento(ev) {
    if (ev === 'novo') { token = 'rec'; recado = ''; tela(); return; }
    const l = linhas.find(x => x.a === token && m.alvo.find(c => c.nome === ev && c.a === x.a && c.b === x.b)); if (!l) { recado = `409: um pedido em ${N(token).nome} não aceita ${ev}. Não existe essa seta no desenho.`; tela(); const g = svg.querySelector('.token'); if (!calmo()) g?.animate([{ translate: '-6px' }, { translate: '6px' }, { translate: '0' }], { duration: 220 }); return; }
    const vez = ++rodando; if (!await andar([pontas(l, 0, m, N)], 650, vez)) return; token = l.b; recado = ''; tela();
  }

  // ---------- mouse, toque e teclado ----------
  const noEm = (x, y) => (m.tipo === 'seq' ? nos.find(n => Math.abs(n.x - x) < 80) : [...nos].reverse().find(n => { if (n.guardado) return false; const [w, h] = caixa(n); return Math.abs(n.x - x) < Math.max(w / 2, 22) + 4 && Math.abs(n.y - y) < h / 2 + 4; }));
  el.addEventListener('pointerdown', e => {
    if (e.button) return; const g = e.target.closest('[data-g]'); if (g) { const n = N(g.dataset.g); e.preventDefault(); arr = { t: 'novo', n, x: e.clientX, y: e.clientY }; g.releasePointerCapture?.(e.pointerId); return; }
    if (!svg.contains(e.target)) return; const [x, y] = pt(e), L = e.target.closest('[data-l]'), n = noEm(x, y);
    if (L && (ferr === 'mover' || !n || m.tipo === 'seq')) { if (m.tipo !== 'seq' || ferr === 'mover') { arr = { t: 'linha', i: +L.dataset.l }; return; } }
    if (!n) { arr = { t: 'vazio' }; return; }
    if (ferr === 'mover') { if (m.tipo !== 'seq') { e.preventDefault(); arr = { t: 'mover', n, dx: n.x - x, dy: n.y - y, antes: copia() }; } } else { e.preventDefault(); arr = { t: 'ligar', n, x, y }; } e.target.releasePointerCapture?.(e.pointerId);
  });
  const mexer = e => {
    if (!el.isConnected) return parar(); if (!arr) return; const [x, y] = pt(e);
    if (arr.t === 'novo') { if (!arr.andou && Math.hypot(e.clientX - arr.x, e.clientY - arr.y) < 6) return; arr.andou = true; const dentro = x > 0 && x < W && y > 0 && y < H; if (dentro) { if (!arr.antes) arr.antes = copia(); arr.n.guardado = false; por(arr.n, x, y); } else arr.n.guardado = true; pop.hidden = true; folha(); }
    if (arr.t === 'mover') { arr.andou = true; por(arr.n, x + arr.dx, y + arr.dy); pop.hidden = true; folha(); }
    if (arr.t === 'ligar' && Math.hypot(x - arr.x, y - arr.y) > 10) { arr.andou = true; const b = noEm(x, y), yy = m.tipo === 'seq' ? 104 + linhas.length * 54 : 0; de = arr.n.id; folha(m.tipo === 'seq' ? [arr.n.x, yy, 'L', b && b !== arr.n ? b.x : x, yy] : [arr.n.x, arr.n.y, 'L', b && b !== arr.n ? b.x : x, b && b !== arr.n ? b.y : y]); }
  };
  const por = (n, x, y) => { const [w, h] = caixa(n); n.x = Math.round(Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, x)) / 5) * 5; n.y = Math.round(Math.max(h / 2 + 6, Math.min(H - h / 2 - 8, y)) / 5) * 5; };
  const soltar = e => {
    if (!arr) return; const a = arr; arr = null; if (e.type === 'pointercancel') { if (a.antes) [nos, linhas] = JSON.parse(a.antes); de = null; tela(); return; }
    if (a.t === 'novo') { if (!a.andou) { salvar(); const n = a.n, f = m.fronteira; const usados = nos.filter(x => !x.guardado && x.t === n.t).length; n.guardado = false; if (n.t === 'ator') por(n, usados % 2 ? 690 : 110, 230); else por(n, 400, f ? 110 : 210); } else if (a.antes) { if (!a.n.guardado) { const depois = [nos, linhas]; hist.push(a.antes); [nos, linhas] = depois; } } if (!nos.some(n => n.guardado) && ferr === 'mover') ferr = m.linhas[0]; tela(); }
    else if (a.t === 'mover') { if (a.andou) hist.push(a.antes); tela(); }
    else if (a.t === 'linha') { sel = sel === a.i ? null : a.i; de = null; recado = ''; tela(); }
    else if (a.t === 'ligar') { const [x, y] = pt(e), b = noEm(x, y); if (a.andou) { de = null; if (b && b !== a.n) ligar(a.n.id, b.id); else tela(); } else tocar(a.n.id); }
    else { sel = de = null; tela(); }
  };
  const tocar = id => { sel = null; if (de && de !== id) ligar(de, id); else { de = de ? null : id; recado = de ? 'Agora clique no destino.' : ''; tela(); } };
  const parar = () => { removeEventListener('pointermove', mexer); removeEventListener('pointerup', soltar); removeEventListener('pointercancel', soltar); };
  addEventListener('pointermove', mexer); addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  el.addEventListener('keydown', e => {
    if (e.key === 'Escape') { sel = de = null; tela(); } if (e.key === 'Delete' && sel != null) acao('apagar');
    const n = e.target.closest?.('[data-n]'), l = e.target.closest?.('[data-l]'); if ((e.key === 'Enter' || e.key === ' ') && (n || l)) { e.preventDefault(); if (l) { sel = +l.dataset.l; tela(); } else { if (ferr === 'mover') ferr = m.linhas[0]; const id = n.dataset.n; tocar(id); svg.querySelector(`[data-n="${id}"]`)?.focus(); } }
    if (n && ferr === 'mover' && e.key.startsWith('Arrow')) { e.preventDefault(); const x = N(n.dataset.n); salvar(); por(x, x.x + ({ ArrowLeft: -15, ArrowRight: 15 }[e.key] ?? 0), x.y + ({ ArrowUp: -15, ArrowDown: 15 }[e.key] ?? 0)); tela(); svg.querySelector(`[data-n="${x.id}"]`)?.focus(); }
  });
  function acao(a) {
    if (a === 'cheia') { if (document.fullscreenElement) document.exitFullscreen(); else q('.um').requestFullscreen().catch(() => {}); return; }
    if (a === 'desfazer') { if (hist.length) { [nos, linhas] = JSON.parse(hist.pop()); venceu = false; sel = de = null; } } else if (a === 'limpar') { abrir(k); return; } else if (a === 'dica') dica = !dica;
    else if (a === 'apagar') { salvar(); linhas.splice(sel, 1); venceu = false; sel = null; } else if (a === 'virar') { salvar(); const l = linhas[sel]; [l.a, l.b, l.ma, l.mb] = [l.b, l.a, l.mb, l.ma]; if (situacao(m, nos, linhas).r[sel].st === 'ok') sel = null; } else if (a === 'fechar') sel = null;
    else if (a === 'prox') { abrir(k + 1); el.scrollIntoView({ block: 'nearest' }); return; } else if (a === 'rodar') { rodar(); return; }
    tela();
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.g && e.detail === 0) { const n = N(d.g); salvar(); n.guardado = false; por(n, n.t === 'ator' ? (nos.some(x => x.t === 'ator' && !x.guardado && x !== n) ? 690 : 110) : 400, n.t === 'ator' ? 230 : 110); tela(); return; }
    if (d.a) acao(d.a); else if (d.f) { ferr = d.f; sel = de = null; tela(); } else if (d.p) abrir(+d.p); else if (d.aba) { aba = d.aba; tela(); } else if (d.ev) evento(d.ev);
    else if (d.t && sel != null) { salvar(); const l = linhas[sel]; l.t = d.t; if (m.relogio && l.b === 'mail') l.ms = d.t === 'assinc' ? 20 : 100; if (situacao(m, nos, linhas).r[sel].st === 'ok') sel = null; tela(); }
  });
  el.addEventListener('change', e => { const c = e.target.dataset.m; if (!c) return; salvar(); linhas[sel][c] = e.target.value; if (situacao(m, nos, linhas).r[sel].st === 'ok') sel = null; tela(); });
  abrir(k);
}
export function montarUmlSim(raiz = document) { for (const el of raiz.querySelectorAll('[data-uml-sim]')) if (!el.dataset.ok) { el.dataset.ok = 1; montar(el); } }
