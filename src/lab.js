// Base dos laboratórios com missões (Git, Docker e SQL).
// Tudo cabe na tela: a missão fica à esquerda, e o desenho e o terminal à direita.
import './lab.css';

export const esc = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const semMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Chama atenção para um quadro que acabou de mudar */
export function piscar(el) {
  if (!el) return;
  el.getAnimations().forEach((a) => a.id === 'piscar' && a.cancel());
  const anel = (cor) => ({ boxShadow: `inset 0 0 0 3px ${cor}` });
  const a = semMovimento()
    ? el.animate([anel('#f5c84b'), anel('#f5c84b')], { duration: 1600 })
    : el.animate([anel('#f5c84b'), anel('#f5c84b'), anel('transparent')], { duration: 1500, easing: 'ease-out' });
  a.id = 'piscar';
}

/*
  missoes: [{ id, etapa, titulo, texto, dica, cmds?, onde?, feito, ok(estado, cmd) }]
  area: HTML do lado direito
  desenhar(estado): redesenha o lado direito
  usar(cmd): coloca o comando no terminal ou no editor
  final: { titulo, texto }
*/
export function criarLab(container, { rotulo, missoes, criarEstado, area, desenhar, usar, aoRecomecar, aoDesfazer, final }) {
  const novo = () => Object.assign(criarEstado(), { missao: 0 });
  let estado = novo();
  let anteriores = [];
  let ajuda = 0; // 0 nada, 1 dica, 2 comando
  let feito = '';

  container.innerHTML = `
    <section class="lm" aria-label="${esc(rotulo)}">
      <header class="lm-topo">
        <strong data-lab="progresso"></strong>
        <div class="lm-barra" aria-hidden="true"><span data-lab="barra"></span></div>
        <button type="button" class="lm-botao" data-lab="desfazer">Desfazer</button>
        <button type="button" class="lm-botao" data-lab="recomecar">Recomeçar</button>
      </header>
      <div class="lm-lado">
        <div class="lm-atual" data-lab="atual"></div>
        <div class="lm-passos" data-lab="passos" tabindex="0" role="region" aria-label="Todas as missões"></div>
      </div>
      <div class="lm-area">${area}</div>
    </section>`;

  const raiz = container.querySelector('.lm');
  const el = (nome) => raiz.querySelector(`[data-lab="${nome}"]`);

  function desenharMissao() {
    const n = estado.missao;
    const m = missoes[n];
    el('progresso').textContent = m ? `Missão ${n + 1} de ${missoes.length}` : 'Tudo pronto!';
    el('barra').style.width = `${(n / missoes.length) * 100}%`;
    el('desfazer').disabled = !anteriores.length;
    raiz.dataset.onde = m?.onde || 'comando';

    const parabens = feito ? `<p class="lm-feito">✓ ${esc(feito)}</p>` : '';
    if (!m) {
      el('atual').innerHTML = `${parabens}<h2>${esc(final.titulo)}</h2><p>${esc(final.texto)}</p>`;
    } else {
      const comandos = m.cmds?.length
        ? `<div class="lm-cmds">${m.cmds.map((c) => `<button type="button" data-lab-usar="${esc(c)}"><code>${esc(c)}</code></button>`).join('')}<small>Clique para copiar para ${m.editor || 'o terminal'}.</small></div>`
        : '';
      const temMais = ajuda === 0 || (ajuda === 1 && comandos);
      el('atual').innerHTML = `${parabens}<h2>${esc(m.titulo)}</h2><p>${esc(m.texto)}</p>
        ${ajuda >= 1 ? `<p class="lm-dica"><strong>Dica</strong> ${esc(m.dica)}</p>` : ''}
        ${ajuda >= 2 ? comandos : ''}
        ${temMais ? `<button type="button" class="lm-botao" data-lab-ajuda>${ajuda ? 'Ver o comando' : 'Ver dica'}</button>` : ''}`;
    }

    let etapa = '';
    el('passos').innerHTML = missoes
      .map((x, i) => {
        const cab = x.etapa !== etapa ? `<h3>${esc((etapa = x.etapa))}</h3>` : '';
        const cls = i < n ? 'feita' : i === n ? 'agora' : '';
        const fala = i < n ? 'concluída' : i === n ? 'missão atual' : 'ainda não feita';
        return `${cab}<div class="lm-passo ${cls}"><span aria-hidden="true">${i < n ? '✓' : i + 1}</span>${esc(x.titulo)}<em>, ${fala}</em></div>`;
      })
      .join('');
    const agora = el('passos').querySelector('.agora, .lm-passo:last-child');
    if (agora) el('passos').scrollTop = agora.offsetTop - el('passos').offsetTop - el('passos').clientHeight / 2;
  }

  /* Ao usar, põe o laboratório inteiro na janela */
  let relogio;
  function encaixar() {
    clearTimeout(relogio);
    relogio = setTimeout(() => {
      const r = raiz.getBoundingClientRect();
      // se não couber inteiro (celular), a área de trabalho vem primeiro
      const bloco = r.height > window.innerHeight - 80 && raiz.querySelector('.lm-area').contains(document.activeElement) ? 'end' : 'start';
      if (r.top < 66 || r.bottom > window.innerHeight + 4) raiz.scrollIntoView({ block: bloco, behavior: semMovimento() ? 'auto' : 'smooth' });
    }, 60);
  }

  function redesenhar() {
    desenharMissao();
    desenhar(estado);
  }

  /* Roda uma ação que pode mudar o estado e devolve as missões que ela concluiu */
  function agir(acao, cmd = '') {
    const antes = structuredClone(estado);
    const retorno = acao(estado);
    const concluidas = [];
    while (estado.missao < missoes.length && missoes[estado.missao].ok(estado, cmd)) {
      concluidas.push(missoes[estado.missao]);
      estado.missao++;
      cmd = ''; // o mesmo comando não vale para duas missões
    }
    if (JSON.stringify(antes) !== JSON.stringify(estado)) {
      anteriores.push(antes);
      if (anteriores.length > 60) anteriores.shift();
    }
    if (concluidas.length) {
      ajuda = 0;
      feito = concluidas.at(-1).feito;
    }
    redesenhar();
    encaixar();
    if (concluidas.length) {
      piscar(el('atual'));
      if (!semMovimento()) el('atual').querySelector('.lm-feito')?.animate([{ transform: 'translateX(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 350, easing: 'ease-out' });
    }
    return { retorno, concluidas };
  }

  el('atual').addEventListener('click', (e) => {
    const cmd = e.target.closest('[data-lab-usar]');
    if (cmd) usar(cmd.dataset.labUsar);
    else if (e.target.closest('[data-lab-ajuda]')) {
      ajuda++;
      desenharMissao();
      el('atual').querySelector('button')?.focus({ preventScroll: true });
    }
  });

  function desfazer() {
    if (!anteriores.length) return;
    estado = anteriores.pop();
    ajuda = 0;
    feito = '';
    redesenhar();
    aoDesfazer?.(estado);
  }
  el('desfazer').addEventListener('click', desfazer);

  function recomecar() {
    anteriores.push(structuredClone(estado));
    estado = novo();
    ajuda = 0;
    feito = '';
    redesenhar();
    aoRecomecar?.(estado);
  }
  el('recomecar').addEventListener('click', recomecar);

  raiz.addEventListener('focusin', encaixar);

  return { raiz, agir, redesenhar, desfazer, recomecar, estado: () => estado };
}

/* Terminal com histórico (setas) e botões de atalho */
export const htmlTerminal = (rotulo, atalhos) => `
  <div class="lm-term" data-lab-term>
    <div class="lm-saida" data-term="saida" role="log" aria-label="Saída do terminal" tabindex="0"></div>
    <form class="lm-prompt" data-term="form" autocomplete="off">
      <span data-term="prompt"></span>
      <input type="text" data-term="input" placeholder="Digite o comando aqui" aria-label="${esc(rotulo)}" spellcheck="false" autocapitalize="off" autocomplete="off">
      <button type="submit">Executar</button>
    </form>
    <div class="lm-atalhos" data-term="atalhos">${atalhos.map((c) => `<button type="button" data-cmd="${esc(c)}">${esc(c)}</button>`).join('')}</div>
  </div>`;

export function ligarTerminal(raiz, { boasVindas, rodar }) {
  const el = (nome) => raiz.querySelector(`[data-term="${nome}"]`);
  const input = el('input');
  const historico = [];
  let pos = 0;

  function escrever(linhas) {
    for (const l of linhas) {
      const d = document.createElement('div');
      d.className = `lm-linha ${l.tipo || 'info'}`;
      if (l.html) d.innerHTML = l.html;
      else d.textContent = l.txt;
      el('saida').appendChild(d);
    }
    el('saida').scrollTop = el('saida').scrollHeight;
  }
  function limpar() {
    el('saida').innerHTML = '';
  }
  function enviar(texto) {
    const cmd = texto.trim();
    if (!cmd) return;
    historico.push(cmd);
    pos = historico.length;
    if (cmd === 'clear') limpar();
    else {
      const prompt = el('prompt').innerHTML;
      rodar(cmd, (linhas) => escrever([{ tipo: 'cmd', html: `<span class="ps1">${prompt}</span> ${esc(cmd)}` }, ...linhas]));
    }
    input.focus({ preventScroll: true });
  }

  el('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value;
    input.value = '';
    enviar(v);
  });
  input.addEventListener('keydown', (e) => {
    if ((e.key !== 'ArrowUp' && e.key !== 'ArrowDown') || !historico.length) return;
    e.preventDefault();
    pos = Math.min(historico.length, Math.max(0, pos + (e.key === 'ArrowUp' ? -1 : 1)));
    input.value = historico[pos] || '';
    input.setSelectionRange(input.value.length, input.value.length);
  });
  el('atalhos').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cmd]');
    if (b) enviar(b.dataset.cmd);
  });
  el('saida').addEventListener('click', () => {
    if (!window.getSelection()?.toString()) input.focus({ preventScroll: true });
  });

  const inicio = () => {
    limpar();
    escrever([{ tipo: 'info', txt: boasVindas }]);
  };
  inicio();
  return {
    escrever,
    inicio,
    prompt: (html) => (el('prompt').innerHTML = html),
    usar: (cmd) => {
      input.value = cmd;
      input.focus({ preventScroll: true });
    },
    missoes: (feitas) => escrever(feitas.map((m) => ({ tipo: 'missao', txt: `✓ ${m.titulo}: ${m.feito}` }))),
  };
}

