// Cartão "pague um café". Sem chave, ele não aparece.
export const PIX = { chave: 'a9c09458-9149-424b-b2b8-7f1cd49df2bf', nome: 'Joao Vitor Marques', cidade: 'BRASIL' };

const campo = (id, v) => id + String(v.length).padStart(2, '0') + v;

function crc16(s) {
  let c = 0xffff;
  for (const l of s) {
    c ^= l.charCodeAt(0) << 8;
    for (let i = 0; i < 8; i += 1) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xffff;
  }
  return c.toString(16).toUpperCase().padStart(4, '0');
}

// Código "copia e cola" do Pix, sem valor fixo: quem paga escolhe
export function codigoPix({ chave, nome, cidade }) {
  const s = campo('00', '01') + campo('26', campo('00', 'br.gov.bcb.pix') + campo('01', chave)) + campo('52', '0000') + campo('53', '986')
    + campo('58', 'BR') + campo('59', nome.slice(0, 25)) + campo('60', cidade.slice(0, 15)) + campo('62', campo('05', '***')) + '6304';
  return s + crc16(s);
}

export async function montarPix(dados = PIX) {
  const caixa = document.getElementById('apoio-pix');
  if (!caixa || !dados.chave || caixa.dataset.pronto) return;
  caixa.dataset.pronto = '1';
  const { default: qrcode } = await import('qrcode-generator');
  const codigo = codigoPix(dados);
  const qr = qrcode(0, 'M');
  qr.addData(codigo);
  qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) if (qr.isDark(y, x)) d += `M${x + 3} ${y + 3}h1v1h-1z`;
  caixa.querySelector('.pix-qr').innerHTML = `<svg viewBox="0 0 ${n + 6} ${n + 6}" role="img" aria-label="QR Code do Pix"><path fill="#fff" d="M0 0h${n + 6}v${n + 6}H0z"/><path d="${d}" shape-rendering="crispEdges"/></svg>`;
  const bt = caixa.querySelector('button');
  bt.addEventListener('click', async () => {
    const ok = await navigator.clipboard.writeText(codigo).then(() => true, () => false);
    bt.textContent = ok ? 'Código copiado' : 'Não deu para copiar. Use o QR Code';
    setTimeout(() => { bt.textContent = 'Copiar código Pix'; }, 2500);
  });
  caixa.hidden = false;
}
