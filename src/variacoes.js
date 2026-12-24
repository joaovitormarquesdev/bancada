// Listas "termo + explicação" das aulas (<dl class="variacoes">) viram cartões lado a lado.
// Classe "lista" (consulta) ou "etapas" (etapas em ordem) troca o cartão por outra forma, em style.css.
// Sem JavaScript a lista continua legível: aqui só se agrupa cada par e se escolhe o número de colunas.

// Desenho simples da área de trabalho de cada distro: mostra onde ficam a barra, o menu e os programas.
const r = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const APPS = ['#f28b3c', '#4a90e2', '#5bb974', '#e9596b', '#f4c542', '#9b7be0'];
const icones = (n, x, y, dx, dy, t = 13) => Array.from({ length: n }, (_, i) => r(x + dx * i, y + dy * i, t, t, APPS[i % 6], 3)).join('');
const janela = (x, y, w, h, cor) => r(x + 3, y + 3, w, h, 'rgba(0,0,0,.22)', 5) + r(x, y, w, h, '#fff', 5) + r(x, y, w, 13, cor, 5) + r(x, y + 8, w, 5, cor)
  + r(x + 8, y + 22, w * .28, h - 30, '#e8ebf0', 2) + [0, 1, 2].map(i => r(x + w * .28 + 16, y + 23 + i * 12, w * (.55 - i * .1), 5, '#c9cfd9', 2)).join('')
  + `<circle cx="${x + w - 9}" cy="${y + 6.5}" r="3" fill="#fff" opacity=".85"/>`;
const barraCima = f => r(0, 0, 320, 14, f) + r(145, 5, 30, 4, '#fff', 2) + r(8, 5, 22, 4, '#fff', 2) + r(292, 5, 20, 4, '#fff', 2);
const TELAS = {
  mint: ['Barra e menu embaixo, como no Windows', () => r(0, 0, 320, 170, '#7fae6b') + janela(84, 26, 170, 96, '#4d5a4a') + r(0, 148, 320, 22, '#2b2f2b') + r(6, 152, 14, 14, '#8ccf5f', 3) + icones(4, 30, 152.5, 19, 0) + r(282, 157, 30, 4, '#fff', 2)],
  zorin: ['Barra embaixo e menu no lugar do Iniciar', () => r(0, 0, 320, 170, '#6db7e8') + r(8, 50, 104, 90, '#fff', 7) + icones(4, 18, 62, 22, 0) + icones(4, 18, 84, 22, 0) + r(18, 110, 80, 5, '#c9cfd9', 2) + r(18, 122, 56, 5, '#c9cfd9', 2) + janela(136, 24, 160, 92, '#1f7fc0') + r(0, 146, 320, 24, '#f4f7fa') + r(8, 151, 14, 14, '#15a6f0', 7) + icones(5, 34, 151.5, 20, 0) + r(282, 156, 30, 4, '#4a5563', 2)],
  ubuntu: ['Programas na barra da esquerda', () => r(0, 0, 320, 170, '#8a2f5d') + janela(74, 34, 200, 112, '#3b2a35') + barraCima('#1d1519') + r(0, 14, 28, 156, '#2c1a25') + icones(6, 7, 22, 0, 21, 14)],
  fedora: ['Tela limpa: a tecla Windows mostra tudo', () => r(0, 0, 320, 170, '#28416f') + r(110, 22, 100, 11, '#48608d', 6) + janela(40, 44, 112, 72, '#30343c') + janela(168, 44, 112, 72, '#30343c') + barraCima('#0d1526') + r(92, 136, 136, 26, '#16233f', 9) + icones(6, 101, 142.5, 21, 0)],
  pop: ['Barra em cima e programas embaixo', () => r(0, 0, 320, 170, '#46b4bd') + janela(14, 24, 142, 104, '#4a4340') + janela(164, 24, 142, 104, '#4a4340') + barraCima('#2b2625') + r(84, 140, 152, 24, '#2b2625', 7) + icones(6, 97, 145.5, 22, 0)],
  debian: ['Mesma tela limpa, sem enfeites', () => r(0, 0, 320, 170, '#2f6f86') + `<g fill="none" stroke="#5d9db2" stroke-width="5"><circle cx="262" cy="104" r="16"/><circle cx="262" cy="104" r="34"/><circle cx="262" cy="104" r="52"/></g>` + janela(48, 36, 178, 108, '#30343c') + barraCima('#10181c')],
};

function porTela(dd, id) {
  const [legenda, svg] = TELAS[id];
  const f = document.createElement('figure');
  f.className = 'va-tela';
  f.innerHTML = `<svg viewBox="0 0 320 170" aria-hidden="true">${svg()}</svg><figcaption>${legenda}</figcaption>`;
  dd.prepend(f);
}

export function montarVariacoes(raiz = document) {
  // no celular cada linha da comparação vira um bloco, e a célula precisa dizer de qual coluna veio
  raiz.querySelectorAll('table.comp').forEach(t => { const cab = [...t.tHead.rows[0].cells].map(c => c.textContent.trim()); for (const tr of t.tBodies[0].rows) for (const td of tr.querySelectorAll('td')) td.dataset.r = cab[td.cellIndex]; });
  raiz.querySelectorAll('dl.variacoes:not([data-cols])').forEach(dl => {
    const dts = [...dl.children].filter(e => e.tagName === 'DT');
    if (!dts.length) return;
    let letras = 0;
    dts.forEach(dt => {
      const item = document.createElement('div');
      item.className = 'va-item';
      dt.before(item);
      const dd = dt.nextElementSibling === item ? null : item.nextElementSibling.nextElementSibling;
      item.append(dt);
      if (dd?.tagName === 'DD') { letras += dd.textContent.length; item.append(dd); }
      // "Linux Mint (Cinnamon ou XFCE)": o que está entre parênteses no fim vira uma linha de apoio
      const fim = dt.lastChild, m = fim?.nodeType === 3 && fim.data.match(/^([^()]*)\(([^()]+)\)\s*$/);
      if (m && (m[1].trim() || fim.previousSibling)) {
        fim.data = m[1].trimEnd();
        const sub = document.createElement('span');
        sub.className = 'va-sub';
        sub.textContent = m[2][0].toUpperCase() + m[2].slice(1);
        dt.append(' ', sub);
      }
      const tela = dt.querySelector('[data-ico]')?.dataset.ico;
      if (dd && TELAS[tela]) { porTela(dd, tela); dl.classList.add('com-tela'); }
    });
    const n = dts.length, media = letras / n;
    dl.dataset.cols = dl.matches('.lista, .etapas') || n === 1 ? 1 : n % 3 === 0 && media < 190 && !dl.classList.contains('com-tela') ? 3 : 2;
  });
}
