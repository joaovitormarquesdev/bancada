// Texto longo de cada peça: seções [título, parágrafos].
export const DETALHE = {
  fonte: [
    ['Como funciona', [
      'A fonte recebe a tensão alternada da tomada, retifica, e usa um circuito chaveado para gerar as tensões contínuas do PC. Os 12 V alimentam o processador e a placa de vídeo, que são as peças que mais gastam. Os 5 V e os 3,3 V vão para a placa-mãe, os discos e as portas USB.',
      'Mesmo desligado, o PC continua recebendo 5 V da fonte pelo fio roxo, os 5 V de espera. É com eles que a placa-mãe fica acordada para perceber o botão power, o teclado ou a rede ligando o computador.',
    ]],
    ['Como ler a etiqueta', [
      'A potência escrita na caixa nem sempre é a que a fonte entrega. O que importa é quanto ela fornece na linha de 12 V, em ampères. Multiplique por 12 para ter uma ideia: 40 A em 12 V dá 480 W para processador e placa de vídeo.',
      'O selo 80 Plus (Bronze, Gold, Platinum) diz quanto da energia da tomada vira energia útil. Ele não garante qualidade, mas fonte sem selo nenhum e muito barata costuma entregar bem menos do que promete.',
    ]],
    ['Variações', [
      'A ATX é o tamanho padrão de PC de mesa. Gabinetes compactos usam SFX, menor. Fontes modulares deixam você ligar só os cabos que vai usar. Computadores de marca, como os de escritório, às vezes usam fontes com conector próprio, que não aceitam uma fonte ATX comum sem adaptador.',
    ]],
    ['Cuidados', [
      'Fonte com defeito se troca, não se abre. Os capacitores grandes da entrada guardam a tensão da tomada por um bom tempo depois de desligados. Os testes deste site são feitos só pelos conectores de saída.',
    ]],
  ],
  con24: [
    ['Como é por dentro', [
      'O conector é um Molex Mini-Fit Jr. de 24 vias, com os pinos a 4,2 mm um do outro. Cada furo da capa de nylon tem um formato, quadrado ou com dois cantos arredondados, e esse desenho casa com o soquete da placa. Por isso ele só entra de um jeito.',
      'Nas fontes atuais o conector costuma vir dividido em 20 + 4. O bloco de 4 pinos solta para caber em placas antigas de 20 pinos. Nas placas atuais os dois blocos vão juntos.',
    ]],
    ['As cores', [
      'Amarelo é 12 V, vermelho é 5 V, laranja é 3,3 V e preto é terra. Roxo são os 5 V de espera, verde é o fio que liga a fonte, cinza é o aviso de que as tensões estão prontas (PWR_OK) e azul é -12 V, quase sem uso hoje.',
      'O pino 20, que era branco (-5 V), costuma vir vazio nas fontes modernas. Às vezes o pino 13 tem dois fios, um laranja e um marrom: o marrom é um fio de medição que a fonte usa para corrigir a queda de tensão no cabo de 3,3 V.',
    ]],
    ['Como testar', [
      'Com o conector solto da placa, um jumper entre o verde e um preto liga a fonte sozinha. Aí dá para medir cada cor com o multímetro, pela parte de trás do conector, ao lado do fio. A aula animada mostra a ordem.',
    ]],
  ],
  eps: [
    ['Para que serve cada um', [
      'O processador consome muito para a energia vir só pelo conector de 24 pinos. Por isso a placa tem o EPS, de 4 ou 8 pinos, no alto, perto do soquete. Nele metade dos pinos é 12 V (amarelo) e metade é terra (preto).',
      'A placa de vídeo dedicada pode puxar mais do que o slot PCIe fornece. Os conectores PCIe de 6 ou 8 pinos completam essa energia. O de 8 é um 6 com um bloco de 2 que encaixa ao lado, o 6+2.',
    ]],
    ['Por que não troca um pelo outro', [
      'Os dois são da mesma família de conectores e parecem iguais. A diferença está nos formatos dos furos, que mudam de lugar, e na posição do 12 V. Forçar um PCIe no lugar do EPS pode colocar 12 V onde deveria ser terra. Se não entra fácil, pare e confira a etiqueta impressa no conector.',
      'Placas de vídeo novas usam um conector menor, de 16 pinos (12V-2x6), que precisa entrar até o fim. Mal encaixado ele esquenta.',
    ]],
  ],
  sata: [
    ['Dois cabos, duas funções', [
      'O cabo de dados SATA tem 7 contatos: dois pares que levam os dados, um em cada sentido, e três terras entre eles. Ele liga o disco à placa-mãe. O de energia tem 15 contatos, vem da fonte e leva 12 V, 5 V e, em algumas fontes, 3,3 V.',
      'Os dois têm formato de L, para não entrar invertido. O de dados costuma ter uma travinha de metal que estala ao encaixar.',
    ]],
    ['Velocidade', [
      'SATA III vai até 6 Gb/s. Um SSD SATA bom fica perto disso, uns 550 MB/s. Um HD fica bem abaixo, porque o limite dele é o disco girando, não o cabo.',
    ]],
    ['O que costuma dar errado', [
      'Cabo de dados velho ou dobrado faz o disco sumir da BIOS de vez em quando, ou deixa o Windows travando por segundos. Trocar o cabo e mudar de porta na placa são os primeiros testes, e custam quase nada.',
    ]],
  ],
  ram: [
    ['O que ela faz', [
      'A memória RAM guarda o que está aberto agora: o sistema, os programas, as abas do navegador. Ela é muito mais rápida que o SSD, mas perde tudo quando o PC desliga. Pouca memória deixa o PC lento porque o Windows passa a usar o disco como reserva.',
    ]],
    ['Gerações não se misturam', [
      'DDR3, DDR4 e DDR5 têm o chanfro em posições diferentes e não entram no slot errado. DDR4 e DDR5 têm o mesmo número de contatos, 288, então o chanfro é o jeito de saber. Notebook usa o formato SO-DIMM, menor.',
      'A etiqueta traz a capacidade e a velocidade, como "8GB DDR4 3200". Pentes de velocidades diferentes funcionam juntos, mas todos passam a rodar na velocidade do mais lento.',
    ]],
    ['Dois pentes ou um', [
      'Com dois pentes iguais nos slots certos a placa usa dois canais e a memória fica mais rápida. O manual mostra quais slots usar, quase sempre o segundo e o quarto, contando a partir do processador.',
    ]],
    ['Defeitos', [
      'Contato oxidado é o mais comum: dá tela preta com as ventoinhas girando. Limpar os contatos com borracha branca resolve muitas vezes. Pente com defeito de verdade costuma dar tela azul aleatória, que aparece no teste de memória.',
    ]],
  ],
  m2: [
    ['M.2 é um formato, não uma velocidade', [
      'M.2 é o desenho do conector e do pente. Por ele pode passar um SSD SATA, com a mesma velocidade de um SSD de 2,5", ou um SSD NVMe, que usa as linhas PCIe e fica várias vezes mais rápido. Por fora os dois são parecidos.',
      'O recorte no conector, a chave, ajuda a diferenciar. SSD NVMe costuma ter só a chave M. SSD M.2 SATA costuma ter as chaves B e M, dois recortes.',
    ]],
    ['Tamanhos', [
      'Os números do nome são a largura e o comprimento em milímetros. 2280 quer dizer 22 mm por 80 mm, o mais comum. Notebooks finos às vezes usam 2242 ou 2230. A placa tem furos para o parafuso em mais de uma distância.',
    ]],
    ['Antes de comprar', [
      'Confira no manual se o slot aceita NVMe, SATA ou os dois. Em algumas placas, usar um slot M.2 desliga uma ou duas portas SATA, porque elas dividem as mesmas linhas.',
    ]],
  ],
  cmos: [
    ['Por que a placa tem uma pilha', [
      'As configurações da BIOS e o relógio ficam numa memória que precisa de um pouco de energia para não apagar. Com o PC na tomada, a energia vem dos 5 V de espera. Fora da tomada, quem segura é a pilha CR2032, de lítio, com 3 V, 20 mm de diâmetro e 3,2 mm de espessura.',
    ]],
    ['Quando trocar', [
      'Pilha boa mede perto de 3 V no multímetro. Abaixo de uns 2,8 V ela já pode falhar. O sinal mais claro é o PC voltar com a data errada toda vez que fica sem energia, ou parar pedindo F1 para continuar.',
    ]],
    ['Limpar a CMOS', [
      'Tirar a pilha por um minuto, com o PC fora da tomada, devolve a BIOS ao padrão de fábrica. Muitas placas também têm dois pinos marcados CLR_CMOS para fazer o mesmo com uma chave de fenda. Depois disso confira o modo de boot, porque algumas placas voltam para Legacy.',
    ]],
  ],
  speaker: [
    ['Para que serve', [
      'Antes de existir imagem, a placa-mãe não tem como mostrar erro na tela. O speaker resolve isso com bipes. Cada fabricante de BIOS tem uma tabela: um bipe curto costuma ser tudo certo, e sequências longas ou repetidas apontam memória, vídeo ou processador.',
    ]],
    ['Tipos', [
      'O speaker clássico é um alto-falante pequeno, ligado por um conector de 4 posições com 2 fios. Muitas placas trazem um buzzer soldado, um cilindro preto que faz o mesmo papel. Placas novas também usam luzes de diagnóstico (CPU, DRAM, VGA, BOOT) ou um visor com códigos de dois dígitos.',
    ]],
  ],
  painel: [
    ['O que chega ali', [
      'Os fios que saem da frente do gabinete terminam num conjunto de pinos no canto da placa, o painel frontal (F_PANEL ou JFP1). PWR_SW é o botão power, RESET_SW é o reset, PLED é a luz de ligado e HDLED é a luz de atividade do disco.',
    ]],
    ['Polaridade', [
      'Os botões não têm lado: os dois fios podem entrar em qualquer ordem. As luzes têm. O fio colorido costuma ser o positivo, e a placa marca o pino com +. Luz ao contrário não acende, mas não estraga nada.',
    ]],
    ['Dica', [
      'A ordem dos pinos muda de fabricante para fabricante. Tire uma foto antes de soltar qualquer fio, e confira a impressão na placa ou o manual na hora de montar.',
    ]],
  ],
  saidas: [
    ['Duas placas, dois conjuntos de saídas', [
      'As saídas de vídeo da placa-mãe usam o vídeo que vem dentro do processador. Quando o PC tem placa de vídeo dedicada, o vídeo vai por ela, e as saídas da placa-mãe ficam desligadas na maioria dos casos. Processadores sem vídeo integrado, como os Intel com F no nome e os Ryzen antigos sem G no nome, nem usam as saídas da placa-mãe.',
    ]],
    ['Tipos de conector', [
      'HDMI é o da TV e da maioria dos monitores. DisplayPort tem um canto chanfrado e uma trava, comum em monitores de computador. VGA é o azul de 15 pinos, analógico e antigo. DVI é o branco grande, entre os dois.',
      'Adaptadores de DisplayPort ou HDMI para VGA precisam converter o sinal de digital para analógico. Os mais baratos às vezes falham e parecem defeito de placa.',
    ]],
  ],
  carregador: [
    ['O que diz a etiqueta', [
      'A saída fica escrita como "OUTPUT 19,5V 3,33A". Multiplicando os dois você tem a potência, nesse caso 65 W. Para substituir um carregador, a tensão tem que ser a mesma e a corrente igual ou maior.',
      'O desenho com um círculo e os sinais de + e - mostra a polaridade do plugue. Quase todos os notebooks usam centro positivo.',
    ]],
    ['Plugues', [
      'Os plugues redondos mudam de tamanho de marca para marca, como 5,5 x 2,5 mm e 4,5 x 3,0 mm. Alguns têm um pino fino no centro que avisa ao notebook qual carregador está ligado. Se esse fio interrompe, o notebook liga mas não carrega a bateria.',
      'Notebooks mais novos carregam pela USB-C. Aí o carregador começa em 5 V e só sobe para 15 ou 20 V depois de conversar com o notebook.',
    ]],
    ['Como testar', [
      'Com o multímetro em V⎓ 20, ponta vermelha dentro do plugue e preta por fora. Leitura perto da etiqueta, mexendo no cabo perto do plugue sem o número sumir, quer dizer carregador bom. A aula de carregador mostra o passo a passo.',
    ]],
  ],
  dcjack: [
    ['Soldado ou no cabinho', [
      'Em notebooks mais antigos o DC jack é soldado direto na placa. A troca pede estação de solda e cuidado para não arrancar as trilhas. Em muitos modelos atuais ele vem num cabinho, preso na carcaça, e liga na placa por um conector. Aí a troca é só soltar e encaixar.',
    ]],
    ['Por que estraga', [
      'O plugue funciona como uma alavanca. Cada vez que alguém tropeça no fio ou usa o notebook no colo com o cabo dobrado, a força vai para o jack. Com o tempo a solda trinca ou o contato de dentro folga.',
    ]],
    ['Como ter certeza', [
      'Com carregador bom ligado, meça a tensão onde o cabinho chega na placa. Sem tensão ali, o defeito está no jack ou no cabinho. Com tensão ali e sem tensão depois da proteção de entrada, o problema já é da placa.',
    ]],
  ],
  flat: [
    ['O cabo', [
      'O cabo flat, ou FFC, é uma fita de plástico com trilhas de cobre lado a lado, muitas vezes a meio milímetro uma da outra. Ele liga partes que precisam dobrar ou ficar finas: teclado, touchpad, tela e plaquinhas como a do botão power.',
    ]],
    ['O conector ZIF', [
      'ZIF quer dizer força de inserção zero. O cabo entra solto e uma trava aperta os contatos. Existem dois tipos: a tampinha que gira para cima, presa atrás, e a gaveta que desliza para fora. Confira qual é antes de puxar.',
      'O lado azul ou mais grosso do cabo é o reforço, e fica do lado oposto aos contatos. Encaixe o cabo reto, até o fim, antes de fechar a trava.',
    ]],
    ['Defeitos', [
      'Cabo dobrado no vinco racha uma trilha e para de funcionar só aquela tecla ou aquela função. Contra a luz dá para ver a marca. Trava fechada com o cabo torto também faz mau contato.',
    ]],
  ],
  nobreak: [
    ['Como funciona', [
      'Dentro do nobreak tem uma bateria, quase sempre de chumbo-ácido selada, um carregador que mantém essa bateria cheia e um inversor, que transforma os 12 V ou 24 V da bateria de volta em tensão de tomada. Quando a energia cai, o inversor assume.',
      'A autonomia depende do que está ligado nele. Um nobreak pequeno segura um PC de escritório e um monitor por alguns minutos, o suficiente para salvar e desligar com calma.',
    ]],
    ['Como escolher o tamanho', [
      'A potência vem em VA e em watts. Some o consumo do que vai ficar ligado e deixe folga: um PC de escritório com monitor gasta perto de 100 a 200 W. Impressora a laser não vai no nobreak, porque o aquecedor dela puxa muito na hora de imprimir.',
    ]],
    ['Manutenção', [
      'A bateria é a peça que gasta. Muitos nobreaks têm um teste de bateria no botão. Se ele apita e desliga logo no teste, é hora de trocar a bateria, não o aparelho.',
    ]],
  ],
  placa: [
    ['O que ela faz', [
      'A placa-mãe liga tudo. O processador encaixa no soquete, as memórias nos slots ao lado, os SSDs M.2 direto na placa, a placa de vídeo no slot PCIe mais perto do processador. A fonte entra pelo conector de 24 pinos e pelo EPS.',
      'O chipset, um chip coberto por um dissipador, controla as portas USB, SATA e parte dos slots. O firmware fica num chip pequeno de memória, perto da bateria.',
    ]],
    ['Soquete e compatibilidade', [
      'Cada geração de processador usa um soquete, como AM4, AM5 ou LGA1700. O processador só funciona na placa do mesmo soquete, e às vezes ainda precisa de uma atualização de BIOS. O site do fabricante da placa tem a lista de processadores aceitos.',
    ]],
    ['Defeitos que dá para ver', [
      'Capacitor com o topo estufado ou vazando, marca de queimado perto dos reguladores de tensão do processador, pino torto no soquete e espaçador encostando onde não tem furo. Tudo isso aparece com uma lanterna antes de qualquer medida.',
    ]],
  ],
  disco: [
    ['HD', [
      'O HD guarda os dados em discos magnéticos que giram, lidos por uma cabeça que se move sobre eles a uma fração de milímetro. Por ter partes mecânicas, sofre com pancada, principalmente ligado. É lento para o sistema, mas ainda barato para guardar muitos arquivos.',
    ]],
    ['SSD', [
      'O SSD guarda em chips de memória flash, sem nada que se mexa. Um SSD SATA já deixa o Windows várias vezes mais rápido que um HD. O NVMe, no formato M.2, vai além.',
      'O SSD tem um limite de gravações, que aparece no SMART como porcentagem de desgaste. Em uso normal ele dura anos.',
    ]],
    ['Antes de trocar', [
      'Disco que some da BIOS de vez em quando pode ser só cabo. Disco que aparece mas deixa o Windows lento e travando precisa de um teste de SMART. E disco que aparece mas não dá partida pode ser só a combinação de MBR, GPT e modo da placa, que a aula sobre a partida explica.',
    ]],
  ],
  firmware: [
    ['O programa antes do sistema', [
      'Quando você aperta o botão, o processador começa executando um programa gravado num chip da placa-mãe: o firmware. Ele testa processador, memória e vídeo (o POST), procura um disco que saiba dar a partida e entrega o controle para o sistema.',
      'É nesse programa que você entra com Del ou F2 para mudar a ordem de boot, ver a temperatura ou ligar a virtualização.',
    ]],
    ['BIOS e UEFI', [
      'BIOS é o nome do firmware antigo, dos PCs dos anos 80 até perto de 2010. UEFI é o atual: tela com mouse, discos maiores, partida mais rápida e o Secure Boot, que só deixa iniciar sistemas assinados. Muita gente chama os dois de BIOS.',
    ]],
    ['Legacy e CSM', [
      'Placas UEFI costumam ter uma opção que imita a BIOS antiga, chamada CSM ou Legacy. Com ela ligada, a placa dá partida em discos MBR do jeito antigo. O Windows 11 exige UEFI, então o CSM precisa ficar desligado para ele.',
    ]],
  ],
  particao: [
    ['Para que serve a tabela', [
      'Um disco é uma sequência enorme de setores. A tabela de partições, gravada no começo dele, diz onde cada partição começa e termina. Sem ela o disco aparece como "não inicializado" no Gerenciamento de disco.',
    ]],
    ['MBR', [
      'O formato antigo. Aceita até quatro partições principais e não enxerga mais que 2 TB. Está ligado ao modo de partida antigo, Legacy.',
    ]],
    ['GPT', [
      'O formato atual. No Windows aceita até 128 partições, funciona com discos muito maiores e guarda uma cópia da tabela no fim do disco. É o que a partida em UEFI usa.',
    ]],
    ['Como ver qual é', [
      'No Gerenciamento de disco: botão direito no disco, Propriedades, aba Volumes, Estilo de partição. No prompt, o diskpart com list disk marca com asterisco os discos GPT.',
    ]],
  ],
  switch: [
    ['Como ele decide para onde mandar', [
      'Toda placa de rede tem um endereço físico próprio, o MAC. Quando um aparelho manda dados, o switch anota em qual porta aquele MAC apareceu. Da próxima vez que alguém mandar algo para ele, o switch entrega só naquela porta. Por isso dois computadores podem conversar sem atrapalhar os outros.',
    ]],
    ['As luzes', [
      'Cada porta tem uma ou duas luzes. Acesa fixa quer dizer que há um aparelho ligado do outro lado do cabo. Piscando quer dizer que está passando dados. Muitos modelos mudam a cor conforme a velocidade: verde para 1 Gb/s e laranja para 100 Mb/s é comum, mas cada fabricante usa um código, e o manual ou a etiqueta na frente explica.',
      'Uma porta que acende em 100 Mb/s quando o computador e o switch são de 1 Gb/s costuma indicar cabo ou conector com um par rompido. A rede funciona, só que mais devagar.',
    ]],
    ['O erro que derruba tudo', [
      'Ligar as duas pontas de um mesmo cabo no mesmo switch, ou em dois switches que já estão ligados entre si, cria um loop. Os dados ficam girando e a rede inteira fica lenta ou para. As luzes de todas as portas piscam sem parar. Switches gerenciáveis bloqueiam isso. Nos simples, ache e tire o cabo a mais.',
    ]],
    ['No dia a dia', [
      'Antes de trocar um switch, troque o cabo e a porta. Se o problema muda de porta junto com o cabo, é o cabo. Se fica na porta, é a porta. Deixe sempre algumas portas livres: são elas que você usa para testar.',
    ]],
  ],
  roteador: [
    ['O que ele faz', [
      'O roteador fica entre a rede do escritório e a internet. Do lado de fora, a porta WAN recebe o cabo do modem ou da ONU da operadora de fibra. Do lado de dentro, ele cria a rede local e entrega um endereço IP para cada aparelho que se conecta. Esse serviço se chama DHCP.',
      'Em casa e em escritório pequeno, a mesma caixa faz o papel de roteador, switch de quatro portas e Wi-Fi. Em redes maiores cada função fica num aparelho separado.',
    ]],
    ['Testes rápidos no Windows', [
      'No prompt, ipconfig mostra o endereço do computador e o gateway padrão, que é o endereço do roteador. Se o endereço começa com 169.254, o computador não conseguiu falar com o roteador: o problema é de cabo, de Wi-Fi ou do DHCP.',
      'ping seguido do endereço do roteador testa a rede local. ping 8.8.8.8 testa a saída para a internet. Se o primeiro responde e o segundo não, o problema está do roteador para fora: operadora, modem ou configuração da WAN.',
    ]],
    ['Cuidados', [
      'O botão de reset apaga tudo, inclusive a senha do Wi-Fi e o usuário da operadora. Antes de apertar, anote a configuração ou tenha os dados da operadora em mãos. A senha de administração de fábrica precisa ser trocada.',
    ]],
  ],
  patchpanel: [
    ['Para que serve', [
      'Sem o patch panel, os cabos fixos que vêm das salas iriam direto nas portas do switch. Qualquer troca de switch obrigaria a mexer nos cabos da parede. Com ele, o cabo fixo fica parado atrás do painel e só os patch cords da frente mudam de lugar.',
    ]],
    ['Como os cabos entram', [
      'Atrás de cada porta tem um bloco com oito fendas, uma para cada fio, com as cores impressas nos padrões T568A e T568B. O fio é empurrado na fenda com uma ferramenta de inserção, que corta a sobra. Não precisa descascar: a própria fenda corta o isolamento e faz o contato.',
    ]],
    ['Etiquetas', [
      'O número da porta no patch panel e o número da tomada na sala precisam ser iguais. Uma planilha simples, com o número, a sala e o que está ligado, economiza horas na próxima vez que alguém disser que a rede caiu.',
    ]],
  ],
  cabo: [
    ['Por que os fios são trançados', [
      'Os oito fios vêm em quatro pares, cada par enrolado um no outro. Cada par leva o sinal ida e volta, e a trança faz a interferência de fora atingir os dois fios igual, o que permite cancelar o ruído na chegada. Por isso, ao crimpar, destrance só o necessário: a norma pede no máximo uns 13 mm destrançados.',
    ]],
    ['Quantos pares são usados', [
      'A 100 Mb/s a rede usa só dois pares, os dos pinos 1, 2, 3 e 6. A 1 Gb/s usa os quatro. Um cabo com o par azul ou o marrom rompido funciona a 100 Mb/s e parece bom, mas fica dez vezes mais lento.',
    ]],
    ['Testar', [
      'Um testador de cabo simples tem duas partes, uma em cada ponta, e acende as luzes de 1 a 8 em sequência. Luz faltando é fio aberto. Luzes fora de ordem são fios trocados. Ele não mede qualidade: um cabo pode passar no testador e ainda falhar a 1 Gb/s.',
    ]],
    ['Limites', [
      'O caminho inteiro, com os patch cords, vai até 100 metros. Acima disso o sinal enfraquece e aparecem quedas. Também não vale passar cabo de rede junto com fios de energia no mesmo eletroduto.',
    ]],
  ],
  tomada: [
    ['O keystone', [
      'O conector de dentro da tomada se chama keystone. Ele encaixa no espelho por pressão e recebe o cabo fixo por trás, da mesma forma que o patch panel: fio na fenda, empurrado com a ferramenta de inserção.',
    ]],
    ['No dia a dia', [
      'Quando um ponto para de funcionar, teste a tomada antes de culpar o computador: ligue um notebook nela com outro patch cord. Se continuar sem rede, vá ao rack e confira a porta com o mesmo número. Se o keystone estiver solto dentro da caixa, recoloque antes de qualquer teste.',
    ]],
  ],
  rack: [
    ['Medidas', [
      'A largura útil de todo rack é 19 polegadas, cerca de 48 cm, e é por isso que qualquer equipamento de rack encaixa em qualquer rack. A altura é contada em U, de 4,45 cm cada. Um rack de 12U tem espaço para doze equipamentos de 1U.',
    ]],
    ['Organização', [
      'Uma ordem comum, de cima para baixo: patch panel, organizador de cabos, switch, de novo patch panel e switch se houver mais, roteador numa bandeja e o nobreak embaixo, por ser pesado. Patch cords curtos e de cores diferentes por tipo de uso (computadores, câmeras, telefones) ajudam a achar as coisas.',
    ]],
    ['Ventilação', [
      'Switch e roteador esquentam. Rack fechado sem ventilador no teto, ou com a porta encostada na parede, faz os equipamentos travarem no verão. Deixe espaço atrás e não coloque nada em cima do rack.',
    ]],
  ],
};
