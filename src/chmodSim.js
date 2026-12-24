// Montador de permissões: marque r, w e x, aplique e veja quem consegue abrir, gravar ou rodar.
import './praticas.css';
import './linuxSims.css';
const GENTE = [['Ana', 'dona', 'Dono (ana)'], ['Bruno', 'do grupo equipe', 'Grupo (equipe)'], ['Carla', 'não é do grupo', 'Outros']];
const NUM = { r: 4, w: 2, x: 1 }, LETRAS = ['r', 'w', 'x'], NOMES = { r: 'Ler', w: 'Gravar', x: 'Executar' };

export const MISSOES_CHMOD = [
  { nome: 'cardapio.html', inicio: 'rw-------', quer: 'rw-r--r--', pedido: 'Página de um site: Ana edita, e todo mundo só lê.', porque: 'É o 644, o padrão para arquivos de texto e páginas.' },
  { nome: 'backup.sh', script: true, inicio: 'rw-r--r--', quer: 'rwxr-xr-x', pedido: 'Script: Ana edita e roda. Bruno e Carla leem e rodam, sem editar.', porque: 'É o 755. Para rodar um script, a pessoa precisa ler e executar.' },
  { nome: 'id_ed25519', inicio: 'rw-r--r--', quer: 'rw-------', pedido: 'Chave SSH recusada com "Permissions are too open". Só Ana pode ler e editar.', porque: 'É o 600. Se mais alguém puder ler a chave, o ssh não usa.' },
  { nome: '.env', inicio: 'rw-rw-rw-', quer: 'rw-r-----', pedido: 'Arquivo com senha do banco: Ana edita, Bruno só lê, e Carla não vê nada.', porque: 'É o 640. O programa que está no grupo lê, e o resto da máquina não.' },
  { nome: 'contratos', dir: true, inicio: 'rwxr-xr-x', quer: 'rwxrwx---', pedido: 'Pasta da equipe: Ana e Bruno entram, listam e criam arquivos. Carla fica de fora.', porque: 'É o 770. Em pasta, o x é a porta: sem ele, nem o r nem o w adiantam.' },
  { nome: 'entregas', dir: true, inicio: 'rwxr-xr-x', quer: 'rwxr-x--x', pedido: 'Carla recebe o link de um arquivo e pode passar pela pasta, mas não pode ver a lista. Bruno entra e lista.', porque: 'É o 751. Só com x, dá para chegar a um arquivo de nome conhecido, sem enxergar os outros.' },
];
/** O que três letras deixam fazer. Devolve pares [ação, permitido, comando]. */
export function efeito(trio, m) {
  const [r, w, x] = LETRAS.map((l, i) => trio[i] === l), n = m.nome;
  if (m.dir) return [['Ver a lista', r && x, `ls ${n}`], ['Criar e apagar', w && x, `touch ${n}/novo.txt`], ['Entrar', x, `cd ${n}`]];
  return [['Ler', r, `cat ${n}`], ['Editar', w, `nano ${n}`], ['Rodar', x && (r || !m.script), `./${n}`]];
}
export const octal = p => [0, 3, 6].map(i => LETRAS.reduce((s, l, j) => s + (p[i + j] === l ? NUM[l] : 0), 0)).join('');
const deOctal = n => [...n].map(d => LETRAS.map(l => (+d & NUM[l] ? l : '-')).join('')).join('');
/** Primeira diferença que importa, dita pelo que a pessoa consegue fazer. */
export function falta(p, m) {
  for (let i = 0; i < 9; i++) if (p[i] !== m.quer[i]) {
    const l = LETRAS[i % 3], [quem] = GENTE[Math.floor(i / 3)], sobra = p[i] !== '-';
    const oque = m.dir ? { r: 'ver a lista da pasta', w: 'criar e apagar na pasta', x: 'passar pela pasta' }[l] : { r: 'ler', w: 'editar', x: 'executar' }[l];
    return sobra ? `Quase. ${quem} ainda tem permissão para ${oque}.` : `Quase. Falta ${quem} poder ${oque}.`;
  }
  return '';
}

