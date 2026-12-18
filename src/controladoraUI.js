// Simulador de controladora de access points, com a cara das controladoras reais (Omada, UniFi): menu lateral, tabelas e gaveta de configuração.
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

  const MENU = [['painel', 'Painel', '▦'], ['dispositivos', 'Dispositivos', '▣'], ['clientes', 'Clientes', '◉'], ['wifi', 'Redes Wi-Fi', '≋'], ['alertas', 'Alertas', '⚠']];
  const INFO_AP = { ap1: { ip: '192.168.10.21', mac: '50:91:E3:2A:17:C4' }, ap2: { ip: '192.168.10.22', mac: '50:91:E3:2A:18:0B' } };
  const REDE_PADRAO = { notebook: 's1', visitante: 's2', camera: 's3' };

  let estado, vista, gaveta, provisionando;
  function reiniciar() {
    estado = estadoInicial();
    estado.clientes = { ...REDE_PADRAO };
    vista = 'painel'; gaveta = null; provisionando = new Set();
  }
  reiniciar();

  const rede = id => estado.ssids.find(s => s.id === id);
  // cada cliente "conecta" na rede escolhida para ele, usando a mesma simulação do testador
  const conexao = cli => {
    if (!rede(estado.clientes[cli])) estado.clientes[cli] = estado.ssids[0]?.id;
    return simularConexao({ ...estado, teste: { aparelho: cli, ssidId: estado.clientes[cli] } });
  };
  const alertas = () => [...diagnosticarAPs(estado.aps), ...diagnosticarSSIDs(estado.ssids)].filter(a => a.nivel !== 'ok');
  const sinal = res => (!res.conectado ? null : res.apNivel === 'perigo' ? -78 : res.apNivel === 'aviso' ? -64 : -52);
  const barras = dbm => dbm === null ? '<span class="om-fraco">sem sinal</span>'
    : `<span class="om-sinal n${dbm > -60 ? 4 : dbm > -70 ? 3 : 2}" aria-hidden="true"><i></i><i></i><i></i><i></i></span> ${dbm} dBm`;
  const pilha = (n, txt) => `<span class="om-st ${n}"><i></i>${txt}</span>`;
  const faixa = lista => lista.map(a => `<div class="om-faixa ${a.nivel}"><b>${esc(a.titulo)}</b> ${esc(a.texto)}</div>`).join('');

  function vPainel() {
    const al = alertas();
    const ativos = estado.ssids.filter(s => s.ativo).length;
    const canais = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(c => {
      const aqui = estado.aps.filter(a => a.canal === c);
      return `<div class="om-canal${[1, 6, 11].includes(c) ? ' limpo' : ''}"><div class="om-canal-aps">${aqui.map(a => `<span class="${estado.aps.filter(b => Math.abs(b.canal - a.canal) < 5).length > 1 ? 'choque' : ''}">${esc(a.nome)}</span>`).join('')}</div><b>${c}</b></div>`;
    }).join('');
    return `<div class="om-kpis">
        <div class="om-kpi"><span>Access points</span><b>${estado.aps.length}</b><small>${pilha('ok', estado.aps.length + ' conectados')}</small></div>
        <div class="om-kpi"><span>Clientes Wi-Fi</span><b>${APARELHOS.filter(a => conexao(a.id).conectado).length}</b><small>de ${APARELHOS.length} aparelhos</small></div>
        <div class="om-kpi"><span>Redes Wi-Fi</span><b>${ativos}</b><small>ativas de ${estado.ssids.length}</small></div>
        <div class="om-kpi"><span>Alertas</span><b class="${al.length ? 'ruim' : ''}">${al.length}</b><small>${al.length ? '<button type="button" class="om-link" data-om-ir="alertas">ver alertas</button>' : 'tudo certo'}</small></div>
      </div>
      <div class="om-cartao"><h4>Canais 2,4 GHz em uso</h4><p class="om-ajuda">Só os canais 1, 6 e 11 não se sobrepõem. APs vizinhos a menos de 5 canais de distância se atrapalham.</p><div class="om-canais">${canais}</div></div>
      <div class="om-cartao"><h4>Alertas recentes</h4>${al.length ? faixa(al.slice(0, 3)) : faixa(diagnosticarAPs(estado.aps))}</div>`;
  }

  function vDispositivos() {
    const nCli = id => APARELHOS.filter(a => conexao(a.id).apTexto === estado.aps.find(x => x.id === id).nome).length;
    const linhas = estado.aps.map(ap => `<tr>
        <td>${provisionando.has(ap.id) ? pilha('prov', 'Provisionando') : pilha('ok', 'Conectado')}</td>
        <td><button type="button" class="om-link" data-om-ap="${ap.id}">${esc(ap.nome)}</button><small>${esc(ap.local)}</small></td>
        <td>${INFO_AP[ap.id].ip}</td><td>AP de teto Wi-Fi 6</td>
        <td>${ap.canal} / 36 (auto)</td><td>${POT_LABEL[ap.potencia]}</td><td>${nCli(ap.id)}</td>
        <td><button type="button" class="om-bt sec" data-om-ap="${ap.id}" aria-label="Configurar ${esc(ap.nome)}">⚙ Configurar</button></td></tr>`).join('');
    const al = diagnosticarAPs(estado.aps).filter(a => a.nivel !== 'ok');
    return `${faixa(al)}<div class="om-cartao om-tab-wrap"><table class="om-tab"><thead><tr><th>Status</th><th>Nome do dispositivo</th><th>Endereço IP</th><th>Modelo</th><th>Canal 2,4 / 5 GHz</th><th>Potência</th><th>Clientes</th><th>Ações</th></tr></thead><tbody>${linhas}</tbody></table></div>`;
  }

  function vClientes() {
    const linhas = APARELHOS.map(a => {
      const res = conexao(a.id), s = rede(estado.clientes[a.id]);
      return `<tr>
        <td><button type="button" class="om-link" data-om-cli="${a.id}">${esc(a.nome)}</button><small>${esc(a.local)}</small></td>
        <td>${res.conectado ? esc(res.vlanSub.replace('IP ', '')) : '—'}</td>
        <td>${esc(s ? s.nome : '—')}</td><td>${esc(res.apTexto)}</td>
        <td>${barras(sinal(res))}</td><td>${res.conectado ? `VLAN ${s.vlan}` : '—'}</td></tr>`;
    }).join('');
    return `<p class="om-ajuda">Clique num cliente para ver o caminho dele até o servidor e a internet, ou para simular a conexão em outra rede.</p>
      <div class="om-cartao om-tab-wrap"><table class="om-tab"><thead><tr><th>Nome</th><th>Endereço IP</th><th>Rede (SSID)</th><th>AP conectado</th><th>Sinal</th><th>VLAN</th></tr></thead><tbody>${linhas}</tbody></table></div>`;
  }

  function vWifi() {
    const linhas = estado.ssids.map(s => `<tr class="${s.ativo ? '' : 'off'}">
        <td><b>${esc(s.nome || 'Sem nome')}</b></td><td>${s.banda === 'dual' ? '2,4 GHz e 5 GHz' : '2,4 GHz'}</td><td>WPA2/WPA3-Personal</td>
        <td>VLAN ${s.vlan}</td><td>${s.isolar ? 'Sim' : 'Não'}</td>
        <td><label class="om-chave"><input type="checkbox" data-om-ssid-ativo="${s.id}"${s.ativo ? ' checked' : ''} aria-label="Rede ${esc(s.nome)} ativa"><span></span></label></td>
        <td class="om-acoes"><button type="button" class="om-bt sec" data-om-ssid="${s.id}" aria-label="Editar ${esc(s.nome)}">✎ Editar</button>${s.padrao ? '' : `<button type="button" class="om-bt sec perigo" data-om-ssid-excluir="${s.id}" aria-label="Excluir ${esc(s.nome)}">Excluir</button>`}</td></tr>`).join('');
    const al = diagnosticarSSIDs(estado.ssids).filter(a => a.nivel !== 'ok');
    return `${faixa(al)}<div class="om-barra-acoes"><span class="om-ajuda">O que você salvar aqui vai para todos os APs do site.</span>${estado.ssids.length < 5 ? '<button type="button" class="om-bt" data-om-ssid="novo">+ Criar rede Wi-Fi</button>' : ''}</div>
      <div class="om-cartao om-tab-wrap"><table class="om-tab"><thead><tr><th>Nome da rede (SSID)</th><th>Banda</th><th>Segurança</th><th>VLAN</th><th>Rede de convidados</th><th>Status</th><th>Ações</th></tr></thead><tbody>${linhas}</tbody></table></div>`;
  }

  function vAlertas() {
    const al = alertas();
    return `<div class="om-cartao">${al.length ? al.map(a => `<div class="om-log ${a.nivel}"><span>${a.nivel === 'perigo' ? 'Crítico' : 'Aviso'}</span><div><b>${esc(a.titulo)}</b> ${esc(a.texto)}</div><small>agora</small></div>`).join('')
      : '<p class="om-vazio">Nenhum alerta. Rádios ajustados e redes bem separadas.</p>'}</div>`;
  }

  function gAp(ap) {
    const op = (v, l, atual) => `<option value="${v}"${String(atual) === String(v) ? ' selected' : ''}>${l}</option>`;
    return `<h4>${esc(ap.nome)}</h4><p class="om-ajuda">${pilha('ok', 'Conectado')} · ${INFO_AP[ap.id].ip} · ${INFO_AP[ap.id].mac}<br>Uplink: ${esc(ap.porta)}</p>
      <form data-om-form="ap" data-id="${ap.id}">
        <fieldset><legend>Rádio 2,4 GHz</legend>
          <label>Canal<select name="canal">${op(1, '1', ap.canal)}${op(3, '3', ap.canal)}${op(6, '6', ap.canal)}${op(11, '11', ap.canal)}</select></label>
          <label>Largura do canal<select disabled><option>20 MHz</option></select></label>
          <label>Potência de transmissão<select name="potencia">${op('baixa', 'Baixa', ap.potencia)}${op('media', 'Média', ap.potencia)}${op('alta', 'Alta', ap.potencia)}</select></label>
        </fieldset>
        <fieldset><legend>Rádio 5 GHz</legend><label>Canal<select disabled><option>Automático</option></select></label></fieldset>
        <div class="om-gaveta-rod"><button type="button" class="om-bt sec" data-om-fechar>Cancelar</button><button type="submit" class="om-bt">Aplicar</button></div>
      </form>`;
  }

  function gSsid(s) {
    const novo = !s;
    s = s || { nome: '', banda: 'dual', senha: '', isolar: false, vlan: 20 };
    const vl = Object.entries(VLANS).map(([v, i]) => `<option value="${v}"${+v === s.vlan ? ' selected' : ''}>VLAN ${v} · ${esc(i.nome)}</option>`).join('');
    return `<h4>${novo ? 'Criar rede Wi-Fi' : 'Editar ' + esc(s.nome)}</h4>
      <form data-om-form="ssid" data-id="${novo ? 'novo' : s.id}">
        <label>Nome da rede (SSID)<input name="nome" maxlength="24" value="${esc(s.nome)}" required></label>
        <fieldset><legend>Banda</legend>
          <label class="om-check"><input type="checkbox" checked disabled> 2,4 GHz</label>
          <label class="om-check"><input type="checkbox" name="b5"${s.banda === 'dual' ? ' checked' : ''}> 5 GHz</label>
        </fieldset>
        <label>Segurança<select disabled><option>WPA2/WPA3-Personal</option></select></label>
        <label>Senha<input name="senha" maxlength="28" value="${esc(s.senha)}" autocomplete="off"></label>
        <label class="om-check"><input type="checkbox" name="isolar"${s.isolar ? ' checked' : ''}> Rede de convidados (isola os clientes da rede interna)</label>
        <label>VLAN<select name="vlan">${vl}</select></label>
        <p class="om-erro" role="alert" hidden></p>
        <div class="om-gaveta-rod"><button type="button" class="om-bt sec" data-om-fechar>Cancelar</button><button type="submit" class="om-bt">${novo ? 'Criar' : 'Aplicar'}</button></div>
      </form>`;
  }

  function gCliente(id) {
    const a = APARELHOS.find(x => x.id === id), res = conexao(id);
    const op = estado.ssids.map(s => `<option value="${s.id}"${s.id === estado.clientes[id] ? ' selected' : ''}>${esc(s.nome || 'Sem nome')} · VLAN ${s.vlan}${s.ativo ? '' : ' (desativada)'}</option>`).join('');
    const passo = (n, tit, txt, sub) => `<li class="${n}"><span>${tit}</span><b>${esc(txt)}</b><small>${esc(sub)}</small></li>`;
    return `<h4>${esc(a.nome)}</h4><p class="om-ajuda">${esc(a.local)} · rádio ${a.bandas.includes('5') ? '2,4 e 5 GHz' : 'só 2,4 GHz'}</p>
      <label>Simular conexão na rede<select data-om-cli-rede="${id}">${op}</select></label>
      <ol class="om-caminho">${passo(res.apNivel, 'AP que atendeu', res.apTexto, res.apSub)}${passo(res.vlanNivel, 'VLAN e endereço', res.vlanTexto, res.vlanSub)}${passo(res.srvNivel, 'Servidor interno', res.srvTexto, res.srvSub)}${passo(res.netNivel, 'Internet', res.netTexto, res.netSub)}</ol>
      <p class="om-explica" aria-live="polite">${esc(res.explica)}</p>
      <div class="om-gaveta-rod"><button type="button" class="om-bt sec" data-om-fechar>Fechar</button></div>`;
  }

  const TITULOS = { painel: 'Painel', dispositivos: 'Dispositivos', clientes: 'Clientes', wifi: 'Redes Wi-Fi', alertas: 'Alertas' };
  const VISTAS = { painel: vPainel, dispositivos: vDispositivos, clientes: vClientes, wifi: vWifi, alertas: vAlertas };

  function desenhar(foco = null) {
    const nAl = alertas().length;
    let g = '';
    if (gaveta?.tipo === 'ap') g = gAp(estado.aps.find(a => a.id === gaveta.id));
    else if (gaveta?.tipo === 'ssid') g = gSsid(gaveta.id === 'novo' ? null : rede(gaveta.id));
    else if (gaveta?.tipo === 'cli') g = gCliente(gaveta.id);
    host.innerHTML = `<div class="om">
      <header class="om-topo"><span class="om-marca"><i aria-hidden="true"></i>Controladora</span><span class="om-site">Site: Escritório Central</span>
        <span class="om-topo-dir"><button type="button" class="om-sino" data-om-ir="alertas" aria-label="${nAl} alertas">⚠ ${nAl}</button><button type="button" class="om-bt sec escuro" data-om-reset>Restaurar cenário</button><span class="om-user">admin</span></span></header>
      <div class="om-corpo">
        <nav class="om-menu" aria-label="Menu da controladora">${MENU.map(([id, nome, ic]) => `<button type="button" data-om-ir="${id}" aria-current="${vista === id ? 'page' : 'false'}"><span aria-hidden="true">${ic}</span>${nome}${id === 'alertas' && nAl ? `<em>${nAl}</em>` : ''}</button>`).join('')}</nav>
        <main class="om-main"><div class="om-cab"><h3>${TITULOS[vista]}</h3><span>Escritório Central › ${TITULOS[vista]}</span></div>${VISTAS[vista]()}</main>
        ${gaveta ? `<aside class="om-gaveta" aria-label="Configuração">${g}</aside>` : ''}
      </div></div>`;
    if (foco) host.querySelector(foco)?.focus();
  }

  host.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.omIr) { vista = d.omIr; gaveta = null; desenhar(`[data-om-ir="${vista}"]`); }
    else if (d.omAp) { gaveta = { tipo: 'ap', id: d.omAp }; desenhar('.om-gaveta select'); }
    else if (d.omCli) { gaveta = { tipo: 'cli', id: d.omCli }; desenhar('.om-gaveta select'); }
    else if (d.omSsid) { gaveta = { tipo: 'ssid', id: d.omSsid }; desenhar('.om-gaveta input'); }
    else if (d.omSsidExcluir) { estado.ssids = estado.ssids.filter(s => s.id !== d.omSsidExcluir); gaveta = null; desenhar(); }
    else if ('omFechar' in d) { gaveta = null; desenhar(); }
    else if ('omReset' in d) { reiniciar(); desenhar('[data-om-reset]'); }
  });

  host.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.omSsidAtivo) { const s = rede(t.dataset.omSsidAtivo); if (s) s.ativo = t.checked; desenhar(`[data-om-ssid-ativo="${s.id}"]`); }
    else if (t.dataset.omCliRede) { estado.clientes[t.dataset.omCliRede] = t.value; desenhar('[data-om-cli-rede]'); }
  });

  host.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target, v = Object.fromEntries(new FormData(f));
    if (f.dataset.omForm === 'ap') {
      const ap = estado.aps.find(a => a.id === f.dataset.id);
      ap.canal = +v.canal; ap.potencia = v.potencia;
      // como numa controladora de verdade, o AP passa alguns segundos "provisionando" a configuração nova
      provisionando.add(ap.id); gaveta = null; desenhar();
      setTimeout(() => { provisionando.delete(ap.id); if (host.isConnected) desenhar(); }, 1500);
      return;
    }
    const nome = String(v.nome || '').trim(), senha = String(v.senha || '');
    const erro = !nome ? 'Dê um nome para a rede.'
      : senha.length < 8 ? 'A senha precisa ter pelo menos 8 caracteres (exigência do WPA2/WPA3).'
      : estado.ssids.some(s => s.nome.toLowerCase() === nome.toLowerCase() && s.id !== f.dataset.id) ? 'Já existe uma rede com esse nome.' : '';
    // mostra o erro no próprio formulário, sem redesenhar, para não apagar o que a pessoa digitou
    if (erro) { const p = f.querySelector('.om-erro'); p.textContent = erro; p.hidden = false; f.elements[erro.includes('senha') ? 'senha' : 'nome'].focus(); return; }
    const dados = { nome, senha, banda: v.b5 ? 'dual' : '24', isolar: !!v.isolar, vlan: +v.vlan };
    if (f.dataset.id === 'novo') estado.ssids.push({ id: 's' + estado.proxId++, ativo: true, padrao: false, ...dados });
    else Object.assign(rede(f.dataset.id), dados);
    gaveta = null; desenhar();
  });

  desenhar();
}
