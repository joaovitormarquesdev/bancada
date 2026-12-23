// Construtor interativo "Monte seu próprio rack" (19", 18U).
// Mantém a lista de equipamentos ordenada de cima para baixo e emite mudanças para a cena 3D.
import './rackBuilder.css';

export const TOTAL_U = 18;

export const CATALOGO_RACK = {
  patch:    { nome: 'Patch panel 24P',  curto: 'Patch panel', u: 1, cat: 'rede' },
  guia:     { nome: 'Organizador 1U',   curto: 'Organizador', u: 1, cat: 'org' },
  switch:   { nome: 'Switch 24P PoE',   curto: 'Switch 24P',  u: 1, cat: 'rede' },
  firewall: { nome: 'Firewall 1U',      curto: 'Firewall',    u: 1, cat: 'seg' },
  bandeja:  { nome: 'Bandeja 1U',       curto: 'Bandeja',     u: 1, cat: 'org' },
  servidor: { nome: 'Servidor de rack', curto: 'Servidor',    u: 2, cat: 'srv' },
  nobreak:  { nome: 'Nobreak 3U',       curto: 'Nobreak',     u: 3, cat: 'energia' },
  pdu:      { nome: 'Régua PDU 8T',     curto: 'Régua PDU',   u: 1, cat: 'energia' },
};

const ORDEM_PALETA = ['patch', 'guia', 'switch', 'firewall', 'bandeja', 'servidor', 'nobreak', 'pdu'];

export const RACK_IDEAL = [
  { id: 'ideal-1',  tipo: 'patch' },
  { id: 'ideal-2',  tipo: 'guia' },
  { id: 'ideal-3',  tipo: 'switch' },
  { id: 'ideal-4',  tipo: 'patch' },
  { id: 'ideal-5',  tipo: 'guia' },
  { id: 'ideal-6',  tipo: 'switch' },
  { id: 'ideal-7',  tipo: 'firewall' },
  { id: 'ideal-8',  tipo: 'bandeja' },
  { id: 'ideal-9',  tipo: 'servidor' },
  { id: 'ideal-10', tipo: 'pdu' },
  { id: 'ideal-11', tipo: 'nobreak' },
];

function clonarLista(lista) {
  return lista.map(item => ({ id: item.id, tipo: item.tipo }));
}

function calcularPosicoes(lista) {
  let cursor = TOTAL_U;
  return lista.map((item, idx) => {
    const meta = CATALOGO_RACK[item.tipo];
    const alt = meta ? meta.u : 1;
    const uTopo = cursor;
    const uBase = cursor - alt + 1;
    cursor -= alt;
    return { ...item, idx, meta, alt, uTopo, uBase };
  });
}

function formatarSlot(uTopo, uBase) {
  const f = n => 'U' + String(n).padStart(2, '0');
  return uTopo === uBase ? f(uTopo) : `${f(uTopo)}-${f(uBase)}`;
}

