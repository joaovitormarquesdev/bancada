// Simulador 3D interativo de montagem de PC estilo PC Building Simulator:
// - Bancada completa com gabinete aberto e pecas na manta antiestatica
// - Drag & Drop 3D real com ghost verde brilhante no slot destino
// - Parafusos clicaveis com animacao de chave Phillips e contador
// - Modo Cabos ponto-a-ponto com fio dinamico seguindo o cursor e auto-routing traseiro
// - Projecao 3D -> 2D para pop-up flutuante ancorado direto no equipamento/slot!
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TINTA } from './cena.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const ETAPAS_PC = [
  { id: 'tampa', titulo: '1. Soltar parafusos e abrir tampa', acao: 'Clique nos 4 parafusos laranjas da tampa', desc: 'Solte os 4 parafusos de dedo (thumbscrews) para deslizar o vidro temperado e expor o interior.', dica: 'Apoie o vidro sobre uma superfície macia; vidro temperado trinca fácil se bater a quina.' },
  { id: 'espelho', titulo: '2. Encaixar o espelho (I/O Shield)', acao: 'Arraste o espelho da mesa até o encaixe verde', desc: 'Leve a chapa metálica traseira até o recorte no fundo do gabinete antes de colocar a placa-mãe.', dica: 'Pressione pelos 4 cantos até travar com um clique firme.' },
  { id: 'espacadores', titulo: '3. Parafusar os espaçadores (Standoffs)', acao: 'Clique nos 4 furos brilhantes na bandeja', desc: 'Instale os espaçadores de latão na bandeja metálica para manter a placa-mãe elevada.', dica: 'Nunca deixe um espaçador sobrando atrás da placa onde não há furo: isso fecha curto.' },
  { id: 'placa', titulo: '4. Instalar e parafusar a Placa-Mãe', acao: 'Arraste a placa-mãe ao encaixe verde e parafuse', desc: 'Encaixe a placa-mãe ATX sobre os espaçadores e aperte os 4 parafusos em X com a chave Phillips.', dica: 'Aperte em cruz (X) sem forçar demais para não trincar as trilhas do PCB.' },
  { id: 'cpu', titulo: '5. Encaixar o Processador (CPU)', acao: 'Arraste o processador até o soquete aberto', desc: 'Com a alavanca do soquete levantada, leve o processador até o encaixe verde alinhando o triângulo dourado.', dica: 'A CPU cai pelo próprio peso (Zero Insertion Force). Nunca faça força para baixo.' },
  { id: 'pasta', titulo: '6. Aplicar Pasta Térmica', acao: 'Arraste a seringa até o centro da CPU', desc: 'Deposite uma gota do tamanho de uma ervilha no centro do IHS metálico do processador.', dica: 'A pressão do cooler espalha a pasta uniformemente sem transbordar para o soquete.' },
  { id: 'cooler', titulo: '7. Instalar o Cooler Torre', acao: 'Arraste o cooler torre sobre a CPU', desc: 'Encaixe o dissipador com 4 heatpipes de cobre sobre a pasta térmica recém-aplicada.', dica: 'A ventoinha do cooler empurra ar da frente (RAM) para a traseira do gabinete.' },
  { id: 'ram', titulo: '8. Encaixar Memórias RAM (A2 e B2)', acao: 'Arraste os pentes de RAM até os slots A2/B2', desc: 'Encaixe os 2 pentes nos slots alternados (2º e 4º) para ativar o modo Dual-Channel.', dica: 'Alinhe o chanfro central e pressione até as travas laterais clicarem.' },
  { id: 'ssd', titulo: '9. Instalar e parafusar SSD M.2 NVMe', acao: 'Arraste o SSD ao slot M.2 e aperte o parafuso', desc: 'Encaixe o M.2 inclinado a 30°, abaixe sobre o espaçador e aperte o parafusinho com a chave Phillips.', dica: 'Nunca deixe o M.2 torto ou sem parafuso: ele perde contato com o calor.' },
  { id: 'fonte', titulo: '10. Instalar a Fonte ATX 650W', acao: 'Arraste a fonte até o compartimento inferior', desc: 'Encaixe a fonte modular 80 Plus Gold na base do gabinete com a ventoinha puxando ar frio por baixo.', dica: 'Fontes modulares deixam você conectar apenas os cabos que realmente vai usar.' },
  { id: 'hd', titulo: '11. Instalar HD SATA e ligar cabos', acao: 'Arraste o HD à baia e conecte os 2 cabos SATA', desc: 'Encaixe o disco SATA na gaiola inferior e ligue os cabos de Dados (placa-mãe) e Energia (fonte).', dica: 'O conector em formato de L impede encaixe invertido. Nunca force.' },
  { id: 'gpu', titulo: '12. Instalar a Placa de Vídeo (GPU)', acao: 'Arraste a RTX Dual-Fan até o slot PCIe x16', desc: 'Encaixe a placa de vídeo no primeiro slot PCIe x16 blindado (mais próximo da CPU).', dica: 'O slot de cima tem todas as 16 trilhas diretas para o processador.' },
  { id: 'cabos', titulo: '13. Modo Cabos: Alimentação da Fonte', acao: 'Conecte os 3 cabos clicando/arrastando entre conectores laranjas', desc: 'Ligue ATX 24 pinos (placa-mãe), EPS 8 pinos (CPU) e PCIe 8 pinos (GPU). Os cabos passam por trás nos velcros.', dica: 'Nunca confunda EPS 8p (CPU) com PCIe 8p (GPU): a pinagem elétrica é invertida.' },
  { id: 'fpanel', titulo: '14. Modo Cabos: F_PANEL e Ligar PC!', acao: 'Conecte os 3 cabinhos do gabinete no F_PANEL', desc: 'Conecte Power SW, Reset SW e Power LED nos pinos dourados do canto inferior direito para dar partida!', dica: 'Power SW e Reset SW não têm polaridade; já os LEDs precisam de + e - certos.' },
];

