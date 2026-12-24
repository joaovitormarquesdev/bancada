import assert from 'node:assert';
import { novoEstado, executar, sugestoes, promptDe, salvarNano, listarNcdu, ROTEIROS } from '../src/terminalCore.js';
import { lerCron, proximas, igual, DESAFIOS_CRON } from '../src/cronCore.js';

// ---------- 1. Estado inicial e prompts ----------
const win = novoEstado('cmd');
assert.strictEqual(win.cwd, 'C:\\Users\\Aluno');
assert.strictEqual(win.rede.ip, '192.168.0.27');
assert.strictEqual(win.rede.gateway, '192.168.0.1');
assert.strictEqual(win.hostname, 'bancada-01');
assert.strictEqual(promptDe('cmd', win), 'C:\\Users\\Aluno>');

const lnx = novoEstado('bash');
assert.strictEqual(lnx.cwd, '/home/aluno');
assert.strictEqual(lnx.rede.ip, '192.168.0.27');
assert.strictEqual(promptDe('bash', lnx), 'aluno@bancada:~$');

// ---------- 2. CMD: navegação, arquivos e case-insensitivity ----------
let r = executar('cmd', win, 'DIR');
assert.strictEqual(r.ok, true);
assert.ok(r.saida.includes('Documentos'));
assert.ok(r.saida.includes('Downloads'));
assert.ok(r.saida.includes('Desktop'));

r = executar('cmd', win, 'cd documentos');
assert.strictEqual(r.ok, true);
assert.strictEqual(win.cwd, 'C:\\Users\\Aluno\\Documentos');

r = executar('cmd', win, 'type chamados.txt');
assert.strictEqual(r.ok, true);
assert.ok(r.saida.includes('CHAMADOS ABERTOS'));

r = executar('cmd', win, 'cd');
assert.strictEqual(r.ok, true);
assert.strictEqual(r.saida, 'C:\\Users\\Aluno\\Documentos');

r = executar('cmd', win, 'cd ..');
assert.strictEqual(win.cwd, 'C:\\Users\\Aluno');

r = executar('cmd', win, 'mkdir backup');
assert.strictEqual(r.ok, true);
r = executar('cmd', win, 'echo Primeira linha > backup\\nota.txt');
assert.strictEqual(r.ok, true);
r = executar('cmd', win, 'echo Segunda linha >> backup\\nota.txt');
assert.strictEqual(r.ok, true);
r = executar('cmd', win, 'type backup\\nota.txt');
assert.ok(r.saida.includes('Primeira linha') && r.saida.includes('Segunda linha'));

r = executar('cmd', win, 'copy backup\\nota.txt backup\\copia.txt');
assert.strictEqual(r.ok, true);
r = executar('cmd', win, 'move backup\\copia.txt backup\\movido.txt');
assert.strictEqual(r.ok, true);
r = executar('cmd', win, 'del backup\\movido.txt');
assert.strictEqual(r.ok, true);
r = executar('cmd', win, 'tree');
assert.ok(r.ok && r.saida.includes('backup'));

r = executar('cmd', win, 'cls');
assert.strictEqual(r.limpar, true);

r = executar('cmd', win, 'cd \\');
assert.strictEqual(win.cwd, 'C:\\');
r = executar('cmd', win, 'cd Windows\\System32');
assert.strictEqual(win.cwd, 'C:\\Windows\\System32');

// ---------- 3. CMD: rede e sistema ----------
r = executar('cmd', win, 'ipconfig');
assert.ok(r.ok && r.saida.includes('192.168.0.27') && r.saida.includes('192.168.0.1'));

r = executar('cmd', win, 'IPCONFIG /ALL');
assert.ok(r.ok && r.saida.includes('A4-5E-60-B2-19-04') && r.saida.includes('8.8.8.8'));

r = executar('cmd', win, 'ipconfig /flushdns');
assert.ok(r.ok && r.saida.includes('Cache do DNS'));

r = executar('cmd', win, 'ping -n 2 192.168.0.1');
assert.ok(r.ok && r.saida.includes('Enviados = 2, Recebidos = 2'));

