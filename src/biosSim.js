import './biosSim.css';
import {
  novoEstadoBios,
  aplicarAcaoBios,
  avaliarBoot,
  MISSOES_BIOS,
  MODOS_BOOT,
  MODOS_SATA,
  OPCOES_AC_RECOVERY,
} from './biosCore.js';

const ABAS = [
  { id: 'principal', rotulo: 'Principal' },
  { id: 'avancado', rotulo: 'Avançado' },
  { id: 'boot', rotulo: 'Boot' },
  { id: 'seguranca', rotulo: 'Segurança' },
  { id: 'sair', rotulo: 'Sair' },
];

const esc = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function clonarParaTeste(estado) {
  return {
    ...estado,
    ordemBoot: [...estado.ordemBoot],
    hardware: {
      ...estado.hardware,
      slotsRam: [...(estado.hardware?.slotsRam || [])],
    },
  };
}

function horaFormatada() {
  try {
    return new Date().toLocaleTimeString('pt-BR', { hour12: false });
  } catch {
    return '14:32:08';
  }
}

function renderMonitorBoot(bootRes, estadoTestado) {
  if (bootRes.telaTipo === 'erro-preto') {
    const linhas =
      bootRes.tipo === 'rede'
        ? [
            'Intel(R) Boot Agent GE v1.5.72',
            'CLIENT MAC ADDR: 4C CC 6A 28 B1 09',
            'PXE-E61: Media test failure, check cable',
            'PXE-M0F: Exiting PXE ROM.',
          ]
        : [
            'Bancada BIOS POST v2.40 (Legacy CSM)',
            'NVMe0: Kingston 480 GB [GPT]',
            'No bootable device -- insert boot disk',
            'and press any key to retry',
          ];

    return `
      <div class="bios-post-preto">
        ${linhas.map((l) => `<div>${esc(l)}</div>`).join('')}
        <span class="bios-cursor" aria-hidden="true">_</span>
      </div>
    `;
  }

  if (bootRes.telaTipo === 'tela-azul') {
    return `
      <div class="bios-post-bsod">
        <div class="bios-bsod-rosto" aria-hidden="true">:(</div>
        <div class="bios-bsod-txt">Ocorreu um problema no seu PC e ele precisa ser reiniciado.</div>
        <div class="bios-bsod-cod">Código de parada: INACCESSIBLE_BOOT_DEVICE</div>
      </div>
    `;
  }

  if (bootRes.telaTipo === 'ventoy' || bootRes.telaTipo === 'vmd-aviso') {
    const modo = estadoTestado.bootMode === 'UEFI' ? 'UEFI' : 'Legacy';
    const avisoVmd =
      bootRes.telaTipo === 'vmd-aviso'
        ? `<div class="bios-ventoy-alerta">Intel VMD ativo: o SSD NVMe não aparecerá no instalador do Windows até carregar o driver IRST ou desligar o VMD.</div>`
        : '';

    return `
      <div class="bios-post-ventoy">
        <div class="bios-ventoy-topo">
          <span>Ventoy 1.0.99</span>
          <span>${esc(modo)}</span>
        </div>
        <ul class="bios-ventoy-lista">
          <li class="ativo">&gt; Windows_11_PT-BR.iso</li>
          <li>&nbsp;&nbsp;linuxmint-22-cinnamon.iso</li>
          <li>&nbsp;&nbsp;memtest86-diagnostico.iso</li>
        </ul>
        <div class="bios-ventoy-rodape">Enter: Boot &middot; F2: Browse &middot; F4: Local</div>
        ${avisoVmd}
      </div>
    `;
  }

  // telaTipo === 'windows'
  return `
    <div class="bios-post-win">
      <div class="bios-win-logo" aria-hidden="true">
        <i></i><i></i><i></i><i></i>
      </div>
      <div class="bios-win-load">
        <span class="bios-spinner" aria-hidden="true"></span>
        <span>Iniciando Windows 11...</span>
      </div>
      <div class="bios-win-ok">Sistema iniciado com sucesso!</div>
    </div>
  `;
}

