import './segSim.css';

const esc = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

function classeNivel(nivel) {
  if (nivel === 'Intermediário') return 'sim-nivel-tag inter';
  if (nivel === 'Produção') return 'sim-nivel-tag prod';
  return 'sim-nivel-tag';
}

const INCIDENTES = [
  {
    id: 'inc1',
    num: 1,
    curto: 'Phishing',
    nivel: 'Base',
    tipo: 'multi',
    titulo: '1. E-mail de cobrança suspeito no Financeiro',
    resumo: 'O setor Financeiro recebeu um boleto urgente pedindo quitação em até 2 horas. Inspecione o cabeçalho técnico e marque APENAS os sinais concretos de phishing.',
    dica: 'Compare o remetente exibido com o Return-Path, confira o resultado da autenticação SPF/DKIM e observe letra por letra o domínio do link.',
    evidenciaHtml: `
      <div class="seg-sim-evidencia">
        <div class="seg-sim-ev-topo">
          <span>Cabeçalho SMTP e corpo do e-mail (EML)</span>
          <span class="seg-sim-ev-tag crit">Quarentena suspeita</span>
        </div>
        <div class="seg-sim-ev-corpo"><pre><span class="seg-hl-chave">From:</span> "Financeiro Banco Corp" &lt;cobranca@bancocorp.com.br&gt;
<span class="seg-hl-chave">Return-Path:</span> &lt;bounce-9182@<span class="seg-hl-erro">fatura-banc0-corp.net</span>&gt;
<span class="seg-hl-chave">Received-SPF:</span> <span class="seg-hl-erro">FAIL</span> (domain of fatura-banc0-corp.net does not designate 198.51.100.77 as permitted sender)
<span class="seg-hl-chave">Authentication-Results:</span> spf=<span class="seg-hl-erro">fail</span>; dkim=<span class="seg-hl-erro">fail</span> (body hash did not verify); dmarc=<span class="seg-hl-erro">fail</span> header.from=bancocorp.com.br
<span class="seg-hl-chave">Date:</span> Wed, 14 Oct 2026 10:18:04 -0300
<span class="seg-hl-chave">Subject:</span> URGENTE: Fatura em atraso (bloqueio hoje)

Corpo da mensagem:
"Prezado cliente, regularize imediatamente em:
<span class="seg-hl-alerta">https://portal.fatura-banc0-corp.net/boleto-pdf</span>"</pre></div>
      </div>
    `,
    pergunta: 'Quais sinais técnicos comprovam que este e-mail é phishing? (Marque todos os verdadeiros)',
    opcoes: [
      { id: 'spf', texto: 'SPF, DKIM e DMARC falharam: o servidor não está autorizado e nada comprova que a mensagem veio do bancocorp.com.br.' },
      { id: 'ret', texto: 'Return-Path aponta para um domínio diferente e suspeito (fatura-banc0-corp.net).' },
      { id: 'dom', texto: 'O link usa domínio parecido com troca de letra por número (banc0 em vez de banco).' },
      { id: 'hora', texto: 'O e-mail foi enviado às 10:18 da manhã em dia útil.' },
      { id: 'pdf', texto: 'O texto menciona boleto em PDF, o que por si só sempre indica golpe.' },
    ],
    corretas: ['spf', 'ret', 'dom'],
    explicacaoOk: 'Correto. SPF/DKIM com falha, divergência no Return-Path e domínio parecido (typosquatting com zero no lugar da letra o) são indicadores objetivos de phishing.',
    explicacaoErro: 'Revise suas marcações: foque nos indícios técnicos do cabeçalho e do domínio do link, evitando marcar características comuns de e-mails legítimos.',
  },
  {
    id: 'inc2',
    num: 2,
    curto: 'Senhas e 2FA',
    nivel: 'Base',
    tipo: 'multi',
    titulo: '2. Auditoria de política de senhas e 2FA da equipe',
    resumo: 'Você recebeu o relatório de segurança de quatro contas corporativas. Identifique todas as contas que estão vulneráveis e exigem correção imediata.',
    dica: 'Avalie dois fatores juntos: se a senha foi reutilizada/vazada e se o segundo fator (2FA) está desligado ou usando um canal frágil como SMS.',
    evidenciaHtml: `
      <div class="seg-sim-tabela-wrap">
        <table class="seg-sim-tabela">
          <thead>
            <tr>
              <th>Conta</th>
              <th>Política de senha</th>
              <th>2FA (Segundo Fator)</th>
              <th>Última troca</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>ana.financeiro</code></td>
              <td><span class="seg-tag-status crit">Reutilizada (encontrada em vazamento)</span></td>
              <td><span class="seg-tag-status crit">Desligado</span></td>
              <td>há 14 meses</td>
            </tr>
            <tr>
              <td><code>carlos.vendas</code></td>
              <td><span class="seg-tag-status ok">Única, 16 caracteres (cofre)</span></td>
              <td><span class="seg-tag-status alerta">SMS (chip celular)</span></td>
              <td>há 2 meses</td>
            </tr>
            <tr>
              <td><code>marina.ti</code></td>
              <td><span class="seg-tag-status ok">Única, 20 caracteres (cofre)</span></td>
              <td><span class="seg-tag-status ok">App autenticador + chave FIDO2</span></td>
              <td>há 3 meses</td>
            </tr>
            <tr>
              <td><code>joao.rh</code></td>
              <td><span class="seg-tag-status crit">Curta e reutilizada em rede social</span></td>
              <td><span class="seg-tag-status ok">App autenticador</span></td>
              <td>há 9 meses</td>
            </tr>
          </tbody>
        </table>
      </div>
    `,
    pergunta: 'Marque TODAS as contas que apresentam vulnerabilidade na política de senha ou no 2FA:',
    opcoes: [
      { id: 'ana', texto: 'ana.financeiro (senha reutilizada/vazada e sem 2FA)' },
      { id: 'carlos', texto: 'carlos.vendas (depende de 2FA por SMS, vulnerável a SIM swap)' },
      { id: 'marina', texto: 'marina.ti (senha única no cofre + autenticador e FIDO2)' },
      { id: 'joao', texto: 'joao.rh (senha curta e reutilizada fora da empresa)' },
    ],
    corretas: ['ana', 'carlos', 'joao'],
    explicacaoOk: 'Perfeito. Apenas marina.ti está em conformidade: ana.financeiro tem senha vazada sem 2FA, joao.rh reutiliza senha fraca e carlos.vendas depende de SMS (que deve migrar para app autenticador ou FIDO2).',
    explicacaoErro: 'Confira cada coluna da tabela com calma: reutilização de senha, ausência de 2FA e uso de SMS como único segundo fator são pontos vulneráveis.',
  },
  {
    id: 'inc3',
    num: 3,
    curto: 'Log suspeito',
    nivel: 'Intermediário',
    tipo: 'seq',
    titulo: '3. Ataque de força bruta seguido de login de outro país',
    resumo: 'O painel de identidade disparou alerta crítico na conta diretoria@empresa.com.br. Analise o log e monte a sequência correta de 3 ações de contenção.',
    dica: 'Se o invasor já está autenticado com sessão ativa, trocar a senha depois ou avisar no dia seguinte mantém a porta aberta. Pense primeiro em cortar o acesso ativo.',
    evidenciaHtml: `
      <div class="seg-sim-evidencia">
        <div class="seg-sim-ev-topo">
          <span>Auth Log (Identity Provider)</span>
          <span class="seg-sim-ev-tag crit">Possível invasão ativa</span>
        </div>
        <div class="seg-sim-ev-corpo"><pre>09:41:02  LOGIN_FAIL     user=diretoria@empresa.com.br  ip=185.220.101.44  (DE)  tentativa=1
09:42:58  LOGIN_FAIL     user=diretoria@empresa.com.br  ip=185.220.101.44  (DE)  <span class="seg-hl-alerta">tentativa=180 em 2 min</span>
09:43:11  <span class="seg-hl-erro">LOGIN_SUCCESS</span>  user=diretoria@empresa.com.br  ip=45.141.87.12    (RU)  mfa=<span class="seg-hl-erro">none</span>
09:43:29  MAIL_RULE_ADD  user=diretoria@empresa.com.br  rule="Encaminhar copias para externo"</pre></div>
      </div>
    `,
    pergunta: 'Clique nos passos na ordem certa de contenção (3 passos):',
    tamanhoSeq: 3,
    opcoes: [
      { id: 'revogar', texto: 'Revogar imediatamente todas as sessões e tokens ativos da conta.' },
      { id: 'senha', texto: 'Redefinir a senha comprometida com uma senha forte e única.' },
      { id: 'mfa', texto: 'Ativar 2FA por aplicativo autenticador e revisar regras de encaminhamento de e-mail.' },
      { id: 'amanha', texto: 'Aguardar o expediente seguinte para perguntar se o diretor viajou.' },
      { id: 'formatar', texto: 'Desligar o servidor de e-mail da empresa inteira sem isolar a conta.' },
    ],
    corretaSeq: ['revogar', 'senha', 'mfa'],
    explicacaoOk: 'Sequência correta: primeiro revoga-se a sessão/token para expulsar o invasor na hora, depois redefine-se a senha e por fim ativa-se 2FA (revisando a regra maliciosa criada no e-mail).',
    explicacaoErro: 'A ordem ou as ações escolhidas não protegem a conta de imediato. Lembre de cortar a sessão ativa primeiro, renovar a credencial e blindar com 2FA.',
  },
  {
    id: 'inc4',
    num: 4,
    curto: 'Privilégio mínimo',
    nivel: 'Intermediário',
    tipo: 'single',
    titulo: '4. Usuário do Financeiro como Administrador Local',
    resumo: 'Durante uma revisão de estações, você encontra a usuária paula.fin (Financeiro) no grupo Administradores Locais do computador FIN-PC07. Escolha a correção segura que não trava o trabalho dela.',
    dica: 'Privilégio mínimo significa rodar o dia a dia como usuário padrão e elevar privilégios apenas sob demanda controlada pela TI, sem impedir o uso das ferramentas já aprovadas.',
    evidenciaHtml: `
      <div class="seg-sim-evidencia">
        <div class="seg-sim-ev-topo">
          <span>Estação FIN-PC07 | Grupos Locais (lusrmgr.msc)</span>
          <span class="seg-sim-ev-tag">Auditoria de privilégios</span>
        </div>
        <div class="seg-sim-ev-corpo"><pre><span class="seg-hl-chave">Grupo:</span> Administrators (FIN-PC07)
  ├── EMPRESA\\TI-Suporte-LAPS
  └── <span class="seg-hl-erro">EMPRESA\\paula.fin  (Setor: Financeiro)</span>

<span class="seg-hl-chave">Rotina da usuária:</span>
  - Usa ERP web no navegador e planilhas do setor.
  - Uma vez por mês precisa atualizar um leitor de PDF corporativo.</pre></div>
      </div>
    `,
    pergunta: 'Qual é a ação correta aplicando o princípio do privilégio mínimo?',
    opcoes: [
      { id: 'manter', texto: 'Manter paula.fin como Administradora Local para evitar que ela abra chamados no suporte.' },
      { id: 'padrao', texto: 'Remover paula.fin de Administrators, deixá-la como Usuária Padrão e fornecer atualização via catálogo aprovado / elevação controlada pela TI.' },
      { id: 'bloquear', texto: 'Desativar a conta de paula.fin e bloquear o acesso ao ERP até nova auditoria anual.' },
      { id: 'compartilhar', texto: 'Remover do grupo, mas anotar a senha do Administrador Local num post-it no monitor dela.' },
    ],
    correta: 'padrao',
    explicacaoOk: 'Exato. Rodar como Usuário Padrão impede que malwares ou cliques acidentais instalem ameaças com privilégio total no sistema, enquanto a TI gerencia instalações pontuais de forma segura.',
    explicacaoErro: 'Pense no equilíbrio entre segurança e continuidade: deixar acesso admin permanente ou compartilhar senha admin aumenta o risco, mas travar o trabalho dela também não resolve.',
  },
  {
    id: 'inc5',
    num: 5,
    curto: 'BitLocker',
    nivel: 'Intermediário',
    tipo: 'single',
    titulo: '5. Notebook com BitLocker indo para troca de placa-mãe',
    resumo: 'O notebook corporativo DIR-NB12 apresentou defeito na placa-mãe e será aberto na bancada para substituição da peça. Qual passo é obrigatório ANTES de trocar a placa?',
    dica: 'O BitLocker vincula a chave de desbloqueio ao chip TPM soldado na placa-mãe. Trocar a placa muda o TPM e exige recuperação manual se você não se preparar antes.',
    evidenciaHtml: `
      <div class="seg-sim-evidencia">
        <div class="seg-sim-ev-topo">
          <span>manage-bde -status C: (DIR-NB12)</span>
          <span class="seg-sim-ev-tag">Hardware / Criptografia</span>
        </div>
        <div class="seg-sim-ev-corpo"><pre>Volume C: [Windows]
  <span class="seg-hl-chave">Status da conversão:</span>     Totalmente criptografado
  <span class="seg-hl-chave">Status da proteção:</span>      <span class="seg-hl-alerta">Proteção Ativada</span>
  <span class="seg-hl-chave">Protetores de chave:</span>     <span class="seg-hl-ok">TPM 2.0</span> + Senha Numérica (48 dígitos)
  <span class="seg-hl-chave">Serviço agendado:</span>        Troca de placa-mãe em garantia</pre></div>
      </div>
    `,
    pergunta: 'O que você DEVE fazer antes de abrir a máquina e substituir a placa-mãe?',
    opcoes: [
      { id: 'trocar', texto: 'Trocar a placa-mãe direto; o Windows reconhece o SSD automaticamente sem pedir chave.' },
      { id: 'chave', texto: 'Conferir e validar a chave de recuperação de 48 dígitos (no AD/Entra ID ou backup seguro) e suspender a proteção do BitLocker se o sistema ainda iniciar.' },
      { id: 'bios', texto: 'Limpar o chip TPM na placa antiga para apagar a criptografia do SSD.' },
      { id: 'formatar', texto: 'Formatar o SSD antes de testar a placa nova, mesmo sem backup dos arquivos.' },
    ],
    correta: 'chave',
    explicacaoOk: 'Correto. Como o TPM fica na placa-mãe, a troca dispara a tela azul de recuperação do BitLocker. Confirmar a chave de 48 dígitos antes (e suspender o BitLocker quando possível) evita perda definitiva de dados.',
    explicacaoErro: 'Lembre-se de onde fica o chip TPM: trocar a placa-mãe sem garantir a chave de recuperação de 48 dígitos pode deixar o disco inacessível.',
  },
  {
    id: 'inc6',
    num: 6,
    curto: 'Ransomware',
    nivel: 'Produção',
    tipo: 'seq',
    titulo: '6. Ransomware ativo na estação FIN-PC04 (primeiros 5 minutos)',
    resumo: 'O usuário da estação FIN-PC04 ligou relatando que os arquivos estão ganhando extensão .locked e apareceu uma nota de resgate. Monte a ordem EXATA dos 4 passos dos primeiros 5 minutos.',
    dica: 'Priorize interromper a propagação pela rede sem destruir evidências voláteis na memória e sem negociar com criminosos. Só restaure depois de validar um backup limpo e isolado.',
    evidenciaHtml: `
      <div class="seg-sim-evidencia">
        <div class="seg-sim-ev-topo">
          <span>Alerta EDR / Monitor de Arquivos (FIN-PC04)</span>
          <span class="seg-sim-ev-tag crit">INCIDENTE CRÍTICO ATIVO</span>
        </div>
        <div class="seg-sim-ev-corpo"><pre>14:02:11  <span class="seg-hl-erro">MASS_RENAME</span>   C:\\Users\\fin\\Docs\\*.xlsx -> *.locked (412 arquivos/min)
14:02:14  <span class="seg-hl-erro">SMB_WRITE</span>     \\\\SRV-ARQ\\Financeiro\\Folha_2026.xlsx.locked
14:02:15  <span class="seg-hl-alerta">RANSOM_NOTE</span>   README_DECRYPT.txt criado na Área de Trabalho
<span class="seg-hl-chave">Backup disponível:</span>  Repositório 3-2-1 (cópia offline/imutável de ontem 23:00)</pre></div>
      </div>
    `,
    pergunta: 'Monte a sequência exata de 4 ações para conter o ataque (NÃO inclua ações perigosas):',
    tamanhoSeq: 4,
    opcoes: [
      { id: 'rede', texto: 'Desconectar imediatamente o cabo de rede / Wi-Fi da FIN-PC04 (sem desligar o PC da energia).' },
      { id: 'smb', texto: 'Isolar os compartilhamentos afetados no SRV-ARQ e bloquear a conta do usuário comprometido.' },
      { id: 'evid', texto: 'Acionar a resposta a incidentes preservando a máquina isolada para análise (sem pagar resgate).' },
      { id: 'bkp', texto: 'Validar a integridade do backup offline (3-2-1) antes de restaurar em sistema limpo.' },
      { id: 'desligar', texto: 'Desligar a estação direto no botão power para tentar parar a criptografia.' },
      { id: 'pagar', texto: 'Pagar o valor pedido na nota de resgate para tentar agilizar a volta do Financeiro.' },
    ],
    corretaSeq: ['rede', 'smb', 'evid', 'bkp'],
    explicacaoOk: 'Resposta impecável de incidente em produção: isolar rede primeiro (mantendo a estação ligada para preservar evidências em RAM), conter compartilhamentos/conta, acionar resposta sem pagar resgate e validar o backup 3-2-1 offline antes da restauração.',
    explicacaoErro: 'Revise a prioridade: desconectar a rede vem antes de tudo, desligar da tomada ou pagar resgate nunca entram no playbook, e o backup offline só entra após contenção e validação.',
  },
  {
    id: 'inc7',
    num: 7,
    curto: 'Firewall RDP',
    nivel: 'Produção',
    tipo: 'firewall',
    titulo: '7. Porta RDP 3389 exposta na WAN sofrendo ataque',
    resumo: 'O firewall de borda registra milhares de tentativas de invasão vindas da internet na porta TCP 3389 (RDP) publicada direto para o servidor SRV-APP. Corrija a arquitetura de acesso remoto.',
    dica: 'Nunca exponha a porta RDP diretamente para a internet (WAN). Bloqueie o acesso direto na WAN e exija um túnel criptografado (VPN com 2FA) antes de liberar o RDP na rede interna.',
    evidenciaHtml: `
      <div class="seg-sim-evidencia">
        <div class="seg-sim-ev-topo">
          <span>Firewall de Borda | Logs de Tráfego WAN (últimos 10 min)</span>
          <span class="seg-sim-ev-tag crit">4.820 tentativas RDP/WAN</span>
        </div>
        <div class="seg-sim-ev-corpo"><pre><span class="seg-hl-erro">[ALLOW]</span> WAN 194.26.135.88 -> SRV-APP:<span class="seg-hl-alerta">3389/TCP</span> (RDP brute-force)
<span class="seg-hl-erro">[ALLOW]</span> WAN 91.240.118.42 -> SRV-APP:<span class="seg-hl-alerta">3389/TCP</span> (RDP brute-force)
<span class="seg-hl-chave">Regra atual 01:</span>  WAN -> LAN  TCP 3389  ANY       = <span class="seg-hl-erro">ALLOW</span>
<span class="seg-hl-chave">Regra atual 02:</span>  VPN -> LAN  TCP 3389  TI-Admins = <span class="seg-hl-alerta">INATIVA</span></pre></div>
      </div>
    `,
    pergunta: 'Ajuste as duas regras abaixo para corrigir a arquitetura do firewall:',
    explicacaoOk: 'Arquitetura corrigida com sucesso. A porta 3389 foi fechada na WAN (eliminando o ataque direto da internet) e o RDP passou a exigir conexão prévia via VPN com 2FA.',
    explicacaoErro: 'A exposição ainda não foi eliminada de forma segura. Garanta que o RDP na WAN esteja bloqueado e que o acesso remoto passe obrigatoriamente pela VPN com 2FA.',
  },
];

