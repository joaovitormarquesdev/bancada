/* Compara duas versões de um texto linha por linha.
   Cada item traz o sinal (' ', '-' ou '+'), o número da linha antes e depois, e o texto. */
export function compararLinhas(antes, depois) {
  const a = antes ? antes.split('\n') : [];
  const b = depois ? depois.split('\n') : [];
  const t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const linhas = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) linhas.push({ s: ' ', a: ++i, b: ++j, txt: b[j - 1] });
    else if (i < a.length && (j >= b.length || t[i + 1][j] >= t[i][j + 1])) linhas.push({ s: '-', a: ++i, b: '', txt: a[i - 1] });
    else linhas.push({ s: '+', a: '', b: ++j, txt: b[j - 1] });
  }
  return linhas;
}
