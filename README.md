<p align="center">
  <img src="docs/banner.svg" alt="Bancada: introdução à TI prática para o dia a dia" width="100%">
</p>

<p align="center">
  <a href="https://bancada-three-ebon.vercel.app"><img alt="Abrir o site" src="https://img.shields.io/badge/abrir%20o%20site-bancada-5753c9?style=for-the-badge"></a>
</p>

<p align="center">
  <img alt="Idioma" src="https://img.shields.io/badge/idioma-português-f5c84b?style=flat-square">
  <img alt="Seções" src="https://img.shields.io/badge/seções-manutenções%20e%20guias-23263a?style=flat-square">
  <img alt="Aulas" src="https://img.shields.io/badge/aulas-31-23263a?style=flat-square">
  <img alt="Status" src="https://img.shields.io/badge/status-em%20construção-3f9b5a?style=flat-square">
</p>

<p align="center">
  <b>Introdução à TI prática para o dia a dia.</b><br>
  Testar uma fonte, achar o defeito de um notebook que não liga, crimpar um cabo de rede, saber onde encaixar as pontas do multímetro.
</p>

<p align="center">
  <img src="docs/inicio.png" alt="Página inicial da Bancada" width="90%">
</p>

---

## Do que se trata

Quem entra em suporte, assistência técnica ou faz o primeiro estágio de TI acaba ouvindo a mesma frase: "o computador não liga". Os vídeos mostram alguém resolvendo, mas quase nunca explicam por que aquele teste vem antes do outro.

A Bancada é um site gratuito que ensina o caminho. Cada teste vira um passo, com o computador em 3D, o multímetro na mesa e o visor mostrando o que você leria de verdade. A eletrônica aparece só até onde ajuda a medir e a tirar uma conclusão.

## O que tem no site

O site tem duas seções. Manutenções parte do defeito na sua frente e mostra a ordem dos testes. Guias explica o que você precisa saber para as manutenções darem certo.

| Seção | Assunto | O que você aprende |
| --- | --- | --- |
| Manutenções | **Computadores de mesa** | Testar a fonte pelo conector de 24 pinos, tela preta, bipes, UEFI e Legacy, discos MBR e GPT, tela azul e PC que desliga sozinho |
| Manutenções | **Notebooks** | Roteiro de diagnóstico, carregador, entrada de energia e botão power, medindo na placa |
| Guias | **Começando na bancada** | O kit de ferramentas, os cuidados antes de abrir e o guia de peças por assunto (energia, placa-mãe, memória e discos, sistema, vídeo e rede), com as variações de cada peça |
| Guias | **Rede e infraestrutura** | Em três partes. Os equipamentos, um por página (switch, roteador, access point em 3D, patch panel, nobreak com VA, W e fator de potência, rack e servidor), cada um com como funciona, tipos, dúvidas e uso na empresa. Depois tudo junto no escritório em 3D, a crimpagem em T568A e os testes no prompt. Por fim a empresa: VLANs com uma tela de switch para configurar e o planejamento de uma rede |
| Guias | **Eletrônica para o diagnóstico** | Tensão, corrente, Lei de Ohm, LED e o multímetro amarelo, com escalas e bornes |

<p align="center">
  <img src="docs/aula-fonte.png" alt="Aula animada medindo os 12 V da fonte ATX" width="49%">
  <img src="docs/pecas.png" alt="Página de peças do dia a dia" width="49%">
</p>

## Como as aulas funcionam

Nas aulas animadas a explicação fica ao lado da cena 3D, na mesma tela: o texto do passo, um desenho de apoio, os cuidados e o estado de cada peça. Você avança com **Próximo** ou clicando no número do passo, e a câmera vai até a peça.

Cada aula animada tem um seletor de **defeito simulado**. Dá para refazer o teste com uma fonte que não liga ou com o cabinho do DC jack partido e comparar a leitura. O último passo explica o que a medida diz em cada caso.

As aulas de texto trazem desenhos das peças e quadros numerados para os procedimentos: reencaixar a memória, limpar a CMOS, trocar a pasta térmica.

<p align="center">
  <img src="docs/passos-memoria.png" alt="Sequência desenhada para reencaixar a memória" width="80%">
</p>

## Como apoiar

Abra uma issue com um erro que encontrou ou uma aula que faltou: há modelos prontos para os dois. A página [Apoie](https://bancada-three-ebon.vercel.app/#apoie) do site explica o passo a passo e lista as ideias que mais ajudariam.

## Segurança

Todas as medidas do site são feitas em tensão baixa, depois da fonte ou do carregador. A Bancada não ensina a abrir fonte nem a mexer na rede elétrica: os capacitores de entrada guardam tensão da tomada por minutos depois de desligados.

## Créditos

Os vídeos indicados nas aulas são de outros canais. Eles tocam pelo player do YouTube, com o nome do autor ao lado. Os textos, os desenhos e os modelos 3D foram feitos para o projeto.

<p align="center">
  Feito em Palmas, TO, por <a href="https://github.com/joaovitormarquesdev">João Vitor Marques</a>.
</p>
