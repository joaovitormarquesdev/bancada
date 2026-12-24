// Cena 3D da página inicial: bancada técnica completa em mm (Y para cima).
// Reúne elementos dos módulos do site: mini rack 10" homelab com switch piscando,
// monitor com terminal de configuração de rede, ThinkPad T490 com Linux Mint,
// alicate de crimpar com cabo e RJ45, multímetro amarelo, chave Phillips, potinho de parafusos e caneca.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { malha, V } from './pecas.js';
import { TINTA } from './cena.js';
import { alicateCrimpar } from './ferramentasRede.js';
import { multimetroReal, Ponta } from './multimetroReal.js';

const REDUZIDO = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const Y_MESA = 64;   // face superior do tampo da bancada
const ESP_TAMPO = 26;
const Y_MANTA = Y_MESA + 2.2;

// Ordem T568A para o pedaço de cabo desencapado sobre a manta
const FIOS_T568A = [
  [0xf2ece2, 0x3f9b5a], [0x3f9b5a, null],
  [0xf2ece2, 0xe8862a], [0x2a59c9, null],
  [0xf2ece2, 0x2a59c9], [0xe8862a, null],
  [0xf2ece2, 0x7a4a2a], [0x7a4a2a, null],
];

function textura(desenhar, w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  desenhar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function caixa(w, h, d, cor, x, y, z, opts) {
  const g = malha(new THREE.BoxGeometry(w, h, d), cor, opts);
  g.position.set(x, y, z);
  return g;
}

function arred(w, h, d, r, cor, x, y, z, opts) {
  const g = malha(new RoundedBoxGeometry(w, h, d, 2, r), cor, { contorno: false, ...opts });
  g.position.set(x, y, z);
  return g;
}

function cil(rTopo, rBase, h, cor, x, y, z, lados = 16, opts) {
  const g = malha(new THREE.CylinderGeometry(rTopo, rBase, h, lados), cor, opts);
  g.position.set(x, y, z);
  return g;
}

function caboCurvo(pontos, raio, cor, segs = 28, sombra = true) {
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), segs, raio, 7, false);
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: cor }));
  m.castShadow = sombra;
  m.receiveShadow = true;
  return m;
}

// ---------- mesa de bancada e manta ESD ----------
function montarMesa() {
  const g = new THREE.Group();
  const W = 1140, D = 580;

  // Textura sutil de madeira clara combinando com o papel creme do site
  const texMadeira = textura((ctx, w, h) => {
    ctx.fillStyle = '#e4cfa8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(166, 134, 86, 0.16)';
    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * h + (i % 3) * 1.5;
      ctx.lineWidth = 1 + (i % 3) * 0.7;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.33, y + Math.sin(i * 1.7) * 5, w * 0.66, y - Math.cos(i * 1.3) * 5, w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(130, 102, 62, 0.2)';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, w - 8, h - 8);
  }, 512, 256);

  // Tampo com bordas chanfradas; castShadow=false para não gerar sombra cortada no plano 600x600 do chão da Cena
  const geoTampo = new RoundedBoxGeometry(W, ESP_TAMPO, D, 2, 4);
  const matMadeira = new THREE.MeshLambertMaterial({ color: 0xffffff, map: texMadeira });
  const tampo = new THREE.Mesh(geoTampo, matMadeira);
  tampo.position.set(0, Y_MESA - ESP_TAMPO / 2, 0);
  tampo.castShadow = false;
  tampo.receiveShadow = true;
  g.add(tampo);
  const bordaTampo = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W - 2, ESP_TAMPO - 2, D - 2), 35), new THREE.LineBasicMaterial({ color: TINTA }));
  bordaTampo.position.copy(tampo.position);
  g.add(bordaTampo);

  // Estrutura metálica inferior e 4 pés curtos de bancada
  const altPe = Y_MESA - ESP_TAMPO;
  const corAco = 0x2b2f36;
  const geoQuadroF = new THREE.BoxGeometry(W - 84, 14, 14);
  const matAco = new THREE.MeshLambertMaterial({ color: corAco });
  for (const z of [-D / 2 + 46, D / 2 - 46]) {
    const tr = new THREE.Mesh(geoQuadroF, matAco);
    tr.position.set(0, altPe - 7, z);
    g.add(tr);
  }
  const geoQuadroL = new THREE.BoxGeometry(14, 14, D - 92);
  for (const x of [-W / 2 + 46, W / 2 - 46]) {
    const tr = new THREE.Mesh(geoQuadroL, matAco);
    tr.position.set(x, altPe - 7, 0);
    g.add(tr);
  }

  const geoPe = new THREE.BoxGeometry(28, altPe, 28);
  const geoBordaPe = new THREE.EdgesGeometry(geoPe, 35);
  const matLinha = new THREE.LineBasicMaterial({ color: TINTA });
  const geoSapata = new THREE.CylinderGeometry(16, 18, 4, 14);
  const matBorracha = new THREE.MeshLambertMaterial({ color: 0x1a1c22 });
  for (const [x, z] of [[-W / 2 + 52, -D / 2 + 52], [W / 2 - 52, -D / 2 + 52], [-W / 2 + 52, D / 2 - 52], [W / 2 - 52, D / 2 - 52]]) {
    const pe = new THREE.Mesh(geoPe, matAco);
    pe.position.set(x, altPe / 2, z);
    g.add(pe);
    const l = new THREE.LineSegments(geoBordaPe, matLinha);
    l.position.copy(pe.position);
    g.add(l);
    const sap = new THREE.Mesh(geoSapata, matBorracha);
    sap.position.set(x, 2, z);
    g.add(sap);
  }

  // Sombra macia de contato no chão sob a mesa (não amplia o bounding box do tampo)
  const texSombra = textura((ctx, w, h) => {
    const gr = ctx.createRadialGradient(w / 2, h / 2, w * 0.18, w / 2, h / 2, w * 0.5);
    gr.addColorStop(0, 'rgba(58, 52, 40, 0.16)');
    gr.addColorStop(0.75, 'rgba(58, 52, 40, 0.11)');
    gr.addColorStop(1, 'rgba(58, 52, 40, 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);
  }, 256, 256);
  const sombraChao = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false }),
  );
  sombraChao.rotation.x = -Math.PI / 2;
  sombraChao.position.set(0, 0.3, 0);
  sombraChao.userData.ignorarRay = true;
  g.add(sombraChao);

  // Manta antiestática (ESD) azul-acinzentada no lado direito da bancada
  const mw = 410, md = 320, mh = 2.2;
  const mx = 330, mz = 105;
  const texManta = textura((ctx, w, h) => {
    ctx.fillStyle = '#537089';
    ctx.fillRect(0, 0, w, h);
    // Grade técnica discreta na área de trabalho
    ctx.strokeStyle = 'rgba(220, 236, 248, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 24; x < w - 24; x += 28) {
      ctx.beginPath(); ctx.moveTo(x, 78); ctx.lineTo(x, h - 22); ctx.stroke();
    }
    for (let y = 78; y < h - 22; y += 28) {
      ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(w - 24, y); ctx.stroke();
    }
    // Moldura de nichos na borda traseira da manta
    ctx.fillStyle = '#476278';
    ctx.strokeStyle = 'rgba(25, 36, 48, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const bx = 22 + i * 78;
      ctx.beginPath();
      ctx.roundRect(bx, 16, 68, 44, 6);
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(220, 236, 248, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = 'rgba(235, 244, 252, 0.55)';
    ctx.font = '600 13px "Geist Mono", monospace';
    ctx.fillText('ESD SAFE · 10⁶-10⁹ Ω', 24, h - 18);
  }, 512, 400);

  const mantaBase = malha(new RoundedBoxGeometry(mw, mh, md, 2, 1), 0x4b667d, { contorno: false, sombra: false });
  mantaBase.position.set(mx, Y_MESA + mh / 2, mz);
  g.add(mantaBase);
  const mantaFace = new THREE.Mesh(
    new THREE.PlaneGeometry(mw - 4, md - 4),
    new THREE.MeshLambertMaterial({ map: texManta }),
  );
  mantaFace.rotation.x = -Math.PI / 2;
  mantaFace.position.set(mx, Y_MANTA + 0.08, mz);
  mantaFace.receiveShadow = true;
  g.add(mantaFace);
  // Botão de pressão metálico para pulseira/cabo terra da manta ESD
  const botaoEsd = cil(5, 5.5, 2.4, 0xc4c9d0, mx + mw / 2 - 22, Y_MANTA + 1.2, mz + md / 2 - 20, 14, { contorno: false, sombra: false });
  g.add(botaoEsd);

  return g;
}

