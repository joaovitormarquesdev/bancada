// VPN: de casa até a empresa. O pacote anda pelo desenho e dá para ver o que o meio do caminho enxerga.
import './praticas.css';
const I = '#23263a';
const MODOS = { sem: 'Sem VPN', full: 'Tudo pelo túnel', split: 'Só a empresa pelo túnel' };
const APPS = { erp: ['ERP da empresa', '10.0.10.20', 'TCP 443'], rdp: ['RDP no servidor', '10.0.10.30', 'TCP 3389'], video: ['Chamada de vídeo', '198.51.100.9', 'UDP 3478'] };
export function rota(modo, app, conflito) {
  const interno = app !== 'video';
  if (interno && conflito) return { via: 'casa', chega: false, porque: 'A casa também usa 10.0.10.x. O notebook acha que o servidor está na sala e nem usa o túnel. A saída é mudar a faixa de casa, ou a empresa usar uma faixa menos comum.' };
  if (modo === 'sem') return interno ? { via: 'fora', chega: false, porque: '10.0.10.x é endereço privado. Na internet ninguém sabe o caminho, e o provedor descarta.' } : { via: 'fora', chega: true, porque: 'Sai direto pela internet da casa. O provedor vê com qual servidor você fala, mesmo sem ler o conteúdo.' };
  if (interno) return { via: 'tunel', chega: true, porque: 'O pacote original viaja dentro de outro, cifrado. O firewall abre, confere a regra e entrega ao servidor.' };
  return modo === 'split' ? { via: 'fora', chega: true, porque: 'O split tunnel manda só a rede da empresa pelo túnel. O vídeo sai direto, sem gastar o link da empresa.' } : { via: 'volta', chega: true, porque: 'O vídeo vai até a empresa e sai de novo pelo link dela. Seguro em Wi-Fi público, mas a imagem trava se muita gente fizer isso.' };
}
const TRAJ = { casa: 'M120 200H214', fora: 'M120 200H214L330 90H590', falha: 'M120 200H214L330 90', tunel: 'M120 200H214L330 236H574L700 236', volta: 'M120 200H214L330 236H574L560 90H590' };
export function montarVpn(raiz = document) {
  for (const h of raiz.querySelectorAll('[data-sim-vpn]')) if (!h.dataset.montado) { h.dataset.montado = '1'; montar(h); }
}
function montar(host) {
  let modo = 'sem', app = 'erp', conflito = false, n = 0;
  const cx = (x, y, w, h, t, cor, tx = I) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${cor}" stroke="${I}" stroke-width="2.4"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" font-size="16" font-weight="600" fill="${tx}">${t}</text>`;
  const desenhar = foco => {
    const v = rota(modo, app, conflito), [nome, ip, porta] = APPS[app], tun = v.via === 'tunel' || v.via === 'volta', d = TRAJ[v.via === 'fora' && !v.chega ? 'falha' : v.via], calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    n++;
    const seg = (o, at, k) => `<div class="cc-seg" role="group" aria-label="${k === 'm' ? 'Modo da VPN' : 'Programa'}">${Object.entries(o).map(([id, t]) => `<button type="button" data-${k}="${id}" aria-pressed="${id === at}">${Array.isArray(t) ? t[0] : t}</button>`).join('')}</div>`;
    host.innerHTML = `<section class="cc vp" aria-label="Caminho da VPN"><header class="cc-topo">${seg(APPS, app, 'p')}${seg(MODOS, modo, 'm')}<label class="vp-c"><input type="checkbox"${conflito ? ' checked' : ''}> A casa usa a mesma faixa de IP da empresa</label></header>
      <div class="cc-cena"><svg viewBox="0 0 860 350" role="img" aria-label="${nome}: ${v.chega ? 'chega' : 'não chega'}. ${v.porque}">
        <rect x="14" y="60" width="226" height="236" rx="14" fill="#fff8e2" stroke="${I}" stroke-width="2"/><text x="30" y="86" font-size="17" font-weight="700" fill="${I}">Casa, ${conflito ? '10.0.10' : '192.168.1'}.0/24</text>
        <path d="M282 150q-14-38 26-44 14-54 72-40 40-40 86-2 54-10 58 40 34 14 14 54 34 50-14 84-10 50-70 38-50 34-94 2-62 8-66-48-40-28-12-84z" fill="#e3edf8" stroke="${I}" stroke-width="2"/><text x="414" y="160" text-anchor="middle" font-size="18" font-weight="700" fill="${I}">Internet</text>
        <rect x="548" y="178" width="298" height="156" rx="14" fill="#e6f3e9" stroke="${I}" stroke-width="2"/><text x="832" y="202" text-anchor="end" font-size="17" font-weight="700" fill="${I}">Empresa, 10.0.10.0/24</text>
        ${modo !== 'sem' ? `<path d="M214 200L330 236H574" fill="none" stroke="${I}" stroke-width="34" stroke-linejoin="round"/><path d="M214 200L330 236H574" fill="none" stroke="#b9b6f0" stroke-width="28" stroke-linejoin="round"/><text x="444" y="276" text-anchor="middle" font-size="15" font-weight="600" fill="${I}">Túnel cifrado</text>` : ''}
        <path d="${d}" fill="none" stroke="${v.chega ? '#2d9a55' : '#c8423a'}" stroke-width="3.5" stroke-dasharray="8 7"/>
        ${cx(36, 176, 84, 50, 'Notebook', '#fff')}<text x="78" y="246" text-anchor="middle" font-size="14" fill="${I}">${conflito ? '10.0.10.7' : '192.168.1.7'}</text>${modo !== 'sem' ? `<text x="78" y="265" text-anchor="middle" font-size="14" fill="#4541a8">VPN 10.8.0.12</text>` : ''}
        ${cx(180, 178, 52, 44, 'Wi-Fi', '#3a4152', '#fff')}${cx(590, 64, 172, 52, 'Servidor de vídeo', '#fff')}${cx(562, 210, 80, 52, 'Firewall', '#c8423a', '#fff')}${cx(700, 212, 132, 48, app === 'rdp' ? 'Servidor RDP' : 'Servidor do ERP', '#fff')}<text x="766" y="280" text-anchor="middle" font-size="14" fill="${I}">${app === 'rdp' ? '10.0.10.30' : '10.0.10.20'}</text>
        <g>${calmo ? '' : `<animateMotion dur="${v.chega ? 2.6 : 1.8}s" repeatCount="indefinite" path="${d}" keyPoints="0;1;1" keyTimes="0;.85;1" calcMode="linear"/>`}<rect x="-17" y="-12" width="34" height="24" rx="4" fill="#f5c84b" stroke="${I}" stroke-width="2.4"/><path d="M-17-10L0 3 17-10" fill="none" stroke="${I}" stroke-width="2"/></g>
        ${v.chega ? '' : `<g transform="translate(${v.via === 'casa' ? 206 : 330} ${v.via === 'casa' ? 156 : 90})"><circle r="15" fill="#c8423a" stroke="${I}" stroke-width="2.4"/><path d="M-6-6L6 6M6-6L-6 6" stroke="#fff" stroke-width="3.4"/></g>`}
      </svg></div>
      <div class="cc-pe"><p class="cc-fala${v.chega ? ' ok' : ''}" role="status"><b>${nome}: ${v.chega ? 'funciona' : 'não chega'}.</b> ${v.porque}</p>
      <div class="vp-ve"><h4>O que o dono do Wi-Fi e o provedor enxergam</h4>${v.via === 'casa' ? '<p>Nada. O pedido nem saiu da casa.</p>' : tun ? `<div class="vp-pk fora"><span>De ${'177.10.8.20'}</span><span>Para 203.0.113.10, o firewall</span><span>UDP 51820</span><div class="vp-pk dentro"><span>De 10.8.0.12</span><span>Para ${ip}</span><span>${porta}</span><i>cifrado, ninguém no caminho lê esta parte</i></div></div>` : `<div class="vp-pk fora"><span>De 177.10.8.20</span><span>Para ${ip}${v.chega ? '' : ', descartado'}</span><span>${porta}</span></div>`}</div></div></section>`;
    if (foco) host.querySelector(foco)?.focus({ preventScroll: true });
  };
  host.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { modo = b.dataset.m; desenhar(`[data-m="${modo}"]`); } else { app = b.dataset.p; desenhar(`[data-p="${app}"]`); } });
  host.addEventListener('change', () => { conflito = !conflito; desenhar('.vp-c input'); });
  desenhar();
}
