// Roteiro de diagnóstico de notebook, pergunta por pergunta.
// Cada pergunta tem a resposta "sim" e "não"; cada fim diz o que fazer e qual aula ajuda.
// `cena` descreve o que a bancada 3D mostra naquele passo.
export const INICIO = 'sinal';

export const PASSOS = {
  sinal: {
    pergunta: 'Ao apertar o power, o notebook dá algum sinal de vida?',
    ajuda: 'Sinal de vida é qualquer reação: LED de energia acende, ventoinha gira, teclado acende, faz barulho.',
    sim: 'imagem', nao: 'tomada',
    cena: { tampa: 'aberta', tela: 'off', led: false, carregador: true },
  },
  tomada: {
    pergunta: 'Você já testou outra tomada e outro cabo de força?',
    ajuda: 'Régua desligada, tomada sem energia e cabo partido explicam muito notebook "morto". É o teste mais barato.',
    sim: 'carregador', nao: 'fimTomada',
    cena: { tampa: 'aberta', tela: 'off', led: false, carregador: true },
  },
  carregador: {
    pergunta: 'O carregador entrega a tensão da etiqueta (perto de 19 V) medida no plugue?',
    ajuda: 'Com o multímetro em V⎓ 20, ponta vermelha no centro do plugue e preta na parte de fora. A aula do carregador mostra como.',
    sim: 'bateria', nao: 'fimCarregador',
    cena: { tampa: 'aberta', tela: 'off', led: false, carregador: true, medir: true },
  },
  bateria: {
    pergunta: 'Tirando a bateria e ligando só no carregador, ele continua sem sinal?',
    ajuda: 'Bateria em curto pode derrubar o carregador. Em modelo com bateria interna, desconecte o cabo dela na placa com o notebook fora da tomada.',
    sim: 'jack', nao: 'fimBateria',
    cena: { tampa: 'aberta', tela: 'off', led: false, carregador: true, bateriaFora: true },
  },
  jack: {
    pergunta: 'O conector de carga (DC jack) está firme e a tensão chega até a placa?',
    ajuda: 'Conector folgado, queimado ou com solda trincada impede a energia de entrar. Com o notebook aberto, mede-se a tensão depois do conector.',
    sim: 'power', nao: 'fimJack',
    cena: { base: 'aberta' },
  },
  power: {
    pergunta: 'O botão power funciona? (testado com multímetro em continuidade ou pela plaquinha do botão)',
    ajuda: 'Em muitos modelos o botão fica em uma placa separada, ligada por cabo flat. Cabo solto ou botão gasto parecem "placa morta".',
    sim: 'fimPlacaSemVida', nao: 'fimPower',
    cena: { tampa: 'aberta', tela: 'off', led: false, carregador: true },
  },
  imagem: {
    pergunta: 'Aparece imagem na tela do notebook?',
    ajuda: 'Olhe bem de perto com uma lanterna: às vezes a imagem existe, mas a luz de fundo da tela apagou.',
    sim: 'windows', nao: 'externo',
    cena: { tampa: 'aberta', tela: 'off', led: true, carregador: true },
  },
  externo: {
    pergunta: 'Ligando um monitor ou TV pelo HDMI, aparece imagem nele?',
    ajuda: 'Esse teste separa o problema: se o monitor externo mostra imagem, o notebook está funcionando e o defeito está na tela, no cabo flat ou na luz de fundo.',
    sim: 'fimTela', nao: 'capslock',
    cena: { tampa: 'aberta', tela: 'off', led: true, carregador: true, monitor: true },
  },
  capslock: {
    pergunta: 'Você limpou os contatos da memória RAM e resetou a BIOS?',
    ajuda: 'Memória com contato oxidado é causa comum de "liga e não dá vídeo". Limpe os contatos com borracha branca e álcool isopropílico, troque de slot e teste um pente por vez.',
    sim: 'fimPlacaVideo', nao: 'fimMemoria',
    cena: { base: 'aberta', destaque: 'ram' },
  },
  windows: {
    pergunta: 'O Windows carrega até a área de trabalho?',
    ajuda: 'Se a imagem aparece mas fica no logo, reinicia sozinho ou cai na tela de reparo, a resposta é não.',
    sim: 'estavel', nao: 'ssdBios',
    cena: { tampa: 'aberta', tela: 'logo', led: true, carregador: true },
  },
  ssdBios: {
    pergunta: 'O SSD ou HD aparece na BIOS?',
    ajuda: 'Entre na BIOS (geralmente F2, Del ou F10 ao ligar) e procure o disco na tela principal ou na de boot.',
    sim: 'boot', nao: 'ssdCabo',
    cena: { tampa: 'aberta', tela: 'bios', led: true, carregador: true },
  },
  ssdCabo: {
    pergunta: 'Conferiu o encaixe do SSD e testou ele em outro computador?',
    ajuda: 'SSD solto no conector ou com o parafuso faltando some da BIOS. Testar em outro PC (ou em um case USB) mostra se o defeito é dele.',
    sim: 'fimSsd', nao: 'fimSsdCabo',
    cena: { base: 'aberta', destaque: 'ssd' },
  },
  boot: {
    pergunta: 'As configurações de boot estão certas? (modo UEFI ou Legacy, SATA em AHCI, ordem de boot)',
    ajuda: 'Reset de BIOS ou troca de bateria da placa pode mudar o modo de boot, e o Windows instalado deixa de ser encontrado.',
    sim: 'fimWindows', nao: 'fimBoot',
    cena: { tampa: 'aberta', tela: 'bios', led: true, carregador: true },
  },
  estavel: {
    pergunta: 'Ele fica estável no uso, sem travar, desligar ou dar tela azul?',
    ajuda: 'Use por uns minutos com programas abertos. Notebook que desliga sozinho costuma ser temperatura; tela azul costuma ser disco, memória ou driver.',
    sim: 'fimOk', nao: 'temperatura',
    cena: { tampa: 'aberta', tela: 'windows', led: true, carregador: true },
  },
  temperatura: {
    pergunta: 'O desligamento acontece quando ele esquenta (jogo, vídeo, muitas abas)?',
    ajuda: 'Ventoinha com poeira e pasta térmica seca fazem o processador passar do limite e o notebook desliga para se proteger.',
    sim: 'fimLimpeza', nao: 'fimDisco',
    cena: { base: 'aberta', destaque: 'fan' },
  },
};

