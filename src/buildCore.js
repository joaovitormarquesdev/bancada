// docker build de mentira com cache de verdade: cada passo só é reaproveitado se tudo antes dele for igual.
export const LINHAS = {
  from: 'FROM node:24 AS builder', workdir: 'WORKDIR /app', pkg: 'COPY package*.json ./', ci: 'RUN npm ci', tudo: 'COPY . .', build: 'RUN npm run build', cmd: 'CMD ["npm", "run", "preview"]',
  from2: 'FROM nginx:1.27-alpine', dist: 'COPY --from=builder /app/dist /usr/share/nginx/html',
};
export const IGNORA = ['node_modules', '.git', '.env'];
const PESO = { node_modules: 380, '.git': 31, '.env': 0.001 }, RUIM = ['from', 'workdir', 'tudo', 'ci', 'build', 'cmd'], BOM = ['from', 'workdir', 'pkg', 'ci', 'tudo', 'build', 'cmd'];
export const MISSOES_BUILD = [
  { titulo: 'Um minuto por vírgula', pedido: 'Mudar uma linha do código refaz o npm ci inteiro. Deixe o build rápido quando só o código muda.', linhas: RUIM, ignora: ['node_modules', '.git', '.env'], porque: 'O npm ci agora só depende do package.json, que quase nunca muda.', dicas: ['Edite o App.jsx, rode o build e veja qual é a primeira linha que não saiu do cache.', 'O npm ci precisa só dos arquivos package. Copie esses antes, e o resto depois.'] },
  { titulo: 'Contexto gigante', pedido: 'Antes do primeiro passo, o Docker envia 415 MB. Baixe para menos de 10 MB.', linhas: BOM, ignora: ['.env'], porque: 'O que está no .dockerignore nem sai da sua pasta.', dicas: ['A linha "transferring context" mostra o que foi enviado. O que na pasta pesa tanto?', 'A pasta de pacotes e o histórico do Git não precisam ir para a imagem.'] },
  { titulo: 'Senha na imagem', pedido: 'Qualquer pessoa que baixar a imagem lê o arquivo .env. Tire a senha de lá.', linhas: BOM, ignora: ['node_modules', '.git'], porque: 'A senha entra só na hora de rodar, com --env-file. Como a antiga já vazou, troque também a senha.', dicas: ['Qual linha do Dockerfile leva a pasta inteira para dentro?', 'O COPY . . respeita o .dockerignore.'] },
  { titulo: 'Imagem de 1,5 GB', pedido: 'O site pronto tem 2 MB, e a imagem tem 1,5 GB. Entregue só o necessário, com menos de 100 MB.', linhas: BOM, ignora: ['node_modules', '.git', '.env'], porque: 'O Node ficou no primeiro estágio, que é jogado fora. Na imagem final só há o nginx e os arquivos prontos.', dicas: ['Para mostrar o site pronto, um servidor web basta. Comece um segundo estágio depois do build.', 'Adicione o FROM do nginx e, depois dele, o COPY que busca a pasta dist no builder. O CMD do npm não tem mais função.'] },
];
export const novoBuild = i => ({ i, linhas: [...MISSOES_BUILD[i].linhas], ignora: new Set(MISSOES_BUILD[i].ignora), v: { src: 1, pkg: 1 }, cache: new Set(), ultimo: null });
export function construir(e) {
  const passos = [], ctx = 4 + IGNORA.reduce((s, x) => s + (e.ignora.has(x) ? 0 : PESO[x]), 0), novos = [], tem = {}; let chave = '', erro = '', mb = 0, env = false, est = 0, stageDist = false;
  const mud = `s${e.v.src}p${e.v.pkg}i${[...e.ignora].sort()}`;
  for (const [n, id] of e.linhas.entries()) {
    if (!n && id !== 'from' && id !== 'from2') { erro = 'dockerfile parse error on line 1: no build stage in current context'; break; }
    let seg = 0.1;
    if (id === 'from') { chave = 'node'; mb = 1120; env = false; est++; seg = 9; Object.keys(tem).forEach(k => delete tem[k]); }
    else if (id === 'from2') { stageDist = !!tem.dist; chave = 'nginx'; mb = 48; env = false; est++; seg = 3; Object.keys(tem).forEach(k => delete tem[k]); tem.nginx = true; }
    else if (id === 'pkg') { tem.pkg = true; }
    else if (id === 'tudo') { tem.pkg = tem.src = true; if (!e.ignora.has('node_modules')) { tem.mod = true; seg = 8.4; mb += tem.ci ? 0 : 380; } if (!e.ignora.has('.git')) mb += 31; mb += 4; env = env || !e.ignora.has('.env'); }
    else if (id === 'ci') { seg = 52.3; if (tem.nginx) erro = '/bin/sh: npm: not found'; else if (!tem.pkg) erro = 'npm error The `npm ci` command can only install with an existing package-lock.json'; else { if (!tem.mod) mb += 380; tem.mod = tem.ci = true; } }
    else if (id === 'build') { seg = 11.8; if (tem.nginx) erro = '/bin/sh: npm: not found'; else if (!tem.pkg) erro = 'npm error enoent Could not read package.json'; else if (!tem.mod) erro = 'sh: 1: vite: not found'; else if (!tem.src) erro = 'error during build: Could not resolve entry module "index.html"'; else { tem.dist = true; mb += 2; } }
    else if (id === 'dist') { if (!e.linhas.slice(0, n).includes('from')) erro = 'failed to solve: builder: pull access denied, repository does not exist'; else if (!(stageDist || tem.dist)) erro = 'failed to calculate checksum: "/app/dist": not found'; else { mb += 2; tem.final = tem.nginx; } }
    chave += `|${id}`; if (id === 'pkg') chave += `p${e.v.pkg}`; if (id === 'tudo') chave += mud; if (id === 'dist') chave += mud;
    if (erro) { passos.push({ id, erro: true, seg: 0.6 }); break; }
    const c = e.cache.has(chave); passos.push({ id, cache: c, seg: c ? 0 : seg }); novos.push(chave);
  }
  novos.forEach(k => e.cache.add(k));
  const envio = ctx > 10 ? ctx / 45 : 0.1, r = { passos, erro, ctx, envio, total: envio + passos.reduce((s, p) => s + p.seg, 0), mb: Math.round(mb), env, npm: passos.find(p => p.id === 'ci'), soSrc: e.ultimo && e.ultimo.v.src !== e.v.src && e.ultimo.v.pkg === e.v.pkg, cmdQuebrado: est > 1 && e.linhas.lastIndexOf('cmd') > e.linhas.lastIndexOf('from2') && e.linhas.includes('from2'), final: !!tem.final, pronto: !!(tem.dist || tem.final), v: { ...e.v } };
  e.ultimo = r; return r;
}
export function venceuBuild(i, r) { if (!r || r.erro || !r.pronto) return false; return [() => r.soSrc && r.npm?.cache, () => r.ctx < 10, () => !r.env, () => r.mb < 100 && r.final && !r.cmdQuebrado][i](); }