export function montarBiosSim(raiz = document) {
  const host = raiz.querySelector('#sim-bios');
  if (!host || host.dataset.biosMontado === '1') return;
  host.dataset.biosMontado = '1';

  let estado = novoEstadoBios();
  let abaAtiva = 'principal';
  let avisoAtual = '';
  let infoAtual = '';
  let estadoTestado = clonarParaTeste(estado);
  let menuF12Aberto = false;
  let animarBoot = false;

  const timerRelogio = window.setInterval(() => {
    if (!host.isConnected) {
      window.clearInterval(timerRelogio);
      return;
    }
    const el = host.querySelector('[data-bios-relogio]');
    if (el) el.textContent = horaFormatada();
  }, 1000);

  function despachar(acao, valor) {
    const res = aplicarAcaoBios(estado, acao, valor);
    estado = res.estado;
    avisoAtual = res.aviso || '';
    infoAtual = res.ok ? res.mensagem || '' : '';

    if (acao === 'salvar' || acao === 'resetar' || acao === 'bootUnico') {
      estadoTestado = clonarParaTeste(estado);
      animarBoot = true;
    } else {
      animarBoot = false;
    }

    if (acao === 'bootUnico') {
      menuF12Aberto = false;
    }

    render();
  }

  function trocarAba(novaAba, focarAba = false) {
    abaAtiva = novaAba;
    avisoAtual = '';
    infoAtual = '';
    animarBoot = false;
    render();
    if (focarAba) {
      const btn = host.querySelector(`[data-bios-aba="${novaAba}"]`);
      if (btn) btn.focus();
    }
  }

  function conteudoAba() {
    const hw = estado.hardware;

    if (abaAtiva === 'principal') {
      const slotsHtml = hw.slotsRam
        .map((s) => `<span class="bios-slot-ram">${esc(s)}</span>`)
        .join('');

      const bootEfetivo = estado.bootUnico
        ? `${estado.bootUnico} (Menu F12)`
        : estado.ordemBoot[0];

      return `
        <p class="bios-sec-tit">Inventário de hardware detectado</p>
        <div class="bios-hw-grid">
          <div class="bios-hw-item">
            <span class="bios-hw-rot">Placa-mãe</span>
            <strong>${esc(hw.placa)}</strong>
            <small>Firmware UEFI v2.40</small>
          </div>
          <div class="bios-hw-item">
            <span class="bios-hw-rot">Processador</span>
            <strong>${esc(hw.cpu)}</strong>
            <small>Temperatura: ${esc(hw.tempCpu)} &middot; +12V: ${esc(hw.tensao12v)}</small>
          </div>
          <div class="bios-hw-item">
            <span class="bios-hw-rot">Memória RAM (${esc(hw.ram)})</span>
            <div class="bios-slots">${slotsHtml}</div>
          </div>
          <div class="bios-hw-item">
            <span class="bios-hw-rot">Armazenamento NVMe</span>
            <strong>${esc(hw.ssd)}</strong>
            <small>SMART: <span class="bios-smart-ok">${esc(hw.smartSsd)}</span></small>
          </div>
          <div class="bios-hw-item bios-hw-largo">
            <span class="bios-hw-rot">Dispositivo USB conectado</span>
            <strong>${esc(hw.usb)}</strong>
            <small>Mídia inicializável detectada na porta USB 3.0 traseira</small>
          </div>
        </div>

        <p class="bios-sec-tit">Resumo das configurações críticas</p>
        <dl class="bios-dl">
          <dt>Modo de Boot / CSM</dt>
          <dd>${esc(estado.bootMode)} (${estado.csm ? 'CSM Ativado' : 'CSM Desativado'})</dd>
          <dt>Modo SATA / VMD</dt>
          <dd>${esc(estado.sataMode)} &middot; Intel VMD ${estado.vmd ? 'Ativado' : 'Desativado'}</dd>
          <dt>Segurança Win 11</dt>
          <dd>Secure Boot: ${estado.secureBoot ? 'Ativado' : 'Desativado'} &middot; TPM 2.0: ${estado.tpm ? 'Ativado' : 'Desativado'}</dd>
          <dt>Virtualização</dt>
          <dd>${estado.virtualizacao ? 'Intel VT-x Ativado' : 'Desativado'}</dd>
          <dt>Próximo boot</dt>
          <dd>${esc(bootEfetivo)}</dd>
        </dl>
      `;
    }

    if (abaAtiva === 'avancado') {
      const opcoesSata = MODOS_SATA.map(
        (m) => `<option value="${m}"${estado.sataMode === m ? ' selected' : ''}>${m}</option>`
      ).join('');

      const opcoesAc = OPCOES_AC_RECOVERY.map(
        (op) => `<option value="${op}"${estado.acRecovery === op ? ' selected' : ''}>${op}</option>`
      ).join('');

      return `
        <p class="bios-sec-tit">Armazenamento, CPU e energia</p>
        <div class="bios-opcao">
          <div class="bios-opcao-txt">
            <strong>Modo SATA</strong>
            <small>AHCI é o padrão atual para SSDs e Windows moderno. IDE é modo legado antigo. RAID exige driver específico.</small>
          </div>
          <select data-bios-select="sataMode" aria-label="Modo SATA">
            ${opcoesSata}
          </select>
        </div>

        <div class="bios-opcao">
          <div class="bios-opcao-txt">
            <strong>Intel VMD / RST Controller</strong>
            <small>Quando fica ativado sem o driver IRST no pendrive, o instalador do Windows mostra a lista de discos vazia e não enxerga o SSD NVMe.</small>
          </div>
          <button type="button" class="bios-toggle${estado.vmd ? ' alerta' : ''}" data-bios-toggle="vmd" aria-pressed="${estado.vmd}">
            ${estado.vmd ? 'Ativado' : 'Desativado'}
          </button>
        </div>

        <div class="bios-opcao">
          <div class="bios-opcao-txt">
            <strong>Virtualização (Intel VT-x / AMD-V)</strong>
            <small>Necessária para rodar máquinas virtuais (VirtualBox, VMware), Docker Desktop e WSL2 no Windows.</small>
          </div>
          <button type="button" class="bios-toggle" data-bios-toggle="virtualizacao" aria-pressed="${estado.virtualizacao}">
            ${estado.virtualizacao ? 'Ativado' : 'Desativado'}
          </button>
        </div>

        <div class="bios-opcao">
          <div class="bios-opcao-txt">
            <strong>Fast Boot</strong>
            <small>Pula testes rápidos do POST para ligar mais depressa. Desative se estiver difícil conseguir entrar na BIOS pelo teclado.</small>
          </div>
          <button type="button" class="bios-toggle" data-bios-toggle="fastBoot" aria-pressed="${estado.fastBoot}">
            ${estado.fastBoot ? 'Ativado' : 'Desativado'}
          </button>
        </div>

        <div class="bios-opcao">
          <div class="bios-opcao-txt">
            <strong>Energia após queda (AC Recovery)</strong>
            <small>Define se o computador continua desligado ou liga sozinho quando a energia elétrica volta (muito usado em servidores e caixas).</small>
          </div>
          <select data-bios-select="acRecovery" aria-label="Energia após queda">
            ${opcoesAc}
          </select>
        </div>
      `;
    }

    if (abaAtiva === 'boot') {
      const opcoesBoot = MODOS_BOOT.map(
        (m) => `<option value="${m}"${estado.bootMode === m ? ' selected' : ''}>${m}</option>`
      ).join('');

      const listaOrdem = estado.ordemBoot
        .map(
          (item, i) => `
          <li class="${i === 0 ? 'primeiro' : ''}">
            <span class="bios-pos">${i + 1}º</span>
            <span class="bios-dev">${esc(item)}</span>
            ${i === 0 ? '<span class="bios-tag-prim">Prioridade 1</span>' : ''}
            <div class="bios-ord-btns">
              <button type="button" class="bios-ord-btn" data-bios-mover="${i}" data-dir="-1" aria-label="Subir ${esc(item)} na ordem de boot"${i === 0 ? ' disabled' : ''}>↑</button>
              <button type="button" class="bios-ord-btn" data-bios-mover="${i}" data-dir="1" aria-label="Descer ${esc(item)} na ordem de boot"${i === estado.ordemBoot.length - 1 ? ' disabled' : ''}>↓</button>
            </div>
          </li>
        `
        )
        .join('');

      const bannerF12 = estado.bootUnico
        ? `
          <div class="bios-f12-ativo">
            <span><strong>Menu F12 ativo:</strong> próximo boot em <code>${esc(estado.bootUnico)}</code> (ordem fixa preservada).</span>
            <button type="button" class="bios-btn peq" data-bios-limpar-f12>Usar ordem fixa</button>
          </div>
        `
        : '';

      return `
        <p class="bios-sec-tit">Modo de inicialização</p>
        <div class="bios-opcao">
          <div class="bios-opcao-txt">
            <strong>Modo de Boot</strong>
            <small>UEFI lê discos GPT e permite Secure Boot. Legacy (CSM) serve apenas para sistemas antigos em MBR.</small>
          </div>
          <select data-bios-select="bootMode" aria-label="Modo de Boot">
            ${opcoesBoot}
          </select>
        </div>

        <div class="bios-opcao">
          <div class="bios-opcao-txt">
            <strong>CSM (Compatibility Support Module)</strong>
            <small>Camada de compatibilidade para modo Legacy. Deve ficar desativada em modo UEFI puro para usar Windows 11 e Secure Boot.</small>
          </div>
          <button type="button" class="bios-toggle" data-bios-toggle="csm" aria-pressed="${estado.csm}">
            ${estado.csm ? 'Ativado' : 'Desativado'}
          </button>
        </div>

        <div class="bios-sec-row">
          <p class="bios-sec-tit">Ordem de Boot fixa (use ↑ e ↓)</p>
          <button type="button" class="bios-btn primario peq" data-bios-abrir-f12>Abrir Menu de Boot (F12)</button>
        </div>
        ${bannerF12}
        <ol class="bios-ordem">
          ${listaOrdem}
        </ol>
      `;
    }

    if (abaAtiva === 'seguranca') {
      const prontoWin11 = estado.bootMode === 'UEFI' && estado.secureBoot && estado.tpm;
      const notaLegacy =
        estado.bootMode === 'Legacy'
          ? '<span class="bios-nota-inline">Bloqueado em modo Legacy: mude para UEFI na aba Boot primeiro.</span>'
          : '';

      return `
        <p class="bios-sec-tit">Proteção de firmware e Windows 11</p>
        <div class="bios-opcao">
          <div class="bios-opcao-txt">
            <strong>Secure Boot</strong>
            <small>Confere a assinatura digital do sistema antes de carregar para bloquear rootkits. Exige Modo de Boot em UEFI.${notaLegacy}</small>
          </div>
          <button type="button" class="bios-toggle" data-bios-toggle="secureBoot" aria-pressed="${estado.secureBoot}">
            ${estado.secureBoot ? 'Ativado' : 'Desativado'}
          </button>
        </div>

        <div class="bios-opcao">
          <div class="bios-opcao-txt">
            <strong>TPM 2.0 (Intel PTT / AMD fTPM)</strong>
            <small>Módulo de segurança por hardware obrigatório para instalar o Windows 11 e para usar criptografia BitLocker.</small>
          </div>
          <button type="button" class="bios-toggle" data-bios-toggle="tpm" aria-pressed="${estado.tpm}">
            ${estado.tpm ? 'Ativado' : 'Desativado'}
          </button>
        </div>

        <p class="bios-sec-tit">Status de segurança</p>
        <dl class="bios-dl">
          <dt>Senha de Supervisor</dt><dd>Não definida (recomendado manter assim na bancada)</dd>
          <dt>Requisitos Windows 11</dt>
          <dd class="${prontoWin11 ? 'bios-val-ok' : 'bios-val-pend'}">
            ${prontoWin11 ? 'Atendidos (UEFI + Secure Boot + TPM 2.0)' : 'Pendentes (ative UEFI, Secure Boot e TPM 2.0)'}
          </dd>
        </dl>
      `;
    }

    // aba sair
    return `
      <p class="bios-sec-tit">Gravar configurações ou restaurar</p>
      <div class="bios-opcao">
        <div class="bios-opcao-txt">
          <strong>Salvar e Reiniciar (F10)</strong>
          <small>Grava todas as alterações na placa-mãe e reinicia o computador simulado para testar o boot.</small>
        </div>
        <button type="button" class="bios-btn primario" data-bios-acao="salvar">Salvar e reiniciar</button>
      </div>

      <div class="bios-opcao">
        <div class="bios-opcao-txt">
          <strong>Carregar Padrões de Fábrica (F9)</strong>
          <small>Load Optimized Defaults: aplica UEFI, AHCI, TPM 2.0, Secure Boot e VMD desativado de uma vez só.</small>
        </div>
        <button type="button" class="bios-btn" data-bios-acao="padraoFabrica">Carregar padrões (F9)</button>
      </div>

      <div class="bios-opcao">
        <div class="bios-opcao-txt">
          <strong>Descartar Alterações / Resetar Exercício</strong>
          <small>Volta todas as opções para o cenário inicial com problema (Legacy, IDE, TPM desligado, VMD ligado).</small>
        </div>
        <button type="button" class="bios-btn" data-bios-acao="resetar">Descartar e resetar</button>
      </div>
    `;
  }

  function renderPopupF12() {
    if (!menuF12Aberto) return '';
    const opcoes = estado.ordemBoot
      .map((dev, i) => {
        const ativo = estado.bootUnico === dev;
        return `
          <li>
            <button type="button" class="bios-f12-item${ativo ? ' ativo' : ''}" data-bios-f12-dev="${esc(dev)}">
              <span>${i + 1}. ${esc(dev)}</span>
              <small>${dev.includes('USB') ? 'Mídia removível' : dev.includes('HD') ? 'SSD NVMe GPT' : 'Boot de rede'}</small>
            </button>
          </li>
        `;
      })
      .join('');

    return `
      <div class="bios-f12-overlay" role="dialog" aria-modal="true" aria-label="Menu rápido de Boot F12">
        <div class="bios-f12-box">
          <div class="bios-f12-topo">
            <span>Please select boot device (F12)</span>
            <button type="button" class="bios-f12-fechar" data-bios-fechar-f12 aria-label="Fechar Menu F12">Esc</button>
          </div>
          <p class="bios-f12-sub">Inicia uma única vez pelo dispositivo escolhido sem mexer na ordem de boot fixa.</p>
          <ul class="bios-f12-lista">
            ${opcoes}
          </ul>
          <div class="bios-f12-rodape">Clique em um dispositivo para dar boot imediato</div>
        </div>
      </div>
    `;
  }

  function render() {
    const bootRes = avaliarBoot(estadoTestado);
    const concluidas = MISSOES_BIOS.filter((m) => m.verificar(estado)).length;
    const pct = Math.round((concluidas / MISSOES_BIOS.length) * 100);
    const hw = estado.hardware;

    const abasHtml = ABAS.map(
      (a) =>
        `<button type="button" class="bios-aba" role="tab" aria-selected="${abaAtiva === a.id}" data-bios-aba="${a.id}">${a.rotulo}</button>`
    ).join('');

    const missoesHtml = MISSOES_BIOS.map((m) => {
      const feita = m.verificar(estado);
      return `
        <li class="bios-missao${feita ? ' feita' : ''}">
          <div class="bios-missao-top">
            <span class="bios-check" aria-hidden="true">${feita ? '✓' : ''}</span>
            <span>${esc(m.titulo)}</span>
          </div>
          <details>
            <summary>Ver dica</summary>
            <p>${esc(m.dica)}</p>
          </details>
        </li>
      `;
    }).join('');

    const alertaHtml = avisoAtual
      ? `<div class="bios-aviso" role="alert">${esc(avisoAtual)}</div>`
      : infoAtual
      ? `<div class="bios-aviso info" role="status">${esc(infoAtual)}</div>`
      : '';

    const statusBadge =
      bootRes.telaTipo === 'vmd-aviso'
        ? { texto: 'Aviso VMD', cls: ' aviso' }
        : bootRes.ok
        ? { texto: 'OK', cls: ' ok' }
        : { texto: 'Falha', cls: ' erro' };

    const ledCls =
      bootRes.telaTipo === 'vmd-aviso' ? 'aviso' : bootRes.ok ? 'ok' : 'erro';

    host.innerHTML = `
      <div class="bios-wrap">
        <div class="bios-jan" tabindex="0" aria-label="Simulador de UEFI Setup Utility">
          <div class="bios-topo">
            <span class="bios-marca">Bancada UEFI Setup Utility &middot; v2.40</span>
            <div class="bios-telemetria">
              <span class="bios-tel-item" data-bios-relogio>${horaFormatada()}</span>
              <span class="bios-tel-item">CPU ${esc(hw.tempCpu)}</span>
              <span class="bios-tel-item">${esc(hw.tensao12v)}</span>
              <span class="bios-pendente${estado.salvo ? ' ok' : ''}">
                ${estado.salvo ? 'Salvo' : 'Alterações pendentes'}
              </span>
            </div>
          </div>

          <div class="bios-abas" role="tablist" aria-label="Abas da BIOS">
            ${abasHtml}
          </div>

          <div class="bios-corpo" role="tabpanel">
            ${alertaHtml}
            ${conteudoAba()}
          </div>

          <div class="bios-rodape">
            <div class="bios-acoes">
              <button type="button" class="bios-btn primario" data-bios-acao="salvar">F10: Salvar e testar</button>
              <button type="button" class="bios-btn" data-bios-abrir-f12>F12: Menu de boot</button>
              <button type="button" class="bios-btn" data-bios-acao="padraoFabrica">F9: Padrões</button>
            </div>
            <span class="bios-dica-tecla">←→ Abas &middot; F9 Padrões &middot; F10 Salvar e testar &middot; F12 Menu de boot</span>
          </div>

          ${renderPopupF12()}
        </div>

        <aside class="bios-lado">
          <section class="bios-card" aria-live="polite">
            <h3>
              <span>Tela de inicialização (POST)</span>
              <span class="bios-badge${statusBadge.cls}">${statusBadge.texto}</span>
            </h3>
            <div class="bios-monitor">
              <div class="bios-monitor-tela${animarBoot ? ' flash' : ''}">
                ${renderMonitorBoot(bootRes, estadoTestado)}
              </div>
              <div class="bios-monitor-base">
                <span class="bios-monitor-titulo">${esc(bootRes.titulo)}</span>
                <span class="bios-led ${ledCls}" aria-hidden="true"></span>
              </div>
            </div>
            <p class="bios-tela-det">${esc(bootRes.detalhe)}</p>
            ${
              !estado.salvo
                ? '<p class="bios-aviso-salvar">Há alterações pendentes. Aperte F10 ou clique em "F10: Salvar e testar" para aplicar.</p>'
                : ''
            }
          </section>

          <section class="bios-card">
            <h3>
              <span>Missões práticas</span>
              <span class="bios-badge${concluidas === MISSOES_BIOS.length ? ' ok' : ''}">${concluidas}/${MISSOES_BIOS.length}</span>
            </h3>
            <div class="bios-prog" aria-hidden="true"><i style="width:${pct}%"></i></div>
            <ul class="bios-missoes">
              ${missoesHtml}
            </ul>
          </section>
        </aside>
      </div>
    `;
  }

  host.addEventListener('click', (ev) => {
    const abaBtn = ev.target.closest('[data-bios-aba]');
    if (abaBtn) {
      trocarAba(abaBtn.dataset.biosAba);
      return;
    }

    const toggleBtn = ev.target.closest('[data-bios-toggle]');
    if (toggleBtn) {
      const campo = toggleBtn.dataset.biosToggle;
      despachar(campo, !estado[campo]);
      return;
    }

    const moverBtn = ev.target.closest('[data-bios-mover]');
    if (moverBtn) {
      despachar('moverBoot', {
        indice: Number(moverBtn.dataset.biosMover),
        direcao: Number(moverBtn.dataset.dir),
      });
      return;
    }

    if (ev.target.closest('[data-bios-abrir-f12]')) {
      menuF12Aberto = true;
      animarBoot = false;
      render();
      return;
    }

    if (ev.target.closest('[data-bios-fechar-f12]')) {
      menuF12Aberto = false;
      animarBoot = false;
      render();
      return;
    }

    const f12DevBtn = ev.target.closest('[data-bios-f12-dev]');
    if (f12DevBtn) {
      despachar('bootUnico', f12DevBtn.dataset.biosF12Dev);
      return;
    }

    if (ev.target.closest('[data-bios-limpar-f12]')) {
      despachar('bootUnico', null);
      return;
    }

    const acaoBtn = ev.target.closest('[data-bios-acao]');
    if (acaoBtn) {
      despachar(acaoBtn.dataset.biosAcao);
    }
  });

  host.addEventListener('change', (ev) => {
    const sel = ev.target.closest('[data-bios-select]');
    if (sel) {
      despachar(sel.dataset.biosSelect, sel.value);
    }
  });

  host.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && menuF12Aberto) {
      ev.preventDefault();
      menuF12Aberto = false;
      animarBoot = false;
      render();
      return;
    }

    if (ev.key === 'F10') {
      ev.preventDefault();
      despachar('salvar');
      return;
    }

    if (ev.key === 'F9') {
      ev.preventDefault();
      despachar('padraoFabrica');
      return;
    }

    if (ev.key === 'F12') {
      ev.preventDefault();
      menuF12Aberto = !menuF12Aberto;
      animarBoot = false;
      render();
      return;
    }

    const tag = ev.target?.tagName;
    if (!menuF12Aberto && tag !== 'SELECT' && tag !== 'INPUT' && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) {
      ev.preventDefault();
      const idx = ABAS.findIndex((a) => a.id === abaAtiva);
      const dir = ev.key === 'ArrowRight' ? 1 : -1;
      const proxIdx = (idx + dir + ABAS.length) % ABAS.length;
      trocarAba(ABAS[proxIdx].id, true);
    }
  });

  render();
}

