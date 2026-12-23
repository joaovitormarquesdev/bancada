// Contas das aulas de rede e energia: nobreak, VLAN e planejamento de uma rede pequena.

// Consumo típico em watts. Valores médios de uso, não o máximo da etiqueta da fonte.
export const CONSUMO = {
  pc: ['Computador de escritório', 120],
  monitor: ['Monitor de 24 polegadas', 25],
  notebook: ['Notebook na tomada', 65],
  gamer: ['PC com placa de vídeo', 400],
  switch24: ['Switch de 24 portas, sem PoE', 20],
  switchPoe: ['Switch PoE com câmeras e APs', 120],
  roteador: ['Roteador e ONU', 20],
  servidor: ['Servidor pequeno em torre', 250],
  servidorRack: ['Servidor de rack 1U', 350],
  nvr: ['Gravador de câmeras (NVR)', 40],
};
export const MODELOS_VA = [600, 800, 1200, 1500, 2200, 3000, 6000, 10000];

// Peukert simplificado: bateria de chumbo entrega menos capacidade quando a corrente é alta.
export function autonomiaMin(w, baterias = 1, ah = 7, v = 12) {
  if (!(w > 0) || !(baterias > 0)) return null;
  const vb = baterias * v, i = w / (vb * 0.85), i20 = ah / 20;
  const ahReal = ah * Math.pow(Math.min(1, i20 / i), 0.2);
  return (ahReal / i) * 60;
}

// itens: [{ w, qtd }]. fpNobreak: fator de potência do nobreak (W da etiqueta ÷ VA da etiqueta).
export function dimensionarNobreak(itens, fpNobreak = 0.5, folga = 0.3) {
  const w = itens.reduce((s, it) => s + (Number(it.w) || 0) * Math.max(0, Number(it.qtd) || 0), 0);
  const wAlvo = w * (1 + folga);
  const va = fpNobreak > 0 ? wAlvo / fpNobreak : null;
  const modelo = va === null ? null : MODELOS_VA.find(m => m >= va) ?? null;
  return { w, wAlvo, va, kva: va === null ? null : va / 1000, modelo, wModelo: modelo ? modelo * fpNobreak : null };
}

// ---------- VLAN ----------
// portas: { [n]: { modo: 'access' | 'trunk', vlan } }. Aparelhos ficam numa porta; os do Wi-Fi ficam num SSID do AP.
export const SSIDS = { Empresa: 10, Visitantes: 30 };
export function vlanDe(aparelho, portas) {
  const p = portas[aparelho.porta];
  if (!p) return null;
  if (aparelho.ssid) {
    const v = SSIDS[aparelho.ssid];
    // o AP só entrega a VLAN do SSID se a porta dele levar essa VLAN
    return p.modo === 'trunk' || p.vlan === v ? v : null;
  }
  return p.modo === 'access' ? p.vlan : null;
}
// Dois aparelhos se falam direto quando estão na mesma VLAN. Entre VLANs, só com roteamento.
export function alcanca(a, b, portas, { roteamento = false, isolarVisitantes = true } = {}) {
  const va = vlanDe(a, portas), vb = vlanDe(b, portas);
  if (va === null || vb === null) return { ok: false, motivo: 'sem-vlan' };
  if (va === vb) return { ok: true, motivo: 'mesma' };
  if (!roteamento) return { ok: false, motivo: 'vlans-diferentes' };
  if (isolarVisitantes && (va === 30 || vb === 30)) return { ok: false, motivo: 'bloqueado' };
  return { ok: true, motivo: 'roteado' };
}

