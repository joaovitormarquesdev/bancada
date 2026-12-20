import './umlSim.css';

const esc = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

function renderBadgeNivel(nivel) {
  const estilos = {
    Base: 'background:#e3f5e8;color:#1f6b36;border:1px solid #3f9b5a;',
    'Intermediário': 'background:#fff4d1;color:#8a5a00;border:1px solid #d99b00;',
    'Produção': 'background:#efedfb;color:#4743b3;border:1px solid #5753c9;',
  };
  const st = estilos[nivel] || estilos.Base;
  return `<span class="sim-nivel-tag" style="display:inline-block;font:700 10.5px var(--mono,monospace);text-transform:uppercase;letter-spacing:0.04em;padding:1px 7px;border-radius:999px;margin-left:6px;vertical-align:middle;${st}">${esc(nivel)}</span>`;
}

const ETAPAS = [
  { id: 'req', nivel: 'Base', curto: 'Requisitos', titulo: '1. Requisitos (RF x RNF x RN)' },
  { id: 'uc', nivel: 'Base', curto: 'Casos de Uso', titulo: '2. Casos de Uso (<<include>> vs <<extend>>)' },
  { id: 'cls', nivel: 'Intermediário', curto: 'Classes e OO', titulo: '3. Classes e OO (Relacionamentos)' },
  { id: 'bd', nivel: 'Intermediário', curto: 'UML -> Banco', titulo: '4. Ponte UML para Banco de Dados' },
  { id: 'est', nivel: 'Produção', curto: 'Estados', titulo: '5. Diagrama de Estados (Pedido)' },
  { id: 'seq', nivel: 'Produção', curto: 'Sequência PIX', titulo: '6. Sequência PIX (Síncrono vs Assíncrono)' },
  { id: 'gest', nivel: 'Produção', curto: 'Gestão Ágil', titulo: '7. Gestão de Projeto (Scrum, Kanban e Débito Técnico)' },
];

// ---------- Dados da Etapa 1: Requisitos ----------
const REQ_ITENS = [
  {
    id: 'r1',
    frase: 'O sistema deve permitir que o cliente adicione itens ao carrinho e emita o comprovante do pedido.',
    correta: 'RF',
    motivo: 'Descreve uma ação concreta que o software precisa executar para o usuário (Requisito Funcional).',
  },
  {
    id: 'r2',
    frase: 'A tela de pagamento deve responder em até 2 segundos mesmo com 800 compras simultâneas.',
    correta: 'RNF',
    motivo: 'Define um critério de qualidade e desempenho técnico, não uma tela ou botão novo (Requisito Não Funcional).',
  },
  {
    id: 'r3',
    frase: 'Pedidos acima de R$ 250 recebem frete grátis, exceto para produtos com entrega agendada.',
    correta: 'RN',
    motivo: 'É uma política comercial da loja que restringe cálculos e pode mudar sem alterar o fluxo básico (Regra de Negócio).',
  },
  {
    id: 'r4',
    frase: 'Todas as senhas de clientes devem ser armazenadas com hash criptográfico e tráfego via HTTPS.',
    correta: 'RNF',
    motivo: 'Trata de segurança e proteção de dados, que são atributos de qualidade do sistema (Requisito Não Funcional).',
  },
];

const REQ_OPCOES = [
  { valor: 'RF', rotulo: 'Requisito Funcional', cod: 'RF' },
  { valor: 'RNF', rotulo: 'Requisito Não Funcional', cod: 'RNF' },
  { valor: 'RN', rotulo: 'Regra de Negócio', cod: 'RN' },
];

// ---------- Dados da Etapa 2: Casos de Uso ----------
const UC_ITENS = [
  {
    id: 'auth',
    par: 'Finalizar Compra e Autenticar Usuário',
    contexto: 'Nenhum pedido pode ser fechado sem confirmar quem é o cliente logado.',
    correta: 'include',
    motivo: 'Como autenticar o usuário é obrigatório em toda finalização de compra, trata-se de <<include>> (seta sai de Finalizar Compra para Autenticar Usuário).',
  },
  {
    id: 'cupom',
    par: 'Aplicar Cupom de Desconto e Finalizar Compra',
    contexto: 'Só acontece se o cliente possuir um código promocional válido durante o checkout.',
    correta: 'extend',
    motivo: 'Como aplicar cupom é opcional e condicional, trata-se de <<extend>> (seta sai da extensão Aplicar Cupom de Desconto apontando para Finalizar Compra).',
  },
];

// ---------- Dados da Etapa 3: Classes e OO ----------
const CLS_ITENS = [
  {
    id: 'pedido_item',
    par: 'Pedido e ItemPedido',
    contexto: 'Se o pedido for excluído do sistema, todos os itens daquele pedido deixam de existir juntos.',
    correta: 'composicao',
    motivo: 'Pedido e ItemPedido formam uma Composição (losango preenchido): as partes dependem totalmente do ciclo de vida do todo.',
  },
  {
    id: 'pf_pessoa',
    par: 'ClientePF e Pessoa',
    contexto: 'ClientePF é um tipo específico de Pessoa e reutiliza atributos como nome e telefone.',
    correta: 'heranca',
    motivo: 'ClientePF especializa Pessoa, portanto é uma Herança (triângulo vazado apontando para a superclasse Pessoa).',
  },
  {
    id: 'equipe_analista',
    par: 'Equipe e Analista',
    contexto: 'Uma equipe reúne vários analistas, mas se o projeto acabar a equipe é dissolvida e os analistas continuam existindo.',
    correta: 'agregacao',
    motivo: 'Equipe e Analista formam uma Agregação (losango vazado): há relação todo-parte, mas as partes sobrevivem de forma independente.',
  },
];

const CLS_OPCOES = [
  { valor: 'composicao', rotulo: 'Composição', cod: '◆' },
  { valor: 'agregacao', rotulo: 'Agregação', cod: '◇' },
  { valor: 'heranca', rotulo: 'Herança', cod: '▷' },
];

// ---------- Dados da Etapa 4: Ponte UML -> Banco de Dados ----------
const BD_ITENS = [
  {
    id: 'fk_1n',
    titulo: '(a) Relação 1 : N entre Cliente e Pedido',
    pergunta: 'Um cliente pode fazer vários pedidos, mas cada pedido pertence a um único cliente. Em qual tabela deve entrar a chave estrangeira cliente_id?',
    correta: 'pedidos',
    opcoes: [
      { valor: 'clientes', rotulo: 'Na tabela clientes' },
      { valor: 'pedidos', rotulo: 'Na tabela pedidos' },
      { valor: 'ambas', rotulo: 'Em ambas as tabelas' },
    ],
    motivo: 'Em relações 1:N, a chave estrangeira sempre entra na tabela do lado N (pedidos), evitando repetir linhas de cliente.',
  },
  {
    id: 'nn_matriculas',
    titulo: '(b) Relação N : N entre Aluno e Curso',
    pergunta: 'Um aluno pode se matricular em vários cursos e cada curso possui vários alunos. O que precisa ser criado no banco relacional?',
    correta: 'intermediaria',
    opcoes: [
      { valor: 'coluna_alunos', rotulo: 'Apenas uma coluna curso_id dentro da tabela alunos' },
      { valor: 'intermediaria', rotulo: 'Uma tabela intermediária matriculas com duas FKs (aluno_id e curso_id)' },
      { valor: 'texto_cursos', rotulo: 'Uma coluna de texto com IDs separados por vírgula em cursos' },
    ],
    motivo: 'Relações N:N exigem uma tabela associativa (matriculas) contendo duas chaves estrangeiras (aluno_id e curso_id).',
  },
];

// ---------- Dados da Etapa 5: Diagrama de Estados ----------
const EST_ITENS = [
  {
    id: 't1',
    transicao: 'Aguardando Pagamento -> Pago',
    contexto: 'O gateway de pagamento confirmou a liquidação do boleto ou cartão.',
    correta: 'valida',
    motivo: 'A transição segue o fluxo previsto no diagrama após a confirmação financeira.',
  },
  {
    id: 't2',
    transicao: 'Entregue -> Aguardando Pagamento',
    contexto: 'Um operador tentou reabrir a cobrança de um pedido que já foi entregue ao cliente.',
    correta: 'bloquear',
    motivo: 'Entregue é um estado final do ciclo do pedido; voltar para Aguardando Pagamento viola a máquina de estados e deve ser bloqueado.',
  },
  {
    id: 't3',
    transicao: 'Criado -> Cancelado',
    contexto: 'O cliente desistiu da compra logo após gerar o pedido, antes de iniciar o pagamento.',
    correta: 'valida',
    motivo: 'Pedidos recém-criados podem ser cancelados diretamente antes de seguir para envio.',
  },
];

