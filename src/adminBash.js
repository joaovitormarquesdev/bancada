// Administração do Linux no terminal simulado: contas, grupos, espaço em disco e registros.
const GB = 1024 ** 3, MB = 1024 ** 2;

export const contasIniciais = () => ({
  root: { uid: 0, grupos: ['root'], casa: '/root', shell: '/bin/bash' },
  'www-data': { uid: 33, grupos: ['www-data'], casa: '/var/www', shell: '/usr/sbin/nologin' },
  aluno: { uid: 1000, grupos: ['aluno', 'adm', 'sudo'], casa: '/home/aluno', shell: '/bin/bash', senha: true },
  ana: { uid: 1001, grupos: ['ana', 'equipe'], casa: '/home/ana', shell: '/bin/bash', senha: true },
  bruno: { uid: 1002, grupos: ['bruno', 'equipe'], casa: '/home/bruno', shell: '/bin/bash', senha: true },
});
export const gruposIniciais = () => ({ root: 0, adm: 4, sudo: 27, 'www-data': 33, aluno: 1000, ana: 1001, bruno: 1002, equipe: 1010 });

const membros = (e, g) => Object.entries(e.contas).filter(([, c]) => c.grupos.slice(1).includes(g)).map(([n]) => n).join(',');
const linhaPasswd = ([n, c]) => `${n}:x:${c.uid}:${c.uid}:${c.uid < 1000 ? n : n[0].toUpperCase() + n.slice(1)}:${c.casa}:${c.shell}`;
const linhaGrupo = (e, [g, id]) => `${g}:x:${id}:${membros(e, g)}`;
/** Reescreve /etc/passwd, /etc/group e /etc/shadow com o que mudou. */
export function gravarContas(e, arq) {
  const etc = e.fs.filhos.etc.filhos, poe = (n, t, perms) => { if (etc[n]) etc[n].conteudo = t; else { etc[n] = arq(t, perms); etc[n].dono = etc[n].grupo = 'root'; } };
  poe('passwd', Object.entries(e.contas).map(linhaPasswd).join('\n') + '\n', '-rw-r--r--');
  poe('group', Object.entries(e.grupos).map(g => linhaGrupo(e, g)).join('\n') + '\n', '-rw-r--r--');
  poe('shadow', Object.entries(e.contas).map(([n, c]) => `${n}:${c.trava ? '!' : ''}${c.senha ? '$y$j9T$exemplo$hashDaSenhaFicaAqui' : '!'}:20439:0:99999:7::${c.vence ?? ''}:`).join('\n') + '\n', '-rw-r-----');
}

const COM_VALOR = { useradd: 'sGcdug', usermod: 'Gsecdg', chage: 'EMmW', groupadd: 'g' };
export const CMDS_CONTA = new Set(['adduser', 'useradd', 'usermod', 'userdel', 'deluser', 'addgroup', 'groupadd', 'groupdel', 'delgroup', 'gpasswd', 'passwd', 'chage', 'getent']);

