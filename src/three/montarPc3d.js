// Simulador 3D interativo de montagem de PC estilo PC Building Simulator:
// - Bancada completa com gabinete aberto e pecas na manta antiestatica
// - Drag & Drop 3D real com ghost verde brilhante no slot destino
// - Parafusos clicaveis com animacao de chave Phillips e contador
// - Modo Cabos ponto-a-ponto com fio dinamico seguindo o cursor e auto-routing traseiro
// - Projecao 3D -> 2D para pop-up flutuante ancorado direto no equipamento/slot!
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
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
  { id: 'cabos', titulo: '13. Modo Cabos: Alimentação da Fonte', acao: 'Arraste cada plugue da fonte até a entrada verde', desc: 'Encaixe um cabo por vez: ATX 24 pinos (placa-mãe), EPS 4+4 pinos (CPU) e PCIe 6+2 pinos (GPU).', dica: 'Nunca confunda EPS 4+4p (CPU) com PCIe 6+2p (GPU): a pinagem elétrica é invertida.' },
  { id: 'fpanel', titulo: '14. Modo Cabos: F_PANEL e Ligar PC!', acao: 'Arraste cada plugue do gabinete nos pinos certos', desc: 'Encaixe POWER SW (pinos 6-8), RESET SW (5-7) e POWER LED +/- (2-4) no bloco F_PANEL e aperte Power!', dica: 'Power SW e Reset SW não têm polaridade; já o Power LED precisa de + e - certos.' },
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

