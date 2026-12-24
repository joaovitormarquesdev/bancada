// Força do Wi-Fi em dBm: perda com a distância e com cada parede no caminho. Distâncias em metros.
export const PERDA_PAREDE = { drywall: { 24: 3, 5: 5 }, vidro: { 24: 3, 5: 6 }, concreto: { 24: 12, 5: 20 } };
export const POTENCIA = { baixa: 11, media: 16, alta: 20 };

const lado = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
export const cruza = (a, b, c, d) => lado(a, b, c) * lado(a, b, d) < 0 && lado(c, d, a) * lado(c, d, b) < 0;

// paredes: [x1, y1, x2, y2, material]
export function sinalDe(ap, p, paredes, banda = 5, altura = 1.8) {
  const d = Math.max(1, Math.hypot(ap.x - p.x, ap.y - p.y, altura));
  let dbm = (POTENCIA[ap.potencia] ?? 16) + 4 - (banda === 5 ? 47 : 40) - 30 * Math.log10(d);
  for (const [x1, y1, x2, y2, mat] of paredes) if (cruza([ap.x, ap.y], [p.x, p.y], [x1, y1], [x2, y2])) dbm -= PERDA_PAREDE[mat][banda === 5 ? 5 : 24];
  return dbm;
}
export function melhorAp(aps, p, paredes, banda) {
  let melhor = null;
  for (const ap of aps) { const dbm = sinalDe(ap, p, paredes, banda); if (!melhor || dbm > melhor.dbm) melhor = { ap, dbm }; }
  return melhor;
}
// -67 dBm é o mínimo usual para chamada de vídeo sem travar
export const BOM = -67, FRACO = -75;
export const corSinal = dbm => (dbm >= -55 ? '#1f9d55' : dbm >= BOM ? '#8cc63f' : dbm >= FRACO ? '#f0b429' : '#d64545');