r = executar('cmd', win, 'ping 192.168.0.250');
assert.ok(r.ok && r.saida.includes('Esgotado o tempo limite do pedido.'));

r = executar('cmd', win, 'tracert 8.8.8.8');
assert.ok(r.ok && r.saida.includes('192.168.0.1') && r.saida.includes('8.8.8.8'));

r = executar('cmd', win, 'nslookup google.com');
assert.ok(r.ok && r.saida.includes('142.250.79.46'));

r = executar('cmd', win, 'arp -a');
assert.ok(r.ok && r.saida.includes('192.168.0.1'));

r = executar('cmd', win, 'netstat');
assert.ok(r.ok && r.saida.includes('TCP'));

r = executar('cmd', win, 'getmac');
assert.ok(r.ok && r.saida.includes('A4-5E-60-B2-19-04'));

r = executar('cmd', win, 'hostname');
assert.strictEqual(r.saida, 'bancada-01');

r = executar('cmd', win, 'whoami');
assert.strictEqual(r.saida, 'bancada-01\\aluno');

r = executar('cmd', win, 'systeminfo');
assert.ok(r.ok && r.saida.includes('Windows 11'));

r = executar('cmd', win, 'tasklist');
assert.ok(r.ok && r.saida.includes('notepad.exe'));
r = executar('cmd', win, 'taskkill /im notepad.exe /f');
assert.ok(r.ok && r.saida.includes('ÊXITO'));
r = executar('cmd', win, 'tasklist');
assert.ok(!r.saida.includes('notepad.exe'));

r = executar('cmd', win, 'sfc /scannow');
assert.ok(r.ok && r.saida.includes('100%'));
r = executar('cmd', win, 'chkdsk');
assert.ok(r.ok && r.saida.includes('NTFS'));
r = executar('cmd', win, 'shutdown /r /t 0');
assert.ok(r.ok && r.saida.includes('/r'));
r = executar('cmd', win, 'ver');
assert.ok(r.ok && r.saida.includes('Windows'));
r = executar('cmd', win, 'help');
assert.ok(r.ok && r.saida.includes('IPCONFIG'));

// Erro realista no cmd
r = executar('cmd', win, 'comandoinexistente');
assert.strictEqual(r.ok, false);
assert.strictEqual(
  r.saida,
  "'comandoinexistente' não é reconhecido como um comando interno\nou externo, um programa operável ou um arquivo em lotes.",
);

// ---------- 4. BASH: navegação, arquivos, case-sensitivity e segurança ----------
r = executar('bash', lnx, 'LS');
assert.strictEqual(r.ok, false);
assert.strictEqual(r.saida, 'bash: LS: comando não encontrado');

r = executar('bash', lnx, 'pwd');
assert.strictEqual(r.saida, '/home/aluno');

r = executar('bash', lnx, 'ls');
assert.ok(r.ok && r.saida.includes('Documentos') && !r.saida.includes('.oculto'));

r = executar('bash', lnx, 'ls -la');
assert.ok(r.ok && r.saida.includes('.oculto') && r.saida.includes('.bashrc'));

r = executar('bash', lnx, 'cd Documentos');
assert.strictEqual(lnx.cwd, '/home/aluno/Documentos');
assert.strictEqual(promptDe('bash', lnx), 'aluno@bancada:~/Documentos$');

r = executar('bash', lnx, 'cat relatorio.txt');
assert.ok(r.ok && r.saida.includes('RELATORIO SEMANAL'));

r = executar('bash', lnx, 'grep -i impressora relatorio.txt');
assert.ok(r.ok && r.saida.includes('192.168.0.15'));

r = executar('bash', lnx, 'head -n 2 /var/log/syslog');
assert.strictEqual(r.saida.split('\n').length, 2);

r = executar('bash', lnx, 'tail -n 3 /var/log/syslog');
assert.strictEqual(r.saida.split('\n').length, 3);

r = executar('bash', lnx, 'cd ~');
assert.strictEqual(lnx.cwd, '/home/aluno');

