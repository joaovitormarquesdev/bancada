import assert from 'node:assert';
import { novoEstado, executar, sugestoes, promptDe, ROTEIROS } from '../src/terminalCore.js';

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
  const feitas = new Set();
  for (const linha of comandos) {
    const res = executar(rot.tipo, st, linha);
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

testarRoteiro('linux-basico', [
  'pwd',
  'ls -la',
  'cd Documentos',
  'cat relatorio.txt',
  'mkdir lab',
  'touch lab/teste.txt',
  'ip a',
  'ping -c 2 192.168.0.1',
  'sudo apt update',
]);

console.log('OK terminal');
