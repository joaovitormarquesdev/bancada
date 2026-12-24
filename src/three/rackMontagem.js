// Montagem do rack de piso peça por peça: rodas, porcas-gaiola, equipamentos, parafusos, cabos e energia.
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { montarRack3D, ALTURA_U } from './rack3d.js';
import { criarAudioPcbs } from './somMontagem.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const MESA = { x: 830, z: 60, h: 430 };

// base: o U mais baixo que o equipamento ocupa
export const PECAS = [
  { tipo: 'nobreak', base: 1, nome: 'Nobreak de 3U', artigo: 'o nobreak', por: 'É o mais pesado, por causa das baterias. Embaixo, ele firma o rack. Na vida real, levante em duas pessoas.', errado: 'Ali o nobreak deixa o rack com o peso no alto, e ele pode tombar. O lugar dele é na base.' },
  { tipo: 'pdu', base: 4, nome: 'Régua PDU', artigo: 'a régua PDU', por: 'A régua distribui a energia do nobreak. Logo acima dele, o cabo fica curto.', errado: 'A régua recebe energia do nobreak. Perto dele o cabo fica curto e não cruza com os de rede.' },
  { tipo: 'servidor', base: 6, nome: 'Servidor de 2U', artigo: 'o servidor', por: 'Também é pesado e esquenta. Fica embaixo, com 1U livre para o ar passar.', errado: 'O servidor é pesado e fundo. Ele vai na metade de baixo, com 1U livre para ventilar.' },
  { tipo: 'patch', base: 18, nome: 'Patch panel', artigo: 'o patch panel', por: 'Os cabos das salas chegam pelo teto, então ele fica no topo.', errado: 'Os cabos do prédio chegam por cima. No topo eles entram no patch panel sem atravessar o rack.' },
  { tipo: 'guia', base: 17, nome: 'Organizador de cabos', artigo: 'o organizador', por: 'Entre o patch panel e o switch, ele esconde a sobra dos patch cords.', errado: 'O organizador trabalha entre o patch panel e o switch. Longe deles, não organiza nada.' },
  { tipo: 'switch', base: 16, nome: 'Switch de 24 portas', artigo: 'o switch', por: 'Perto do patch panel, bastam cabos de 30 cm.', errado: 'Longe do patch panel, você precisaria de 24 cabos compridos atravessando a frente.' },
  { tipo: 'firewall', base: 15, nome: 'Firewall', artigo: 'o firewall', por: 'Ele liga a internet ao switch. Fica logo abaixo.', errado: 'O firewall conversa direto com o switch. Deixe os dois juntos.' },
];
export const CHAMADOS = [
  { nome: 'Mesa 7 sem rede', fala: 'Minha mesa é a 7. Fiquei sem rede depois que limparam a sala do rack.' },
  { nome: 'Ninguém navega', fala: 'Nenhum site abre, em computador nenhum. Só a impressora da rede funciona.' },
  { nome: 'Nobreak apitando', fala: 'Tem um apito na sala do rack a cada meio minuto. A luz não caiu.' },
  { nome: 'Pessoa nova na mesa 21', fala: 'Alguém começa amanhã na mesa 21. O ponto na parede já existe, mas não tem rede.' },
];
export const ETAPAS_RACK = ['Rodas e aterramento', ...PECAS.map(p => p.nome), 'Cabos de energia', 'Cabos de rede', 'Etiquetas e velcro', 'Ligar e fechar', ...CHAMADOS.map(c => `Chamado: ${c.nome.toLowerCase()}`)];
const E_FORCA = 8, E_REDE = 9, E_ARRUMAR = 10, E_LIGAR = 11, E_CHAMADO = 12;

