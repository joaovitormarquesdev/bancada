// Simulador CLI fiel de Switch Gerenciavel (padrao Cisco IOS / corporativo)
// Cenario: configurar as VLANs de uma empresa pequena (SW-CORP-01)

const PORTAS_INICIAIS = [
  { id: 'gi0/1', desc: 'PC-ADM01', modo: 'access', vlan: 1, allowed: [1], up: true },
  { id: 'gi0/2', desc: 'PC-ADM02', modo: 'access', vlan: 1, allowed: [1], up: true },
  { id: 'gi0/5', desc: 'PC-FIN01', modo: 'access', vlan: 1, allowed: [1], up: true },
  { id: 'gi0/6', desc: 'Imp-Fin', modo: 'access', vlan: 1, allowed: [1], up: true },
  { id: 'gi0/23', desc: 'AP-Teto', modo: 'access', vlan: 1, allowed: [1], up: true },
  { id: 'gi0/24', desc: 'Firewall', modo: 'access', vlan: 1, allowed: [1], up: true },
];

const COR_VLAN = {
  1: '#64748b',
  10: '#2f6bb8',
  20: '#3c9956',
  30: '#e07d2c',
  40: '#8b5cf6',
  50: '#0ea5e9',
  99: '#dc2626',
};

const COMANDOS_TAB = [
  'enable',
  'configure terminal',
  'vlan 10',
  'vlan 20',
  'vlan 30',
  'name ADM',
  'name FINANCEIRO',
  'name VISITANTES',
  'interface gi0/1',
  'interface gi0/2',
  'interface gi0/5',
  'interface gi0/6',
  'interface gi0/23',
  'interface gi0/24',
  'switchport mode access',
  'switchport access vlan ',
  'switchport mode trunk',
  'switchport trunk allowed vlan ',
  'show vlan brief',
  'show interfaces trunk',
  'show running-config',
  'write memory',
  'exit',
  'end',
  'clear',
  'help',
];

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

function estadoInicial() {
  return {
    modo: 'user', // 'user' | 'priv' | 'config' | 'vlan' | 'if'
    vlanAtual: null,
    ifAtual: null,
    vlans: { 1: 'default' },
    portas: PORTAS_INICIAIS.map((p) => ({ ...p, allowed: [...p.allowed] })),
    salvo: false,
    historico: [],
    histIdx: -1,
    linhas: [
      { tipo: 'sys', txt: 'SW-CORP-01 Switch OS 15.2 (Console SSH / Serial 9600 bps)' },
      { tipo: 'sys', txt: 'Cenario: Escritorio pequeno. Digite "enable" e "configure terminal" para comecar, ou "help" para ver os comandos.' },
    ],
  };
}

function corDaVlan(id) {
  return COR_VLAN[id] || '#5753c9';
}

function normalizarPorta(raw) {
  const s = raw.trim().toLowerCase().replace(/^gigabitethernet/, 'gi').replace(/^g/, 'gi').replace(/^gii/, 'gi');
  if (PORTAS_INICIAIS.some((p) => p.id === s)) return s;
  return null;
}

function avaliarMissoes(st) {
  const temVlans = Boolean(st.vlans[10] && st.vlans[20] && st.vlans[30]);
  const p1 = st.portas.find((p) => p.id === 'gi0/1');
  const p5 = st.portas.find((p) => p.id === 'gi0/5');
  const p23 = st.portas.find((p) => p.id === 'gi0/23');
  const p24 = st.portas.find((p) => p.id === 'gi0/24');

  const accessOk = p1.modo === 'access' && p1.vlan === 10 && p5.modo === 'access' && p5.vlan === 20;
  const apOk = p23.modo === 'trunk' && p23.allowed.includes(10) && p23.allowed.includes(30);
  const fwOk = p24.modo === 'trunk' && p24.allowed.includes(10) && p24.allowed.includes(20) && p24.allowed.includes(30);
  const salvoOk = st.salvo && temVlans && accessOk && apOk && fwOk;

  return [
    {
      id: 'vlans',
      ok: temVlans,
      titulo: '1. Criar VLANs 10, 20 e 30',
      dica: 'vlan 10 / name ADM · vlan 20 / name FINANCEIRO · vlan 30 / name VISITANTES',
    },
    {
      id: 'access',
      ok: accessOk,
      titulo: '2. Portas Access (gi0/1 -> V10, gi0/5 -> V20)',
      dica: 'int gi0/1 -> switchport mode access -> switchport access vlan 10',
    },
    {
      id: 'ap',
      ok: apOk,
      titulo: '3. Trunk do Access Point (gi0/23 -> 10,30)',
      dica: 'int gi0/23 -> switchport mode trunk -> switchport trunk allowed vlan 10,30',
    },
    {
      id: 'fw',
      ok: fwOk,
      titulo: '4. Trunk do Firewall (gi0/24 -> 10,20,30)',
      dica: 'int gi0/24 -> switchport mode trunk -> switchport trunk allowed vlan 10,20,30',
    },
    {
      id: 'save',
      ok: salvoOk,
      titulo: '5. Salvar na NVRAM (write memory)',
      dica: 'end -> write memory (ou wr)',
    },
  ];
}

