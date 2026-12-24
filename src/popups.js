import './popups.css';

const GH_URL = 'https://github.com/joaovitormarquesdev/bancada';

const lerLocal = k => { try { return localStorage.getItem(k); } catch { return null; } };
const salvarLocal = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };
const lerSessao = k => { try { return sessionStorage.getItem(k); } catch { return null; } };
const salvarSessao = (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* sem armazenamento */ } };

let modalAtual = null;

function abrirModal({ classe = '', tituloId, html, aoFechar }) {
  if (modalAtual) modalAtual.fechar();
  const anterior = document.activeElement;

  const bg = document.createElement('div');
  bg.className = 'pop-bg';
  bg.setAttribute('role', 'dialog');
  bg.setAttribute('aria-modal', 'true');
  bg.setAttribute('aria-labelledby', tituloId);

  const cx = document.createElement('div');
  cx.className = 'pop-cx' + (classe ? ' ' + classe : '');
  cx.innerHTML = `<button type="button" class="pop-fechar" aria-label="Fechar aviso">
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 2.5l9 9M11.5 2.5l-9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
  </button>${html}`;
  bg.appendChild(cx);

  let fechado = false;
  function fechar(motivo = 'fechar') {
    if (fechado) return;
    fechado = true;
    document.removeEventListener('keydown', onKey);
    bg.remove();
    if (modalAtual?.bg === bg) modalAtual = null;
    aoFechar?.(motivo);
    if (anterior && typeof anterior.focus === 'function' && anterior.isConnected) {
      anterior.focus({ preventScroll: true });
    }
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      fechar('esc');
    }
  }

  bg.addEventListener('click', e => {
    if (e.target === bg) fechar('backdrop');
  });
  cx.querySelector('.pop-fechar')?.addEventListener('click', () => fechar('botao-x'));
  document.addEventListener('keydown', onKey);

  document.body.appendChild(bg);
  modalAtual = { bg, fechar };

  const focoInicial = cx.querySelector('.bt, a, button:not(.pop-fechar)');
  if (focoInicial) focoInicial.focus({ preventScroll: true });

  return { cx, fechar };
}

export function montarPopupCelular() {
  const ehMobile = window.innerWidth <= 768
    && ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 640);
  if (!ehMobile) return;
  if (lerSessao('bancada-aviso-mobile') || lerLocal('bancada-aviso-mobile-nao')) return;

  const { cx, fechar } = abrirModal({
    tituloId: 'pop-mobile-tit',
    html: `
      <div class="pop-ico" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="4" width="20" height="13" rx="2"/>
          <path d="M8 21h8M12 17v4"/>
        </svg>
      </div>
      <h2 id="pop-mobile-tit">Melhor experiência no computador</h2>
      <p>O Bancada foi pensado para ser estudado no computador (PC ou notebook). Os simuladores 3D, a BIOS, o Active Directory e o terminal funcionam muito melhor em tela maior, mas você pode continuar navegando pelo celular normalmente.</p>
      <div class="pop-acoes">
        <button type="button" class="bt" data-pop-ok>Entendi, continuar no celular</button>
        <div class="pop-sub-acoes">
          <button type="button" class="pop-link" data-pop-nao>Não mostrar novamente</button>
        </div>
      </div>
    `,
    aoFechar: () => {
      salvarSessao('bancada-aviso-mobile', '1');
    },
  });

  cx.querySelector('[data-pop-ok]')?.addEventListener('click', () => {
    salvarSessao('bancada-aviso-mobile', '1');
    fechar('ok');
  });

  cx.querySelector('[data-pop-nao]')?.addEventListener('click', () => {
    salvarLocal('bancada-aviso-mobile-nao', '1');
    salvarSessao('bancada-aviso-mobile', '1');
    fechar('nao-mostrar');
  });
}

export function notificarAulaConcluida(totalConcluidas) {
  if (lerLocal('bancada-gh-star-ok')) return;
  if (lerSessao('bancada-gh-star-sessao')) return;

  const deveMostrar = totalConcluidas === 2 || (totalConcluidas > 2 && (totalConcluidas - 2) % 4 === 0);
  if (!deveMostrar) return;

  salvarSessao('bancada-gh-star-sessao', '1');

  const { cx, fechar } = abrirModal({
    classe: 'pop-star',
    tituloId: 'pop-star-tit',
    html: `
      <div class="pop-ico" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.4l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.2l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.4z"/>
        </svg>
      </div>
      <h2 id="pop-star-tit">${totalConcluidas} aulas concluídas. Está ajudando?</h2>
      <p>Uma estrela no GitHub leva um clique e faz o Bancada aparecer para mais gente que está começando.</p>
      <div class="pop-acoes">
        <a class="bt bt-star" href="${GH_URL}" target="_blank" rel="noopener" data-pop-star>Dar uma estrela no GitHub</a>
        <a class="bt claro" href="#apoie" data-pop-cafe>Pagar um café por Pix</a>
        <div class="pop-sub-acoes">
          <button type="button" class="pop-link" data-pop-agora-nao>Agora não</button>
          <button type="button" class="pop-link" data-pop-ja-dei>Já dei, não mostrar mais</button>
        </div>
      </div>
    `,
  });

  cx.querySelector('[data-pop-star]')?.addEventListener('click', () => {
    salvarLocal('bancada-gh-star-ok', '1');
    fechar('star');
  });

  cx.querySelector('[data-pop-cafe]')?.addEventListener('click', () => fechar('cafe'));

  cx.querySelector('[data-pop-agora-nao]')?.addEventListener('click', () => {
    fechar('agora-nao');
  });

  cx.querySelector('[data-pop-ja-dei]')?.addEventListener('click', () => {
    salvarLocal('bancada-gh-star-ok', '1');
    fechar('ja-dei');
  });
}
