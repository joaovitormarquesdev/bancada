// Mini-desafio interativo de crimpagem T568A ("Monte você mesmo") + Testador de Cabo RJ45.
import './crimparSim.css';

const T568A = [
  { id: 'bv', nome: 'Branco/Verde',   sigla: 'B/Vd', classe: 'cor-bv' },
  { id: 'v',  nome: 'Verde',          sigla: 'Vd',   classe: 'cor-v'  },
  { id: 'bl', nome: 'Branco/Laranja', sigla: 'B/Lr', classe: 'cor-bl' },
  { id: 'a',  nome: 'Azul',           sigla: 'Az',   classe: 'cor-a'  },
  { id: 'ba', nome: 'Branco/Azul',    sigla: 'B/Az', classe: 'cor-ba' },
  { id: 'l',  nome: 'Laranja',        sigla: 'Lr',   classe: 'cor-l'  },
  { id: 'bm', nome: 'Branco/Marrom',  sigla: 'B/Mr', classe: 'cor-bm' },
  { id: 'm',  nome: 'Marrom',         sigla: 'Mr',   classe: 'cor-m'  },
];

const T568B_IDS = ['bl', 'l', 'bv', 'a', 'ba', 'v', 'bm', 'm'];

function embaralharFios() {
  const copia = T568A.slice();
  do {
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copia[i];
      copia[i] = copia[j];
      copia[j] = tmp;
    }
  } while (copia.every((f, idx) => f.id === T568A[idx].id));
  return copia;
}

function diagnosticarErros(ordem) {
  const ids = ordem.map(f => f.id);
  const erros = [];

  // Checa se o aluno montou T568B por engano
  const ehT568B = ids.every((id, i) => id === T568B_IDS[i]);
  if (ehT568B) {
    erros.push('Você montou no padrão T568B! Como a outra ponta está em T568A, o cabo ficou cruzado (crossover). Troque o par verde (pinos 1 e 2) com o par laranja (pinos 3 e 6).');
    return erros;
  }

  // Detecta inversoes classicas de pares
  const par12Inv = ids[0] === 'v' && ids[1] === 'bv';
  const par36Inv = ids[2] === 'l' && ids[5] === 'bl';
  const par45Inv = ids[3] === 'ba' && ids[4] === 'a';
  const par78Inv = ids[6] === 'm' && ids[7] === 'bm';

  if (par12Inv) {
    erros.push('Pino 1 e Pino 2 estão invertidos: o cabo T568A começa sempre com Branco/Verde no Pino 1 e Verde no Pino 2.');
  }
  if (par36Inv) {
    erros.push('Pino 3 e Pino 6 estão invertidos: o par laranja precisa abraçar o par azul começando pelo Branco/Laranja no Pino 3 e fechando com Laranja no Pino 6!');
  }
  if (par45Inv) {
    erros.push('Pino 4 e Pino 5 estão invertidos: no miolo do conector, o Azul sólido vem primeiro (Pino 4) e o Branco/Azul vem depois (Pino 5).');
  }
  if (par78Inv) {
    erros.push('Pino 7 e Pino 8 estão invertidos: o cabo termina com Branco/Marrom no Pino 7 e Marrom no Pino 8.');
  }

  // Se o par laranja nao estiver abracando o par azul (e nao foi apenas 3<->6 invertido)
  if (!par36Inv && (ids[2] !== 'bl' || ids[5] !== 'l')) {
    erros.push('Atenção ao par laranja: ele precisa abraçar o par azul, com Branco/Laranja no Pino 3 e Laranja no Pino 6.');
  }

  // Mapeia trocas diretas e pinos deslocados no testador
  const visitados = new Set();
  for (let i = 0; i < 8; i++) {
    if (ids[i] === T568A[i].id || visitados.has(i)) continue;
    const ondeEstaEsperado = ids.indexOf(T568A[i].id);
    if (ondeEstaEsperado >= 0 && ids[i] === T568A[ondeEstaEsperado].id) {
      visitados.add(i);
      visitados.add(ondeEstaEsperado);
      const jaExplicado =
        (i === 0 && ondeEstaEsperado === 1 && par12Inv) ||
        (i === 2 && ondeEstaEsperado === 5 && par36Inv) ||
        (i === 3 && ondeEstaEsperado === 4 && par45Inv) ||
        (i === 6 && ondeEstaEsperado === 7 && par78Inv);
      if (!jaExplicado) {
        erros.push(`Pino ${i + 1} e Pino ${ondeEstaEsperado + 1} estão trocados entre si (${T568A[i].nome} com ${T568A[ondeEstaEsperado].nome}).`);
      }
    } else {
      visitados.add(i);
      erros.push(`Pino ${i + 1} recebeu ${ordem[i].nome}, mas no T568A precisa ser ${T568A[i].nome} (no Remoto o sinal do Pino ${i + 1} acendeu no Pino ${ondeEstaEsperado + 1}).`);
    }
  }

  return erros;
}

