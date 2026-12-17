// Simulador interativo de Controladora de Access Points (estilo UniFi/Omada simplificado).
import './controladora.css';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const VLANS = {
  10: { nome: 'ADM / Empresa', cor: '#5b8fd6' },
  20: { nome: 'Operação / Equipe', cor: '#3f9b5a' },
  30: { nome: 'Visitantes', cor: '#e8862a' },
  40: { nome: 'IoT / Câmeras', cor: '#8a5cc9' },
};

const APARELHOS = [
  { id: 'notebook', nome: 'Notebook da equipe', local: 'Escritório (ADM / Operação)', apPerto: 'ap2', apLonge: 'ap1', bandas: ['24', '5'] },
  { id: 'visitante', nome: 'Celular de visitante', local: 'Recepção / Sofá', apPerto: 'ap1', apLonge: 'ap2', bandas: ['24', '5'] },
  { id: 'camera', nome: 'Câmera Wi-Fi', local: 'Corredor da entrada', apPerto: 'ap1', apLonge: 'ap2', bandas: ['24'] },
];

function estadoInicial() {
  return {
    aba: 'aps',
    aps: [
      { id: 'ap1', nome: 'AP-Recepcao', local: 'Recepção e entrada', porta: 'SW-01 porta 23 · PoE+ trunk', canal: 1, potencia: 'alta' },
      { id: 'ap2', nome: 'AP-Escritorio', local: 'ADM e Operação', porta: 'SW-01 porta 24 · PoE+ trunk', canal: 1, potencia: 'alta' },
    ],
    ssids: [
      { id: 's1', nome: 'Empresa', ativo: true, vlan: 10, senha: 'Bancada@2026', banda: 'dual', isolar: false, padrao: true },
      { id: 's2', nome: 'Visitantes', ativo: true, vlan: 30, senha: 'BemVindo2026', banda: 'dual', isolar: true, padrao: true },
      { id: 's3', nome: 'IoT / Câmeras', ativo: true, vlan: 40, senha: 'CamSegura#40', banda: '24', isolar: true, padrao: true },
    ],
    teste: {
      aparelho: 'visitante',
      ssidId: 's2',
    },
    proxId: 4,
  };
}

const POT_LABEL = { baixa: 'Baixa', media: 'Média', alta: 'Alta' };
const POT_NIVEL = { baixa: 1, media: 2, alta: 3 };

function diagnosticarAPs(aps) {
  const avisos = [];
  const [a1, a2] = aps;

  if (a1.canal === 3 || a2.canal === 3) {
    const quem = [a1, a2].filter(a => a.canal === 3).map(a => a.nome).join(' e ');
    avisos.push({
      nivel: 'perigo',
      titulo: 'Sobreposição de canal no 2,4 GHz:',
      texto: `${quem} está no canal 3. Na faixa de 2,4 GHz, o canal 3 invade o espaço dos canais 1 e 6 e cria ruído para todo mundo. Use apenas 1, 6 ou 11.`,
    });
  }

  if (a1.canal === a2.canal) {
    avisos.push({
      nivel: 'aviso',
      titulo: 'Dois APs vizinhos no mesmo canal:',
      texto: `${a1.nome} e ${a2.nome} estão ambos no canal ${a1.canal}. Eles acabam dividindo o mesmo espaço no ar e esperando um ao outro para transmitir. Coloque um no canal 1 e o outro no 6 ou 11.`,
    });
  }

  if (a1.potencia === 'alta' && a2.potencia === 'alta') {
    avisos.push({
      nivel: 'aviso',
      titulo: 'Potência Alta nos dois APs:',
      texto: 'Num andar pequeno, dois APs no máximo gritam alto demais. O celular continua ouvindo o AP longe e fica grudado nele em vez de trocar para o mais perto. Baixe para Média ou Baixa.',
    });
  }

  if (!avisos.length) {
    avisos.push({
      nivel: 'ok',
      titulo: 'Rádio bem ajustado:',
      texto: 'Canais sem sobreposição (entre 1, 6 e 11) e potência equilibrada. Quem anda pelo escritório troca de AP sem queda perceptível.',
    });
  }
  return avisos;
}

