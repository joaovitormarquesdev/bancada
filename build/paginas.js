// Gera uma página HTML por rota depois do build, com o texto da aula já escrito.
// Buscadores e IAs que não rodam JavaScript leem isso; no navegador, o app remove o #pre e assume.
import fs from 'node:fs';
import path from 'node:path';
import { TRILHAS, MODULOS, SECAO_MOD } from '../src/catalogo.js';
import { SITE, caminhoDe } from '../src/caminhos.js';
import { TERMOS } from '../src/glossario.js';
import { FIG, PECAS } from '../src/ilustra.js';
import { DETALHE } from '../src/pecasDetalhe.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = s => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const link = (rota, nome) => `<a href="${caminhoDe(rota)}">${esc(nome)}</a>`;
// #rota vira o endereço público
const LINKS = [/href="#([^"]+)"/g, (tudo, r) => caminhoDe(r) ? `href="${caminhoDe(r)}"` : tudo];
function curto(s, max = 158) {
  s = txt(s);
  return s.length <= max ? s : s.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[,;:.\s]+$/, '') + '…';
}

// Recorta cada <section|article data-rota="..."> respeitando tags aninhadas do mesmo nome
export function extrairRotas(html) {
  const out = {};
  const abre = /<(section|article)\b[^>]*\bdata-rota="([^"]+)"[^>]*>/g;
  let m;
  while ((m = abre.exec(html))) {
    const tags = new RegExp(`<(/?)${m[1]}\\b[^>]*>`, 'g');
    tags.lastIndex = abre.lastIndex;
    let nivel = 1, t;
    while (nivel && (t = tags.exec(html))) nivel += t[1] ? -1 : 1;
    if (nivel) throw new Error(`Seção sem fechamento: ${m[2]}`);
    out[m[2]] = { classe: /\bclass="([^"]*)"/.exec(m[0])?.[1] || '', html: html.slice(abre.lastIndex, t.index) };
    abre.lastIndex = tags.lastIndex;
  }
  return out;
}

function lerRotas(raiz) {
  const src = path.join(raiz, 'src');
  const arqs = [];
  for (const d of ['home', 'paginas', 'trilhas']) {
    for (const f of fs.readdirSync(path.join(src, d), { recursive: true })) if (f.endsWith('.html')) arqs.push(path.join(src, d, f));
  }
  return Object.assign({}, ...arqs.map(a => extrairRotas(fs.readFileSync(a, 'utf8'))));
}

