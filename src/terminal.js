import { dividir } from './scriptBash.js';
import './terminal.css';
import { novoEstado, executar, sugestoes, promptDe, ROTEIROS, salvarNano, listarNcdu } from './terminalCore.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ATALHOS = {
  cmd: ['ipconfig', 'ping 192.168.0.1', 'nslookup google.com', 'dir', 'mkdir backup', 'tasklist', 'help'],
  ps: ['Get-Process', 'Get-Service Spooler', 'Test-NetConnection 192.168.0.10 -Port 3389', 'Get-NetIPAddress', 'Resolve-DnsName google.com', 'help'],
  bash: ['pwd', 'ls -la', 'cat /var/log/syslog | grep -i dns', 'ip a', 'neofetch', 'sudo apt update', 'help'],
};

const BOAS_VINDAS = {
  cmd: 'Microsoft Windows [versão 10.0.22631.4169]\nLaboratório do Bancada. Digite "help" para ver os comandos disponíveis.',
  ps: 'Windows PowerShell\nLaboratório do Bancada. Digite "help" para testar Get-Process, Get-Service e Test-NetConnection.',
  bash: 'Linux Mint 22 Wilma (bancada-01)\nLaboratório do Bancada. Suporta pipes (|), grep, tail, chmod e systemctl. Digite "help".',
};

function prefixoComum(lista) {
  if (!lista.length) return '';
  let pref = lista[0];
  for (let i = 1; i < lista.length; i++) {
    while (pref && !lista[i].startsWith(pref)) pref = pref.slice(0, -1);
  }
  return pref;
}

function promptHTML(tipo, estado) {
  if (tipo === 'cmd') return esc(promptDe('cmd', estado));
  if (tipo === 'ps') return `PS ${esc(promptDe('cmd', estado))}`;
  const c = estado.cwd === estado.home
    ? '~'
    : estado.cwd.startsWith(estado.home + '/')
      ? '~' + estado.cwd.slice(estado.home.length)
      : estado.cwd;
  return `<span class="term-pr-usr">${esc(estado.usuario)}@bancada</span><span class="term-pr-sep">:</span><span class="term-pr-dir">${esc(c)}</span><span class="term-pr-sep">$</span>`;
}

function tituloBarra(tipo, estado) {
  if (tipo === 'cmd') return 'Prompt de Comando';
  if (tipo === 'ps') return 'Windows PowerShell';
  const c = estado.cwd === estado.home
    ? '~'
    : estado.cwd.startsWith(estado.home + '/')
      ? '~' + estado.cwd.slice(estado.home.length)
      : estado.cwd;
  return `${estado.usuario}@bancada: ${c}`;
}