// ---------- mini rack 10" estilo homelab ----------
function montarMiniRack() {
  const g = new THREE.Group();
  const U = 44.45;
  const RW = 274; // largura externa 10"
  const RD = 198; // profundidade
  const BASE = 12;
  const RH = BASE + 5 * U + 12; // ~246 mm (5U)
  const PRETO = 0x1f2229;
  const FRENTE_Z = RD / 2 - 14;
  const yU = u => BASE + (u - 0.5) * U;

  // 4 postes verticais + quadro superior e inferior abertos
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    g.add(caixa(14, RH, 14, PRETO, dx * (RW / 2 - 7), RH / 2, dz * (RD / 2 - 7)));
    // pezinhos emborrachados
    g.add(cil(7, 8, 4, 0x15171c, dx * (RW / 2 - 12), 2, dz * (RD / 2 - 12), 10, { contorno: false, sombra: false }));
  }
  // Travessas horizontais base e topo
  for (const y of [BASE / 2 + 2, RH - 6]) {
    g.add(caixa(RW, 10, 14, PRETO, 0, y, -RD / 2 + 7));
    g.add(caixa(RW, 10, 14, PRETO, 0, y, RD / 2 - 7));
    g.add(caixa(14, 10, RD - 24, PRETO, -RW / 2 + 7, y, 0));
    g.add(caixa(14, 10, RD - 24, PRETO, RW / 2 - 7, y, 0));
  }
  // Trilhos furados laterais (furos quadrados de rack com InstancedMesh)
  const furosGeo = new THREE.BoxGeometry(3.2, 3.2, 0.8);
  const furosMat = new THREE.MeshBasicMaterial({ color: 0x0b0c10 });
  const nFuros = 15;
  const furos = new THREE.InstancedMesh(furosGeo, furosMat, nFuros * 2);
  const mtx = new THREE.Matrix4();
  let idx = 0;
  for (let i = 0; i < nFuros; i++) {
    const fy = BASE + 8 + i * ((5 * U - 16) / (nFuros - 1));
    for (const sx of [-1, 1]) {
      mtx.makeTranslation(sx * (RW / 2 - 7), fy, RD / 2 + 0.2);
      furos.setMatrixAt(idx++, mtx);
    }
  }
  g.add(furos);

  // Parafusos prateados fixando os módulos nos trilhos (InstancedMesh)
  const parafGeo = new THREE.CylinderGeometry(2.2, 2.2, 1.8, 10);
  parafGeo.rotateX(Math.PI / 2);
  const parafMat = new THREE.MeshLambertMaterial({ color: 0xc5cad2 });
  const parafusos = new THREE.InstancedMesh(parafGeo, parafMat, 16);
  let pIdx = 0;
  for (const u of [5, 4, 2, 1]) {
    for (const sy of [-12, 12]) {
      for (const sx of [-1, 1]) {
        mtx.makeTranslation(sx * (RW / 2 - 7), yU(u) + sy, FRENTE_Z + 14.8);
        parafusos.setMatrixAt(pIdx++, mtx);
      }
    }
  }
  g.add(parafusos);

  // ---------- U5: Patch Panel 10" 12 portas ----------
  const yPP = yU(5);
  g.add(caixa(RW - 4, U - 3, 24, 0x252932, 0, yPP, FRENTE_Z - 2));
  const texPP = textura((ctx, w, h) => {
    ctx.fillStyle = '#252932';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ece9df';
    ctx.fillRect(34, 8, w - 68, 22);
    ctx.fillStyle = '#23263a';
    ctx.font = '700 15px "Geist Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      const bloco = i >= 6 ? 18 : 0;
      const x = 52 + i * 36 + bloco;
      ctx.fillText(String(i + 1).padStart(2, '0'), x, 19);
    }
    ctx.fillStyle = '#8b93a3';
    ctx.font = '600 11px "Geist Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('CAT6 · 10" PATCH PANEL', 36, h - 10);
  }, 512, 96);
  const facePP = new THREE.Mesh(new THREE.PlaneGeometry(RW - 24, U - 6), new THREE.MeshLambertMaterial({ map: texPP }));
  facePP.position.set(0, yPP, FRENTE_Z + 10.2);
  g.add(facePP);

  // Coordenadas X das 12 portas do patch panel
  const portaPPX = i => {
    const bloco = i >= 6 ? 9 : 0;
    return -103 + i * 18.2 + bloco;
  };
  const geoRjBoca = new THREE.BoxGeometry(11.5, 10, 2);
  const matRjBoca = new THREE.MeshLambertMaterial({ color: 0x101217 });
  const geoRjMold = new THREE.BoxGeometry(13.2, 11.6, 1.2);
  const matRjMold = new THREE.MeshLambertMaterial({ color: 0x3b414f });
  for (let i = 0; i < 12; i++) {
    const px = portaPPX(i);
    const mold = new THREE.Mesh(geoRjMold, matRjMold);
    mold.position.set(px, yPP - 3.5, FRENTE_Z + 10.4);
    g.add(mold);
    const boca = new THREE.Mesh(geoRjBoca, matRjBoca);
    boca.position.set(px, yPP - 3.5, FRENTE_Z + 10.9);
    g.add(boca);
  }

  // ---------- U4: Switch 8 portas gerenciável com LEDs piscando ----------
  const ySW = yU(4);
  g.add(caixa(RW - 26, U - 3, 138, 0x2d3340, 0, ySW, FRENTE_Z - 59));
  // Orelhas de rack do switch
  g.add(caixa(RW - 4, U - 4, 3, 0x252932, 0, ySW, FRENTE_Z + 10));

  const texSW = textura((ctx, w, h) => {
    ctx.fillStyle = '#2d3340';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#3b4354';
    ctx.fillRect(0, 0, w, 6);
    ctx.fillStyle = '#e8ecf2';
    ctx.font = '700 20px "Geist Mono", monospace';
    ctx.fillText('SW-01', 18, 34);
    ctx.fillStyle = '#9aa3b5';
    ctx.font = '600 13px "Geist Mono", monospace';
    ctx.fillText('8P GbE · VLAN', 18, 56);
    ctx.font = '600 11px "Geist Mono", monospace';
    ctx.fillText('PWR   SYS', 18, 82);
    // Números das 8 portas
    ctx.fillStyle = '#cfd5e0';
    ctx.textAlign = 'center';
    for (let i = 0; i < 8; i++) {
      ctx.fillText(String(i + 1), 178 + i * 38, 84);
    }
  }, 512, 96);
  const faceSW = new THREE.Mesh(new THREE.PlaneGeometry(RW - 28, U - 5), new THREE.MeshLambertMaterial({ map: texSW }));
  faceSW.position.set(0, ySW, FRENTE_Z + 11.6);
  g.add(faceSW);

  // Materiais de LEDs criados dentro da montagem (descartados limpo em limpar())
  const matLedVerdeOn = new THREE.MeshBasicMaterial({ color: 0x4ee87a });
  const matLedVerdeDim = new THREE.MeshBasicMaterial({ color: 0x255e38 });
  const matLedAmbarOn = new THREE.MeshBasicMaterial({ color: 0xf7b932 });
  const matLedApagado = new THREE.MeshBasicMaterial({ color: 0x1e2421 });
  const matLedAzulOn = new THREE.MeshBasicMaterial({ color: 0x4da6ff });

  const geoLed = new THREE.BoxGeometry(3.2, 2.2, 1.2);
  // LEDs PWR (fixo) e SYS (pisca lento)
  const ledPwr = new THREE.Mesh(geoLed, matLedVerdeOn);
  ledPwr.position.set(-106, ySW - 5, FRENTE_Z + 12.1);
  g.add(ledPwr);
  const ledSys = new THREE.Mesh(geoLed, matLedVerdeOn);
  ledSys.position.set(-85, ySW - 5, FRENTE_Z + 12.1);
  g.add(ledSys);

  // 8 portas RJ45 metálicas do switch + 2 LEDs (verde link + âmbar atividade) por porta
  const portaSWX = i => -40 + i * 18.8;
  const matMetal = new THREE.MeshLambertMaterial({ color: 0xaab1bc });
  const ledsSwitch = []; // { link, act, ativa, freq }
  const portasAtivas = new Set([0, 1, 2, 4, 5, 7]); // portas 1, 2, 3, 5, 6, 8 conectadas

  for (let i = 0; i < 8; i++) {
    const px = portaSWX(i);
    const shield = new THREE.Mesh(geoRjMold, matMetal);
    shield.position.set(px, ySW - 2, FRENTE_Z + 11.8);
    g.add(shield);
    const boca = new THREE.Mesh(geoRjBoca, matRjBoca);
    boca.position.set(px, ySW - 2, FRENTE_Z + 12.3);
    g.add(boca);

    const ativa = portasAtivas.has(i);
    const ledLink = new THREE.Mesh(geoLed, ativa ? matLedVerdeOn : matLedApagado);
    ledLink.position.set(px - 3.2, ySW + 8.5, FRENTE_Z + 12.2);
    g.add(ledLink);

    const ledAct = new THREE.Mesh(geoLed, ativa && i % 2 === 0 ? matLedAmbarOn : matLedApagado);
    ledAct.position.set(px + 3.2, ySW + 8.5, FRENTE_Z + 12.2);
    g.add(ledAct);

    ledsSwitch.push({ link: ledLink, act: ledAct, ativa, porta: i });
  }

  // ---------- Patch cords coloridos (Patch Panel -> Switch) ----------
  const plugueCor = (x, y, z, cor) => {
    const p = caixa(9, 7.5, 11, cor, x, y, z, { contorno: false, sombra: false });
    g.add(p);
  };
  const ligacoes = [
    [0, 0, 0x2a59c9, 34, -8],  // azul: PP 01 -> SW 1
    [1, 1, 0xf2c230, 42, -4],  // amarelo: PP 02 -> SW 2
    [2, 2, 0x3f9b5a, 48, 0],   // verde: PP 03 -> SW 3
    [4, 4, 0xe8862a, 44, 6],   // laranja: PP 05 -> SW 5
  ];
  for (const [ppIdx, swIdx, cor, arcoZ, desvioX] of ligacoes) {
    const x1 = portaPPX(ppIdx), x2 = portaSWX(swIdx);
    const p1 = V(x1, yPP - 3.5, FRENTE_Z + 14);
    const p2 = V(x2, ySW - 2, FRENTE_Z + 16);
    plugueCor(x1, yPP - 3.5, FRENTE_Z + 12, cor);
    plugueCor(x2, ySW - 2, FRENTE_Z + 14, cor);
    g.add(caboCurvo([
      p1,
      V(x1 + desvioX * 0.4, yPP - 8, FRENTE_Z + arcoZ),
      V((x1 + x2) / 2 + desvioX, (yPP + ySW) / 2 - 4, FRENTE_Z + arcoZ + 8),
      V(x2 + desvioX * 0.3, ySW - 2, FRENTE_Z + arcoZ - 4),
      p2,
    ], 2.5, cor, 26));
  }

  // Patch cord azul claro da porta 8 do switch descendo para trás do Mini PC (uplink do servidor)
  const sw8x = portaSWX(7);
  plugueCor(sw8x, ySW - 2, FRENTE_Z + 14, 0x4b8fe2);
  g.add(caboCurvo([
    V(sw8x, ySW - 2, FRENTE_Z + 16),
    V(sw8x + 12, ySW - 4, FRENTE_Z + 38),
    V(RW / 2 - 22, yU(3) + 6, FRENTE_Z + 34),
    V(RW / 2 - 26, yU(2) + 8, FRENTE_Z + 10),
    V(RW / 2 - 38, yU(2) + 6, FRENTE_Z - 42),
  ], 2.4, 0x4b8fe2, 30));

  // Patch cord cinza da porta 6 do switch saindo para a lateral direita (indo em direção ao fundo da mesa)
  const sw6x = portaSWX(5);
  plugueCor(sw6x, ySW - 2, FRENTE_Z + 14, 0x8f97a6);
  g.add(caboCurvo([
    V(sw6x, ySW - 2, FRENTE_Z + 16),
    V(sw6x + 6, ySW - 10, FRENTE_Z + 36),
    V(RW / 2 - 18, ySW - 26, FRENTE_Z + 30),
    V(RW / 2 - 14, yU(2) + 2, 10),
    V(RW / 2 + 12, 10, -50),
  ], 2.2, 0x8f97a6, 26));

  // ---------- U2-U3: Bandeja 10" + Mini PC Homelab (Tiny/NUC) + Mini unidade auxiliar ----------
  const yBandeja = BASE + U + 4; // logo acima do PDU
  g.add(caixa(RW - 14, 3.5, 162, 0x252932, 0, yBandeja, FRENTE_Z - 72));
  // Orelhas laterais da bandeja
  g.add(caixa(12, 30, 3, 0x252932, -RW / 2 + 8, yBandeja + 15, FRENTE_Z + 10, { contorno: false }));
  g.add(caixa(12, 30, 3, 0x252932, RW / 2 - 8, yBandeja + 15, FRENTE_Z + 10, { contorno: false }));

  // Mini PC / Servidor Homelab (estilo Tiny/NUC) à esquerda da bandeja
  const pcW = 166, pcH = 38, pcD = 152;
  const pcX = -32, pcY = yBandeja + 2 + pcH / 2, pcZ = FRENTE_Z - 68;
  g.add(arred(pcW, pcH, pcD, 3, 0x1b1d24, pcX, pcY, pcZ));
  const pcContorno = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(pcW - 1, pcH - 1, pcD - 1), 35), new THREE.LineBasicMaterial({ color: TINTA }));
  pcContorno.position.set(pcX, pcY, pcZ);
  g.add(pcContorno);

  const texMiniPC = textura((ctx, w, h) => {
    ctx.fillStyle = '#1b1d24';
    ctx.fillRect(0, 0, w, h);
    // Grade de ventilação na metade esquerda
    ctx.fillStyle = '#0e1015';
    for (let c = 0; c < 18; c++) {
      for (let r = 0; r < 5; r++) {
        ctx.fillRect(20 + c * 11, 18 + r * 14, 7, 9);
      }
    }
    // Friso vermelho discreto estilo ThinkCentre Tiny
    ctx.fillStyle = '#c8322b';
    ctx.fillRect(16, 12, 4, h - 24);
    // 2 portas USB 3.0 azuis
    ctx.fillStyle = '#0d0f14';
    ctx.fillRect(260, 28, 34, 16);
    ctx.fillRect(306, 28, 34, 16);
    ctx.fillStyle = '#2d76d9';
    ctx.fillRect(264, 31, 26, 5);
    ctx.fillRect(310, 31, 26, 5);
    // Entrada P2 fone/mic
    ctx.fillStyle = '#0d0f14';
    ctx.beginPath(); ctx.arc(364, 36, 7, 0, Math.PI * 2); ctx.fill();
    // Etiqueta sutil
    ctx.fillStyle = '#8b93a3';
    ctx.font = '600 13px "Geist Mono", monospace';
    ctx.fillText('HOMELAB · PROXMOX', 258, 76);
  }, 512, 96);
  const faceMiniPC = new THREE.Mesh(new THREE.PlaneGeometry(pcW - 4, pcH - 4), new THREE.MeshLambertMaterial({ map: texMiniPC }));
  faceMiniPC.position.set(pcX, pcY, pcZ + pcD / 2 + 0.3);
  g.add(faceMiniPC);

  // LED Power azul do Mini PC + LED de atividade de disco
  const ledPcPwr = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 1.6, 12), matLedAzulOn);
  ledPcPwr.rotation.x = Math.PI / 2;
  ledPcPwr.position.set(pcX + pcW / 2 - 14, pcY + 3, pcZ + pcD / 2 + 0.8);
  g.add(ledPcPwr);

  const ledPcDisk = new THREE.Mesh(geoLed, matLedAmbarOn);
  ledPcDisk.position.set(pcX + pcW / 2 - 14, pcY - 8, pcZ + pcD / 2 + 0.8);
  g.add(ledPcDisk);

  // Pequeno SBC / mini servidor secundário (tipo Raspberry Pi em case metálico) ao lado do Mini PC
  const piW = 54, piH = 22, piD = 88;
  const piX = 86, piY = yBandeja + 2 + piH / 2, piZ = FRENTE_Z - 42;
  g.add(arred(piW, piH, piD, 2.5, 0x3b4252, piX, piY, piZ));
  const ledPi = new THREE.Mesh(geoLed, matLedVerdeOn);
  ledPi.position.set(piX - 14, piY, piZ + piD / 2 + 0.5);
  g.add(ledPi);

  // ---------- U1: Régua de energia (PDU) 10" com chave vermelha iluminada ----------
  const yPDU = yU(1);
  g.add(caixa(RW - 4, U - 4, 48, 0x20232a, 0, yPDU, FRENTE_Z - 14));
  const texPDU = textura((ctx, w, h) => {
    ctx.fillStyle = '#20232a';
    ctx.fillRect(0, 0, w, h);
    // 4 tomadas padrão NBR 14136 (3 pinos)
    for (let i = 0; i < 4; i++) {
      const tx = 148 + i * 86;
      ctx.fillStyle = '#15171d';
      ctx.strokeStyle = '#3c4252';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(tx - 26, 20, 52, 56, 12);
      ctx.fill();
      ctx.stroke();
      // 3 furos
      ctx.fillStyle = '#07080a';
      ctx.beginPath(); ctx.arc(tx - 12, 48, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(tx + 12, 48, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(tx, 39, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#8b93a3';
    ctx.font = '600 12px "Geist Mono", monospace';
    ctx.fillText('PDU 10A', 22, 84);
  }, 512, 96);
  const facePDU = new THREE.Mesh(new THREE.PlaneGeometry(RW - 24, U - 6), new THREE.MeshLambertMaterial({ map: texPDU }));
  facePDU.position.set(0, yPDU, FRENTE_Z + 10.2);
  g.add(facePDU);

  // Chave gangorra vermelha iluminada da PDU
  g.add(caixa(22, 16, 4, 0x12141a, -92, yPDU + 2, FRENTE_Z + 11.4, { contorno: false, sombra: false }));
  const chaveVerm = malha(new THREE.BoxGeometry(17, 11, 5), 0xe03a2a, {
    contorno: false,
    sombra: false,
    emissivo: { cor: 0xff3b28, forca: 0.9 },
  });
  chaveVerm.position.set(-92, yPDU + 2, FRENTE_Z + 13.4);
  chaveVerm.rotation.x = -0.15;
  g.add(chaveVerm);

  return {
    objeto: g,
    leds: { ledsSwitch, ledSys, ledPcDisk, ledPi },
    mats: { matLedVerdeOn, matLedVerdeDim, matLedAmbarOn, matLedApagado },
  };
}

// ---------- monitor 22" com tela de configuração de comandos ----------
function montarMonitor() {
  const g = new THREE.Group();
  const W = 412, H = 240, D = 14;
  const COR = 0x1e2128;

  // Pedestal preto: base + coluna traseira levemente inclinada
  g.add(arred(186, 8, 122, 3, COR, 0, 4, 8));
  const coluna = caixa(34, 118, 16, 0x262a33, 0, 62, -18);
  coluna.rotation.x = 0.08;
  g.add(coluna);
  g.add(caixa(62, 54, 12, 0x262a33, 0, 164, -14, { contorno: false }));

  // Corpo do monitor
  const yTela = 228;
  g.add(arred(W, H, D, 4, COR, 0, yTela, 0));
  const bordaMon = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W - 2, H - 2, D - 2), 35), new THREE.LineBasicMaterial({ color: TINTA }));
  bordaMon.position.set(0, yTela, 0);
  g.add(bordaMon);

  // LED de status discreto no canto inferior direito do queixo
  const ledMon = new THREE.Mesh(new THREE.BoxGeometry(5, 2, 1), new THREE.MeshBasicMaterial({ color: 0x6fd16a }));
  ledMon.position.set(W / 2 - 22, yTela - H / 2 + 5, D / 2 + 0.4);
  g.add(ledMon);

  // Textura da tela de terminal de configuração de switch/rede
  const texCli = textura((ctx, w, h) => {
    ctx.fillStyle = '#0f131b';
    ctx.fillRect(0, 0, w, h);

    // Barra superior do terminal
    ctx.fillStyle = '#1b2230';
    ctx.fillRect(0, 0, w, 40);
    // Botões de janela discretos
    for (const [bx, cor] of [[24, '#e05a4e'], [46, '#f0b840'], [68, '#52c46c']]) {
      ctx.fillStyle = cor;
      ctx.beginPath(); ctx.arc(bx, 20, 6.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#c9d4e5';
    ctx.font = '600 18px "Geist Mono", monospace';
    ctx.fillText('SSH — bancada@sw-01.local (192.168.0.2)', 96, 26);
    ctx.fillStyle = '#58d67a';
    ctx.textAlign = 'right';
    ctx.fillText('● 1000M FULL', w - 22, 26);
    ctx.textAlign = 'left';

    const linhas = [
      [['bancada@sw-01# ', '#58d67a'], ['show vlan brief', '#f2f5fa']],
      [['VLAN  Nome          Status   Portas', '#f5c84b']],
      [['----  ------------  -------  ----------------------', '#505b70']],
      [['10    ', '#79b8ff'], ['ADM           ', '#e6ecf5'], ['active   ', '#58d67a'], ['Gi0/1, Gi0/2, Gi0/3', '#b8c4d9']],
      [['20    ', '#79b8ff'], ['VISITANTES    ', '#e6ecf5'], ['active   ', '#58d67a'], ['Gi0/4, Gi0/5', '#b8c4d9']],
      [['30    ', '#79b8ff'], ['SERVIDORES    ', '#e6ecf5'], ['active   ', '#58d67a'], ['Gi0/7, Gi0/8 (trunk)', '#b8c4d9']],
      [['', '#fff']],
      [['bancada@sw-01# ', '#58d67a'], ['configure terminal', '#f2f5fa']],
      [['sw-01(config)# ', '#79b8ff'], ['interface gi0/3', '#f2f5fa']],
      [['sw-01(config-if)# ', '#79b8ff'], ['switchport access vlan 10', '#f5c84b']],
      [['sw-01(config-if)# ', '#79b8ff'], ['end', '#f2f5fa']],
      [['', '#fff']],
      [['bancada@sw-01# ', '#58d67a'], ['ping 192.168.0.1 -c 3', '#f2f5fa']],
      [['64 bytes from 192.168.0.1: ttl=64 ', '#b8c4d9'], ['time=1.0 ms', '#58d67a']],
      [['64 bytes from 192.168.0.1: ttl=64 ', '#b8c4d9'], ['time=0.9 ms', '#58d67a']],
      [['3 packets transmitted, 3 received, ', '#b8c4d9'], ['0% loss', '#58d67a']],
      [['bancada@sw-01# ', '#58d67a']],
    ];

    ctx.font = '600 21px "Geist Mono", monospace';
    let y = 76;
    for (const partes of linhas) {
      let x = 28;
      for (const [txt, cor] of partes) {
        ctx.fillStyle = cor;
        ctx.fillText(txt, x, y);
        x += ctx.measureText(txt).width;
      }
      y += 28;
    }
    // Cursor bloco verde
    ctx.fillStyle = '#58d67a';
    ctx.fillRect(28 + ctx.measureText('bancada@sw-01# ').width + 2, y - 47, 13, 22);
  }, 1024, 576);

  const tela = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 20, H - 28),
    new THREE.MeshBasicMaterial({ map: texCli }),
  );
  tela.position.set(0, yTela + 3, D / 2 + 0.4);
  g.add(tela);

  return g;
}