const EST_OPCOES = [
  { valor: 'valida', rotulo: 'Transição válida', cod: 'OK' },
  { valor: 'bloquear', rotulo: 'Bloquear transição', cod: 'BLOQ' },
];

// ---------- Dados da Etapa 6: Sequencia PIX ----------
const SEQ_ITENS = [
  {
    id: 'post_pedido',
    chamada: 'Frontend -> API: POST /pedidos',
    contexto: 'O cliente clicou em pagar com PIX e a interface aguarda o retorno com o identificador do pedido e o código para exibição imediata.',
    correta: 'sincrona',
    motivo: 'O Frontend precisa esperar a resposta da API para mostrar o QR Code na tela ao cliente, caracterizando uma chamada síncrona.',
  },
  {
    id: 'gerar_qr',
    chamada: 'API -> Gateway: gerar QR Code',
    contexto: 'A API solicita ao gateway de pagamento a criação da cobrança PIX e aguarda o payload copia-e-cola para devolver na mesma requisição.',
    correta: 'sincrona',
    motivo: 'A API depende do QR Code retornado imediatamente pelo gateway para concluir a resposta do POST /pedidos (chamada síncrona).',
  },
  {
    id: 'webhook_pix',
    chamada: 'Gateway -> API: webhook de confirmação depois',
    contexto: 'Minutos depois, quando o cliente paga no app do banco, o gateway dispara uma notificação de evento para avisar a API.',
    correta: 'assincrona',
    motivo: 'A confirmação do pagamento acontece fora do ciclo da requisição inicial, via notificação orientada a evento (assíncrona).',
  },
];

const SEQ_OPCOES = [
  { valor: 'sincrona', rotulo: 'Síncrona (espera resposta)', cod: 'SYNC' },
  { valor: 'assincrona', rotulo: 'Assíncrona (evento em fila/webhook)', cod: 'ASYNC' },
];

// ---------- Dados da Etapa 7: Gestao de Projeto ----------
const GEST_ITENS = [
  {
    id: 'wip',
    cenario: '9 tarefas em "Fazendo" ao mesmo tempo',
    contexto: 'O quadro da equipe está cheio de cards iniciados, ninguém termina nada no prazo e os bloqueios só aumentam.',
    correta: 'wip',
    motivo: 'Excesso de trabalho em paralelo gera gargalo e troca constante de contexto; o remédio direto é aplicar limite de WIP no Kanban.',
  },
  {
    id: 'backlog',
    cenario: 'Cliente pedindo 4 telas novas no meio da Sprint',
    contexto: 'A equipe já assumiu o compromisso da Sprint atual, mas o solicitante quer encaixar 4 telas extras imediatamente.',
    correta: 'backlog',
    motivo: 'No Scrum, novas demandas descobertas no meio da Sprint entram no Product Backlog para priorização e planejamento da próxima Sprint.',
  },
  {
    id: 'debito',
    cenario: 'Equipe copiando código sem testes para entregar hoje',
    contexto: 'Para bater um prazo urgente, o time duplicou lógica crítica sem cobertura de testes automatizados e deixou atalhos no código.',
    correta: 'debito',
    motivo: 'Atalhos técnicos conscientes acumulam juros de manutenção; é preciso registrar e planejar o pagamento desse Débito Técnico.',
  },
];

const GEST_OPCOES = [
  { valor: 'wip', rotulo: 'Aplicar limite de WIP no Kanban', cod: 'WIP' },
  { valor: 'backlog', rotulo: 'Colocar no Backlog para próxima Sprint', cod: 'BACKLOG' },
  { valor: 'debito', rotulo: 'Registrar e pagar Débito Técnico', cod: 'DÉBITO' },
];

// ---------- Geradores de SVG ao vivo ----------

function svgCasosDeUso(respostas, validado) {
  const rAuth = respostas.auth || '';
  const rCupom = respostas.cupom || '';

  const corLinha = (id, escolhida, correta) => {
    if (!validado) return escolhida ? '#5753c9' : '#7b7e92';
    return escolhida === correta ? '#3f9b5a' : '#c8423a';
  };

  const cAuth = corLinha('auth', rAuth, 'include');
  const cCupom = corLinha('cupom', rCupom, 'extend');

  // Direcao da seta UML conforme a escolha validada (ou preview apos validar):
  // include: base (Finalizar Compra) -> incluido (Autenticar Usuario)
  // extend: extensao (Aplicar Cupom) -> base (Finalizar Compra)
  const labelAuth = validado
    ? (rAuth === 'include' ? '<<include>>' : '<<extend>>')
    : (rAuth ? `<<${rAuth}>> (pendente)` : '<< ? >>');

  const labelCupom = validado
    ? (rCupom === 'extend' ? '<<extend>>' : '<<include>>')
    : (rCupom ? `<<${rCupom}>> (pendente)` : '<< ? >>');

  const setaAuth = validado
    ? (rAuth === 'include'
      ? '<line x1="338" y1="126" x2="468" y2="80" stroke="' + cAuth + '" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#uml-arrow-auth)" />'
      : '<line x1="468" y1="80" x2="338" y2="126" stroke="' + cAuth + '" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#uml-arrow-auth)" />')
    : '<line x1="338" y1="126" x2="468" y2="80" stroke="' + cAuth + '" stroke-width="1.8" stroke-dasharray="5 5" />';

  const setaCupom = validado
    ? (rCupom === 'extend'
      ? '<line x1="468" y1="210" x2="338" y2="164" stroke="' + cCupom + '" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#uml-arrow-cupom)" />'
      : '<line x1="338" y1="164" x2="468" y2="210" stroke="' + cCupom + '" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#uml-arrow-cupom)" />')
    : '<line x1="338" y1="164" x2="468" y2="210" stroke="' + cCupom + '" stroke-width="1.8" stroke-dasharray="5 5" />';

  return `
    <svg class="uml-svg" viewBox="0 0 700 280" role="img" aria-label="Diagrama de Casos de Uso do E-commerce">
      <defs>
        <marker id="uml-arrow-auth" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M1 1.5 L8.5 5 L1 8.5" fill="none" stroke="${cAuth}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        </marker>
        <marker id="uml-arrow-cupom" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M1 1.5 L8.5 5 L1 8.5" fill="none" stroke="${cCupom}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        </marker>
      </defs>

      <!-- Fronteira do sistema -->
      <rect x="145" y="18" width="535" height="244" rx="12" fill="#fffdf8" stroke="#23263a" stroke-width="1.6" />
      <text x="163" y="40" font-size="12" font-weight="700" fill="#5d6070" class="uml-svg-mono">SISTEMA: LOJA ONLINE</text>

      <!-- Ator Cliente -->
      <g stroke="#23263a" stroke-width="2" fill="none" stroke-linecap="round">
        <circle cx="66" cy="112" r="14" fill="#f5c84b" />
        <line x1="66" y1="126" x2="66" y2="168" />
        <line x1="42" y1="142" x2="90" y2="142" />
        <line x1="66" y1="168" x2="46" y2="196" />
        <line x1="66" y1="168" x2="86" y2="196" />
      </g>
      <text x="66" y="216" text-anchor="middle" font-size="13" font-weight="700" fill="#23263a">Cliente</text>

      <!-- Associacao ator -> caso de uso base -->
      <line x1="94" y1="145" x2="184" y2="145" stroke="#23263a" stroke-width="1.8" />

      <!-- Caso de uso base -->
      <ellipse cx="266" cy="145" rx="82" ry="34" fill="#efedfb" stroke="#5753c9" stroke-width="2" />
      <text x="266" y="142" text-anchor="middle" font-size="13.5" font-weight="700" fill="#23263a">Finalizar</text>
      <text x="266" y="159" text-anchor="middle" font-size="13.5" font-weight="700" fill="#23263a">Compra</text>

      <!-- Caso de uso 1: Autenticar Usuario -->
      <ellipse cx="556" cy="76" rx="92" ry="30" fill="#fffdf8" stroke="${cAuth}" stroke-width="1.8" />
      <text x="556" y="73" text-anchor="middle" font-size="13" font-weight="700" fill="#23263a">Autenticar</text>
      <text x="556" y="89" text-anchor="middle" font-size="13" font-weight="700" fill="#23263a">Usuário</text>

      <!-- Caso de uso 2: Aplicar Cupom -->
      <ellipse cx="556" cy="214" rx="96" ry="32" fill="#fffdf8" stroke="${cCupom}" stroke-width="1.8" />
      <text x="556" y="210" text-anchor="middle" font-size="12.5" font-weight="700" fill="#23263a">Aplicar Cupom</text>
      <text x="556" y="226" text-anchor="middle" font-size="12.5" font-weight="700" fill="#23263a">de Desconto</text>

      <!-- Conexoes dinamicas -->
      ${setaAuth}
      <rect x="358" y="69" width="112" height="22" rx="6" fill="#fffdf8" stroke="${cAuth}" stroke-width="1.2" />
      <text x="414" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="${cAuth}" class="uml-svg-mono">${esc(labelAuth)}</text>

      ${setaCupom}
      <rect x="358" y="198" width="112" height="22" rx="6" fill="#fffdf8" stroke="${cCupom}" stroke-width="1.2" />
      <text x="414" y="213" text-anchor="middle" font-size="11" font-weight="700" fill="${cCupom}" class="uml-svg-mono">${esc(labelCupom)}</text>
    </svg>
  `;
}