function criarJanelaTerminal(tipo, aoExecutar, atalhosAula = null, preparar = null) {
  const comecar = () => { const e = novoEstado(tipo); preparar?.(e); return e; };
  let estado = comecar();
  let histIdx = -1;
  let rascunho = '';

  const jan = document.createElement('div');
  jan.className = `term-jan term-${tipo}`;

  const atalhos = atalhosAula || ATALHOS[tipo] || ATALHOS.cmd;
  const labelEntrada = tipo === 'cmd' ? 'Digite um comando do Prompt do Windows' : 'Digite um comando do terminal Linux';

  jan.innerHTML = `
    <div class="term-bar">
      <div class="term-tit">
        <span class="term-ico" aria-hidden="true">${tipo === 'cmd' ? 'C:\\' : ''}</span>
        <span class="term-tit-txt">${esc(tituloBarra(tipo, estado))}</span>
      </div>
      <div class="term-acoes">
        <button type="button" class="term-btn" data-term-acao="limpar">Limpar</button>
        <button type="button" class="term-btn" data-term-acao="reiniciar">Reiniciar</button>
      </div>
    </div>
    <div class="term-corpo">
      <div class="term-saida" aria-live="polite" aria-relevant="additions"></div>
      <div class="term-linha-in">
        <span class="term-pr">${promptHTML(tipo, estado)}</span>
        <input type="text" class="term-in" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="${esc(labelEntrada)}">
      </div>
    </div>
    <div class="term-atalhos" role="group" aria-label="Comandos rápidos">
      <span class="term-atalhos-lbl">Comandos rápidos</span>
      ${atalhos.map(cmd => `<button type="button" class="term-chip" data-chip="${esc(cmd)}">${esc(cmd)}</button>`).join('')}
    </div>
    <div class="term-dica-teclado">Enter executa · ↑ ↓ histórico · Tab completa · Ctrl+L limpa</div>
  `;

  const titEl = jan.querySelector('.term-tit-txt');
  const corpo = jan.querySelector('.term-corpo');
  const saida = jan.querySelector('.term-saida');
  const prEl = jan.querySelector('.term-pr');
  const input = jan.querySelector('.term-in');

  function mostrarBoasVindas() {
    const p = document.createElement('div');
    p.className = 'term-boas';
    p.textContent = BOAS_VINDAS[tipo] || '';
    saida.appendChild(p);
  }

  function atualizarPrompt() {
    prEl.innerHTML = promptHTML(tipo, estado);
    titEl.textContent = tituloBarra(tipo, estado);
  }

  function rolarAoFim() {
    corpo.scrollTop = corpo.scrollHeight;
  }

  function limparTela() {
    saida.replaceChildren();
    rolarAoFim();
  }

  function reiniciarTerminal() {
    fecharNano?.();
    estado = comecar();
    histIdx = -1;
    rascunho = '';
    saida.replaceChildren();
    mostrarBoasVindas();
    atualizarPrompt();
    input.value = '';
    aoExecutar?.({ reset: true, estado });
    rolarAoFim();
  }

  let fecharNano = null;
  /* O nano ocupa o lugar da tela, como no terminal de verdade: ^O grava, ^X sai */
  function abrirNano({ caminho, texto, novo, sudo, trava }, args) {
    let nome = caminho, salvo = texto, etapa = '';
    const tela = document.createElement('div');
    tela.className = 'term-nano';
    tela.innerHTML = `<div class="nano-topo"><span>GNU nano 7.2</span><b></b><span class="nano-mod"></span></div>
      <textarea spellcheck="false" autocapitalize="off" aria-label="Texto do arquivo no nano"></textarea>
      <form class="nano-msg"><label></label><input type="text" aria-label="Nome do arquivo para gravar" autocomplete="off" hidden></form>
      <div class="nano-pe"><button type="button" data-nano="o"><kbd>^O</kbd> Gravar</button><button type="button" data-nano="x"><kbd>^X</kbd> Sair</button><button type="button" data-nano="s" hidden><kbd>S</kbd> Sim</button><button type="button" data-nano="n" hidden><kbd>N</kbd> Não</button><button type="button" data-nano="c" hidden><kbd>^C</kbd> Cancelar</button></div>`;
    const q = s => tela.querySelector(s), area = q('textarea'), campo = q('input'), rotulo = q('label');
    const mudou = () => area.value !== salvo;
    const titulo = () => { q('b').textContent = nome || 'Novo buffer'; q('.nano-mod').textContent = mudou() ? 'Modificado' : ''; };
    const passo = (qual, msg = '') => {
      etapa = qual; rotulo.textContent = msg; campo.hidden = qual !== 'nome';
      for (const [b, ver] of [['o', !qual], ['x', !qual], ['s', qual === 'sair'], ['n', qual === 'sair'], ['c', Boolean(qual)]]) q(`[data-nano="${b}"]`).hidden = !ver;
      if (qual === 'nome') { campo.value = nome; campo.focus(); campo.select(); } else if (qual === 'sair') q('[data-nano="s"]').focus(); else area.focus();
    };
    let sairDepois = false;
    const fim = () => { tela.remove(); corpo.hidden = false; jan.classList.remove('no-nano'); fecharNano = null; atualizarPrompt(); };
    const gravar = () => {
      const alvo = campo.value.trim(); if (!alvo) return;
      const r = salvarNano(estado, alvo, area.value, sudo);
      if (!r.ok) { sairDepois = false; passo('', `[ ${r.saida} ]`); return; }
      nome = alvo; salvo = area.value; titulo(); passo('', `[ ${r.saida} ]`);
      aoExecutar?.({ comando: 'nano', args, estado, res: { ok: true, saida: '', gravou: true }, reset: false });
      if (sairDepois) { fim(); input.focus(); }
    };
    const faz = {
      o: () => passo('nome', 'Nome do arquivo para gravar (Enter confirma):'),
      x: () => { if (mudou()) { sairDepois = true; passo('sair', 'Salvar o que mudou?'); } else { fim(); input.focus(); } },
      s: () => faz.o(), n: () => { fim(); input.focus(); }, c: () => { sairDepois = false; passo('', '[ Cancelado ]'); },
    };
    tela.addEventListener('click', e => { const b = e.target.closest('[data-nano]'); if (b) faz[b.dataset.nano](); });
    tela.addEventListener('keydown', e => {
      const k = e.key.toLowerCase(), ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && k === 'o' && !etapa) { e.preventDefault(); faz.o(); }
      else if (ctrl && k === 'x' && !etapa) { e.preventDefault(); faz.x(); }
      else if (ctrl && k === 'c' && etapa) { e.preventDefault(); faz.c(); }
      else if (etapa === 'sair' && (k === 's' || k === 'n')) { e.preventDefault(); faz[k](); }
    });
    q('form').addEventListener('submit', e => { e.preventDefault(); gravar(); });
    area.value = texto; area.addEventListener('input', titulo);
    corpo.hidden = true; jan.classList.add('no-nano'); corpo.after(tela);
    titulo(); passo('', trava ? '[ Você não tem permissão para gravar aqui. Abra com sudo nano. ]' : novo ? '[ Arquivo novo ]' : texto ? `[ ${texto.split('\n').length} linhas lidas ]` : '');
    fecharNano = fim;
  }

  /* ncdu: setas andam, Enter entra, d apaga e q sai */
  function abrirNcdu({ partes, sudo }) {
    let pos = 0, pergunta = false; partes = [...partes]; const raiz = partes.length;
    const tela = document.createElement('div');
    tela.className = 'term-nano term-ncdu'; tela.tabIndex = 0; tela.setAttribute('aria-label', 'ncdu, uso do disco');
    const fim = () => { tela.remove(); corpo.hidden = false; jan.classList.remove('no-nano'); fecharNano = null; atualizarPrompt(); };
    let itens = [];
    const desenha = () => {
      const l = listarNcdu(estado, partes, sudo), cima = partes.length > raiz; itens = [...(cima ? [{ nome: '..', sobe: true }] : []), ...(l || [])];
      pos = Math.max(0, Math.min(pos, itens.length - 1)); const max = Math.max(1, ...itens.map(i => i.tam || 0)), total = (l || []).reduce((n, i) => n + i.tam, 0);
      tela.innerHTML = `<div class="nano-topo"><span>ncdu</span><b>/${esc(partes.join('/'))}</b><span class="nano-mod"></span></div><div class="ncdu-lista" role="listbox">${l ? itens.map((i, k) => `<button type="button" role="option" data-i="${k}" aria-selected="${k === pos}"><span>${i.txt || ''}</span><i><u style="width:${i.sobe ? 0 : Math.max(2, (i.tam / max) * 100)}%"></u></i><span>${i.dir || i.sobe ? '/' : ' '}${esc(i.nome)}</span></button>`).join('') || '<p>Pasta vazia</p>' : '<p>Permissão negada. Saia e abra com sudo.</p>'}</div>
        <div class="nano-msg">${pergunta ? `Apagar ${esc(itens[pos]?.nome)}? Não tem lixeira.` : `${(l || []).length} itens, ${total > 1024 ** 3 ? (total / 1024 ** 3).toFixed(1).replace('.', ',') + ' GB' : Math.ceil(total / 1024) + ' KB'} no total`}</div>
        <div class="nano-pe">${pergunta ? '<button type="button" data-k="s"><kbd>S</kbd> Sim</button><button type="button" data-k="n"><kbd>N</kbd> Não</button>' : '<button type="button" data-k="Enter"><kbd>Enter</kbd> Entrar</button><button type="button" data-k="ArrowLeft"><kbd>←</kbd> Voltar</button><button type="button" data-k="d"><kbd>D</kbd> Apagar</button><button type="button" data-k="q"><kbd>Q</kbd> Sair</button>'}</div>`;
      tela.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); tela.focus({ preventScroll: true });
    };
    const tecla = k => {
      const it = itens[pos];
      if (pergunta) {
        if (k === 's') { const alvo = '/' + [...partes, it.nome].join('/'), linha = `${sudo ? 'sudo ' : ''}rm -r "${alvo}"`, r = executar('bash', estado, linha); pergunta = false; desenha(); if (!r.ok) tela.querySelector('.nano-msg').textContent = r.saida; aoExecutar?.({ comando: r.comando, args: r.args, estado, res: r, reset: false }); } else if (k === 'n' || k === 'Escape') { pergunta = false; desenha(); }
        return true;
      }
      if (k === 'q') { fim(); input.focus(); }
      else if (k === 'ArrowDown') { pos++; desenha(); } else if (k === 'ArrowUp') { pos--; desenha(); }
      else if ((k === 'ArrowLeft' || it?.sobe) && (k === 'ArrowLeft' || k === 'Enter' || k === 'ArrowRight')) { if (partes.length > raiz) { const de = partes.pop(); pos = 0; desenha(); pos = Math.max(0, itens.findIndex(i => i.nome === de)); desenha(); } }
      else if ((k === 'Enter' || k === 'ArrowRight') && it?.dir) { partes.push(it.nome); pos = 1; desenha(); }
      else if (k === 'd' && it && !it.sobe) { pergunta = true; desenha(); }
      else return false;
      return true;
    };
    tela.addEventListener('keydown', e => { if (!e.ctrlKey && !e.metaKey && !(e.key === 'Enter' && e.target.dataset?.k) && tecla(e.key.length === 1 ? e.key.toLowerCase() : e.key)) e.preventDefault(); });
    tela.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) tecla(b.dataset.k); else if (+b.dataset.i === pos) tecla('Enter'); else { pos = +b.dataset.i; desenha(); } });
    corpo.hidden = true; jan.classList.add('no-nano'); corpo.after(tela); fecharNano = fim; desenha();
  }

  function dividirEncadeados(texto) {
    const partes = [];
    let atual = '';
    let aspa = '';
    for (let i = 0; i < texto.length; i++) {
      const ch = texto[i];
      if (aspa) {
        if (ch === aspa) aspa = '';
        atual += ch;
        continue;
      }
      if (ch === '"' || ch === "'") { aspa = ch; atual += ch; continue; }
      if (ch === ';' || (ch === '&' && texto[i + 1] === '&')) {
        partes.push({ cmd: atual.trim(), exigirOk: ch === '&' });
        atual = '';
        if (ch === '&') i++;
        continue;
      }
      atual += ch;
    }
    if (atual.trim() || !partes.length) partes.push({ cmd: atual.trim(), exigirOk: false });
    return partes;
  }

  // no bash: ; roda sempre, && só se deu certo e || só se deu errado. for e if vão inteiros
  const encadear = t => { if (!t || /^(for|if)\s/.test(t)) return [{ cmd: t }]; const p = dividir(t).map(x => ({ cmd: x.cmd, exigirOk: x.sinal === '&&', exigirErro: x.sinal === '||' })); return p.length ? p : [{ cmd: t }]; };

  function rodarLinha(linha) {
    const textoBruto = String(linha || '').trim();
    const passos = tipo === 'bash' ? encadear(textoBruto) : dividirEncadeados(textoBruto);

    let certo = true;
    for (let idx = 0; idx < passos.length; idx++) {
      const { cmd: texto, exigirOk, exigirErro } = passos[idx];
      if ((exigirOk && !certo) || (exigirErro && certo)) continue;
      const promptAntes = promptHTML(tipo, estado);
      const res = executar(tipo, estado, texto);

      if (res.limpar) {
        limparTela();
      } else {
        const bloco = document.createElement('div');
        bloco.className = 'term-bloco';

        const linhaCmd = document.createElement('div');
        linhaCmd.className = 'term-linha-cmd';
        linhaCmd.innerHTML = `<span class="term-pr">${promptAntes}</span> <span class="term-in-cmd">${esc(texto)}</span>`;
        bloco.appendChild(linhaCmd);

        if (res.saida) {
          const pre = document.createElement('pre');
          pre.className = 'term-res' + (res.ok ? '' : ' erro');
          pre.textContent = res.saida;
          bloco.appendChild(pre);
        }
        saida.appendChild(bloco);
      }

      atualizarPrompt();
      aoExecutar?.({ comando: res.comando, args: res.args, estado, res, reset: false });
      if (res.ncdu) { abrirNcdu(res.ncdu); break; }
      if (res.nano) { abrirNano(res.nano, res.args); break; }
      certo = res.ok;
    }

    histIdx = -1;
    rascunho = '';
    rolarAoFim();
  }

  mostrarBoasVindas();

  // Clicar no terminal foca o input, sem atrapalhar quem seleciona texto para copiar
  corpo.addEventListener('click', () => {
    const sel = window.getSelection?.();
    if (sel && sel.toString().length > 0) return;
    input.focus();
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = input.value;
      input.value = '';
      rodarLinha(val);
      return;
    }

    if (e.key === 'ArrowUp') {
      if (!estado.historico.length) return;
      e.preventDefault();
      if (histIdx === -1) {
        rascunho = input.value;
        histIdx = estado.historico.length - 1;
      } else if (histIdx > 0) {
        histIdx--;
      }
      input.value = estado.historico[histIdx];
      return;
    }

    if (e.key === 'ArrowDown') {
      if (histIdx === -1) return;
      e.preventDefault();
      if (histIdx < estado.historico.length - 1) {
        histIdx++;
        input.value = estado.historico[histIdx];
      } else {
        histIdx = -1;
        input.value = rascunho;
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const val = input.value;
      const lista = sugestoes(tipo, val, estado);
      if (!lista.length) return;
      if (lista.length === 1) {
        input.value = lista[0] + (lista[0].endsWith('/') || lista[0].endsWith('\\') ? '' : ' ');
        return;
      }
      const comum = prefixoComum(lista);
      if (comum.length > val.length) {
        input.value = comum;
      } else {
        const bloco = document.createElement('div');
        bloco.className = 'term-bloco';
        const pre = document.createElement('pre');
        pre.className = 'term-res sug';
        pre.textContent = lista.map(s => s.split(/\s+/).pop()).join('   ');
        bloco.appendChild(pre);
        saida.appendChild(bloco);
        rolarAoFim();
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      limparTela();
    }
  });

  jan.addEventListener('click', e => {
    const btnAcao = e.target.closest('[data-term-acao]');
    if (btnAcao) {
      if (btnAcao.dataset.termAcao === 'limpar' && fecharNano) return;
      if (btnAcao.dataset.termAcao === 'limpar') limparTela();
      else if (btnAcao.dataset.termAcao === 'reiniciar') reiniciarTerminal();
      input.focus();
      return;
    }
    const chip = e.target.closest('[data-chip]');
    if (chip) {
      if (fecharNano) return;
      rodarLinha(chip.dataset.chip);
      input.focus();
    }
  });

  return { el: jan, focar: () => input.focus() };
}