r = executar('bash', lnx, 'mkdir lab');
assert.strictEqual(r.ok, true);
r = executar('bash', lnx, 'touch lab/script.sh');
assert.strictEqual(r.ok, true);
r = executar('bash', lnx, 'echo "echo oi" > lab/script.sh');
assert.strictEqual(r.ok, true);
r = executar('bash', lnx, 'chmod +x lab/script.sh');
assert.strictEqual(r.ok, true);
r = executar('bash', lnx, 'ls -l lab');
assert.ok(r.saida.includes('-rwxr-xr-x') && r.saida.includes('script.sh'));

r = executar('bash', lnx, 'find . -name "*.txt"');
assert.ok(r.ok && r.saida.includes('relatorio.txt') && r.saida.includes('notas.txt'));

// Proteção contra rm -rf /
r = executar('bash', lnx, 'rm -rf /');
assert.strictEqual(r.ok, false);
assert.ok(r.saida.includes('Bloqueado'));
r = executar('bash', lnx, 'sudo rm -rf /');
assert.strictEqual(r.ok, false);
assert.ok(r.saida.includes('Bloqueado'));

r = executar('bash', lnx, 'clear');
assert.strictEqual(r.limpar, true);

// ---------- 5. BASH: sistema, sudo, apt, systemctl e rede ----------
r = executar('bash', lnx, 'uname -a');
assert.ok(r.ok && r.saida.includes('Linux bancada-01'));
r = executar('bash', lnx, 'lsb_release -a');
assert.ok(r.ok && r.saida.includes('Linux Mint'));
r = executar('bash', lnx, 'neofetch');
assert.ok(r.ok && r.saida.includes('ThinkPad T490'));
r = executar('bash', lnx, 'df -h');
assert.ok(r.ok && r.saida.includes('/dev/nvme0n1p2'));
r = executar('bash', lnx, 'free -h');
assert.ok(r.ok && r.saida.includes('15Gi'));
r = executar('bash', lnx, 'ps aux');
assert.ok(r.ok && r.saida.includes('NetworkManager'));
r = executar('bash', lnx, 'top');
assert.ok(r.ok && r.saida.includes('Tasks:'));
r = executar('bash', lnx, 'man ls');
assert.ok(r.ok && r.saida.includes('-a'));
r = executar('bash', lnx, 'history');
assert.ok(r.ok && r.saida.includes('neofetch'));

// apt sem sudo falha; com sudo funciona
r = executar('bash', lnx, 'apt update');
assert.strictEqual(r.ok, false);
r = executar('bash', lnx, 'sudo apt update');
assert.strictEqual(r.ok, true);
assert.strictEqual(lnx.aptAtualizado, true);
r = executar('bash', lnx, 'sudo apt install htop');
assert.strictEqual(r.ok, true);
assert.ok(lnx.pacotes.includes('htop'));

// systemctl + ss
r = executar('bash', lnx, 'sudo systemctl status nginx');
assert.ok(r.ok && r.saida.includes('inactive'));
r = executar('bash', lnx, 'sudo systemctl start nginx');
assert.strictEqual(r.ok, true);
r = executar('bash', lnx, 'ss -tuln');
assert.ok(r.ok && r.saida.includes(':80') && r.saida.includes(':22'));

// Rede no bash
r = executar('bash', lnx, 'ip a');
assert.ok(r.ok && r.saida.includes('192.168.0.27/24') && r.saida.includes('a4:5e:60:b2:19:04'));
r = executar('bash', lnx, 'ip r');
assert.ok(r.ok && r.saida.includes('default via 192.168.0.1'));
r = executar('bash', lnx, 'ping -c 2 192.168.0.1');
assert.ok(r.ok && r.saida.includes('2 packets transmitted, 2 received'));
r = executar('bash', lnx, 'ping -c 2 192.168.0.250');
assert.ok(r.ok && r.saida.includes('100% packet loss'));
r = executar('bash', lnx, 'traceroute 8.8.8.8');
assert.ok(r.ok && r.saida.includes('192.168.0.1'));
r = executar('bash', lnx, 'dig google.com');
assert.ok(r.ok && r.saida.includes('142.250.79.46'));
r = executar('bash', lnx, 'curl -I https://google.com');
assert.ok(r.ok && r.saida.includes('HTTP/2 200'));