function texturaCanvas(w, h, desenhar) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  desenhar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function montarPc3D(cena, callbacks = {}) {
  const aoAtualizar = typeof callbacks === 'function' ? callbacks : (callbacks.aoAtualizar || (() => {}));
  const aoAncora = typeof callbacks === 'object' ? (callbacks.aoAncora || (() => {})) : (() => {});

  const geos = [], mats = [], texs = [];
  const regG = (g) => (geos.push(g), g);
  const regM = (m) => (mats.push(m), m);
  const regT = (t) => (texs.push(t), t);

  const mat = (cor, op = {}) => regM(new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, metalness: 0.12, ...op }));
  const linha = regM(new THREE.LineBasicMaterial({ color: TINTA, transparent: true, opacity: 0.36 }));

  const box = (pai, w, h, d, m, x = 0, y = 0, z = 0, { contorno = false, sombra = true, arred = 0 } = {}) => {
    const g = regG(arred ? new RoundedBoxGeometry(w, h, d, 3, arred) : new THREE.BoxGeometry(w, h, d));
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = sombra;
    mesh.receiveShadow = sombra;
    if (contorno) mesh.add(new THREE.LineSegments(regG(new THREE.EdgesGeometry(g, 24)), linha));
    pai.add(mesh);
    return mesh;
  };

  const tubo = (pai, pts, raio, m) => {
    const curva = new THREE.CatmullRomCurve3(pts);
    const g = regG(new THREE.TubeGeometry(curva, 34, raio, 8, false));
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = true;
    pai.add(mesh);
    return mesh;
  };

  // ---------- Texturas ----------
  const texMadeira = regT(texturaCanvas(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c8a67c'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(130,88,48,0.12)' : 'rgba(255,238,210,0.08)';
      ctx.fillRect(0, i * 6.2, w, 3);
    }
  }));
  const texManta = regT(texturaCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1b4965'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(148,210,255,0.22)'; ctx.lineWidth = 2;
    for (let x = 24; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 24; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = '#62b6cb'; ctx.lineWidth = 5; ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#cae9ff'; ctx.font = 'bold 20px monospace';
    ctx.fillText('ESD SAFE MAT · ARRASTE AS PECAS AO GABINETE', 20, h - 24);
  }));
  const texPcb = regT(texturaCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#161b26'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#253145'; ctx.lineWidth = 2;
    for (let i = 20; i < w; i += 24) {
      ctx.beginPath(); ctx.moveTo(i, 16); ctx.lineTo(i, h - 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, i); ctx.lineTo(w - 16, i); ctx.stroke();
    }
    ctx.strokeStyle = '#3b4e6e'; ctx.lineWidth = 2.5;
    for (let k = 0; k < 10; k++) {
      ctx.beginPath(); ctx.moveTo(130 + k * 8, 120); ctx.lineTo(290 + k * 6, 120 + k * 14); ctx.stroke();
    }
    ctx.fillStyle = '#9fb2cc'; ctx.font = 'bold 17px monospace';
    ctx.fillText('BANCADA B650 PRO', 28, 466);
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = '#f59e0b'; ctx.fillText('CPU_PWR 8P', 28, 36);
    ctx.fillStyle = '#22c55e'; ctx.fillText('ATX 24P', 410, 185);
    ctx.fillStyle = '#38bdf8'; ctx.fillText('A2   B2', 316, 86);
    ctx.fillStyle = '#f97316'; ctx.fillText('M.2 NVMe', 132, 316);
    ctx.fillStyle = '#eab308'; ctx.fillText('F_PANEL', 368, 496);
    ctx.fillStyle = '#94a3b8'; ctx.fillText('PCIe x16', 110, 392);
  }));
  const texCpu = regT(texturaCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 10; ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#1e293b'; ctx.font = 'bold 30px monospace'; ctx.fillText('CORE i7', 58, 118);
    ctx.font = 'bold 18px monospace'; ctx.fillText('3.8 GHz', 84, 152);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.moveTo(20, 236); ctx.lineTo(54, 236); ctx.lineTo(20, 202); ctx.closePath(); ctx.fill();
  }));
  const texPsu = regT(texturaCanvas(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#141720'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f59e0b'; ctx.fillRect(0, 0, 16, h);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 28px monospace'; ctx.fillText('650W GOLD', 30, 56);
    ctx.fillStyle = '#94a3b8'; ctx.font = '16px monospace'; ctx.fillText('80 PLUS · MODULAR', 30, 88);
  }));
  const texPsuMod = regT(texturaCanvas(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#10131b'; ctx.fillRect(0, 0, w, h);
    const ports = [[16, 18, 86, 36, '24-PIN ATX', '#f59e0b'], [114, 18, 56, 36, 'CPU', '#ef4444'], [182, 18, 56, 36, 'PCIe', '#38bdf8'], [16, 70, 96, 36, 'SATA / HD', '#22c55e']];
    for (const [x, y, pw, ph, lbl, c] of ports) {
      ctx.fillStyle = '#1e293b'; ctx.fillRect(x, y, pw, ph);
      ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.strokeRect(x, y, pw, ph);
      ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px monospace'; ctx.fillText(lbl, x + 6, y + 23);
    }
  }));
  const texGpuBack = regT(texturaCanvas(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1c2230'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 4; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(28, 30, 140, 6);
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 34px monospace'; ctx.fillText('RTX 4070', 28, 84);
    ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 16px monospace'; ctx.fillText('DUAL-FAN · 12GB GDDR6X', 28, 114);
    ctx.fillStyle = '#0f172a';
    for (let i = 0; i < 6; i++) ctx.fillRect(320 + i * 26, 32, 14, 190);
  }));
  const texSsd = regT(texturaCanvas(256, 64, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f97316'; ctx.fillRect(22, 10, 184, 44);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 18px monospace'; ctx.fillText('NVMe 1TB PCIe4', 32, 38);
    ctx.fillStyle = '#eab308'; ctx.fillRect(0, 10, 14, 44);
  }));
  const texHd = regT(texturaCanvas(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 19px monospace'; ctx.fillText('SATA SSD / HDD 1TB', 18, 24);
    ctx.fillStyle = '#1e293b'; ctx.font = 'bold 16px monospace'; ctx.fillText('6Gb/s · 2.5" / 3.5"', 18, 72);
    ctx.fillStyle = '#f59e0b'; ctx.fillRect(18, 108, 100, 10);
  }));

  // ---------- Materiais ----------
  const matMesa = mat(0xffffff, { map: texMadeira, roughness: 0.78, metalness: 0.02 });
  const matManta = mat(0xffffff, { map: texManta, roughness: 0.88, metalness: 0.02 });
  const matGab = mat(0x232836, { roughness: 0.48, metalness: 0.4 });
  const matGabInt = mat(0x191d28, { roughness: 0.62, metalness: 0.3 });
  const matAcoEsc = mat(0x3a4254, { roughness: 0.42, metalness: 0.65 });
  const matAluminio = mat(0xcbd5e1, { roughness: 0.25, metalness: 0.85 });
  const matCobre = mat(0xd97742, { roughness: 0.28, metalness: 0.86 });
  const matLatao = mat(0xd99b26, { roughness: 0.3, metalness: 0.82 });
  const matOuro = mat(0xf59e0b, { roughness: 0.25, metalness: 0.85 });
  const matBorracha = mat(0x0f1218, { roughness: 0.92, metalness: 0.05 });
  const matVidro = regM(new THREE.MeshPhysicalMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.24, roughness: 0.08, metalness: 0.1 }));
  const matPcb = mat(0x161b26, { roughness: 0.45, metalness: 0.12 });
  const matPcbFace = mat(0xffffff, { map: texPcb, roughness: 0.42, metalness: 0.1 });
  const matVrm = mat(0x334155, { roughness: 0.3, metalness: 0.78 });
  const matCpuIhs = mat(0xffffff, { map: texCpu, roughness: 0.25, metalness: 0.8 });
  const matPasta = mat(0x9ca3af, { roughness: 0.4, metalness: 0.25 });
  const matRamSlot = mat(0x0f172a, { roughness: 0.7 });
  const matRamSlotDest = mat(0x1e3a5f, { roughness: 0.5 });
  const matRamDissip = mat(0x1e293b, { roughness: 0.35, metalness: 0.55 });
  const matTrava = mat(0x475569, { roughness: 0.5, metalness: 0.4 });
  const matPsu = mat(0x141720, { roughness: 0.55, metalness: 0.3 });
  const matPsuLabel = mat(0xffffff, { map: texPsu, roughness: 0.45 });
  const matPsuMod = mat(0xffffff, { map: texPsuMod, roughness: 0.5 });
  const matGpuBody = mat(0x181d28, { roughness: 0.42, metalness: 0.4 });
  const matGpuBack = mat(0xffffff, { map: texGpuBack, roughness: 0.35, metalness: 0.5 });
  const matGpuTrim = mat(0x38bdf8, { roughness: 0.3, metalness: 0.4 });
  const matSsdFace = mat(0xffffff, { map: texSsd, roughness: 0.4 });
  const matHdFace = mat(0xffffff, { map: texHd, roughness: 0.4 });
  const matCabo24 = mat(0x1e293b, { roughness: 0.82 });
  const matCaboEps = mat(0xef4444, { roughness: 0.78 });
  const matCaboPcie = mat(0x38bdf8, { roughness: 0.78 });
  const matCaboSata = mat(0xf97316, { roughness: 0.75 });
  const matCaboFp1 = mat(0x22c55e, { roughness: 0.75 });
  const matCaboFp2 = mat(0x3b82f6, { roughness: 0.75 });
  const matCaboFp3 = mat(0xeab308, { roughness: 0.75 });
  const matLedOff = mat(0x334155, { roughness: 0.5 });
  const matLedOn = regM(new THREE.MeshBasicMaterial({ color: 0x22c55e }));
  const matLedRgb = regM(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const matChaveCabo = mat(0x2563eb, { roughness: 0.45 });
  const matSeringa = mat(0xe2e8f0, { transparent: true, opacity: 0.78, roughness: 0.25 });
  const matAnel = regM(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  // Materiais PCBS (Ghost verde do slot, parafuso/conector laranja brilhante, linha de cabo dinamico)
  const matGhost = regM(new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.28, depthWrite: false }));
  const matGhostSnap = regM(new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.56, depthWrite: false }));
  const matGhostEdge = regM(new THREE.LineBasicMaterial({ color: 0x4ade80 }));
  const matHighlightLaranja = regM(new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
  const matHighlightVerde = regM(new THREE.MeshBasicMaterial({ color: 0x22c55e }));
  const matCaboPreview = regM(new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
  const matHitInvis = regM(new THREE.MeshBasicMaterial({ visible: false }));

  // ---------- Cena Raiz: Bancada + Gabinete + Manta ----------
  const raiz = new THREE.Group();
  box(raiz, 1180, 26, 560, matMesa, 130, -13, 0, { contorno: true, arred: 4 });
  box(raiz, 540, 4, 460, matManta, 405, 2, 0, { contorno: true, sombra: false });

  const GX = -120;
  const GW = 420, GH = 480, GD = 230;
  const Z_TRAY = -62, Z_PCB = -40, Z_BACK = -92;

  const gab = new THREE.Group();
  gab.position.x = GX;
  raiz.add(gab);

  // Estrutura Mid-Tower
  box(gab, GW, 14, GD, matGab, 0, GH - 7, 0, { contorno: true, arred: 2 });
  box(gab, GW, 14, GD, matGab, 0, 7, 0, { contorno: true, arred: 2 });
  box(gab, 14, GH, GD, matGab, -GW / 2 + 7, GH / 2, 0, { contorno: true, arred: 2 });
  box(gab, 14, GH, GD, matGab, GW / 2 - 7, GH / 2, 0, { contorno: true, arred: 2 });
  for (const fx of [-GW / 2 + 40, GW / 2 - 40]) {
    for (const fz of [-GD / 2 + 30, GD / 2 - 30]) {
      const pe = new THREE.Mesh(regG(new THREE.CylinderGeometry(18, 20, 14, 14)), matBorracha);
      pe.position.set(fx, -7, fz); gab.add(pe);
    }
  }
  box(gab, GW - 34, GH - 34, 8, matGabInt, 0, GH / 2, Z_TRAY);
  for (const gy of [350, 225]) {
    box(gab, 24, 54, 14, matBorracha, 122, gy, Z_TRAY);
    box(gab, 12, 40, 16, matGabInt, 122, gy, Z_TRAY);
  }
  box(gab, 58, 22, 14, matBorracha, -138, 444, Z_TRAY);
  for (const vy of [320, 210, 125]) box(gab, 38, 12, 4, matVrm, 122, vy, Z_TRAY - 7);
  box(gab, GW - 28, 10, GD - 18, matGab, 0, 126, 0, { contorno: true });
  box(gab, 10, 114, GD - 18, matGab, 28, 69, 0);
  box(gab, 148, 86, 152, matAcoEsc, 110, 62, 10, { contorno: true });
  box(gab, 24, 10, 18, matAcoEsc, GW / 2 - 34, GH + 4, 66, { contorno: true });
  const ledPower = box(gab, 12, 5, 12, matLedOff, GW / 2 - 34, GH + 10, 66);

  // Ventoinhas
  const fans = [], ledsVentoinha = [];
  function criarFan(pai, x, y, z, rx, ry, raio = 48, temLed = true) {
    const fg = new THREE.Group();
    fg.position.set(x, y, z); fg.rotation.set(rx, ry, 0);
    box(fg, raio * 2 + 6, raio * 2 + 6, 18, matGab, 0, 0, 0, { contorno: true, arred: 2 });
    const aro = new THREE.Mesh(regG(new THREE.RingGeometry(raio - 4, raio, 24)), temLed ? matLedOff : matAcoEsc);
    aro.position.z = 9.5; fg.add(aro);
    if (temLed) ledsVentoinha.push(aro);
    const rotor = new THREE.Group();
    const hub = new THREE.Mesh(regG(new THREE.CylinderGeometry(raio * 0.25, raio * 0.25, 14, 14)), matAcoEsc);
    hub.rotation.x = Math.PI / 2; rotor.add(hub);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const pa = box(rotor, raio * 0.72, raio * 0.24, 3, matVrm, Math.cos(a) * raio * 0.48, Math.sin(a) * raio * 0.48, 0, { sombra: false });
      pa.rotation.z = a + 0.35; pa.rotation.x = 0.3;
    }
    fg.add(rotor); pai.add(fg); fans.push(rotor);
    return fg;
  }
  criarFan(gab, -GW / 2 + 24, 355, 14, 0, Math.PI / 2, 46);
  criarFan(gab, GW / 2 - 24, 365, 10, 0, -Math.PI / 2, 48);
  criarFan(gab, GW / 2 - 24, 240, 10, 0, -Math.PI / 2, 48);

  // Ferramentas 3D: Chave Phillips + Seringa Pasta Termica + Anel Destaque
  const chaveGrp = new THREE.Group();
  const hasteCh = new THREE.Mesh(regG(new THREE.CylinderGeometry(2.6, 2.2, 105, 10)), matAluminio);
  hasteCh.rotation.x = Math.PI / 2; hasteCh.position.z = 52; chaveGrp.add(hasteCh);
  const caboCh = new THREE.Mesh(regG(new THREE.CylinderGeometry(9.5, 8.2, 66, 12)), matChaveCabo);
  caboCh.rotation.x = Math.PI / 2; caboCh.position.z = 136; chaveGrp.add(caboCh);
  chaveGrp.visible = false;
  raiz.add(chaveGrp);

  const seringaGrp = new THREE.Group();
  const corpoSer = new THREE.Mesh(regG(new THREE.CylinderGeometry(7.5, 7.5, 64, 14)), matSeringa);
  corpoSer.rotation.x = Math.PI / 2; corpoSer.position.z = 46; seringaGrp.add(corpoSer);
  const bicoSer = new THREE.Mesh(regG(new THREE.CylinderGeometry(2, 4.5, 18, 10)), matGab);
  bicoSer.rotation.x = Math.PI / 2; bicoSer.position.z = 9; seringaGrp.add(bicoSer);
  const emboloSer = new THREE.Mesh(regG(new THREE.CylinderGeometry(4.2, 4.2, 48, 10)), matChaveCabo);
  emboloSer.rotation.x = Math.PI / 2; emboloSer.position.z = 96; seringaGrp.add(emboloSer);
  raiz.add(seringaGrp);

  const anelDestaque = new THREE.Mesh(regG(new THREE.RingGeometry(46, 56, 32)), matAnel);
  anelDestaque.rotation.x = -Math.PI / 2;
  anelDestaque.position.y = 4;
  anelDestaque.visible = false;
  raiz.add(anelDestaque);

  // Ghost Verde do Slot Destino (aparece quando precisa arrastar uma peca!)
  const ghostGrp = new THREE.Group();
  ghostGrp.visible = false;
  const ghostGeoBase = regG(new THREE.BoxGeometry(1, 1, 1));
  const ghostMesh = new THREE.Mesh(ghostGeoBase, matGhost);
  const ghostEdge = new THREE.LineSegments(regG(new THREE.EdgesGeometry(ghostGeoBase)), matGhostEdge);
  ghostGrp.add(ghostMesh);
  ghostGrp.add(ghostEdge);
  raiz.add(ghostGrp);

  // Cabo dinamico 3D (preview enquanto arrasta um cabo entre dois conectores!)
  const previewCaboMesh = new THREE.Mesh(regG(new THREE.CylinderGeometry(3.2, 3.2, 1, 8)), matCaboPreview);
  previewCaboMesh.visible = false;
  raiz.add(previewCaboMesh);

  // Grupo de marcadores interativos (parafusos clicaveis + conectores de cabos)
  const marcadoresGrp = new THREE.Group();
  raiz.add(marcadoresGrp);

  // ---------- Componentes 3D (sistema relativo a GX) ----------
  const pc = new THREE.Group();
  pc.position.x = GX;
  raiz.add(pc);

  // 1. Tampa de Vidro + 4 Thumbscrews
  const tampaGrp = new THREE.Group();
  box(tampaGrp, GW - 18, GH - 18, 6, matVidro, 0, GH / 2, GD / 2 - 2, { contorno: true, sombra: false });
  box(tampaGrp, GW - 16, 12, 8, matGab, 0, GH - 15, GD / 2 - 1);
  box(tampaGrp, GW - 16, 12, 8, matGab, 0, 15, GD / 2 - 1);
  const thumbscrews = [];
  const posThumbs = [[-GW / 2 + 24, GH - 26], [GW / 2 - 24, GH - 26], [-GW / 2 + 24, 26], [GW / 2 - 24, 26]];
  for (const [tx, ty] of posThumbs) {
    const ts = new THREE.Mesh(regG(new THREE.CylinderGeometry(8, 8, 12, 12)), matAluminio);
    ts.rotation.x = Math.PI / 2; ts.position.set(tx, ty, GD / 2 + 5);
    tampaGrp.add(ts); thumbscrews.push(ts);
  }
  pc.add(tampaGrp);

  // 2. Espelho Traseiro
  const espelhoGrp = new THREE.Group();
  box(espelhoGrp, 4, 146, 48, matAluminio, 0, 0, 0, { contorno: true });
  for (let i = 0; i < 6; i++) box(espelhoGrp, 6, 14, 16, matGabInt, 0, -52 + i * 21, -8);
  pc.add(espelhoGrp);

  // 3. 6 Espacadores de Latao
  const espacadoresGrp = new THREE.Group();
  const posParafusos = [[-162, 414], [-36, 414], [90, 414], [-162, 174], [-36, 174], [90, 174]];
  const standoffsMeshes = [];
  for (const [sx, sy] of posParafusos) {
    const st = new THREE.Mesh(regG(new THREE.CylinderGeometry(5, 5, 22, 6)), matLatao);
    st.rotation.x = Math.PI / 2; st.position.set(sx, sy, Z_TRAY + 11);
    st.visible = false;
    espacadoresGrp.add(st); standoffsMeshes.push(st);
  }
  pc.add(espacadoresGrp);

  // 4. Placa-Mae ATX
  const placaGrp = new THREE.Group();
  const pcbMesh = new THREE.Mesh(regG(new THREE.BoxGeometry(274, 266, 6)), [matPcb, matPcb, matPcb, matPcb, matPcbFace, matPcb]);
  pcbMesh.castShadow = true; pcbMesh.receiveShadow = true; placaGrp.add(pcbMesh);
  box(placaGrp, 34, 114, 34, matAcoEsc, -118, 60, 20, { contorno: true });
  box(placaGrp, 24, 96, 22, matVrm, -86, 64, 14, { contorno: true, arred: 2 });
  box(placaGrp, 106, 22, 20, matVrm, -28, 114, 13, { contorno: true, arred: 2 });
  for (let i = 0; i < 6; i++) {
    const cap = new THREE.Mesh(regG(new THREE.CylinderGeometry(3.8, 3.8, 10, 10)), matAluminio);
    cap.rotation.x = Math.PI / 2; cap.position.set(-66 + i * 14, 96, 8); placaGrp.add(cap);
  }
  box(placaGrp, 58, 58, 9, matAcoEsc, -28, 54, 7, { contorno: true });
  box(placaGrp, 44, 44, 5, matOuro, -28, 54, 10);
  const alavancaCpu = new THREE.Group();
  alavancaCpu.position.set(5, 26, 12);
  box(alavancaCpu, 3, 56, 3, matAluminio, 0, 28, 0);
  box(alavancaCpu, 12, 3, 3, matAluminio, 6, 56, 0);
  placaGrp.add(alavancaCpu);
  for (let i = 0; i < 4; i++) {
    const rx = 42 + i * 14;
    box(placaGrp, 7, 108, 11, i % 2 === 1 ? matRamSlotDest : matRamSlot, rx, 52, 8);
    box(placaGrp, 8, 5, 13, matTrava, rx, 107, 9);
    box(placaGrp, 8, 5, 13, matTrava, rx, -3, 9);
  }
  box(placaGrp, 15, 74, 15, matRamSlot, 122, 50, 10, { contorno: true });
  box(placaGrp, 34, 15, 15, matRamSlot, -90, 120, 10, { contorno: true });
  box(placaGrp, 12, 32, 14, matCaboPcie, 122, -12, 9);
  box(placaGrp, 134, 13, 13, matAluminio, -30, -60, 9, { contorno: true });
  box(placaGrp, 126, 6, 14, matRamSlot, -30, -60, 10);
  box(placaGrp, 10, 12, 12, matTrava, 42, -60, 10);
  box(placaGrp, 44, 10, 11, matRamSlot, -74, -96, 8);
  box(placaGrp, 48, 46, 12, matVrm, 78, -76, 9, { contorno: true, arred: 2 });
  box(placaGrp, 16, 46, 14, matAcoEsc, 126, -76, 9);
  const bat = new THREE.Mesh(regG(new THREE.CylinderGeometry(11.5, 11.5, 4, 18)), matAluminio);
  bat.rotation.x = Math.PI / 2; bat.position.set(-88, -28, 5); placaGrp.add(bat);
  box(placaGrp, 50, 16, 9, matRamSlot, 76, -120, 7);
  for (let i = 0; i < 5; i++) {
    if (i < 4) {
      const pTop = new THREE.Mesh(regG(new THREE.CylinderGeometry(1.1, 1.1, 10, 6)), matOuro);
      pTop.rotation.x = Math.PI / 2; pTop.position.set(58 + i * 9, -116, 9); placaGrp.add(pTop);
    }
    const pBot = new THREE.Mesh(regG(new THREE.CylinderGeometry(1.1, 1.1, 10, 6)), matOuro);
    pBot.rotation.x = Math.PI / 2; pBot.position.set(58 + i * 9, -124, 9); placaGrp.add(pBot);
  }
  const parafusosMoboMeshes = [];
  for (const [px, py] of posParafusos) {
    const pf = new THREE.Mesh(regG(new THREE.CylinderGeometry(4.6, 4.6, 9, 10)), matAluminio);
    pf.rotation.x = Math.PI / 2; pf.position.set(px + 36, py - 294, 6);
    pf.visible = false;
    placaGrp.add(pf); parafusosMoboMeshes.push(pf);
  }
  pc.add(placaGrp);

  // 5. CPU + Gota de Pasta
  const cpuChipGrp = new THREE.Group();
  cpuChipGrp.add(new THREE.Mesh(regG(new THREE.BoxGeometry(42, 42, 6)), [matAluminio, matAluminio, matAluminio, matAluminio, matCpuIhs, matPcb]));
  const gotaPasta = new THREE.Mesh(regG(new THREE.SphereGeometry(5.8, 14, 10)), matPasta);
  gotaPasta.scale.set(1, 1, 0.45); gotaPasta.position.z = 4.2; gotaPasta.visible = false;
  cpuChipGrp.add(gotaPasta);
  pc.add(cpuChipGrp);

  // 7. Cooler Torre
  const coolerGrp = new THREE.Group();
  box(coolerGrp, 42, 42, 12, matAluminio, 0, 0, -24);
  for (let i = 0; i < 4; i++) {
    const hp = new THREE.Mesh(regG(new THREE.CylinderGeometry(3, 3, 66, 8)), matCobre);
    hp.rotation.x = Math.PI / 2; hp.position.set(-12 + i * 8, 0, 8); coolerGrp.add(hp);
  }
  for (let i = 0; i < 11; i++) box(coolerGrp, 76, 86, 2.2, matAluminio, 0, 0, -14 + i * 5.2);
  box(coolerGrp, 78, 88, 6, matGab, 0, 0, 43, { contorno: true, arred: 2 });
  criarFan(coolerGrp, 42, 0, 10, 0, Math.PI / 2, 38, true);
  pc.add(coolerGrp);

  // 8. Memoria RAM A2/B2
  const ramGrp = new THREE.Group();
  for (const dx of [-14, 14]) {
    const pg = new THREE.Group();
    box(pg, 6.5, 106, 38, matRamDissip, dx, 0, 0, { contorno: true });
    const ledRam = box(pg, 6.8, 106, 6, matLedOff, dx, 0, 19);
    ledsVentoinha.push(ledRam);
    ramGrp.add(pg);
  }
  pc.add(ramGrp);

  // 9. SSD M.2 NVMe
  const ssdGrp = new THREE.Group();
  ssdGrp.add(new THREE.Mesh(regG(new THREE.BoxGeometry(84, 22, 3.8)), [matPcb, matPcb, matPcb, matPcb, matSsdFace, matPcb]));
  const pfSsd = new THREE.Mesh(regG(new THREE.CylinderGeometry(3.4, 3.4, 5, 8)), matAluminio);
  pfSsd.rotation.x = Math.PI / 2; pfSsd.position.set(41, 0, 1); pfSsd.visible = false; ssdGrp.add(pfSsd);
  pc.add(ssdGrp);

  // 10. Fonte ATX 650W Modular
  const fonteGrp = new THREE.Group();
  const psuMesh = new THREE.Mesh(regG(new THREE.BoxGeometry(162, 84, 150)), [matPsuMod, matAcoEsc, matPsu, matPsu, matPsuLabel, matPsuMod]);
  psuMesh.castShadow = true; fonteGrp.add(psuMesh);
  pc.add(fonteGrp);

  // 11. HD SATA + 2 cabos individuais
  const hdMesh = new THREE.Mesh(regG(new THREE.BoxGeometry(118, 66, 22)), [matAcoEsc, matAcoEsc, matAcoEsc, matAcoEsc, matHdFace, matAcoEsc]);
  hdMesh.castShadow = true;
  pc.add(hdMesh);
  const caboSataDados = tubo(pc, [V(90, 218, Z_PCB + 12), V(122, 208, Z_TRAY), V(124, 165, Z_BACK), V(122, 108, Z_BACK), V(76, 84, 14), V(56, 76, 22)], 3.4, matCaboSata);
  const caboSataEnergia = tubo(pc, [V(-54, 68, Z_BACK + 4), V(16, 62, Z_BACK), V(52, 66, 20)], 3.8, matCabo24);
  caboSataDados.visible = false; caboSataEnergia.visible = false;

  // 12. Placa de Video GPU
  const gpuGrp = new THREE.Group();
  const gpuBody = new THREE.Mesh(regG(new THREE.BoxGeometry(240, 44, 118)), [matGpuBody, matAluminio, matGpuBack, matGpuBody, matGpuBody, matGpuBody]);
  gpuBody.castShadow = true; gpuGrp.add(gpuBody);
  box(gpuGrp, 220, 26, 4, matAluminio, 0, 0, 59);
  box(gpuGrp, 242, 8, 120, matGpuTrim, 0, 20, 0, { contorno: true });
  box(gpuGrp, 22, 12, 16, matRamSlot, 52, 25, 42);
  const ledGpu = box(gpuGrp, 68, 6, 4, matLedOff, -52, 2, 60);
  criarFan(gpuGrp, -52, -24, 0, Math.PI / 2, 0, 34, false);
  criarFan(gpuGrp, 48, -24, 0, Math.PI / 2, 0, 34, false);
  pc.add(gpuGrp);

  // 13. 3 Cabos da Fonte individuais (auto-roteados por tras)
  const caboAtx24 = tubo(pc, [V(-54, 88, Z_BACK), V(60, 108, Z_BACK), V(122, 175, Z_BACK), V(122, 315, Z_BACK), V(122, 336, Z_TRAY + 8), V(114, 344, Z_PCB + 30), V(88, 344, Z_PCB + 16)], 6.0, matCabo24);
  const caboEps8 = tubo(pc, [V(-92, 92, Z_BACK), V(-138, 220, Z_BACK), V(-138, 444, Z_BACK), V(-138, 444, Z_TRAY + 10), V(-132, 434, Z_PCB + 24), V(-126, 416, Z_PCB + 16)], 4.5, matCaboEps);
  const caboPcie8 = tubo(pc, [V(-54, 72, Z_BACK), V(26, 98, Z_BACK), V(46, 155, Z_TRAY + 24), V(26, 208, Z_PCB + 108), V(4, 250, Z_PCB + 120), V(-20, 254, Z_PCB + 110)], 4.5, matCaboPcie);
  caboAtx24.visible = false; caboEps8.visible = false; caboPcie8.visible = false;

  // 14. 3 Cabinhos F_PANEL individuais
  const fp1 = new THREE.Group();
  const fp1Tubo = tubo(fp1, [V(122, 205, Z_BACK), V(122, 198, Z_TRAY + 8), V(86, 166, Z_PCB + 20), V(40, 178, Z_PCB + 14)], 2.2, matCaboFp1);
  box(fp1, 12, 6, 11, matRamSlot, 40, 178, Z_PCB + 13);
  fp1.visible = false; pc.add(fp1);

  const fp2 = new THREE.Group();
  const fp2Tubo = tubo(fp2, [V(122, 196, Z_BACK), V(122, 190, Z_TRAY + 8), V(84, 158, Z_PCB + 20), V(40, 170, Z_PCB + 14)], 2.2, matCaboFp2);
  box(fp2, 12, 6, 11, matRamSlot, 40, 170, Z_PCB + 13);
  fp2.visible = false; pc.add(fp2);

  const fp3 = new THREE.Group();
  const fp3Tubo = tubo(fp3, [V(122, 188, Z_BACK), V(122, 182, Z_TRAY + 8), V(80, 150, Z_PCB + 20), V(24, 178, Z_PCB + 14)], 2.2, matCaboFp3);
  box(fp3, 12, 6, 11, matRamSlot, 24, 178, Z_PCB + 13);
  fp3.visible = false; pc.add(fp3);

  const todosCabos = [caboSataDados, caboSataEnergia, caboAtx24, caboEps8, caboPcie8, fp1Tubo, fp2Tubo, fp3Tubo];

  // ---------- Posicoes na Mesa vs Instalado + Tamanho do Ghost ----------
  const POS = {
    espelho: { obj: espelhoGrp, mesa: [450, 8, -190, 0, 0, Math.PI / 2], inst: [-GW / 2 + 15, 348, Z_TRAY + 32, 0, 0, 0], ghost: [16, 148, 52], etapa: 2, emRaiz: false },
    placa:   { obj: placaGrp,   mesa: [560, 8, -70, -Math.PI / 2, 0, 0], inst: [-36, 294, Z_PCB, 0, 0, 0], ghost: [276, 268, 22], etapa: 4, emRaiz: false },
    cpu:     { obj: cpuChipGrp, mesa: [410, 8, -40, -Math.PI / 2, 0, 0], inst: [-64, 348, Z_PCB + 14, 0, 0, 0], ghost: [48, 48, 16], etapa: 5, emRaiz: false },
    seringa: { obj: seringaGrp, mesa: [GX + 410, 12, 30, 0, Math.PI / 2, 0], inst: [GX - 64, 348, Z_PCB + 24, 0, 0, 0], ghost: [34, 34, 24], etapa: 6, emRaiz: true },
    cooler:  { obj: coolerGrp,  mesa: [410, 48, 145, -Math.PI / 2, 0, 0], inst: [-64, 348, Z_PCB + 48, 0, 0, 0], ghost: [84, 92, 86], etapa: 7, emRaiz: false },
    ram:     { obj: ramGrp,     mesa: [555, 22, 110, -Math.PI / 2, 0, 0], inst: [34, 346, Z_PCB + 25, 0, 0, 0], ghost: [36, 110, 42], etapa: 8, emRaiz: false },
    ssd:     { obj: ssdGrp,     mesa: [660, 7, 110, -Math.PI / 2, 0, 0], inst: [-66, 266, Z_PCB + 9, 0, 0, 0], ghost: [88, 26, 12], etapa: 9, emRaiz: false },
    fonte:   { obj: fonteGrp,   mesa: [730, 45, -135, 0, 0, 0], inst: [-136, 74, 6, 0, 0, 0], ghost: [166, 88, 154], etapa: 10, emRaiz: false },
    hd:      { obj: hdMesh,     mesa: [730, 14, 20, -Math.PI / 2, 0, 0], inst: [110, 72, 22, 0, 0, 0], ghost: [122, 70, 28], etapa: 11, emRaiz: false },
    gpu:     { obj: gpuGrp,     mesa: [620, 26, 215, 0, 0, 0], inst: [-72, 230, Z_PCB + 66, 0, 0, 0], ghost: [244, 48, 122], etapa: 12, emRaiz: false },
  };
  const DRAG_POR_ETAPA = { 2: POS.espelho, 4: POS.placa, 5: POS.cpu, 6: POS.seringa, 7: POS.cooler, 8: POS.ram, 9: POS.ssd, 10: POS.fonte, 11: POS.hd, 12: POS.gpu };

  function setPose(obj, arr) {
    obj.position.set(arr[0], arr[1], arr[2]);
    obj.rotation.set(arr[3], arr[4], arr[5]);
  }
  function mundoDo(cfg, arr) {
    return V(cfg.emRaiz ? arr[0] : GX + arr[0], arr[1], arr[2]);
  }
  function animarTubo(mesh, dur = 0.8) {
    mesh.visible = true;
    const total = mesh.geometry.index ? mesh.geometry.index.count : mesh.geometry.attributes.position.count;
    return cena.tween(dur, (k) => { mesh.geometry.setDrawRange(0, Math.floor(total * k)); });
  }
  function animarChavePonto(wx, wy, wz) {
    chaveGrp.visible = true;
    chaveGrp.position.set(wx, wy, wz + 62);
    chaveGrp.rotation.z = 0;
    return cena.tween(0.65, (k) => {
      if (k < 0.25) chaveGrp.position.z = wz + 62 - (k / 0.25) * 52;
      else if (k < 0.85) {
        const g = (k - 0.25) / 0.6;
        chaveGrp.position.z = wz + 10 - g * 6;
        chaveGrp.rotation.z = g * Math.PI * 6;
      } else chaveGrp.position.z = wz + 4 + ((k - 0.85) / 0.15) * 58;
    }).then(() => { chaveGrp.visible = false; cena.pedir(); });
  }
  function voarPara(obj, de, para, dur = 0.85, arcoY = 110) {
    return cena.tween(dur, (k) => {
      const arco = Math.sin(k * Math.PI) * arcoY;
      obj.position.set(de[0] + (para[0] - de[0]) * k, de[1] + (para[1] - de[1]) * k + arco, de[2] + (para[2] - de[2]) * k);
      obj.rotation.set(de[3] + (para[3] - de[3]) * k, de[4] + (para[4] - de[4]) * k, de[5] + (para[5] - de[5]) * k);
    });
  }

  // ---------- Estado da Montagem Interativa ----------
  let etapaAtual = 0;       // 0..14 (quantas etapas ja concluidas)
  let subFase = 'principal'; // 'principal' | 'parafusos' | 'cabos'
  let subFeitos = new Set(); // indices de parafusos ou cabos concluidos na etapa atual
  let ligado = false;
  let animando = false;
  let ancora3D = V(GX, 250, GD / 2);

  // Estado de arraste 3D (peça ou cabo)
  let arrastandoPeca = null;
  let planoDrag = new THREE.Plane();
  let offsetDrag = new THREE.Vector3();
  let pertoDoSnap = false;

  // Estado do Modo Cabos (clique origem -> destino ou arrastar!)
  let caboSelecionado = null; // { id, origem: Vector3, destino: Vector3, nome, mesh, grupo }
  let marcadoresAtivos = []; // meshes clicaveis (parafusos ou conectores de cabos)
  let dragHitMeshes = [];    // meshes da peca arrastavel atual

  function limparMarcadores() {
    while (marcadoresGrp.children.length) marcadoresGrp.remove(marcadoresGrp.children[0]);
    marcadoresAtivos = [];
    previewCaboMesh.visible = false;
    caboSelecionado = null;
  }

  function criarMarcador(wx, wy, wz, raio, userData, cor = matHighlightLaranja) {
    const g = new THREE.Group();
    g.position.set(wx, wy, wz);
    const vis = new THREE.Mesh(regG(new THREE.SphereGeometry(raio, 14, 12)), cor);
    const aro = new THREE.Mesh(regG(new THREE.RingGeometry(raio * 1.25, raio * 1.75, 20)), cor);
    aro.material = cor;
    const hit = new THREE.Mesh(regG(new THREE.SphereGeometry(raio * 2.4, 10, 8)), matHitInvis);
    hit.userData = { ...userData, vis, aro, grp: g };
    g.add(vis); g.add(aro); g.add(hit);
    marcadoresGrp.add(g);
    marcadoresAtivos.push(hit);
    return hit;
  }

  function atualizarPreviewCabo(p1, p2) {
    const dist = p1.distanceTo(p2);
    if (dist < 2) { previewCaboMesh.visible = false; return; }
    previewCaboMesh.visible = true;
    previewCaboMesh.position.copy(p1).lerp(p2, 0.5);
    previewCaboMesh.scale.set(1, dist, 1);
    previewCaboMesh.quaternion.setFromUnitVectors(V(0, 1, 0), p2.clone().sub(p1).normalize());
    cena.pedir();
  }

  function atualizarAncoraTela() {
    const host = cena.host;
    if (!host || !host.clientWidth) return;
    const v = ancora3D.clone().project(cena.camera);
    const x = (v.x * 0.5 + 0.5) * host.clientWidth;
    const y = (-v.y * 0.5 + 0.5) * host.clientHeight;
    aoAncora({ x, y, w: host.clientWidth, h: host.clientHeight, visivel: v.z < 1.5 });
  }

  function notificarUI() {
    const prox = etapaAtual + 1;
    let subLabel = '';
    if (prox === 1) subLabel = `Parafusos soltos: ${subFeitos.size}/4`;
    else if (prox === 3) subLabel = `Espaçadores instalados: ${subFeitos.size}/4`;
    else if (prox === 4 && subFase === 'parafusos') subLabel = `Parafusos da placa em X: ${subFeitos.size}/4`;
    else if (prox === 9 && subFase === 'parafusos') subLabel = `Aperte o parafusinho do M.2 (0/1)`;
    else if (prox === 11 && subFase === 'cabos') subLabel = `Cabos SATA ligados: ${subFeitos.size}/2`;
    else if (prox === 13) subLabel = `Cabos da fonte ligados: ${subFeitos.size}/3`;
    else if (prox === 14) subLabel = `Cabinhos F_PANEL ligados: ${subFeitos.size}/3`;
    aoAtualizar({ etapa: etapaAtual, subFase, subLabel, caboAtivo: caboSelecionado?.nome || '' });
    atualizarAncoraTela();
  }

  function definirGhost(cfg) {
    if (!cfg) { ghostGrp.visible = false; return; }
    ghostGrp.visible = true;
    ghostGrp.position.copy(mundoDo(cfg, cfg.inst));
    ghostGrp.scale.set(cfg.ghost[0], cfg.ghost[1], cfg.ghost[2]);
    ghostMesh.material = matGhost;
  }

  function coletarMeshes(obj) {
    const out = [];
    obj.traverse((o) => { if (o.isMesh) out.push(o); });
    return out;
  }

  // Definicao dos pares de cabos para Modo Cabos (Etapas 11, 13 e 14)
  const PARES_CABOS = {
    11: [
      { id: 'sata-d', nome: 'SATA Dados (HD → Placa)', a: V(GX + 56, 76, 30), b: V(GX + 90, 218, Z_PCB + 16), tubo: caboSataDados },
      { id: 'sata-e', nome: 'SATA Energia (Fonte → HD)', a: V(GX - 54, 68, 22), b: V(GX + 52, 66, 30), tubo: caboSataEnergia },
    ],
    13: [
      { id: 'atx24', nome: 'ATX 24 pinos (Fonte → Placa)', a: V(GX - 54, 96, 18), b: V(GX + 88, 344, Z_PCB + 20), tubo: caboAtx24 },
      { id: 'eps8',  nome: 'EPS 8 pinos (Fonte → CPU)',    a: V(GX - 92, 102, 18), b: V(GX - 126, 416, Z_PCB + 20), tubo: caboEps8 },
      { id: 'pcie8', nome: 'PCIe 8 pinos (Fonte → GPU)',   a: V(GX - 54, 72, 28), b: V(GX - 20, 254, Z_PCB + 114), tubo: caboPcie8 },
    ],
    14: [
      { id: 'pwr', nome: 'Power SW → F_PANEL', a: V(GX + 114, 198, Z_PCB + 24), b: V(GX + 40, 178, Z_PCB + 18), tubo: fp1Tubo, grp: fp1 },
      { id: 'rst', nome: 'Reset SW → F_PANEL', a: V(GX + 114, 184, Z_PCB + 24), b: V(GX + 40, 170, Z_PCB + 18), tubo: fp2Tubo, grp: fp2 },
      { id: 'led', nome: 'Power LED → F_PANEL', a: V(GX + 114, 170, Z_PCB + 24), b: V(GX + 24, 178, Z_PCB + 18), tubo: fp3Tubo, grp: fp3 },
    ],
  };

  function prepararInteracaoAtual() {
    limparMarcadores();
    ghostGrp.visible = false;
    anelDestaque.visible = false;
    dragHitMeshes = [];
    const prox = etapaAtual + 1;

    if (prox > 14) {
      ancora3D.set(GX, 290, 20);
      cena.focar(V(GX, 250, 10), 1.05, 0.85, V(0.5, 0.3, 1.3));
      notificarUI();
      return;
    }

    // Etapa 1: 4 parafusos clicaveis na tampa de vidro
    if (prox === 1) {
      posThumbs.forEach(([tx, ty], i) => {
        if (!subFeitos.has(i)) criarMarcador(GX + tx, ty, GD / 2 + 12, 9.5, { tipo: 'parafuso-tampa', idx: i });
      });
      ancora3D.set(GX + GW / 2 - 24, GH - 26, GD / 2 + 10);
      cena.focar(V(GX + 10, 240, 30), 1.15, 0.7, V(0.35, 0.22, 1.35));
    }
    // Etapa 3: 4 furos de espacadores clicaveis
    else if (prox === 3) {
      const pts = [[-162, 414], [90, 414], [-162, 174], [90, 174]];
      pts.forEach(([sx, sy], i) => {
        if (!subFeitos.has(i)) criarMarcador(GX + sx, sy, Z_TRAY + 16, 10, { tipo: 'espacador', idx: i, wx: GX + sx, wy: sy });
      });
      ancora3D.set(GX - 36, 330, Z_TRAY + 16);
      cena.focar(V(GX - 36, 294, Z_TRAY), 1.48, 0.7, V(0.22, 0.16, 1.35));
    }
    // Etapa 4 fase parafusos da placa-mae
    else if (prox === 4 && subFase === 'parafusos') {
      const pts = [[-162, 414], [90, 174], [90, 414], [-162, 174]];
      pts.forEach(([px, py], i) => {
        if (!subFeitos.has(i)) criarMarcador(GX + px, py, Z_PCB + 14, 9.5, { tipo: 'parafuso-mobo', idx: i, wx: GX + px, wy: py });
      });
      ancora3D.set(GX - 36, 330, Z_PCB + 14);
      cena.focar(V(GX - 36, 300, Z_PCB), 1.55, 0.65, V(0.22, 0.16, 1.35));
    }
    // Etapa 9 fase parafusinho do M.2
    else if (prox === 9 && subFase === 'parafusos') {
      criarMarcador(GX - 25, 266, Z_PCB + 14, 7.5, { tipo: 'parafuso-ssd', idx: 0, wx: GX - 25, wy: 266 });
      ancora3D.set(GX - 25, 266, Z_PCB + 14);
      cena.focar(V(GX - 50, 266, Z_PCB), 2.55, 0.65, V(0.18, 0.14, 1.35));
    }
    // Modo Cabos (Etapa 11 fase cabos, Etapa 13, Etapa 14)
    else if ((prox === 11 && subFase === 'cabos') || prox === 13 || prox === 14) {
      const lista = PARES_CABOS[prox];
      let primeiroPendente = null;
      for (const par of lista) {
        if (subFeitos.has(par.id)) continue;
        if (!primeiroPendente) primeiroPendente = par;
        const r = prox === 14 ? 6.5 : 11;
        criarMarcador(par.a.x, par.a.y, par.a.z, r, { tipo: 'cabo-ponta', par, lado: 'a' });
        criarMarcador(par.b.x, par.b.y, par.b.z, r, { tipo: 'cabo-ponta', par, lado: 'b' });
      }
      if (primeiroPendente) ancora3D.copy(primeiroPendente.b);
      if (prox === 11) cena.focar(V(GX + 50, 140, 10), 1.48, 0.7, V(0.32, 0.22, 1.3));
      else if (prox === 13) cena.focar(V(GX - 10, 240, 15), 1.25, 0.75, V(0.32, 0.2, 1.32));
      else cena.focar(V(GX + 58, 178, Z_PCB + 14), 2.45, 0.7, V(0.24, 0.16, 1.35));
    }
    // Modo Arrastar 3D (peca na mesa -> ghost verde no gabinete!)
    else if (DRAG_POR_ETAPA[prox]) {
      const cfg = DRAG_POR_ETAPA[prox];
      if (prox === 5) cena.tween(0.4, (k) => { alavancaCpu.rotation.x = -k * 1.4; });
      if (prox === 6) seringaGrp.visible = true;
      definirGhost(cfg);
      const posMesaW = mundoDo(cfg, cfg.mesa);
      anelDestaque.position.set(posMesaW.x, 4, posMesaW.z);
      anelDestaque.visible = true;
      dragHitMeshes = coletarMeshes(cfg.obj);
      ancora3D.copy(posMesaW).add(V(0, 35, 0));
      // Enquadra bancada inteira mostrando a peca na mesa E o encaixe verde no gabinete!
      cena.focar(V(135, 215, 0), 0.94, 0.65, V(0.38, 0.36, 1.32));
    }
    notificarUI();
    cena.pedir();
  }

  function posicionarInstantaneo(n) {
    tampaGrp.position.set(n >= 1 ? -270 : 0, 0, n >= 1 ? 260 : 0);
    tampaGrp.visible = n === 0;
    for (const ts of thumbscrews) { ts.position.z = GD / 2 + 5; ts.rotation.z = 0; }
    setPose(espelhoGrp, n >= 2 ? POS.espelho.inst : POS.espelho.mesa);
    for (const st of standoffsMeshes) st.visible = n >= 3;
    setPose(placaGrp, n >= 4 ? POS.placa.inst : POS.placa.mesa);
    for (const pf of parafusosMoboMeshes) pf.visible = n >= 4;
    setPose(cpuChipGrp, n >= 5 ? POS.cpu.inst : POS.cpu.mesa);
    alavancaCpu.rotation.x = 0;
    gotaPasta.visible = n >= 6;
    seringaGrp.visible = n < 6;
    setPose(seringaGrp, POS.seringa.mesa);
    setPose(coolerGrp, n >= 7 ? POS.cooler.inst : POS.cooler.mesa);
    setPose(ramGrp, n >= 8 ? POS.ram.inst : POS.ram.mesa);
    setPose(ssdGrp, n >= 9 ? POS.ssd.inst : POS.ssd.mesa);
    pfSsd.visible = n >= 9;
    setPose(fonteGrp, n >= 10 ? POS.fonte.inst : POS.fonte.mesa);
    setPose(hdMesh, n >= 11 ? POS.hd.inst : POS.hd.mesa);
    caboSataDados.visible = n >= 11; caboSataEnergia.visible = n >= 11;
    setPose(gpuGrp, n >= 12 ? POS.gpu.inst : POS.gpu.mesa);
    caboAtx24.visible = n >= 13; caboEps8.visible = n >= 13; caboPcie8.visible = n >= 13;
    fp1.visible = n >= 14; fp2.visible = n >= 14; fp3.visible = n >= 14;
    for (const c of todosCabos) c.geometry.setDrawRange(0, Infinity);
  }

  function atualizarEnergia() {
    ligado = etapaAtual >= 14;
    ledPower.material = ligado ? matLedOn : matLedOff;
    ledGpu.material = ligado ? matLedRgb : matLedOff;
    for (const l of ledsVentoinha) l.material = ligado ? matLedRgb : matLedOff;
  }

  function concluirEtapaAtual() {
    etapaAtual = Math.min(14, etapaAtual + 1);
    subFase = 'principal';
    subFeitos.clear();
    atualizarEnergia();
    cena.renderer.shadowMap.needsUpdate = true;
    prepararInteracaoAtual();
  }

  // Finalizacao cinematografica apos soltar a peca no ghost verde (ou clicar "Fazer automatico")
  function encaixarPeca(cfg) {
    animando = true;
    ghostGrp.visible = false;
    anelDestaque.visible = false;
    const poseAtual = [cfg.obj.position.x, cfg.obj.position.y, cfg.obj.position.z, cfg.obj.rotation.x, cfg.obj.rotation.y, cfg.obj.rotation.z];
    const destW = mundoDo(cfg, cfg.inst);
    ancora3D.copy(destW);
    atualizarAncoraTela();

    // Zoom cinematografico no encaixe!
    if (cfg.etapa === 2) cena.focar(V(GX - 175, 348, 0), 1.85, 0.65, V(0.72, 0.22, 1.08));
    else if (cfg.etapa === 4) cena.focar(V(GX - 36, 300, Z_PCB), 1.55, 0.65, V(0.22, 0.16, 1.35));
    else if (cfg.etapa === 5) cena.focar(V(GX - 64, 348, Z_PCB), 2.55, 0.65, V(0.24, 0.18, 1.35));
    else if (cfg.etapa === 6) cena.focar(V(GX - 64, 348, Z_PCB + 14), 2.8, 0.65, V(0.28, 0.2, 1.32));
    else if (cfg.etapa === 7) cena.focar(V(GX - 64, 348, Z_PCB + 34), 1.95, 0.65, V(0.35, 0.24, 1.3));
    else if (cfg.etapa === 8) cena.focar(V(GX + 34, 346, Z_PCB + 18), 2.25, 0.65, V(0.24, 0.2, 1.35));
    else if (cfg.etapa === 9) cena.focar(V(GX - 50, 266, Z_PCB), 2.55, 0.65, V(0.18, 0.14, 1.35));
    else if (cfg.etapa === 10) cena.focar(V(GX - 120, 86, 0), 1.65, 0.65, V(0.45, 0.24, 1.25));
    else if (cfg.etapa === 11) cena.focar(V(GX + 70, 120, 16), 1.55, 0.65, V(0.34, 0.22, 1.3));
    else if (cfg.etapa === 12) cena.focar(V(GX - 72, 230, 34), 1.65, 0.65, V(0.38, 0.24, 1.3));

    let seq;
    if (cfg.etapa === 9) {
      seq = voarPara(cfg.obj, poseAtual, [cfg.inst[0], cfg.inst[1], cfg.inst[2] + 12, 0, 0.5, 0], 0.55, 45)
        .then(() => cena.tween(0.4, (k) => {
          cfg.obj.position.z = cfg.inst[2] + 12 * (1 - k);
          cfg.obj.rotation.y = 0.5 * (1 - k);
        }));
    } else {
      seq = voarPara(cfg.obj, poseAtual, cfg.inst, 0.55, 55);
    }

    if (cfg.etapa === 5) {
      seq = seq.then(() => cena.tween(0.45, (k) => { alavancaCpu.rotation.x = -1.4 * (1 - k); }));
    } else if (cfg.etapa === 6) {
      seq = seq.then(() => cena.tween(0.7, (k) => {
        gotaPasta.visible = true;
        const s = 0.25 + k * 0.75;
        gotaPasta.scale.set(s, s, 0.45);
        emboloSer.position.z = 96 - k * 18;
      })).then(() => cena.tween(0.4, (k) => {
        seringaGrp.position.z = Z_PCB + 24 + k * 110;
        if (k >= 0.99) seringaGrp.visible = false;
      }));
    }

    seq.then(() => {
      animando = false;
      if (cfg.etapa === 4 || cfg.etapa === 9) {
        subFase = 'parafusos';
        subFeitos.clear();
        prepararInteracaoAtual();
      } else if (cfg.etapa === 11) {
        subFase = 'cabos';
        subFeitos.clear();
        prepararInteracaoAtual();
      } else {
        setTimeout(() => concluirEtapaAtual(), 420);
      }
    });
  }

  // Avanco automatico (botao "Fazer passo" no pop-up ou pulo na lista)
  function irPara(alvo) {
    if (animando) return;
    const clamped = Math.max(0, Math.min(14, alvo));
    if (clamped === etapaAtual + 1) {
      // Executa o passo atual automaticamente com animacao!
      const prox = clamped;
      if (DRAG_POR_ETAPA[prox] && subFase === 'principal') {
        encaixarPeca(DRAG_POR_ETAPA[prox]);
        return;
      }
      etapaAtual = prox;
      subFase = 'principal';
      subFeitos.clear();
      posicionarInstantaneo(etapaAtual);
      atualizarEnergia();
      prepararInteracaoAtual();
      return;
    }
    etapaAtual = clamped;
    subFase = 'principal';
    subFeitos.clear();
    posicionarInstantaneo(etapaAtual);
    atualizarEnergia();
    prepararInteracaoAtual();
  }

  // ---------- Eventos de Mouse / Toque (Drag 3D + Parafusos + Modo Cabos) ----------
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  const dom = cena.renderer.domElement;

  function calcPtr(e) {
    const rect = dom.getBoundingClientRect();
    ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    ray.setFromCamera(ptr, cena.camera);
  }

  function conectarParCabo(par) {
    subFeitos.add(par.id);
    caboSelecionado = null;
    previewCaboMesh.visible = false;
    animando = true;
    if (par.grp) par.grp.visible = true;
    // Se for cabo da fonte (etapa 13), gira levemente para mostrar o caminho nos velcros!
    const prom = animarTubo(par.tubo, 0.85);
    prom.then(() => {
      animando = false;
      const lista = PARES_CABOS[etapaAtual + 1];
      if (subFeitos.size >= lista.length) {
        if (etapaAtual + 1 === 13) {
          cena.focar(V(GX + 10, 240, -10), 1.22, 0.7, V(-0.6, 0.25, -1.2));
          setTimeout(() => concluirEtapaAtual(), 950);
        } else {
          concluirEtapaAtual();
        }
      } else {
        prepararInteracaoAtual();
      }
    });
  }

  function clicarMarcador(hit) {
    const ud = hit.object.userData;
    if (ud.tipo === 'parafuso-tampa') {
      subFeitos.add(ud.idx);
      const ts = thumbscrews[ud.idx];
      ud.grp.visible = false;
      animando = true;
      cena.tween(0.45, (k) => { ts.position.z = GD / 2 + 5 + k * 28; ts.rotation.z = k * Math.PI * 5; }).then(() => {
        if (subFeitos.size >= 4) {
          cena.tween(0.75, (k) => {
            tampaGrp.position.set(-k * 240, 0, k * 250);
            if (k >= 0.99) tampaGrp.visible = false;
          }).then(() => { animando = false; concluirEtapaAtual(); });
        } else {
          animando = false;
          prepararInteracaoAtual();
        }
      });
    } else if (ud.tipo === 'espacador') {
      subFeitos.add(ud.idx);
      ud.grp.visible = false;
      animando = true;
      animarChavePonto(ud.wx, ud.wy, Z_TRAY + 14).then(() => {
        const mapa = [[0, 1], [2], [3, 4], [5]];
        for (const si of mapa[ud.idx]) standoffsMeshes[si].visible = true;
        animando = false;
        if (subFeitos.size >= 4) concluirEtapaAtual();
        else prepararInteracaoAtual();
      });
    } else if (ud.tipo === 'parafuso-mobo') {
      subFeitos.add(ud.idx);
      ud.grp.visible = false;
      animando = true;
      animarChavePonto(ud.wx, ud.wy, Z_PCB + 8).then(() => {
        const mapa = [[0, 1], [5], [2], [3, 4]];
        for (const pi of mapa[ud.idx]) parafusosMoboMeshes[pi].visible = true;
        animando = false;
        if (subFeitos.size >= 4) concluirEtapaAtual();
        else prepararInteracaoAtual();
      });
    } else if (ud.tipo === 'parafuso-ssd') {
      ud.grp.visible = false;
      animando = true;
      pfSsd.visible = true;
      animarChavePonto(ud.wx, ud.wy, Z_PCB + 12).then(() => {
        animando = false;
        concluirEtapaAtual();
      });
    } else if (ud.tipo === 'cabo-ponta') {
      if (!caboSelecionado) {
        caboSelecionado = {
          par: ud.par,
          origem: ud.lado === 'a' ? ud.par.a : ud.par.b,
          destino: ud.lado === 'a' ? ud.par.b : ud.par.a,
          ladoOrigem: ud.lado,
          nome: ud.par.nome,
        };
        ud.vis.material = matHighlightVerde;
        ancora3D.copy(caboSelecionado.destino);
        notificarUI();
      } else if (caboSelecionado.par.id === ud.par.id && caboSelecionado.ladoOrigem !== ud.lado) {
        conectarParCabo(ud.par);
      } else {
        // Troca de cabo selecionado
        caboSelecionado = {
          par: ud.par,
          origem: ud.lado === 'a' ? ud.par.a : ud.par.b,
          destino: ud.lado === 'a' ? ud.par.b : ud.par.a,
          ladoOrigem: ud.lado,
          nome: ud.par.nome,
        };
        ancora3D.copy(caboSelecionado.destino);
        notificarUI();
      }
    }
  }

  const onPointerDown = (e) => {
    if (animando || e.button !== 0) return;
    calcPtr(e);

    // 1. Checa marcadores (parafusos ou conectores de cabos)
    if (marcadoresAtivos.length) {
      const hitsM = ray.intersectObjects(marcadoresAtivos, false);
      if (hitsM.length) {
        e.stopPropagation();
        clicarMarcador(hitsM[0]);
        return;
      }
    }

    // 2. Checa se clicou na peca arrastavel da mesa (Drag 3D!)
    const cfg = DRAG_POR_ETAPA[etapaAtual + 1];
    if (cfg && subFase === 'principal' && dragHitMeshes.length) {
      const hitsP = ray.intersectObjects(dragHitMeshes, false);
      if (hitsP.length) {
        arrastandoPeca = cfg;
        pertoDoSnap = false;
        cena.controles.enabled = false;
        dom.style.cursor = 'grabbing';
        const camDir = new THREE.Vector3();
        cena.camera.getWorldDirection(camDir);
        const centroPeca = mundoDo(cfg, [cfg.obj.position.x, cfg.obj.position.y, cfg.obj.position.z]);
        planoDrag.setFromNormalAndCoplanarPoint(camDir.negate(), centroPeca);
        const inter = new THREE.Vector3();
        if (ray.ray.intersectPlane(planoDrag, inter)) offsetDrag.copy(centroPeca).sub(inter);
        // Ancora do pop-up vai para o encaixe verde no gabinete enquanto arrasta!
        ancora3D.copy(mundoDo(cfg, cfg.inst));
        atualizarAncoraTela();
      }
    }
  };

  const onPointerMove = (e) => {
    if (animando) { dom.style.cursor = ''; return; }
    calcPtr(e);

    // Arrastando peca em 3D
    if (arrastandoPeca) {
      const inter = new THREE.Vector3();
      if (ray.ray.intersectPlane(planoDrag, inter)) {
        const alvoW = inter.add(offsetDrag);
        const destW = mundoDo(arrastandoPeca, arrastandoPeca.inst);
        const dist = alvoW.distanceTo(destW);
        pertoDoSnap = dist < 115;
        ghostMesh.material = pertoDoSnap ? matGhostSnap : matGhost;
        if (arrastandoPeca.emRaiz) {
          arrastandoPeca.obj.position.set(alvoW.x, Math.max(12, alvoW.y), alvoW.z);
        } else {
          arrastandoPeca.obj.position.set(alvoW.x - GX, Math.max(12, alvoW.y), alvoW.z);
        }
        // Rotaciona gradualmente para a orientacao de encaixe ao se aproximar do gabinete
        const tRot = Math.max(0, Math.min(1, 1 - dist / 280));
        arrastandoPeca.obj.rotation.set(
          arrastandoPeca.mesa[3] + (arrastandoPeca.inst[3] - arrastandoPeca.mesa[3]) * tRot,
          arrastandoPeca.mesa[4] + (arrastandoPeca.inst[4] - arrastandoPeca.mesa[4]) * tRot,
          arrastandoPeca.mesa[5] + (arrastandoPeca.inst[5] - arrastandoPeca.mesa[5]) * tRot
        );
        cena.pedir();
      }
      return;
    }

    // Modo Cabos: estica preview do fio da origem ate o cursor
    if (caboSelecionado) {
      const camDir = new THREE.Vector3();
      cena.camera.getWorldDirection(camDir);
      const planoC = new THREE.Plane().setFromNormalAndCoplanarPoint(camDir.negate(), caboSelecionado.origem);
      const inter = new THREE.Vector3();
      if (ray.ray.intersectPlane(planoC, inter)) {
        atualizarPreviewCabo(caboSelecionado.origem, inter);
      }
    }

    // Cursor de hover
    let hover = false;
    if (marcadoresAtivos.length && ray.intersectObjects(marcadoresAtivos, false).length) hover = true;
    else if (dragHitMeshes.length && subFase === 'principal' && ray.intersectObjects(dragHitMeshes, false).length) hover = true;
    dom.style.cursor = hover ? (dragHitMeshes.length && subFase === 'principal' ? 'grab' : 'pointer') : '';
  };

  const onPointerUp = (e) => {
    // Soltar peca arrastada
    if (arrastandoPeca) {
      const cfg = arrastandoPeca;
      arrastandoPeca = null;
      cena.controles.enabled = true;
      dom.style.cursor = '';
      if (pertoDoSnap) {
        encaixarPeca(cfg);
      } else {
        // Volta suavemente para a mesa e mantem a ancora na peca
        const atual = [cfg.obj.position.x, cfg.obj.position.y, cfg.obj.position.z, cfg.obj.rotation.x, cfg.obj.rotation.y, cfg.obj.rotation.z];
        voarPara(cfg.obj, atual, cfg.mesa, 0.35, 35);
        ancora3D.copy(mundoDo(cfg, cfg.mesa)).add(V(0, 35, 0));
        atualizarAncoraTela();
      }
      return;
    }

    // Modo Cabos: se o usuario ARRASTOU da origem e soltou em cima do destino, conecta tambem!
    if (caboSelecionado && marcadoresAtivos.length) {
      calcPtr(e);
      const hitsM = ray.intersectObjects(marcadoresAtivos, false);
      if (hitsM.length) {
        const ud = hitsM[0].object.userData;
        if (ud.tipo === 'cabo-ponta' && ud.par.id === caboSelecionado.par.id && ud.lado !== caboSelecionado.ladoOrigem) {
          conectarParCabo(ud.par);
        }
      }
    }
  };

  dom.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  const onCamChange = () => atualizarAncoraTela();
  cena.controles.addEventListener('change', onCamChange);

  function moverCamera(acao) {
    const t = cena.controles.target.clone();
    if (acao === 'esq') { t.x -= 180; cena.focar(t, cena.camera.zoom, 0.45); }
    else if (acao === 'dir') { t.x += 180; cena.focar(t, cena.camera.zoom, 0.45); }
    else if (acao === 'placa') cena.focar(V(GX - 36, 294, 0), 1.5, 0.6, V(0.22, 0.18, 1.35));
    else if (acao === 'tras') cena.focar(V(GX, 240, -10), 1.15, 0.65, V(-0.55, 0.24, -1.25));
    else cena.focar(V(135, 215, 0), 0.94, 0.65, V(0.38, 0.36, 1.32));
  }

  posicionarInstantaneo(0);
  cena.controles.enablePan = true;
  cena.controles.screenSpacePanning = true;
  cena.controles.panSpeed = 1.15;
  cena.dir.set(0.38, 0.36, 1.32).normalize();
  cena.definir({ objeto: raiz, sombra: 960 });
  if (cena.host?.clientWidth) cena.medir();
  prepararInteracaoAtual();

  let pulso = 0;
  const timer = window.setInterval(() => {
    if (!cena.visivel || cena.pausado || document.hidden) return;
    pulso += 0.16;
    let sujo = false;
    if (ligado) {
      for (const f of fans) f.rotation.z -= 0.45;
      sujo = true;
    }
    if (anelDestaque.visible) {
      const sc = 1 + Math.sin(pulso) * 0.1;
      anelDestaque.scale.set(sc, sc, 1);
      sujo = true;
    }
    if (ghostGrp.visible) {
      matGhost.opacity = pertoDoSnap ? 0.56 : 0.22 + Math.sin(pulso) * 0.1;
      sujo = true;
    }
    if (marcadoresAtivos.length) {
      const sc = 1 + Math.sin(pulso * 1.2) * 0.16;
      for (const h of marcadoresAtivos) {
        h.userData.aro.scale.set(sc, sc, 1);
        h.userData.aro.lookAt(cena.camera.position);
      }
      sujo = true;
    }
    atualizarAncoraTela();
    if (sujo) cena.pedir();
  }, 50);

  function destruir() {
    dom.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    cena.controles.removeEventListener('change', onCamChange);
    dom.style.cursor = '';
    cena.controles.enabled = true;
    cena.controles.enablePan = false;
    clearInterval(timer);
    for (const g of geos) g.dispose();
    for (const m of mats) m.dispose();
    for (const t of texs) t.dispose();
  }

  return {
    irPara,
    moverCamera,
    destruir,
    get etapa() { return etapaAtual; },
  };
}
