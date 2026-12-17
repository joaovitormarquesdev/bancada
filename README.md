<p align="center">
  <img src="docs/banner.svg" alt="Bancada: introdução à TI prática para o dia a dia" width="100%">
</p>

<p align="center">
  <a href="https://bancada-three-ebon.vercel.app"><img alt="Abrir o site" src="https://img.shields.io/badge/abrir%20o%20site-bancada-5753c9?style=for-the-badge"></a>
</p>

<p align="center">
  <img alt="Idioma" src="https://img.shields.io/badge/idioma-português-f5c84b?style=flat-square">
  <img alt="Seções" src="https://img.shields.io/badge/trilhas-6%20trilhas-23263a?style=flat-square">
  <img alt="Aulas" src="https://img.shields.io/badge/aulas-39%20%2B%20prática-23263a?style=flat-square">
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

Quem está iniciando na TI logo esbarra na mesma situação: "o computador não liga", "a rede caiu", "precisa formatar sem perder nada". Os vídeos mostram alguém resolvendo, mas quase nunca explicam o porquê de cada passo.

A Bancada é um site gratuito feito para ensinar na prática, como numa conversa com um amigo. Cada assunto junta teoria bem explicada, cenas em 3D para explorar, simuladores interativos (terminal Windows/Linux, BIOS/UEFI, VLAN, controladora Wi-Fi) e casos reais do dia a dia para treinar.

## O que tem no site

O conteúdo é organizado em **seis trilhas independentes**, além da seção **Prática** (casos reais para investigar), do **Guia de peças**, do **Glossário** (com cartões estilo Wikipedia ao passar o mouse nas palavras) e da **busca global (`Ctrl+K`)**.

| Trilha | O que você aprende |
| --- | --- |
| **Manutenção** | Computadores de mesa (fonte ATX pelo conector de 24 pinos, tela preta, bipes, UEFI/Legacy, MBR/GPT, tela azul) e notebooks (diagnóstico guiado, carregador, DC jack e botão power medindo na placa) |
| **Rede e infraestrutura** | Equipamentos em página corrida com índice (switch, roteador, access point em 3D, patch panel, nobreak com calculadora de VA/W, rack e servidor), escritório em 3D, crimpagem em T568A com alicate de passagem, VLANs, andar de empresa em 3D, controladora Wi-Fi e planejamento |
| **Comandos e Linux** | Prompt do Windows (`cmd`) e Linux (`bash`), com laboratório interativo no navegador para digitar comandos e cumprir missões |
| **Formatação, Sistema e Backup** | Pendrive bootável (Rufus e Ventoy), partições, simulador clicável de BIOS/UEFI, backup sem esquecer nada, clonagem de disco e checklist de pós-formatação |
| **Começando na bancada** | O kit de ferramentas, os cuidados antes de abrir e o guia de peças por assunto com variações em escala |
| **Eletrônica para o diagnóstico** | Tensão, corrente, Lei de Ohm, LED e o multímetro amarelo, com escalas e bornes |
| **Prática** | Casos reais do dia a dia para investigar pistas, rodar diagnósticos e escolher a solução certa |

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
