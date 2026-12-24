// Simulador de redirecionamento de portas (NAT) num painel de roteador, com três missões.
import { acessoExterno } from './calcRede.js';
import { evento } from './analytics.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const IP_PUBLICO = '203.0.113.25';
const DISPOSITIVOS = [
  { ip: '192.168.0.5', nome: 'Servidor de arquivos', mac: '3C:52:82:1A:07:E4', portas: [445, 3389] },
  { ip: '192.168.0.30', nome: 'Impressora', mac: '00:1B:A9:44:2F:10', portas: [80, 9100] },
  { ip: '192.168.0.50', nome: 'DVR das câmeras', mac: 'A4:14:37:9C:51:B2', portas: [80, 554] },
];
const REGRAS_INICIAIS = [{ nome: 'acesso-servidor', externa: 3389, ip: '192.168.0.5', interna: 3389, protocolo: 'TCP' }];
const RESPOSTAS_CGNAT = [
  ['A regra da filial está errada', false, 'A regra é igual à da matriz, que funciona. O problema está antes do roteador.'],
  ['A operadora usa CGNAT: o IP da WAN não é público', true, 'Isso. 100.72.18.4 está na faixa 100.64.0.0 a 100.127.255.255, reservada para o CGNAT da operadora. Ninguém de fora chega no roteador da filial. Peça um IP público à operadora ou use uma VPN.'],
  ['O DVR da filial está desligado', false, 'Se fosse isso, de dentro da filial o DVR também não abriria, e ele abre. O pacote de fora nem chega no roteador.'],
];

// a página do DVR só responde na porta 80: chegar no aparelho com outra porta interna não conta
export const dvrNoAr = regras => { const r = acessoExterno({ regras, porta: 8080, dispositivos: DISPOSITIVOS }); return r.chega && r.disp.ip === '192.168.0.50' && +r.regra.interna === 80; };

function explicar(r, porta) {
  if (r.motivo === 'sem-regra') return [false, `Nada respondeu. Não existe regra para a porta ${porta}, então o roteador descartou o pacote. Isso é o NAT protegendo a rede: de fora, só entra o que você liberar.`];
  if (r.motivo === 'protocolo') return [false, 'A regra está só em UDP, mas a página do DVR abre por TCP, como todo site. Mude o protocolo para TCP.'];
  if (r.motivo === 'ip-errado') return [false, `A regra manda para ${r.regra.ip}, mas nenhum aparelho usa esse IP. Confira a lista de aparelhos ao lado e faça uma reserva de DHCP para o IP não mudar.`];
  if (r.motivo === 'porta-interna') return [false, `Chegou em ${r.disp.nome}, mas ele não atende na porta ${r.regra.interna}. Ele atende em: ${r.disp.portas.join(', ')}.`];
  const perigo = +r.regra.interna === 3389 ? ' Atenção: isso deixa a Área de Trabalho Remota aberta para a internet inteira. Robôs testam senhas nela o dia todo. Use VPN.' : '';
  return [!perigo, `Abriu! ${IP_PUBLICO}:${porta} levou até ${r.disp.nome} (${r.regra.ip}:${r.regra.interna}).${perigo}`];
}

