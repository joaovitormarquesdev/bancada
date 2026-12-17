// Busca global rápida (atalho Ctrl+K / Cmd+K): procura em trilhas, aulas, peças, prática e glossário.
import { normalizar } from './apoio.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function montarBusca(itens) {
  if (document.getElementById('busca-modal')) return;

  const indice = itens.map(it => ({
    ...it,
    norm: normalizar(`${it.titulo} ${it.sub || ''} ${it.tags || ''}`),
  }));

  const dlg = document.createElement('div');
  dlg.id = 'busca-modal';
  dlg.className = 'busca-bg';
  dlg.hidden = true;
  dlg.setAttribute('role', 'dialog');
  dlg.setAttribute('aria-modal', 'true');
  dlg.setAttribute('aria-label', 'Buscar no site');
  dlg.innerHTML = `
    <div class="busca-cx">
      <div class="busca-topo">
        <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="6.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13.8 13.8L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        <input type="search" id="busca-in" placeholder="Procurar aula, comando, peça, termo (ex.: VLAN, tela azul, BIOS, ping)..." autocomplete="off">
        <button type="button" class="busca-fechar" aria-label="Fechar busca">Esc</button>
      </div>
      <div class="busca-lista" id="busca-lista" role="listbox"></div>
      <div class="busca-rod"><span>↑ ↓ navegar</span><span>Enter abrir</span><span>Esc fechar</span></div>
    </div>`;
  document.body.append(dlg);

  const inp = dlg.querySelector('#busca-in');
  const lista = dlg.querySelector('#busca-lista');
  let visiveis = [];
  let ativo = 0;
  let focoAntes = null;

  function desenhar() {
    const q = normalizar(inp.value.trim());
    if (!q) {
      // sugestões iniciais variadas para quem abre sem digitar ainda
      visiveis = indice.filter(x => x.destaque).slice(0, 8);
    } else {
      const palavras = q.split(/\s+/).filter(Boolean);
      visiveis = indice
        .filter(x => palavras.every(p => x.norm.includes(p)))
        .sort((a, b) => {
          const aIni = normalizar(a.titulo).startsWith(q) ? 0 : 1;
          const bIni = normalizar(b.titulo).startsWith(q) ? 0 : 1;
          return aIni - bIni || a.prio - b.prio;
        })
        .slice(0, 12);
    }
    ativo = 0;
    if (!visiveis.length) {
      lista.innerHTML = '<p class="busca-vazio">Nada encontrado. Tente outra palavra, como "switch", "UEFI", "ping" ou "backup".</p>';
      return;
    }
    lista.innerHTML = visiveis.map((it, i) => `
      <button type="button" class="busca-item${i === 0 ? ' ativo' : ''}" role="option" aria-selected="${i === 0}" data-i="${i}">
        <span class="bi-tipo">${esc(it.tipo)}</span>
        <span class="bi-txt"><b>${esc(it.titulo)}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span>
      </button>`).join('');
  }

  function marcar(idx) {
    if (!visiveis.length) return;
    ativo = (idx + visiveis.length) % visiveis.length;
    lista.querySelectorAll('.busca-item').forEach((el, i) => {
      const ok = i === ativo;
      el.classList.toggle('ativo', ok);
      el.setAttribute('aria-selected', String(ok));
      if (ok) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function escolher(idx) {
    const it = visiveis[idx];
    if (!it) return;
    fechar();
    if (it.buscarGlossario) {
      window.dispatchEvent(new CustomEvent('bancada:glo-buscar', { detail: it.buscarGlossario }));
    }
    location.hash = '#' + it.rota;
  }

  function abrir() {
    focoAntes = document.activeElement;
    dlg.hidden = false;
    inp.value = '';
    desenhar();
    inp.focus();
  }

  function fechar() {
    if (dlg.hidden) return;
    dlg.hidden = true;
    focoAntes?.focus?.();
  }

  document.querySelectorAll('[data-abrir-busca]').forEach(bt => bt.addEventListener('click', abrir));
  dlg.querySelector('.busca-fechar').addEventListener('click', fechar);
  dlg.addEventListener('click', e => { if (e.target === dlg) fechar(); });
  inp.addEventListener('input', desenhar);
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); marcar(ativo + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); marcar(ativo - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); escolher(ativo); }
    else if (e.key === 'Escape') { e.preventDefault(); fechar(); }
  });
  lista.addEventListener('click', e => {
    const bt = e.target.closest('.busca-item');
    if (bt) escolher(Number(bt.dataset.i));
  });
  lista.addEventListener('mousemove', e => {
    const bt = e.target.closest('.busca-item');
    if (bt && Number(bt.dataset.i) !== ativo) marcar(Number(bt.dataset.i));
  });

  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dlg.hidden) abrir(); else fechar();
    } else if (e.key === 'Escape' && !dlg.hidden) {
      fechar();
    }
  });
}