// VS Code maximizado com um projeto de verdade: pastas, abas, código, minimapa e barra de estado.
function desenharVSCode(ctx, x, y, w, h) {
  const CORES = { k: '#569cd6', c: '#c586c0', t: '#4ec9b0', f: '#dcdcaa', v: '#9cdcfe', n: '#b5cea8', s: '#ce9178', m: '#6a9955', x: '#d4d4d4' };
  // cada linha: pares "cor:texto" separados por ¦
  const CODIGO = [
    "c:import ¦x:{ ¦v:MetodoPagamento¦x: } ¦c:from ¦s:'../dominio/MetodoPagamento'¦x:;",
    "c:import ¦x:{ ¦v:Pedido¦x: } ¦c:from ¦s:'../dominio/Pedido'¦x:;",
    '',
    'm:// não sabe se é Pix, cartão ou boleto',
    'c:export ¦k:class ¦t:Checkout ¦x:{',
    'k:  private ¦v:pagos¦x:: ¦t:Pedido¦x:[] = [];',
    '',
    'k:  constructor¦x:(¦k:private ¦v:meio¦x:: ¦t:MetodoPagamento¦x:) {}',
    '',
    'k:  async ¦f:finalizar¦x:(¦v:pedido¦x:: ¦t:Pedido¦x:): ¦t:Promise¦x:<¦t:string¦x:> {',
    'c:    if ¦x:(¦v:pedido¦x:.¦v:itens¦x:.¦v:length ¦x:=== ¦n:0¦x:) {',
    "c:      throw ¦k:new ¦t:Error¦x:(¦s:'Pedido vazio'¦x:);",
    'x:    }',
    'k:    const ¦v:total ¦x:= ¦v:pedido¦x:.¦f:total¦x:();',
    'k:    const ¦v:recibo ¦x:= ¦c:await ¦k:this¦x:.¦v:meio¦x:.¦f:pagar¦x:(¦v:total¦x:);',
    'k:    this¦x:.¦v:pagos¦x:.¦f:push¦x:(¦v:pedido¦x:);',
    'c:    return ¦v:recibo¦x:;',
    'x:  }',
    '',
    'k:  get ¦f:faturamento¦x:(): ¦t:number ¦x:{',
    'c:    return ¦k:this¦x:.¦v:pagos¦x:.¦f:reduce¦x:((¦v:s¦x:, ¦v:p¦x:) => ¦v:s ¦x:+ ¦v:p¦x:.¦f:total¦x:(), ¦n:0¦x:);',
    'x:  }',
    'x:}',
  ].map(l => (l ? l.split('¦').map(p => [p.slice(2), CORES[p[0]]]) : []));
  // [nível, nome, tipo]: 'a' pasta aberta, 'p' pasta fechada
  const ARVORE = [[0, 'src', 'a'], [1, 'dominio', 'a'], [2, 'MetodoPagamento.ts', 'ts'], [2, 'Pedido.ts', 'ts'], [2, 'Produto.ts', 'ts'], [1, 'pagamentos', 'a'], [2, 'PagamentoBoleto.ts', 'ts'], [2, 'PagamentoCartao.ts', 'ts'], [2, 'PagamentoPix.ts', 'ts'], [1, 'servicos', 'a'], [2, 'Checkout.ts', 'ts', true], [2, 'Notificador.ts', 'ts'], [1, 'main.ts', 'ts'], [0, 'testes', 'p'], [0, 'node_modules', 'p'], [0, '.gitignore', 'g'], [0, 'package.json', 'j'], [0, 'README.md', 'm'], [0, 'tsconfig.json', 'j']];
  const cx = (cor, a, b, c, d) => { ctx.fillStyle = cor; ctx.fillRect(a, b, c, d); };
  const tx = (t, a, b, tam, cor, peso = 500, mono) => { ctx.font = `${peso} ${tam}px ${mono ? '"Geist Mono", monospace' : 'Geist, sans-serif'}`; ctx.fillStyle = cor; ctx.fillText(t, a, b); return ctx.measureText(t).width; };
  const seta = (a, b, aberta) => { ctx.strokeStyle = '#c5c5c5'; ctx.lineWidth = 1.3; ctx.beginPath(); if (aberta) { ctx.moveTo(a - 3.5, b - 2); ctx.lineTo(a, b + 2); ctx.lineTo(a + 3.5, b - 2); } else { ctx.moveTo(a - 2, b - 3.5); ctx.lineTo(a + 2, b); ctx.lineTo(a - 2, b + 3.5); } ctx.stroke(); };
  const TIT = 24, PE = 20, ATIV = 38, LADO = 194, ABA = 28, base = y + h - PE;
  cx('#1e1e1e', x, y, w, h);
  // título e menus
  cx('#323233', x, y, w, TIT); let mx = x + 12; for (const m of ['Arquivo', 'Editar', 'Seleção', 'Ver', 'Acessar', 'Executar', 'Terminal', 'Ajuda']) mx += tx(m, mx, y + 16, 11, '#cccccc') + 12;
  ctx.textAlign = 'center'; tx('Checkout.ts - bancada-poo - Visual Studio Code', x + w * 0.66, y + 16, 11, '#cccccc'); ctx.textAlign = 'left';
  // barra de atividades: arquivos, busca, git, depurar, extensões
  cx('#333333', x, y + TIT, ATIV, h - TIT - PE); cx('#ffffff', x, y + TIT + 4, 2, 32); ctx.lineWidth = 1.7;
  const ic = i => [x + ATIV / 2, y + TIT + 20 + i * 38];
  { const [a, b] = ic(0); ctx.strokeStyle = '#fff'; ctx.strokeRect(a - 4, b - 9, 11, 14); ctx.strokeRect(a - 8, b - 5, 11, 14); }
  { const [a, b] = ic(1); ctx.strokeStyle = '#8a8a8a'; ctx.beginPath(); ctx.arc(a + 2, b - 2, 6, 0, 7); ctx.moveTo(a - 2, b + 3); ctx.lineTo(a - 8, b + 9); ctx.stroke(); }
  { const [a, b] = ic(2); ctx.beginPath(); ctx.arc(a - 5, b - 7, 2.5, 0, 7); ctx.moveTo(a - 2.5, b + 7); ctx.arc(a - 5, b + 7, 2.5, 0, 7); ctx.moveTo(a + 8, b - 4); ctx.arc(a + 5.5, b - 4, 2.5, 0, 7); ctx.moveTo(a - 5, b - 4); ctx.lineTo(a - 5, b + 4); ctx.moveTo(a + 5, b - 1); ctx.quadraticCurveTo(a + 4, b + 3, a - 4, b + 4); ctx.stroke(); ctx.fillStyle = '#007acc'; ctx.beginPath(); ctx.arc(a + 9, b + 8, 6, 0, 7); ctx.fill(); ctx.textAlign = 'center'; tx('3', a + 9, b + 11.5, 9, '#fff', 700); ctx.textAlign = 'left'; }
  { const [a, b] = ic(3); ctx.beginPath(); ctx.moveTo(a - 5, b - 8); ctx.lineTo(a + 8, b); ctx.lineTo(a - 5, b + 8); ctx.closePath(); ctx.stroke(); }
  { const [a, b] = ic(4); for (const [p, q] of [[-8, -7], [-8, 1], [0, 1], [3, -10]]) ctx.strokeRect(a + p, b + q, 7, 7); }
  // explorador
  const lx = x + ATIV; cx('#252526', lx, y + TIT, LADO, h - TIT - PE);
  tx('Explorador', lx + 14, y + TIT + 18, 11, '#bbbbbb'); cx('#2f2f30', lx, y + TIT + 27, LADO, 19); seta(lx + 10, y + TIT + 37, true); tx('bancada-poo', lx + 19, y + TIT + 41, 11.5, '#e0e0e0', 700);
  const linhaA = 19.2;
  ARVORE.forEach(([n, nome, tipo, sel], i) => {
    const yy = y + TIT + 47 + i * linhaA, a = lx + 14 + n * 13, pasta = tipo === 'a' || tipo === 'p';
    if (sel) cx('#37373d', lx, yy, LADO, linhaA);
    for (let k = 1; k <= n; k++) cx('#404040', lx + 14 + (k - 1) * 13, yy, 1, linhaA);
    if (pasta) { seta(a, yy + 10, tipo === 'a'); ctx.fillStyle = tipo === 'a' ? '#dcb67a' : '#a98d5d'; ctx.beginPath(); ctx.roundRect(a + 8, yy + 4, 6, 4, 1); ctx.roundRect(a + 8, yy + 6, 13, 9, 1.5); ctx.fill(); }
    else tx({ ts: 'TS', j: '{ }', m: 'M', g: 'git' }[tipo], a + 7, yy + 13.5, 9.5, { ts: '#3f9be8', j: '#e8c04c', m: '#519aba', g: '#e06b3c' }[tipo], 800);
    tx(nome, a + 26, yy + 14, 12, sel ? '#fff' : nome === 'node_modules' ? '#8c8c8c' : nome === 'PagamentoPix.ts' ? '#e2c08d' : '#cccccc');
    if (nome === 'PagamentoPix.ts') tx('M', lx + LADO - 16, yy + 14, 11, '#e2c08d', 600);
  });
  // abas e caminho do arquivo
  const ex = lx + LADO, ew = w - ATIV - LADO; cx('#252526', ex, y + TIT, ew, ABA); let ax = ex;
  [['Checkout.ts', true], ['MetodoPagamento.ts'], ['PagamentoPix.ts'], ['Pedido.ts']].forEach(([nome, on]) => { ctx.font = '500 12px Geist, sans-serif'; const lw = ctx.measureText(nome).width + 54; cx(on ? '#1e1e1e' : '#2d2d2d', ax, y + TIT, lw - 1, ABA); if (on) cx('#007acc', ax, y + TIT, lw - 1, 2); tx('TS', ax + 10, y + TIT + 18, 9.5, '#3f9be8', 800); tx(nome, ax + 27, y + TIT + 18.5, 12, on ? '#fff' : '#969696'); tx('×', ax + lw - 18, y + TIT + 19, 14, on ? '#ccc' : '#6a6a6a'); ax += lw; });
  tx('src  ›  servicos  ›  Checkout.ts  ›  Checkout  ›  finalizar', ex + 16, y + TIT + ABA + 14, 11, '#a0a0a0');
  // código, linha atual e minimapa
  const topo = y + TIT + ABA + 21, passo = (base - topo - 4) / CODIGO.length, mapa = x + w - 72;
  CODIGO.forEach((partes, i) => {
    const yy = topo + passo * (i + 0.74), atual = i === 14;
    if (atual) { cx('#2a2d2e', ex, yy - passo * 0.74, mapa - ex, passo); }
    ctx.textAlign = 'right'; tx(String(i + 1), ex + 34, yy, 11.5, atual ? '#c6c6c6' : '#858585', 500, true); ctx.textAlign = 'left';
    let px = ex + 48, pm = mapa + 6; for (const [t, cor] of partes) { px += tx(t, px, yy, 13, cor, 500, true); const vazio = t.length - t.trimStart().length; ctx.globalAlpha = 0.6; cx(cor, pm + vazio * 1.1, topo + i * 4.4, t.trim().length * 1.1, 2); ctx.globalAlpha = 1; pm += t.length * 1.1; }
    if (atual) cx('#aeafad', px + 1, yy - 11, 1.6, 14);
  });
  cx('rgba(121,121,121,.16)', mapa, topo - 2, 72, CODIGO.length * 4.4 + 6);
  // barra de estado
  cx('#007acc', x, base, w, PE); tx('main*    0 erros    0 avisos', x + 12, base + 14, 11, '#fff', 600); ctx.textAlign = 'right'; tx('Ln 15, Col 52    Espaços: 2    UTF-8    LF    TypeScript    Prettier', x + w - 12, base + 14, 11, '#fff', 600); ctx.textAlign = 'left';
}

