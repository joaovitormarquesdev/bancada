// Simuladores interativos das aulas de protocolos da trilha de redes:
// 1. Inspetor do Modelo OSI (infra-osi-tcp)
// 2. Comparador TCP vs UDP e Testador de Portas (infra-tcp-udp)
// 3. Simulador de Consulta DNS e Registros (infra-dns)
import './redeSims.css';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// =========================================================================
// 1. INSPETOR INTERATIVO DO MODELO OSI
// =========================================================================
const CAMADAS_OSI = [
  {
    n: 7,
    nome: 'Aplicação',
    pdu: 'Dados',
    exemplo: 'GET /pedidos HTTP/2 · Host: sistema.empresa.local',
    papel: 'O navegador ou app monta o pedido e conversa usando HTTP/HTTPS, DNS ou SSH.',
    teste: 'Abrir no navegador, testar com curl ou nslookup sistema.empresa.local',
  },
  {
    n: 6,
    nome: 'Apresentação',
    pdu: 'Dados (TLS)',
    exemplo: 'TLS 1.3 · Certificado válido · UTF-8 / JSON',
    papel: 'Criptografa o tráfego (cadeado HTTPS) e garante o formato/codificação dos dados.',
    teste: 'Conferir validade do certificado no cadeado do navegador',
  },
  {
    n: 5,
    nome: 'Sessão',
    pdu: 'Dados (Sessão)',
    exemplo: 'Sessão autenticada #84f2 · Keep-Alive ativo',
    papel: 'Abre, mantém e encerra a conversa lógica entre cliente e servidor.',
    teste: 'Verificar timeout de sessão ou queda após tempo ocioso',
  },
  {
    n: 4,
    nome: 'Transporte',
    pdu: 'Segmento',
    exemplo: 'TCP · Origem :51422 -> Destino :443 (SYN / ACK)',
    papel: 'Escolhe TCP (confiável) ou UDP (rápido) e direciona para a porta certa do serviço.',
    teste: 'Test-NetConnection 10.0.10.5 -Port 443 (ou nc -zv 10.0.10.5 443)',
  },
  {
    n: 3,
    nome: 'Rede',
    pdu: 'Pacote',
    exemplo: 'IPv4 · 192.168.0.27 -> 10.0.10.5 · Gateway 192.168.0.1',
    papel: 'Endereçamento lógico (IP) e escolha da rota entre redes diferentes pelo roteador.',
    teste: 'ipconfig + ping 192.168.0.1 + ping 10.0.10.5',
  },
  {
    n: 2,
    nome: 'Enlace',
    pdu: 'Quadro (Frame)',
    exemplo: 'Ethernet · MAC PC -> MAC Gateway · VLAN 10',
    papel: 'Entrega o quadro dentro da mesma rede local usando endereços MAC e VLAN no switch.',
    teste: 'arp -a + conferir porta e VLAN no switch',
  },
  {
    n: 1,
    nome: 'Física',
    pdu: 'Bits (Sinal)',
    exemplo: 'Cabo Cat6 · 1 Gb/s Full Duplex · LED verde aceso',
    papel: 'Transforma os bits em sinal elétrico no cobre, luz na fibra ou rádio no Wi-Fi.',
    teste: 'Olhar LED da placa de rede, testar outro cabo ou tomada',
  },
];

const CENARIOS_OSI = {
  ok: {
    rotulo: 'Tudo funcionando',
    falhaEm: null,
    sintoma: 'O pedido sai da Camada 7 até a Camada 1 (encapsulamento) e chega ao servidor sem bloqueios.',
    detalheFalha: '',
  },
  cabo: {
    rotulo: 'Cabo solto (L1)',
    falhaEm: 1,
    sintoma: 'Ícone de rede com X e "Mídia desconectada" no ipconfig. Sem sinal elétrico, nenhuma camada acima funciona.',
    detalheFalha: 'Travou na Camada 1 (Física): o LED da placa de rede está apagado. Encaixe ou troque o patch cord antes de testar IP ou DNS.',
  },
  gateway: {
    rotulo: 'Sem gateway (L3)',
    falhaEm: 3,
    sintoma: 'Cabo ligado e rede local funcionando, mas o PC não alcança o servidor em outra sub-rede (10.0.10.5).',
    detalheFalha: 'Travou na Camada 3 (Rede): o IP local está válido, mas o Gateway Padrão está em branco. O pacote não sabe por onde sair da sub-rede.',
  },
  porta: {
    rotulo: 'Porta 443 bloqueada (L4)',
    falhaEm: 4,
    sintoma: 'O ping para 10.0.10.5 responde normal, mas o navegador fica carregando até dar "Tempo limite esgotado".',
    detalheFalha: 'Travou na Camada 4 (Transporte): a rota IP funciona, mas o firewall descarta o que chega na porta TCP 443. Se o serviço estivesse parado, a resposta seria "conexão recusada" na hora.',
  },
  dns: {
    rotulo: 'DNS fora do ar (L7)',
    falhaEm: 7,
    sintoma: 'Ping para o IP responde e a porta 443 abre pelo número, mas digitar sistema.empresa.local dá "Host não encontrado".',
    detalheFalha: 'Travou na Camada 7 (Aplicação): o servidor DNS não respondeu à tradução do nome. Teste com nslookup e confira o DNS da placa.',
  },
};

