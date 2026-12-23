// Partes interativas das aulas de rede: abas, calculadora de nobreak, simulador de VLAN e planejamento.
import './redeWidgets.css';
import { CONSUMO, dimensionarNobreak, autonomiaMin, alcanca, vlanDe, planejarRede, calcularSubrede, mesmaSubrede } from './calcRede.js';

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
const EQUIP_GRUPOS = [
  {
    titulo: 'Estação e escritório',
    itens: [
      ['pc', 'PC de escritório', CONSUMO.pc[1]],
      ['monitor', 'Monitor 24"', CONSUMO.monitor[1]],
      ['notebook', 'Notebook na tomada', CONSUMO.notebook[1]],
      ['gamer', 'PC com placa de vídeo', CONSUMO.gamer[1]],
      ['roteador', 'Roteador e ONU', CONSUMO.roteador[1]],
      ['servidor', 'Servidor em torre', CONSUMO.servidor[1]],
    ],
  },
  {
    titulo: 'Rack e infraestrutura',
    itens: [
      ['switch24', 'Switch 24p sem PoE', CONSUMO.switch24[1]],
      ['switchPoe', 'Switch PoE', CONSUMO.switchPoe[1]],
      ['firewall', 'Firewall dedicado', 45],
      ['ap', 'Access point Wi-Fi', 15],
      ['nvr', 'Gravador NVR', CONSUMO.nvr[1]],
      ['storage', 'Storage NAS', 180],
      ['servidorRack', 'Servidor rack 1U', CONSUMO.servidorRack[1]],
      ['servidor2u', 'Servidor rack 2U', 450],
    ],
  },
];
const EQUIP_MAP = Object.fromEntries(EQUIP_GRUPOS.flatMap(g => g.itens.map(([k, nome, w]) => [k, { nome, w }])));

const PRESETS_NOBREAK = [
  {
    id: 'pc',
    nome: 'PC de mesa',
    tag: '600 VA',
    fp: 0.5,
    bat: 1,
    qtd: { pc: 1, monitor: 1, roteador: 1 },
  },
  {
    id: 'escritorio',
    nome: 'Escritório pequeno',
    tag: '1,2 kVA',
    fp: 0.7,
    bat: 2,
    qtd: { pc: 4, monitor: 4, switch24: 1, roteador: 1 },
  },
  {
    id: 'rack3k',
    nome: 'Rack pequeno',
    tag: '3 kVA',
    fp: 0.9,
    bat: 4,
    qtd: { switchPoe: 2, firewall: 1, servidor2u: 3, ap: 2 },
  },
  {
    id: 'sala10k',
    nome: 'Sala técnica',
    tag: '10 kVA',
    fp: 0.9,
    bat: 12,
    qtd: { servidor2u: 6, servidorRack: 3, switchPoe: 4, firewall: 1, storage: 2, ap: 6 },
  },
];

const FPS = [
  { v: 0.5, label: '0,5', sub: 'escritório' },
  { v: 0.7, label: '0,7', sub: 'corporativo' },
  { v: 0.9, label: '0,9', sub: 'online / rack' },
];

const MODELOS_ALTOS = [15000, 20000];

function formatarModeloVa(va) {
  if (va >= 1000) {
    const kva = va / 1000;
    const kvaTxt = Number.isInteger(kva) ? String(kva) : num(kva, 1);
    return `${num(va)} VA <small>(${kvaTxt} kVA)</small>`;
  }
  return `${num(va)} VA`;
}

