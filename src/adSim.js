import './adSim.css';
import {
  NIVEIS,
  OUS_INICIAIS,
  GRUPOS_PADRAO,
  USUARIOS_INICIAIS,
  PASTA_PADRAO,
  GRUPO_PASTA_PADRAO,
  calcularAcessoEfetivo,
} from './adCore.js';

const esc = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function clonarUsuariosIniciais() {
  return USUARIOS_INICIAIS.map((u) => ({
    ...u,
    grupos: [...u.grupos],
  }));
}

function normalizarLogin(valor) {
  return String(valor || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '.')
    .replace(/[^a-z0-9._-]/g, '');
}

function formatarNomeExibicao(login) {
  return login
    .split(/[._-]+/)
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ');
}

function badgeDoResultado(res) {
  if (res.podeGravar) {
    return { classe: 'verde', rotulo: 'Leitura e Gravação' };
  }
  if (res.podeLer) {
    return { classe: 'amarelo', rotulo: 'Somente Leitura' };
  }
  return { classe: 'vermelho', rotulo: 'Acesso Negado' };
}

export function montarAdSim(raiz = document) {
  const hosts = [...(raiz?.querySelectorAll?.('#sim-ad, [data-sim-ad]') || [])];
  for (const host of hosts) montarInstanciaAd(host);
}

