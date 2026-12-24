// Desafio final da trilha de redes: um defeito por caso, pistas reveladas na ordem dos testes, e a pessoa diz onde está o problema.
// A lógica (casos, pistas e dedução) não toca no DOM, para o teste em test/rede.test.js.

export const OPCOES = {
  mesa: { nome: 'Patch cord da mesa', aula: ['infra-6', 'Crimpar e testar cabo de rede'] },
  rack: { nome: 'Cabo da porta no rack', aula: ['infra-patch', 'Patch panel e tomada'] },
  energia: { nome: 'Switch sem energia', aula: ['infra-3', 'Switch'] },
  dhcp: { nome: 'DHCP: não recebeu endereço', aula: ['infra-dhcp', 'DHCP e gateway'] },
  gateway: { nome: 'Gateway', aula: ['infra-dhcp', 'DHCP e gateway'] },
  dns: { nome: 'DNS', aula: ['infra-dns', 'DNS'] },
  operadora: { nome: 'Internet da operadora', aula: ['infra-roteador', 'Roteador'] },
};

// quem: so-voce | todos · ip: sem-midia | apipa | ok · cabo: resultado de trocar o patch cord da mesa
export const CASOS = [
  { resposta: 'dns', relato: 'Recepção: "O WhatsApp Web e o e-mail não abrem, mas o sistema da empresa, que é acessado pelo número, funciona."',
    p: { quem: 'so-voce', ip: 'ok', gateway: true, pingRot: true, pingNet: true, pingNome: false },
    explica: 'Tudo até a internet funciona: o 8.8.8.8 responde. Só os nomes não viram número. Confira o DNS na placa de rede, teste com nslookup e limpe o cache com ipconfig /flushdns.' },
  { resposta: 'mesa', relato: 'Financeiro: "Mudei a mesa de lugar hoje cedo e o computador ficou sem internet."',
    p: { quem: 'so-voce', ip: 'sem-midia', cabo: 'resolveu' },
    explica: 'Luz apagada e "mídia desconectada" é problema físico. Como trocar o cabinho da mesa resolveu, o defeito era ele: a travinha quebrou na mudança e o conector soltou.' },
  { resposta: 'gateway', relato: 'Compras: "Imprimo normal e abro a pasta do servidor, mas nenhum site abre. O rapaz que veio ontem colocou um IP fixo."',
    p: { quem: 'so-voce', ip: 'ok', gateway: false, pingRot: true, pingNet: false },
    explica: 'O PC fala com quem está na mesma rede (impressora, servidor e até o roteador), mas não sai dela: o IP fixo foi colocado sem o gateway. Preencha 192.168.0.1 no gateway, ou volte para o automático.' },
  { resposta: 'energia', relato: 'Gerente: "Caiu a luz na hora do almoço. Voltou, mas ninguém tem rede, nem no cabo."',
    p: { quem: 'todos', ip: 'sem-midia', cabo: 'switch-apagado' },
    explica: 'Todo mundo sem link ao mesmo tempo aponta para o rack. As luzes do switch apagadas mostram que ele está sem energia: depois da queda, ele não voltou a ligar. Confira a tomada, a fonte e o botão do switch.' },
  { resposta: 'dhcp', relato: 'RH: "Liguei o notebook novo no cabo e ele diz Sem internet."',
    p: { quem: 'so-voce', ip: 'apipa' },
    explica: 'O 169.254 quer dizer que o notebook pediu endereço e ninguém respondeu. A luz acesa mostra que o cabo está bom. Confira se a porta do switch está na VLAN certa e se a faixa do DHCP não lotou.' },
  { resposta: 'rack', relato: 'Sala 07: "O computador e o notebook que eu trouxe não pegam nessa tomada. Na sala do lado funciona."',
    p: { quem: 'so-voce', ip: 'sem-midia', cabo: 'nao-resolveu' },
    explica: 'Trocar o cabinho da mesa não resolveu, e outro aparelho na mesma tomada também não pega: o defeito está do outro lado da parede. No rack, a porta 07 do patch panel ficou sem o patch cord até o switch.' },
  { resposta: 'operadora', relato: 'Diretoria: "Ninguém está conseguindo abrir nada, nem pelo Wi-Fi."',
    p: { quem: 'todos', ip: 'ok', gateway: true, pingRot: true, pingNet: false },
    explica: 'O roteador responde, então a rede interna está inteira. O que não sai é o caminho do roteador para a internet. Veja as luzes da ONU (LOS vermelha é fibra), o Downdetector, e ligue para a operadora.' },
];

// a mesma ordem de testes ensinada na trilha: de perto para longe
export function deduzir(p) {
  if (p.ip === 'sem-midia') return p.cabo === 'resolveu' ? 'mesa' : p.cabo === 'switch-apagado' ? 'energia' : 'rack';
  if (p.ip === 'apipa') return 'dhcp';
  if (!p.gateway) return 'gateway';
  if (!p.pingNet) return 'operadora';
  if (!p.pingNome) return 'dns';
  return null;
}

const SIM = (v, ok = 'Responde', ruim = 'Falha') => (v === undefined ? '-' : v ? ok : ruim);
export function pistas(p) {
  const semIp = p.ip !== 'ok';
  return [
    ['Quem está sem rede', p.quem === 'todos' ? 'O escritório inteiro' : 'Só esta pessoa: o colega do lado navega normal'],
    ['Ícone de rede', p.ip === 'sem-midia' ? 'Monitor com X' : 'Globo e proibido ("Sem internet")'],
    ['Luz da placa de rede', p.ip === 'sem-midia' ? 'Apagada' : 'Acesa e piscando'],
    ['Trocar o cabinho da mesa', { resolveu: 'Voltou a funcionar', 'nao-resolveu': 'Nada muda. Outro aparelho na mesma tomada também não conecta', 'switch-apagado': 'Nada muda. No rack, as luzes do switch estão todas apagadas' }[p.cabo] || 'Não precisou: a luz está acesa'],
    ['ipconfig', p.ip === 'sem-midia' ? 'Mídia desconectada' : p.ip === 'apipa' ? 'IPv4 169.254.31.7 · gateway vazio' : `IPv4 192.168.0.27 · gateway ${p.gateway ? '192.168.0.1' : 'em branco'}`],
    ['ping 192.168.0.1 (roteador)', semIp ? 'Não dá para testar sem endereço' : SIM(p.pingRot)],
    ['ping 8.8.8.8 (internet)', semIp ? '-' : SIM(p.pingNet)],
    ['ping google.com (DNS)', semIp || !p.pingNet ? '-' : SIM(p.pingNome, 'Responde', 'Não encontrou o host')],
  ];
}

export const DESAFIO = {
  tituloPistas: 'Pistas, na ordem dos testes',
  opcoes: OPCOES,
  casos: CASOS.map(c => ({ ...c, pistas: pistas(c.p) })),
  cena: { animada: 'rede', respostas: ['mesa', 'rack', 'energia', 'operadora', 'dns'] },
  fim: 'Nos casos que errou, refaça as pistas na ordem: quem, ícone, luz, cabo, ipconfig e os pings. O primeiro teste que falha mostra onde olhar.',
};
