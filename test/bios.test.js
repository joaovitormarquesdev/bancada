import assert from 'node:assert';
import {
  novoEstadoBios,
  aplicarAcaoBios,
  avaliarBoot,
  MISSOES_BIOS,
  MODOS_BOOT,
  MODOS_SATA,
  OPCOES_AC_RECOVERY,
} from '../src/biosCore.js';

// 1. Estado inicial e exports básicos
assert.deepStrictEqual(MODOS_BOOT, ['UEFI', 'Legacy']);
assert.deepStrictEqual(MODOS_SATA, ['AHCI', 'IDE', 'RAID']);
assert.deepStrictEqual(OPCOES_AC_RECOVERY, ['Power Off', 'Power On', 'Last State']);

const e0 = novoEstadoBios();
assert.strictEqual(e0.bootMode, 'Legacy');
assert.strictEqual(e0.csm, true);
assert.strictEqual(e0.secureBoot, false);
assert.strictEqual(e0.tpm, false);
assert.strictEqual(e0.sataMode, 'IDE');
assert.strictEqual(e0.vmd, true);
assert.deepStrictEqual(e0.ordemBoot, [
  'SATA1: Kingston 480GB (Windows)',
  'USB: SanDisk 32GB (Ventoy)',
  'PXE: Realtek PCIe LAN',
]);
assert.strictEqual(e0.bootUnico, null);
assert.strictEqual(e0.fastBoot, true);
assert.strictEqual(e0.virtualizacao, false);
assert.strictEqual(e0.acRecovery, 'Power Off');
assert.strictEqual(e0.salvo, false);

// Hardware detalhado
assert.strictEqual(e0.hardware.placa, 'Bancada B560M-Pro');
assert.strictEqual(e0.hardware.cpu, 'Intel Core i5-11400');
assert.deepStrictEqual(e0.hardware.slotsRam, [
  'Slot A1: 8 GB DDR4-2666',
  'Slot B1: 8 GB DDR4-2666',
]);
assert.strictEqual(e0.hardware.ssd, 'SATA Kingston 480 GB (GPT)');
assert.strictEqual(e0.hardware.smartSsd, 'Saudável (98%)');
assert.strictEqual(e0.hardware.tempCpu, '42 °C');
assert.strictEqual(e0.hardware.tensao12v, '12,05 V');

// Nenhuma das 6 missões concluída no estado inicial
assert.strictEqual(MISSOES_BIOS.length, 6);
for (const m of MISSOES_BIOS) {
  assert.strictEqual(m.verificar(e0), false, `Missão ${m.id} não deveria começar concluída`);
}

// 2. Cenário inicial de boot: Legacy + disco GPT -> erro-preto (No bootable device)
let boot = avaliarBoot(e0);
assert.strictEqual(boot.ok, false);
assert.strictEqual(boot.telaTipo, 'erro-preto');
assert.ok(boot.mensagem.includes('No bootable device'));
assert.ok(boot.mensagem.includes('GPT'));

// 3. Regra: Secure Boot exige UEFI
let res = aplicarAcaoBios(e0, 'secureBoot', true);
assert.strictEqual(res.ok, false);
assert.strictEqual(res.estado.secureBoot, false);
assert.ok(res.aviso.includes('UEFI'));

// 4. Trocar para UEFI desliga CSM automaticamente e permite Secure Boot
res = aplicarAcaoBios(e0, 'bootMode', 'UEFI');
assert.strictEqual(res.ok, true);
assert.strictEqual(res.estado.bootMode, 'UEFI');
assert.strictEqual(res.estado.csm, false);

res = aplicarAcaoBios(res.estado, 'secureBoot', true);
assert.strictEqual(res.ok, true);
assert.strictEqual(res.estado.secureBoot, true);

// 5. Voltar para Legacy liga CSM e desativa Secure Boot automaticamente com aviso
const voltaLegacy = aplicarAcaoBios(res.estado, 'bootMode', 'Legacy');
assert.strictEqual(voltaLegacy.ok, true);
assert.strictEqual(voltaLegacy.estado.bootMode, 'Legacy');
assert.strictEqual(voltaLegacy.estado.csm, true);
assert.strictEqual(voltaLegacy.estado.secureBoot, false);
assert.ok(voltaLegacy.aviso.includes('Secure Boot'));

// 6. UEFI + SATA IDE + HD Interno -> tela-azul INACCESSIBLE_BOOT_DEVICE
boot = avaliarBoot(res.estado);
assert.strictEqual(boot.ok, false);
assert.strictEqual(boot.telaTipo, 'tela-azul');
assert.strictEqual(boot.telaAzul, true);
assert.ok(boot.mensagem.includes('INACCESSIBLE_BOOT_DEVICE'));
assert.ok(boot.mensagem.includes('AHCI'));

// 7. UEFI + SATA RAID + HD Interno -> tela-azul
const emRaid = aplicarAcaoBios(res.estado, 'sataMode', 'RAID').estado;
boot = avaliarBoot(emRaid);
assert.strictEqual(boot.ok, false);
assert.strictEqual(boot.telaTipo, 'tela-azul');
assert.strictEqual(boot.telaAzul, true);
assert.ok(boot.mensagem.includes('INACCESSIBLE_BOOT_DEVICE'));

// 8. UEFI + SATA AHCI + HD Interno em 1º -> Windows 11 inicia (telaTipo: windows)
const prontoWin = aplicarAcaoBios(res.estado, 'sataMode', 'AHCI').estado;
boot = avaliarBoot(prontoWin);
assert.strictEqual(boot.ok, true);
assert.strictEqual(boot.tipo, 'windows');
assert.strictEqual(boot.telaTipo, 'windows');
assert.ok(boot.mensagem.includes('11 segundos'));

