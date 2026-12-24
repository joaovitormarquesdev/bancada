// Gerenciamento de Política de Grupo: árvore do domínio, GPO aberta no meio e um PC da empresa do lado para provar.
import './praticas.css';
import './linuxSims.css';
import './winSims.css';
import { POLITICAS, OUS, MISSOES_GPO, FILTROS, novoGpo, atualizar, gpresult, venceu, dicaGpo, nomeOu, aplicar } from './gpoCore.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function montarGpo(raiz = document) { for (const h of raiz.querySelectorAll('[data-sim-gpo]')) if (!h.dataset.montado) { h.dataset.montado = '1'; montar(h); } }
function montar(host) {
  let n = 0, e, sel, aba, saida, dicas; const feitas = new Set(), $ = s => host.querySelector(s);
  host.innerHTML = `<section class="cc ls gp" aria-label="Gerenciamento de Política de Grupo"><header class="cc-topo"><div class="ls-ns" role="group" aria-label="Missões">${MISSOES_GPO.map((c, i) => `<button type="button" data-n="${i}" aria-label="Missão ${i + 1}: ${c.titulo}">${i + 1}</button>`).join('')}</div><p data-pedido></p></header>
    <div class="gp-corpo"><div class="gp-arv"></div><div class="gp-meio"></div><div class="gp-pc"></div></div>
    <footer class="ls-pe"><p class="ls-fala" role="status"></p><button type="button" class="ls-bt claro" data-dica>Dica</button><button type="button" class="ls-bt" data-prox hidden>Próxima missão</button></footer></section>`;
  const fala = (t, c = '') => { $('.ls-fala').textContent = t; $('.ls-fala').className = `ls-fala ${c}`; };
  const item = (tipo, id, txt, cls = '') => `<li><button type="button" class="${cls}" data-sel="${tipo}:${id}" aria-current="${sel === `${tipo}:${id}`}">${esc(txt)}</button>`;
  const ramo = ou => `<li><span class="${ou.pasta ? 'pasta' : ou.pai ? 'ou' : 'dom'}">${ou.nome}</span><ul>${e.gpos.map((g, k) => { const l = g.links.find(x => x.ou === ou.id); return l ? item('g', k, g.nome + (l.imposto ? ' (Imposto)' : ''), 'gpo') + '</li>' : ''; }).join('')}${Object.entries(e.pcs).filter(([, o]) => o === ou.id).map(([p]) => item('p', p, p, 'pc') + '</li>').join('')}${Object.entries(e.pessoas).filter(([, o]) => o === ou.id).map(([p]) => `<li><span class="us">${p}</span></li>`).join('')}${OUS.filter(o => o.pai === ou.id).map(ramo).join('')}</ul></li>`;
  const MEIO = {
    g: k => { const g = e.gpos[k]; return `<h4>${esc(g.nome)}</h4><div class="gp-abas" role="tablist"><button type="button" role="tab" data-aba="escopo" aria-selected="${aba === 'escopo'}">Escopo</button><button type="button" role="tab" data-aba="conf" aria-selected="${aba === 'conf'}">Configurações</button></div>${aba === 'escopo' ? `
      <h5>Vínculos</h5>${g.links.length ? `<ul class="gp-links">${g.links.map((l, i) => `<li><b>${esc(nomeOu(l.ou))}</b><label><input type="checkbox" data-imp="${i}" ${l.imposto ? 'checked' : ''}> Imposto</label><button type="button" data-tira="${i}">Remover</button></li>`).join('')}</ul>` : '<p class="gp-nada">Sem vínculo. A GPO existe, mas não vale para ninguém.</p>'}
      <div class="gp-add"><select aria-label="Onde vincular"><option value="">Vincular em...</option>${OUS.map(o => `<option value="${o.id}" ${o.pasta ? 'disabled' : ''}>${esc(nomeOu(o.id))}${o.pasta ? ' (não aceita GPO)' : ''}</option>`).join('')}</select><button type="button" data-vinc>Vincular</button></div>
      <h5>Filtragem de segurança</h5><select data-filtro aria-label="Filtragem de segurança">${FILTROS.map(f => `<option ${g.filtro === f ? 'selected' : ''}>${f}</option>`).join('')}</select>` : ['pc', 'user'].map(l => `<h5>${l === 'pc' ? 'Configuração do Computador' : 'Configuração do Usuário'}</h5>${POLITICAS.filter(p => p.lado === l).map(p => `<label class="gp-pol"><span>${p.nome}<small>${p.caminho}</small></span><select data-pol="${p.id}"><option value="">Não configurado</option>${p.ops.map(o => `<option ${g.conf[p.id] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`).join('')}`).join('')}`; },
    p: nome => `<h4>${nome}</h4><p>Está em <b>${esc(nomeOu(e.pcs[nome]))}</b>.</p><div class="gp-add"><select aria-label="Mover para">${OUS.filter(o => o.pai).map(o => `<option value="${o.id}" ${e.pcs[nome] === o.id ? 'selected' : ''}>${esc(nomeOu(o.id))}</option>`).join('')}</select><button type="button" data-move="${nome}">Mover</button></div>`,
  };
  const desenha = () => {
    $('.gp-arv').innerHTML = `<h4>Gerenciamento de Política de Grupo</h4><ul>${ramo(OUS[0])}</ul><h5>Objetos de Política de Grupo</h5><ul>${e.gpos.map((g, k) => item('g', k, g.nome, 'gpo') + '</li>').join('')}</ul>`;
    const [t, id] = sel.split(':'); $('.gp-meio').innerHTML = MEIO[t](id);
    const v = e.visto.vale, [pc, us] = e.alvo;
    $('.gp-pc').innerHTML = `<div class="gp-mon"><div class="gp-fundo ${v.fundo ? v.fundo.valor.replace('.jpg', '') : ''}"><b>${pc}</b><span>${us}</span><ul>${[[v.tela, `Tela trava em ${v.tela?.valor}`, 'Tela não trava sozinha'], [v.usb, 'Pendrive bloqueado', 'Pendrive liberado'], [v.unidade, `F: ${v.unidade?.valor.split('\\').pop()}`, 'Sem unidade F:'], [v.fundo, `Fundo ${v.fundo?.valor}`, 'Fundo do Windows'], [v.painel, 'Painel de Controle bloqueado', '']].filter(([x, , nao]) => x || nao).map(([x, sim, nao]) => `<li class="${x ? 'on' : ''}">${esc(x ? sim : nao)}</li>`).join('')}</ul></div></div>
      <div class="gp-bts"><button type="button" data-c="gpupdate">gpupdate /force</button><button type="button" data-c="sair">Sair e entrar</button><button type="button" data-c="gpresult">gpresult /r</button></div><pre class="gp-sai" tabindex="0" aria-label="Saída do terminal">${esc(saida)}</pre>`;
  };
  const confere = () => {
    if (feitas.has(n) || !venceu(n, e)) { const g = e.gpos.some(x => x.links.some(l => l.ou === 'dominio')) && MISSOES_GPO[n].quer(e.visto.vale) && MISSOES_GPO[n].limite; if (g && !venceu(n, e)) fala('Chegou, mas chegou também em quem não devia. Vincule só onde o pedido manda.', 'ruim'); return; }
    feitas.add(n); host.querySelectorAll('[data-n]')[n].className = 'ok'; const fim = feitas.size === MISSOES_GPO.length; fala(`Certo. ${MISSOES_GPO[n].porque}${fim ? ' Você resolveu as cinco.' : ''}`, 'ok'); $('[data-prox]').hidden = fim;
  };
  const abrir = i => { n = i; e = novoGpo(i); atualizar(e, true); sel = 'g:0'; aba = i ? 'escopo' : 'conf'; dicas = 0; saida = 'C:\\> '; $('[data-pedido]').innerHTML = `<b>${MISSOES_GPO[n].titulo}.</b> ${MISSOES_GPO[n].pedido}`; host.querySelectorAll('[data-n]').forEach((b, k) => { b.className = feitas.has(k) ? 'ok' : ''; b.setAttribute('aria-current', k === n); }); $('[data-prox]').hidden = true; desenha(); fala('Mude no servidor e prove no PC, à direita.'); };
  const mudou = t => { desenha(); fala(`${t} No PC nada mudou ainda: ele só busca quando atualiza.`); };
  host.addEventListener('change', ev => {
    const c = ev.target, g = e.gpos[+sel.split(':')[1]];
    if (c.dataset.pol) { if (c.value) g.conf[c.dataset.pol] = c.value; else delete g.conf[c.dataset.pol]; mudou('Configuração salva.'); } else if ('filtro' in c.dataset) { g.filtro = c.value; mudou('Filtro trocado.'); } else if (c.dataset.imp) { g.links[+c.dataset.imp].imposto = c.checked; mudou(c.checked ? 'Vínculo imposto.' : 'Vínculo normal.'); }
  });
  host.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset, g = e.gpos[+sel.split(':')[1]];
    if (d.n) abrir(+d.n); else if ('prox' in d) abrir(MISSOES_GPO.findIndex((_, k) => !feitas.has(k)));
    else if (d.sel) { sel = d.sel; desenha(); } else if (d.aba) { aba = d.aba; desenha(); }
    else if (d.tira) { g.links.splice(+d.tira, 1); mudou('Vínculo removido.'); }
    else if ('vinc' in d) { const v = $('.gp-add select').value; if (!v) return fala('Escolha onde vincular.', 'ruim'); if (g.links.some(l => l.ou === v)) return fala('Já está vinculada aí.', 'ruim'); g.links.push({ ou: v, imposto: false }); mudou(`Vinculada em ${nomeOu(v)}.`); }
    else if (d.move) { e.pcs[d.move] = $('.gp-add select').value; mudou(`${d.move} movido para ${nomeOu(e.pcs[d.move])}.`); }
    else if ('dica' in d) { fala(dicaGpo(n, e, dicas++ > 0), 'dica'); }
    else if (d.c === 'gpupdate') { const r = atualizar(e, false); saida = `C:\\> gpupdate /force\nAtualizando política...\n\nA atualização da Política do Computador foi concluída com êxito.\nA atualização da Política do Usuário foi concluída com êxito.${r.pedeLogoff ? '\n\nHá políticas de usuário que só podem ser processadas durante o logon. Deseja fazer logoff? (S/N)' : ''}`; desenha(); fala(r.pedeLogoff ? 'Uma regra de usuário espera o próximo logon.' : 'PC atualizado. Veja a tela dele.'); confere(); }
    else if (d.c === 'sair') { atualizar(e, true); saida = `C:\\> whoami\nempresa\\${e.alvo[1]}`; desenha(); fala('Entrou de novo. As regras de usuário foram lidas agora.'); confere(); }
    else if (d.c === 'gpresult') { saida = `C:\\> gpresult /r\n\n${gpresult(e)}`; desenha(); fala('Leia as duas partes: computador e usuário.'); }
  });
  abrir(0);
}