function desenharCaixaClasse(x, y, w, titulo, attrs, metodos, corBorda = '#23263a') {
  return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="82" rx="7" fill="#fffdf8" stroke="${corBorda}" stroke-width="1.6" />
      <rect x="${x}" y="${y}" width="${w}" height="24" rx="6" fill="#23263a" />
      <rect x="${x}" y="${y + 18}" width="${w}" height="6" fill="#23263a" />
      <text x="${x + w / 2}" y="${y + 16}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff" class="uml-svg-mono">${esc(titulo)}</text>
      <line x1="${x}" y1="${y + 54}" x2="${x + w}" y2="${y + 54}" stroke="#ddd5c4" stroke-width="1.2" />
      <text x="${x + 10}" y="${y + 42}" font-size="11" fill="#23263a" class="uml-svg-mono">${esc(attrs)}</text>
      <text x="${x + 10}" y="${y + 71}" font-size="11" fill="#5d6070" class="uml-svg-mono">${esc(metodos)}</text>
    </g>
  `;
}

function desenharConectorClasse(y, escolha, correta, validado, multEsq, multDir) {
  const x1 = 210;
  const x2 = 490;
  const cor = !validado
    ? (escolha ? '#5753c9' : '#7b7e92')
    : (escolha === correta ? '#3f9b5a' : '#c8423a');

  if (!validado || !escolha) {
    const rotulo = escolha
      ? (escolha === 'composicao' ? 'Composição (pendente)' : escolha === 'agregacao' ? 'Agregação (pendente)' : 'Herança (pendente)')
      : 'escolha abaixo';
    return `
      <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${cor}" stroke-width="1.8" stroke-dasharray="5 5" />
      <rect x="282" y="${y - 12}" width="136" height="24" rx="6" fill="#fffdf8" stroke="${cor}" stroke-width="1.2" />
      <text x="350" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="${cor}" class="uml-svg-mono">${esc(rotulo)}</text>
    `;
  }

  let simbolo = '';
  let linha = `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${cor}" stroke-width="2.2" />`;
  let texto = '';
  let mults = '';

  if (escolha === 'composicao') {
    // Losango preenchido no lado esquerdo (todo)
    linha = `<line x1="${x1 + 22}" y1="${y}" x2="${x2}" y2="${y}" stroke="${cor}" stroke-width="2.2" />`;
    simbolo = `<polygon points="${x1},${y} ${x1 + 11},${y - 8} ${x1 + 22},${y} ${x1 + 11},${y + 8}" fill="${cor}" stroke="${cor}" stroke-width="1.6" />`;
    texto = 'Composição ◆';
    mults = `<text x="${x1 + 28}" y="${y - 9}" font-size="11" font-weight="700" fill="${cor}" class="uml-svg-mono">${esc(multEsq)}</text>
             <text x="${x2 - 28}" y="${y - 9}" font-size="11" font-weight="700" fill="${cor}" class="uml-svg-mono">${esc(multDir)}</text>`;
  } else if (escolha === 'agregacao') {
    // Losango vazado no lado esquerdo (todo)
    linha = `<line x1="${x1 + 22}" y1="${y}" x2="${x2}" y2="${y}" stroke="${cor}" stroke-width="2.2" />`;
    simbolo = `<polygon points="${x1},${y} ${x1 + 11},${y - 8} ${x1 + 22},${y} ${x1 + 11},${y + 8}" fill="#fffdf8" stroke="${cor}" stroke-width="2" />`;
    texto = 'Agregação ◇';
    mults = `<text x="${x1 + 28}" y="${y - 9}" font-size="11" font-weight="700" fill="${cor}" class="uml-svg-mono">${esc(multEsq)}</text>
             <text x="${x2 - 28}" y="${y - 9}" font-size="11" font-weight="700" fill="${cor}" class="uml-svg-mono">${esc(multDir)}</text>`;
  } else if (escolha === 'heranca') {
    // Triangulo vazado apontando para a superclasse (lado direito)
    linha = `<line x1="${x1}" y1="${y}" x2="${x2 - 16}" y2="${y}" stroke="${cor}" stroke-width="2.2" />`;
    simbolo = `<polygon points="${x2},${y} ${x2 - 16},${y - 9} ${x2 - 16},${y + 9}" fill="#fffdf8" stroke="${cor}" stroke-width="2" />`;
    texto = 'Herança ▷';
  }

  return `
    ${linha}
    ${simbolo}
    ${mults}
    <rect x="290" y="${y - 12}" width="120" height="24" rx="6" fill="#fffdf8" stroke="${cor}" stroke-width="1.3" />
    <text x="350" y="${y + 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${cor}" class="uml-svg-mono">${esc(texto)}</text>
  `;
}

function svgClasses(respostas, validado) {
  return `
    <svg class="uml-svg" viewBox="0 0 700 326" role="img" aria-label="Diagrama de Classes UML com três pares">
      ${desenharCaixaClasse(20, 18, 190, 'Pedido', '+ id: int, data: Date', '+ calcularTotal()')}
      ${desenharCaixaClasse(490, 18, 190, 'ItemPedido', '+ qtd: int, preco: num', '+ subtotal()')}
      ${desenharConectorClasse(59, respostas.pedido_item, 'composicao', validado, '1', '1..*')}

      ${desenharCaixaClasse(20, 122, 190, 'ClientePF', '+ cpf: string', '+ validarCPF()')}
      ${desenharCaixaClasse(490, 122, 190, 'Pessoa', '+ nome, email: string', '+ contato()')}
      ${desenharConectorClasse(163, respostas.pf_pessoa, 'heranca', validado, '', '')}

      ${desenharCaixaClasse(20, 226, 190, 'Equipe', '+ nome: string', '+ listarMembros()')}
      ${desenharCaixaClasse(490, 226, 190, 'Analista', '+ registro: string', '+ avaliarEscopo()')}
      ${desenharConectorClasse(267, respostas.equipe_analista, 'agregacao', validado, '0..*', '1..*')}
    </svg>
  `;
}

function svgPonteBd() {
  return `
    <svg class="uml-svg" viewBox="0 0 700 185" role="img" aria-label="Relações de classes UML para mapeamento relacional">
      <!-- Relacao 1: Cliente 1 -- 0..* Pedido -->
      <text x="20" y="24" font-size="11.5" font-weight="700" fill="#5753c9" class="uml-svg-mono">RELAÇÃO A (1 para N)</text>
      <rect x="20" y="34" width="160" height="48" rx="7" fill="#fffdf8" stroke="#23263a" stroke-width="1.6" />
      <text x="100" y="63" text-anchor="middle" font-size="14" font-weight="700" fill="#23263a" class="uml-svg-mono">Cliente</text>

      <line x1="180" y1="58" x2="520" y2="58" stroke="#23263a" stroke-width="2" />
      <text x="192" y="49" font-size="12" font-weight="700" fill="#5753c9" class="uml-svg-mono">1</text>
      <text x="482" y="49" font-size="12" font-weight="700" fill="#5753c9" class="uml-svg-mono">0..*</text>
      <rect x="308" y="46" width="84" height="22" rx="6" fill="#f5c84b" stroke="#23263a" stroke-width="1.2" />
      <text x="350" y="61" text-anchor="middle" font-size="11" font-weight="700" fill="#23263a" class="uml-svg-mono">realiza</text>

      <rect x="520" y="34" width="160" height="48" rx="7" fill="#fffdf8" stroke="#23263a" stroke-width="1.6" />
      <text x="600" y="63" text-anchor="middle" font-size="14" font-weight="700" fill="#23263a" class="uml-svg-mono">Pedido</text>

      <!-- Relacao 2: Aluno 0..* -- 0..* Curso -->
      <text x="20" y="114" font-size="11.5" font-weight="700" fill="#5753c9" class="uml-svg-mono">RELAÇÃO B (N para N)</text>
      <rect x="20" y="124" width="160" height="48" rx="7" fill="#fffdf8" stroke="#23263a" stroke-width="1.6" />
      <text x="100" y="153" text-anchor="middle" font-size="14" font-weight="700" fill="#23263a" class="uml-svg-mono">Aluno</text>

      <line x1="180" y1="148" x2="520" y2="148" stroke="#23263a" stroke-width="2" />
      <text x="190" y="139" font-size="12" font-weight="700" fill="#5753c9" class="uml-svg-mono">0..*</text>
      <text x="482" y="139" font-size="12" font-weight="700" fill="#5753c9" class="uml-svg-mono">0..*</text>
      <rect x="298" y="136" width="104" height="22" rx="6" fill="#efedfb" stroke="#5753c9" stroke-width="1.2" />
      <text x="350" y="151" text-anchor="middle" font-size="11" font-weight="700" fill="#5753c9" class="uml-svg-mono">matricula-se</text>

      <rect x="520" y="124" width="160" height="48" rx="7" fill="#fffdf8" stroke="#23263a" stroke-width="1.6" />
      <text x="600" y="153" text-anchor="middle" font-size="14" font-weight="700" fill="#23263a" class="uml-svg-mono">Curso</text>
    </svg>
  `;
}