// Terminal do Linux Mint com o neofetch, na frente do editor
function desenharNeofetch(ctx, x, y, w, h) {
  const mono = (t, a, b, tam, cor, peso = 600) => { ctx.font = `${peso} ${tam}px "Geist Mono", monospace`; ctx.fillStyle = cor; ctx.fillText(t, a, b); return ctx.measureText(t).width; };
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(x + 5, y + 8, w, h, 8); ctx.fill();
  ctx.fillStyle = '#14181d'; ctx.strokeStyle = '#4a525e'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2a3038'; ctx.beginPath(); ctx.roundRect(x, y, w, 24, [8, 8, 0, 0]); ctx.fill();
  ctx.textAlign = 'center'; ctx.font = '600 12px Geist, sans-serif'; ctx.fillStyle = '#dce3ec'; ctx.fillText('aluno@thinkpad-t490: ~', x + w / 2, y + 16.5); ctx.textAlign = 'left';
  ['#f0b840', '#69b578', '#e05a4e'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + w - 48 + i * 16, y + 12, 4.6, 0, 7); ctx.fill(); });
  let px = x + 14; for (const [t, c] of [['aluno@thinkpad-t490', '#69b578'], [':', '#aeb7c2'], ['~', '#6ea8e5'], ['$ ', '#aeb7c2'], ['neofetch', '#eef2f6']]) px += mono(t, px, y + 44, 12.5, c);
  ['  MMMMMMMMMMMMM  ', ' MM:::::::::::MM ', ' MM::MM:::::::MM ', ' MM::MM::M:M::MM ', ' MM::MM::M:M::MM ', ' MM::MM:::::::MM ', ' MM::MMMMMMMM:MM ', '  MMMMMMMMMMMMM  '].forEach((l, i) => mono(l, x + 8, y + 70 + i * 16, 11.5, '#69b578', 700));
  [['aluno@thinkpad-t490', ''], ['OS: ', 'Linux Mint 22'], ['Host: ', 'ThinkPad T490'], ['Kernel: ', '6.8.0-generic'], ['DE: ', 'Cinnamon 6.2'], ['Shell: ', 'bash 5.2'], ['CPU: ', 'Intel i5-8265U'], ['Memória: ', '5.1 / 16 GB']].forEach(([k, v], i) => { const a = x + 146, b = y + 70 + i * 16; mono(v, a + mono(k, a, b, 12, '#69b578', 700), b, 12, '#eef2f6', 500); });
  ['#2b313a', '#d9655b', '#69b578', '#e5c06b', '#5d9cec', '#a682e8', '#56c2c2', '#dfe5ec'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(x + 146 + i * 17, y + 194, 17, 11); });
  const p = mono('aluno@thinkpad-t490', x + 14, y + 226, 12.5, '#69b578'); mono(':~$', x + 14 + p, y + 226, 12.5, '#aeb7c2'); ctx.fillStyle = '#dce3ec'; ctx.fillRect(x + 14 + p + 32, y + 215, 7, 14);
}

