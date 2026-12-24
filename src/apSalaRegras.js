// Andar do laboratório de access point: medidas em metros, paredes e contas de cobertura. Sem tela, testável no Node.
import { sinalDe, melhorAp, cruza, PERDA_PAREDE, BOM } from './sinalWifi.js';

// a planta é a de three/escritorioBase.js (24 x 15 m). Muretas baixas ficam de fora: o sinal passa por cima
export const SALA = {
  w: 24, h: 15, pe: 2.52,
  // [x1, y1, x2, y2, material]; os vãos são portas
  paredes: [
    [0, 4.8, 3.8, 4.8, 'concreto'], [3.8, 0, 3.8, 3.3, 'concreto'], [3.8, 4.2, 3.8, 8.15, 'drywall'], [3.8, 9.05, 3.8, 10.2, 'drywall'], [0, 10.2, 4.2, 10.2, 'concreto'],
    [4.2, 10.2, 4.2, 10.92, 'concreto'], [4.2, 11.68, 4.2, 13.22, 'concreto'], [4.2, 13.98, 4.2, 15, 'concreto'], [0, 12.6, 2.9, 12.6, 'drywall'],
    [16.8, 0, 16.8, 6, 'vidro'], [16.8, 6, 18.02, 6, 'vidro'], [18.98, 6, 24, 6, 'vidro'],
    [5.6, 9.4, 5.6, 15, 'drywall'], [10.4, 9.4, 10.4, 15, 'drywall'], [10.4, 9.4, 11.38, 9.4, 'vidro'], [12.32, 9.4, 16.2, 9.4, 'vidro'], [16.2, 9.4, 16.2, 15, 'vidro'],
  ],
  // como o instalador da operadora deixou: um AP só, na recepção
  ap: [{ x: 20, y: 10, potencia: 'media' }],
  novos: [{ x: 9, y: 8.5 }, { x: 13, y: 3 }],
  lugares: { recepcao: { x: 18.6, y: 11.6 }, mesas: { x: 8.1, y: 3 }, reuniao: { x: 17.6, y: 4.9 }, copa: { x: 7.2, y: 10.4 }, suporte: { x: 2.6, y: 8.6 }, rack: { x: 2.7, y: 2.9 } },
};
export const NOMES = { recepcao: 'Recepção', mesas: 'Financeiro', reuniao: 'Reunião', copa: 'Copa', suporte: 'Suporte', rack: 'Sala do rack' };

const noSuporte = p => p.x < 3.8 && p.y > 4.8 && p.y < 10.2;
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
  { titulo: 'Ache onde a chamada trava', texto: 'O instalador deixou um AP só, na recepção. Arraste a pessoa pelo escritório, em 5 GHz, até a chamada de vídeo falhar.',
    ok: s => s.banda === 5 && s.dbm < BOM, fim: 'Longe do AP e atrás das paredes, o sinal some. Cada parede no caminho cobra a parte dela.' },
  { titulo: 'Salve a sala de suporte', texto: 'Leve a pessoa ao suporte e deixe a chamada boa ali. Arraste o AP pelo teto e olhe quantas paredes sobram no caminho.',
    ok: s => noSuporte(s.pessoa) && s.dbm >= BOM, fim: s => (s.banda === 24 ? 'O 2,4 GHz atravessou, mas com bem menos velocidade.' : 'Com o AP perto do corredor, o sinal cruza uma parede leve em vez de várias.') },
  { titulo: 'Cubra o escritório inteiro', texto: 'Deixe pelo menos 95% do piso bom em 5 GHz. Comece com um AP e ligue mais se precisar.',
    ok: s => s.banda === 5 && s.cobre >= 0.95, fim: s => `Resolvido com ${s.aps.length} APs. Subir a potência de um só não substitui outro aparelho bem colocado.` },
];
