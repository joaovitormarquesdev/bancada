// Portas de rede: um servidor com serviços, firewall e três lugares de onde testar.
import './praticas.css';
import './baseSim.css';
const I = '#23263a';
export const ORIGENS = { pc: ['PC do escritório', '10.0.10.27'], app: ['Servidor do app', '10.0.20.15'], net: ['Alguém na internet', '198.51.100.7'], local: ['No próprio servidor', '127.0.0.1'] };
const REGRAS = { todos: 'Liberada para todos', app: 'Só para 10.0.20.15', nada: 'Bloqueada' };
const S = (nome, porta, ip, on, regra) => ({ nome, porta, ip, on, regra });
export const CASOS = [
  { t: 'O site parou de abrir no escritório.', porta: 443, de: ['pc'], s: [S('nginx', 443, '0.0.0.0', false, 'todos'), S('sshd', 22, '0.0.0.0', true, 'todos')], quer: [['pc', 443, 'aberta']], fim: 'Recusada na hora queria dizer: a máquina está viva, mas ninguém escutava na 443. Bastou iniciar o nginx.' },
  { t: 'O banco funciona no próprio servidor, mas o app em outra máquina não conecta.', porta: 5432, de: ['local', 'app'], s: [S('postgres', 5432, '127.0.0.1', true, 'app'), S('sshd', 22, '0.0.0.0', true, 'todos')], quer: [['app', 5432, 'aberta']], fim: 'O PostgreSQL escutava só em 127.0.0.1. No servidor real, a linha é listen_addresses, no postgresql.conf.' },
  { t: 'O painel fica carregando até desistir. O serviço está rodando.', porta: 8080, de: ['local', 'pc'], s: [S('painel', 8080, '0.0.0.0', true, 'nada'), S('sshd', 22, '0.0.0.0', true, 'todos')], quer: [['pc', 8080, 'aberta']], fim: 'No próprio servidor abria, de fora esperava até desistir. Isso é firewall descartando o pacote.' },
  { t: 'O grafana não inicia: "address already in use". Outro programa já usa a porta.', porta: 3001, de: ['pc'], s: [S('node', 3000, '0.0.0.0', true, 'todos'), S('grafana', 3000, '0.0.0.0', false, 'todos')], quer: [['pc', 3000, 'aberta'], ['pc', 3001, 'aberta']], fim: 'Dois programas não escutam na mesma porta e no mesmo endereço. O grafana foi para a 3001, e os dois funcionam.' },
  { t: 'O banco está aberto para a internet. Feche, sem derrubar o app.', porta: 5432, de: ['net', 'app'], s: [S('postgres', 5432, '0.0.0.0', true, 'todos'), S('nginx', 443, '0.0.0.0', true, 'todos')], quer: [['net', 5432, 'esgotado'], ['app', 5432, 'aberta'], ['net', 443, 'aberta']], fim: 'O app continua entrando, e quem vem da internet nem recebe resposta. O site na 443 segue no ar.' },
];
export function testar(servs, de, porta) {
  const doPorta = servs.filter(s => s.porta === porta), regra = doPorta.find(s => s.on)?.regra || doPorta[0]?.regra || 'todos';
  if (de !== 'local' && (regra === 'nada' || (regra === 'app' && de !== 'app'))) return 'esgotado';
  return doPorta.some(s => s.on && (de === 'local' || s.ip === '0.0.0.0')) ? 'aberta' : 'recusada';
}
export const ocupada = (servs, s) => servs.some(o => o !== s && o.on && o.porta === s.porta);
export const resolvido = (c, servs) => c.quer.every(([d, p, r]) => testar(servs, d, p) === r);
const DIZ = {
  aberta: ['ok', 'Conectou. Tem um programa escutando, e o caminho está livre.'],
  recusada: ['meio', 'Recusada na hora. O pacote chegou, mas ninguém escuta nesse endereço e porta.'],
  esgotado: ['', 'Tempo esgotado. O pacote sumiu antes de chegar ao programa, e ninguém respondeu.'],
};
export function montarPortas(raiz = document) { for (const h of raiz.querySelectorAll('[data-sim-portas]')) if (!h.dataset.montado) { h.dataset.montado = '1'; montar(h); } }

