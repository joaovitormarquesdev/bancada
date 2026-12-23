// Rack de piso 19" (18U) em three.js. Unidades em mm, eixo Y para cima.
// Montagem dinâmica a partir de uma lista ordenada de equipamentos (de cima para baixo).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TINTA } from './cena.js';

const REDUZIDO = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const U = 44.45;
const TOTAL_U = 18;
const RW = 600;
const RD = 620;
const RODA_H = 66;
const BASE_H = 38;
const TOPO_H = 38;
const INTERNO_H = TOTAL_U * U;
const Y_BASE_U = RODA_H + BASE_H;
const RH = BASE_H + INTERNO_H + TOPO_H;
const W_19 = 482.6;
const W_CORPO = 444;
const FRENTE_Z = RD / 2 - 48;
const PORTA_Z = RD / 2 - 4;

export const ALTURA_U = {
  patch: 1,
  guia: 1,
  switch: 1,
  firewall: 1,
  bandeja: 1,
  servidor: 2,
  nobreak: 3,
  pdu: 1,
};

const V = (x, y, z) => new THREE.Vector3(x, y, z);

function criarTextura(desenhar, w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  desenhar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function posYEquip(uTopo, alturaU) {
  return Y_BASE_U + (uTopo - alturaU / 2) * U;
}

export function montarRack3D(cena) {
  const raiz = new THREE.Group();

  // Recursos compartilhados (descartados apenas em destruir())
  const geosCompartilhadas = [];
  const matsCompartilhados = [];
  const texCompartilhadas = [];

  const regGeo = g => { geosCompartilhadas.push(g); return g; };
  const regMat = m => { matsCompartilhados.push(m); return m; };
  const regTex = t => { texCompartilhadas.push(t); return t; };

  const matLinha = regMat(new THREE.LineBasicMaterial({ color: TINTA }));
  const matPretoRack = regMat(new THREE.MeshLambertMaterial({ color: 0x1a1d24 }));
  const matPretoPainel = regMat(new THREE.MeshLambertMaterial({ color: 0x222630 }));
  const matPretoFosco = regMat(new THREE.MeshLambertMaterial({ color: 0x14161c }));
  const matAcoEscuro = regMat(new THREE.MeshLambertMaterial({ color: 0x2b303c }));
  const matPrata = regMat(new THREE.MeshLambertMaterial({ color: 0xb9c0cb }));
  const matPrataEscuro = regMat(new THREE.MeshLambertMaterial({ color: 0x7c8494 }));
  const matBorracha = regMat(new THREE.MeshLambertMaterial({ color: 0x121318 }));
  const matFreioVerm = regMat(new THREE.MeshLambertMaterial({ color: 0xc8423a }));
  const matCaboAzul1 = regMat(new THREE.MeshLambertMaterial({ color: 0x2563c9 }));
  const matCaboAzul2 = regMat(new THREE.MeshLambertMaterial({ color: 0x3578e0 }));
  const matCaboVerde = regMat(new THREE.MeshLambertMaterial({ color: 0x2f9b5a }));
  const matCaboAmarelo = regMat(new THREE.MeshLambertMaterial({ color: 0xe5b82e }));
  const matPlugueAzul = regMat(new THREE.MeshLambertMaterial({ color: 0x1c4da0 }));

  const matLedVerde = regMat(new THREE.MeshBasicMaterial({ color: 0x4ee87a }));
  const matLedVerdeDim = regMat(new THREE.MeshBasicMaterial({ color: 0x1e5c34 }));
  const matLedAmbar = regMat(new THREE.MeshBasicMaterial({ color: 0xf7b932 }));
  const matLedAzul = regMat(new THREE.MeshBasicMaterial({ color: 0x4da6ff }));
  const matLedApagado = regMat(new THREE.MeshBasicMaterial({ color: 0x1d2228 }));
  const matChaveVerm = regMat(new THREE.MeshLambertMaterial({
    color: 0xe03a2a,
    emissive: new THREE.Color(0xff3b28),
    emissiveIntensity: 0.85,
  }));

  // Geometrias compartilhadas
  const geoParafuso = regGeo(new THREE.CylinderGeometry(2.6, 2.6, 2.2, 10));
  geoParafuso.rotateX(Math.PI / 2);
  const geoLed = regGeo(new THREE.BoxGeometry(3.4, 2.2, 1.4));
  const geoRjBoca = regGeo(new THREE.BoxGeometry(10.5, 9.2, 2.2));
  const geoRjMold = regGeo(new THREE.BoxGeometry(12.2, 10.8, 1.4));
  const geoPlugue = regGeo(new THREE.BoxGeometry(8.5, 7.2, 11));
  const geoOrelha1U = regGeo(new THREE.BoxGeometry(20, U - 4, 3));
  const geoOrelha2U = regGeo(new THREE.BoxGeometry(20, 2 * U - 4, 3));
  const geoOrelha3U = regGeo(new THREE.BoxGeometry(20, 3 * U - 4, 3));

  // Texturas compartilhadas de face dos equipamentos
  const texPatch = regTex(criarTextura((ctx, w, h) => {
    ctx.fillStyle = '#1f232c';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ece9df';
    ctx.fillRect(36, 10, w - 72, 26);
    ctx.fillStyle = '#1f232c';
    ctx.font = '700 18px "Geist Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 24; i++) {
      const grupo = Math.floor(i / 6);
      const x = 60 + i * 37.5 + grupo * 18;
      ctx.fillText(String(i + 1).padStart(2, '0'), x, 23);
    }
    ctx.fillStyle = '#8b93a3';
    ctx.font = '600 13px "Geist Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('CAT6 · PATCH PANEL 24 PORTAS', 38, h - 14);
  }, 1024, 112));
  const matFacePatch = regMat(new THREE.MeshLambertMaterial({ map: texPatch }));

  const texSwitch = regTex(criarTextura((ctx, w, h) => {
    ctx.fillStyle = '#c2c8d2';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#a5adbc';
    ctx.fillRect(0, 0, w, 7);
    ctx.fillRect(0, h - 7, w, 7);
    // Faixa escura de identificação à esquerda
    ctx.fillStyle = '#252a35';
    ctx.fillRect(16, 16, 152, h - 32);
    ctx.fillStyle = '#f2f5fa';
    ctx.font = '700 22px "Geist Mono", monospace';
    ctx.fillText('SW-24P', 28, 48);
    ctx.fillStyle = '#8dc6ff';
    ctx.font = '600 13px "Geist Mono", monospace';
    ctx.fillText('PoE+ · GbE', 28, 70);
    ctx.fillStyle = '#cfd5e0';
    ctx.font = '600 11px "Geist Mono", monospace';
    ctx.fillText('PWR SYS PoE', 28, 90);
    // Numeração das portas
    ctx.fillStyle = '#23263a';
    ctx.font = '700 12px "Geist Mono", monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i < 24; i++) {
      const bloco = Math.floor(i / 6);
      const x = 205 + i * 28.5 + bloco * 14;
      ctx.fillText(String(i + 1), x, 96);
    }
    ctx.fillText('SFP1', 944, 96);
    ctx.fillText('SFP2', 986, 96);
  }, 1024, 112));
  const matFaceSwitch = regMat(new THREE.MeshLambertMaterial({ map: texSwitch }));

  const texFirewall = regTex(criarTextura((ctx, w, h) => {
    ctx.fillStyle = '#212633';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#5753c9';
    ctx.fillRect(0, 0, 12, h);
    // Logo discreto (escudo geométrico)
    ctx.strokeStyle = '#9aa8ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(46, 26);
    ctx.lineTo(68, 34);
    ctx.lineTo(64, 62);
    ctx.lineTo(46, 74);
    ctx.lineTo(28, 62);
    ctx.lineTo(24, 34);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#eef2fa';
    ctx.font = '700 22px "Geist Mono", monospace';
    ctx.fillText('FW-NG100', 84, 52);
    ctx.fillStyle = '#9aa3b5';
    ctx.font = '600 13px "Geist Mono", monospace';
    ctx.fillText('FIREWALL · ROTEADOR', 84, 74);

    // Etiquetas das portas WAN/LAN
    const labels = ['CON', 'WAN1', 'WAN2', 'DMZ', 'LAN1', 'LAN2', 'LAN3', 'LAN4', 'LAN5', 'LAN6'];
    ctx.font = '600 13px "Geist Mono", monospace';
    ctx.textAlign = 'center';
    labels.forEach((lb, i) => {
      const x = 440 + i * 54;
      ctx.fillStyle = lb.startsWith('WAN') ? '#f5c84b' : lb === 'DMZ' ? '#f08b49' : '#c6cfde';
      ctx.fillText(lb, x, 30);
    });
  }, 1024, 112));
  const matFaceFirewall = regMat(new THREE.MeshLambertMaterial({ map: texFirewall }));

  const texServidor = regTex(criarTextura((ctx, w, h) => {
    ctx.fillStyle = '#191c23';
    ctx.fillRect(0, 0, w, h);
    // 8 baias hot-swap (2 linhas x 4 colunas)
    const bw = 186, bh = 78;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const bx = 28 + col * (bw + 12);
        const by = 22 + row * (bh + 14);
        ctx.fillStyle = '#242934';
        ctx.strokeStyle = '#0e1015';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 5);
        ctx.fill();
        ctx.stroke();
        // Grade colmeia da baia
        ctx.fillStyle = '#11141a';
        for (let gx = bx + 12; gx < bx + 122; gx += 12) {
          for (let gy = by + 12; gy < by + bh - 12; gy += 12) {
            ctx.fillRect(gx, gy, 7, 7);
          }
        }
        // Alça de liberação azul/prata
        ctx.fillStyle = '#3c4557';
        ctx.fillRect(bx + 132, by + 12, 42, bh - 24);
        ctx.fillStyle = '#c8423a';
        ctx.fillRect(bx + 134, by + 16, 10, 14);
        // Número do disco
        ctx.fillStyle = '#9aa3b5';
        ctx.font = '600 12px "Geist Mono", monospace';
        ctx.fillText(`HDD${row * 4 + col}`, bx + 134, by + bh - 16);
      }
    }
    // Painel lateral direito (grade + etiqueta + USB)
    ctx.fillStyle = '#12151c';
    ctx.fillRect(830, 22, 166, h - 44);
    ctx.fillStyle = '#252a36';
    for (let gx = 842; gx < 984; gx += 14) {
      for (let gy = 98; gy < h - 34; gy += 14) {
        ctx.beginPath();
        ctx.arc(gx, gy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#d6dce8';
    ctx.font = '700 18px "Geist Mono", monospace';
    ctx.fillText('SRV-01 · 2U', 844, 52);
    ctx.fillStyle = '#2d76d9';
    ctx.fillRect(846, 66, 28, 12);
    ctx.fillRect(884, 66, 28, 12);
  }, 1024, 212));
  const matFaceServidor = regMat(new THREE.MeshLambertMaterial({ map: texServidor }));

  const texNobreak = regTex(criarTextura((ctx, w, h) => {
    ctx.fillStyle = '#181b22';
    ctx.fillRect(0, 0, w, h);
    // Grade de ventilação esquerda
    ctx.fillStyle = '#0e1015';
    ctx.fillRect(28, 28, 360, h - 56);
    ctx.fillStyle = '#242934';
    for (let x = 38; x < 380; x += 16) {
      ctx.fillRect(x, 38, 6, h - 76);
    }
    // Visor LCD azulado no centro
    ctx.fillStyle = '#0d1522';
    ctx.strokeStyle = '#3a465c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(424, 54, 310, 146, 10);
    ctx.fill();
    ctx.stroke();

    const grad = ctx.createLinearGradient(432, 62, 432, 192);
    grad.addColorStop(0, '#1c4d7a');
    grad.addColorStop(1, '#123456');
    ctx.fillStyle = grad;
    ctx.fillRect(434, 64, 290, 126);

    ctx.fillStyle = '#d8f3ff';
    ctx.font = '700 32px "Geist Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('220V · 38% · OK', 579, 118);

    // Barras de carga e bateria no LCD
    ctx.textAlign = 'left';
    ctx.font = '600 14px "Geist Mono", monospace';
    ctx.fillStyle = '#9cdbff';
    ctx.fillText('CARGA', 450, 152);
    ctx.fillText('BAT 100%', 618, 152);
    ctx.fillStyle = '#0c233a';
    ctx.fillRect(450, 160, 140, 16);
    ctx.fillRect(618, 160, 90, 16);
    ctx.fillStyle = '#58e08a';
    ctx.fillRect(452, 162, 54, 12);
    ctx.fillRect(620, 162, 86, 12);

    // Botões abaixo do LCD
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#2b3140';
      ctx.beginPath();
      ctx.roundRect(450 + i * 68, 218, 50, 24, 5);
      ctx.fill();
    }

    // Bloco direito: identificação + slot SNMP
    ctx.fillStyle = '#e5ebf5';
    ctx.font = '700 22px "Geist Mono", monospace';
    ctx.fillText('NOBREAK 6 kVA', 772, 72);
    ctx.fillStyle = '#8b93a3';
    ctx.font = '600 15px "Geist Mono", monospace';
    ctx.fillText('ONLINE DUPLA CONV.', 772, 98);

    // Slot SNMP
    ctx.fillStyle = '#11141a';
    ctx.strokeStyle = '#4b5568';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(772, 134, 214, 72, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f5c84b';
    ctx.font = '700 16px "Geist Mono", monospace';
    ctx.fillText('SLOT SNMP', 788, 164);
    ctx.fillStyle = '#9aa3b5';
    ctx.font = '600 13px "Geist Mono", monospace';
    ctx.fillText('REDE · MONITORAMENTO', 788, 188);
  }, 1024, 300));
  const matFaceNobreak = regMat(new THREE.MeshBasicMaterial({ map: texNobreak }));

  const texPdu = regTex(criarTextura((ctx, w, h) => {
    ctx.fillStyle = '#1b1e26';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#9aa3b5';
    ctx.font = '700 14px "Geist Mono", monospace';
    ctx.fillText('PDU 20A', 28, 92);
    // 8 tomadas NBR 14136
    for (let i = 0; i < 8; i++) {
      const tx = 196 + i * 98;
      ctx.fillStyle = '#101217';
      ctx.strokeStyle = '#3c4354';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(tx - 32, 22, 64, 68, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#050608';
      ctx.beginPath(); ctx.arc(tx - 15, 56, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(tx + 15, 56, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(tx, 44, 5, 0, Math.PI * 2); ctx.fill();
    }
  }, 1024, 112));
  const matFacePdu = regMat(new THREE.MeshLambertMaterial({ map: texPdu }));

  // Textura dos trilhos verticais 19" com furos quadrados e numeração 18..01
  const texTrilho = regTex(criarTextura((ctx, w, h) => {
    ctx.fillStyle = '#252933';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3a4152';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
    const passoU = h / TOTAL_U;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < TOTAL_U; i++) {
      const uNum = TOTAL_U - i;
      const y0 = i * passoU;
      // Linha divisória de U
      ctx.fillStyle = '#3f4759';
      ctx.fillRect(0, y0, w, 2);
      // 3 furos quadrados padrão EIA-310
      ctx.fillStyle = '#090b0f';
      for (let f = 0; f < 3; f++) {
        const fy = y0 + (f + 0.5) * (passoU / 3) - 5;
        ctx.fillRect(w - 22, fy, 11, 10);
      }
      // Número do U
      ctx.fillStyle = '#d8dee9';
      ctx.font = '700 18px "Geist Mono", monospace';
      ctx.fillText(String(uNum).padStart(2, '0'), 22, y0 + passoU / 2);
    }
  }, 64, 1024));
  const matTrilho = regMat(new THREE.MeshLambertMaterial({ map: texTrilho }));

  // Textura da porta frontal perfurada (grade metálica com transparência)
  const texGradePorta = regTex(criarTextura((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#181b22';
    ctx.fillRect(0, 0, w, h);
    // Perfura círculos regulares (efeito tela/grade perfurada)
    ctx.globalCompositeOperation = 'destination-out';
    const passo = 14;
    for (let y = 8; y < h - 8; y += passo) {
      const off = (Math.floor(y / passo) % 2) * (passo / 2);
      for (let x = 8 + off; x < w - 8; x += passo) {
        ctx.beginPath();
        ctx.arc(x, y, 4.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }, 512, 768));
  const matGradePorta = regMat(new THREE.MeshLambertMaterial({
    map: texGradePorta,
    transparent: true,
    alphaTest: 0.25,
    side: THREE.DoubleSide,
  }));

  // Textura dos painéis laterais com aletas de ventilação
  const texLateral = regTex(criarTextura((ctx, w, h) => {
    ctx.fillStyle = '#1b1e26';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#2c313e';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    // Aletas superiores e inferiores
    ctx.fillStyle = '#101218';
    for (const yIni of [64, h - 180]) {
      for (let i = 0; i < 12; i++) {
        ctx.fillRect(68, yIni + i * 10, w - 136, 5);
      }
    }
  }, 384, 512));
  const matLateral = regMat(new THREE.MeshLambertMaterial({ map: texLateral }));

  // Helpers locais que usam materiais/geometrias controlados
  function addCaixa(pai, w, h, d, mat, x, y, z, { contorno = false, sombra = true } = {}) {
    const geo = regGeo(new THREE.BoxGeometry(w, h, d));
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = sombra;
    m.receiveShadow = true;
    pai.add(m);
    if (contorno) {
      const l = new THREE.LineSegments(regGeo(new THREE.EdgesGeometry(geo, 35)), matLinha);
      l.position.set(x, y, z);
      pai.add(l);
    }
    return m;
  }

  // ---------- 0. Sala tecnica (CPD) ao redor do rack de piso ----------
  const sala = new THREE.Group();
  raiz.add(sala);

  const texPisoTecnico = regTex(criarTextura((ctx, w, h) => {
    ctx.fillStyle = '#dde2e8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b8c2ce';
    ctx.lineWidth = 3;
    const step = w / 6;
    for (let i = 0; i <= 6; i++) {
      ctx.beginPath(); ctx.moveTo(i * step, 0); ctx.lineTo(i * step, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * step); ctx.lineTo(w, i * step); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(30, 41, 59, 0.04)';
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        if ((r + c) % 2 === 0) ctx.fillRect(c * step + 2, r * step + 2, step - 4, step - 4);
      }
    }
  }, 512, 512));
  const matPiso = regMat(new THREE.MeshLambertMaterial({ map: texPisoTecnico }));
  const matParede = regMat(new THREE.MeshLambertMaterial({ color: 0xebeef2 }));
  const matRodape = regMat(new THREE.MeshLambertMaterial({ color: 0x334155 }));
  const matAc = regMat(new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
  const matCalha = regMat(new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));

  // Piso elevado (2100 x 1900 mm)
  const piso = addCaixa(sala, 2100, 26, 1900, matPiso, 120, -13, 120, { sombra: false });
  piso.receiveShadow = true;

  // Paredes em L (traseira + lateral esquerda)
  const SALA_H = 1480;
  addCaixa(sala, 2100, SALA_H, 42, matParede, 120, SALA_H / 2, -620, { sombra: false });
  addCaixa(sala, 42, SALA_H, 1900, matParede, -910, SALA_H / 2, 120, { sombra: false });

  // Rodapes tecnicos
  addCaixa(sala, 2060, 72, 14, matRodape, 120, 36, -592, { sombra: false });
  addCaixa(sala, 14, 72, 1860, matRodape, -882, 36, 120, { sombra: false });

  // Ar-condicionado split na parede traseira (alto direita)
  addCaixa(sala, 560, 165, 130, matAc, 520, 1260, -534, { contorno: true });
  addCaixa(sala, 490, 24, 18, matAcoEscuro, 520, 1205, -468, { sombra: false });
  addCaixa(sala, 16, 10, 6, matLedVerde, 740, 1245, -466, { sombra: false });

  // Eletrocalha metalica no alto da parede traseira + descida de cabos para o teto do rack
  addCaixa(sala, 1850, 34, 96, matCalha, 60, 1140, -552, { contorno: true });
  addCaixa(sala, 110, 34, 520, matCalha, 0, 1140, -290, { contorno: true });
  for (let i = -2; i <= 2; i++) {
    addCaixa(sala, 12, 180, 12, i === 2 ? matCaboAmarelo : matCaboAzul1, i * 16, 1030, -35, { sombra: false });
  }

  // Quadro eletrico de disjuntores + termometro digital (21 C) na parede esquerda
  addCaixa(sala, 34, 290, 220, matPrata, -872, 920, -240, { contorno: true });
  addCaixa(sala, 10, 240, 175, matAcoEscuro, -854, 920, -240, { sombra: false });

  const texTermo = regTex(criarTextura((ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 48px "Geist Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('21.4 C', w / 2, 72);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 20px "Geist Mono", monospace';
    ctx.fillText('CPD · 48% UR', w / 2, 108);
  }, 256, 128));
  const matTermo = regMat(new THREE.MeshBasicMaterial({ map: texTermo }));
  addCaixa(sala, 16, 74, 148, matTermo, -880, 1160, -240, { sombra: false });

  // Caixa ONU / Fibra optica na parede esquerda com fibra amarela ate o rack
  addCaixa(sala, 44, 120, 160, matAc, -868, 690, 120, { contorno: true });
  addCaixa(sala, 8, 10, 10, matLedVerde, -844, 710, 80, { sombra: false });
  addCaixa(sala, 8, 10, 10, matLedAzul, -844, 710, 110, { sombra: false });

  // ---------- 1. Estrutura estática do armário 19" ----------
  const estatico = new THREE.Group();
  raiz.add(estatico);

  // 4 rodinhas giratórias com freio
  const geoRoda = regGeo(new THREE.CylinderGeometry(23, 23, 18, 18));
  geoRoda.rotateZ(Math.PI / 2);
  const geoCubo = regGeo(new THREE.CylinderGeometry(9, 9, 19.5, 12));
  geoCubo.rotateZ(Math.PI / 2);
  const geoPlacaRoda = regGeo(new THREE.BoxGeometry(46, 6, 46));
  const geoGarfo = regGeo(new THREE.BoxGeometry(24, 34, 28));
  const geoFreio = regGeo(new THREE.BoxGeometry(14, 6, 20));

  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const rx = sx * (RW / 2 - 58);
    const rz = sz * (RD / 2 - 58);
    const rod = new THREE.Group();
    rod.position.set(rx, 0, rz);

    const placa = new THREE.Mesh(geoPlacaRoda, matAcoEscuro);
    placa.position.y = RODA_H - 3;
    rod.add(placa);

    const garfo = new THREE.Mesh(geoGarfo, matPrataEscuro);
    garfo.position.set(0, 40, -4);
    rod.add(garfo);

    const roda = new THREE.Mesh(geoRoda, matBorracha);
    roda.position.set(0, 23, -6);
    roda.castShadow = true;
    rod.receiveShadow = true;
    rod.rotation.y = sx * sz * 0.25;
    rod.add(roda);

    const cubo = new THREE.Mesh(geoCubo, matPrata);
    cubo.position.copy(roda.position);
    cubo.rotation.copy(roda.rotation);
    rod.add(cubo);

    // Trava/freio na parte frontal da rodinha
    const freio = new THREE.Mesh(geoFreio, matFreioVerm);
    freio.position.set(0, 32, sz > 0 ? 15 : -22);
    freio.rotation.x = sz > 0 ? 0.35 : -0.35;
    rod.add(freio);

    estatico.add(rod);
  }

  // Base inferior e teto
  addCaixa(estatico, RW, BASE_H, RD, matPretoRack, 0, RODA_H + BASE_H / 2, 0, { contorno: true });
  addCaixa(estatico, RW, TOPO_H, RD, matPretoRack, 0, RODA_H + RH - TOPO_H / 2, 0, { contorno: true });

  // 4 colunas verticais externas
  const altCol = RH - BASE_H - TOPO_H;
  const yMid = Y_BASE_U + INTERNO_H / 2;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    addCaixa(estatico, 26, altCol, 26, matPretoRack, sx * (RW / 2 - 13), yMid, sz * (RD / 2 - 13), { contorno: true });
  }

  // Painéis laterais (rebaixados entre as colunas)
  addCaixa(estatico, 8, altCol - 8, RD - 52, matLateral, -RW / 2 + 10, yMid, 0);
  addCaixa(estatico, 8, altCol - 8, RD - 52, matLateral, RW / 2 - 10, yMid, 0);

  // Painel traseiro escuro
  addCaixa(estatico, RW - 52, altCol - 8, 8, matPretoFosco, 0, yMid, -RD / 2 + 10);

  // Trilhos verticais 19" (frente e fundo) com marcação de Us
  const geoFaceTrilho = regGeo(new THREE.PlaneGeometry(24, INTERNO_H));
  for (const sx of [-1, 1]) {
    const tx = sx * (W_CORPO / 2 + 12);
    addCaixa(estatico, 24, INTERNO_H, 16, matAcoEscuro, tx, yMid, FRENTE_Z - 8, { sombra: false });
    const faceT = new THREE.Mesh(geoFaceTrilho, matTrilho);
    faceT.position.set(tx, yMid, FRENTE_Z + 0.4);
    estatico.add(faceT);
    // Trilho traseiro de apoio
    addCaixa(estatico, 20, INTERNO_H, 14, matPretoFosco, tx, yMid, -RD / 2 + 56, { sombra: false });
  }

  // Guias verticais organizadoras nas duas laterais (calhas + dedos organizadores)
  const geoDedo = regGeo(new THREE.BoxGeometry(22, 6, 26));
  const dedosInst = new THREE.InstancedMesh(geoDedo, matPretoFosco, TOTAL_U * 2);
  const mtx = new THREE.Matrix4();
  let dIdx = 0;
  for (const sx of [-1, 1]) {
    const gx = sx * (RW / 2 - 34);
    // Fundo da calha lateral
    addCaixa(estatico, 28, INTERNO_H, 8, matPretoFosco, gx, yMid, FRENTE_Z - 2, { sombra: false });
    // Parede externa da calha
    addCaixa(estatico, 6, INTERNO_H, 34, matPretoPainel, sx * (RW / 2 - 22), yMid, FRENTE_Z + 14, { sombra: false });
    for (let u = 0; u < TOTAL_U; u++) {
      const fy = Y_BASE_U + (u + 0.5) * U;
      mtx.makeTranslation(gx, fy, FRENTE_Z + 14);
      dedosInst.setMatrixAt(dIdx++, mtx);
    }
  }
  estatico.add(dedosInst);

  // ---------- 2. Porta frontal preta perfurada articulada na dobradiça direita ----------
  const pivoPorta = new THREE.Group();
  pivoPorta.position.set(RW / 2 - 8, yMid, PORTA_Z);
  pivoPorta.userData.movel = true;
  raiz.add(pivoPorta);

  const portaW = RW - 16;
  const portaH = RH - 12;
  const mold = 32;

  // Moldura perimetral da porta (relativa à dobradiça em x = 0 até x = -portaW)
  addCaixa(pivoPorta, portaW, mold, 12, matPretoRack, -portaW / 2, portaH / 2 - mold / 2, 0, { contorno: true });
  addCaixa(pivoPorta, portaW, mold, 12, matPretoRack, -portaW / 2, -portaH / 2 + mold / 2, 0, { contorno: true });
  addCaixa(pivoPorta, mold, portaH - mold * 2, 12, matPretoRack, -mold / 2, 0, 0, { contorno: true });
  addCaixa(pivoPorta, mold, portaH - mold * 2, 12, matPretoRack, -portaW + mold / 2, 0, 0, { contorno: true });

  // Tela/grade perfurada central
  const telaPorta = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(portaW - mold * 2 + 4, portaH - mold * 2 + 4)),
    matGradePorta,
  );
  telaPorta.position.set(-portaW / 2, 0, 1);
  pivoPorta.add(telaPorta);

  // Dobradiças no lado direito
  const geoDobradica = regGeo(new THREE.CylinderGeometry(5, 5, 28, 12));
  for (const dy of [-portaH * 0.34, portaH * 0.34]) {
    const dob = new THREE.Mesh(geoDobradica, matPrataEscuro);
    dob.position.set(0, dy, 2);
    pivoPorta.add(dob);
  }

  // Maçaneta/fechadura na borda esquerda da porta
  addCaixa(pivoPorta, 14, 76, 10, matAcoEscuro, -portaW + 18, 0, 9, { sombra: false });
  addCaixa(pivoPorta, 8, 22, 6, matPrataEscuro, -portaW + 18, -14, 15, { sombra: false });

  // ---------- 3. Grupo dinâmico de equipamentos e cabos ----------
  const grupoEquip = new THREE.Group();
  raiz.add(grupoEquip);

  // Rastreia geometrias dinâmicas (ex.: TubeGeometry dos cabos) para descartar ao atualizar
  let geosDinamicas = [];
  let ledsPiscando = [];

  function limparEquipamentos() {
    grupoEquip.clear();
    for (const g of geosDinamicas) g.dispose();
    geosDinamicas = [];
    ledsPiscando = [];
  }

  function addCaixaDin(pai, w, h, d, mat, x, y, z, sombra = true) {
    const geo = new THREE.BoxGeometry(w, h, d);
    geosDinamicas.push(geo);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = sombra;
    m.receiveShadow = true;
    pai.add(m);
    return m;
  }

  let ultimosCabos = [];

  function addCaboDin(pai, pontos, raio, mat, segs = 26) {
    const curva = new THREE.CatmullRomCurve3(pontos);
    const geo = new THREE.TubeGeometry(curva, segs, raio, 6, false);
    geosDinamicas.push(geo);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = false;
    m.receiveShadow = true;
    pai.add(m);
    ultimosCabos.push(m);
    return m;
  }

  function addOrelhasEParafusos(pai, y, alturaU) {
    const geoOr = alturaU === 3 ? geoOrelha3U : alturaU === 2 ? geoOrelha2U : geoOrelha1U;
    for (const sx of [-1, 1]) {
      const or = new THREE.Mesh(geoOr, matPretoPainel);
      or.position.set(sx * (W_19 / 2 - 10), y, FRENTE_Z + 1.8);
      pai.add(or);

      const dy = alturaU === 1 ? 12 : (alturaU * U) / 2 - 14;
      for (const sy of [-dy, dy]) {
        const pf = new THREE.Mesh(geoParafuso, matPrata);
        pf.position.set(sx * (W_19 / 2 - 10), y + sy, FRENTE_Z + 4);
        pai.add(pf);
      }
    }
  }

  // Coordenada X das 24 portas de um Patch Panel ou Switch
  const porta24X = i => {
    const bloco = Math.floor(i / 6);
    return -188 + i * 15.6 + bloco * 8;
  };
  const portaSwitchX = i => {
    const bloco = Math.floor(i / 6);
    return -134 + i * 12.1 + bloco * 6;
  };

  function construirEquipamento(tipo, y) {
    const g = new THREE.Group();
    const alturaU = ALTURA_U[tipo] || 1;
    const h = alturaU * U - 2.4;
    addOrelhasEParafusos(g, y, alturaU);

    if (tipo === 'patch') {
      addCaixaDin(g, W_CORPO, h, 36, matPretoPainel, 0, y, FRENTE_Z - 16);
      const geoFace = new THREE.PlaneGeometry(W_CORPO - 4, h - 2);
      geosDinamicas.push(geoFace);
      const face = new THREE.Mesh(geoFace, matFacePatch);
      face.position.set(0, y, FRENTE_Z + 2.3);
      g.add(face);

      // 24 portas RJ45 em relevo
      const moldInst = new THREE.InstancedMesh(geoRjMold, matAcoEscuro, 24);
      const bocaInst = new THREE.InstancedMesh(geoRjBoca, matPretoFosco, 24);
      for (let i = 0; i < 24; i++) {
        const px = porta24X(i);
        mtx.makeTranslation(px, y - 3.5, FRENTE_Z + 2.8);
        moldInst.setMatrixAt(i, mtx);
        mtx.makeTranslation(px, y - 3.5, FRENTE_Z + 3.4);
        bocaInst.setMatrixAt(i, mtx);
      }
      g.add(moldInst, bocaInst);
    } else if (tipo === 'guia') {
      // Calha organizadora horizontal 1U com dedos frontais
      addCaixaDin(g, W_CORPO, h, 26, matPretoFosco, 0, y, FRENTE_Z - 10);
      addCaixaDin(g, W_CORPO - 8, 5, 34, matPretoPainel, 0, y + h / 2 - 2.5, FRENTE_Z + 12, false);
      addCaixaDin(g, W_CORPO - 8, 5, 34, matPretoPainel, 0, y - h / 2 + 2.5, FRENTE_Z + 12, false);
      // Tampa frontal estreita + 12 dedos divisores
      addCaixaDin(g, W_CORPO - 16, 12, 3, matPretoRack, 0, y, FRENTE_Z + 28, false);
      const nDedos = 12;
      const geoDiv = new THREE.BoxGeometry(4, h - 8, 28);
      geosDinamicas.push(geoDiv);
      const divs = new THREE.InstancedMesh(geoDiv, matPretoPainel, nDedos);
      for (let i = 0; i < nDedos; i++) {
        const dx = -196 + i * (392 / (nDedos - 1));
        mtx.makeTranslation(dx, y, FRENTE_Z + 14);
        divs.setMatrixAt(i, mtx);
      }
      g.add(divs);
    } else if (tipo === 'switch') {
      addCaixaDin(g, W_CORPO, h, 270, matAcoEscuro, 0, y, FRENTE_Z - 133);
      const geoFace = new THREE.PlaneGeometry(W_CORPO - 2, h - 2);
      geosDinamicas.push(geoFace);
      const face = new THREE.Mesh(geoFace, matFaceSwitch);
      face.position.set(0, y, FRENTE_Z + 2.3);
      g.add(face);

      // 24 portas RJ45 + LEDs
      const moldInst = new THREE.InstancedMesh(geoRjMold, matPrata, 24);
      const bocaInst = new THREE.InstancedMesh(geoRjBoca, matPretoFosco, 24);
      for (let i = 0; i < 24; i++) {
        const px = portaSwitchX(i);
        mtx.makeTranslation(px, y - 3, FRENTE_Z + 2.8);
        moldInst.setMatrixAt(i, mtx);
        mtx.makeTranslation(px, y - 3, FRENTE_Z + 3.4);
        bocaInst.setMatrixAt(i, mtx);

        const ativa = i % 3 !== 2;
        const led = new THREE.Mesh(geoLed, ativa ? matLedVerde : matLedApagado);
        led.position.set(px, y + 8, FRENTE_Z + 3.2);
        g.add(led);
        if (ativa) ledsPiscando.push({ mesh: led, cor: i % 4 === 0 ? 'ambar' : 'verde' });
      }
      g.add(moldInst, bocaInst);

      // 2 portas SFP de fibra à direita
      for (const sx of [186, 204]) {
        addCaixaDin(g, 13, 11, 4, matPrataEscuro, sx, y - 2, FRENTE_Z + 3, false);
        addCaixaDin(g, 9, 7, 5, matPretoFosco, sx, y - 2, FRENTE_Z + 4, false);
        const ledSfp = new THREE.Mesh(geoLed, matLedVerde);
        ledSfp.position.set(sx, y + 8, FRENTE_Z + 3.2);
        g.add(ledSfp);
      }

      // LEDs PWR / SYS / PoE à esquerda
      for (const [lx, mat] of [[-198, matLedVerde], [-186, matLedVerde], [-174, matLedAmbar]]) {
        const l = new THREE.Mesh(geoLed, mat);
        l.position.set(lx, y - 10, FRENTE_Z + 3.2);
        g.add(l);
      }
    } else if (tipo === 'firewall') {
      addCaixaDin(g, W_CORPO, h, 240, matPretoPainel, 0, y, FRENTE_Z - 118);
      const geoFace = new THREE.PlaneGeometry(W_CORPO - 2, h - 2);
      geosDinamicas.push(geoFace);
      const face = new THREE.Mesh(geoFace, matFaceFirewall);
      face.position.set(0, y, FRENTE_Z + 2.3);
      g.add(face);

      // 10 portas (CON + WAN1/2 + DMZ + LAN1..6)
      for (let i = 0; i < 10; i++) {
        const px = -26 + i * 23.4;
        const mold = new THREE.Mesh(geoRjMold, i === 1 || i === 2 ? matPrata : matAcoEscuro);
        mold.position.set(px, y - 4, FRENTE_Z + 2.8);
        g.add(mold);
        const boca = new THREE.Mesh(geoRjBoca, matPretoFosco);
        boca.position.set(px, y - 4, FRENTE_Z + 3.4);
        g.add(boca);
        if (i > 0 && i < 7) {
          const led = new THREE.Mesh(geoLed, i <= 2 ? matLedAmbar : matLedVerde);
          led.position.set(px, y + 4.5, FRENTE_Z + 3.2);
          g.add(led);
          ledsPiscando.push({ mesh: led, cor: i <= 2 ? 'ambar' : 'verde' });
        }
      }
      // LEDs de status (PWR, HA, VPN)
      for (const [lx, mat] of [[-86, matLedVerde], [-74, matLedAzul], [-62, matLedVerde]]) {
        const l = new THREE.Mesh(geoLed, mat);
        l.position.set(lx, y - 8, FRENTE_Z + 3.2);
        g.add(l);
      }
    } else if (tipo === 'bandeja') {
      // Prateleira metálica perfurada no fundo do slot 1U
      const yBase = y - h / 2 + 2.5;
      addCaixaDin(g, W_CORPO, 4, 340, matAcoEscuro, 0, yBase, FRENTE_Z - 168);
      // Abas laterais de reforço
      addCaixaDin(g, 3, 20, 336, matPretoPainel, -W_CORPO / 2 + 2, yBase + 10, FRENTE_Z - 168, false);
      addCaixaDin(g, 3, 20, 336, matPretoPainel, W_CORPO / 2 - 2, yBase + 10, FRENTE_Z - 168, false);

      // ONU / Roteador compacto à esquerda sobre a bandeja (cabe folgado dentro de 1U)
      const onuH = 24;
      const onuGeo = new RoundedBoxGeometry(148, onuH, 124, 2, 3);
      geosDinamicas.push(onuGeo);
      const onu = new THREE.Mesh(onuGeo, matPretoRack);
      onu.position.set(-112, yBase + 2 + onuH / 2, FRENTE_Z - 90);
      onu.castShadow = true;
      g.add(onu);
      for (const [lx, mat] of [[-166, matLedVerde], [-156, matLedVerde], [-146, matLedAzul], [-136, matLedAmbar]]) {
        const l = new THREE.Mesh(geoLed, mat);
        l.position.set(lx, yBase + 14, FRENTE_Z - 27.4);
        g.add(l);
      }

      // Notebook técnico compacto fechado / console de bancada à direita sobre a bandeja
      const nbH = 17;
      const nbGeo = new RoundedBoxGeometry(224, nbH, 168, 2, 2.5);
      geosDinamicas.push(nbGeo);
      const nb = new THREE.Mesh(nbGeo, matPretoPainel);
      nb.position.set(82, yBase + 2 + nbH / 2, FRENTE_Z - 110);
      nb.castShadow = true;
      g.add(nb);
      // Friso prata da tampa do notebook
      addCaixaDin(g, 220, 2.2, 2, matPrataEscuro, 82, yBase + 12, FRENTE_Z - 25.5, false);
      const ledNb = new THREE.Mesh(geoLed, matLedVerde);
      ledNb.position.set(174, yBase + 9, FRENTE_Z - 25.2);
      g.add(ledNb);
    } else if (tipo === 'servidor') {
      addCaixaDin(g, W_CORPO, h, 460, matPretoRack, 0, y, FRENTE_Z - 228);
      const geoFace = new THREE.PlaneGeometry(W_CORPO - 2, h - 2);
      geosDinamicas.push(geoFace);
      const face = new THREE.Mesh(geoFace, matFaceServidor);
      face.position.set(0, y, FRENTE_Z + 2.3);
      g.add(face);

      // Alças laterais de puxar o servidor
      for (const sx of [-1, 1]) {
        addCaixaDin(g, 8, 56, 20, matPrataEscuro, sx * (W_CORPO / 2 - 4), y, FRENTE_Z + 12, false);
      }

      // LEDs verdes nas 8 baias hot-swap
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 4; col++) {
          const lx = -152 + col * 86;
          const ly = y + (row === 0 ? 18 : -18);
          const led = new THREE.Mesh(geoLed, matLedVerde);
          led.position.set(lx, ly, FRENTE_Z + 3.2);
          g.add(led);
          ledsPiscando.push({ mesh: led, cor: 'verde' });
        }
      }

      // Botão Power azul aceso no canto direito
      const geoPwr = new THREE.CylinderGeometry(5, 5, 3, 14);
      geoPwr.rotateX(Math.PI / 2);
      geosDinamicas.push(geoPwr);
      const pwr = new THREE.Mesh(geoPwr, matLedAzul);
      pwr.position.set(196, y + 18, FRENTE_Z + 3.2);
      g.add(pwr);
    } else if (tipo === 'nobreak') {
      addCaixaDin(g, W_CORPO, h, 480, matPretoRack, 0, y, FRENTE_Z - 238);
      const geoFace = new THREE.PlaneGeometry(W_CORPO - 4, h - 4);
      geosDinamicas.push(geoFace);
      const face = new THREE.Mesh(geoFace, matFaceNobreak);
      face.position.set(0, y, FRENTE_Z + 2.4);
      g.add(face);

      // Alças reforçadas laterais do nobreak pesado
      for (const sx of [-1, 1]) {
        addCaixaDin(g, 10, 86, 22, matAcoEscuro, sx * (W_CORPO / 2 - 4), y, FRENTE_Z + 12, false);
      }
      // LEDs de status (Online verde + Bateria + SNMP)
      for (const [lx, ly, mat] of [[126, y + 8, matLedVerde], [138, y + 8, matLedAzul], [198, y - 16, matLedVerde]]) {
        const l = new THREE.Mesh(geoLed, mat);
        l.position.set(lx, ly, FRENTE_Z + 3.4);
        g.add(l);
      }
    } else if (tipo === 'pdu') {
      addCaixaDin(g, W_CORPO, h, 84, matPretoFosco, 0, y, FRENTE_Z - 40);
      const geoFace = new THREE.PlaneGeometry(W_CORPO - 4, h - 2);
      geosDinamicas.push(geoFace);
      const face = new THREE.Mesh(geoFace, matFacePdu);
      face.position.set(0, y, FRENTE_Z + 2.3);
      g.add(face);

      // Chave liga/desliga vermelha iluminada
      addCaixaDin(g, 26, 18, 4, matPretoRack, -184, y + 4, FRENTE_Z + 3.2, false);
      const chave = addCaixaDin(g, 20, 12, 6, matChaveVerm, -184, y + 4, FRENTE_Z + 5.2, false);
      chave.rotation.x = -0.18;
    }

    return g;
  }

  // Gera patch cords azuis simétricos saindo dos patch panels e switches para as guias laterais
  function construirCabos(posicionados) {
    const patches = posicionados.filter(p => p.tipo === 'patch');
    const switches = posicionados.filter(p => p.tipo === 'switch');
    const servidores = posicionados.filter(p => p.tipo === 'servidor');
    const nobreaks = posicionados.filter(p => p.tipo === 'nobreak');

    const parUsado = new Set();

    // Liga cada patch panel ao switch mais próximo com curvas azuis simétricas esquerda + direita
    for (const pp of patches) {
      if (!switches.length) continue;
      let melhorSw = switches[0];
      let menorDist = Math.abs(pp.y - melhorSw.y);
      for (const sw of switches) {
        const d = Math.abs(pp.y - sw.y);
        if (d < menorDist) { menorDist = d; melhorSw = sw; }
      }
      parUsado.add(melhorSw);

      // 6 cabos saindo para a guia esquerda + 6 cabos saindo para a guia direita
      const indicesEsq = [0, 2, 4, 6, 8, 10];
      const indicesDir = [13, 15, 17, 19, 21, 23];

      for (const [lado, listaIdx] of [[-1, indicesEsq], [1, indicesDir]]) {
        const xGuia = lado * (RW / 2 - 36);
        listaIdx.forEach((pIdx, k) => {
          const x1 = porta24X(pIdx);
          const x2 = portaSwitchX(pIdx);
          const zArco = FRENTE_Z + 18 + (k % 3) * 4.2;
          const xCanal = xGuia - lado * (k % 3) * 3.5;
          const mat = k % 2 === 0 ? matCaboAzul1 : matCaboAzul2;

          // Plugues nas pontas
          const pl1 = new THREE.Mesh(geoPlugue, matPlugueAzul);
          pl1.position.set(x1, pp.y - 3.5, FRENTE_Z + 6);
          grupoEquip.add(pl1);
          const pl2 = new THREE.Mesh(geoPlugue, matPlugueAzul);
          pl2.position.set(x2, melhorSw.y - 3, FRENTE_Z + 6);
          grupoEquip.add(pl2);

          const pts = [
            V(x1, pp.y - 3.5, FRENTE_Z + 9),
            V(x1 + lado * 16, pp.y - 4.5, zArco),
            V(xCanal, pp.y - 10, zArco + 2),
            V(xCanal, (pp.y + melhorSw.y) / 2, FRENTE_Z + 16 + (k % 3) * 3),
            V(xCanal, melhorSw.y + 6, zArco + 2),
            V(x2 + lado * 14, melhorSw.y - 2, zArco),
            V(x2, melhorSw.y - 3, FRENTE_Z + 9),
          ];
          addCaboDin(grupoEquip, pts, 2.35, mat, 28);
        });
      }
    }

    // Se houver algum switch sem patch panel por perto, adiciona patch cords organizados indo às laterais
    for (const sw of switches) {
      if (parUsado.has(sw)) continue;
      for (const lado of [-1, 1]) {
        const xGuia = lado * (RW / 2 - 36);
        const portas = lado < 0 ? [1, 4, 7] : [16, 19, 22];
        portas.forEach((pIdx, k) => {
          const px = portaSwitchX(pIdx);
          const zArco = FRENTE_Z + 17 + k * 3.5;
          addCaboDin(grupoEquip, [
            V(px, sw.y - 3, FRENTE_Z + 8),
            V(px + lado * 18, sw.y - 4, zArco),
            V(xGuia, sw.y - 14, zArco),
            V(xGuia, Y_BASE_U + 24, FRENTE_Z + 10 + k * 2.5),
          ], 2.2, matCaboAzul1, 24);
        });
      }
    }

    // Feixe de cabos azuis e verdes organizados na base chegando ao servidor/nobreak
    const alvoBase = servidores[0] || nobreaks[0] || posicionados[posicionados.length - 1];
    if (alvoBase) {
      const yTopoFeixe = Math.min(Y_BASE_U + INTERNO_H - 30, Math.max(alvoBase.y, Y_BASE_U + 140));
      for (const lado of [-1, 1]) {
        const xGuia = lado * (RW / 2 - 36);
        const cores = lado < 0
          ? [matCaboAzul1, matCaboAzul2, matCaboVerde]
          : [matCaboVerde, matCaboAzul1, matCaboAmarelo];
        cores.forEach((mat, i) => {
          const dx = lado * (i - 1) * 4.5;
          const dz = i * 3.5;
          addCaboDin(grupoEquip, [
            V(xGuia + dx, Y_BASE_U + 8, FRENTE_Z - 48 + dz),
            V(xGuia + dx, Y_BASE_U + 22, FRENTE_Z + 6 + dz),
            V(xGuia + dx, (Y_BASE_U + yTopoFeixe) / 2, FRENTE_Z + 12 + dz),
            V(xGuia + dx, yTopoFeixe, FRENTE_Z + 8 + dz),
            V(xGuia - lado * 32, yTopoFeixe - 12, FRENTE_Z - 32),
          ], 2.6, mat, 22);
        });
      }
    }
  }

  // Atualiza a montagem 3D a partir da lista ordenada de cima para baixo
  let idsAnteriores = new Set();

  function atualizar(listaEquipamentos = [], animar = false) {
    limparEquipamentos();
    ultimosCabos = [];
    let uCursor = TOTAL_U;
    const posicionados = [];
    const novosMeshes = [];
    const novosIds = new Set();

    for (const item of listaEquipamentos) {
      const tipo = typeof item === 'string' ? item : item?.tipo;
      const id = typeof item === 'string' ? null : item?.id;
      const alt = ALTURA_U[tipo];
      if (!alt || uCursor - alt < 0) continue;
      const y = posYEquip(uCursor, alt);
      const meshEq = construirEquipamento(tipo, y);
      grupoEquip.add(meshEq);
      posicionados.push({ tipo, uTopo: uCursor, alt, y });
      if (id) {
        novosIds.add(id);
        if (animar && !idsAnteriores.has(id)) {
          meshEq.position.z = 320;
          novosMeshes.push(meshEq);
        }
      }
      uCursor -= alt;
    }
    idsAnteriores = novosIds;

    construirCabos(posicionados);

    if (animar && !REDUZIDO && (novosMeshes.length || ultimosCabos.length)) {
      const cabosAnim = ultimosCabos.map((m) => {
        const total = m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count;
        m.geometry.setDrawRange(0, 0);
        return { m, total };
      });

      if (novosMeshes.length) {
        cena.tween(0.42, (k) => {
          const z = 320 * (1 - k);
          for (const m of novosMeshes) m.position.z = z;
        });
      }
      if (cabosAnim.length) {
        cena.tween(0.62, (k) => {
          for (const c of cabosAnim) {
            c.m.geometry.setDrawRange(0, Math.floor(c.total * k));
          }
        });
      }
    }

    cena.renderer.shadowMap.needsUpdate = true;
    cena.pedir();
  }

  // Abre ou fecha a porta frontal perfurada com animação suave
  let portaAberta = false;
  const ANGULO_ABERTA = Math.PI * 0.62;

  function abrirPorta(aberta, imediato = false) {
    const alvo = Boolean(aberta);
    portaAberta = alvo;
    const angIni = pivoPorta.rotation.y;
    const angFim = alvo ? ANGULO_ABERTA : 0;
    if (imediato || REDUZIDO || Math.abs(angFim - angIni) < 0.001) {
      pivoPorta.rotation.y = angFim;
      cena.renderer.shadowMap.needsUpdate = true;
      cena.pedir();
      return;
    }
    cena.tween(0.45, k => {
      pivoPorta.rotation.y = angIni + (angFim - angIni) * k;
    });
  }

  // Habilita movimentacao lateral da camera (Pan + Orbit)
  cena.controles.enablePan = true;
  cena.controles.screenSpacePanning = true;
  cena.controles.panSpeed = 1.15;

  // Enquadramento 3/4 valorizando o rack de piso dentro da sala tecnica (com folga a direita para o HUD)
  cena.dir.set(0.62, 0.36, 1.32).normalize();
  cena.definir({ objeto: raiz, sombra: 1100 });
  if (cena.host?.clientWidth) cena.medir();

  function moverCamera(acao) {
    const alvoAtual = cena.controles.target.clone();
    if (acao === 'esq') {
      alvoAtual.x -= 220;
      cena.focar(alvoAtual, cena.camera.zoom, 0.35);
    } else if (acao === 'dir') {
      alvoAtual.x += 220;
      cena.focar(alvoAtual, cena.camera.zoom, 0.35);
    } else if (acao === 'frente') {
      cena.focar(V(120, 520, 0), 1.35, 0.5, V(0.05, 0.14, 1.4));
    } else if (acao === 'sala') {
      cena.focar(V(100, 560, 0), 1.0, 0.5, V(0.62, 0.36, 1.32));
    }
  }

  // Piscar leve dos LEDs de atividade
  let timerLeds = 0;
  if (!REDUZIDO) {
    timerLeds = window.setInterval(() => {
      if (!cena.visivel || cena.pausado || document.hidden || !ledsPiscando.length) return;
      for (const l of ledsPiscando) {
        const r = Math.random();
        if (l.cor === 'ambar') l.mesh.material = r > 0.45 ? matLedAmbar : matLedApagado;
        else l.mesh.material = r > 0.85 ? matLedVerdeDim : matLedVerde;
      }
      cena.pedir();
    }, 320);
  }

  function destruir() {
    cena.controles.enablePan = false;
    if (timerLeds) {
      clearInterval(timerLeds);
      timerLeds = 0;
    }
    limparEquipamentos();
    for (const g of geosCompartilhadas) g.dispose();
    for (const m of matsCompartilhados) m.dispose();
    for (const t of texCompartilhadas) t.dispose();
    geosCompartilhadas.length = 0;
    matsCompartilhados.length = 0;
    texCompartilhadas.length = 0;
  }

  return {
    atualizar,
    abrirPorta,
    moverCamera,
    destruir,
    get portaAberta() { return portaAberta; },
  };
}
