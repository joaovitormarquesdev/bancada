import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CASOS, AREAS } from '../src/praticaData.js';
import { CONSERTOS } from '../src/praticaConsertos.js';
import { MODULOS, TRILHAS } from '../src/catalogo.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(__dirname, '..');

// Só aulas publicadas
const ROTAS_VALIDAS = new Set(TRILHAS.flatMap((t) => t.listas).flatMap((id) => MODULOS[id]).map(([rota]) => rota).filter(Boolean));

const DIFICULDADES_VALIDAS = new Set(['Iniciante', 'Intermediário']);
const URGENCIAS_VALIDAS = new Set(['Alta', 'Média', 'Baixa']);
const TIPOS_PISTA_VALIDOS = new Set(['cmd', 'olho', 'medida']);
const ICONES_REMOTO_VALIDOS = new Set(['cmd', 'rede', 'impressora', 'painel']);
const TIPOS_REMOTO_VALIDOS = new Set(['cmd', 'painel']);
const AREAS_VALIDAS = new Set(AREAS);
const TRAVESSAO = /[—–]/;

assert.ok(Array.isArray(CASOS), 'CASOS deve ser um array');
assert.strictEqual(CASOS.length, 24, 'CASOS deve conter 24 chamados');

const idsCasos = new Set();
const numerosCasos = new Set();
let qtdRemotos = 0;
let qtdPresenciais = 0;