// ---------- ThinkPad T490 aberto com Linux Mint (Cinnamon) ----------
function montarThinkPadT490() {
  const g = new THREE.Group();
  const W = 329, D = 227, H = 18;
  const PRETO_TP = 0x1e2026;
  const GRAFITE = 0x4b505c;

  // Base preta fosca reta clássica dos ThinkPad série T
  g.add(arred(W, H, D, 2.2, PRETO_TP, 0, H / 2, 0));
  const bordaBase = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W - 1, H - 1, D - 1), 35), new THREE.LineBasicMaterial({ color: TINTA }));
  bordaBase.position.set(0, H / 2, 0);
  g.add(bordaBase);

  // Portas laterais (direita: RJ45 + USB-A + trava; esquerda: USB-C + Thunderbolt + USB-A + HDMI)
  for (const [z, larg, alt] of [[-55, 16, 10], [-22, 14, 6], [10, 6, 6]]) {
    g.add(caixa(2, alt, larg, 0x0b0c10, W / 2 - 0.5, H / 2, z, { contorno: false, sombra: false }));
  }
  for (const [z, larg, alt] of [[-72, 10, 4], [-50, 10, 4], [-24, 14, 6], [2, 15, 6]]) {
    g.add(caixa(2, alt, larg, 0x0b0c10, -W / 2 + 0.5, H / 2, z, { contorno: false, sombra: false }));
  }

  // Deck do teclado + apoio de pulso com logo "ThinkPad" diagonal no canto inferior direito
  const texDeck = textura((ctx, w, h) => {
    ctx.fillStyle = '#1e2026';
    ctx.fillRect(0, 0, w, h);

    // Grade fina de alto-falantes acima do teclado (característica do T490!)
    ctx.fillStyle = '#121418';
    ctx.beginPath();
    ctx.roundRect(70, 16, w - 190, 26, 4);
    ctx.fill();
    ctx.fillStyle = '#2c303a';
    for (let x = 82; x < w - 130; x += 9) {
      for (let y = 22; y < 38; y += 7) {
        ctx.fillRect(x, y, 4, 3);
      }
    }

    // Rebaixo do teclado
    ctx.fillStyle = '#13151a';
    ctx.beginPath();
    ctx.roundRect(42, 56, w - 84, 248, 8);
    ctx.fill();

    // 6 fileiras de teclas ilha ThinkPad
    const drawKey = (x, y, kw, kh, label = '') => {
      ctx.fillStyle = '#252830';
      ctx.beginPath();
      ctx.roundRect(x, y, kw, kh, 4);
      ctx.fill();
      ctx.strokeStyle = '#111318';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      if (label) {
        ctx.fillStyle = 'rgba(235, 238, 244, 0.72)';
        ctx.font = '600 11px Geist, sans-serif';
        ctx.fillText(label, x + 6, y + 15);
      }
    };

    const ky0 = 64;
    // Linha Esc + F1..F12 + Del
    drawKey(52, ky0, 44, 24, 'Esc');
    for (let i = 0; i < 12; i++) {
      const gap = Math.floor(i / 4) * 10;
      drawKey(106 + i * 54 + gap, ky0, 46, 24, 'F' + (i + 1));
    }
    drawKey(782, ky0, 56, 24, 'Home');
    drawKey(844, ky0, 56, 24, 'End');
    drawKey(906, ky0, 62, 24, 'Del');

    // Linha números
    const nums = ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];
    nums.forEach((k, i) => drawKey(52 + i * 62, ky0 + 34, 54, 36, k));
    drawKey(858, ky0 + 34, 110, 36, 'Bksp');

    // Linha QWERTY
    drawKey(52, ky0 + 76, 82, 36, 'Tab');
    'QWERTYUIOP[]'.split('').forEach((k, i) => drawKey(142 + i * 62, ky0 + 76, 54, 36, k));
    drawKey(886, ky0 + 76, 82, 36, '\\');

    // Linha ASDFGHJKL (onde fica o TrackPoint entre G e H!)
    drawKey(52, ky0 + 118, 96, 36, 'Caps');
    'ASDFGHJKL;\''.split('').forEach((k, i) => drawKey(156 + i * 62, ky0 + 118, 54, 36, k));
    drawKey(838, ky0 + 118, 130, 36, 'Enter');

    // Linha ZXCVBNM
    drawKey(52, ky0 + 160, 126, 36, 'Shift');
    'ZXCVBNM,./'.split('').forEach((k, i) => drawKey(186 + i * 62, ky0 + 160, 54, 36, k));
    drawKey(806, ky0 + 160, 162, 36, 'Shift');

    // Linha inferior + barra de espaço + setas em T invertido
    drawKey(52, ky0 + 202, 58, 34, 'Fn');
    drawKey(116, ky0 + 202, 58, 34, 'Ctrl');
    drawKey(180, ky0 + 202, 54, 34, 'Super');
    drawKey(240, ky0 + 202, 58, 34, 'Alt');
    drawKey(304, ky0 + 202, 300, 34, '');
    drawKey(610, ky0 + 202, 58, 34, 'Alt');
    drawKey(674, ky0 + 202, 58, 34, 'Ctrl');
    // Setas
    drawKey(792, ky0 + 196, 52, 20, '');
    drawKey(850, ky0 + 196, 52, 20, '▲');
    drawKey(908, ky0 + 196, 52, 20, '');
    drawKey(792, ky0 + 219, 52, 18, '◀');
    drawKey(850, ky0 + 219, 52, 18, '▼');
    drawKey(908, ky0 + 219, 52, 18, '▶');

    // Touchpad (abaixo dos 3 botões do TrackPoint)
    ctx.fillStyle = '#252831';
    ctx.strokeStyle = '#121419';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(354, 352, 300, 152, 8);
    ctx.fill();
    ctx.stroke();

    // Leitor de impressões digitais à direita do touchpad
    ctx.fillStyle = '#15171c';
    ctx.strokeStyle = '#363b47';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(770, 358, 42, 42, 6);
    ctx.fill();
    ctx.stroke();

    // Logo ThinkPad inclinado no apoio de pulso direito com pontinho vermelho no "i"
    ctx.save();
    ctx.translate(888, 466);
    ctx.rotate(-0.52);
    ctx.fillStyle = '#d4d8e0';
    ctx.font = '700 28px Geist, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ThınkPad', 0, 0);
    // pontinho vermelho do "i"
    ctx.fillStyle = '#e02424';
    ctx.beginPath();
    ctx.arc(-26, -22, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }, 1024, 540);

  const deck = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 8, D - 8),
    new THREE.MeshLambertMaterial({ map: texDeck }),
  );
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(0, H + 0.12, 0);
  deck.receiveShadow = true;
  g.add(deck);

  // Botão Power redondo no canto superior direito do deck com LED branco-esverdeado aceso
  g.add(cil(5.5, 5.5, 1.4, 0x292d36, W / 2 - 24, H + 0.7, -D / 2 + 13, 16, { contorno: false, sombra: false }));
  const ledPowerTp = new THREE.Mesh(
    new THREE.CylinderGeometry(1.8, 1.8, 1.6, 12),
    new THREE.MeshBasicMaterial({ color: 0xbef5c8 }),
  );
  ledPowerTp.position.set(W / 2 - 24, H + 0.9, -D / 2 + 13);
  g.add(ledPowerTp);

  // TrackPoint vermelho característico no meio do teclado (entre G, H e B)
  // Na textura (1024x540), G (404..458) e H (466..520) -> encontro em x=462, y=221
  const tpX = (462 / 1024 - 0.5) * (W - 8);
  const tpZ = (221 / 540 - 0.5) * (D - 8);
  const trackPoint = malha(new THREE.CylinderGeometry(3.5, 3.8, 3.0, 16), 0xd92020, {
    contorno: false,
    sombra: false,
    emissivo: { cor: 0x550808, forca: 0.3 },
  });
  trackPoint.position.set(tpX, H + 1.5, tpZ);
  g.add(trackPoint);

  // 3 botões físicos do TrackPoint logo acima do touchpad (com a faixa vermelha no botão do meio!)
  const yBotoes = H + 1.1;
  const zBotoes = (328 / 540 - 0.5) * (D - 8);
  const xCentroTp = (504 / 1024 - 0.5) * (W - 8);
  g.add(caixa(34, 1.8, 11, 0x2a2e38, xCentroTp - 30, yBotoes, zBotoes, { contorno: true, sombra: false }));
  g.add(caixa(22, 1.8, 11, 0x2a2e38, xCentroTp, yBotoes, zBotoes, { contorno: true, sombra: false }));
  g.add(caixa(34, 1.8, 11, 0x2a2e38, xCentroTp + 30, yBotoes, zBotoes, { contorno: true, sombra: false }));
  // Faixa vermelha característica do botão central do TrackPoint
  g.add(caixa(14, 0.6, 2.2, 0xd92020, xCentroTp, yBotoes + 1.0, zBotoes - 2.2, { contorno: false, sombra: false }));

  // Duas dobradiças metálicas grafite largas na traseira
  for (const hx of [-106, 106]) {
    const dob = cil(4.5, 4.5, 24, GRAFITE, hx, H, -D / 2 + 4, 12);
    dob.rotation.z = Math.PI / 2;
    g.add(dob);
  }

  // ---------- Tampa e tela 14" rodando Linux Mint (Cinnamon) ----------
  const pivo = new THREE.Group();
  pivo.position.set(0, H, -D / 2 + 4);
  pivo.rotation.x = -1.86; // ~106.5° aberto

  const espTampa = 6.5;
  const tampa = arred(W, espTampa, D, 2, PRETO_TP, 0, espTampa / 2, D / 2);
  pivo.add(tampa);
  const bordaTampa = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W - 1, espTampa - 1, D - 1), 35), new THREE.LineBasicMaterial({ color: TINTA }));
  bordaTampa.position.set(0, espTampa / 2, D / 2);
  pivo.add(bordaTampa);

  // Logo "ThinkPad" na tampa externa (atrás, visível ao girar a câmera!) com pontinho vermelho aceso
  const texTampa = textura((ctx, w, h) => {
    ctx.fillStyle = '#1e2026';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w - 92, h - 68);
    ctx.rotate(-0.52);
    ctx.fillStyle = '#cfd4dc';
    ctx.font = '700 32px Geist, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ThınkPad', 0, 0);
    ctx.fillStyle = '#ff2828';
    ctx.beginPath(); ctx.arc(-30, -25, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }, 512, 350);
  const faceExt = new THREE.Mesh(new THREE.PlaneGeometry(W - 8, D - 8), new THREE.MeshLambertMaterial({ map: texTampa }));
  faceExt.rotation.x = -Math.PI / 2;
  faceExt.position.set(0, espTampa + 0.15, D / 2);
  pivo.add(faceExt);
  // LED vermelho aceso sobre o ponto do "i" na tampa externa (parte superior da tampa aberta)
  const ledTampa = new THREE.Mesh(new THREE.SphereGeometry(1.7, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2828 }));
  ledTampa.position.set(((512 - 92 - 38) / 512 - 0.5) * (W - 8), espTampa + 0.7, D / 2 + ((350 - 68 - 6) / 350 - 0.5) * (D - 8));
  pivo.add(ledTampa);

  // Moldura interna da tela (bezel preto + webcam ThinkShutter + legenda T490)
  const texMint = textura(ctx => {
    // desenhada em 1024 x 576 e gravada no dobro, para a letra pequena ficar nítida de perto
    const w = 1024, h = 576; ctx.scale(2, 2);
    // Bezel fino externo
    ctx.fillStyle = '#14161b';
    ctx.fillRect(0, 0, w, h);
    // Webcam + ThinkShutter no topo
    ctx.fillStyle = '#2a2f3a';
    ctx.beginPath(); ctx.arc(w / 2, 13, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c8322b';
    ctx.fillRect(w / 2 + 12, 11, 8, 4);
    // Marca discreta T490 no queixo inferior direito
    ctx.fillStyle = '#9aa0ad';
    ctx.font = '600 15px Geist, sans-serif';
    ctx.fillText('Lenovo', 30, h - 12);
    ctx.textAlign = 'right';
    ctx.fillText('T490', w - 30, h - 12);
    ctx.textAlign = 'left';

    // Área útil da tela Linux Mint 22 (Cinnamon)
    const sx = 24, sy = 26, sw = w - 48, sh = h - 60;
    const barH = 34;
    const barY = sy + sh - barH;
    const dh = sh - barH;
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx, sy, sw, sh);
    ctx.clip();

    // Wallpaper padrão clássico do Linux Mint: cinza-grafite/ardósia escuro com ondas suaves
    const gr = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
    gr.addColorStop(0, '#1e2329');
    gr.addColorStop(0.5, '#2b3139');
    gr.addColorStop(1, '#181c21');
    ctx.fillStyle = gr;
    ctx.fillRect(sx, sy, sw, sh);

    // Formas geométricas e ondas suaves escuras (sem verde neon espalhado)
    ctx.fillStyle = 'rgba(58, 66, 77, 0.24)';
    ctx.beginPath();
    ctx.moveTo(sx, sy + dh * 0.62);
    ctx.bezierCurveTo(sx + sw * 0.28, sy + dh * 0.34, sx + sw * 0.66, sy + dh * 0.78, sx + sw, sy + dh * 0.42);
    ctx.lineTo(sx + sw, sy + dh);
    ctx.lineTo(sx, sy + dh);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(18, 22, 27, 0.42)';
    ctx.beginPath();
    ctx.moveTo(sx, sy + dh * 0.18);
    ctx.bezierCurveTo(sx + sw * 0.34, sy + dh * 0.04, sx + sw * 0.64, sy + dh * 0.36, sx + sw, sy + dh * 0.14);
    ctx.lineTo(sx + sw, sy);
    ctx.lineTo(sx, sy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.beginPath();
    ctx.moveTo(sx + sw * 0.56, sy);
    ctx.lineTo(sx + sw, sy);
    ctx.lineTo(sx + sw, sy + dh * 0.68);
    ctx.lineTo(sx + sw * 0.26, sy + dh);
    ctx.closePath();
    ctx.fill();

    // Emblema minimalista do Linux Mint centralizado no papel de parede
    const lx = sx + sw * 0.5, ly = sy + dh * 0.48;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
    ctx.beginPath();
    ctx.arc(lx, ly, 76, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(224, 230, 238, 0.22)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(lx, ly, 76, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(105, 181, 120, 0.38)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(lx - 38, ly - 34, 76, 68, [6, 30, 30, 30]);
    ctx.stroke();
    ctx.fillStyle = 'rgba(232, 238, 245, 0.28)';
    ctx.font = '700 44px Geist, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('lm', lx, ly + 2);
    ctx.fillStyle = 'rgba(105, 181, 120, 0.58)';
    ctx.fillRect(lx - 21, ly - 17, 5, 32);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // Desktop recém-instalado: 2 ícones discretos no canto superior esquerdo (Computador e Pasta pessoal)
    const ix = sx + 54;
    // Ícone 1: Computador
    ctx.fillStyle = '#333a44';
    ctx.strokeStyle = '#aeb7c4';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(ix - 20, sy + 22, 40, 28, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1b2026';
    ctx.fillRect(ix - 15, sy + 27, 30, 18);
    ctx.fillStyle = '#aeb7c4';
    ctx.fillRect(ix - 4, sy + 50, 8, 5);
    ctx.fillRect(ix - 12, sy + 55, 24, 3);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '500 12px Geist, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Computador', ix, sy + 74);

    // Ícone 2: Pasta pessoal
    ctx.fillStyle = '#5b9b6a';
    ctx.beginPath(); ctx.roundRect(ix - 20, sy + 96, 18, 8, [3, 3, 0, 0]); ctx.fill();
    ctx.fillStyle = '#69b578';
    ctx.beginPath(); ctx.roundRect(ix - 20, sy + 101, 40, 27, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.fillRect(ix - 18, sy + 104, 36, 3);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('Pasta pessoal', ix, sy + 144);
    ctx.textAlign = 'left';

    desenharVSCode(ctx, sx, sy, sw, dh);
    desenharNeofetch(ctx, sx + sw - 372, sy + dh - 274, 330, 240);

    // Barra inferior Cinnamon escura (#1f2328) bem fina e limpa
    ctx.fillStyle = '#1f2328';
    ctx.fillRect(sx, barY, sw, barH);
    ctx.fillStyle = '#2d333b';
    ctx.fillRect(sx, barY, sw, 1);

    // Ícone redondo do Menu Mint no canto esquerdo
    ctx.fillStyle = '#2c333b';
    ctx.beginPath(); ctx.arc(sx + 22, barY + barH / 2, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#cfd6de';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#69b578';
    ctx.font = '700 11px Geist, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('lm', sx + 22, barY + barH / 2 + 0.5);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // Ícone do VS Code aberto, com o indicador embaixo
    ctx.fillStyle = '#2489ca';
    ctx.beginPath(); ctx.roundRect(sx + 48, barY + 5, 28, 22, 4); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(sx + 59, barY + 11); ctx.lineTo(sx + 54, barY + 16); ctx.lineTo(sx + 59, barY + 21); ctx.moveTo(sx + 66, barY + 11); ctx.lineTo(sx + 71, barY + 16); ctx.lineTo(sx + 66, barY + 21); ctx.stroke();
    ctx.fillStyle = '#69b578';
    ctx.fillRect(sx + 52, barY + barH - 2, 20, 2);

    // terminal aberto
    ctx.fillStyle = '#2a3038'; ctx.beginPath(); ctx.roundRect(sx + 84, barY + 5, 28, 22, 4); ctx.fill();
    ctx.fillStyle = '#dce3ec'; ctx.font = '700 11px "Geist Mono", monospace'; ctx.fillText('>_', sx + 90, barY + 20);
    ctx.fillStyle = '#69b578'; ctx.fillRect(sx + 88, barY + barH - 2, 20, 2);

    // Canto direito: ícones discretos de rede, som e relógio
    // Rede (3 barrinhas)
    ctx.fillStyle = '#aeb7c2';
    ctx.fillRect(sx + sw - 116, barY + 20, 3, 5);
    ctx.fillRect(sx + sw - 111, barY + 16, 3, 9);
    ctx.fillRect(sx + sw - 106, barY + 12, 3, 13);
    // Som (alto-falante + onda)
    ctx.beginPath();
    ctx.moveTo(sx + sw - 92, barY + 15);
    ctx.lineTo(sx + sw - 87, barY + 15);
    ctx.lineTo(sx + sw - 82, barY + 11);
    ctx.lineTo(sx + sw - 82, barY + 24);
    ctx.lineTo(sx + sw - 87, barY + 20);
    ctx.lineTo(sx + sw - 92, barY + 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#aeb7c2';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(sx + sw - 81, barY + 17.5, 4.5, -0.7, 0.7);
    ctx.stroke();
    // Relógio
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 14px "Geist Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('14:32', sx + sw - 16, barY + 22);
    ctx.restore();
  }, 2048, 1152);

  const tela = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 8, D - 10),
    new THREE.MeshBasicMaterial({ map: texMint }),
  );
  tela.rotation.x = Math.PI / 2;
  tela.position.set(0, -0.15, D / 2 + 1);
  pivo.add(tela);

  g.add(pivo);
  return g;
}

// ---------- pedaço de cabo de rede desencapado + conectores RJ45 soltos ----------
function montarKitCrimpagem() {
  const g = new THREE.Group();

  // Cabo Cat6 azul em curva natural sobre a manta
  const curvaCabo = [
    V(-86, 3.2, 22),
    V(-44, 3.2, 10),
    V(-6, 3.2, 0),
    V(22, 3.2, -2),
  ];
  g.add(caboCurvo(curvaCabo, 3.1, 0x2b6bd4, 24));

  // 8 fios coloridos T568A saindo da ponta desencapada (em x = +22) em pequeno leque
  FIOS_T568A.forEach(([cor, listra], i) => {
    const dz = (i - 3.5) * 1.9;
    const dy = (i % 2 === 0 ? 0.6 : -0.4);
    const pts = [
      V(21, 3.2, -2 + (i - 3.5) * 0.45),
      V(34, 3.4 + dy, -2 + dz * 0.6),
      V(48, 2.8 + dy * 0.5, -2 + dz),
    ];
    g.add(caboCurvo(pts, 0.58, listra || cor, 10, false));
  });

  // 3 conectores RJ45 transparentes soltos perto da ponta do cabo
  const geoCorpo = new THREE.BoxGeometry(20, 8, 11.6);
  const matCorpo = new THREE.MeshLambertMaterial({ color: 0xe6f2f8, transparent: true, opacity: 0.36, depthWrite: false });
  const geoBorda = new THREE.EdgesGeometry(geoCorpo);
  const matBorda = new THREE.LineBasicMaterial({ color: 0x526575 });
  const geoPino = new THREE.BoxGeometry(3.2, 2.2, 0.45);
  const matOuro = new THREE.MeshLambertMaterial({ color: 0xd9b24a });
  const geoTrava = new THREE.BoxGeometry(10, 1.2, 4);

  const criarRJ45 = (x, z, rotY) => {
    const rj = new THREE.Group();
    rj.add(new THREE.Mesh(geoCorpo, matCorpo));
    rj.add(new THREE.LineSegments(geoBorda, matBorda));
    const trava = new THREE.Mesh(geoTrava, matCorpo);
    trava.position.set(-2, 4.6, 0);
    trava.rotation.z = -0.14;
    rj.add(trava);
    for (let i = 0; i < 8; i++) {
      const pino = new THREE.Mesh(geoPino, matOuro);
      pino.position.set(6.5, -2.6, (i - 3.5) * 1.05);
      rj.add(pino);
    }
    rj.position.set(x, 4.2, z);
    rj.rotation.y = rotY;
    return rj;
  };

  g.add(criarRJ45(74, -8, 0.35));
  g.add(criarRJ45(96, 8, -0.45));
  g.add(criarRJ45(64, 16, 1.15));

  return g;
}

// ---------- acessórios da bancada: chave Phillips, potinho de parafusos, pendrive, caneca ----------
function montarChavePhillips() {
  const g = new THREE.Group();
  // Cabo ergonômico azul com detalhes amarelos (eixo X)
  const cabo = cil(8.5, 7.5, 76, 0x2a59c9, -46, 0, 0, 14);
  cabo.rotation.z = Math.PI / 2;
  g.add(cabo);
  const anelAm = cil(9.0, 9.0, 16, 0xf2c230, -14, 0, 0, 14, { contorno: false });
  anelAm.rotation.z = Math.PI / 2;
  g.add(anelAm);
  const tampaCabo = cil(6.8, 8.2, 10, 0xf2c230, -86, 0, 0, 14, { contorno: false });
  tampaCabo.rotation.z = Math.PI / 2;
  g.add(tampaCabo);
  // Haste metálica cromada
  const haste = cil(2.2, 2.2, 86, 0xc9ced6, 36, 0, 0, 10);
  haste.rotation.z = Math.PI / 2;
  g.add(haste);
  // Ponta Phillips escurecida
  const ponta = cil(0.5, 2.2, 12, 0x3b404c, 85, 0, 0, 6, { contorno: false });
  ponta.rotation.z = Math.PI / 2;
  g.add(ponta);
  return g;
}

function montarPotinhoParafusos() {
  const g = new THREE.Group();
  // Bandeja magnética redonda de aço inox com borda baixa
  g.add(cil(31, 29, 4, 0xbec4ce, 0, 2, 0, 24));
  const aro = malha(new THREE.TorusGeometry(29.5, 2.6, 8, 24), 0xc9ced6, { contorno: false });
  aro.rotation.x = Math.PI / 2;
  aro.position.y = 5.2;
  g.add(aro);
  // Fundo interno sutilmente mais escuro
  const fundo = new THREE.Mesh(new THREE.CircleGeometry(27.5, 24), new THREE.MeshLambertMaterial({ color: 0xa4acb8 }));
  fundo.rotation.x = -Math.PI / 2;
  fundo.position.y = 4.15;
  g.add(fundo);

  // Parafusos deitados: rosca com sulcos, cabeça larga e a fenda Phillips
  const prata = new THREE.MeshLambertMaterial({ color: 0xe3e6ec }), rosca = new THREE.MeshLambertMaterial({ color: 0x8b93a1 }), preto = new THREE.MeshLambertMaterial({ color: 0x2b2f38 });
  const gCabo = new THREE.CylinderGeometry(1.5, 1.2, 9, 10), gSulco = new THREE.TorusGeometry(1.6, 0.35, 5, 10), gCabeca = new THREE.CylinderGeometry(3.7, 3.1, 2.4, 16), gFenda = new THREE.BoxGeometry(4.4, 0.5, 1);
  [[-13, -9, 0.6, 0], [-3, 11, 2.2, 1], [11, -12, 3.9, 0], [15, 6, 5.2, 0], [0, -3, 1.4, 1], [-16, 6, 4.6, 0], [5, 17, 0.1, 0]].forEach(([x, z, giro, esc]) => {
    const p = new THREE.Group(), corpo = new THREE.Mesh(gCabo, esc ? preto : rosca), cabeca = new THREE.Mesh(gCabeca, esc ? preto : prata); corpo.position.y = -5.4; p.add(corpo, cabeca);
    for (let i = 0; i < 4; i++) { const a = new THREE.Mesh(gSulco, esc ? preto : prata); a.rotation.x = Math.PI / 2; a.position.y = -3 - i * 1.9; p.add(a); }
    for (const a of [0, Math.PI / 2]) { const f = new THREE.Mesh(gFenda, esc ? prata : preto); f.rotation.y = a; f.position.y = 1.1; p.add(f); }
    p.rotation.set(0.95, giro, 0, 'YXZ'); p.position.set(x, 8, z); p.scale.setScalar(1.15); g.add(p);
  });
  return g;
}

function montarPendrive() {
  const g = new THREE.Group();
  g.add(arred(34, 7.5, 16, 1.8, 0x262932, -5, 3.8, 0));
  g.add(caixa(13, 4.5, 11.5, 0xc7ccd4, 18, 3.8, 0));
  g.add(caixa(8, 1.2, 8, 0x5753c9, -10, 7.7, 0, { contorno: false, sombra: false }));
  return g;
}

function montarCaneca() {
  const g = new THREE.Group();
  const R = 36, H = 82;

  // Estampa da caneca de TI ("JÁ ABRIU CHAMADO?") em CanvasTexture envolvida ao redor do cilindro
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f5efe2';
  ctx.fillRect(0, 0, 512, 256);
  // Faixa roxa na base e detalhe sutil no topo
  ctx.fillStyle = '#5753c9';
  ctx.fillRect(0, 212, 512, 44);
  ctx.fillStyle = '#d9cfb8';
  ctx.fillRect(0, 0, 512, 10);
  // Ilustracao e texto centralizados na frente da caneca (u ~ 0.25..0.55 voltado para a camera)
  const cx = 256;
  // Mini icone de ticket/chamado
  ctx.fillStyle = '#5753c9';
  ctx.fillRect(cx - 28, 34, 56, 32);
  ctx.fillStyle = '#f5efe2';
  ctx.beginPath(); ctx.arc(cx - 28, 50, 7, 0, Math.PI * 2); ctx.arc(cx + 28, 50, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px monospace'; ctx.textAlign = 'center';
  ctx.fillText('#TI', cx, 56);
  // Frase principal bem legivel
  ctx.fillStyle = '#23263a';
  ctx.font = '900 32px sans-serif';
  ctx.fillText('JÁ ABRIU', cx, 118);
  ctx.fillStyle = '#5753c9';
  ctx.font = '900 34px sans-serif';
  ctx.fillText('CHAMADO?', cx, 156);
  // Subtexto divertido
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('SEM TICKET · SEM CAFE', cx, 190);
  ctx.fillStyle = '#e0e7ff';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('BANCADA · SUPORTE TI', cx, 239);

  const texCaneca = new THREE.CanvasTexture(c);
  texCaneca.colorSpace = THREE.SRGBColorSpace;
  texCaneca.anisotropy = 4;

  // Corpo externo ABERTO por cima (openEnded = true) para enxergar o cafe la dentro!
  const corpoExt = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R - 2, H, 28, 1, true),
    new THREE.MeshStandardMaterial({ map: texCaneca, roughness: 0.42, metalness: 0.04 })
  );
  corpoExt.position.y = H / 2;
  corpoExt.castShadow = true;
  corpoExt.receiveShadow = true;
  g.add(corpoExt);

  // Parede interna ceramica (visivel acima do nivel do cafe) + fundo
  const corpoInt = new THREE.Mesh(
    new THREE.CylinderGeometry(R - 3.6, R - 4.8, H - 4, 24, 1, true),
    new THREE.MeshLambertMaterial({ color: 0xe9e1d2, side: THREE.BackSide })
  );
  corpoInt.position.y = H / 2 + 1;
  g.add(corpoInt);

  const fundo = new THREE.Mesh(new THREE.CircleGeometry(R - 2, 24), new THREE.MeshLambertMaterial({ color: 0xded5c5 }));
  fundo.rotation.x = Math.PI / 2;
  fundo.position.y = 0.5;
  g.add(fundo);

  // Cafe quentinho bem visivel dentro da caneca + anel de crema + vapor sutil!
  const cafe = new THREE.Mesh(
    new THREE.CircleGeometry(R - 3.8, 26),
    new THREE.MeshStandardMaterial({ color: 0x261209, roughness: 0.16, metalness: 0.08 })
  );
  cafe.rotation.x = -Math.PI / 2;
  cafe.position.y = H - 10;
  g.add(cafe);

  const crema = new THREE.Mesh(
    new THREE.RingGeometry(R - 8.5, R - 4.0, 26),
    new THREE.MeshLambertMaterial({ color: 0x7c4a26, transparent: true, opacity: 0.85 })
  );
  crema.rotation.x = -Math.PI / 2;
  crema.position.y = H - 9.6;
  g.add(crema);

  const matVapor = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, side: THREE.DoubleSide });
  for (const [vx, vz, vh] of [[-8, -4, 26], [7, 5, 22]]) {
    const v = new THREE.Mesh(new THREE.PlaneGeometry(5, vh), matVapor);
    v.position.set(vx, H + vh * 0.45, vz);
    v.rotation.y = 0.6;
    g.add(v);
  }

  const borda = malha(new THREE.TorusGeometry(R - 1.8, 2.5, 10, 28), 0xf5efe2, { contorno: false, sombra: false });
  borda.rotation.x = Math.PI / 2;
  borda.position.y = H;
  g.add(borda);

  // Alca lateral (alinhada ao lado direito visto pela camera)
  const alca = malha(new THREE.TorusGeometry(21, 5.2, 8, 18, Math.PI), 0xf5efe2, { contorno: false });
  alca.rotation.z = -Math.PI / 2;
  alca.position.set(-R + 2, H * 0.5, 0);
  alca.rotation.y = Math.PI;
  g.add(alca);
  return g;
}

