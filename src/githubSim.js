// Simulador interativo fiel a uma pagina real de repositorio no GitHub
// Tudo acontece dentro da propria tela do GitHub (abas, dropdown <> Code, arquivos, Issues, PR, Actions e Releases)

const ARQUIVOS = {
  'README.md': {
    tipo: 'file',
    msg: 'Atualiza instrucoes de instalacao',
    tempo: 'ha 2 dias',
    conteudo: `# monitor-rede

Ferramenta leve para testar ping, DNS e portas da rede do escritorio.

## 1. So quero instalar (sem terminal)
Abra "Releases" na barra lateral direita e baixe o instalador pronto:
- Windows: monitor-rede-v1.4-win64.exe
- Linux: monitor-rede-v1.4.AppImage

## 2. Quero rodar pelo codigo-fonte (Node.js 20+)
git clone https://github.com/equipe-ti/monitor-rede.git
cd monitor-rede
npm install
npm start`,
  },
  'package.json': {
    tipo: 'file',
    msg: 'Adiciona script npm start',
    tempo: 'ha 5 dias',
    conteudo: `{
  "name": "monitor-rede",
  "version": "1.4.0",
  "description": "Testador rapido de conectividade de rede",
  "scripts": {
    "start": "node src/ping.js",
    "test": "node test/ping.test.js"
  },
  "license": "MIT"
}`,
  },
  '.gitignore': {
    tipo: 'file',
    msg: 'Ignora node_modules e arquivo .env',
    tempo: 'ha 2 semanas',
    conteudo: `# Arquivos que NUNCA devem subir para o GitHub
node_modules/
.env
*.log
dist/`,
  },
  'src/ping.js': {
    tipo: 'file',
    msg: 'Corrige timeout quando DNS nao responde',
    tempo: 'ha 3 dias',
    conteudo: `// Exemplo simples de checagem de host na rede
import dns from 'node:dns/promises';

export async function testarHost(host) {
  const inicio = Date.now();
  const res = await dns.lookup(host);
  return { host, ip: res.address, ms: Date.now() - inicio };
}`,
  },
};

const ISSUES = [
  {
    id: 14,
    titulo: '[Bug] Programa nao abre no Windows 11 ao baixar pelo botao Download ZIP',
    autor: 'carla.suporte',
    tempo: 'aberto ha 3 dias',
    tag: 'bug',
    tagCls: 'bug',
    reacoes: 4,
    secoes: {
      resumo: 'Baixei o projeto clicando em Code -> Download ZIP, descompactei a pasta e cliquei duas vezes em src/ping.js, mas o Windows abriu erro de script em vez do programa.',
      passos: [
        'Acessar o repositorio e clicar em <> Code -> Download ZIP',
        'Extrair monitor-rede-main.zip na Area de Trabalho',
        'Dar duplo clique no arquivo src/ping.js',
      ],
      esperado: 'Abrir a interface do monitor de rede pronto para uso.',
      ambiente: [
        'SO: Windows 11 Pro 23H2 (64-bit)',
        'Origem: Download ZIP da branch main',
        'Node.js instalado: Nao',
        'Terminal testado: PowerShell 7.4',
      ],
      erro: 'Windows Script Host\nErro: Cannot use import statement outside a module (800A03EA)',
    },
    resposta: 'Oi @carla.suporte! O botao "Download ZIP" baixa o codigo-fonte (precisa do Node.js + npm install). Como voce so quer instalar e usar no Windows, baixe o instalador pronto monitor-rede-v1.4-win64.exe na aba Releases. Ja atualizamos o README.md para deixar isso bem visivel no topo!',
  },
  {
    id: 12,
    titulo: '[Feature] Adicionar teste da porta 445 (SMB) para validar pastas Windows',
    autor: 'marcos.redes',
    tempo: 'aberto ha 1 semana',
    tag: 'enhancement',
    tagCls: 'feat',
    reacoes: 7,
    secoes: {
      resumo: 'No suporte N1 testamos muito se o servidor de arquivos SRV-ARQ01 esta respondendo na porta 445 (SMB). Seria otimo ter essa checagem integrada.',
      passos: [
        'Rodar o monitor apontando para um servidor Windows na rede interna',
        'Verificar que hoje ele testa apenas DNS (53) e HTTPS (443)',
      ],
      esperado: 'Exibir tambem o status da porta TCP/445 (SMB) no resumo do host.',
      ambiente: [
        'SO: Ubuntu 24.04 LTS / Windows 10 Enterprise',
        'Versao: v1.4.0 (via git clone)',
        'Node.js: v22.14.0',
      ],
      erro: 'Sem erro (solicitacao de melhoria).',
    },
    resposta: 'Otima sugestao @marcos.redes! Voce mesmo (ou alguem da equipe) ja abriu o Pull Request #15 implementando o teste TCP/445. Da uma olhada na aba Pull requests!',
  },
];

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const OCTOCAT = `<svg viewBox="0 0 24 24" class="gh-octo" aria-hidden="true"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`;

