import assert from 'node:assert';
import { novoEstadoBios, aplicarAcaoBios, avaliarBoot, MISSOES_BIOS } from '../src/biosCore.js';

// 1. Estado inicial
const e0 = novoEstadoBios();
assert.strictEqual(e0.bootMode, 'Legacy');
assert.strictEqual(e0.secureBoot, false);
assert.strictEqual(e0.sataMode, 'IDE');
assert.deepStrictEqual(e0.ordemBoot, [
  'HD Interno (Windows)',
  'Pendrive USB (Ventoy)',
  'Rede (PXE)',
]);
assert.strictEqual(e0.fastBoot, true);
assert.strictEqual(e0.virtualizacao, false);
assert.strictEqual(e0.salvo, false);
assert.strictEqual(e0.hardware.cpu, 'Intel Core i5-10400');
assert.strictEqual(e0.hardware.ssd, 'NVMe Kingston 480 GB (GPT)');

// Nenhuma missão concluída no estado inicial
for (const m of MISSOES_BIOS) {
  assert.strictEqual(m.verificar(e0), false, `Missão ${m.id} não deveria começar concluída`);
}

// 2. Cenário inicial de boot: Legacy + disco GPT -> No bootable device
let boot = avaliarBoot(e0);
assert.strictEqual(boot.ok, false);
assert.ok(boot.mensagem.includes('No bootable device'));
assert.ok(boot.mensagem.includes('GPT'));

// 3. Regra: Secure Boot exige UEFI
let res = aplicarAcaoBios(e0, 'secureBoot', true);
assert.strictEqual(res.ok, false);
assert.strictEqual(res.estado.secureBoot, false);
assert.ok(res.aviso.includes('UEFI'));

// 4. Trocar para UEFI e ativar Secure Boot funciona
res = aplicarAcaoBios(e0, 'bootMode', 'UEFI');
assert.strictEqual(res.ok, true);
assert.strictEqual(res.estado.bootMode, 'UEFI');

res = aplicarAcaoBios(res.estado, 'secureBoot', true);
assert.strictEqual(res.ok, true);
assert.strictEqual(res.estado.secureBoot, true);

// 5. Voltar para Legacy desativa Secure Boot automaticamente com aviso
const voltaLegacy = aplicarAcaoBios(res.estado, 'bootMode', 'Legacy');
assert.strictEqual(voltaLegacy.ok, true);
assert.strictEqual(voltaLegacy.estado.bootMode, 'Legacy');
assert.strictEqual(voltaLegacy.estado.secureBoot, false);
assert.ok(voltaLegacy.aviso.includes('Secure Boot'));

// 6. UEFI + SATA IDE + HD Interno -> Tela azul INACCESSIBLE_BOOT_DEVICE
boot = avaliarBoot(res.estado);
assert.strictEqual(boot.ok, false);
assert.strictEqual(boot.telaAzul, true);
assert.ok(boot.mensagem.includes('INACCESSIBLE_BOOT_DEVICE'));
assert.ok(boot.mensagem.includes('AHCI'));

// 7. UEFI + SATA RAID + HD Interno -> Tela azul
const emRaid = aplicarAcaoBios(res.estado, 'sataMode', 'RAID').estado;
boot = avaliarBoot(emRaid);
assert.strictEqual(boot.ok, false);
assert.strictEqual(boot.telaAzul, true);
assert.ok(boot.mensagem.includes('INACCESSIBLE_BOOT_DEVICE'));

// 8. UEFI + SATA AHCI + HD Interno em 1º -> Windows inicia em 11s
const prontoWin = aplicarAcaoBios(res.estado, 'sataMode', 'AHCI').estado;
boot = avaliarBoot(prontoWin);
assert.strictEqual(boot.ok, true);
assert.strictEqual(boot.tipo, 'windows');
assert.ok(boot.mensagem.includes('11 segundos'));

// 9. Mover ordem de boot: subir Pendrive para 1º e testar limites
const limiteTopo = aplicarAcaoBios(prontoWin, 'moverBoot', { indice: 0, direcao: -1 });
assert.strictEqual(limiteTopo.ok, false);

const sobeUsb = aplicarAcaoBios(prontoWin, 'moverBoot', { indice: 1, direcao: -1 });
assert.strictEqual(sobeUsb.ok, true);
assert.strictEqual(sobeUsb.estado.ordemBoot[0], 'Pendrive USB (Ventoy)');
assert.strictEqual(sobeUsb.estado.ordemBoot[1], 'HD Interno (Windows)');

// Boot com Pendrive em 1º -> Ventoy
boot = avaliarBoot(sobeUsb.estado);
assert.strictEqual(boot.ok, true);
assert.strictEqual(boot.tipo, 'usb');
assert.ok(boot.mensagem.includes('Ventoy'));

// Boot com Rede (PXE) em 1º -> falha PXE
let pxe = aplicarAcaoBios(e0, 'moverBoot', { indice: 2, direcao: -1 }).estado;
pxe = aplicarAcaoBios(pxe, 'moverBoot', { indice: 1, direcao: -1 }).estado;
assert.strictEqual(pxe.ordemBoot[0], 'Rede (PXE)');
boot = avaliarBoot(pxe);
assert.strictEqual(boot.ok, false);
assert.strictEqual(boot.tipo, 'rede');

// 10. Salvar conclui todas as 4 missões práticas
const salvo = aplicarAcaoBios(sobeUsb.estado, 'salvar');
assert.strictEqual(salvo.ok, true);
assert.strictEqual(salvo.estado.salvo, true);

assert.strictEqual(MISSOES_BIOS.length, 4);
for (const m of MISSOES_BIOS) {
  assert.strictEqual(m.verificar(salvo.estado), true, `Missão ${m.id} deveria estar concluída`);
}

// Qualquer edição após salvar marca salvo como false
const editouDepois = aplicarAcaoBios(salvo.estado, 'virtualizacao', true);
assert.strictEqual(editouDepois.estado.virtualizacao, true);
assert.strictEqual(editouDepois.estado.salvo, false);

// Resetar volta ao estado inicial
const resetado = aplicarAcaoBios(editouDepois.estado, 'resetar');
assert.strictEqual(resetado.ok, true);
assert.strictEqual(resetado.estado.bootMode, 'Legacy');
assert.strictEqual(resetado.estado.sataMode, 'IDE');
assert.strictEqual(resetado.estado.ordemBoot[0], 'HD Interno (Windows)');

console.log('bios.test.js: todos os testes passaram!');