// ---------- 6. Autocompletar (sugestoes) ----------
assert.ok(sugestoes('cmd', 'ipc').includes('ipconfig'));
assert.ok(sugestoes('cmd', 'ipconfig /f').includes('ipconfig /flushdns'));
assert.ok(sugestoes('bash', 'neo').includes('neofetch'));
assert.ok(sugestoes('bash', 'sudo ap').includes('sudo apt'));
assert.ok(sugestoes('bash', 'sudo apt up').includes('sudo apt update'));
assert.ok(sugestoes('bash', 'cat Doc', novoEstado('bash')).includes('cat Documentos/'));

// ---------- 7. Roteiros guiados: completar todas as missões ----------
function testarRoteiro(id, comandos) {
  const rot = ROTEIROS[id];
  assert.ok(rot, `roteiro ${id} existe`);
  const st = novoEstado(rot.tipo);
  rot.preparar?.(st);
  const feitas = new Set();
  for (const linha of comandos) {
    let res = executar(rot.tipo, st, linha);
    if (res.nano) { assert.ok(salvarNano(st, res.nano.caminho, 'comprar cabo', false).ok); res = { ...res, gravou: true }; }
    for (const m of rot.missoes) {
      if (m.verificar(res.comando, res.args, st, res)) feitas.add(m.id);
    }
  }
  assert.strictEqual(
    feitas.size,
    rot.missoes.length,
    `roteiro ${id}: concluiu ${feitas.size}/${rot.missoes.length}`,
  );
}

testarRoteiro('cmd-essencial', [
  'ipconfig',
  'ping 192.168.0.1',
  'nslookup google.com',
  'dir',
  'mkdir backup',
  'tasklist',
]);

testarRoteiro('linux-navegar', ['pwd', 'ls -la', 'cd Documentos', 'cd ..', 'cd /var/log', 'cd ~', 'find . -name "notas.txt"']);
testarRoteiro('linux-arquivos', ['mkdir -p projeto/backup', 'touch projeto/lista.txt', 'nano projeto/lista.txt', 'cp projeto/lista.txt projeto/backup/', 'mv projeto/lista.txt projeto/tarefas.txt', 'rm -r projeto/backup']);
testarRoteiro('linux-apt', ['tree', 'sudo apt update', 'apt list --upgradable', 'sudo apt upgrade', 'sudo apt install tree', 'tree', 'sudo apt remove tree']);
testarRoteiro('linux-rede', ['ip a', 'sudo ip link set enp0s31f6 up', 'ping -c 4 192.168.0.1', 'ping -c 4 8.8.8.8', 'resolvectl status', 'sudo resolvectl dns enp0s31f6 8.8.8.8', 'ping -c 4 google.com']);
testarRoteiro('linux-permissoes', ['ls -l', 'chmod +x backup.sh', './backup.sh', 'chmod 600 servidor.pem', 'sudo chown -R www-data:www-data site', 'sudo chmod 644 site/index.html']);

