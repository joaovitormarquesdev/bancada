import './perfilAluno.css';
import { evento } from './analytics.js';

const CHAVE_STORAGE = 'bancada-perfil-aluno-v1';
const MAX_SUGESTAO = 240;

const PERGUNTAS = [
  {
    chave: 'nivel',
    titulo: 'Seu nível hoje:',
    opcoes: [
      'Começando do zero',
      'Já mexo por conta própria',
      'Já trabalho / estagio em TI',
    ],
  },
  {
    chave: 'faculdade',
    titulo: 'Faculdade ou curso:',
    opcoes: [
      'Não faço no momento',
      'Faculdade (1º ou 2º período)',
      'Faculdade (3º ou 4º período)',
      'Faculdade (5º+ / formado)',
      'Curso técnico / autodidata',
    ],
  },
  {
    chave: 'estagio',
    titulo: 'Estágio ou trabalho:',
    opcoes: [
      'Só estudando',
      'Procurando estágio / vaga júnior',
      'Já estou estagiando',
      'Já trabalho na área',
    ],
  },
  {
    chave: 'foco',
    titulo: 'O que você mais quer destravar aqui:',
    opcoes: [
      'Hardware e BIOS',
      'Redes e Infra',
      'Linux e Terminal',
      'Active Directory',
      'Rotina e Chamados',
      'Segurança',
      'Git e GitHub',
      'Web, HTTP e Bancos de Dados',
    ],
  },
];

const RECOMENDACOES_FOCO = {
  'Hardware e BIOS': {
    rota: '#trilha-sistema',
    cta: 'Ir para Formatação, BIOS e Backup →',
    resumo: 'Comece destravando boot, BIOS/UEFI, partições e diagnóstico de máquina antes de partir para os chamados práticos.',
  },
  'Redes e Infra': {
    rota: '#trilha-rede',
    cta: 'Ir para Redes: Fundamentos e Cabeamento →',
    resumo: 'Foque primeiro em IP, DHCP, DNS, cabos e switch na prática para diagnosticar quedas de rede sem chutar.',
  },
  'Linux e Terminal': {
    rota: '#trilha-comandos',
    cta: 'Ir para Terminal e Linux →',
    resumo: 'Treine navegação, permissões, logs e comandos de rede no terminal interativo para ganhar segurança na linha de comando.',
  },
  'Active Directory': {
    rota: '#trilha-ad',
    cta: 'Ir para Active Directory e Servidores →',
    resumo: 'Pratique criação de usuários, grupos, permissões e reset de senha no simulador de AD para dominar a rotina corporativa.',
  },
  'Rotina e Chamados': {
    rota: '#trilha-rotina',
    cta: 'Ir para Rotina de TI e Impressoras →',
    resumo: 'Veja como priorizar incidentes no GLPI, documentar atendimentos e resolver impressoras de rede e Spooler no suporte do dia a dia.',
  },
  'Segurança': {
    rota: '#trilha-seguranca',
    cta: 'Ir para Segurança no Dia a Dia →',
    resumo: 'Aprenda a identificar phishing em segundos, usar senhas fortes e 2FA, reagir a ransomware com backup 3-2-1 e aplicar privilégio mínimo e VPN.',
  },
  'Git e GitHub': {
    rota: '#trilha-git',
    cta: 'Ir para Git e GitHub na Prática →',
    resumo: 'Domine os 6 comandos essenciais, branches, merge, Pull Requests e .gitignore para versionar scripts e projetos sem medo.',
  },
  'Web, HTTP e Bancos de Dados': {
    rota: '#trilha-web',
    cta: 'Ir para Web, HTTP e Bancos de Dados →',
    resumo: 'Entenda como a Web funciona, leia JSON e códigos HTTP (401, 403, 404, 500), consulte bancos com SQL e investigue tudo no DevTools.',
  },
};

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

function lerPerfilSalvo() {
  try {
    const raw = localStorage.getItem(CHAVE_STORAGE);
    if (!raw) return null;
    const dados = JSON.parse(raw);
    if (
      dados &&
      typeof dados.nivel === 'string' &&
      typeof dados.faculdade === 'string' &&
      typeof dados.estagio === 'string' &&
      typeof dados.foco === 'string'
    ) {
      return {
        nivel: dados.nivel,
        faculdade: dados.faculdade,
        estagio: dados.estagio,
        foco: dados.foco,
        sugestao: typeof dados.sugestao === 'string' ? dados.sugestao.slice(0, MAX_SUGESTAO) : '',
      };
    }
  } catch {
    // localStorage indisponivel ou conteudo invalido
  }
  return null;
}

