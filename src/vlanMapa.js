// Mapa da empresa pequena: aparelhos, switch, access point e firewall, com o quadro andando pelos cabos.
import { APARELHOS, PORTAS, corVlan } from './vlanRede.js';

const X = { 1: 135, 2: 245, 5: 355, 6: 465, 23: 585, 24: 710 }, Y = 238;
const FIO = { 1: 'adm1', 2: 'adm2', 5: 'fin1', 6: 'imp' };
const NO = { ap: [585, 88], fw: [710, 88], net: [826, 88], cel: [300, 46], vis: [300, 132] };
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ponto = id => (id[0] === 'p' ? [X[id.slice(1)], Y] : NO[id] ?? [X[APARELHOS[id].porta], 372]);

const icone = {
  pc: '<rect x="-27" y="-20" width="54" height="36" rx="4" fill="#23263a"/><rect x="-22" y="-15" width="44" height="26" rx="1.5" fill="#cfe0f5"/><path d="M-6 16h12l3 9H-9z" fill="#8b90a0"/>',
  imp: '<path d="M-16-22h32v14h-32z" fill="#fff" stroke="#23263a" stroke-width="2"/><rect x="-28" y="-9" width="56" height="24" rx="4" fill="#5b6172"/><rect x="-18" y="5" width="36" height="18" fill="#fff" stroke="#23263a" stroke-width="2"/><circle cx="20" cy="-2" r="2.5" fill="#6fe08c"/>',
  cel: '<rect x="-13" y="-23" width="26" height="46" rx="5" fill="#23263a"/><rect x="-10" y="-18" width="20" height="34" rx="1.5" fill="#cfe0f5"/>',
  ap: '<ellipse rx="38" ry="15" cy="4" fill="#c9cdd6"/><ellipse rx="38" ry="15" fill="#fff" stroke="#23263a" stroke-width="2"/><ellipse rx="15" ry="5.5" fill="none" stroke="#3f8fe0" stroke-width="3"/>',
  fw: '<rect x="-36" y="-21" width="72" height="42" rx="4" fill="#c8553d"/><path d="M-36-7h72M-36 7h72M-12-21v14M14-21v14M-24-7v14M2-7v14M26-7v14M-12 7v14M14 7v14" stroke="#fff" stroke-width="2"/>',
  net: '<path d="M-24 14a13 13 0 0 1-1-26 18 18 0 0 1 34-5 14 14 0 0 1 15 31z" fill="#dfe9f7" stroke="#23263a" stroke-width="2"/>',
};
const no = (id, tipo, nome, extra = '') => { const [x, y] = ponto(id); return `<g class="vm-no" data-no="${id}" transform="translate(${x} ${y + (y > 300 ? 24 : 0)})">${icone[tipo]}${extra || `<text y="${y > 300 ? 46 : -30}" text-anchor="middle">${nome}</text>`}</g>`; };