/* No celular, o terminal e o quadro ao lado dividem o mesmo espaço em duas abas */
export const htmlDuplo = (esquerda, direita, nomeDireita, nomeEsquerda = 'Terminal') => `
  <div class="lm-duplo" data-lab-duplo="a">
    <div class="lm-abas"><button type="button" data-lab-aba="a" aria-pressed="true">${esc(nomeEsquerda)}</button><button type="button" data-lab-aba="b" aria-pressed="false">${esc(nomeDireita)}</button></div>
    <div class="lm-a">${esquerda}</div>
    <div class="lm-b">${direita}</div>
  </div>`;

export function ligarDuplo(raiz) {
  const duplo = raiz.querySelector('[data-lab-duplo]');
  const mostrar = (qual) => {
    duplo.dataset.labDuplo = qual;
    duplo.querySelectorAll('[data-lab-aba]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.labAba === qual));
      if (b.dataset.labAba === qual) b.classList.remove('novo');
    });
  };
  duplo.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lab-aba]');
    if (b) mostrar(b.dataset.labAba);
  });
  return {
    mostrar,
    avisar: (qual) => duplo.dataset.labDuplo !== qual && duplo.querySelector(`[data-lab-aba="${qual}"]`).classList.add('novo'),
  };
}

/* Só troca o HTML quando ele mudou de verdade, e aí pisca o quadro */
export function trocar(el, html, alvo = el) {
  if (el.labHtml === html) return false;
  const primeira = el.labHtml === undefined;
  el.labHtml = html;
  el.innerHTML = html;
  if (!primeira && alvo) piscar(alvo);
  return true;
}