export function contas(e, cmd, args, sudo, { arq, dir }) {
  const nao = s => ({ ok: false, saida: s }), sim = (s = '') => { gravarContas(e, arq); return { ok: true, saida: s }; };
  if (cmd === 'getent') {
    const [base, nome] = args, fonte = { passwd: Object.entries(e.contas).map(c => [c[0], linhaPasswd(c)]), group: Object.entries(e.grupos).map(g => [g[0], linhaGrupo(e, g)]) }[base];
    if (!fonte) return nao('Uso: getent passwd [usuário]  |  getent group [grupo]');
    const l = fonte.filter(([n]) => !nome || n === nome).map(x => x[1]);
    return { ok: l.length > 0, saida: l.join('\n') };
  }
  // separa opções, valores e nomes
  const op = {}, nomes = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (!/^-./.test(a)) { nomes.push(a); continue; }
    if (a.startsWith('--')) { op[a.slice(2)] = true; continue; }
    for (const l of a.slice(1)) op[l] = (COM_VALOR[cmd] || '').includes(l) ? args[++i] ?? '' : true;
  }
  if (cmd === 'passwd' && !nomes.length && !sudo) return { ok: true, saida: 'Mudando a senha de aluno.\nSenha atual:\nNova senha:\npasswd: senha atualizada com sucesso\n(No laboratório, a senha não é pedida.)' };
  if (!sudo) return nao(`${cmd}: Permissão negada. Contas são do sistema: use sudo.`);
  const [nome, extra] = nomes, valido = n => /^[a-z_][a-z0-9_-]*$/.test(n || '');
  const novoId = base => { let n = base; const usados = new Set([...Object.values(e.grupos), ...Object.values(e.contas).map(c => c.uid)]); while (usados.has(n)) n++; return n; };
  const semGrupo = lista => lista.find(g => !(g in e.grupos));
  const conta = e.contas[nome];

  if ((cmd === 'adduser' || cmd === 'useradd') && !(cmd === 'adduser' && extra)) {
    if (!nome) return nao(`Uso: sudo ${cmd} <usuário>`);
    if (!valido(nome)) return nao(`${cmd}: nome inválido '${nome}': use letras minúsculas, números, - e _`);
    if (conta) return nao(`${cmd}: o usuário '${nome}' já existe`);
    const mais = typeof op.G === 'string' ? op.G.split(',') : [], falta = semGrupo(mais);
    if (falta) return nao(`${cmd}: grupo '${falta}' não existe`);
    if (nome in e.grupos) return nao(`${cmd}: o grupo '${nome}' já existe`);
    const uid = novoId(1003), facil = cmd === 'adduser';
    e.grupos[nome] = uid; e.contas[nome] = { uid, grupos: [nome, ...mais], casa: `/home/${nome}`, shell: facil ? '/bin/bash' : op.s || '/bin/sh', senha: facil };
    if (facil || op.m) { const c = dir({}, 'drwxr-x---'); c.dono = c.grupo = nome; e.fs.filhos.home.filhos[nome] = c; }
    return sim(facil ? `Adicionando usuário '${nome}' ...\nAdicionando novo grupo '${nome}' (${uid}) ...\nCriando diretório pessoal '/home/${nome}' ...\nNova senha:\nRedigite a nova senha:\npasswd: senha atualizada com sucesso\n(No laboratório, a senha é preenchida sozinha.)` : '');
  }
  if (cmd === 'addgroup' || cmd === 'groupadd') {
    if (!valido(nome)) return nao(`Uso: sudo ${cmd} <grupo>`);
    if (nome in e.grupos) return nao(`${cmd}: o grupo '${nome}' já existe`);
    const id = novoId(1011); e.grupos[nome] = id;
    return sim(cmd === 'addgroup' ? `Adicionando grupo '${nome}' (GID ${id}) ...\nConcluído.` : '');
  }
  if (cmd === 'groupdel' || cmd === 'delgroup') {
    if (!(nome in e.grupos)) return nao(`${cmd}: grupo '${nome}' não existe`);
    if (Object.values(e.contas).some(c => c.grupos[0] === nome)) return nao(`${cmd}: não é possível remover o grupo primário do usuário '${nome}'`);
    delete e.grupos[nome]; for (const c of Object.values(e.contas)) c.grupos = c.grupos.filter(g => g !== nome);
    return sim();
  }
  if (cmd === 'gpasswd') {
    const [quem, g] = nomes, c = e.contas[quem];
    if (!(op.d || op.a) || !c || !(g in e.grupos)) return nao('Uso: sudo gpasswd -a <usuário> <grupo>  |  sudo gpasswd -d <usuário> <grupo>');
    c.grupos = op.d ? c.grupos.filter((x, i) => !i || x !== g) : [...new Set([...c.grupos, g])];
    return sim(`${op.d ? 'Removendo' : 'Adicionando'} usuário ${quem} ${op.d ? 'do' : 'ao'} grupo ${g}`);
  }
  if (!conta) return nao(nome ? `${cmd}: usuário '${nome}' não existe` : `Uso: sudo ${cmd} [opções] <usuário>`);
  if (extra && (cmd === 'adduser' || cmd === 'deluser')) {
    if (!(extra in e.grupos)) return nao(`${cmd}: o grupo '${extra}' não existe`);
    conta.grupos = cmd === 'adduser' ? [...new Set([...conta.grupos, extra])] : conta.grupos.filter((g, i) => !i || g !== extra);
    return sim(`${cmd === 'adduser' ? 'Adicionando' : 'Removendo'} o usuário '${nome}' ${cmd === 'adduser' ? 'ao' : 'do'} grupo '${extra}' ...\nConcluído.`);
  }
  if (cmd === 'usermod') {
    if (op.a && typeof op.G !== 'string') return nao('usermod: a opção -a só funciona junto com -G');
    if (typeof op.G === 'string') {
      const g = op.G.split(',').filter(Boolean), falta = semGrupo(g);
      if (falta) return nao(`usermod: grupo '${falta}' não existe`);
      // sem o -a, a lista nova substitui a antiga: é o tropeço clássico
      conta.grupos = [...new Set([conta.grupos[0], ...(op.a ? conta.grupos.slice(1) : []), ...g])];
    }
    if (op.L) conta.trava = true; if (op.U) conta.trava = false;
    if (typeof op.s === 'string') conta.shell = op.s; if (typeof op.e === 'string') conta.vence = op.e;
    return Object.keys(op).length ? sim() : nao('Uso: sudo usermod -aG <grupo> <usuário>');
  }
  if (cmd === 'chage') {
    if (op.l) return { ok: true, saida: `Última mudança de senha         : dez 17, 2026\nConta expira                    : ${conta.vence === undefined || conta.vence === '' ? 'nunca' : 'expirada'}` };
    if (typeof op.E !== 'string') return nao('Uso: sudo chage -l <usuário>  |  sudo chage -E 0 <usuário>');
    if (op.E === '-1') delete conta.vence; else conta.vence = op.E;
    return sim();
  }
  if (cmd === 'passwd') {
    if (op.S) return { ok: true, saida: `${nome} ${conta.trava ? 'L' : conta.senha ? 'P' : 'NP'} 2026-12-17 0 99999 7 -1` };
    if (op.l || op.u) { conta.trava = Boolean(op.l); return sim('passwd: informação de validade da senha alterada.'); }
    conta.senha = true;
    return sim(`Nova senha:\nRedigite a nova senha:\npasswd: senha atualizada com sucesso\n(No laboratório, a senha é preenchida sozinha.)`);
  }
  // userdel e deluser
  if (nome === 'aluno' || nome === 'root') return nao(`${cmd}: o usuário ${nome} está em uso agora`);
  delete e.contas[nome]; delete e.grupos[nome];
  if (op.r || op['remove-home']) delete e.fs.filhos.home.filhos[nome];
  return sim(cmd === 'deluser' ? `Removendo usuário '${nome}' ...\nConcluído.` : '');
}

