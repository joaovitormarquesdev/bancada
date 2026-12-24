// Editor de Mermaid (diagrama de sequência): o texto vira desenho enquanto a pessoa digita.
import { diagrama, esc } from './umlTraco.js';

const SETA = [['-->>', 'retorno'], ['->>', 'sinc'], ['-)', 'assinc']];
export function ler(texto) {
  const nomes = new Map(), linhas = [], erros = [], por = id => { if (!nomes.has(id)) nomes.set(id, id); };
  texto.split('\n').forEach((bruto, i) => {
    const s = bruto.trim(); if (!s || s.startsWith('%%')) return; if (i === 0 || (!linhas.length && s.toLowerCase() === 'sequencediagram')) { if (s !== 'sequenceDiagram') erros.push([i, 'A primeira linha precisa ser sequenceDiagram.']); return; }
    const p = s.match(/^(?:participant|actor)\s+(\w+)(?:\s+as\s+(.+))?$/); if (p) { nomes.set(p[1], p[2] ?? p[1]); return; }
    const m = s.match(/^(\w+)\s*(-->>|->>|-\))\s*(\w+)\s*:\s*(.+)$/); if (!m) { erros.push([i, /-/.test(s) && !s.includes(':') ? 'Faltou : e o texto da mensagem.' : 'Não entendi. O formato é App->>API: mensagem']); return; }
    por(m[1]); por(m[3]); if (m[1] === m[3]) { erros.push([i, 'Escolha dois participantes diferentes.']); return; } linhas.push([m[1], m[3], SETA.find(x => x[0] === m[2])[1], m[4].slice(0, 34)]);
  });
  return { nomes, linhas, erros };
}
export const INICIAL = `sequenceDiagram
  participant App
  participant API
  participant GW as Gateway PIX
  App->>API: POST /pedidos
  API->>GW: gerar cobrança
  GW->>API: QR Code`;
const nomeDe = (r, n) => [...r.nomes].find(([id, x]) => id.toLowerCase() === n || x.toLowerCase() === n)?.[0];
export const TAREFAS = [
  ['O QR Code é uma resposta. Troque a seta dele para tracejada: -->>', r => r.linhas.some(([, , t, n]) => t === 'retorno' && /qr/i.test(n))],
  ['Falta a API responder ao App. Escreva essa linha no fim.', r => r.linhas.some(([a, b, t]) => t === 'retorno' && a === nomeDe(r, 'api') && b === nomeDe(r, 'app'))],
  ['Crie o participante Banco e faça a API gravar o pedido nele.', r => { const b = nomeDe(r, 'banco'); return Boolean(b) && r.linhas.some(([a, d, t]) => a === nomeDe(r, 'api') && d === b && t === 'sinc'); }],
  ['O gateway avisa o pagamento depois, sem ninguém esperar. Use -)', r => r.linhas.some(([a, b, t]) => t === 'assinc' && a === nomeDe(r, 'gw') && b === nomeDe(r, 'api'))],
];
export function desenhar(r) {
  const ids = [...r.nomes.keys()].slice(0, 6), n = ids.length || 1, passo = Math.min(220, 660 / Math.max(1, n - 1)), x0 = 400 - passo * (n - 1) / 2, h = Math.max(230, 120 + r.linhas.length * 54);
  return diagrama({ tipo: 'seq', h, nos: ids.map((id, i) => ({ id, t: 'vida', x: x0 + i * passo, y: 30, nome: r.nomes.get(id).slice(0, 16), pe: h - 40 })), linhas: r.linhas.filter(l => ids.includes(l[0]) && ids.includes(l[1])) });
}
export function montarUmlTexto(raiz = document) {
  for (const el of raiz.querySelectorAll('[data-uml-texto]')) {
    if (el.dataset.ok) continue; el.dataset.ok = 1; let n = 0;
    el.innerHTML = `<div class="ut"><p class="ut-tarefa" aria-live="polite"></p><div class="ut-lado"><div class="ut-ed"><p>README.md</p><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Código Mermaid"></textarea><div class="ut-erro" role="status"></div></div><div class="ut-ver"><p>Como o GitHub mostra</p><div></div></div></div></div>`;
    const ta = el.querySelector('textarea'), ver = el.querySelector('.ut-ver div'), erro = el.querySelector('.ut-erro'), tar = el.querySelector('.ut-tarefa'); ta.value = INICIAL;
    const atualizar = () => {
      const r = ler(ta.value); while (n < TAREFAS.length && TAREFAS[n][1](r)) n++;
      ver.innerHTML = desenhar(r); erro.innerHTML = r.erros.length ? `Linha ${r.erros[0][0] + 1}: ${esc(r.erros[0][1])}` : '';
      tar.classList.toggle('feita', n === TAREFAS.length); tar.innerHTML = n < TAREFAS.length ? `<b>${n + 1} de ${TAREFAS.length}</b> ${esc(TAREFAS[n][0])}` : '<b>Pronto.</b> Copie o texto para um README.md dentro de um bloco ```mermaid e o GitHub desenha igual.';
    };
    ta.addEventListener('input', atualizar); atualizar();
  }
}
