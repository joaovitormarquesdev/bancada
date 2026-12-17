// Partes interativas das aulas de rede: abas, calculadora de nobreak, simulador de VLAN e planejamento.
import { CONSUMO, dimensionarNobreak, autonomiaMin, alcanca, vlanDe, planejarRede } from './calcRede.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (v, casas = 0) => Number(v).toLocaleString('pt-BR', { maximumFractionDigits: casas, minimumFractionDigits: casas });

// ---------- página corrida com índice ----------
// <div data-abas> com <section data-aba="Nome"> dentro. As partes ficam todas visíveis, uma depois da outra,
// com um título de seção e um índice fixo ao lado que acompanha a rolagem.
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function montarAbas() {
  $$('[data-abas]').forEach(host => {
    const art = host.closest('[data-rota]');
    const base = art ? art.dataset.rota : 'pag';
    const secoes = $$(':scope > section[data-aba]', host);
    host.classList.add('corrida');
    const corpo = document.createElement('div');
    corpo.className = 'corrida-corpo';
    const itens = [];
    secoes.forEach((sec, i) => {
      const nome = sec.dataset.aba.replace(/ e 3D$/, '');
      sec.id = `${base}--${slug(nome)}`;
      sec.className = 'parte-sec';
      sec.setAttribute('aria-labelledby', sec.id + '-t');
      const txt = $('.txt', sec) || sec;
      // os títulos de dentro descem um nível; o da seção vira o h2
      const subs = $$(':scope > .txt > h2, :scope > h2', sec).map((h, k) => {
        const h3 = document.createElement('h3');
        h3.className = 'sub-tit'; h3.innerHTML = h.innerHTML; h3.id = `${sec.id}-${k}`;
        h.replaceWith(h3);
        return h3;
      });
      txt.insertAdjacentHTML('afterbegin', `<h2 class="parte-tit" id="${sec.id}-t"><span class="parte-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>${esc(nome)}</h2>`);
      itens.push({ sec, nome, subs });
      corpo.append(sec);
    });
    const indice = document.createElement('nav');
    indice.className = 'indice';
    indice.setAttribute('aria-label', 'Nesta página');
    indice.innerHTML = `<p class="indice-t">Nesta página</p><ol>${itens.map(({ sec, nome, subs }) =>
      `<li><a href="#${sec.id}" data-sec="${sec.id}">${esc(nome)}</a>${subs.length ? `<ol>${subs.map(s => `<li><a href="#${s.id}" data-sub>${esc(s.textContent)}</a></li>`).join('')}</ol>` : ''}</li>`).join('')}</ol>`;
    host.replaceChildren(corpo, indice);
    // os links do índice rolam até a parte sem trocar a rota (o hash é a rota da aula)
    indice.addEventListener('click', e => {
      const a = e.target.closest('a'); if (!a) return;
      e.preventDefault();
      document.getElementById(a.getAttribute('href').slice(1))?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
    // destaca a parte que está na tela
    const marcar = id => $$('[data-sec]', indice).forEach(a => (a.dataset.sec === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    const vis = new Map();
    const io = new IntersectionObserver(es => {
      es.forEach(e => vis.set(e.target.id, e.isIntersecting));
      const atual = itens.find(({ sec }) => vis.get(sec.id));
      if (atual) marcar(atual.sec.id);
    }, { rootMargin: '-80px 0px -55% 0px' });
    itens.forEach(({ sec }) => io.observe(sec));
    marcar(itens[0]?.sec.id);
  });
}

// ---------- calculadora de nobreak ----------
export function montarNobreak() {
  const host = $('#calc-nobreak'); if (!host) return;
  const qtd = { pc: 2, monitor: 2 };
  $('.calc-itens', host).innerHTML = `<table class="tabela calc-tab"><thead><tr><th>Aparelho</th><th>Consumo médio</th><th>Quantos</th></tr></thead><tbody>${Object.entries(CONSUMO).map(([k, [nome, w]]) =>
    `<tr><td>${esc(nome)}</td><td>${w} W</td><td><input type="number" min="0" max="50" value="${qtd[k] || 0}" data-k="${k}" aria-label="Quantidade: ${esc(nome)}"></td></tr>`).join('')}</tbody></table>`;
  const calcular = () => {
    const itens = $$('[data-k]', host).map(i => ({ w: CONSUMO[i.dataset.k][1], qtd: Math.min(50, Math.max(0, Math.floor(+i.value || 0))) }));
    const fp = +$('#cn-fp').value, bat = Math.min(8, Math.max(1, Math.floor(+$('#cn-bat').value || 1)));
    const d = dimensionarNobreak(itens, fp);
    const aut = autonomiaMin(d.w, bat);
    const res = $('.calc-res', host);
    if (!d.w) { res.innerHTML = '<p class="calc-vazio">Coloque a quantidade de pelo menos um aparelho.</p>'; return; }
    res.innerHTML = `<dl class="calc-num">
      <div><dt>Consumo</dt><dd>${num(d.w)} W</dd></div>
      <div><dt>Com 30% de folga</dt><dd>${num(d.wAlvo)} W</dd></div>
      <div><dt>Potência aparente</dt><dd>${num(d.va)} VA <small>${num(d.kva, 2)} kVA</small></dd></div>
      <div class="dest"><dt>Nobreak mínimo</dt><dd>${d.modelo ? `${num(d.modelo)} VA <small>${num(d.wModelo)} W</small>` : 'acima de 10 kVA'}</dd></div>
    </dl>
    <p>${d.modelo ? `Procure um nobreak com pelo menos <b>${num(Math.ceil(d.wAlvo))} W</b> na etiqueta. Com fator de potência ${num(fp, 1)}, isso dá ${num(d.modelo)} VA ou mais.` : 'Essa carga pede um nobreak grande, de mais de 10 kVA, ou a divisão em mais de um.'}
    Autonomia estimada com ${bat} bateria${bat > 1 ? 's' : ''}: <b>${aut >= 1 ? 'cerca de ' + num(aut) + ' min' : 'menos de 1 min'}</b>.</p>`;
  };
  host.addEventListener('input', calcular);
  calcular();
}

// ---------- simulador de VLAN ----------
const VLANS = { 10: ['Empresa', '#5b8fd6'], 20: ['RH', '#3f9b5a'], 30: ['Visitantes', '#e8862a'], 40: ['Câmeras', '#8a5cc9'] };
const APARELHOS = [
  { id: 'fin1', nome: 'PC do financeiro', porta: 1 }, { id: 'fin2', nome: 'Impressora do financeiro', porta: 2 },
  { id: 'rh', nome: 'PC do RH', porta: 3 }, { id: 'cam', nome: 'Câmera da entrada', porta: 4 },
  { id: 'nvr', nome: 'Gravador de câmeras', porta: 5 },
  { id: 'cel', nome: 'Celular no Wi-Fi Empresa', porta: 8, ssid: 'Empresa' }, { id: 'vis', nome: 'Notebook no Wi-Fi Visitantes', porta: 8, ssid: 'Visitantes' },
];
const INICIAL = { 1: { modo: 'access', vlan: 10 }, 2: { modo: 'access', vlan: 10 }, 3: { modo: 'access', vlan: 20 }, 4: { modo: 'access', vlan: 40 }, 5: { modo: 'access', vlan: 40 }, 8: { modo: 'access', vlan: 10 } };
const MOTIVO = {
  mesma: 'Responde. Os dois estão na mesma VLAN.',
  roteado: 'Responde. VLANs diferentes, mas o firewall deixa passar entre elas.',
  'vlans-diferentes': 'Não responde. VLANs diferentes, e sem roteamento nada passa de uma para outra.',
  bloqueado: 'Não responde. O firewall não deixa a rede de visitantes chegar nas outras.',
  'sem-vlan': 'Não responde. Um dos aparelhos ficou sem rede: a porta dele não leva a VLAN de que ele precisa.',
};
export function montarVlan() {
  const host = $('#sim-vlan'); if (!host) return;
  const portas = structuredClone(INICIAL);
  let rot = false, de = 'fin1', para = 'cel';
  const opVlan = sel => Object.entries(VLANS).map(([v, [n]]) => `<option value="${v}"${+v === sel ? ' selected' : ''}>${v} · ${n}</option>`).join('');
  const desenhar = () => {
    const linhas = Object.keys(portas).map(n => {
      const p = portas[n], ap = APARELHOS.filter(a => a.porta === +n);
      return `<tr><td class="sv-porta">${n}</td><td>${ap.filter(a => !a.ssid).map(a => esc(a.nome)).join('<br>')}${+n === 8 ? 'Access point<br><small>redes Empresa (VLAN 10) e Visitantes (VLAN 30)</small>' : ''}</td>
        <td><select data-modo="${n}" aria-label="Modo da porta ${n}"><option value="access"${p.modo === 'access' ? ' selected' : ''}>access</option><option value="trunk"${p.modo === 'trunk' ? ' selected' : ''}>trunk</option></select></td>
        <td>${p.modo === 'access' ? `<select data-vlan="${n}" aria-label="VLAN da porta ${n}">${opVlan(p.vlan)}</select>` : '<span class="sv-todas">todas, com etiqueta</span>'}</td></tr>`;
    }).join('');
    const op = id => APARELHOS.map(a => `<option value="${a.id}"${a.id === id ? ' selected' : ''}>${esc(a.nome)}</option>`).join('');
    const A = APARELHOS.find(a => a.id === de), B = APARELHOS.find(a => a.id === para);
    const r = alcanca(A, B, portas, { roteamento: rot });
    const chip = a => { const v = vlanDe(a, portas); return v ? `<span class="sv-chip" style="--c:${VLANS[v][1]}">VLAN ${v}</span>` : '<span class="sv-chip sem">sem rede</span>'; };
    host.innerHTML = `<div class="sv-jan">
      <div class="sv-bar"><b>Switch gerenciável SW-01</b><span>Configuração de VLAN</span></div>
      <div class="sv-corpo">
        <table class="sv-tab"><thead><tr><th>Porta</th><th>Ligado</th><th>Modo</th><th>VLAN</th></tr></thead><tbody>${linhas}</tbody></table>
        <label class="sv-rot"><input type="checkbox" id="sv-rot"${rot ? ' checked' : ''}> Firewall roteando entre as VLANs, com a de visitantes isolada</label>
        <div class="sv-teste">
          <p class="sv-tit">Teste de ping</p>
          <div class="sv-par"><label>De <select id="sv-de">${op(de)}</select></label>${chip(A)}</div>
          <div class="sv-par"><label>Para <select id="sv-para">${op(para)}</select></label>${chip(B)}</div>
          <p class="sv-res ${r.ok ? 'ok' : 'nao'}" aria-live="polite">${A === B ? 'Escolha dois aparelhos diferentes.' : MOTIVO[r.motivo]}</p>
        </div>
      </div>
      <p class="sv-dica">Comece pelo que está errado de propósito: a porta 8, do access point, está como access na VLAN 10. Teste o notebook de visitantes. Depois mude a porta 8 para trunk.</p>
    </div>`;
  };
  host.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.modo) { const p = portas[t.dataset.modo]; p.modo = t.value; if (t.value === 'access') p.vlan = p.vlan || 10; }
    else if (t.dataset.vlan) portas[t.dataset.vlan].vlan = +t.value;
    else if (t.id === 'sv-rot') rot = t.checked;
    else if (t.id === 'sv-de') de = t.value;
    else if (t.id === 'sv-para') para = t.value;
    // o HTML é redesenhado: devolve o foco ao mesmo controle
    const sel = t.id ? '#' + t.id : t.dataset.modo ? `[data-modo="${t.dataset.modo}"]` : `[data-vlan="${t.dataset.vlan}"]`;
    desenhar();
    $(sel, host)?.focus();
  });
  desenhar();
}

// ---------- planejar ----------
export function montarPlanejar() {
  const host = $('#calc-plan'); if (!host) return;
  const calcular = () => {
    const v = Object.fromEntries($$('[data-p]', host).map(i => [i.dataset.p, Math.min(+i.max, Math.max(0, Math.floor(+i.value || 0)))]));
    const p = planejarRede(v);
    const res = $('.plan-res', host);
    if (!p.usados) { res.innerHTML = '<p class="calc-vazio">Coloque pelo menos um aparelho.</p>'; return; }
    const sw = p.switches.length ? `${p.switches.length} de ${p.switches[0]} portas${p.poe ? ', com PoE' : ''}` : '-';
    res.innerHTML = `<dl class="calc-num">
      <div><dt>Pontos de rede</dt><dd>${p.pontos} <small>${p.usados} usados</small></dd></div>
      <div><dt>Switch</dt><dd>${sw}</dd></div>
      <div><dt>Patch panel</dt><dd>${p.patchPanels} de 24</dd></div>
      <div><dt>Rack</dt><dd>${p.rackU}U</dd></div>
      <div><dt>PoE</dt><dd>${p.poe ? num(p.wPoe) + ' W' : 'não precisa'}</dd></div>
      <div class="dest"><dt>Nobreak do rack</dt><dd>${p.nobreak.modelo ? num(p.nobreak.modelo) + ' VA' : 'acima de 10 kVA'} <small>para ${num(p.wRack)} W</small></dd></div>
    </dl>`;
  };
  host.addEventListener('input', calcular);
  calcular();
}
