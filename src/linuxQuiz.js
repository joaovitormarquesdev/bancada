import './linuxQuiz.css';

const PERGUNTAS = [
  {
    id: 'pc',
    titulo: 'Como é o computador onde você vai usar?',
    opcoes: [
      { id: 'antigo', texto: 'PC / notebook antigo (4 GB de RAM ou menos, HD mecânico)' },
      { id: 'comum', texto: 'PC / notebook comum (8 GB de RAM, SSD)' },
      { id: 'moderno', texto: 'PC moderno / gamer (16 GB+ de RAM ou placa NVIDIA dedicada)' },
    ],
  },
  {
    id: 'objetivo',
    titulo: 'Qual é o seu objetivo principal?',
    opcoes: [
      { id: 'migracao', texto: 'Uso diário, estudos e migrar do Windows sem dor de cabeça' },
      { id: 'ti', texto: 'Trabalhar com TI, redes, servidores e laboratório' },
      { id: 'dev', texto: 'Programação, desenvolvimento e tecnologia mais recente' },
      { id: 'jogos', texto: 'Jogos (Steam) e uso pesado com GPU dedicada' },
    ],
  },
  {
    id: 'visual',
    titulo: 'Que estilo de visual você prefere?',
    opcoes: [
      { id: 'windows', texto: 'Bem parecido com o Windows (menu Iniciar e barra embaixo)' },
      { id: 'moderno', texto: 'Visual moderno e diferente (estilo macOS / tablet)' },
      { id: 'leve', texto: 'Tanto faz, quero leveza e estabilidade acima de tudo' },
    ],
  },
  {
    id: 'teste',
    titulo: 'Como você quer testar primeiro?',
    opcoes: [
      { id: 'live', texto: 'Sem mexer no Windows (pendrive Live ou VirtualBox)' },
      { id: 'dual', texto: 'Instalar em Dual Boot junto com o Windows' },
      { id: 'limpa', texto: 'Instalar direto como sistema principal' },
    ],
  },
];

const DISTROS = {
  mintCinnamon: {
    nome: 'Linux Mint 22 Cinnamon',
    meta: 'Base Ubuntu · Interface Cinnamon · apt',
    resumo: 'A porta de entrada mais tranquila para quem sai do Windows e quer tudo funcionando sem complicação.',
  },
  mintXfce: {
    nome: 'Linux Mint XFCE',
    meta: 'Base Ubuntu · Interface XFCE · apt',
    resumo: 'Traz a mesma facilidade do Linux Mint, mas com uma interface bem mais leve para ressuscitar máquinas antigas.',
  },
  zorin: {
    nome: 'Zorin OS Core',
    meta: 'Base Ubuntu · Visual polido · apt',
    resumo: 'Acabamento moderno e familiar que deixa a transição do Windows 10/11 natural logo no primeiro uso.',
  },
  ubuntu: {
    nome: 'Ubuntu 24.04 LTS',
    meta: 'Base Debian · Interface GNOME · apt',
    resumo: 'O Linux mais documentado da internet e presença constante em empresas, servidores e tutoriais de TI.',
  },
  fedora: {
    nome: 'Fedora Workstation',
    meta: 'Ecossistema Red Hat · Interface GNOME · dnf',
    resumo: 'Moderno, limpo e atualizado, excelente para programar e aprender o ecossistema Red Hat usado em servidores corporativos.',
  },
  pop: {
    nome: 'Pop!_OS',
    meta: 'Base Ubuntu · ISO pronta para NVIDIA · apt',
    resumo: 'Ótimo desempenho com placa de vídeo dedicada, instalação descomplicada de drivers NVIDIA e foco em produtividade e Steam.',
  },
  debian: {
    nome: 'Debian 12 XFCE',
    meta: 'Base Debian pura · Interface XFCE · apt',
    resumo: 'Famoso pela estabilidade extrema e baixo consumo de memória, perfeito para laboratório de TI, servidores e PCs antigos.',
  },
};