function salvarPerfilLocal(dados) {
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(dados));
  } catch {
    // Ignora falha de armazenamento em modo privado restrito
  }
}

function montarTextoRecomendacao(perfil) {
  const base = RECOMENDACOES_FOCO[perfil.foco] || RECOMENDACOES_FOCO['Hardware e BIOS'];
  let complemento = '';

  if (perfil.estagio === 'Procurando estágio / vaga júnior') {
    complemento = ' Depois da primeira aula, resolva 2 ou 3 chamados no GLPI para chegar afiado em entrevistas técnicas.';
  } else if (perfil.estagio === 'Já estou estagiando' || perfil.estagio === 'Já trabalho na área') {
    complemento = ' Use os simuladores e o GLPI para testar cenários antes de mexer no ambiente de produção.';
  } else if (perfil.nivel === 'Começando do zero') {
    complemento = ' Vá no seu ritmo e use os casos do GLPI para fixar cada conceito na prática.';
  } else {
    complemento = ' Combine a trilha com os chamados do GLPI para consolidar o raciocínio de suporte.';
  }

  return {
    rota: base.rota,
    cta: base.cta,
    texto: `${base.resumo}${complemento}`,
  };
}

function enviarPerfilServidor(dados) {
  try {
    fetch('/api/perfil', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    }).catch(() => {});
  } catch {
    // Envio em segundo plano silencioso
  }
}