export const FINS = {
  fimTomada: { titulo: 'Teste a energia antes do notebook', texto: 'Troque de tomada, tire a régua do caminho e teste o cabo de força. Só depois siga para o carregador.', nivel: 'aviso', cena: { tampa: 'aberta', tela: 'off', carregador: true } },
  fimCarregador: { titulo: 'O carregador é o suspeito', texto: 'Sem tensão no plugue, o problema está no carregador ou no cabo dele. Teste com outro carregador compatível (mesma tensão e corrente igual ou maior) antes de abrir o notebook.', nivel: 'aviso', aula: 'note-2', cena: { tampa: 'aberta', tela: 'off', carregador: true, medir: true } },
  fimBateria: { titulo: 'A bateria está derrubando o notebook', texto: 'Ele liga sem a bateria, então ela é o problema. Troque a bateria por uma do mesmo modelo. Não use bateria estufada.', nivel: 'aviso', cena: { tampa: 'aberta', tela: 'windows', led: true, carregador: true, bateriaFora: true } },
  fimJack: { titulo: 'Conector de carga (DC jack)', texto: 'A energia não está entrando pela placa. Conector folgado ou com solda trincada se resolve com troca do DC jack ou do cabo dele, que em muitos modelos é uma peça separada.', nivel: 'aviso', cena: { base: 'aberta' } },
  fimPower: { titulo: 'Botão power ou cabo dele', texto: 'Reencaixe o cabo flat da placa do botão. Se continuar, troque a plaquinha ou o botão. Dar um toque nos dois pinos do power com uma chave é um teste de técnico e exige cuidado.', nivel: 'aviso', cena: { tampa: 'aberta', tela: 'off', carregador: true } },
  fimPlacaSemVida: { titulo: 'Placa-mãe sem ligar', texto: 'Energia chega, botão funciona e a placa não reage. Aqui o diagnóstico vai para a placa-mãe: medição de tensões, curtos e circuito de carga. É assunto da trilha avançada.', nivel: 'perigo', cena: { base: 'aberta' } },
  fimTela: { titulo: 'Tela, cabo flat ou luz de fundo', texto: 'O notebook funciona, porque o monitor externo mostra imagem. Reencaixe o cabo flat da tela. Se a imagem aparece fraca com lanterna, a luz de fundo apagou. Sem nenhuma imagem, teste outra tela.', nivel: 'aviso', cena: { tampa: 'aberta', tela: 'fraca', led: true, carregador: true, monitor: true, monitorImagem: true } },
  fimMemoria: { titulo: 'Memória e BIOS', texto: 'Desligue da tomada, tire a bateria, limpe os contatos da memória, troque de slot e teste um pente por vez. Depois resete a BIOS (bateria da placa ou jumper de reset).', nivel: 'aviso', cena: { base: 'aberta', destaque: 'ram' } },
  fimPlacaVideo: { titulo: 'Placa-mãe ou chip de vídeo', texto: 'Liga, mas não dá imagem nem no monitor externo, mesmo com memória testada. O próximo passo é regravar a BIOS ou investigar a placa e o chip de vídeo.', nivel: 'perigo', cena: { base: 'aberta' } },
  fimSsd: { titulo: 'SSD com defeito', texto: 'Ele não aparece nem em outro computador. Troque o SSD e reinstale o sistema. Se precisar dos arquivos, tente a recuperação antes de qualquer formatação.', nivel: 'perigo', cena: { base: 'aberta', destaque: 'ssd' } },
  fimSsdCabo: { titulo: 'Reencaixe e teste o SSD', texto: 'Tire e recoloque o SSD, confira o parafuso e, em HD de 2,5", o cabo ou a placa adaptadora. Depois teste em outro PC.', nivel: 'aviso', cena: { base: 'aberta', destaque: 'ssd' } },
  fimBoot: { titulo: 'Configuração de boot', texto: 'Acerte o modo de boot (normalmente UEFI), o SATA em AHCI e coloque o Windows Boot Manager em primeiro na ordem de boot.', nivel: 'aviso', cena: { tampa: 'aberta', tela: 'bios', led: true, carregador: true } },
  fimWindows: { titulo: 'Windows corrompido', texto: 'O disco aparece e o boot está certo, então o problema está no sistema. Tente o reparo de inicialização. Se não resolver, faça backup e reinstale.', nivel: 'aviso', cena: { tampa: 'aberta', tela: 'azul', led: true, carregador: true } },
  fimLimpeza: { titulo: 'Limpeza e pasta térmica', texto: 'Abra, limpe a ventoinha e o dissipador, troque a pasta térmica e confira se a ventoinha gira. Teste de novo com carga.', nivel: 'aviso', cena: { base: 'aberta', destaque: 'fan' } },
  fimDisco: { titulo: 'Teste disco e memória', texto: 'Rode o teste de saúde do SSD (SMART) e um teste de memória. Se os dois passarem, o suspeito vira o sistema ou um driver.', nivel: 'aviso', cena: { tampa: 'aberta', tela: 'azul', led: true, carregador: true } },
  fimOk: { titulo: 'Funcionando', texto: 'Liga, dá imagem, carrega o Windows e fica estável. Se o cliente reclamou de algo, o defeito é intermitente: anote quando acontece e teste nessa condição.', nivel: 'ok', cena: { tampa: 'aberta', tela: 'windows', led: true, carregador: true } },
};