function diagnosticarSSIDs(ssids) {
  const avisos = [];
  const ativos = ssids.filter(s => s.ativo);

  if (!ativos.length) {
    avisos.push({
      nivel: 'perigo',
      titulo: 'Nenhuma rede Wi-Fi ativa:',
      texto: 'Os APs estão ligados, mas não estão anunciando nenhum SSID. Ative pelo menos uma rede.',
    });
    return avisos;
  }

  for (const s of ativos) {
    const nomeBaixo = s.nome.toLowerCase();
    if ((nomeBaixo.includes('visit') || s.vlan === 30) && !s.isolar) {
      avisos.push({
        nivel: 'perigo',
        titulo: `Rede "${s.nome}" sem isolamento:`,
        texto: 'Visitantes devem ter a opção "Isolar clientes" ligada para que um celular desconhecido não tente acessar notebooks ou equipamentos internos.',
      });
    }
    if (nomeBaixo.includes('visit') && (s.vlan === 10 || s.vlan === 20)) {
      avisos.push({
        nivel: 'perigo',
        titulo: `Visitantes na VLAN ${s.vlan}:`,
        texto: 'A rede de visitantes caiu na mesma VLAN da equipe. Mude para a VLAN 30 para separar do servidor interno.',
      });
    }
    if (s.senha.trim().length < 8) {
      avisos.push({
        nivel: 'aviso',
        titulo: `Senha curta em "${s.nome}":`,
        texto: 'WPA2 e WPA3 exigem pelo menos 8 caracteres. Use uma senha fácil de digitar apenas na rede de visitantes, e uma forte na rede da empresa.',
      });
    }
  }

  if (ativos.length > 4) {
    avisos.push({
      nivel: 'aviso',
      titulo: 'Muitos SSIDs no ar:',
      texto: 'Cada rede extra consome tempo de rádio só para anunciar o próprio nome. Em escritórios pequenos, tente ficar em 2 ou 3 SSIDs.',
    });
  }

  if (!avisos.length) {
    avisos.push({
      nivel: 'ok',
      titulo: 'Redes bem separadas:',
      texto: 'Cada grupo cai na sua VLAN, visitantes ficam isolados e as senhas estão com tamanho seguro. A controladora envia isso de uma vez para todos os APs.',
    });
  }
  return avisos;
}

