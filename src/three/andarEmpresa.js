// Andar de escritório pequeno em 3D (18m x 11m em cm) dividido em 4 ambientes:
// sala técnica com rack, ADM/Financeiro (VLAN 10), Operação/Equipe (VLAN 20) e Recepção/Visitantes (VLAN 30),
// além de 2 access points no teto ligados por cabos PoE/trunk até o switch.
import * as THREE from 'three';
import { malha } from './pecas.js';
import { etiqueta } from './cena.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Dimensões do andar em cm (18m x 11m, pé-direito 2,9m)
const W = 1800, D = 1100, H = 290;

// Cores das VLANs consistentes com o simulador de VLAN
const COR = {
  v10: 0x5b8fd6,    // ADM / Financeiro (azul)
  v20: 0x3f9b5a,    // Operação / Equipe (verde)
  v30: 0xe8862a,    // Recepção / Visitantes (laranja/amarelo)
  trunk: 0x5753c9,  // Cabos trunk / PoE (roxo do Bancada)
  rack: 0x2b2f36,
};

function caixa(w, h, d, cor, x, y, z, o) {
  const g = malha(new THREE.BoxGeometry(w, h, d), cor, o);
  g.position.set(x, y, z);
  return g;
}

// Registra todos os Mesh/LineSegments de um objeto para poder destacar ou atenuar por VLAN.
// Clona materiais de contorno compartilhados (como o matLinha de pecas.js) para não afetar outros setores.
function registrarGrupo(lista, obj) {
  obj.traverse(o => {
    if (o.isMesh || o.isLineSegments) {
      if (o.isLineSegments && o.material && !o.material.userData.proprio) {
        o.material = o.material.clone();
        o.material.userData.proprio = true;
      }
      const mats = [].concat(o.material);
      mats.forEach(m => {
        if (m.userData.opOrig === undefined) {
          m.userData.opOrig = m.opacity ?? 1;
          m.userData.transpOrig = !!m.transparent;
        }
      });
      lista.push(o);
    }
  });
}

// Mesa de trabalho com monitor, gabinete/notebook, cadeira e indicador de cor da VLAN
function montarMesa(pai, x, z, corVlan, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  // tampo e pés
  g.add(
    caixa(150, 4, 72, 0xdfd0b4, 0, 74, 0),
    caixa(4, 72, 66, 0xbba887, -70, 36, 0, { contorno: false }),
    caixa(4, 72, 66, 0xbba887, 70, 36, 0, { contorno: false }),
  );
  // faixa fina na frente da mesa indicando a VLAN
  g.add(caixa(150, 3.5, 2, corVlan, 0, 74, 36.5, { contorno: false, sombra: false }));
  // monitor + base
  g.add(
    caixa(56, 34, 3, 0x2b2f36, 0, 102, -18),
    caixa(50, 28, 1, corVlan, 0, 102, -16, { contorno: false, sombra: false }),
    caixa(6, 14, 6, 0x2b2f36, 0, 82, -18, { contorno: false }),
    caixa(26, 2, 14, 0x2b2f36, 0, 77, -18, { contorno: false }),
  );
  // teclado e gabinete compacto
  g.add(
    caixa(38, 1.8, 14, 0x3a3f4a, -4, 77, 8, { contorno: false, sombra: false }),
    caixa(16, 34, 36, 0x2b2f36, 52, 93, -8),
  );
  // cadeira
  g.add(
    caixa(46, 5, 46, 0x3a3f4a, 0, 46, 56, { contorno: false }),
    caixa(44, 42, 6, 0x3a3f4a, 0, 68, 76, { contorno: false }),
    caixa(6, 44, 6, 0x23263a, 0, 22, 56, { contorno: false, sombra: false }),
  );
  pai.add(g);
  return g;
}

// Impressora de rede em uma bancada compacta
function montarImpressora(pai, x, z, corVlan) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  // mesinha de apoio
  g.add(caixa(86, 68, 66, 0xd9cdb8, 0, 34, 0));
  // corpo da impressora multifuncional
  g.add(
    caixa(64, 34, 52, 0xf2efe8, 0, 85, 0),
    caixa(58, 6, 44, 0x2b2f36, 0, 105, -2),
    caixa(36, 2, 18, 0xffffff, 0, 78, 30, { contorno: false }),
    caixa(64, 3, 2, corVlan, 0, 70, 26.5, { contorno: false, sombra: false }),
  );
  pai.add(g);
  return g;
}