function promptDe(st) {
  if (st.modo === 'user') return 'SW-CORP-01>';
  if (st.modo === 'priv') return 'SW-CORP-01#';
  if (st.modo === 'config') return 'SW-CORP-01(config)#';
  if (st.modo === 'vlan') return 'SW-CORP-01(config-vlan)#';
  return 'SW-CORP-01(config-if)#';
}

function formatarShowVlan(st) {
  const out = [
    'VLAN Name                             Status    Ports',
    '---- -------------------------------- --------- -------------------------------',
  ];
  const ids = Object.keys(st.vlans).map(Number).sort((a, b) => a - b);
  for (const id of ids) {
    const nome = (st.vlans[id] || `VLAN${String(id).padStart(4, '0')}`).padEnd(32, ' ');
    const portas = st.portas
      .filter((p) => p.modo === 'access' && p.vlan === id)
      .map((p) => p.id)
      .join(', ');
    out.push(`${String(id).padEnd(4, ' ')} ${nome} active    ${portas}`);
  }
  return out;
}

function formatarShowTrunk(st) {
  const trunks = st.portas.filter((p) => p.modo === 'trunk');
  if (!trunks.length) {
    return ['Nenhuma porta em modo trunk no momento.'];
  }
  const out = [
    'Port        Mode         Encapsulation  Status        Native vlan  Vlans allowed',
    '----------- ------------ -------------- ------------- ------------ ---------------',
  ];
  for (const p of trunks) {
    out.push(
      `${p.id.padEnd(11, ' ')} on           802.1q         trunking      1            ${p.allowed.join(',')}`
    );
  }
  return out;
}

function formatarRunning(st) {
  const out = ['!', 'hostname SW-CORP-01', '!'];
  for (const id of Object.keys(st.vlans).map(Number).sort((a, b) => a - b)) {
    if (id === 1) continue;
    out.push(`vlan ${id}`);
    out.push(` name ${st.vlans[id]}`);
  }
  out.push('!');
  for (const p of st.portas) {
    out.push(`interface ${p.id}`);
    out.push(` description ${p.desc}`);
    if (p.modo === 'trunk') {
      out.push(' switchport mode trunk');
      out.push(` switchport trunk allowed vlan ${p.allowed.join(',')}`);
    } else {
      out.push(' switchport mode access');
      if (p.vlan !== 1) out.push(` switchport access vlan ${p.vlan}`);
    }
    out.push('!');
  }
  out.push('end');
  return out;
}

