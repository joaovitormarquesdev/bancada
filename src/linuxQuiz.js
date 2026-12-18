import './linuxQuiz.css';

const PERGUNTAS = [
  {
    id: 'pc',
    curto: 'Hardware',
    titulo: 'Como é o computador onde você vai usar?',
    sub: 'Isso ajuda a escolher uma interface leve o suficiente para rodar lisa no seu PC.',
    opcoes: [
      {
        id: 'antigo',
        tag: 'Leveza máxima',
        titulo: 'PC ou notebook mais antigo',
        desc: '4 GB de RAM ou menos, processador antigo ou HD mecânico.',
      },
      {
        id: 'comum',
        tag: 'Mais comum',
        titulo: 'PC ou notebook do dia a dia',
        desc: '8 GB de RAM e SSD (roda quase tudo com folga).',
      },
      {
        id: 'moderno',
        tag: 'Alto desempenho',
        titulo: 'PC moderno ou gamer',
        desc: '16 GB+ de RAM ou placa de vídeo NVIDIA dedicada.',
      },
    ],
  },
  {
    id: 'objetivo',
    curto: 'Objetivo',
    titulo: 'Qual é o seu objetivo principal com o Linux?',
    sub: 'Cada distribuição brilha em um tipo de rotina diferente.',
    opcoes: [
      {
        id: 'migracao',
        tag: 'Sem dor de cabeça',
        titulo: 'Uso diário, estudos e migrar do Windows',
        desc: 'Navegar, estudar, planilhas, vídeos e usar no dia a dia sem complicação.',
      },
      {
        id: 'ti',
        tag: 'Infra e redes',
        titulo: 'Trabalhar com TI, redes e servidores',
        desc: 'Aprender terminal, SSH, laboratório, serviços e comandos de empresa.',
      },
      {
        id: 'dev',
        tag: 'Código e ferramentas',
        titulo: 'Programação e desenvolvimento',
        desc: 'VS Code, Git, Docker, Python, Node.js e pacotes mais recentes.',
      },
      {
        id: 'jogos',
        tag: 'Steam e GPU',
        titulo: 'Jogos na Steam e uso pesado de vídeo',
        desc: 'Driver NVIDIA fácil, desempenho gráfico e Proton pronto para jogar.',
      },
    ],
  },
  {
    id: 'visual',
    curto: 'Visual',
    titulo: 'Que estilo de tela você prefere?',
    sub: 'No Linux o motor por baixo é o mesmo; você escolhe o painel que te deixa mais à vontade.',
    opcoes: [
      {
        id: 'windows',
        tag: 'Familiar',
        titulo: 'Bem parecido com o Windows',
        desc: 'Menu Iniciar no canto esquerdo, barra de tarefas embaixo e ícones na área de trabalho.',
      },
      {
        id: 'moderno',
        tag: 'Visual novo',
        titulo: 'Moderno e diferente (estilo macOS)',
        desc: 'Barra superior limpa, dock central e foco em janelas organizadas.',
      },
      {
        id: 'leve',
        tag: 'Direto ao ponto',
        titulo: 'Tanto faz, quero leveza e estabilidade',
        desc: 'Menos efeitos visuais, resposta instantânea e consumo mínimo de RAM.',
      },
    ],
  },
  {
    id: 'teste',
    curto: 'Começar',
    titulo: 'Como você quer dar o primeiro passo?',
    sub: 'Você não precisa apagar o Windows hoje para experimentar o Linux de verdade.',
    opcoes: [
      {
        id: 'live',
        tag: 'Risco zero',
        titulo: 'Testar sem mexer no Windows',
        desc: 'Rodar direto do pendrive (Modo Live) ou dentro do VirtualBox.',
      },
      {
        id: 'dual',
        tag: 'Os dois juntos',
        titulo: 'Instalar em Dual Boot',
        desc: 'Escolher entre Windows e Linux toda vez que ligar o computador.',
      },
      {
        id: 'limpa',
        tag: 'Troca completa',
        titulo: 'Instalar como sistema principal',
        desc: 'Fazer backup antes e dedicar o SSD inteiro ao Linux.',
      },
    ],
  },
];