export function montarSimOsi(raiz = document) {
  raiz.querySelectorAll('[data-sim-osi]').forEach(host => {
    if (host.dataset.osiMontado) return;
    host.dataset.osiMontado = '1';

    let cenKey = 'ok';
    let camadaSel = 7;
    let varrendo = false;
    let varreduraAtual = null;
    let timers = [];

    const limparTimers = () => {
      timers.forEach(t => clearTimeout(t));
      timers = [];
      varrendo = false;
      varreduraAtual = null;
    };

    const estadoCamada = n => {
      const f = CENARIOS_OSI[cenKey].falhaEm;
      if (f === null) return 'ok';
      if (n === f) return 'erro';
      if (n < f) return 'ok';
      return 'bloqueada';
    };

    const render = () => {
      const cen = CENARIOS_OSI[cenKey];
      const cam = CAMADAS_OSI.find(c => c.n === camadaSel) || CAMADAS_OSI[0];
      const estSel = estadoCamada(cam.n);

      const cenBtns = Object.entries(CENARIOS_OSI).map(([k, c]) =>
        `<button type="button" class="rs-chip" data-osi-cen="${k}" aria-pressed="${cenKey === k}">${esc(c.rotulo)}</button>`
      ).join('');

      const pilhaHtml = CAMADAS_OSI.map(c => {
        const est = estadoCamada(c.n);
        const ativaVar = varreduraAtual === c.n ? ' varrendo' : '';
        const badge = est === 'ok' ? 'OK' : est === 'erro' ? 'FALHA' : 'SEM RETORNO';
        return `<button type="button" class="osi-camada ${est}${ativaVar}" data-osi-cam="${c.n}" aria-pressed="${camadaSel === c.n}">
          <span class="osi-num">L${c.n}</span>
          <span class="osi-info">
            <strong>${esc(c.nome)}</strong>
            <small>${esc(c.pdu)}</small>
          </span>
          <span class="osi-badge ${est}">${badge}</span>
        </button>`;
      }).join('');

      const notaEstado = estSel === 'erro'
        ? `<div class="rs-alerta erro"><strong>Causa raiz encontrada aqui:</strong> ${esc(cen.detalheFalha)}</div>`
        : estSel === 'bloqueada'
          ? `<div class="rs-alerta aviso"><strong>Camada afetada em cascata:</strong> como a Camada ${cen.falhaEm} falhou abaixo, o pedido nem chega aqui com sucesso. Corrija de baixo para cima.</div>`
          : `<div class="rs-alerta ok"><strong>Camada saudável neste cenário:</strong> o tráfego passa normalmente por esta etapa.</div>`;

      host.innerHTML = `<div class="rs-wrap">
        <div class="rs-topo">
          <div class="rs-topo-tit">
            <span class="rs-badge">Interativo · Modelo OSI</span>
            <h3>Inspetor das 7 camadas e teste de baixo para cima</h3>
          </div>
          <button type="button" class="rs-btn-dest" data-osi-testar${varrendo ? ' disabled' : ''}>${varrendo ? 'Testando L1 → L7...' : 'Testar de baixo para cima'}</button>
        </div>
        <div class="rs-barra-cen">
          <span class="rs-rot">Cenário:</span>
          <div class="rs-chips" role="group" aria-label="Cenários de rede">${cenBtns}</div>
        </div>
        <p class="rs-sintoma">${esc(cen.sintoma)}</p>
        <div class="osi-grid">
          <div class="osi-pilha" role="group" aria-label="Pilha das 7 camadas OSI">${pilhaHtml}</div>
          <div class="osi-detalhe" aria-live="polite">
            <div class="osi-det-cab">
              <span class="osi-det-tag">Camada ${cam.n} · ${esc(cam.pdu)}</span>
              <h4>${esc(cam.nome)}</h4>
            </div>
            <p class="osi-det-papel">${esc(cam.papel)}</p>
            <div class="osi-box">
              <span>Exemplo real neste pedido</span>
              <code>${esc(cam.exemplo)}</code>
            </div>
            <div class="osi-box">
              <span>Como testar esta camada</span>
              <code>${esc(cam.teste)}</code>
            </div>
            ${notaEstado}
          </div>
        </div>
      </div>`;
    };

    host.addEventListener('click', e => {
      const btnCen = e.target.closest('[data-osi-cen]');
      if (btnCen) {
        limparTimers();
        cenKey = btnCen.dataset.osiCen;
        const f = CENARIOS_OSI[cenKey].falhaEm;
        camadaSel = f || 7;
        render();
        return;
      }
      const btnCam = e.target.closest('[data-osi-cam]');
      if (btnCam) {
        limparTimers();
        camadaSel = Number(btnCam.dataset.osiCam);
        render();
        return;
      }
      if (e.target.closest('[data-osi-testar]')) {
        limparTimers();
        varrendo = true;
        const f = CENARIOS_OSI[cenKey].falhaEm;
        const limite = f || 7;
        const passoMs = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 60 : 320;
        for (let l = 1; l <= limite; l++) {
          const t = setTimeout(() => {
            varreduraAtual = l;
            camadaSel = l;
            if (l === limite) varrendo = false;
            render();
          }, (l - 1) * passoMs);
          timers.push(t);
        }
        render();
      }
    });

    render();
  });
}

// =========================================================================
// 2. COMPARADOR TCP vs UDP E TESTADOR DE PORTAS
// =========================================================================
const PERFIS_TRANSPORTE = {
  download: { nome: 'Download / Site HTTPS', recomendado: 'TCP', motivo: 'Se faltar um único pedaço do arquivo ou do HTML, o conteúdo corrompe. O TCP reenvia e garante a ordem.' },
  video: { nome: 'Chamada de vídeo (Teams/Meet)', recomendado: 'UDP', motivo: 'Em tempo real, esperar reenvio de um quadro de áudio/vídeo atrasado só congela a chamada. Melhor seguir adiante com UDP.' },
  api: { nome: 'API REST / Banco de dados', recomendado: 'TCP', motivo: 'Transações e payloads JSON não podem chegar pela metade ou fora de ordem.' },
  jogo: { nome: 'Jogo online (FPS)', recomendado: 'UDP', motivo: 'A posição atual do jogador importa mais do que uma posição perdida há 100 ms. Latência mínima vence.' },
};

