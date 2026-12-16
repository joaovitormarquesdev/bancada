<p align="center">
  <img src="docs/banner.svg" alt="Bancada: o básico de hardware para quem está começando na TI" width="100%">
</p>

<p align="center">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-5753c9?style=flat-square">
  <img alt="three.js" src="https://img.shields.io/badge/three.js-0.187-23263a?style=flat-square">
  <img alt="Deploy na Vercel" src="https://img.shields.io/badge/deploy-Vercel-23263a?style=flat-square">
  <img alt="Idioma" src="https://img.shields.io/badge/idioma-português-f5c84b?style=flat-square">
  <img alt="Status" src="https://img.shields.io/badge/status-em%20construção-3f9b5a?style=flat-square">
</p>

<p align="center">
  <b>Aulas passo a passo para quem está começando na TI aprender o hardware do dia a dia.</b><br>
  Testar uma fonte, achar o defeito de um notebook que não liga, saber onde encaixar as pontas do multímetro.
</p>

<p align="center">
  <img src="docs/inicio.png" alt="Página inicial da Bancada" width="90%">
</p>

---

## Sobre

A Bancada nasceu de uma dúvida comum de quem entra em suporte ou assistência técnica: o PC não liga, e agora? Os vídeos mostram alguém fazendo, mas pulam o porquê. Aqui cada teste é um passo com animação, e você vê o multímetro, as pontas e o visor mudando conforme avança.

A eletrônica aparece só até onde ajuda no diagnóstico. A ideia é entender o suficiente para medir com segurança e tirar uma conclusão, sem virar curso de engenharia.

## O que tem

| Módulo | Aulas | Destaque |
| --- | --- | --- |
| **1. Eletrônica por cima** | 5 | Tensão, corrente, Lei de Ohm, LED e o multímetro amarelo comum, com escalas e bornes |
| **2. Notebooks** | 7 | Diagnóstico guiado por fluxograma, carregador, entrada de energia (DC jack) e botão power animados |
| **3. Computadores de mesa** | 10 | Teste da fonte ATX pelo conector de 24 pinos, tela preta, bipes, BIOS, tela azul e desligamentos |
| **Peças do dia a dia** | 13 | Cada peça desenhada, com como reconhecer, o que costuma falhar e a aula onde ela é testada |

<p align="center">
  <img src="docs/aula-fonte.png" alt="Aula animada medindo os 12 V da fonte ATX" width="49%">
  <img src="docs/pecas.png" alt="Página de peças do dia a dia" width="49%">
</p>

## Como as aulas funcionam

As aulas animadas usam o mesmo formato: um passo por vez, com o botão **Próximo passo**. Cada passo move a câmera, as peças e as pontas do multímetro, e os painéis de baixo mostram o visor, onde está cada ponta e o estado da bancada.

Toda aula animada tem um seletor de **defeito simulado**. Você refaz o teste com a fonte que não parte ou com o cabinho do DC jack partido e vê o que muda na leitura. O último passo explica o que a medida quer dizer em cada caso.

As aulas de texto têm ilustrações no mesmo estilo e sequências numeradas para os procedimentos, como reencaixar a memória, limpar a CMOS e trocar a pasta térmica.

<p align="center">
  <img src="docs/passos-memoria.png" alt="Sequência ilustrada para reencaixar a memória" width="80%">
</p>

## Rodar localmente

Precisa de Node.js 20.19 ou mais novo (exigência do Vite 8).

```bash
git clone https://github.com/joaovitormarquesdev/bancada.git
cd bancada
npm install
npm run dev      # abre em http://localhost:5173
npm test         # testa a lógica do multímetro, o fluxograma e as ilustrações
npm run build    # gera a pasta dist/
```

O deploy na Vercel acontece sozinho a cada push na `main`.

## Estrutura

```
index.html              páginas do site (rotas por hash: #inicio, #fonteatx, #pecas...)
src/main.js             rotas, listas dos módulos, painéis e o motor das aulas animadas
src/logic.js            cálculos puros: Lei de Ohm, leitura do multímetro, faixa da norma ATX
src/diagnostico.js      perguntas e conclusões do diagnóstico de notebook
src/ilustra.js          ilustrações em SVG das peças e dos passo a passo
src/aulas/              uma aula animada por arquivo (dcjack, power, fonteatx) e o kit comum
src/three/              motor 3D: cena, multímetro, cabos, notebook e computador de mesa
test/                   testes em Node, sem dependências extras
```

### Criar uma aula animada

1. Crie `src/aulas/minha-aula.js` exportando `META`, `PASSOS`, `CENARIOS`, `textoDe`, `montarAula`, `paineis` e `statusDe`. Use `dcjack.js` como modelo.
2. Registre o arquivo em `ANIMADAS`, no `src/main.js`.
3. Coloque `<div data-animada="minha-aula"></div>` na página da aula, no `index.html`.

## Segurança

As aulas medem tensões baixas, depois da fonte ou do carregador. A Bancada não ensina a abrir fontes nem a mexer na rede elétrica, porque os capacitores de entrada de uma fonte guardam tensão alta mesmo depois de desligados.

## Créditos

Os vídeos indicados nas aulas são de outros canais e tocam pelo player do YouTube, com o nome do autor ao lado de cada um. Os textos, as ilustrações e os modelos 3D foram feitos para este projeto.

<p align="center">
  Feito em Palmas, TO, por <a href="https://github.com/joaovitormarquesdev">João Vitor Marques</a>.
</p>