export function montarCrimparSim(raiz = document) {
  const host = raiz.querySelector('#sim-crimpar');
  if (!host || host.dataset.crimparMontado === '1') return;
  host.dataset.crimparMontado = '1';

  let ordem = embaralharFios();
  let selecionado = null;
  let resultado = null; // null | { ok, mapaRemoto, erros }
  let timers = [];
  let testando = false;

  host.innerHTML = `
    <div class="cs-wrap">
      <div class="cs-topo">
        <div class="cs-topo-tit">
          <span class="cs-badge">Prática T568A</span>
          <h3>Monte você mesmo o conector RJ45</h3>
        </div>
        <span class="cs-sub">8 fios UTP · Trava para baixo · Pinos 1 a 8</span>
      </div>

      <div class="lab-cena cs-cena"><div class="cena-host" data-cena="c-crimpar-mv" tabindex="0" role="img" aria-label="Ponta do cabo em 3D com os oito fios na ordem que você montou, o conector RJ45, o alicate e o testador. Arraste ou use as setas para girar."></div><span class="girar">Arraste para girar</span></div>

      <div class="cs-corpo">
        <div class="cs-esq">
          <p class="cs-dica-topo">
            Clique em <strong>dois fios</strong> para trocar a posição entre eles, ou use as setas <strong>&larr; / &rarr;</strong>. Depois aperte <strong>Crimpar e testar cabo</strong> para ver o resultado no testador.
          </p>

          <div class="cs-palco">
            <div class="cs-orientacao">Contatos dourados para cima · Pino 1 na esquerda</div>
            <div class="cs-rj45" role="group" aria-label="Conector RJ45 com 8 pinos">
              <div class="cs-contatos" aria-hidden="true">
                ${T568A.map((_, i) => `
                  <div class="cs-pino-topo">
                    <span class="cs-pino-num">${i + 1}</span>
                    <span class="cs-ouro"></span>
                  </div>
                `).join('')}
              </div>
              <div class="cs-canais" data-cs-canais></div>
              <div class="cs-capa-area" aria-hidden="true">
                <div class="cs-trava-cabo"></div>
                <div class="cs-cabo-capa">CAT5e / CAT6</div>
              </div>
            </div>
            <div class="cs-trava-aviso">Trava plástica virada para baixo (atrás do conector)</div>
            <p class="cs-sel-status" data-cs-status aria-live="polite"></p>
          </div>

          <div class="cs-acoes">
            <button type="button" class="bt" data-cs-testar>Crimpar e testar cabo</button>
            <button type="button" class="bt claro" data-cs-embaralhar>Embaralhar</button>
            <button type="button" class="bt claro" data-cs-cola-btn aria-expanded="false">Mostrar cola T568A</button>
          </div>

          <div class="cs-cola" data-cs-cola hidden>
            <p class="cs-cola-tit">Ordem oficial T568A (da esquerda para a direita, trava para baixo)</p>
            <ol class="cs-cola-lista">
              ${T568A.map((f, i) => `
                <li>
                  <span class="cs-cola-dot ${f.classe}" aria-hidden="true"></span>
                  <span><strong>${i + 1}.</strong> ${f.nome}</span>
                </li>
              `).join('')}
            </ol>
            <p class="cs-cola-dica">Macete de bancada: começa no verde, termina no marrom, e no meio o par laranja (3 e 6) abraça o par azul (4 e 5).</p>
          </div>
        </div>

        <aside class="cs-testador" aria-label="Testador de cabo RJ45">
          <div class="cs-test-topo">
            <strong>Testador de Cabo RJ45</strong>
            <span class="cs-test-estado" data-cs-estado>Aguardando</span>
          </div>

          <div class="cs-test-grid">
            <div class="cs-test-col">
              <h4>Principal (T568A)</h4>
              <ol class="cs-leds" data-cs-leds-p>
                ${T568A.map((_, i) => `
                  <li data-p="${i}">
                    <span>${i + 1}</span>
                    <span class="cs-led-bol" data-led-p="${i}"></span>
                    <span class="cs-led-nota" data-nota-p="${i}"></span>
                  </li>
                `).join('')}
              </ol>
            </div>
            <div class="cs-test-col">
              <h4>Remoto (Sua ponta)</h4>
              <ol class="cs-leds" data-cs-leds-r>
                ${T568A.map((_, i) => `
                  <li data-r="${i}">
                    <span>${i + 1}</span>
                    <span class="cs-led-bol" data-led-r="${i}"></span>
                    <span class="cs-led-nota" data-nota-r="${i}"></span>
                  </li>
                `).join('')}
              </ol>
            </div>
          </div>

          <div class="cs-diag" data-cs-diag aria-live="polite">
            <p>A ponta Principal já está crimpada certinha em T568A. Organize os 8 fios da sua ponta e clique em <strong>Crimpar e testar cabo</strong>.</p>
          </div>
        </aside>
      </div>
    </div>
  `;

  const elCanais = host.querySelector('[data-cs-canais]');
  const elStatus = host.querySelector('[data-cs-status]');
  const elCola = host.querySelector('[data-cs-cola]');
  const btnCola = host.querySelector('[data-cs-cola-btn]');
  const btnTestar = host.querySelector('[data-cs-testar]');
  const btnEmbaralhar = host.querySelector('[data-cs-embaralhar]');
  const elEstado = host.querySelector('[data-cs-estado]');
  const elDiag = host.querySelector('[data-cs-diag]');

  function limparTimers() {
    timers.forEach(id => clearTimeout(id));
    timers = [];
    testando = false;
  }

  function resetarTestador() {
    limparTimers();
    resultado = null;
    elEstado.textContent = 'Aguardando';
    elEstado.className = 'cs-test-estado';
    for (let i = 0; i < 8; i++) {
      const liP = host.querySelector(`[data-p="${i}"]`);
      const liR = host.querySelector(`[data-r="${i}"]`);
      const ledP = host.querySelector(`[data-led-p="${i}"]`);
      const ledR = host.querySelector(`[data-led-r="${i}"]`);
      const notaP = host.querySelector(`[data-nota-p="${i}"]`);
      const notaR = host.querySelector(`[data-nota-r="${i}"]`);
      liP.className = '';
      liR.className = '';
      ledP.className = 'cs-led-bol';
      ledR.className = 'cs-led-bol';
      notaP.textContent = '';
      notaR.textContent = '';
    }
    elDiag.className = 'cs-diag';
    elDiag.innerHTML = '<p>A ponta Principal já está crimpada certinha em T568A. Organize os 8 fios da sua ponta e clique em <strong>Crimpar e testar cabo</strong>.</p>';
  }

  function desenharCanais() {
    elCanais.innerHTML = ordem.map((fio, idx) => {
      const isSel = selecionado === idx;
      let estadoClasse = '';
      if (resultado) {
        estadoClasse = fio.id === T568A[idx].id ? ' ok' : ' erro';
      }
      return `
        <div class="cs-slot">
          <button
            type="button"
            class="cs-fio-btn${estadoClasse}"
            data-idx="${idx}"
            aria-pressed="${isSel ? 'true' : 'false'}"
            aria-label="Pino ${idx + 1}: fio ${fio.nome}${isSel ? ', selecionado' : ''}"
            title="Pino ${idx + 1}: ${fio.nome}"
          >
            <span class="cs-fio-cor ${fio.classe}" aria-hidden="true"></span>
            <span class="cs-fio-sigla">${fio.sigla}</span>
          </button>
          <div class="cs-setas">
            <button type="button" class="cs-seta" data-dir="-1" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''} aria-label="Mover ${fio.nome} para a esquerda">&larr;</button>
            <button type="button" class="cs-seta" data-dir="1" data-idx="${idx}" ${idx === 7 ? 'disabled' : ''} aria-label="Mover ${fio.nome} para a direita">&rarr;</button>
          </div>
        </div>
      `;
    }).join('');

    if (selecionado !== null) {
      elStatus.textContent = `Fio selecionado: Pino ${selecionado + 1} (${ordem[selecionado].nome}). Clique em outro pino para trocar.`;
    } else {
      elStatus.textContent = '';
    }
  }

  // a cena 3D (registrada no main.js) lê a ordem por aqui: fio na ordem T568A -> pino onde ele está
  host.slots3d = () => T568A.map(f => ordem.findIndex(o => o.id === f.id));
  const avisar3d = () => host.dispatchEvent(new CustomEvent('crimpar:ordem'));

  function trocar(a, b) {
    if (btnTestar.disabled) return; // crimpando: a ordem fica travada até o teste acabar
    if (a === b || a < 0 || b < 0 || a > 7 || b > 7) return;
    const tmp = ordem[a];
    ordem[a] = ordem[b];
    ordem[b] = tmp;
    selecionado = null;
    resetarTestador();
    desenharCanais();
    avisar3d();
  }

  elCanais.addEventListener('click', ev => {
    const seta = ev.target.closest('.cs-seta');
    if (seta) {
      const idx = Number(seta.dataset.idx);
      const dir = Number(seta.dataset.dir);
      trocar(idx, idx + dir);
      return;
    }

    const fioBtn = ev.target.closest('.cs-fio-btn');
    if (!fioBtn) return;
    const idx = Number(fioBtn.dataset.idx);

    if (selecionado === null) {
      selecionado = idx;
      desenharCanais();
    } else if (selecionado === idx) {
      selecionado = null;
      desenharCanais();
    } else {
      trocar(selecionado, idx);
    }
  });

  btnEmbaralhar.addEventListener('click', () => {
    ordem = embaralharFios();
    selecionado = null;
    resetarTestador();
    desenharCanais();
    avisar3d();
  });

  btnCola.addEventListener('click', () => {
    const aberta = !elCola.hidden;
    elCola.hidden = aberta;
    btnCola.setAttribute('aria-expanded', aberta ? 'false' : 'true');
    btnCola.textContent = aberta ? 'Mostrar cola T568A' : 'Esconder cola T568A';
  });

  btnTestar.addEventListener('click', async () => {
    if (testando) return;
    selecionado = null;
    resetarTestador();
    desenharCanais();
    // primeiro a cena 3D encaixa, crimpa e liga o testador; depois as luzes do painel contam o resultado
    testando = true; btnTestar.disabled = true; btnEmbaralhar.disabled = true;
    elEstado.textContent = 'Crimpando...';
    elDiag.innerHTML = '<p>Empurrando os fios no conector e apertando o alicate...</p>';
    try { await host.animar3d?.(); } finally { btnTestar.disabled = false; btnEmbaralhar.disabled = false; }

    // Para cada pino i da ponta Principal (T568A), descobre em qual pino o sinal chegou no Remoto
    const mapaRemoto = T568A.map(fioCerto => ordem.findIndex(f => f.id === fioCerto.id));
    const tudoCerto = mapaRemoto.every((remIdx, pinIdx) => remIdx === pinIdx);
    const erros = tudoCerto ? [] : diagnosticarErros(ordem);

    testando = true;
    elEstado.textContent = 'Testando...';
    elEstado.className = 'cs-test-estado rodando';
    elDiag.className = 'cs-diag';
    elDiag.innerHTML = '<p>Enviando pulso pino por pino do Principal para o Remoto...</p>';

    const passoMs = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 40 : 190;

    for (let passo = 0; passo < 8; passo++) {
      const t = setTimeout(() => {
        // Limpa destaque temporario do pulso anterior
        for (let k = 0; k < 8; k++) {
          host.querySelector(`[data-p="${k}"]`).classList.remove('ativo');
          host.querySelector(`[data-r="${k}"]`).classList.remove('ativo');
        }

        const remIdx = mapaRemoto[passo];
        const bateu = remIdx === passo;

        const liP = host.querySelector(`[data-p="${passo}"]`);
        const liR = host.querySelector(`[data-r="${remIdx}"]`);
        const ledP = host.querySelector(`[data-led-p="${passo}"]`);
        const ledR = host.querySelector(`[data-led-r="${remIdx}"]`);
        const notaP = host.querySelector(`[data-nota-p="${passo}"]`);
        const notaR = host.querySelector(`[data-nota-r="${remIdx}"]`);

        liP.classList.add('ativo', bateu ? 'ok' : 'erro');
        liR.classList.add('ativo', bateu ? 'ok' : 'erro');
        ledP.className = `cs-led-bol ${bateu ? 'aceso-ok' : 'aceso-erro'}`;
        ledR.className = `cs-led-bol ${bateu ? 'aceso-ok' : 'aceso-erro'}`;
        notaP.textContent = bateu ? 'OK' : `-> ${remIdx + 1}`;
        notaR.textContent = bateu ? 'OK' : `de ${passo + 1}`;
      }, passo * passoMs);
      timers.push(t);
    }

    const tFim = setTimeout(() => {
      testando = false;
      for (let k = 0; k < 8; k++) {
        host.querySelector(`[data-p="${k}"]`).classList.remove('ativo');
        host.querySelector(`[data-r="${k}"]`).classList.remove('ativo');
      }

      resultado = { ok: tudoCerto, mapaRemoto, erros };
      desenharCanais();

      if (tudoCerto) {
        elEstado.textContent = 'Aprovado';
        elEstado.className = 'cs-test-estado ok';
        elDiag.className = 'cs-diag ok';
        elDiag.innerHTML = `
          <p><strong>1 Gb/s garantido!</strong> Todas as 8 luzes acenderam em ordem certinha (1 até 8) no Principal e no Remoto.</p>
          <p>Os quatro pares trançados ficaram alinhados no padrão T568A, prontos para passar rede Gigabit sem perda de pacote nem interferência.</p>
        `;
      } else {
        elEstado.textContent = 'Pinos trocados';
        elEstado.className = 'cs-test-estado erro';
        elDiag.className = 'cs-diag erro';
        const itens = erros.map(e => `<li>${e}</li>`).join('');
        elDiag.innerHTML = `
          <p><strong>Cabo fora do padrão T568A.</strong> Veja no Remoto quais luzes acenderam fora de ordem:</p>
          <ul>${itens}</ul>
        `;
      }
    }, 8 * passoMs + 120);
    timers.push(tFim);
  });

  desenharCanais();
}