const CHAVE_CHECKLIST = 'bancada-checklist-pos-v1';

const ITENS_CHECKLIST = [
  {
    id: 'update',
    titulo: 'Rodar o Windows Update até zerar as atualizações',
    desc: 'Ele já baixa a maioria dos drivers de rede, áudio, touchpad e vídeo sem você precisar caçar instalador.',
  },
  {
    id: 'gerenciador',
    titulo: 'Conferir o Gerenciador de Dispositivos',
    desc: 'Abra com Win + X e verifique se sobrou algum item com triângulo amarelo ou "Dispositivo desconhecido".',
  },
  {
    id: 'drivers',
    titulo: 'Instalar drivers oficiais que faltaram',
    desc: 'Baixe chipset, vídeo e Wi-Fi direto do site da placa-mãe ou do fabricante do notebook, usando o modelo exato.',
  },
  {
    id: 'ativacao',
    titulo: 'Conferir ativação do Windows e fuso horário',
    desc: 'Veja se a licença digital reativou sozinha com a internet ligada e se data, hora e teclado ABNT2 estão corretos.',
  },
  {
    id: 'backup',
    titulo: 'Restaurar o backup nas pastas certas',
    desc: 'Devolva Área de Trabalho, Documentos, Downloads, Imagens e favoritos do navegador, e confira se os arquivos abrem.',
  },
  {
    id: 'programas',
    titulo: 'Instalar os programas essenciais do cliente',
    desc: 'Navegador, leitor de PDF, compactador (7-Zip ou WinRAR), pacote Office ou LibreOffice e ferramentas de trabalho.',
  },
  {
    id: 'certificado',
    titulo: 'Instalar certificados digitais e sistemas específicos',
    desc: 'Se o cliente usa certificado A1 (.pfx), sistema contábil, emissor de nota ou VPN, teste o login antes de encerrar.',
  },
  {
    id: 'perifericos',
    titulo: 'Testar áudio, microfone, câmera, Wi-Fi e impressora',
    desc: 'Abra um vídeo curto, teste uma impressão de página de teste e confira se as pastas de rede mapeadas voltaram.',
  },
  {
    id: 'restauracao',
    titulo: 'Criar um ponto de restauração do sistema',
    desc: 'Com tudo limpo e funcionando, criar um ponto de restauração salva horas se um driver ou atualização der problema depois.',
  },
  {
    id: 'pendrive',
    titulo: 'Remover o pendrive de instalação e reiniciar uma última vez',
    desc: 'Garante que a máquina liga direto no Windows rápido, sem travar na tela de boot e sem deixar seu pendrive para trás.',
  },
];

