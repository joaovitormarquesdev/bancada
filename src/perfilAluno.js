import './perfilAluno.css';
import { evento } from './analytics.js';
import { TRILHAS, MODULOS } from './catalogo.js';

const CHAVE = 'bancada-perfil-aluno-v2';
const MAX_SUGESTAO = 240;

const PERGUNTAS = [
  { chave: 'momento', titulo: 'Onde você está hoje?', opcoes: ['Começando do zero', 'Aprendo por conta própria', 'Faço curso técnico', 'Faço faculdade', 'Já trabalho ou estagio em TI'] },
  { chave: 'objetivo', titulo: 'O que você quer conseguir?', opcoes: ['Primeiro estágio ou emprego', 'Ir bem no curso ou na faculdade', 'Resolver melhor no trabalho', 'Mudar de área', 'Cuidar do meu próprio PC'] },
  { chave: 'foco', titulo: 'Qual assunto você quer aprender primeiro?', opcoes: TRILHAS.map(t => t.nome) },
  { chave: 'origem', titulo: 'Como você chegou aqui?', opcoes: ['Indicação de alguém', 'WhatsApp ou Discord', 'Instagram ou TikTok', 'LinkedIn', 'Google', 'GitHub', 'Resposta de uma IA', 'Outro lugar'] },
];
const DICA = {
  'Primeiro estágio ou emprego': 'Depois dessas aulas, resolva alguns chamados: é o tipo de problema que aparece no primeiro mês.',
  'Ir bem no curso ou na faculdade': 'Faça as perguntas rápidas de cada aula para ver o que ainda falta revisar.',
  'Resolver melhor no trabalho': 'Treine a causa e o conserto na central de chamados antes de mexer no ambiente real.',
  'Mudar de área': 'Vá na ordem das aulas e use os chamados para juntar os assuntos.',
  'Cuidar do meu próprio PC': 'Use os simuladores para errar sem risco antes de abrir ou formatar a sua máquina.',
};

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const valido = d => d && PERGUNTAS.every(p => p.opcoes.includes(d[p.chave]));

function ler() {
  try { const d = JSON.parse(localStorage.getItem(CHAVE)); return valido(d) ? d : null; } catch { return null; }
}
function guardar(d) {
  try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch { /* sem armazenamento */ }
}
function enviar(d) {
  fetch('/api/perfil', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).catch(() => {});
}

export function montarPerfilAluno(raiz = document) {
  const host = raiz.querySelector('#perfil-aluno-host');
  if (!host) return;
  let salvo = ler(), passo = 0, dados = {};

  const pergunta = () => {
    const p = PERGUNTAS[passo];
    return `<h2 tabindex="-1">${esc(p.titulo)}</h2>
      <div class="pf-opcoes" role="group" aria-label="${esc(p.titulo)}">${p.opcoes.map(o => `<button type="button" data-op="${esc(o)}" aria-pressed="${dados[p.chave] === o}">${esc(o)}</button>`).join('')}</div>`;
  };
  const final = () => `<h2 tabindex="-1">Faltou algum assunto no site?</h2>
    <form>
      <label for="pf-sugestao">Opcional. Não escreva nome, telefone nem e-mail.</label>
      <div class="pf-envio"><input id="pf-sugestao" maxlength="${MAX_SUGESTAO}" autocomplete="off" placeholder="Ex.: impressora em rede, Python, backup em nuvem" value="${esc(dados.sugestao)}">
      <button class="bt">Enviar e ver por onde começar</button></div>
    </form>`;
  const resultado = () => {
    const t = TRILHAS.find(x => x.nome === salvo.foco);
    const aulas = t.listas.flatMap(l => MODULOS[l]).filter(([r, , , , breve]) => r && !breve).slice(0, 3);
    return `<section class="pf pf-fim" aria-label="Por onde começar">
      <div class="pf-lado"><h2 tabindex="-1">Comece por ${esc(t.nome)}</h2><p>${esc(DICA[salvo.objetivo])}</p><button type="button" class="pf-link" data-refazer>Mudar respostas</button></div>
      <div class="pf-corpo"><ol class="pf-aulas">${aulas.map(([r, nome]) => `<li><a href="#${esc(r)}">${esc(nome)}</a></li>`).join('')}</ol>
      <div class="pf-pe"><a class="bt" href="#${esc(t.rota)}">Abrir a trilha</a><a class="bt claro" href="#pratica">Resolver chamados</a></div></div>
    </section>`;
  };

  function desenhar(foco) {
    const total = PERGUNTAS.length + 1;
    host.innerHTML = salvo ? resultado() : `<section class="pf" aria-label="Conte seu momento na TI">
      <div class="pf-lado"><p class="pf-nome">Conte seu momento na TI</p><p>As respostas mostram por onde começar e ajudam a decidir as próximas aulas. Não pedimos nome nem e-mail.</p></div>
      <div class="pf-corpo"><div class="pf-prog"><span>${passo + 1} de ${total}</span><i aria-hidden="true"><b style="width:${(passo + 1) / total * 100}%"></b></i>${passo ? '<button type="button" class="pf-link" data-voltar>Voltar</button>' : ''}</div>
      ${passo < PERGUNTAS.length ? pergunta() : final()}</div>
    </section>`;
    if (foco) host.querySelector('h2').focus({ preventScroll: true });
  }

  host.addEventListener('click', e => {
    const op = e.target.closest('[data-op]');
    if (op) { dados[PERGUNTAS[passo].chave] = op.dataset.op; passo++; }
    else if (e.target.closest('[data-voltar]')) { dados.sugestao = host.querySelector('#pf-sugestao')?.value ?? dados.sugestao; passo--; }
    else if (e.target.closest('[data-refazer]')) { dados = { ...salvo }; salvo = null; passo = 0; }
    else return;
    desenhar(true);
  });
  host.addEventListener('submit', e => {
    e.preventDefault();
    const { sugestao: _, ...respostas } = dados, sugestao = host.querySelector('#pf-sugestao').value.trim().slice(0, MAX_SUGESTAO);
    salvo = sugestao ? { ...respostas, sugestao } : respostas;
    guardar(salvo); enviar(salvo); evento('Perfil', respostas);
    desenhar(true);
  });
  desenhar(false);
}