// ---------- planejar ----------
const TAMANHOS_RACK = [6, 8, 10, 12, 16, 20, 24, 32, 44];
export function planejarRede({ pcs = 0, impressoras = 0, cameras = 0, aps = 0, telefones = 0, reserva = 0.2 } = {}) {
  const n = v => Math.max(0, Math.floor(Number(v) || 0));
  const usados = n(pcs) + n(impressoras) + n(cameras) + n(aps) + n(telefones);
  const pontos = Math.ceil(usados * (1 + reserva));
  const poe = n(cameras) + n(aps) + n(telefones);
  // cada ponto ocupa uma porta; mais uma porta para ligar no roteador
  const portas = pontos + 1;
  const switches = portas === 1 ? [] : portas <= 24 ? [24] : Array(Math.ceil(portas / 48)).fill(48);
  const patchPanels = Math.ceil(pontos / 24);
  // patch panel e organizador para cada um, os switches, bandeja do roteador, nobreak de 2U e 2U livres
  const u = patchPanels * 2 + switches.length + 1 + 2 + 2;
  const rackU = TAMANHOS_RACK.find(t => t >= u) ?? 44;
  const wPoe = n(cameras) * 7 + n(aps) * 15 + n(telefones) * 5;
  const wRack = switches.length * 25 + wPoe + 20;
  const nobreak = dimensionarNobreak([{ w: wRack, qtd: 1 }], 0.7);
  return { usados, pontos, poe, portas, switches, patchPanels, rackU, wPoe, wRack, nobreak };
}

// o que acontece quando alguém de fora abre ipPublico:porta (simulador de NAT)
export function acessoExterno({ regras, porta, dispositivos, cgnat = false }) {
  if (cgnat) return { chega: false, motivo: 'cgnat' };
  const regra = regras.find(r => +r.externa === +porta);
  if (!regra) return { chega: false, motivo: 'sem-regra' };
  // o navegador abre a página por TCP: regra só UDP não deixa passar
  if (regra.protocolo === 'UDP') return { chega: false, motivo: 'protocolo', regra };
  const disp = dispositivos.find(d => d.ip === regra.ip.trim());
  if (!disp) return { chega: false, motivo: 'ip-errado', regra };
  if (!disp.portas.includes(+regra.interna)) return { chega: false, motivo: 'porta-interna', regra, disp };
  return { chega: true, motivo: 'ok', regra, disp };
}

// ---------- calculadora visual de sub-rede / CIDR ----------
export function calcularSubrede(ipStr, cidr) {
  const m = String(ipStr || '').trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const oct = m.slice(1).map(Number);
  if (oct.some(n => n < 0 || n > 255)) return null;
  const prefixo = Math.max(8, Math.min(30, Math.floor(Number(cidr) || 24)));
  const ipNum = ((oct[0] << 24) | (oct[1] << 16) | (oct[2] << 8) | oct[3]) >>> 0;
  const maskNum = (prefixo === 0 ? 0 : (0xffffffff << (32 - prefixo))) >>> 0;
  const redeNum = (ipNum & maskNum) >>> 0;
  const bcastNum = (redeNum | (~maskNum >>> 0)) >>> 0;
  const paraIp = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  const total = Math.pow(2, 32 - prefixo);
  const uteis = Math.max(0, total - 2);
  const octetosBin = oct.map(n => n.toString(2).padStart(8, '0'));
  return {
    ip: oct.join('.'),
    prefixo,
    bitsHost: 32 - prefixo,
    mascara: paraIp(maskNum),
    rede: paraIp(redeNum),
    primeiroHost: paraIp((redeNum + 1) >>> 0),
    ultimoHost: paraIp((bcastNum - 1) >>> 0),
    broadcast: paraIp(bcastNum),
    total,
    uteis,
    octetosBin,
  };
}

// Compara dois IPs sob a mesma máscara CIDR para saber se falam direto no switch ou via gateway
export function mesmaSubrede(ipA, ipB, cidr) {
  const a = calcularSubrede(ipA, cidr);
  const b = calcularSubrede(ipB, cidr);
  if (!a || !b) return null;
  return {
    mesma: a.rede === b.rede,
    ipA: a.ip,
    ipB: b.ip,
    redeA: a.rede,
    redeB: b.rede,
    prefixo: a.prefixo,
    mascara: a.mascara,
  };
}