// Bonequinho 3D do Tux (Linux) impresso em 3D sentado (fiel ao formato continuo de gota da foto!)
function montarTux3D() {
  const g = new THREE.Group();
  const matPreto = new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: 0.48, metalness: 0.04 });
  const matBranco = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 });
  const matAmarelo = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });

  // Silhueta continua de gota/pinguim (LatheGeometry suave igual impressao 3D da foto!)
  const perfil = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(18, 2),
    new THREE.Vector2(24, 16),
    new THREE.Vector2(23, 34),
    new THREE.Vector2(19.5, 52),
    new THREE.Vector2(17.5, 66),
    new THREE.Vector2(13, 76),
    new THREE.Vector2(0, 80),
  ];
  const corpo = new THREE.Mesh(new THREE.LatheGeometry(perfil, 28), matPreto);
  corpo.scale.set(1, 1, 0.94);
  corpo.castShadow = true;
  g.add(corpo);

  // Barriguinha branca saltada e alongada
  const barriga = new THREE.Mesh(new THREE.SphereGeometry(18.5, 22, 18), matBranco);
  barriga.scale.set(0.92, 1.38, 0.65);
  barriga.position.set(0, 29, 10.8);
  g.add(barriga);

  // Olhos grandes em arco apoiados logo acima do bico (igual a foto!)
  for (const sx of [-6.4, 6.4]) {
    const olho = new THREE.Mesh(new THREE.SphereGeometry(7.2, 16, 14), matBranco);
    olho.scale.set(0.84, 1.25, 0.5);
    olho.position.set(sx, 60, 14.5);
    g.add(olho);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(4.0, 14, 12), matPreto);
    pup.scale.set(0.82, 1.15, 0.55);
    pup.position.set(sx * 0.88, 58.5, 17.5);
    g.add(pup);
  }

  // Bico amarelo arredondado e largo (fofinho, sem ponta aguda!)
  const bico = new THREE.Mesh(new THREE.SphereGeometry(9.5, 18, 14), matAmarelo);
  bico.scale.set(1.18, 0.72, 1.25);
  bico.position.set(0, 50.5, 17.5);
  bico.rotation.x = 0.22;
  g.add(bico);

  // Asinhas alongadas caidas rente ao corpo
  for (const sx of [-1, 1]) {
    const asa = new THREE.Mesh(new THREE.SphereGeometry(11, 16, 14), matPreto);
    asa.scale.set(0.42, 1.85, 0.78);
    asa.position.set(sx * 21, 31, 3.5);
    asa.rotation.z = sx * -0.18;
    asa.castShadow = true;
    g.add(asa);
  }

  // Pezinhos amarelos largos e arredondados (pata de pinguim sentado)
  for (const sx of [-1, 1]) {
    const pe = new THREE.Mesh(new RoundedBoxGeometry(17, 7, 23, 3, 3.2), matAmarelo);
    pe.position.set(sx * 14.5, 7.5, 17);
    pe.rotation.set(-0.35, sx * -0.25, sx * 0.14);
    pe.castShadow = true;
    g.add(pe);
  }
  return g;
}