function lerMarcados() {
  try {
    const salvo = window.localStorage.getItem(CHAVE_CHECKLIST);
    const arr = salvo ? JSON.parse(salvo) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function gravarMarcados(conjunto) {
  try {
    window.localStorage.setItem(CHAVE_CHECKLIST, JSON.stringify([...conjunto]));
  } catch {
    // ignora erro se o navegador bloquear armazenamento local
  }
}

export function montarChecklistPos(raiz = document) {
  const host = raiz.querySelector('#checklist-pos');
  if (!host || host.dataset.chkMontado === '1') return;
  host.dataset.chkMontado = '1';

  const marcados = lerMarcados();

  function render() {
    const total = ITENS_CHECKLIST.length;
    const feitos = ITENS_CHECKLIST.filter((item) => marcados.has(item.id)).length;
    const pct = Math.round((feitos / total) * 100);

    const itensHtml = ITENS_CHECKLIST.map((item) => {
      const ok = marcados.has(item.id);
      return `
        <li class="chk-item${ok ? ' marcado' : ''}">
          <label>
            <input type="checkbox" data-chk-id="${item.id}"${ok ? ' checked' : ''}>
            <span>
              <span class="chk-tit">${esc(item.titulo)}</span>
              <span class="chk-desc">${esc(item.desc)}</span>
            </span>
          </label>
        </li>
      `;
    }).join('');

    host.innerHTML = `
      <div class="chk-card">
        <div class="chk-topo">
          <h3>Checklist de pós-formatação</h3>
          <span class="chk-cont">${feitos} de ${total} concluídos (${pct}%)</span>
        </div>
        <div class="chk-barra" aria-hidden="true"><i style="width:${pct}%"></i></div>
        <ul class="chk-lista">
          ${itensHtml}
        </ul>
        <div class="chk-rodape">
          <span>${feitos === total ? 'Tudo conferido: máquina pronta para entregar!' : 'Seu progresso fica salvo automaticamente neste navegador.'}</span>
          <button type="button" class="bt claro peq" data-chk-limpar${feitos === 0 ? ' disabled' : ''}>Limpar checklist</button>
        </div>
      </div>
    `;
  }

  host.addEventListener('change', (ev) => {
    const cb = ev.target.closest('[data-chk-id]');
    if (!cb) return;
    if (cb.checked) {
      marcados.add(cb.dataset.chkId);
    } else {
      marcados.delete(cb.dataset.chkId);
    }
    gravarMarcados(marcados);
    render();
  });

  host.addEventListener('click', (ev) => {
    const limpar = ev.target.closest('[data-chk-limpar]');
    if (!limpar) return;
    marcados.clear();
    gravarMarcados(marcados);
    render();
  });

  render();
}