export function montarPaginas(raiz) {
  const rotas = lerRotas(raiz);
  const aulas = TRILHAS.flatMap(t => t.listas.flatMap(l => MODULOS[l].map(([rota, titulo, resumo]) => ({ rota, titulo, resumo, trilha: t, modulo: SECAO_MOD[l][2] }))));
  const listaAulas = l => MODULOS[l].map(([r, t, d]) => `<li>${link(r, t)}<p>${esc(d)}</p></li>`).join('');
  const listaTrilhas = `<ul>${TRILHAS.map(t => `<li>${link(t.rota, t.titulo)}<p>${esc(t.resumo)}</p></li>`).join('')}</ul>`;
  const arrumar = html => html
    .replace(/(<figure\b[^>]*data-il="([^"]+)"[^>]*>)\s*(?=<\/figure>)/g, (_, tag, id) => FIG[id]?.legenda ? `${tag}<figcaption>${esc(txt(FIG[id].legenda))}</figcaption>` : tag)
    .replace(/(<ol\b[^>]*id="(lista-[^"]+)"[^>]*>)\s*(?=<\/ol>)/g, (_, tag, id) => MODULOS[id] ? tag + listaAulas(id) : tag)
    .replace(...LINKS);
  const pagina = (rota, p) => ({ rota, caminho: caminhoDe(rota), classe: rotas[rota]?.classe || 'aula', ...p });
  const migalhas = (...itens) => ({ '@type': 'BreadcrumbList', itemListElement: itens.map(([rota, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + caminhoDe(rota) })) });
  const out = [];

  aulas.forEach((a, i) => {
    const { rota, titulo, resumo, trilha } = a;
    const viz = [aulas[i - 1], aulas[i + 1]].map(v => v?.trilha === trilha ? v : null);
    const corpo = arrumar(rotas[rota].html.replace(/<a class="volta" href="#aulas">[^<]*<\/a>/, `<a class="volta" href="${caminhoDe(trilha.rota)}">Voltar para ${esc(trilha.titulo)}</a>`)
      .replace(/<p class="onde">\s*<\/p>/, `<p class="onde">${esc(trilha.titulo)}, ${esc(a.modulo)}</p>`));
    out.push(pagina(rota, {
      titulo: `${titulo} | Bancada`, descricao: curto(resumo), tipo: 'article',
      corpo: `${corpo}<p>${esc(resumo)}</p><nav aria-label="Aulas vizinhas">${viz[0] ? `<p>Anterior: ${link(viz[0].rota, viz[0].titulo)}</p>` : ''}${viz[1] ? `<p>Próxima: ${link(viz[1].rota, viz[1].titulo)}</p>` : ''}</nav>`,
      dados: [{ '@type': 'LearningResource', name: titulo, description: resumo, url: SITE + caminhoDe(rota), inLanguage: 'pt-BR', isAccessibleForFree: true, learningResourceType: 'Aula', educationalLevel: trilha.nivel, isPartOf: { '@type': 'Course', name: trilha.titulo, url: SITE + caminhoDe(trilha.rota) } },
        migalhas(['trilhas', 'Trilhas'], [trilha.rota, trilha.titulo], [rota, titulo])],
    }));
  });

  for (const t of TRILHAS) {
    out.push(pagina(t.rota, {
      titulo: `${t.titulo} | Bancada`, descricao: curto(t.resumo), corpo: arrumar(rotas[t.rota].html),
      dados: [{ '@type': 'Course', name: t.titulo, description: t.resumo, url: SITE + caminhoDe(t.rota), inLanguage: 'pt-BR', isAccessibleForFree: true, provider: { '@type': 'Organization', name: 'Bancada', url: SITE + '/' } },
        migalhas(['trilhas', 'Trilhas'], [t.rota, t.titulo])],
    }));
  }

  const soltas = {
    inicio: ['Bancada: TI na prática no dia a dia', 'TI na prática no dia a dia: hardware, redes, Linux, servidores e chamados reais com cenas em 3D e simuladores.', listaTrilhas],
    trilhas: ['Trilhas gratuitas de TI: hardware, redes, Linux e mais | Bancada', `${TRILHAS.length} trilhas gratuitas de TI com ${aulas.length} aulas práticas: hardware, redes, Linux, servidores, segurança, Git, SQL e Docker.`, listaTrilhas],
    '3d': ['Laboratórios de TI: simuladores gratuitos | Bancada', 'Simuladores no navegador: montagem de PC e rack em 3D, BIOS, Active Directory, switch, firewall, SQL, Git, Docker, UML e terminal.', ''],
    pratica: ['Central de chamados de TI para treinar suporte | Bancada', 'Treine suporte de TI com 24 chamados reais no estilo GLPI: rede, impressora, tela preta, permissão de pasta e e-mail no spam.', ''],
    cola: ['Cola rápida de TI: comandos, portas e atalhos | Bancada', 'Comandos de Windows, Linux, rede, Git, SQL e Docker, portas TCP/UDP, padrão T568A e teclas de BIOS em uma página só.', ''],
    glossario: ['Glossário de TI em português | Bancada', `${TERMOS.length} termos de TI explicados em português simples: redes, hardware, sistema, segurança, Linux e Git.`, `<dl>${TERMOS.map(([t, , d, r]) => `<dt>${r && caminhoDe(r) ? link(r, t) : esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl>`],
    pecas: ['Guia visual de peças de computador e rede | Bancada', 'O que faz cada peça de computador e equipamento de rede, como reconhecer e o que acontece quando dá defeito.', `<ul>${PECAS.map(p => `<li>${link('peca-' + p.id, p.nome)}<p>${esc(p.texto)}</p></li>`).join('')}</ul>`],
    apoie: ['Apoie a Bancada', 'Como ajudar a Bancada, um projeto gratuito e aberto de ensino de TI: sugerir temas, avisar de erros e contribuir no GitHub.', ''],
  };
  for (const [rota, [titulo, descricao, extra]] of Object.entries(soltas)) {
    out.push(pagina(rota, { titulo, descricao, corpo: arrumar(rotas[rota].html) + extra, dados: rota === 'inicio' ? [{ '@type': 'WebSite', name: 'Bancada', url: SITE + '/', inLanguage: 'pt-BR', description: descricao }] : [] }));
  }

  const blocos = d => (d || []).map(([t, ps]) => `<h2>${esc(t)}</h2>${[].concat(ps).map(p => `<p>${esc(txt(Array.isArray(p) ? p.join(': ') : p))}</p>`).join('')}`).join('');
  for (const p of PECAS) {
    out.push(pagina('peca-' + p.id, {
      titulo: `${p.nome}: o que é e para que serve | Bancada`, descricao: curto(p.texto),
      corpo: `<p>${link('pecas', 'Voltar para as peças')}</p><h1>${esc(p.nome)}</h1><p class="lead">${esc(p.texto)}</p>${p.falha ? `<h2>Quando dá defeito</h2><p>${esc(p.falha)}</p>` : ''}${blocos(DETALHE[p.id])}<p>Ver a aula: ${link(p.aula[0], p.aula[1])}</p>`,
      dados: [migalhas(['pecas', 'Peças'], ['peca-' + p.id, p.nome])],
    }));
  }
  return out;
}

function trocar(html, de, para) {
  if (!de.test(html)) throw new Error(`index.html mudou: não achei ${de}`);
  return html.replace(de, () => para);
}

export function aplicar(modelo, p) {
  const url = SITE + p.caminho;
  const meta = (attr, nome, valor) => [new RegExp(`<meta ${attr}="${nome}" content="[^"]*">`), `<meta ${attr}="${nome}" content="${esc(valor)}">`];
  let h = trocar(modelo, /<title>[^<]*<\/title>/, `<title>${esc(p.titulo)}</title>`);
  for (const [de, para] of [
    meta('name', 'description', p.descricao), meta('property', 'og:title', p.titulo), meta('property', 'og:description', p.descricao),
    meta('property', 'og:url', url), meta('property', 'og:type', p.tipo || 'website'),
    [/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`],
  ]) h = trocar(h, de, para);
  if (p.dados.length) {
    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': p.dados }).replace(/</g, '\\u003c');
    h = trocar(h, /<\/head>/, `<script type="application/ld+json">${json}</script>\n</head>`);
  }
  return trocar(h, /<main id="conteudo" tabindex="-1">/, `<main id="conteudo" tabindex="-1"><div id="pre"><section class="${p.classe}">${p.corpo}</section></div>`).replace(...LINKS);
}

export function paginasEstaticas() {
  let cfg;
  return {
    name: 'bancada-paginas', apply: 'build',
    configResolved(c) { cfg = c; },
    closeBundle() {
      const dist = path.resolve(cfg.root, cfg.build.outDir);
      const modelo = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
      const paginas = montarPaginas(cfg.root);
      const gravar = (rel, s) => { const f = path.join(dist, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
      for (const p of paginas) gravar(path.join(p.caminho, 'index.html'), aplicar(modelo, p));
      gravar('404.html', aplicar(modelo, { caminho: '/', titulo: 'Página não encontrada | Bancada', descricao: 'Esta página não existe.', classe: 'aula', dados: [], corpo: '<h1>Página não encontrada</h1><p><a href="/trilhas">Ver todas as trilhas</a></p>' }).replace('</head>', '<meta name="robots" content="noindex">\n</head>'));
      gravar('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paginas.map(p => `<url><loc>${SITE}${p.caminho}</loc></url>`).join('\n')}\n</urlset>\n`);
      gravar('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
      gravar('llms.txt', `# Bancada\n\n> Site gratuito em português para aprender TI na prática, com aulas, cenas em 3D, simuladores e chamados reais.\n\n${TRILHAS.map(t => `## ${t.titulo}\n\n${t.resumo}\n\n${t.listas.flatMap(l => MODULOS[l]).map(([r, n, d]) => `- [${n}](${SITE}${caminhoDe(r)}): ${d}`).join('\n')}`).join('\n\n')}\n`);
      cfg.logger.info(`${paginas.length} páginas estáticas, sitemap.xml, robots.txt e llms.txt`);
    },
  };
}