export function montarNatSim() {
  const host = document.getElementById('sim-nat'); if (!host) return;
  let regras = structuredClone(REGRAS_INICIAIS);
  let teste = null; // [ok, texto]
  let cgnat = null; // índice da resposta escolhida
  const feitas = new Set();

  const missoes = () => [
    ['Câmeras pelo celular', `O dono quer ver o DVR de fora digitando ${IP_PUBLICO}:8080 no celular. O DVR mostra a imagem na porta 80. Crie a regra.`,
      dvrNoAr(regras)],
    ['Feche a porta perigosa', 'Um técnico antigo deixou a Área de Trabalho Remota (porta 3389) do servidor aberta para a internet. Apague essa regra: quem trabalha de fora usa VPN.',
      !regras.some(r => +r.interna === 3389)],
    ['Filial com CGNAT', 'Na filial, a mesma regra do DVR foi criada, mas de fora não abre. O painel de lá mostra WAN 100.72.18.4. Responda abaixo o que está acontecendo.',
      cgnat !== null && RESPOSTAS_CGNAT[cgnat][1]],
  ];

  const desenhar = () => {
    const ms = missoes();
    ms.forEach(([nome, , feita], i) => { if (feita && !feitas.has(i)) { feitas.add(i); evento('Missão', { sim: 'nat', missao: nome }); } });
    const linhas = regras.length ? regras.map((r, i) => `<tr><td>${esc(r.nome)}</td><td>${esc(r.externa)}</td><td>${esc(r.ip)}</td><td>${esc(r.interna)}</td><td>${esc(r.protocolo)}</td>
      <td><button type="button" class="bt claro peq" data-apagar="${i}" aria-label="Apagar a regra ${esc(r.nome)}">Apagar</button></td></tr>`).join('')
      : '<tr><td colspan="6"><small>Nenhuma regra. De fora, nada entra.</small></td></tr>';
    host.innerHTML = `<div class="sv-jan">
      <div class="sv-bar"><b>Roteador · Redirecionamento de portas</b><span>WAN ${IP_PUBLICO} (IP público)</span></div>
      <div class="sv-corpo">
        <div>
          <p class="sv-tit">Regras (Virtual Server)</p>
          <div class="nat-rolar"><table class="sv-tab"><thead><tr><th>Nome</th><th>Porta externa</th><th>IP interno</th><th>Porta interna</th><th>Protocolo</th><th></th></tr></thead><tbody>${linhas}</tbody></table></div>
          <form class="nat-form" data-nova>
            <label>Nome<input name="nome" required maxlength="20" placeholder="DVR-cameras"></label>
            <label>Porta externa<input name="externa" required type="number" min="1" max="65535" placeholder="8080"></label>
            <label>IP interno<input name="ip" required maxlength="15" placeholder="192.168.0.?" inputmode="decimal"></label>
            <label>Porta interna<input name="interna" required type="number" min="1" max="65535" placeholder="80"></label>
            <label>Protocolo<select name="protocolo"><option>TCP</option><option>UDP</option><option>TCP/UDP</option></select></label>
            <button type="submit" class="bt peq">Adicionar regra</button>
          </form>
          <p class="sv-tit">Aparelhos na rede (lista do DHCP)</p>
          <div class="nat-rolar"><table class="sv-tab"><thead><tr><th>Aparelho</th><th>IP</th><th>MAC</th></tr></thead><tbody>
            ${DISPOSITIVOS.map(d => `<tr><td>${d.nome}</td><td>${d.ip}</td><td><small>${d.mac}</small></td></tr>`).join('')}</tbody></table></div>
        </div>
        <div class="sv-teste">
          <p class="sv-tit">Testar de fora (celular no 4G)</p>
          <form class="nat-testar" data-testar><label>Abrir ${IP_PUBLICO}:<input name="porta" type="number" min="1" max="65535" value="8080" aria-label="Porta externa a testar"></label><button type="submit" class="bt claro peq">Testar</button></form>
          ${teste ? `<p class="sv-res ${teste[0] ? 'ok' : 'nao'}" aria-live="polite">${esc(teste[1])}</p>` : ''}
          <p class="sv-tit nat-missoes-tit">Missões · ${ms.filter(m => m[2]).length} de ${ms.length}</p>
          <ol class="nat-missoes">${ms.map(([nome, txt, feita]) => `<li class="${feita ? 'feita' : ''}"><b>${feita ? '✓ ' : ''}${nome}</b><span>${txt}</span></li>`).join('')}</ol>
          <div class="nat-cgnat" role="group" aria-label="Filial com CGNAT: o que está acontecendo?">
            ${RESPOSTAS_CGNAT.map(([txt], i) => `<button type="button" class="bt claro peq" data-cgnat="${i}" aria-pressed="${cgnat === i}">${txt}</button>`).join('')}
            ${cgnat !== null ? `<p class="sv-res ${RESPOSTAS_CGNAT[cgnat][1] ? 'ok' : 'nao'}">${RESPOSTAS_CGNAT[cgnat][2]}</p>` : ''}
          </div>
        </div>
      </div>
      <p class="sv-dica">Dica: o IP interno precisa ser de um aparelho da lista, e a porta interna é a que o aparelho atende. <button type="button" class="bt claro peq" data-recomecar>Recomeçar</button></p>
    </div>`;
  };

  host.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    if (e.target.matches('[data-nova]')) {
      if (regras.some(r => +r.externa === +f.externa)) { teste = [false, `Já existe uma regra na porta externa ${f.externa}. Cada porta de fora só pode apontar para um aparelho.`]; }
      else { regras.push({ nome: f.nome.trim(), externa: +f.externa, ip: f.ip.trim(), interna: +f.interna, protocolo: f.protocolo }); teste = null; }
    } else {
      teste = explicar(acessoExterno({ regras, porta: f.porta, dispositivos: DISPOSITIVOS }), f.porta);
    }
    desenhar();
  });
  host.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.apagar !== undefined) { regras.splice(+b.dataset.apagar, 1); teste = null; }
    else if (b.dataset.cgnat !== undefined) cgnat = +b.dataset.cgnat;
    else if (b.hasAttribute('data-recomecar')) { regras = structuredClone(REGRAS_INICIAIS); teste = null; cgnat = null; }
    else return;
    desenhar();
  });
  desenhar();
}