const SERVIDORES_PORTA = {
  web: {
    nome: 'servidor-web',
    ip: '192.168.0.10',
    desc: 'Servidor interno de aplicações e intranet',
    portas: {
      22: { estado: 'aberta', servico: 'SSH', proto: 'TCP', nota: 'Administração remota via terminal Linux.' },
      53: { estado: 'fechada', servico: 'DNS', proto: 'UDP/TCP', nota: 'Serviço DNS não roda neste servidor.' },
      80: { estado: 'aberta', servico: 'HTTP', proto: 'TCP', nota: 'Recebe acesso e redireciona para HTTPS (443).' },
      443: { estado: 'aberta', servico: 'HTTPS', proto: 'TCP', nota: 'Aplicação web criptografada respondendo normal.' },
      445: { estado: 'fechada', servico: 'SMB', proto: 'TCP', nota: 'Compartilhamento Windows não ativo neste host.' },
      3389: { estado: 'fechada', servico: 'RDP', proto: 'TCP', nota: 'Servidor Linux: não usa RDP.' },
      5432: { estado: 'bloqueada', servico: 'PostgreSQL', proto: 'TCP', nota: 'Banco roda em outro host (192.168.0.20) e o firewall local bloqueia a 5432.' },
    },
  },
  bd: {
    nome: 'servidor-bd',
    ip: '192.168.0.20',
    desc: 'Servidor interno de banco de dados e arquivos',
    portas: {
      22: { estado: 'aberta', servico: 'SSH', proto: 'TCP', nota: 'Acesso administrativo restrito à rede de TI.' },
      53: { estado: 'fechada', servico: 'DNS', proto: 'UDP/TCP', nota: 'Não é servidor DNS.' },
      80: { estado: 'fechada', servico: 'HTTP', proto: 'TCP', nota: 'Não hospeda sites.' },
      443: { estado: 'fechada', servico: 'HTTPS', proto: 'TCP', nota: 'Não hospeda sites.' },
      445: { estado: 'aberta', servico: 'SMB', proto: 'TCP', nota: 'Pastas compartilhadas ativas apenas na rede interna.' },
      3389: { estado: 'bloqueada', servico: 'RDP', proto: 'TCP', nota: 'Bloqueada pelo firewall do host.' },
      5432: { estado: 'aberta', servico: 'PostgreSQL', proto: 'TCP', nota: 'Banco escutando e aceitando conexões da rede interna.' },
    },
  },
  ext: {
    nome: 'firewall-internet',
    ip: '203.0.113.5',
    desc: 'IP público da empresa voltado para a internet',
    portas: {
      22: { estado: 'bloqueada', servico: 'SSH', proto: 'TCP', nota: 'Bloqueada na internet por segurança (acesso apenas via VPN).' },
      53: { estado: 'aberta', servico: 'DNS', proto: 'UDP/TCP', nota: 'Responde consultas públicas do domínio da empresa.' },
      80: { estado: 'aberta', servico: 'HTTP', proto: 'TCP', nota: 'Redireciona visitantes para a porta 443 (HTTPS).' },
      443: { estado: 'aberta', servico: 'HTTPS', proto: 'TCP', nota: 'Site público da empresa acessível com cadeado TLS.' },
      445: { estado: 'bloqueada', servico: 'SMB', proto: 'TCP', nota: 'Corretamente bloqueada! Nunca exponha SMB (445) na internet.' },
      3389: { estado: 'bloqueada', servico: 'RDP', proto: 'TCP', nota: 'Corretamente bloqueada! RDP (3389) aberto na internet é alvo imediato de ransomware; use VPN.' },
      5432: { estado: 'bloqueada', servico: 'PostgreSQL', proto: 'TCP', nota: 'Corretamente bloqueada! Banco de dados nunca deve ficar exposto direto para a internet.' },
    },
  },
};

export function testarPortaSim(hostKey, porta) {
  const srv = SERVIDORES_PORTA[hostKey];
  if (!srv) return null;
  const info = srv.portas[Number(porta)];
  if (!info) return null;
  return {
    host: srv.nome,
    ip: srv.ip,
    porta: Number(porta),
    aberta: info.estado === 'aberta',
    estado: info.estado,
    servico: info.servico,
    proto: info.proto,
    nota: info.nota,
  };
}