// Cabo liso seguindo uma sequência de pontos
function caboPoligonal(pts, cor, raio = 3.2) {
  const curva = new THREE.CurvePath();
  for (let i = 1; i < pts.length; i++) curva.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
  const geo = new THREE.TubeGeometry(curva, pts.length * 14, raio, 8);
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: cor }));
  m.castShadow = false;
  return m;
}

// Cabo trunk/PoE com aparência tracejada (roxo alternado com anéis claros)
function caboTrunkTracejado(pts, raio = 4.2) {
  const g = new THREE.Group();
  const curva = new THREE.CurvePath();
  for (let i = 1; i < pts.length; i++) curva.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
  const total = curva.getLength();
  const passo = 38;
  const n = Math.max(4, Math.floor(total / passo));
  for (let i = 0; i < n; i++) {
    const u0 = i / n;
    const u1 = Math.min(1, (i + 0.62) / n);
    const p0 = curva.getPointAt(u0);
    const p1 = curva.getPointAt(u1);
    const seg = new THREE.LineCurve3(p0, p1);
    const cor = i % 2 === 0 ? COR.trunk : 0x8f8be8;
    const m = new THREE.Mesh(
      new THREE.TubeGeometry(seg, 2, raio, 8),
      new THREE.MeshLambertMaterial({ color: cor }),
    );
    g.add(m);
  }
  return g;
}

// Access point de teto + cúpula sutil de cobertura
function montarAP(pai, pos, raioDomo, corDomo) {
  const g = new THREE.Group();
  const ap = new THREE.Group();
  ap.position.copy(pos);
  ap.add(malha(new THREE.CylinderGeometry(28, 30, 9, 32), 0xf5f2ea));
  const led = new THREE.Mesh(
    new THREE.TorusGeometry(15, 1.6, 6, 32),
    new THREE.MeshBasicMaterial({ color: COR.trunk }),
  );
  led.rotation.x = Math.PI / 2;
  led.position.y = -4.8;
  ap.add(led);
  g.add(ap);

  const cup = new THREE.Mesh(
    new THREE.SphereGeometry(raioDomo, 36, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: corDomo, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide }),
  );
  cup.position.copy(pos);
  g.add(cup);

  const rChao = Math.sqrt(Math.max(100, raioDomo * raioDomo - pos.y * pos.y));
  const anel = new THREE.Mesh(
    new THREE.RingGeometry(rChao - 7, rChao, 56),
    new THREE.MeshBasicMaterial({ color: corDomo, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }),
  );
  anel.rotation.x = -Math.PI / 2;
  anel.position.set(pos.x, 2, pos.z);
  g.add(anel);

  pai.add(g);
  return { grupo: g, ap, cup, anel };
}

