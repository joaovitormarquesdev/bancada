// Laboratório de access point: o aparelho por dentro e o andar com mapa de sinal, os dois em 3D (three/ap3d.js).
import './rackBuilder.css';
import './apLab.css';
import * as THREE from 'three';
import { PARTES, montarAparelho, montarAndar } from './three/ap3d.js';
import { SALA, NOMES, MISSOES, sinalEm, cobertura, velocidade } from './apSalaRegras.js';
import { BOM } from './sinalWifi.js';
import { evento } from './analytics.js';
import { criarBalao } from './three/balao.js';

export function montarApLab(cena, painel, modos) {
  let modo = 'dentro', vista = null, parte = null;
  const s = { banda: 5, aps: SALA.ap.map(a => ({ ...a })), pessoa: { ...SALA.lugares.recepcao }, missao: 0, feita: false };
  const q = sel => painel.querySelector(sel), palco = cena.host.parentElement;
  // por dentro: o balão cola no nome da peça. No andar: a missão fica no alto da cena, longe do que se arrasta
  const balao = criarBalao(palco, { alvos: () => { const t = palco.getBoundingClientRect(); return [palco.querySelector(`.ap-etq[data-parte="${parte ?? 'tampa'}"]`), { left: t.left + t.width * 0.36, top: t.top, width: t.width * 0.28, height: t.height * 0.9, leve: true }]; }, sumir: () => modo !== 'dentro' || cena.tweens.length > 0 });
  const quadro = document.createElement('div'); quadro.className = 'balao ap-missao'; quadro.setAttribute('role', 'status'); quadro.hidden = true; palco.append(quadro);

  // ---------- por dentro ----------
  function telaDentro() {
    quadro.hidden = true;
    painel.innerHTML = `<div class="rk-botoes"><button type="button" class="forte" data-abrir></button></div><div class="ap-partes" role="group" aria-label="Peças">${PARTES.map(p => `<button type="button" data-parte="${p.id}">${p.nome}</button>`).join('')}</div>`;
    vista = montarAparelho(cena, { aoEscolher: escolher }); escolher(null); abrir(true);
  }
  function abrir(on) { vista.abrir(on ? 1 : 0); q('[data-abrir]').textContent = on ? 'Fechar o aparelho' : 'Abrir o aparelho'; q('[data-abrir]').dataset.abrir = on ? '0' : '1'; }
  function escolher(id) {
    parte = id === parte ? null : id; vista.selecionar(parte);
    const p = PARTES.find(x => x.id === parte);
    balao.escrever(p ? `<h3>${p.nome}</h3><p>${p.texto}</p>` : '<h3>O que tem dentro</h3><p>Clique em uma peça para ver o que ela faz. Arraste o fundo para girar.</p>', true);
    painel.querySelectorAll('[data-parte]').forEach(b => { if (b.dataset.parte === parte) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    if (p && !vista.aberto) abrir(true);
  }

  // ---------- no andar ----------
  function telaAndar() {
    quadro.hidden = false;
    painel.innerHTML = `<div class="ap-ops"><section><span id="ap-l1">Faixa</span><div role="group" aria-labelledby="ap-l1"><button type="button" data-banda="24">2,4 GHz</button><button type="button" data-banda="5">5 GHz</button></div></section>
      <section><span id="ap-l4">Access points</span><div role="group" aria-labelledby="ap-l4">${[1, 2, 3].map(n => `<button type="button" data-qtd="${n}">${n}</button>`).join('')}</div></section>
      <section><span id="ap-l2">Potência</span><div role="group" aria-labelledby="ap-l2"><button type="button" data-pot="baixa">Baixa</button><button type="button" data-pot="media">Média</button><button type="button" data-pot="alta">Alta</button></div></section>
      <section><span id="ap-l3">Levar a pessoa</span><div role="group" aria-labelledby="ap-l3">${Object.entries(NOMES).map(([id, n]) => `<button type="button" data-lugar="${id}">${n}</button>`).join('')}</div></section></div>`;
    vista = montarAndar(cena, { aoMover: mover }); missao(); atualizar(true);
  }
  function missao(classe = '') {
    const m = MISSOES[s.missao];
    quadro.innerHTML = `${m ? (s.feita ? `<h3>Feito</h3><p>${typeof m.fim === 'function' ? m.fim(s) : m.fim}</p><div class="rk-botoes"><button type="button" class="forte" data-prox>${s.missao + 1 < MISSOES.length ? 'Próxima missão' : 'Concluir'}</button></div>`
      : `<h3><span>${s.missao + 1} de ${MISSOES.length}</span> ${m.titulo}</h3><p>${m.texto}</p>`)
      : '<h3>Escritório coberto</h3><p>Agora é livre. Suba a potência, troque a faixa e veja o que cada parede faz com o sinal.</p>'}<div class="ap-cob"><i></i><b data-n="cob"></b> do piso com sinal bom</div>`;
    quadro.classList.toggle('feita', Boolean(m && s.feita)); quadro.classList.remove('entra'); if (classe) { void quadro.offsetWidth; quadro.classList.add('entra'); } medidor();
  }
  function medidor() { const c = quadro.querySelector('.ap-cob'); if (!c || s.cobre === undefined) return; const v = Math.round(s.cobre * 100); c.style.setProperty('--v', `${v}%`); c.querySelector('b').textContent = `${v}%`; }
  function atualizar(mapa) {
    const sinal = sinalEm(s.aps, s.pessoa, s.banda); s.dbm = sinal.dbm;
    if (mapa) s.cobre = cobertura(s.aps, s.banda);
    vista.desenhar({ aps: s.aps, pessoa: s.pessoa, banda: s.banda, sinal, mapa, qualidade: `${s.dbm >= -55 ? 'chamada perfeita' : s.dbm >= BOM ? 'chamada boa' : s.dbm >= -75 ? 'chamada travando' : 'quase sem sinal'}, ${velocidade(s.dbm, s.banda)} Mb/s` });
    medidor();
    const liga = (sel, on) => painel.querySelectorAll(sel).forEach(b => b.setAttribute('aria-pressed', String(on(b.dataset))));
    liga('[data-banda]', d => +d.banda === s.banda); liga('[data-pot]', d => d.pot === s.aps[0].potencia); liga('[data-qtd]', d => +d.qtd === s.aps.length);
    liga('[data-lugar]', d => SALA.lugares[d.lugar].x === s.pessoa.x && SALA.lugares[d.lugar].y === s.pessoa.y);
  }
  function conferir() { if (!s.feita && MISSOES[s.missao]?.ok(s)) { s.feita = true; missao('novo'); evento('ap_missao', { missao: s.missao + 1 }); } }
  function mover(i, p, fim) { if (p) { if (i >= 0) Object.assign(s.aps[i], p); else s.pessoa = p; atualizar(i >= 0); } if (fim) conferir(); }
  // a pessoa anda até o lugar, para dar para ver o sinal mudando no caminho
  function levar(para) { const de = { ...s.pessoa }; cena.pararTweens(); cena.tween(1, k => { if (modo !== 'andar') return; s.pessoa = k === 1 ? { ...para } : { x: de.x + (para.x - de.x) * k, y: de.y + (para.y - de.y) * k }; atualizar(false); }).then(() => { if (modo === 'andar') conferir(); }); }

  const trocar = m => { modo = m; cena.pararTweens(); parte = null; modos.querySelectorAll('[data-ap-modo]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.apModo === m))); if (m === 'dentro') telaDentro(); else telaAndar(); };
  const cliqueModo = e => { const b = e.target.closest('[data-ap-modo]'); if (b && b.dataset.apModo !== modo) trocar(b.dataset.apModo); };
  const clique = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.parte) escolher(d.parte); else if (d.abrir) { if (d.abrir === '0' && parte) escolher(null); abrir(d.abrir === '1'); }
    else if ('prox' in d) { s.missao += 1; s.feita = false; missao('novo'); conferir(); }
    else if (d.lugar) levar(SALA.lugares[d.lugar]);
    else {
      if (d.banda) s.banda = +d.banda; if (d.pot) s.aps.forEach(a => { a.potencia = d.pot; });
      if (d.qtd) { while (s.aps.length > +d.qtd) s.aps.pop(); while (s.aps.length < +d.qtd) s.aps.push({ ...SALA.novos[s.aps.length - 1], potencia: s.aps[0].potencia }); }
      atualizar(true); conferir();
    }
  };
  // arrastar peças tem prioridade sobre girar a câmera
  const raio = new THREE.Raycaster(), tela = cena.host; let arrasta = false, x0 = 0, y0 = 0;
  const mirar = e => { const r = tela.getBoundingClientRect(); raio.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cena.camera); return raio; };
  const baixa = e => { x0 = e.clientX; y0 = e.clientY; if (modo !== 'andar' || !vista.toque(mirar(e))) return; arrasta = true; cena.pararTweens(); cena.controles.enabled = false; tela.setPointerCapture(e.pointerId); e.stopPropagation(); e.preventDefault(); };
  const move = e => { if (arrasta) { vista.arrasta(mirar(e)); e.stopPropagation(); } else if (modo === 'andar' && !e.buttons) tela.style.cursor = vista.pegavel(mirar(e)) ? 'grab' : ''; };
  const sobe = e => { if (arrasta) { arrasta = false; cena.controles.enabled = true; vista.solta(); } else if (modo === 'dentro' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) vista.toque(mirar(e)); };
  const eventos = [['pointerdown', baixa], ['pointermove', move], ['pointerup', sobe], ['pointercancel', sobe]];
  eventos.forEach(([n, f]) => tela.addEventListener(n, f, true)); painel.addEventListener('click', clique); quadro.addEventListener('click', clique); modos.addEventListener('click', cliqueModo);
  trocar('dentro');
  return () => { eventos.forEach(([n, f]) => tela.removeEventListener(n, f, true)); painel.removeEventListener('click', clique); modos.removeEventListener('click', cliqueModo); painel.replaceChildren(); balao.destruir(); quadro.remove(); };
}
