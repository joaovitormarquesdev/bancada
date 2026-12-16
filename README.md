# Bancada

Site de estudo de eletrônica e informática com aulas escritas e bancadas 3D interativas (three.js).

## Rodar

```bash
npm install
npm run dev     # servidor local
npm test        # testes da lógica (Lei de Ohm, LED, multímetro)
npm run build   # gera dist/
```

## Estrutura

- `index.html` - páginas (rotas por hash: `#inicio`, `#aula-1`...)
- `src/main.js` - aulas, painéis de dados, mini player, rotas
- `src/logic.js` - cálculos puros (testados em `test/`)
- `src/multimetro.js` - frente do multímetro amarelo em SVG
- `src/three/` - motor 3D (`cena.js`), peças (`pecas.js`) e montagens (`cenas.js`)

Vídeos indicados são de outros canais, exibidos pelo player do YouTube com crédito ao autor.