function simularConexao(estado) {
  const apMap = Object.fromEntries(estado.aps.map(a => [a.id, a]));
  const aparelho = APARELHOS.find(x => x.id === estado.teste.aparelho) || APARELHOS[0];
  const ssid = estado.ssids.find(x => x.id === estado.teste.ssidId) || estado.ssids[0];

  if (!ssid || !ssid.ativo) {
    return {
      conectado: false,
      apTexto: 'Nenhum',
      apSub: 'SSID desativado nos APs',
      apNivel: 'perigo',
      vlanTexto: 'Sem IP',
      vlanSub: 'Não conectou',
      vlanNivel: 'off',
      srvTexto: 'Sem acesso',
      srvSub: '192.168.10.5',
      srvNivel: 'perigo',
      netTexto: 'Sem internet',
      netSub: 'Rede fora do ar',
      netNivel: 'perigo',
      explica: `O ${aparelho.nome} procurou pela rede "${ssid ? ssid.nome : ''}", mas ela está desativada na controladora. Ligue a rede na aba de SSIDs ou escolha outra rede ativa.`,
    };
  }

  const apPerto = apMap[aparelho.apPerto];
  const apLonge = apMap[aparelho.apLonge];

  // Se o AP distante está em Alta e o próximo em Baixa, o cliente gruda no AP errado
  const grudouErrado = POT_NIVEL[apLonge.potencia] === 3 && POT_NIVEL[apPerto.potencia] === 1;
  const ambosAlta = apPerto.potencia === 'alta' && apLonge.potencia === 'alta';
  const mesmoCanal = apPerto.canal === apLonge.canal;
  const canalRuim = apPerto.canal === 3 || apLonge.canal === 3;

  const apEscolhido = grudouErrado ? apLonge : apPerto;
  const usa5 = ssid.banda === 'dual' && aparelho.bandas.includes('5');
  const bandaTexto = usa5 ? '5 GHz' : `2,4 GHz (canal ${apEscolhido.canal})`;

  let apNivel = 'ok';
  let apSub = `${bandaTexto} · potência ${POT_LABEL[apEscolhido.potencia]}`;
  if (grudouErrado) {
    apNivel = 'perigo';
    apSub = `Grudou no AP longe (${bandaTexto})`;
  } else if (canalRuim || mesmoCanal || ambosAlta) {
    apNivel = 'aviso';
    if (canalRuim && !usa5) apSub = `${bandaTexto} · sobreposição`;
    else if (mesmoCanal && !usa5) apSub = `${bandaTexto} · interferência`;
    else if (ambosAlta) apSub = `${bandaTexto} · roaming lento`;
  }

  const vInfo = VLANS[ssid.vlan] || { nome: 'Personalizada', cor: '#5753c9' };
  const octeto = aparelho.id === 'notebook' ? 24 : aparelho.id === 'visitante' ? 68 : 91;
  const ip = `192.168.${ssid.vlan}.${octeto}`;

  const alcancaServidor = !ssid.isolar && (ssid.vlan === 10 || ssid.vlan === 20);
  const srvTexto = alcancaServidor ? 'Alcança' : 'Bloqueado';
  const srvSub = alcancaServidor
    ? (ssid.vlan === 10 ? 'Mesma VLAN do servidor (192.168.10.5)' : 'Liberado pelo firewall (192.168.10.5)')
    : (ssid.isolar ? 'Isolamento de clientes ativo' : `Firewall barra VLAN ${ssid.vlan}`);
  const srvNivel = alcancaServidor ? 'ok' : (ssid.vlan === 30 || ssid.vlan === 40 || ssid.isolar ? 'ok' : 'aviso');

  // Se visitante conseguiu chegar no servidor interno, isso é alerta de segurança!
  const riscoVisitante = aparelho.id === 'visitante' && alcancaServidor;
  const riscoCamera = aparelho.id === 'camera' && alcancaServidor;

  const partes = [];
  if (grudouErrado) {
    partes.push(`O ${aparelho.nome} está em ${aparelho.local}, perto do ${apPerto.nome}, mas acabou grudando no ${apLonge.nome} porque o AP mais longe está em potência Alta enquanto o mais perto está em Baixa.`);
  } else {
    partes.push(`O ${aparelho.nome} (em ${aparelho.local}) conectou no ${apEscolhido.nome} usando ${bandaTexto}.`);
  }

  if (!usa5 && aparelho.bandas.length === 1) {
    partes.push('Esse aparelho só tem rádio de 2,4 GHz, então fica nessa faixa mesmo quando o SSID oferece 5 GHz.');
  }

  partes.push(`Como entrou no SSID "${ssid.nome}", o AP marcou os pacotes na porta trunk com a etiqueta da VLAN ${ssid.vlan} (${vInfo.nome}) e o DHCP entregou o IP ${ip}.`);

  if (riscoVisitante) {
    partes.push('Atenção de segurança: um celular de visitante conseguiu alcançar o servidor interno 192.168.10.5. Em empresa, visitantes devem ir para a VLAN 30 com isolamento ligado.');
  } else if (riscoCamera) {
    partes.push('Cuidado: a câmera alcançou o servidor interno. O ideal é deixar câmeras e IoT na VLAN 40 com isolamento ligado.');
  } else if (alcancaServidor) {
    partes.push('Como está numa VLAN interna sem isolamento, ele chega normalmente no servidor 192.168.10.5 e sai para a internet pelo firewall.');
  } else if (ssid.isolar) {
    partes.push('A opção "Isolar clientes" está ligada: o aparelho sai para a internet, mas não enxerga o servidor 192.168.10.5 nem os outros aparelhos do Wi-Fi.');
  } else {
    partes.push(`A VLAN ${ssid.vlan} sai para a internet, mas o firewall bloqueia o acesso dela ao servidor interno 192.168.10.5.`);
  }

  if (ambosAlta && !grudouErrado) {
    partes.push('Detalhe do rádio: com os dois APs em potência Alta, quem caminha da recepção para o escritório costuma ficar preso no AP antigo.');
  } else if ((canalRuim || mesmoCanal) && !usa5) {
    partes.push('No 2,4 GHz, os canais dos APs estão gerando interferência, o que deixa a conexão mais lenta.');
  }

  return {
    conectado: true,
    apTexto: apEscolhido.nome,
    apSub,
    apNivel,
    vlanTexto: `VLAN ${ssid.vlan} · ${vInfo.nome}`,
    vlanSub: `IP ${ip}`,
    vlanNivel: '',
    srvTexto,
    srvSub,
    srvNivel: (riscoVisitante || riscoCamera) ? 'perigo' : srvNivel,
    netTexto: 'Liberada',
    netSub: ssid.vlan === 40 ? 'Via firewall (saída controlada)' : 'Via firewall (gateway da VLAN)',
    netNivel: 'ok',
    explica: partes.join(' '),
  };
}