function svgEstados(respostas, validado) {
  const corT1 = validado ? (respostas.t1 === 'valida' ? '#3f9b5a' : '#c8423a') : '#23263a';
  const corT3 = validado ? (respostas.t3 === 'valida' ? '#3f9b5a' : '#c8423a') : '#23263a';
  const mostraBloqueio = validado;

  return `
    <svg class="uml-svg" viewBox="0 0 740 236" role="img" aria-label="Diagrama de Estados do Pedido">
      <defs>
        <marker id="st-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#23263a" />
        </marker>
        <marker id="st-arr-t1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="${corT1}" />
        </marker>
        <marker id="st-arr-t3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="${corT3}" />
        </marker>
        <marker id="st-arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#c8423a" />
        </marker>
      </defs>

      <!-- Estado inicial -->
      <circle cx="26" cy="78" r="9" fill="#23263a" />
      <line x1="35" y1="78" x2="62" y2="78" stroke="#23263a" stroke-width="1.8" marker-end="url(#st-arr)" />

      <!-- Criado -->
      <rect x="66" y="56" width="82" height="44" rx="12" fill="#fffdf8" stroke="#23263a" stroke-width="1.8" />
      <text x="107" y="83" text-anchor="middle" font-size="13" font-weight="700" fill="#23263a">Criado</text>

      <!-- Criado -> Aguardando Pagamento -->
      <line x1="148" y1="78" x2="184" y2="78" stroke="#23263a" stroke-width="1.8" marker-end="url(#st-arr)" />

      <!-- Aguardando Pagamento -->
      <rect x="188" y="52" width="132" height="52" rx="12" fill="#fff8df" stroke="#23263a" stroke-width="1.8" />
      <text x="254" y="75" text-anchor="middle" font-size="12" font-weight="700" fill="#23263a">Aguardando</text>
      <text x="254" y="91" text-anchor="middle" font-size="12" font-weight="700" fill="#23263a">Pagamento</text>

      <!-- Aguardando Pagamento -> Pago (T1) -->
      <line x1="320" y1="78" x2="364" y2="78" stroke="${corT1}" stroke-width="${validado ? '2.6' : '1.8'}" marker-end="url(#st-arr-t1)" />

      <!-- Pago -->
      <rect x="368" y="56" width="76" height="44" rx="12" fill="#efedfb" stroke="#5753c9" stroke-width="1.8" />
      <text x="406" y="83" text-anchor="middle" font-size="13" font-weight="700" fill="#23263a">Pago</text>

      <!-- Pago -> Enviado -->
      <line x1="444" y1="78" x2="478" y2="78" stroke="#23263a" stroke-width="1.8" marker-end="url(#st-arr)" />

      <!-- Enviado -->
      <rect x="482" y="56" width="84" height="44" rx="12" fill="#fffdf8" stroke="#23263a" stroke-width="1.8" />
      <text x="524" y="83" text-anchor="middle" font-size="13" font-weight="700" fill="#23263a">Enviado</text>

      <!-- Enviado -> Entregue -->
      <line x1="566" y1="78" x2="596" y2="78" stroke="#23263a" stroke-width="1.8" marker-end="url(#st-arr)" />

      <!-- Entregue -->
      <rect x="600" y="56" width="88" height="44" rx="12" fill="#e3f5e8" stroke="#3f9b5a" stroke-width="2" />
      <text x="644" y="83" text-anchor="middle" font-size="13" font-weight="700" fill="#1f6b36">Entregue</text>

      <!-- Estado final (duplo circulo) -->
      <line x1="688" y1="78" x2="706" y2="78" stroke="#23263a" stroke-width="1.6" />
      <circle cx="718" cy="78" r="10" fill="#fffdf8" stroke="#23263a" stroke-width="1.8" />
      <circle cx="718" cy="78" r="5.5" fill="#23263a" />

      <!-- Cancelado (abaixo) -->
      <rect x="148" y="168" width="112" height="42" rx="12" fill="#fdeeed" stroke="#c8423a" stroke-width="1.8" />
      <text x="204" y="194" text-anchor="middle" font-size="13" font-weight="700" fill="#9e2720">Cancelado</text>

      <!-- Criado -> Cancelado (T3) -->
      <path d="M 107 100 L 107 189 L 144 189" fill="none" stroke="${corT3}" stroke-width="${validado ? '2.5' : '1.8'}" marker-end="url(#st-arr-t3)" />

      <!-- Aguardando Pagamento -> Cancelado -->
      <line x1="234" y1="104" x2="218" y2="164" stroke="#23263a" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#st-arr)" />

      ${mostraBloqueio ? `
        <!-- Transicao invalida destacada: Entregue -> Aguardando Pagamento -->
        <path d="M 644 52 C 620 6, 286 6, 254 48" fill="none" stroke="#c8423a" stroke-width="2.2" stroke-dasharray="6 4" marker-end="url(#st-arr-red)" />
        <rect x="382" y="10" width="154" height="22" rx="6" fill="#fdeeed" stroke="#c8423a" stroke-width="1.3" />
        <text x="459" y="25" text-anchor="middle" font-size="11" font-weight="700" fill="#9e2720" class="uml-svg-mono">X BLOQUEADA</text>
      ` : ''}
    </svg>
  `;
}