export function criarMapa(host, { aoPorta } = {}) {
  host.innerHTML = '<svg class="vm" viewBox="0 0 880 452" role="group" aria-label="Mapa da rede"><g class="vm-base"></g><g class="vm-pac" style="display:none"><rect x="-21" y="-14" width="42" height="28" rx="3" fill="#fff" stroke="#23263a" stroke-width="2.5"/><path d="M-20-12 0 4 20-12" fill="none" stroke="#23263a" stroke-width="2.5"/><g class="vm-tag"><rect x="-38" y="-41" width="76" height="24" rx="5"/><text y="-24" text-anchor="middle"></text></g></g><g class="vm-x" style="display:none"><circle r="17" fill="#c23b30" stroke="#fff" stroke-width="3"/><path d="m-6-6 12 12m0-12L-6 6" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g></svg>';
  const svg = host.firstElementChild, base = svg.querySelector('.vm-base'), pac = svg.querySelector('.vm-pac'), tagEl = svg.querySelector('.vm-tag'), xis = svg.querySelector('.vm-x');
  let vez = 0;

  function desenhar(portas, sel = []) {
    const cabo = n => {
      const p = portas[n], [y1, y2] = n > 6 ? [NO.ap[1] + 18, Y - 20] : [Y + 20, 372];
      if (!p.up) return `<path d="M${X[n]} ${y1}V${y2}" stroke="#b9bcc6" stroke-width="5" stroke-dasharray="4 7"/>`;
      const v = p.modo === 'trunk' ? p.permite : [p.vlan]; if (!v.length) return `<path d="M${X[n]} ${y1}V${y2}" stroke="#b9bcc6" stroke-width="5"/>`;
      return v.map((id, i) => `<path d="M${X[n] + (i - (v.length - 1) / 2) * 7} ${y1}V${y2}" stroke="${corVlan(id)}" stroke-width="5"/>`).join('');
    };
    const porta = n => {
      const p = portas[n], t = p.modo === 'trunk', vs = t ? p.permite : [p.vlan], L = vs.length > 2 ? 26 * vs.length : 60, w = L / Math.max(1, vs.length);
      return `<g class="vm-porta${sel.includes(n) ? ' sel' : ''}" data-porta="${n}"${aoPorta ? ` role="button" tabindex="0" aria-label="Porta ${n}, ${t ? `trunk com ${vs.join(', ')}` : `access na VLAN ${p.vlan}`}${p.up ? '' : ', desligada'}"` : ''}>
        <rect class="vm-foco" x="${X[n] - 42}" y="${Y - 47}" width="84" height="96" rx="8"/><text class="vm-pn" x="${X[n]}" y="${Y - 26}" text-anchor="middle">porta ${n}</text>
        ${vs.map((v, i) => `<rect x="${X[n] - L / 2 + i * w}" y="${Y - 18}" width="${w}" height="36" fill="${p.up ? corVlan(v) : '#7c8090'}"/><text class="vm-v" x="${X[n] - L / 2 + (i + 0.5) * w}" y="${Y + 6}" text-anchor="middle">${v}</text>`).join('')}
        <text class="vm-modo" x="${X[n]}" y="${Y + 37}" text-anchor="middle">${p.up ? p.modo : 'desligada'}</text></g>`;
    };
    const ondas = id => { const [x, y] = NO[id], v = APARELHOS[id].vlan, no23 = portas[23], ok = no23.up && no23.modo === 'trunk' && no23.permite.includes(v); return `<path d="M${x + 20} ${y}L${NO.ap[0] - 42} ${NO.ap[1]}" stroke="${ok ? corVlan(v) : '#b9bcc6'}" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>`; };
    const fone = id => no(id, 'cel', '', `<text x="-24" y="-4" text-anchor="end">${APARELHOS[id].nome}</text><text class="vm-sub" x="-24" y="16" text-anchor="end">Wi-Fi ${APARELHOS[id].ssid}</text>`);
    base.innerHTML = `${ondas('cel')}${ondas('vis')}<path d="M746 88h54" stroke="#23263a" stroke-width="4"/>${PORTAS.map(cabo).join('')}
      <rect x="78" y="${Y - 50}" width="696" height="102" rx="10" fill="#2b2f41"/>${PORTAS.map(porta).join('')}
      ${fone('cel')}${fone('vis')}${no('ap', 'ap', 'Access point')}${no('fw', 'fw', 'Firewall')}${no('net', 'net', 'Internet')}${Object.entries(FIO).map(([n, id]) => no(id, id === 'imp' ? 'imp' : 'pc', APARELHOS[id].nome)).join('')}`;
  }
  const por = (x, y) => pac.setAttribute('transform', `translate(${x} ${y})`);
  function etiqueta(v) { tagEl.classList.toggle('on', v !== null); if (v !== null) { tagEl.firstElementChild.setAttribute('fill', corVlan(v)); tagEl.lastElementChild.textContent = `VLAN ${v}`; } }
  const parar = () => { vez += 1; pac.style.display = xis.style.display = 'none'; base.querySelectorAll('.chegou').forEach(e => e.classList.remove('chegou')); };
  const espera = ms => new Promise(r => { setTimeout(r, quieto() ? Math.min(ms, 60) : ms); });

  // anda passo a passo; aoPasso(i) avisa o painel. Devolve false se outra animação começou no meio.
  async function tocar(res, aoPasso = () => {}, ritmo = 1) {
    parar(); const minha = vez; pac.style.display = ''; pac.classList.remove('morto');
    for (let i = 0; i < res.passos.length; i++) {
      const { a, b, tag, morre } = res.passos[i], [ax, ay] = ponto(a), [bx, by] = ponto(b);
      por(ax, ay); etiqueta(tag); aoPasso(i); await espera(420 * ritmo); if (minha !== vez) return false;
      const dur = quieto() ? 0 : Math.max(420, Math.min(1000, Math.hypot(bx - ax, by - ay) * 3.4)) * ritmo, t0 = performance.now();
      await new Promise(fim => { const q = t => { if (minha !== vez) { fim(); return; } const k = dur ? Math.min(1, Math.max(0, (t - t0) / dur)) : 1, e = k * k * (3 - 2 * k); por(ax + (bx - ax) * e, ay + (by - ay) * e); if (k < 1) requestAnimationFrame(q); else fim(); }; requestAnimationFrame(q); });
      if (minha !== vez) return false;
      if (morre) { pac.classList.add('morto'); xis.style.display = ''; xis.setAttribute('transform', `translate(${bx} ${by})`); await espera(300); return minha === vez; }
      await espera(380 * ritmo); if (minha !== vez) return false;
    }
    base.querySelector(`[data-no="${res.passos.at(-1).b}"]`)?.classList.add('chegou'); pac.style.display = 'none'; return true;
  }
  // broadcast: acende todo mundo que recebeu
  function gritar(br) { parar(); br.portas.forEach(n => base.querySelector(`[data-porta="${n}"]`)?.classList.add('chegou')); br.ids.forEach(id => base.querySelector(`[data-no="${id}"]`)?.classList.add('chegou')); }
  if (aoPorta) {
    base.addEventListener('click', e => { const g = e.target.closest('[data-porta]'); if (g) aoPorta(+g.dataset.porta); });
    base.addEventListener('keydown', e => { const g = e.target.closest('[data-porta]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); aoPorta(+g.dataset.porta); base.querySelector(`[data-porta="${g.dataset.porta}"]`)?.focus(); } });
  }
  return { desenhar, tocar, gritar, parar, svg };
}

// o quadro Ethernet por dentro: a etiqueta 802.1Q entra entre a origem e o tipo
export const quadro = v => `<div class="vq" role="img" aria-label="Quadro Ethernet ${v ? `com etiqueta da VLAN ${v}` : 'sem etiqueta'}"><span>MAC destino<small>6 bytes</small></span><span>MAC origem<small>6 bytes</small></span><span class="vq-tag${v ? ' on' : ''}"${v ? ` style="--v:${corVlan(v)}"` : ''}>VLAN ${v ?? ''}<small>4 bytes</small></span><span>Tipo<small>2 bytes</small></span><span class="vq-dados">Dados<small>até 1500 bytes</small></span></div>`;
