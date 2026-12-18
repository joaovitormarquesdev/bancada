// Casos do desafio final de cada trilha (a de redes fica em desafioRede.js, com teste próprio).
// caso: { relato, pistas: [[nome, valor], ...], resposta, explica } · opcoes: { id: { nome, aula: [rota, título] } }
export const DESAFIOS = {
  infra: {
    tituloPistas: 'Pistas, do que a pessoa conta ao que a TI vê',
    pergunta: 'Onde está o problema?',
    fim: 'Nos casos que errou, olhe primeiro quem é afetado: um setor só aponta para VLAN ou firewall; todo mundo ao mesmo tempo aponta para energia ou entrada da rede; só no Wi-Fi aponta para AP e controladora.',
    cena: { animada: 'rack-mesa', respostas: [] },
    opcoes: {
      firewall: { nome: 'Regra do firewall', aula: ['infra-firewall', 'Firewall'] },
      nat: { nome: 'Redirecionamento de porta (NAT)', aula: ['infra-nat', 'Portas, NAT e redirecionamento'] },
      vlan: { nome: 'VLAN da porta do switch', aula: ['infra-vlan', 'VLANs'] },
      canal: { nome: 'Canal ou cobertura do AP', aula: ['infra-ap', 'Access point'] },
      ssid: { nome: 'Configuração da rede Wi-Fi', aula: ['infra-controladora', 'Controladora de access points'] },
      nobreak: { nome: 'Nobreak', aula: ['infra-2', 'Nobreak'] },
      rack: { nome: 'Rack e sala técnica', aula: ['infra-5', 'Rack, servidor e sala técnica'] },
    },
    casos: [
      { relato: 'O financeiro pluga o notebook novo na mesa do ADM e não acessa a pasta do servidor. O vizinho, na mesma mesa ao lado, acessa normalmente.',
        pistas: [['Quem', 'Só esse notebook, nessa tomada'], ['Luz do cabo', 'Acesa'], ['ipconfig', 'IP 192.168.20.14 (a rede do ADM é 192.168.10.x)'], ['Switch, porta da tomada', 'Access na VLAN 20, as outras do ADM estão na VLAN 10']],
        resposta: 'vlan', explica: 'O endereço 192.168.20.x é da VLAN 20. A porta do switch ficou com a VLAN errada depois de uma troca de mesa: mudar a porta para a VLAN 10 resolve.' },
      { relato: 'Depois de uma queda de luz de 2 minutos, o servidor e o switch desligaram. Antes, eles aguentavam 15 minutos sem energia.',
        pistas: [['Quem', 'A empresa inteira'], ['Rack', 'Tudo desligou junto, logo no começo da queda'], ['Painel do nobreak', 'Bateria com 4 anos, aviso "substituir bateria"']],
        resposta: 'nobreak', explica: 'Bateria de nobreak dura de 3 a 5 anos. Com a bateria gasta, a autonomia cai para quase nada. Troque a bateria e faça o teste de autonomia no painel.' },
      { relato: 'A câmera do estacionamento funciona dentro da empresa, mas o aplicativo do dono não abre a imagem quando ele está fora.',
        pistas: [['Quem', 'Só quem está fora da empresa'], ['Dentro da rede', 'A câmera abre em 192.168.0.60'], ['Firewall', 'Nenhuma regra bloqueando a câmera'], ['Port forwarding', 'Nenhuma porta redirecionada para 192.168.0.60']],
        resposta: 'nat', explica: 'De fora, o pedido chega no IP público do roteador, e ele não sabe para qual aparelho entregar. Falta redirecionar a porta da câmera, ou melhor, usar a nuvem do fabricante ou uma VPN.' },
      { relato: 'Na sala de reunião do fundo, o Wi-Fi cai a toda hora. Na recepção, perto do outro AP, funciona bem.',
        pistas: [['Quem', 'Só quem está na sala do fundo'], ['Sinal no celular', '1 barra, -78 dBm'], ['Controladora', 'AP do fundo e AP da recepção, os dois no canal 6']],
        resposta: 'canal', explica: 'Dois APs vizinhos no mesmo canal de 2,4 GHz brigam entre si, e o sinal fraco do fundo piora tudo. Coloque canais diferentes (1, 6 ou 11) e, se precisar, mais um AP perto da sala.' },
      { relato: 'Visitante conectado no Wi-Fi de visitantes conseguiu abrir a impressora da administração pelo navegador.',
        pistas: [['Quem', 'Qualquer aparelho na rede de visitantes'], ['Controladora, rede "Visitantes"', 'Sem VLAN, isolamento de clientes desligado'], ['Impressora', 'Na rede da empresa']],
        resposta: 'ssid', explica: 'A rede de visitantes foi criada sem VLAN própria, então os visitantes caem na mesma rede da empresa. Na controladora, ponha a rede de visitantes na VLAN 30 e ligue o isolamento.' },
      { relato: 'Desde ontem ninguém acessa o site do banco usado pelo financeiro. Os outros sites abrem normalmente, e de casa o site do banco funciona.',
        pistas: [['Quem', 'Todos da empresa, só nesse site'], ['ping no site', 'Responde'], ['Navegador', '"Acesso bloqueado pela política da empresa"'], ['Firewall', 'Regra nova criada ontem: bloquear categoria "Finanças"']],
        resposta: 'firewall', explica: 'A mensagem de bloqueio e a regra criada ontem mostram que é o filtro de conteúdo do firewall. Crie uma exceção para o site do banco acima da regra de bloqueio, porque o firewall lê as regras de cima para baixo.' },
      { relato: 'Toda tarde, por volta das 15h, o switch do rack reinicia sozinho e a rede cai por um minuto.',
        pistas: [['Quem', 'A empresa inteira, sempre no mesmo horário'], ['Energia', 'Nobreak sem alarme, tensão normal'], ['Sala técnica', 'Sem ar-condicionado, sol da tarde na janela'], ['Log do switch', '"Temperatura alta, reiniciando"']],
        resposta: 'rack', explica: 'O sol da tarde esquenta a sala técnica e o switch se desliga para se proteger. Sala técnica precisa de ventilação ou ar-condicionado e do rack longe do sol.' },
      { relato: 'O notebook do diretor pega o Wi-Fi "Empresa", mas fica sem acesso à pasta do servidor. Pelo cabo, funciona.',
        pistas: [['Quem', 'Todos no Wi-Fi "Empresa"'], ['ipconfig no Wi-Fi', 'IP 192.168.30.22 (rede de visitantes)'], ['Controladora, rede "Empresa"', 'VLAN 30, a dos visitantes']],
        resposta: 'ssid', explica: 'A rede Wi-Fi "Empresa" está na VLAN dos visitantes, que não chega ao servidor. Na controladora, ponha a rede "Empresa" na VLAN 10.' },
    ],
  },
};
// as pistas chegam prontas; o componente só as revela na ordem
for (const D of Object.values(DESAFIOS)) for (const c of D.casos) if (!D.opcoes[c.resposta] || c.pistas.length < 2) throw new Error('desafio: caso inválido ' + c.relato.slice(0, 30));