// Motor de audio sintetico Web Audio (cliques mecanicos, chave Phillips, cabo e bipe de POST)
function criarAudioPcbs() {
  let ctx = null;
  let ativo = true;
  const getCtx = () => {
    if (!ativo) return null;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch { return null; }
  };
  const tom = (freq, dur, tipo = 'sine', ganho = 0.08, delay = 0) => {
    const c = getCtx(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.setValueAtTime(freq, c.currentTime + delay);
    g.gain.setValueAtTime(0.0001, c.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(ganho, c.currentTime + delay + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + dur);
    o.connect(g); g.connect(c.destination);
    o.start(c.currentTime + delay); o.stop(c.currentTime + delay + dur + 0.02);
  };
  return {
    get ativo() { return ativo; },
    setAtivo(v) { ativo = Boolean(v); },
    snap() { tom(680, 0.045, 'triangle', 0.06); },
    clique() { tom(220, 0.06, 'square', 0.07); tom(480, 0.05, 'triangle', 0.06, 0.035); },
    parafuso() {
      for (let i = 0; i < 4; i++) tom(310 + i * 45, 0.045, 'sawtooth', 0.035, i * 0.065);
    },
    cabo() { tom(380, 0.05, 'sine', 0.06); tom(560, 0.07, 'triangle', 0.07, 0.045); },
    post() { tom(1000, 0.16, 'square', 0.07, 0.15); tom(520, 0.25, 'sine', 0.04, 0.35); },
  };
}

export function montarPc3D(cena, callbacks = {}) {
  const aoAtualizar = typeof callbacks === 'function' ? callbacks : (callbacks.aoAtualizar || (() => {}));
  const aoAncora = typeof callbacks === 'object' ? (callbacks.aoAncora || (() => {})) : (() => {});
  const som = criarAudioPcbs();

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

  // Feixe multi-fios realista (4 a 6 fios paralelos coloridos/trancados + abracadeiras, igual foto real!)
  const feixeCabos = (pai, pts, offsets, raio, matsFios) => {
    const lista = [];
    offsets.forEach(([ox, oy, oz], idx) => {
      const shifted = pts.map((p) => V(p.x + ox, p.y + oy, p.z + oz));
      lista.push(tubo(pai, shifted, raio, matsFios[idx % matsFios.length]));
    });
    return lista;
  };

  // ---------- Texturas ----------
  const texMadeira = regT(texturaCanvas(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c8a67c'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(130,88,48,0.12)' : 'rgba(255,238,210,0.08)';
      ctx.fillRect(0, i * 6.2, w, 3);
    }
  }));
  const texManta = regT(texturaCanvas(1024, 768, (ctx, w, h) => {
    ctx.fillStyle = '#173d54'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(148,210,255,0.14)'; ctx.lineWidth = 2;
    for (let x = 32; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 32; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = '#62b6cb'; ctx.lineWidth = 6; ctx.strokeRect(14, 14, w - 28, h - 28);
    // Compartimentos demarcados na ordem real da bancada (x: 70..910 -> 0..1024, z: -260..300 -> 0..768)
    const mapX = (wx) => ((wx - 70) / 840) * w;
    const mapZ = (wz) => ((wz + 260) / 560) * h;
    const slots = [
      [240, -110, 290, 280, '4. PLACA-MAE ATX'],
      [515, -145, 184, 172, '10. FONTE 650W'],
      [755, -145, 130, 140, '7. COOLER TORRE'],
      [240, 135, 266, 138, '12. GPU RTX'],
      [505, 65, 146, 92, '11. HD SATA'],
      [665, 65, 96, 128, '8. RAM A2/B2'],
      [810, 65, 154, 72, '2. ESPELHO I/O'],
      [475, 215, 92, 74, '5. CPU'],
      [605, 215, 124, 62, '6. PASTA'],
      [755, 215, 126, 62, '9. SSD M.2'],
    ];
    for (const [cx, cz, sw, sh, lbl] of slots) {
      const rx = mapX(cx - sw / 2), ry = mapZ(cz - sh / 2);
      const rw = (sw / 840) * w, rh = (sh / 560) * h;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.fillStyle = '#bae6fd';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(lbl, rx + 8, ry + rh - 10);
    }
    ctx.fillStyle = '#e0f2fe'; ctx.font = 'bold 18px monospace';
    ctx.fillText('MANTA ESD · PECAS ORGANIZADAS POR COMPARTIMENTO', 28, h - 22);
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
  const texTelaOff = regT(texturaCanvas(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#090d16'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e293b'; ctx.font = 'bold 18px monospace';
    ctx.fillText('SEM SINAL · AGUARDANDO POST...', 78, 165);
  }));
  const texTelaPost = regT(texturaCanvas(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#0b1220'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e3a8a'; ctx.fillRect(0, 0, w, 42);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 20px monospace';
    ctx.fillText('BANCADA B650 PRO · UEFI POST OK', 20, 28);
    ctx.font = 'bold 15px monospace';
    const linhas = [
      ['#38bdf8', 'CPU:  Core i7 3.8 GHz (Temp: 34 C)'],
      ['#4ade80', 'RAM:  16384 MB DDR5 Dual-Channel (A2/B2)'],
      ['#fb923c', 'NVMe: M.2 PCIe 4.0 1TB [OK]'],
      ['#facc15', 'SATA: Port 1 SSD/HDD 1TB [OK]'],
      ['#c084fc', 'GPU:  RTX 4070 12GB GDDR6X [PCIe x16]'],
      ['#22c55e', 'FANS: 3x Gabinete + Cooler Torre [OK]'],
      ['#e2e8f0', '----------------------------------------'],
      ['#4ade80', '1 BIPE CURTO · TODOS OS TESTES PASSARAM!'],
    ];
    linhas.forEach(([cor, txt], idx) => {
      ctx.fillStyle = cor;
      ctx.fillText(txt, 22, 76 + idx * 29);
    });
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

  const matTelaOff = regM(new THREE.MeshBasicMaterial({ map: texTelaOff }));
  const matTelaPost = regM(new THREE.MeshBasicMaterial({ map: texTelaPost }));
  const matLedStandby = regM(new THREE.MeshBasicMaterial({ color: 0xf59e0b }));

  // ---------- Cena Raiz: Bancada MUITO Ampla + Gabinete + Monitor de POST + Bandeja + Manta ESD ----------
  const raiz = new THREE.Group();
  box(raiz, 2300, 28, 940, matMesa, 120, -14, 40, { contorno: true, arred: 4 });
  box(raiz, 840, 4, 560, matManta, 490, 2, 20, { contorno: true, sombra: false });

  // Monitor de bancada 3D bem apoiado na mesa ampla + cabo HDMI indo para tras do gabinete!
  const monGrp = new THREE.Group();
  monGrp.position.set(-650, 0, -90);
  monGrp.rotation.y = 0.28;
  box(monGrp, 130, 10, 96, matGab, 0, 5, 0, { contorno: true, arred: 2 });
  box(monGrp, 26, 155, 22, matAcoEsc, 0, 82, -18, { contorno: true });
  box(monGrp, 280, 178, 16, matGab, 0, 222, 0, { contorno: true, arred: 3 });
  const telaMonitor = new THREE.Mesh(regG(new THREE.PlaneGeometry(262, 160)), matTelaOff);
  telaMonitor.position.set(0, 222, 9);
  monGrp.add(telaMonitor);
  const ledMonitor = box(monGrp, 10, 4, 4, matLedStandby, 114, 139, 9);
  raiz.add(monGrp);
  tubo(raiz, [V(-640, 145, -108), V(-580, 50, -145), V(-465, 28, -110), V(-435, 220, -20)], 3.2, matCabo24);

  // Bandeja magnetica de parafusos + ferramentas reais da bancada (alicate de corte, zip ties, manual!)
  const bandejaGrp = new THREE.Group();
  bandejaGrp.position.set(22, 6, 225);
  const tigela = new THREE.Mesh(regG(new THREE.CylinderGeometry(34, 28, 12, 24)), matAluminio);
  bandejaGrp.add(tigela);
  const fundoTigela = new THREE.Mesh(regG(new THREE.CylinderGeometry(29, 29, 4, 24)), matChaveCabo);
  fundoTigela.position.y = 5; bandejaGrp.add(fundoTigela);
  for (let i = 0; i < 8; i++) {
    const a = i * 0.82, r = 9 + (i % 3) * 6;
    const pf = new THREE.Mesh(regG(new THREE.CylinderGeometry(2.2, 2.2, 6, 8)), i % 2 ? matLatao : matAluminio);
    pf.position.set(Math.cos(a) * r, 8, Math.sin(a) * r); pf.rotation.z = Math.PI / 2; pf.rotation.y = a;
    bandejaGrp.add(pf);
  }
  raiz.add(bandejaGrp);

  // Manual aberto da placa-mae a esquerda do gabinete
  const manualGrp = new THREE.Group();
  manualGrp.position.set(-590, 4, 210);
  manualGrp.rotation.y = 0.22;
  const matPapel = mat(0xf8fafc, { roughness: 0.9 });
  box(manualGrp, 105, 3, 140, matPapel, -53, 0, 0, { contorno: true });
  box(manualGrp, 105, 3, 140, matPapel, 53, 0, 0, { contorno: true });
  box(manualGrp, 6, 4, 140, matGab, 0, 0, 0);
  raiz.add(manualGrp);

  // Enforca-gatos (zip ties) pretos e alicate de corte lateral vermelho ao lado da manta
  const ferramentasMesa = new THREE.Group();
  ferramentasMesa.position.set(965, 4, 180);
  for (let i = 0; i < 6; i++) {
    const zt = box(ferramentasMesa, 95, 2.2, 3.2, matBorracha, i * 6 - 15, 0, -40 + i * 11, { sombra: false });
    zt.rotation.y = 0.35 + i * 0.08;
  }
  const alicate = new THREE.Group();
  alicate.position.set(22, 4, 65); alicate.rotation.y = -0.5;
  box(alicate, 54, 7, 10, matCaboEps, -18, 0, -9, { arred: 2 });
  box(alicate, 54, 7, 10, matCaboEps, -18, 0, 9, { arred: 2 });
  box(alicate, 32, 6, 16, matAluminio, 18, 0, 0, { contorno: true });
  ferramentasMesa.add(alicate);
  raiz.add(ferramentasMesa);

  const GX = -230;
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
  // Grade perfurada de ventilacao no topo do PSU shroud (igual gabinete real da foto!)
  for (let gx = -165; gx <= 155; gx += 16) box(gab, 8, 2, 130, matGabInt, gx, 132, 4, { sombra: false });
  box(gab, 10, 114, GD - 18, matGab, 28, 69, 0);
  // Baia aberta do HD/SSD SATA (base + trilhos laterais vazados, deixando o disco e conectores 100% visiveis!)
  box(gab, 138, 6, 94, matAcoEsc, 110, 34, 16, { contorno: true });
  box(gab, 6, 46, 94, matAcoEsc, 176, 56, 16, { contorno: true });
  box(gab, 138, 46, 6, matAcoEsc, 110, 56, -28, { contorno: true });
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

  // Hitbox generosa invisivel para agarrar pecas pequenas/finas na mesa sem errar
  const dragHitBox = new THREE.Mesh(regG(new THREE.BoxGeometry(1, 1, 1)), matHitInvis);
  dragHitBox.visible = false;
  raiz.add(dragHitBox);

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
  // Retentor metalico ILM do soquete da CPU (abre e fecha sobre o IHS na animacao!)
  const tampaSoqueteCpu = new THREE.Group();
  tampaSoqueteCpu.position.set(-28, 82, 12);
  box(tampaSoqueteCpu, 54, 5, 4, matAluminio, 0, -2, 0);
  box(tampaSoqueteCpu, 54, 5, 4, matAluminio, 0, -54, 0);
  box(tampaSoqueteCpu, 5, 54, 4, matAluminio, -25, -28, 0);
  box(tampaSoqueteCpu, 5, 54, 4, matAluminio, 25, -28, 0);
  placaGrp.add(tampaSoqueteCpu);

  const alavancaCpu = new THREE.Group();
  alavancaCpu.position.set(5, 26, 12);
  box(alavancaCpu, 3, 56, 3, matAluminio, 0, 28, 0);
  box(alavancaCpu, 12, 3, 3, matAluminio, 6, 56, 0);
  placaGrp.add(alavancaCpu);
  const travasRam = [];
  for (let i = 0; i < 4; i++) {
    const rx = 42 + i * 14;
    box(placaGrp, 7, 108, 11, i % 2 === 1 ? matRamSlotDest : matRamSlot, rx, 52, 8);
    const tTop = box(placaGrp, 8, 6, 13, matTrava, rx, 107, 9);
    const tBot = box(placaGrp, 8, 6, 13, matTrava, rx, -3, 9);
    if (i === 1 || i === 3) travasRam.push([tTop, tBot]);
  }
  // Conector ATX 24 pinos detalhado (2 fileiras x 12 pinos dourados + trava lateral)
  box(placaGrp, 18, 76, 15, matRamSlot, 122, 50, 10, { contorno: true });
  for (let r = 0; r < 12; r++) {
    for (let c = 0; c < 2; c++) {
      const p24 = new THREE.Mesh(regG(new THREE.CylinderGeometry(1.1, 1.1, 7, 6)), matOuro);
      p24.rotation.x = Math.PI / 2; p24.position.set(118 + c * 7, 17 + r * 6, 16); placaGrp.add(p24);
    }
  }
  // Conector CPU_PWR EPS 8 pinos (2 fileiras x 4 pinos dourados)
  box(placaGrp, 34, 16, 15, matRamSlot, -90, 120, 10, { contorno: true });
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 2; r++) {
      const p8 = new THREE.Mesh(regG(new THREE.CylinderGeometry(1.2, 1.2, 7, 6)), matOuro);
      p8.rotation.x = Math.PI / 2; p8.position.set(-101 + c * 7.2, 117 + r * 6, 16); placaGrp.add(p8);
    }
  }
  // Porta SATA_1 (conector em L na placa-mae)
  box(placaGrp, 14, 24, 15, matCaboSata, 122, -76, 10, { contorno: true });
  box(placaGrp, 10, 32, 14, matCaboPcie, 122, -12, 9);
  box(placaGrp, 134, 13, 13, matAluminio, -30, -60, 9, { contorno: true });
  box(placaGrp, 126, 6, 14, matRamSlot, -30, -60, 10);
  const travaPcie = box(placaGrp, 10, 12, 12, matTrava, 42, -60, 10);
  box(placaGrp, 44, 10, 11, matRamSlot, -74, -96, 8);
  box(placaGrp, 48, 46, 12, matVrm, 78, -76, 9, { contorno: true, arred: 2 });
  const bat = new THREE.Mesh(regG(new THREE.CylinderGeometry(11.5, 11.5, 4, 18)), matAluminio);
  bat.rotation.x = Math.PI / 2; bat.position.set(-88, -28, 5); placaGrp.add(bat);
  // Bloco F_PANEL de 9 pinos com base colorida por funcao (PWR LED verde, PWR SW laranja, HDD LED vermelho, RESET azul)
  box(placaGrp, 54, 18, 9, matRamSlot, 76, -120, 7, { contorno: true });
  box(placaGrp, 16, 7, 10, matCaboFp1, 63, -116, 7.5); // PWR LED +/-
  box(placaGrp, 16, 7, 10, matCaboSata, 81, -116, 7.5); // PWR SW
  box(placaGrp, 16, 7, 10, matCaboEps, 63, -124, 7.5);  // HDD LED
  box(placaGrp, 16, 7, 10, matCaboFp2, 81, -124, 7.5);  // RESET SW
  for (let i = 0; i < 5; i++) {
    if (i < 4) {
      const pTop = new THREE.Mesh(regG(new THREE.CylinderGeometry(1.3, 1.3, 12, 6)), matOuro);
      pTop.rotation.x = Math.PI / 2; pTop.position.set(58 + i * 9, -116, 10); placaGrp.add(pTop);
    }
    const pBot = new THREE.Mesh(regG(new THREE.CylinderGeometry(1.3, 1.3, 12, 6)), matOuro);
    pBot.rotation.x = Math.PI / 2; pBot.position.set(58 + i * 9, -124, 10); placaGrp.add(pBot);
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

  // 8. Memoria RAM A2/B2 (2 pentes individuais para animar encaixe um por vez!)
  const ramGrp = new THREE.Group();
  const pentesRam = [];
  for (const dx of [-14, 14]) {
    const pg = new THREE.Group();
    box(pg, 6.5, 106, 38, matRamDissip, dx, 0, 0, { contorno: true });
    const ledRam = box(pg, 6.8, 106, 6, matLedOff, dx, 0, 19);
    ledsVentoinha.push(ledRam);
    ramGrp.add(pg);
    pentesRam.push(pg);
  }
  pc.add(ramGrp);

  // 9. SSD M.2 NVMe
  const ssdGrp = new THREE.Group();
  ssdGrp.add(new THREE.Mesh(regG(new THREE.BoxGeometry(84, 22, 3.8)), [matPcb, matPcb, matPcb, matPcb, matSsdFace, matPcb]));
  const pfSsd = new THREE.Mesh(regG(new THREE.CylinderGeometry(3.4, 3.4, 5, 8)), matAluminio);
  pfSsd.rotation.x = Math.PI / 2; pfSsd.position.set(41, 0, 1); pfSsd.visible = false; ssdGrp.add(pfSsd);
  pc.add(ssdGrp);

  // 10. Fonte ATX 650W Modular + chicote de cabos soltos descansando sobre a mesa apos instalar a fonte!
  const fonteGrp = new THREE.Group();
  const psuMesh = new THREE.Mesh(regG(new THREE.BoxGeometry(162, 84, 150)), [matPsuMod, matAcoEsc, matPsu, matPsu, matPsuLabel, matPsuMod]);
  psuMesh.castShadow = true; fonteGrp.add(psuMesh);
  pc.add(fonteGrp);

  // Chicotes multi-fios soltos saindo da fonte modular sobre a mesa (igual foto real!)
  const soltoAtx = new THREE.Group();
  feixeCabos(soltoAtx, [V(-54, 72, 22), V(-18, 48, 92), V(22, 12, 165), V(62, 10, 218)], [[-4, 0, 0], [-1.5, 1.5, 0], [1.5, -1.5, 0], [4, 0, 0]], 2.1, [matCabo24, matCaboSata, matOuro, matCaboEps]);
  box(soltoAtx, 20, 14, 48, matRamSlot, 66, 10, 232, { contorno: true });
  soltoAtx.visible = false; pc.add(soltoAtx);

  const soltoEps = new THREE.Group();
  feixeCabos(soltoEps, [V(-54, 62, 34), V(-34, 40, 108), V(-18, 10, 178), V(-12, 9, 234)], [[-2.5, 0, 0], [0, 1.5, 0], [2.5, 0, 0]], 1.8, [matOuro, matCabo24, matOuro]);
  box(soltoEps, 24, 12, 16, matRamSlot, -12, 9, 244, { contorno: true });
  soltoEps.visible = false; pc.add(soltoEps);

  const soltoPcie = new THREE.Group();
  feixeCabos(soltoPcie, [V(-54, 52, 46), V(-64, 34, 118), V(-78, 10, 186), V(-84, 9, 238)], [[-3, 0, 0], [0, 1.5, 0], [3, 0, 0]], 1.9, [matCabo24, matCaboPcie, matCabo24]);
  box(soltoPcie, 24, 12, 16, matRamSlot, -84, 9, 248, { contorno: true });
  soltoPcie.visible = false; pc.add(soltoPcie);

  // 11. HD / SSD SATA detalhado com entradas SATA Dados (7p L) e Energia (15p L) VIRADAS PARA A FRENTE (+Z)!
  const hdMesh = new THREE.Group();
  const hdCorpo = new THREE.Mesh(regG(new THREE.BoxGeometry(118, 26, 84)), [matAcoEsc, matAcoEsc, matHdFace, matAcoEsc, matAcoEsc, matAcoEsc]);
  hdCorpo.castShadow = true; hdMesh.add(hdCorpo);
  // Entradas SATA em formato L na face FRONTAL (+Z) viradas direto para a camera!
  box(hdMesh, 22, 10, 8, matRamSlot, -28, 0, 43, { contorno: true });
  box(hdMesh, 18, 4, 9, matOuro, -28, 0, 44); // 7 pinos Dados (menor)
  box(hdMesh, 38, 10, 8, matRamSlot, 16, 0, 43, { contorno: true });
  box(hdMesh, 32, 4, 9, matOuro, 16, 0, 44); // 15 pinos Energia (maior)
  pc.add(hdMesh);

  const caboSataDados = new THREE.Group();
  const caboSataDadosTubo = tubo(caboSataDados, [V(86, 218, Z_PCB + 14), V(122, 198, Z_TRAY + 8), V(122, 120, 40), V(94, 72, 82), V(82, 54, 74)], 3.4, matCaboSata);
  box(caboSataDados, 20, 12, 12, matCaboSata, 82, 54, 74, { contorno: true }); // plugue L 7p na frente do HD
  box(caboSataDados, 14, 14, 12, matCaboSata, 86, 218, Z_PCB + 14, { contorno: true });
  caboSataDados.visible = false; pc.add(caboSataDados);

  const caboSataEnergia = new THREE.Group();
  const caboSataEnergiaTubo = tubo(caboSataEnergia, [V(-54, 58, 30), V(20, 46, 86), V(126, 54, 88), V(126, 54, 74)], 3.8, matCabo24);
  box(caboSataEnergia, 36, 12, 12, matRamSlot, 126, 54, 74, { contorno: true }); // plugue L 15p na frente do HD
  caboSataEnergia.visible = false; pc.add(caboSataEnergia);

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

  // 13. 3 Cabos da Fonte individuais com FEIXES MULTI-FIOS + abracadeiras (fidelidade da foto!)
  const caboAtx24 = new THREE.Group();
  const ptsAtx = [V(-54, 88, Z_BACK), V(60, 108, Z_BACK), V(122, 175, Z_BACK), V(122, 315, Z_BACK), V(122, 338, Z_TRAY + 8), V(114, 344, Z_PCB + 34), V(88, 344, Z_PCB + 20)];
  const caboAtx24Tubos = feixeCabos(caboAtx24, ptsAtx, [[0, -14, 0], [0, -7, 0], [0, 0, 0], [0, 7, 0], [0, 14, 0]], 2.2, [matCaboSata, matCaboEps, matOuro, matCaboFp1, matCabo24]);
  box(caboAtx24, 18, 74, 14, matRamSlot, 86, 344, Z_PCB + 18, { contorno: true });
  box(caboAtx24, 5, 36, 9, matBorracha, 108, 344, Z_PCB + 30); // cable comb
  caboAtx24.visible = false; pc.add(caboAtx24);

  const caboEps8 = new THREE.Group();
  const ptsEps = [V(-92, 92, Z_BACK), V(-138, 220, Z_BACK), V(-138, 444, Z_BACK), V(-138, 444, Z_TRAY + 10), V(-132, 434, Z_PCB + 26), V(-126, 416, Z_PCB + 18)];
  const caboEps8Tubos = feixeCabos(caboEps8, ptsEps, [[-6, 0, 0], [-2, 0, 0], [2, 0, 0], [6, 0, 0]], 1.8, [matOuro, matCabo24, matOuro, matCabo24]);
  box(caboEps8, 32, 14, 14, matRamSlot, -126, 414, Z_PCB + 18, { contorno: true });
  caboEps8.visible = false; pc.add(caboEps8);

  const caboPcie8 = new THREE.Group();
  // Feixe paralelo de fios trancados fazendo curva natural em U por baixo da GPU (igual foto real!)
  const ptsPcie = [V(-54, 72, 16), V(-34, 128, 36), V(-24, 188, 76), V(-20, 236, 80), V(-20, 254, 68)];
  const caboPcie8Tubos = feixeCabos(caboPcie8, ptsPcie, [[-6, 0, 0], [-2, 0, 0], [2, 0, 0], [6, 0, 0]], 1.9, [matCabo24, matCaboPcie, matCabo24, matCaboPcie]);
  box(caboPcie8, 22, 14, 16, matRamSlot, -20, 256, 68, { contorno: true });
  box(caboPcie8, 18, 5, 8, matBorracha, -22, 212, 78); // cable comb
  caboPcie8.visible = false; pc.add(caboPcie8);

  // 14. 3 Cabinhos F_PANEL individuais (pares trancados fininhos + plugues reais!)
  const fp1 = new THREE.Group();
  const fp1Tubos = feixeCabos(fp1, [V(122, 205, Z_BACK), V(122, 198, Z_TRAY + 8), V(86, 166, Z_PCB + 20), V(45, 178, Z_PCB + 16)], [[0, 1.3, 0], [0, -1.3, 0]], 1.2, [matCaboSata, matCabo24]);
  box(fp1, 16, 7, 13, matRamSlot, 45, 178, Z_PCB + 15, { contorno: true });
  fp1.visible = false; pc.add(fp1);

  const fp2 = new THREE.Group();
  const fp2Tubos = feixeCabos(fp2, [V(122, 196, Z_BACK), V(122, 190, Z_TRAY + 8), V(84, 158, Z_PCB + 20), V(45, 170, Z_PCB + 16)], [[0, 1.3, 0], [0, -1.3, 0]], 1.2, [matCaboFp2, matAluminio]);
  box(fp2, 16, 7, 13, matRamSlot, 45, 170, Z_PCB + 15, { contorno: true });
  fp2.visible = false; pc.add(fp2);

  const fp3 = new THREE.Group();
  const fp3Tubos = feixeCabos(fp3, [V(122, 188, Z_BACK), V(122, 182, Z_TRAY + 8), V(80, 150, Z_PCB + 20), V(27, 178, Z_PCB + 16)], [[0, 1.3, 0], [0, -1.3, 0]], 1.2, [matCaboFp1, matAluminio]);
  box(fp3, 16, 7, 13, matRamSlot, 27, 178, Z_PCB + 15, { contorno: true });
  fp3.visible = false; pc.add(fp3);

  const todosCabos = [caboSataDadosTubo, caboSataEnergiaTubo, ...caboAtx24Tubos, ...caboEps8Tubos, ...caboPcie8Tubos, ...fp1Tubos, ...fp2Tubos, ...fp3Tubos];

  // ---------- Posicoes Organizadas na Manta (ZERO sobreposicao!) vs Instalado ----------
  const POS = {
    espelho: { obj: espelhoGrp, mesa: [810 - GX, 8, 65, 0, 0, Math.PI / 2],     inst: [-GW / 2 + 15, 348, Z_TRAY + 32, 0, 0, 0], ghost: [16, 148, 52],  etapa: 2,  emRaiz: false, anel: 1.2 },
    placa:   { obj: placaGrp,   mesa: [240 - GX, 8, -110, -Math.PI / 2, 0, 0],  inst: [-36, 294, Z_PCB, 0, 0, 0],                ghost: [276, 268, 22], etapa: 4,  emRaiz: false, anel: 2.3 },
    cpu:     { obj: cpuChipGrp, mesa: [475 - GX, 8, 215, -Math.PI / 2, 0, 0],   inst: [-64, 348, Z_PCB + 14, 0, 0, 0],           ghost: [48, 48, 16],   etapa: 5,  emRaiz: false, anel: 0.85 },
    seringa: { obj: seringaGrp, mesa: [605, 12, 215, 0, Math.PI / 2, 0],        inst: [GX - 64, 348, Z_PCB + 24, 0, 0, 0],       ghost: [34, 34, 24],   etapa: 6,  emRaiz: true,  anel: 0.9 },
    cooler:  { obj: coolerGrp,  mesa: [755 - GX, 48, -145, -Math.PI / 2, 0, 0], inst: [-64, 348, Z_PCB + 48, 0, 0, 0],           ghost: [84, 92, 86],   etapa: 7,  emRaiz: false, anel: 1.35 },
    ram:     { obj: ramGrp,     mesa: [665 - GX, 22, 65, -Math.PI / 2, 0, 0],   inst: [34, 346, Z_PCB + 25, 0, 0, 0],            ghost: [36, 110, 42],  etapa: 8,  emRaiz: false, anel: 1.15 },
    ssd:     { obj: ssdGrp,     mesa: [755 - GX, 7, 215, -Math.PI / 2, 0, 0],   inst: [-66, 266, Z_PCB + 9, 0, 0, 0],            ghost: [88, 26, 12],   etapa: 9,  emRaiz: false, anel: 0.95 },
    fonte:   { obj: fonteGrp,   mesa: [515 - GX, 45, -145, 0, 0, 0],            inst: [-136, 74, 6, 0, 0, 0],                    ghost: [166, 88, 154], etapa: 10, emRaiz: false, anel: 1.8 },
    hd:      { obj: hdMesh,     mesa: [505 - GX, 16, 65, 0, 0, 0],             inst: [110, 54, 22, 0, 0, 0],                    ghost: [122, 32, 90],  etapa: 11, emRaiz: false, anel: 1.25 },
    gpu:     { obj: gpuGrp,     mesa: [240 - GX, 26, 135, 0, 0, 0],             inst: [-72, 230, Z_PCB + 66, 0, 0, 0],           ghost: [244, 48, 122], etapa: 12, emRaiz: false, anel: 2.0 },
  };
  const DRAG_POR_ETAPA = { 2: POS.espelho, 4: POS.placa, 5: POS.cpu, 6: POS.seringa, 7: POS.cooler, 8: POS.ram, 9: POS.ssd, 10: POS.fonte, 11: POS.hd, 12: POS.gpu };

  function setPose(obj, arr) {
    obj.position.set(arr[0], arr[1], arr[2]);
    obj.rotation.set(arr[3], arr[4], arr[5]);
  }
  function mundoDo(cfg, arr) {
    return V(cfg.emRaiz ? arr[0] : GX + arr[0], arr[1], arr[2]);
  }
  function animarTubos(lista, dur = 0.8) {
    const arr = Array.isArray(lista) ? lista : [lista];
    const infos = arr.map((m) => {
      m.visible = true;
      return { m, total: m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count };
    });
    return cena.tween(dur, (k) => {
      for (const it of infos) it.m.geometry.setDrawRange(0, Math.floor(it.total * k));
    });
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
  let arrastandoCabo = false;
  let planoDrag = new THREE.Plane();
  let pertoDoSnap = false;
  let hoverPeca = false;
  let caboSnapDestino = false;

  function projetarTela(vec3) {
    const host = cena.host;
    if (!host || !host.clientWidth) return { x: 0, y: 0 };
    const v = vec3.clone().project(cena.camera);
    return {
      x: (v.x * 0.5 + 0.5) * host.clientWidth,
      y: (-v.y * 0.5 + 0.5) * host.clientHeight,
    };
  }

  // Estado do Modo Cabos (clique origem -> destino ou arrastar!)
  let caboSelecionado = null; // { id, origem: Vector3, destino: Vector3, nome, mesh, grupo }
  let marcadoresAtivos = []; // meshes clicaveis (parafusos ou conectores de cabos)
  let dragHitMeshes = [];    // meshes da peca arrastavel atual

  // Grupo do plugue 3D real arrastavel no Modo Cabos (1 cabo por vez com super zoom!)
  const plugueAtivoGrp = new THREE.Group();
  plugueAtivoGrp.visible = false;
  raiz.add(plugueAtivoGrp);
  let caboDragAtual = null;

  function criarEtiqueta3D(texto, pos) {
    const el = document.createElement('div');
    el.className = 'mpc-pin-label';
    el.textContent = texto;
    const lbl = new CSS2DObject(el);
    lbl.position.copy(pos);
    marcadoresGrp.add(lbl);
    return lbl;
  }

  function montarPlugueReal(par) {
    while (plugueAtivoGrp.children.length) plugueAtivoGrp.remove(plugueAtivoGrp.children[0]);
    const texRot = regT(texturaCanvas(128, 64, (ctx, w, h) => {
      ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = par.corBorda || '#f59e0b'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center';
      ctx.fillText(par.textoPlugue, w / 2, 39);
    }));
    const matPlugRot = regM(new THREE.MeshStandardMaterial({ map: texRot, roughness: 0.45 }));

    if (par.id === 'atx24') {
      const m = new THREE.Mesh(regG(new THREE.BoxGeometry(20, 74, 16)), [matRamSlot, matRamSlot, matRamSlot, matRamSlot, matPlugRot, matRamSlot]);
      plugueAtivoGrp.add(m);
      box(plugueAtivoGrp, 4, 24, 6, matTrava, -11, 0, 0); // trava lateral
      // Feixe de fios coloridos ATX (+3.3V laranja, +5V vermelho, +12V amarelo, PS_ON verde, GND preto)
      [matCaboSata, matCaboEps, matOuro, matCaboFp1, matCabo24].forEach((mc, i) => {
        box(plugueAtivoGrp, 26, 5, 5, mc, 22, -24 + i * 12, 0);
      });
    } else if (par.id === 'eps8') {
      const m = new THREE.Mesh(regG(new THREE.BoxGeometry(34, 16, 16)), [matRamSlot, matRamSlot, matRamSlot, matRamSlot, matPlugRot, matRamSlot]);
      plugueAtivoGrp.add(m);
      box(plugueAtivoGrp, 2, 18, 18, matTrava, 0, 0, 0); // divisoria 4+4
      [-10, -3, 4, 11].forEach((dx, i) => box(plugueAtivoGrp, 4, 22, 4, i % 2 === 0 ? matOuro : matCabo24, dx, 18, 0));
    } else if (par.id === 'pcie8') {
      const m = new THREE.Mesh(regG(new THREE.BoxGeometry(26, 15, 18)), [matRamSlot, matRamSlot, matRamSlot, matRamSlot, matPlugRot, matRamSlot]);
      plugueAtivoGrp.add(m);
      box(plugueAtivoGrp, 2, 16, 19, matCaboPcie, 6, 0, 0); // divisoria 6+2
      [-8, -2, 4, 9].forEach((dx, i) => box(plugueAtivoGrp, 4, 22, 4, i % 2 === 0 ? matCaboPcie : matCabo24, dx, -18, 0));
    } else if (par.id === 'sata-d') {
      const m = new THREE.Mesh(regG(new THREE.BoxGeometry(16, 18, 12)), [matCaboSata, matCaboSata, matCaboSata, matCaboSata, matPlugRot, matCaboSata]);
      plugueAtivoGrp.add(m);
      box(plugueAtivoGrp, 28, 10, 4, matCaboSata, -20, 0, 0);
    } else if (par.id === 'sata-e') {
      const m = new THREE.Mesh(regG(new THREE.BoxGeometry(18, 30, 12)), [matRamSlot, matRamSlot, matRamSlot, matRamSlot, matPlugRot, matRamSlot]);
      plugueAtivoGrp.add(m);
      [matOuro, matCabo24, matCaboEps, matCaboSata].forEach((mc, i) => box(plugueAtivoGrp, 26, 4, 4, mc, -20, -9 + i * 6, 0));
    } else {
      // Plugue F_PANEL real (bloquinho preto 2 pinos com nome em branco + par de fios coloridos)
      const m = new THREE.Mesh(regG(new THREE.BoxGeometry(18, 9, 16)), [matRamSlot, matRamSlot, matRamSlot, matRamSlot, matPlugRot, matRamSlot]);
      plugueAtivoGrp.add(m);
      const corFio = par.id === 'pwr' ? matCaboSata : par.id === 'rst' ? matCaboFp2 : matCaboFp1;
      box(plugueAtivoGrp, 24, 2.5, 2.5, corFio, 20, 2, 0);
      box(plugueAtivoGrp, 24, 2.5, 2.5, matAluminio, 20, -2, 0);
    }
    plugueAtivoGrp.position.copy(par.inicio);
    plugueAtivoGrp.rotation.set(0, 0, 0);
    plugueAtivoGrp.visible = true;
  }

  function limparMarcadores() {
    marcadoresGrp.traverse((o) => { if (o.isCSS2DObject && o.element?.parentNode) o.element.remove(); });
    while (marcadoresGrp.children.length) marcadoresGrp.remove(marcadoresGrp.children[0]);
    marcadoresAtivos = [];
    plugueAtivoGrp.visible = false;
    caboDragAtual = null;
    dragHitBox.visible = false;
    previewCaboMesh.visible = false;
    caboSelecionado = null;
    arrastandoCabo = false;
    caboSnapDestino = false;
  }

  function criarMarcador(wx, wy, wz, raio, userData, cor = matHighlightLaranja, rotuloTxt = '') {
    const g = new THREE.Group();
    g.position.set(wx, wy, wz);
    const vis = new THREE.Mesh(regG(new THREE.SphereGeometry(raio, 14, 12)), cor);
    const aro = new THREE.Mesh(regG(new THREE.RingGeometry(raio * 1.25, raio * 1.75, 20)), cor);
    aro.material = cor;
    const hit = new THREE.Mesh(regG(new THREE.SphereGeometry(raio * 2.4, 10, 8)), matHitInvis);
    hit.userData = { ...userData, vis, aro, grp: g };
    g.add(vis); g.add(aro); g.add(hit);
    if (rotuloTxt) {
      const el = document.createElement('div');
      el.className = 'mpc-pin-label';
      el.textContent = rotuloTxt;
      const lbl = new CSS2DObject(el);
      lbl.position.set(0, raio + 12, 0);
      g.add(lbl);
    }
    marcadoresGrp.add(g);
    marcadoresAtivos.push(hit);
    return hit;
  }

  // Cabo dinamico CURVADO com gravidade real (nunca um cilindro reto rigido!)
  function atualizarPreviewCabo(p1, p2, matCor = matCaboPreview) {
    const dist = p1.distanceTo(p2);
    if (dist < 4) { previewCaboMesh.visible = false; return; }
    const queda = Math.min(48, dist * 0.24);
    const m1 = p1.clone().lerp(p2, 0.33); m1.y -= queda; m1.z += 12;
    const m2 = p1.clone().lerp(p2, 0.68); m2.y -= queda * 0.7; m2.z += 14;
    const curva = new THREE.CatmullRomCurve3([p1, m1, m2, p2]);
    if (previewCaboMesh.geometry) previewCaboMesh.geometry.dispose();
    previewCaboMesh.geometry = new THREE.TubeGeometry(curva, 22, 3.0, 8, false);
    previewCaboMesh.material = matCor;
    previewCaboMesh.position.set(0, 0, 0);
    previewCaboMesh.rotation.set(0, 0, 0);
    previewCaboMesh.scale.set(1, 1, 1);
    previewCaboMesh.visible = true;
    cena.pedir();
  }

  function atualizarAncoraTela() {
    const host = cena.host;
    if (!host || !host.clientWidth) return;
    const v = ancora3D.clone().project(cena.camera);
    const x = (v.x * 0.5 + 0.5) * host.clientWidth;
    const y = (-v.y * 0.5 + 0.5) * host.clientHeight;
    aoAncora({
      x, y, w: host.clientWidth, h: host.clientHeight,
      visivel: v.z < 1.5,
      arrastando: Boolean(arrastandoPeca),
      snapPronto: Boolean(arrastandoPeca && pertoDoSnap),
    });
  }

  function notificarUI() {
    const prox = etapaAtual + 1;
    let subLabel = '';
    let modo = 'instalar';
    let cabosChecklist = null;

    if (prox > 14) {
      modo = 'ligado';
    } else if (prox === 1) {
      modo = 'parafusar';
      subLabel = `Parafusos soltos: ${subFeitos.size}/4`;
    } else if (prox === 3) {
      modo = 'parafusar';
      subLabel = `Espaçadores instalados: ${subFeitos.size}/4`;
    } else if (prox === 4 && subFase === 'parafusos') {
      modo = 'parafusar';
      subLabel = `Parafusos da placa em X: ${subFeitos.size}/4`;
    } else if (prox === 9 && subFase === 'parafusos') {
      modo = 'parafusar';
      subLabel = `Aperte o parafusinho do M.2 (0/1)`;
    } else if (prox === 14 && subFase === 'power') {
      modo = 'power';
      subLabel = 'Aperte o botão Power verde no topo do gabinete!';
    } else if ((prox === 11 && subFase === 'cabos') || prox === 13 || prox === 14) {
      modo = 'cabos';
      const lista = PARES_CABOS[prox];
      const atualPar = caboDragAtual?.par;
      subLabel = atualPar ? `${atualPar.rotPlugue} (${subFeitos.size + 1}/${lista.length})` : `Cabos ligados: ${subFeitos.size}/${lista.length}`;
      cabosChecklist = lista.map((p) => ({ id: p.id, nome: p.nome, feito: subFeitos.has(p.id), ativo: atualPar?.id === p.id }));
    }

    aoAtualizar({
      etapa: etapaAtual,
      subFase,
      subLabel,
      modo,
      cabosChecklist,
      caboAtivo: caboSelecionado?.nome || '',
      somAtivo: som.ativo,
    });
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

  // Definicao dos cabos (1 por vez com plugue 3D real arrastavel + feixe multi-fios + fio dinamico curvado!)
  const PARES_CABOS = {
    11: [
      { id: 'sata-d', nome: 'SATA Dados 7p (HD → Placa)', textoPlugue: 'SATA 7P', corBorda: '#f97316', matFio: matCaboSata, rotPlugue: 'Arraste: SATA Dados (7p L)', rotEntrada: 'HD: Entrada Dados (7p)', origemCabo: V(GX + 86, 218, Z_PCB + 14), inicio: V(GX + 82, 54, 134), b: V(GX + 82, 54, 74), ghost: [22, 14, 16], foco: V(GX + 100, 62, 62), zoom: 2.75, dir: V(0.18, 0.22, 1.35), tubos: [caboSataDadosTubo], grp: caboSataDados },
      { id: 'sata-e', nome: 'SATA Energia 15p (Fonte → HD)', textoPlugue: 'SATA 15P', corBorda: '#eab308', matFio: matCabo24, rotPlugue: 'Arraste: SATA Energia (15p L)', rotEntrada: 'HD: Entrada Energia (15p)', origemCabo: V(GX - 54, 58, 30), inicio: V(GX + 126, 54, 138), b: V(GX + 126, 54, 74), ghost: [38, 14, 16], foco: V(GX + 105, 62, 62), zoom: 2.75, dir: V(0.18, 0.22, 1.35), tubos: [caboSataEnergiaTubo], grp: caboSataEnergia },
    ],
    13: [
      { id: 'atx24', nome: 'ATX 24 pinos (Fonte → Placa)', textoPlugue: '24P ATX', corBorda: '#22c55e', matFio: matCabo24, rotPlugue: 'Arraste: Plugue ATX 24P', rotEntrada: 'Entrada: ATX 24P (Placa)', origemCabo: V(GX + 122, 338, Z_TRAY + 8), inicio: V(GX + 158, 344, Z_PCB + 46), b: V(GX + 86, 344, Z_PCB + 18), ghost: [24, 78, 20], foco: V(GX + 115, 344, Z_PCB + 20), zoom: 2.65, dir: V(0.24, 0.14, 1.35), tubos: caboAtx24Tubos, grp: caboAtx24 },
      { id: 'eps8',  nome: 'EPS 8 pinos (Fonte → CPU)', textoPlugue: 'CPU 4+4', corBorda: '#ef4444', matFio: matOuro, rotPlugue: 'Arraste: Plugue CPU 4+4P', rotEntrada: 'Entrada: CPU_PWR 8P', origemCabo: V(GX - 138, 444, Z_TRAY + 10), inicio: V(GX - 126, 466, Z_PCB + 44), b: V(GX - 126, 414, Z_PCB + 18), ghost: [38, 20, 20], foco: V(GX - 126, 424, Z_PCB + 20), zoom: 2.95, dir: V(0.18, 0.18, 1.35), tubos: caboEps8Tubos, grp: caboEps8 },
      { id: 'pcie8', nome: 'PCIe 8 pinos (Fonte → GPU)', textoPlugue: 'PCIe 6+2', corBorda: '#38bdf8', matFio: matCaboPcie, rotPlugue: 'Arraste: Plugue PCIe 6+2P', rotEntrada: 'Entrada: GPU PCIe 8P', origemCabo: V(GX - 54, 72, 24), inicio: V(GX - 20, 194, 96), b: V(GX - 20, 256, 68), ghost: [28, 18, 22], foco: V(GX - 20, 232, 68), zoom: 2.6, dir: V(0.24, 0.2, 1.34), tubos: caboPcie8Tubos, grp: caboPcie8 },
    ],
    14: [
      { id: 'pwr', nome: 'POWER SW (pinos 6-8)', textoPlugue: 'PWR SW', corBorda: '#f97316', matFio: matCaboSata, rotPlugue: 'Arraste: Cabo POWER SW', rotEntrada: 'Pinos 6-8 (laranja)', origemCabo: V(GX + 122, 198, Z_TRAY + 8), inicio: V(GX + 94, 188, Z_PCB + 34), b: V(GX + 45, 178, Z_PCB + 15), ghost: [18, 9, 16], foco: V(GX + 58, 176, Z_PCB + 16), zoom: 4.1, dir: V(0.14, 0.12, 1.38), tubos: fp1Tubos, grp: fp1 },
      { id: 'rst', nome: 'RESET SW (pinos 5-7)', textoPlugue: 'RST SW', corBorda: '#3b82f6', matFio: matCaboFp2, rotPlugue: 'Arraste: Cabo RESET SW', rotEntrada: 'Pinos 5-7 (azul)', origemCabo: V(GX + 122, 190, Z_TRAY + 8), inicio: V(GX + 94, 168, Z_PCB + 34), b: V(GX + 45, 170, Z_PCB + 15), ghost: [18, 9, 16], foco: V(GX + 58, 176, Z_PCB + 16), zoom: 4.1, dir: V(0.14, 0.12, 1.38), tubos: fp2Tubos, grp: fp2 },
      { id: 'led', nome: 'POWER LED +/- (pinos 2-4)', textoPlugue: 'P-LED +-', corBorda: '#22c55e', matFio: matCaboFp1, rotPlugue: 'Arraste: Cabo POWER LED +/-', rotEntrada: 'Pinos 2-4 (verde)', origemCabo: V(GX + 122, 182, Z_TRAY + 8), inicio: V(GX + 94, 184, Z_PCB + 34), b: V(GX + 27, 178, Z_PCB + 15), ghost: [18, 9, 16], foco: V(GX + 52, 176, Z_PCB + 16), zoom: 4.1, dir: V(0.14, 0.12, 1.38), tubos: fp3Tubos, grp: fp3 },
    ],
  };

  function atualizarCabosSoltos() {
    const temFonte = etapaAtual >= 10;
    const conectados13 = etapaAtual >= 13;
    soltoAtx.visible = temFonte && !conectados13 && !subFeitos.has('atx24');
    soltoEps.visible = temFonte && !conectados13 && !subFeitos.has('eps8');
    soltoPcie.visible = temFonte && !conectados13 && !subFeitos.has('pcie8');
  }

  function prepararInteracaoAtual() {
    limparMarcadores();
    ghostGrp.visible = false;
    anelDestaque.visible = false;
    dragHitMeshes = [];
    const prox = etapaAtual + 1;

    if (prox > 14) {
      atualizarCabosSoltos();
      ancora3D.set(-650, 230, -80);
      cena.focar(V(-420, 230, -10), 1.04, 0.85, V(0.28, 0.24, 1.34));
      notificarUI();
      return;
    }
    atualizarCabosSoltos();

    // Sub-fase final: apertar o botao Power no topo do gabinete para dar boot e ver o POST!
    if (prox === 14 && subFase === 'power') {
      criarMarcador(GX + GW / 2 - 34, GH + 18, 66, 12, { tipo: 'botao-power' }, matHighlightVerde, 'Botão POWER');
      ancora3D.set(GX + GW / 2 - 34, GH + 18, 66);
      cena.focar(V(-310, 290, 0), 1.02, 0.75, V(0.34, 0.34, 1.3));
      notificarUI();
      cena.pedir();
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
    // Modo Cabos: 1 cabo por vez com plugue 3D real arrastavel + super zoom na entrada!
    else if ((prox === 11 && subFase === 'cabos') || prox === 13 || prox === 14) {
      const lista = PARES_CABOS[prox];
      const par = lista.find((p) => !subFeitos.has(p.id));
      if (par) {
        montarPlugueReal(par);
        caboDragAtual = {
          obj: plugueAtivoGrp,
          mesa: [par.inicio.x, par.inicio.y, par.inicio.z, 0, 0, 0],
          inst: [par.b.x, par.b.y, par.b.z, 0, 0, 0],
          ghost: par.ghost,
          etapa: prox,
          emRaiz: true,
          ehCabo: true,
          par,
        };
        definirGhost(caboDragAtual);
        // Hitbox generosa no plugue 3D para agarrar facil!
        dragHitBox.position.copy(par.inicio);
        dragHitBox.scale.set(Math.max(46, par.ghost[0] * 1.8), Math.max(36, par.ghost[1] * 1.8), Math.max(40, par.ghost[2] * 1.8));
        dragHitBox.visible = true;
        dragHitMeshes = [dragHitBox, ...coletarMeshes(plugueAtivoGrp)];
        criarEtiqueta3D(par.rotPlugue, par.inicio.clone().add(V(0, par.ghost[1] * 0.65 + 14, 0)));
        criarEtiqueta3D(par.rotEntrada, par.b.clone().add(V(0, -par.ghost[1] * 0.65 - 12, 0)));
        if (par.origemCabo) atualizarPreviewCabo(par.origemCabo, par.inicio, par.matFio);
        ancora3D.copy(par.b);
        cena.focar(par.foco, par.zoom, 0.7, par.dir);
      }
    }
    // Modo Arrastar 3D (peca na mesa -> ghost verde no gabinete!)
    else if (DRAG_POR_ETAPA[prox]) {
      const cfg = DRAG_POR_ETAPA[prox];
      if (prox === 5) {
        cena.tween(0.45, (k) => { alavancaCpu.rotation.x = -k * 1.4; tampaSoqueteCpu.rotation.x = -k * 1.15; });
      }
      if (prox === 8) {
        for (const [tTop, tBot] of travasRam) { tTop.rotation.x = -0.55; tBot.rotation.x = 0.55; }
      }
      if (prox === 12) travaPcie.rotation.y = 0.65;
      if (prox === 6) seringaGrp.visible = true;
      definirGhost(cfg);
      const posMesaW = mundoDo(cfg, cfg.mesa);
      anelDestaque.position.set(posMesaW.x, 5, posMesaW.z);
      anelDestaque.userData.baseScale = cfg.anel || 1;
      anelDestaque.visible = true;
      // Hitbox generosa sobre a peca na mesa (facil de pegar ate CPU, M.2 e Seringa!)
      dragHitBox.position.set(posMesaW.x, posMesaW.y + 20, posMesaW.z);
      dragHitBox.scale.set(
        Math.max(115, cfg.ghost[0] * 1.05),
        Math.max(70, cfg.ghost[1] * 0.7),
        Math.max(115, cfg.ghost[2] * 1.05)
      );
      dragHitBox.visible = true;
      dragHitMeshes = [dragHitBox, ...coletarMeshes(cfg.obj)];
      hoverPeca = false;
      ancora3D.copy(posMesaW).add(V(0, 32, 0));
      // Enquadra bancada inteira mostrando o gabinete aberto a esquerda E todas as pecas na manta!
      cena.focar(V(195, 195, 25), 0.98, 0.65, V(0.28, 0.44, 1.32));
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
    tampaSoqueteCpu.rotation.x = 0;
    for (const [tTop, tBot] of travasRam) { tTop.rotation.x = 0; tBot.rotation.x = 0; }
    travaPcie.rotation.y = 0;
    gotaPasta.visible = n >= 6;
    gotaPasta.scale.set(n >= 7 ? 2.1 : 1, n >= 7 ? 2.1 : 1, n >= 7 ? 0.16 : 0.45);
    seringaGrp.visible = n < 6;
    setPose(seringaGrp, POS.seringa.mesa);
    setPose(coolerGrp, n >= 7 ? POS.cooler.inst : POS.cooler.mesa);
    setPose(ramGrp, n >= 8 ? POS.ram.inst : POS.ram.mesa);
    for (const p of pentesRam) p.position.set(0, 0, 0);
    setPose(ssdGrp, n >= 9 ? POS.ssd.inst : POS.ssd.mesa);
    pfSsd.visible = n >= 9;
    setPose(fonteGrp, n >= 10 ? POS.fonte.inst : POS.fonte.mesa);
    setPose(hdMesh, n >= 11 ? POS.hd.inst : POS.hd.mesa);
    caboSataDados.visible = n >= 11; caboSataEnergia.visible = n >= 11;
    setPose(gpuGrp, n >= 12 ? POS.gpu.inst : POS.gpu.mesa);
    caboAtx24.visible = n >= 13; caboEps8.visible = n >= 13; caboPcie8.visible = n >= 13;
    fp1.visible = n >= 14; fp2.visible = n >= 14; fp3.visible = n >= 14;
    for (const c of todosCabos) c.geometry.setDrawRange(0, Infinity);
    atualizarCabosSoltos();
  }

  function atualizarEnergia() {
    ligado = etapaAtual >= 14;
    ledPower.material = ligado ? matLedOn : matLedOff;
    ledGpu.material = ligado ? matLedRgb : matLedOff;
    telaMonitor.material = ligado ? matTelaPost : matTelaOff;
    ledMonitor.material = ligado ? matLedOn : matLedStandby;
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

  // Animacoes mecanicas reais de encaixe para TODAS as 10 pecas!
  function encaixarPeca(cfg) {
    animando = true;
    ghostGrp.visible = false;
    anelDestaque.visible = false;
    const destW = mundoDo(cfg, cfg.inst);
    ancora3D.copy(destW);
    atualizarAncoraTela();

    // Zoom cinematografico de detalhe em cada encaixe!
    if (cfg.etapa === 2) cena.focar(V(GX - 175, 348, 0), 1.9, 0.65, V(0.72, 0.22, 1.08));
    else if (cfg.etapa === 4) cena.focar(V(GX - 36, 300, Z_PCB), 1.55, 0.65, V(0.22, 0.16, 1.35));
    else if (cfg.etapa === 5) cena.focar(V(GX - 64, 348, Z_PCB), 2.75, 0.65, V(0.24, 0.18, 1.35));
    else if (cfg.etapa === 6) cena.focar(V(GX - 64, 348, Z_PCB + 14), 2.9, 0.65, V(0.28, 0.2, 1.32));
    else if (cfg.etapa === 7) cena.focar(V(GX - 64, 348, Z_PCB + 34), 2.05, 0.65, V(0.35, 0.24, 1.3));
    else if (cfg.etapa === 8) cena.focar(V(GX + 34, 346, Z_PCB + 18), 2.4, 0.65, V(0.24, 0.2, 1.35));
    else if (cfg.etapa === 9) cena.focar(V(GX - 50, 266, Z_PCB), 2.75, 0.65, V(0.18, 0.14, 1.35));
    else if (cfg.etapa === 10) cena.focar(V(GX - 110, 82, 40), 1.65, 0.65, V(0.36, 0.24, 1.3));
    else if (cfg.etapa === 11) cena.focar(V(GX + 100, 62, 50), 2.1, 0.65, V(0.24, 0.22, 1.32));
    else if (cfg.etapa === 12) cena.focar(V(GX - 72, 230, 34), 1.75, 0.65, V(0.36, 0.24, 1.3));

    const inst = cfg.inst;
    let seq;

    if (cfg.etapa === 2) {
      // Espelho I/O: entra por dentro e empurra ate clicar no recorte
      seq = voarPara(cfg.obj, [inst[0] + 42, inst[1], inst[2], 0, 0, 0.15], inst, 0.65, 8).then(() => som.clique());
    } else if (cfg.etapa === 4) {
      // Placa-Mae: desce alinhando sobre os 6 espacadores
      seq = voarPara(cfg.obj, [inst[0], inst[1], inst[2] + 52, 0, 0, 0], inst, 0.75, 10).then(() => som.clique());
    } else if (cfg.etapa === 5) {
      // CPU: desce reto no soquete ZIF, tampa metalica ILM fecha sobre o IHS e alavanca trava!
      seq = voarPara(cfg.obj, [inst[0], inst[1], inst[2] + 42, 0, 0, 0], inst, 0.72, 0)
        .then(() => { som.clique(); return cena.tween(0.45, (k) => { tampaSoqueteCpu.rotation.x = -1.15 * (1 - k); }); })
        .then(() => cena.tween(0.5, (k) => { alavancaCpu.rotation.x = -1.4 * (1 - k); }))
        .then(() => som.snap());
    } else if (cfg.etapa === 6) {
      // Pasta Termica: seringa alinha no centro da CPU, embolo desce e gota cresce!
      seringaGrp.visible = true;
      seq = voarPara(seringaGrp, [inst[0], inst[1], inst[2] + 48, 0, 0, 0], inst, 0.55, 0)
        .then(() => cena.tween(0.75, (k) => {
          gotaPasta.visible = true;
          const s = 0.25 + k * 0.75;
          gotaPasta.scale.set(s, s, 0.45);
          emboloSer.position.z = 96 - k * 18;
        }))
        .then(() => { som.clique(); return cena.tween(0.45, (k) => {
          seringaGrp.position.z = Z_PCB + 24 + k * 110;
          if (k >= 0.99) seringaGrp.visible = false;
        }); });
    } else if (cfg.etapa === 7) {
      // Cooler Torre: desce firme esmagando/espalhando a pasta + chave aperta 2 parafusos em cruz!
      seq = voarPara(cfg.obj, [inst[0], inst[1], inst[2] + 64, 0, 0, 0], inst, 0.75, 0)
        .then(() => {
          gotaPasta.scale.set(2.1, 2.1, 0.16);
          som.clique(); som.parafuso();
          return animarChavePonto(GX - 64, 386, Z_PCB + 42);
        })
        .then(() => { som.parafuso(); return animarChavePonto(GX - 64, 310, Z_PCB + 42); });
    } else if (cfg.etapa === 8) {
      // RAM Dual-Channel: travas abrem, entra pente A2 + travas clicam, entra B2 + travas clicam!
      setPose(ramGrp, inst);
      pentesRam[0].position.z = 48;
      pentesRam[1].position.z = 48;
      seq = cena.tween(0.52, (k) => {
        pentesRam[0].position.z = 48 * (1 - k);
        if (k > 0.7) { const t = (k - 0.7) / 0.3; travasRam[0][0].rotation.x = -0.55 * (1 - t); travasRam[0][1].rotation.x = 0.55 * (1 - t); }
      }).then(() => {
        som.clique();
        return cena.tween(0.52, (k) => {
          pentesRam[1].position.z = 48 * (1 - k);
          if (k > 0.7) { const t = (k - 0.7) / 0.3; travasRam[1][0].rotation.x = -0.55 * (1 - t); travasRam[1][1].rotation.x = 0.55 * (1 - t); }
        });
      }).then(() => som.clique());
    } else if (cfg.etapa === 9) {
      // SSD M.2 NVMe: encaixa inclinado a 30 graus e abaixa plano sobre o espacador!
      seq = voarPara(cfg.obj, [inst[0] + 18, inst[1], inst[2] + 24, 0, 0.52, 0], [inst[0], inst[1], inst[2] + 12, 0, 0.52, 0], 0.55, 0)
        .then(() => { som.clique(); return cena.tween(0.5, (k) => {
          cfg.obj.position.z = inst[2] + 12 * (1 - k);
          cfg.obj.rotation.y = 0.52 * (1 - k);
        }); });
    } else if (cfg.etapa === 10) {
      // Fonte ATX 650W: desliza para dentro do PSU shroud e solta o chicote sobre a mesa!
      seq = voarPara(cfg.obj, [inst[0], inst[1], inst[2] + 95, 0, 0, 0], inst, 0.75, 0).then(() => som.clique());
    } else if (cfg.etapa === 11) {
      // HD/SSD SATA: desliza de frente para dentro da baia aberta com conectores virados para frente!
      seq = voarPara(cfg.obj, [inst[0], inst[1], inst[2] + 95, 0, 0, 0], inst, 0.75, 0).then(() => som.clique());
    } else if (cfg.etapa === 12) {
      // GPU RTX Dual-Fan: empurra no slot PCIe x16 + trava PCIe fecha clicando + chave aperta parafuso!
      seq = voarPara(cfg.obj, [inst[0], inst[1], inst[2] + 68, 0, 0, 0], inst, 0.72, 0)
        .then(() => cena.tween(0.25, (k) => { travaPcie.rotation.y = 0.65 * (1 - k); }))
        .then(() => { som.clique(); som.parafuso(); return animarChavePonto(GX - 196, 230, Z_PCB + 34); });
    } else {
      seq = voarPara(cfg.obj, [inst[0], inst[1], inst[2] + 45, 0, 0, 0], inst, 0.6, 0).then(() => som.clique());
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
        setTimeout(() => concluirEtapaAtual(), 380);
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
    // Animacao fisica do plugue empurrando para dentro do conector antes de revelar o feixe completo!
    plugueAtivoGrp.visible = true;
    plugueAtivoGrp.position.set(par.b.x, par.b.y, par.b.z + 18);
    cena.tween(0.32, (k) => { plugueAtivoGrp.position.z = par.b.z + 18 * (1 - k); }).then(() => {
      plugueAtivoGrp.visible = false;
      som.cabo();
      if (par.grp) par.grp.visible = true;
      atualizarCabosSoltos();
      return animarTubos(par.tubos, 0.75);
    }).then(() => {
      animando = false;
      const lista = PARES_CABOS[etapaAtual + 1];
      if (subFeitos.size >= lista.length) {
        if (etapaAtual + 1 === 13) {
          cena.focar(V(GX + 10, 240, -10), 1.22, 0.7, V(-0.6, 0.25, -1.2));
          setTimeout(() => concluirEtapaAtual(), 950);
        } else if (etapaAtual + 1 === 14) {
          subFase = 'power';
          prepararInteracaoAtual();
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
    if (ud.tipo === 'botao-power') {
      ud.grp.visible = false;
      som.post();
      concluirEtapaAtual();
      return;
    }
    if (ud.tipo === 'parafuso-tampa') {
      subFeitos.add(ud.idx);
      const ts = thumbscrews[ud.idx];
      ud.grp.visible = false;
      animando = true;
      som.parafuso();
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
      som.parafuso();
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
      som.parafuso();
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
      som.parafuso();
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
        const ud = hitsM[0].object.userData;
        if (ud.tipo === 'cabo-ponta') {
          arrastandoCabo = true;
          caboSnapDestino = false;
          cena.controles.enabled = false;
        }
        clicarMarcador(hitsM[0]);
        return;
      }
    }

    // 2. Checa se clicou na peca arrastavel da mesa OU no plugue 3D real no Modo Cabos!
    const cfg = caboDragAtual || (subFase === 'principal' ? DRAG_POR_ETAPA[etapaAtual + 1] : null);
    if (cfg && dragHitMeshes.length) {
      const hitsP = ray.intersectObjects(dragHitMeshes, false);
      if (hitsP.length) {
        arrastandoPeca = cfg;
        hoverPeca = false;
        pertoDoSnap = false;
        dragHitBox.visible = false;
        cena.controles.enabled = false;
        dom.style.cursor = 'grabbing';
        const camDir = new THREE.Vector3();
        cena.camera.getWorldDirection(camDir);
        const destW = mundoDo(cfg, cfg.inst);
        planoDrag.setFromNormalAndCoplanarPoint(camDir.negate(), destW);
        ancora3D.copy(destW);
        atualizarAncoraTela();
      }
    }
  };

  const onPointerMove = (e) => {
    if (animando) { dom.style.cursor = ''; return; }
    calcPtr(e);
    const rect = dom.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    // Arrastando peca em 3D com SNAP MAGNETICO real!
    if (arrastandoPeca) {
      const cfg = arrastandoPeca;
      const destW = mundoDo(cfg, cfg.inst);
      const destTela = projetarTela(destW);
      const distPx = Math.hypot(mx - destTela.x, my - destTela.y);
      const hitGhost = ray.intersectObject(ghostMesh, false).length > 0;
      const antesSnap = pertoDoSnap;
      pertoDoSnap = hitGhost || distPx < 96;
      if (pertoDoSnap && !antesSnap) som.snap();
      ghostMesh.material = pertoDoSnap ? matGhostSnap : matGhost;

      if (pertoDoSnap) {
        // Snap magnetico: encaixa visualmente no slot verde antes mesmo de soltar!
        setPose(cfg.obj, cfg.inst);
      } else {
        const inter = new THREE.Vector3();
        if (ray.ray.intersectPlane(planoDrag, inter)) {
          const mesaW = mundoDo(cfg, cfg.mesa);
          // Interpola Z suavemente da mesa ate o slot conforme aproxima do gabinete
          const progX = Math.max(0, Math.min(1, (mesaW.x - inter.x) / Math.max(120, mesaW.x - destW.x)));
          const zInterp = mesaW.z + (destW.z - mesaW.z) * progX;
          const yClamp = Math.max(24, inter.y);
          if (cfg.emRaiz) cfg.obj.position.set(inter.x, yClamp, zInterp);
          else cfg.obj.position.set(inter.x - GX, yClamp, zInterp);
          // Rotaciona gradualmente para a orientacao do encaixe
          cfg.obj.rotation.set(
            cfg.mesa[3] + (cfg.inst[3] - cfg.mesa[3]) * progX,
            cfg.mesa[4] + (cfg.inst[4] - cfg.mesa[4]) * progX,
            cfg.mesa[5] + (cfg.inst[5] - cfg.mesa[5]) * progX
          );
        }
      }
      if (cfg.ehCabo && cfg.par?.origemCabo) {
        atualizarPreviewCabo(cfg.par.origemCabo, cfg.obj.position, cfg.par.matFio);
      }
      cena.pedir();
      return;
    }

    // Modo Cabos: estica fio 3D com snap magnetico no conector destino!
    if (caboSelecionado) {
      const destTela = projetarTela(caboSelecionado.destino);
      const distPx = Math.hypot(mx - destTela.x, my - destTela.y);
      caboSnapDestino = distPx < 56;
      if (caboSnapDestino) {
        atualizarPreviewCabo(caboSelecionado.origem, caboSelecionado.destino);
        dom.style.cursor = 'pointer';
      } else {
        const camDir = new THREE.Vector3();
        cena.camera.getWorldDirection(camDir);
        const planoC = new THREE.Plane().setFromNormalAndCoplanarPoint(camDir.negate(), caboSelecionado.destino);
        const inter = new THREE.Vector3();
        if (ray.ray.intersectPlane(planoC, inter)) atualizarPreviewCabo(caboSelecionado.origem, inter);
        dom.style.cursor = 'crosshair';
      }
      return;
    }

    // Cursor de hover + leve elevacao da peca/plugue pegavel
    const cfgHover = caboDragAtual || (subFase === 'principal' ? DRAG_POR_ETAPA[etapaAtual + 1] : null);
    const hitM = marcadoresAtivos.length && ray.intersectObjects(marcadoresAtivos, false).length > 0;
    const hitP = cfgHover && dragHitMeshes.length && ray.intersectObjects(dragHitMeshes, false).length > 0;
    if (cfgHover) {
      if (hitP && !hoverPeca) {
        hoverPeca = true;
        cfgHover.obj.position.y = cfgHover.mesa[1] + (cfgHover.ehCabo ? 4 : 12);
        cena.pedir();
      } else if (!hitP && hoverPeca) {
        hoverPeca = false;
        cfgHover.obj.position.y = cfgHover.mesa[1];
        cena.pedir();
      }
    }
    dom.style.cursor = hitM ? 'pointer' : (hitP ? 'grab' : '');
  };

  const onPointerUp = (e) => {
    // Soltar peca OU plugue de cabo arrastado
    if (arrastandoPeca) {
      const cfg = arrastandoPeca;
      arrastandoPeca = null;
      cena.controles.enabled = true;
      dom.style.cursor = '';
      if (pertoDoSnap) {
        if (cfg.ehCabo) {
          plugueAtivoGrp.visible = false;
          ghostGrp.visible = false;
          conectarParCabo(cfg.par);
        } else {
          encaixarPeca(cfg);
        }
      } else {
        dragHitBox.visible = true;
        const atual = [cfg.obj.position.x, cfg.obj.position.y, cfg.obj.position.z, cfg.obj.rotation.x, cfg.obj.rotation.y, cfg.obj.rotation.z];
        voarPara(cfg.obj, atual, cfg.mesa, 0.3, cfg.ehCabo ? 10 : 35);
        ancora3D.copy(mundoDo(cfg, cfg.ehCabo ? cfg.inst : cfg.mesa)).add(V(0, cfg.ehCabo ? 0 : 32, 0));
        atualizarAncoraTela();
      }
      return;
    }

    // Modo Cabos: libera controles e conecta se soltou perto do destino (snap!)
    if (arrastandoCabo) {
      arrastandoCabo = false;
      cena.controles.enabled = true;
      if (caboSelecionado && caboSnapDestino) {
        conectarParCabo(caboSelecionado.par);
        return;
      }
    }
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
    else cena.focar(V(195, 195, 25), 0.98, 0.65, V(0.28, 0.44, 1.32));
  }

  posicionarInstantaneo(0);
  cena.controles.enablePan = true;
  cena.controles.screenSpacePanning = true;
  cena.controles.panSpeed = 1.15;
  cena.dir.set(0.28, 0.44, 1.32).normalize();
  cena.definir({ objeto: raiz, sombra: 1180 });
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
      const base = anelDestaque.userData.baseScale || 1;
      const sc = base * (1 + Math.sin(pulso) * 0.08);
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
    limparMarcadores();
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
    setSomAtivo: (v) => { som.setAtivo(v); notificarUI(); },
    destruir,
    get etapa() { return etapaAtual; },
  };
}
