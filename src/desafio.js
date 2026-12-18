// Desafio final de uma trilha: cada caso traz o relato, as pistas reveladas uma a uma e as opções de onde está o problema.
// Os casos de cada trilha ficam em arquivos próprios (desafioRede.js e os outros); aqui só a tela.
import { DESAFIO as rede } from './desafioRede.js';
import { DESAFIOS } from './desafiosTrilhas.js';

const TODOS = { rede, ...DESAFIOS };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function montarUm(host, D) {
  const CASOS = D.casos, OPCOES = D.opcoes;
  let n = 0, vistas = 1, erros = [], acertos = 0, feito = false;

  function desenhar(foco) {
    if (n >= CASOS.length) {
      host.innerHTML = `<div class="dr"><div class="dr-topo"><span>Desafio final</span><b>${acertos} de ${CASOS.length} de primeira</b></div>
        <div class="dr-corpo"><h3>Você passou pelos ${CASOS.length} casos</h3><p>${acertos === CASOS.length ? 'Acertou todos de primeira. Você já pensa na ordem certa.' : esc(D.fim)}</p>
        <button type="button" class="bt" data-dr="reiniciar">Jogar de novo</button></div></div>`;
      host.querySelector('[data-dr]').focus();
      return;
    }
    const caso = CASOS[n], ps = caso.pistas;
    const linhas = ps.slice(0, vistas).map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');
    const opc = Object.entries(OPCOES).map(([id, o]) => `<button type="button" class="dr-op${erros.includes(id) ? ' errado' : ''}${feito && id === caso.resposta ? ' certo' : ''}" data-op="${id}"${feito || erros.includes(id) ? ' disabled' : ''}>${esc(o.nome)}</button>`).join('');
    const op = OPCOES[caso.resposta];
    // caso.cena escolhe o defeito da cena 3D; sem ele, vale a própria resposta quando a cena tem esse defeito
    const defeitoCena = caso.cena || (D.cena && D.cena.respostas.includes(caso.resposta) ? caso.resposta : null);
    const naCena = !!(D.cena && defeitoCena);
    host.innerHTML = `<div class="dr">
      <div class="dr-topo"><span>Desafio final · caso ${n + 1} de ${CASOS.length}</span><b>${acertos} de primeira</b></div>
      <div class="dr-corpo">
        <div class="dr-esq"><p class="dr-relato" tabindex="-1">${esc(caso.relato)}</p>
        <table class="dr-pistas"><caption>${esc(D.tituloPistas)}</caption><tbody>${linhas}</tbody></table>
        ${vistas < ps.length && !feito ? `<button type="button" class="bt claro peq" data-dr="pista">Ver a próxima pista: ${esc(ps[vistas][0])}</button>` : ''}
        </div><div class="dr-dir"><p class="dr-pergunta">${esc(D.pergunta || 'Onde está o problema?')}</p>
        <div class="dr-ops">${opc}</div>
        <div class="dr-retorno" aria-live="polite">${feito
          ? `<div class="dr-ok"><b>${erros.length ? 'Isso.' : 'Acertou de primeira.'}</b> ${esc(caso.explica)}<p class="dr-acoes">${naCena ? '<button type="button" class="bt claro peq" data-dr="cena">Ver na cena 3D</button>' : ''}<a href="#${op.aula[0]}">Revise: ${esc(op.aula[1])}</a><button type="button" class="bt" data-dr="proximo">${n + 1 < CASOS.length ? 'Próximo caso' : 'Ver resultado'}</button></p></div>`
          : erros.length ? `<div class="dr-nao"><b>Ainda não.</b> ${vistas < ps.length ? 'Veja mais uma pista antes de chutar.' : 'Releia as pistas de cima para baixo.'}</div>` : ''}</div></div>
      </div></div>`;
    if (foco) host.querySelector(foco)?.focus();
  }

  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const caso = CASOS[n];
    if (b.dataset.op) {
      if (b.dataset.op === caso.resposta) { feito = true; vistas = caso.pistas.length; if (!erros.length) acertos++; desenhar('[data-dr="proximo"]'); }
      else { erros.push(b.dataset.op); desenhar(vistas < caso.pistas.length ? '[data-dr="pista"]' : '.dr-op:not([disabled])'); }
    } else if (b.dataset.dr === 'pista') { vistas++; desenhar('[data-dr="pista"]'); }
    else if (b.dataset.dr === 'proximo') { n++; vistas = 1; erros = []; feito = false; desenhar('.dr-relato'); }
    else if (b.dataset.dr === 'reiniciar') { n = 0; vistas = 1; erros = []; feito = false; acertos = 0; desenhar('[data-dr="pista"]'); }
    else if (b.dataset.dr === 'cena') {
      // o mesmo defeito na cena 3D da aula
      const lab = (host.closest('article') || document).querySelector(`[data-animada="${D.cena.animada}"]`);
      if (!lab) return;
      lab.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // a cena só carrega quando aparece na tela: espera os casos dela existirem
      let tentativas = 0;
      const marcar = () => {
        const radio = lab.querySelector(`input[value="${caso.cena || caso.resposta}"]`);
        if (!radio) { if (++tentativas < 30) setTimeout(marcar, 150); return; }
        radio.checked = true; radio.dispatchEvent(new Event('change', { bubbles: true }));
        const irMedida = lab.querySelector('.def-ir');
        if (irMedida && !irMedida.hidden) irMedida.querySelector('button').click();
      };
      marcar();
    }
  });
  desenhar();
}

export function montarDesafios(raiz = document) {
  for (const host of raiz.querySelectorAll('[data-desafio]')) {
    const D = TODOS[host.dataset.desafio];
    if (!D || host.dataset.montado === '1') continue;
    host.dataset.montado = '1';
    montarUm(host, D);
  }
}
