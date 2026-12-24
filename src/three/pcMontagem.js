// Montagem do PC gesto por gesto: processador, memória e SSD com a placa na bancada; o resto dentro do gabinete; e os chamados depois.
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { criarPc, V, Z, L, W, CASA, SOQ, RAM, M2, PCIE, X_TRAS } from './pc3d.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { criarAudioPcbs } from './somMontagem.js';

export const CHAMADOS = [
  { nome: 'Sem vídeo', fala: 'Liguei o PC novo. As luzes acendem, mas o monitor diz que está sem sinal.' },
  { nome: 'Desliga sozinho', fala: 'Ele liga, funciona dois minutos e desliga. Depois liga de novo e desliga de novo.' },
  { nome: 'Metade da memória', fala: 'Comprei 16 GB e o sistema mostra só 8 GB.' },
];
export const ETAPAS = ['Abrir o gabinete', 'Processador', 'Memória RAM', 'SSD M.2', 'Placa no gabinete', 'Cooler', 'Fonte', 'Placa de vídeo', 'Cabos de energia', 'Cabos do painel', 'Ligar', ...CHAMADOS.map(c => `Chamado: ${c.nome.toLowerCase()}`), 'Fechar o gabinete'];

const FRENTE = V(0.22, 0.2, 1.3), CIMA = V(0.1, 1.25, 0.7), TRAS = V(-1.25, 0.24, 0.55), RETO = V(0.05, 0.08, 1.3), CIMA_G = V(0.35, 0.75, 1);
const DEITADA = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2), DE_PE = new THREE.Quaternion();
const BANCADA = V(470, 18, 50);

