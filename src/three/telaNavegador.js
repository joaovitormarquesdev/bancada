// Navegador desenhado na tela do monitor da cena: endereço sendo digitado, espera, erro e a página aberta.
import * as THREE from 'three';

export const SITE_CENA = 'loja.example.com';
const F = 'system-ui, sans-serif';

export function telaNavegador() {
  const c = document.createElement('canvas'), W = c.width = 832, H = c.height = 480, x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const malha = new THREE.Mesh(new THREE.PlaneGeometry(52, 30), new THREE.MeshBasicMaterial({ map: tex }));
  let antes = '';
  const ret = (a, b, w, h, r, cor) => { x.fillStyle = cor; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
  const txt = (t, a, b, tam, cor = '#23263a', peso = 600, al = 'left') => { x.font = `${peso} ${tam}px ${F}`; x.fillStyle = cor; x.textAlign = al; x.fillText(t, a, b); };
  // e: { modo: 'digitando' | 'espera' | 'erro' | 'pagina', texto, detalhe, k: 0..1 }
  function mostrar({ modo, texto = '', detalhe = '', k = 1 }) {
    const url = modo === 'digitando' ? SITE_CENA.slice(0, Math.round(SITE_CENA.length * k)) : SITE_CENA, parte = modo === 'pagina' ? Math.ceil(k * 5) : 0;
    const chave = [modo, texto, detalhe, url, parte].join('|'); if (chave === antes) return false; antes = chave;
    ret(0, 0, W, H, 0, '#fff'); ret(0, 0, W, 104, 0, '#dfe4ee'); ret(14, 10, 270, 44, 10, '#fff'); txt(modo === 'pagina' ? 'Loja' : 'Nova guia', 34, 40, 23);
    ret(0, 48, W, 60, 0, '#fff'); ret(20, 56, W - 40, 44, 22, '#eef1f7');
    if (modo === 'pagina') { ret(38, 74, 16, 13, 2, '#2d7a47'); x.strokeStyle = '#2d7a47'; x.lineWidth = 3; x.beginPath(); x.arc(46, 74, 5, Math.PI, 0); x.stroke(); }
    txt(url + (modo === 'digitando' ? '|' : ''), modo === 'pagina' ? 66 : 42, 87, 27);
    if (modo === 'espera') { x.strokeStyle = '#2a59c9'; x.lineWidth = 9; x.beginPath(); x.arc(W / 2, 222, 34, -1, 3.4); x.stroke(); txt(texto, W / 2, 320, 38, '#23263a', 700, 'center'); txt(detalhe, W / 2, 366, 29, '#5a5f73', 500, 'center'); }
    if (modo === 'erro') { txt(':(', 80, 226, 74, '#c8423a', 700); txt(texto, 80, 304, 38, '#23263a', 700); txt(detalhe, 80, 354, 27, '#5a5f73', 500); }
    if (modo === 'pagina') {
      if (parte > 0) { ret(0, 108, W, 74, 0, '#5b4bc4'); txt('Loja', 36, 158, 38, '#fff', 800); }
      ['#f5c84b', '#7cc48a', '#f0a07a'].forEach((cor, i) => { if (parte < i + 2) return; const a = 36 + i * 260; ret(a, 212, 240, 162, 12, cor); ret(a + 60, 246, 120, 90, 14, 'rgba(255,255,255,.75)'); txt(['Teclado', 'Mouse', 'Monitor'][i], a, 414, 28); txt(['R$ 199', 'R$ 89', 'R$ 799'][i], a, 448, 26, '#5b4bc4', 700); });
    }
    tex.needsUpdate = true; return true;
  }
  mostrar({ modo: 'digitando', k: 0 });
  return { malha, mostrar };
}
