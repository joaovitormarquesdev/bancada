// Planta arquitetônica base reutilizável em 3D (24m x 15m em cm) — Escritório Real com bifurcações,
// Recepção ampla de entrada principal e salas de tamanhos diferentes:
// - Recepção & Entrada Principal (7,8m x 9m) com parede ripada, porta dupla de vidro, lounge, TV e AP PoE
// - Open-Space Corporativo amplo (11,4m x 7,6m) com Financeiro (VLAN 10) e Operação + Impressora (VLAN 20)
// - Sala de Reunião Executiva (7,2m x 6m) com mesa 8 lugares, TV grande, notebook e cabo HDMI
// - Corredor Principal bifurcando em T para o Corredor Oeste de Serviço
// - Sala Técnica / CPD compacta (3,8m x 4,8m) colada na Sala de Suporte TI (3,8m x 5,4m)
// - Banheiros (4,2m x 4,8m), Copa (4,8m x 5,6m) e Sala Dev & Infra em vidro (5,8m x 5,6m)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { malha } from './pecas.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const DIM = { W: 2400, D: 1500, H: 280 };

// ---------- utilitários geométricos e texturas ----------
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

function caixa(w, h, d, cor, x, y, z, o) {
  const g = malha(new THREE.BoxGeometry(w, h, d), cor, o);
  g.position.set(x, y, z);
  return g;
}

function arred(w, h, d, r, cor, x, y, z, o) {
  const g = malha(new RoundedBoxGeometry(w, h, d, 2, r), cor, { contorno: false, ...o });
  g.position.set(x, y, z);
  return g;
}

function cil(rt, rb, h, cor, x, y, z, lados = 14, o) {
  const g = malha(new THREE.CylinderGeometry(rt, rb, h, lados), cor, { contorno: false, ...o });
  g.position.set(x, y, z);
  return g;
}

function caboCurvo(pts, raio, cor, segs = 18) {
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), segs, raio, 6, false);
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: cor }));
  m.castShadow = false;
  return m;
}

function parede(pai, x1, z1, x2, z2, { h = 215, esp = 12, cor = 0xf4efe4, vidro = false, porta = null } = {}) {
  const dx = x2 - x1, dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const ang = Math.atan2(dx, dz);
  const grp = new THREE.Group();
  grp.position.set(x1, 0, z1);
  grp.rotation.y = ang;

  const trecho = (zIni, zFim) => {
    const l = zFim - zIni;
    if (l <= 2) return;
    const zc = (zIni + zFim) / 2;
    if (vidro) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(esp * 0.5, h - 18, l),
        new THREE.MeshLambertMaterial({ color: 0xbcd6e8, transparent: true, opacity: 0.22, depthWrite: false }),
      );
      m.position.set(0, 12 + (h - 18) / 2, zc);
      grp.add(m);
      grp.add(
        caixa(esp * 0.7, 6, l, 0x2b2f36, 0, h - 3, zc, { contorno: false }),
        caixa(esp * 0.7, 12, l, 0x2b2f36, 0, 6, zc, { contorno: false }),
      );
    } else {
      grp.add(
        caixa(esp, h, l, cor, 0, h / 2, zc),
        caixa(esp + 2, 11, l, 0x2b2f36, 0, 5.5, zc, { contorno: false }),
      );
    }
  };

  if (porta) {
    const portas = Array.isArray(porta) ? porta : [porta];
    const ord = [...portas].sort((a, b) => a.pos - b.pos);
    let cursor = 0;
    const hPorta = Math.min(h - 12, 205);
    for (const pt of ord) {
      const larg = pt.larg || 92;
      const pIni = Math.max(cursor, pt.pos - larg / 2);
      const pFim = Math.min(len, pt.pos + larg / 2);
      trecho(cursor, pIni);
      if (h > hPorta + 4) {
        grp.add(caixa(esp, h - hPorta, larg, vidro ? 0x2b2f36 : cor, 0, hPorta + (h - hPorta) / 2, pt.pos, { contorno: false }));
      }
      grp.add(
        caixa(esp + 3, hPorta, 6, 0x2b2f36, 0, hPorta / 2, pIni, { contorno: false }),
        caixa(esp + 3, hPorta, 6, 0x2b2f36, 0, hPorta / 2, pFim, { contorno: false }),
      );
      const folha = new THREE.Group();
      folha.position.set(0, 0, pIni + 3);
      folha.rotation.y = pt.aberta ?? 0.65;
      folha.add(
        arred(5, hPorta - 4, larg - 8, 1.5, vidro ? 0xc2d8e8 : 0xcfb895, 0, (hPorta - 4) / 2, (larg - 8) / 2, {
          transparent: vidro,
          opacity: vidro ? 0.38 : 1,
        }),
        arred(9, 3, 12, 1, 0x2b2f36, 0, 96, larg - 18),
      );
      grp.add(folha);
      cursor = pFim;
    }
    trecho(cursor, len);
  } else {
    trecho(0, len);
  }

  pai.add(grp);
  return grp;
}