// pipes, permissões e pacotes respondem como no bash de verdade
{
  const e = novoEstado('bash'), sai = c => executar('bash', e, c).saida, nega = c => { const x = executar('bash', e, c); assert.ok(!x.ok && /Permissão negada|não permitida/.test(x.saida), `${c}: ${x.saida}`); };
  assert.strictEqual(sai('grep Failed /var/log/auth.log | cut -d" " -f11 | sort | uniq -c | sort -rn | head -n 1').trim(), '5 203.0.113.45');
  assert.strictEqual(sai("cat /etc/passwd | cut -d: -f1 | sort | tr '\\n' ' '").trim(), 'aluno ana bruno root www-data');
  assert.strictEqual(sai('echo "a | b"'), 'a | b'); assert.ok(!executar('bash', e, 'ls | naoexiste').ok);
  assert.strictEqual(sai("cat /etc/passwd | awk -F: '{print $1}' | grep -v root | wc -l"), '4');
  ['cat /etc/shadow', 'touch /etc/x', 'mkdir /var/x', 'rm /etc/hosts', 'mv /etc/hosts .', 'cp /etc/hosts /etc/h2', 'cd /root', 'echo x > /etc/x', 'sudo echo x > /etc/x', 'chmod -x /etc/hosts', 'chown ana /etc/hosts'].forEach(nega);
  sai('echo "10.0.0.9 nas" | sudo tee -a /etc/hosts'); assert.match(sai('cat /etc/hosts'), /localhost[\s\S]*10\.0\.0\.9 nas/);
  sai('sudo touch meu.txt'); nega('echo oi > meu.txt'); assert.ok(executar('bash', e, 'rm meu.txt').ok, 'apagar depende da pasta');
  sai('mkdir a'); sai('touch a/1.txt a/2.txt'); sai('cp a/*.txt Downloads'); assert.match(sai('ls Downloads'), /1\.txt {2}2\.txt/); sai('chmod 600 a'); nega('cat a/1.txt'); nega('cd a');
  assert.ok(!executar('bash', e, 'cp -r Documentos Documentos/x').ok && !executar('bash', e, 'sudo apt install tree naotem').ok && !executar('bash', e, 'tree').ok);
  assert.ok(!salvarNano(e, '/etc/hosts', 'x', false).ok && salvarNano(e, '/etc/hosts', 'x', true).ok);
  sai('echo "./loop.sh" > loop.sh'); sai('chmod +x loop.sh'); assert.match(sai('./loop.sh'), /sem parar/);
}


testarRoteiro('linux-programas', ['sudo apt install bat ripgrep ncdu tldr', 'batcat /etc/passwd', 'rg "192.168.0.10" /etc', 'tldr tar', 'ncdu ~']);
testarRoteiro('linux-usuarios', ['sudo adduser carla', 'sudo groupadd vendas', 'sudo usermod -aG vendas carla', 'sudo usermod -aG vendas ana', 'sudo mkdir /srv/vendas', 'sudo chgrp vendas /srv/vendas', 'sudo chmod 2770 /srv/vendas', 'sudo -u carla touch /srv/vendas/metas.txt', 'sudo usermod -L -e 1 bruno']);
testarRoteiro('linux-disco', ['df -h', 'sudo du -xh --max-depth=1 / | sort -h', 'sudo find /var -type f -size +1G', 'sudo truncate -s 0 /var/log/loja/debug.log', 'sudo apt clean', 'sudo journalctl --vacuum-size=200M', 'df -h']);

