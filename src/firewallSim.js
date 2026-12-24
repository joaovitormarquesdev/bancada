// Firewall: a ordem das regras decide. Cada pacote desce a tabela, linha por linha, e para na primeira que combina.
import './praticas.css';
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const ZONAS = { any: 'Qualquer', wan: 'Internet', lan: 'Rede interna', guest: 'Visitantes', dmz: 'DMZ, servidor web', vpn: 'VPN' };
export const PORTAS = { any: 'Todas', 'tcp/443': 'HTTPS, TCP 443', 'udp/53': 'DNS, UDP 53', 'tcp/3389': 'RDP, TCP 3389', 'tcp/445': 'Pastas, TCP 445', 'udp/51820': 'VPN, UDP 51820' };
const r = (acao, de, para, porta) => ({ acao, de, para, porta }), p = (n, de, para, porta, quer) => ({ n, de, para, porta, quer });
export const MISSOES_FW = [
  { t: 'O visitante abre as pastas da empresa', d: 'Existe uma regra para bloquear, mas ela não funciona. Arraste ou use as setas para corrigir a ordem.',
    regras: [r('ok', 'guest', 'any', 'any'), r('no', 'guest', 'lan', 'any'), r('ok', 'lan', 'any', 'any')],
    pacotes: [p('Visitante abre as pastas', 'guest', 'lan', 'tcp/445', 'no'), p('Visitante navega', 'guest', 'wan', 'tcp/443', 'ok'), p('Funcionário navega', 'lan', 'wan', 'tcp/443', 'ok')],
    fim: 'A regra ampla em cima engolia tudo. Regra específica sempre vem antes da geral.' },
  { t: 'O Wi-Fi conecta, mas nenhum site abre', d: 'O visitante tem HTTPS liberado e mesmo assim nada carrega. Descubra o que falta e acrescente a regra.',
    regras: [r('no', 'guest', 'lan', 'any'), r('ok', 'guest', 'wan', 'tcp/443'), r('ok', 'lan', 'any', 'any')],
    pacotes: [p('Visitante pergunta o IP do site', 'guest', 'wan', 'udp/53', 'ok'), p('Visitante abre o site', 'guest', 'wan', 'tcp/443', 'ok'), p('Visitante tenta RDP para fora', 'guest', 'wan', 'tcp/3389', 'no')],
    fim: 'Sem DNS o navegador não sabe para onde ir. O usuário diz "a internet caiu", e a internet está perfeita.' },
  { t: 'Publicar o site sem abrir a empresa', d: 'O site está na DMZ e precisa ser visto da internet. O resto continua fechado, até se o servidor for invadido.',
    regras: [r('ok', 'wan', 'any', 'tcp/443'), r('ok', 'dmz', 'any', 'any'), r('ok', 'lan', 'any', 'any')],
    pacotes: [p('Cliente abre o site', 'wan', 'dmz', 'tcp/443', 'ok'), p('Robô testa a rede interna', 'wan', 'lan', 'tcp/443', 'no'), p('Servidor invadido procura pastas', 'dmz', 'lan', 'tcp/445', 'no'), p('Funcionário atualiza o site', 'lan', 'dmz', 'tcp/443', 'ok')],
    fim: 'A DMZ existe para isso: quem invadir o site não chega na rede interna. Troque "Qualquer" pelo destino exato sempre que puder.' },
  { t: 'Tirar o RDP da internet', d: 'Robôs tentam senhas no RDP o dia todo. O técnico ainda precisa entrar de casa: faça isso pela VPN.',
    regras: [r('ok', 'wan', 'lan', 'tcp/3389'), r('ok', 'lan', 'any', 'any')],
    pacotes: [p('Robô tenta o RDP', 'wan', 'lan', 'tcp/3389', 'no'), p('Técnico abre o túnel', 'wan', 'vpn', 'udp/51820', 'ok'), p('Técnico usa RDP pelo túnel', 'vpn', 'lan', 'tcp/3389', 'ok'), p('Funcionário navega', 'lan', 'wan', 'tcp/443', 'ok')],
    fim: 'Só a porta da VPN fica aberta, e ela nem responde a quem não tem a chave. O RDP passou a existir só dentro do túnel.' },
];
const bate = (a, b) => a === 'any' || a === b;
export function decidir(regras, pk) {
  const i = regras.findIndex(x => bate(x.de, pk.de) && bate(x.para, pk.para) && bate(x.porta, pk.porta));
  return { i, acao: i < 0 ? 'no' : regras[i].acao };
}
export function montarFirewall(raiz = document) {
  for (const host of raiz.querySelectorAll('[data-sim-firewall]')) if (!host.dataset.montado) { host.dataset.montado = '1'; montar(host); }
}
function montar(host) {
  let m = 0, regras, res, desce = null, rodando = 0;
  const zerar = () => { regras = MISSOES_FW[m].regras.map(x => ({ ...x })); res = []; desce = null; rodando++; };
  const venceu = () => { const ps = MISSOES_FW[m].pacotes; return desce === null && res.length === ps.length && ps.every((x, i) => res[i].acao === x.quer); };
  const sel = (i, k, o) => `<label><span>${{ de: 'De', para: 'Para', porta: 'Porta' }[k]}</span><select data-i="${i}" data-k="${k}" aria-label="${{ de: 'Origem', para: 'Destino', porta: 'Porta' }[k]} da regra ${i + 1}">${Object.entries(o).map(([v, t]) => `<option value="${v}"${regras[i][k] === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const desenhar = foco => {
    const ms = MISSOES_FW[m], ok = venceu();
    host.innerHTML = `<section class="cc fw" aria-label="Regras de firewall"><header class="cc-topo${ok ? ' feito' : ''}"><p role="status"><span>Missão ${m + 1} de ${MISSOES_FW.length}</span> <b>${ok ? 'Resolvido.' : ms.t + '.'}</b> ${ok ? ms.fim : ms.d}</p>
      ${ok ? `<button type="button" class="pv-bt forte" data-a="prox">${m === MISSOES_FW.length - 1 ? 'Recomeçar' : 'Próxima missão'}</button>` : `<button type="button" class="pv-bt forte" data-a="testar"${desce ? ' disabled' : ''}>Enviar os pacotes</button>`}</header>
      <div class="fw-corpo"><ul class="fw-pac">${ms.pacotes.map((x, i) => { const v = res[i], agora = desce?.k === i; return `<li class="${agora ? 'vai' : v ? (v.acao === x.quer ? 'ok' : 'ruim') : ''}"><b>${x.n}</b><span>${ZONAS[x.de]} para ${ZONAS[x.para]}<br>${PORTAS[x.porta]}</span><em>${v ? `${v.acao === 'ok' ? 'Passou' : 'Bloqueado'} ${v.i < 0 ? 'na regra final' : `na regra ${v.i + 1}`}${v.acao === x.quer ? '' : x.quer === 'ok' ? '. Devia passar' : '. Devia ser bloqueado'}` : x.quer === 'ok' ? 'Precisa passar' : 'Precisa ser bloqueado'}</em></li>`; }).join('')}</ul>
      <ol class="fw-tab">${regras.map((x, i) => `<li draggable="${desce ? 'false' : 'true'}" data-r="${i}" class="${desce && desce.l === i ? (desce.fim ? `para-${x.acao}` : 'olha') : ''}"><div class="fw-ord"><button type="button" data-sobe="${i}" aria-label="Subir regra ${i + 1}"${i ? '' : ' disabled'}>▲</button><b>${i + 1}</b><button type="button" data-desce="${i}" aria-label="Descer regra ${i + 1}"${i < regras.length - 1 ? '' : ' disabled'}>▼</button></div>
        ${sel(i, 'de', ZONAS)}${sel(i, 'para', ZONAS)}${sel(i, 'porta', PORTAS)}<button type="button" class="fw-acao ${x.acao}" data-acao="${i}" aria-label="Ação da regra ${i + 1}: ${x.acao === 'ok' ? 'permitir' : 'bloquear'}. Trocar">${x.acao === 'ok' ? 'Permitir' : 'Bloquear'}</button><button type="button" class="fw-x" data-tira="${i}" aria-label="Apagar regra ${i + 1}">×</button></li>`).join('')}
        <li class="fw-final ${desce && desce.l === regras.length ? 'para-no' : ''}"><b>Regra final</b> Tudo que não combinou com nenhuma linha é bloqueado</li></ol></div>
      <div class="fw-pe"><button type="button" class="pv-bt" data-a="nova"${regras.length > 6 ? ' disabled' : ''}>Nova regra</button><button type="button" class="pv-bt" data-a="volta">Voltar as regras do começo</button></div></section>`;
    if (foco) host.querySelector(foco)?.focus({ preventScroll: true });
  };
  const mudou = foco => { res = []; desce = null; rodando++; desenhar(foco); };
  const mover = (a, b) => { const [x] = regras.splice(a, 1); regras.splice(b, 0, x); };
  async function testar() {
    const id = ++rodando, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, espera = t => new Promise(f => setTimeout(f, calmo ? 0 : t)); res = [];
    for (const [k, pk] of MISSOES_FW[m].pacotes.entries()) {
      const d = decidir(regras, pk), ate = d.i < 0 ? regras.length : d.i;
      for (let l = 0; l <= ate; l++) { desce = { k, l, fim: l === ate }; desenhar(); await espera(l === ate ? 620 : 300); if (id !== rodando || !host.isConnected) return; }
      res[k] = d;
    }
    desce = null; desenhar(venceu() ? '[data-a="prox"]' : '[data-a="testar"]');
  }
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.sobe) { mover(+d.sobe, d.sobe - 1); mudou(`[data-sobe="${d.sobe - 1}"]`); } else if (d.desce) { mover(+d.desce, +d.desce + 1); mudou(`[data-desce="${+d.desce + 1}"]`); }
    else if (d.acao) { const x = regras[d.acao]; x.acao = x.acao === 'ok' ? 'no' : 'ok'; mudou(`[data-acao="${d.acao}"]`); } else if (d.tira) { regras.splice(+d.tira, 1); mudou('[data-a="nova"]'); }
    else if (d.a === 'nova') { regras.unshift(r('ok', 'guest', 'wan', 'any')); mudou('[data-k="de"]'); } else if (d.a === 'testar') testar();
    else if (d.a === 'volta' || d.a === 'prox') { if (d.a === 'prox') m = (m + 1) % MISSOES_FW.length; zerar(); desenhar('[data-a="testar"]'); }
  });
  host.addEventListener('change', e => { const { i, k } = e.target.dataset; if (k) { regras[i][k] = e.target.value; mudou(`[data-i="${i}"][data-k="${k}"]`); } });
  let pego = null;
  host.addEventListener('dragstart', e => { const l = e.target.closest?.('[data-r]'); if (!l) return; pego = +l.dataset.r; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); });
  host.addEventListener('dragover', e => { const l = e.target.closest('[data-r]'); if (pego === null || !l) return; e.preventDefault(); host.querySelectorAll('.alvo').forEach(x => x.classList.remove('alvo')); l.classList.add('alvo'); });
  host.addEventListener('drop', e => { const l = e.target.closest('[data-r]'); if (pego === null || !l) return; e.preventDefault(); mover(pego, +l.dataset.r); pego = null; mudou(); });
  host.addEventListener('dragend', () => { pego = null; host.querySelectorAll('.alvo').forEach(x => x.classList.remove('alvo')); });
  zerar(); desenhar();
}
