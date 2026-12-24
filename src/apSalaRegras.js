// Andar do laboratório de access point: medidas em metros, paredes e contas de cobertura. Sem tela, testável no Node.
import { sinalDe, melhorAp, cruza, PERDA_PAREDE, BOM } from './sinalWifi.js';

export const SALA = {
  w: 18, h: 11, pe: 2.8,
  // [x1, y1, x2, y2, material]; os vãos são portas
  paredes: [
    [12.5, 0, 12.5, 4.8, 'concreto'], [12.5, 4.8, 15.6, 4.8, 'concreto'], [16.8, 4.8, 18, 4.8, 'concreto'],
    [0, 7.2, 3.2, 7.2, 'concreto'], [4.4, 7.2, 5, 7.2, 'concreto'], [5, 7.2, 5, 11, 'concreto'],
    [12.5, 7, 15, 7, 'vidro'], [16.2, 7, 18, 7, 'vidro'], [12.5, 7, 12.5, 11, 'vidro'],
  ],
  ap: [{ x: 7.5, y: 4, potencia: 'media' }],
  lugares: { mesas: { x: 5.2, y: 3.6 }, reuniao: { x: 15.2, y: 2 }, estoque: { x: 2, y: 9.4 }, diretoria: { x: 15.4, y: 9.2 } },
};
export const NOMES = { mesas: 'Mesas', reuniao: 'Sala de reunião', estoque: 'Estoque', diretoria: 'Diretoria' };
export const MATERIAL = { concreto: 'concreto', vidro: 'vidro', drywall: 'drywall' };

const naReuniao = p => p.x > 12.5 && p.y < 4.8;
export function sinalEm(aps, p, banda) {
  const m = melhorAp(aps, p, SALA.paredes, banda);
  const paredes = SALA.paredes.filter(([x1, y1, x2, y2]) => cruza([m.ap.x, m.ap.y], [p.x, p.y], [x1, y1], [x2, y2])).map(q => {
    const [x1, y1, x2, y2, mat] = q, dx = p.x - m.ap.x, dy = p.y - m.ap.y, ex = x2 - x1, ey = y2 - y1;
    const t = ((x1 - m.ap.x) * ey - (y1 - m.ap.y) * ex) / (dx * ey - dy * ex);
    return { x: m.ap.x + dx * t, y: m.ap.y + dy * t, mat, perda: PERDA_PAREDE[mat][banda] };
  });
  return { ap: m.ap, dbm: m.dbm, paredes };
}
export function cobertura(aps, banda, passo = 0.5) {
  let bom = 0, n = 0;
  for (let x = passo / 2; x < SALA.w; x += passo) for (let y = passo / 2; y < SALA.h; y += passo) { n++; if (aps.some(a => sinalDe(a, { x, y }, SALA.paredes, banda) >= BOM)) bom++; }
  return bom / n;
}
export const velocidade = (dbm, banda) => (banda === 5 ? [800, 400, 100, 5] : [150, 80, 30, 3])[dbm >= -55 ? 0 : dbm >= BOM ? 1 : dbm >= -75 ? 2 : 3];

export const MISSOES = [
  { titulo: 'Ache onde a chamada trava', texto: 'Arraste a pessoa pelo andar, em 5 GHz, até a chamada de vídeo começar a falhar.',
    ok: s => s.banda === 5 && s.dbm < BOM, fim: 'Concreto tira uns 20 dB do 5 GHz de uma vez. Distância sozinha cansa bem menos o sinal.' },
  { titulo: 'Salve a sala de reunião', texto: 'Agora a pessoa precisa ficar na reunião com a chamada boa. Dá para arrastar o AP pelo teto ou trocar de faixa.',
    ok: s => naReuniao(s.pessoa) && s.dbm >= BOM, fim: s => (s.banda === 24 ? 'O 2,4 GHz atravessou a parede, mas com bem menos velocidade.' : 'Com o AP mais perto, ou enxergando pela porta, o 5 GHz chegou inteiro.') },
  { titulo: 'Cubra o andar inteiro', texto: 'Deixe pelo menos 95% do piso bom em 5 GHz. Tente com um AP. Se não der, ligue o segundo.',
    ok: s => s.banda === 5 && s.cobre >= 0.95, fim: 'Duas salas de concreto pediram dois APs. Aumentar a potência não substitui o segundo aparelho.' },
];
