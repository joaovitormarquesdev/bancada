// Mini-desafio interativo de crimpagem T568A / T568B ("Monte você mesmo") + Testador de Cabo RJ45.
import './crimparSim.css';

const FIOS = {
  bv: { id: 'bv', nome: 'Branco/Verde',   sigla: 'B/Vd', classe: 'cor-bv' },
  v:  { id: 'v',  nome: 'Verde',          sigla: 'Vd',   classe: 'cor-v'  },
  bl: { id: 'bl', nome: 'Branco/Laranja', sigla: 'B/Lr', classe: 'cor-bl' },
  a:  { id: 'a',  nome: 'Azul',           sigla: 'Az',   classe: 'cor-a'  },
  ba: { id: 'ba', nome: 'Branco/Azul',    sigla: 'B/Az', classe: 'cor-ba' },
  l:  { id: 'l',  nome: 'Laranja',        sigla: 'Lr',   classe: 'cor-l'  },
  bm: { id: 'bm', nome: 'Branco/Marrom',  sigla: 'B/Mr', classe: 'cor-bm' },
  m:  { id: 'm',  nome: 'Marrom',         sigla: 'Mr',   classe: 'cor-m'  },
};

const T568A = ['bv', 'v', 'bl', 'a', 'ba', 'l', 'bm', 'm'].map(id => FIOS[id]);
const T568B = ['bl', 'l', 'bv', 'a', 'ba', 'v', 'bm', 'm'].map(id => FIOS[id]);

const PADROES = {
  T568A: {
    nome: 'T568A',
    outro: 'T568B',
    fios: T568A,
    ids: T568A.map(f => f.id),
    outroIds: T568B.map(f => f.id),
    parInicio: ['bv', 'v', 'verde', 'Branco/Verde', 'Verde'],
    parAbraco: ['bl', 'l', 'laranja', 'Branco/Laranja', 'Laranja'],
    macete: 'Macete de bancada (T568A): começa no verde, termina no marrom, e no meio o par laranja (3 e 6) abraça o par azul (4 e 5).',
  },
  T568B: {
    nome: 'T568B',
    outro: 'T568A',
    fios: T568B,
    ids: T568B.map(f => f.id),
    outroIds: T568A.map(f => f.id),
    parInicio: ['bl', 'l', 'laranja', 'Branco/Laranja', 'Laranja'],
    parAbraco: ['bv', 'v', 'verde', 'Branco/Verde', 'Verde'],
    macete: 'Macete de bancada (T568B): começa no laranja, termina no marrom, e no meio o par verde (3 e 6) abraça o par azul (4 e 5).',
  },
};

function embaralharFios(alvo) {
  const copia = alvo.slice();
  do {
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copia[i];
      copia[i] = copia[j];
      copia[j] = tmp;
    }
  } while (copia.every((f, idx) => f.id === alvo[idx].id));
  return copia;
}

