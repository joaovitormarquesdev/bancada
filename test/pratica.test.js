import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CASOS, AREAS } from '../src/praticaData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(__dirname, '..');

const ROTAS_VALIDAS = new Set([
  'infra-1',
  'infra-2',
  'infra-3',
  'infra-4',
  'infra-6',
  'infra-roteador',
  'infra-vlan',
  'infra-patch',
  'desk-4',
  'desk-6',
  'fonteatx',
  'boot',
  'note-1',
  'note-4',
  'dcjack',
  'cmd-1',
  'linux-1',
  'sys-2'
]);

const DIFICULDADES_VALIDAS = new Set(['Iniciante', 'Intermediário']);
const TIPOS_PISTA_VALIDOS = new Set(['cmd', 'olho', 'medida']);
const AREAS_VALIDAS = new Set(AREAS);
const TRAVESSAO = /[—–]/;

assert.ok(Array.isArray(CASOS), 'CASOS deve ser um array');
assert.strictEqual(CASOS.length, 7, 'CASOS deve conter 7 casos');

const idsCasos = new Set();

for (const caso of CASOS) {
  assert.ok(typeof caso.id === 'string' && caso.id.trim().length > 0, 'Caso precisa de id');
  assert.ok(!idsCasos.has(caso.id), `ID de caso duplicado: ${caso.id}`);
  idsCasos.add(caso.id);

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
    caso.titulo,
    caso.cenario,
    caso.pergunta,
    ...caso.pistas.flatMap((p) => [p.acao, p.resultado]),
    ...caso.opcoes.flatMap((o) => [o.texto, o.feedback]),
    ...caso.aulas.map(([, t]) => t)
  ];
  for (const t of textos) {
    assert.ok(!TRAVESSAO.test(t), `${caso.id}: travessao encontrado em "${t}"`);
  }
}

// Garantir zero travessoes tambem nos arquivos de UI, CSS e HTML
for (const rel of ['src/praticaData.js', 'src/praticaUI.js', 'src/pratica.css', 'src/paginas/pratica.html']) {
  const conteudo = fs.readFileSync(path.join(raiz, rel), 'utf8');
  assert.ok(!TRAVESSAO.test(conteudo), `Travessao encontrado no arquivo ${rel}`);
}

console.log(`OK: ${CASOS.length} casos reais validados com sucesso.`);