export function montarNobreak() {
  const host = $('#calc-nobreak'); if (!host) return;
  const estado = {
    qtd: { pc: 1, monitor: 1, roteador: 1 },
    fp: 0.5,
    bat: 1,
    presetAtivo: 'pc',
  };

  const render = (focoSel = null) => {
    const itensCalc = Object.entries(estado.qtd)
      .filter(([, q]) => q > 0)
      .map(([k, q]) => ({ w: EQUIP_MAP[k].w, qtd: q }));
    const d = dimensionarNobreak(itensCalc, estado.fp);
    const aut = autonomiaMin(d.w, estado.bat);

    const presetsHtml = PRESETS_NOBREAK.map(p =>
      `<button type="button" class="nb-preset" data-preset="${p.id}" aria-pressed="${estado.presetAtivo === p.id}">${esc(p.nome)} <small>${esc(p.tag)}</small></button>`
    ).join('');

    const gruposHtml = EQUIP_GRUPOS.map(g => {
      const subtotal = g.itens.reduce((s, [k, , w]) => s + (estado.qtd[k] || 0) * w, 0);
      const cards = g.itens.map(([k, nome, w]) => {
        const q = estado.qtd[k] || 0;
        const sub = q * w;
        return `<div class="nb-card${q > 0 ? ' ativo' : ''}">
          <div class="nb-info">
            <span class="nb-nome">${esc(nome)}</span>
            <span class="nb-watts">${w} W${q > 0 ? ` · <b>${num(sub)} W</b>` : ''}</span>
          </div>
          <div class="nb-step">
            <button type="button" data-menos="${k}" aria-label="Diminuir ${esc(nome)}"${q <= 0 ? ' disabled' : ''}>-</button>
            <output aria-live="off">${q}</output>
            <button type="button" data-mais="${k}" aria-label="Aumentar ${esc(nome)}"${q >= 50 ? ' disabled' : ''}>+</button>
          </div>
        </div>`;
      }).join('');
      return `<div class="nb-secao">
        <div class="nb-grupo-tit">
          <span>${esc(g.titulo)}</span>
          ${subtotal > 0 ? `<b>${num(subtotal)} W</b>` : ''}
        </div>
        <div class="nb-grade">${cards}</div>
      </div>`;
    }).join('');

    const fpHtml = FPS.map(f =>
      `<button type="button" data-fp="${f.v}" aria-pressed="${estado.fp === f.v}"><strong>${f.label}</strong><span>${f.sub}</span></button>`
    ).join('');

    let painelHtml = '';
    if (!d.w) {
      painelHtml = `<div class="nb-painel-vazio" aria-live="polite">Escolha um cenário pronto acima ou adicione pelo menos um aparelho com o botão +.</div>`;
    } else {
      const modeloAlto = d.modelo ? null : MODELOS_ALTOS.find(m => m >= d.va) ?? null;
      const capW = d.modelo ? d.wModelo : (modeloAlto ? modeloAlto * estado.fp : d.wAlvo);
      const pct = Math.min(100, Math.round((d.w / capW) * 100));
      const faixa = !d.modelo && !modeloAlto ? 'perigo' : pct <= 70 ? 'ok' : pct <= 85 ? 'aviso' : 'perigo';
      const faixaTexto = !d.modelo && !modeloAlto
        ? 'Dividir carga'
        : faixa === 'ok'
          ? 'Faixa ideal'
          : faixa === 'aviso'
            ? 'Pouca folga'
            : 'Perto do limite';

      let tituloModelo = '';
      if (d.modelo) {
        tituloModelo = formatarModeloVa(d.modelo);
      } else if (modeloAlto) {
        tituloModelo = `Acima de 10 kVA <small>ex.: ${num(modeloAlto / 1000)} kVA ou 2 nobreaks</small>`;
      } else {
        tituloModelo = `Acima de 10 kVA <small>dividir em dois ou mais nobreaks</small>`;
      }

      let recTit = '';
      let recTxt = '';
      let eletrica = 'Tomada 10 A comum';
      let tipoVisual = 'torre';
      if (!d.modelo) {
        recTit = 'Rack online trifásico ou divisão em dois nobreaks';
        recTxt = modeloAlto
          ? `A carga pede cerca de ${num(Math.ceil(d.va))} VA (${num(d.kva, 1)} kVA). Use um nobreak online de ${num(modeloAlto / 1000)} kVA ou separe os servidores em dois nobreaks de rack com placa SNMP.`
          : `A carga passa de 20 kVA (${num(d.kva, 1)} kVA). Em salas técnicas desse porte, divida os circuitos em dois ou mais nobreaks de rack ou use sistema modular.`;
        eletrica = 'Borneira + disjuntor exclusivo 220 V';
        tipoVisual = 'rack-grande';
      } else if (d.modelo >= 6000 || estado.fp >= 0.9) {
        recTit = 'Rack online dupla conversão com placa SNMP';
        recTxt = `Com fator de potência ${num(estado.fp, 1)}, este modelo entrega até ${num(d.wModelo)} W reais com saída senoidal pura, zero tempo de comutação e suporte a banco externo de baterias.`;
        eletrica = d.modelo >= 6000 ? 'Borneira + disjuntor exclusivo 220 V' : 'Tomada 20 A (pino grosso)';
        tipoVisual = d.modelo >= 6000 ? 'rack-grande' : 'rack-2u';
      } else if (d.modelo >= 2200) {
        recTit = 'Rack 2U ou torre senoidal puro';
        recTxt = `Entrega até ${num(d.wModelo)} W reais (FP ${num(estado.fp, 1)}). Se alimentar switches e servidores, prefira versão com placa SNMP para desligamento automático.`;
        eletrica = 'Tomada 20 A (pino grosso)';
        tipoVisual = 'rack-2u';
      } else {
        recTit = 'Torre interativo de escritório';
        recTxt = `Entrega até ${num(d.wModelo)} W reais (FP ${num(estado.fp, 1)}). Ideal para estações de trabalho e roteador, segurando quedas curtas para salvar arquivos e desligar com segurança.`;
        eletrica = 'Tomada 10 A comum';
        tipoVisual = 'torre';
      }

      const ledCor = faixa === 'ok' ? '#56d364' : faixa === 'aviso' ? '#f5c84b' : '#ff6b63';
      const modCurto = d.modelo ? (d.modelo >= 1000 ? `${num(d.modelo / 1000, d.modelo % 1000 ? 1 : 0)} kVA` : `${d.modelo} VA`) : '> 10 kVA';
      const svgPreview = tipoVisual === 'torre'
        ? `<svg viewBox="0 0 130 138" aria-hidden="true">
            <rect x="24" y="8" width="82" height="122" rx="9" fill="#121622" stroke="#3c445c" stroke-width="2"/>
            <rect x="31" y="15" width="68" height="108" rx="5" fill="#1a2030" stroke="#2d3448" stroke-width="1"/>
            <rect x="38" y="24" width="54" height="30" rx="3" fill="#113c60" stroke="#3e7fb5" stroke-width="1"/>
            <text x="65" y="37" fill="#e6f4ff" font-size="8.5" font-family="monospace" font-weight="700" text-anchor="middle">${modCurto}</text>
            <text x="65" y="48" fill="${ledCor}" font-size="7.5" font-family="monospace" text-anchor="middle">${pct}% · ${num(d.w)}W</text>
            <circle cx="65" cy="72" r="9" fill="#121622" stroke="#47516d" stroke-width="1.5"/>
            <circle cx="65" cy="72" r="3.5" fill="${ledCor}"/>
            <line x1="40" y1="94" x2="90" y2="94" stroke="#0e111a" stroke-width="2.5"/>
            <line x1="40" y1="101" x2="90" y2="101" stroke="#0e111a" stroke-width="2.5"/>
            <line x1="40" y1="108" x2="90" y2="108" stroke="#0e111a" stroke-width="2.5"/>
          </svg>`
        : `<svg viewBox="0 0 220 ${tipoVisual === 'rack-grande' ? 116 : 74}" aria-hidden="true">
            <rect x="4" y="10" width="12" height="50" rx="2" fill="#2b3142" stroke="#454e66" stroke-width="1.2"/>
            <rect x="204" y="10" width="12" height="50" rx="2" fill="#2b3142" stroke="#454e66" stroke-width="1.2"/>
            <rect x="16" y="8" width="188" height="54" rx="4" fill="#121622" stroke="#3c445c" stroke-width="1.8"/>
            <rect x="24" y="16" width="60" height="38" rx="2" fill="#0b0e16"/>
            <line x1="32" y1="20" x2="32" y2="50" stroke="#252c3d" stroke-width="3"/><line x1="42" y1="20" x2="42" y2="50" stroke="#252c3d" stroke-width="3"/>
            <line x1="52" y1="20" x2="52" y2="50" stroke="#252c3d" stroke-width="3"/><line x1="62" y1="20" x2="62" y2="50" stroke="#252c3d" stroke-width="3"/>
            <line x1="72" y1="20" x2="72" y2="50" stroke="#252c3d" stroke-width="3"/>
            <rect x="92" y="16" width="76" height="38" rx="3" fill="#113c60" stroke="#3e7fb5" stroke-width="1.2"/>
            <text x="130" y="30" fill="#e6f4ff" font-size="8.5" font-family="monospace" font-weight="700" text-anchor="middle">ONLINE ${modCurto}</text>
            <text x="130" y="41" fill="${ledCor}" font-size="7.5" font-family="monospace" text-anchor="middle">CARGA ${pct}% · ${num(d.w)}W</text>
            <text x="130" y="50" fill="#9bc2e6" font-size="6.8" font-family="monospace" text-anchor="middle">SNMP · ~${aut >= 1 ? num(aut) : '<1'} min</text>
            <circle cx="186" cy="35" r="8" fill="#1a2030" stroke="#4a5572" stroke-width="1.4"/>
            <circle cx="186" cy="35" r="3" fill="${ledCor}"/>
            ${tipoVisual === 'rack-grande' ? `
              <rect x="4" y="70" width="12" height="38" rx="2" fill="#2b3142" stroke="#454e66" stroke-width="1.2"/>
              <rect x="204" y="70" width="12" height="38" rx="2" fill="#2b3142" stroke="#454e66" stroke-width="1.2"/>
              <rect x="16" y="68" width="188" height="42" rx="4" fill="#181d2b" stroke="#3c445c" stroke-width="1.6"/>
              <text x="110" y="92" fill="#a8b2cc" font-size="8.5" font-family="monospace" font-weight="700" text-anchor="middle">BANCO DE BATERIAS EXTERNO</text>
            ` : ''}
          </svg>`;

      painelHtml = `<div class="nb-painel" aria-live="polite">
        <div class="nb-hero-grid">
          <div class="nb-preview" aria-hidden="true">${svgPreview}</div>
          <div class="nb-hero-info">
            <div class="nb-hero">
              <div>
                <p class="nb-hero-rot">Nobreak recomendado</p>
                <p class="nb-hero-num">${tituloModelo}</p>
              </div>
              <span class="nb-faixa-pill ${faixa}">${faixaTexto} · ${pct}%</span>
            </div>
            <div class="nb-eletrica-pill">Ligação elétrica: <strong>${eletrica}</strong></div>
          </div>
        </div>

        <div class="nb-carga">
          <div class="nb-carga-cab">
            <span>Uso da capacidade em Watts</span>
            <span><b>${num(d.w)} W</b> de ${num(Math.round(capW))} W</span>
          </div>
          <div class="nb-barra-trilha" role="meter" aria-label="Carga do nobreak" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}">
            <div class="nb-barra-fill ${faixa}" style="width:${pct}%"></div>
            <i class="nb-barra-marca" style="left:70%" aria-hidden="true"></i>
            <i class="nb-barra-marca" style="left:85%" aria-hidden="true"></i>
          </div>
          <div class="nb-barra-leg">
            <span>0%</span>
            <span>Ideal até 70%</span>
            <span>Alerta 85%</span>
            <span>100%</span>
          </div>
        </div>

        <dl class="nb-metricas">
          <div>
            <dt>Consumo real</dt>
            <dd>${num(d.w)} W <small>carga medida</small></dd>
          </div>
          <div>
            <dt>Com 30% de folga</dt>
            <dd>${num(Math.ceil(d.wAlvo))} W <small>${num(Math.ceil(d.va))} VA necessários</small></dd>
          </div>
          <div>
            <dt>Autonomia estimada</dt>
            <dd>${aut >= 1 ? '~' + num(aut) + ' min' : '&lt; 1 min'} <small>${estado.bat} bateria${estado.bat > 1 ? 's' : ''} 12 V 7 Ah</small></dd>
          </div>
        </dl>

        <div class="nb-rec">
          <strong>${recTit}</strong>
          ${recTxt}
        </div>
      </div>`;
    }

    host.innerHTML = `
      <div class="nb-topo">
        <div class="nb-topo-cab">
          <p class="nb-rotulo">Cenários prontos</p>
          <button type="button" class="nb-limpar" data-limpar>Zerar tudo</button>
        </div>
        <div class="nb-presets" role="group" aria-label="Cenários prontos">${presetsHtml}</div>
      </div>
      ${gruposHtml}
      <div class="nb-params">
        <div class="nb-param">
          <p class="nb-rotulo">Fator de potência do nobreak</p>
          <div class="nb-seg" role="group" aria-label="Fator de potência">${fpHtml}</div>
        </div>
        <div class="nb-param">
          <p class="nb-rotulo">Baterias (12 V 7 Ah)</p>
          <div class="nb-bat-ctl">
            <button type="button" data-bat-menos aria-label="Menos uma bateria"${estado.bat <= 1 ? ' disabled' : ''}>-</button>
            <div class="nb-bat-val">
              <b>${estado.bat}</b>
              <small>${estado.bat > 2 ? 'banco externo' : 'interna'}</small>
            </div>
            <button type="button" data-bat-mais aria-label="Mais uma bateria"${estado.bat >= 16 ? ' disabled' : ''}>+</button>
          </div>
        </div>
      </div>
      ${painelHtml}
    `;

    if (focoSel) $(focoSel, host)?.focus();
  };

  host.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.preset) {
      const p = PRESETS_NOBREAK.find(x => x.id === btn.dataset.preset);
      if (!p) return;
      estado.qtd = { ...p.qtd };
      estado.fp = p.fp;
      estado.bat = p.bat;
      estado.presetAtivo = p.id;
      render(`[data-preset="${p.id}"]`);
      return;
    }
    if (btn.hasAttribute('data-limpar')) {
      estado.qtd = {};
      estado.presetAtivo = null;
      render('[data-limpar]');
      return;
    }
    if (btn.dataset.mais) {
      const k = btn.dataset.mais;
      estado.qtd[k] = Math.min(50, (estado.qtd[k] || 0) + 1);
      estado.presetAtivo = null;
      render(`[data-mais="${k}"]`);
      return;
    }
    if (btn.dataset.menos) {
      const k = btn.dataset.menos;
      estado.qtd[k] = Math.max(0, (estado.qtd[k] || 0) - 1);
      estado.presetAtivo = null;
      render(`[data-menos="${k}"]`);
      return;
    }
    if (btn.dataset.fp) {
      estado.fp = Number(btn.dataset.fp);
      estado.presetAtivo = null;
      render(`[data-fp="${btn.dataset.fp}"]`);
      return;
    }
    if (btn.hasAttribute('data-bat-menos')) {
      estado.bat = Math.max(1, estado.bat - 1);
      estado.presetAtivo = null;
      render('[data-bat-menos]');
      return;
    }
    if (btn.hasAttribute('data-bat-mais')) {
      estado.bat = Math.min(16, estado.bat + 1);
      estado.presetAtivo = null;
      render('[data-bat-mais]');
    }
  });

  render();
}

