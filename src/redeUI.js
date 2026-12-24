// Partes interativas das aulas de rede: página com índice e sub-rede.
import './redeWidgets.css';
import { calcularSubrede, mesmaSubrede } from './calcRede.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---------- página corrida com índice ----------
// <div data-abas> com <section data-aba="Nome"> dentro. As partes ficam todas visíveis, uma depois da outra,
// com um título de seção e um índice fixo ao lado que acompanha a rolagem.
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// o índice acompanha a rolagem: leva junto o caminho de volta para a trilha
const voltaDaAula = art => {
  const v = art?.querySelector('.volta');
  return v ? `<a class="indice-volta" href="${v.getAttribute('href')}">${v.textContent.replace('Voltar para ', '')}</a>` : '';
};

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
    indice.innerHTML = `${voltaDaAula(art)}<p class="indice-t">Nesta página</p><ol>${itens.map(({ sec, nome, subs }) =>
      `<li><a href="#${sec.id}" data-sec="${sec.id}">${esc(nome)}</a>${subs.length ? `<ol>${subs.map(s => `<li><a href="#${s.id}" data-sub>${esc(s.textContent)}</a></li>`).join('')}</ol>` : ''}</li>`).join('')}</ol>`;
    host.replaceChildren(corpo, indice);
    // os links do índice rolam até a parte sem trocar a rota (o hash é a rota da aula)
    indice.addEventListener('click', e => {
      const a = e.target.closest('a'); if (!a || a.classList.contains('indice-volta')) return;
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
