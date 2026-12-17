import './biosSim.css';
import {
  novoEstadoBios,
  aplicarAcaoBios,
  avaliarBoot,
  MISSOES_BIOS,
  MODOS_BOOT,
  MODOS_SATA,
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

export function montarBiosSim(raiz = document) {
  const host = raiz.querySelector('#sim-bios');
  if (!host || host.dataset.biosMontado === '1') return;
  host.dataset.biosMontado = '1';

  let estado = novoEstadoBios();
  let abaAtiva = 'principal';
  let avisoAtual = '';
  let infoAtual = '';
  let estadoTestado = novoEstadoBios();

  function despachar(acao, valor) {
    const res = aplicarAcaoBios(estado, acao, valor);
    estado = res.estado;
    avisoAtual = res.aviso || '';
    infoAtual = res.ok ? res.mensagem || '' : '';

    if (acao === 'salvar' || acao === 'resetar') {
      estadoTestado = {
        ...estado,
        ordemBoot: [...estado.ordemBoot],
        hardware: { ...estado.hardware },
      };
    }

    render();
  }

  function conteudoAba() {
    if (abaAtiva === 'principal') {
      const hw = estado.hardware;
      return `
        <p class="bios-sec-tit">Informações do sistema</p>
        <dl class="bios-dl">
          <dt>Firmware</dt><dd>Bancada UEFI Setup v2.40</dd>
          <dt>Processador</dt><dd>${esc(hw.cpu)}</dd>
          <dt>Memória RAM</dt><dd>${esc(hw.ram)}</dd>
          <dt>Armazenamento</dt><dd>${esc(hw.ssd)}</dd>
          <dt>Dispositivo USB</dt><dd>${esc(hw.usb)}</dd>
        </dl>
        <p class="bios-sec-tit">Resumo atual da configuração</p>
        <dl class="bios-dl">
          <dt>Modo de Boot</dt><dd>${esc(estado.bootMode)}</dd>
          <dt>Modo SATA</dt><dd>${esc(estado.sataMode)}</dd>
          <dt>Secure Boot</dt><dd>${estado.secureBoot ? 'Ativado' : 'Desativado'}</dd>
          <dt>1º na ordem de boot</dt><dd>${esc(estado.ordemBoot[0])}</dd>
        </dl>
      `;
    }

    if (abaAtiva === 'avancado') {
      const opcoesSata = MODOS_SATA.map(
        (m) => `<option value="${m}"${estado.sataMode === m ? ' selected' : ''}>${m}</option>`
      ).join('');
      return `
        <p class="bios-sec-tit">Armazenamento e processador</p>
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
            <strong>Virtualização (Intel VT-x / AMD-V)</strong>
            <small>Necessária para rodar máquinas virtuais (VirtualBox, VMware), Docker e WSL2 no Windows.</small>
          </div>
          <button type="button" class="bios-toggle" data-bios-toggle="virtualizacao" aria-pressed="${estado.virtualizacao}">
            ${estado.virtualizacao ? 'Ativado' : 'Desativado'}
          </button>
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
            <div class="bios-ord-btns">
              <button type="button" class="bios-ord-btn" data-bios-mover="${i}" data-dir="-1" aria-label="Subir ${esc(item)} na ordem de boot"${i === 0 ? ' disabled' : ''}>+</button>
              <button type="button" class="bios-ord-btn" data-bios-mover="${i}" data-dir="1" aria-label="Descer ${esc(item)} na ordem de boot"${i === estado.ordemBoot.length - 1 ? ' disabled' : ''}>-</button>
            </div>
          </li>
        `
        )
        .join('');

      return `
        <p class="bios-sec-tit">Opções de inicialização</p>
        <div class="bios-opcao">
          <div class="bios-opcao-txt">
            <strong>Modo de Boot</strong>
            <small>UEFI lê discos GPT e permite Secure Boot. Legacy (CSM) serve só para sistemas antigos em MBR.</small>
          </div>
          <select data-bios-select="bootMode" aria-label="Modo de Boot">
            ${opcoesBoot}
          </select>
        </div>
        <div class="bios-opcao">
          <div class="bios-opcao-txt">
            <strong>Fast Boot</strong>
            <small>Pula alguns testes na inicialização para ligar mais rápido. Desative se estiver difícil entrar na BIOS.</small>
          </div>
          <button type="button" class="bios-toggle" data-bios-toggle="fastBoot" aria-pressed="${estado.fastBoot}">
            ${estado.fastBoot ? 'Ativado' : 'Desativado'}
          </button>
        </div>
        <p class="bios-sec-tit">Ordem de Boot (use + e - para mudar prioridade)</p>
        <ol class="bios-ordem">
          ${listaOrdem}
        </ol>
      `;
    }

    if (abaAtiva === 'seguranca') {
      return `
        <p class="bios-sec-tit">Proteção de inicialização</p>
        <div class="bios-opcao">
          <div class="bios-opcao-txt">
            <strong>Secure Boot</strong>
            <small>Confere a assinatura digital do sistema antes de carregar. Exige Modo de Boot em UEFI e é requisito do Windows 11.</small>
          </div>
          <button type="button" class="bios-toggle" data-bios-toggle="secureBoot" aria-pressed="${estado.secureBoot}">
            ${estado.secureBoot ? 'Ativado' : 'Desativado'}
          </button>
        </div>
        <dl class="bios-dl">
          <dt>TPM 2.0 (fTPM / PTT)</dt><dd>Ativado (pronto para Windows 11)</dd>
          <dt>Senha de Administrador</dt><dd>Não definida</dd>
        </dl>
      `;
    }

    // aba sair
    return `
      <p class="bios-sec-tit">Salvar alterações ou restaurar</p>
      <div class="bios-opcao">
        <div class="bios-opcao-txt">
          <strong>Salvar alterações e reiniciar (F10)</strong>
          <small>Grava tudo na placa-mãe e reinicia a máquina simulada para ver o resultado do boot.</small>
        </div>
        <button type="button" class="bios-btn primario" data-bios-acao="salvar">Salvar e testar</button>
      </div>
      <div class="bios-opcao">
        <div class="bios-opcao-txt">
          <strong>Restaurar cenário inicial</strong>
          <small>Volta todas as opções para o estado de problema original (Legacy, IDE, HD Interno em 1º).</small>
        </div>
        <button type="button" class="bios-btn" data-bios-acao="resetar">Resetar</button>
      </div>
    `;
  }

  function render() {
    const bootRes = avaliarBoot(estadoTestado);
    const concluidas = MISSOES_BIOS.filter((m) => m.verificar(estado)).length;
    const pct = Math.round((concluidas / MISSOES_BIOS.length) * 100);

    const classeTela = bootRes.ok ? 'ok' : bootRes.telaAzul ? 'bsod' : 'erro';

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

    host.innerHTML = `
      <div class="bios-wrap">
        <div class="bios-jan" tabindex="-1">
          <div class="bios-topo">
            <span class="bios-marca">BANCADA UEFI / BIOS SETUP</span>
            <span class="bios-pendente${estado.salvo ? ' ok' : ''}">
              ${estado.salvo ? 'Salvo' : 'Alterações não salvas'}
            </span>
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
              <button type="button" class="bios-btn primario" data-bios-acao="salvar">F10: Salvar e testar boot</button>
              <button type="button" class="bios-btn" data-bios-acao="resetar">Resetar</button>
            </div>
            <span class="bios-dica-tecla">Clique nas abas ou aperte F10</span>
          </div>
        </div>

        <aside class="bios-lado">
          <section class="bios-card" aria-live="polite">
            <h3>
              <span>Resultado do boot</span>
              <span class="bios-badge${bootRes.ok ? ' ok' : ''}">${bootRes.ok ? 'OK' : 'Falha'}</span>
            </h3>
            <div class="bios-tela-boot ${classeTela}">
              <strong>${esc(bootRes.titulo)}</strong>
              <div>${esc(bootRes.mensagem)}</div>
            </div>
            <p class="bios-tela-det">${esc(bootRes.detalhe)}</p>
            ${
              !estado.salvo
                ? '<p class="bios-aviso-salvar">Você mexeu em opções da BIOS. Clique em "F10: Salvar e testar boot" para aplicar na inicialização.</p>'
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
      abaAtiva = abaBtn.dataset.biosAba;
      avisoAtual = '';
      infoAtual = '';
      render();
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
    if (ev.key === 'F10') {
      ev.preventDefault();
      despachar('salvar');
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