for (const caso of CASOS) {
  assert.ok(typeof caso.id === 'string' && caso.id.trim().length > 0, 'Caso precisa de id');
  assert.ok(!idsCasos.has(caso.id), `ID de caso duplicado: ${caso.id}`);
  idsCasos.add(caso.id);

  // Campos GLPI
  assert.ok(typeof caso.numero === 'string' && /^#\d{4}$/.test(caso.numero), `${caso.id}: numero GLPI invalido (${caso.numero})`);
  assert.ok(!numerosCasos.has(caso.numero), `Numero GLPI duplicado: ${caso.numero}`);
  numerosCasos.add(caso.numero);

  assert.ok(URGENCIAS_VALIDAS.has(caso.urgencia), `${caso.id}: urgencia invalida (${caso.urgencia})`);
  assert.ok(typeof caso.requerente === 'string' && caso.requerente.trim().length > 0, `${caso.id}: requerente vazio`);
  assert.ok(typeof caso.equipamento === 'string' && caso.equipamento.trim().length > 0, `${caso.id}: equipamento vazio`);
  assert.ok(typeof caso.categoria === 'string' && caso.categoria.trim().length > 0, `${caso.id}: categoria vazia`);
  assert.ok(typeof caso.abertura === 'string' && caso.abertura.trim().length > 0, `${caso.id}: abertura vazia`);

  // Acesso remoto
  assert.ok(caso.remoto && typeof caso.remoto === 'object', `${caso.id}: campo remoto obrigatorio`);
  assert.strictEqual(typeof caso.remoto.disponivel, 'boolean', `${caso.id}: remoto.disponivel deve ser boolean`);

  const textosRemoto = [];
  if (caso.remoto.disponivel) {
    qtdRemotos += 1;
    assert.ok(typeof caso.remoto.ferramenta === 'string' && caso.remoto.ferramenta.trim().length > 0, `${caso.id}: remoto.ferramenta vazio`);
    assert.ok(typeof caso.remoto.alvo === 'string' && caso.remoto.alvo.trim().length > 0, `${caso.id}: remoto.alvo vazio`);
    assert.ok(typeof caso.remoto.sistema === 'string' && caso.remoto.sistema.trim().length > 0, `${caso.id}: remoto.sistema vazio`);
    assert.ok(Array.isArray(caso.remoto.acoes) && caso.remoto.acoes.length >= 3, `${caso.id}: remoto.acoes precisa ter pelo menos 3 acoes`);
    textosRemoto.push(caso.remoto.ferramenta, caso.remoto.alvo, caso.remoto.sistema);

    const idsAcoes = new Set();
    for (const acao of caso.remoto.acoes) {
      assert.ok(typeof acao.id === 'string' && acao.id.trim().length > 0, `${caso.id}: acao remota sem id`);
      assert.ok(!idsAcoes.has(acao.id), `${caso.id}: id de acao remota duplicado (${acao.id})`);
      idsAcoes.add(acao.id);
      assert.ok(typeof acao.rotulo === 'string' && acao.rotulo.trim().length > 0, `${caso.id}/${acao.id}: rotulo vazio`);
      assert.ok(ICONES_REMOTO_VALIDOS.has(acao.icone), `${caso.id}/${acao.id}: icone remoto invalido (${acao.icone})`);
      assert.ok(typeof acao.telaTitulo === 'string' && acao.telaTitulo.trim().length > 0, `${caso.id}/${acao.id}: telaTitulo vazio`);
      assert.ok(typeof acao.conteudo === 'string' && acao.conteudo.trim().length > 0, `${caso.id}/${acao.id}: conteudo vazio`);
      assert.ok(TIPOS_REMOTO_VALIDOS.has(acao.tipo), `${caso.id}/${acao.id}: tipo remoto invalido (${acao.tipo})`);
      textosRemoto.push(acao.rotulo, acao.telaTitulo, acao.conteudo);
    }
  } else {
    qtdPresenciais += 1;
    assert.ok(typeof caso.remoto.motivo === 'string' && caso.remoto.motivo.trim().length > 0, `${caso.id}: remoto.motivo obrigatorio quando disponivel=false`);
    textosRemoto.push(caso.remoto.motivo);
  }

  assert.ok(typeof caso.titulo === 'string' && caso.titulo.trim().length > 0, `${caso.id}: titulo vazio`);
  assert.ok(AREAS_VALIDAS.has(caso.area), `${caso.id}: area invalida (${caso.area})`);
  assert.ok(DIFICULDADES_VALIDAS.has(caso.dificuldade), `${caso.id}: dificuldade invalida (${caso.dificuldade})`);
  assert.ok(typeof caso.cenario === 'string' && caso.cenario.trim().length > 0, `${caso.id}: cenario vazio`);
  assert.ok(typeof caso.pergunta === 'string' && caso.pergunta.trim().length > 0, `${caso.id}: pergunta vazia`);

  // Pistas: minimo 3
  assert.ok(Array.isArray(caso.pistas) && caso.pistas.length >= 3, `${caso.id}: precisa ter pelo menos 3 pistas`);
  const idsPistas = new Set();
  for (const pista of caso.pistas) {
    assert.ok(typeof pista.id === 'string' && pista.id.trim().length > 0, `${caso.id}: pista sem id`);
    assert.ok(!idsPistas.has(pista.id), `${caso.id}: id de pista duplicado (${pista.id})`);
    idsPistas.add(pista.id);
    assert.ok(typeof pista.acao === 'string' && pista.acao.trim().length > 0, `${caso.id}/${pista.id}: acao vazia`);
    assert.ok(typeof pista.resultado === 'string' && pista.resultado.trim().length > 0, `${caso.id}/${pista.id}: resultado vazio`);
    if (pista.tipo !== undefined) {
      assert.ok(TIPOS_PISTA_VALIDOS.has(pista.tipo), `${caso.id}/${pista.id}: tipo invalido (${pista.tipo})`);
    }
  }

  // Opcoes: exatamente 4, exatamente 1 correta, feedbacks nao vazios
  assert.ok(Array.isArray(caso.opcoes) && caso.opcoes.length === 4, `${caso.id}: precisa ter exatamente 4 opcoes`);
  const idsOpcoes = new Set();
  let corretas = 0;
  for (const op of caso.opcoes) {
    assert.ok(typeof op.id === 'string' && op.id.trim().length > 0, `${caso.id}: opcao sem id`);
    assert.ok(!idsOpcoes.has(op.id), `${caso.id}: id de opcao duplicado (${op.id})`);
    idsOpcoes.add(op.id);
    assert.ok(typeof op.texto === 'string' && op.texto.trim().length > 0, `${caso.id}/${op.id}: texto vazio`);
    assert.ok(typeof op.feedback === 'string' && op.feedback.trim().length > 0, `${caso.id}/${op.id}: feedback vazio`);
    if (op.correta === true) corretas += 1;
  }
  assert.strictEqual(corretas, 1, `${caso.id}: deve ter exatamente 1 opcao correta (encontradas: ${corretas})`);

  // Aulas relacionadas: rotas validas
  assert.ok(Array.isArray(caso.aulas) && caso.aulas.length >= 1, `${caso.id}: precisa ter aulas relacionadas`);
  for (const par of caso.aulas) {
    assert.ok(Array.isArray(par) && par.length === 2, `${caso.id}: aula deve ser [rota, titulo]`);
    const [rota, titulo] = par;
    assert.ok(ROTAS_VALIDAS.has(rota), `${caso.id}: rota invalida (${rota})`);
    assert.ok(typeof titulo === 'string' && titulo.trim().length > 0, `${caso.id}: titulo de aula vazio (${rota})`);
  }

  // Zero travessoes em qualquer texto do caso
  const textos = [
    caso.numero,
    caso.urgencia,
    caso.requerente,
    caso.equipamento,
    caso.categoria,
    caso.abertura,
    caso.titulo,
    caso.cenario,
    caso.pergunta,
    ...textosRemoto,
    ...caso.pistas.flatMap((p) => [p.acao, p.resultado]),
    ...caso.opcoes.flatMap((o) => [o.texto, o.feedback]),
    ...caso.aulas.map(([, t]) => t)
  ];
  for (const t of textos) {
    assert.ok(!TRAVESSAO.test(t), `${caso.id}: travessao encontrado em "${t}"`);
  }
}

assert.strictEqual(qtdRemotos, 18, `Esperado exatamente 18 casos com acesso remoto disponivel (encontrados: ${qtdRemotos})`);
assert.strictEqual(qtdPresenciais, 6, `Esperado exatamente 6 casos presenciais (encontrados: ${qtdPresenciais})`);

// Cada chamado tem conserto: o exemplo do terminal é aceito e o painel não começa resolvido
assert.deepStrictEqual(Object.keys(CONSERTOS).sort(), CASOS.map((c) => c.id).sort(), 'Todo chamado precisa de um conserto');
for (const [id, { prova, etapas }] of Object.entries(CONSERTOS)) {
  assert.ok(prova && etapas.length, `${id}: conserto incompleto`);
  for (const e of etapas) {
    if (e.tipo === 'terminal') {
      e.passos.forEach((x, i) => {
        assert.ok(x.re.test(x.ex), `${id}: o exemplo "${x.ex}" não é aceito`);
        assert.ok(!e.passos.some((y, j) => j !== i && y.re.test(x.ex)), `${id}: "${x.ex}" serve para dois passos`);
      });
    } else if (e.tipo === 'painel') {
      const v = e.campos.map((x) => x.v);
      for (const x of e.campos) if (x.op) assert.ok(x.op.includes(x.v), `${id}: valor inicial fora da lista em ${x.nome}`);
      assert.ok(e.campos.some((x) => x.ok(x.v, [['', '192.168.0.200']], v) !== true), `${id}: painel já começa certo`);
    }
  }
}
for (const caso of CASOS) for (const a of caso.remoto.acoes || []) assert.ok(!/Minha (anotação|conclusão)/.test(a.conteudo), `${caso.id}: evidência entrega a resposta`);

// Garantir zero travessoes tambem nos arquivos de UI, CSS e HTML
for (const rel of ['src/praticaData.js', 'src/praticaGestao.js', 'src/praticaConsertos.js', 'src/praticaCasos.js', 'src/glpi.css', 'src/praticaUI.js', 'src/pratica.css', 'src/paginas/pratica.html']) {
  const conteudo = fs.readFileSync(path.join(raiz, rel), 'utf8');
  assert.ok(!TRAVESSAO.test(conteudo), `Travessao encontrado no arquivo ${rel}`);
}

console.log(
  `OK: ${CASOS.length} chamados GLPI validados com sucesso (${qtdRemotos} remotos, ${qtdPresenciais} presenciais).`
);

// Pix copia e cola: confere com o exemplo do manual do Banco Central
const { codigoPix } = await import('../src/pix.js');
assert.strictEqual(codigoPix({ chave: '123e4567-e12b-12d1-a456-426655440000', nome: 'Fulano de Tal', cidade: 'BRASILIA' }), '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D');

// Gestão: ficha e artigo para cada chamado, e estatística que aponta a área com mais erros
const { FICHAS, ARTIGOS, passosDoArtigo, resumo } = await import('../src/praticaGestao.js');
for (const c of CASOS) {
  assert.ok(FICHAS[c.id]?.pecas.length && FICHAS[c.id].hist.length, `${c.id}: sem ficha`);
  assert.strictEqual(ARTIGOS[c.id]?.length, 3, `${c.id}: sem artigo`);
  assert.ok(passosDoArtigo(c.id).every((x) => x.texto && !x.itens.some((i) => /undefined/.test(i))), `${c.id}: passo do artigo incompleto`);
}
const r = resumo(new Set(['falha-dns', 'consulta-lenta']), { 'falha-dns': { erros: 0, testes: 3, conserto: 1 }, 'consulta-lenta': { erros: 2, testes: 5, conserto: 1 } });
assert.deepStrictEqual([r.primeira, r.testes, r.conserto, r.fraca.area], [1, 4, 2, 'Banco de dados']);