function criarSegSim(host) {
  let estado = {
    abaAtual: 0,
    resolvidos: new Set(),
    selecoesMulti: {},
    selecoesSingle: {},
    selecoesSeq: {},
    firewall: {
      wan3389: 'ALLOW',
      acessoRemoto: 'DIRETO',
    },
    feedback: {},
  };

  host.innerHTML = `
    <div class="seg-sim">
      <div class="seg-sim-topo">
        <div class="seg-sim-titulo">
          <span>Laboratório de Incidentes de Segurança</span>
          <span class="seg-sim-badge">SOC / Suporte</span>
        </div>
        <div class="seg-sim-topo-acoes">
          <span class="seg-sim-pill" data-el="prog">0 / 7 resolvidos</span>
          <button type="button" class="seg-sim-btn-reset" data-el="reset">Reiniciar lab</button>
        </div>
      </div>
      <div class="seg-sim-abas" role="tablist" data-el="abas"></div>
      <div class="seg-sim-palco" data-el="palco"></div>
      <div class="seg-sim-fim" data-el="fim" hidden>
        Todos os 7 incidentes resolvidos. Você aplicou análise de phishing, auditoria de senhas/2FA, contenção de invasão, privilégio mínimo, proteção BitLocker, resposta a ransomware e fechamento de RDP com VPN.
      </div>
    </div>
  `;

  const q = (nome) => host.querySelector(`[data-el="${nome}"]`);

  function renderAbas() {
    q('prog').textContent = `${estado.resolvidos.size} / ${INCIDENTES.length} resolvidos`;
    q('fim').hidden = estado.resolvidos.size < INCIDENTES.length;

    q('abas').innerHTML = INCIDENTES.map((inc, idx) => {
      const ativa = idx === estado.abaAtual;
      const ok = estado.resolvidos.has(inc.id);
      return `
        <button
          type="button"
          role="tab"
          aria-selected="${ativa ? 'true' : 'false'}"
          class="seg-sim-aba ${ativa ? 'ativa' : ''} ${ok ? 'resolvida' : ''}"
          data-aba-idx="${idx}"
        >
          <span class="seg-sim-aba-check">${ok ? '✓' : inc.num}</span>
          <span>${esc(inc.curto)}</span>
        </button>
      `;
    }).join('');
  }

  function renderInteracao(inc) {
    if (inc.tipo === 'multi') {
      const marcadas = estado.selecoesMulti[inc.id] || new Set();
      return `
        <div class="seg-sim-opcoes">
          ${inc.opcoes
            .map((op) => {
              const sel = marcadas.has(op.id);
              return `
                <label class="seg-sim-opcao ${sel ? 'selecionada' : ''}">
                  <input type="checkbox" data-multi="${esc(op.id)}" ${sel ? 'checked' : ''} />
                  <span>${esc(op.texto)}</span>
                </label>
              `;
            })
            .join('')}
        </div>
      `;
    }

    if (inc.tipo === 'single') {
      const atual = estado.selecoesSingle[inc.id] || '';
      return `
        <div class="seg-sim-opcoes">
          ${inc.opcoes
            .map((op) => {
              const sel = atual === op.id;
              return `
                <label class="seg-sim-opcao ${sel ? 'selecionada' : ''}">
                  <input type="radio" name="seg-single-${esc(inc.id)}" value="${esc(op.id)}" data-single="${esc(op.id)}" ${sel ? 'checked' : ''} />
                  <span>${esc(op.texto)}</span>
                </label>
              `;
            })
            .join('')}
        </div>
      `;
    }

    if (inc.tipo === 'seq') {
      const fila = estado.selecoesSeq[inc.id] || [];
      const filaHtml = fila.length
        ? fila
            .map((id, i) => {
              const op = inc.opcoes.find((o) => o.id === id);
              return `
                <div class="seg-seq-item">
                  <span class="seg-seq-num">${i + 1}</span>
                  <span style="flex:1">${esc(op ? op.texto : id)}</span>
                  <button type="button" class="seg-seq-remover" data-seq-rem="${i}">Remover</button>
                </div>
              `;
            })
            .join('')
        : `<span class="seg-seq-vazio">Nenhum passo selecionado ainda (escolha ${inc.tamanhoSeq} passos na ordem correta abaixo).</span>`;

      const disponiveis = inc.opcoes.filter((op) => !fila.includes(op.id));
      return `
        <div class="seg-seq-fila">${filaHtml}</div>
        <div class="seg-sim-opcoes">
          ${disponiveis
            .map(
              (op) => `
                <button type="button" class="seg-sim-opcao" data-seq-add="${esc(op.id)}">
                  <span>+ ${esc(op.texto)}</span>
                </button>
              `
            )
            .join('')}
        </div>
      `;
    }

    if (inc.tipo === 'firewall') {
      return `
        <div class="seg-fw-controles">
          <div class="seg-fw-card">
            <label for="seg-fw-wan">Regra WAN -> LAN (TCP 3389 / RDP)</label>
            <select id="seg-fw-wan" data-fw="wan3389">
              <option value="ALLOW" ${estado.firewall.wan3389 === 'ALLOW' ? 'selected' : ''}>ALLOW ANY (exposta na internet)</option>
              <option value="PORTA_ALT" ${estado.firewall.wan3389 === 'PORTA_ALT' ? 'selected' : ''}>ALLOW na porta 3390 (só trocar número)</option>
              <option value="DENY" ${estado.firewall.wan3389 === 'DENY' ? 'selected' : ''}>DENY / BLOCK na WAN (fechar exposição)</option>
            </select>
          </div>
          <div class="seg-fw-card">
            <label for="seg-fw-vpn">Acesso remoto administrativo ao SRV-APP</label>
            <select id="seg-fw-vpn" data-fw="acessoRemoto">
              <option value="DIRETO" ${estado.firewall.acessoRemoto === 'DIRETO' ? 'selected' : ''}>RDP direto pela internet</option>
              <option value="VPN_2FA" ${estado.firewall.acessoRemoto === 'VPN_2FA' ? 'selected' : ''}>Exigir VPN com 2FA antes do RDP interno</option>
              <option value="DESLIGAR" ${estado.firewall.acessoRemoto === 'DESLIGAR' ? 'selected' : ''}>Desligar o servidor SRV-APP permanentemente</option>
            </select>
          </div>
        </div>
      `;
    }

    return '';
  }

  function renderPalco() {
    const inc = INCIDENTES[estado.abaAtual];
    const fb = estado.feedback[inc.id];
    const ok = estado.resolvidos.has(inc.id);
    const temProximo = estado.abaAtual < INCIDENTES.length - 1;

    const sev = inc.nivel === 'Produção' ? 'CRÍTICA' : inc.nivel === 'Intermediário' ? 'ALTA' : 'MÉDIA';
    const sevCls = inc.nivel === 'Produção' ? 'crit' : inc.nivel === 'Intermediário' ? 'alta' : 'media';

    q('palco').innerHTML = `
      <div class="seg-soc-bar">
        <span class="seg-soc-id">SOC-SIEM · INC-${String(inc.num).padStart(3, '0')}</span>
        <span class="seg-soc-sev ${sevCls}">Severidade: ${sev}</span>
        <span class="seg-soc-st ${ok ? 'contido' : 'aberto'}">${ok ? 'STATUS: CONTIDO ✓' : 'STATUS: EM INVESTIGAÇÃO'}</span>
        <label class="seg-soc-busca">
          <input type="search" data-soc-filtro placeholder="Filtrar evidência (ex: FAIL, 3389, IP)..." aria-label="Filtrar evidência ou log">
        </label>
      </div>

      <div class="seg-sim-cab">
        <div><span class="${classeNivel(inc.nivel)}">${esc(inc.nivel)}</span></div>
        <h3>${esc(inc.titulo)}</h3>
        <p>${esc(inc.resumo)}</p>
      </div>

      <div data-soc-evidencia>${inc.evidenciaHtml}</div>

      <div class="seg-sim-acao">
        <div class="seg-sim-pergunta">${esc(inc.pergunta)}</div>
        ${renderInteracao(inc)}

        <details class="sim-dica-box">
          <summary>Ver dica</summary>
          <p>${esc(inc.dica)}</p>
        </details>

        <div class="seg-sim-botoes">
          <button type="button" class="seg-sim-btn-validar" data-acao="validar">
            ${inc.tipo === 'firewall' ? 'Aplicar e testar arquitetura' : 'Validar decisão'}
          </button>
          ${inc.tipo === 'seq' ? '<button type="button" class="seg-sim-btn-sec" data-acao="limpar-seq">Limpar ordem</button>' : ''}
          ${ok && temProximo ? '<button type="button" class="seg-sim-btn-prox" data-acao="proximo">Próximo incidente -></button>' : ''}
        </div>

        ${fb ? `<div class="seg-sim-feedback ${fb.tipo}">${esc(fb.texto)}</div>` : ''}
      </div>
    `;
  }

  function validarIncidente() {
    const inc = INCIDENTES[estado.abaAtual];
    let acertou = false;

    if (inc.tipo === 'multi') {
      const marcadas = estado.selecoesMulti[inc.id] || new Set();
      if (marcadas.size === 0) {
        estado.feedback[inc.id] = { tipo: 'erro', texto: 'Marque pelo menos uma opção antes de validar.' };
        renderPalco();
        return;
      }
      acertou =
        marcadas.size === inc.corretas.length &&
        inc.corretas.every((id) => marcadas.has(id));
    } else if (inc.tipo === 'single') {
      const escolha = estado.selecoesSingle[inc.id] || '';
      if (!escolha) {
        estado.feedback[inc.id] = { tipo: 'erro', texto: 'Selecione uma opção antes de validar.' };
        renderPalco();
        return;
      }
      acertou = escolha === inc.correta;
    } else if (inc.tipo === 'seq') {
      const fila = estado.selecoesSeq[inc.id] || [];
      if (fila.length !== inc.corretaSeq.length) {
        estado.feedback[inc.id] = {
          tipo: 'erro',
          texto: `Selecione exatamente ${inc.corretaSeq.length} passos na ordem correta antes de validar.`,
        };
        renderPalco();
        return;
      }
      acertou = inc.corretaSeq.every((id, idx) => fila[idx] === id);
    } else if (inc.tipo === 'firewall') {
      acertou = estado.firewall.wan3389 === 'DENY' && estado.firewall.acessoRemoto === 'VPN_2FA';
    }

    if (acertou) {
      estado.resolvidos.add(inc.id);
      estado.feedback[inc.id] = { tipo: 'ok', texto: inc.explicacaoOk };
    } else {
      estado.feedback[inc.id] = { tipo: 'erro', texto: inc.explicacaoErro };
    }

    renderAbas();
    renderPalco();
  }

  q('abas').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-aba-idx]');
    if (!btn) return;
    estado.abaAtual = Number(btn.dataset.abaIdx);
    renderAbas();
    renderPalco();
  });

  q('palco').addEventListener('input', (e) => {
    const inp = e.target.closest('[data-soc-filtro]');
    if (!inp) return;
    const termo = inp.value.trim().toLowerCase();
    const wrap = q('palco').querySelector('[data-soc-evidencia]');
    if (!wrap) return;
    const pre = wrap.querySelector('pre');
    if (pre) {
      if (!pre.dataset.origHtml) pre.dataset.origHtml = pre.innerHTML;
      if (!termo) { pre.innerHTML = pre.dataset.origHtml; return; }
      const linhas = pre.dataset.origHtml.split('\n');
      const filtradas = linhas.filter(l => l.replace(/<[^>]+>/g, '').toLowerCase().includes(termo));
      pre.innerHTML = filtradas.length ? filtradas.join('\n') : '<span class="seg-hl-alerta">Nenhuma linha corresponde ao filtro no log.</span>';
      return;
    }
    wrap.querySelectorAll('tbody tr').forEach(tr => {
      tr.style.display = !termo || tr.textContent.toLowerCase().includes(termo) ? '' : 'none';
    });
  });

  q('palco').addEventListener('change', (e) => {
    const inc = INCIDENTES[estado.abaAtual];
    const multi = e.target.closest('[data-multi]');
    if (multi) {
      if (!estado.selecoesMulti[inc.id]) estado.selecoesMulti[inc.id] = new Set();
      if (multi.checked) estado.selecoesMulti[inc.id].add(multi.dataset.multi);
      else estado.selecoesMulti[inc.id].delete(multi.dataset.multi);
      renderPalco();
      return;
    }

    const single = e.target.closest('[data-single]');
    if (single) {
      estado.selecoesSingle[inc.id] = single.dataset.single;
      renderPalco();
      return;
    }

    const fw = e.target.closest('[data-fw]');
    if (fw) {
      estado.firewall[fw.dataset.fw] = fw.value;
    }
  });

  q('palco').addEventListener('click', (e) => {
    const inc = INCIDENTES[estado.abaAtual];

    const addBtn = e.target.closest('[data-seq-add]');
    if (addBtn) {
      if (!estado.selecoesSeq[inc.id]) estado.selecoesSeq[inc.id] = [];
      if (estado.selecoesSeq[inc.id].length < inc.tamanhoSeq) {
        estado.selecoesSeq[inc.id].push(addBtn.dataset.seqAdd);
        renderPalco();
      }
      return;
    }

    const remBtn = e.target.closest('[data-seq-rem]');
    if (remBtn) {
      const idx = Number(remBtn.dataset.seqRem);
      if (estado.selecoesSeq[inc.id]) {
        estado.selecoesSeq[inc.id].splice(idx, 1);
        renderPalco();
      }
      return;
    }

    const acao = e.target.closest('[data-acao]');
    if (!acao) return;
    if (acao.dataset.acao === 'validar') {
      validarIncidente();
    } else if (acao.dataset.acao === 'limpar-seq') {
      estado.selecoesSeq[inc.id] = [];
      delete estado.feedback[inc.id];
      renderPalco();
    } else if (acao.dataset.acao === 'proximo') {
      if (estado.abaAtual < INCIDENTES.length - 1) {
        estado.abaAtual += 1;
        renderAbas();
        renderPalco();
      }
    }
  });

  q('reset').addEventListener('click', () => {
    estado = {
      abaAtual: 0,
      resolvidos: new Set(),
      selecoesMulti: {},
      selecoesSingle: {},
      selecoesSeq: {},
      firewall: {
        wan3389: 'ALLOW',
        acessoRemoto: 'DIRETO',
      },
      feedback: {},
    };
    renderAbas();
    renderPalco();
  });

  renderAbas();
  renderPalco();
}

export function montarSegSim(raiz = document) {
  const hosts = raiz.querySelectorAll('[data-seg-sim]');
  hosts.forEach((host) => {
    if (host.dataset.segSimMontado === '1') return;
    host.dataset.segSimMontado = '1';
    criarSegSim(host);
  });
}