// ---------- espaço em disco ----------
export const tamanhoDe = no => (no.tipo === 'arq' ? no.tam ?? Math.max(4096, no.conteudo.length) : Object.values(no.filhos).reduce((n, f) => n + tamanhoDe(f), 4096));
/** Tamanho no jeito do du -h e do df -h: 17G, 3,9G, 4,0K. */
export function humano(b) {
  let v = b, i = 0; while (v >= 1024 && i < 4) { v /= 1024; i++; }
  return i ? `${v < 9.95 ? v.toFixed(1).replace('.', ',') : Math.ceil(v - 0.05)}${'BKMGT'[i]}` : `${b}`;
}
const uso = e => { const d = e.disco, usado = d.base + tamanhoDe(e.fs) + d.presos, livre = Math.max(0, d.total * 0.95 - usado); return { usado, livre, pct: Math.min(100, Math.ceil((usado / (usado + livre)) * 100)) }; };
export const discoCheio = e => Boolean(e.disco) && uso(e).livre < 4096;
export const usoDoDisco = e => (e.disco ? uso(e).pct : 19);

export function df(e, args) {
  if (args.some(a => /^-\w*i/.test(a))) return 'Sist. Arq.      Inodes  IUsado  ILivre IUso% Montado em\n/dev/nvme0n1p2  2,5M    318K    2,2M   13% /\ntmpfs           2,0M    1,1K    2,0M    1% /run';
  if (!e.disco) return 'Sist. Arq.      Tam. Usado Disp. Uso% Montado em\n/dev/nvme0n1p2  238G   42G  184G  19% /\ntmpfs           7,8G  1,6M  7,8G   1% /run\n/dev/nvme0n1p1  511M   12M  500M   3% /boot/efi';
  const u = uso(e);
  return `Sist. Arq.      Tam. Usado Disp. Uso% Montado em\n/dev/sda1       ${humano(e.disco.total).padStart(4)} ${humano(u.usado).padStart(5)} ${(u.livre < 4096 ? '0' : humano(u.livre)).padStart(5)} ${`${u.pct}%`.padStart(4)} /\ntmpfs           2,0G  1,1M  2,0G   1% /run\n/dev/sdb1       200G   61G  129G  33% /backup`;
}

