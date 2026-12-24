// Senhas no banco: a mesma tabela guardada de três jeitos, e o que um vazamento entrega. As contas de hash são reais.
import './praticas.css';
import './baseSim.css';
export const LISTA = ['123456', 'password', 'brasil', 'senha123', 'flamengo', 'qwerty'];
const GENTE = [['Ana', 'flamengo'], ['Bruno', 'flamengo'], ['Carla', '123456'], ['Davi', 'tres-gatos-no-telhado']];
const MODOS = { texto: ['Texto puro', 'senha'], sha: ['SHA-256 puro', 'senha_sha256'], sal: ['Sal + hash lento', 'senha_hash'] };
const VOLTAS = 600000, cod = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export const sha = async s => hex(await crypto.subtle.digest('SHA-256', cod.encode(s)));
export const lento = async (s, sal, voltas = VOLTAS) => hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: cod.encode(sal), iterations: voltas }, await crypto.subtle.importKey('raw', cod.encode(s), 'PBKDF2', false, ['deriveBits']), 256));
const sorteia = () => hex(crypto.getRandomValues(new Uint8Array(6)));
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function montarHash(raiz = document) { for (const h of raiz.querySelectorAll('[data-sim-hash]')) if (!h.dataset.montado) { h.dataset.montado = '1'; montar(h); } }

function montar(host) {
  if (!globalThis.crypto?.subtle) { host.innerHTML = '<p>Este laboratório precisa de uma página https para calcular os hashes.</p>'; return; }
  let modo = 'texto', minha = '', linhas = [], vez = 0, espera;
  const $ = s => host.querySelector(s);
  host.innerHTML = `<section class="cc hs" aria-label="Laboratório de senhas no banco"><header class="cc-topo"><div class="cc-seg" role="group" aria-label="Como a senha é guardada">${Object.entries(MODOS).map(([k, [t]]) => `<button type="button" data-m="${k}" aria-pressed="${k === modo}">${t}</button>`).join('')}</div><label class="hs-in">Sua senha de teste <input type="text" maxlength="40" autocomplete="off" spellcheck="false" placeholder="invente uma"></label><button type="button" class="pv-bt forte" data-ataque>O banco vazou: tentar descobrir</button></header>
    <div class="hs-sql"><code></code></div><div class="hs-rola"><table class="hs-tab"><thead><tr><th>nome</th><th data-col></th><th>O invasor descobriu</th></tr></thead><tbody></tbody></table></div><p class="po-fala neutra" role="status"></p></section>`;
  const fala = (t, c = 'neutra') => { const p = $('.po-fala'); p.className = 'po-fala ' + c; p.innerHTML = t; };
  const tabela = () => { $('tbody').innerHTML = linhas.map((l, i) => `<tr data-i="${i}"><td>${l.nome}</td><td class="hs-v">${l.g ? esc(l.g) : 'calculando...'}</td><td class="hs-d"></td></tr>`).join(''); };
  const guardar = async () => {
    const eu = ++vez, m = modo, g = [...GENTE, ...(minha ? [['Você', minha]] : [])];
    linhas = g.map(([nome, s]) => ({ nome, s, sal: sorteia() }));
    host.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
    $('[data-col]').textContent = MODOS[m][1]; $('.hs-sql code').textContent = `SELECT nome, ${MODOS[m][1]} FROM usuarios;`; $('[data-ataque]').disabled = true; tabela();
    for (const [i, l] of linhas.entries()) {
      l.h = m === 'texto' ? l.s : m === 'sha' ? await sha(l.s) : await lento(l.s, l.sal);
      if (eu !== vez) return;
      l.g = m === 'sal' ? `pbkdf2_sha256$${VOLTAS}$${l.sal}$${l.h}` : l.h; $(`tr[data-i="${i}"] .hs-v`).textContent = l.g;
    }
    $('[data-ataque]').disabled = false;
    fala({ texto: 'Qualquer pessoa com acesso ao banco, ao backup ou a um log lê todas as senhas.', sha: 'Repare em Ana e Bruno: hashes iguais, então a senha é a mesma.', sal: 'Ana e Bruno têm a mesma senha, e agora nada mostra isso. Cada linha tem o próprio sal.' }[m]);
  };
  const marca = (i, t, c) => { const d = $(`tr[data-i="${i}"] .hs-d`); d.textContent = t; d.className = 'hs-d ' + c; };
  const atacar = async () => {
    const eu = ++vez, m = modo; $('[data-ataque]').disabled = true; let achou = 0, contas = 0; const t0 = performance.now();
    if (m === 'texto') { linhas.forEach((l, i) => marca(i, l.s, 'ruim')); fala('Todas, sem nenhuma conta. Era só ler.', ''); }
    else {
      const pronta = new Map(); if (m === 'sha') for (const p of LISTA) { pronta.set(await sha(p), p); contas++; }
      for (const [i, l] of linhas.entries()) {
        let s = pronta.get(l.h);
        if (m === 'sal') for (const p of LISTA) { marca(i, `testando ${p}`, 'vai'); contas++; const h = await lento(p, l.sal); if (eu !== vez) return; if (h === l.h) { s = p; break; } }
        if (eu !== vez) return;
        marca(i, s || 'não descobriu', s ? 'ruim' : 'ok'); if (s) achou++;
      }
      const ms = (performance.now() - t0) / contas, dias = ms * 1e7 / 864e5;
      fala(m === 'sha' ? `Fez ${contas} contas e descobriu ${achou} senhas de uma vez. A mesma lista pronta serve para a tabela inteira, e uma placa de vídeo testa bilhões por segundo.` : `Fez ${contas} contas, uma pessoa por vez, a ${ms.toFixed(0)} ms cada. Uma lista de 10 milhões de senhas levaria ${dias.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} dias por usuário neste navegador. Senha comum ainda cai: por isso o cadastro deve recusar as mais usadas.`, m === 'sal' ? 'meio' : '');
    }
    $('[data-ataque]').disabled = false;
  };
  host.addEventListener('click', e => { const b = e.target.closest('button'); if (b?.dataset.m) { modo = b.dataset.m; guardar(); } else if (b) atacar(); });
  host.addEventListener('input', e => { minha = e.target.value; clearTimeout(espera); espera = setTimeout(guardar, 350); });
  guardar();
}