// scripts e agendamento
{
  const passo = (rot, ls) => { const e = novoEstado('bash'), feitas = new Set(); ROTEIROS[rot].preparar(e); for (const l of ls) { const [cmd, txt] = [].concat(l); let r = executar('bash', e, cmd); if (r.nano) { const g = salvarNano(e, r.nano.caminho, txt, r.nano.sudo); r = { ok: g.ok, saida: '', comando: 'nano', args: r.args }; } ROTEIROS[rot].missoes.forEach(m => m.verificar(r.comando, r.args, e, r) && feitas.add(m.id)); } assert.strictEqual(feitas.size, ROTEIROS[rot].missoes.length, rot); return e; };
  const bom = '#!/bin/bash\nDATA=$(date +%F)\nmkdir -p "$HOME/backup"\nif tar -czf "$HOME/backup/site-$DATA.tar.gz" "$HOME/site"; then\n  echo "Backup pronto"\nelse\n  echo "Falhou" >&2\n  exit 1\nfi';
  passo('linux-script', ['chmod +x backup.sh', './backup.sh', ['nano backup.sh', bom], './backup.sh', 'tar -tf backup/site-2026-12-17.tar.gz']);
  const c = passo('linux-cron', ['crontab -l', 'chmod +x scripts/backup.sh', '/home/aluno/scripts/backup.sh', ['crontab -e', '30 2 * * * /home/aluno/scripts/backup.sh >> /home/aluno/backup.log 2>&1'], 'grep CRON /var/log/syslog', 'cat backup.log']);
  assert.match(executar('bash', c, 'cat backup.log').saida, /site-2026-12-18/, 'o cron roda no dia seguinte');
  passo('final-servidor', ['sudo truncate -s 0 /var/log/loja/debug.log', 'sudo systemctl enable --now nginx', 'sudo chmod 644 /srv/site/index.html', 'sudo usermod -L -e 1 bruno', ['sudo crontab -e', '0 4 * * 0 /home/aluno/limpar.sh']]);
  const e = novoEstado('bash'), roda = (txt, ...a) => { salvarNano(e, 't.sh', txt); return executar('bash', e, ['bash t.sh', ...a].join(' ')); };
  assert.match(roda('NOME = ana').saida, /linha 1: NOME: comando não encontrado/); assert.match(roda('if [ -f x ]; then\necho a').saida, /Faltou o fi/);
  assert.strictEqual(roda('for i in 1 2 3; do\n  if [ $i -eq 2 ]; then echo "dois"; else echo "$i"; fi\ndone').saida, '1\ndois\n3');
  assert.strictEqual(roda('echo "$1 e $2, total $#"', 'ana', 'bruno').saida, 'ana e bruno, total 2'); assert.strictEqual(roda('exit 3').codigo, 3); assert.strictEqual(executar('bash', e, 'echo $?').saida, '0'.replace('0', '3'));
  assert.strictEqual(executar('bash', e, "echo 'a b c' | awk '{print $2}'").saida, 'b', 'aspas simples seguram o $');
  for (const d of DESAFIOS_CRON) { assert.ok(igual(d.certo, d.certo) && !igual(d.inicio, d.certo), d.pede); }
  assert.ok(igual('0 4 * * 7', '0 4 * * 0') && igual('0 18 * * mon-fri', '0 18 * * 1-5')); assert.match(lerCron('61 * * * *').erro, /0 a 59/);
  assert.strictEqual(proximas(lerCron('0 0 13 * 5'), new Date(2026, 11, 12), 2).map(x => x.getDate()).join(), '13,18', 'dia do mês ou dia da semana');
}

// contas e disco se comportam como em um servidor de verdade
{
  const e = novoEstado('bash'), roda = c => executar('bash', e, c);
  assert.ok(!roda('adduser zeca').ok, 'sem sudo não cria conta');
  roda('sudo groupadd vendas'); roda('sudo usermod -G vendas ana'); assert.strictEqual(roda('groups ana').saida, 'ana : ana vendas', 'sem o -a, sai dos outros grupos');
  assert.match(roda('getent group vendas').saida, /:ana$/); assert.match(roda('cat /etc/group').saida, /vendas:x:1011:ana/);
  roda('sudo mkdir /srv/v'); roda('sudo chgrp vendas /srv/v'); roda('sudo chmod 2770 /srv/v');
  assert.ok(!roda('sudo -u bruno ls /srv/v').ok && roda('sudo -u ana touch /srv/v/a').ok); assert.match(roda('sudo ls -l /srv/v').saida, /ana +vendas/);
  assert.strictEqual(roda('whoami').saida, 'aluno', 'o sudo -u não vaza para o próximo comando');
  const d = novoEstado('bash'), uso = () => +/(\d+)% \/$/m.exec(executar('bash', d, 'df -h').saida)[1]; ROTEIROS['linux-disco'].preparar(d);
  assert.strictEqual(uso(), 100); assert.match(executar('bash', d, 'echo oi > a.txt').saida, /espaço disponível/);
  executar('bash', d, 'sudo rm /var/log/loja/debug.log'); assert.strictEqual(uso(), 100, 'arquivo apagado e aberto ainda ocupa'); assert.match(executar('bash', d, 'sudo lsof +L1').saida, /deleted/);
  executar('bash', d, 'sudo systemctl restart loja'); assert.ok(uso() < 60);
  assert.ok(listarNcdu(d, ['var'], true)[0].nome === 'log' || listarNcdu(d, ['var'], true).length > 1);
}

console.log('OK terminal');