// Analisa a montagem atual e devolve dicas práticas sem travessões
function analisarMontagem(posicionados, usados) {
  if (!posicionados.length) {
    return {
      nivel: 'neutro',
      titulo: 'Rack vazio',
      dicas: ['Adicione equipamentos na paleta ao lado ou clique em "Montar rack ideal" para carregar uma montagem pronta.'],
    };
  }

  const alertas = [];
  const avisos = [];

  const nobreaks = posicionados.filter(p => p.tipo === 'nobreak');
  const servidores = posicionados.filter(p => p.tipo === 'servidor');
  const patches = posicionados.filter(p => p.tipo === 'patch');
  const switches = posicionados.filter(p => p.tipo === 'switch');
  const guias = posicionados.filter(p => p.tipo === 'guia');
  const pdus = posicionados.filter(p => p.tipo === 'pdu');
  const rede = posicionados.filter(p => p.tipo === 'patch' || p.tipo === 'switch' || p.tipo === 'firewall');

  // 1. Nobreak no alto ou fora da base
  if (nobreaks.length) {
    const nbMaisAlto = nobreaks[0];
    const ultimoIdx = posicionados.length - 1;
    if (nbMaisAlto.uTopo > 9 && nbMaisAlto.idx < ultimoIdx) {
      alertas.push('Nobreak no alto: como ele é o mais pesado do rack por causa das baterias, coloque sempre na base para o rack não tombar.');
    } else if (nobreaks.some(nb => nb.idx < ultimoIdx && posicionados.slice(nb.idx + 1).some(x => x.tipo !== 'nobreak'))) {
      avisos.push('Nobreak fora da base: vale descer o nobreak para a última posição do rack, assim o centro de gravidade fica bem baixo e firme.');
    }
  }

  // 2. Servidor acima da camada de rede
  if (servidores.length && rede.length) {
    const srvTopo = servidores[0];
    const redeMaisBaixa = rede[rede.length - 1];
    if (srvTopo.idx < redeMaisBaixa.idx) {
      avisos.push('Servidor acima dos equipamentos de rede: servidores são mais fundos e pesados, então ficam melhores na metade de baixo, perto do nobreak.');
    }
  }

  // 3. Distância entre patch panel e switch
  if (patches.length && switches.length) {
    let muitoLonge = false;
    let semGuiaEntre = false;
    for (const pp of patches) {
      let menorDistU = Infinity;
      let swMaisPerto = switches[0];
      for (const sw of switches) {
        const distU = Math.abs(pp.uTopo - sw.uTopo) - 1;
        if (distU < menorDistU) { menorDistU = distU; swMaisPerto = sw; }
      }
      if (menorDistU > 2) muitoLonge = true;
      if (menorDistU === 0) {
        const entre = guias.some(g => (g.idx > pp.idx && g.idx < swMaisPerto.idx) || (g.idx > swMaisPerto.idx && g.idx < pp.idx));
        if (!entre) semGuiaEntre = true;
      }
    }
    if (muitoLonge) {
      avisos.push('Patch panel longe do switch: deixe o switch pertinho do patch panel (de preferência com um organizador de 1U no meio) para usar patch cords curtos e evitar emaranhado.');
    } else if (semGuiaEntre && !guias.length) {
      avisos.push('Dica de organização: colocar um organizador horizontal de 1U entre o patch panel e o switch ajuda a esconder a sobra dos cabos e deixa a frente limpa.');
    }
  }

  // 4. Energia dedicada em racks mais cheios
  if (posicionados.length >= 4 && !nobreaks.length && !pdus.length) {
    avisos.push('Falta energia dedicada: incluir uma régua PDU e um nobreak na base protege os equipamentos contra quedas de luz e facilita ligar tudo no rack.');
  }

  if (alertas.length) {
    return {
      nivel: 'alerta',
      titulo: 'Atenção ao peso e equilíbrio',
      dicas: [...alertas, ...avisos],
    };
  }

  if (avisos.length) {
    return {
      nivel: 'aviso',
      titulo: 'Dá para deixar ainda melhor',
      dicas: avisos,
    };
  }

  if (patches.length && switches.length && nobreaks.length) {
    return {
      nivel: 'ok',
      titulo: 'Montagem caprichada!',
      dicas: ['A rede fica no topo com cabos curtos entre patch panel e switch, os equipamentos mais pesados descem para a metade inferior e o nobreak na base segura o centro de gravidade do rack.'],
    };
  }

  return {
    nivel: 'ok',
    titulo: `Tudo equilibrado (${usados}U ocupados)`,
    dicas: ['Boa ordem até aqui. Continue adicionando os equipamentos que faltam ou teste subir e descer posições para ver como os cabos se comportam.'],
  };
}