export function montar(cena, avisar) {
  const pc = criarPc(), { raiz, m, placa } = pc, som = criarAudioPcbs();
  const espera = s => cena.tween(s, () => {});
  let n = 0, feitos = new Set(), ocupado = false, vivo = true, aviso = '', resolvido = '';
  let fases = [];

  /* ---------- peças que se arrastam ---------- */
  // pai: grupo onde a peça termina; p e q: pose final nele; vem: de que lado ela entra
  const item = (nome, obj, o) => ({ nome, obj, q: DE_PE, mq: DE_PE, vem: V(0, 0, 60), ...o });
  const it = {
    cpu: item('o processador', pc.cpu, { pai: placa, p: L(...SOQ, 5), mp: V(660, -8, 120), mq: DEITADA, vem: V(0, 0, 34) }),
    ram1: item('o primeiro pente', pc.ram1, { pai: placa, p: L(RAM[1], 220, 8), mp: V(690, -8, 60), mq: new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, Math.PI / 2, 0, 'YXZ')), vem: V(0, 0, 44) }),
    ram2: item('o segundo pente', pc.ram2, { pai: placa, p: L(RAM[3], 220, 8), mp: V(690, -8, 60), mq: new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, Math.PI / 2, 0, 'YXZ')), vem: V(0, 0, 44) }),
    ssd: item('o SSD', pc.ssd, { pai: placa, p: L(...M2, 3), q: new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -0.42), mp: V(650, -8, 110), mq: DEITADA, vem: V(16, 0, 16) }),
    espelho: item('o espelho', pc.espelho, { pai: raiz, p: V(X_TRAS + 1, 345, -50), mp: V(330, 70, 60), vem: V(46, 0, 0) }),
    placa: item('a placa-mãe', placa, { pai: raiz, p: CASA, mp: BANCADA, mq: DEITADA, vem: V(26, 0, 90) }),
    cooler: item('o cooler', pc.cooler, { pai: placa, p: L(...SOQ, 9), mp: V(480, 60, 70), vem: V(0, 0, 90) }),
    fonte: item('a fonte', pc.fonte, { pai: raiz, p: V(X_TRAS + 74, 55, 0), mp: V(480, 34, 60), vem: V(10, 0, 200) }),
    gpu: item('a placa de vídeo', pc.gpu, { pai: raiz, p: V(X_TRAS + 126, 128 + PCIE, Z + 13), mp: V(480, 40, 20), vem: V(8, 0, 90) }),
  };
  const itens = Object.values(it);
  itens.forEach(i => { i.obj.userData.movel = true; i.obj.position.set(0, 0, 0); i.obj.quaternion.identity(); i.obj.updateMatrixWorld(true); });
  // tamanho de cada peça para o contorno verde e para a área de pegar
  itens.forEach(i => {
    const cx = new THREE.Box3().setFromObject(i.obj), t = cx.getSize(V(0, 0, 0)), c = cx.getCenter(V(0, 0, 0)); if (i === it.placa) { t.set(244, 305, 46); c.set(0, 0, 18); }
    i.tam = t; i.centro = c; i.alvo = new THREE.Mesh(new THREE.BoxGeometry(Math.max(t.x, 46), Math.max(t.y, 46), Math.max(t.z, 46)), new THREE.MeshBasicMaterial({ visible: false })); i.alvo.position.copy(c); i.obj.add(i.alvo);
  });
  const pose = (i, extra = null) => { i.pai.updateMatrixWorld(true); const p = i.p.clone(); if (extra) p.add(extra); const q = new THREE.Quaternion(); i.pai.getWorldQuaternion(q); return { p: raiz.worldToLocal(i.pai.localToWorld(p)), q: q.multiply(i.q) }; };
  const instalar = i => { i.pai.add(i.obj); i.obj.position.copy(i.p); i.obj.quaternion.copy(i.q); i.pronto = true; i.obj.visible = true; };
  const naMesa = i => { raiz.add(i.obj); i.obj.position.copy(i.mp); i.obj.quaternion.copy(i.mq); };
  const matVaga = new THREE.MeshBasicMaterial({ color: 0x3fbf6b, transparent: true, opacity: 0.35, depthWrite: false }), vaga = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), matVaga); vaga.visible = false; raiz.add(vaga);
  const naPlaca = p => { placa.updateMatrixWorld(true); return raiz.worldToLocal(placa.localToWorld(p.clone())); };

  /* ---------- gestos ---------- */
  async function parafusar(g, { solta = false, curso = 12, dur = 0.55 } = {}) {
    g.visible = true; const p0 = g.position.clone(), q = g.getWorldQuaternion(new THREE.Quaternion()), eixo = V(0, 0, 1).applyQuaternion(g.quaternion), chave = pc.chave; chave.visible = true; som.parafuso();
    await cena.tween(dur, k => { const s = solta ? k : 1 - k; g.position.copy(p0).addScaledVector(eixo, curso * s); g.rotateZ(solta ? 0.35 : -0.35); g.updateMatrixWorld(true); chave.position.copy(raiz.worldToLocal(g.getWorldPosition(V(0, 0, 0)))); chave.quaternion.copy(q); chave.rotateZ(k * (solta ? 14 : -14)); chave.translateZ(2.8); });
    chave.visible = false; g.position.copy(p0); g.quaternion.copy(q.premultiply(g.parent.getWorldQuaternion(new THREE.Quaternion()).invert())); if (solta) g.visible = false; som.clique();
  }
  const girar = (o, eixo, de, para, dur = 0.5) => cena.tween(dur, k => { o.rotation[eixo] = de + (para - de) * k; });

  /* ---------- cabos ---------- */
  const cabosG = new THREE.Group(); raiz.add(cabosG); const caixaCabo = new Map();
  const limpar = g => { g?.traverse(o => { if (o.isMesh && (o.userData.cabo || o.geometry.type === 'TubeGeometry')) o.geometry.dispose(); }); g?.removeFromParent(); };
  const { preto, laranja, verde, azul } = m;
  // cores dos fios na ordem dos pinos do padrão ATX
  const F24 = { cols: 2, lins: 12, passo: 4.2, r: 1.75, solto: 0.55, pentes: [0.45, 0.72], cores: ['preto', 'laranja', 'verm', 'amar', 'verm', 'amar', 'verm', 'roxo', 'branco', 'grafite', 'preto', 'preto', 'preto', 'verm', 'preto', 'preto', 'verde', 'verm', 'preto', 'preto', 'azul', 'laranja', 'laranja', 'laranja'] };
  const F8 = { cols: 4, lins: 2, passo: 4.2, r: 1.8, pentes: [0.55], cores: ['amar', 'amar', 'amar', 'amar', 'preto', 'preto', 'preto', 'preto'] };
  const b8 = W(236, 195, 12), eps = W(48, 297, 12), g8 = V(X_TRAS + 126 + 66, 128 + PCIE + 6, Z + 13 + 105), fanC = W(144, 296, 7), fp = (x, y) => W(206 + x * 5, 5 + y * 5, 5);
  const C = {
    fan: { nome: 'o fio da ventoinha em CPU_FAN', a: V(20, 440, 60), b: fanC, sai: V(-22, 412, 30), via: [V(0, 436, 6)], plug: () => pc.plugue(13, 6, 9, preto, 4, 1, 'CPU_FAN'), rot: ['Ventoinha', 'CPU_FAN'], f: { cols: 4, lins: 1, passo: 2.4, r: 0.95, cores: ['preto', 'amar', 'verde', 'azul'] } },
    atx: { nome: 'o cabo de 24 pinos', a: V(150, 262, 60), b: b8, sai: V(62, 262, -84), via: [V(66, 262, -52), V(58, 292, -14)], plug: () => pc.plugue(11, 52, 14, preto, 2, 12, '24 pinos', 'x'), rot: ['24 pinos', 'ATX_PWR'], f: F24 },
    eps: { nome: 'o cabo do processador', a: V(-40, 444, 70), b: eps, sai: V(-165, 446, -84), via: [V(-166, 446, -44)], plug: () => pc.plugue(19, 10, 14, preto, 4, 2, 'CPU', 'y'), rot: ['CPU 4+4', 'CPU_PWR'], f: F8 },
    pcie: { nome: 'o cabo da placa de vídeo', a: V(120, 160, 90), b: g8, sai: V(62, 262, -84), via: [V(68, 256, -20), V(50, 262, 74)], plug: () => pc.plugue(21, 9, 14, preto, 4, 2, 'PCIe', 'y'), rot: ['PCIe 6+2', 'Placa de vídeo'], f: { ...F8, cores: ['amar', 'amar', 'amar', 'preto', 'preto', 'preto', 'preto', 'preto'] } },
    pwr: { nome: 'o POWER SW', a: V(70, 168, 40), b: fp(2.5, 1), sai: V(130, 118, 20), via: [V(100, 122, 10), V(30, 124, -20)], plug: () => pc.plugue(9.6, 4.6, 12, laranja, 2, 1, 'POWER'), rot: ['POWER SW', 'Pinos 6 e 8'], f: { cols: 2, lins: 1, passo: 2.6, r: 1, solto: 1, cores: ['laranja', 'branco'] } },
    led: { nome: 'o POWER LED', a: V(70, 168, 40), b: fp(0.5, 1), sai: V(130, 117, 34), via: [V(96, 120, 24), V(20, 126, -10)], plug: () => pc.plugue(9.6, 4.6, 12, verde, 2, 1, '+   LED   -'), rot: ['POWER LED', 'Pinos 2 e 4'], f: { cols: 2, lins: 1, passo: 2.6, r: 1, solto: 1, cores: ['verde', 'branco'] } },
    usb: { nome: 'o cabo USB 3', a: V(130, 262, 50), b: W(236, 128, 9), sai: V(160, 118, 40), via: [V(150, 150, 30), V(80, 226, 0)], plug: () => pc.plugue(12, 27, 12, azul, 2, 5, 'USB 3'), rot: ['USB 3', 'USB3'], f: { cols: 1, lins: 2, passo: 5.6, r: 3, solto: 0.2, cores: ['azul'] } },
  };
  const caminho = (c, p) => [c.sai, ...c.via, p.clone().add(V(0, 0, 34)), p.clone().add(V(0, 0, 12))];
  function porCabo(c, p = c.b, leve = false) { limpar(caixaCabo.get(c)); const g = new THREE.Group(), pl = c.plug(); pl.position.copy(p); g.add(pl, pc.feixe(caminho(c, p), c.f, leve ? 26 : 54)); cabosG.add(g); caixaCabo.set(c, g); return g; }
  const semCabo = c => { limpar(caixaCabo.get(c)); caixaCabo.delete(c); };
  async function encaixarCabo(c) {
    const f = fases[n]; ocupado = true; limparMarcas(); await ver(c.b, f.perto ?? 150, (f.perto ?? 150) * 0.7, f.dir ?? CIMA_G, 0.45);
    porCabo(c, c.b.clone().add(V(0, 0, 26))); await espera(0.15); som.cabo();
    await cena.tween(0.4, k => { caixaCabo.get(c).children[0].position.z = c.b.z + 26 * (1 - k); }); porCabo(c); som.clique(); await espera(0.5); if (!vivo) return; ocupado = false; avancar();
  }
  // HDMI atrás: na placa-mãe (errado) ou na placa de vídeo
  const hdmi = [V(X_TRAS - 4, 361, -50), V(X_TRAS - 5, 228, 0)]; let cHdmi = null;
  const porHdmi = i => { limpar(cHdmi); cHdmi = null; if (i === null) return; const p = hdmi[i]; cHdmi = new THREE.Group(); pc.box(cHdmi, 20, 13, 19, preto, p.x - 10, p.y, p.z, { r: 1.5 }); pc.tubo(cHdmi, [p.clone().add(V(-18, 0, 0)), V(p.x - 60, p.y - 30, p.z), V(-320, 40, -30), V(-470, 0, -60), V(-548, 60, -84)], 4, preto); raiz.add(cHdmi); };
  porHdmi(null);

  /* ---------- fases ---------- */
  const pt = (pos, rot, fazer, instante) => ({ pos, rot, fazer, instante });
  const P = (etapa, acao, texto, vista, pontos, o = {}) => fases.push({ etapa, tipo: 'pontos', acao, texto, vista, pontos, ...o });
  const PECA = (etapa, i, acao, texto, vista, o = {}) => fases.push({ etapa, tipo: 'peca', item: i, acao, texto, vista, ...o });
  const ACHAR = (etapa, acao, texto, vista, pontos, o = {}) => fases.push({ etapa, tipo: 'achar', acao, texto, vista, pontos, certoFaz: async () => {}, ...o });
  const ESCOLHA = (etapa, acao, texto, vista, opcoes, o = {}) => fases.push({ etapa, tipo: 'escolha', acao, texto, vista, opcoes, ...o });
  const CABO = (etapa, c, texto, vista, o = {}) => fases.push({ etapa, tipo: 'cabo', cabo: c, acao: `Encaixe ${c.nome}`, texto, vista, ...o });
  const v = (c, larg, alt, dir = FRENTE) => [c, larg, alt, dir];
  const daPlaca = (bx, by, larg, alt, dir = CIMA, dz = 4) => [() => naPlaca(L(bx, by, dz)), larg, alt, dir];
  const pl = (bx, by, dz = 8) => () => naPlaca(L(bx, by, dz));
  const vis = (...o) => () => o.forEach(x => { x.visible = true; }), some = (...o) => () => o.forEach(x => { x.visible = false; });
  const mostraVidro = () => { pc.tampa.visible = false; };

  // 0. abrir
  P(0, 'Toque no metal do gabinete', 'Seu corpo guarda eletricidade estática. Encostar no metal descarrega antes de você pegar nas peças.', v(V(-60, 230, 60), 620, 520), [pt(V(120, 460, 104), 'Tocar', async () => { som.snap(); await espera(0.3); })]);
  P(0, 'Solte os dois parafusos da tampa', 'Eles ficam atrás e saem com os dedos. Guarde em um potinho: parafuso some.', v(V(X_TRAS, 240, 60), 460, 520, V(-1.1, 0.25, 0.8)), pc.dedos.map((d, i) => pt(V(X_TRAS - 14, d.position.y, 101), 'Soltar', async () => { som.parafuso(); const x = d.position.x; await cena.tween(0.6, k => { d.position.x = x - 30 * k; d.rotation.x = k * 12; }); d.visible = false; d.position.x = x; }, some(d))));
  P(0, 'Deslize a tampa de vidro', 'Puxe com as duas mãos e apoie deitada. Vidro temperado estoura se a quina bater no piso.', v(V(-20, 230, 60), 760, 560), [pt(V(190, 230, 112), 'Puxar', async () => { som.cabo(); await cena.tween(0.4, k => { pc.tampa.position.z = 60 * k; }); await cena.tween(0.7, k => { pc.tampa.position.set(-520 * k, 0, 60 + 160 * k); }); pc.tampa.visible = false; pc.tampa.position.set(0, 0, 0); }, mostraVidro)]);

  P(0, 'Tire a tampa de cima', 'Ela prende com ímã e serve de filtro de poeira. Sem ela, sua mão alcança os cantos da placa.', v(V(-10, 420, 20), 520, 380, V(0.35, 0.7, 1)), [pt(V(-34, 466, 100), 'Levantar', async () => { som.snap(); await cena.tween(0.8, k => { pc.teto.position.y = 170 * k; pc.teto.rotation.z = 0.25 * k; }); pc.teto.visible = false; pc.teto.position.y = pc.teto.rotation.z = 0; }, some(pc.teto))]);

  // 1. processador, com a placa deitada na caixa dela
  P(1, 'Abra o soquete', 'A placa fica deitada na própria caixa, que não conduz energia. Destrave a alavanca e levante até o fim.', daPlaca(SOQ[0], SOQ[1], 150, 110), [pt(pl(SOQ[0] + 36, SOQ[1] - 30, 10), 'Alavanca', async () => { som.clique(); await girar(pc.alavanca, 'x', 0, 1.9, 0.6); await girar(pc.aro, 'x', 0, 1.9, 0.7); som.snap(); }, () => { pc.alavanca.rotation.x = 1.9; pc.aro.rotation.x = 1.9; })]);
  ACHAR(1, 'Onde está o triângulo do soquete?', 'O processador tem um triângulo dourado em um canto. Ele precisa cair em cima do triângulo da placa.', daPlaca(SOQ[0], SOQ[1], 90, 66, V(0.02, 1.3, 0.3)), [[-24, 24], [24, 24], [24, -24], [-24, -24]].map(([x, y], i) => ({ pos: pl(SOQ[0] + x, SOQ[1] + y, 6), rot: '', nome: `Canto ${i + 1}`, certo: i === 3, erro: 'Esse canto não tem marca. Aproxime a cena e procure um triângulo pequeno.' })));
  PECA(1, it.cpu, 'Leve o processador ao soquete', 'Segure pelas bordas. Ele assenta pelo próprio peso. Se não assentou, está torto: levante e tente de novo, sem apertar.', [V(560, 0, 70), 330, 260, CIMA], { perto: [SOQ, 90, 66] });
  P(1, 'Feche a moldura e trave', 'A capa plástica pula sozinha. Guarde: a garantia da placa pede essa capa. A alavanca faz bastante força, e isso é normal.', daPlaca(SOQ[0], SOQ[1], 150, 110), [pt(pl(SOQ[0] + 30, SOQ[1] + 32, 10), 'Fechar', async () => { await girar(pc.aro, 'x', 1.9, 0, 0.6); som.snap(); const p = pc.capa.position.clone(); await girar(pc.alavanca, 'x', 1.9, 0, 0.7); som.clique(); await cena.tween(0.6, k => { pc.capa.position.set(p.x + 70 * k, p.y - 40 * k, p.z + Math.sin(k * Math.PI) * 60 + 8 * k); pc.capa.rotation.z = k * 2; }); pc.capa.visible = false; pc.capa.position.copy(p); pc.capa.rotation.z = 0; }, () => { pc.aro.rotation.x = pc.alavanca.rotation.x = 0; pc.capa.visible = false; })]);

  // 2. memória
  const vRam = daPlaca(185, 220, 210, 165);
  ACHAR(2, 'Em qual slot vai o primeiro pente?', 'Com dois pentes, use A2 e B2, o segundo e o quarto a partir do processador. Assim eles trabalham em canal duplo.', vRam, RAM.map((x, i) => ({ pos: pl(x, i % 2 ? 268 : 178, 12), rot: ['A1', 'A2', 'B1', 'B2'][i], certo: i === 1, erro: i === 3 ? 'O B2 também entra, mas o primeiro pente vai no A2.' : 'Neste slot, muitas placas nem ligam com dois pentes. O manual pede A2 e B2.' })));
  const abre = (i, k) => pc.travas[i].forEach(t => { t.rotation.x = -t.userData.l * 0.5 * k; });
  [[1, it.ram1, 'A2'], [3, it.ram2, 'B2']].forEach(([s, i, nome]) => {
    P(2, `Abra as travas do ${nome}`, 'Empurre as duas para fora. Em algumas placas, só um dos lados abre.', vRam, [pt(pl(RAM[s], 292, 18), 'Abrir', async () => { som.snap(); await cena.tween(0.3, k => abre(s, k)); }, () => abre(s, 1))]);
    PECA(2, i, `Coloque ${i.nome} no ${nome}`, 'O corte nos contatos não fica no meio. Ele casa com o ressalto do slot, então só entra de um lado.', [V(585, 0, 60), 400, 300, CIMA], { perto: [[RAM[s], 220], 200, 150] });
    P(2, 'Aperte as duas pontas', 'Uma ponta de cada vez, com o polegar. A trava sobe e faz clique. Sem clique, não encaixou.', daPlaca(RAM[s], 220, 190, 165), [1, -1].map((l, k) => pt(pl(RAM[s], 220 + l * 58, 46), 'Apertar', async () => { await cena.tween(0.22, q => { i.obj.position.z = i.p.z + 6 - 3 * k - 3 * q; }); som.clique(); await cena.tween(0.2, q => { const t = pc.travas[s][k]; t.rotation.x = -t.userData.l * 0.5 * (1 - q); }); }, () => { i.obj.position.z = i.p.z; abre(s, 0); })), { inicio: () => { i.obj.position.z = i.p.z + 6; } });
  });

  // 3. ssd
  PECA(3, it.ssd, 'Encaixe o SSD inclinado', 'Ele entra em cerca de 30 graus, com o corte dos contatos alinhado. Só depois você abaixa.', [V(565, 0, 70), 340, 270, CIMA], { perto: [[115, 146], 150, 100] });
  P(3, 'Abaixe e parafuse', 'Solto, ele levanta como uma mola. Segure deitado e aperte de leve: o parafuso é minúsculo.', daPlaca(118, 146, 150, 100), [pt(pl(154, 146, 16), 'Parafusar', async () => { const q0 = it.ssd.q, q1 = new THREE.Quaternion(); await cena.tween(0.4, k => pc.ssd.quaternion.slerpQuaternions(q0, q1, k)); await ver(naPlaca(L(154, 146)), 80, 60, CIMA, 0.35); await parafusar(pc.parafSsd, { curso: 10 }); }, () => { pc.ssd.quaternion.identity(); pc.parafSsd.visible = true; })]);

  // 4. placa no gabinete
  PECA(4, it.espelho, 'Encaixe o espelho na traseira', 'Ele entra por dentro, antes da placa. Quem esquece desmonta tudo de novo.', v(V(60, 230, 0), 780, 560), { pertoV: v(V(X_TRAS, 345, -40), 240, 200, V(-1.25, 0.25, 0.4)) });
  P(4, 'Pressione as pontas do espelho', 'A chapa é fina. Aperte até ouvir o clique em cima e embaixo.', v(V(X_TRAS, 345, -40), 240, 200, V(-1.25, 0.25, 0.4)), [70, -70].map((y, i) => pt(V(X_TRAS - 3, 345 + y, -50), 'Pressionar', async () => { await cena.tween(0.2, k => { pc.espelho.rotation.z = (i ? 0 : 0.04) * (1 - k); }); som.clique(); })));
  P(4, 'Rosqueie os espaçadores', 'Eles afastam a placa do metal. Um a mais, fora de um furo, encosta em uma solda e causa curto.', v(V(-85, 280, Z), 330, 350, RETO), [0, 1, 2].map(col => pt(V(pc.espacadores[col].position.x, 280, Z), ['Coluna 1', 'Coluna 2', 'Coluna 3'][col], async () => { for (const l of [0, 3, 6]) { const e = pc.espacadores[col + l]; e.visible = true; som.snap(); await cena.tween(0.2, k => { e.position.z = -76 + 26 * (1 - k); e.rotation.z = k * 6; }); } }, () => [0, 3, 6].forEach(l => { pc.espacadores[col + l].visible = true; }))));
  PECA(4, it.placa, 'Coloque a placa sobre os espaçadores', 'Entre inclinada, com os conectores passando pelo espelho. Depois alinhe os furos.', v(V(200, 200, 20), 1000, 600), { pertoV: v(V(-85, 280, Z), 420, 380) });
  const ordem = [4, 0, 8, 2, 6]; // centro primeiro, depois cantos em X
  ACHAR(4, 'Qual parafuso vai primeiro?', 'São nove furos. Um deles segura a placa no lugar enquanto você faz os outros.', v(V(-85, 280, Z), 330, 350, RETO), [4, 0, 2, 6, 8].map(i => ({ pos: () => naPlaca(pc.parafPlaca[i].position), rot: i === 4 ? 'Centro' : 'Canto', certo: i === 4, erro: 'Começando pelo canto, a placa ainda gira e os furos desalinham. Comece pelo centro.' })), { certoFaz: async () => { await ver(naPlaca(pc.parafPlaca[4].position), 110, 90, FRENTE, 0.4); await parafusar(pc.parafPlaca[4]); }, instante: vis(pc.parafPlaca[4]) });
  P(4, 'Agora os cantos, em X', 'Aperte só até firmar. Forçar trinca as trilhas da placa. Os quatro do meio vão junto no final.', v(V(-85, 280, Z), 330, 350, RETO), ordem.slice(1).map((i, k) => pt(() => naPlaca(pc.parafPlaca[i].position), String(k + 1), async () => { await parafusar(pc.parafPlaca[i], { dur: 0.45 }); if (feitos.size === 4) for (const j of [1, 3, 5, 7]) { pc.parafPlaca[j].visible = true; som.snap(); await espera(0.09); } }, vis(...pc.parafPlaca))));

  // 5. cooler
  const vCpu = v(W(...SOQ, 10), 150, 110), vCool = v(W(...SOQ, 60), 260, 200, V(0.6, 0.35, 1.1));
  let gota = 6;
  const pastaEm = (r, h) => pc.pasta.scale.set(r, r, h);
  ESCOLHA(5, 'Quanto de pasta térmica?', 'Ela só preenche as falhas invisíveis entre os dois metais.', vCpu, [
    { t: 'Um grão de arroz', erro: 'É pouco. Sobra ar em um dos cantos, e o canto esquenta.' },
    { t: 'Uma ervilha', certo: true },
    { t: 'Cobrir tudo, bem grosso', erro: 'Pasta demais isola em vez de conduzir, e vaza para o soquete.' },
  ], { certoFaz: async () => { const p = W(...SOQ, 11), s = pc.seringa; s.visible = true; s.position.copy(p).add(V(0, 0, 60)); await cena.tween(0.5, k => { s.position.z = p.z + 60 * (1 - k); }); pc.pasta.visible = true; const e = pc.embolo.position.z; await cena.tween(0.9, k => { pastaEm(gota * (0.2 + 0.8 * k), 3 * k + 0.3); pc.embolo.position.z = e - 20 * k; }); som.snap(); await cena.tween(0.4, k => { s.position.z = p.z + 90 * k; }); s.visible = false; pc.embolo.position.z = e; }, instante: () => { pc.pasta.visible = true; pastaEm(gota, 3); } });
  P(5, 'Tire a película da base', 'O plástico azul protege o cobre no transporte. Com ele ali, o processador passa de 90 °C.', v(V(480, 70, 80), 240, 180, V(0.5, -0.02, -1.1)), [pt(V(506, 46, 62), 'Puxar', async () => { som.cabo(); const o = pc.pelicula, p = o.position.clone(); await cena.tween(0.8, k => { o.position.set(p.x + 60 * k, p.y - 20 * k, p.z - 50 * k); o.rotation.y = -k * 1.4; }); o.visible = false; o.position.copy(p); o.rotation.y = 0; }, some(pc.pelicula))], { mostra: it.cooler });
  PECA(5, it.cooler, 'Desça o cooler sobre o processador', 'Desça reto e não levante mais. Levantar cria bolhas na pasta, e aí é limpar e refazer.', v(V(200, 220, 20), 1000, 600), { pertoV: vCool, depois: async () => { await cena.tween(0.3, k => pastaEm(gota + 11 * k, 3 - 2.5 * k)); } });
  P(5, 'Aperte em X, um pouco cada', 'Aperto igual nos quatro espalha a pasta por igual. Siga os números: lados opostos.', v(W(...SOQ, 30), 170, 130, V(0.35, 1.2, 0.5)), pc.parafCooler.map((g, i) => pt(() => { g.updateWorldMatrix(true, false); return raiz.worldToLocal(g.getWorldPosition(V(0, 0, 0))); }, String(i + 1), () => parafusar(g, { curso: 8 }), vis(g))), { emOrdem: 'Esse é vizinho do anterior. Vá para o lado oposto, senão a base inclina.' });
  CABO(5, C.fan, 'Quatro pinos: energia, terra, velocidade e controle. Sem este fio, a placa avisa e desliga para se proteger.', v(V(10, 420, 20), 280, 190), { perto: 90 });

  // 6. fonte
  ESCOLHA(6, 'A ventoinha da fonte fica para onde?', 'Este gabinete tem um filtro na base, embaixo da fonte.', v(V(-110, 80, 20), 420, 280), [
    { t: 'Para baixo', certo: true }, { t: 'Para cima', erro: 'Para cima ela puxa o ar quente do resto do PC. Isso só vale quando o gabinete não tem filtro embaixo.' },
  ]);
  PECA(6, it.fonte, 'Deslize a fonte até o fundo', 'A tomada e a chave aparecem na traseira. Os cabos saem para o lado de dentro.', v(V(200, 160, 20), 1000, 560), { pertoV: v(V(-130, 60, 40), 360, 230) });
  P(6, 'Parafuse a fonte por trás', 'Os quatro furos não formam um quadrado. Se não bater, a fonte está de cabeça para baixo.', v(V(X_TRAS, 58, 0), 260, 170, TRAS), pc.parafFonte.map(g => pt(g.position.clone().add(V(-4, 0, 0)), 'Parafusar', () => parafusar(g, { dur: 0.45 }), vis(g))));

  // 7. placa de vídeo
  P(7, 'Tire dois espelhos da traseira', 'A placa ocupa dois espaços. Tire só os da altura do slot x16.', v(V(X_TRAS, 220, 0), 260, 190, TRAS), [0, 1].map(i => pt(pc.espelhosPci[i].position.clone().add(V(-4, 0, 0)), 'Tirar', async () => { const e = pc.espelhosPci[i], x = e.position.x; som.parafuso(); await cena.tween(0.45, k => { e.position.x = x - 60 * k; e.rotation.z = k * 0.6; }); e.visible = false; e.position.x = x; e.rotation.z = 0; }, some(pc.espelhosPci[i]))));
  P(7, 'Abra a trava do slot', 'É a trava que segura a placa. Para tirar a placa um dia, lembre de apertar aqui antes de puxar.', v(W(100, PCIE, 10), 200, 140), [pt(W(137, PCIE, 14), 'Trava', async () => { som.snap(); await girar(pc.travaPci, 'y', 0, 0.6, 0.3); }, () => {})]);
  PECA(7, it.gpu, 'Encaixe a placa de vídeo', 'Slot de cima, o mais perto do processador: só ele tem as 16 vias diretas. Aperte até a trava fazer clique.', v(V(200, 200, 20), 1000, 600), { pertoV: v(V(-90, 240, 20), 380, 270), depois: async () => { await girar(pc.travaPci, 'y', 0.6, 0, 0.25); som.clique(); } });
  P(7, 'Parafuse o suporte', 'A placa pesa mais de um quilo. Sem os parafusos, ela cede e força o slot.', v(V(X_TRAS, 222, 50), 170, 130, V(-0.7, 0.3, 1.2)), pc.parafGpu.map(g => pt(() => { g.updateWorldMatrix(true, false); return raiz.worldToLocal(g.getWorldPosition(V(0, 0, 0))); }, 'Parafusar', () => parafusar(g, { dur: 0.5 }), vis(g))));

  // 8. energia
  CABO(8, C.atx, 'O maior de todos alimenta a placa inteira. A trava fica virada para fora e prende no ressalto.', v(V(60, 270, 0), 420, 300), { perto: 170 });
  ESCOLHA(8, 'Qual destes alimenta o processador?', 'Os dois têm 8 pinos e se parecem. A fonte escreve o nome no plugue.', v(W(60, 290, 10), 170, 120), [
    { t: 'CPU 4+4', certo: true }, { t: 'PCIe 6+2', erro: 'Esse é o da placa de vídeo. A pinagem é invertida: no lugar errado, faz curto. O formato dos pinos existe para impedir isso, então nunca force.' },
  ]);
  CABO(8, C.eps, 'Fica no canto de cima, difícil de alcançar. Muita gente liga este cabo antes de tudo.', v(V(-100, 420, 0), 320, 200), { perto: 110 });
  CABO(8, C.pcie, 'Sem ele, a placa de vídeo pede socorro na tela ou nem dá imagem.', v(V(20, 210, 40), 380, 260), { perto: 140 });

  // 9. painel frontal
  CABO(9, C.pwr, 'É o fio do botão de ligar. São só dois contatos que se encostam, então não tem lado certo.', v(V(40, 145, 0), 220, 150), { perto: 70 });
  ESCOLHA(9, 'E o POWER LED, tem lado certo?', 'O plugue tem dois fios: um colorido e um branco.', v(fp(2, 1), 70, 50), [
    { t: 'Sim, o colorido vai no +', certo: true }, { t: 'Não, tanto faz', erro: 'LED só conduz em um sentido. Invertido, nada queima, mas a luz não acende.' },
  ]);
  CABO(9, C.led, 'Colorido no pino 2, que é o +, e branco no 4. No manual, o mapa se chama F_PANEL.', v(V(40, 145, 0), 220, 150), { perto: 70 });
  CABO(9, C.usb, 'Tem 19 pinos finos. Alinhe pelo ressalto e empurre reto: pino torto aqui é o defeito mais comum em placa usada.', v(V(70, 220, 0), 300, 220), { perto: 110 });

  // 10. ligar
  const tela = t => { pc.visor.material = pc.telas[t]; };
  const ligado = t => { pc.energia(true); pc.giro.parado.clear(); tela(t); };
  P(10, 'Encaixe a força e ligue a chave', 'O traço liga, o círculo desliga. Chave esquecida é a causa número um de "montei e não liga".', v(V(X_TRAS, 58, 40), 200, 140, TRAS), [pt(V(X_TRAS - 4, 73, 50), 'Tomada', async () => { pc.forca.visible = true; som.cabo(); await cena.tween(0.55, k => { pc.forca.position.x = -70 * (1 - k); }); som.clique(); }, vis(pc.forca)), pt(V(X_TRAS - 4, 39, 50), 'Chave', async () => { som.clique(); await girar(pc.chaveFonte, 'z', 0, 0.22, 0.2); }, () => { pc.chaveFonte.rotation.z = 0.22; })]);
  P(10, 'Aperte o botão de ligar', 'Um bipe curto quer dizer que a placa testou tudo e gostou.', v(V(150, 440, 60), 260, 170, V(0.4, 0.9, 1)), [pt(V(180, 466, 60), 'Ligar', async () => { const y = pc.botao.position.y; som.clique(); await cena.tween(0.15, k => { pc.botao.position.y = y - 3 * k; }); await cena.tween(0.15, k => { pc.botao.position.y = y - 3 * (1 - k); }); pc.energia(true); await ver(V(-20, 250, 40), 520, 480, FRENTE, 0.8); await espera(0.9); som.post(); porHdmi(1); tela('post'); await ver(V(-540, 250, -40), 640, 380, V(0.32, 0.1, 1.2), 0.9); await espera(1.6); }, () => { porHdmi(1); ligado('post'); })]);
  fases.push({ etapa: 10, tipo: 'pausa', acao: 'Seu PC ligou', texto: 'Placa, memória, SSD e vídeo apareceram na tela. Agora vem a parte de quem trabalha com isso: três PCs com defeito.', botao: 'Atender os chamados', vista: v(V(-170, 230, 20), 1150, 620) });

  // chamados
  const ch = i => ({ chamado: i }), E = 11, vTudo = v(V(-170, 230, 20), 1150, 620);
  ACHAR(E, 'Onde o cabo do monitor devia estar?', 'Dê uma olhada na traseira. O cabo está em uma das saídas de vídeo.', v(V(X_TRAS, 290, -10), 330, 250, TRAS), [
    { pos: hdmi[0], rot: 'Placa-mãe', erro: 'Ele já está aí, e é esse o problema. Com placa de vídeo instalada, essa saída costuma ficar desligada.' }, { pos: hdmi[1], rot: 'Placa de vídeo', certo: true },
  ], { ...ch(0), inicio: () => { ligado('sinal'); porHdmi(0); }, certoFaz: async () => { som.cabo(); porHdmi(null); await espera(0.4); porHdmi(1); som.clique(); await espera(0.6); tela('post'); await ver(V(-540, 250, -40), 640, 380, V(0.32, 0.1, 1.2), 0.8); som.post(); await espera(1.1); }, instante: () => porHdmi(1), fim: 'O monitor estava na placa-mãe. Antes de abrir qualquer PC, confira esse cabo.' });
  ACHAR(E + 1, 'O que parou de funcionar?', 'A tela mostra o motivo do desligamento. Olhe as ventoinhas.', v(V(-20, 260, 30), 470, 430), [
    { pos: W(112, 222, 150), rot: 'Cooler', certo: true }, { pos: V(190, 318, 50), rot: 'Frente', erro: 'Essa está girando. Ela traz ar frio, mas não esfria o processador sozinha.' }, { pos: V(-60, 215, 60), rot: 'Placa de vídeo', erro: 'A placa de vídeo tem o próprio resfriamento, e está tudo bem com ela.' },
  ], { ...ch(1), inicio: () => { ligado('calor'); porHdmi(1); pc.giro.parado.add(pc.fanCooler); porCabo(C.fan, C.fan.a.clone().add(V(-10, -20, 0))); }, certoFaz: async () => { await ver(V(10, 410, 20), 220, 150, FRENTE, 0.6); await espera(0.7); }, fim: 'A ventoinha do cooler está parada. O fio dela saiu do lugar.' });
  CABO(E + 1, C.fan, 'Desligue antes de mexer. Encaixe de volta e prenda o fio longe das pás.', v(V(10, 420, 20), 280, 190), { ...ch(1), perto: 90, inicio: () => { semCabo(C.fan); pc.energia(false); tela('off'); }, fim: 'Ventoinha girando, processador em 34 °C.' });
  ACHAR(E + 2, 'Qual trava não fechou?', 'Um dos pentes não fez clique. Compare as pontas.', v(W(186, 220, 30), 170, 175, V(0.3, 0.42, 1.1)), [[1, 1], [1, -1], [3, 1], [3, -1]].map(([s, l]) => ({ pos: () => naPlaca(L(RAM[s] + (s === 1 ? -2 : 3), 220 + l * 70, 30)), rot: s === 1 ? 'A2' : 'B2', nome: `${s === 1 ? 'A2' : 'B2'} ${l > 0 ? 'em cima' : 'embaixo'}`, certo: s === 3 && l === 1, erro: 'Essa trava está fechada, encostada no pente.' })),
    { ...ch(2), inicio: () => { pc.energia(false); tela('ram'); porCabo(C.fan); porHdmi(1); const t = pc.travas[3][0]; t.rotation.x = -0.5; pc.ram2.rotation.x = 0.06; pc.ram2.position.z = it.ram2.p.z + 4; }, certoFaz: async () => { await ver(W(199, 280, 30), 110, 90, V(0.75, 0.3, 1.1), 0.45); await cena.tween(0.3, k => { pc.ram2.rotation.x = 0.06 * (1 - k); pc.ram2.position.z = it.ram2.p.z + 4 * (1 - k); }); await cena.tween(0.18, k => { pc.travas[3][0].rotation.x = -0.5 * (1 - k); }); som.clique(); await espera(0.4); ligado('post'); await ver(V(-540, 250, -40), 640, 380, V(0.32, 0.1, 1.2), 0.8); som.post(); await espera(1); }, fim: 'Os 16 GB apareceram. Um pente mal encaixado é o defeito mais barato de resolver.' });
  P(E + 3, 'Feche o gabinete', 'Antes, confira se nenhum cabo encosta em uma ventoinha. Depois a tampa de cima e o vidro.', v(V(-60, 260, 40), 820, 600), [
    pt(V(-34, 466, 60), 'Tampa de cima', async () => { pc.teto.visible = true; await cena.tween(0.7, k => { pc.teto.position.y = 170 * (1 - k); }); som.snap(); }),
    pt(V(150, 230, 112), 'Vidro', async () => { pc.tampa.visible = true; await cena.tween(0.9, k => { pc.tampa.position.set(-520 * (1 - k), 0, 160 * (1 - k)); }); pc.dedos.forEach(d => { d.visible = true; }); som.clique(); }),
  ], { inicio: () => { ligado('post'); porHdmi(1); porCabo(C.fan); }, fim: 'Tudo no lugar, frio e com imagem.' });

  /* ---------- câmera ---------- */
  function ver(centro, larg, alt, dir = FRENTE, dur = 0.6) { const c = cena.camera; return cena.focar(centro, Math.min((c.right - c.left) / larg, (c.top - c.bottom) / alt, 40), dur, dir); }
  const verVista = ([c, l, a, d], dur) => ver(typeof c === 'function' ? c() : c, l, a, d, dur);
  const verTudo = dur => verVista(n >= fases.length || fases[n].etapa >= 10 ? vTudo : v(V(110, 190, 20), 1250, 640), dur);
  const enquadrar = (dur = 0.6) => (fases[n]?.vista ? verVista(fases[n].vista, dur) : verTudo(dur));

  /* ---------- marcadores ---------- */
  let marcas = [];
  function marca(pos, rot, classe = '', nome = rot) {
    const el = document.createElement('button'); el.type = 'button'; el.className = `rk-pt ${classe}`; el.innerHTML = rot ? `<i></i><span>${rot}</span>` : '<i></i>'; el.setAttribute('aria-label', nome);
    const o = new CSS2DObject(el); o.position.copy(typeof pos === 'function' ? pos() : pos); raiz.add(o); marcas.push(o); return el;
  }
  const limparMarcas = () => { for (const o of marcas) { raiz.remove(o); o.element.remove(); } marcas = []; };
  const marcarPontos = f => f.pontos.forEach((p, i) => { if (!feitos.has(i)) marca(p.pos, p.rot, '', p.nome ?? p.rot).addEventListener('click', () => ponto(i)); });

  /* ---------- andamento ---------- */
  const contar = () => { const f = fases[n]; avisar({ n, total: fases.length, etapa: f?.etapa ?? ETAPAS.length, acao: f?.acao, texto: f?.texto, feitos: feitos.size, aviso, som: som.ativo, chamado: f?.chamado, botao: f?.botao, opcoes: f?.opcoes?.map(o => o.t), resolvido }); };
  function preparar(dur) {
    limparMarcas(); vaga.visible = false; aviso = ''; const f = fases[n];
    itens.forEach(i => { if (i.pronto) return; const cena1 = i === it.placa && n < fases.findIndex(x => x.item === it.placa); naMesa(i); i.obj.visible = f?.item === i || f?.mostra === i || cena1; });
    pc.caixaPlaca.visible = !it.placa.pronto && placa.visible;
    f?.inicio?.();
    if (f?.pontos) marcarPontos(f);
    if (f?.tipo === 'peca') marca(() => f.item.mp.clone().add(V(0, 0, 0)), 'Arraste daqui', 'dica').tabIndex = -1;
    if (f?.tipo === 'cabo') { porCabo(f.cabo, f.cabo.a); ['a', 'b'].forEach((lado, i) => { const el = marca(f.cabo[lado].clone().add(V(0, 0, 14)), f.cabo.rot[i], `cabo ${lado}`); if (lado === 'a') el.addEventListener('pointerdown', pegarCabo); el.addEventListener('click', () => { if (!puxando?.andou) tocarPonta(lado); }); }); }
    cena.renderer.shadowMap.needsUpdate = true; enquadrar(dur); contar();
  }
  function avancar() { resolvido = fases[n].fim ?? ''; n += 1; feitos = new Set(); if (n >= fases.length) { limparMarcas(); aviso = ''; verTudo(0.9); contar(); } else preparar(); }
  async function certo(f) { ocupado = true; aviso = ''; limparMarcas(); contar(); await f.certoFaz?.(); if (!vivo) return; ocupado = false; avancar(); }
  async function ponto(i) {
    const f = fases[n]; if (ocupado || feitos.has(i) || !f?.pontos) return;
    if (f.tipo === 'achar') { if (f.pontos[i].certo) certo(f); else { aviso = f.pontos[i].erro; resolvido = ''; contar(); } return; }
    if (f.emOrdem && i !== feitos.size) { aviso = f.emOrdem; contar(); return; }
    ocupado = true; aviso = ''; feitos.add(i); const foco = Boolean(document.activeElement?.closest?.('.rk-pt')); limparMarcas(); cena.pedir();
    await f.pontos[i].fazer(); if (!vivo) return; ocupado = false;
    if (feitos.size === f.pontos.length) avancar(); else { marcarPontos(f); if (foco) marcas[0]?.element.focus({ preventScroll: true }); cena.pedir(); contar(); }
  }
  function escolher(i) { const f = fases[n]; if (ocupado || f?.tipo !== 'escolha') return; if (f.opcoes[i].certo) certo(f); else { aviso = f.opcoes[i].erro; contar(); } }
  async function encaixar(i) {
    const f = fases[n]; ocupado = true; vaga.visible = false; limparMarcas(); aviso = '';
    const p0 = i.obj.position.clone(), q0 = i.obj.quaternion.clone(), longe = pose(i, i.vem), fim = pose(i);
    const camera = f.pertoV ?? (f.perto && daPlaca(...f.perto[0], f.perto[1], f.perto[2])); if (camera) verVista(camera, 0.55);
    await cena.tween(0.55, k => { i.obj.position.lerpVectors(p0, longe.p, k); i.obj.quaternion.slerpQuaternions(q0, longe.q, k); });
    await cena.tween(0.65, k => { i.obj.position.lerpVectors(longe.p, fim.p, k); }); if (!vivo) return;
    som.clique(); instalar(i); await f.depois?.(); await espera(0.45); if (!vivo) return; ocupado = false; avancar();
  }

  /* ---------- arrastar ---------- */
  const dom = cena.renderer.domElement, ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), plano = new THREE.Plane(), tmp = V(0, 0, 0);
  let arrasto = null, puxando = null, ponta = false;
  const mirar = e => { const q = dom.getBoundingClientRect(); ptr.set(((e.clientX - q.left) / q.width) * 2 - 1, -((e.clientY - q.top) / q.height) * 2 + 1); ray.setFromCamera(ptr, cena.camera); };
  const naTela = p => { const q = dom.getBoundingClientRect(); tmp.copy(p); raiz.localToWorld(tmp).project(cena.camera); return [q.left + (tmp.x + 1) / 2 * q.width, q.top + (1 - tmp.y) / 2 * q.height]; };
  const planoEm = p => plano.setFromNormalAndCoplanarPoint(cena.camera.getWorldDirection(V(0, 0, 0)).negate(), p);
  function descer(e) {
    if (ocupado || e.button || fases[n]?.tipo !== 'peca') return; mirar(e); const i = fases[n].item; if (!ray.intersectObject(i.alvo, false).length) return;
    e.stopImmediatePropagation(); cena.controles.enabled = false; limparMarcas(); som.snap(); planoEm(i.obj.position);
    const p = ray.ray.intersectPlane(plano, V(0, 0, 0)), fim = pose(i), c = i.centro.clone().applyQuaternion(fim.q).add(fim.p), [ax, ay] = naTela(c);
    arrasto = { i, desl: i.obj.position.clone().sub(p), fim, longe: pose(i, i.vem.clone().multiplyScalar(0.55)), ax, ay, d0: Math.hypot(e.clientX - ax, e.clientY - ay) }; dom.style.cursor = 'grabbing';
    vaga.scale.copy(i.tam).addScalar(2); vaga.position.copy(c); vaga.quaternion.copy(fim.q); vaga.visible = true; aviso = ''; contar(); cena.pedir();
  }
  function mover(e) {
    if (puxando) { moverCabo(e); return; }
    if (!arrasto) { if (fases[n]?.tipo === 'peca' && !ocupado && e.target === dom) { mirar(e); dom.style.cursor = ray.intersectObject(fases[n].item.alvo, false).length ? 'grab' : ''; } return; }
    mirar(e); const { i, desl, longe, ax, ay, d0 } = arrasto, d = Math.hypot(e.clientX - ax, e.clientY - ay), [bx] = naTela(V(0, 0, 0)), [cx] = naTela(cena.camera.localToWorld(V(1, 0, 0)).sub(cena.camera.position));
    const raio = Math.max(44, Math.min(110, Math.max(i.tam.x, i.tam.y) * Math.abs(cx - bx) * 0.42)); arrasto.perto = d < raio;
    if (arrasto.perto) { i.obj.position.copy(longe.p); i.obj.quaternion.copy(longe.q); }
    else { const p = ray.ray.intersectPlane(plano, V(0, 0, 0)); if (p) i.obj.position.copy(p.add(desl)); i.obj.quaternion.slerpQuaternions(i.mq, longe.q, Math.max(0, Math.min(1, 1.25 - d / d0))); }
    const novo = arrasto.perto ? 'Solte aqui.' : ''; if (novo !== aviso) { aviso = novo; if (novo) som.snap(); contar(); } matVaga.opacity = arrasto.perto ? 0.55 : 0.32; cena.pedir();
  }
  async function subir(e) {
    if (puxando) { soltarCabo(e); return; } if (!arrasto) return;
    const { i, perto } = arrasto; arrasto = null; cena.controles.enabled = true; dom.style.cursor = ''; if (perto) { encaixar(i); return; }
    ocupado = true; vaga.visible = false; const p0 = i.obj.position.clone(), q0 = i.obj.quaternion.clone(); await cena.tween(0.35, k => { i.obj.position.lerpVectors(p0, i.mp, k); i.obj.quaternion.slerpQuaternions(q0, i.mq, k); }); if (!vivo) return;
    ocupado = false; preparar(0); aviso = 'Leve até o contorno verde.'; contar();
  }
  function pegarCabo(e) { if (ocupado || e.button) return; puxando = { x: e.clientX, y: e.clientY, andou: false }; e.currentTarget.releasePointerCapture?.(e.pointerId); }
  function moverCabo(e) {
    if (Math.hypot(e.clientX - puxando.x, e.clientY - puxando.y) > 8) puxando.andou = true; if (!puxando.andou) return;
    const c = fases[n].cabo; mirar(e); planoEm(c.b.clone().add(V(0, 0, 30))); const p = ray.ray.intersectPlane(plano, V(0, 0, 0)); if (!p) return; marcas[0].element.style.opacity = 0; porCabo(c, p, true); cena.pedir();
  }
  function soltarCabo(e) {
    const { andou } = puxando; setTimeout(() => { puxando = null; }, 0); if (!andou) return; const c = fases[n].cabo, [x, y] = naTela(c.b);
    if (Math.hypot(e.clientX - x, e.clientY - y) < 56) { ponta = false; encaixarCabo(c); } else { marcas[0].element.style.opacity = 1; porCabo(c, c.a); aviso = 'Leve o plugue até o outro ponto destacado.'; contar(); cena.pedir(); }
  }
  function tocarPonta(lado) { if (ocupado) return; if (lado === 'b' && ponta) { ponta = false; encaixarCabo(fases[n].cabo); return; } ponta = lado === 'a'; marcas[0].element.classList.toggle('sel', ponta); aviso = ponta ? 'Agora clique no conector.' : 'Comece pelo plugue.'; contar(); }
  dom.addEventListener('pointerdown', descer, true); window.addEventListener('pointermove', mover); window.addEventListener('pointerup', subir); window.addEventListener('pointercancel', subir);

  /* ---------- voltar ou pular ---------- */
  function zerar() {
    cena.pararTweens(); ocupado = false; ponta = false; arrasto = null; puxando = null; feitos = new Set(); resolvido = ''; aviso = ''; cena.controles.enabled = true;
    [...caixaCabo.keys()].forEach(semCabo); porHdmi(null); pc.energia(false); pc.giro.parado.clear(); tela('off');
    pc.tampa.visible = pc.teto.visible = true; pc.tampa.position.set(0, 0, 0); pc.teto.position.y = 0; pc.dedos.forEach(d => { d.visible = true; d.position.x = X_TRAS - 8; }); pc.aro.rotation.x = pc.alavanca.rotation.x = 0; pc.capa.visible = true; [0, 1, 2, 3].forEach(i => abre(i, 0));
    [pc.parafSsd, ...pc.parafPlaca, ...pc.parafCooler, ...pc.parafFonte, ...pc.parafGpu, ...pc.espacadores, pc.pasta, pc.seringa, pc.chave].forEach(o => { o.visible = false; }); pc.pelicula.visible = true; pc.espelhosPci.forEach(e => { e.visible = true; }); pc.travaPci.rotation.y = 0; pc.forca.visible = false; pc.forca.position.x = 0; pc.chaveFonte.rotation.z = 0; pastaEm(gota, 3);
    itens.forEach(i => { i.pronto = false; naMesa(i); i.obj.visible = i === it.placa; });
  }
  function irPara(etapa) {
    zerar(); n = 0;
    while (n < fases.length && fases[n].etapa < etapa) { const f = fases[n]; f.pontos?.forEach(p => p.instante?.()); f.instante?.(); if (f.item) { instalar(f.item); if (f.item === it.cooler) pastaEm(gota + 11, 0.5); } if (f.cabo) porCabo(f.cabo); n += 1; }
    if (n >= fases.length) { limparMarcas(); contar(); } else preparar(0);
  }
  function fazerPorMim() {
    const f = fases[n]; if (!f || ocupado) return;
    if (f.tipo === 'pausa') { som.clique(); avancar(); } else if (f.tipo === 'achar') ponto(f.pontos.findIndex(p => p.certo)); else if (f.tipo === 'escolha') escolher(f.opcoes.findIndex(o => o.certo));
    else if (f.tipo === 'pontos') ponto(f.pontos.findIndex((_, i) => !feitos.has(i))); else if (f.tipo === 'peca') encaixar(f.item); else encaixarCabo(f.cabo);
  }

  // reflexos: sem um ambiente em volta, metal e vidro ficam chapados
  const pmrem = new THREE.PMREMGenerator(cena.renderer), sala = new RoomEnvironment(), reflexo = pmrem.fromScene(sala, 0.04); sala.dispose?.(); pmrem.dispose(); cena.scene.environment = reflexo.texture; cena.scene.environmentIntensity = 0.42;
  const ceu = cena.scene.children.find(o => o.isHemisphereLight); if (ceu) ceu.intensity = 0.95; cena.sol.intensity = 1.35;
  cena.definir({ objeto: raiz, sombra: 900 }); if (cena.host.clientWidth) cena.medir();
  const olhar = new ResizeObserver(() => { if (!ocupado) enquadrar(0); }); olhar.observe(cena.host);
  pc.iniciar(cena); irPara(0);
  // para o balão: o que está em andamento e onde a peça ou o cabo vai parar, em pontos da tela
  const alvoDe = f => { if (f?.tipo !== 'peca') return null; const q = pose(f.item); return naTela(f.item.centro.clone().applyQuaternion(q.q).add(q.p)); };
  const gesto = () => ({ ocupado, arrasto: Boolean(arrasto || puxando?.andou), alvo: arrasto ? [arrasto.ax, arrasto.ay] : puxando ? naTela(fases[n].cabo.b) : alvoDe(fases[n]) });
  return { irPara, fazerPorMim, escolher, enquadrar, verTudo, gesto, setSom(x) { som.setAtivo(x); contar(); },
    destruir() { vivo = false; olhar.disconnect(); limparMarcas(); dom.removeEventListener('pointerdown', descer, true); window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', subir); window.removeEventListener('pointercancel', subir); [...caixaCabo.keys()].forEach(semCabo); itens.forEach(i => { i.alvo.geometry.dispose(); i.alvo.material.dispose(); }); vaga.geometry.dispose(); matVaga.dispose(); reflexo.dispose(); cena.scene.environment = null; pc.destruir(); } };
}
