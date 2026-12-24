// Regras do simulador "colocar o PC no domínio": o que o Windows confere, e com que mensagem ele recusa.
export const DOMINIO = 'empresa.local', DC = '192.168.0.10';
const base = { edicao: 'Pro', nome: 'FIN-PC08', ip: '192.168.0.57', dns: DC, dns2: '', minutos: 0, membro: false, canal: true, admin: 'suporte', ocupados: ['FIN-PC01', 'FIN-PC07', 'REC-PC02'] };
export const CASOS_DOMINIO = [
  { titulo: 'Notebook do Financeiro', pedido: 'Coloque este PC no domínio empresa.local.', e: { dns: '8.8.8.8' }, porque: 'Só o DNS do domínio sabe onde fica o controlador. O 8.8.8.8 nunca ouviu falar de empresa.local.' },
  { titulo: 'PC comprado na loja', pedido: 'O gerente comprou por conta própria. Coloque no domínio.', e: { edicao: 'Home', nome: 'DESKTOP-8K2JQ1' }, porque: 'O Windows Home não entra em domínio. É preciso uma licença Pro, e isso se confere antes de comprar.' },
  { titulo: 'PC que ficou guardado', pedido: 'Estava um ano no armário. O DNS está certo, mas o domínio recusa.', e: { minutos: -14 }, porque: 'O Kerberos aceita até 5 minutos de diferença. Se o relógio atrasar de novo, troque a bateria da placa-mãe.' },
  { titulo: 'PC formatado', pedido: 'Este PC foi trocado por outro, e alguém reaproveitou o nome.', e: { nome: 'FIN-PC07' }, porque: 'Já existe uma conta com esse nome, criada por outra pessoa. Dê o próximo número livre, ou peça para apagar a conta antiga se a máquina não existe mais.' },
  { titulo: 'Quinta-feira, 8h', pedido: 'A Carla não entra: "A relação de confiança entre esta estação de trabalho e o domínio primário falhou".', e: { membro: true, canal: false, nome: 'FIN-PC04', local: true }, porque: 'O PC também tem senha no domínio, e ela saiu de sincronia. O reparo resolve sem tirar a máquina do domínio.' },
];
export const novoPc = i => ({ ...structuredClone(base), ...CASOS_DOMINIO[i].e, reiniciou: true });
const achaDc = e => [e.dns, e.dns2].filter(Boolean)[0] === DC;
/** Confere na ordem em que o Windows confere. Devolve { ok, msg }. */
export function ingressar(e, { nome, dominio, usuario, senha }) {
  const n = nome.trim().toUpperCase(), d = dominio.trim().toLowerCase();
  if (e.edicao === 'Home') return { ok: false, msg: 'Esta edição do Windows não dá suporte ao ingresso em um domínio.' };
  if (!/^(?!\d+$)[A-Z0-9-]{1,15}$/.test(n)) return { ok: false, msg: 'O nome do computador aceita até 15 letras, números e hífen.' };
  if (d !== DOMINIO && d !== 'empresa') return { ok: false, msg: `O domínio "${dominio}" não existe ou não pôde ser contatado.` };
  if (!achaDc(e)) return { ok: false, msg: `Não foi possível contatar um Controlador de Domínio do Active Directory (AD DC) para o domínio "${dominio}". A consulta DNS por _ldap._tcp.dc._msdcs.${DOMINIO} falhou. O servidor DNS usado foi ${e.dns}.` };
  if (!usuario) return { ok: true, pedeSenha: true };
  if (Math.abs(e.minutos) > 5) return { ok: false, msg: 'Existe uma diferença de hora e/ou data entre o cliente e o servidor.' };
  if (!/^(empresa\\)?(suporte|joao\.ti)$/i.test(usuario.trim()) || !senha) return { ok: false, msg: 'O nome de usuário ou a senha está incorreta.' };
  if (e.ocupados.includes(n)) return { ok: false, msg: `Já existe uma conta com o mesmo nome no Active Directory. A reutilização da conta foi bloqueada pela política de segurança. (${n})` };
  e.nome = n; e.membro = true; e.canal = true; e.reiniciou = false; e.local = false;
  return { ok: true, msg: `Bem-vindo ao domínio ${DOMINIO}.` };
}
export const pronto = e => e.membro && e.canal && e.reiniciou;
const hora = m => { const t = 9 * 60 + 41 + m; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
export { hora };
export function comando(e, linha) {
  const l = linha.trim(), c = l.toLowerCase();
  if (!l) return '';
  if (/^ipconfig(\s+\/all)?$/.test(c)) return `Nome do host . . . . . . . : ${e.nome}\nSufixo DNS primário . . . . : ${e.membro ? DOMINIO : ''}\n\nAdaptador Ethernet:\n   Endereço IPv4. . . . . . : ${e.ip}\n   Máscara de Sub-rede. . . : 255.255.255.0\n   Gateway Padrão . . . . . : 192.168.0.1\n   Servidores DNS . . . . . : ${e.dns}${e.dns2 ? `\n                              ${e.dns2}` : ''}`;
  if (/^nslookup\b/.test(c)) {
    const n = l.split(/\s+/).pop(), interno = new RegExp(DOMINIO.replace('.', '\\.') + '\\.?$', 'i').test(n);
    if (c === 'nslookup') return 'Use: nslookup empresa.local';
    if (interno && !achaDc(e)) return `Servidor:  ${e.dns === '8.8.8.8' ? 'dns.google' : 'UnKnown'}\nAddress:  ${e.dns}\n\n*** ${e.dns === '8.8.8.8' ? 'dns.google' : 'UnKnown'} não encontrou ${n}: Non-existent domain`;
    if (interno && /_ldap/i.test(n)) return `Servidor:  dc-01.${DOMINIO}\nAddress:  ${DC}\n\n${n}  SRV service location:\n          priority = 0, weight = 100, port = 389\n          svr hostname = dc-01.${DOMINIO}`;
    return `Servidor:  ${achaDc(e) ? `dc-01.${DOMINIO}` : 'dns.google'}\nAddress:  ${e.dns}\n\nNome:    ${n}\nAddress:  ${interno ? DC : '142.250.79.142'}`;
  }
  if (/^ping\b/.test(c)) { const n = l.split(/\s+/).filter(x => !x.startsWith('-')).pop(), nome = /[a-z]/i.test(n); if (nome && /empresa\.local|^dc-01$/i.test(n) && !achaDc(e)) return `A solicitação ping não pôde encontrar o host ${n}. Verifique o nome e tente novamente.`; return `Resposta de ${nome ? DC : n}: bytes=32 tempo<1ms TTL=128\nResposta de ${nome ? DC : n}: bytes=32 tempo<1ms TTL=128`; }
  if (c === 'hostname') return e.nome;
  if (c === 'winver' || c === 'ver') return `Windows 11 ${e.edicao}, versão 25H2`;
  if (c === 'date' || c === 'time' || c === 'time /t') return hora(e.minutos);
  if (/^w32tm\b/.test(c)) { if (/\/resync/.test(c)) { e.minutos = 0; return 'Enviando comando de ressincronização para o computador local...\nO comando foi concluído com êxito.'; } return `Diferença para dc-01: ${e.minutos * 60 ? `${e.minutos * -60}s` : '+00.0021s'}`; }
  if (/^test-computersecurechannel/.test(c)) { if (/-repair/.test(c)) { if (!achaDc(e) || !e.membro) return 'Test-ComputerSecureChannel: O computador não está em um domínio.'; e.canal = true; e.reiniciou = false; return 'True'; } return e.membro && e.canal ? 'True' : 'False'; }
  if (/^(shutdown\s+\/r|restart-computer)/.test(c)) { e.reiniciou = true; return 'Reiniciando...'; }
  if (/^whoami$/.test(c)) return e.membro && e.canal && !e.local ? 'empresa\\suporte' : `${e.nome.toLowerCase()}\\administrador`;
  if (/^slmgr/.test(c)) return 'Para trocar a edição, use Configurações, Sistema, Ativação.';
  if (c === 'help') return 'Aqui funcionam: ipconfig /all, nslookup, ping, hostname, winver, time, w32tm /resync,\nTest-ComputerSecureChannel e restart-computer';
  return `'${l.split(/\s+/)[0]}' não é reconhecido como um comando aqui. Digite help.`;
}