export function montarChmod(raiz = document) { for (const h of raiz.querySelectorAll('[data-sim-chmod]')) if (!h.dataset.montado) { h.dataset.montado = '1'; montar(h); } }
function montar(host) {
  let n = 0, p = MISSOES_CHMOD[0].inicio, aplicado = p; const feitas = new Set(), $ = s => host.querySelector(s);
  host.innerHTML = `<section class="cc ls" aria-label="Montador de permissões"><header class="cc-topo"><div class="ls-ns" role="group" aria-label="Missões">${MISSOES_CHMOD.map((_, i) => `<button type="button" data-n="${i}" aria-label="Missão ${i + 1}">${i + 1}</button>`).join('')}</div><p data-pedido></p></header>
    <div class="cm-meio"><div class="cm-jan"><div class="cm-barra"><span data-titulo></span></div><table><thead><tr><th></th>${LETRAS.map(l => `<th>${NOMES[l]}<small>${l} = ${NUM[l]}</small></th>`).join('')}<th>Soma</th></tr></thead><tbody>${GENTE.map(([, , q], i) => `<tr><th>${q}</th>${LETRAS.map((l, j) => `<td><button type="button" data-b="${i * 3 + j}" aria-label="${q}: ${NOMES[l]}"></button></td>`).join('')}<td class="cm-soma" data-s="${i}"></td></tr>`).join('')}</tbody></table>
      <form class="cm-cmd"><span>$ chmod</span><input inputmode="numeric" maxlength="3" aria-label="Código de três números" autocomplete="off"><span data-nome></span><button class="ls-bt">Aplicar</button></form></div>
      <div class="cm-dir"><pre class="cm-ls" aria-live="polite"></pre><div class="cm-gente"></div></div></div>
    <footer class="ls-pe"><p class="ls-fala" role="status"></p><button type="button" class="ls-bt" data-prox hidden>Próxima missão</button></footer></section>`;
  const m = () => MISSOES_CHMOD[n];
  const cod = () => $('.cm-cmd input');
  const quadro = () => { host.querySelectorAll('[data-b]').forEach(b => { const i = +b.dataset.b, on = p[i] !== '-'; b.textContent = on ? LETRAS[i % 3] : '-'; b.setAttribute('aria-pressed', on); }); const o = octal(p); host.querySelectorAll('[data-s]').forEach(e => { const d = +o[e.dataset.s]; e.innerHTML = `<b>${d}</b>`; }); if (document.activeElement !== cod()) cod().value = o; };
  const resultado = mudou => {
    const antes = mudou || aplicado;
    $('.cm-ls').innerHTML = `$ ls -l${m().dir ? 'd' : ''} ${m().nome}\n<b>${m().dir ? 'd' : '-'}${[...aplicado].map((l, i) => `<i class="g${Math.floor(i / 3)}${l !== antes[i] ? ' novo' : ''}">${l}</i>`).join('')}</b> ana equipe ${m().nome}`;
    $('.cm-gente').innerHTML = GENTE.map(([nome, papel], i) => { const t = aplicado.slice(i * 3, i * 3 + 3), v = efeito(antes.slice(i * 3, i * 3 + 3), m()); return `<div class="g${i}"><h4>${nome} <small>${papel}</small></h4><ul>${efeito(t, m()).map(([a, pode, c], j) => `<li class="${pode ? 'sim' : 'nao'}${pode !== v[j][1] ? ' novo' : ''}"><span>${pode ? '✓' : '✕'}</span><b>${a}</b><code>${pode ? c : 'Permissão negada'}</code></li>`).join('')}</ul></div>`; }).join('');
  };
  const fala = (t, c = '') => { const f = $('.ls-fala'); f.textContent = t; f.className = `ls-fala ${c}`; };
  const abrir = i => {
    n = i; p = aplicado = m().inicio;
    $('[data-pedido]').innerHTML = `<b>Missão ${n + 1}.</b> ${m().pedido}`; $('[data-titulo]').textContent = `Permissões de ${m().nome}${m().dir ? ' (pasta)' : ''}`; $('[data-nome]').textContent = m().nome; $('[data-prox]').hidden = true;
    host.querySelectorAll('[data-n]').forEach((b, k) => { b.className = feitas.has(k) ? 'ok' : ''; b.setAttribute('aria-current', k === n); });
    cod().blur(); quadro(); resultado(); fala('Marque as letras, ou digite os três números, e aplique.');
  };
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.n) abrir(+b.dataset.n);
    else if (b.dataset.b) { const i = +b.dataset.b; p = p.slice(0, i) + (p[i] === '-' ? LETRAS[i % 3] : '-') + p.slice(i + 1); quadro(); fala('Falta aplicar. Só depois do chmod o arquivo muda.'); }
    else if ('prox' in b.dataset) abrir([...MISSOES_CHMOD.keys()].find(k => !feitas.has(k)) ?? 0);
  });
  cod().addEventListener('input', () => { cod().value = cod().value.replace(/[^0-7]/g, ''); if (cod().value.length === 3) { p = deOctal(cod().value); quadro(); } });
  $('.cm-cmd').addEventListener('submit', e => {
    e.preventDefault();
    if (cod().value.length !== 3) return fala('O código tem três números: dono, grupo e outros.', 'ruim');
    const antes = aplicado; aplicado = p; resultado(antes);
    if (p !== m().quer) return fala(falta(p, m()), 'ruim');
    feitas.add(n); host.querySelectorAll('[data-n]')[n].className = 'ok'; const fim = feitas.size === MISSOES_CHMOD.length;
    fala(`Certo. ${m().porque}${fim ? ' Você resolveu as seis.' : ''}`, 'ok'); $('[data-prox]').hidden = fim;
  });
  abrir(0);
}