// Plaquinha / escultura impressa em 3D do logo oficial do GitHub (limpa e fiel!)
function montarOctocat3D() {
  const g = new THREE.Group();
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  // Fundo disco escuro com borda roxa/cinza sutil + silhueta branca fiel do GitHub Octocat
  ctx.fillStyle = '#161b22';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#30363d';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(128, 128, 118, 0, Math.PI * 2); ctx.stroke();

  // Silhueta oficial do gato do GitHub (rotacionada -90 graus para ficar 100% em pe na tampa do cilindro!)
  ctx.save();
  ctx.translate(128, 128);
  ctx.rotate(-Math.PI / 2);
  ctx.translate(-104, -104);
  ctx.scale(13, 13);
  ctx.fillStyle = '#f0f6fc';
  const path = new Path2D('M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z');
  ctx.fill(path);
  ctx.restore();

  const texGh = new THREE.CanvasTexture(c);
  texGh.colorSpace = THREE.SRGBColorSpace;
  texGh.anisotropy = 4;

  // Pedestal de mesa impresso em 3D + medalhao/totem circular do GitHub
  g.add(arred(44, 8, 22, 2.5, 0x161b22, 0, 4, 0));
  const disco = new THREE.Mesh(
    new THREE.CylinderGeometry(30, 30, 8, 32),
    [
      new THREE.MeshStandardMaterial({ color: 0x23263a, roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ map: texGh, roughness: 0.35 }),
      new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.45 }),
    ]
  );
  disco.rotation.x = Math.PI / 2;
  disco.position.set(0, 36, 0);
  disco.castShadow = true;
  g.add(disco);
  return g;
}

// Miniatura impressa em 3D de Banco de Dados (3 cilindros empilhados estilo icone SQL)
function montarMiniDatabase3D() {
  const g = new THREE.Group();
  const matDb = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35, metalness: 0.12 });
  const matAnel = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 });
  for (let i = 0; i < 3; i++) {
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 14, 24), matDb);
    disco.position.y = 8 + i * 17;
    disco.castShadow = true;
    g.add(disco);
    if (i < 2) {
      const sep = new THREE.Mesh(new THREE.CylinderGeometry(18.5, 18.5, 3, 24), matAnel);
      sep.position.y = 16.5 + i * 17;
      g.add(sep);
    }
  }
  return g;
}