function criarPainelMissoes(roteiro) {
  const feitas = new Set();
  const painel = document.createElement('aside');
  painel.className = 'term-missoes';
  painel.setAttribute('aria-label', roteiro.titulo);

  painel.innerHTML = `
    <div class="term-m-topo">
      <h3>${esc(roteiro.titulo)}</h3>
      <span class="term-m-cont">0/${roteiro.missoes.length} concluídas</span>
    </div>
    <div class="term-m-barra" aria-hidden="true"><i></i></div>
    <ol class="term-m-lista">
      ${roteiro.missoes.map(m => `
        <li class="term-m-item" data-missao="${esc(m.id)}">
          <span class="term-m-check" aria-hidden="true">✓</span>
          <span class="term-m-txt">${esc(m.titulo)}</span>
          <details class="term-m-dica">
            <summary>Dica</summary>
            <div class="term-m-dica-corpo">
              <code>${esc(m.dica)}</code>
              <p>${esc(m.explicacao)}</p>
            </div>
          </details>
        </li>
      `).join('')}
    </ol>
    <div class="term-parabens" role="status" hidden>Todas as missões concluídas! Continue testando comandos livremente neste terminal ou siga para a próxima aula.</div>
  `;

  const contEl = painel.querySelector('.term-m-cont');
  const barraEl = painel.querySelector('.term-m-barra i');
  const parabensEl = painel.querySelector('.term-parabens');

  function renderProgresso() {
    const total = roteiro.missoes.length;
    const qtd = feitas.size;
    contEl.textContent = `${qtd}/${total} concluídas`;
    contEl.classList.toggle('completo', qtd === total);
    barraEl.style.width = `${Math.round((qtd / total) * 100)}%`;
    parabensEl.hidden = qtd !== total;
    for (const m of roteiro.missoes) {
      const li = painel.querySelector(`[data-missao="${m.id}"]`);
      if (li) li.classList.toggle('feita', feitas.has(m.id));
    }
    const vez = roteiro.missoes.find(m => !feitas.has(m.id));
    for (const li of painel.querySelectorAll('.term-m-item')) li.classList.toggle('atual', li.dataset.missao === vez?.id);
  }

  function avaliar(ev) {
    if (ev.reset) {
      feitas.clear();
      renderProgresso();
      return;
    }
    let mudou = false;
    for (const m of roteiro.missoes) {
      if (!feitas.has(m.id) && m.verificar(ev.comando, ev.args, ev.estado, ev.res)) {
        feitas.add(m.id);
        mudou = true;
      }
    }
    if (mudou) renderProgresso();
  }

  renderProgresso();
  return { el: painel, avaliar };
}

