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
        <path d="M10 10h26c12.2 0 22 9.8 22 22v22H32c-12.2 0-22-9.8-22-22V10z" fill="#69b53f" stroke="#181b26" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M15 15h20c9.9 0 18 8.1 18 18v16H33c-9.9 0-18-8.1-18-18V15z" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M21 21v14c0 4.4 3.6 8 8 8h16V31c0-3.3-2.7-6-6-6-1.9 0-3.6.9-4.7 2.3A5.9 5.9 0 0 0 29.5 25c-1.8 0-3.3.7-4.5 1.9V21h-4zm4 13.8V31c0-1.4 1.1-2.5 2.5-2.5S30 29.6 30 31v7.5h4V31c0-1.4 1.1-2.5 2.5-2.5S39 29.6 39 31v8H29c-2.2 0-4-1.8-4-4.2z" fill="#ffffff"/>
      </svg>`;
    case 'zorin':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="29" fill="#ffffff" stroke="#181b26" stroke-width="2.4"/>
        <polygon points="18,17 46,17 50,23 14,23" fill="#15a6f0"/>
        <polygon points="14,41 50,41 46,47 18,47" fill="#15a6f0"/>
        <polygon points="12,26 24,26 12,38" fill="#15a6f0"/>
        <polygon points="52,26 52,38 40,38" fill="#15a6f0"/>
        <polygon points="40,26 52,26 24,38 12,38" fill="#15a6f0"/>
      </svg>`;
    case 'ubuntu':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="29" fill="#e95420" stroke="#181b26" stroke-width="2.4"/>
        <circle cx="32" cy="32" r="14.5" fill="none" stroke="#ffffff" stroke-width="5.2"/>
        <line x1="32" y1="32" x2="10" y2="32" stroke="#e95420" stroke-width="3.2"/>
        <line x1="32" y1="32" x2="43" y2="13" stroke="#e95420" stroke-width="3.2"/>
        <line x1="32" y1="32" x2="43" y2="51" stroke="#e95420" stroke-width="3.2"/>
        <circle cx="15" cy="32" r="5.2" fill="#ffffff" stroke="#e95420" stroke-width="2.6"/>
        <circle cx="40.5" cy="17.3" r="5.2" fill="#ffffff" stroke="#e95420" stroke-width="2.6"/>
        <circle cx="40.5" cy="46.7" r="5.2" fill="#ffffff" stroke="#e95420" stroke-width="2.6"/>
      </svg>`;
    case 'fedora':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M32 4C16.5 4 4 16.5 4 32v20c0 4.4 3.6 8 8 8h20c15.5 0 28-12.5 28-28S47.5 4 32 4z" fill="#294172" stroke="#181b26" stroke-width="2.4"/>
        <path d="M40.5 14.5c-5.8 0-10.5 4.7-10.5 10.5v5.5h-5.5c-5.8 0-10.5 4.7-10.5 10.5S18.7 51.5 24.5 51.5 35 46.8 35 41v-5.5h5.5c5.8 0 10.5-4.7 10.5-10.5s-4.7-10.5-10.5-10.5zm0 16H35V25c0-3 2.5-5.5 5.5-5.5S46 22 46 25s-2.5 5.5-5.5 5.5zM24.5 46.5c-3 0-5.5-2.5-5.5-5.5s2.5-5.5 5.5-5.5H30V41c0 3-2.5 5.5-5.5 5.5z" fill="#51a2da"/>
        <path d="M40.5 14.5c-5.8 0-10.5 4.7-10.5 10.5v16c0 3-2.5 5.5-5.5 5.5-2.4 0-4.4-1.5-5.2-3.6h-5.3c.9 5 5.3 8.6 10.5 8.6 5.8 0 10.5-4.7 10.5-10.5v-5.5h5.5v-5H35V25c0-3 2.5-5.5 5.5-5.5 2.4 0 4.4 1.5 5.2 3.6h5.2c-.9-5-5.2-8.6-10.4-8.6z" fill="#ffffff"/>
      </svg>`;
    case 'pop':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="29" fill="#48b9c7" stroke="#181b26" stroke-width="2.4"/>
        <path d="M19.5 44.5L23.5 17.5h9.2c5.4 0 8.5 3 8 7.8-.5 4.9-4.2 8-9.8 8h-4.4l-1.7 11.2h-5.3zm7.8-15.6h3.5c2.7 0 4.4-1.3 4.6-3.5.2-2.1-1.1-3.3-3.7-3.3h-3.4l-1 6.8z" fill="#ffffff"/>
        <path d="M45.5 17.5l-3.8 18.2h-4.4l3.8-18.2h4.4z" fill="#ffffff"/>
        <circle cx="38.5" cy="41.2" r="2.9" fill="#ffffff"/>
        <rect x="17" y="47.5" width="30" height="3.6" rx="1.8" fill="#ffffff"/>
      </svg>`;
    case 'debian':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="29" fill="#ffffff" stroke="#181b26" stroke-width="2.4"/>
        <path d="M36.5 52.5C22.5 51.2 13 40.5 13.5 27.5 14 15.8 23.2 8.5 34.8 9.2c9.5.6 16.2 7.5 15.8 16.2-.4 7.8-6.4 13.4-13.8 13-6.2-.3-10.6-4.8-10.2-10.5.3-4.6 3.8-7.8 8.2-7.5 3.3.2 5.6 2.5 5.4 5.4-.2 2.2-1.8 3.6-3.9 3.5-1.5-.1-2.5-1.1-2.4-2.5" fill="none" stroke="#a80030" stroke-width="4.4" stroke-linecap="round"/>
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