// 9. Ações novas: TPM 2.0, Intel VMD e AC Recovery
const comTpm = aplicarAcaoBios(prontoWin, 'tpm', true);
assert.strictEqual(comTpm.ok, true);
assert.strictEqual(comTpm.estado.tpm, true);

const comAc = aplicarAcaoBios(comTpm.estado, 'acRecovery', 'Power On');
assert.strictEqual(comAc.ok, true);
assert.strictEqual(comAc.estado.acRecovery, 'Power On');

const acInvalido = aplicarAcaoBios(comAc.estado, 'acRecovery', 'Qualquer');
assert.strictEqual(acInvalido.ok, false);

// 10. Menu de Boot F12 (bootUnico) inicia pelo pendrive sem alterar ordem fixa
const f12Usb = aplicarAcaoBios(comAc.estado, 'bootUnico', 'USB: SanDisk 32GB (Ventoy)');
assert.strictEqual(f12Usb.ok, true);
assert.strictEqual(f12Usb.estado.bootUnico, 'USB: SanDisk 32GB (Ventoy)');
assert.strictEqual(f12Usb.estado.ordemBoot[0], 'SATA1: Kingston 480GB (Windows)');

// Como VMD ainda está true, avaliarBoot no pendrive retorna telaTipo 'vmd-aviso'
boot = avaliarBoot(f12Usb.estado);
assert.strictEqual(boot.ok, true);
assert.strictEqual(boot.telaTipo, 'vmd-aviso');
assert.ok(boot.detalhe.includes('VMD'));

// Desligando VMD, o pendrive Ventoy retorna telaTipo 'ventoy' limpo
const semVmd = aplicarAcaoBios(f12Usb.estado, 'vmd', false);
assert.strictEqual(semVmd.ok, true);
assert.strictEqual(semVmd.estado.vmd, false);
boot = avaliarBoot(semVmd.estado);
assert.strictEqual(boot.ok, true);
assert.strictEqual(boot.telaTipo, 'ventoy');
assert.ok(boot.mensagem.includes('Ventoy'));

// Missão 1 aceita Menu F12 no pendrive mesmo sem mexer na ordem fixa
assert.strictEqual(MISSOES_BIOS[0].verificar(semVmd.estado), true);

// 11. Mover ordem de boot: testar limites e subir Pendrive para 1º
const limiteTopo = aplicarAcaoBios(prontoWin, 'moverBoot', { indice: 0, direcao: -1 });
assert.strictEqual(limiteTopo.ok, false);

const sobeUsb = aplicarAcaoBios(prontoWin, 'moverBoot', { indice: 1, direcao: -1 });
assert.strictEqual(sobeUsb.ok, true);
assert.strictEqual(sobeUsb.estado.ordemBoot[0], 'USB: SanDisk 32GB (Ventoy)');
assert.strictEqual(sobeUsb.estado.ordemBoot[1], 'SATA1: Kingston 480GB (Windows)');

// Boot com PXE: Realtek PCIe LAN em 1º -> erro-preto (PXE-E61)
let pxe = aplicarAcaoBios(e0, 'moverBoot', { indice: 2, direcao: -1 }).estado;
pxe = aplicarAcaoBios(pxe, 'moverBoot', { indice: 1, direcao: -1 }).estado;
assert.strictEqual(pxe.ordemBoot[0], 'PXE: Realtek PCIe LAN');
boot = avaliarBoot(pxe);
assert.strictEqual(boot.ok, false);
assert.strictEqual(boot.tipo, 'rede');
assert.strictEqual(boot.telaTipo, 'erro-preto');

// 12. F9 (padraoFabrica) carrega UEFI + AHCI + TPM 2.0 + Secure Boot + VMD false
const fabrica = aplicarAcaoBios(e0, 'padraoFabrica');
assert.strictEqual(fabrica.ok, true);
assert.strictEqual(fabrica.estado.bootMode, 'UEFI');
assert.strictEqual(fabrica.estado.csm, false);
assert.strictEqual(fabrica.estado.sataMode, 'AHCI');
assert.strictEqual(fabrica.estado.tpm, true);
assert.strictEqual(fabrica.estado.secureBoot, true);
assert.strictEqual(fabrica.estado.vmd, false);
assert.strictEqual(fabrica.estado.salvo, false);

// 13. Completar todas as 6 missões práticas (com Virtualização + Salvar F10)
let completo = aplicarAcaoBios(semVmd.estado, 'virtualizacao', true).estado;
const salvo = aplicarAcaoBios(completo, 'salvar');
assert.strictEqual(salvo.ok, true);
assert.strictEqual(salvo.estado.salvo, true);

for (const m of MISSOES_BIOS) {
  assert.strictEqual(m.verificar(salvo.estado), true, `Missão ${m.id} deveria estar concluída`);
}

// Qualquer edição após salvar marca salvo como false
const editouDepois = aplicarAcaoBios(salvo.estado, 'fastBoot', false);
assert.strictEqual(editouDepois.estado.fastBoot, false);
assert.strictEqual(editouDepois.estado.salvo, false);

// Resetar volta ao estado inicial
const resetado = aplicarAcaoBios(editouDepois.estado, 'resetar');
assert.strictEqual(resetado.ok, true);
assert.strictEqual(resetado.estado.bootMode, 'Legacy');
assert.strictEqual(resetado.estado.csm, true);
assert.strictEqual(resetado.estado.sataMode, 'IDE');
assert.strictEqual(resetado.estado.tpm, false);
assert.strictEqual(resetado.estado.vmd, true);
assert.strictEqual(resetado.estado.acRecovery, 'Power Off');
assert.strictEqual(resetado.estado.ordemBoot[0], 'SATA1: Kingston 480GB (Windows)');

console.log('bios.test.js: todos os testes passaram!');
