// Regras do simulador de controladora Wi-Fi: planta, sinal, canais, clientes, caminhada e missões. Sem tela, testável no Node.
import { sinalDe, melhorAp, BOM } from './sinalWifi.js';

export const PLANTA = { w: 30, h: 12 };
// [x1, y1, x2, y2, material], em metros; os vãos são portas
export const PAREDES = [
  [0, 8, 2.8, 8, 'drywall'], [4.2, 8, 9.8, 8, 'drywall'], [11.2, 8, 16.8, 8, 'drywall'], [18.2, 8, 21, 8, 'drywall'], [21, 8, 24.3, 8, 'concreto'], [25.7, 8, 30, 8, 'concreto'],
  [7, 0, 7, 8, 'drywall'], [14, 0, 14, 8, 'drywall'], [21, 0, 21, 8, 'concreto'],
];
export const SALAS = [['Recepção', 3.5, 1.1], ['Administrativo', 10.5, 1.1], ['Operação', 17.5, 1.1], ['Reunião', 25.5, 1.1], ['Corredor', 1.6, 11.4]];
export const VLANS = { 10: 'Empresa', 20: 'Operação', 30: 'Visitantes', 40: 'Câmeras' };
export const CAMINHO = [[3.5, 6], [3.5, 10], [25, 10], [25, 6.8]];
export const CLIENTES = {
  note: { nome: 'Notebook da operação', x: 17.5, y: 4.6, b5: true, fim: 24 },
  visita: { nome: 'Celular do visitante', x: 1.6, y: 6.8, b5: true, fim: 68 },
  tv: { nome: 'TV da reunião', x: 28.7, y: 2.6, b5: true, fim: 31 },
  cam: { nome: 'Câmera do corredor', x: 8.7, y: 11.1, b5: false, fim: 91 },
};

export const novoEstado = () => ({
  aps: [
    { id: 'ap1', nome: 'AP-Recepcao', x: 3.5, y: 3.6, canal: 1, potencia: 'alta', adotado: true },
    { id: 'ap2', nome: 'AP-Corredor', x: 12.5, y: 9.6, canal: 1, potencia: 'alta', adotado: true },
    { id: 'ap3', nome: 'AP-Reuniao', x: 25.5, y: 3.6, canal: 6, potencia: 'media', adotado: false },
  ],
  redes: [
    { id: 'r1', nome: 'Empresa', senha: 'Bancada@2026', banda: 'dual', vlan: 10, isolar: false, ativo: true, para: 'equipe' },
    { id: 'r2', nome: 'Cameras', senha: 'CamSegura#40', banda: '5', vlan: 40, isolar: true, ativo: true, para: 'cam' },
  ],
  caminhou: false,
});

export const ativos = e => e.aps.filter(a => a.adotado);
const bandas = r => (r.banda === 'dual' ? [5, 24] : [+r.banda]);
export const visitantes = e => e.redes.find(r => r.ativo && r.vlan === 30);

export function redeDo(e, id) {
  if (id === 'cam') return e.redes.find(r => r.ativo && (r.para === 'cam' || r.vlan === 40));
  const empresa = e.redes.find(r => r.ativo && r.id === 'r1');
  return id === 'visita' ? visitantes(e) ?? empresa : empresa;
}

// em qual AP, faixa, VLAN e endereço o aparelho caiu, ou por que não conectou
export function conexao(e, id) {
  const c = CLIENTES[id], r = redeDo(e, id);
  if (!r) return { ok: false, motivo: 'A rede dele está desligada.' };
  const aceita = bandas(r).filter(b => b === 24 || c.b5);
  if (!aceita.length) return { ok: false, rede: r, motivo: `Só tem rádio de 2,4 GHz, e a rede "${r.nome}" está só em 5 GHz.` };
  let achou = null;
  for (const b of aceita) { const m = melhorAp(ativos(e), c, PAREDES, b); if (m && m.dbm >= BOM) { achou = { ...m, banda: b }; break; } }
  if (!achou) return { ok: false, rede: r, motivo: 'Nenhum access point chega aqui com força.' };
  return { ok: true, rede: r, ap: achou.ap, dbm: Math.round(achou.dbm), banda: achou.banda, ip: `192.168.${r.vlan}.${c.fim}`, servidor: (r.vlan === 10 || r.vlan === 20) && !r.isolar };
}