/** Percorre a pasta de baixo para cima, como o du. */
export function du(no, caminho, { resumo, max, tudo, h, pode }) {
  const linhas = [], junta = (a, b) => (a === '/' ? '/' + b : `${a}/${b}`), t = n => (h ? humano(tamanhoDe(n)) : String(Math.ceil(tamanhoDe(n) / 1024)));
  (function desce(n, c, nivel) {
    if (n.tipo === 'dir' && !pode(n)) { linhas.push(`du: não foi possível ler o diretório '${c}': Permissão negada`); return; }
    if (n.tipo === 'dir' && !resumo) for (const [k, f] of Object.entries(n.filhos)) if (f.tipo === 'dir' || tudo) desce(f, junta(c, k), nivel + 1);
    if (nivel <= max && (n.tipo === 'dir' || tudo || !nivel)) linhas.push(`${t(n)}\t${c}`);
  })(no, caminho, 0);
  return linhas;
}

/** Servidor da loja com o disco cheio: log de depuração, diário, cache do apt e um backup esquecido. */
export function encherDisco(e, { arq, dir }) {
  const grande = (g, dono = 'root', texto = '') => { const a = arq(texto, '-rw-r--r--'); a.tam = Math.round(g * GB); a.dono = a.grupo = dono; return a; };
  const doRoot = d => { d.dono = d.grupo = 'root'; return d; };
  const v = e.fs.filhos.var.filhos, log = v.log.filhos;
  const linha = 'Dec 17 09:34:5';
  const debug = grande(17, 'www-data', Array.from({ length: 10 }, (_, i) => `${linha}${i} DEBUG carrinho: item conferido, resposta em ${3 + i} ms`).join('\n') + '\n');
  debug.preso = 'loja';
  log.loja = doRoot(dir({ 'debug.log': debug, 'erro.log': grande(0.004, 'www-data', 'Dec 17 09:33:58 ERRO banco: não foi possível gravar pedido 8812: No space left on device\n') }));
  log.journal = doRoot(dir({ 'system.journal': grande(3.9) }));
  v.cache = doRoot(dir({ apt: doRoot(dir({ archives: doRoot(dir({ 'linux-firmware_20240318.deb': grande(0.7), 'linux-modules_6.8.0-49.deb': grande(0.5) })) })) }));
  e.fs.filhos.usr = doRoot(dir({ lib: doRoot(dir({ 'x86_64-linux-gnu': grande(5.2) })), share: doRoot(dir({ 'doc.tar': grande(1.9) })) }));
  e.fs.filhos.home.filhos.aluno.filhos.Downloads.filhos['backup-antigo.tar.gz'] = grande(5.8, 'aluno');
  e.servicos.loja = { ativo: true, desc: 'Aplicação da loja', pid: 2210 };
  e.disco = { total: 37.6 * GB, base: 0.9 * GB, presos: 0 };
}
/** Apagar um arquivo que um serviço ainda usa não devolve o espaço. */
export function soltarOuPrender(e, no) {
  if (!e.disco) return;
  if (no.tipo === 'dir') { Object.values(no.filhos).forEach(f => soltarOuPrender(e, f)); return; }
  if (no.preso && e.servicos[no.preso]?.ativo) { e.disco.presos += tamanhoDe(no); e.disco.preso = no.preso; }
}
export function journal(e, args, sudo) {
  const no = e.fs.filhos.var.filhos.log.filhos.journal?.filhos['system.journal'], tam = no ? tamanhoDe(no) : 48 * MB;
  if (args.includes('--disk-usage')) return { ok: true, saida: `Archived and active journals take up ${humano(tam).replace(',', '.')} in the file system.` };
  const corte = args.find(a => a.startsWith('--vacuum-'));
  if (corte) {
    if (!sudo) return { ok: false, saida: 'Falha ao apagar os registros: Permissão negada. Use sudo.' };
    const m = /^--vacuum-size=(\d+)([MG])$/.exec(corte), alvo = m ? m[1] * (m[2] === 'G' ? GB : MB) : /^--vacuum-time=\w+$/.test(corte) ? 300 * MB : 0;
    if (!alvo) return { ok: false, saida: 'Uso: sudo journalctl --vacuum-size=200M  |  sudo journalctl --vacuum-time=7d' };
    if (no && tam > alvo) no.tam = alvo;
    return { ok: true, saida: `Vacuuming done, freed ${humano(Math.max(0, tam - alvo)).replace(',', '.')} of archived journals from /var/log/journal.` };
  }
  let l = e.fs.filhos.var.filhos.log.filhos.syslog.conteudo.trim().split('\n');
  const u = args[args.indexOf('-u') + 1], n = args[args.indexOf('-n') + 1];
  if (args.includes('-u')) { const s = u?.replace(/\.service$/, ''); if (!s) return { ok: false, saida: 'Uso: journalctl -u <serviço>' }; l = l.filter(x => x.includes(` ${s === 'ssh' ? 'sshd' : s}[`)); }
  if (args.includes('-n')) l = l.slice(-(+n || 10));
  return { ok: true, saida: l.join('\n') || '-- No entries --' };
}
export const TLDR = {
  tar: 'tar\nJunta vários arquivos em um só.\n\n- Criar um pacote compactado:\n    tar -czvf pacote.tar.gz pasta\n\n- Abrir na pasta atual:\n    tar -xzvf pacote.tar.gz\n\n- Ver o que tem dentro, sem abrir:\n    tar -tvf pacote.tar.gz',
  chmod: 'chmod\nMuda as permissões de um arquivo.\n\n- Deixar o dono executar:\n    chmod u+x script.sh\n\n- Só o dono lê e grava:\n    chmod 600 chave.pem\n\n- Vale para a pasta inteira:\n    chmod -R g+w pasta',
  find: 'find\nProcura arquivos.\n\n- Pelo nome:\n    find . -name "*.log"\n\n- Maiores que 500 MB:\n    find / -type f -size +500M\n\n- Mudados na última hora:\n    find . -mmin -60',
  du: 'du\nMostra o tamanho de pastas.\n\n- Total de uma pasta:\n    du -sh pasta\n\n- Tamanho de cada subpasta:\n    du -h --max-depth=1 pasta | sort -h',
};