export function montarTerminais(raiz = document) {
  for (const host of raiz.querySelectorAll('[data-terminal]')) {
    if (host.dataset.terminalMontado) continue;
    host.dataset.terminalMontado = '1';
    host.classList.add('term-modulo');
    host.replaceChildren();

    const modo = host.dataset.terminal;
    const roteiroId = host.dataset.roteiro;
    const roteiro = roteiroId ? ROTEIROS[roteiroId] : null;

    if (modo === 'ambos') {
      const seletor = document.createElement('div');
      seletor.className = 'term-seletor';
      seletor.innerHTML = `
        <div class="seg" role="group" aria-label="Escolher terminal">
          <button type="button" data-modo="cmd" aria-pressed="true">Prompt (cmd)</button>
          <button type="button" data-modo="ps" aria-pressed="false">PowerShell</button>
          <button type="button" data-modo="bash" aria-pressed="false">Linux (bash)</button>
          <button type="button" data-modo="ambos" aria-pressed="false">CMD + Linux</button>
        </div>
        <span class="term-nota-sel">Cada terminal guarda seus próprios arquivos nesta sessão.</span>
      `;

      const wrap = document.createElement('div');
      wrap.className = 'term-wrap';

      const winTerm = criarJanelaTerminal('cmd');
      const psTerm = criarJanelaTerminal('ps');
      const lnxTerm = criarJanelaTerminal('bash');
      psTerm.el.hidden = true;
      lnxTerm.el.hidden = true;

      wrap.append(winTerm.el, psTerm.el, lnxTerm.el);
      host.append(seletor, wrap);

      seletor.addEventListener('click', e => {
        const bt = e.target.closest('[data-modo]');
        if (!bt) return;
        const m = bt.dataset.modo;
        for (const b of seletor.querySelectorAll('[data-modo]')) {
          b.setAttribute('aria-pressed', String(b === bt));
        }
        wrap.classList.toggle('lado-a-lado', m === 'ambos');
        winTerm.el.hidden = m !== 'cmd' && m !== 'ambos';
        psTerm.el.hidden = m !== 'ps';
        lnxTerm.el.hidden = m !== 'bash' && m !== 'ambos';
        if (m === 'bash') lnxTerm.focar();
        else if (m === 'ps') psTerm.focar();
        else winTerm.focar();
      });
      continue;
    }

    const tipo = modo === 'bash' ? 'bash' : 'cmd';
    const wrap = document.createElement('div');
    wrap.className = 'term-wrap' + (roteiro ? ' com-roteiro' : '');

    const painel = roteiro ? criarPainelMissoes(roteiro) : null;
    // com roteiro, os atalhos são os comandos daquela aula (só as dicas que são um comando único)
    const atalhosAula = roteiro?.atalhos ? roteiro.atalhos : roteiro ? roteiro.missoes.map(m => m.dica).filter(d => !/\s{2}|e depois/.test(d)) : null;
    const jan = criarJanelaTerminal(tipo, ev => painel?.avaliar(ev), atalhosAula, roteiro?.preparar);

    wrap.appendChild(jan.el);
    if (painel) wrap.appendChild(painel.el);
    host.appendChild(wrap);
  }
}
