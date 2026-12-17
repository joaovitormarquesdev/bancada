// Exemplos de prompt de comando (cmd do Windows, em português), com o trecho que importa marcado
// e notas explicando o que olhar. Cada linha pode ter [[...]] para destacar um pedaço.

export const CMD = {
  ipconfig: {
    titulo: 'ipconfig: rede funcionando',
    comando: 'ipconfig',
    saida: `Configuração de IP do Windows


Adaptador Ethernet Ethernet:

   Sufixo DNS específico de conexão. . . . . . :
   Endereço IPv6 de link local . . . . . . . . : fe80::1c2b:9a4f:3d11:7e20%12
   Endereço IPv4. . . . . . . . . . . . . . . : [[192.168.0.27]]
   Máscara de Sub-rede . . . . . . . . . . . . : 255.255.255.0
   Gateway Padrão. . . . . . . . . . . . . . . : [[192.168.0.1]]`,
    notas: ['O endereço IPv4 é o do computador. Começar com 192.168 ou 10. é normal numa rede de escritório.', 'O gateway padrão é o roteador. É o primeiro endereço para testar com ping.'],
  },
  ipconfigApipa: {
    titulo: 'ipconfig: o computador não achou o roteador',
    comando: 'ipconfig',
    saida: `Configuração de IP do Windows


Adaptador Ethernet Ethernet:

   Sufixo DNS específico de conexão. . . . . . :
   Endereço IPv6 de link local . . . . . . . . : fe80::1c2b:9a4f:3d11:7e20%12
   Endereço IPv4 de Configuração Automática. . : [[169.254.83.10]]
   Máscara de Sub-rede . . . . . . . . . . . . : 255.255.0.0
   Gateway Padrão. . . . . . . . . . . . . . . : [[]]`,
    notas: ['Endereço começando com 169.254 e gateway vazio: o Windows não recebeu endereço do roteador e inventou um.', 'A luz da placa está acesa? Então o cabo chega em algum lugar. Confira se a porta do switch vai mesmo para a rede certa e se o roteador está ligado.'],
  },
  ipconfigMidia: {
    titulo: 'ipconfig: cabo desconectado',
    comando: 'ipconfig',
    saida: `Configuração de IP do Windows


Adaptador Ethernet Ethernet:

   [[Estado da mídia. . . . . . . . . . . . . . : mídia desconectada]]
   Sufixo DNS específico de conexão. . . . . . :`,
    notas: ['O Windows não enxerga sinal nenhum no cabo. É problema físico: patch cord, tomada, cabo fixo ou porta do switch.', 'Nesse caso a luz atrás do PC também fica apagada.'],
  },
  ipconfigRenew: {
    titulo: 'ipconfig /release e /renew: pedir um endereço novo',
    comando: 'ipconfig /release\nipconfig /renew',
    saida: `Configuração de IP do Windows

Adaptador Ethernet Ethernet:

   Endereço IPv4. . . . . . . . . . . . . . . : [[192.168.0.27]]
   Máscara de Sub-rede . . . . . . . . . . . . : 255.255.255.0
   Gateway Padrão. . . . . . . . . . . . . . . : 192.168.0.1`,
    notas: ['O /release devolve o endereço atual e o /renew pede um novo ao roteador. Resolve o 169.254 quando o problema foi passageiro, como o roteador reiniciando.'],
  },
  pingOk: {
    titulo: 'ping no roteador: rede local boa',
    comando: 'ping 192.168.0.1',
    saida: `Disparando 192.168.0.1 com 32 bytes de dados:
Resposta de 192.168.0.1: bytes=32 [[tempo<1ms]] TTL=64
Resposta de 192.168.0.1: bytes=32 tempo<1ms TTL=64
Resposta de 192.168.0.1: bytes=32 tempo=1ms TTL=64
Resposta de 192.168.0.1: bytes=32 tempo<1ms TTL=64

Estatísticas do Ping para 192.168.0.1:
    Pacotes: Enviados = 4, Recebidos = 4, [[Perdidos = 0 (0% de perda)]],
Aproximar um número redondo de vezes em milissegundos:
    Mínimo = 0ms, Máximo = 1ms, Média = 0ms`,
    notas: ['Quatro respostas e nenhuma perda: o caminho do computador até o roteador está bom.', 'Na rede com cabo, o tempo até o roteador fica perto de 1 ms. Valores altos ou variando muito apontam Wi-Fi fraco ou rede sobrecarregada.'],
  },
  pingFalha: {
    titulo: 'ping na internet: sem resposta',
    comando: 'ping 8.8.8.8',
    saida: `Disparando 8.8.8.8 com 32 bytes de dados:
[[Esgotado o tempo limite do pedido.]]
Esgotado o tempo limite do pedido.
Esgotado o tempo limite do pedido.
Esgotado o tempo limite do pedido.

Estatísticas do Ping para 8.8.8.8:
    Pacotes: Enviados = 4, Recebidos = 0, [[Perdidos = 4 (100% de perda)]],`,
    notas: ['Se o ping no roteador responde e este não, a rede local está boa e o problema está do roteador para fora: operadora, modem ou ONU, ou o cabo da porta WAN.', 'O 8.8.8.8 é um servidor público do Google que responde ping. Serve só como teste.'],
  },
  pingNome: {
    titulo: 'ping por nome: testando o DNS',
    comando: 'ping google.com',
    saida: `[[A solicitação ping não pôde encontrar o host google.com.]] Verifique o nome e tente novamente.`,
    notas: ['O ping no 8.8.8.8 funciona, mas pelo nome não: a internet chega, só a tradução de nomes (DNS) falhou. Os sites "não abrem", mas o WhatsApp às vezes funciona.', 'Confira o DNS configurado no roteador ou no computador.'],
  },
  tracert: {
    titulo: 'tracert: por onde o pacote passa',
    comando: 'tracert 8.8.8.8',
    saida: `Rastreando a rota para dns.google [8.8.8.8]
com no máximo 30 saltos:

  1    <1 ms    <1 ms    <1 ms  [[192.168.0.1]]
  2     2 ms     1 ms     2 ms  [[192.168.100.1]]
  3     9 ms     8 ms     9 ms  100.64.0.1
  4    11 ms    10 ms    11 ms  187.85.12.33
  5    12 ms    12 ms    12 ms  dns.google [8.8.8.8]

Rastreamento concluído.`,
    notas: ['Cada linha é um equipamento no caminho. O 1 é o seu roteador. O 2, nesse exemplo, é a ONU da operadora de fibra.', 'Se a lista para com asteriscos logo no salto 2, o problema está na ligação com a operadora.'],
  },
  arp: {
    titulo: 'arp -a: quem o computador já encontrou na rede',
    comando: 'arp -a',
    saida: `Interface: 192.168.0.27 --- 0xc
  Endereço IP           Endereço físico       Tipo
  [[192.168.0.1           a4-2b-b0-1f-6c-22]]     dinâmico
  192.168.0.15          3c-52-82-9e-41-07     dinâmico
  192.168.0.255         ff-ff-ff-ff-ff-ff     estático`,
    notas: ['Cada linha liga um endereço IP a um endereço físico, o MAC. O switch usa esse mesmo endereço físico para decidir para qual porta mandar os dados.', 'Útil para achar o MAC da impressora ou do roteador sem abrir a etiqueta.'],
  },
  getmac: {
    titulo: 'getmac: o endereço físico da sua placa',
    comando: 'getmac /v',
    saida: `Nome da conexão Adaptador de rede Endereço físico    Nome do transporte
=============== ================= ================== ==========================================================
Ethernet        Intel(R) Ethernet [[3C-52-82-9E-41-1A]]  \\Device\\Tcpip_{6B1A5D7C-...}
Wi-Fi           Intel(R) Wi-Fi 6  A0-CE-C8-12-77-90  Mídia desconectada`,
    notas: ['O MAC da placa com cabo e o da placa Wi-Fi são diferentes. Quem libera acesso por MAC no roteador precisa do certo.'],
  },
  nslookup: {
    titulo: 'nslookup: quem traduz o nome do site',
    comando: 'nslookup google.com',
    saida: `Servidor:  UnKnown
Address:  [[192.168.0.1]]

Não é resposta autoritativa:
Nome:    google.com
Addresses:  2800:3f0:4001:80e::200e
          [[142.250.79.46]]`,
    notas: ['A primeira parte mostra o servidor DNS usado, aqui o próprio roteador. A segunda mostra o endereço que o nome virou.', 'Se aparecer que o servidor não respondeu, o DNS é o problema.'],
  },
  listDisk: {
    titulo: 'diskpart, list disk: qual disco é GPT',
    comando: 'diskpart\nlist disk',
    saida: `  Disco ###  Status         Tam.     Livre    Din  GPT
  ---------  -------------  -------  -------  ---  ---
  Disco 0    Online          476 GB      0 B        [[*]]
  Disco 1    Online          931 GB  1024 KB`,
    notas: ['O asterisco na coluna GPT marca o disco 0 como GPT. O disco 1, sem asterisco, é MBR.', 'Para sair do diskpart, digite exit. Não use os outros comandos dele sem saber o que fazem: alguns apagam o disco na hora.'],
  },
};

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function cmdHTML(id) {
  const c = CMD[id];
  if (!c) return '';
  const linhas = c.comando.split('\n').map(l => `<span class="cmd-pr">C:\\Users\\tecnico&gt;</span><span class="cmd-in">${esc(l)}</span>`).join('\n');
  const saida = esc(c.saida).replace(/\[\[(.*?)\]\]/g, '<mark>$1</mark>');
  return `<div class="cmd-jan"><div class="cmd-bar"><span>Prompt de Comando</span><span class="cmd-bt" aria-hidden="true"><i></i><i></i><i></i></span></div><pre class="cmd-tela">${linhas}\n\n${saida}</pre></div><figcaption><strong>${esc(c.titulo)}</strong>${c.notas.map(n => `<span>${esc(n)}</span>`).join('')}</figcaption>`;
}
export function montarCmd(raiz = document) {
  for (const el of raiz.querySelectorAll('[data-cmd]')) { el.classList.add('cmd'); el.innerHTML = cmdHTML(el.dataset.cmd); }
}