function svgDistro(id) {
  switch (id) {
    case 'mint':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#69b53f" stroke="#181b26" stroke-width="2.5"/>
        <path d="M16 20h10v18c0 5 4 9 9 9h11V29c0-5-4-9-9-9h-3v-4h3c7.2 0 13 5.8 13 13v22H35c-7.2 0-13-5.8-13-13V24h-6v-4z" fill="#ffffff"/>
        <path d="M29 26h4v12c0 2.2 1.8 4 4 4h5V31c0-1.7-1.3-3-3-3s-3 1.3-3 3v7h-3v-7c0-3.3 2.7-6 6-6s6 2.7 6 6v14h-8c-4.4 0-8-3.6-8-8V26z" fill="#ffffff"/>
      </svg>`;
    case 'zorin':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="#15a6f0" stroke="#181b26" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="21,21 43,21 47,27 25,27" fill="#ffffff"/>
        <polygon points="17,37 39,37 43,43 21,43" fill="#ffffff"/>
        <polygon points="39,27 45,27 25,37 19,37" fill="#e6f7ff"/>
      </svg>`;
    case 'ubuntu':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#e95420" stroke="#181b26" stroke-width="2.5"/>
        <circle cx="32" cy="32" r="14" fill="none" stroke="#ffffff" stroke-width="4.5"/>
        <circle cx="15" cy="32" r="5" fill="#ffffff" stroke="#e95420" stroke-width="2"/>
        <circle cx="40.5" cy="17.5" r="5" fill="#ffffff" stroke="#e95420" stroke-width="2"/>
        <circle cx="40.5" cy="46.5" r="5" fill="#ffffff" stroke="#e95420" stroke-width="2"/>
      </svg>`;
    case 'fedora':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#3c6eb4" stroke="#181b26" stroke-width="2.5"/>
        <path d="M35 16c-5.5 0-9.5 4-9.5 9.5V31h-4.5c-4.5 0-8 3.5-8 8s3.5 8 8 8 8-3.5 8-8v-3h6.5v-5H29v-5.5c0-2.5 1.8-4.5 4.5-4.5 2.4 0 4.2 1.7 4.5 4h5.2c-.4-5.2-4.6-9-9.7-9zM21 42c-1.7 0-3-1.3-3-3s1.3-3 3-3h3v3c0 1.7-1.3 3-3 3z" fill="#ffffff"/>
      </svg>`;
    case 'pop':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#48b9c7" stroke="#181b26" stroke-width="2.5"/>
        <path d="M18 45V19h11c5.5 0 9 3.2 9 8.2S34.5 35.5 29 35.5h-5.2V45H18zm5.8-14.2h4.7c2.4 0 3.9-1.3 3.9-3.5s-1.5-3.4-3.9-3.4h-4.7v6.9z" fill="#ffffff"/>
        <rect x="42" y="19" width="5.5" height="17" rx="2.5" fill="#ffffff"/>
        <circle cx="44.7" cy="42.5" r="3.2" fill="#ffffff"/>
        <rect x="17" y="48.5" width="30" height="3.2" rx="1.6" fill="#ffffff"/>
      </svg>`;
    case 'debian':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#a80030" stroke="#181b26" stroke-width="2.5"/>
        <path d="M35 49c-9.5-1.5-16.5-9-16.5-18.5 0-9.5 7.5-16.5 16.5-16.5 7.5 0 13 5.2 13 11.8 0 5.5-4.2 9.7-9.5 9.7-4.4 0-7.5-3-7.5-6.8 0-3 2.2-5.2 5-5.2 2.2 0 3.7 1.4 3.7 3.2" fill="none" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round"/>
      </svg>`;
    default:
      return '';
  }
}