const PREVIEW_SVG = {
  patch: `<svg viewBox="0 0 120 26" class="rb-prev" aria-hidden="true"><rect x="1" y="2" width="118" height="22" rx="3" fill="#1f232c" stroke="#0f172a"/><rect x="8" y="5" width="104" height="5" rx="1" fill="#ece9df"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${9 + i * 8.6}" y="13" width="6.2" height="7" rx="1" fill="#0b0e14" stroke="#475569" stroke-width=".6"/>`).join('')}</svg>`,
  guia: `<svg viewBox="0 0 120 26" class="rb-prev" aria-hidden="true"><rect x="1" y="3" width="118" height="20" rx="3" fill="#252933" stroke="#0f172a"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${8 + i * 13.5}" y="7" width="9" height="12" rx="2" fill="#0f172a" stroke="#64748b" stroke-width=".8"/>`).join('')}</svg>`,
  switch: `<svg viewBox="0 0 120 26" class="rb-prev" aria-hidden="true"><rect x="1" y="2" width="118" height="22" rx="3" fill="#cbd2dc" stroke="#334155"/><rect x="5" y="5" width="22" height="16" rx="2" fill="#1e293b"/><circle cx="10" cy="10" r="1.8" fill="#4ee87a"/><circle cx="16" cy="10" r="1.8" fill="#38bdf8"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${31 + i * 8.2}" y="8" width="6" height="10" rx="1" fill="#0f172a"/><circle cx="${34 + i * 8.2}" cy="6" r="1.1" fill="${i % 3 === 0 ? '#f59e0b' : '#22c55e'}"/>`).join('')}</svg>`,
  firewall: `<svg viewBox="0 0 120 26" class="rb-prev" aria-hidden="true"><rect x="1" y="2" width="118" height="22" rx="3" fill="#232836" stroke="#0f172a"/><rect x="6" y="6" width="26" height="14" rx="2" fill="#dc2626"/><text x="19" y="16" fill="#fff" font-size="7.5" font-weight="800" text-anchor="middle" font-family="monospace">FW</text>${Array.from({ length: 6 }, (_, i) => `<rect x="${38 + i * 12}" y="8" width="8" height="10" rx="1" fill="#0b0e14" stroke="#64748b" stroke-width=".7"/>`).join('')}</svg>`,
  bandeja: `<svg viewBox="0 0 120 26" class="rb-prev" aria-hidden="true"><rect x="2" y="18" width="116" height="5" rx="1.5" fill="#334155"/><rect x="20" y="5" width="46" height="13" rx="2.5" fill="#f8fafc" stroke="#334155"/><circle cx="27" cy="11" r="1.8" fill="#22c55e"/><circle cx="33" cy="11" r="1.8" fill="#38bdf8"/><rect x="74" y="8" width="26" height="10" rx="2" fill="#1e293b"/></svg>`,
  servidor: `<svg viewBox="0 0 120 34" class="rb-prev u2" aria-hidden="true"><rect x="1" y="2" width="118" height="30" rx="3" fill="#181c24" stroke="#0f172a"/>${Array.from({ length: 4 }, (_, i) => `<rect x="${6 + i * 22}" y="6" width="19" height="22" rx="2" fill="#272e3c" stroke="#475569" stroke-width=".7"/><circle cx="${10 + i * 22}" cy="11" r="1.5" fill="#4ee87a"/>`).join('')}<rect x="97" y="7" width="17" height="20" rx="2" fill="#0f172a"/><circle cx="105" cy="14" r="2.2" fill="#38bdf8"/></svg>`,
  nobreak: `<svg viewBox="0 0 120 38" class="rb-prev u3" aria-hidden="true"><rect x="1" y="2" width="118" height="34" rx="3" fill="#1b1f29" stroke="#0f172a"/><rect x="7" y="7" width="38" height="24" rx="2" fill="#11141c"/>${Array.from({ length: 5 }, (_, i) => `<line x1="11" y1="${11 + i * 4}" x2="41" y2="${11 + i * 4}" stroke="#334155" stroke-width="1.5"/>`).join('')}<rect x="52" y="8" width="34" height="16" rx="2" fill="#0284c7"/><text x="69" y="19" fill="#e0f2fe" font-size="7.5" font-weight="700" text-anchor="middle" font-family="monospace">100%</text><rect x="92" y="10" width="21" height="18" rx="2" fill="#0f172a" stroke="#f5c84b" stroke-width=".8"/></svg>`,
  pdu: `<svg viewBox="0 0 120 26" class="rb-prev" aria-hidden="true"><rect x="1" y="4" width="118" height="18" rx="3" fill="#1b1e26" stroke="#0f172a"/><rect x="7" y="8" width="10" height="10" rx="1.5" fill="#ef4444"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${24 + i * 13}" y="7" width="9" height="12" rx="2" fill="#0b0e14" stroke="#475569" stroke-width=".8"/>`).join('')}</svg>`,
};