function criarTelas() {
  const mk = fn => new THREE.MeshBasicMaterial({ map: textura(fn, 192, 112) });
  return {
    terminal: mk((ctx, w, h) => {
      ctx.fillStyle = '#151924'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#23283a'; ctx.fillRect(0, 0, w, 16);
      ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(12 + i * 10, 8, 3, 0, 7); ctx.fill(); });
      ctx.fillStyle = '#4ade80'; ctx.font = 'bold 11px monospace';
      ctx.fillText('$ docker compose up -d', 10, 34);
      ctx.fillStyle = '#93c5fd'; ctx.fillText('[+] Running 3/3', 10, 50);
      ctx.fillStyle = '#e5e7eb'; ctx.fillText('api-prod    Up 4h', 10, 66);
      ctx.fillText('postgres    Up 4h :5432', 10, 82);
      ctx.fillStyle = '#f4c44e'; ctx.fillText('$ git status  # clean', 10, 98);
    }),
    zabbix: mk((ctx, w, h) => {
      ctx.fillStyle = '#171c28'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#5753c9'; ctx.fillRect(0, 0, w, 18);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px monospace'; ctx.fillText('ZABBIX · MONITORAMENTO', 8, 12);
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2.2; ctx.beginPath();
      [78, 72, 74, 60, 65, 58, 62, 54, 59].forEach((y, i) => i === 0 ? ctx.moveTo(12 + i * 20, y) : ctx.lineTo(12 + i * 20, y));
      ctx.stroke();
      ctx.fillStyle = '#4ade80'; ctx.fillRect(10, 90, 48, 12);
      ctx.fillStyle = '#4b83d6'; ctx.fillRect(66, 90, 52, 12);
      ctx.fillStyle = '#f4c44e'; ctx.fillRect(126, 90, 54, 12);
    }),
    glpi: mk((ctx, w, h) => {
      ctx.fillStyle = '#f8f5ee'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#23263a'; ctx.fillRect(0, 0, w, 20);
      ctx.fillStyle = '#f4c44e'; ctx.font = 'bold 11px monospace'; ctx.fillText('GLPI · CHAMADOS TI', 8, 14);
      [34, 54, 74, 92].forEach((y, i) => {
        ctx.fillStyle = i === 0 ? '#fde68a' : '#e7e2d7';
        ctx.fillRect(8, y - 8, w - 16, 14);
        ctx.fillStyle = '#23263a'; ctx.font = '9px monospace';
        ctx.fillText(`#104${i}  ${['PC sem vídeo', 'Impressora RH', 'VPN home', 'Novo user AD'][i]}`, 12, y + 2);
      });
    }),
    planilha: mk((ctx, w, h) => {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#2f6db5'; ctx.fillRect(0, 0, w, 20);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('FINANCEIRO · AD / SMB', 8, 14);
      ctx.strokeStyle = '#d4dce6'; ctx.lineWidth = 1;
      for (let y = 32; y < h; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      for (let x = 48; x < w; x += 48) { ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, h); ctx.stroke(); }
      ctx.fillStyle = '#dbeafe'; ctx.fillRect(2, 22, w - 4, 10);
    }),
    reuniao: mk((ctx, w, h) => {
      ctx.fillStyle = '#182032'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#7e57c2'; ctx.fillRect(0, 0, w, 20);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px monospace'; ctx.fillText('REUNIÃO · HDMI 1 (4K)', 8, 14);
      [42, 66, 54, 76, 86].forEach((alt, i) => {
        ctx.fillStyle = i === 4 ? '#f4c44e' : '#5b8fd6';
        ctx.fillRect(18 + i * 32, 98 - alt * 0.75, 20, alt * 0.75);
      });
    }),
    tvRecepcao: mk((ctx, w, h) => {
      ctx.fillStyle = '#1e2235'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f4c44e'; ctx.fillRect(0, 0, 10, h);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px sans-serif'; ctx.fillText('BEM-VINDO', 24, 38);
      ctx.fillStyle = '#c4c9dc'; ctx.font = '11px monospace'; ctx.fillText('Wi-Fi: Visitantes', 24, 66);
      ctx.fillStyle = '#4ade80'; ctx.fillText('VLAN 30 · Isolada', 24, 84);
    }),
    logoParede: mk((ctx, w, h) => {
      ctx.fillStyle = '#8d6741'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#6f4e2e';
      for (let x = 0; x < w; x += 12) ctx.fillRect(x, 0, 4, h);
      ctx.fillStyle = 'rgba(24, 27, 42, 0.88)';
      ctx.fillRect(20, 28, w - 40, 56);
      ctx.fillStyle = '#f4c44e'; ctx.font = 'bold 22px monospace';
      ctx.fillText('BANCADA', 46, 62);
      ctx.fillStyle = '#e5e7eb'; ctx.font = '10px monospace';
      ctx.fillText('TECNOLOGIA & INFRA', 36, 77);
    }),
  };
}

function placaParede(texto, corBarra, larg = 148) {
  const tex = textura((ctx, w, h) => {
    ctx.fillStyle = '#23263a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = corBarra;
    ctx.fillRect(0, 0, 14, h);
    ctx.fillStyle = '#fffdf8';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(texto, 26, 40);
  }, 360, 60);
  return new THREE.Mesh(new THREE.PlaneGeometry(larg, 25), new THREE.MeshBasicMaterial({ map: tex }));
}

export function montarPessoa(pai, x, z, {
  corCamisa = 0x7c8599,
  corCalca = 0x2d3240,
  corPele = 0xf0c29c,
  corCabelo = 0x2c241f,
  sentado = false,
  rotY = 0,
  ferramenta = null,
  destaqueCor = null,
  pessoaId = null,
  clicaveis = null,
  aneis = null,
} = {}) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  if (sentado) {
    g.add(
      arred(13, 40, 13, 4, corCalca, -9, 20, 15),
      arred(13, 40, 13, 4, corCalca, 9, 20, 15),
      arred(34, 12, 28, 4, corCalca, 0, 46, 2),
      arred(38, 48, 22, 7, corCamisa, 0, 76, -3),
      arred(10, 10, 32, 4, corCamisa, -22, 83, 12),
      arred(10, 10, 32, 4, corCamisa, 22, 83, 12),
      cil(6, 6, 8, corPele, 0, 103, -2, 10),
      arred(23, 24, 23, 8, corPele, 0, 117, -2),
      arred(25, 10, 25, 6, corCabelo, 0, 127, -3),
    );
  } else {
    g.add(
      arred(13, 66, 13, 4, corCalca, -9, 33, 0),
      arred(13, 66, 13, 4, corCalca, 9, 33, 0),
      arred(15, 7, 20, 3, 0x1b1e28, -9, 3.5, 4),
      arred(15, 7, 20, 3, 0x1b1e28, 9, 3.5, 4),
      arred(40, 56, 22, 8, corCamisa, 0, 94, 0),
      arred(11, 42, 11, 4, corCamisa, -24, 90, 0),
      arred(11, 11, 34, 4, corCamisa, 23, 102, 15),
      cil(6, 6, 8, corPele, 0, 125, 0, 10),
      arred(23, 24, 23, 8, corPele, 0, 139, 0),
      arred(25, 10, 25, 6, corCabelo, 0, 149, -1),
    );
    if (ferramenta === 'toner') {
      g.add(
        arred(7, 9, 26, 2.5, 0xf4c44e, 23, 102, 38),
        cil(1.8, 2.2, 12, 0x23263a, 23, 102, 54, 8),
      );
    } else if (ferramenta === 'multimetro') {
      g.add(arred(3, 3, 22, 1, 0xc8423a, 23, 100, 36));
    } else if (ferramenta === 'celular') {
      g.add(arred(8, 14, 2, 1, 0x1e2230, 23, 104, 34));
    }
  }

  if (destaqueCor && pessoaId) {
    const anelMat = new THREE.MeshBasicMaterial({ color: destaqueCor, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false });
    const anel = new THREE.Mesh(new THREE.RingGeometry(42, 51, 36), anelMat);
    anel.rotation.x = -Math.PI / 2;
    anel.position.set(0, 2.5, 0);
    g.add(anel);

    const discoMat = new THREE.MeshBasicMaterial({ color: destaqueCor, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false });
    const disco = new THREE.Mesh(new THREE.CircleGeometry(42, 32), discoMat);
    disco.rotation.x = -Math.PI / 2;
    disco.position.set(0, 2.3, 0);
    g.add(disco);

    const hitbox = new THREE.Mesh(
      new THREE.CylinderGeometry(44, 44, sentado ? 145 : 165, 12),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hitbox.position.set(0, sentado ? 72 : 82, 0);
    hitbox.userData.pessoaId = pessoaId;
    g.add(hitbox);

    g.traverse(o => { if (o.isMesh) o.userData.pessoaId = pessoaId; });
    if (clicaveis) clicaveis.push(hitbox);
    if (aneis) aneis[pessoaId] = { anelMat, discoMat };
  }

  pai.add(g);
  return g;
}

