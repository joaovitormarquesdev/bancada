import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  NIVEIS,
  PASTA_PADRAO,
  calcularAcessoEfetivo,
} from '../src/adCore.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(__dirname, '..');

// 1. Níveis esperados
assert.deepStrictEqual(NIVEIS, [
  'Nenhuma',
  'Leitura',
  'Modificar',
  'Controle Total',
  'Negar',
]);

// 2. Sem grupos -> Sem acesso
let res = calcularAcessoEfetivo({
  usuario: 'ana.paula',
  gruposUsuario: [],
  pasta: PASTA_PADRAO,
  permShare: 'Controle Total',
  permNtfs: 'Controle Total',
});
assert.strictEqual(res.acesso, 'Sem acesso');
assert.strictEqual(res.nivel, 0);
assert.strictEqual(res.podeLer, false);
assert.strictEqual(res.podeGravar, false);
assert.ok(res.motivo.length > 10);

// 3. Usuário fora do GRP_Financeiro tentando acessar \\SRV-ARQ01\Financeiro -> Sem acesso
res = calcularAcessoEfetivo({
  usuario: 'marcos.lima',
  gruposUsuario: ['GRP_RH', 'GRP_Todos'],
  pasta: PASTA_PADRAO,
  permShare: 'Controle Total',
  permNtfs: 'Modificar',
});
assert.strictEqual(res.acesso, 'Sem acesso');
assert.strictEqual(res.nivel, 0);
assert.strictEqual(res.podeLer, false);
assert.strictEqual(res.podeGravar, false);
assert.ok(res.motivo.includes('GRP_Financeiro'));

// 4. Share = Nenhuma ou NTFS = Nenhuma -> Sem acesso
res = calcularAcessoEfetivo({
  usuario: 'carla.mendes',
  gruposUsuario: ['GRP_Financeiro'],
  pasta: PASTA_PADRAO,
  permShare: 'Nenhuma',
  permNtfs: 'Controle Total',
});
assert.strictEqual(res.acesso, 'Sem acesso');
assert.strictEqual(res.nivel, 0);
assert.strictEqual(res.podeLer, false);
assert.strictEqual(res.podeGravar, false);

res = calcularAcessoEfetivo({
  usuario: 'carla.mendes',
  gruposUsuario: ['GRP_Financeiro'],
  pasta: PASTA_PADRAO,
  permShare: 'Controle Total',
  permNtfs: 'Nenhuma',
});
assert.strictEqual(res.acesso, 'Sem acesso');
assert.strictEqual(res.nivel, 0);
assert.strictEqual(res.podeLer, false);
assert.strictEqual(res.podeGravar, false);

// 5. Deny sempre vence qualquer permissão de Liberar
res = calcularAcessoEfetivo({
  usuario: 'carla.mendes',
  gruposUsuario: ['GRP_Financeiro', 'GRP_Todos'],
  pasta: PASTA_PADRAO,
  permShare: 'Negar',
  permNtfs: 'Controle Total',
});
assert.strictEqual(res.acesso, 'Acesso negado (Deny)');
assert.strictEqual(res.nivel, 0);
assert.strictEqual(res.podeLer, false);
assert.strictEqual(res.podeGravar, false);
assert.strictEqual(
  res.motivo,
  'Regra explícita de Negar sempre vence qualquer permissão de Liberar.'
);

res = calcularAcessoEfetivo({
  usuario: 'carla.mendes',
  gruposUsuario: ['GRP_Financeiro'],
  pasta: PASTA_PADRAO,
  permShare: 'Controle Total',
  permNtfs: 'Negar',
});
assert.strictEqual(res.acesso, 'Acesso negado (Deny)');
assert.strictEqual(res.nivel, 0);
assert.strictEqual(res.podeLer, false);
assert.strictEqual(res.podeGravar, false);

// 6. Vence a mais restritiva entre Share (SMB) e NTFS
res = calcularAcessoEfetivo({
  usuario: 'carla.mendes',
  gruposUsuario: ['GRP_Financeiro'],
  pasta: PASTA_PADRAO,
  permShare: 'Controle Total',
  permNtfs: 'Leitura',
});
assert.strictEqual(res.acesso, 'Somente Leitura');
assert.strictEqual(res.podeLer, true);
assert.strictEqual(res.podeGravar, false);