function executarComando(st, raw) {
  const cmd = raw.trim();
  const prompt = promptDe(st);
  st.linhas.push({ tipo: 'cmd', txt: `${prompt} ${cmd}` });
  if (!cmd) return;

  const low = cmd.toLowerCase();
  const partes = cmd.split(/\s+/);
  const lowPartes = low.split(/\s+/);

  if (low === 'clear' || low === 'cls') {
    st.linhas = [];
    return;
  }

  if (low === '?' || low === 'help') {
    st.linhas.push({
      tipo: 'out',
      txt: [
        'Comandos disponiveis neste switch:',
        '  enable (en)                        Entrar no modo privilegiado (#)',
        '  configure terminal (conf t)        Entrar na configuracao global',
        '  vlan <10|20|30>                    Criar/selecionar uma VLAN',
        '  name <NOME>                        Dar nome a VLAN atual (ex: name ADM)',
        '  interface <gi0/1..gi0/24>          Entrar na configuracao da porta',
        '  switchport mode access             Definir porta para PC/impressora',
        '  switchport access vlan <id>        Associar porta Access a uma VLAN',
        '  switchport mode trunk              Definir porta Trunk (802.1Q) para AP/Firewall',
        '  switchport trunk allowed vlan ...  Liberar VLANs no Trunk (ex: 10,20,30)',
        '  show vlan brief                    Listar VLANs e portas Access',
        '  show interfaces trunk              Listar portas Trunk e VLANs permitidas',
        '  show running-config (sh run)       Ver configuracao ativa completa',
        '  write memory (wr)                  Salvar configuracao na NVRAM',
        '  exit / end                         Voltar um nivel / voltar ao modo #',
      ].join('\n'),
    });
    return;
  }

  // Suporte a "do show ..." em modos de configuracao
  if (lowPartes[0] === 'do' && ['config', 'vlan', 'if'].includes(st.modo)) {
    const sub = lowPartes.slice(1).join(' ');
    if (sub.startsWith('sh')) {
      if (sub.includes('vlan')) {
        st.linhas.push({ tipo: 'out', txt: formatarShowVlan(st).join('\n') });
        return;
      }
      if (sub.includes('tr')) {
        st.linhas.push({ tipo: 'out', txt: formatarShowTrunk(st).join('\n') });
        return;
      }
      if (sub.includes('run')) {
        st.linhas.push({ tipo: 'out', txt: formatarRunning(st).join('\n') });
        return;
      }
      if (sub.startsWith('wr')) {
        st.salvo = true;
        st.linhas.push({ tipo: 'ok', txt: 'Building configuration...\n[OK] Configuracao salva em startup-config (NVRAM).' });
        return;
      }
    }
  }

  // Comandos show no modo user ou priv
  if (lowPartes[0] === 'show' || lowPartes[0] === 'sh') {
    const alvo = lowPartes.slice(1).join(' ');
    if (alvo.includes('vlan')) {
      st.linhas.push({ tipo: 'out', txt: formatarShowVlan(st).join('\n') });
      return;
    }
    if (alvo.includes('tr')) {
      st.linhas.push({ tipo: 'out', txt: formatarShowTrunk(st).join('\n') });
      return;
    }
    if (alvo.includes('run')) {
      if (st.modo === 'user') {
        st.linhas.push({ tipo: 'err', txt: '% Comando permitido apenas no modo privilegiado. Digite "enable" primeiro.' });
      } else {
        st.linhas.push({ tipo: 'out', txt: formatarRunning(st).join('\n') });
      }
      return;
    }
    st.linhas.push({ tipo: 'err', txt: '% Use: show vlan brief | show interfaces trunk | show running-config' });
    return;
  }

  // Navegacao entre modos
  if (low === 'enable' || low === 'en') {
    st.modo = 'priv';
    return;
  }

  if (low === 'exit') {
    if (st.modo === 'vlan' || st.modo === 'if') {
      st.modo = 'config';
      st.vlanAtual = null;
      st.ifAtual = null;
    } else if (st.modo === 'config') {
      st.modo = 'priv';
    } else if (st.modo === 'priv') {
      st.modo = 'user';
    }
    return;
  }

  if (low === 'end') {
    if (st.modo !== 'user') {
      st.modo = 'priv';
      st.vlanAtual = null;
      st.ifAtual = null;
    }
    return;
  }

  if (low === 'configure terminal' || low === 'conf t' || low === 'configure t') {
    if (st.modo === 'user') {
      st.linhas.push({ tipo: 'err', txt: '% Entre no modo privilegiado primeiro digitando "enable".' });
      return;
    }
    st.modo = 'config';
    st.linhas.push({ tipo: 'sys', txt: 'Enter configuration commands, one per line. End with "end".' });
    return;
  }

  if (low === 'write memory' || low === 'write' || low === 'wr' || low === 'copy running-config startup-config' || low === 'copy run start') {
    if (st.modo === 'user') {
      st.linhas.push({ tipo: 'err', txt: '% Digite "enable" primeiro para salvar a configuracao.' });
      return;
    }
    if (st.modo !== 'priv') {
      st.linhas.push({ tipo: 'err', txt: '% Saia do modo de configuracao com "end" antes de rodar "write memory".' });
      return;
    }
    st.salvo = true;
    st.linhas.push({ tipo: 'ok', txt: 'Building configuration...\n[OK] Configuracao salva em startup-config (NVRAM).' });
    return;
  }

  // Comandos em config / vlan / if
  if (['config', 'vlan', 'if'].includes(st.modo)) {
    // vlan <id>
    if (lowPartes[0] === 'vlan' && lowPartes[1]) {
      const id = Number(lowPartes[1]);
      if (!Number.isInteger(id) || id < 2 || id > 4094) {
        st.linhas.push({ tipo: 'err', txt: '% Informe um ID de VLAN valido entre 2 e 4094 (ex.: vlan 10).' });
        return;
      }
      if (!st.vlans[id]) st.vlans[id] = `VLAN${String(id).padStart(4, '0')}`;
      st.vlanAtual = id;
      st.ifAtual = null;
      st.modo = 'vlan';
      st.salvo = false;
      st.linhas.push({ tipo: 'ok', txt: `VLAN ${id} selecionada. Agora digite "name <NOME>" (ex.: name ADM).` });
      return;
    }

    // interface <porta>
    if ((lowPartes[0] === 'interface' || lowPartes[0] === 'int') && lowPartes[1]) {
      const pId = normalizarPorta(lowPartes[1]);
      if (!pId) {
        st.linhas.push({
          tipo: 'err',
          txt: `% Porta desconhecida "${partes[1]}". Portas do switch: gi0/1, gi0/2, gi0/5, gi0/6, gi0/23, gi0/24.`,
        });
        return;
      }
      st.ifAtual = pId;
      st.vlanAtual = null;
      st.modo = 'if';
      return;
    }
  }

  // Modo VLAN: name <NOME>
  if (st.modo === 'vlan' && lowPartes[0] === 'name' && partes[1]) {
    const nome = partes.slice(1).join('_').toUpperCase().slice(0, 24);
    st.vlans[st.vlanAtual] = nome;
    st.salvo = false;
    st.linhas.push({ tipo: 'ok', txt: `VLAN ${st.vlanAtual} nomeada como "${nome}".` });
    return;
  }

  // Modo Interface: switchport ...
  if (st.modo === 'if') {
    const porta = st.portas.find((p) => p.id === st.ifAtual);
    if (lowPartes[0] === 'switchport' || lowPartes[0] === 'sw') {
      const resto = lowPartes.slice(1);
      // switchport mode access | trunk
      if ((resto[0] === 'mode' || resto[0] === 'mo') && resto[1]) {
        if (resto[1].startsWith('acc')) {
          porta.modo = 'access';
          st.salvo = false;
          st.linhas.push({ tipo: 'ok', txt: `${porta.id} (${porta.desc}) definida como porta ACCESS (Untagged).` });
          return;
        }
        if (resto[1].startsWith('tr')) {
          porta.modo = 'trunk';
          if (porta.allowed.length === 1 && porta.allowed[0] === 1) {
            porta.allowed = Object.keys(st.vlans).map(Number).sort((a, b) => a - b);
          }
          st.salvo = false;
          st.linhas.push({ tipo: 'ok', txt: `${porta.id} (${porta.desc}) definida como porta TRUNK (802.1Q).` });
          return;
        }
      }

      // switchport access vlan <id>
      if ((resto[0] === 'access' || resto[0] === 'acc') && resto[1] === 'vlan' && resto[2]) {
        const id = Number(resto[2]);
        if (!Number.isInteger(id) || id < 1 || id > 4094) {
          st.linhas.push({ tipo: 'err', txt: '% ID de VLAN invalido.' });
          return;
        }
        if (!st.vlans[id]) {
          st.vlans[id] = `VLAN${String(id).padStart(4, '0')}`;
          st.linhas.push({ tipo: 'sys', txt: `% Aviso: VLAN ${id} nao existia e foi criada automaticamente.` });
        }
        porta.modo = 'access';
        porta.vlan = id;
        st.salvo = false;
        st.linhas.push({ tipo: 'ok', txt: `${porta.id} (${porta.desc}) associada a VLAN ${id} (${st.vlans[id]}).` });
        return;
      }

      // switchport trunk allowed vlan <lista>
      if ((resto[0] === 'trunk' || resto[0] === 'tr') && resto[1]?.startsWith('all') && resto[2] === 'vlan' && resto[3]) {
        const listaRaw = resto.slice(3).join('').replace(/^add/, '');
        const ids = listaRaw
          .split(',')
          .map((x) => Number(x.trim()))
          .filter((n) => Number.isInteger(n) && n >= 1 && n <= 4094);
        if (!ids.length) {
          st.linhas.push({ tipo: 'err', txt: '% Informe as VLANs separadas por virgula (ex.: switchport trunk allowed vlan 10,20,30).' });
          return;
        }
        porta.modo = 'trunk';
        porta.allowed = [...new Set(ids)].sort((a, b) => a - b);
        st.salvo = false;
        st.linhas.push({ tipo: 'ok', txt: `${porta.id} (${porta.desc}) Trunk permitindo VLANs: ${porta.allowed.join(', ')}.` });
        return;
      }
    }
  }

  st.linhas.push({
    tipo: 'err',
    txt: `% Comando invalido "${cmd}" no modo atual (${prompt}). Digite "help" para ver os comandos.`,
  });
}