function montarCadeira(pai, x, z, rotY = 0, cor = 0x2f3545) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  g.add(
    arred(44, 6, 44, 3, cor, 0, 44, 0),
    arred(42, 42, 6, 3, cor, 0, 67, 19),
    cil(3.2, 3.2, 34, 0x1b1e28, 0, 24, 0, 10),
    cil(20, 20, 3, 0x1b1e28, 0, 5, 0, 5),
  );
  pai.add(g);
  return g;
}

function montarEstacao(pai, x, z, { corFaixa = 0x5b8fd6, matTela, doisMonitores = false, rotY = 0, notebook = false } = {}) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  g.add(
    arred(156, 5, 76, 2, 0xe4d2b0, 0, 74, 0),
    caixa(5, 72, 5, 0x2b2f36, -70, 36, -31, { contorno: false }),
    caixa(5, 72, 5, 0x2b2f36, 70, 36, -31, { contorno: false }),
    caixa(5, 72, 5, 0x2b2f36, -70, 36, 31, { contorno: false }),
    caixa(5, 72, 5, 0x2b2f36, 70, 36, 31, { contorno: false }),
    caixa(152, 3, 2, corFaixa, 0, 74, 38.5, { contorno: false, sombra: false }),
    // lixeirinha sob a mesa
    cil(11, 9, 24, 0x3b4252, -55, 12, -16, 10),
  );

  if (notebook) {
    g.add(
      arred(36, 2, 26, 1, 0x2b2f36, 0, 77.5, 2),
      arred(36, 24, 2, 1, 0x2b2f36, 0, 89, -11),
    );
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(32, 20), matTela);
    tela.position.set(0, 89, -9.8);
    g.add(tela);
  } else if (doisMonitores) {
    for (const [mx, rot] of [[-29, 0.14], [29, -0.14]]) {
      const m = new THREE.Group();
      m.position.set(mx, 102, -18);
      m.rotation.y = rot;
      m.add(arred(52, 32, 3.5, 1.5, 0x1f232e, 0, 0, 0));
      const t = new THREE.Mesh(new THREE.PlaneGeometry(47, 27), matTela);
      t.position.z = 1.9;
      m.add(t);
      g.add(m);
    }
    g.add(cil(3, 3, 20, 0x23263a, 0, 84, -20, 10));
  } else {
    g.add(
      arred(56, 34, 3.5, 1.5, 0x1f232e, 0, 102, -17),
      cil(3, 3, 18, 0x23263a, 0, 83, -17, 10),
      arred(26, 2, 15, 1, 0x23263a, 0, 77.5, -17),
    );
    const t = new THREE.Mesh(new THREE.PlaneGeometry(50, 28), matTela);
    t.position.set(0, 102, -15.1);
    g.add(t);
    g.add(arred(16, 34, 34, 2, 0x262a36, 54, 93, -8));
  }

  g.add(
    arred(36, 2, 13, 0.8, 0x353a47, -4, 77.5, 12),
    arred(7, 2.5, 10, 2, 0x353a47, 24, 77.5, 12),
    cil(4.5, 4, 10, 0xf4c44e, -52, 81.5, 14, 12),
    // telefone IP preto + bloco de notas
    arred(16, 8, 18, 2, 0x1e222d, -54, 80, -14),
    arred(18, 1.5, 24, 0.5, 0xf8f6f0, 44, 77.5, 14),
    // gaveteiro volante sob a mesa
    arred(36, 56, 46, 2, 0xd8d2c6, 48, 28, -4),
    caixa(30, 2, 2, 0x9aa2b2, 48, 42, 20, { contorno: false }),
    caixa(30, 2, 2, 0x9aa2b2, 48, 24, 20, { contorno: false }),
  );
  montarCadeira(g, 0, 55, 0);
  pai.add(g);
  return g;
}

function montarPlanta(pai, x, z, escala = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(escala);
  g.add(
    cil(18, 13, 30, 0xd8c9b4, 0, 15, 0, 14),
    cil(16, 16, 3, 0x4e3928, 0, 29, 0, 14),
    malha(new THREE.DodecahedronGeometry(22, 0), 0x3f8f52, { contorno: false }),
    malha(new THREE.DodecahedronGeometry(16, 0), 0x52a866, { contorno: false }),
  );
  g.children[2].position.set(0, 52, 0);
  g.children[3].position.set(10, 66, 6);
  pai.add(g);
}

function montarArmario(pai, x, z, w = 130, d = 44, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  g.add(
    arred(w, 82, d, 2.5, 0xe8e2d5, 0, 41, 0),
    arred(w + 2, 4, d + 2, 1.5, 0xd4c2a1, 0, 83, 0),
    caixa(2, 74, 2, 0xbdb6a8, 0, 41, d / 2 + 0.5, { contorno: false }),
    arred(16, 3, 3, 1, 0x2b2f36, -18, 52, d / 2 + 1.5),
    arred(16, 3, 3, 1, 0x2b2f36, 18, 52, d / 2 + 1.5),
  );
  pai.add(g);
}

// Estante metálica de peças/caixas para a sala de Suporte TI
function montarEstantePecas(pai, x, z, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  for (const [dx, dz] of [[-48, -18], [48, -18], [-48, 18], [48, 18]]) {
    g.add(caixa(4, 165, 4, 0x4b5563, dx, 82.5, dz, { contorno: false }));
  }
  for (const y of [22, 68, 114, 160]) {
    g.add(arred(100, 3, 40, 1, 0x9ca3af, 0, y, 0));
  }
  // Caixas organizadoras e rolo de cabo Cat6
  g.add(
    arred(32, 22, 28, 2, 0x3b82f6, -24, 35, 0),
    arred(32, 22, 28, 2, 0xd99b16, 18, 35, 0),
    arred(38, 24, 30, 2, 0xc29b6c, -20, 82, 0),
    arred(28, 18, 26, 2, 0x374151, 22, 79, 0),
    arred(36, 24, 28, 2, 0x5753c9, 0, 128, 0),
  );
  pai.add(g);
}