// ---------- montagem completa da cena da home ----------
export function montarBancadaHome(cena) {
  const raiz = new THREE.Group();

  // 1. Mesa de bancada + manta antiestática
  raiz.add(montarMesa());

  // 2. Mini rack 10" estilo homelab (fundo-esquerda)
  const rack = montarMiniRack();
  rack.objeto.position.set(-405, Y_MESA, -150);
  rack.objeto.rotation.y = 0.16;
  raiz.add(rack.objeto);

  // 3. Monitor 22" com terminal de config de comandos (fundo centro-direita)
  const monitor = montarMonitor();
  monitor.position.set(105, Y_MESA, -180);
  monitor.rotation.y = -0.06;
  raiz.add(monitor);

  // 4. ThinkPad T490 aberto com Linux Mint (frente-esquerda/centro)
  const thinkpad = montarThinkPadT490();
  thinkpad.position.set(-145, Y_MESA, 135);
  thinkpad.rotation.y = 0.2;
  raiz.add(thinkpad);

  // Cabo de rede discreto conectando o fundo do rack ao monitor/estação
  raiz.add(caboCurvo([
    V(-260, Y_MESA + 10, -210),
    V(-150, Y_MESA + 3, -245),
    V(-10, Y_MESA + 3, -240),
    V(90, Y_MESA + 18, -212),
  ], 2.2, 0x2b6bd4, 24, false));

  // 5. Alicate de crimpar sobre a manta (importado de ferramentasRede.js)
  const alicate = alicateCrimpar();
  alicate.fechar?.(0.28);
  const alicateWrap = new THREE.Group();
  alicate.objeto.rotation.set(-Math.PI / 2, 0, 0);
  alicateWrap.add(alicate.objeto);
  alicateWrap.position.set(195, Y_MANTA + 10.5, 160);
  alicateWrap.rotation.y = 0.26;
  raiz.add(alicateWrap);

  // 6. Pedaço de cabo azul desencapado + 3 conectores RJ45 transparentes soltos
  const kitCabo = montarKitCrimpagem();
  kitCabo.position.set(245, Y_MANTA, 224);
  kitCabo.rotation.y = -0.08;
  raiz.add(kitCabo);

  // 7. Multímetro amarelo real (importado de multimetroReal.js) + pontas de prova
  const mm = multimetroReal();
  mm.setVisor('12.04', 'V⎓');
  mm.chave.rotation.y = mm.anguloDe('v20');
  mm.objeto.position.set(455, Y_MANTA, 42);
  mm.objeto.rotation.y = -0.18;
  raiz.add(mm.objeto);

  raiz.updateMatrixWorld(true);
  const pontaVerm = new Ponta(0xc9362a, raiz);
  const pontaPret = new Ponta(0x23263a, raiz);
  pontaVerm.colocar(mm.borne('v'), V(358, Y_MANTA + 5, -22), V(-0.18, 0.08, 0.98));
  pontaPret.colocar(mm.borne('com'), V(330, Y_MANTA + 5, -16), V(-0.22, 0.08, 0.97));

  // 8. Chave Phillips, potinho de parafusos, pendrive e caneca
  const chave = montarChavePhillips();
  chave.position.set(446, Y_MANTA + 8.5, 206);
  chave.rotation.y = -0.34;
  raiz.add(chave);

  const potinho = montarPotinhoParafusos();
  potinho.position.set(192, Y_MANTA, -4);
  raiz.add(potinho);

  const pendrive = montarPendrive();
  pendrive.position.set(66, Y_MESA, 184);
  pendrive.rotation.y = 0.65;
  raiz.add(pendrive);

  const caneca = montarCaneca();
  caneca.position.set(468, Y_MESA, -186);
  caneca.rotation.y = Math.PI + 0.22;
  raiz.add(caneca);

  // 9. Bonequinhos impressos em 3D bem visiveis na base/ao lado do monitor + Caderno DER/UML!
  const tux = montarTux3D();
  tux.position.set(34, Y_MESA, -92);
  tux.rotation.y = 0.22;
  raiz.add(tux);

  const miniDb = montarMiniDatabase3D();
  miniDb.position.set(222, Y_MESA, -122);
  raiz.add(miniDb);

  const octocat = montarOctocat3D();
  octocat.position.set(352, Y_MESA, -118);
  octocat.rotation.y = -0.22;
  raiz.add(octocat);

  // Hotspots clicáveis nos equipamentos principais da bancada
  const marcarHotspot = (obj, rota, rotulo) => {
    const hotspot = { rota, rotulo };
    obj.userData.hotspot = hotspot;
    obj.traverse(o => { o.userData.hotspot = hotspot; });
  };
  marcarHotspot(rack.objeto, 'trilha-infra', 'Mini rack 10" · Abrir Infraestrutura de Empresa');
  marcarHotspot(thinkpad, 'trilha-poo', 'ThinkPad com VS Code · Abrir Orientação a Objetos');
  marcarHotspot(monitor, 'lab-terminal', 'Monitor SSH · Abrir Laboratório de terminal');
  marcarHotspot(alicateWrap, 'infra-6', 'Alicate de passagem · Abrir aula de Crimpagem');
  marcarHotspot(kitCabo, 'infra-6', 'Alicate de passagem · Abrir aula de Crimpagem');
  marcarHotspot(mm.objeto, 'fonteatx', 'Multímetro · Testar uma fonte de PC');
  marcarHotspot(tux, 'trilha-comandos', 'Tux (Linux) · Abrir Terminal e Linux');
  marcarHotspot(octocat, 'trilha-git', 'Octocat (GitHub) · Abrir Git e GitHub');
  marcarHotspot(miniDb, 'trilha-dados', 'Banco de Dados · Abrir SQL e Modelagem');
  marcarHotspot(caneca, 'pratica', 'Caneca "Já abriu chamado?" · Abrir Chamados GLPI');

  // Enquadramento 3/4 isométrico favorável para a mesa larga 16:9
  cena.dir.set(0.46, 1.08, 1.72).normalize();
  cena.definir({ objeto: raiz, congelar: true, sombra: 680 });

  // Interação de hover/clique via Raycaster (sem interferir no giro do OrbitControls)
  const malhasRay = [];
  raiz.traverse(o => {
    if (o.isMesh && !o.userData.ignorarRay) malhasRay.push(o);
  });

  const dom = cena.renderer.domElement;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  const tip = document.createElement('div');
  tip.className = 'hero-tip';
  Object.assign(tip.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    zIndex: '5',
    pointerEvents: 'none',
    padding: '6px 10px',
    borderRadius: '7px',
    background: 'rgba(24, 27, 36, 0.92)',
    color: '#f5f2ea',
    font: '600 12px/1.25 Geist, system-ui, sans-serif',
    border: '1px solid rgba(255, 255, 255, 0.14)',
    boxShadow: '0 6px 18px rgba(15, 18, 28, 0.24)',
    whiteSpace: 'nowrap',
    opacity: '0',
    transition: 'opacity 120ms ease',
  });
  cena.host?.appendChild(tip);

  const esconderTip = () => {
    tip.style.opacity = '0';
    dom.style.cursor = '';
  };

  const buscarHotspot = ev => {
    const rect = dom.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    ndc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, cena.camera);
    const hits = raycaster.intersectObjects(malhasRay, false);
    return hits.length ? (hits[0].object.userData.hotspot || null) : null;
  };

  let downX = 0;
  let downY = 0;
  let downAtivo = false;

  const aoMover = ev => {
    if (downAtivo && Math.hypot(ev.clientX - downX, ev.clientY - downY) >= 6) {
      esconderTip();
      return;
    }
    const hs = buscarHotspot(ev);
    if (!hs) {
      esconderTip();
      return;
    }
    dom.style.cursor = 'pointer';
    if (tip.textContent !== hs.rotulo) tip.textContent = hs.rotulo;
    const hostRect = cena.host?.getBoundingClientRect();
    if (hostRect) {
      const tipW = tip.offsetWidth || 180;
      const tipH = tip.offsetHeight || 28;
      const x = Math.max(8, Math.min(hostRect.width - tipW - 8, ev.clientX - hostRect.left + 12));
      const y = Math.max(8, Math.min(hostRect.height - tipH - 8, ev.clientY - hostRect.top - tipH - 12));
      tip.style.left = `${x}px`;
      tip.style.top = `${y}px`;
    }
    tip.style.opacity = '1';
  };

  const aoPressionar = ev => {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    downX = ev.clientX;
    downY = ev.clientY;
    downAtivo = true;
  };

  const aoSoltar = ev => {
    if (!downAtivo) return;
    downAtivo = false;
    if (Math.hypot(ev.clientX - downX, ev.clientY - downY) >= 6) return;
    const hs = buscarHotspot(ev);
    if (hs) location.hash = '#' + hs.rota;
  };

  const aoSair = () => {
    downAtivo = false;
    esconderTip();
  };

  dom.addEventListener('pointermove', aoMover);
  dom.addEventListener('pointerdown', aoPressionar);
  dom.addEventListener('pointerup', aoSoltar);
  dom.addEventListener('pointerleave', aoSair);
  dom.addEventListener('pointercancel', aoSair);

  // Ajusta o zoom de acordo com a proporção da caixa para preencher bem o hero sem cortar
  const ajustarZoom = () => {
    if (!cena.aspecto || !cena.raio) return;
    const r = cena.raio * 0.84;
    const a = cena.aspecto;
    const visW = 2 * r * Math.max(1, a);
    const visH = 2 * r * Math.max(1, 1 / a);
    cena.camera.zoom = Math.max(0.78, Math.min(1.36, Math.min((0.88 * visW) / 1260, (0.84 * visH) / 660)));
    cena.camera.updateProjectionMatrix();
    cena.controles.update();
    cena.pedir();
  };
  if (cena.host?.clientWidth) cena.medir();
  ajustarZoom();

  // Animação leve dos LEDs do switch e do mini PC (respeitando prefers-reduced-motion e visibilidade)
  let timer = 0;
  let passo = 0;
  const { ledsSwitch, ledSys, ledPcDisk } = rack.leds;
  const { matLedVerdeOn, matLedVerdeDim, matLedAmbarOn, matLedApagado } = rack.mats;

  if (!REDUZIDO) {
    timer = window.setInterval(() => {
      if (!cena.visivel || cena.pausado || document.hidden) return;
      passo++;
      for (const l of ledsSwitch) {
        if (!l.ativa) continue;
        // Link verde firme com breve cintilação ocasional; atividade âmbar pisca de forma viva/aleatória
        const trafego = Math.random();
        l.act.material = trafego > 0.42 ? matLedAmbarOn : matLedApagado;
        l.link.material = trafego > 0.86 ? matLedVerdeDim : matLedVerdeOn;
      }
      ledSys.material = passo % 4 === 0 ? matLedVerdeDim : matLedVerdeOn;
      ledPcDisk.material = Math.random() > 0.62 ? matLedAmbarOn : matLedApagado;
      cena.pedir();
    }, 260);
  }

  return {
    destruir() {
      dom.removeEventListener('pointermove', aoMover);
      dom.removeEventListener('pointerdown', aoPressionar);
      dom.removeEventListener('pointerup', aoSoltar);
      dom.removeEventListener('pointerleave', aoSair);
      dom.removeEventListener('pointercancel', aoSair);
      dom.style.cursor = '';
      tip.remove();
      if (timer) {
        clearInterval(timer);
        timer = 0;
      }
      matLedVerdeOn.dispose();
      matLedVerdeDim.dispose();
      matLedAmbarOn.dispose();
      matLedApagado.dispose();
    },
  };
}