export function montarRackPassoAPasso(cena, avisar) {
  const rk = montarRack3D(cena), { med, mats } = rk;
  const som = criarAudioPcbs();
  const { U, FRENTE_Z, Y_BASE_U, RW, RD, W_19 } = med;
  const XR = W_19 / 2 - 10;
  const yDe = p => Y_BASE_U + (p.base - 1 + ALTURA_U[p.tipo] / 2) * U;
  const dyDe = p => (ALTURA_U[p.tipo] === 1 ? 12 : (ALTURA_U[p.tipo] * U) / 2 - 14);

  // ---------- mesa de apoio, peças, porcas, chave ----------
  const mesa = new THREE.Group(); rk.raiz.add(mesa);
  const madeira = rk.regMat(new THREE.MeshLambertMaterial({ color: 0xc79a63 }));
  rk.addCaixa(mesa, 600, 26, 620, madeira, MESA.x, MESA.h - 13, MESA.z, { contorno: true });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) rk.addCaixa(mesa, 28, MESA.h - 26, 28, mats.aco, MESA.x + sx * 270, (MESA.h - 26) / 2, MESA.z + sz * 280);

  const geoPorca = rk.regGeo(new THREE.BoxGeometry(11, 10, 5));
  const matPorca = rk.regMat(new THREE.MeshLambertMaterial({ color: 0xe9edf3 }));
  const itens = PECAS.map(p => {
    const obj = rk.construirEquipamento(p.tipo, 0), y = yDe(p), alt = ALTURA_U[p.tipo] * U;
    obj.userData.movel = true;
    rk.raiz.add(obj);
    // área de pegar maior que a peça: 1U é fininho na tela
    const alvo = new THREE.Mesh(rk.regGeo(new THREE.BoxGeometry(W_19 + 30, Math.max(alt, 90), 420)), rk.regMat(new THREE.MeshBasicMaterial({ visible: false })));
    alvo.position.z = FRENTE_Z - 180; obj.add(alvo);
    const porcas = [-1, 1].map(sx => [-1, 1].map(sy => { const m = new THREE.Mesh(geoPorca, matPorca); m.position.set(sx * XR, y + sy * dyDe(p), FRENTE_Z + 1); m.visible = false; rk.raiz.add(m); return m; }));
    return { ...p, obj, alvo, y, alt, porcas, mesa: V(MESA.x, MESA.h + alt / 2 + 1, MESA.z - 60), final: V(0, y, 0) };
  });

  const chave = new THREE.Group(); chave.visible = false; chave.userData.movel = true;
  {
    const haste = new THREE.Mesh(rk.regGeo(new THREE.CylinderGeometry(3, 3, 110, 10)), mats.prata), cabo = new THREE.Mesh(rk.regGeo(new THREE.CylinderGeometry(13, 11, 90, 8)), rk.regMat(new THREE.MeshLambertMaterial({ color: 0xf0c419 })));
    for (const [m, z] of [[haste, 55], [cabo, 150]]) { m.rotation.x = Math.PI / 2; m.position.z = z; chave.add(m); }
  }
  rk.raiz.add(chave);

  // contorno verde do lugar certo durante o arrasto
  const matVaga = rk.regMat(new THREE.MeshBasicMaterial({ color: 0x3fbf6b, transparent: true, opacity: 0.32, depthWrite: false }));
  const vaga = new THREE.Mesh(rk.regGeo(new THREE.BoxGeometry(1, 1, 1)), matVaga); vaga.visible = false; rk.raiz.add(vaga);

  // ---------- cabos ----------
  const grupoCabos = new THREE.Group(); rk.raiz.add(grupoCabos);
  let geosCabo = [];
  const tubo = (pts, raio, mat, pai = grupoCabos) => {
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 56, raio, 7), m = new THREE.Mesh(g, mat);
    geosCabo.push(g); pai.add(m); return m;
  };
  const it = tipo => itens.find(i => i.tipo === tipo);
  const Z = FRENTE_Z;
  const pelaLateral = (a, b, lado, k = 0) => {
    const x = lado * (RW / 2 - 40) + k * 4;
    return [a, V(a.x, a.y, a.z + 22), V(x, a.y - 4, Z + 26 + k * 3), V(x, (a.y + b.y) / 2, Z + 20 + k * 3), V(x, b.y - 4, Z + 26 + k * 3), V(b.x, b.y, b.z + 22), b];
  };
  const tomada = i => V(-105 + i * 42, it('pdu').y, Z + 5);
  // a entrada de força fica atrás: o cabo some pela lateral, na altura do equipamento
  const atras = (tipo, dy = 0) => V(RW / 2 - 62, it(tipo).y + dy, Z + 4);
  const porBaixo = (a, b, k) => [a, V(a.x, a.y - 6, a.z + 26), V(RW / 2 - 40 + k * 4, a.y - 8, Z + 30), V(RW / 2 - 40 + k * 4, (a.y + b.y) / 2, Z + 24), V(b.x + 14, b.y, Z + 22), b, V(b.x + 8, b.y, Z - 60)];
  const pt = i => V(rk.porta24X(i), it('patch').y - 3.5, Z + 9), sw = i => V(rk.portaSwitchX(i), it('switch').y - 3, Z + 9), fw = i => V(-26 + i * 23.4, it('firewall').y - 4, Z + 9);
  const patchCord = i => { const a = pt(i), b = sw(i), yg = it('guia').y; return [a, V(a.x, a.y - 8, a.z + 20), V(a.x * 0.97, yg + 4, Z + 22), V(b.x, yg - 6, Z + 22), V(b.x, b.y + 6, b.z + 20), b]; };
  const curto = (a, b) => [a, V(a.x, a.y, a.z + 26), V((a.x + b.x) / 2, (a.y + b.y) / 2, Z + 44), V(b.x, b.y, b.z + 26), b];

  const FORCA = [
    { nome: 'Nobreak na régua', a: tomada(0), b: atras('nobreak'), rot: ['Régua', 'Nobreak'], por: 'A régua recebe energia do nobreak, e não da parede. Assim, tudo que estiver nela fica protegido.' },
    { nome: 'Servidor', a: tomada(1), b: atras('servidor'), rot: ['Tomada 2', 'Servidor'], por: 'A entrada de força fica atrás. O cabo desce pela lateral direita, separado dos de rede.' },
    { nome: 'Switch', a: tomada(2), b: atras('switch'), rot: ['Tomada 3', 'Switch'], por: 'Força de um lado, rede do outro. Isso reduz interferência e facilita a manutenção.' },
    { nome: 'Firewall', a: tomada(3), b: atras('firewall'), rot: ['Tomada 4', 'Firewall'], por: 'Se o firewall desligar, a empresa inteira fica sem internet.' },
  ].map((c, k) => ({ ...c, k, pts: porBaixo(c.a, c.b, k), raio: 4, mat: mats.preto }));
  const REDE = [
    { nome: 'Porta 1 do patch panel no switch', a: pt(0), b: sw(0), pts: patchCord(0), portas: [0], rot: ['Painel 1', 'Switch 1'], por: 'Atrás da porta 1 do painel está o cabo que vai até uma mesa. Este patch cord acende aquela mesa.', mat: mats.azul },
    { nome: 'Porta 2 do patch panel no switch', a: pt(1), b: sw(1), pts: patchCord(1), portas: [1], rot: ['Painel 2', 'Switch 2'], por: 'Porta 2 com porta 2. Com a mesma numeração, você acha qualquer mesa sem seguir cabo com a mão.', mat: mats.azul2, resto: true },
    { nome: 'Firewall no switch', a: fw(3 + 1), b: sw(23), pts: curto(fw(4), sw(23)), portas: [23], rot: ['LAN', 'Switch 24'], por: 'Este é o caminho da internet: do firewall para o switch, e do switch para todo mundo.', mat: mats.amarelo },
    { nome: 'Servidor no switch', a: V(-RW / 2 + 62, it('servidor').y, Z + 4), b: sw(22), pts: pelaLateral(V(-RW / 2 + 62, it('servidor').y, Z + 4), sw(22), -1), portas: [22], rot: ['Servidor', 'Switch 23'], por: 'A rede do servidor também sai por trás e sobe pela lateral esquerda, longe da energia.', mat: mats.azul },
  ].map(c => ({ ...c, raio: 2.6 }));

  // ---------- peças que só aparecem depois: terra, velcro, bateria ----------
  const texs = [], cordas = new Map();
  let solto = null, bip = 0;
  const tirarSolto = () => { if (solto) { grupoCabos.remove(solto); solto = null; } };
  const bipar = liga => { clearInterval(bip); bip = 0; if (liga) { som.bipe(); bip = setInterval(() => { if (!document.hidden && cena.visivel) som.bipe(); }, 4000); } };
  const matVelcro = rk.regMat(new THREE.MeshLambertMaterial({ color: 0x1a1c22 }));
  const matTerra = rk.regMat(new THREE.MeshLambertMaterial({ color: 0x2f9e4f })), matCobre = rk.regMat(new THREE.MeshLambertMaterial({ color: 0xc9742f }));
  rk.addCaixa(rk.raiz, 14, 46, 210, matCobre, -878, 250, 330, { contorno: true });
  const pTerra = [V(-RW / 2 + 13, 112, RD / 2 + 3), V(-869, 250, 330)];
  const parTerra = pTerra.map((p, i) => { const m = rk.addCaixa(rk.raiz, i ? 8 : 16, 16, i ? 16 : 8, mats.prata, p.x, p.y, p.z); m.visible = false; return m; });
  const caboTerra = new THREE.Mesh(rk.regGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([pTerra[0], V(-RW / 2 - 40, 70, RD / 2 + 26), V(-480, 8, 380), V(-760, 8, 350), V(-850, 120, 330), pTerra[1]], false, 'centripetal'), 70, 5, 8)), matTerra); rk.raiz.add(caboTerra);
  // gaveta da bateria na frente do nobreak
  const nb = { g: new THREE.Group(), tampa: new THREE.Group(), paraf: [] };
  {
    const o = it('nobreak'), g = nb.g; g.position.set(-120, 0, Z); o.obj.add(g);
    const oco = rk.regMat(new THREE.MeshBasicMaterial({ color: 0x0b0c10 })), m = (cor) => rk.regMat(new THREE.MeshLambertMaterial({ color: cor }));
    const buraco = new THREE.Mesh(rk.regGeo(new THREE.PlaneGeometry(166, 92)), oco); buraco.position.z = 2.9; g.add(buraco);
    const bateria = cor => { const b = new THREE.Group(); rk.addCaixa(b, 150, 78, 240, m(0x2b2f3a), 0, 0, 0, { contorno: true }); rk.addCaixa(b, 96, 46, 2, m(cor), -16, 4, 121); rk.addCaixa(b, 60, 6, 3, m(0x23263a), -26, 14, 122); rk.addCaixa(b, 74, 4, 3, m(0x6a7288), -19, 2, 122); b.position.z = -114; b.visible = false; g.add(b); return b; };
    nb.velha = bateria(0xe0b95a); nb.nova = bateria(0x7fd19a);
    nb.plugue = new THREE.Group(); rk.addCaixa(nb.plugue, 26, 16, 12, m(0xc0362f), 0, 0, 0, { contorno: true }); rk.addCaixa(nb.plugue, 12, 5, 5, m(0xc0362f), 18, 4, -2); rk.addCaixa(nb.plugue, 12, 5, 5, m(0x15171d), 18, -4, -2); nb.plugue.position.set(52, -22, 9); g.add(nb.plugue);
    const chapa = rk.addCaixa(nb.tampa, 170, 96, 4, m(0x3b4250), 0, 0, 14, { contorno: true }); chapa.castShadow = false;
    for (let k = -5; k <= 5; k++) rk.addCaixa(nb.tampa, 100, 2.4, 2, matVelcro, 0, k * 7, 16.6);
    for (const l of [-1, 1]) { const p = new THREE.Mesh(rk.regGeo(new THREE.CylinderGeometry(6, 6, 5, 14)), mats.prata); p.rotation.x = Math.PI / 2; p.position.set(l * 74, 0, 18); nb.paraf.push(p); g.add(p); }
    g.add(nb.tampa);
  }

  // ---------- fases ----------
  const rodas = [-1, 1].map(s => V(s * (RW / 2 - 58), 34, RD / 2 - 40));
  const luzesRoda = rodas.map(p => { const m = rk.addCaixa(rk.raiz, 34, 9, 26, mats.freio, p.x, 14, p.z + 14); m.visible = false; return m; });
  const fases = [{ etapa: 0, tipo: 'pontos', acao: 'Clique no freio de cada roda', texto: 'O rack não pode andar enquanto você empurra 30 kg para dentro dele.', vista: [V(0, 150, 200), 700, 420],
    pontos: rodas.map((pos, i) => ({ pos, rot: 'Travar', instante: () => { luzesRoda[i].visible = true; }, fazer: async () => { som.clique(); luzesRoda[i].visible = true; await cena.tween(0.2, k => { luzesRoda[i].position.y = 34 - 20 * k; }); } })) }];
  fases.push({ etapa: 0, tipo: 'pontos', acao: 'Ligue o fio terra', texto: 'O fio verde une a estrutura do rack ao terra do prédio. Vem antes da energia, para um choque nunca passar por você.', vista: [V(-560, 170, 340), 760, 420],
    pontos: pTerra.map((p, i) => ({ pos: p, rot: i ? 'Barra de terra' : 'Rack', instante: () => { parTerra[i].visible = true; caboTerra.visible = true; }, fazer: async () => { som.parafuso(); parTerra[i].visible = true; if (parTerra.every(m => m.visible)) { caboTerra.visible = true; const t = caboTerra.geometry.index.count; await cena.tween(0.8, k => caboTerra.geometry.setDrawRange(0, Math.floor(t * k / 6) * 6)); som.cabo(); } } })) });
  itens.forEach((item, n) => {
    const vista = [V(0, item.y, Z), 620, Math.max(260, item.alt + 180)], h = ALTURA_U[item.tipo];
    const faixa = h === 1 ? `no U${item.base}` : `nos U${item.base} a U${item.base + h - 1}`;
    fases.push({ etapa: n + 1, tipo: 'pontos', item, acao: `Encaixe as porcas ${faixa}`, texto: 'A porca-gaiola prende no furo quadrado do trilho e segura o parafuso. Vai uma dupla de cada lado.', vista,
      pontos: [-1, 1].map((sx, i) => ({ pos: V(sx * XR, item.y, Z + 6), rot: i ? 'Direita' : 'Esquerda', instante: () => item.porcas[i].forEach(m => { m.visible = true; }), fazer: async () => { som.snap(); item.porcas[i].forEach(m => { m.visible = true; }); await cena.tween(0.22, k => item.porcas[i].forEach(m => { m.position.z = Z + 60 * (1 - k) + 1; })); } })) });
    fases.push({ etapa: n + 1, tipo: 'peca', item, acao: `Arraste ${item.artigo} e encaixe ${faixa}`, texto: item.por });
    const dy = dyDe(item), lista = h === 1 ? [[-1, 0], [1, 0]] : [[-1, 1], [1, 1], [-1, -1], [1, -1]];
    const pfs = (sx, sy) => item.obj.userData.parafusos.filter(p => Math.sign(p.position.x) === sx && (!sy || Math.sign(p.position.y) === sy));
    fases.push({ etapa: n + 1, tipo: 'pontos', item, acao: h === 1 ? 'Aperte os parafusos dos dois lados' : 'Aperte os quatro parafusos', texto: h === 1 ? 'Aperte até firmar. Força demais espana a rosca da porca.' : 'Comece pelos de cima, que seguram a peça no lugar enquanto você faz os de baixo.', vista,
      pontos: lista.map(([sx, sy]) => ({ pos: V(sx * XR, item.y + sy * dy, Z + 6), rot: 'Parafusar', instante: () => pfs(sx, sy).forEach(p => { p.visible = true; }), fazer: async () => { for (const p of pfs(sx, sy)) { som.parafuso(); p.visible = true; const z = p.position.z; chave.visible = true; await cena.tween(0.36, k => { p.position.z = z + 18 * (1 - k); p.rotation.z = k * 9; chave.position.set(p.position.x, item.y + p.position.y, p.position.z + 2); chave.rotation.z = -k * 9; }); p.position.z = z; } chave.visible = false; } })) });
  });
  const faseCabo = (c, etapa, vista) => ({ etapa, tipo: 'cabo', cabo: c, acao: `Ligue: ${c.nome}`, texto: c.por, vista });
  FORCA.forEach(c => { const y = (c.a.y + c.b.y) / 2; fases.push(faseCabo(c, E_FORCA, [V(40, y, Z), 640, Math.abs(c.a.y - c.b.y) + 200])); });
  REDE.forEach(c => { const y = (c.a.y + c.b.y) / 2; fases.push(faseCabo(c, E_REDE, [V(0, y, Z), 560, Math.abs(c.a.y - c.b.y) + 150])); });

  // etiquetas nas duas pontas e velcro nas laterais
  const arrumacao = new THREE.Group(); rk.raiz.add(arrumacao);
  const etiquetas = new THREE.Group(), velcros = [];
  arrumacao.add(etiquetas);
  const geoEtq = rk.regGeo(new THREE.PlaneGeometry(9.5, 7));
  function etiqueta(num, p, sobe) {
    const c = document.createElement('canvas'); c.width = 76; c.height = 56; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 76, 56); x.strokeStyle = '#23263a'; x.lineWidth = 4; x.strokeRect(2, 2, 72, 52);
    x.fillStyle = '#23263a'; x.font = '700 38px sans-serif'; x.textAlign = 'center'; x.fillText(num, 38, 42);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; texs.push(t);
    const m = new THREE.Mesh(geoEtq, rk.regMat(new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }))); m.position.set(p.x, p.y + sobe, p.z + 21); etiquetas.add(m);
  }
  for (let i = 0; i < 20; i++) { etiqueta(i + 1, pt(i), -9); etiqueta(i + 1, sw(i), 7); }
  const locaisVelcro = [V(RW / 2 - 34, it('servidor').y + 110, Z + 24), V(RW / 2 - 34, it('switch').y - 130, Z + 24), V(-RW / 2 + 40, it('servidor').y + 230, Z + 22)];
  for (const p of locaisVelcro) { const m = rk.addCaixa(arrumacao, 28, 15, 22, matVelcro, p.x, p.y, p.z); velcros.push(m); }
  fases.push({ etapa: E_ARRUMAR, tipo: 'pontos', acao: 'Etiquete as duas pontas', texto: 'O mesmo número no painel e no switch. Daqui a seis meses, você acha a mesa 7 em dois segundos.', vista: [V(-60, it('guia').y, Z), 330, 150],
    pontos: [{ pos: V(-60, it('guia').y, Z + 30), rot: 'Etiquetar', instante: () => { etiquetas.visible = true; }, fazer: async () => { etiquetas.visible = true; const l = etiquetas.children; l.forEach(m => { m.visible = false; }); som.snap(); await cena.tween(1.3, k => { const q = Math.ceil(k * l.length); for (let i = 0; i < q; i++) if (!l[i].visible) { l[i].visible = true; if (i % 6 === 0) som.snap(); } }); } }] });
  fases.push({ etapa: E_ARRUMAR, tipo: 'pontos', acao: 'Prenda os cabos com velcro', texto: 'Velcro abre e fecha. Abraçadeira de plástico apertada demais amassa o cabo de rede, e trocar um deles exige cortar tudo.', vista: [V(0, 500, Z), 620, 700],
    pontos: velcros.map((m, i) => ({ pos: locaisVelcro[i].clone().setZ(Z + 40), rot: 'Velcro', instante: () => { m.visible = true; }, fazer: async () => { m.visible = true; som.cabo(); await cena.tween(0.35, k => m.scale.set(2 - k, 1, 2 - k)); } })) });

  const ordemLiga = ['nobreak', 'pdu', 'firewall', 'switch', 'servidor'];
  fases.push({ etapa: E_LIGAR, tipo: 'pontos', acao: 'Ligue o nobreak', texto: 'Ele acorda primeiro e alimenta a régua. Depois sobem firewall, switch e servidor.', vista: [V(0, 520, Z), 900, 1000],
    pontos: [{ pos: V(150, it('nobreak').y, Z + 8), rot: 'Ligar', instante: () => rk.energizar(itens.map(i => i.obj), true), fazer: async () => {
      som.post(); await ver(V(60, it('nobreak').y, Z), 420, 200, FRENTE, 0.5); rk.energizar([it('nobreak').obj], true); await cena.tween(0.7, () => {});
      await ver(V(0, 520, Z), 760, 900, FRENTE, 0.8);
      for (const t of ordemLiga.slice(1)) { rk.energizar([it(t).obj], true); som.snap(); await cena.tween(0.4, () => {}); }
      await ver(V(20, it('switch').y, Z), 460, 170, FRENTE, 0.7); await cena.tween(1.1, () => {});
    } }] });
  fases.push({ etapa: E_LIGAR, tipo: 'pontos', acao: 'Coloque a porta e feche', texto: 'Ela saiu no começo para você trabalhar com espaço. A tela perfurada deixa o ar frio entrar pela frente.', vista: [V(60, 520, Z), 1100, 1080],
    pontos: [{ pos: V(RW / 2 - 8, 620, RD / 2), rot: 'Fechar', instante: () => { rk.pivoPorta.visible = true; rk.abrirPorta(false, true); }, fazer: async () => { rk.pivoPorta.visible = true; rk.abrirPorta(true, true); rk.abrirPorta(false, false); await cena.tween(0.6, () => {}); som.clique(); } }] });
  fases.push({ etapa: E_LIGAR, tipo: 'pausa', acao: 'Rack no ar', texto: 'Peso embaixo, rede em cima, força de um lado e dados do outro. Agora começa a vida real: chegaram quatro chamados.', botao: 'Atender os chamados' });

  // ---------- chamados ----------
  const ch = i => ({ etapa: E_CHAMADO + i, chamado: i });
  const abrir = () => { rk.pivoPorta.visible = false; };
  const ligados = () => rk.energizar(itens.map(i => i.obj), true);
  // 1: plugue que saiu da porta 7
  const P7 = 6, ptsSolto7 = () => { const a = pt(P7), b = sw(P7), yg = it('guia').y; return [a, V(a.x, a.y - 8, a.z + 20), V(a.x * 0.97, yg + 4, Z + 26), V(b.x + 6, b.y - 14, Z + 46), V(b.x + 9, b.y - 40, Z + 40)]; };
  fases.push({ ...ch(0), tipo: 'achar', acao: 'Ache a porta com problema', texto: 'Olhe os LEDs do switch. Porta com cabo e sem luz é porta sem ligação.', vista: [V(-60, it('switch').y + 14, Z), 250, 130],
    inicio: () => { abrir(); ligados(); cordas.get(P7).visible = false; solto = tubo(ptsSolto7(), 2.6, mats.azul); const q = new THREE.Mesh(rk.geoPlugue, mats.plugue); q.position.copy(ptsSolto7().at(-1)); solto.add(q); rk.link(it('switch').obj, [P7], false); },
    pontos: [2, 6, 11, 16].map(i => ({ pos: sw(i).clone().add(V(0, -6, 4)), rot: `Porta ${i + 1}`, certo: i === P7, erro: `O LED da porta ${i + 1} está aceso. O problema não é nela.` })),
    certoFaz: async () => { await ver(sw(P7), 90, 60, FRENTE, 0.5); tirarSolto(); som.cabo(); const c = cordas.get(P7); c.visible = true; await cena.tween(0.45, k => { c.position.z = 26 * (1 - k); }); som.clique(); rk.link(it('switch').obj, [P7], true); await cena.tween(1.1, () => {}); },
    fim: 'Era o plugue solto. Alguém esbarrou e a trava não segurou. A trava precisa fazer clique.' });
  // 2: firewall sem energia
  const cFw = FORCA[3];
  fases.push({ ...ch(1), tipo: 'achar', acao: 'Qual equipamento parou?', texto: 'A impressora funciona, então o switch está bem. Quem leva todos para a internet?', vista: [V(0, 480, Z), 700, 760],
    inicio: () => { abrir(); ligados(); rk.energizar([it('firewall').obj], false); rk.link(it('switch').obj, [23], false); cFw.grupo.visible = false; solto = tubo([cFw.b, V(RW / 2 - 28, it('firewall').y - 14, Z + 30), V(RW / 2 - 28, 420, Z + 26), V(RW / 2 - 60, it('pdu').y + 60, Z + 40), V(RW / 2 - 110, it('pdu').y - 26, Z + 50)], 4, mats.preto); },
    pontos: ['switch', 'firewall', 'servidor'].map(t => ({ pos: V(t === 'switch' ? 130 : -150, it(t).y, Z + 16), rot: it(t).nome.split(' ')[0], certo: t === 'firewall', erro: t === 'switch' ? 'O switch está com os LEDs acesos, e a impressora depende dele.' : 'O servidor está ligado. Ele guarda arquivos, não leva ninguém à internet.' })),
    certoFaz: async () => { await ver(V(0, it('firewall').y, Z), 460, 130, FRENTE, 0.5); await cena.tween(1, () => {}); }, fim: 'O firewall está todo apagado. Falta energia nele.' });
  fases.push({ ...ch(1), tipo: 'pontos', acao: 'Religue o firewall na régua', texto: 'O cabo saiu da tomada 4. Em uma empresa grande, use cabo com trava para isso não se repetir.', vista: [V(0, it('pdu').y, Z), 480, 170], fim: 'Internet de volta. O firewall leva um ou dois minutos para subir na vida real.',
    pontos: [{ pos: tomada(3), rot: 'Tomada 4', instante: () => {}, fazer: async () => { await ver(tomada(3), 150, 90, FRENTE, 0.45); tirarSolto(); som.cabo(); cFw.grupo.visible = true; await cena.tween(0.45, k => { cFw.grupo.position.z = 34 * (1 - k); }); som.clique(); await ver(V(0, it('firewall').y + 10, Z), 460, 150, FRENTE, 0.7); rk.energizar([it('firewall').obj], true); rk.link(it('switch').obj, [23], true); som.post(); await cena.tween(1, () => {}); } }] });
  // 3: bateria do nobreak
  const yN = it('nobreak').y, XB = -120, vNb = [V(XB + 40, yN, Z), 420, 190];
  fases.push({ ...ch(2), tipo: 'pontos', acao: 'Solte a tampa da bateria', texto: 'Apito curto com luz na parede quer dizer bateria gasta. Neste modelo, ela troca com tudo ligado.', vista: vNb, inicio: () => { abrir(); ligados(); bipar(true); },
    pontos: [-1, 1].map((l, i) => ({ pos: V(XB + l * 74, yN, Z + 14), rot: 'Soltar', instante: () => {}, fazer: async () => { const p = nb.paraf[i]; som.parafuso(); chave.visible = true; await cena.tween(0.55, k => { p.position.z = 18 + 26 * k; p.rotation.z = -k * 14; chave.position.set(XB + l * 74, yN, Z + p.position.z + 6); chave.rotation.z = -k * 14; }); p.visible = false; chave.visible = false; if (feitos.size === 2) { som.snap(); await cena.tween(0.6, k => { nb.tampa.position.set(-k * 60, -k * 20, k * 150); }); nb.tampa.visible = false; } } })) });
  fases.push({ ...ch(2), tipo: 'pontos', acao: 'Desconecte e puxe a bateria', texto: 'O conector tem encaixe para um lado só. Puxe pelo plugue, nunca pelo fio.', vista: vNb,
    pontos: [{ pos: V(XB + 52, yN - 22, Z + 12), rot: 'Conector', instante: () => {}, fazer: async () => { som.clique(); await cena.tween(0.4, k => { nb.plugue.position.x = 52 + 14 * k; }); } }, { pos: V(XB - 20, yN, Z + 10), rot: 'Bateria', instante: () => {}, fazer: async () => { nb.plugue.position.x = 66; som.cabo(); await cena.tween(0.9, k => { nb.velha.position.z = -114 + 324 * k; }); await cena.tween(0.45, k => { nb.velha.position.x = -330 * k; }); nb.velha.visible = false; } }] });
  fases.push({ ...ch(2), tipo: 'pontos', acao: 'Coloque a bateria nova', texto: 'Mesma tensão e mesma capacidade da antiga. Anote a data na etiqueta: ela dura de 2 a 4 anos.', vista: vNb, fim: 'Parou de apitar. A bateria velha vai para um ponto de coleta, nunca para o lixo comum.',
    pontos: [{ pos: V(XB, yN, Z + 10), rot: 'Encaixar', instante: () => {}, fazer: async () => { nb.nova.visible = true; await cena.tween(0.45, k => { nb.nova.position.set(330 * (1 - k), 0, 210); }); som.cabo(); await cena.tween(0.8, k => { nb.nova.position.z = 210 - 324 * k; }); som.clique(); await cena.tween(0.35, k => { nb.plugue.position.x = 66 - 26 * k; }); nb.tampa.visible = true; nb.paraf.forEach(p => { p.visible = true; p.position.z = 18; }); await cena.tween(0.5, k => { nb.tampa.position.set(-60 * (1 - k), -20 * (1 - k), 150 * (1 - k)); }); som.parafuso(); bipar(false); som.post(); await cena.tween(0.6, () => {}); } }] });
  // 4: ponto novo
  const P21 = 20;
  fases.push({ ...ch(3), ...faseCabo({ nome: 'Mesa 21', a: pt(P21), b: sw(P21), pts: patchCord(P21), rot: ['Painel 21', 'Switch 21'], por: 'O cabo da parede já chega atrás da porta 21 do painel. Falta só o patch cord até o switch.', mat: mats.azul, raio: 2.6, portas: [P21] }, E_CHAMADO + 3, [V(90, it('guia').y, Z), 330, 190]), acao: 'Ligue a mesa 21', inicio: () => { abrir(); ligados(); }, fim: 'LED aceso, mesa pronta. Falta anotar na planilha de pontos: mesa 21, porta 21.' });

  // ---------- câmera ----------
  const FRENTE = V(0.1, 0.14, 1.4), LADO = V(0.42, 0.34, 1.3);
  function ver(centro, larg, alt, dir = FRENTE, dur = 0.6) {
    const c = cena.camera;
    const zoom = Math.min((c.right - c.left) / larg, (c.top - c.bottom) / alt, 9.5);
    return cena.focar(centro, zoom, dur, dir);
  }
  const verTudo = dur => ver(V(330, 470, 60), 1500, 1230, LADO, dur);
  const enquadrar = (dur = 0.6) => { const f = fases[n]; if (!f?.vista || f.tipo === 'peca') return verTudo(dur); return ver(f.vista[0], f.vista[1], f.vista[2], FRENTE, dur); };

  // ---------- marcadores: botões de verdade sobre a cena (mouse, toque e teclado) ----------
  let marcas = [];
  function marca(pos, rot, classe = '') {
    const el = document.createElement('button');
    el.type = 'button'; el.className = `rk-pt ${classe}`; el.innerHTML = `<i></i><span>${rot}</span>`; el.setAttribute('aria-label', rot);
    const o = new CSS2DObject(el); o.position.copy(pos); rk.raiz.add(o); marcas.push(o); return el;
  }
  const limparMarcas = () => { for (const o of marcas) { rk.raiz.remove(o); o.element.remove(); } marcas = []; };

  // ---------- andamento ----------
  let n = 0, feitos = new Set(), ocupado = false, vivo = true, ondeSoltar = null, puxando = null, previa = null, aviso = '', resolvido = '';
  const estado = () => ({ n, total: fases.length, etapa: fases[n]?.etapa ?? ETAPAS_RACK.length, acao: fases[n]?.acao, texto: fases[n]?.texto, tipo: fases[n]?.tipo, feitos: feitos.size, de: fases[n]?.pontos?.length ?? 1, aviso, som: som.ativo, chamado: fases[n]?.chamado, botao: fases[n]?.botao, resolvido });
  const contar = () => avisar(estado());

  function preparar(dur) {
    limparMarcas(); vaga.visible = false; aviso = '';
    const f = fases[n];
    itens.forEach(i => { i.obj.visible = i.pronto || f?.item === i; if (!i.pronto) i.obj.position.copy(i.mesa); });
    mesa.visible = Boolean(f && f.etapa >= 1 && f.etapa <= PECAS.length);
    f?.inicio?.();
    if (f?.tipo === 'pontos' || f?.tipo === 'achar') f.pontos.forEach((p, i) => { if (!feitos.has(i)) { const el = marca(p.pos, p.rot); el.addEventListener('click', () => ponto(i)); } });
    if (f?.tipo === 'peca') { const el = marca(V(f.item.mesa.x, f.item.mesa.y + f.item.alt / 2 + 70, f.item.mesa.z + 200), 'Arraste daqui', 'dica'); el.tabIndex = -1; }
    if (f?.tipo === 'cabo') ['a', 'b'].forEach((lado, i) => { const el = marca(f.cabo[lado], f.cabo.rot[i], `cabo ${lado}`); el.addEventListener('pointerdown', e => pegarCabo(e, lado)); el.addEventListener('click', () => { if (!puxando?.andou) tocarPonta(lado); }); });
    cena.renderer.shadowMap.needsUpdate = true;
    enquadrar(dur); contar();
  }
  function avancar() { resolvido = fases[n].fim ?? ''; n += 1; feitos = new Set(); if (n >= fases.length) { limparMarcas(); mesa.visible = false; aviso = ''; verTudo(0.9); contar(); } else preparar(); }
  async function ponto(i) {
    if (ocupado || feitos.has(i)) return;
    const f = fases[n];
    if (f.tipo === 'achar') {
      if (!f.pontos[i].certo) { aviso = f.pontos[i].erro; resolvido = ''; contar(); return; }
      ocupado = true; aviso = ''; limparMarcas(); await f.certoFaz(); if (!vivo) return; ocupado = false; avancar(); return;
    }
    ocupado = true; feitos.add(i); marcas[f.pontos.filter((_, k) => k < i && !feitos.has(k)).length]?.element.classList.add('ok');
    await f.pontos[i].fazer(); if (!vivo) return;
    ocupado = false;
    if (feitos.size === f.pontos.length) avancar(); else { const foco = document.activeElement?.closest?.('.rk-pt') || document.activeElement === document.body; limparMarcas(); f.pontos.forEach((p, k) => { if (!feitos.has(k)) marca(p.pos, p.rot).addEventListener('click', () => ponto(k)); }); if (foco) marcas[0]?.element.focus({ preventScroll: true }); cena.pedir(); contar(); }
  }
  async function encaixar(item) {
    ocupado = true; vaga.visible = false; limparMarcas();
    const de = item.obj.position.clone(), meio = V(0, item.y, 330);
    await cena.tween(0.35, k => item.obj.position.lerpVectors(de, meio, k));
    await cena.tween(0.5, k => item.obj.position.lerpVectors(meio, item.final, k));
    if (!vivo) return;
    som.clique(); item.pronto = true; ocupado = false; avancar();
  }
  function porCabo(c, animar) {
    const tubos = [], sws = [...(c.portas ?? [])];
    const um = (pts, a, b, mat, chave) => {
      const g = new THREE.Group(); grupoCabos.add(g); tubos.push(tubo(pts, c.raio, mat, g));
      for (const p of [a, b]) { if (!p) continue; const q = new THREE.Mesh(rk.geoPlugue, c.raio > 3 ? mats.preto : mats.plugue); q.position.set(p.x, p.y, p.z - 3); g.add(q); }
      if (chave !== undefined) cordas.set(chave, g); return g;
    };
    c.grupo = um(c.pts, c.a, c.raio < 3 ? c.b : null, c.mat, c.portas?.[0]);
    if (c.resto) for (let i = 2; i < 20; i++) { um(patchCord(i), pt(i), sw(i), i % 2 ? mats.azul2 : mats.azul, i); sws.push(i); }
    rk.link(it('switch').obj, sws, true);
    if (!animar) return Promise.resolve();
    tubos.forEach(t => t.geometry.setDrawRange(0, 0));
    return cena.tween(c.resto ? 1.4 : 0.55, k => tubos.forEach((t, i) => { const q = Math.max(0, Math.min(1, k * (1 + tubos.length * 0.08) - i * 0.08)); t.geometry.setDrawRange(0, Math.floor(t.geometry.index.count * q / 6) * 6); }));
  }
  async function ligarCabo() {
    const c = fases[n].cabo; ocupado = true; limparMarcas(); soltarPrevia(); som.cabo();
    await porCabo(c, true); if (!vivo) return;
    ocupado = false; avancar();
  }

  // ---------- arrastar ----------
  const dom = cena.renderer.domElement, ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), plano = new THREE.Plane(), tmp = V(0, 0, 0);
  let arrasto = null;
  const mirar = e => { const q = dom.getBoundingClientRect(); ptr.set(((e.clientX - q.left) / q.width) * 2 - 1, -((e.clientY - q.top) / q.height) * 2 + 1); ray.setFromCamera(ptr, cena.camera); };
  const naTela = p => { const q = dom.getBoundingClientRect(); tmp.copy(p).project(cena.camera); return [q.left + (tmp.x + 1) / 2 * q.width, q.top + (1 - tmp.y) / 2 * q.height]; };
  const normalCam = () => cena.camera.getWorldDirection(V(0, 0, 0)).negate();

  function descer(e) {
    if (ocupado || e.button || fases[n]?.tipo !== 'peca') return;
    mirar(e); const item = fases[n].item;
    if (!ray.intersectObject(item.alvo, false).length) return;
    e.stopImmediatePropagation(); cena.controles.enabled = false; limparMarcas(); som.snap();
    plano.setFromNormalAndCoplanarPoint(normalCam(), item.obj.position);
    const p = ray.ray.intersectPlane(plano, V(0, 0, 0));
    arrasto = { item, desl: item.obj.position.clone().sub(p) }; dom.style.cursor = 'grabbing';
    vaga.scale.set(W_19, item.alt - 3, 30); vaga.position.set(0, item.y, Z + 2); vaga.visible = true; aviso = ''; contar(); cena.pedir();
  }
  function mover(e) {
    if (puxando) { moverCabo(e); return; }
    if (!arrasto) { if (fases[n]?.tipo === 'peca' && !ocupado && e.target === dom) { mirar(e); dom.style.cursor = ray.intersectObject(fases[n].item.alvo, false).length ? 'grab' : ''; } return; }
    mirar(e); const { item } = arrasto;
    // na frente do rack a peça gruda no U mais próximo; fora dele segue o ponteiro
    const frente = ray.ray.intersectPlane(new THREE.Plane(V(0, 0, 1), -(Z + 100)), V(0, 0, 0));
    ondeSoltar = null;
    if (frente && Math.abs(frente.x) < RW / 2 + 90 && frente.y > Y_BASE_U - 60 && frente.y < Y_BASE_U + 18 * U + 60) {
      const h = ALTURA_U[item.tipo], base = Math.max(1, Math.min(19 - h, Math.round((frente.y - Y_BASE_U) / U - h / 2) + 1));
      ondeSoltar = base; item.obj.position.set(0, Y_BASE_U + (base - 1 + h / 2) * U, 100);
      const certo = base === item.base; matVaga.color.set(certo ? 0x3fbf6b : 0xe8a02a);
      aviso = certo ? 'Solte aqui.' : `Você está no U${base}.`;
    } else { const p = ray.ray.intersectPlane(plano, V(0, 0, 0)); if (p) item.obj.position.copy(p.add(arrasto.desl)); item.obj.position.y = Math.max(item.alt / 2, item.obj.position.y); matVaga.color.set(0x3fbf6b); aviso = ''; }
    contar(); cena.pedir();
  }
  async function subir(e) {
    if (puxando) { soltarCabo(e); return; }
    if (!arrasto) return;
    const { item } = arrasto; arrasto = null; cena.controles.enabled = true; dom.style.cursor = '';
    const base = ondeSoltar; ondeSoltar = null;
    if (base === item.base) { encaixar(item); return; }
    // 1U de diferença é erro de mira, não de decisão
    const msg = base === null ? '' : Math.abs(base - item.base) === 1 ? `Quase. As porcas estão no U${item.base}.` : item.errado;
    ocupado = true; vaga.visible = false; const de = item.obj.position.clone();
    await cena.tween(0.35, k => item.obj.position.lerpVectors(de, item.mesa, k)); if (!vivo) return;
    ocupado = false; preparar(0); aviso = msg; contar();
  }

  // cabo: puxar de uma ponta à outra, ou clicar nas duas
  let ponta = null;
  const soltarPrevia = () => { if (previa) { grupoCabos.remove(previa); previa.geometry.dispose(); geosCabo = geosCabo.filter(g => g !== previa.geometry); previa = null; } };
  function pegarCabo(e, lado) { if (ocupado || e.button) return; puxando = { lado, x: e.clientX, y: e.clientY, andou: false }; e.currentTarget.releasePointerCapture?.(e.pointerId); }
  function moverCabo(e) {
    if (Math.hypot(e.clientX - puxando.x, e.clientY - puxando.y) > 8) puxando.andou = true;
    if (!puxando.andou) return;
    const c = fases[n].cabo, a = c[puxando.lado]; mirar(e);
    const p = ray.ray.intersectPlane(new THREE.Plane(V(0, 0, 1), -(Z + 34)), V(0, 0, 0)); if (!p) return;
    soltarPrevia(); previa = tubo([a, V(a.x, a.y, a.z + 30), V((a.x + p.x) / 2, Math.min(a.y, p.y) - 14, Z + 44), p], c.raio, c.mat); cena.pedir();
  }
  function soltarCabo(e) {
    const { lado, andou } = puxando; setTimeout(() => { puxando = null; }, 0);
    if (!andou) return;
    const outro = fases[n].cabo[lado === 'a' ? 'b' : 'a'], [x, y] = naTela(outro);
    if (Math.hypot(e.clientX - x, e.clientY - y) < 46) { ponta = null; ligarCabo(); } else { soltarPrevia(); aviso = 'Leve o cabo até o outro ponto destacado.'; contar(); cena.pedir(); }
  }
  function tocarPonta(lado) {
    if (ocupado) return;
    if (ponta && ponta !== lado) { ponta = null; ligarCabo(); return; }
    ponta = lado; marcas.forEach((m, i) => m.element.classList.toggle('sel', 'ab'[i] === lado)); aviso = 'Agora clique na outra ponta.'; contar();
  }

  dom.addEventListener('pointerdown', descer, true);
  window.addEventListener('pointermove', mover); window.addEventListener('pointerup', subir); window.addEventListener('pointercancel', subir);

  // volta (ou pula) para o começo de uma etapa, refazendo tudo que vem antes
  function irPara(etapa) {
    cena.pararTweens(); ocupado = false; ponta = null; soltarPrevia(); arrasto = null; feitos = new Set();
    grupoCabos.clear(); geosCabo.forEach(g => g.dispose()); geosCabo = [];
    chave.visible = false; rk.pivoPorta.visible = false; tirarSolto(); cordas.clear(); bipar(false); resolvido = '';
    etiquetas.visible = false; etiquetas.children.forEach(m => { m.visible = true; }); velcros.forEach(m => { m.visible = false; m.scale.setScalar(1); }); parTerra.forEach(m => { m.visible = false; }); caboTerra.visible = false; caboTerra.geometry.setDrawRange(0, Infinity);
    nb.velha.visible = true; nb.velha.position.set(0, 0, -114); nb.nova.visible = false; nb.plugue.position.x = 52; nb.tampa.visible = true; nb.tampa.position.set(0, 0, 0); nb.paraf.forEach(p => { p.visible = true; p.position.z = 18; p.rotation.z = 0; });
    rk.link(it('switch').obj, [...Array(24).keys()], false); luzesRoda.forEach(m => { m.visible = false; m.position.y = 14; });
    itens.forEach(i => { i.pronto = false; i.porcas.flat().forEach(m => { m.visible = false; m.position.z = Z + 1; }); i.obj.userData.parafusos.forEach(p => { p.visible = false; }); });
    rk.energizar(itens.map(i => i.obj), false);
    n = 0;
    while (n < fases.length && fases[n].etapa < etapa) { const f = fases[n]; if (f.pontos) f.pontos.forEach(p => p.instante?.()); if (f.tipo === 'peca') { f.item.pronto = true; f.item.obj.position.copy(f.item.final); } if (f.cabo) porCabo(f.cabo, false); n += 1; }
    if (n >= fases.length) { limparMarcas(); contar(); } else preparar(0);
  }
  function fazerPorMim() {
    const f = fases[n]; if (!f || ocupado) return;
    if (f.tipo === 'pausa') { som.clique(); avancar(); } else if (f.tipo === 'achar') ponto(f.pontos.findIndex(p => p.certo));
    else if (f.tipo === 'pontos') ponto(f.pontos.findIndex((_, i) => !feitos.has(i)));
    else if (f.tipo === 'peca') encaixar(f.item);
    else ligarCabo();
  }

  cena.definir({ objeto: rk.raiz, sombra: 1100 });
  if (cena.host.clientWidth) cena.medir();
  const olhar = new ResizeObserver(() => { if (!ocupado) enquadrar(0); }); olhar.observe(cena.host);
  irPara(0);
  return {
    irPara, fazerPorMim, enquadrar, verTudo, gesto: () => ({ ocupado, arrasto: Boolean(arrasto || puxando?.andou), alvo: fases[n]?.tipo === 'peca' ? naTela(V(0, fases[n].item.y, Z)) : puxando ? naTela(fases[n].cabo[puxando.lado === 'a' ? 'b' : 'a']) : null }), setSom(v) { som.setAtivo(v); contar(); },
    destruir() { vivo = false; bipar(false); texs.forEach(t => t.dispose()); olhar.disconnect(); limparMarcas(); dom.removeEventListener('pointerdown', descer, true); window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', subir); window.removeEventListener('pointercancel', subir); geosCabo.forEach(g => g.dispose()); rk.destruir(); },
  };
}