function proximoPassoSugerido(st) {
  if (st.modo === 'user') return 'enable';
  if (st.modo === 'priv') {
    const ms = avaliarMissoes(st);
    const tudoProntoMenosSalvar = ms.slice(0, 4).every((m) => m.ok);
    if (tudoProntoMenosSalvar && !st.salvo) return 'write memory';
    if (ms.every((m) => m.ok)) return 'show vlan brief';
    return 'configure terminal';
  }
  if (!st.vlans[10]) return 'vlan 10';
  if (st.modo === 'vlan' && st.vlanAtual === 10 && st.vlans[10] !== 'ADM') return 'name ADM';
  if (!st.vlans[20]) return 'vlan 20';
  if (st.modo === 'vlan' && st.vlanAtual === 20 && st.vlans[20] !== 'FINANCEIRO') return 'name FINANCEIRO';
  if (!st.vlans[30]) return 'vlan 30';
  if (st.modo === 'vlan' && st.vlanAtual === 30 && st.vlans[30] !== 'VISITANTES') return 'name VISITANTES';

  const p1 = st.portas.find((p) => p.id === 'gi0/1');
  if (!(p1.modo === 'access' && p1.vlan === 10)) {
    if (st.ifAtual !== 'gi0/1') return 'interface gi0/1';
    return 'switchport access vlan 10';
  }
  const p5 = st.portas.find((p) => p.id === 'gi0/5');
  if (!(p5.modo === 'access' && p5.vlan === 20)) {
    if (st.ifAtual !== 'gi0/5') return 'interface gi0/5';
    return 'switchport access vlan 20';
  }
  const p23 = st.portas.find((p) => p.id === 'gi0/23');
  if (!(p23.modo === 'trunk' && p23.allowed.includes(10) && p23.allowed.includes(30))) {
    if (st.ifAtual !== 'gi0/23') return 'interface gi0/23';
    if (p23.modo !== 'trunk') return 'switchport mode trunk';
    return 'switchport trunk allowed vlan 10,30';
  }
  const p24 = st.portas.find((p) => p.id === 'gi0/24');
  if (!(p24.modo === 'trunk' && p24.allowed.includes(10) && p24.allowed.includes(20) && p24.allowed.includes(30))) {
    if (st.ifAtual !== 'gi0/24') return 'interface gi0/24';
    if (p24.modo !== 'trunk') return 'switchport mode trunk';
    return 'switchport trunk allowed vlan 10,20,30';
  }
  if (!st.salvo) return 'end';
  return 'show interfaces trunk';
}