function svgSequenciaPix(respostas, validado) {
  const corItem = (id, correta) => {
    const escAtual = respostas[id] || '';
    if (!validado) return escAtual ? '#5753c9' : '#7b7e92';
    return escAtual === correta ? '#3f9b5a' : '#c8423a';
  };

  const c1 = corItem('post_pedido', 'sincrona');
  const c2 = corItem('gerar_qr', 'sincrona');
  const c3 = corItem('webhook_pix', 'assincrona');

  const tagTipo = (id) => {
    const v = respostas[id];
    if (!v) return '?';
    return v === 'sincrona' ? 'SYNC' : 'ASYNC';
  };

  return `
    <svg class="uml-svg" viewBox="0 0 720 296" role="img" aria-label="Diagrama de Sequência do pagamento via PIX">
      <defs>
        <marker id="seq-arr-1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="${c1}" />
        </marker>
        <marker id="seq-arr-2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="${c2}" />
        </marker>
        <marker id="seq-arr-3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M1 1.5 L8.5 5 L1 8.5" fill="none" stroke="${c3}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </marker>
        <marker id="seq-arr-ret" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M1 1.5 L8.5 5 L1 8.5" fill="none" stroke="#7b7e92" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        </marker>
      </defs>

      <!-- Participantes -->
      <rect x="40" y="16" width="140" height="38" rx="8" fill="#fffdf8" stroke="#23263a" stroke-width="1.8" />
      <text x="110" y="40" text-anchor="middle" font-size="13" font-weight="700" fill="#23263a" class="uml-svg-mono">Frontend</text>

      <rect x="290" y="16" width="140" height="38" rx="8" fill="#efedfb" stroke="#5753c9" stroke-width="1.8" />
      <text x="360" y="40" text-anchor="middle" font-size="13" font-weight="700" fill="#23263a" class="uml-svg-mono">API Loja</text>

      <rect x="540" y="16" width="140" height="38" rx="8" fill="#fff8df" stroke="#23263a" stroke-width="1.8" />
      <text x="610" y="40" text-anchor="middle" font-size="13" font-weight="700" fill="#23263a" class="uml-svg-mono">Gateway PIX</text>

      <!-- Linhas de vida -->
      <line x1="110" y1="54" x2="110" y2="278" stroke="#9b9eb0" stroke-width="1.6" stroke-dasharray="6 4" />
      <line x1="360" y1="54" x2="360" y2="278" stroke="#9b9eb0" stroke-width="1.6" stroke-dasharray="6 4" />
      <line x1="610" y1="54" x2="610" y2="278" stroke="#9b9eb0" stroke-width="1.6" stroke-dasharray="6 4" />

      <!-- Barras de ativacao -->
      <rect x="105" y="80" width="10" height="106" rx="3" fill="#efedfb" stroke="#5753c9" stroke-width="1.2" />
      <rect x="355" y="88" width="10" height="92" rx="3" fill="#efedfb" stroke="#5753c9" stroke-width="1.2" />
      <rect x="605" y="114" width="10" height="44" rx="3" fill="#fff8df" stroke="#d99b00" stroke-width="1.2" />
      <rect x="355" y="232" width="10" height="32" rx="3" fill="#e3f5e8" stroke="#3f9b5a" stroke-width="1.2" />

      <!-- Chamada 1: Frontend -> API POST /pedidos -->
      <line x1="116" y1="94" x2="352" y2="94" stroke="${c1}" stroke-width="2.2" marker-end="url(#seq-arr-1)" />
      <text x="234" y="86" text-anchor="middle" font-size="11.5" font-weight="700" fill="${c1}" class="uml-svg-mono">1. POST /pedidos [${esc(tagTipo('post_pedido'))}]</text>

      <!-- Chamada 2: API -> Gateway gerar QR Code -->
      <line x1="366" y1="122" x2="602" y2="122" stroke="${c2}" stroke-width="2.2" marker-end="url(#seq-arr-2)" />
      <text x="484" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="${c2}" class="uml-svg-mono">2. gerar QR Code [${esc(tagTipo('gerar_qr'))}]</text>

      <!-- Retornos sincronos -->
      <line x1="604" y1="150" x2="368" y2="150" stroke="#7b7e92" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#seq-arr-ret)" />
      <text x="484" y="144" text-anchor="middle" font-size="10.5" fill="#5d6070" class="uml-svg-mono">payload QR Code</text>

      <line x1="354" y1="174" x2="118" y2="174" stroke="#7b7e92" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#seq-arr-ret)" />
      <text x="234" y="168" text-anchor="middle" font-size="10.5" fill="#5d6070" class="uml-svg-mono">201 Created + QR Code</text>

      <!-- Separador de tempo -->
      <rect x="215" y="196" width="290" height="22" rx="11" fill="#f6f1e6" stroke="#d5ccb8" stroke-width="1.2" />
      <text x="360" y="211" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5d6070" class="uml-svg-mono">... cliente paga o PIX minutos depois ...</text>

      <!-- Chamada 3: Gateway -> API webhook -->
      <line x1="604" y1="244" x2="368" y2="244" stroke="${c3}" stroke-width="2.2" stroke-dasharray="6 4" marker-end="url(#seq-arr-3)" />
      <text x="484" y="236" text-anchor="middle" font-size="11.5" font-weight="700" fill="${c3}" class="uml-svg-mono">3. webhook confirmação [${esc(tagTipo('webhook_pix'))}]</text>
    </svg>
  `;
}

function renderPreviaSql() {
  return `
    <div class="uml-sql-preview">
      <div class="uml-sql-preview-tit">
        <strong>Prévia visual das tabelas SQL geradas</strong>
        <span>Mapeamento validado</span>
      </div>
      <div class="uml-tabelas-grid">
        <div class="uml-tabela-box">
          <div class="uml-tabela-cab"><span>clientes</span><span>1</span></div>
          <ul class="uml-tabela-cols">
            <li><span>id INT</span><span class="uml-col-chave pk">PK</span></li>
            <li><span>nome TEXT</span></li>
            <li><span>email TEXT</span></li>
          </ul>
        </div>
        <div class="uml-tabela-box destaque">
          <div class="uml-tabela-cab"><span>pedidos</span><span>N</span></div>
          <ul class="uml-tabela-cols">
            <li><span>id INT</span><span class="uml-col-chave pk">PK</span></li>
            <li><span>cliente_id INT</span><span class="uml-col-chave fk">FK</span></li>
            <li><span>total NUMERIC</span></li>
          </ul>
        </div>
        <div class="uml-tabela-box">
          <div class="uml-tabela-cab"><span>alunos</span><span>N</span></div>
          <ul class="uml-tabela-cols">
            <li><span>id INT</span><span class="uml-col-chave pk">PK</span></li>
            <li><span>nome TEXT</span></li>
          </ul>
        </div>
        <div class="uml-tabela-box destaque">
          <div class="uml-tabela-cab"><span>matriculas</span><span>N:N</span></div>
          <ul class="uml-tabela-cols">
            <li><span>aluno_id INT</span><span class="uml-col-chave fk">FK</span></li>
            <li><span>curso_id INT</span><span class="uml-col-chave fk">FK</span></li>
            <li><span>data_inicio DATE</span></li>
          </ul>
        </div>
        <div class="uml-tabela-box">
          <div class="uml-tabela-cab"><span>cursos</span><span>N</span></div>
          <ul class="uml-tabela-cols">
            <li><span>id INT</span><span class="uml-col-chave pk">PK</span></li>
            <li><span>titulo TEXT</span></li>
          </ul>
        </div>
      </div>
      <pre class="uml-sql-code">CREATE TABLE pedidos (
  id INT PRIMARY KEY,
  cliente_id INT NOT NULL REFERENCES clientes(id),
  total NUMERIC(10, 2)
);

CREATE TABLE matriculas (
  aluno_id INT NOT NULL REFERENCES alunos(id),
  curso_id INT NOT NULL REFERENCES cursos(id),
  PRIMARY KEY (aluno_id, curso_id)
);</pre>
    </div>
  `;
}

function criarEstadoInicial() {
  return {
    etapaAtiva: 'req',
    concluidas: {
      req: false,
      uc: false,
      cls: false,
      bd: false,
      est: false,
      seq: false,
      gest: false,
    },
    respostas: {
      req: {},
      uc: {},
      cls: {},
      bd: {},
      est: {},
      seq: {},
      gest: {},
    },
    validado: {
      req: false,
      uc: false,
      cls: false,
      bd: false,
      est: false,
      seq: false,
      gest: false,
    },
    feedback: {
      req: null,
      uc: null,
      cls: null,
      bd: null,
      est: null,
      seq: null,
      gest: null,
    },
  };
}

