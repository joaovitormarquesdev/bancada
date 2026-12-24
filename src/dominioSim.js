// Colocar um PC no domínio: área de trabalho do Windows com IPv4, Propriedades do Sistema, Ativação e Prompt.
import './praticas.css';
import './linuxSims.css';
import './winSims.css';
import { CASOS_DOMINIO, novoPc, ingressar, pronto, comando, hora, DOMINIO } from './dominioCore.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const APPS = [['sistema', 'Sistema'], ['rede', 'Rede (IPv4)'], ['ativa', 'Ativação'], ['cmd', 'Terminal']];
export function montarDominio(raiz = document) { for (const h of raiz.querySelectorAll('[data-sim-dominio]')) if (!h.dataset.montado) { h.dataset.montado = '1'; montar(h); } }
function montar(host) {
  let n = 0, e, app, caixa, saida; const feitas = new Set(), $ = s => host.querySelector(s);
  host.innerHTML = `<section class="cc ls ws" aria-label="Colocar um PC no domínio"><header class="cc-topo"><div class="ls-ns" role="group" aria-label="Casos">${CASOS_DOMINIO.map((c, i) => `<button type="button" data-n="${i}" aria-label="Caso ${i + 1}: ${c.titulo}">${i + 1}</button>`).join('')}</div><p data-pedido></p></header>
    <div class="ws-tela"><div class="ws-area"></div><div class="ws-barra"></div></div>
    <footer class="ls-pe"><p class="ls-fala" role="status"></p><button type="button" class="ls-bt" data-prox hidden>Próximo caso</button></footer></section>`;
  const fala = (t, c = '') => { $('.ls-fala').textContent = t; $('.ls-fala').className = `ls-fala ${c}`; };
  const jan = (titulo, corpo, cls = '') => `<div class="ws-jan ${cls}"><div class="ws-tit"><span>${titulo}</span><button type="button" data-fecha aria-label="Fechar">×</button></div>${corpo}</div>`;
  const TELAS = {
    sistema: () => jan('Propriedades do Sistema', `<div class="ws-c"><dl class="ws-dl"><dt>${e.membro ? 'Domínio' : 'Grupo de trabalho'}</dt><dd>${e.membro ? DOMINIO : 'WORKGROUP'}</dd><dt>Edição</dt><dd>Windows 11 ${e.edicao}</dd></dl>
      <form data-f="nome"><label>Nome do computador<input name="nome" maxlength="20" value="${esc(e.nome)}" autocomplete="off" spellcheck="false"></label><fieldset><legend>Membro de</legend><label class="ws-r"><input type="radio" name="m" value="d" ${e.edicao === 'Home' ? 'disabled' : 'checked'}> Domínio</label><input name="dominio" value="${e.membro ? DOMINIO : ''}" placeholder="nome do domínio" aria-label="Nome do domínio" autocomplete="off" spellcheck="false" ${e.edicao === 'Home' ? 'disabled' : ''}><label class="ws-r"><input type="radio" name="m" value="g" ${e.edicao === 'Home' ? 'checked' : ''}> Grupo de trabalho</label></fieldset>${e.edicao === 'Home' ? '<p class="ws-nota">O campo Domínio está apagado nesta edição.</p>' : ''}<div class="ws-bts"><button class="ws-ok">OK</button></div></form></div>`),
    rede: () => jan('Propriedades de Protocolo IP Versão 4 (TCP/IPv4)', `<form class="ws-c" data-f="rede"><dl class="ws-dl"><dt>Endereço IP</dt><dd>${e.ip} (pelo DHCP)</dd><dt>Gateway padrão</dt><dd>192.168.0.1</dd></dl><label>Servidor DNS preferencial<input name="dns" value="${esc(e.dns)}" autocomplete="off" inputmode="decimal"></label><label>Servidor DNS alternativo<input name="dns2" value="${esc(e.dns2)}" autocomplete="off" inputmode="decimal"></label><div class="ws-bts"><button class="ws-ok">OK</button></div></form>`),
    ativa: () => jan('Configurações, Sistema, Ativação', `<div class="ws-c"><dl class="ws-dl"><dt>Edição</dt><dd>Windows 11 ${e.edicao}</dd><dt>Estado</dt><dd>Ativo</dd></dl><p class="ws-nota">Papel colado na nota do pedido de compra: 1 licença Windows 11 Pro.</p><div class="ws-bts"><button type="button" class="ws-ok" data-pro ${e.edicao === 'Pro' ? 'disabled' : ''}>Trocar a chave do produto</button></div></div>`),
    cmd: () => jan('Terminal (Administrador)', `<div class="ws-cmd"><pre>${saida.map(([c, r]) => `<b>PS C:\\&gt; ${esc(c)}</b>\n${esc(r)}`).join('\n\n')}</pre><form data-f="cmd"><label>PS C:\\&gt;<input name="l" autocomplete="off" spellcheck="false" aria-label="Comando"></label></form></div>`, 'escura'),
  };
  const CAIXAS = {
    senha: () => `<form class="ws-msg" data-f="senha"><div class="ws-tit"><span>Segurança do Windows</span></div><div class="ws-c"><p>Informe uma conta com permissão para ingressar computadores. Neste laboratório: <b>suporte</b>, senha <b>Suporte@1</b>.</p><label>Usuário<input name="u" autocomplete="off" spellcheck="false"></label><label>Senha<input name="s" type="password" autocomplete="off"></label><div class="ws-bts"><button class="ws-ok">OK</button><button type="button" data-cancela>Cancelar</button></div></div></form>`,
    msg: () => `<div class="ws-msg" role="alertdialog"><div class="ws-tit"><span>Alterações de Nome/Domínio do Computador</span></div><div class="ws-c"><p class="${caixa.ok ? 'bom' : 'mau'}">${esc(caixa.txt)}</p><div class="ws-bts"><button type="button" class="ws-ok" data-cancela>OK</button></div></div></div>`,
    boot: () => '<div class="ws-boot"><i></i><p>Reiniciando</p></div>',
  };
  const desenha = foco => {
    $('.ws-area').innerHTML = (e.local ? '<p class="ws-login">Você entrou com a conta local <b>.\\administrador</b>, porque a do domínio foi recusada.</p>' : '') + (app ? TELAS[app]() : `<p class="ws-vazio">${e.membro && e.reiniciou ? 'empresa\\suporte entrou neste PC.' : 'Abra um programa na barra de baixo.'}</p>`) + (caixa ? `<div class="ws-veu">${CAIXAS[caixa.t]()}</div>` : '');
    $('.ws-barra').innerHTML = `${APPS.map(([id, t]) => `<button type="button" data-app="${id}" aria-pressed="${app === id}">${t}</button>`).join('')}${e.reiniciou ? '' : '<button type="button" class="ws-re" data-re>Reiniciar agora</button>'}<span class="${Math.abs(e.minutos) > 5 ? 'atras' : ''}">${hora(e.minutos)}<br>17/12/2026</span>`;
    const pre = $('.ws-cmd pre'); if (pre) { pre.scrollTop = pre.scrollHeight; if (foco) $('.ws-cmd input').focus({ preventScroll: true }); }
    if (caixa && foco) $('.ws-msg input, .ws-msg button')?.focus({ preventScroll: true });
  };
  const venceu = () => {
    if (!pronto(e) || feitas.has(n)) return; feitas.add(n); host.querySelectorAll('[data-n]')[n].className = 'ok';
    const fim = feitas.size === CASOS_DOMINIO.length; fala(`${n === 4 ? 'A Carla entrou.' : 'O PC está no domínio.'} ${CASOS_DOMINIO[n].porque}${fim ? ' Você resolveu os cinco.' : ''}`, 'ok'); $('[data-prox]').hidden = fim;
  };
  const reinicia = () => { caixa = { t: 'boot' }; app = null; desenha(); const de = n; setTimeout(() => { if (de !== n || !host.isConnected) return; caixa = null; e.reiniciou = true; if (e.membro && e.canal) e.local = false; desenha(); venceu(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 1400); };
  const abrir = i => { n = i; e = novoPc(i); app = null; caixa = null; saida = [['whoami', comando(e, 'whoami')]]; $('[data-pedido]').innerHTML = `<b>${CASOS_DOMINIO[n].titulo}.</b> ${CASOS_DOMINIO[n].pedido}`; host.querySelectorAll('[data-n]').forEach((b, k) => { b.className = feitas.has(k) ? 'ok' : ''; b.setAttribute('aria-current', k === n); }); $('[data-prox]').hidden = true; desenha(); fala(i === 4 ? 'Abra o Terminal e pergunte ao Windows se o canal com o domínio está bom.' : 'Leia a mensagem de erro inteira. Ela diz em que passo parou.'); };
  let pedido = null;
  const tenta = cred => { const r = ingressar(e, { ...pedido, ...cred }); if (r.pedeSenha) caixa = { t: 'senha' }; else { caixa = { t: 'msg', txt: r.ok ? `${r.msg} Reinicie para concluir.` : r.msg, ok: r.ok }; if (r.ok) fala('Falta reiniciar. O botão está na barra de baixo.', 'dica'); } desenha(true); };
  host.addEventListener('submit', ev => {
    ev.preventDefault(); const f = ev.target, d = Object.fromEntries(new FormData(f));
    if (f.dataset.f === 'rede') { const ip = /^(\d{1,3}\.){3}\d{1,3}$/; if (!ip.test(d.dns.trim()) || (d.dns2.trim() && !ip.test(d.dns2.trim()))) { fala('Escreva um endereço com quatro números, como 192.168.0.10.', 'ruim'); return; } e.dns = d.dns.trim(); e.dns2 = d.dns2.trim(); app = null; desenha(); fala(/^(8\.8|1\.1)/.test(e.dns2) ? 'DNS salvo. Cuidado: com um DNS público de reserva, o login falha de vez em quando.' : 'DNS salvo.', /^(8\.8|1\.1)/.test(e.dns2) ? 'ruim' : ''); }
    else if (f.dataset.f === 'nome') { if (d.m === 'g') { fala(e.edicao === 'Home' ? 'Sem o campo Domínio não há o que fazer aqui. Confira a edição do Windows.' : 'Em grupo de trabalho o PC fica sozinho. O pedido é o domínio.', 'ruim'); return; } if (e.membro && e.canal && e.reiniciou) { fala('Este PC já está no domínio.', 'dica'); return; } pedido = { nome: d.nome, dominio: d.dominio }; tenta({}); }
    else if (f.dataset.f === 'senha') tenta({ usuario: d.u, senha: d.s === 'Suporte@1' ? d.s : '' });
    else if (f.dataset.f === 'cmd') { if (!d.l.trim()) return; if (/^(cls|clear)$/i.test(d.l.trim())) saida = []; else { const era = e.reiniciou; e.reiniciou = true; const r = comando(e, d.l); const voltou = /^(shutdown\s+\/r|restart-computer)/i.test(d.l.trim()); if (e.reiniciou && !era && !voltou) e.reiniciou = false; saida.push([d.l, r]); if (voltou) return reinicia(); if (/-repair/i.test(d.l) && r === 'True') fala('Canal refeito. Reinicie para a Carla entrar.', 'dica'); } desenha(true); }
  });
  host.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || (caixa?.t === 'boot' && !b.dataset.n)) return;
    if (b.dataset.n) abrir(+b.dataset.n); else if ('prox' in b.dataset) abrir(CASOS_DOMINIO.findIndex((_, k) => !feitas.has(k)));
    else if (b.dataset.app) { caixa = null; app = app === b.dataset.app ? null : b.dataset.app; desenha(app === 'cmd'); } else if ('fecha' in b.dataset) { app = null; desenha(); } else if ('cancela' in b.dataset) { caixa = null; desenha(); }
    else if ('pro' in b.dataset) { e.edicao = 'Pro'; desenha(); fala('Agora é Windows 11 Pro. O campo Domínio abriu em Sistema.', 'dica'); } else if ('re' in b.dataset) reinicia();
  });
  abrir(0);
}