export function montarVlanCli() {
  const host = document.querySelector('[data-sim-vlan-cli]');
  if (!host || host.dataset.montado) return;
  host.dataset.montado = '1';

  let st = estadoInicial();

  function render(focarInput = false) {
    const missoes = avaliarMissoes(st);
    const concluidas = missoes.filter((m) => m.ok).length;
    const sugestao = proximoPassoSugerido(st);

    const portasHtml = st.portas
      .map((p) => {
        const isTrunk = p.modo === 'trunk';
        const cor = isTrunk ? '#f5c84b' : corDaVlan(p.vlan);
        const badge = isTrunk ? `TRK ${p.allowed.join(',')}` : `V${p.vlan}`;
        const ativo = st.ifAtual === p.id ? ' ativa' : '';
        return `
          <div class="vcli-porta${ativo}" title="${esc(p.id)} (${esc(p.desc)})">
            <span class="vcli-p-id">${esc(p.id)}</span>
            <span class="vcli-p-cor" style="background:${cor}"></span>
            <span class="vcli-p-tag">${esc(badge)}</span>
            <span class="vcli-p-desc">${esc(p.desc)}</span>
          </div>
        `;
      })
      .join('');

    const logHtml = st.linhas
      .map((l) => `<div class="vcli-ln vcli-${l.tipo}">${esc(l.txt)}</div>`)
      .join('');

    const missoesHtml = missoes
      .map(
        (m) => `
        <div class="vcli-missao${m.ok ? ' ok' : ''}">
          <span class="vcli-m-ico" aria-hidden="true">${m.ok ? '✓' : '•'}</span>
          <div class="vcli-m-txt">
            <strong>${esc(m.titulo)}</strong>
            <code>${esc(m.dica)}</code>
          </div>
        </div>
      `
      )
      .join('');

    host.innerHTML = `
      <div class="vcli-shell">
        <div class="vcli-topo">
          <div class="vcli-topo-esq">
            <span class="vcli-dot r"></span>
            <span class="vcli-dot y"></span>
            <span class="vcli-dot g"></span>
            <strong>SSH · admin@SW-CORP-01 (Switch 24P Gerenciavel)</strong>
          </div>
          <div class="vcli-topo-acoes">
            <span class="vcli-nvram ${st.salvo ? 'ok' : ''}">${st.salvo ? 'NVRAM salva' : 'Alteracoes nao salvas'}</span>
            <button type="button" class="vcli-btn" data-vcli-sugerir title="Executar o proximo comando sugerido">Proximo passo: <code>${esc(sugestao)}</code></button>
            <button type="button" class="vcli-btn sec" data-vcli-reset>Resetar</button>
          </div>
        </div>

        <div class="vcli-switch-bar" aria-label="Estado ao vivo das portas do switch">
          ${portasHtml}
        </div>

        <div class="vcli-body">
          <div class="vcli-term" data-vcli-term>
            <div class="vcli-log" data-vcli-log>${logHtml}</div>
            <form class="vcli-prompt-row" data-vcli-form autocomplete="off">
              <span class="vcli-prompt">${esc(promptDe(st))}</span>
              <input type="text" class="vcli-input" data-vcli-input spellcheck="false" autocomplete="off" aria-label="Comando CLI do switch" placeholder="Digite um comando (ex.: ${esc(sugestao)})">
            </form>
          </div>

          <aside class="vcli-missoes" aria-label="Checklist de configuracao da empresa">
            <div class="vcli-m-cab">
              <span>Checklist da Empresa</span>
              <strong class="vcli-m-prog${concluidas === missoes.length ? ' ok' : ''}">${concluidas}/${missoes.length}</strong>
            </div>
            <div class="vcli-m-lista">${missoesHtml}</div>
          </aside>
        </div>
      </div>
    `;

    const logEl = host.querySelector('[data-vcli-log]');
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
    if (focarInput) host.querySelector('[data-vcli-input]')?.focus();
  }

  host.addEventListener('submit', (ev) => {
    if (!ev.target.matches('[data-vcli-form]')) return;
    ev.preventDefault();
    const inp = host.querySelector('[data-vcli-input]');
    const val = inp ? inp.value : '';
    if (val.trim()) {
      st.historico.push(val.trim());
      st.histIdx = st.historico.length;
    }
    executarComando(st, val);
    render(true);
  });

  host.addEventListener('keydown', (ev) => {
    const inp = ev.target.closest('[data-vcli-input]');
    if (!inp) return;
    if (ev.key === 'ArrowUp') {
      if (!st.historico.length) return;
      ev.preventDefault();
      st.histIdx = Math.max(0, st.histIdx - 1);
      inp.value = st.historico[st.histIdx] || '';
    } else if (ev.key === 'ArrowDown') {
      if (!st.historico.length) return;
      ev.preventDefault();
      st.histIdx = Math.min(st.historico.length, st.histIdx + 1);
      inp.value = st.historico[st.histIdx] || '';
    } else if (ev.key === 'Tab') {
      ev.preventDefault();
      const atual = inp.value.trim().toLowerCase();
      if (!atual) return;
      const match = COMANDOS_TAB.find((c) => c.startsWith(atual));
      if (match) inp.value = match;
    }
  });

  host.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-vcli-reset]')) {
      st = estadoInicial();
      render(true);
      return;
    }
    if (ev.target.closest('[data-vcli-sugerir]')) {
      const cmd = proximoPassoSugerido(st);
      st.historico.push(cmd);
      st.histIdx = st.historico.length;
      executarComando(st, cmd);
      render(true);
      return;
    }
    if (ev.target.closest('[data-vcli-term]') && !window.getSelection().toString()) {
      host.querySelector('[data-vcli-input]')?.focus();
    }
  });

  render(false);
}