// no 2,4 GHz dois canais a menos de 5 de distância se sobrepõem
export const choca = (a, b) => a !== b && Math.abs(a.canal - b.canal) < 5;
export const conflitos = e => { const l = ativos(e); return l.flatMap((a, i) => l.slice(i + 1).filter(b => choca(a, b)).map(b => [a, b])); };

const TROCA = -70, TRAVA = -76, CELULAR = 11;
const comprimento = CAMINHO.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - CAMINHO[i][0], p[1] - CAMINHO[i][1]), 0);
export function pontoEm(k) {
  let falta = k * comprimento;
  for (let i = 1; i < CAMINHO.length; i++) {
    const [x1, y1] = CAMINHO[i - 1], [x2, y2] = CAMINHO[i], d = Math.hypot(x2 - x1, y2 - y1);
    if (falta <= d || i === CAMINHO.length - 1) { const t = Math.min(1, falta / d); return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t }; }
    falta -= d;
  }
}
// O celular só procura outro AP quando OUVE mal o atual. A chamada trava quando o AP ouve mal o CELULAR, que transmite fraco.
export function caminhada(e, n = 240) {
  const passos = []; let ap = null;
  for (let i = 0; i <= n; i++) {
    const p = pontoEm(i / n), melhor = melhorAp(ativos(e), p, PAREDES, 5);
    let desce = ap ? sinalDe(ap, p, PAREDES, 5) : -99, trocou = false;
    if (!ap || (desce < TROCA && melhor.ap !== ap && melhor.dbm > desce + 5)) { trocou = !!ap; ap = melhor.ap; desce = melhor.dbm; }
    const sobe = sinalDe({ ...ap, potencia: 'baixa' }, p, PAREDES, 5) + CELULAR - 11;
    passos.push({ ...p, ap: ap.id, desce: Math.round(desce), sobe: Math.round(sobe), trava: sobe < TRAVA || desce < TRAVA, trocou });
  }
  return { passos, travou: passos.filter(p => p.trava).length / passos.length };
}

export const MISSOES = [
  { id: 'adotar', camada: 'sinal', aba: 'aps', titulo: 'Adote o AP novo', texto: 'A sala de reunião está sem Wi-Fi. O AP já foi preso no teto e ligado no switch, mas ainda não obedece a esta controladora.',
    ok: e => ativos(e).length === 3, fim: 'Adotado, ele recebeu sozinho as redes, as senhas e as VLANs que já existiam.' },
  { id: 'canais', camada: 'canais', aba: 'aps', titulo: 'Tire os APs do mesmo canal', texto: 'Nas faixas vermelhas do mapa, dois APs ocupam o mesmo canal de 2,4 GHz e precisam esperar um pelo outro.',
    ok: e => !conflitos(e).length && ativos(e).every(a => [1, 6, 11].includes(a.canal)), fim: 'Com 1, 6 e 11, os três transmitem ao mesmo tempo sem se atrapalhar.' },
  { id: 'andar', camada: 'sinal', aba: 'aps', titulo: 'Ande sem derrubar a chamada', texto: 'Aperte "Caminhar" e veja quem atende o celular. Se a chamada travar, mexa na potência de quem está segurando o celular longe demais.',
    ok: e => e.caminhou && caminhada(e).travou === 0, fim: 'Com a potência menor, o celular percebeu a hora de trocar. Isso é o roaming.' },
  { id: 'visitas', camada: 'sinal', aba: 'redes', titulo: 'Separe os visitantes', texto: 'Quem visita está usando a senha da equipe e enxerga o servidor. Crie uma rede na VLAN 30, com os clientes isolados.',
    ok: e => !!visitantes(e)?.isolar, fim: 'Você salvou uma vez e a rede apareceu nos três APs. O visitante agora só chega na internet.' },
  { id: 'camera', camada: 'sinal', aba: 'clientes', titulo: 'A câmera sumiu', texto: 'A câmera do corredor está sem conexão desde ontem. Abra a aba Clientes, leia o motivo e corrija a rede dela.',
    ok: e => conexao(e, 'cam').ok, fim: 'Câmera, tomada e sensor quase sempre só têm 2,4 GHz. A rede deles precisa dessa faixa.' },
];