function montar(host) {
  let n = 0, servs, ult, log, mexeu, aviso; const feitos = new Set();
  const abrir = i => { n = i; servs = structuredClone(CASOS[i].s); ult = null; log = []; mexeu = -1; aviso = ''; desenhar(); };
  const cena = () => {
    const c = CASOS[n], de = ult?.de || c.de[0], r = ult?.r, local = de === 'local', iAlvo = servs.findIndex(s => s.porta === ult?.porta), yAlvo = iAlvo < 0 ? 112 : 85 + iAlvo * 66, d = local ? '' : r === 'esgotado' ? 'M176 112H294' : `M176 112H470L536 ${yAlvo}`, cor = r === 'aberta' ? '#2d9a55' : r ? '#c8423a' : '#8d90a0', calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const [nm, ip] = ORIGENS[de];
    return `<svg viewBox="0 0 860 240" role="img" aria-label="${ult ? `${nm}, porta ${ult.porta}: ${DIZ[r][1]}` : 'Servidor com firewall na frente'}">
      <rect x="14" y="78" width="160" height="68" rx="10" fill="#fff" stroke="${I}" stroke-width="2.2" opacity="${local ? 0.35 : 1}"/><text x="94" y="107" text-anchor="middle" font-size="16" font-weight="650" fill="${I}">${local ? ORIGENS.pc[0] : nm}</text><text x="94" y="130" text-anchor="middle" font-size="15" fill="${I}">${local ? ORIGENS.pc[1] : ip}</text>
      <rect x="430" y="14" width="416" height="212" rx="14" fill="#e6f3e9" stroke="${I}" stroke-width="2.2"/><text x="448" y="40" font-size="17" font-weight="700" fill="${I}">Servidor 10.0.20.10${c.de.includes('net') ? ', público 203.0.113.10' : ''}</text>
      <rect x="318" y="34" width="34" height="164" rx="6" fill="#c8423a" stroke="${I}" stroke-width="2.2"/><path d="M318 67h34M318 100h34M318 133h34M318 166h34M335 34v33M335 100v33M335 166v32" stroke="${I}" stroke-width="1.6"/><text x="335" y="222" text-anchor="middle" font-size="16" font-weight="650" fill="${I}">Firewall</text>
      ${servs.map((s, i) => { const y = 58 + i * 66, alvo = ult && ult.porta === s.porta; return `<g opacity="${s.on ? 1 : 0.5}"><rect x="562" y="${y}" width="268" height="54" rx="9" fill="${alvo && r === 'aberta' && s.on ? '#bfe6cb' : '#fff'}" stroke="${I}" stroke-width="2" ${s.on ? '' : 'stroke-dasharray="6 5"'}/><text x="578" y="${y + 23}" font-size="16" font-weight="650" fill="${I}">${s.nome}, porta ${s.porta}</text><text x="578" y="${y + 43}" font-size="14" fill="${I}">${s.on ? `escuta em ${s.ip}` : 'parado'}</text></g>`; }).join('')}
      ${local ? '<text x="640" y="212" text-anchor="middle" font-size="15" fill="#23263a">teste feito aqui dentro, sem passar pelo firewall</text>' : ult ? `<path d="${d}" fill="none" stroke="${cor}" stroke-width="3.5" stroke-dasharray="8 7"/>${calmo ? '' : `<g><animateMotion dur="1.1s" fill="freeze" path="${d}"/><rect x="-24" y="-14" width="48" height="28" rx="5" fill="#f5c84b" stroke="${I}" stroke-width="2"/><text y="5" text-anchor="middle" font-size="14" font-weight="700" fill="${I}">${ult.porta}</text></g>`}` : ''}
    </svg>`;
  };
  const desenhar = foco => {
    const c = CASOS[n], ok = feitos.has(n), vis = log.slice(-3);
    host.innerHTML = `<section class="cc po" aria-label="Laboratório de portas"><header class="cc-topo${ok ? ' feito' : ''}"><div class="po-ns" role="group" aria-label="Casos">${CASOS.map((_, i) => `<button type="button" data-n="${i}" aria-pressed="${i === n}" class="${feitos.has(i) ? 'ok' : ''}" aria-label="Caso ${i + 1}${feitos.has(i) ? ', resolvido' : ''}">${i + 1}</button>`).join('')}</div><p role="status">${ok ? `<b>Resolvido.</b> ${c.fim}` : c.t}</p>${ok && n < CASOS.length - 1 ? '<button type="button" class="pv-bt forte" data-prox>Próximo caso</button>' : ''}</header>
      <div class="cc-cena">${cena()}</div>
      <p class="po-fala ${ult ? DIZ[ult.r][0] : 'neutra'}" role="status">${aviso || (ult ? DIZ[ult.r][1] : 'Teste primeiro. O tipo de falha mostra onde mexer.')}</p>
      <div class="po-pe"><div class="po-cli"><div class="po-bts">${c.de.map(d => `<button type="button" class="pv-bt forte" data-de="${d}">Testar: ${ORIGENS[d][0].toLowerCase().replace('pc', 'PC')}</button>`).join('')}</div>
        <pre class="po-term" aria-label="Terminal">${vis.length ? vis.map(l => `<span class="cmd">$ nc -zv -w 3 ${l.de === 'local' ? '127.0.0.1' : l.de === 'net' ? '203.0.113.10' : '10.0.20.10'} ${l.porta}</span>\n${l.r === 'aberta' ? `<span class="v">Connection to port ${l.porta} succeeded!</span>` : l.r === 'recusada' ? '<span class="a">Connection refused</span>' : '<span class="x">Operation timed out</span>'}`).join('\n') : '<span class="cmd">$ </span>'}</pre></div>
        <div class="po-srv"><h4>No servidor</h4>${servs.map((s, i) => `<div class="po-l${mexeu === i ? ' mudou' : ''}"><b>${s.nome}</b> <button type="button" data-on="${i}" class="po-on${s.on ? ' ok' : ''}" aria-pressed="${s.on}">${s.on ? 'Rodando' : 'Parado'}</button>
          <label><span>Porta</span><select data-k="porta" data-i="${i}">${[...new Set([c.s[i].porta, c.s[i].porta + 1])].map(p => `<option${p === s.porta ? ' selected' : ''}>${p}</option>`).join('')}</select></label>
          <label><span>Escuta em</span><select data-k="ip" data-i="${i}">${['127.0.0.1', '0.0.0.0'].map(p => `<option${p === s.ip ? ' selected' : ''}>${p}</option>`).join('')}</select></label>
          <label class="po-r"><span>Regra no firewall</span><select data-k="regra" data-i="${i}">${Object.entries(REGRAS).map(([k, t]) => `<option value="${k}"${k === s.regra ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>`).join('')}</div></div></section>`;
    if (ult && ult.r !== 'esgotado') { const c = host.querySelector('.cc-cena'); c.scrollLeft = c.scrollWidth; }
    if (foco) host.querySelector(foco)?.focus({ preventScroll: true });
  };
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.n) return abrir(+b.dataset.n);
    if ('prox' in b.dataset) return abrir(n + 1);
    aviso = '';
    if (b.dataset.on) {
      const i = +b.dataset.on, s = servs[i];
      if (!s.on && ocupada(servs, s)) { ult = null; aviso = `${s.nome} não iniciou: a porta ${s.porta} já está em uso. Troque a porta de um dos dois.`; }
      else { s.on = !s.on; mexeu = i; ult = null; aviso = `${s.nome} ${s.on ? 'está rodando' : 'parou'}. Teste de novo.`; }
      return desenhar(`[data-on="${i}"]`);
    }
    if (b.dataset.de) {
      const de = b.dataset.de, porta = CASOS[n].porta; ult = { de, porta, r: testar(servs, de, porta) }; log.push(ult); mexeu = -1;
      if (resolvido(CASOS[n], servs)) feitos.add(n);
      desenhar(`[data-de="${de}"]`);
    }
  });
  host.addEventListener('change', e => {
    const s = e.target, i = +s.dataset.i, k = s.dataset.k; if (!k) return;
    const v = servs[i]; v[k] = k === 'porta' ? +s.value : s.value; ult = null; mexeu = i;
    if (v.on && ocupada(servs, v)) { v.on = false; aviso = `${v.nome} parou: a porta ${v.porta} já está em uso.`; } else aviso = 'Mudança aplicada. Teste de novo.';
    desenhar(`[data-k="${k}"][data-i="${i}"]`);
  });
  abrir(0);
}