// ---------- simulador de VLAN ----------
const VLANS = {
  10: ['Financeiro', '#4b83d6'],
  20: ['RH', '#3f9b5a'],
  30: ['Visitantes', '#e07b24'],
  40: ['Câmeras', '#7e57c2'],
};

const PORTA_ROTULO = {
  1: 'PC Fin 1',
  2: 'PC Fin 2',
  3: 'PC RH',
  4: 'Impressora',
  5: 'Câmera',
  6: 'NVR',
  7: 'Livre',
  8: 'AP Teto',
};

const APARELHOS = [
  { id: 'fin1', nome: 'PC Fin 1', porta: 1 },
  { id: 'fin2', nome: 'PC Fin 2', porta: 2 },
  { id: 'rh', nome: 'PC RH', porta: 3 },
  { id: 'imp', nome: 'Impressora', porta: 4 },
  { id: 'cam', nome: 'Câmera', porta: 5 },
  { id: 'nvr', nome: 'NVR', porta: 6 },
  { id: 'cel', nome: 'Celular (Wi-Fi Empresa)', porta: 8, ssid: 'Empresa' },
  { id: 'vis', nome: 'Notebook (Wi-Fi Visitantes)', porta: 8, ssid: 'Visitantes' },
];

const INICIAL_PORTAS = {
  1: { modo: 'access', vlan: 10 },
  2: { modo: 'access', vlan: 10 },
  3: { modo: 'access', vlan: 20 },
  4: { modo: 'access', vlan: 10 },
  5: { modo: 'access', vlan: 40 },
  6: { modo: 'access', vlan: 40 },
  7: { modo: 'access', vlan: 10 },
  8: { modo: 'access', vlan: 10 },
};