export function montarAndarEmpresa(cena) {
  const g = new THREE.Group();
  const grupos = { '10': [], '20': [], '30': [], trunk: [] };
  const rotulos = [];

  // ---------- estrutura do andar (piso base, paredes do fundo/esquerda e moldura do teto) ----------
  g.add(caixa(W, 4, D, 0xefe9dc, W / 2, -2, D / 2, { contorno: false }));
  // paredes externas de trás e da esquerda (em corte, para não tampar a câmera)
  g.add(
    caixa(W, H, 10, 0xf6f1e6, W / 2, H / 2, -5),
    caixa(10, H, D, 0xf6f1e6, -5, H / 2, D / 2),
  );
  // moldura sutil do teto
  const molduraTeto = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(W, 0.2, D)),
    new THREE.LineBasicMaterial({ color: 0xa4a9b3 }),
  );
  molduraTeto.position.set(W / 2, H, D / 2);
  g.add(molduraTeto);

  // divisórias internas (meia-altura + vidro sutil) para enxergar todos os setores
  const matVidro = new THREE.MeshLambertMaterial({ color: 0xc2d8e8, transparent: true, opacity: 0.22, depthWrite: false });
  const matBordaVidro = new THREE.LineBasicMaterial({ color: 0x7c8a96 });
  const divisoria = (w, d, x, z, h = H) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(geo, matVidro);
    m.position.set(x, h / 2, z);
    g.add(m);
    const b = new THREE.LineSegments(new THREE.EdgesGeometry(geo), matBordaVidro);
    b.position.copy(m.position);
    g.add(b);
  };
  // separa sala técnica (x=360) do ADM
  divisoria(8, 390, 360, 195, H);
  // separa sala técnica + ADM (z=520) da Recepção (com vão de passagem)
  divisoria(360, 8, 180, 520, H);
  divisoria(520, 8, 660, 520, 120);
  // separa ADM/Recepção (x=1080) da Operação (com passagem no meio)
  divisoria(8, 420, 1080, 210, 120);
  divisoria(8, 420, 1080, 890, 120);

  // eletrocalha principal no alto (correndo do rack pelo corredor)
  g.add(
    caixa(1260, 8, 26, 0xc8cbd3, 760, H - 36, 480, { sombra: false }),
    caixa(26, 8, 440, 0xc8cbd3, 190, H - 36, 260, { sombra: false }),
  );

  // ---------- 1. SALA TÉCNICA (x: 0..360, z: 0..520) ----------
  g.add(caixa(352, 1.5, 512, 0xdad7cf, 180, 0.8, 260, { contorno: false, sombra: false }));

  const rackG = new THREE.Group();
  const RX = 120, RZ = 120, RW = 84, RD = 82, RH = 190;
  // estrutura do mini rack
  rackG.add(
    caixa(RW, RH, RD, COR.rack, RX, RH / 2, RZ),
    // patch panel
    caixa(RW - 10, 14, 6, 0xd9dbe0, RX, 162, RZ + RD / 2 + 1),
    // switch gerenciável PoE
    caixa(RW - 10, 16, 6, 0xe9e9ec, RX, 138, RZ + RD / 2 + 1),
    // firewall / roteador corporativo
    caixa(RW - 14, 16, 6, COR.trunk, RX, 110, RZ + RD / 2 + 1),
    // servidor / gravador + nobreak na base
    caixa(RW - 10, 26, 6, 0x3b404d, RX, 72, RZ + RD / 2 + 1),
    caixa(RW - 10, 32, 6, 0x1c1d22, RX, 28, RZ + RD / 2 + 1),
  );
  // LEDs do switch e firewall
  for (let i = 0; i < 8; i++) {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 2.5, 1.5),
      new THREE.MeshBasicMaterial({ color: i < 6 ? 0x6fd16a : 0xf5c84b }),
    );
    led.position.set(RX - 28 + i * 8, 139, RZ + RD / 2 + 4.5);
    rackG.add(led);
  }
  g.add(rackG);
  registrarGrupo(grupos.trunk, rackG);

  // cabo trunk curto ligando switch ao firewall no rack
  const caboSwFw = caboTrunkTracejado([
    V(RX + 24, 138, RZ + RD / 2 + 8),
    V(RX + 38, 138, RZ + RD / 2 + 16),
    V(RX + 38, 110, RZ + RD / 2 + 16),
    V(RX + 24, 110, RZ + RD / 2 + 8),
  ], 3.2);
  g.add(caboSwFw);
  registrarGrupo(grupos.trunk, caboSwFw);

  const pontoRack = V(RX, RH, RZ);

  // ---------- 2. ADM / FINANCEIRO (VLAN 10, azul) x: 360..1080, z: 0..520 ----------
  const admG = new THREE.Group();
  const tapete10 = new THREE.Mesh(
    new THREE.PlaneGeometry(680, 480),
    new THREE.MeshBasicMaterial({ color: COR.v10, transparent: true, opacity: 0.14, depthWrite: false }),
  );
  tapete10.rotation.x = -Math.PI / 2;
  tapete10.position.set(720, 1.2, 260);
  admG.add(tapete10);
  const borda10 = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(680, 1, 480)),
    new THREE.LineBasicMaterial({ color: COR.v10 }),
  );
  borda10.position.set(720, 1.5, 260);
  admG.add(borda10);

  const mesasAdm = [[500, 170], [720, 170], [940, 170]];
  for (const [mx, mz] of mesasAdm) {
    montarMesa(admG, mx, mz, COR.v10, 0);
    // cabo azul saindo do rack pela eletrocalha até a mesa
    admG.add(caboPoligonal([
      V(pontoRack.x, pontoRack.y, pontoRack.z),
      V(190, H - 36, 120),
      V(190, H - 36, 476),
      V(mx, H - 36, 476),
      V(mx, H - 36, mz - 36),
      V(mx, 74, mz - 36),
    ], COR.v10, 3.2));
  }
  g.add(admG);
  registrarGrupo(grupos['10'], admG);

  // ---------- 3. OPERAÇÃO / EQUIPE (VLAN 20, verde) x: 1080..1800, z: 0..1100 ----------
  const opG = new THREE.Group();
  const tapete20 = new THREE.Mesh(
    new THREE.PlaneGeometry(680, 1040),
    new THREE.MeshBasicMaterial({ color: COR.v20, transparent: true, opacity: 0.14, depthWrite: false }),
  );
  tapete20.rotation.x = -Math.PI / 2;
  tapete20.position.set(1440, 1.2, 550);
  opG.add(tapete20);
  const borda20 = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(680, 1, 1040)),
    new THREE.LineBasicMaterial({ color: COR.v20 }),
  );
  borda20.position.set(1440, 1.5, 550);
  opG.add(borda20);

  const mesasOp = [[1260, 230], [1560, 230], [1260, 740], [1560, 740]];
  for (const [mx, mz] of mesasOp) {
    montarMesa(opG, mx, mz, COR.v20, 0);
    opG.add(caboPoligonal([
      V(pontoRack.x, pontoRack.y, pontoRack.z),
      V(190, H - 36, 120),
      V(190, H - 36, 484),
      V(mx, H - 36, 484),
      V(mx, H - 36, mz - 36),
      V(mx, 74, mz - 36),
    ], COR.v20, 3.2));
  }
  // impressora de rede da equipe
  montarImpressora(opG, 1690, 480, COR.v20);
  opG.add(caboPoligonal([
    V(pontoRack.x, pontoRack.y, pontoRack.z),
    V(190, H - 36, 120),
    V(190, H - 36, 484),
    V(1690, H - 36, 484),
    V(1690, 82, 484),
  ], COR.v20, 3.2));

  g.add(opG);
  registrarGrupo(grupos['20'], opG);

  // ---------- 4. RECEPÇÃO / VISITANTES (VLAN 30, laranja/amarelo) x: 0..1080, z: 520..1100 ----------
  const recG = new THREE.Group();
  const tapete30 = new THREE.Mesh(
    new THREE.PlaneGeometry(1020, 520),
    new THREE.MeshBasicMaterial({ color: COR.v30, transparent: true, opacity: 0.14, depthWrite: false }),
  );
  tapete30.rotation.x = -Math.PI / 2;
  tapete30.position.set(530, 1.2, 810);
  recG.add(tapete30);
  const borda30 = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1020, 1, 520)),
    new THREE.LineBasicMaterial({ color: COR.v30 }),
  );
  borda30.position.set(530, 1.5, 810);
  recG.add(borda30);

  // balcão de recepção
  recG.add(
    caixa(260, 102, 68, 0xe3d6bc, 260, 51, 670),
    caixa(266, 6, 74, 0xf6f1e6, 260, 105, 670),
    caixa(260, 5, 2, COR.v30, 260, 86, 705, { contorno: false, sombra: false }),
    // monitor da recepção
    caixa(50, 30, 3, 0x2b2f36, 230, 122, 660),
    caixa(44, 24, 1, 0xf5c84b, 230, 122, 662, { contorno: false, sombra: false }),
  );
  // sofá de espera + mesinha de centro
  recG.add(
    caixa(240, 42, 82, 0x6f7385, 720, 21, 930),
    caixa(240, 46, 18, 0x565a6b, 720, 54, 962),
    caixa(20, 32, 82, 0x565a6b, 610, 40, 930),
    caixa(20, 32, 82, 0x565a6b, 830, 40, 930),
    // mesinha de centro
    caixa(130, 4, 64, 0xd9c7a5, 720, 42, 810),
    caixa(6, 40, 56, 0xb9a585, 666, 20, 810, { contorno: false }),
    caixa(6, 40, 56, 0xb9a585, 774, 20, 810, { contorno: false }),
  );
  // clientes Wi-Fi na recepção (notebook na mesinha e celular no sofá + anéis de sinal)
  recG.add(
    caixa(34, 2.5, 24, 0x2b2f36, 690, 45.5, 810),
    caixa(34, 22, 2, 0x2b2f36, 690, 56, 798),
    caixa(28, 17, 1, COR.v30, 690, 56, 799.5, { contorno: false, sombra: false }),
    // celular de visitante
    caixa(11, 2, 20, 0x23263a, 760, 45.5, 815),
    caixa(9, 1, 16, 0xf5c84b, 760, 46.8, 815, { contorno: false, sombra: false }),
  );
  // pequeno arco Wi-Fi sobre os aparelhos de visitantes
  for (const r of [24, 40]) {
    const onda = new THREE.Mesh(
      new THREE.RingGeometry(r - 2.5, r, 24, 1, 0, Math.PI),
      new THREE.MeshBasicMaterial({ color: COR.v30, side: THREE.DoubleSide }),
    );
    onda.position.set(725, 74, 810);
    recG.add(onda);
  }
  g.add(recG);
  registrarGrupo(grupos['30'], recG);

  // ---------- 5. DOIS ACCESS POINTS NO TETO + CABOS TRUNK / PoE ----------
  const AP1_POS = V(560, H - 8, 790);   // AP-Recepcao
  const AP2_POS = V(1380, H - 8, 480);  // AP-Escritorio

  const ap1 = montarAP(g, AP1_POS, 520, COR.trunk);
  const ap2 = montarAP(g, AP2_POS, 560, COR.trunk);
  registrarGrupo(grupos.trunk, ap1.grupo);
  registrarGrupo(grupos.trunk, ap2.grupo);
  // também associa o AP da recepção de forma suave à VLAN 30 quando filtrada
  const anelVis = new THREE.Mesh(
    new THREE.RingGeometry(420, 430, 56),
    new THREE.MeshBasicMaterial({ color: COR.v30, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }),
  );
  anelVis.rotation.x = -Math.PI / 2;
  anelVis.position.set(AP1_POS.x, 2.5, AP1_POS.z);
  g.add(anelVis);
  registrarGrupo(grupos['30'], anelVis);

  // cabos PoE / trunk roxos tracejados saindo do switch até os dois APs no teto
  const caboAp1 = caboTrunkTracejado([
    V(pontoRack.x + 14, pontoRack.y, pontoRack.z),
    V(190, H - 14, 120),
    V(190, H - 14, 480),
    V(AP1_POS.x, H - 14, 480),
    V(AP1_POS.x, H - 14, AP1_POS.z),
    AP1_POS,
  ]);
  const caboAp2 = caboTrunkTracejado([
    V(pontoRack.x - 14, pontoRack.y, pontoRack.z),
    V(190, H - 14, 120),
    V(190, H - 14, 480),
    V(AP2_POS.x, H - 14, 480),
    AP2_POS,
  ]);
  g.add(caboAp1, caboAp2);
  registrarGrupo(grupos.trunk, caboAp1);
  registrarGrupo(grupos.trunk, caboAp2);

  // ---------- Rótulos 2D ----------
  const addRotulo = (texto, pos, grupo) => {
    const r = etiqueta(texto, pos);
    r.userData.grupo = grupo;
    g.add(r);
    rotulos.push(r);
  };
  addRotulo('Sala técnica: rack, switch e firewall', V(170, 210, 120), 'trunk');
  addRotulo('VLAN 10 · ADM / Financeiro', V(720, 145, 170), '10');
  addRotulo('VLAN 20 · Operação / Equipe', V(1420, 145, 740), '20');
  addRotulo('Impressora de rede (VLAN 20)', V(1690, 130, 480), '20');
  addRotulo('VLAN 30 · Recepção / Visitantes', V(720, 118, 900), '30');
  addRotulo('AP-Recepcao (PoE · trunk)', V(AP1_POS.x, H + 28, AP1_POS.z), 'trunk');
  addRotulo('AP-Escritorio (PoE · trunk)', V(AP2_POS.x, H + 28, AP2_POS.z), 'trunk');

  // define na cena sem congelar materiais (sombras cobrindo todo o andar)
  cena.definir({ objeto: g, congelar: true, sombra: 1150 });

  function aplicarEstado(lista, ativo, destaqueForte) {
    for (const o of lista) {
      const mats = [].concat(o.material);
      mats.forEach(m => {
        const opOrig = m.userData.opOrig ?? 1;
        const transpOrig = !!m.userData.transpOrig;
        if (ativo) {
          m.opacity = destaqueForte && transpOrig ? Math.min(0.65, opOrig * 1.9) : opOrig;
          m.transparent = transpOrig;
        } else {
          m.opacity = Math.min(opOrig, 0.14);
          m.transparent = true;
        }
        m.needsUpdate = true;
      });
    }
  }

  function destacarVlan(vlan = 'todas') {
    const alvo = String(vlan || 'todas');
    const todas = alvo === 'todas';
    for (const chave of ['10', '20', '30', 'trunk']) {
      // quando a VLAN 30 (Visitantes) está selecionada, deixamos o trunk levemente apagado mas o anel de visitantes brilha
      const ativo = todas || alvo === chave;
      aplicarEstado(grupos[chave], ativo, !todas && ativo);
    }
    for (const r of rotulos) {
      const visivel = todas || r.userData.grupo === alvo;
      r.element.style.opacity = visivel ? '1' : '0.18';
      r.element.style.transition = 'opacity .18s';
    }
    cena.pedir();
  }

  destacarVlan('todas');
  return { destacarVlan };
}