function diagnosticarErros(ordem, padraoKey = 'T568A') {
  const pad = PADROES[padraoKey];
  const alvo = pad.fios;
  const ids = ordem.map(f => f.id);
  const erros = [];

  // Checa se o aluno montou o padrão oposto por engano (cabo cruzado)
  const ehOutro = ids.every((id, i) => id === pad.outroIds[i]);
  if (ehOutro) {
    erros.push(`Você montou no padrão ${pad.outro}! Como a outra ponta está em ${pad.nome}, o cabo ficou cruzado (crossover). Troque o par verde com o par laranja (pinos 1/2 e 3/6).`);
    return erros;
  }

  const [p1, p2, cor12, nome1, nome2] = pad.parInicio;
  const [p3, p6, cor36, nome3, nome6] = pad.parAbraco;

  // Detecta inversoes classicas de pares
  const par12Inv = ids[0] === p2 && ids[1] === p1;
  const par36Inv = ids[2] === p6 && ids[5] === p3;
  const par45Inv = ids[3] === 'ba' && ids[4] === 'a';
  const par78Inv = ids[6] === 'm' && ids[7] === 'bm';

  if (par12Inv) {
    erros.push(`Pino 1 e Pino 2 estão invertidos: o cabo ${pad.nome} começa sempre com ${nome1} no Pino 1 e ${nome2} no Pino 2.`);
  }
  if (par36Inv) {
    erros.push(`Pino 3 e Pino 6 estão invertidos: o par ${cor36} precisa abraçar o par azul começando pelo ${nome3} no Pino 3 e fechando com ${nome6} no Pino 6!`);
  }
  if (par45Inv) {
    erros.push('Pino 4 e Pino 5 estão invertidos: no miolo do conector, o Azul sólido vem primeiro (Pino 4) e o Branco/Azul vem depois (Pino 5).');
  }
  if (par78Inv) {
    erros.push('Pino 7 e Pino 8 estão invertidos: o cabo termina com Branco/Marrom no Pino 7 e Marrom no Pino 8.');
  }

  // Se o par de abraço nao estiver abracando o par azul (e nao foi apenas 3<->6 invertido)
  if (!par36Inv && (ids[2] !== p3 || ids[5] !== p6)) {
    erros.push(`Atenção ao par ${cor36}: ele precisa abraçar o par azul, com ${nome3} no Pino 3 e ${nome6} no Pino 6.`);
  }

  // Mapeia trocas diretas e pinos deslocados no testador
  const visitados = new Set();
  for (let i = 0; i < 8; i++) {
    if (ids[i] === alvo[i].id || visitados.has(i)) continue;
    const ondeEstaEsperado = ids.indexOf(alvo[i].id);
    if (ondeEstaEsperado >= 0 && ids[i] === alvo[ondeEstaEsperado].id) {
      visitados.add(i);
      visitados.add(ondeEstaEsperado);
      const jaExplicado =
        (i === 0 && ondeEstaEsperado === 1 && par12Inv) ||
        (i === 2 && ondeEstaEsperado === 5 && par36Inv) ||
        (i === 3 && ondeEstaEsperado === 4 && par45Inv) ||
        (i === 6 && ondeEstaEsperado === 7 && par78Inv);
      if (!jaExplicado) {
        erros.push(`Pino ${i + 1} e Pino ${ondeEstaEsperado + 1} estão trocados entre si (${alvo[i].nome} com ${alvo[ondeEstaEsperado].nome}).`);
      }
    } else {
      visitados.add(i);
      erros.push(`Pino ${i + 1} recebeu ${ordem[i].nome}, mas no ${pad.nome} precisa ser ${alvo[i].nome} (no Remoto o sinal do Pino ${i + 1} acendeu no Pino ${ondeEstaEsperado + 1}).`);
    }
  }

  return erros;
}