export function montarGithubSim() {
  const host = document.querySelector('[data-sim-github]');
  if (!host || host.dataset.montado) return;
  host.dataset.montado = '1';

  const st = {
    aba: 'code', // 'code' | 'issues' | 'prs' | 'actions' | 'releases'
    branch: 'main',
    codeMenuAberto: false,
    codeProto: 'https', // 'https' | 'ssh'
    copiado: false,
    arquivoAberto: null,
    issueAberta: null,
    prSubAba: 'conv', // 'conv' | 'files'
    prMerged: false,
    starred: false,
    stars: 128,
    forked: false,
    forks: 19,
    toast: '',
  };

  function mostrarToast(msg) {
    st.toast = msg;
    render();
  }

  function renderCode() {
    if (st.arquivoAberto) {
      const arq = ARQUIVOS[st.arquivoAberto];
      return `
        <div class="gh-file-view">
          <div class="gh-file-top">
            <button type="button" class="gh-btn-sec" data-gh-voltar-arquivos>← Voltar aos arquivos</button>
            <strong>${esc(st.arquivoAberto)}</strong>
            <span class="gh-muted">${esc(arq.msg)} · ${esc(arq.tempo)}</span>
          </div>
          <pre class="gh-code-pre">${esc(arq.conteudo)}</pre>
        </div>
      `;
    }

    const linhas = Object.entries(ARQUIVOS)
      .map(
        ([nome, info]) => `
        <button type="button" class="gh-file-row" data-gh-arquivo="${esc(nome)}">
          <span class="gh-file-nome">${nome.includes('/') ? '📁 ' : '📄 '}${esc(nome)}</span>
          <span class="gh-file-msg">${esc(info.msg)}</span>
          <span class="gh-file-time">${esc(info.tempo)}</span>
        </button>
      `
      )
      .join('');

    const cloneUrl =
      st.codeProto === 'https'
        ? 'https://github.com/equipe-ti/monitor-rede.git'
        : 'git@github.com:equipe-ti/monitor-rede.git';

    const dropdown = st.codeMenuAberto
      ? `
        <div class="gh-code-pop" role="dialog" aria-label="Opcoes para baixar o codigo">
          <div class="gh-pop-tabs">
            <button type="button" class="${st.codeProto === 'https' ? 'ativo' : ''}" data-gh-proto="https">HTTPS</button>
            <button type="button" class="${st.codeProto === 'ssh' ? 'ativo' : ''}" data-gh-proto="ssh">SSH</button>
          </div>
          <div class="gh-copy-row">
            <input type="text" readonly value="${esc(cloneUrl)}" aria-label="URL do repositorio">
            <button type="button" class="gh-btn-sec" data-gh-copiar>${st.copiado ? 'Copiado!' : 'Copiar'}</button>
          </div>
          <p class="gh-pop-hint">Use no terminal: <code>git clone ${esc(cloneUrl)}</code> (mantem o historico Git e permite atualizar com <code>git pull</code>).</p>
          <button type="button" class="gh-zip-btn" data-gh-zip>Download ZIP (so os arquivos soltos, sem Git)</button>
        </div>
      `
      : '';

    return `
      <div class="gh-code-layout">
        <div class="gh-code-main">
          <div class="gh-code-bar">
            <div class="gh-code-bar-esq">
              <button type="button" class="gh-btn-sec" data-gh-toggle-branch title="Trocar de branch">
                Branch: <strong>${esc(st.branch)}</strong> ▾
              </button>
              <span class="gh-muted">2 branches · 14 commits</span>
            </div>
            <div class="gh-code-bar-dir">
              <button type="button" class="gh-btn-green" data-gh-toggle-code>&lt;&gt; Code ▾</button>
              ${dropdown}
            </div>
          </div>

          <div class="gh-files-box">
            <div class="gh-files-head">
              <span><strong>equipe-ti</strong> ${st.prMerged ? 'Merge pull request #15 (porta 445 SMB)' : 'Atualiza instrucoes de instalacao'}</span>
              <span class="gh-muted">${st.prMerged ? 'agora mesmo' : 'ha 2 dias'}</span>
            </div>
            ${linhas}
          </div>

          <div class="gh-readme">
            <div class="gh-readme-head">README.md (Manual do projeto)</div>
            <div class="gh-readme-body">
              <h4>monitor-rede</h4>
              <p>Ferramenta leve para testar ping, DNS e portas da rede do escritorio.</p>
              <p><strong>So quero instalar sem usar terminal:</strong> clique em <button type="button" class="gh-link-inline" data-gh-aba="releases">Releases (v1.4.0)</button> na direita e baixe o <code>.exe</code> ou <code>.AppImage</code>.</p>
              <p><strong>Quero rodar pelo codigo-fonte (Node.js):</strong></p>
              <pre>git clone https://github.com/equipe-ti/monitor-rede.git
cd monitor-rede
npm install
npm start</pre>
            </div>
          </div>
        </div>

        <aside class="gh-sidebar">
          <div class="gh-side-sec">
            <h4>About</h4>
            <p>Utilitario de rede criado pela equipe de TI para testar DNS, ping e portas.</p>
            <div class="gh-side-meta">Licenca MIT · ${st.stars} stars · ${st.forks} forks</div>
          </div>
          <div class="gh-side-sec destaque">
            <h4>Releases</h4>
            <button type="button" class="gh-rel-link" data-gh-aba="releases">
              <strong>v1.4.0</strong> <span class="gh-badge-latest">Latest</span>
              <small>Instaladores prontos (.exe, .AppImage, .deb)</small>
            </button>
          </div>
          <div class="gh-side-sec">
            <h4>Languages</h4>
            <div class="gh-lang-bar"><span style="width:86%;background:#f1e05a"></span><span style="width:14%;background:#384d54"></span></div>
            <div class="gh-side-meta">JavaScript 86% · Shell 14%</div>
          </div>
        </aside>
      </div>
    `;
  }

  function renderIssues() {
    if (st.issueAberta) {
      const it = ISSUES.find((x) => x.id === st.issueAberta);
      return `
        <div class="gh-detail">
          <button type="button" class="gh-btn-sec" data-gh-voltar-issues>← Voltar para Issues</button>
          <div class="gh-pr-head">
            <span class="gh-pr-badge open">Open</span>
            <h3>${esc(it.titulo)} <span class="gh-muted">#${it.id}</span></h3>
            <span class="gh-tag-lbl ${esc(it.tagCls)}">${esc(it.tag)}</span>
          </div>
          <div class="gh-comment">
            <div class="gh-comment-head"><strong>@${esc(it.autor)}</strong> · ${esc(it.tempo)} · 👍 ${it.reacoes}</div>
            <div class="gh-issue-body">
              <p><strong>Descricao:</strong> ${esc(it.secoes.resumo)}</p>
              <p><strong>Passos para reproduzir:</strong></p>
              <ol>${it.secoes.passos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
              <p><strong>Comportamento esperado:</strong> ${esc(it.secoes.esperado)}</p>
              <p><strong>Ambiente onde foi testado:</strong></p>
              <ul>${it.secoes.ambiente.map((a) => `<li><code>${esc(a)}</code></li>`).join('')}</ul>
              <p><strong>Saida / Log:</strong></p>
              <pre class="gh-code-pre">${esc(it.secoes.erro)}</pre>
            </div>
          </div>
          <div class="gh-comment resposta">
            <div class="gh-comment-head"><strong>@equipe-ti</strong> <span class="gh-owner-pill">Owner</span> · respondeu ha 2 dias</div>
            <p>${esc(it.resposta)}</p>
          </div>
        </div>
      `;
    }
    return `
      <div class="gh-list-box">
        <div class="gh-list-head">2 Open · Clique em uma Issue para ver o relatorio completo (passos, ambiente e logs)</div>
        ${ISSUES.map(
          (it) => `
          <button type="button" class="gh-issue-row" data-gh-issue="${it.id}">
            <span class="gh-issue-dot">●</span>
            <div>
              <strong>${esc(it.titulo)}</strong>
              <span class="gh-tag-lbl ${esc(it.tagCls)}">${esc(it.tag)}</span>
              <div class="gh-muted">#${it.id} · ${esc(it.tempo)} por @${esc(it.autor)} · 1 comentario · 👍 ${it.reacoes}</div>
            </div>
          </button>
        `
        ).join('')}
      </div>
    `;
  }

  function renderPrs() {
    const corpoPr =
      st.prSubAba === 'files'
        ? `
          <div class="gh-diff">
            <div class="gh-diff-head">src/ping.js <span class="gh-diff-stat">+4 -1</span></div>
            <pre> 12   export async function testarHost(host) {
 13     const inicio = Date.now();
 14     const res = await dns.lookup(host);
<span class="gh-diff-del">-15     return { host, ip: res.address, ms: Date.now() - inicio };</span>
<span class="gh-diff-add">+15     // Novo: verifica porta 445 (compartilhamento Windows SMB)</span>
<span class="gh-diff-add">+16     const smbOk = await testarPortaTcp(res.address, 445, 1500);</span>
<span class="gh-diff-add">+17     return { host, ip: res.address, smbOk, ms: Date.now() - inicio };</span>
 18   }</pre>
          </div>
          <div class="gh-diff">
            <div class="gh-diff-head">test/ping.test.js <span class="gh-diff-stat">+5 -0</span></div>
            <pre><span class="gh-diff-add">+ 1   test('retorna status da porta SMB 445', async () =&gt; {</span>
<span class="gh-diff-add">+ 2     const r = await testarHost('SRV-ARQ01.empresa.local');</span>
<span class="gh-diff-add">+ 3     assert.equal(typeof r.smbOk, 'boolean');</span>
<span class="gh-diff-add">+ 4   });</span></pre>
          </div>
        `
        : `
          <div class="gh-comment">
            <div class="gh-comment-head"><strong>@marcos.redes</strong> abriu este PR ha 1 dia · Fecha #12</div>
            <div class="gh-issue-body">
              <p><strong>O que mudou:</strong> adicionada checagem opcional da porta TCP/445 (SMB) em <code>src/ping.js</code> com timeout de 1,5s e teste automatizado.</p>
              <p><strong>Como foi testado:</strong></p>
              <ul>
                <li>[x] Testado no Windows 11 Pro 23H2 (PowerShell 7.4) apontando para SRV-ARQ01</li>
                <li>[x] Testado no Ubuntu 24.04 LTS (Node v22.14.0)</li>
                <li>[x] Todos os testes unitarios passaram (<code>npm test</code>: 12/12 OK)</li>
              </ul>
            </div>
          </div>
          <div class="gh-comment resposta">
            <div class="gh-comment-head"><strong>@ana.techlead</strong> <span class="gh-badge-latest">Approved</span> · revisou 2 arquivos</div>
            <p>Codigo limpo e timeout bem escolhido para nao travar quando o firewall bloqueia a 445. Aprovado para merge!</p>
          </div>
        `;

    return `
      <div class="gh-detail">
        <div class="gh-pr-head">
          <span class="gh-pr-badge ${st.prMerged ? 'merged' : 'open'}">${st.prMerged ? 'Merged' : 'Open'}</span>
          <h3>feat: adiciona teste de porta 445 (SMB) no monitor <span class="gh-muted">#15</span></h3>
        </div>
        <p class="gh-muted">@marcos.redes quer juntar 2 commits de <code>feat/teste-smb</code> em <code>main</code></p>

        <div class="gh-subtabs">
          <button type="button" class="${st.prSubAba === 'conv' ? 'ativo' : ''}" data-gh-pr-sub="conv">Conversation <span class="gh-cnt">2</span></button>
          <button type="button" class="${st.prSubAba === 'files' ? 'ativo' : ''}" data-gh-pr-sub="files">Files changed <span class="gh-cnt">2</span></button>
        </div>

        ${corpoPr}

        <div class="gh-pr-box">
          <span>${st.prMerged ? '✓ Pull Request incorporado em main! Branch feat/teste-smb pronta para ser apagada.' : '✓ All checks have passed (Build & Test · 12/12) · 1 approving review'}</span>
          ${
            st.prMerged
              ? ''
              : '<button type="button" class="gh-btn-green" data-gh-merge-pr>Merge pull request</button>'
          }
        </div>
      </div>
    `;
  }

  function renderActions() {
    return `
      <div class="gh-list-box">
        <div class="gh-list-head">GitHub Actions (robos que rodam testes e geram instaladores automaticamente a cada push)</div>
        <div class="gh-act-row">
          <span class="gh-act-ok">✓</span>
          <div>
            <strong>Build &amp; Test (Node 22 + Linux/Windows)</strong>
            <div class="gh-muted">Executado automaticamente no ultimo push para main · 42s</div>
          </div>
        </div>
        <div class="gh-act-row">
          <span class="gh-act-ok">✓</span>
          <div>
            <strong>Publicar Release v1.4.0 (.exe e .AppImage)</strong>
            <div class="gh-muted">Gerou os instaladores prontos da aba Releases · 1m 18s</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderReleases() {
    return `
      <div class="gh-detail">
        <div class="gh-rel-head">
          <h3>v1.4.0 <span class="gh-badge-latest">Latest</span></h3>
          <span class="gh-muted">Publicado ha 4 dias por equipe-ti</span>
        </div>
        <p><strong>Para quem so quer instalar e usar (sem compilar codigo):</strong> escolha o instalador do seu sistema abaixo.</p>
        <div class="gh-assets">
          <button type="button" class="gh-asset-row" data-gh-baixar="monitor-rede-v1.4-win64.exe">
            <span>📦 <strong>monitor-rede-v1.4-win64.exe</strong> (Windows 10/11)</span>
            <span class="gh-muted">14,2 MB</span>
          </button>
          <button type="button" class="gh-asset-row" data-gh-baixar="monitor-rede-v1.4.AppImage">
            <span>🐧 <strong>monitor-rede-v1.4.AppImage</strong> (Linux universal)</span>
            <span class="gh-muted">15,8 MB</span>
          </button>
          <button type="button" class="gh-asset-row" data-gh-baixar="monitor-rede-v1.4_amd64.deb">
            <span>🐧 <strong>monitor-rede-v1.4_amd64.deb</strong> (Ubuntu / Mint / Debian)</span>
            <span class="gh-muted">12,1 MB</span>
          </button>
        </div>
      </div>
    `;
  }

  function render() {
    let corpo = '';
    if (st.aba === 'code') corpo = renderCode();
    else if (st.aba === 'issues') corpo = renderIssues();
    else if (st.aba === 'prs') corpo = renderPrs();
    else if (st.aba === 'actions') corpo = renderActions();
    else if (st.aba === 'releases') corpo = renderReleases();

    host.innerHTML = `
      <div class="gh-window">
        <header class="gh-header">
          <div class="gh-repo-title">
            ${OCTOCAT}
            <span class="gh-org">equipe-ti</span> / <strong>monitor-rede</strong>
            <span class="gh-vis">Public</span>
          </div>
          <div class="gh-repo-btns">
            <button type="button" class="gh-mini-btn ${st.forked ? 'ativo' : ''}" data-gh-fork title="Cria uma copia deste repositorio na sua conta">
              Fork <span>${st.forks}</span>
            </button>
            <button type="button" class="gh-mini-btn ${st.starred ? 'ativo' : ''}" data-gh-star title="Salva este repositorio nos seus favoritos">
              ${st.starred ? '★ Starred' : '☆ Star'} <span>${st.stars}</span>
            </button>
          </div>
        </header>

        <nav class="gh-tabs" aria-label="Abas do repositorio GitHub">
          <button type="button" class="gh-tab ${st.aba === 'code' ? 'ativo' : ''}" data-gh-aba="code">&lt;&gt; Code</button>
          <button type="button" class="gh-tab ${st.aba === 'issues' ? 'ativo' : ''}" data-gh-aba="issues">Issues <span class="gh-cnt">2</span></button>
          <button type="button" class="gh-tab ${st.aba === 'prs' ? 'ativo' : ''}" data-gh-aba="prs">Pull requests <span class="gh-cnt">${st.prMerged ? '0' : '1'}</span></button>
          <button type="button" class="gh-tab ${st.aba === 'actions' ? 'ativo' : ''}" data-gh-aba="actions">Actions</button>
          <button type="button" class="gh-tab ${st.aba === 'releases' ? 'ativo' : ''}" data-gh-aba="releases">Releases <span class="gh-cnt">1</span></button>
        </nav>

        ${st.toast ? `<div class="gh-toast" role="status">${esc(st.toast)}</div>` : ''}

        <div class="gh-content">
          ${corpo}
        </div>
      </div>
    `;
  }

  host.addEventListener('click', (ev) => {
    const abaBtn = ev.target.closest('[data-gh-aba]');
    if (abaBtn) {
      st.aba = abaBtn.dataset.ghAba;
      st.codeMenuAberto = false;
      st.arquivoAberto = null;
      st.issueAberta = null;
      st.toast = '';
      render();
      return;
    }

    if (ev.target.closest('[data-gh-toggle-code]')) {
      st.codeMenuAberto = !st.codeMenuAberto;
      st.copiado = false;
      render();
      return;
    }

    const protoBtn = ev.target.closest('[data-gh-proto]');
    if (protoBtn) {
      st.codeProto = protoBtn.dataset.ghProto;
      st.copiado = false;
      render();
      return;
    }

    if (ev.target.closest('[data-gh-copiar]')) {
      st.copiado = true;
      mostrarToast('Link copiado! Agora no terminal digite: git clone <link>');
      return;
    }

    if (ev.target.closest('[data-gh-zip]')) {
      st.codeMenuAberto = false;
      mostrarToast('ZIP baixado (simulado): contem apenas o codigo-fonte solto. Para instalar sem programar, veja a aba Releases.');
      return;
    }

    if (ev.target.closest('[data-gh-toggle-branch]')) {
      st.branch = st.branch === 'main' ? 'dev' : 'main';
      mostrarToast(`Branch alterada para "${st.branch}". A branch "main" e a versao principal estavel.`);
      return;
    }

    const arqBtn = ev.target.closest('[data-gh-arquivo]');
    if (arqBtn) {
      st.arquivoAberto = arqBtn.dataset.ghArquivo;
      st.codeMenuAberto = false;
      st.toast = '';
      render();
      return;
    }

    if (ev.target.closest('[data-gh-voltar-arquivos]')) {
      st.arquivoAberto = null;
      render();
      return;
    }

    const issBtn = ev.target.closest('[data-gh-issue]');
    if (issBtn) {
      st.issueAberta = Number(issBtn.dataset.ghIssue);
      render();
      return;
    }

    if (ev.target.closest('[data-gh-voltar-issues]')) {
      st.issueAberta = null;
      render();
      return;
    }

    const prSubBtn = ev.target.closest('[data-gh-pr-sub]');
    if (prSubBtn) {
      st.prSubAba = prSubBtn.dataset.ghPrSub;
      render();
      return;
    }

    if (ev.target.closest('[data-gh-merge-pr]')) {
      st.prMerged = true;
      mostrarToast('Pull Request #15 incorporado na branch main com sucesso!');
      return;
    }

    if (ev.target.closest('[data-gh-star]')) {
      st.starred = !st.starred;
      st.stars += st.starred ? 1 : -1;
      mostrarToast(st.starred ? 'Star adicionada! O repositorio fica salvo nos seus favoritos.' : 'Star removida.');
      return;
    }

    if (ev.target.closest('[data-gh-fork]')) {
      if (!st.forked) {
        st.forked = true;
        st.forks += 1;
        mostrarToast('Fork criado! Voce agora tem uma copia propria deste repositorio na sua conta para modificar sem alterar o original.');
      }
      return;
    }

    const baixarBtn = ev.target.closest('[data-gh-baixar]');
    if (baixarBtn) {
      mostrarToast(`Download simulado: ${baixarBtn.dataset.ghBaixar} (instalador pronto, basta dar duplo clique e instalar!).`);
    }
  });

  render();
}