const fmtPorta = n => String(n).padStart(2, '0');

export function montarVlan() {
  const host = $('#sim-vlan'); if (!host) return;
  let portas = structuredClone(INICIAL_PORTAS);
  let portaSel = 8;
  let rot = false;
  let de = 'fin1';
  let para = 'vis';

  const explicarResultado = (A, B, r, va, vb) => {
    if (A.id === B.id) return 'Escolha dois aparelhos diferentes para testar a comunicação entre eles.';
    if (r.motivo === 'mesma') {
      return `Comunica direto. Tanto ${A.nome} quanto ${B.nome} estão na VLAN ${va} (${VLANS[va][0]}). O switch entrega o pacote entre as portas sem precisar do firewall.`;
    }
    if (r.motivo === 'roteado') {
      return `Comunica via firewall. ${A.nome} (VLAN ${va}) e ${B.nome} (VLAN ${vb}) estão em redes diferentes, e o roteamento entre VLANs internas está ligado.`;
    }
    if (r.motivo === 'vlans-diferentes') {
      return `Bloqueado. ${A.nome} está na VLAN ${va} (${VLANS[va][0]}) e ${B.nome} na VLAN ${vb} (${VLANS[vb][0]}). Com o roteamento desligado, cada VLAN fica isolada.`;
    }
    if (r.motivo === 'bloqueado') {
      return `Bloqueado pelo firewall. Mesmo com o roteamento ligado, a regra de segurança isola a VLAN 30 (Visitantes) para ela nunca alcançar a rede interna da empresa.`;
    }
    // sem-vlan
    const quebrado = va === null ? A : B;
    const p = portas[quebrado.porta];
    if (quebrado.ssid) {
      return `Bloqueado: ${quebrado.nome} ficou sem rede. A porta ${fmtPorta(quebrado.porta)} (AP Teto) está em modo Access na VLAN ${p.vlan}, então ela derruba o Wi-Fi ${quebrado.ssid}. Mude a porta ${fmtPorta(quebrado.porta)} para Trunk.`;
    }
    return `Bloqueado: ${quebrado.nome} ficou sem rede porque a porta ${fmtPorta(quebrado.porta)} está em modo Trunk. Computadores, impressoras e câmeras comuns precisam de porta Access.`;
  };

  const desenhar = (focoSel = null) => {
    // 1. Painel frontal das 8 portas
    const portasHtml = [1, 2, 3, 4, 5, 6, 7, 8].map(n => {
      const p = portas[n];
      const devs = APARELHOS.filter(a => a.porta === n);
      const ocupado = devs.length > 0;
      const algumQuebrado = devs.some(a => vlanDe(a, portas) === null);
      const ledCls = !ocupado ? '' : algumQuebrado ? 'alerta' : 'on';
      const cor = p.modo === 'access' ? VLANS[p.vlan][1] : '';
      const tag = p.modo === 'trunk' ? 'TRUNK' : `V${p.vlan}`;
      const devNome = PORTA_ROTULO[n];

      return `<button type="button" class="vl-porta" data-porta="${n}" aria-pressed="${portaSel === n}" aria-label="Porta ${fmtPorta(n)}, ${devNome}, ${p.modo === 'trunk' ? 'modo Trunk' : `VLAN ${p.vlan}`}">
        <span class="vl-p-cab"><span>${fmtPorta(n)}</span><i class="vl-led ${ledCls}" aria-hidden="true"></i></span>
        <span class="vl-rj45" aria-hidden="true">
          <span class="vl-rj45-pinos"><i></i><i></i><i></i><i></i><i></i><i></i></span>
        </span>
        <span class="vl-faixa${p.modo === 'trunk' ? ' trunk' : ''}"${cor ? ` style="--vc:${cor}"` : ''}></span>
        <span class="vl-p-tag${p.modo === 'trunk' ? ' trunk' : ''}">${tag}</span>
        <span class="vl-p-dev${ocupado ? '' : ' livre'}">${esc(devNome)}</span>
      </button>`;
    }).join('');

    const legendaHtml = Object.entries(VLANS).map(([v, [nome, cor]]) =>
      `<span class="vl-leg-item"><i class="vl-leg-cor" style="--vc:${cor}"></i>VLAN ${v} · ${esc(nome)}</span>`
    ).join('') + `<span class="vl-leg-item"><i class="vl-leg-cor trunk"></i>Trunk (802.1Q)</span>`;

    // 2. Inspector da porta selecionada
    const pSel = portas[portaSel];
    const devsSel = APARELHOS.filter(a => a.porta === portaSel);
    const descPorta = portaSel === 8
      ? 'AP Teto · Wi-Fi Empresa (VLAN 10) e Visitantes (VLAN 30)'
      : devsSel.length
        ? devsSel.map(d => d.nome).join(', ')
        : 'Porta livre (nenhum cabo conectado)';

    const pillsVlanHtml = Object.entries(VLANS).map(([v, [nome, cor]]) =>
      `<button type="button" class="vl-pill" data-set-vlan="${v}" style="--vc:${cor}" aria-pressed="${pSel.vlan === +v}">
        <i class="vl-pill-dot" aria-hidden="true"></i>
        <span>VLAN ${v} · ${esc(nome)}</span>
      </button>`
    ).join('');

    let avisoPorta = '';
    if (portaSel === 8 && pSel.modo === 'access') {
      avisoPorta = `<div class="vl-aviso-porta"><b>Atenção:</b> este AP transmite duas redes Wi-Fi (VLAN 10 e VLAN 30). Em modo Access na VLAN ${pSel.vlan}, uma delas fica sem rede. Troque para <b>Trunk</b>.</div>`;
    } else if (portaSel !== 8 && devsSel.length && pSel.modo === 'trunk') {
      avisoPorta = `<div class="vl-aviso-porta"><b>Atenção:</b> ${esc(devsSel[0].nome)} não entende etiquetas 802.1Q. Em modo Trunk, ele perde a conexão. Use modo <b>Access</b>.</div>`;
    }

    // 3. Testador visual de comunicacao
    const A = APARELHOS.find(a => a.id === de);
    const B = APARELHOS.find(a => a.id === para);
    const va = vlanDe(A, portas);
    const vb = vlanDe(B, portas);
    const mesmo = A.id === B.id;
    const r = alcanca(A, B, portas, { roteamento: rot });

    const listaDev = (lado, atual) => APARELHOS.map(a => {
      const v = vlanDe(a, portas);
      const chip = v
        ? `<span class="vl-dev-chip" style="--vc:${VLANS[v][1]}">V${v}</span>`
        : `<span class="vl-dev-chip sem">sem rede</span>`;
      return `<button type="button" class="vl-dev-btn" data-${lado}="${a.id}" aria-pressed="${a.id === atual}">
        <span>${esc(a.nome)}</span>
        ${chip}
      </button>`;
    }).join('');

    // Diagrama de caminho
    const precFw = !mesmo && va !== null && vb !== null && va !== vb;
    const noAEstado = va === null ? 'erro' : r.ok ? 'ok' : '';
    const noBEstado = vb === null ? 'erro' : r.ok ? 'ok' : '';
    const seta1Bloq = va === null;
    const setaFwBloq = precFw && !r.ok;
    const setaUltBloq = vb === null || (!precFw && !r.ok && !mesmo);

    const noSwTxt = `Porta ${fmtPorta(A.porta)} / ${fmtPorta(B.porta)}`;
    const noFwTxt = !rot ? 'Roteamento OFF' : r.motivo === 'bloqueado' ? 'Regra bloqueia V30' : 'Roteamento ON';
    const noFwCls = !precFw ? '' : r.ok ? 'ok' : 'erro';

    const caminhoHtml = `
      <div class="vl-no ${noAEstado}">
        <strong>${esc(A.nome)}</strong>
        <span>${va ? `VLAN ${va} · ${VLANS[va][0]}` : 'Sem VLAN'}</span>
      </div>
      <span class="vl-seta${seta1Bloq ? ' bloqueio' : ''}" aria-hidden="true">${seta1Bloq ? '×' : '→'}</span>
      <div class="vl-no ${!seta1Bloq && r.ok ? 'ok' : ''}">
        <strong>Switch SW-01</strong>
        <span>${noSwTxt}</span>
      </div>
      ${precFw ? `
        <span class="vl-seta${setaFwBloq ? ' bloqueio' : ''}" aria-hidden="true">${setaFwBloq ? '×' : '→'}</span>
        <div class="vl-no ${noFwCls}">
          <strong>Firewall</strong>
          <span>${noFwTxt}</span>
        </div>
      ` : ''}
      <span class="vl-seta${setaUltBloq || setaFwBloq ? ' bloqueio' : ''}" aria-hidden="true">${setaUltBloq || setaFwBloq ? '×' : '→'}</span>
      <div class="vl-no ${noBEstado}">
        <strong>${esc(B.nome)}</strong>
        <span>${vb ? `VLAN ${vb} · ${VLANS[vb][0]}` : 'Sem VLAN'}</span>
      </div>
    `;

    const badgeCls = mesmo ? 'igual' : r.ok ? 'ok' : 'nao';
    const badgeTxt = mesmo ? 'Mesmo aparelho' : r.ok ? 'Comunica' : 'Bloqueado';

    host.innerHTML = `<div class="vl-wrap">
      <div class="vl-switch">
        <div class="vl-sw-topo">
          <div class="vl-sw-marca">
            <div>
              <div class="vl-sw-nome">SW-01 · 8P GIGABIT MANAGED</div>
              <div class="vl-sw-sub">Clique em uma porta para configurar Access ou Trunk</div>
            </div>
          </div>
          <div class="vl-sw-leds">
            <span><i></i>PWR</span>
            <span><i class="amber"></i>SYS</span>
            <button type="button" class="vl-reset" data-vl-reset>Restaurar cenário</button>
          </div>
        </div>
        <div class="vl-portas" role="group" aria-label="Portas do switch">${portasHtml}</div>
        <div class="vl-legenda">${legendaHtml}</div>
      </div>

      <div class="vl-grid">
        <div class="vl-insp">
          <div class="vl-insp-cab">
            <div>
              <h3 class="vl-insp-tit">Porta ${fmtPorta(portaSel)}</h3>
              <p class="vl-insp-sub">${esc(descPorta)}</p>
            </div>
            <span class="vl-badge-porta">${pSel.modo === 'trunk' ? 'TRUNK' : `VLAN ${pSel.vlan}`}</span>
          </div>

          <div class="vl-campo">
            <p class="nb-rotulo">Modo da porta</p>
            <div class="vl-modo-seg" role="group" aria-label="Modo da porta ${fmtPorta(portaSel)}">
              <button type="button" data-set-modo="access" aria-pressed="${pSel.modo === 'access'}">
                <strong>Access</strong>
                <span>1 VLAN</span>
              </button>
              <button type="button" data-set-modo="trunk" aria-pressed="${pSel.modo === 'trunk'}">
                <strong>Trunk</strong>
                <span>várias VLANs</span>
              </button>
            </div>
          </div>

          ${pSel.modo === 'access' ? `
            <div class="vl-campo">
              <p class="nb-rotulo">VLAN desta porta</p>
              <div class="vl-pills" role="group" aria-label="VLAN da porta ${fmtPorta(portaSel)}">${pillsVlanHtml}</div>
            </div>
          ` : `
            <div class="vl-trunk-box">
              <strong>Tagging 802.1Q ativo</strong>
              Esta porta carrega todas as VLANs com etiqueta no mesmo cabo. Ideal para ligar access points, outros switches e o firewall.
            </div>
          `}

          ${avisoPorta}

          <div class="vl-fw-card${rot ? ' ativo' : ''}">
            <div class="vl-fw-txt">
              <strong>Roteamento no Firewall entre VLANs</strong>
              <span>${rot ? 'Ligado: redes internas se falam; Visitantes (VLAN 30) segue isolada.' : 'Desligado: cada VLAN fica completamente isolada das outras.'}</span>
            </div>
            <button type="button" class="vl-switch-btn" role="switch" aria-checked="${rot}" aria-label="Roteamento no Firewall entre VLANs" data-fw-toggle></button>
          </div>
        </div>

        <div class="vl-teste">
          <div class="vl-teste-cab">
            <h3>Testador de comunicação</h3>
            <span class="vl-status-badge ${badgeCls}" aria-live="polite">${badgeTxt}</span>
          </div>

          <div class="vl-seletores">
            <div class="vl-lista-box">
              <p class="nb-rotulo">Origem</p>
              <div class="vl-devs" role="group" aria-label="Aparelho de origem">${listaDev('de', de)}</div>
            </div>
            <div class="vl-lista-box">
              <p class="nb-rotulo">Destino</p>
              <div class="vl-devs" role="group" aria-label="Aparelho de destino">${listaDev('para', para)}</div>
            </div>
          </div>

          <div class="vl-caminho" aria-label="Caminho do pacote">${caminhoHtml}</div>

          <p class="vl-explica ${mesmo ? '' : r.ok ? 'ok' : 'nao'}" aria-live="polite">${esc(explicarResultado(A, B, r, va, vb))}</p>
        </div>
      </div>
    </div>`;

    if (focoSel) $(focoSel, host)?.focus();
  };

  host.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.porta) {
      portaSel = Number(btn.dataset.porta);
      desenhar(`[data-porta="${portaSel}"]`);
      return;
    }
    if (btn.dataset.setModo) {
      portas[portaSel].modo = btn.dataset.setModo;
      if (btn.dataset.setModo === 'access' && !portas[portaSel].vlan) portas[portaSel].vlan = 10;
      desenhar(`[data-set-modo="${btn.dataset.setModo}"]`);
      return;
    }
    if (btn.dataset.setVlan) {
      portas[portaSel].vlan = Number(btn.dataset.setVlan);
      desenhar(`[data-set-vlan="${btn.dataset.setVlan}"]`);
      return;
    }
    if (btn.hasAttribute('data-fw-toggle')) {
      rot = !rot;
      desenhar('[data-fw-toggle]');
      return;
    }
    if (btn.dataset.de) {
      de = btn.dataset.de;
      desenhar(`[data-de="${de}"]`);
      return;
    }
    if (btn.dataset.para) {
      para = btn.dataset.para;
      desenhar(`[data-para="${para}"]`);
      return;
    }
    if (btn.hasAttribute('data-vl-reset')) {
      portas = structuredClone(INICIAL_PORTAS);
      portaSel = 8;
      rot = false;
      de = 'fin1';
      para = 'vis';
      desenhar('[data-vl-reset]');
    }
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