function escolherRecomendacao(resp) {
  let principal = 'mintCinnamon';
  let segunda = 'zorin';

  if (resp.pc === 'antigo') {
    if (resp.objetivo === 'ti' || (resp.visual === 'leve' && resp.objetivo === 'dev')) {
      principal = 'debian';
      segunda = 'mintXfce';
    } else {
      principal = 'mintXfce';
      segunda = 'debian';
    }
  } else if (resp.objetivo === 'jogos') {
    principal = 'pop';
    segunda = resp.visual === 'windows' ? 'mintCinnamon' : 'fedora';
  } else if (resp.pc === 'moderno' && resp.objetivo === 'dev' && resp.visual !== 'windows') {
    principal = resp.visual === 'moderno' ? 'fedora' : 'pop';
    segunda = principal === 'fedora' ? 'pop' : 'fedora';
  } else if (resp.objetivo === 'dev') {
    principal = 'fedora';
    segunda = resp.pc === 'moderno' ? 'pop' : 'ubuntu';
  } else if (resp.objetivo === 'ti') {
    if (resp.visual === 'leve') {
      principal = 'debian';
      segunda = 'ubuntu';
    } else {
      principal = 'ubuntu';
      segunda = 'fedora';
    }
  } else {
    // migracao em PC comum ou moderno
    if (resp.visual === 'moderno') {
      principal = 'zorin';
      segunda = 'ubuntu';
    } else if (resp.visual === 'leve') {
      principal = 'mintCinnamon';
      segunda = 'debian';
    } else {
      principal = 'mintCinnamon';
      segunda = 'zorin';
    }
  }

  const motivos = [];
  if (resp.pc === 'antigo') {
    motivos.push('Consome pouca memória RAM e não pesa no processador nem no HD mecânico.');
  } else if (resp.pc === 'moderno') {
    motivos.push('Aproveita bem seu hardware moderno, SSD e recursos de placa de vídeo dedicada.');
  } else {
    motivos.push('Roda com folga em computadores de 8 GB de RAM com SSD, sem engasgos no uso diário.');
  }

  if (resp.objetivo === 'migracao') {
    motivos.push('Já vem pronta com navegador, LibreOffice, loja gráfica e drivers fáceis para migrar do Windows sem stress.');
  } else if (resp.objetivo === 'ti') {
    motivos.push('Usa comandos e estrutura muito próximos do que você encontra em servidores reais e laboratórios de TI.');
  } else if (resp.objetivo === 'dev') {
    motivos.push('Facilita instalar ferramentas modernas de desenvolvimento como VS Code, Git, Docker, Python e Node.js.');
  } else if (resp.objetivo === 'jogos') {
    motivos.push('Tem ótimo suporte para drivers de GPU e facilita rodar a biblioteca da Steam usando Proton.');
  }

  if (resp.visual === 'windows') {
    motivos.push('Mantém a organização familiar de menu Iniciar e barra de tarefas na parte de baixo da tela.');
  } else if (resp.visual === 'moderno') {
    motivos.push('Entrega um visual limpo, moderno e bem resolvido para quem quer sair da cara clássica do Windows.');
  } else {
    motivos.push('Prioriza estabilidade, resposta rápida e menos distrações visuais no dia a dia.');
  }

  let passoTexto = '';
  let links = [];

  if (resp.teste === 'live') {
    passoTexto = 'Baixe a ISO oficial, coloque em um pendrive com Ventoy para testar no Modo Live sem tocar no Windows, ou crie uma máquina virtual no VirtualBox para praticar com risco zero.';
    links = [
      { href: '#sys-1', label: 'Montar pendrive com Ventoy' },
      { href: '#ad-servicos', label: 'Testar no VirtualBox' },
      { href: '#linux-1', label: 'Primeiros passos no Linux' },
    ];
  } else if (resp.teste === 'dual') {
    passoTexto = 'Faça backup dos arquivos importantes, prepare o pendrive com Ventoy, teste Wi-Fi e som no Modo Live e só então escolha a opção de instalar ao lado do Windows.';
    links = [
      { href: '#sys-1', label: 'Pendrive e partições' },
      { href: '#sys-3', label: 'Checklist de backup' },
      { href: '#linux-1', label: 'Primeiros passos no Linux' },
    ];
  } else {
    passoTexto = 'Antes de apagar o disco, revise seu backup completo. Depois monte o pendrive com Ventoy, confira Wi-Fi e brilho no Modo Live e siga para a instalação limpa.';
    links = [
      { href: '#sys-3', label: 'Fazer backup antes' },
      { href: '#sys-1', label: 'Criar pendrive bootável' },
      { href: '#linux-1', label: 'Primeiros passos no Linux' },
    ];
  }

  return {
    principal: DISTROS[principal],
    segunda: DISTROS[segunda],
    motivos,
    passoTexto,
    links,
  };
}