export function montarSimTcpUdp(raiz = document) {
  raiz.querySelectorAll('[data-sim-tcp-udp]').forEach(host => {
    if (host.dataset.tuMontado) return;
    host.dataset.tuMontado = '1';

    let aba = 'comp'; // 'comp' | 'portas'
    let perfilKey = 'download';
    let simularPerda = true;
    let enviado = false;
    let srvKey = 'web';
    let portaSel = 443;

    const render = () => {
      const perfil = PERFIS_TRANSPORTE[perfilKey];
      let corpoHtml = '';

      if (aba === 'comp') {
        const perfBtns = Object.entries(PERFIS_TRANSPORTE).map(([k, p]) =>
          `<button type="button" class="rs-chip" data-tu-perfil="${k}" aria-pressed="${perfilKey === k}">${esc(p.nome)}</button>`
        ).join('');

        const passosTcp = !enviado
          ? `<p class="tu-vazio">Clique em <strong>Enviar 3 pacotes</strong> para ver o handshake e a entrega.</p>`
          : `<ol class="tu-log">
              <li class="hs"><span>Handshake</span> <code>SYN → SYN-ACK → ACK</code> (conexão aberta)</li>
              <li class="ok"><span>Pacote #1</span> Entregue e confirmado (<code>ACK #1</code>)</li>
              ${simularPerda
                ? `<li class="warn"><span>Pacote #2</span> Perdido na rede → TCP detecta falta de ACK e <strong>reenvia #2</strong></li>
                   <li class="ok"><span>Pacote #2</span> Reenviado, entregue e confirmado (<code>ACK #2</code>)</li>`
                : `<li class="ok"><span>Pacote #2</span> Entregue e confirmado (<code>ACK #2</code>)</li>`}
              <li class="ok"><span>Pacote #3</span> Entregue na ordem exata (<code>ACK #3</code>)</li>
            </ol>
            <p class="tu-res ok"><strong>Resultado:</strong> 3/3 pacotes intactos e em ordem${simularPerda ? ' (latência um pouco maior pelo reenvio)' : ''}.</p>`;

        const passosUdp = !enviado
          ? `<p class="tu-vazio">Clique em <strong>Enviar 3 pacotes</strong> para comparar com o TCP.</p>`
          : `<ol class="tu-log">
              <li class="hs"><span>Sem handshake</span> Dispara os datagramas imediatamente</li>
              <li class="ok"><span>Pacote #1</span> Entregue (sem confirmação)</li>
              ${simularPerda
                ? `<li class="err"><span>Pacote #2</span> Perdido na rede → UDP <strong>não volta atrás</strong></li>`
                : `<li class="ok"><span>Pacote #2</span> Entregue (sem confirmação)</li>`}
              <li class="ok"><span>Pacote #3</span> Entregue na hora, latência mínima</li>
            </ol>
            <p class="tu-res ${simularPerda ? 'aviso' : 'ok'}"><strong>Resultado:</strong> ${simularPerda ? '2/3 pacotes chegaram, mas sem travar a transmissão esperando o #2.' : '3/3 pacotes chegaram com velocidade máxima.'}</p>`;

        corpoHtml = `
          <div class="rs-barra-cen">
            <span class="rs-rot">Aplicação:</span>
            <div class="rs-chips" role="group" aria-label="Tipo de aplicação">${perfBtns}</div>
          </div>
          <div class="tu-controles">
            <label class="tu-check">
              <input type="checkbox" data-tu-perda${simularPerda ? ' checked' : ''}>
              <span>Simular perda do pacote #2 no caminho</span>
            </label>
            <button type="button" class="bt peq" data-tu-enviar>Enviar 3 pacotes</button>
          </div>
          <div class="tu-cols">
            <div class="tu-col${perfil.recomendado === 'TCP' ? ' rec' : ''}">
              <div class="tu-col-cab">
                <h4>TCP · Carta registrada</h4>
                ${perfil.recomendado === 'TCP' ? '<span class="tu-rec-pill">Ideal para este caso</span>' : ''}
              </div>
              ${passosTcp}
            </div>
            <div class="tu-col${perfil.recomendado === 'UDP' ? ' rec' : ''}">
              <div class="tu-col-cab">
                <h4>UDP · Rádio ao vivo</h4>
                ${perfil.recomendado === 'UDP' ? '<span class="tu-rec-pill">Ideal para este caso</span>' : ''}
              </div>
              ${passosUdp}
            </div>
          </div>
          <div class="rs-alerta ok"><strong>Por que ${perfil.recomendado} vence em "${esc(perfil.nome)}"?</strong> ${esc(perfil.motivo)}</div>
        `;
      } else {
        const res = testarPortaSim(srvKey, portaSel);
        const srvBtns = Object.entries(SERVIDORES_PORTA).map(([k, s]) =>
          `<button type="button" class="rs-chip" data-tu-srv="${k}" aria-pressed="${srvKey === k}">${esc(s.nome)} (${s.ip})</button>`
        ).join('');
        const portaBtns = [22, 53, 80, 443, 445, 3389, 5432].map(p =>
          `<button type="button" class="rs-chip mono" data-tu-porta="${p}" aria-pressed="${portaSel === p}">:${p}</button>`
        ).join('');

        const psOut = `PS C:\\&gt; Test-NetConnection ${res.ip} -Port ${res.porta}

ComputerName     : ${res.ip}
RemotePort       : ${res.porta}
PingSucceeded    : True
TcpTestSucceeded : ${res.aberta ? 'True' : 'False'}`;

        const ncOut = `$ nc -zv ${res.ip} ${res.porta}
${res.aberta
  ? `Connection to ${res.ip} ${res.porta} port [tcp/${res.servico.toLowerCase()}] succeeded!`
  : `nc: connect to ${res.ip} port ${res.porta} (tcp) failed: ${res.estado === 'bloqueada' ? 'Operation timed out (firewall)' : 'Connection refused (serviço parado)'}`}`;

        corpoHtml = `
          <div class="rs-barra-cen">
            <span class="rs-rot">Servidor:</span>
            <div class="rs-chips" role="group" aria-label="Servidor de destino">${srvBtns}</div>
          </div>
          <div class="rs-barra-cen">
            <span class="rs-rot">Porta:</span>
            <div class="rs-chips" role="group" aria-label="Porta TCP/UDP">${portaBtns}</div>
          </div>
          <div class="tu-port-res">
            <div class="tu-term">
              <div class="tu-term-cab"><span>PowerShell (Windows)</span><span class="tu-badge-st ${res.aberta ? 'ok' : 'erro'}">${res.aberta ? 'ABERTA' : res.estado === 'bloqueada' ? 'BLOQUEADA (FIREWALL)' : 'FECHADA (SEM SERVIÇO)'}</span></div>
              <pre><code>${psOut}</code></pre>
            </div>
            <div class="tu-term">
              <div class="tu-term-cab"><span>Linux / macOS (netcat)</span><span>${esc(res.servico)} · ${esc(res.proto)}</span></div>
              <pre><code>${ncOut}</code></pre>
            </div>
          </div>
          <div class="rs-alerta ${res.aberta ? 'ok' : 'aviso'}"><strong>Diagnóstico da Camada 4 (${esc(res.host)}:${res.porta} · ${esc(res.servico)}):</strong> ${esc(res.nota)}</div>
        `;
      }

      host.innerHTML = `<div class="rs-wrap">
        <div class="rs-topo">
          <div class="rs-topo-tit">
            <span class="rs-badge">Interativo · Camada 4</span>
            <h3>TCP vs UDP e Testador de Portas</h3>
          </div>
          <div class="rs-seg" role="group" aria-label="Modo do simulador">
            <button type="button" data-tu-aba="comp" aria-pressed="${aba === 'comp'}">TCP vs UDP</button>
            <button type="button" data-tu-aba="portas" aria-pressed="${aba === 'portas'}">Testar Portas</button>
          </div>
        </div>
        <div class="rs-corpo">${corpoHtml}</div>
      </div>`;
    };

    host.addEventListener('click', e => {
      const bAba = e.target.closest('[data-tu-aba]');
      if (bAba) { aba = bAba.dataset.tuAba; render(); return; }
      const bPerf = e.target.closest('[data-tu-perfil]');
      if (bPerf) { perfilKey = bPerf.dataset.tuPerfil; enviado = true; render(); return; }
      if (e.target.closest('[data-tu-enviar]')) { enviado = true; render(); return; }
      const bSrv = e.target.closest('[data-tu-srv]');
      if (bSrv) { srvKey = bSrv.dataset.tuSrv; render(); return; }
      const bPorta = e.target.closest('[data-tu-porta]');
      if (bPorta) { portaSel = Number(bPorta.dataset.tuPorta); render(); }
    });

    host.addEventListener('change', e => {
      if (e.target.matches('[data-tu-perda]')) {
        simularPerda = e.target.checked;
        if (enviado) render();
      }
    });

    render();
  });
}

// =========================================================================
// 3. SIMULADOR DE CONSULTA DNS E REGISTROS
// =========================================================================
const ZONAS_DNS = {
  'site.empresa.com.br': {
    tipo: 'externo',
    recursivo: '1.1.1.1 (Cloudflare)',
    autoritativo: 'ns1.empresa.com.br',
    ttl: 300,
    cacheAntigo: '198.51.100.40',
    registros: {
      A: { valor: '203.0.113.10', desc: 'Aponta o domínio principal para o endereço IPv4 do servidor web.' },
      AAAA: { valor: '2804:14d:5c60::10', desc: 'Aponta o domínio principal para o endereço IPv6 público.' },
      CNAME: { valor: 'www.site.empresa.com.br -> site.empresa.com.br', desc: 'Cria o apelido www apontando para o nome principal.' },
      MX: { valor: '10 aspmx.l.google.com', desc: 'Define qual servidor recebe os e-mails deste domínio.' },
      TXT: { valor: 'v=spf1 include:_spf.google.com ~all', desc: 'Regra SPF que autoriza o Google a enviar e-mails em nome do domínio.' },
    },
  },
  'intranet.empresa.local': {
    tipo: 'interno',
    recursivo: '192.168.0.10 (DNS Interno / AD)',
    autoritativo: 'dc01.empresa.local',
    ttl: 600,
    cacheAntigo: '192.168.0.14',
    registros: {
      A: { valor: '192.168.0.15', desc: 'Resolve o nome interno direto para o IP privado do servidor da intranet.' },
      AAAA: { valor: '(sem registro AAAA)', desc: 'A rede interna usa apenas IPv4 neste servidor.' },
      CNAME: { valor: 'rh.empresa.local -> intranet.empresa.local', desc: 'Apelido amigável para o portal do RH.' },
      MX: { valor: '(sem registro MX interno)', desc: 'E-mails corporativos são resolvidos no domínio público.' },
      TXT: { valor: 'ambiente=producao-interno', desc: 'Texto auxiliar de inventário interno.' },
    },
  },
  'sistema-fora.test': {
    tipo: 'erro',
    recursivo: '192.168.0.10 (DNS Interno)',
    autoritativo: 'NXDOMAIN (não existe)',
    ttl: 0,
    cacheAntigo: null,
    registros: {
      A: { valor: 'NXDOMAIN', desc: 'O nome não existe em nenhum servidor DNS (erro de digitação ou registro apagado).' },
      AAAA: { valor: 'NXDOMAIN', desc: 'Domínio inexistente.' },
      CNAME: { valor: 'NXDOMAIN', desc: 'Domínio inexistente.' },
      MX: { valor: 'NXDOMAIN', desc: 'Domínio inexistente.' },
      TXT: { valor: 'NXDOMAIN', desc: 'Domínio inexistente.' },
    },
  },
};

export function consultarDnsSim(dominio, tipo = 'A', { cacheAntigo = false } = {}) {
  const zona = ZONAS_DNS[dominio];
  if (!zona) return null;
  const reg = zona.registros[tipo] || zona.registros.A;
  const usaCache = cacheAntigo && tipo === 'A' && Boolean(zona.cacheAntigo);
  const valorFinal = usaCache ? zona.cacheAntigo : reg.valor;
  return {
    dominio,
    tipo,
    zonaTipo: zona.tipo,
    recursivo: zona.recursivo,
    autoritativo: zona.autoritativo,
    ttl: zona.ttl,
    usouCache: usaCache,
    erro: zona.tipo === 'erro',
    valor: valorFinal,
    valorAtual: reg.valor,
    desc: usaCache
      ? `O cache local ainda guarda o IP antigo (${zona.cacheAntigo}) enquanto o TTL não expira. O nslookup não olha esse cache, então os dois discordam. Rode ipconfig /flushdns para buscar o novo IP (${reg.valor}).`
      : reg.desc,
  };
}

export function montarSimDns(raiz = document) {
  raiz.querySelectorAll('[data-sim-dns]').forEach(host => {
    if (host.dataset.dnsMontado) return;
    host.dataset.dnsMontado = '1';

    let dominio = 'site.empresa.com.br';
    let tipo = 'A';
    let cacheAntigo = false;
    let flushMsg = '';

    const render = () => {
      const r = consultarDnsSim(dominio, tipo, { cacheAntigo });
      const zona = ZONAS_DNS[dominio];

      const domBtns = Object.keys(ZONAS_DNS).map(d =>
        `<button type="button" class="rs-chip mono" data-dns-dom="${d}" aria-pressed="${dominio === d}">${esc(d)}</button>`
      ).join('');

      const tipoBtns = ['A', 'AAAA', 'CNAME', 'MX', 'TXT'].map(t =>
        `<button type="button" class="rs-chip mono" data-dns-tipo="${t}" aria-pressed="${tipo === t}">${t}</button>`
      ).join('');

      const fluxoHtml = `
        <div class="dns-no ok">
          <strong>1. Seu PC</strong>
          <span>${r.usouCache ? 'Respondeu do cache local!' : 'Cache vazio → pergunta fora'}</span>
        </div>
        <span class="dns-seta" aria-hidden="true">→</span>
        <div class="dns-no ${r.usouCache ? 'pula' : 'ok'}">
          <strong>2. DNS Recursivo</strong>
          <span>${esc(r.recursivo)}</span>
        </div>
        <span class="dns-seta" aria-hidden="true">→</span>
        <div class="dns-no ${r.usouCache ? 'pula' : r.erro ? 'erro' : 'ok'}">
          <strong>3. DNS Autoritativo</strong>
          <span>${esc(r.autoritativo)}</span>
        </div>
        <span class="dns-seta" aria-hidden="true">→</span>
        <div class="dns-no ${r.erro ? 'erro' : r.usouCache ? 'aviso' : 'ok'}">
          <strong>4. Resposta (${r.tipo})</strong>
          <code>${esc(r.valor)}</code>
        </div>
      `;

      // o nslookup pergunta direto ao servidor e ignora o cache do Windows: quem mostra o IP velho é o ping
      const nslookupTxt = r.usouCache ? `C:\\&gt; ping ${r.dominio}
Disparando ${r.dominio} [${r.valor}] com 32 bytes de dados:
Esgotado o tempo limite do pedido.

C:\\&gt; nslookup ${r.dominio}
Servidor:  ${r.recursivo}
Nome:    ${r.dominio}
Address:  ${r.valorAtual}` : `C:\\&gt; nslookup -type=${r.tipo} ${r.dominio}
Servidor:  ${r.recursivo}
${r.erro
  ? `*** ${r.recursivo} não encontrou ${r.dominio}: Non-existent domain (NXDOMAIN)`
  : `${r.zonaTipo === 'interno' ? '' : 'Resposta não autoritativa:\n'}Nome:    ${r.dominio}
${r.tipo.padEnd(7, ' ')}: ${r.valor}`}`;

      const tabelaHtml = Object.entries(zona.registros).map(([t, info]) =>
        `<tr class="${t === tipo ? 'ativo' : ''}">
          <td><code>${t}</code></td>
          <td><code>${esc(t === 'A' && r.usouCache ? zona.cacheAntigo + ' (cache antigo!)' : info.valor)}</code></td>
          <td>${esc(info.desc)}</td>
        </tr>`
      ).join('');

      host.innerHTML = `<div class="rs-wrap">
        <div class="rs-topo">
          <div class="rs-topo-tit">
            <span class="rs-badge">Interativo · DNS &amp; Registros</span>
            <h3>Simulador de Consulta DNS e Cache (TTL)</h3>
          </div>
          <div class="dns-topo-acoes">
            <label class="tu-check escuro">
              <input type="checkbox" data-dns-cache${cacheAntigo ? ' checked' : ''}${zona.cacheAntigo ? '' : ' disabled'}>
              <span>Simular IP antigo em cache</span>
            </label>
            <button type="button" class="rs-btn-dest" data-dns-flush>ipconfig /flushdns</button>
          </div>
        </div>
        <div class="rs-corpo">
          <div class="rs-barra-cen">
            <span class="rs-rot">Domínio:</span>
            <div class="rs-chips" role="group" aria-label="Domínio para consulta">${domBtns}</div>
          </div>
          <div class="rs-barra-cen">
            <span class="rs-rot">Registro:</span>
            <div class="rs-chips" role="group" aria-label="Tipo de registro DNS">${tipoBtns}</div>
          </div>
          ${flushMsg ? `<div class="rs-alerta ok">${esc(flushMsg)}</div>` : ''}
          <div class="dns-fluxo" aria-label="Caminho da resolução DNS">${fluxoHtml}</div>
          <div class="tu-term">
            <div class="tu-term-cab"><span>${r.usouCache ? 'O ping usa o cache do Windows. O nslookup não' : 'Prompt de Comando'}</span><span>${r.zonaTipo === 'interno' ? 'DNS Interno' : r.zonaTipo === 'externo' ? 'DNS Público' : 'Falha NXDOMAIN'}${r.ttl ? `, TTL ${r.ttl} s` : ''}</span></div>
            <pre><code>${nslookupTxt}</code></pre>
          </div>
          <div class="rs-alerta ${r.erro ? 'erro' : r.usouCache ? 'aviso' : 'ok'}"><strong>Explicação:</strong> ${esc(r.desc)}</div>
          <div class="dns-tabela-wrap">
            <table class="tabela">
              <thead><tr><th>Tipo</th><th>Valor na zona</th><th>Para que serve</th></tr></thead>
              <tbody>${tabelaHtml}</tbody>
            </table>
          </div>
        </div>
      </div>`;
    };

    host.addEventListener('click', e => {
      const bDom = e.target.closest('[data-dns-dom]');
      if (bDom) { dominio = bDom.dataset.dnsDom; flushMsg = ''; if (!ZONAS_DNS[dominio].cacheAntigo) cacheAntigo = false; render(); return; }
      const bTipo = e.target.closest('[data-dns-tipo]');
      if (bTipo) { tipo = bTipo.dataset.dnsTipo; flushMsg = ''; render(); return; }
      if (e.target.closest('[data-dns-flush]')) {
        cacheAntigo = false;
        flushMsg = 'Cache DNS limpo com ipconfig /flushdns! A próxima consulta busca o IP atualizado direto no servidor.';
        render();
      }
    });

    host.addEventListener('change', e => {
      if (e.target.matches('[data-dns-cache]')) {
        cacheAntigo = e.target.checked;
        if (cacheAntigo) tipo = 'A';
        flushMsg = '';
        render();
      }
    });

    render();
  });
}

// =========================================================================
// 4. SIMULADOR DE LOCALIZADOR DE CABOS (GERADOR DE TOM / ZUMBIDOR)
// =========================================================================
const CENARIOS_TONER = {
  reuniao: {
    nome: 'Sala de Reunião',
    etiqueta: 'REUNIAO-01',
    portaAlvo: 8,
    poeAtivo: 5,
    relato: 'A tomada da Sala de Reunião perdeu a etiqueta. Você conectou o transmissor (gerador de tom) na tomada da sala e foi até o rack descobrir qual porta do patch panel é ela.',
  },
  recepcao: {
    nome: 'Recepção (mesa nova)',
    etiqueta: 'RECEP-02',
    portaAlvo: 3,
    poeAtivo: 5,
    relato: 'A recepção ganhou um computador novo, mas a tomada da parede está sem número. Encoste a ponteira nas portas do patch panel e compare a força do sinal.',
  },
  financeiro: {
    nome: 'Financeiro 03',
    etiqueta: 'FIN-03',
    portaAlvo: 11,
    poeAtivo: 5,
    relato: 'Um cabo do Financeiro ficou sem identificação após a reforma. Use a ponteira indutiva no patch panel, tomando cuidado com indução (sinal fraco) nas portas vizinhas.',
  },
};

export function nivelSinalToner(porta, alvo) {
  const diff = Math.abs(porta - alvo);
  if (diff === 0) return { pct: 100, tipo: 'forte', texto: 'BEEP-BEEP FORTE E LIMPO! (100% — este é o cabo)' };
  if (diff === 1) return { pct: 32, tipo: 'crosstalk', texto: 'Chiado / apito fraco (32% — indução/crosstalk do cabo vizinho no maço)' };
  if (diff === 2) return { pct: 10, tipo: 'ruido', texto: 'Ruído bem distante (10% — apenas indução leve)' };
  return { pct: 2, tipo: 'silencio', texto: 'Silêncio / ruído de fundo (2% — não é esta porta)' };
}

export function montarSimToner(raiz = document) {
  raiz.querySelectorAll('[data-sim-toner]').forEach(host => {
    if (host.dataset.tonerMontado) return;
    host.dataset.tonerMontado = '1';

    let cenKey = 'reuniao';
    let transmissorLigado = true;
    let somAtivo = false;
    let portaSondada = null;
    let feedback = null; // null | { ok, msg }
    let etiquetadas = {};
    let audioCtx = null;

    const tocarBip = pct => {
      if (!somAtivo || !transmissorLigado || pct < 15) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = pct >= 90 ? 'square' : 'sine';
        osc.frequency.value = pct >= 90 ? 920 : 640;
        gain.gain.value = pct >= 90 ? 0.08 : 0.02;
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + (pct >= 90 ? 0.16 : 0.09));
      } catch { /* navegador bloqueou audio */ }
    };

    const render = () => {
      const cen = CENARIOS_TONER[cenKey];
      const jaEtiquetada = etiquetadas[cenKey];

      const cenBtns = Object.entries(CENARIOS_TONER).map(([k, c]) =>
        `<button type="button" class="rs-chip" data-tn-cen="${k}" aria-pressed="${cenKey === k}">${esc(c.nome)}${etiquetadas[k] ? ' ✓' : ''}</button>`
      ).join('');

      const sinal = !transmissorLigado
        ? { pct: 0, tipo: 'silencio', texto: 'Transmissor desligado na tomada da sala: nenhum sinal chega no rack.' }
        : portaSondada === null
          ? { pct: 0, tipo: 'silencio', texto: 'Clique em uma porta do patch panel abaixo para encostar a ponteira indutiva.' }
          : portaSondada === cen.poeAtivo
            ? { pct: 8, tipo: 'poe', texto: 'Porta 05 ligada num switch PoE ativo! Desconecte o patch cord antes de rastrear — porta ligada mata o tom e pode danificar rastreadores simples.' }
            : nivelSinalToner(portaSondada, cen.portaAlvo);

      const portasHtml = Array.from({ length: 12 }, (_, idx) => {
        const n = idx + 1;
        const numFmt = String(n).padStart(2, '0');
        const ativa = portaSondada === n;
        const ehPoe = n === cen.poeAtivo;
        const etiquetaPorta = Object.values(CENARIOS_TONER).find(c => etiquetadas[Object.keys(CENARIOS_TONER).find(k => CENARIOS_TONER[k] === c)] && c.portaAlvo === n)?.etiqueta;
        const sPorta = transmissorLigado && ativa && !ehPoe ? nivelSinalToner(n, cen.portaAlvo).tipo : '';

        return `<button type="button" class="tn-porta${ativa ? ' sondada' : ''}${ehPoe ? ' poe' : ''}${etiquetaPorta ? ' etiquetada' : ''} ${sPorta}" data-tn-porta="${n}" aria-pressed="${ativa}">
          <span class="tn-p-num">${numFmt}</span>
          <span class="tn-p-jack" aria-hidden="true"></span>
          <span class="tn-p-tag">${etiquetaPorta ? esc(etiquetaPorta) : ehPoe ? 'PoE ativo' : 'Sem etiq.'}</span>
        </button>`;
      }).join('');

      host.innerHTML = `<div class="rs-wrap">
        <div class="rs-topo">
          <div class="rs-topo-tit">
            <span class="rs-badge">Interativo · Localizador de Cabos</span>
            <h3>Gerador de Tom (Zumbidor) no Patch Panel</h3>
          </div>
          <div class="dns-topo-acoes">
            <label class="tu-check escuro">
              <input type="checkbox" data-tn-tx${transmissorLigado ? ' checked' : ''}>
              <span>Transmissor ligado na tomada</span>
            </label>
            <label class="tu-check escuro">
              <input type="checkbox" data-tn-som${somAtivo ? ' checked' : ''}>
              <span>Som do apito</span>
            </label>
          </div>
        </div>
        <div class="rs-corpo">
          <div class="rs-barra-cen">
            <span class="rs-rot">Tomada sem etiqueta:</span>
            <div class="rs-chips" role="group" aria-label="Escolher tomada sem etiqueta">${cenBtns}</div>
          </div>
          <p class="tn-relato">${esc(cen.relato)}</p>

          <div class="tn-panel">
            <div class="tn-panel-cab">
              <span>PATCH PANEL CAT6 · 12 PORTAS (RACK SALA TÉCNICA)</span>
              <span>Clique nas portas para encostar a ponteira</span>
            </div>
            <div class="tn-portas" role="group" aria-label="Portas do patch panel">${portasHtml}</div>
          </div>

          <div class="tn-medidor ${sinal.tipo}" aria-live="polite">
            <div class="tn-med-topo">
              <strong>Ponteira receptora ${portaSondada ? `(Porta ${String(portaSondada).padStart(2, '0')})` : '(aguardando)'}</strong>
              <span class="tn-pct">${sinal.pct}%</span>
            </div>
            <div class="tn-barra-trilha" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${sinal.pct}">
              <div class="tn-barra-fill ${sinal.tipo}" style="width:${sinal.pct}%"></div>
            </div>
            <p class="tn-med-txt">${esc(sinal.texto)}</p>
            <div class="tn-acoes">
              <button type="button" class="bt peq" data-tn-confirmar${!portaSondada || jaEtiquetada ? ' disabled' : ''}>
                ${jaEtiquetada ? `Etiquetada como ${cen.etiqueta} ✓` : portaSondada ? `Etiquetar Porta ${String(portaSondada).padStart(2, '0')} como ${cen.etiqueta}` : 'Selecione uma porta acima'}
              </button>
            </div>
          </div>

          ${feedback ? `<div class="rs-alerta ${feedback.ok ? 'ok' : 'erro'}">${esc(feedback.msg)}</div>` : ''}
        </div>
      </div>`;
    };

    host.addEventListener('click', e => {
      const bCen = e.target.closest('[data-tn-cen]');
      if (bCen) {
        cenKey = bCen.dataset.tnCen;
        portaSondada = null;
        feedback = null;
        render();
        return;
      }
      const bPorta = e.target.closest('[data-tn-porta]');
      if (bPorta) {
        portaSondada = Number(bPorta.dataset.tnPorta);
        feedback = null;
        const cen = CENARIOS_TONER[cenKey];
        if (transmissorLigado && portaSondada !== cen.poeAtivo) {
          tocarBip(nivelSinalToner(portaSondada, cen.portaAlvo).pct);
        }
        render();
        return;
      }
      if (e.target.closest('[data-tn-confirmar]')) {
        const cen = CENARIOS_TONER[cenKey];
        if (portaSondada === cen.portaAlvo) {
          etiquetadas[cenKey] = true;
          feedback = { ok: true, msg: `Acertou! A Porta ${String(portaSondada).padStart(2, '0')} recebeu a etiqueta ${cen.etiqueta}. Na prática, depois de achar o cabo, confirme os 8 fios com o testador de LEDs e anote na planilha do rack.` };
        } else if (Math.abs(portaSondada - cen.portaAlvo) === 1) {
          feedback = { ok: false, msg: `Quase! A Porta ${String(portaSondada).padStart(2, '0')} tinha apenas indução (crosstalk) porque corre encostada no cabo certo. Compare com as portas vizinhas até achar o apito em 100%.` };
        } else {
          feedback = { ok: false, msg: `Não é a Porta ${String(portaSondada).padStart(2, '0')}. Continue passando a ponteira nas outras portas até ouvir o sinal forte (100%).` };
        }
        render();
      }
    });

    host.addEventListener('change', e => {
      if (e.target.matches('[data-tn-tx]')) {
        transmissorLigado = e.target.checked;
        render();
      }
      if (e.target.matches('[data-tn-som]')) {
        somAtivo = e.target.checked;
      }
    });

    render();
  });
}