const DISTROS = {
  mintCinnamon: {
    icone: 'mint',
    cor: '#69b53f',
    nome: 'Linux Mint 22 Cinnamon',
    tags: ['Base Ubuntu', 'Cinnamon', 'apt', 'RAM mín. 4 GB'],
    resumo: 'A porta de entrada mais tranquila para quem sai do Windows e quer tudo funcionando sem complicação.',
  },
  mintXfce: {
    icone: 'mint',
    cor: '#69b53f',
    nome: 'Linux Mint XFCE',
    tags: ['Base Ubuntu', 'XFCE leve', 'apt', 'RAM mín. 2 GB'],
    resumo: 'Traz a mesma facilidade do Linux Mint, mas com uma interface bem mais leve para ressuscitar máquinas antigas.',
  },
  zorin: {
    icone: 'zorin',
    cor: '#15a6f0',
    nome: 'Zorin OS Core',
    tags: ['Base Ubuntu', 'Visual polido', 'apt', 'RAM mín. 4 GB'],
    resumo: 'Acabamento moderno e familiar que deixa a transição do Windows 10/11 natural logo no primeiro uso.',
  },
  ubuntu: {
    icone: 'ubuntu',
    cor: '#e95420',
    nome: 'Ubuntu 24.04 LTS',
    tags: ['Base Debian', 'GNOME', 'apt', 'Suporte 5 anos'],
    resumo: 'O Linux mais documentado da internet e presença constante em empresas, servidores e tutoriais de TI.',
  },
  fedora: {
    icone: 'fedora',
    cor: '#3c6eb4',
    nome: 'Fedora Workstation',
    tags: ['Ecossistema Red Hat', 'GNOME puro', 'dnf', 'Pacotes novos'],
    resumo: 'Moderno, limpo e atualizado, excelente para programar e aprender o ecossistema Red Hat usado em servidores corporativos.',
  },
  pop: {
    icone: 'pop',
    cor: '#48b9c7',
    nome: 'Pop!_OS',
    tags: ['Base Ubuntu', 'ISO pronta NVIDIA', 'apt', 'Steam / Dev'],
    resumo: 'Ótimo desempenho com placa de vídeo dedicada, instalação descomplicada de drivers NVIDIA e foco em produtividade e Steam.',
  },
  debian: {
    icone: 'debian',
    cor: '#a80030',
    nome: 'Debian 12 XFCE',
    tags: ['Debian puro', 'XFCE leve', 'apt', 'Estabilidade máxima'],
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
      { href: '#srv-virtualizacao', label: 'Testar no VirtualBox' },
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
  let passo = 0; // 0..3 = pergunta atual, 4 = tela de resultado

  function renderPassos() {
    return `
      <div class="lq-steps" role="navigation" aria-label="Etapas do assistente">
        ${PERGUNTAS.map((p, i) => {
          const respondida = Boolean(estado[p.id]);
          const atual = passo === i;
          const clicavel = respondida || i <= passo;
          return `<button type="button" class="lq-step${atual ? ' atual' : ''}${respondida ? ' feita' : ''}" data-lq-ir="${i}"${clicavel ? '' : ' disabled'}>
            <span class="lq-step-n">${respondida && !atual ? '✓' : `0${i + 1}`}</span>
            <span class="lq-step-lbl">${p.curto}</span>
          </button>`;
        }).join('')}
      </div>
    `;
  }

  function renderPergunta() {
    const p = PERGUNTAS[passo];
    const valorAtual = estado[p.id];
    const pct = Math.round(((passo + 1) / PERGUNTAS.length) * 100);

    return `
      <div class="lq-prog-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
      <div class="lq-palco">
        <div class="lq-perg-head">
          <span class="lq-eyebrow">Pergunta ${passo + 1} de ${PERGUNTAS.length}</span>
          <h3>${p.titulo}</h3>
          <p class="lq-sub">${p.sub}</p>
        </div>

        <div class="lq-opcoes" role="group" aria-label="${p.titulo}">
          ${p.opcoes.map(op => {
            const ativo = valorAtual === op.id;
            return `<button type="button" class="lq-opcao${ativo ? ' selecionada' : ''}" data-perg="${p.id}" data-val="${op.id}" aria-pressed="${ativo ? 'true' : 'false'}">
              <span class="lq-op-topo">
                <span class="lq-op-tag">${op.tag}</span>
                <span class="lq-op-seta" aria-hidden="true">→</span>
              </span>
              <strong class="lq-op-tit">${op.titulo}</strong>
              <span class="lq-op-desc">${op.desc}</span>
            </button>`;
          }).join('')}
        </div>

        <div class="lq-nav">
          ${passo > 0
            ? '<button type="button" class="lq-voltar" data-lq-voltar>← Voltar</button>'
            : '<span class="lq-dica">Clique em uma opção para avançar automaticamente</span>'}
          ${valorAtual
            ? `<button type="button" class="bt peq" data-lq-avancar>${passo === PERGUNTAS.length - 1 ? 'Ver recomendação →' : 'Próxima →'}</button>`
            : ''}
        </div>
      </div>
    `;
  }

  function renderResultado() {
    const rec = escolherRecomendacao(estado);
    const resumoEscolhas = PERGUNTAS.map((p, i) => {
      const op = p.opcoes.find(o => o.id === estado[p.id]);
      return `<button type="button" class="lq-chip-resp" data-lq-ir="${i}" title="Alterar resposta de ${p.curto}">
        <span>${p.curto}:</span> <strong>${op ? op.tag : ''}</strong>
      </button>`;
    }).join('');

    return `
      <div class="lq-prog-bar" aria-hidden="true"><i style="width:100%"></i></div>
      <div class="lq-palco lq-res-palco" aria-live="polite">
        <div class="lq-hero-res" style="--distro-cor:${rec.principal.cor}">
          <div class="lq-distro-icone-wrap">
            <div class="lq-distro-icone">${svgDistro(rec.principal.icone)}</div>
          </div>
          <span class="lq-selo">Recomendação #1 para o seu perfil</span>
          <h3 class="lq-distro-nome">${rec.principal.nome}</h3>
          <p class="lq-distro-sub">${rec.principal.resumo}</p>
          <div class="lq-tags">
            ${rec.principal.tags.map(t => `<span class="lq-tag">${t}</span>`).join('')}
          </div>
        </div>

        <div class="lq-grade">
          <div class="lq-bloco">
            <h4>Por que ela combina com você</h4>
            <ul>
              ${rec.motivos.map(m => `<li>${m}</li>`).join('')}
            </ul>
          </div>

          <div class="lq-bloco lq-bloco-alt">
            <h4>Segunda opção para considerar</h4>
            <div class="lq-alt-head">
              <div class="lq-alt-icone">${svgDistro(rec.segunda.icone)}</div>
              <div>
                <strong class="lq-alt-nome">${rec.segunda.nome}</strong>
                <span class="lq-alt-meta">${rec.segunda.tags.slice(0, 3).join(' · ')}</span>
              </div>
            </div>
            <p>${rec.segunda.resumo}</p>
          </div>
        </div>

        <div class="lq-bloco lq-bloco-passo">
          <h4>Próximo passo prático</h4>
          <p>${rec.passoTexto}</p>
          <div class="lq-links">
            ${rec.links.map((l, i) => `<a class="bt peq ${i === 0 ? '' : 'claro'}" href="${l.href}">${l.label}</a>`).join('')}
          </div>
        </div>

        <div class="lq-rodape-res">
          <div class="lq-chips-resumo" aria-label="Suas respostas (clique para ajustar)">
            ${resumoEscolhas}
          </div>
          <button type="button" class="lq-reset" data-lq-reset>Refazer assistente</button>
        </div>
      </div>
    `;
  }

  function render() {
    const completo = passo >= PERGUNTAS.length;
    host.innerHTML = `
      <div class="lq-box">
        <div class="lq-topo">
          <div class="lq-titulo">
            <strong>Assistente de escolha de Linux</strong>
            <small>${completo ? 'Resultado pronto com base nas suas 4 respostas' : 'Uma pergunta por vez para achar a distro ideal'}</small>
          </div>
          ${renderPassos()}
        </div>
        ${completo ? renderResultado() : renderPergunta()}
      </div>
    `;
  }

  host.addEventListener('click', e => {
    const btnOp = e.target.closest('.lq-opcao');
    if (btnOp) {
      estado[btnOp.dataset.perg] = btnOp.dataset.val;
      if (passo < PERGUNTAS.length - 1) {
        passo += 1;
      } else {
        passo = PERGUNTAS.length;
      }
      render();
      return;
    }

    const btnIr = e.target.closest('[data-lq-ir]');
    if (btnIr && !btnIr.disabled) {
      passo = Number(btnIr.dataset.lqIr);
      render();
      return;
    }

    if (e.target.closest('[data-lq-voltar]')) {
      passo = Math.max(0, passo - 1);
      render();
      return;
    }

    if (e.target.closest('[data-lq-avancar]')) {
      passo = Math.min(PERGUNTAS.length, passo + 1);
      render();
      return;
    }

    if (e.target.closest('[data-lq-reset]')) {
      estado.pc = null;
      estado.objetivo = null;
      estado.visual = null;
      estado.teste = null;
      passo = 0;
      render();
    }
  });

  render();
}
