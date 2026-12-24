// Motor do simulador de GPO: que políticas chegam em um PC e em uma pessoa, quem vence e por que as outras ficam de fora.
export const POLITICAS = [
  { id: 'tela', lado: 'pc', caminho: 'Configurações de Segurança > Opções de Segurança', nome: 'Logon interativo: limite de inatividade do computador', ops: ['5 minutos', '10 minutos', '30 minutos'] },
  { id: 'usb', lado: 'pc', caminho: 'Modelos Administrativos > Sistema > Acesso de Armazenamento Removível', nome: 'Negar acesso a discos removíveis', ops: ['Habilitado'] },
  { id: 'atualiza', lado: 'pc', caminho: 'Modelos Administrativos > Windows Update', nome: 'Configurar Atualizações Automáticas', ops: ['Todo dia às 12h', 'Só avisar'] },
  { id: 'fundo', lado: 'user', caminho: 'Modelos Administrativos > Área de Trabalho', nome: 'Papel de parede da área de trabalho', ops: ['campanha.jpg', 'padrao.jpg'] },
  { id: 'unidade', lado: 'user', caminho: 'Preferências > Mapeamentos de Unidade', nome: 'Mapear a unidade F:', ops: ['\\\\SRV-ARQ01\\Financeiro', '\\\\SRV-ARQ01\\Operacao'] },
  { id: 'painel', lado: 'user', caminho: 'Modelos Administrativos > Painel de Controle', nome: 'Proibir acesso ao Painel de Controle', ops: ['Habilitado'] },
];
export const OUS = [
  { id: 'dominio', nome: 'empresa.local', pai: null }, { id: 'fin', nome: 'Financeiro', pai: 'dominio' }, { id: 'fin-pc', nome: 'Computadores', pai: 'fin' }, { id: 'fin-us', nome: 'Usuários', pai: 'fin' },
  { id: 'op', nome: 'Operação', pai: 'dominio' }, { id: 'computers', nome: 'Computers', pai: 'dominio', pasta: true },
];
export const caminhoOu = id => { const o = []; for (let u = OUS.find(x => x.id === id); u; u = OUS.find(x => x.id === u.pai)) o.unshift(u); return o; };
export const nomeOu = id => caminhoOu(id).slice(1).map(u => u.nome).join('\\') || 'empresa.local';
const gpo = (nome, conf = {}, links = [], filtro = 'Usuários autenticados') => ({ nome, conf, links: links.map(l => (typeof l === 'string' ? { ou: l, imposto: false } : l)), filtro });
const ini = (gpos, mais = {}) => ({ gpos, pcs: { 'FIN-PC07': 'fin-pc', 'REC-PC02': 'op' }, pessoas: { 'carla.mendes': 'fin-us', 'ana.paula': 'op' }, alvo: ['FIN-PC07', 'carla.mendes'], ...mais });
export const FILTROS = ['Usuários autenticados', 'GRP_Financeiro (só pessoas)', 'Computadores do domínio'];
export const MISSOES_GPO = [
  { titulo: 'Tela aberta no almoço', pedido: 'Os PCs do Financeiro devem travar sozinhos com 10 minutos parados.', ini: ini([gpo('Bloqueio de tela')]), quer: v => v.tela?.valor === '10 minutos', limite: e => e.gpos.every(g => !g.links.some(l => l.ou === 'dominio')), dica: ['Abra a GPO Bloqueio de tela e escolha 10 minutos.', 'A regra é de computador. Vincule onde os computadores do Financeiro moram.', 'Vinculada. Agora o PC precisa buscar: rode gpupdate.'], porque: 'Regra de computador vai na OU dos computadores.' },
  { titulo: 'A unidade F: sumiu', pedido: 'A Carla não recebe a unidade F: do Financeiro. A GPO existe e está vinculada.', ini: ini([gpo('Unidade F Financeiro', { unidade: '\\\\SRV-ARQ01\\Financeiro' }, ['fin-pc'])]), quer: v => v.unidade?.valor === '\\\\SRV-ARQ01\\Financeiro', dica: ['Rode gpresult e veja a parte do usuário. A GPO nem aparece.', 'Mapear unidade é regra de usuário. A Carla está na OU Usuários, e a GPO está na dos computadores.', 'Unidade de rede só aparece no logon. Saia e entre de novo.'], porque: 'Regra de usuário segue a pessoa, então vai na OU em que a pessoa está.' },
  { titulo: 'Pendrive ainda abre', pedido: 'O FIN-PC09 é novo e aceita pendrive. Os outros do Financeiro já bloqueiam.', ini: ini([gpo('Bloqueio de USB', { usb: 'Habilitado' }, ['fin-pc'])], { pcs: { 'FIN-PC07': 'fin-pc', 'FIN-PC09': 'computers' }, alvo: ['FIN-PC09', 'carla.mendes'] }), quer: v => v.usb?.valor === 'Habilitado', limite: e => e.gpos.every(g => !g.links.some(l => l.ou === 'dominio')), dica: ['Olhe na árvore onde está o FIN-PC09.', 'PC novo cai em Computers, que é uma pasta comum e não aceita GPO. Mova para a OU certa.', 'Já está na OU. Rode gpupdate no PC.'], porque: 'Todo PC que entra no domínio nasce em Computers. Mover para a OU faz parte do serviço.' },
  { titulo: 'Papel de parede errado', pedido: 'A diretoria quer campanha.jpg em toda a empresa. O Financeiro continua com o antigo, e a GPO deles não pode ser alterada.', ini: ini([gpo('Campanha da empresa', { fundo: 'campanha.jpg' }, ['dominio']), gpo('Padrão do Financeiro', { fundo: 'padrao.jpg', painel: 'Habilitado' }, ['fin-us'])]), quer: v => v.fundo?.valor === 'campanha.jpg' && v.painel, limite: e => e.gpos[1].conf.fundo === 'padrao.jpg' && e.gpos[1].links.some(l => l.ou === 'fin-us'), dica: ['As duas chegam. Quem aplica por último vence, e a OU vem depois do domínio.', 'Para a regra de cima vencer sem mexer na de baixo, marque o vínculo como Imposto.', 'Imposto marcado. Papel de parede entra no logon: saia e entre.'], porque: 'Imposto inverte a ordem: a regra de cima passa a vencer. Use pouco, porque confunde quem vem depois.' },
  { titulo: 'Negada pelo filtro', pedido: 'O bloqueio de tela está na OU certa, com o valor certo, e mesmo assim não chega no FIN-PC07.', ini: ini([gpo('Bloqueio de tela', { tela: '10 minutos' }, ['fin-pc'], 'GRP_Financeiro (só pessoas)')]), quer: v => v.tela?.valor === '10 minutos', dica: ['Rode gpresult. A GPO aparece como negada, com o motivo.', 'Quem aplica regra de computador é a conta do computador. O filtro só deixa passar pessoas.', 'Filtro certo. Rode gpupdate no PC.'], porque: 'O filtro diz quem pode ler e aplicar a GPO. Em regra de computador, o PC precisa estar nele.' },
];
const passa = (filtro, lado) => filtro === 'Usuários autenticados' || (lado === 'pc' ? filtro === 'Computadores do domínio' : filtro.startsWith('GRP_'));
/** Resultado de um lado (pc ou user): { aplicadas, negadas: [[nome, motivo]], vale: { id: { valor, gpo } } } */
export function aplicar(e, pc, pessoa) {
  const sai = { vale: {}, pc: { aplicadas: [], negadas: [] }, user: { aplicadas: [], negadas: [] } };
  for (const [lado, onde] of [['pc', e.pcs[pc]], ['user', e.pessoas[pessoa]]]) {
    const trilha = caminhoOu(onde).filter(u => !u.pasta).map(u => u.id), fila = [], fim = [];
    for (const ou of trilha) for (const g of e.gpos) { const l = g.links.find(x => x.ou === ou); if (l) (l.imposto ? fim : fila).push(g); }
    for (const g of [...fila, ...fim.reverse()]) {
      const tem = POLITICAS.filter(p => p.lado === lado && g.conf[p.id]);
      if (!passa(g.filtro, lado)) { sai[lado].negadas.push([g.nome, 'Negado (Segurança)']); continue; }
      if (!tem.length) { sai[lado].negadas.push([g.nome, 'Não aplicado (Vazio)']); continue; }
      sai[lado].aplicadas.push(g.nome); for (const p of tem) sai.vale[p.id] = { valor: g.conf[p.id], gpo: g.nome };
    }
  }
  return sai;
}
/** O que o PC já buscou. gpupdate traz as regras de computador; as de usuário deste laboratório entram no logon. */
export function atualizar(e, logon) {
  const [pc, pessoa] = e.alvo, r = aplicar(e, pc, pessoa); e.visto ||= { vale: {} };
  const mantem = Object.fromEntries(Object.entries(e.visto.vale).filter(([id]) => POLITICAS.find(p => p.id === id).lado === 'user')), novo = Object.fromEntries(Object.entries(r.vale).filter(([id]) => POLITICAS.find(p => p.id === id).lado === 'pc'));
  const antes = JSON.stringify(mantem), depois = JSON.stringify(Object.fromEntries(Object.entries(r.vale).filter(([id]) => POLITICAS.find(p => p.id === id).lado === 'user')));
  e.visto = { ...r, vale: logon ? r.vale : { ...mantem, ...novo } };
  return { pedeLogoff: !logon && antes !== depois };
}
export function gpresult(e) {
  const [pc, pessoa] = e.alvo, r = e.visto?.pc ? e.visto : aplicar(e, pc, pessoa), dn = id => caminhoOu(id).slice(1).reverse().map(u => `${u.pasta ? 'CN' : 'OU'}=${u.nome}`).concat('DC=empresa,DC=local').join(',');
  const parte = (t, cn, l) => `${t}\n    CN=${cn}\n\n    Objetos de Política de Grupo Aplicados\n        ${l.aplicadas.join('\n        ') || 'N/A'}${l.negadas.length ? `\n\n    Os seguintes GPOs não foram aplicados porque foram filtrados\n${l.negadas.map(([n, m]) => `        ${n}\n            Filtragem:  ${m}`).join('\n')}` : ''}`;
  return `${parte('CONFIGURAÇÕES DO COMPUTADOR', `${pc},${dn(e.pcs[pc])}`, r.pc)}\n\n${parte('CONFIGURAÇÕES DO USUÁRIO', `${pessoa},${dn(e.pessoas[pessoa])}`, r.user)}`;
}
export const novoGpo = i => structuredClone(MISSOES_GPO[i].ini);
export const venceu = (i, e) => Boolean(e.visto && MISSOES_GPO[i].quer(e.visto.vale)) && (MISSOES_GPO[i].limite?.(e) ?? true);
/** Qual das três dicas serve agora: configurar ou olhar, corrigir o vínculo, ou atualizar o PC. */
export function dicaGpo(i, e, usou) { const r = aplicar(e, ...e.alvo); return MISSOES_GPO[i].dica[MISSOES_GPO[i].quer(r.vale) ? 2 : usou || (i === 0 && e.gpos[0].conf.tela === '10 minutos') ? 1 : 0]; }