export function montarControladora(raiz = document) {
  const host = raiz.querySelector('#sim-controladora');
  if (!host || host.dataset.montado === '1') return;
  host.dataset.montado = '1';

  let estado = estadoInicial();

  function renderAvisos(lista) {
    return `<div class="ctrl-avisos" aria-live="polite">${lista.map(a =>
      `<div class="ctrl-aviso ${a.nivel}"><strong>${esc(a.titulo)}</strong> ${esc(a.texto)}</div>`
    ).join('')}</div>`;
  }

  function renderPainelAPs() {
    const avisos = diagnosticarAPs(estado.aps);
    const temProblemaCanal = estado.aps[0].canal === estado.aps[1].canal || estado.aps.some(a => a.canal === 3);
    const cards = estado.aps.map(ap => {
      const pillNivel = ap.canal === 3 ? 'perigo' : (temProblemaCanal || (estado.aps[0].potencia === 'alta' && estado.aps[1].potencia === 'alta')) ? 'aviso' : '';
      const pillTxt = ap.canal === 3 ? 'Canal sobreposto' : temProblemaCanal ? 'Mesmo canal' : (estado.aps[0].potencia === 'alta' && estado.aps[1].potencia === 'alta') ? 'Potência alta' : 'Online · OK';
      return `<article class="ctrl-card">
        <div class="ctrl-card-topo">
          <div>
            <h3>${esc(ap.nome)}</h3>
            <p class="ctrl-card-sub">${esc(ap.local)}</p>
          </div>
          <span class="ctrl-pill ${pillNivel}">${pillTxt}</span>
        </div>
        <div class="ctrl-campos">
          <label>Canal 2,4 GHz
            <select data-ap-canal="${ap.id}">
              <option value="1"${ap.canal === 1 ? ' selected' : ''}>Canal 1 (limpo)</option>
              <option value="3"${ap.canal === 3 ? ' selected' : ''}>Canal 3 (sobrepõe 1 e 6)</option>
              <option value="6"${ap.canal === 6 ? ' selected' : ''}>Canal 6 (limpo)</option>
              <option value="11"${ap.canal === 11 ? ' selected' : ''}>Canal 11 (limpo)</option>
            </select>
          </label>
          <label>Potência do rádio
            <select data-ap-pot="${ap.id}">
              <option value="baixa"${ap.potencia === 'baixa' ? ' selected' : ''}>Baixa</option>
              <option value="media"${ap.potencia === 'media' ? ' selected' : ''}>Média</option>
              <option value="alta"${ap.potencia === 'alta' ? ' selected' : ''}>Alta</option>
            </select>
          </label>
        </div>
        <div class="ctrl-ap-meta">
          <span>Uplink: ${esc(ap.porta)}</span>
          <span>5 GHz: automático</span>
        </div>
      </article>`;
    }).join('');

    return `<p class="ctrl-intro">Ajuste o canal de 2,4 GHz e a potência de cada AP adotado. Repare nos avisos de interferência e roaming logo abaixo.</p>
      <div class="ctrl-aps">${cards}</div>
      ${renderAvisos(avisos)}`;
  }

  function renderPainelSSIDs() {
    const avisos = diagnosticarSSIDs(estado.ssids);
    const opVlan = sel => Object.entries(VLANS).map(([v, info]) =>
      `<option value="${v}"${+v === sel ? ' selected' : ''}>VLAN ${v} · ${esc(info.nome)}</option>`
    ).join('');

    const cards = estado.ssids.map(s => {
      const vCor = (VLANS[s.vlan] || { cor: '#5753c9' }).cor;
      return `<article class="ctrl-ssid${s.ativo ? '' : ' inativo'}">
        <div class="ctrl-ssid-head">
          <label class="ctrl-toggle">
            <input type="checkbox" data-ssid-ativo="${s.id}"${s.ativo ? ' checked' : ''}>
            <span>${esc(s.nome || 'Sem nome')}</span>
          </label>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <span class="ctrl-vlan-chip" style="--c:${vCor}">VLAN ${s.vlan}</span>
            ${s.padrao ? '' : `<button type="button" class="ctrl-reset" data-ssid-rem="${s.id}">Remover</button>`}
          </div>
        </div>
        <div class="ctrl-ssid-grid">
          <label>Nome da rede (SSID)
            <input type="text" data-ssid-nome="${s.id}" value="${esc(s.nome)}" maxlength="24">
          </label>
          <label>VLAN no switch
            <select data-ssid-vlan="${s.id}">${opVlan(s.vlan)}</select>
          </label>
          <label>Banda de rádio
            <select data-ssid-banda="${s.id}">
              <option value="dual"${s.banda === 'dual' ? ' selected' : ''}>2,4 + 5 GHz</option>
              <option value="24"${s.banda === '24' ? ' selected' : ''}>Só 2,4 GHz</option>
            </select>
          </label>
          <label>Senha (WPA2/WPA3)
            <input type="text" data-ssid-senha="${s.id}" value="${esc(s.senha)}" maxlength="28">
          </label>
        </div>
        <div class="ctrl-ssid-rod">
          <label class="ctrl-check">
            <input type="checkbox" data-ssid-isolar="${s.id}"${s.isolar ? ' checked' : ''}>
            Isolar clientes (só internet, sem acesso interno)
          </label>
          <span class="ctrl-card-sub">Aplicada automaticamente em todos os APs adotados</span>
        </div>
      </article>`;
    }).join('');

    return `<div class="ctrl-ssids-topo">
        <p class="ctrl-intro">O que você mudar aqui vai de uma vez para o AP-Recepcao e para o AP-Escritorio.</p>
        ${estado.ssids.length < 5 ? '<button type="button" class="ctrl-reset" data-ssid-novo>+ Nova rede Wi-Fi</button>' : ''}
      </div>
      <div class="ctrl-ssids">${cards}</div>
      <div data-ssid-avisos>${renderAvisos(avisos)}</div>`;
  }

  function renderTestador() {
    const res = simularConexao(estado);
    const opAparelho = APARELHOS.map(a =>
      `<option value="${a.id}"${a.id === estado.teste.aparelho ? ' selected' : ''}>${esc(a.nome)} (${esc(a.local)})</option>`
    ).join('');
    const opSsid = estado.ssids.map(s =>
      `<option value="${s.id}"${s.id === estado.teste.ssidId ? ' selected' : ''}>${esc(s.nome || 'Sem nome')} · VLAN ${s.vlan}${s.ativo ? '' : ' (desativada)'}</option>`
    ).join('');

    return `<div class="ctrl-teste">
      <div class="ctrl-teste-topo">
        <h3>Testador prático: simule uma conexão agora</h3>
        <span>Servidor interno: 192.168.10.5</span>
      </div>
      <div class="ctrl-teste-ctl">
        <label>Escolha um aparelho
          <select data-teste-aparelho>${opAparelho}</select>
        </label>
        <label>Conectar na rede Wi-Fi (SSID)
          <select data-teste-ssid>${opSsid}</select>
        </label>
      </div>
      <dl class="ctrl-res-grade" aria-live="polite">
        <div class="ctrl-res-item ${res.apNivel}"><dt>AP que atendeu</dt><dd>${esc(res.apTexto)}<small>${esc(res.apSub)}</small></dd></div>
        <div class="ctrl-res-item ${res.vlanNivel}"><dt>VLAN e endereço</dt><dd>${esc(res.vlanTexto)}<small>${esc(res.vlanSub)}</small></dd></div>
        <div class="ctrl-res-item ${res.srvNivel}"><dt>Servidor interno</dt><dd>${esc(res.srvTexto)}<small>${esc(res.srvSub)}</small></dd></div>
        <div class="ctrl-res-item ${res.netNivel}"><dt>Internet</dt><dd>${esc(res.netTexto)}<small>${esc(res.netSub)}</small></dd></div>
      </dl>
      <p class="ctrl-explica" aria-live="polite">${esc(res.explica)}</p>
    </div>`;
  }

  function desenhar(focoSel = null) {
    const ativos = estado.ssids.filter(s => s.ativo).length;
    host.innerHTML = `<div class="ctrl-jan">
      <div class="ctrl-bar">
        <div class="ctrl-bar-tit"><span class="ctrl-led" aria-hidden="true"></span><span>Controladora Wi-Fi · Escritório Central</span></div>
        <span class="ctrl-bar-meta">${estado.aps.length} APs adotados · ${ativos} ${ativos === 1 ? 'rede ativa' : 'redes ativas'}</span>
      </div>
      <div class="ctrl-abas" role="tablist" aria-label="Painéis da controladora">
        <div class="ctrl-abas-grupo">
          <button type="button" class="ctrl-aba" role="tab" data-ctrl-aba="aps" aria-selected="${estado.aba === 'aps'}">Access Points adotados (${estado.aps.length})</button>
          <button type="button" class="ctrl-aba" role="tab" data-ctrl-aba="ssids" aria-selected="${estado.aba === 'ssids'}">Redes Wi-Fi / SSIDs (${estado.ssids.length})</button>
        </div>
        <button type="button" class="ctrl-reset" data-ctrl-reset>Restaurar cenário inicial</button>
      </div>
      <div class="ctrl-painel">
        ${estado.aba === 'aps' ? renderPainelAPs() : renderPainelSSIDs()}
      </div>
      <div data-ctrl-teste-wrap>${renderTestador()}</div>
    </div>`;

    if (focoSel) host.querySelector(focoSel)?.focus();
  }

  function atualizarParcialTexto() {
    const av = host.querySelector('[data-ssid-avisos]');
    if (av) av.innerHTML = renderAvisos(diagnosticarSSIDs(estado.ssids));
    const tw = host.querySelector('[data-ctrl-teste-wrap]');
    if (tw) tw.innerHTML = renderTestador();
  }

  host.addEventListener('click', e => {
    const abaBtn = e.target.closest('[data-ctrl-aba]');
    if (abaBtn) {
      estado.aba = abaBtn.dataset.ctrlAba;
      desenhar(`[data-ctrl-aba="${estado.aba}"]`);
      return;
    }
    if (e.target.closest('[data-ctrl-reset]')) {
      const abaAtual = estado.aba;
      estado = estadoInicial();
      estado.aba = abaAtual;
      desenhar('[data-ctrl-reset]');
      return;
    }
    if (e.target.closest('[data-ssid-novo]')) {
      const id = 's' + estado.proxId++;
      estado.ssids.push({ id, nome: 'Diretoria', ativo: true, vlan: 20, senha: 'Equipe@2026', banda: 'dual', isolar: false, padrao: false });
      desenhar(`[data-ssid-nome="${id}"]`);
      return;
    }
    const remBtn = e.target.closest('[data-ssid-rem]');
    if (remBtn) {
      const id = remBtn.dataset.ssidRem;
      estado.ssids = estado.ssids.filter(s => s.id !== id);
      if (estado.teste.ssidId === id && estado.ssids[0]) estado.teste.ssidId = estado.ssids[0].id;
      desenhar();
    }
  });

  host.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.apCanal) {
      const ap = estado.aps.find(a => a.id === t.dataset.apCanal);
      if (ap) ap.canal = +t.value;
      desenhar(`[data-ap-canal="${t.dataset.apCanal}"]`);
    } else if (t.dataset.apPot) {
      const ap = estado.aps.find(a => a.id === t.dataset.apPot);
      if (ap) ap.potencia = t.value;
      desenhar(`[data-ap-pot="${t.dataset.apPot}"]`);
    } else if (t.dataset.ssidAtivo) {
      const s = estado.ssids.find(x => x.id === t.dataset.ssidAtivo);
      if (s) s.ativo = t.checked;
      desenhar(`[data-ssid-ativo="${t.dataset.ssidAtivo}"]`);
    } else if (t.dataset.ssidVlan) {
      const s = estado.ssids.find(x => x.id === t.dataset.ssidVlan);
      if (s) s.vlan = +t.value;
      desenhar(`[data-ssid-vlan="${t.dataset.ssidVlan}"]`);
    } else if (t.dataset.ssidBanda) {
      const s = estado.ssids.find(x => x.id === t.dataset.ssidBanda);
      if (s) s.banda = t.value;
      desenhar(`[data-ssid-banda="${t.dataset.ssidBanda}"]`);
    } else if (t.dataset.ssidIsolar) {
      const s = estado.ssids.find(x => x.id === t.dataset.ssidIsolar);
      if (s) s.isolar = t.checked;
      desenhar(`[data-ssid-isolar="${t.dataset.ssidIsolar}"]`);
    } else if (t.hasAttribute('data-teste-aparelho')) {
      estado.teste.aparelho = t.value;
      desenhar('[data-teste-aparelho]');
    } else if (t.hasAttribute('data-teste-ssid')) {
      estado.teste.ssidId = t.value;
      desenhar('[data-teste-ssid]');
    }
  });

  host.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.ssidNome) {
      const s = estado.ssids.find(x => x.id === t.dataset.ssidNome);
      if (s) {
        s.nome = t.value;
        const labelSpan = t.closest('.ctrl-ssid')?.querySelector('.ctrl-toggle span');
        if (labelSpan) labelSpan.textContent = s.nome || 'Sem nome';
        atualizarParcialTexto();
      }
    } else if (t.dataset.ssidSenha) {
      const s = estado.ssids.find(x => x.id === t.dataset.ssidSenha);
      if (s) {
        s.senha = t.value;
        atualizarParcialTexto();
      }
    }
  });

  desenhar();
}
