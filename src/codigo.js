// Colore os blocos <pre data-lg="ts"> com as cores do tema escuro do VS Code.
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
export const NOMES = { ts: 'TypeScript', js: 'JavaScript', java: 'Java', py: 'Python', sql: 'SQL', sh: 'Terminal', ps: 'PowerShell', cmd: 'Prompt de Comando', docker: 'Dockerfile', yaml: 'YAML', json: 'JSON', http: 'HTTP', nginx: 'Nginx', conf: 'Arquivo de configuração', ios: 'Terminal do switch', redis: 'Redis', md: 'Markdown', mermaid: 'Mermaid', txt: '' };
// Cada regra: [expressão grudada na posição, cor, condição sobre o que veio antes na mesma linha]
const R = (re, cor, antes) => [new RegExp(re.source, 'y' + re.flags), cor, antes];
const INI = /^\s*$/, SOLTO = /(^|\s)$/, COMANDO = /(^|[|;&]|\bsudo|^\$)\s*$/;
const ASPAS = R(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/, 'str'), NUM = R(/\b\d[\d_.]*\b/, 'num'), RESTO = R(/[\p{L}_$][\p{L}\w$]*/u, ''), CERQUILHA = R(/#.*/, 'com', SOLTO);
const TIPO = R(/\b[A-Z]\w*\b/, 'tip'), FUN = R(/[A-Za-z_$][\w$]*(?=\s*\()/, 'fun'), VAR = R(/[\p{L}_$][\p{L}\w$]*/u, 'var');
const SCRIPT = [R(/\/\/.*|\/\*[\s\S]*?\*\//, 'com'), R(/`(?:\\.|[^`\\])*`/, 'str'), ASPAS,
  R(/\b(?:if|else|return|throw|for|while|switch|case|default|break|try|catch|import|from|export|await)\b/, 'flu'),
  R(/\b(?:class|interface|abstract|extends|implements|private|public|protected|static|readonly|override|constructor|const|let|function|new|this|super|get|set|async|type|true|false|null|undefined|typeof|of|in)\b/, 'pal'),
  R(/\b(?:number|string|boolean|void|unknown|any)\b/, 'tip'), NUM, TIPO, FUN, VAR];
const LINHA_CMD = [ASPAS, R(/\$\w+|%\w+%|\$\{[^}]*\}/, 'var'), R(/--?[\w?][\w-]*/, 'par', SOLTO), R(/\/[A-Za-z]+\b/, 'par', SOLTO)];
const REGRAS = {
  ts: SCRIPT, js: SCRIPT,
  java: [R(/\b(?:final|String|List)\b/, 'tip'), ...SCRIPT],
  py: [CERQUILHA, ASPAS, R(/@\w+/, 'fun'), R(/\b(?:from|import|return|if|else|raise)\b/, 'flu'), R(/\b(?:class|def|self|None|True|False)\b/, 'pal'), NUM, FUN, TIPO, VAR],
  sql: [R(/--.*/, 'com'), ASPAS, R(/\b(?:INT|INTEGER|VARCHAR|CHAR|BOOLEAN|DECIMAL|NUMERIC|DATE|TIMESTAMPTZ?|TEXT|SERIAL|UUID)\b/i, 'tip'),
    R(/\b(?:COUNT|SUM|AVG|MIN|MAX|NOW|COALESCE|ROUND)(?=\s*\()/i, 'fun'),
    R(/\b(?:SELECT|FROM|WHERE|AND|OR|NOT|NULL|IN|IS|LIKE|BETWEEN|AS|ON|INNER|LEFT|RIGHT|CROSS|JOIN|GROUP|ORDER|BY|HAVING|LIMIT|ASC|DESC|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|EXTENSION|IF|EXISTS|PRIMARY|FOREIGN|KEY|REFERENCES|UNIQUE|DEFAULT|CHECK|GENERATED|ALWAYS|IDENTITY|USING|WITH|CASE|WHEN|THEN|ELSE|END|BEGIN|COMMIT|ROLLBACK|EXPLAIN|ANALYZE|DISTINCT|TRUE|FALSE|ALTER|DROP|COLUMN|CASCADE|UNION|ALL)\b/i, 'pal'), NUM, R(/[a-z_]\w*(?=\()/i, 'fun'), VAR],
  sh: [CERQUILHA, ...LINHA_CMD, R(/\bsudo\b/, 'pal'), R(/[\w./-]+/, 'fun', COMANDO), R(/[|><&;\\]+/, 'pal'), R(/[^\s|><&;"'\\]+/, '')],
  ps: [CERQUILHA, ...LINHA_CMD, R(/\b[A-Z]\w+-[A-Z]\w+\b/, 'fun'), R(/[|{}]/, 'pal'), NUM, RESTO],
  cmd: [R(/::.*/, 'com', INI), ...LINHA_CMD, R(/[\w.-]+/, 'fun', INI), R(/[^\s"']+/, '')],
  ios: [R(/[a-z-]+/, 'fun', INI), NUM, R(/[^\s\d]\S*/, 'var')],
  docker: [CERQUILHA, R(/[A-Z]+/, 'pal', INI), R(/\bAS\b/, 'pal'), ...LINHA_CMD, R(/[^\s"']+/, '')],
  yaml: [CERQUILHA, ASPAS, R(/[\w.-]+(?=:(?:\s|$))/m, 'pal'), R(/\$\{[^}]*\}/, 'var'), R(/\b(?:true|false)\b/, 'pal'), R(/[^\s"'#[\]{},:]+/, 'str')],
  json: [R(/\/\/.*/, 'com'), R(/"(?:\\.|[^"\\])*"(?=\s*:)/, 'var'), ASPAS, R(/\b(?:true|false|null)\b/, 'pal'), NUM],
  http: [CERQUILHA, R(/\b(?:GET|POST|PUT|PATCH|DELETE)\b/, 'fun', INI), R(/HTTP\/[\d.]+/, 'pal'), R(/\b[1-5]\d\d [A-Z][\w ]*/, 'num'), R(/"[^"\n]*"(?=\s*:)/, 'var'), ASPAS, R(/[\w-]+(?=: )/, 'var', INI), R(/\b(?:true|false|null)\b/, 'pal'), R(/[^\s"{}[\],]+/, '')],
  nginx: [CERQUILHA, ASPAS, R(/[a-z_]+/, 'pal', INI), R(/\$\w+/, 'var'), R(/[^\s;{}"']+/, '')],
  conf: [CERQUILHA, R(/\[[^\]\n]*\]/, 'pal', INI), ASPAS, R(/[\w.:-]+(?=\s*=|\s+\S)/, 'var', INI), R(/[^\s"']+/, 'str')],
  redis: [CERQUILHA, ASPAS, R(/\b[A-Z]{2,}\b/, 'pal'), NUM, R(/[^\s"']+/, 'var')],
  md: [R(/#{1,6} .*/, 'pal', INI), R(/```\w*|`[^`\n]*`/, 'str'), R(/\*\*[^*\n]+\*\*/, 'flu'), R(/!?\[[^\]\n]*\]/, 'str'), R(/[-*](?= )|\d+\.(?= )/, 'pal', INI)],
  mermaid: [ASPAS, R(/\b(?:classDiagram|stateDiagram-v2|sequenceDiagram|flowchart)\b/, 'flu'), R(/[<|*o.]*--?[->|*o.]*/, 'pal'), TIPO, RESTO],
};
export function colorir(txt, lg) {
  const regras = REGRAS[lg]; if (!regras) return esc(txt);
  let o = '', i = 0;
  fora: while (i < txt.length) {
    const linha = txt.slice(txt.lastIndexOf('\n', i - 1) + 1, i);
    for (const [re, cor, antes] of regras) {
      if (antes && !antes.test(linha)) continue;
      re.lastIndex = i; const m = re.exec(txt);
      if (m && m[0]) { o += cor ? `<span class="c-${cor}">${esc(m[0])}</span>` : esc(m[0]); i += m[0].length; continue fora; }
    }
    o += esc(txt[i++]);
  }
  return o;
}
export function colorirCodigos(raiz) {
  for (const pre of raiz.querySelectorAll('pre[data-lg]:not([data-nome])')) {
    const alvo = pre.querySelector('code') || pre;
    pre.dataset.nome = NOMES[pre.dataset.lg] || ''; alvo.innerHTML = colorir(alvo.textContent, pre.dataset.lg);
  }
}