export function montarCrimparSim(raiz = document) {
  const host = raiz.querySelector('#sim-crimpar');
  if (!host || host.dataset.crimparMontado === '1') return;
  host.dataset.crimparMontado = '1';

  let padraoKey = 'T568A';
  let ordem = embaralharFios(PADROES[padraoKey].fios);
  let selecionado = null;
  let resultado = null; // null | { ok, mapaRemoto, erros }
  let timers = [];
  let testando = false;

  host.innerHTML = `
    <div class="cs-wrap">
      <div class="cs-topo">
        <div class="cs-topo-tit">
          <span class="cs-badge" data-cs-badge>Prática T568A</span>
          <h3>Monte você mesmo o conector RJ45</h3>
        </div>
        <div class="cs-padrao-seg" role="group" aria-label="Padrão de crimpagem">
          <button type="button" data-cs-padrao="T568A" aria-pressed="true">T568A</button>
          <button type="button" data-cs-padrao="T568B" aria-pressed="false">T568B</button>
        </div>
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

          <div class="cs-cola" data-cs-cola hidden></div>
        </div>

        <aside class="cs-testador" aria-label="Testador de cabo RJ45">
          <div class="cs-test-topo">
            <strong>Testador de Cabo RJ45</strong>
            <span class="cs-test-estado" data-cs-estado>Aguardando</span>
          </div>

          <div class="cs-test-grid">
            <div class="cs-test-col">
              <h4 data-cs-principal-tit>Principal (T568A)</h4>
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

  const elBadge = host.querySelector('[data-cs-badge]');
  const elPrincipalTit = host.querySelector('[data-cs-principal-tit]');
  const elCanais = host.querySelector('[data-cs-canais]');
  const elStatus = host.querySelector('[data-cs-status]');
  const elCola = host.querySelector('[data-cs-cola]');
  const btnCola = host.querySelector('[data-cs-cola-btn]');
  const btnTestar = host.querySelector('[data-cs-testar]');
  const btnEmbaralhar = host.querySelector('[data-cs-embaralhar]');
  const elEstado = host.querySelector('[data-cs-estado]');
  const elDiag = host.querySelector('[data-cs-diag]');
  const botoesPadrao = [...host.querySelectorAll('[data-cs-padrao]')];

  function desenharCola() {
    const pad = PADROES[padraoKey];
    elCola.innerHTML = `
      <p class="cs-cola-tit">Ordem oficial ${pad.nome} (da esquerda para a direita, trava para baixo)</p>
      <ol class="cs-cola-lista">
        ${pad.fios.map((f, i) => `
          <li>
            <span class="cs-cola-dot ${f.classe}" aria-hidden="true"></span>
            <span><strong>${i + 1}.</strong> ${f.nome}</span>
          </li>
        `).join('')}
      </ol>
      <p class="cs-cola-dica">${pad.macete}</p>
    `;
    const aberta = !elCola.hidden;
    btnCola.textContent = aberta ? `Esconder cola ${pad.nome}` : `Mostrar cola ${pad.nome}`;
  }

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
    elDiag.innerHTML = `<p>A ponta Principal já está crimpada certinha em ${padraoKey}. Organize os 8 fios da sua ponta e clique em <strong>Crimpar e testar cabo</strong>.</p>`;
  }

  function desenharCanais() {
    const alvo = PADROES[padraoKey].fios;
    elCanais.innerHTML = ordem.map((fio, idx) => {
      const isSel = selecionado === idx;
      let estadoClasse = '';
      if (resultado) {
        estadoClasse = fio.id === alvo[idx].id ? ' ok' : ' erro';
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

  // a cena 3D (registrada no main.js) lê a ordem por aqui: fio na ordem base de cores -> pino onde ele está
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

  botoesPadrao.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btnTestar.disabled) return;
      const novo = btn.dataset.csPadrao;
      if (novo === padraoKey || !PADROES[novo]) return;
      padraoKey = novo;
      botoesPadrao.forEach(b => b.setAttribute('aria-pressed', b.dataset.csPadrao === padraoKey ? 'true' : 'false'));
      elBadge.textContent = `Prática ${padraoKey}`;
      elPrincipalTit.textContent = `Principal (${padraoKey})`;
      selecionado = null;
      resetarTestador();
      desenharCola();
      desenharCanais();
    });
  });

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
    ordem = embaralharFios(PADROES[padraoKey].fios);
    selecionado = null;
    resetarTestador();
    desenharCanais();
    avisar3d();
  });

  btnCola.addEventListener('click', () => {
    const aberta = !elCola.hidden;
    elCola.hidden = aberta;
    btnCola.setAttribute('aria-expanded', aberta ? 'false' : 'true');
    btnCola.textContent = aberta ? `Mostrar cola ${padraoKey}` : `Esconder cola ${padraoKey}`;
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

    // Para cada pino i da ponta Principal (padrao ativo), descobre em qual pino o sinal chegou no Remoto
    const alvo = PADROES[padraoKey].fios;
    const mapaRemoto = alvo.map(fioCerto => ordem.findIndex(f => f.id === fioCerto.id));
    const tudoCerto = mapaRemoto.every((remIdx, pinIdx) => remIdx === pinIdx);
    const erros = tudoCerto ? [] : diagnosticarErros(ordem, padraoKey);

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
          <p>Os quatro pares trançados ficaram alinhados no padrão ${padraoKey}, prontos para passar rede Gigabit sem perda de pacote nem interferência.</p>
        `;
      } else {
        elEstado.textContent = 'Pinos trocados';
        elEstado.className = 'cs-test-estado erro';
        elDiag.className = 'cs-diag erro';
        const itens = erros.map(e => `<li>${e}</li>`).join('');
        elDiag.innerHTML = `
          <p><strong>Cabo fora do padrão ${padraoKey}.</strong> Veja no Remoto quais luzes acenderam fora de ordem:</p>
          <ul>${itens}</ul>
        `;
      }
    }, 8 * passoMs + 120);
    timers.push(tFim);
  });

  desenharCola();
  desenharCanais();
}