export function montarLinuxQuiz(raiz = document) {
  const host = raiz.querySelector('#quiz-linux');
  if (!host) return;

  const estado = {
    pc: null,
    objetivo: null,
    visual: null,
    teste: null,
  };

  function render() {
    const respondidas = Object.values(estado).filter(Boolean).length;
    const completo = respondidas === PERGUNTAS.length;
    const rec = completo ? escolherRecomendacao(estado) : null;

    host.innerHTML = `
      <div class="lq-box">
        <div class="lq-topo">
          <div class="lq-titulo">
            <strong>Assistente de escolha de Linux</strong>
            <small>Clique nas opções que melhor descrevem o seu cenário</small>
          </div>
          <div class="lq-progresso">
            <span class="lq-cont ${completo ? 'completo' : ''}">${respondidas} de ${PERGUNTAS.length} respondidas</span>
            ${respondidas > 0 ? '<button type="button" class="lq-reset" data-lq-reset>Limpar escolhas</button>' : ''}
          </div>
        </div>

        <div class="lq-corpo">
          ${PERGUNTAS.map((p, idx) => `
            <div class="lq-perg">
              <div class="lq-perg-cab">
                <span class="lq-num">0${idx + 1}</span>
                <h3>${p.titulo}</h3>
              </div>
              <div class="lq-opcoes" role="group" aria-label="${p.titulo}">
                ${p.opcoes.map(op => {
                  const ativo = estado[p.id] === op.id;
                  return `<button type="button" class="lq-opcao" data-perg="${p.id}" data-val="${op.id}" aria-pressed="${ativo ? 'true' : 'false'}">
                    <span class="lq-bolinha" aria-hidden="true"></span>
                    <span>${op.texto}</span>
                  </button>`;
                }).join('')}
              </div>
            </div>
          `).join('')}
        </div>

        <div class="lq-resultado" aria-live="polite">
          ${!completo
            ? `<p class="lq-pendente">Responda às ${PERGUNTAS.length - respondidas} ${PERGUNTAS.length - respondidas === 1 ? 'pergunta restante' : 'perguntas restantes'} acima para ver sua recomendação personalizada.</p>`
            : `
              <div class="lq-card">
                <div class="lq-card-topo">
                  <div>
                    <span class="lq-selo">Recomendação #1 para você</span>
                    <h3 class="lq-distro-nome">${rec.principal.nome}</h3>
                    <p class="lq-distro-sub">${rec.principal.resumo}</p>
                  </div>
                  <span class="lq-meta">${rec.principal.meta}</span>
                </div>

                <div class="lq-grade">
                  <div class="lq-bloco">
                    <h4>Por que ela combina com você</h4>
                    <ul>
                      ${rec.motivos.map(m => `<li>${m}</li>`).join('')}
                    </ul>
                  </div>

                  <div class="lq-bloco">
                    <h4>Segunda opção para considerar</h4>
                    <p><strong>${rec.segunda.nome}</strong> (${rec.segunda.meta}): ${rec.segunda.resumo}</p>
                  </div>
                </div>

                <div class="lq-bloco lq-bloco-passo">
                  <h4>Próximo passo prático</h4>
                  <p>${rec.passoTexto}</p>
                </div>

                <div class="lq-acoes">
                  <div class="lq-links">
                    ${rec.links.map((l, i) => `<a class="bt peq ${i === 0 ? '' : 'claro'}" href="${l.href}">${l.label}</a>`).join('')}
                  </div>
                  <button type="button" class="lq-reset" data-lq-reset>Refazer escolhas</button>
                </div>
              </div>
            `}
        </div>
      </div>
    `;
  }

  host.addEventListener('click', e => {
    const btnOp = e.target.closest('.lq-opcao');
    if (btnOp) {
      estado[btnOp.dataset.perg] = btnOp.dataset.val;
      render();
      return;
    }
    if (e.target.closest('[data-lq-reset]')) {
      estado.pc = null;
      estado.objetivo = null;
      estado.visual = null;
      estado.teste = null;
      render();
    }
  });

  render();
}
