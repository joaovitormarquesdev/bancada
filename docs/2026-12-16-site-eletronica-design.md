# Site de eletrônica básica (design curto)

## Intenção
Site para o João aprender eletrônica básica com aulas escritas e interativas, inspirado no visual do robotips.app (papel creme, ilustração isométrica a traço, cards numerados). Uso inicial pessoal; deve poder evoluir para público.

## Objetivos
- Página inicial com trilha em etapas numeradas.
- Etapa 1 "Eletrônica do zero" com 5 aulas: tensão/corrente/resistência, Lei de Ohm, LED e resistor, série e paralelo, multímetro.
- Cada aula: texto curto em 2ª pessoa, desenho do circuito, interativo, aviso de segurança quando couber, 3 perguntas, lista de peças.
- Glossário.

## Não objetivos
- Vídeos, login, backend, progresso salvo no servidor.
- Etapas 2 a 6 com conteúdo (aparecem como "em breve").

## Anti-objetivos
- Copiar ilustrações, nome ou marca do robotips.
- Conteúdo técnico errado.

## Restrições
- Uma página HTML autocontida, publicada como artifact. Depois migra para GitHub/Vercel.
- Ilustrações originais desenhadas em SVG/código.
- Acessível: navegação por teclado, contraste, texto alternativo.

## Abordagens
1. HTML único com navegação por hash (escolhida): rápido, sem build, fácil migrar.
2. Next.js já na Vercel: melhor para crescer, mas exagero agora.
3. Documento estático (Docs): sem interativos, foge da proposta.

## Decisões
Tudo acima aprovado pelo usuário em 2026-12-16. Nome do site e detalhes visuais ficam a critério do builder.
