// Balão de orientação dentro da cena: fica encostado no que a pessoa precisa olhar e sai da frente durante o gesto.
// alvos(): elementos ou caixas { left, top, width, height } da tela que o balão explica e não pode cobrir
export function criarBalao(tela, { alvos, sumir = () => false, classe = '' }) {
  const el = document.createElement('div'), linha = document.createElement('i');
  el.className = `balao ${classe}`; el.setAttribute('role', 'status'); linha.className = 'balao-linha'; linha.setAttribute('aria-hidden', 'true'); tela.append(linha, el);
  let html = '', antes = '', oculto = true, fora = 0, atual = null;
  const caixas = () => { const t = tela.getBoundingClientRect(); return alvos().filter(Boolean).map(a => { const r = a.getBoundingClientRect?.() ?? a; return { x: r.left - t.left, y: r.top - t.top, w: r.width, h: r.height, leve: a.leve }; }).filter(r => r.x + r.w > 0 && r.y + r.h > 0 && r.x < t.width && r.y < t.height); };
  const cobre = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  function posicionar() {
    const W = tela.clientWidth, H = tela.clientHeight, w = el.offsetWidth, h = el.offsetHeight, m = 12, folga = 26; if (!W || !w) return;
    let lista = caixas(); const chave = [W, H, w, h, ...lista.map(r => `${Math.round(r.x / 6)},${Math.round(r.y / 6)}`)].join(); if (chave === antes) return; antes = chave;
    const t0 = tela.getBoundingClientRect(), botoes = [...tela.querySelectorAll('.rk-cams button')].map(b => b.getBoundingClientRect()).map(r => ({ x: r.left - t0.left, y: r.top - t0.top, w: r.width, h: r.height }));
    const semAlvo = !lista.length; if (semAlvo) lista = [{ x: W * 0.38, y: H * 0.26, w: W * 0.24, h: H * 0.48, leve: true }];
    const meio = lista.reduce((s, r) => [s[0] + (r.x + r.w / 2) / lista.length, s[1] + (r.y + r.h / 2) / lista.length], [0, 0]), miolo = { x: W * 0.36, y: H * 0.3, w: W * 0.28, h: H * 0.4 };
    // com vários alvos, evita também o miolo entre eles
    if (lista.length > 1) { const x = Math.min(...lista.map(r => r.x)), y = Math.min(...lista.map(r => r.y)); miolo.x = x; miolo.y = y; miolo.w = Math.max(...lista.map(r => r.x + r.w)) - x; miolo.h = Math.max(...lista.map(r => r.y + r.h)) - y; }
    let melhor = null;
    const nota = c => lista.reduce((s, q) => s + cobre({ x: c.x - 8, y: c.y - 8, w: w + 16, h: h + 16 }, q) * (q.leve ? (semAlvo ? 0.05 : 0.5) : 4), 0) + cobre(c, miolo) * 0.02 + botoes.reduce((s, q) => s + cobre(c, q) * 6, 0) + Math.hypot(c.x + w / 2 - meio[0], c.y + h / 2 - meio[1]);
    for (const r of lista) for (const [x, y] of [[r.x + r.w + folga, r.y + r.h / 2 - h / 2], [r.x - folga - w, r.y + r.h / 2 - h / 2], [r.x + r.w / 2 - w / 2, r.y - folga - h], [r.x + r.w / 2 - w / 2, r.y + r.h + folga], [r.x + r.w + folga, r.y - h], [r.x - folga - w, r.y - h], [r.x + r.w + folga, r.y + r.h], [r.x - folga - w, r.y + r.h], [r.x, m], [r.x, H - h - m], [W - w - m, r.y], [m, r.y]]) {
      const c = { x: Math.max(m, Math.min(W - w - m, x)), y: Math.max(m, Math.min(H - h - m, y)), w, h };
      c.nota = nota(c); if (!melhor || c.nota < melhor.nota) melhor = c;
    }
    // girando a cena, só troca de lado quando vale a pena
    if (atual && !oculto && atual.w === w && atual.h === h && atual.x + w < W && atual.y + h < H && nota(atual) < melhor.nota + 90) melhor = atual; atual = melhor;
    el.style.left = `${melhor.x}px`; el.style.top = `${melhor.y}px`;
    // um alvo só ganha uma linha ligando o balão a ele
    const firmes = lista.filter(r => !r.leve), um = firmes.length === 1 ? firmes[0] : null; linha.hidden = !um;
    if (um) { const bx = um.x + um.w / 2, by = um.y + um.h / 2, ax = Math.max(melhor.x + 14, Math.min(melhor.x + w - 14, bx)), ay = Math.max(melhor.y + 14, Math.min(melhor.y + h - 14, by)); linha.style.cssText = `left:${ax}px;top:${ay}px;width:${Math.max(0, Math.hypot(bx - ax, by - ay) - 16)}px;transform:rotate(${Math.atan2(by - ay, bx - ax)}rad)`; }
  }
  function mostrar(on) { if (on === !oculto) return; if (on) atual = null; oculto = !on; el.classList.toggle('fora', !on); linha.classList.toggle('fora', !on); if (on) { antes = ''; posicionar(); el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra'); } }
  el.classList.add('fora'); linha.classList.add('fora');
  const passo = () => { if (sumir()) { fora = 2; mostrar(false); return; } if (fora > 0) { fora -= 1; return; } mostrar(Boolean(html)); posicionar(); };
  const timer = setInterval(passo, 70);
  return {
    el,
    // novo = true: assunto novo, volta a aparecer com movimento
    escrever(t, novo) { if (t === html) return; html = t; el.innerHTML = t; antes = ''; if (novo) { mostrar(false); fora = Math.max(fora, 1); } else if (!oculto) posicionar(); },
    destruir() { clearInterval(timer); el.remove(); linha.remove(); },
  };
}