// ---------- Calculadora visual de Sub-rede / CIDR ("Curral de IPs") ----------
export function montarCalcSubrede() {
  document.querySelectorAll('[data-calc-subrede]').forEach(el => {
    if (el.dataset.csMontado) return;
    el.dataset.csMontado = '1';
    const estado = { ip: '192.168.0.27', cidr: 24, ipDestino: '192.168.0.50' };
    const PRESETS = [
      ['192.168.0.27', 24, '192.168.0.50', 'Escritório (/24 · 254 PCs)'],
      ['192.168.0.10', 23, '192.168.1.40', 'Auditório (/23 · 510 PCs)'],
      ['10.10.20.5', 26, '10.10.20.70', 'Setor pequeno (/26 · 62 PCs)'],
      ['172.16.1.1', 30, '172.16.1.2', 'Link ponto a ponto (/30 · 2 IPs)'],
    ];
    el.className = 'calc-subrede';
    el.innerHTML = `<div class="cs-cab">
        <div>
          <span class="cs-tag">Interativo · Curral de IPs</span>
          <h3>Calculadora visual de Sub-rede (CIDR)</h3>
        </div>
        <div class="cs-presets">${PRESETS.map(([ip, c, dest, rot]) => `<button type="button" class="bt claro peq" data-cs-preset="${ip}/${c}|${dest}">${rot}</button>`).join('')}</div>
      </div>
      <div class="cs-entradas">
        <label>Endereço IPv4
          <input type="text" data-cs-ip value="${estado.ip}" inputmode="decimal" spellcheck="false" autocomplete="off">
        </label>
        <label>Máscara (CIDR): <strong data-cs-cidr-val>/${estado.cidr}</strong>
          <input type="range" data-cs-cidr min="16" max="30" step="1" value="${estado.cidr}">
        </label>
      </div>
      <div class="cs-bits" data-cs-bits aria-live="polite"></div>
      <div class="cs-grade" data-cs-grade aria-live="polite"></div>
      <div class="cs-comp">
        <div class="cs-comp-cab">
          <div>
            <h4>Estão na mesma sub-rede?</h4>
            <p>Teste se o seu PC conversa direto pelo <strong>Switch</strong> ou precisa sair pelo <strong>Gateway (Roteador)</strong>.</p>
          </div>
          <div class="cs-comp-presets">
            <button type="button" class="bt claro peq" data-cs-dest="192.168.0.50">Impressora (.0.50)</button>
            <button type="button" class="bt claro peq" data-cs-dest="192.168.1.50">Outro setor (.1.50)</button>
            <button type="button" class="bt claro peq" data-cs-dest="8.8.8.8">Internet (8.8.8.8)</button>
          </div>
        </div>
        <div class="cs-comp-linha">
          <label>IP de destino
            <input type="text" data-cs-dest-ip value="${estado.ipDestino}" inputmode="decimal" spellcheck="false" autocomplete="off">
          </label>
          <div class="cs-comp-res" data-cs-comp-res aria-live="polite"></div>
        </div>
      </div>`;

    const inpIp = el.querySelector('[data-cs-ip]');
    const inpCidr = el.querySelector('[data-cs-cidr]');
    const lblCidr = el.querySelector('[data-cs-cidr-val]');
    const bitsEl = el.querySelector('[data-cs-bits]');
    const gradeEl = el.querySelector('[data-cs-grade]');
    const inpDest = el.querySelector('[data-cs-dest-ip]');
    const compResEl = el.querySelector('[data-cs-comp-res]');

    const renderOctetosBin = r => {
      let bitIdx = 0;
      return r.octetosBin.map((oct, idx) => {
        const spans = [...oct].map(b => {
          const cls = bitIdx < r.prefixo ? 'rede' : 'host';
          bitIdx++;
          return `<i class="${cls}">${b}</i>`;
        }).join('');
        const dec = r.ip.split('.')[idx];
        return `<span class="cs-oct"><small>${dec}</small><b>${spans}</b></span>`;
      }).join('<span class="cs-ponto" aria-hidden="true">.</span>');
    };

    const render = () => {
      lblCidr.textContent = '/' + estado.cidr;
      const r = calcularSubrede(estado.ip, estado.cidr);
      if (!r) {
        bitsEl.innerHTML = '';
        gradeEl.innerHTML = '<p class="cs-erro">Digite um IPv4 válido com 4 números entre 0 e 255 (ex.: <code>192.168.0.27</code>).</p>';
        compResEl.innerHTML = '<p class="cs-erro">Corrija o endereço IPv4 principal acima para comparar.</p>';
        return;
      }
      const pctRede = Math.round((r.prefixo / 32) * 100);
      bitsEl.innerHTML = `<div class="cs-barra-cab">
          <span><strong>${r.prefixo} bits</strong> de rede (nome da rua)</span>
          <span><strong>${r.bitsHost} bits</strong> de host (casas no curral)</span>
        </div>
        <div class="cs-barra" aria-hidden="true">
          <i class="cs-b-rede" style="width:${pctRede}%"></i>
          <i class="cs-b-host" style="width:${100 - pctRede}%"></i>
        </div>
        <div class="cs-octetos" aria-label="Representação em bits de rede e host">${renderOctetosBin(r)}</div>`;
      gradeEl.innerHTML = `<div class="cs-card"><span>Máscara decimal</span><code>${r.mascara}</code></div>
        <div class="cs-card destaque"><span>Máquinas úteis no curral</span><strong>${r.uteis.toLocaleString('pt-BR')}</strong></div>
        <div class="cs-card"><span>Endereço de rede (placa)</span><code>${r.rede}/${r.prefixo}</code></div>
        <div class="cs-card"><span>Broadcast (grito geral)</span><code>${r.broadcast}</code></div>
        <div class="cs-card largo"><span>Faixa útil (primeiro ao último aparelho)</span><code>${r.primeiroHost} até ${r.ultimoHost}</code></div>`;

      const comp = mesmaSubrede(estado.ip, estado.ipDestino, estado.cidr);
      if (!comp) {
        compResEl.className = 'cs-comp-res erro';
        compResEl.innerHTML = '<strong>IP de destino inválido</strong><span>Digite 4 números de 0 a 255 (ex.: <code>192.168.0.50</code>).</span>';
      } else if (comp.mesma) {
        compResEl.className = 'cs-comp-res mesma';
        compResEl.innerHTML = `<strong>Mesma sub-rede · Switch direto</strong><span>Tanto <code>${comp.ipA}</code> quanto <code>${comp.ipB}</code> pertencem à rede <code>${comp.redeA}/${comp.prefixo}</code>. O pacote vai direto pelo switch, sem precisar do gateway.</span>`;
      } else {
        compResEl.className = 'cs-comp-res diferente';
        compResEl.innerHTML = `<strong>Sub-redes diferentes · Via Gateway</strong><span><code>${comp.ipA}</code> está na rede <code>${comp.redeA}/${comp.prefixo}</code> e <code>${comp.ipB}</code> está em <code>${comp.redeB}/${comp.prefixo}</code>. O PC entrega o pacote ao roteador/gateway.</span>`;
      }
    };

    inpIp.addEventListener('input', () => { estado.ip = inpIp.value; render(); });
    inpCidr.addEventListener('input', () => { estado.cidr = Number(inpCidr.value); render(); });
    inpDest.addEventListener('input', () => { estado.ipDestino = inpDest.value; render(); });
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-cs-preset]');
      if (b) {
        const [redeParte, dest] = b.dataset.csPreset.split('|');
        const [ip, c] = redeParte.split('/');
        estado.ip = ip;
        estado.cidr = Number(c);
        estado.ipDestino = dest;
        inpIp.value = ip;
        inpCidr.value = String(estado.cidr);
        inpDest.value = dest;
        render();
        return;
      }
      const d = e.target.closest('[data-cs-dest]');
      if (d) {
        estado.ipDestino = d.dataset.csDest;
        inpDest.value = estado.ipDestino;
        render();
      }
    });
    render();
  });
}