export function montarPerfilAluno(raiz = document) {
  const host = raiz.querySelector('#perfil-aluno-host');
  if (!host) return;

  let salvo = lerPerfilSalvo();
  let editando = false;
  let expandido = false;
  let rascunho = salvo
    ? { ...salvo }
    : { nivel: '', faculdade: '', estagio: '', foco: '', sugestao: '' };

  function completo(obj) {
    return Boolean(obj.nivel && obj.faculdade && obj.estagio && obj.foco);
  }

  function renderizarFormulario() {
    const aberto = expandido || editando;
    const pronto = completo(rascunho);
    const rotuloToggle = aberto
      ? (editando && salvo ? 'Cancelar' : 'Fechar')
      : 'Responder e personalizar';

    const perguntasHtml = PERGUNTAS.map((p) => {
      const chipsHtml = p.opcoes
        .map((op) => {
          const ativo = rascunho[p.chave] === op;
          return `<button type="button" class="perfil-chip" data-campo="${esc(p.chave)}" data-valor="${esc(op)}" aria-pressed="${ativo ? 'true' : 'false'}">${esc(op)}</button>`;
        })
        .join('');

      return `
        <div class="perfil-grupo" role="group" aria-label="${esc(p.titulo)}">
          <span class="perfil-pergunta">${esc(p.titulo)}</span>
          <div class="perfil-chips">${chipsHtml}</div>
        </div>
      `;
    }).join('');

    host.innerHTML = `
      <section class="perfil-card ${aberto ? 'is-aberto' : 'is-fechado'}" aria-label="Perfil anônimo do aluno">
        <div class="perfil-topo">
          <div class="perfil-titulo-wrap">
            <span class="perfil-badge">100% anônimo</span>
            <h2 class="perfil-titulo">Conte seu momento na TI (20 segundos)</h2>
          </div>
          <button type="button" class="bt claro peq perfil-toggle" data-perfil-toggle aria-expanded="${aberto ? 'true' : 'false'}" aria-controls="perfil-aluno-corpo">
            ${esc(rotuloToggle)}
          </button>
        </div>

        <div class="perfil-corpo" id="perfil-aluno-corpo" ${aberto ? '' : 'hidden'}>
          <form class="perfil-form" data-perfil-form novalidate>
            <div class="perfil-grade">
              ${perguntasHtml}
            </div>

            <div class="perfil-campo-texto">
              <label for="perfil-sugestao">Algum assunto que você gostaria de ver aqui? (opcional)</label>
              <input
                type="text"
                id="perfil-sugestao"
                name="sugestao"
                maxlength="${MAX_SUGESTAO}"
                placeholder="Ex.: Docker, impressoras em rede, backup em nuvem..."
                value="${esc(rascunho.sugestao)}"
                autocomplete="off"
              >
            </div>

            <div class="perfil-rodape">
              <p class="perfil-privacidade">Sem nome, sem e-mail e sem cadastro. Os dados ajudam a melhorar o projeto e montar sua recomendação.</p>
              <button type="submit" class="bt perfil-enviar" data-perfil-enviar ${pronto ? '' : 'disabled'}>
                Salvar e ver minha recomendação →
              </button>
            </div>
          </form>
        </div>
      </section>
    `;
  }

  function renderizarPlano() {
    const rec = montarTextoRecomendacao(salvo);
    const pills = [salvo.nivel, salvo.faculdade, salvo.estagio, salvo.foco]
      .filter(Boolean)
      .map((item) => `<span class="perfil-pill">${esc(item)}</span>`)
      .join('<span class="perfil-sep" aria-hidden="true">·</span>');

    host.innerHTML = `
      <section class="perfil-card perfil-plano" aria-label="Seu plano personalizado">
        <div class="perfil-topo">
          <div class="perfil-titulo-wrap">
            <span class="perfil-badge plano">Seu plano personalizado</span>
            <h2 class="perfil-titulo">Recomendação para o seu momento</h2>
          </div>
          <button type="button" class="perfil-editar" data-perfil-editar>Editar respostas</button>
        </div>

        <div class="perfil-pills" aria-label="Resumo do seu perfil">
          ${pills}
        </div>

        <p class="perfil-texto">${esc(rec.texto)}</p>

        <div class="perfil-acoes">
          <a class="bt" href="${esc(rec.rota)}">${esc(rec.cta)}</a>
          <a class="bt claro" href="#pratica">Treinar chamados no GLPI</a>
        </div>
      </section>
    `;
  }

  function renderizar() {
    if (salvo && !editando) {
      renderizarPlano();
    } else {
      renderizarFormulario();
    }
  }

  function atualizarBotaoEnviar() {
    const btn = host.querySelector('[data-perfil-enviar]');
    if (btn) {
      btn.disabled = !completo(rascunho);
    }
  }

  if (host.dataset.perfilLigado !== '1') {
    host.dataset.perfilLigado = '1';

    host.addEventListener('click', (e) => {
      const toggle = e.target.closest('[data-perfil-toggle]');
      if (toggle) {
        if (editando && salvo) {
          editando = false;
          expandido = false;
          rascunho = { ...salvo };
        } else {
          expandido = !expandido;
        }
        renderizar();
        return;
      }

      const editar = e.target.closest('[data-perfil-editar]');
      if (editar && salvo) {
        rascunho = { ...salvo };
        editando = true;
        expandido = true;
        renderizar();
        return;
      }

      const chip = e.target.closest('.perfil-chip');
      if (chip) {
        const campo = chip.dataset.campo;
        const valor = chip.dataset.valor;
        if (!campo || !valor) return;

        rascunho[campo] = valor;
        const grupo = chip.closest('.perfil-chips');
        if (grupo) {
          grupo.querySelectorAll('.perfil-chip').forEach((btn) => {
            btn.setAttribute('aria-pressed', btn === chip ? 'true' : 'false');
          });
        }
        atualizarBotaoEnviar();
      }
    });

    host.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'perfil-sugestao') {
        rascunho.sugestao = e.target.value.slice(0, MAX_SUGESTAO);
      }
    });

    host.addEventListener('submit', (e) => {
      const form = e.target.closest('[data-perfil-form]');
      if (!form) return;
      e.preventDefault();
      if (!completo(rascunho)) return;

      const sugestaoLimpa = String(rascunho.sugestao || '').trim().slice(0, MAX_SUGESTAO);
      const dadosFinais = {
        nivel: rascunho.nivel,
        faculdade: rascunho.faculdade,
        estagio: rascunho.estagio,
        foco: rascunho.foco,
        ...(sugestaoLimpa ? { sugestao: sugestaoLimpa } : {}),
      };

      salvarPerfilLocal({ ...dadosFinais, sugestao: sugestaoLimpa });
      enviarPerfilServidor(dadosFinais);
      evento('Perfil', { nivel: dadosFinais.nivel, faculdade: dadosFinais.faculdade, estagio: dadosFinais.estagio, foco: dadosFinais.foco });
      window.dispatchEvent(new CustomEvent('bancada:perfil-salvo', { detail: dadosFinais }));

      salvo = { ...dadosFinais, sugestao: sugestaoLimpa };
      editando = false;
      expandido = false;
      renderizar();
    });
  }

  renderizar();
}
