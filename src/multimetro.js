// Frente do multímetro amarelo comum (3½ dígitos), desenhada em SVG.
import { POSICOES, ORDEM_CHAVE } from './logic.js';

const NOMES = {
  off: 'desligado', vac750: 'tensão alternada, 750 V', vac200: 'tensão alternada, 200 V',
  a200u: 'corrente, 200 µA', a2000u: 'corrente, 2000 µA', a20m: 'corrente, 20 mA', a200m: 'corrente, 200 mA', a10: 'corrente, 10 A',
  hfe: 'teste de transistor (hFE)', diodo: 'teste de diodo', o200: 'resistência, 200 Ω', o2000: 'resistência, 2000 Ω',
  o20k: 'resistência, 20 kΩ', o200k: 'resistência, 200 kΩ', o2000k: 'resistência, 2000 kΩ',
  v200m: 'tensão contínua, 200 mV', v2000m: 'tensão contínua, 2000 mV', v20: 'tensão contínua, 20 V', v200: 'tensão contínua, 200 V', v1000: 'tensão contínua, 1000 V',
};
export const nomePosicao = k => NOMES[k];

const CX = 140, CY = 262, PASSO = 18;
const ang = i => (-90 + i * PASSO) * Math.PI / 180;
const ponto = (i, r) => [CX + r * Math.cos(ang(i)), CY + r * Math.sin(ang(i))];

export function criarMultimetro(host, aoEscolher) {
  const marcas = ORDEM_CHAVE.map((k, i) => {
    const [x, y] = ponto(i, 104), [x1, y1] = ponto(i, 84), [x2, y2] = ponto(i, 92);
    const rot = k === 'off' ? 'OFF' : POSICOES[k].rot;
    return `<g class="pos" data-pos="${k}" tabindex="0" role="button" aria-label="${NOMES[k]}">
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" fill="transparent"/>
      <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#23263a" stroke-width="2"/>
      <text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="${rot.length > 4 ? 10 : 11.5}">${rot}</text></g>`;
  }).join('');
  const grupos = [['V⎓', 17], ['V~', 1.5], ['A⎓', 5], ['Ω', 12], ['hFE', 8]].filter(([t]) => t !== 'hFE').map(([t, i]) => {
    const [x, y] = ponto(i, 132);
    return `<text x="${x.toFixed(1)}" y="${(y + 6).toFixed(1)}" text-anchor="middle" font-size="17" font-weight="700">${t}</text>`;
  }).join('');
  host.innerHTML = `<svg viewBox="0 0 320 480" class="mm-svg" role="group" aria-label="Multímetro digital amarelo. Use Tab para chegar nas posições da chave e Enter para escolher.">
    <rect x="4" y="4" width="312" height="472" rx="30" fill="#f2c230" stroke="#23263a" stroke-width="2.5"/>
    <rect x="16" y="16" width="288" height="448" rx="22" fill="none" stroke="#d9a915" stroke-width="2"/>
    <rect x="34" y="30" width="252" height="100" rx="8" fill="#3a3d48"/>
    <rect x="44" y="40" width="232" height="80" rx="4" fill="#c5cfb1"/>
    <text class="mm-visor" x="264" y="100" text-anchor="end"></text>
    <text class="mm-un" x="54" y="60"></text>
    <text class="mm-bat" x="54" y="112"></text>
    <circle cx="${CX}" cy="${CY}" r="118" fill="none" stroke="#23263a" stroke-width="1.5" stroke-dasharray="2 5"/>
    <g class="mm-marcas" font-family="Geist Mono, monospace" font-weight="600" fill="#23263a">${marcas}${grupos}</g>
    <circle cx="${CX}" cy="${CY}" r="70" fill="#e9b81f" stroke="#23263a" stroke-width="2.5"/>
    <g class="mm-botao" style="transform-origin:${CX}px ${CY}px">
      <rect x="${CX - 15}" y="${CY - 66}" width="30" height="132" rx="13" fill="#f6c93a" stroke="#23263a" stroke-width="2.5"/>
      <path d="M${CX} ${CY - 60} l-6 14 h12 z" fill="#23263a"/>
    </g>
    <g font-family="Geist Mono, monospace" font-weight="600" font-size="10" fill="#23263a">
      <text x="248" y="350" text-anchor="end">10A MAX</text><text x="248" y="362" text-anchor="end">UNFUSED</text>
      <text x="248" y="400" text-anchor="end">VΩmA</text><text x="248" y="412" text-anchor="end">FUSED</text>
      <text x="248" y="450" text-anchor="end">COM</text>
    </g>
    <circle class="mm-j" data-j="a10" cx="276" cy="356" r="13" fill="#7a1d18" stroke="#23263a" stroke-width="2"/>
    <circle class="mm-j" data-j="v" cx="276" cy="406" r="13" fill="#7a1d18" stroke="#23263a" stroke-width="2"/>
    <circle cx="276" cy="446" r="13" fill="#1d1f2a" stroke="#23263a" stroke-width="2"/>
    <circle cx="276" cy="446" r="7" fill="#2b2f36" stroke="#888" stroke-width="2"/>
    <circle class="mm-plug" cx="276" cy="406" r="7" fill="#c8423a" stroke="#23263a" stroke-width="1.5"/>
    <g transform="translate(34 398)"><rect width="54" height="40" rx="6" fill="#4a7fd1" stroke="#23263a" stroke-width="2"/>
      <g fill="#23263a">${[0, 1, 2, 3].map(i => `<circle cx="${10 + i * 11}" cy="14" r="2.4"/><circle cx="${10 + i * 11}" cy="27" r="2.4"/>`).join('')}</g></g>
    <text x="34" y="458" font-family="Geist, sans-serif" font-weight="700" font-size="15" fill="#23263a">DIGITAL MULTIMETER</text>
  </svg>`;
  const svg = host.firstElementChild;
  const escolher = e => { const p = e.target.closest('[data-pos]'); if (p) aoEscolher(p.dataset.pos); };
  svg.addEventListener('click', escolher);
  svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolher(e); } });
  return {
    mostrar({ pos, visor, un, bip, jack, fusivel }) {
      const v = svg.querySelector('.mm-visor');
      v.textContent = visor;
      const sozinho = visor === '1';
      v.setAttribute('x', sozinho ? 62 : 264); v.setAttribute('text-anchor', sozinho ? 'start' : 'end');
      svg.querySelector('.mm-un').textContent = pos === 'off' ? '' : un;
      svg.querySelector('.mm-bat').textContent = [bip ? 'ZERO' : '', fusivel ? '' : 'FUSÍVEL'].filter(Boolean).join('  ');
      svg.querySelector('.mm-botao').style.transform = `rotate(${ORDEM_CHAVE.indexOf(pos) * PASSO}deg)`;
      svg.querySelectorAll('[data-pos]').forEach(el => el.classList.toggle('ativo', el.dataset.pos === pos));
      svg.querySelector('.mm-plug').setAttribute('cy', jack === 'a10' ? 356 : 406);
    },
  };
}