function montarSofa(pai, x, z, rotY = 0, larg = 185) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  const corEstof = 0x45506b;
  const hw = larg / 2 - 8;
  g.add(
    arred(larg, 22, 72, 6, corEstof, 0, 26, 0),
    arred(larg, 44, 16, 6, corEstof, 0, 52, -28),
    arred(16, 34, 72, 5, corEstof, -hw, 36, 0),
    arred(16, 34, 72, 5, corEstof, hw, 36, 0),
    cil(3, 2.5, 16, 0x8b6a47, -hw + 4, 8, -26, 8),
    cil(3, 2.5, 16, 0x8b6a47, hw - 4, 8, -26, 8),
    cil(3, 2.5, 16, 0x8b6a47, -hw + 4, 8, 26, 8),
    cil(3, 2.5, 16, 0x8b6a47, hw - 4, 8, 26, 8),
  );
  pai.add(g);
}

function montarPoltrona(pai, x, z, rotY = 0) {
  return montarSofa(pai, x, z, rotY, 78);
}

// =========================================================================
// PLANTA ARQUITETÔNICA REALISTA ASSIMÉTRICA COM BIFURCAÇÕES (24m x 15m)
// =========================================================================
export function montarEscritorioBase({
  mostrarCabos = true,
  mostrarWifi = true,
  mostrarColegas = true,
} = {}) {
  const { W, D, H } = DIM;
  const g = new THREE.Group();
  const telas = criarTelas();
  const camadas = {
    cabos: new THREE.Group(),
    wifi: new THREE.Group(),
    colegas: new THREE.Group(),
  };

  // ---------- 1. PISO GERAL + CORREDORES BIFURCADOS EM T + PISOS POR AMBIENTE ----------
  const texPiso = textura((ctx, w, h) => {
    ctx.fillStyle = '#efe8da';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(130, 118, 96, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }, 512, 512);
  texPiso.wrapS = texPiso.wrapT = THREE.RepeatWrapping;
  texPiso.repeat.set(5, 3);
  const piso = new THREE.Mesh(new THREE.BoxGeometry(W, 6, D), new THREE.MeshLambertMaterial({ map: texPiso }));
  piso.position.set(W / 2, -3, D / 2);
  piso.receiveShadow = true;
  g.add(piso);

  // Corredores bifurcados em T (porcelanato claro):
  // 1) Corredor principal horizontal (X=380..1680, Z=760..940) saindo da Recepção
  g.add(caixa(1300, 1.8, 180, 0xf7f3ea, 1030, 0.9, 850, { contorno: false, sombra: false }));
  // 2) Corredor vertical Oeste (bifurcação em X=380..540, Z=0..1500) ligando CPD, Suporte TI, Banheiros e Copa
  g.add(caixa(160, 1.8, 1340, 0xf7f3ea, 460, 0.9, 770, { contorno: false, sombra: false }));

  // Pisos diferenciados por ambiente (tamanhos assimétricos reais!)
  const pisoSetor = (w, d, x, z, cor) => g.add(arred(w, 1.6, d, 1, cor, x, 0.85, z, { sombra: false }));
  pisoSetor(370, 470, 190, 240, 0xd0d5e0);   // CPD / Sala Técnica (compacta: 3,8m x 4,8m)
  pisoSetor(370, 525, 190, 750, 0xf0e7d4);   // Suporte / Bancada TI (colada no CPD: 3,8m x 5,4m)
  pisoSetor(410, 465, 210, 1260, 0xe4eef4);  // Banheiros (4,2m x 4,8m)
  pisoSetor(1125, 745, 1110, 380, 0xe2eaf3); // Open-Space Corporativo amplo (11,4m x 7,6m)
  pisoSetor(705, 585, 2040, 300, 0xe8e4f0);  // Sala de Reunião Executiva (7,2m x 6,0m)
  pisoSetor(465, 545, 795, 1220, 0xf2ebe0);  // Copa (4,8m x 5,6m)
  pisoSetor(565, 545, 1330, 1220, 0xdcece2); // Sala Dev & Infra (5,8m x 5,6m)
  pisoSetor(765, 885, 2010, 1050, 0xf6eadc); // Recepção & Entrada Principal ampla (7,8m x 9,0m!)

  // ---------- 2. PAREDES EXTERNAS E ARQUITETURA ASSIMÉTRICA COM PORTAS ----------
  g.add(
    caixa(W, H, 12, 0xf6f1e6, W / 2, H / 2, -6),
    caixa(12, H, D, 0xf6f1e6, -6, H / 2, D / 2),
    caixa(W, 12, 3, 0x2b2f36, W / 2, 6, 1.5, { contorno: false }),
    caixa(3, 12, D, 0x2b2f36, 1.5, 6, D / 2, { contorno: false }),
  );

  // Sala Técnica / CPD (X: 0..380, Z: 0..480) — porta abrindo para o corredor vertical Oeste
  parede(g, 0, 480, 380, 480, { h: 225 });
  parede(g, 380, 0, 380, 480, { h: 225, porta: { pos: 375, larg: 88, aberta: -0.65 } });

  // Sala de Suporte TI (X: 0..380, Z: 480..1020) — colada no CPD, porta para o corredor Oeste
  parede(g, 0, 1020, 420, 1020, { h: 215 });
  parede(g, 380, 480, 380, 1020, { h: 215, porta: { pos: 380, larg: 90, aberta: -0.65 } });

  // Banheiros (X: 0..420, Z: 1020..1500) — duas portas para o corredor Oeste
  parede(g, 420, 1020, 420, D, {
    h: 220,
    porta: [
      { pos: 110, larg: 76, aberta: -0.35 },
      { pos: 340, larg: 76, aberta: -0.35 },
    ],
  });
  parede(g, 0, 1260, 290, 1260, { h: 195 }); // divisória entre cabine 1 e cabine 2

  // Open-Space Corporativo (X: 540..1680, Z: 0..760) — aberto com guarda-corpo de vidro baixo para o corredor
  parede(g, 540, 0, 540, 580, { h: 115, vidro: true });
  parede(g, 680, 760, 1460, 760, { h: 110, vidro: true });

  // Sala de Reunião Executiva (X: 1680..2400, Z: 0..600) — fechada em vidro com porta para a Recepção
  parede(g, 1680, 0, 1680, 600, { h: 220, vidro: true });
  parede(g, 1680, 600, W, 600, { h: 220, vidro: true, porta: { pos: 170, larg: 96, aberta: 0.55 } });

  // Copa (X: 560..1040, Z: 940..1500) — mureta baixa com abertura larga para o corredor principal
  parede(g, 560, 940, 560, D, { h: 205 });
  parede(g, 560, 940, 760, 940, { h: 115 });
  parede(g, 1040, 940, 1040, D, { h: 210 });

  // Sala Dev & Infra (X: 1040..1620, Z: 940..1500) — divisória de vidro com porta para o corredor principal
  parede(g, 1040, 940, 1620, 940, { h: 215, vidro: true, porta: { pos: 145, larg: 94, aberta: -0.6 } });
  parede(g, 1620, 940, 1620, D, { h: 215, vidro: true });

  // Entrada Principal da Recepção (porta dupla de vidro na borda Sul em Z=1494, X=1900..2160)
  g.add(
    caixa(10, 215, 10, 0x23263a, 1900, 107.5, 1492, { contorno: false }),
    caixa(10, 215, 10, 0x23263a, 2160, 107.5, 1492, { contorno: false }),
    caixa(270, 10, 10, 0x23263a, 2030, 215, 1492, { contorno: false }),
    // capacho de boas-vindas na entrada principal
    arred(210, 2, 90, 2, 0x3b4252, 2030, 2.2, 1430, { sombra: false }),
  );

  // ---------- 3. SALA TÉCNICA / CPD (Rack 19" + banco baterias + ONU/fibra + quadro elétrico + escada + cabos) ----------
  const rack = new THREE.Group();
  rack.position.set(115, 0, 145);
  for (const [dx, dz] of [[-46, -40], [46, -40], [-46, 40], [46, 40]]) {
    rack.add(caixa(8, 205, 8, 0x1b1e28, dx, 102.5, dz, { contorno: false }));
  }
  rack.add(
    arred(102, 8, 90, 2, 0x23263a, 0, 206, 0),
    arred(102, 8, 90, 2, 0x23263a, 0, 4, 0),
    caixa(96, 198, 4, 0x23263a, 0, 103, -42, { contorno: false }),
    arred(86, 13, 52, 1.5, 0x2f3545, 0, 182, 12), // Patch panel
    arred(86, 15, 62, 1.5, 0x3d3b8e, 0, 160, 8),  // Switch PoE
    caixa(56, 3, 2, 0x4ade80, -6, 160, 40, { contorno: false, sombra: false }),
    arred(86, 13, 56, 1.5, 0xc8641c, 0, 138, 10), // Firewall Dual WAN
    caixa(24, 3, 2, 0x4ade80, -20, 138, 39, { contorno: false, sombra: false }),
    arred(86, 26, 74, 1.5, 0x3b4254, 0, 104, 2),  // Servidor 2U
    arred(86, 22, 74, 1.5, 0x2f3545, 0, 74, 2),   // Storage NAS 2U
    arred(86, 34, 72, 2, 0x151822, 0, 32, 3),     // Nobreak 2U
    caixa(28, 10, 2, 0x38bdf8, 8, 36, 40, { contorno: false, sombra: false }),
  );
  for (let i = 0; i < 6; i++) {
    const px = -30 + i * 12;
    rack.add(caboCurvo([V(px, 182, 38), V(px, 171, 48), V(px, 160, 39)], 1.6, i % 3 === 0 ? 0xf4c44e : 0x4b83d6, 10));
  }
  g.add(rack);
  // 2º bastidor/banco externo de baterias + nobreak torre ao lado do rack principal
  g.add(
    arred(66, 138, 74, 3, 0x1d212e, 225, 69, 145),
    caixa(44, 4, 2, 0x4ade80, 225, 118, 183, { contorno: false, sombra: false }),
    arred(44, 18, 2, 1, 0x111827, 225, 98, 183, { contorno: false }),
    // Calha vertical metálica subindo do topo do rack até a eletrocalha
    caixa(28, 46, 18, 0x9aa2b2, 115, 228, 145, { contorno: false }),
    // Caixa óptica da operadora (DIO / ONU branca) na parede traseira + fibra amarela indo ao rack
    arred(36, 44, 14, 2, 0xf4f2ec, 295, 148, 12),
    caixa(18, 3, 2, 0x4ade80, 295, 136, 20, { contorno: false, sombra: false }),
    caboCurvo([V(295, 126, 16), V(295, 95, 28), V(240, 120, 65), V(158, 138, 145)], 1.6, 0xf4c44e, 18),
    // Quadro elétrico / disjuntores na parede esquerda com eletroduto descendo ao nobreak
    arred(14, 62, 46, 2, 0xd8dce3, 10, 145, 235),
    caixa(3, 52, 36, 0x9ca3af, 18, 145, 235, { contorno: false }),
    caixa(6, 115, 6, 0x4b5563, 12, 60, 235, { contorno: false }),
    // Suporte na parede esquerda com patch cords coloridos pendurados
    arred(12, 8, 54, 1, 0x2b2f36, 10, 142, 335),
    caboCurvo([V(14, 140, 320), V(18, 95, 320), V(14, 140, 326)], 1.7, 0x4b83d6, 10),
    caboCurvo([V(14, 140, 336), V(18, 90, 336), V(14, 140, 342)], 1.7, 0xf4c44e, 10),
    caboCurvo([V(14, 140, 350), V(18, 98, 350), V(14, 140, 356)], 1.7, 0x3f9b5a, 10),
    // Escada dobrável de alumínio encostada na parede sul da sala do rack
    caixa(5, 145, 5, 0xbcc4d0, 80, 72, 456, { contorno: false }),
    caixa(5, 145, 5, 0xbcc4d0, 126, 72, 456, { contorno: false }),
    caixa(46, 3, 6, 0xbcc4d0, 103, 32, 456, { contorno: false }),
    caixa(46, 3, 6, 0xbcc4d0, 103, 64, 456, { contorno: false }),
    caixa(46, 3, 6, 0xbcc4d0, 103, 96, 456, { contorno: false }),
    caixa(46, 3, 6, 0xbcc4d0, 103, 128, 456, { contorno: false }),
    // Ar-condicionado split na parede esquerda
    arred(16, 26, 95, 5, 0xf2efe8, 10, 224, 320),
  );

  // ---------- 4. SALA DE SUPORTE / BANCADA TI (Bancada em L + pegboard ferramentas + PC aberto + alicate + notebooks + caixas) ----------
  const banc = new THREE.Group();
  banc.position.set(175, 0, 585);
  banc.add(
    // Tampo principal + braço lateral em L (onde ficam notebooks na fila de manutenção)
    arred(265, 7, 104, 2.5, 0xe0cca6, 0, 78, 0),
    arred(86, 7, 150, 2.5, 0xe0cca6, -90, 78, 122),
    caixa(7, 76, 7, 0x2b2f36, -122, 38, -42, { contorno: false }),
    caixa(7, 76, 7, 0x2b2f36, 122, 38, -42, { contorno: false }),
    caixa(7, 76, 7, 0x2b2f36, -122, 38, 185, { contorno: false }),
    caixa(7, 76, 7, 0x2b2f36, 122, 38, 42, { contorno: false }),
    // Manta ESD azul-acinzentada + PC aberto (placa-mãe + cooler + fonte ATX)
    arred(138, 2, 78, 1, 0x4d6b84, -40, 82.5, 4, { sombra: false }),
    arred(58, 16, 48, 2, 0x23263a, -62, 91, -4),
    caixa(44, 3, 34, 0x2f7d4a, -62, 100, -4, { contorno: false }),
    cil(9, 9, 6, 0x9aa2b2, -66, 104, -6, 12),
    // Multímetro amarelo + alicate de crimpar azul + chave Phillips + potinho de parafusos
    arred(19, 8, 30, 2.5, 0xf4c44e, 2, 86, 12),
    caixa(13, 1.5, 10, 0x9ab8a0, 2, 90.5, 6, { contorno: false, sombra: false }),
    arred(22, 4, 9, 1.5, 0x2563eb, -18, 84.5, 28), // alicate crimpar azul
    arred(24, 3, 3, 1, 0xf4c44e, -45, 84, 30),   // chave Phillips
    cil(6, 6, 6, 0xcbd5e1, -78, 86, 26, 12),     // potinho parafusos
    // Monitor GLPI + segundo monitor de diagnóstico
    arred(62, 36, 3.5, 1.5, 0x1f232e, 78, 107, -22),
    cil(3, 3, 18, 0x23263a, 78, 88, -22, 10),
    // 2 notebooks aguardando manutenção no braço L da bancada + fonte ATX solta
    arred(34, 4, 24, 1, 0x2b2f36, -92, 83.5, 95),
    arred(34, 4, 24, 1, 0x4b5563, -92, 87.5, 95),
    arred(28, 16, 26, 2, 0x1f232e, -88, 90, 152), // fonte ATX avulsa
  );
  const telaGlpi = new THREE.Mesh(new THREE.PlaneGeometry(56, 30), telas.glpi);
  telaGlpi.position.set(78, 107, -20);
  banc.add(telaGlpi);
  g.add(banc);

  // Quadro perfurado de ferramentas (pegboard) na parede atrás da bancada (Z=490)
  g.add(
    arred(150, 68, 4, 2, 0x374151, 165, 152, 492),
    arred(6, 26, 4, 1, 0x2563eb, 118, 156, 496), // alicate pendurado
    arred(5, 32, 3, 1, 0xf4c44e, 140, 154, 496), // chave de fenda
    arred(5, 28, 3, 1, 0xc8423a, 156, 156, 496), // chave Phillips
    arred(16, 22, 5, 1.5, 0xf4c44e, 192, 154, 496), // testador de cabo
    // Maleta de ferramentas vermelha no chão ao lado da bancada
    arred(46, 24, 28, 3, 0xb91c1c, 325, 12, 665),
    arred(18, 4, 6, 1, 0x1f232e, 325, 26, 665),
    // Pilha de caixas de papelão (monitores/peças novas) no canto
    arred(54, 40, 44, 2, 0xc49a6c, 275, 20, 955),
    arred(46, 32, 38, 2, 0xd4ae82, 275, 56, 955),
  );
  montarEstantePecas(g, 110, 955, 0);

  // ---------- 5. BANHEIROS (2 cabines + bancada com cubas + espelho + dispenser de papel) ----------
  g.add(
    arred(46, 8, 170, 2, 0xf4f2ee, 345, 82, 1135),
    caixa(40, 78, 164, 0xd8d2c6, 345, 40, 1135, { contorno: false }),
    cil(15, 12, 10, 0xffffff, 345, 88, 1095, 16),
    cil(15, 12, 10, 0xffffff, 345, 88, 1175, 16),
    arred(3, 68, 150, 1, 0xc7dce8, 412, 146, 1135), // espelho na parede
    arred(12, 28, 22, 2, 0xf8fafc, 408, 134, 1235), // dispenser papel toalha
    cil(12, 10, 26, 0x9ca3af, 345, 13, 1245, 12),   // lixeira banheiro
    arred(36, 40, 44, 6, 0xfafafa, 70, 22, 1130),
    arred(16, 44, 38, 4, 0xf4f4f4, 38, 58, 1130),
    arred(36, 40, 44, 6, 0xfafafa, 70, 22, 1380),
    arred(16, 44, 38, 4, 0xf4f4f4, 38, 58, 1380),
  );

  // ---------- 6. OPEN-SPACE CORPORATIVO (Financeiro VLAN 10 + armário divisor + Operação VLAN 20 + Impressora) ----------
  // Ilha Financeiro (esquerda)
  montarEstacao(g, 710, 160, { corFaixa: 0x4b83d6, matTela: telas.planilha });
  montarEstacao(g, 905, 160, { corFaixa: 0x4b83d6, matTela: telas.planilha });
  montarEstacao(g, 710, 430, { corFaixa: 0x4b83d6, matTela: telas.planilha, rotY: Math.PI });
  montarEstacao(g, 905, 430, { corFaixa: 0x4b83d6, matTela: telas.planilha, rotY: Math.PI });

  // Armários baixos dividindo Financeiro de Operação sem parede (estilo open-space real!)
  montarArmario(g, 1095, 220, 150, 44, Math.PI / 2);
  montarArmario(g, 1095, 410, 150, 44, Math.PI / 2);
  montarPlanta(g, 1095, 575, 1.0);

  // Ilha Operação (direita) + Ilha de Impressão de rede perto do corredor
  montarEstacao(g, 1295, 160, { corFaixa: 0x2b8a78, matTela: telas.planilha });
  montarEstacao(g, 1490, 160, { corFaixa: 0x2b8a78, matTela: telas.planilha });
  montarEstacao(g, 1295, 430, { corFaixa: 0x2b8a78, matTela: telas.planilha, rotY: Math.PI });
  // Impressora multifuncional de rede + resmas de papel A4 empilhadas
  g.add(
    arred(92, 68, 68, 3, 0xd8cbb4, 1545, 34, 545),
    arred(68, 36, 52, 4, 0xf4f1ea, 1545, 86, 545),
    arred(60, 7, 44, 2, 0x23263a, 1545, 106, 543),
    caixa(66, 3, 2, 0x2b8a78, 1545, 72, 572, { contorno: false, sombra: false }),
    // resmas de papel A4
    arred(30, 14, 22, 1, 0xffffff, 1545, 8, 488),
    arred(30, 14, 22, 1, 0xf1f5f9, 1545, 22, 488),
  );

  // ---------- 7. SALA DE REUNIÃO EXECUTIVA (grande: mesa 8 lugares + tapete + TV 75" + notebook + cabo HDMI) ----------
  g.add(
    arred(430, 1.8, 250, 6, 0xd9d2e6, 2040, 1.8, 330, { sombra: false }), // tapete sob a mesa
    arred(360, 6, 138, 10, 0xd8c29d, 2040, 74, 330),
    caixa(10, 72, 92, 0x2b2f36, 1920, 36, 330, { contorno: false }),
    caixa(10, 72, 92, 0x2b2f36, 2160, 36, 330, { contorno: false }),
    arred(38, 3, 20, 1, 0x23263a, 2040, 77.5, 330), // caixa central HDMI/tomadas
    arred(36, 2, 26, 1, 0x2b2f36, 1960, 78, 330),   // notebook ligado no HDMI
    arred(36, 24, 2, 1, 0x2b2f36, 1960, 90, 317),
  );
  // 8 cadeiras (3 de cada lado + 2 nas cabeceiras)
  for (const cx of [1940, 2040, 2140]) {
    montarCadeira(g, cx, 232, Math.PI, 0x45506b);
    montarCadeira(g, cx, 428, 0, 0x45506b);
  }
  montarCadeira(g, 1830, 330, -Math.PI / 2, 0x45506b);
  montarCadeira(g, 2250, 330, Math.PI / 2, 0x45506b);
  // TV 75" na parede + barra de videoconferência + aparador + jarra na mesa + cabo HDMI
  g.add(
    arred(190, 104, 6, 3, 0x1b1e28, 2040, 154, 8),
    arred(76, 8, 8, 2, 0x23263a, 2040, 94, 12), // soundbar / câmera videoconferência
    arred(165, 48, 38, 3, 0xe2d5be, 2040, 24, 32),
    cil(7, 8, 18, 0x93c5fd, 2110, 86, 330, 12), // jarra de água na mesa
    cil(3.5, 3, 9, 0xdbeafe, 2128, 81.5, 322, 10),
    cil(3.5, 3, 9, 0xdbeafe, 2128, 81.5, 338, 10),
  );
  const tvReuniao = new THREE.Mesh(new THREE.PlaneGeometry(178, 94), telas.reuniao);
  tvReuniao.position.set(2040, 154, 12);
  g.add(tvReuniao);
  g.add(
    caboCurvo([V(1978, 79, 330), V(2028, 79, 330), V(2040, 74, 330), V(2040, 8, 330), V(2040, 8, 25), V(2040, 118, 12)], 2.3, 0x23263a, 24),
  );
  montarPlanta(g, 2330, 90, 1.1);

  // ---------- 8. COPA / COZINHA (geladeira inox, bancada com pia/micro-ondas/cafeteira, bebedouro, mesa redonda) ----------
  g.add(
    arred(74, 180, 70, 5, 0xc8cfd8, 625, 90, 1425), // geladeira inox
    caixa(68, 2, 2, 0x5c6470, 625, 126, 1389, { contorno: false }),
    arred(4, 28, 4, 1, 0x2b2f36, 654, 152, 1388),
    arred(4, 34, 4, 1, 0x2b2f36, 654, 96, 1388),
    arred(265, 86, 62, 3, 0xe8e1d3, 835, 43, 1430), // bancada pia
    arred(268, 6, 65, 2, 0x3b404c, 835, 88, 1430),
    arred(54, 4, 38, 1, 0x9aa4b2, 775, 91, 1430),
    arred(48, 30, 34, 3, 0x23263a, 875, 106, 1430),  // micro-ondas
    caixa(30, 18, 2, 0x384252, 868, 106, 1412, { contorno: false }),
    arred(22, 28, 24, 3, 0xc8423a, 932, 105, 1430), // cafeteira
    arred(220, 52, 34, 3, 0xe8e1d3, 835, 185, 1455), // armário aéreo acima da pia
    cil(14, 13, 38, 0xb8c0cc, 995, 19, 1425, 14),    // lixeira inox com pedal
    arred(42, 92, 42, 4, 0xf2efe8, 610, 46, 1005),   // bebedouro
    cil(14, 14, 34, 0x93c5fd, 610, 109, 1005, 14),
    cil(58, 58, 5, 0xe4d2b0, 825, 74, 1175, 24),    // mesa redonda
    cil(6, 8, 72, 0x2b2f36, 825, 36, 1175, 12),
  );
  montarCadeira(g, 825, 1090, Math.PI, 0xc87f3a);
  montarCadeira(g, 825, 1260, 0, 0xc87f3a);
  montarCadeira(g, 740, 1175, -Math.PI / 2, 0xc87f3a);
  montarCadeira(g, 910, 1175, Math.PI / 2, 0xc87f3a);

  // ---------- 9. SALA DEV & INFRA (fechada em vidro: 3 estações duplas + quadro branco + TV Zabbix) ----------
  montarEstacao(g, 1185, 1345, { corFaixa: 0x2f9e44, matTela: telas.zabbix, doisMonitores: true, rotY: Math.PI });
  montarEstacao(g, 1370, 1345, { corFaixa: 0x2f9e44, matTela: telas.terminal, doisMonitores: true, rotY: Math.PI });
  montarEstacao(g, 1525, 1120, { corFaixa: 0x2f9e44, matTela: telas.terminal, notebook: true, rotY: -Math.PI / 2 });
  // Quadro branco + TV Zabbix na parede lateral esquerda da sala Dev
  g.add(arred(6, 78, 165, 2, 0xffffff, 1052, 148, 1220));
  g.add(arred(6, 52, 88, 2, 0x1b1e28, 1612, 142, 1340));
  const tvZab = new THREE.Mesh(new THREE.PlaneGeometry(80, 44), telas.zabbix);
  tvZab.rotation.y = -Math.PI / 2;
  tvZab.position.set(1608, 142, 1340);
  g.add(tvZab);

  // ---------- 10. RECEPÇÃO & ENTRADA PRINCIPAL AMPLA (7,8m x 9m!) ----------
  // Parede ripada decorativa com letreiro BANCADA atrás do balcão
  g.add(arred(240, 155, 10, 3, 0x7c5834, 1980, 115, 622));
  const logoRec = new THREE.Mesh(new THREE.PlaneGeometry(224, 134), telas.logoParede);
  logoRec.position.set(1980, 118, 628);
  g.add(logoRec);
  // Balcão grande de recepção em L
  g.add(
    arred(260, 98, 60, 4, 0xe2d2b6, 1980, 49, 825),
    arred(60, 98, 130, 4, 0xe2d2b6, 1880, 49, 760),
    caixa(256, 5, 2, 0xe07b24, 1980, 93, 856, { contorno: false, sombra: false }),
  );
  // Lounge de espera amplo com tapete, sofá, 2 poltronas e mesinha
  g.add(
    arred(360, 1.8, 340, 6, 0xe9d8c3, 2145, 1.8, 1155, { sombra: false }),
    arred(76, 36, 110, 4, 0xd8c6a6, 2145, 18, 1155),
  );
  montarSofa(g, 2295, 1155, -Math.PI / 2, 210);
  montarPoltrona(g, 2145, 1015, 0);
  montarPoltrona(g, 2145, 1295, Math.PI);
  // TV de boas-vindas na parede de vidro da sala Dev voltada para a Recepção
  g.add(arred(6, 58, 102, 2, 0x1b1e28, 1628, 140, 1150));
  const tvRec = new THREE.Mesh(new THREE.PlaneGeometry(94, 50), telas.tvRecepcao);
  tvRec.rotation.y = Math.PI / 2;
  tvRec.position.set(1632, 140, 1150);
  g.add(tvRec);
  montarPlanta(g, 1720, 1410, 1.25);
  montarPlanta(g, 2320, 680, 1.15);
  montarPlanta(g, 2320, 1410, 1.2);

  // Extintor no entroncamento dos corredores
  g.add(
    cil(9, 9, 38, 0xc8423a, 548, 96, 772, 12),
    cil(4, 4, 8, 0x23263a, 548, 118, 772, 8),
  );

  // ---------- CAMADA OPCIONAL: ELETROCALHA E CABOS ACOMPANHANDO A BIFURCAÇÃO ----------
  camadas.cabos.add(
    caixa(36, 6, 860, 0x9aa2b2, 460, 248, 430, { contorno: false }),  // ramo vertical saindo do CPD
    caixa(1560, 6, 38, 0x9aa2b2, 1220, 248, 850, { contorno: false }), // ramo principal até a Recepção
    caboCurvo([V(135, 205, 155), V(460, 250, 155), V(460, 250, 850), V(1980, 250, 850), V(1980, 250, 1080)], 3.2, 0x5753c9, 32),
    caboCurvo([V(148, 205, 155), V(448, 248, 155), V(448, 248, 240), V(905, 248, 240)], 2.6, 0x4b83d6, 24),
    caboCurvo([V(160, 205, 155), V(472, 248, 155), V(472, 248, 862), V(1370, 248, 862), V(1370, 248, 1260)], 2.6, 0x2f9e44, 28),
  );
  camadas.cabos.visible = mostrarCabos;
  g.add(camadas.cabos);

  // ---------- CAMADA OPCIONAL: ACCESS POINTS DE TETO (Recepção + Reunião) ----------
  const addAp = (x, z, cor) => {
    const ap = new THREE.Group();
    ap.position.set(x, 252, z);
    ap.add(cil(28, 30, 9, 0xf6f3eb, 0, 0, 0, 28));
    const led = new THREE.Mesh(new THREE.TorusGeometry(14, 1.8, 6, 28), new THREE.MeshBasicMaterial({ color: 0x5753c9 }));
    led.rotation.x = Math.PI / 2;
    led.position.y = -4.8;
    ap.add(led);
    camadas.wifi.add(ap);
    const anel = new THREE.Mesh(
      new THREE.RingGeometry(210, 217, 48),
      new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false }),
    );
    anel.rotation.x = -Math.PI / 2;
    anel.position.set(x, 2.1, z);
    camadas.wifi.add(anel);
  };
  addAp(1980, 1080, 0xe07b24);
  addAp(2040, 330, 0x7e57c2);
  camadas.wifi.visible = mostrarWifi;
  g.add(camadas.wifi);

  // ---------- CAMADA OPCIONAL: COLEGAS TRABALHANDO E CIRCULANDO ----------
  // Financeiro (3 colegas)
  montarPessoa(camadas.colegas, 710, 215, { corCamisa: 0x8ea4c4, corCabelo: 0x4a3525, sentado: true, rotY: Math.PI });
  montarPessoa(camadas.colegas, 710, 375, { corCamisa: 0x7c8a9e, corCabelo: 0x3b2a20, sentado: true, rotY: 0 });
  montarPessoa(camadas.colegas, 905, 375, { corCamisa: 0x9aa4b2, corPele: 0xc98f65, sentado: true, rotY: 0 });
  // Operação (3 colegas)
  montarPessoa(camadas.colegas, 1295, 215, { corCamisa: 0x8aa39d, sentado: true, rotY: Math.PI });
  montarPessoa(camadas.colegas, 1490, 215, { corCamisa: 0x9aa4b2, corPele: 0xbc825b, sentado: true, rotY: Math.PI });
  montarPessoa(camadas.colegas, 1295, 375, { corCamisa: 0x7e9491, corCabelo: 0x4a3321, sentado: true, rotY: 0 });
  // Sala Dev (2 colegas)
  montarPessoa(camadas.colegas, 1185, 1290, { corCamisa: 0x7a8d82, corPele: 0xd69f78, sentado: true, rotY: 0 });
  montarPessoa(camadas.colegas, 1470, 1120, { corCamisa: 0x8c96a4, corCabelo: 0x5c3c24, sentado: true, rotY: Math.PI / 2 });
  // Sala de Reunião (3 colegas em reunião!)
  montarPessoa(camadas.colegas, 1940, 232, { corCamisa: 0x6f7b94, corCabelo: 0x2c241f, sentado: true, rotY: 0 });
  montarPessoa(camadas.colegas, 2140, 232, { corCamisa: 0x7e8ba3, corPele: 0xd8a07a, sentado: true, rotY: 0 });
  montarPessoa(camadas.colegas, 2040, 428, { corCamisa: 0x8a799e, corPele: 0xd49c74, sentado: true, rotY: Math.PI });
  // Copa (1 colega tomando café!)
  montarPessoa(camadas.colegas, 825, 1090, { corCamisa: 0x9e8b76, corCabelo: 0x4b3222, sentado: true, rotY: 0 });
  // Recepção (recepcionista atrás do balcão + visitante esperando no sofá)
  montarPessoa(camadas.colegas, 1980, 760, { corCamisa: 0x6b7280, corCabelo: 0x3b261d, sentado: false, rotY: 0 });
  montarPessoa(camadas.colegas, 2285, 1150, { corCamisa: 0x8f99ad, corPele: 0xd8a47f, sentado: true, rotY: -Math.PI / 2 });

  camadas.colegas.visible = mostrarColegas;
  g.add(camadas.colegas);

  return { objeto: g, camadas };
}