function montarInstancia(container) {
  let estado = criarEstadoInicial();

  const contarConcluidas = () => Object.values(estado.concluidas).filter(Boolean).length;

  function definirResposta(etapaId, itemId, valor) {
    estado.respostas[etapaId][itemId] = valor;
    // Ao alterar uma escolha, limpa validacao anterior daquela etapa para novo teste
    if (estado.validado[etapaId]) {
      estado.validado[etapaId] = false;
      estado.feedback[etapaId] = null;
    }
    render();
  }

  function validarEtapa(etapaId) {
    const resp = estado.respostas[etapaId];
    let itens = [];

    if (etapaId === 'req') itens = REQ_ITENS;
    if (etapaId === 'uc') itens = UC_ITENS;
    if (etapaId === 'cls') itens = CLS_ITENS;
    if (etapaId === 'bd') itens = BD_ITENS;
    if (etapaId === 'est') itens = EST_ITENS;
    if (etapaId === 'seq') itens = SEQ_ITENS;
    if (etapaId === 'gest') itens = GEST_ITENS;

    const faltando = itens.filter((it) => !resp[it.id]);
    if (faltando.length > 0) {
      estado.validado[etapaId] = false;
      estado.feedback[etapaId] = {
        tipo: 'erro',
        titulo: 'Complete todas as escolhas antes de validar',
        texto: `Faltam ${faltando.length} item(ns) para classificar nesta etapa.`,
      };
      render();
      return;
    }

    estado.validado[etapaId] = true;
    const erros = itens.filter((it) => resp[it.id] !== it.correta);

    if (erros.length === 0) {
      estado.concluidas[etapaId] = true;
      const resumoOk = {
        req: 'Excelente! Você separou corretamente ações do software (RF), critérios de qualidade técnica (RNF) e políticas comerciais da empresa (RN).',
        uc: 'Correto! O diagrama agora mostra <<include>> saindo do caso base para a autenticação obrigatória e <<extend>> entrando no caso base a partir do cupom opcional.',
        cls: 'Perfeito! Os símbolos UML foram desenhados corretamente: Composição (losango preenchido), Herança (triângulo vazado) e Agregação (losango vazado).',
        bd: 'Mapeamento aprovado! A chave estrangeira cliente_id vai para o lado N (pedidos) e a relação N:N ganha a tabela associativa matriculas com duas FKs.',
        est: 'Máquina de estados validada! As transições legais foram confirmadas e a reabertura indevida de um pedido já Entregue foi bloqueada.',
        seq: 'Sequência PIX validada! A criação do pedido e do QR Code ocorrem de forma síncrona, enquanto a confirmação bancária chega depois de forma assíncrona via webhook.',
        gest: 'Diagnóstico ágil aprovado! Você aplicou limite de WIP no Kanban, protegeu a Sprint jogando escopo novo para o Backlog e endereçou o Débito Técnico.',
      };
      estado.feedback[etapaId] = {
        tipo: 'ok',
        titulo: 'Etapa concluída com sucesso!',
        texto: resumoOk[etapaId],
      };
    } else {
      estado.concluidas[etapaId] = false;
      const primeiroErro = erros[0];
      estado.feedback[etapaId] = {
        tipo: 'erro',
        titulo: `${erros.length} ponto(s) precisam de revisão`,
        texto: `Revise os cards marcados em vermelho. Pista sobre o primeiro ajuste: ${primeiroErro.motivo}`,
      };
    }
    render();
  }

  function renderEtapaReq() {
    const resp = estado.respostas.req;
    const val = estado.validado.req;

    const cards = REQ_ITENS.map((it, idx) => {
      const escAtual = resp[it.id] || '';
      const classeStatus = val ? (escAtual === it.correta ? 'ok' : 'erro') : '';
      const badgeStatus = val
        ? `<span class="uml-card-status ${classeStatus}">${escAtual === it.correta ? 'Correto' : 'Revisar'}</span>`
        : '';

      const botoes = REQ_OPCOES.map((op) => `
        <button
          type="button"
          class="uml-opcao-btn"
          data-etapa="req"
          data-item="${it.id}"
          data-valor="${op.valor}"
          aria-pressed="${escAtual === op.valor ? 'true' : 'false'}"
        >
          <span class="uml-opcao-cod">${op.cod}</span>
          <span>${esc(op.rotulo)}</span>
        </button>
      `).join('');

      return `
        <div class="uml-card ${classeStatus}">
          <div class="uml-card-topo">
            <span class="uml-card-indice">Frase ${idx + 1}</span>
            <div class="uml-card-texto">"${esc(it.frase)}"</div>
            ${badgeStatus}
          </div>
          <div class="uml-opcoes" role="group" aria-label="Classificação da frase ${idx + 1}">
            ${botoes}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="uml-etapa-cab">
        <span class="uml-etapa-tag">Etapa 1 de ${ETAPAS.length}${renderBadgeNivel('Base')}</span>
        <h3>Requisitos: RF, RNF e Regras de Negócio</h3>
        <p>Durante a reunião inicial de uma loja online, o cliente enviou 4 frases. Classifique cada uma no tipo correto para fechar o escopo.</p>
      </div>
      <div class="uml-lista-cards">${cards}</div>
      <details class="sim-dica-box">
        <summary>Ver dica</summary>
        <p>Observe o papel de cada frase: ações diretas do software definem o que ele faz; desempenho e segurança definem níveis de qualidade; políticas de desconto ou frete refletem decisões comerciais da empresa.</p>
      </details>
    `;
  }

  function renderEtapaUc() {
    const resp = estado.respostas.uc;
    const val = estado.validado.uc;

    const cards = UC_ITENS.map((it, idx) => {
      const escAtual = resp[it.id] || '';
      const classeStatus = val ? (escAtual === it.correta ? 'ok' : 'erro') : '';
      const badgeStatus = val
        ? `<span class="uml-card-status ${classeStatus}">${escAtual === it.correta ? 'Correto' : 'Revisar'}</span>`
        : '';

      return `
        <div class="uml-card ${classeStatus}">
          <div class="uml-card-topo">
            <span class="uml-card-indice">Relação ${idx + 1}</span>
            <div class="uml-card-texto">
              <strong>${esc(it.par)}</strong>
              <span class="uml-card-sub">${esc(it.contexto)}</span>
            </div>
            ${badgeStatus}
          </div>
          <div class="uml-opcoes" role="group" aria-label="Estereótipo para ${esc(it.par)}">
            <button type="button" class="uml-opcao-btn" data-etapa="uc" data-item="${it.id}" data-valor="include" aria-pressed="${escAtual === 'include' ? 'true' : 'false'}">
              <span class="uml-opcao-cod">&lt;&lt;include&gt;&gt;</span>
              <span>Inclusão obrigatória</span>
            </button>
            <button type="button" class="uml-opcao-btn" data-etapa="uc" data-item="${it.id}" data-valor="extend" aria-pressed="${escAtual === 'extend' ? 'true' : 'false'}">
              <span class="uml-opcao-cod">&lt;&lt;extend&gt;&gt;</span>
              <span>Extensão opcional</span>
            </button>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="uml-etapa-cab">
        <span class="uml-etapa-tag">Etapa 2 de ${ETAPAS.length}${renderBadgeNivel('Base')}</span>
        <h3>Casos de Uso: &lt;&lt;include&gt;&gt; vs &lt;&lt;extend&gt;&gt;</h3>
        <p>Escolha o estereótipo UML de cada conexão no checkout do e-commerce e valide para redesenhar as setas e rótulos no diagrama.</p>
      </div>
      <div class="uml-palco">${svgCasosDeUso(resp, val)}</div>
      <div class="uml-lista-cards">${cards}</div>
      <details class="sim-dica-box">
        <summary>Ver dica</summary>
        <p>Um comportamento obrigatório que sempre ocorre junto ao fluxo principal usa inclusão (seta sai do caso base). Um comportamento condicional ou opcional usa extensão (seta aponta para o caso base).</p>
      </details>
    `;
  }

  function renderEtapaCls() {
    const resp = estado.respostas.cls;
    const val = estado.validado.cls;

    const cards = CLS_ITENS.map((it, idx) => {
      const escAtual = resp[it.id] || '';
      const classeStatus = val ? (escAtual === it.correta ? 'ok' : 'erro') : '';
      const badgeStatus = val
        ? `<span class="uml-card-status ${classeStatus}">${escAtual === it.correta ? 'Correto' : 'Revisar'}</span>`
        : '';

      const botoes = CLS_OPCOES.map((op) => `
        <button
          type="button"
          class="uml-opcao-btn"
          data-etapa="cls"
          data-item="${it.id}"
          data-valor="${op.valor}"
          aria-pressed="${escAtual === op.valor ? 'true' : 'false'}"
        >
          <span class="uml-opcao-cod">${op.cod}</span>
          <span>${esc(op.rotulo)}</span>
        </button>
      `).join('');

      return `
        <div class="uml-card ${classeStatus}">
          <div class="uml-card-topo">
            <span class="uml-card-indice">Par ${idx + 1}</span>
            <div class="uml-card-texto">
              <strong>${esc(it.par)}</strong>
              <span class="uml-card-sub">${esc(it.contexto)}</span>
            </div>
            ${badgeStatus}
          </div>
          <div class="uml-opcoes" role="group" aria-label="Relacionamento entre ${esc(it.par)}">
            ${botoes}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="uml-etapa-cab">
        <span class="uml-etapa-tag">Etapa 3 de ${ETAPAS.length}${renderBadgeNivel('Intermediário')}</span>
        <h3>Diagrama de Classes e Orientação a Objetos</h3>
        <p>Defina o relacionamento UML adequado para cada par de classes. Ao validar, o diagrama desenha os símbolos oficiais.</p>
      </div>
      <div class="uml-palco">${svgClasses(resp, val)}</div>
      <div class="uml-lista-cards">${cards}</div>
      <details class="sim-dica-box">
        <summary>Ver dica</summary>
        <p>Faça dois testes mentais: se o todo desaparecer, as partes continuam existindo? E uma das classes pode ser lida como "é um tipo de" outra classe?</p>
      </details>
    `;
  }

  function renderEtapaBd() {
    const resp = estado.respostas.bd;
    const val = estado.validado.bd;

    const cards = BD_ITENS.map((it) => {
      const escAtual = resp[it.id] || '';
      const classeStatus = val ? (escAtual === it.correta ? 'ok' : 'erro') : '';
      const badgeStatus = val
        ? `<span class="uml-card-status ${classeStatus}">${escAtual === it.correta ? 'Correto' : 'Revisar'}</span>`
        : '';

      const botoes = it.opcoes.map((op) => `
        <button
          type="button"
          class="uml-opcao-btn"
          data-etapa="bd"
          data-item="${it.id}"
          data-valor="${op.valor}"
          aria-pressed="${escAtual === op.valor ? 'true' : 'false'}"
        >
          <span>${esc(op.rotulo)}</span>
        </button>
      `).join('');

      return `
        <div class="uml-card ${classeStatus}">
          <div class="uml-card-topo">
            <div class="uml-card-texto">
              <strong>${esc(it.titulo)}</strong>
              <span class="uml-card-sub">${esc(it.pergunta)}</span>
            </div>
            ${badgeStatus}
          </div>
          <div class="uml-opcoes" role="group" aria-label="${esc(it.titulo)}">
            ${botoes}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="uml-etapa-cab">
        <span class="uml-etapa-tag">Etapa 4 de ${ETAPAS.length}${renderBadgeNivel('Intermediário')}</span>
        <h3>Ponte UML para Banco de Dados Relacional</h3>
        <p>Traduza as cardinalidades do diagrama de classes para tabelas SQL. Ao acertar as duas decisões, a estrutura relacional gerada aparece abaixo.</p>
      </div>
      <div class="uml-palco">${svgPonteBd()}</div>
      <div class="uml-lista-cards">${cards}</div>
      ${estado.concluidas.bd ? renderPreviaSql() : ''}
      <details class="sim-dica-box">
        <summary>Ver dica</summary>
        <p>Em relações 1:N, a chave estrangeira sempre migra para o lado que pode se repetir muitas vezes. Já em relações N:N, nenhuma das duas tabelas consegue armazenar múltiplos vínculos sem uma terceira estrutura.</p>
      </details>
    `;
  }

  function renderEtapaEst() {
    const resp = estado.respostas.est;
    const val = estado.validado.est;

    const cards = EST_ITENS.map((it, idx) => {
      const escAtual = resp[it.id] || '';
      const classeStatus = val ? (escAtual === it.correta ? 'ok' : 'erro') : '';
      const badgeStatus = val
        ? `<span class="uml-card-status ${classeStatus}">${escAtual === it.correta ? 'Correto' : 'Revisar'}</span>`
        : '';

      const botoes = EST_OPCOES.map((op) => `
        <button
          type="button"
          class="uml-opcao-btn"
          data-etapa="est"
          data-item="${it.id}"
          data-valor="${op.valor}"
          aria-pressed="${escAtual === op.valor ? 'true' : 'false'}"
        >
          <span class="uml-opcao-cod">${op.cod}</span>
          <span>${esc(op.rotulo)}</span>
        </button>
      `).join('');

      return `
        <div class="uml-card ${classeStatus}">
          <div class="uml-card-topo">
            <span class="uml-card-indice">Pedido ${idx + 1}</span>
            <div class="uml-card-texto">
              <strong>${esc(it.transicao)}</strong>
              <span class="uml-card-sub">${esc(it.contexto)}</span>
            </div>
            ${badgeStatus}
          </div>
          <div class="uml-opcoes" role="group" aria-label="Decisão para ${esc(it.transicao)}">
            ${botoes}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="uml-etapa-cab">
        <span class="uml-etapa-tag">Etapa 5 de ${ETAPAS.length}${renderBadgeNivel('Produção')}</span>
        <h3>Diagrama de Estados do Pedido</h3>
        <p>A equipe solicitou 3 transições de status no back-end. Analise o diagrama e decida quais são permitidas e qual precisa ser bloqueada.</p>
      </div>
      <div class="uml-palco">${svgEstados(resp, val)}</div>
      <div class="uml-lista-cards">${cards}</div>
      <details class="sim-dica-box">
        <summary>Ver dica</summary>
        <p>Acompanhe a direção das setas no ciclo de vida: transições só são aceitas quando existe caminho direto válido e nunca partem de um estado que já encerrou o fluxo.</p>
      </details>
    `;
  }

  function renderEtapaSeq() {
    const resp = estado.respostas.seq;
    const val = estado.validado.seq;

    const cards = SEQ_ITENS.map((it, idx) => {
      const escAtual = resp[it.id] || '';
      const classeStatus = val ? (escAtual === it.correta ? 'ok' : 'erro') : '';
      const badgeStatus = val
        ? `<span class="uml-card-status ${classeStatus}">${escAtual === it.correta ? 'Correto' : 'Revisar'}</span>`
        : '';

      const botoes = SEQ_OPCOES.map((op) => `
        <button
          type="button"
          class="uml-opcao-btn"
          data-etapa="seq"
          data-item="${it.id}"
          data-valor="${op.valor}"
          aria-pressed="${escAtual === op.valor ? 'true' : 'false'}"
        >
          <span class="uml-opcao-cod">${op.cod}</span>
          <span>${esc(op.rotulo)}</span>
        </button>
      `).join('');

      return `
        <div class="uml-card ${classeStatus}">
          <div class="uml-card-topo">
            <span class="uml-card-indice">Chamada ${idx + 1}</span>
            <div class="uml-card-texto">
              <strong>${esc(it.chamada)}</strong>
              <span class="uml-card-sub">${esc(it.contexto)}</span>
            </div>
            ${badgeStatus}
          </div>
          <div class="uml-opcoes" role="group" aria-label="Tipo de comunicação para ${esc(it.chamada)}">
            ${botoes}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="uml-etapa-cab">
        <span class="uml-etapa-tag">Etapa 6 de ${ETAPAS.length}${renderBadgeNivel('Produção')}</span>
        <h3>Sequência PIX: Síncrono vs Assíncrono</h3>
        <p>Observe a linha do tempo do pagamento via PIX abaixo e classifique cada chamada entre comunicação síncrona (espera resposta) ou assíncrona (evento em fila/webhook).</p>
      </div>
      <div class="uml-palco">${svgSequenciaPix(resp, val)}</div>
      <div class="uml-lista-cards">${cards}</div>
      <details class="sim-dica-box">
        <summary>Ver dica</summary>
        <p>Pergunte se quem chamou fica bloqueado esperando o resultado na mesma requisição HTTP ou se a resposta só chega depois em outro momento por notificação de evento.</p>
      </details>
    `;
  }

  function renderEtapaGest() {
    const resp = estado.respostas.gest;
    const val = estado.validado.gest;

    const cards = GEST_ITENS.map((it, idx) => {
      const escAtual = resp[it.id] || '';
      const classeStatus = val ? (escAtual === it.correta ? 'ok' : 'erro') : '';
      const badgeStatus = val
        ? `<span class="uml-card-status ${classeStatus}">${escAtual === it.correta ? 'Correto' : 'Revisar'}</span>`
        : '';

      const botoes = GEST_OPCOES.map((op) => `
        <button
          type="button"
          class="uml-opcao-btn"
          data-etapa="gest"
          data-item="${it.id}"
          data-valor="${op.valor}"
          aria-pressed="${escAtual === op.valor ? 'true' : 'false'}"
        >
          <span class="uml-opcao-cod">${op.cod}</span>
          <span>${esc(op.rotulo)}</span>
        </button>
      `).join('');

      return `
        <div class="uml-card ${classeStatus}">
          <div class="uml-card-topo">
            <span class="uml-card-indice">Cenário ${idx + 1}</span>
            <div class="uml-card-texto">
              <strong>${esc(it.cenario)}</strong>
              <span class="uml-card-sub">${esc(it.contexto)}</span>
            </div>
            ${badgeStatus}
          </div>
          <div class="uml-opcoes" role="group" aria-label="Decisão de gestão para ${esc(it.cenario)}">
            ${botoes}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="uml-etapa-cab">
        <span class="uml-etapa-tag">Etapa 7 de ${ETAPAS.length}${renderBadgeNivel('Produção')}</span>
        <h3>Gestão de Projeto: Scrum, Kanban e Débito Técnico</h3>
        <p>Três situações reais apareceram na rotina do time de engenharia. Diagnostique cada cenário escolhendo a prática mais adequada.</p>
      </div>
      <div class="uml-lista-cards">${cards}</div>
      <details class="sim-dica-box">
        <summary>Ver dica</summary>
        <p>Separe os três problemas: excesso de tarefas abertas simultaneamente envolve fluxo contínuo; mudanças no meio do ciclo comprometem o escopo planejado; atalhos sem testes criam custo futuro de manutenção.</p>
      </details>
    `;
  }

  function render() {
    const concluidas = contarConcluidas();
    const ativa = estado.etapaAtiva;
    const idxAtiva = ETAPAS.findIndex((e) => e.id === ativa);
    const proxEtapa = idxAtiva >= 0 && idxAtiva < ETAPAS.length - 1 ? ETAPAS[idxAtiva + 1] : null;
    const fb = estado.feedback[ativa];

    const abasHtml = ETAPAS.map((et, i) => {
      const feita = estado.concluidas[et.id];
      const selecionada = et.id === ativa;
      return `
        <button
          type="button"
          class="uml-aba ${feita ? 'concluida' : ''}"
          role="tab"
          aria-selected="${selecionada ? 'true' : 'false'}"
          data-aba="${et.id}"
        >
          <span class="uml-aba-num">${feita ? '✓' : i + 1}</span>
          <span>${esc(et.curto)}</span>
        </button>
      `;
    }).join('');

    let miolo = '';
    if (ativa === 'req') miolo = renderEtapaReq();
    else if (ativa === 'uc') miolo = renderEtapaUc();
    else if (ativa === 'cls') miolo = renderEtapaCls();
    else if (ativa === 'bd') miolo = renderEtapaBd();
    else if (ativa === 'est') miolo = renderEtapaEst();
    else if (ativa === 'seq') miolo = renderEtapaSeq();
    else if (ativa === 'gest') miolo = renderEtapaGest();

    const rotuloValidar = ativa === 'req' ? 'Validar escopo' : 'Validar etapa';
    const totalEtapas = ETAPAS.length;
    const modoPreview = estado.modoPreview || 'plantuml';

    const PREVIEW_UML = {
      req: {
        plantuml: '@startuml\npackage "Escopo do Sistema" {\n  [RF] Carrinho e Comprovante\n  [RNF] Resposta <= 2s + HTTPS\n  [RN] Frete gratis > R$ 250\n}\n@enduml',
        sql: '-- Requisitos validados viram casos de teste e contratos de API\n-- RF  -> POST /api/pedidos (status 201)\n-- RNF -> SLA p95 <= 2000ms | TLS 1.3 + bcrypt\n-- RN  -> IF subtotal > 250 THEN frete = 0;',
      },
      uc: {
        plantuml: '@startuml\nactor Cliente\nCliente --> (Finalizar Compra)\n(Finalizar Compra) .> (Autenticar Usuario) : <<include>>\n(Aplicar Cupom) .> (Finalizar Compra) : <<extend>>\n@enduml',
        sql: '-- Casos de uso mapeiam endpoints e middlewares:\n-- <<include>> Autenticar -> Middleware JWT obrigatorio\n-- <<extend>>  Cupom      -> Campo cupom_id NULL na tabela pedidos',
      },
      cls: {
        plantuml: '@startuml\nPedido "1" *-- "1..*" ItemPedido : composicao\nPessoa <|-- ClientePF : heranca\nEquipe "1" o-- "1..*" Analista : agregacao\n@enduml',
        sql: 'CREATE TABLE pedidos (\n  id SERIAL PRIMARY KEY,\n  cliente_id INT NOT NULL REFERENCES clientes(id)\n);\nCREATE TABLE itens_pedido (\n  pedido_id INT REFERENCES pedidos(id) ON DELETE CASCADE,\n  produto_id INT REFERENCES produtos(id)\n);',
      },
      bd: {
        plantuml: '@startuml\nentity clientes { *id PK }\nentity pedidos  { *id PK / cliente_id FK }\nentity produtos { *id PK }\nclientes ||--o{ pedidos : 1:N\npedidos }o--o{ produtos : N:N (itens_pedido)\n@enduml',
        sql: '-- Ponte 1:N -> FK vai sempre no lado N (pedidos)\nALTER TABLE pedidos ADD FOREIGN KEY (cliente_id) REFERENCES clientes(id);\n-- Ponte N:N -> Tabela intermediaria com 2 FKs\nCREATE TABLE itens_pedido (pedido_id INT, produto_id INT, PRIMARY KEY (pedido_id, produto_id));',
      },
      est: {
        plantuml: '@startuml\n[*] --> Criado\nCriado --> Pago : confirmarPagamento()\nPago --> Enviado : despachar()\nEnviado --> Entregue : confirmarEntrega()\n@enduml',
        sql: 'ALTER TABLE pedidos ADD CONSTRAINT chk_status\n  CHECK (status IN (\'CRIADO\', \'PAGO\', \'ENVIADO\', \'ENTREGUE\', \'CANCELADO\'));',
      },
      seq: {
        plantuml: '@startuml\nApp -> API : POST /pix (sincrono)\nAPI -> Banco : gerarCob() [timeout 5s]\nBanco -->> API : Webhook PAGO (assincrono)\n@enduml',
        sql: '-- Protecao por idempotencia no banco para evitar cobranca dupla:\nCREATE UNIQUE INDEX idx_pix_idempotency ON pagamentos (idempotency_key);',
      },
      gest: {
        plantuml: '@startuml\nstate "Kanban WIP <= 2" as K {\n  A_Fazer --> Fazendo : puxar\n  Fazendo --> Revisao : PR aberto\n  Revisao --> Feito : aprovado\n}\n@enduml',
        sql: '-- Metricas de fluxo (Lead Time e Debito Tecnico):\nSELECT sprint, AVG(lead_time_horas) FROM entregas GROUP BY sprint;',
      },
    };
    const prev = PREVIEW_UML[ativa] || PREVIEW_UML.cls;
    const etapaOk = Boolean(estado.concluidas[ativa]);
    const esqueleto = {
      plantuml: `@startuml\n' Etapa em andamento: ${ETAPAS.find(e => e.id === ativa)?.titulo || ativa}\n' Defina as relações abaixo e clique em "Validar" para gerar o PlantUML completo.\nclass EntidadeA .. EntidadeB : ???\n@enduml`,
      sql: `-- Etapa em andamento: ${ETAPAS.find(e => e.id === ativa)?.titulo || ativa}\n-- Valide suas escolhas abaixo para gerar o DDL SQL oficial (CREATE TABLE / FOREIGN KEY).`,
    };
    const codigoPrev = etapaOk
      ? (modoPreview === 'sql' ? prev.sql : prev.plantuml)
      : (modoPreview === 'sql' ? esqueleto.sql : esqueleto.plantuml);
    const modeladorHtml = `
      <div class="uml-live-bar">
        <div class="uml-live-topo">
          <span class="uml-live-tit">Live Code & Schema (${modoPreview === 'sql' ? 'DDL SQL gerado' : 'Notação PlantUML'})</span>
          <div class="uml-live-tabs">
            <button type="button" class="uml-live-tab ${modoPreview === 'plantuml' ? 'ativo' : ''}" data-preview="plantuml">PlantUML</button>
            <button type="button" class="uml-live-tab ${modoPreview === 'sql' ? 'ativo' : ''}" data-preview="sql">SQL / DDL</button>
          </div>
        </div>
        <pre class="uml-live-pre"><code>${esc(codigoPrev)}</code></pre>
      </div>
    `;

    container.innerHTML = `
      <div class="uml-sim">
        <div class="uml-topo">
          <div class="uml-titulo-wrap">
            <span class="uml-titulo">UML Workbench</span>
            <span class="uml-badge">Modelador UML & SQL</span>
          </div>
          <div class="uml-topo-acoes">
            <span class="uml-progresso ${concluidas === totalEtapas ? 'completo' : ''}" aria-live="polite">${concluidas}/${totalEtapas} concluídas</span>
            <button type="button" class="uml-btn-reset" data-acao="reset">Reiniciar laboratório</button>
          </div>
        </div>

        <div class="uml-abas" role="tablist" aria-label="Etapas do UML Workbench">
          ${abasHtml}
        </div>

        <div class="uml-corpo" role="tabpanel">
          ${concluidas === totalEtapas ? `
            <div class="uml-conclusao-banner">
              <strong>Laboratório completo (${totalEtapas}/${totalEtapas})!</strong>
              <span>Você percorreu requisitos, casos de uso, classes OO, ponte relacional, máquina de estados, sequência PIX e gestão ágil.</span>
            </div>
          ` : ''}

          ${modeladorHtml}
          ${miolo}

          <div class="uml-acoes">
            <button type="button" class="uml-btn-validar" data-acao="validar">${rotuloValidar}</button>
            ${estado.concluidas[ativa] && proxEtapa ? `
              <button type="button" class="uml-btn-prox" data-aba="${proxEtapa.id}">Próxima etapa: ${esc(proxEtapa.curto)} →</button>
            ` : ''}
          </div>

          ${fb ? `
            <div class="uml-feedback ${fb.tipo}" role="status" aria-live="polite">
              <strong>${esc(fb.titulo)}</strong>
              <span>${esc(fb.texto)}</span>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  // Delegacao unica de eventos no container
  container.addEventListener('click', (ev) => {
    const alvo = ev.target.closest('button');
    if (!alvo || !container.contains(alvo)) return;

    if (alvo.dataset.aba) {
      estado.etapaAtiva = alvo.dataset.aba;
      render();
      return;
    }

    if (alvo.dataset.preview) {
      estado.modoPreview = alvo.dataset.preview;
      render();
      return;
    }

    if (alvo.dataset.etapa && alvo.dataset.item && alvo.dataset.valor) {
      definirResposta(alvo.dataset.etapa, alvo.dataset.item, alvo.dataset.valor);
      return;
    }

    if (alvo.dataset.acao === 'validar') {
      validarEtapa(estado.etapaAtiva);
      return;
    }

    if (alvo.dataset.acao === 'reset') {
      estado = criarEstadoInicial();
      render();
    }
  });

  render();
}

export function montarUmlSim(raiz = document) {
  if (!raiz || typeof raiz.querySelectorAll !== 'function') return;
  const alvos = raiz.querySelectorAll('[data-uml-sim]');
  alvos.forEach((el) => {
    if (el.dataset.umlSimMontado === '1') return;
    el.dataset.umlSimMontado = '1';
    montarInstancia(el);
  });
}