res = calcularAcessoEfetivo({
  usuario: 'carla.mendes',
  gruposUsuario: ['GRP_Financeiro'],
  pasta: PASTA_PADRAO,
  permShare: 'Leitura',
  permNtfs: 'Modificar',
});
assert.strictEqual(res.acesso, 'Somente Leitura');
assert.strictEqual(res.podeLer, true);
assert.strictEqual(res.podeGravar, false);

res = calcularAcessoEfetivo({
  usuario: 'carla.mendes',
  gruposUsuario: ['GRP_Financeiro'],
  pasta: PASTA_PADRAO,
  permShare: 'Leitura',
  permNtfs: 'Controle Total',
});
assert.strictEqual(res.acesso, 'Somente Leitura');
assert.strictEqual(res.podeLer, true);
assert.strictEqual(res.podeGravar, false);

res = calcularAcessoEfetivo({
  usuario: 'carla.mendes',
  gruposUsuario: ['GRP_Financeiro'],
  pasta: PASTA_PADRAO,
  permShare: 'Modificar',
  permNtfs: 'Modificar',
});
assert.strictEqual(res.acesso, 'Leitura e Gravação');
assert.strictEqual(res.podeLer, true);
assert.strictEqual(res.podeGravar, true);

res = calcularAcessoEfetivo({
  usuario: 'carla.mendes',
  gruposUsuario: ['GRP_Financeiro'],
  pasta: PASTA_PADRAO,
  permShare: 'Controle Total',
  permNtfs: 'Modificar',
});
assert.strictEqual(res.acesso, 'Leitura e Gravação');
assert.strictEqual(res.podeLer, true);
assert.strictEqual(res.podeGravar, true);

res = calcularAcessoEfetivo({
  usuario: 'joao.ti',
  gruposUsuario: ['GRP_Financeiro', 'GRP_RH', 'GRP_Todos'],
  pasta: PASTA_PADRAO,
  permShare: 'Controle Total',
  permNtfs: 'Controle Total',
});
assert.strictEqual(res.podeLer, true);
assert.strictEqual(res.podeGravar, true);
assert.strictEqual(res.nivel, 3);

// 7. Zero travessões (em-dash \u2014 ou en-dash \u2013) em todos os arquivos criados
const arquivosCriados = [
  'src/adCore.js',
  'src/adSim.js',
  'src/adSim.css',
  'src/trilhas/ad/aulas.html',
  'src/trilhas/servidores/aulas.html',
  'test/ad.test.js',
];

for (const rel of arquivosCriados) {
  const full = path.join(raiz, rel);
  const conteudo = fs.readFileSync(full, 'utf8');
  assert.strictEqual(
    conteudo.includes('\u2014'),
    false,
    `Encontrado em-dash (U+2014) em ${rel}`
  );
  assert.strictEqual(
    conteudo.includes('\u2013'),
    false,
    `Encontrado en-dash (U+2013) em ${rel}`
  );
}

// 8. Estrutura básica do fragmento HTML
const html = fs.readFileSync(path.join(raiz, 'src/trilhas/ad/aulas.html'), 'utf8')
  + '\n' + fs.readFileSync(path.join(raiz, 'src/trilhas/servidores/aulas.html'), 'utf8')
  + '\n' + fs.readFileSync(path.join(raiz, 'src/trilhas/infra/aulas.html'), 'utf8');
assert.ok(html.includes('data-rota="ad-gpo"'), 'Falta rota ad-gpo');
assert.ok(html.includes('data-rota="srv-virtualizacao"'), 'Falta rota srv-virtualizacao');
assert.ok(html.includes('data-rota="srv-ssh"'), 'Falta rota srv-ssh');
assert.ok(html.includes('data-rota="srv-email"'), 'Falta rota srv-email');
assert.ok(html.includes('id="sim-ad"'), 'Falta container #sim-ad');
const totalDetails = (html.match(/<details>/g) || []).length;
assert.ok(
  totalDetails >= 8,
  `Esperados pelo menos 8 blocos <details>, encontrados ${totalDetails}`
);

console.log('ad.test.js: todos os testes passaram!');