export function montarConstrutorRack(host, aoMudar) {
  if (!host) return null;

  let seqId = 100;
  let equipamentos = clonarLista(RACK_IDEAL);
  let portaAberta = true;
  let dragOrigemIdx = null;
  let dragTipoNovo = null;

  const emitir = (animar = false) => {
    if (typeof aoMudar === 'function') {
      aoMudar({ equipamentos: clonarLista(equipamentos), portaAberta, animar });
    }
  };

  function adicionarEquipamento(tipo, indiceDestino = null) {
    const info = CATALOGO_RACK[tipo];
    if (!info) return;
    const usados = equipamentos.reduce((s, e) => s + (CATALOGO_RACK[e.tipo]?.u || 1), 0);
    if (usados + info.u > TOTAL_U) return;
    const novo = { id: `eq-${++seqId}`, tipo };
    if (typeof indiceDestino === 'number' && indiceDestino >= 0 && indiceDestino <= equipamentos.length) {
      equipamentos.splice(indiceDestino, 0, novo);
    } else {
      equipamentos.push(novo);
    }
    renderizar();
    emitir(true);
  }

  // Monta a estrutura limpa e idempotente dentro de host
  host.replaceChildren();
  const root = document.createElement('section');
  root.className = 'rb';
  root.setAttribute('aria-label', 'Construtor interativo de rack 19 polegadas');
  host.appendChild(root);

  const hudCab = document.createElement('div');
  hudCab.className = 'rb-hud-cab';
  const hudTit = document.createElement('strong');
  hudTit.textContent = 'Equipamentos do Rack';
  const btToggleHud = document.createElement('button');
  btToggleHud.type = 'button';
  btToggleHud.className = 'rb-hud-toggle';
  btToggleHud.textContent = 'Recolher';
  btToggleHud.addEventListener('click', () => {
    const recolhido = host.classList.toggle('recolhido');
    btToggleHud.textContent = recolhido ? 'Customizar rack' : 'Recolher';
  });
  hudCab.append(hudTit, btToggleHud);

  const hudCorpo = document.createElement('div');
  hudCorpo.className = 'rb-hud-corpo';

  const topo = document.createElement('div');
  topo.className = 'rb-topo';

  const ocup = document.createElement('div');
  ocup.className = 'rb-ocup';
  const ocupTxt = document.createElement('span');
  ocupTxt.className = 'rb-ocup-txt';
  const barra = document.createElement('div');
  barra.className = 'rb-barra';
  const barraFill = document.createElement('i');
  barra.appendChild(barraFill);
  ocup.append(ocupTxt, barra);

  const acoes = document.createElement('div');
  acoes.className = 'rb-acoes';

  const btIdeal = document.createElement('button');
  btIdeal.type = 'button';
  btIdeal.className = 'bt peq';
  btIdeal.textContent = 'Montar rack ideal';

  const btLimpar = document.createElement('button');
  btLimpar.type = 'button';
  btLimpar.className = 'bt claro peq';
  btLimpar.textContent = 'Limpar';

  const btPorta = document.createElement('button');
  btPorta.type = 'button';
  btPorta.className = 'bt claro peq';

  acoes.append(btIdeal, btLimpar, btPorta);
  topo.append(ocup, acoes);

  const feedbackBox = document.createElement('div');
  feedbackBox.className = 'rb-feedback';
  feedbackBox.setAttribute('aria-live', 'polite');

  const grade = document.createElement('div');
  grade.className = 'rb-grade';

  // Coluna esquerda: lista do rack
  const colLista = document.createElement('div');
  const titLista = document.createElement('h3');
  titLista.className = 'rb-sec-tit';
  titLista.textContent = 'Equipamentos no rack (de cima para baixo)';
  const listaEl = document.createElement('ul');
  listaEl.className = 'rb-lista';
  colLista.append(titLista, listaEl);

  // Coluna direita: paleta de adição com pré-visualizações arrastáveis
  const colPaleta = document.createElement('div');
  const titPaleta = document.createElement('h3');
  titPaleta.className = 'rb-sec-tit';
  titPaleta.textContent = 'Arraste (ou clique) para encaixar no rack';
  const paletaEl = document.createElement('div');
  paletaEl.className = 'rb-paleta';
  const dicaEspaco = document.createElement('p');
  dicaEspaco.className = 'rb-dica-espaco';
  colPaleta.append(titPaleta, paletaEl, dicaEspaco);

  // Botões da paleta com mini-SVG frontal e Drag & Drop
  const botoesPaleta = new Map();
  for (const tipo of ORDEM_PALETA) {
    const info = CATALOGO_RACK[tipo];
    const bt = document.createElement('button');
    bt.type = 'button';
    bt.className = 'rb-add';
    bt.draggable = true;
    bt.innerHTML = `${PREVIEW_SVG[tipo] || ''}<span class="rb-add-row"><strong>${info.curto}</strong><small>${info.u}U</small></span>`;
    bt.addEventListener('click', () => adicionarEquipamento(tipo));
    bt.addEventListener('dragstart', (ev) => {
      if (bt.disabled) { ev.preventDefault(); return; }
      dragTipoNovo = tipo;
      dragOrigemIdx = null;
      ev.dataTransfer.effectAllowed = 'copy';
      ev.dataTransfer.setData('text/plain', tipo);
      bt.classList.add('arrastando');
    });
    bt.addEventListener('dragend', () => {
      bt.classList.remove('arrastando');
      dragTipoNovo = null;
      cenaDropZone?.classList.remove('drop-ativo');
    });
    paletaEl.appendChild(bt);
    botoesPaleta.set(tipo, bt);
  }

  // Drop direto em cima do rack 3D (.lab-cena)
  const cenaDropZone = host.closest('.lab-cena');
  if (cenaDropZone) {
    cenaDropZone.addEventListener('dragover', (ev) => {
      if (!dragTipoNovo) return;
      ev.preventDefault();
      ev.dataTransfer.dropEffect = 'copy';
      cenaDropZone.classList.add('drop-ativo');
    });
    cenaDropZone.addEventListener('dragleave', (ev) => {
      if (!cenaDropZone.contains(ev.relatedTarget)) {
        cenaDropZone.classList.remove('drop-ativo');
      }
    });
    cenaDropZone.addEventListener('drop', (ev) => {
      if (!dragTipoNovo) return;
      if (ev.target.closest('.rb-item')) return;
      ev.preventDefault();
      cenaDropZone.classList.remove('drop-ativo');
      adicionarEquipamento(dragTipoNovo);
      dragTipoNovo = null;
    });
  }

  grade.append(colPaleta, colLista);
  hudCorpo.append(topo, feedbackBox, grade);
  root.append(hudCab, hudCorpo);

  // Ações de topo
  btIdeal.addEventListener('click', () => {
    equipamentos = clonarLista(RACK_IDEAL);
    renderizar();
    emitir(true);
  });

  btLimpar.addEventListener('click', () => {
    equipamentos = [];
    renderizar();
    emitir(false);
  });

  btPorta.addEventListener('click', () => {
    portaAberta = !portaAberta;
    atualizarBotaoPorta();
    emitir(false);
  });

  function atualizarBotaoPorta() {
    btPorta.setAttribute('aria-pressed', String(!portaAberta));
    btPorta.textContent = portaAberta ? 'Fechar porta' : 'Abrir porta';
  }

  function renderizar() {
    const posicionados = calcularPosicoes(equipamentos);
    const usados = posicionados.reduce((s, p) => s + p.alt, 0);
    const livres = Math.max(0, TOTAL_U - usados);

    ocupTxt.textContent = `${usados}U / ${TOTAL_U}U ocupados`;
    barraFill.style.width = `${Math.min(100, (usados / TOTAL_U) * 100)}%`;
    barra.classList.toggle('cheio', livres === 0);
    atualizarBotaoPorta();

    // Atualiza disponibilidade da paleta
    for (const [tipo, bt] of botoesPaleta) {
      const need = CATALOGO_RACK[tipo].u;
      bt.disabled = need > livres;
    }
    dicaEspaco.textContent = livres > 0
      ? `Espaço livre: ${livres}U`
      : 'Rack lotado (18U ocupados). Remova um item para liberar espaço.';

    // Renderiza lista de equipamentos instalados
    listaEl.replaceChildren();
    if (!posicionados.length) {
      const vazio = document.createElement('li');
      vazio.className = 'rb-vazio';
      vazio.textContent = 'Nenhum equipamento instalado ainda.';
      listaEl.appendChild(vazio);
    } else {
      posicionados.forEach((p, idx) => {
        const li = document.createElement('li');
        li.className = 'rb-item';
        li.draggable = true;
        li.addEventListener('dragstart', (ev) => {
          dragOrigemIdx = idx;
          dragTipoNovo = null;
          ev.dataTransfer.effectAllowed = 'move';
          li.classList.add('arrastando');
        });
        li.addEventListener('dragend', () => {
          li.classList.remove('arrastando');
          dragOrigemIdx = null;
        });
        li.addEventListener('dragover', (ev) => {
          if (dragOrigemIdx === null && !dragTipoNovo) return;
          ev.preventDefault();
          li.classList.add('sobre');
        });
        li.addEventListener('dragleave', () => li.classList.remove('sobre'));
        li.addEventListener('drop', (ev) => {
          ev.preventDefault();
          li.classList.remove('sobre');
          if (dragTipoNovo) {
            adicionarEquipamento(dragTipoNovo, idx);
            dragTipoNovo = null;
            return;
          }
          if (dragOrigemIdx !== null && dragOrigemIdx !== idx) {
            const [mov] = equipamentos.splice(dragOrigemIdx, 1);
            equipamentos.splice(idx, 0, mov);
            dragOrigemIdx = null;
            renderizar();
            emitir(true);
          }
        });

        const slot = document.createElement('span');
        slot.className = 'rb-u';
        slot.textContent = formatarSlot(p.uTopo, p.uBase);

        const cor = document.createElement('span');
        cor.className = 'rb-cor';
        cor.dataset.cat = p.meta.cat;
        cor.setAttribute('aria-hidden', 'true');

        const nome = document.createElement('span');
        nome.className = 'rb-nome';
        nome.textContent = p.meta.nome;

        const badge = document.createElement('span');
        badge.className = `rb-badge u${p.alt}`;
        badge.textContent = `${p.alt}U`;

        const ctl = document.createElement('div');
        ctl.className = 'rb-ctl';

        const btSubir = document.createElement('button');
        btSubir.type = 'button';
        btSubir.className = 'rb-btn';
        btSubir.textContent = '↑';
        btSubir.disabled = idx === 0;
        btSubir.setAttribute('aria-label', `Subir ${p.meta.nome}`);
        btSubir.addEventListener('click', () => {
          if (idx <= 0) return;
          [equipamentos[idx - 1], equipamentos[idx]] = [equipamentos[idx], equipamentos[idx - 1]];
          renderizar();
          emitir(true);
        });

        const btDescer = document.createElement('button');
        btDescer.type = 'button';
        btDescer.className = 'rb-btn';
        btDescer.textContent = '↓';
        btDescer.disabled = idx === posicionados.length - 1;
        btDescer.setAttribute('aria-label', `Descer ${p.meta.nome}`);
        btDescer.addEventListener('click', () => {
          if (idx >= equipamentos.length - 1) return;
          [equipamentos[idx + 1], equipamentos[idx]] = [equipamentos[idx], equipamentos[idx + 1]];
          renderizar();
          emitir(true);
        });

        const btRem = document.createElement('button');
        btRem.type = 'button';
        btRem.className = 'rb-btn rem';
        btRem.textContent = '×';
        btRem.setAttribute('aria-label', `Remover ${p.meta.nome}`);
        btRem.addEventListener('click', () => {
          equipamentos.splice(idx, 1);
          renderizar();
          emitir(false);
        });

        ctl.append(btSubir, btDescer, btRem);
        li.append(slot, cor, nome, badge, ctl);
        listaEl.appendChild(li);
      });
    }

    // Atualiza feedback inteligente ao vivo
    const analise = analisarMontagem(posicionados, usados);
    feedbackBox.className = `rb-feedback ${analise.nivel}`;
    feedbackBox.replaceChildren();
    const tit = document.createElement('strong');
    tit.className = 'rb-feedback-tit';
    tit.textContent = analise.titulo;
    feedbackBox.appendChild(tit);

    if (analise.dicas.length === 1) {
      const p = document.createElement('p');
      p.textContent = analise.dicas[0];
      feedbackBox.appendChild(p);
    } else {
      const ul = document.createElement('ul');
      for (const d of analise.dicas) {
        const li = document.createElement('li');
        li.textContent = d;
        ul.appendChild(li);
      }
      feedbackBox.appendChild(ul);
    }
  }

  renderizar();
  emitir();

  return {
    obterEstado() {
      return { equipamentos: clonarLista(equipamentos), portaAberta };
    },
    destruir() {
      host.replaceChildren();
    },
  };
}
