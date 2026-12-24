// Linha de montagem: monte um comando com pipe e veja o texto que sai de cada etapa.
import './praticas.css';
import './linuxSims.css';
import { novoEstado, executar, AUTH_LOG } from './terminalCore.js';
const PECAS = ['cat auth.log', 'grep "Failed"', 'grep "Accepted"', 'cut -d" " -f9', 'cut -d" " -f11', 'sort', 'uniq -c', 'sort -rn', 'head -n 3', 'wc -l'];
export const MISSOES_PIPE = [
  { pedido: 'O servidor está sob ataque? Mostre só as tentativas com senha errada.', dica: 'O grep deixa passar só as linhas que têm um texto. Procure uma palavra que só aparece nas falhas.', linha: 'cat auth.log | grep "Failed"', porque: 'De 12 linhas sobraram 8. O grep é a peneira.' },
  { pedido: 'Quantas tentativas falharam? Quero só o número.', dica: 'Ponha mais uma etapa depois do grep: um comando que conta linhas.', linha: 'cat auth.log | grep "Failed" | wc -l', porque: 'O wc -l recebeu as 8 linhas e devolveu a contagem.' },
  { pedido: 'De onde vieram? Mostre só o endereço IP de cada falha.', dica: 'Separando por espaço, conte as colunas: Dec é a 1, 17 é a 2... O IP é a 11.', linha: 'cat auth.log | grep "Failed" | cut -d" " -f11', porque: 'O cut recorta a coluna. O -d diz o separador e o -f diz qual coluna.' },
  { pedido: 'Faça um ranking: quantas falhas cada IP teve, do maior para o menor.', dica: 'O uniq -c só junta linhas iguais que estão coladas. Por isso vem um sort antes, e um sort -rn no fim.', linha: 'cat auth.log | grep "Failed" | cut -d" " -f11 | sort | uniq -c | sort -rn', porque: 'O 203.0.113.45 tentou 5 vezes. É ele que você bloqueia no firewall.' },
  { pedido: 'Quais usuários foram tentados? Cada nome uma vez só.', dica: 'O nome do usuário está na coluna 9. Depois, ordene e tire as repetições.', linha: 'cat auth.log | grep "Failed" | cut -d" " -f9 | sort | uniq', porque: 'O ataque chuta nomes comuns, como root e admin. O sort -u faria o mesmo em uma etapa.' },
  { pedido: 'Guarde as linhas com falha no arquivo falhas.txt, para mandar no chamado.', dica: 'No fim da linha, um sinal de maior manda o resultado para um arquivo, em vez da tela.', linha: 'cat auth.log | grep "Failed" > falhas.txt', porque: 'Nada aparece na tela porque o texto foi para o arquivo. Com >> ele iria para o fim, sem apagar o que já estava.', arquivo: 'falhas.txt' },
];
const novo = () => { const e = novoEstado('bash'); executar('bash', e, 'cp /var/log/auth.log .'); return e; };
const limpa = t => String(t).replace(/^ +/gm, '').trim();
/** Roda a linha em uma máquina nova. Devolve as etapas e se resolve a missão. */
export function rodarPipe(linha, m) {
  const e = novo(), r = executar('bash', e, linha), lido = f => limpa(executar('bash', e, `cat ${f}`).saida);
  const e2 = novo(), quer = executar('bash', e2, m.linha);
  const certo = r.ok && (m.arquivo ? lido(m.arquivo) === limpa(executar('bash', e2, `cat ${m.arquivo}`).saida) : !/>/.test(linha.replace(/"[^"]*"/g, '')) && limpa(r.saida) === limpa(quer.saida));
  return { ...r, certo, gravado: /(?<!2)>{1,2}\s*([\w./~-]+)\s*$/.exec(linha)?.[1] };
}
/** Separa a linha nos pipes que estão fora de aspas. */
export function separarEtapas(linha) { const o = ['']; let a = ''; for (const c of linha) { if (a ? c === a : c === '"' || c === "'") a = a ? '' : c; if (c === '|' && !a) o.push(''); else o[o.length - 1] += c; } return o.map(x => x.trim()); }
const conta = t => (t ? t.split('\n').length : 0), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const plural = q => `${q} ${q === 1 ? 'linha' : 'linhas'}`;

export function montarPipe(raiz = document) { for (const h of raiz.querySelectorAll('[data-sim-pipe]')) if (!h.dataset.montado) { h.dataset.montado = '1'; montar(h); } }
function montar(host) {
  let n = 0; const feitas = new Set(), $ = s => host.querySelector(s);
  host.innerHTML = `<section class="cc ls" aria-label="Linha de montagem de comandos"><header class="cc-topo"><div class="ls-ns" role="group" aria-label="Missões">${MISSOES_PIPE.map((_, i) => `<button type="button" data-n="${i}" aria-label="Missão ${i + 1}">${i + 1}</button>`).join('')}</div><p data-pedido></p><button type="button" class="ls-bt claro" data-dica>Dica</button></header>
    <form class="pp-linha"><span>aluno@bancada:~$</span><input type="text" aria-label="Comando" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="ls-bt">Rodar</button></form>
    <div class="pp-pecas" role="group" aria-label="Etapas prontas">${PECAS.map(p => `<button type="button" data-p="${esc(p)}">${esc(p)}</button>`).join('')}<button type="button" data-p="> falhas.txt">&gt; falhas.txt</button><button type="button" class="tira" data-tira>Tirar a última</button></div>
    <div class="pp-esteira" tabindex="0" aria-label="Saída de cada etapa"></div>
    <footer class="ls-pe"><p class="ls-fala" role="status"></p><button type="button" class="ls-bt" data-prox hidden>Próxima missão</button></footer></section>`;
  const campo = $('.pp-linha input'), fala = (t, c = '') => { const f = $('.ls-fala'); f.textContent = t; f.className = `ls-fala ${c}`; };
  const coluna = (cmd, corpo, i, info, c = '', larg = 30) => `<div class="pp-col ${c}" style="--i:${i};--w:${larg}"><h4><code>${esc(cmd)}</code></h4><small>${info}</small><pre>${corpo}</pre></div>`;
  const vazio = () => { $('.pp-esteira').scrollLeft = 0; $('.pp-esteira').innerHTML = coluna('auth.log', AUTH_LOG.trim().split('\n').map(l => `<span>${esc(l)}</span>`).join(''), 0, 'o arquivo de hoje, com 12 linhas', 'fonte'); };
  const rodar = () => {
    const linha = campo.value.trim(); if (!linha) return fala('Escreva um comando ou toque nas etapas prontas.', 'ruim');
    const r = rodarPipe(linha, MISSOES_PIPE[n]), cmds = separarEtapas(linha), ps = r.passos || [];
    $('.pp-esteira').innerHTML = ps.map((p, i) => {
      const antes = i ? conta(ps[i - 1].saida) : null, prox = ps[i + 1], q = conta(p.saida);
      // o que a próxima peneira vai deixar para trás aparece apagado
      const peneira = prox?.ok && /^(grep|head|tail|uniq$)/.test(cmds[i + 1]), fica = peneira ? prox.saida.split('\n') : null;
      const linhas = p.saida ? p.saida.split('\n').map(l => { let c = ''; if (fica) { const k = fica.indexOf(l); if (k < 0) c = ' class="sai"'; else fica.splice(k, 1); } return `<span${c}>${esc(l) || ' '}</span>`; }).join('') : '<em>nada passou</em>';
      return coluna(cmds[i], linhas, i, !p.ok ? 'deu erro' : antes === null ? plural(q) : `recebeu ${antes}, soltou ${q}`, p.ok ? '' : 'erro', Math.min(40, Math.max(17, cmds[i].length + 2, ...p.saida.split('\n').map(l => l.length))));
    }).join('') + (r.gravado && r.ok ? coluna(`> ${r.gravado}`, `<em>gravado em ${esc(r.gravado)}</em>`, ps.length, 'nada na tela') : '') || coluna(linha, esc(r.saida), 0, 'deu erro', 'erro');
    const est = $('.pp-esteira'); est.scrollTo({ left: est.scrollWidth, behavior: 'smooth' });
    if (r.certo) {
      feitas.add(n); host.querySelectorAll('[data-n]')[n].className = 'ok'; const fim = feitas.size === MISSOES_PIPE.length;
      fala(`Certo. ${MISSOES_PIPE[n].porque}${fim ? ' Você resolveu as seis.' : ''}`, 'ok'); $('[data-prox]').hidden = fim;
    } else fala(r.ok ? 'Rodou, mas ainda não é o que o pedido quer. Compare a última coluna com o pedido.' : `O terminal respondeu: ${r.saida.split('\n')[0]}`, 'ruim');
  };
  const abrir = i => {
    n = i; $('[data-pedido]').innerHTML = `<b>Missão ${n + 1}.</b> ${MISSOES_PIPE[n].pedido}`; $('[data-prox]').hidden = true; campo.value = ''; vazio();
    host.querySelectorAll('[data-n]').forEach((b, k) => { b.className = feitas.has(k) ? 'ok' : ''; b.setAttribute('aria-current', k === n); });
    fala('Monte a linha tocando nas etapas ou digitando, e rode.');
  };
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const v = campo.value.trim();
    if (b.dataset.n) abrir(+b.dataset.n);
    else if (b.dataset.p) { const p = b.dataset.p; campo.value = !v ? p : p[0] === '>' ? `${v.replace(/\s*>[^|"]*$/, '')} ${p}` : `${v} | ${p}`; campo.scrollLeft = campo.scrollWidth; }
    else if ('tira' in b.dataset) { const semArq = v.replace(/\s*>[^|"]*$/, ''); campo.value = semArq !== v ? semArq : separarEtapas(v).slice(0, -1).join(' | '); }
    else if ('dica' in b.dataset) fala(MISSOES_PIPE[n].dica, 'dica');
    else if ('prox' in b.dataset) abrir([...MISSOES_PIPE.keys()].find(k => !feitas.has(k)) ?? 0);
  });
  $('.pp-linha').addEventListener('submit', e => { e.preventDefault(); rodar(); });
  abrir(0);
}