function montarInstanciaAd(host) {
  if (!host || host.dataset.adSimMontado === '1') return;
  host.dataset.adSimMontado = '1';

  const estado = {
    usuarios: clonarUsuariosIniciais(),
    usuarioSelecionado: 'carla.mendes',
    permShare: 'Controle Total',
    permNtfs: 'Modificar',
    avisoForm: '',
    avisoTipo: '',
  };

  function usuarioAtual() {
    return (
      estado.usuarios.find((u) => u.login === estado.usuarioSelecionado) ||
      estado.usuarios[0]
    );
  }

  function renderPills(tipo, valorAtual) {
    return NIVEIS.map(
      (nivel) => `
        <button
          type="button"
          class="ad-pill"
          data-perm-tipo="${esc(tipo)}"
          data-nivel="${esc(nivel)}"
          aria-pressed="${valorAtual === nivel ? 'true' : 'false'}"
        >${esc(nivel)}</button>
      `
    ).join('');
  }

  function render() {
    const user = usuarioAtual();
    const res = calcularAcessoEfetivo({
      usuario: user.login,
      gruposUsuario: user.grupos,
      pasta: PASTA_PADRAO,
      permShare: estado.permShare,
      permNtfs: estado.permNtfs,
      grupoAlvo: GRUPO_PASTA_PADRAO,
    });
    const badge = badgeDoResultado(res);
    const temGrupoFin = user.grupos.includes(GRUPO_PASTA_PADRAO);

    const arvoreHtml = OUS_INICIAIS.map((ou) => {
      const daOu = estado.usuarios.filter((u) => u.ou === ou);
      const itens = daOu.length
        ? daOu
            .map(
              (u) => `
              <li>
                <button
                  type="button"
                  class="ad-user-btn"
                  data-select-user="${esc(u.login)}"
                  aria-pressed="${u.login === user.login ? 'true' : 'false'}"
                >
                  <span>${esc(u.login)}</span>
                  <span class="ad-user-sub">${esc(u.grupos.length)} ${u.grupos.length === 1 ? 'grupo' : 'grupos'}</span>
                </button>
              </li>
            `
            )
            .join('')
        : `<li class="ad-ou-vazia">Nenhum usuário nesta OU</li>`;

      return `
        <li>
          <div class="ad-ou-cab">
            <span class="ad-ico ou" aria-hidden="true">OU</span>
            <span>${esc(ou)}</span>
            <small>(${daOu.length})</small>
          </div>
          <ul class="ad-users">${itens}</ul>
        </li>
      `;
    }).join('');

    const gruposHtml = GRUPOS_PADRAO.map((g) => {
      const marcado = user.grupos.includes(g.id);
      return `
        <label class="ad-grupo-item">
          <input
            type="checkbox"
            data-toggle-grupo="${esc(g.id)}"
            ${marcado ? 'checked' : ''}
          >
          <span class="ad-grupo-txt">
            <b>${esc(g.rotulo)}</b>
            <small>${esc(g.desc)}</small>
          </span>
        </label>
      `;
    }).join('');

    const opcoesOu = OUS_INICIAIS.map(
      (ou) => `<option value="${esc(ou)}">${esc(ou)}</option>`
    ).join('');

    host.innerHTML = `
      <div class="ad-sim">
        <div class="ad-topo">
          <div class="ad-topo-tit">
            <span class="ad-topo-tag">Simulador ADUC</span>
            <span>Active Directory e Permissões de Pasta (empresa.local)</span>
          </div>
          <div class="ad-topo-acoes">
            <button type="button" class="ad-btn-reset" data-ad-reset>Restaurar padrão</button>
          </div>
        </div>

        <div class="ad-grade">
          <div class="ad-col ad-col-esq">
            <p class="ad-sec-tit">1. Árvore do domínio e OUs</p>
            <div class="ad-arvore">
              <div class="ad-dominio">
                <span class="ad-ico dom" aria-hidden="true">DC</span>
                <span>empresa.local</span>
              </div>
              <ul class="ad-ous">${arvoreHtml}</ul>
            </div>

            <form class="ad-novo" data-ad-form>
              <p class="ad-sec-tit">Adicionar usuário em uma OU</p>
              <div class="ad-novo-campos">
                <input
                  type="text"
                  name="login"
                  placeholder="ex.: lucas.souza"
                  aria-label="Login do novo usuário"
                  autocomplete="off"
                >
                <select name="ou" aria-label="OU de destino">${opcoesOu}</select>
              </div>
              <div class="ad-novo-rod">
                <button type="submit" class="bt peq">+ Adicionar usuário</button>
                <span class="ad-novo-msg ${esc(estado.avisoTipo)}" role="status">${esc(estado.avisoForm)}</span>
              </div>
            </form>

            <div class="ad-grupos">
              <div class="ad-grupos-cab">
                <p class="ad-sec-tit">2. Grupos do usuário</p>
                <span class="ad-grupos-user">empresa\\${esc(user.login)}</span>
              </div>
              <div class="ad-grupo-lista">${gruposHtml}</div>
            </div>
          </div>

          <div class="ad-col ad-col-dir">
            <p class="ad-sec-tit">3. Permissões da pasta compartilhada</p>
            <div class="ad-pasta-cab">
              <span class="ad-pasta-caminho">${esc(PASTA_PADRAO)}</span>
              <span class="ad-pasta-alvo">Grupo da pasta: ${esc(GRUPO_PASTA_PADRAO)}</span>
            </div>

            <div class="ad-tranca">
              <div class="ad-tranca-cab">
                <strong>Tranca 1: Compartilhamento (SMB)</strong>
                <span>Porta de entrada pela rede para ${esc(GRUPO_PASTA_PADRAO)}</span>
              </div>
              <div class="ad-pills" role="group" aria-label="Permissão de Compartilhamento SMB">
                ${renderPills('share', estado.permShare)}
              </div>
            </div>

            <div class="ad-tranca">
              <div class="ad-tranca-cab">
                <strong>Tranca 2: Segurança (NTFS)</strong>
                <span>Cadeado dos arquivos no disco para ${esc(GRUPO_PASTA_PADRAO)}</span>
              </div>
              <div class="ad-pills" role="group" aria-label="Permissão NTFS">
                ${renderPills('ntfs', estado.permNtfs)}
              </div>
            </div>

            <div class="ad-presets">
              <span class="ad-presets-tit">Testar cenários:</span>
              <button type="button" class="ad-preset-btn" data-preset="boa-pratica">Boa prática</button>
              <button type="button" class="ad-preset-btn" data-preset="pegadinha">Pegadinha clássica</button>
              <button type="button" class="ad-preset-btn" data-preset="deny">Regra de Negar (Deny)</button>
            </div>

            <div class="ad-resultado ${esc(badge.classe)}" aria-live="polite">
              <div class="ad-res-topo">
                <span class="ad-res-label">Acesso efetivo ao vivo</span>
                <span class="ad-badge ${esc(badge.classe)}">${esc(badge.rotulo)}</span>
              </div>
              <p class="ad-res-sub">empresa\\${esc(user.login)} em ${esc(PASTA_PADRAO)}: ${esc(res.acesso)}</p>
              <p class="ad-res-motivo">${esc(res.motivo)}</p>
              <div class="ad-res-trancas">
                <div class="ad-mini-card">
                  <span>Está em ${esc(GRUPO_PASTA_PADRAO)}?</span>
                  <strong>${temGrupoFin ? 'Sim' : 'Não'}</strong>
                </div>
                <div class="ad-mini-card">
                  <span>Share (SMB)</span>
                  <strong>${esc(estado.permShare)}</strong>
                </div>
                <div class="ad-mini-card">
                  <span>NTFS (Segurança)</span>
                  <strong>${esc(estado.permNtfs)}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  host.addEventListener('click', (ev) => {
    const btnUser = ev.target.closest('[data-select-user]');
    if (btnUser) {
      estado.usuarioSelecionado = btnUser.dataset.selectUser;
      estado.avisoForm = '';
      estado.avisoTipo = '';
      render();
      return;
    }

    const btnPerm = ev.target.closest('[data-perm-tipo]');
    if (btnPerm) {
      const { permTipo, nivel } = btnPerm.dataset;
      if (permTipo === 'share') estado.permShare = nivel;
      if (permTipo === 'ntfs') estado.permNtfs = nivel;
      render();
      return;
    }

    const btnPreset = ev.target.closest('[data-preset]');
    if (btnPreset) {
      const p = btnPreset.dataset.preset;
      if (p === 'boa-pratica') {
        estado.permShare = 'Controle Total';
        estado.permNtfs = 'Modificar';
      } else if (p === 'pegadinha') {
        estado.permShare = 'Leitura';
        estado.permNtfs = 'Controle Total';
      } else if (p === 'deny') {
        estado.permShare = 'Controle Total';
        estado.permNtfs = 'Negar';
      }
      render();
      return;
    }

    if (ev.target.closest('[data-ad-reset]')) {
      estado.usuarios = clonarUsuariosIniciais();
      estado.usuarioSelecionado = 'carla.mendes';
      estado.permShare = 'Controle Total';
      estado.permNtfs = 'Modificar';
      estado.avisoForm = '';
      estado.avisoTipo = '';
      render();
    }
  });

  host.addEventListener('change', (ev) => {
    const chk = ev.target.closest('[data-toggle-grupo]');
    if (!chk) return;
    const grupoId = chk.dataset.toggleGrupo;
    const user = usuarioAtual();
    if (!user) return;
    if (chk.checked) {
      if (!user.grupos.includes(grupoId)) user.grupos.push(grupoId);
    } else {
      user.grupos = user.grupos.filter((g) => g !== grupoId);
    }
    render();
  });

  host.addEventListener('submit', (ev) => {
    const form = ev.target.closest('[data-ad-form]');
    if (!form) return;
    ev.preventDefault();
    const inputLogin = form.querySelector('input[name="login"]');
    const selectOu = form.querySelector('select[name="ou"]');
    const login = normalizarLogin(inputLogin?.value);
    const ou = selectOu?.value || OUS_INICIAIS[0];

    if (!login || login.length < 3) {
      estado.avisoForm = 'Digite um login com pelo menos 3 caracteres (ex.: lucas.souza).';
      estado.avisoTipo = '';
      render();
      return;
    }

    if (estado.usuarios.some((u) => u.login === login)) {
      estado.avisoForm = `O usuário "${login}" já existe no domínio.`;
      estado.avisoTipo = '';
      render();
      return;
    }

    estado.usuarios.push({
      login,
      nome: formatarNomeExibicao(login),
      ou,
      grupos: ['GRP_Todos'],
    });
    estado.usuarioSelecionado = login;
    estado.avisoForm = `Usuário ${login} criado na OU ${ou}.`;
    estado.avisoTipo = 'ok';
    render();
  });

  render();
}
