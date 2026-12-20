import './pooSim.css';

const esc = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

const fmtReais = (v) =>
  Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function renderBadgeNivel(nivel) {
  const mapa = {
    Base: 'base',
    'Intermediário': 'inter',
    'Produção': 'prod',
  };
  const cls = mapa[nivel] || 'base';
  return `<span class="sim-nivel-tag ${cls}">${esc(nivel)}</span>`;
}

const ETAPAS = [
  { id: 'estado', nivel: 'Base', curto: 'Classe e Objeto', titulo: '1. Classe vs Objeto e Estado' },
  { id: 'encap', nivel: 'Base', curto: 'Encapsulamento', titulo: '2. Encapsulamento na prática' },
  { id: 'hercomp', nivel: 'Intermediário', curto: 'Herança vs Comp.', titulo: '3. Herança vs Composição' },
  { id: 'poli', nivel: 'Intermediário', curto: 'Polimorfismo', titulo: '4. Polimorfismo sem if/else gigante' },
  { id: 'iface', nivel: 'Intermediário', curto: 'Interfaces', titulo: '5. Interfaces e Contratos' },
  { id: 'solid', nivel: 'Produção', curto: 'SOLID (SRP/OCP)', titulo: '6. SOLID na prática (SRP e OCP)' },
  { id: 'review', nivel: 'Produção', curto: 'Code Review', titulo: '7. Code Review de Produção' },
];

// ---------- Etapa 1: Classe vs Objeto e Estado ----------
const ESTADO_ITENS = [
  {
    id: 'atributo',
    titulo: '(a) O que é um atributo em ContaBancaria?',
    pergunta: 'Olhando para o molde da classe e os dois objetos acima, qual par representa atributos?',
    correta: 'titular_saldo',
    opcoes: [
      { valor: 'titular_saldo', cod: 'A', rotulo: 'titular e saldo (dados que formam o estado de cada objeto)' },
      { valor: 'depositar_sacar', cod: 'B', rotulo: 'depositar() e sacar() (operações da conta)' },
      { valor: 'new_conta', cod: 'C', rotulo: 'A palavra-chave new usada para instanciar' },
    ],
    motivo: 'Atributos guardam os dados (estado) próprios de cada instância: titular e saldo.',
  },
  {
    id: 'metodo',
    titulo: '(b) O que é um método em ContaBancaria?',
    pergunta: 'Qual elemento define o comportamento que os objetos dessa classe conseguem executar?',
    correta: 'operacoes',
    opcoes: [
      { valor: 'nome_classe', cod: 'A', rotulo: 'Apenas o nome da classe ContaBancaria' },
      { valor: 'operacoes', cod: 'B', rotulo: 'depositar(valor) e sacar(valor), funções ligadas à classe' },
      { valor: 'valor_500', cod: 'C', rotulo: 'O valor numérico R$ 500,00 armazenado em contaAna' },
    ],
    motivo: 'Métodos são as ações definidas na classe (depositar e sacar) que operam sobre o estado do objeto.',
  },
  {
    id: 'isolamento',
    titulo: '(c) Independência de estado entre instâncias',
    pergunta: 'Por que depositar em contaAna não altera o saldo de contaBruno?',
    correta: 'memoria_propria',
    opcoes: [
      { valor: 'memoria_propria', cod: 'A', rotulo: 'Cada objeto instanciado tem seu próprio estado isolado em memória' },
      { valor: 'classe_duplicada', cod: 'B', rotulo: 'O código da classe é reescrito do zero para cada usuário' },
      { valor: 'somente_leitura', cod: 'C', rotulo: 'Porque contaBruno está congelada e não aceita depósitos' },
    ],
    motivo: 'A classe é apenas o molde; cada instância (contaAna e contaBruno) mantém seus próprios valores de atributos na memória.',
  },
];

// ---------- Etapa 2: Encapsulamento ----------
const ENCAP_ITENS = [
  {
    id: 'visibilidade',
    titulo: '(a) Como proteger o atributo saldo contra escrita direta?',
    pergunta: 'Hoje qualquer trecho externo consegue executar conta.saldo = -5000. Qual ajuste impede esse acesso direto?',
    correta: 'privado',
    opcoes: [
      { valor: 'publico', cod: 'A', rotulo: 'Manter saldo público e pedir nos comentários para ninguém alterar' },
      { valor: 'privado', cod: 'B', rotulo: 'Tornar saldo privado (#saldo / private saldo) acessível só dentro da classe' },
      { valor: 'global', cod: 'C', rotulo: 'Mover saldo para uma variável global fora da classe' },
    ],
    motivo: 'Tornar o atributo privado impede mutações diretas de fora da classe e força toda alteração a passar pelos métodos públicos.',
  },
  {
    id: 'validacao',
    titulo: '(b) Como garantir integridade no método sacar(valor)?',
    pergunta: 'Depois de esconder #saldo, o que o método sacar(valor) precisa fazer antes de subtrair?',
    correta: 'validar_regra',
    opcoes: [
      { valor: 'sem_checagem', cod: 'A', rotulo: 'Apenas executar this.#saldo -= valor sem checar o valor' },
      { valor: 'validar_regra', cod: 'B', rotulo: 'Validar se valor > 0 e valor <= this.#saldo; caso contrário recusar o saque' },
      { valor: 'zerar_sempre', cod: 'C', rotulo: 'Zerar o saldo sempre que o valor pedido for maior que o disponível' },
    ],
    motivo: 'Encapsulamento real combina atributo privado com invariantes validadas nos métodos (valor positivo e dentro do saldo disponível).',
  },
];

// ---------- Etapa 3: Heranca vs Composicao ----------
const HERCOMP_ITENS = [
  {
    id: 'cachorro_animal',
    par: 'Cachorro e Animal',
    contexto: 'Cachorro compartilha a natureza biológica de Animal (respirar, comer) e especializa comportamentos como emitirSom().',
    previaHeranca: 'class Cachorro extends Animal { emitirSom() { return "Au au"; } }',
    previaComp: 'class Cachorro { constructor(animal) { this.animal = animal; } }',
    correta: 'heranca',
    motivo: 'Cachorro "é um" Animal. A especialização faz sentido semântico e mantém o contrato da superclasse.',
  },
  {
    id: 'carro_motor',
    par: 'Carro e Motor',
    contexto: 'Um carro precisa de um motor para funcionar, mas pode trocar de motor elétrico para flex sem deixar de ser um carro.',
    previaHeranca: 'class Carro extends Motor { ... } // Carro seria um tipo de Motor!',
    previaComp: 'class Carro { constructor(motor) { this.motor = motor; } }',
    correta: 'composicao',
    motivo: 'Carro "tem um" Motor. Usar herança aqui criaria uma hierarquia artificial e acoplada; composição permite trocar a peça com segurança.',
  },
  {
    id: 'pedido_item',
    par: 'Pedido e ItemPedido',
    contexto: 'Um pedido agrupa vários itens comprados com quantidade e preço unitário, somando o total no fechamento.',
    previaHeranca: 'class Pedido extends ItemPedido { ... } // Quebra o modelo de domínio',
    previaComp: 'class Pedido { constructor() { this.itens = []; } adicionar(item) { ... } }',
    correta: 'composicao',
    motivo: 'Pedido "tem vários" ItemPedido. Composição modela a relação todo-parte sem forçar herança frágil.',
  },
];

const HERCOMP_OPCOES = [
  { valor: 'heranca', cod: 'é um', rotulo: 'Herança (extends)' },
  { valor: 'composicao', cod: 'tem um', rotulo: 'Composição (atributo)' },
];

// ---------- Etapa 4: Polimorfismo ----------
const POLI_ITENS = [
  {
    id: 'contrato',
    titulo: '(a) Qual refatoração elimina a cadeia de if/else por tipo?',
    pergunta: 'Precisamos suportar PIX, Boleto, Cartão e futuros meios sem reabrir processarPagamento() toda vez.',
    correta: 'polimorfismo',
    opcoes: [
      { valor: 'polimorfismo', cod: 'A', rotulo: 'Definir interface MetodoPagamento com pagar(valor) implementada por Pix, Boleto e Cartao' },
      { valor: 'switch_maior', cod: 'B', rotulo: 'Trocar os if/else por um switch com mais casos no mesmo arquivo' },
      { valor: 'duplicar', cod: 'C', rotulo: 'Criar processarPix(), processarBoleto() e manter if/else em cada tela' },
    ],
    motivo: 'Com polimorfismo, cada classe concreta encapsula sua própria regra em pagar(valor) sob o mesmo contrato MetodoPagamento.',
  },
  {
    id: 'chamada',
    titulo: '(b) Como fica o serviço checkout(metodo, valor) após refatorar?',
    pergunta: 'Recebendo qualquer objeto que cumpra o contrato MetodoPagamento, como o checkout dispara o pagamento?',
    correta: 'despacho',
    opcoes: [
      { valor: 'instanceof', cod: 'A', rotulo: 'Checando if (metodo instanceof Pix) antes de chamar cada método' },
      { valor: 'despacho', cod: 'B', rotulo: 'Chamando apenas metodo.pagar(valor), sem conhecer a classe concreta' },
      { valor: 'string_tipo', cod: 'C', rotulo: 'Passando uma string extra "PIX" para escolher o ramo certo' },
    ],
    motivo: 'O despacho polimórfico delega a execução direto para metodo.pagar(valor): o código cliente não precisa saber qual classe concreta está por trás.',
  },
];

// ---------- Etapa 5: Interfaces e Contratos ----------
const IFACE_ITENS = [
  {
    id: 'dependencia',
    titulo: '(a) De que o PedidoService deve depender?',
    pergunta: 'Para migrar de SendGrid para Amazon SES (e usar um FakeNotificador nos testes) sem reescrever regras de pedido, o que entra no construtor de PedidoService?',
    correta: 'interface_notificador',
    opcoes: [
      { valor: 'sendgrid_direto', cod: 'A', rotulo: 'Instanciar new SendGridEmail() diretamente dentro de confirmarPedido()' },
      { valor: 'interface_notificador', cod: 'B', rotulo: 'Receber a interface Notificador (contrato enviar(destino, msg)) via construtor' },
      { valor: 'ambas_classes', cod: 'C', rotulo: 'Importar SendGrid e AmazonSES juntos e escolher com booleano usarAws' },
    ],
    motivo: 'Depender da interface Notificador desacopla a regra de negócio do provedor concreto de envio de e-mail.',
  },
  {
    id: 'troca_provedor',
    titulo: '(b) O que muda em PedidoService ao trocar SendGrid por Amazon SES?',
    pergunta: 'Com o contrato Notificador aplicado corretamente, qual alteração é necessária dentro do arquivo PedidoService?',
    correta: 'nenhuma_alteracao',
    opcoes: [
      { valor: 'nenhuma_alteracao', cod: 'A', rotulo: 'Nenhuma linha em PedidoService: basta injetar new AmazonSesNotificador() na configuração' },
      { valor: 'reescrever_metodos', cod: 'B', rotulo: 'Reescrever todos os métodos de cálculo de pedido para a SDK da AWS' },
      { valor: 'herdar_aws', cod: 'C', rotulo: 'Fazer PedidoService herdar de AmazonSesNotificador' },
    ],
    motivo: 'Como AmazonSesNotificador implementa o mesmo contrato Notificador, PedidoService continua intacto e testável.',
  },
];

// ---------- Etapa 6: SOLID na pratica (SRP e OCP) ----------
const SOLID_TAREFAS = [
  {
    id: 't_frete',
    tarefa: 'Calcular valor e prazo do frete usando CEP e peso do carrinho',
    correta: 'CalculadoraFrete',
    motivo: 'Regras de logística e tabela de frete pertencem à classe coesa CalculadoraFrete.',
  },
  {
    id: 't_sql',
    tarefa: 'Executar INSERT INTO pedidos e gerenciar a persistência no banco SQL',
    correta: 'PedidoRepository',
    motivo: 'Acesso a banco de dados e queries SQL ficam isolados em PedidoRepository.',
  },
  {
    id: 't_pdf',
    tarefa: 'Montar layout e gerar o arquivo binário PDF da nota fiscal',
    correta: 'GeradorNotaPdf',
    motivo: 'Formatação e geração de documentos PDF têm motivo próprio de mudança em GeradorNotaPdf.',
  },
  {
    id: 't_whats',
    tarefa: 'Chamar a API externa para disparar confirmação pelo WhatsApp',
    correta: 'NotificadorWhatsApp',
    motivo: 'Integração com mensageria externa deve ficar encapsulada em NotificadorWhatsApp.',
  },
];

const SOLID_CLASSES = [
  { valor: 'CalculadoraFrete', cod: 'Frete', rotulo: 'CalculadoraFrete' },
  { valor: 'PedidoRepository', cod: 'Banco', rotulo: 'PedidoRepository' },
  { valor: 'GeradorNotaPdf', cod: 'PDF', rotulo: 'GeradorNotaPdf' },
  { valor: 'NotificadorWhatsApp', cod: 'Msg', rotulo: 'NotificadorWhatsApp' },
];

const SOLID_DIAG = {
  id: 'principio',
  titulo: 'Diagnóstico SOLID: qual princípio essa "Classe Deus" violou diretamente?',
  pergunta: 'Quando uma única classe acumula frete, SQL, PDF e WhatsApp (4 motivos diferentes para mudar), qual princípio SOLID está sendo quebrado?',
  correta: 'SRP',
  opcoes: [
    { valor: 'SRP', cod: 'SRP', rotulo: 'Princípio da Responsabilidade Única (Single Responsibility Principle)' },
    { valor: 'OCP', cod: 'OCP', rotulo: 'Apenas OCP (Aberto/Fechado), pois a classe não usa herança' },
    { valor: 'LSP', cod: 'LSP', rotulo: 'Apenas LSP (Substituição de Liskov), pois faltou subclasse' },
  ],
  motivo: 'A violação direta é o SRP: cada classe deve ter apenas um motivo para mudar. Separar essas classes também facilita aplicar OCP depois (por exemplo, adicionando novos canais de notificação sem editar o pedido).',
};

// ---------- Etapa 7: Code Review de Producao ----------
const REVIEW_ITENS = [
  {
    id: 'bug1',
    codigoTag: 'Problema 1',
    titulo: 'Atributo sensível exposto (usuario.limiteCredito = 999999)',
    contexto: 'Qualquer módulo externo consegue alterar o limite de crédito e o hash da senha diretamente, pulando auditoria e aprovação.',
    correta: 'encapsular',
    opcoes: [
      { valor: 'encapsular', cod: 'Fix 1', rotulo: 'Tornar os atributos privados e exigir método aprovarLimite(valor, autor) com validação' },
      { valor: 'renomear', cod: 'Fix 2', rotulo: 'Apenas renomear para _limiteCredito mantendo o campo público sem validação' },
      { valor: 'static', cod: 'Fix 3', rotulo: 'Transformar limiteCredito em atributo estático compartilhado entre todos os clientes' },
    ],
    motivo: 'Encapsulamento protege invariantes críticas de negócio e segurança, garantindo validação e rastreabilidade.',
  },
  {
    id: 'bug2',
    codigoTag: 'Problema 2',
    titulo: 'switch (cliente.plano) crescendo sem parar em calcularDesconto()',
    contexto: 'Toda campanha nova (BRONZE, PRATA, OURO, BLACK) obriga a editar e retestar a mesma função central de desconto.',
    correta: 'ocp_poli',
    opcoes: [
      { valor: 'mais_cases', cod: 'Fix 1', rotulo: 'Adicionar mais cases no switch e comentar o arquivo para ficar organizado' },
      { valor: 'ocp_poli', cod: 'Fix 2', rotulo: 'Aplicar OCP com polimorfismo: interface PoliticaDesconto com calcular(total) por plano' },
      { valor: 'if_aninhado', cod: 'Fix 3', rotulo: 'Trocar o switch por operadores ternários aninhados em uma linha' },
    ],
    motivo: 'Extrair um contrato PoliticaDesconto permite adicionar novos planos criando novas classes sem modificar o código já testado (OCP).',
  },
  {
    id: 'bug3',
    codigoTag: 'Problema 3',
    titulo: 'class Pinguim extends AveVoadora lançando erro em voar()',
    contexto: 'O método decolarBando(aves) chama ave.voar() para toda AveVoadora, mas quebra em produção quando recebe um Pinguim.',
    correta: 'lsp_separar',
    opcoes: [
      { valor: 'try_catch', cod: 'Fix 1', rotulo: 'Manter a herança e envolver todo chamada de voar() com try/catch vazio' },
      { valor: 'if_pinguim', cod: 'Fix 2', rotulo: 'Colocar if (!(ave instanceof Pinguim)) antes de chamar voar()' },
      { valor: 'lsp_separar', cod: 'Fix 3', rotulo: 'Corrigir a hierarquia (LSP): Pinguim herda de Ave, e apenas aves que voam implementam Voador' },
    ],
    motivo: 'Pelo Princípio da Substituição de Liskov (LSP), uma subclasse nunca deve quebrar o contrato prometido pela superclasse. A hierarquia deve refletir capacidades reais.',
  },
];

function criarEstadoInicial() {
  return {
    etapaAtiva: 'estado',
    concluidas: {
      estado: false,
      encap: false,
      hercomp: false,
      poli: false,
      iface: false,
      solid: false,
      review: false,
    },
    feedback: {},
    validado: {},
    // Simulacao ao vivo da Etapa 1
    sim1: {
      ana: 500,
      bruno: 200,
      log: 'Pronto: clique nos botões de contaAna ou contaBruno para observar cada estado.',
      logTipo: 'aviso',
    },
    // Simulacao ao vivo da Etapa 2
    sim2: {
      saldo: 500,
      log: 'Objeto inicializado com saldo R$ 500,00. Teste um acesso direto ou um saque inválido.',
      logTipo: 'aviso',
    },
    respostas: {
      estado: {},
      encap: {},
      hercomp: {},
      poli: {},
      iface: {},
      solid: {},
      review: {},
    },
  };
}

function montarInstancia(container) {
  let estado = criarEstadoInicial();

  function contarConcluidas() {
    return Object.values(estado.concluidas).filter(Boolean).length;
  }

  function definirResposta(etapa, item, valor) {
    estado.respostas[etapa][item] = valor;
    estado.validado[etapa] = false;
    estado.feedback[etapa] = null;
    if (etapa === 'encap') {
      // Restaura saldo se o aluno estiver reconfigurando a blindagem
      if (estado.sim2.saldo < 0) {
        estado.sim2.saldo = 500;
        estado.sim2.log = 'Saldo restaurado para R$ 500,00 após ajuste de configuração.';
        estado.sim2.logTipo = 'aviso';
      }
    }
    render();
  }

  function executarAcaoSim1(alvo, delta) {
    const atual = estado.sim1[alvo];
    const nome = alvo === 'ana' ? 'contaAna' : 'contaBruno';
    if (delta < 0 && atual + delta < 0) {
      estado.sim1.log = `${nome}.sacar(${Math.abs(delta)}) -> recusado: saldo insuficiente (${fmtReais(atual)}).`;
      estado.sim1.logTipo = 'erro';
    } else {
      estado.sim1[alvo] = atual + delta;
      const op = delta > 0 ? `depositar(${delta})` : `sacar(${Math.abs(delta)})`;
      const outro = alvo === 'ana' ? 'contaBruno' : 'contaAna';
      estado.sim1.log = `${nome}.${op} -> saldo agora é ${fmtReais(estado.sim1[alvo])} (${outro} segue intacta).`;
      estado.sim1.logTipo = 'ok';
    }
    render();
  }

  function executarAcaoSim2(acao) {
    const resp = estado.respostas.encap;
    const estaPrivado = resp.visibilidade === 'privado';
    const temValidacao = resp.validacao === 'validar_regra';

    if (acao === 'forcar_saldo') {
      if (estaPrivado) {
        estado.sim2.log = 'SyntaxError / Acesso negado: #saldo é privado e não pode ser alterado diretamente fora da classe!';
        estado.sim2.logTipo = 'ok';
      } else {
        estado.sim2.saldo = -5000;
        estado.sim2.log = 'FALHA DE INTEGRIDADE: conta.saldo = -5000 sobrescreveu o estado diretamente para -R$ 5.000,00!';
        estado.sim2.logTipo = 'erro';
      }
    } else if (acao === 'sacar_invalido') {
      if (temValidacao) {
        estado.sim2.log = `Saque de R$ 900,00 recusado pela validação do método sacar(): saldo protegido em ${fmtReais(estado.sim2.saldo)}.`;
        estado.sim2.logTipo = 'ok';
      } else {
        estado.sim2.saldo = estado.sim2.saldo - 900;
        estado.sim2.log = `SEM VALIDAÇÃO: sacar(900) debitou sem checar limites e deixou o saldo em ${fmtReais(estado.sim2.saldo)}!`;
        estado.sim2.logTipo = 'erro';
      }
    } else if (acao === 'reset_sim2') {
      estado.sim2.saldo = 500;
      estado.sim2.log = 'Estado da conta reiniciado para R$ 500,00.';
      estado.sim2.logTipo = 'aviso';
    }
    render();
  }

  function validarLista(etapa, itens) {
    const resp = estado.respostas[etapa];
    const faltando = itens.filter((it) => !resp[it.id]);
    if (faltando.length > 0) {
      estado.validado[etapa] = false;
      estado.feedback[etapa] = {
        tipo: 'erro',
        titulo: 'Faltam respostas nesta etapa',
        texto: `Responda todos os ${itens.length} itens antes de validar (faltam ${faltando.length}).`,
      };
      render();
      return false;
    }

    estado.validado[etapa] = true;
    const acertos = itens.filter((it) => resp[it.id] === it.correta).length;
    if (acertos === itens.length) {
      estado.concluidas[etapa] = true;
      estado.feedback[etapa] = {
        tipo: 'ok',
        titulo: `Etapa concluída (${acertos}/${itens.length})!`,
        texto: 'Excelente raciocínio orientado a objetos. Revise os destaques e avance para a próxima etapa.',
      };
      render();
      return true;
    }

    estado.concluidas[etapa] = false;
    estado.feedback[etapa] = {
      tipo: 'erro',
      titulo: `Você acertou ${acertos} de ${itens.length}`,
      texto: 'Veja os itens marcados em vermelho, ajuste suas escolhas e valide novamente.',
    };
    render();
    return false;
  }

  function validarEtapa(etapa) {
    if (etapa === 'estado') return validarLista('estado', ESTADO_ITENS);
    if (etapa === 'encap') return validarLista('encap', ENCAP_ITENS);
    if (etapa === 'hercomp') return validarLista('hercomp', HERCOMP_ITENS);
    if (etapa === 'poli') return validarLista('poli', POLI_ITENS);
    if (etapa === 'iface') return validarLista('iface', IFACE_ITENS);
    if (etapa === 'solid') return validarLista('solid', [...SOLID_TAREFAS, SOLID_DIAG]);
    if (etapa === 'review') return validarLista('review', REVIEW_ITENS);
    return false;
  }

  function renderCardOpcoes(etapa, item, opcoes, titulo, desc, extraHtml = '') {
    const escolha = estado.respostas[etapa][item.id];
    const jaValidado = Boolean(estado.validado[etapa]);
    const acertou = escolha === item.correta;
    const classeCard = jaValidado ? (acertou ? 'ok' : 'erro') : '';

    const botoes = opcoes.map((op) => `
      <button
        type="button"
        class="poo-opcao-btn"
        aria-pressed="${escolha === op.valor ? 'true' : 'false'}"
        data-etapa="${etapa}"
        data-item="${item.id}"
        data-valor="${op.valor}"
      >
        <span class="poo-opcao-cod">${esc(op.cod)}</span>
        <span>${esc(op.rotulo)}</span>
      </button>
    `).join('');

    const motivoHtml = jaValidado
      ? `<div class="poo-card-motivo ${acertou ? 'ok' : 'erro'}"><strong>${acertou ? 'Correto:' : 'Revise:'}</strong> ${esc(item.motivo)}</div>`
      : '';

    return `
      <div class="poo-card ${classeCard}">
        <div class="poo-card-cab">
          <span class="poo-card-titulo">${esc(titulo)}</span>
          ${item.codigoTag ? `<span class="poo-card-cod">${esc(item.codigoTag)}</span>` : ''}
        </div>
        ${desc ? `<p class="poo-card-desc">${esc(desc)}</p>` : ''}
        ${extraHtml}
        <div class="poo-opcoes">${botoes}</div>
        ${motivoHtml}
      </div>
    `;
  }

  // ---------- Renderizacao Etapa 1 ----------
  function renderEtapaEstado() {
    const cards = ESTADO_ITENS.map((it) =>
      renderCardOpcoes('estado', it, it.opcoes, it.titulo, it.pergunta)
    ).join('');

    return `
      <div class="poo-etapa-cab">
        <span class="poo-etapa-tag">Etapa 1 de ${ETAPAS.length} ${renderBadgeNivel('Base')}</span>
        <h3>Classe vs Objeto e Estado</h3>
        <p>Uma classe define a estrutura e os comportamentos; cada instância criada com <code>new</code> carrega seu próprio estado. Teste os botões nas duas contas e responda aos 3 diagnósticos.</p>
      </div>

      <div class="poo-palco">
        <div class="poo-grid-3">
          <div class="poo-molde-card">
            <div class="poo-molde-cab">
              <span>class ContaBancaria</span>
              <span class="poo-tag-mini">Molde</span>
            </div>
            <div class="poo-molde-sec">
              <span class="poo-molde-rotulo">Atributos (dados)</span>
              <div>titular: string</div>
              <div>saldo: number</div>
            </div>
            <div class="poo-molde-sec">
              <span class="poo-molde-rotulo">Métodos (ações)</span>
              <div>depositar(valor)</div>
              <div>sacar(valor)</div>
            </div>
          </div>

          <div class="poo-molde-card">
            <div class="poo-molde-cab instancia">
              <span>contaAna</span>
              <span class="poo-tag-mini">Instância #1</span>
            </div>
            <div class="poo-molde-sec">
              <span class="poo-molde-rotulo">Estado em memória</span>
              <div class="poo-kv-linha"><span>titular:</span><strong>"Ana"</strong></div>
              <div class="poo-kv-linha"><span>saldo:</span><span class="poo-saldo-val">${esc(fmtReais(estado.sim1.ana))}</span></div>
            </div>
            <div class="poo-inst-acoes">
              <button type="button" class="poo-mini-btn" data-sim1-alvo="ana" data-sim1-delta="100">+ Depositar R$ 100</button>
              <button type="button" class="poo-mini-btn" data-sim1-alvo="ana" data-sim1-delta="-50">- Sacar R$ 50</button>
            </div>
          </div>

          <div class="poo-molde-card">
            <div class="poo-molde-cab instancia">
              <span>contaBruno</span>
              <span class="poo-tag-mini">Instância #2</span>
            </div>
            <div class="poo-molde-sec">
              <span class="poo-molde-rotulo">Estado em memória</span>
              <div class="poo-kv-linha"><span>titular:</span><strong>"Bruno"</strong></div>
              <div class="poo-kv-linha"><span>saldo:</span><span class="poo-saldo-val">${esc(fmtReais(estado.sim1.bruno))}</span></div>
            </div>
            <div class="poo-inst-acoes">
              <button type="button" class="poo-mini-btn" data-sim1-alvo="bruno" data-sim1-delta="100">+ Depositar R$ 100</button>
              <button type="button" class="poo-mini-btn" data-sim1-alvo="bruno" data-sim1-delta="-50">- Sacar R$ 50</button>
            </div>
          </div>
        </div>

        <div class="poo-log-box" aria-live="polite">
          <span class="log-${esc(estado.sim1.logTipo)}">&gt; ${esc(estado.sim1.log)}</span>
        </div>
      </div>

      <div class="poo-lista-cards">${cards}</div>

      <details class="sim-dica-box">
        <summary>Ver dica</summary>
        <p>Pense na planta de uma casa (classe) versus duas casas construídas a partir dela (objetos). Pintar a parede de uma casa não muda a cor da outra.</p>
      </details>
    `;
  }

  // ---------- Renderizacao Etapa 2 ----------
  function renderEtapaEncap() {
    const resp = estado.respostas.encap;
    const privado = resp.visibilidade === 'privado';
    const valida = resp.validacao === 'validar_regra';
    const blindada = privado && valida;

    const codigoAtual = `class ContaBancaria {
  ${privado ? '#saldo = 500; // privado: invisível fora da classe' : 'saldo = 500; // público: qualquer código altera!'}

  sacar(valor) {
    ${valida
      ? 'if (valor <= 0 || valor > this.#saldo) return false;\n    this.#saldo -= valor;\n    return true;'
      : `this.${privado ? '#saldo' : 'saldo'} -= valor; // sem checar se há saldo!`}
  }
}`;

    const cards = ENCAP_ITENS.map((it) =>
      renderCardOpcoes('encap', it, it.opcoes, it.titulo, it.pergunta)
    ).join('');

    return `
      <div class="poo-etapa-cab">
        <span class="poo-etapa-tag">Etapa 2 de ${ETAPAS.length} ${renderBadgeNivel('Base')}</span>
        <h3>Encapsulamento na prática</h3>
        <p>Um trecho externo escreveu <code>conta.saldo = -5000</code> e corrompeu a conta. Escolha como blindar a classe e teste os ataques ao vivo no objeto.</p>
      </div>

      <div class="poo-grid-2">
        <div class="poo-code-wrap">
          <div class="poo-code-bar">
            <span>ContaBancaria.js (versão atual)</span>
            <span class="poo-code-tag ${blindada ? 'ok' : 'erro'}">${blindada ? 'Blindada' : 'Vulnerável'}</span>
          </div>
          <pre class="poo-code">${esc(codigoAtual)}</pre>
        </div>

        <div class="poo-molde-card">
          <div class="poo-molde-cab ${blindada ? 'blindado' : 'vulneravel'}">
            <span>Teste ao vivo: contaAna</span>
            <span class="poo-tag-mini">${privado ? '#saldo privado' : 'saldo público'}</span>
          </div>
          <div class="poo-molde-sec">
            <span class="poo-molde-rotulo">Estado atual do objeto</span>
            <div class="poo-kv-linha">
              <span>${privado ? '#saldo' : 'saldo'}:</span>
              <span class="poo-saldo-val ${estado.sim2.saldo < 0 ? 'negativo' : ''}">${esc(fmtReais(estado.sim2.saldo))}</span>
            </div>
            <div class="poo-kv-linha">
              <span>Validação em sacar():</span>
              <strong>${valida ? 'Ativa' : 'Desativada'}</strong>
            </div>
          </div>
          <div class="poo-inst-acoes">
            <button type="button" class="poo-mini-btn perigo" data-sim2="forcar_saldo">Executar conta.saldo = -5000</button>
            <button type="button" class="poo-mini-btn perigo" data-sim2="sacar_invalido">Executar conta.sacar(900)</button>
            <button type="button" class="poo-mini-btn" data-sim2="reset_sim2">Restaurar R$ 500</button>
          </div>
        </div>
      </div>

      <div class="poo-log-box" aria-live="polite">
        <span class="log-${esc(estado.sim2.logTipo)}">&gt; ${esc(estado.sim2.log)}</span>
      </div>

      <div class="poo-lista-cards">${cards}</div>

      <details class="sim-dica-box">
        <summary>Ver dica</summary>
        <p>Encapsular não é apenas esconder dados: é impedir mudanças arbitrárias de fora e centralizar as regras de validade dentro dos métodos da própria classe.</p>
      </details>
    `;
  }

  // ---------- Renderizacao Etapa 3 ----------
  function renderEtapaHerComp() {
    const cards = HERCOMP_ITENS.map((it) => {
      const escolha = estado.respostas.hercomp[it.id];
      const previa = escolha === 'heranca'
        ? it.previaHeranca
        : escolha === 'composicao'
          ? it.previaComp
          : 'Selecione uma opção abaixo para visualizar a estrutura sugerida.';
      return renderCardOpcoes(
        'hercomp',
        it,
        HERCOMP_OPCOES,
        it.par,
        it.contexto,
        `<div class="poo-card-previa">${esc(previa)}</div>`
      );
    }).join('');

    return `
      <div class="poo-etapa-cab">
        <span class="poo-etapa-tag">Etapa 3 de ${ETAPAS.length} ${renderBadgeNivel('Intermediário')}</span>
        <h3>Herança vs Composição</h3>
        <p>Herança exagerada cria hierarquias rígidas difíceis de manter. Analise os 3 pares reais abaixo e decida onde cabe <strong>Herança ("é um")</strong> e onde cabe <strong>Composição ("tem um")</strong>.</p>
      </div>

      <div class="poo-lista-cards">${cards}</div>

      <details class="sim-dica-box">
        <summary>Ver dica</summary>
        <p>Faça o teste da frase em voz alta: "A é um tipo de B?" sugere herança. "A possui ou é montado com B?" sugere composição.</p>
      </details>
    `;
  }

  // ---------- Renderizacao Etapa 4 ----------
  function renderEtapaPoli() {
    const resp = estado.respostas.poli;
    const mostrouLimpo = resp.contrato === 'polimorfismo' && resp.chamada === 'despacho';

    const codigoRuim = `function processarPagamento(tipo, valor) {
  if (tipo === 'PIX') {
    return gerarQrCodePix(valor);
  } else if (tipo === 'BOLETO') {
    return emitirLinhaDigitavel(valor);
  } else if (tipo === 'CARTAO') {
    return autorizarOperadora(valor);
  }
  // A cada novo meio, precisa abrir e editar esta função!
}`;

    const codigoLimpo = `// Contrato comum: MetodoPagamento { pagar(valor) }
class Pix { pagar(valor) { return gerarQrCodePix(valor); } }
class Boleto { pagar(valor) { return emitirLinhaDigitavel(valor); } }
class Cartao { pagar(valor) { return autorizarOperadora(valor); } }

function checkout(metodo, valor) {
  return metodo.pagar(valor); // zero if/else por tipo!
}`;

    const cards = POLI_ITENS.map((it) =>
      renderCardOpcoes('poli', it, it.opcoes, it.titulo, it.pergunta)
    ).join('');

    return `
      <div class="poo-etapa-cab">
        <span class="poo-etapa-tag">Etapa 4 de ${ETAPAS.length} ${renderBadgeNivel('Intermediário')}</span>
        <h3>Polimorfismo eliminando if/else gigante</h3>
        <p>Observe a função abaixo cheia de condicionais por tipo. Escolha a refatoração polimórfica correta para desbloquear o código limpo resultante.</p>
      </div>

      <div class="${mostrouLimpo ? 'poo-grid-2' : ''}">
        <div class="poo-code-wrap">
          <div class="poo-code-bar">
            <span>pagamentoLegado.js (antes)</span>
            <span class="poo-code-tag erro">Acoplado por tipo</span>
          </div>
          <pre class="poo-code">${esc(codigoRuim)}</pre>
        </div>

        ${mostrouLimpo ? `
          <div class="poo-code-wrap">
            <div class="poo-code-bar">
              <span>checkoutPolimorfico.js (depois)</span>
              <span class="poo-code-tag ok">Polimórfico</span>
            </div>
            <pre class="poo-code">${esc(codigoLimpo)}</pre>
          </div>
        ` : ''}
      </div>

      <div class="poo-lista-cards">${cards}</div>

      <details class="sim-dica-box">
        <summary>Ver dica</summary>
        <p>Quando objetos diferentes respondem à mesma assinatura de método, quem chama não precisa perguntar "qual é o seu tipo?" antes de executar a ação.</p>
      </details>
    `;
  }

  // ---------- Renderizacao Etapa 5 ----------
  function renderEtapaIface() {
    const resp = estado.respostas.iface;
    const desacoplado = resp.dependencia === 'interface_notificador';

    const codigoAcoplado = `class PedidoService {
  confirmarPedido(pedido) {
    // Acoplamento forte: preso ao provedor concreto!
    const mailer = new SendGridEmail();
    mailer.send(pedido.email, "Pedido confirmado");
  }
}`;

    const cards = IFACE_ITENS.map((it) =>
      renderCardOpcoes('iface', it, it.opcoes, it.titulo, it.pergunta)
    ).join('');

    return `
      <div class="poo-etapa-cab">
        <span class="poo-etapa-tag">Etapa 5 de ${ETAPAS.length} ${renderBadgeNivel('Intermediário')}</span>
        <h3>Interfaces e Contratos</h3>
        <p>A empresa vai migrar o envio de e-mails de <strong>SendGrid</strong> para <strong>Amazon SES</strong> sem parar o e-commerce e sem reescrever a lógica de pedidos. Analise o acoplamento abaixo.</p>
      </div>

      <div class="poo-palco">
        <div class="poo-fluxo" aria-label="Diagrama de dependência">
          <div class="poo-no">
            <strong>PedidoService</strong>
            <small>Regra de negócio</small>
          </div>
          <span class="poo-seta">--&gt;</span>
          <div class="poo-no ${desacoplado ? 'contrato' : ''}">
            <strong>${desacoplado ? '«interface» Notificador' : 'SendGridEmail'}</strong>
            <small>${desacoplado ? 'enviar(destino, msg)' : 'Classe concreta fixa'}</small>
          </div>
          ${desacoplado ? `
            <span class="poo-seta">&lt;--</span>
            <div class="poo-no ativo">
              <strong>SendGrid / AmazonSES</strong>
              <small>Implementações trocáveis</small>
            </div>
          ` : ''}
        </div>
      </div>

      <div class="poo-code-wrap">
        <div class="poo-code-bar">
          <span>PedidoService.js (cenário atual)</span>
          <span class="poo-code-tag erro">Dependência concreta</span>
        </div>
        <pre class="poo-code">${esc(codigoAcoplado)}</pre>
      </div>

      <div class="poo-lista-cards">${cards}</div>

      <details class="sim-dica-box">
        <summary>Ver dica</summary>
        <p>Pense na tomada elétrica: o aparelho não é soldado na usina, ele depende apenas do formato do pino (contrato) para funcionar com qualquer fonte compatível.</p>
      </details>
    `;
  }

  // ---------- Renderizacao Etapa 6 ----------
  function renderEtapaSolid() {
    const codigoDeus = `class PedidoService {
  finalizar(pedido) {
    const frete = this.calcularFretePorCep(pedido.cep, pedido.peso);
    this.db.query("INSERT INTO pedidos VALUES (...)", [pedido, frete]);
    const pdf = this.montarPdfNotaFiscal(pedido, frete);
    this.whatsappApi.enviar(pedido.telefone, "Nota pronta!", pdf);
  }
}`;

    const cardsTarefas = SOLID_TAREFAS.map((t, idx) =>
      renderCardOpcoes(
        'solid',
        t,
        SOLID_CLASSES,
        `Responsabilidade ${idx + 1}: ${t.tarefa}`,
        'Para qual classe coesa essa tarefa deve ser movida?'
      )
    ).join('');

    const cardDiag = renderCardOpcoes(
      'solid',
      SOLID_DIAG,
      SOLID_DIAG.opcoes,
      SOLID_DIAG.titulo,
      SOLID_DIAG.pergunta
    );

    return `
      <div class="poo-etapa-cab">
        <span class="poo-etapa-tag">Etapa 6 de ${ETAPAS.length} ${renderBadgeNivel('Produção')}</span>
        <h3>SOLID na prática (SRP e OCP)</h3>
        <p>A "Classe Deus" <code>PedidoService</code> abaixo faz tudo sozinha. Qualquer mudança no layout do PDF ou na API do WhatsApp obriga a mexer na mesma classe que grava no banco. Separe as responsabilidades e identifique o princípio violado.</p>
      </div>

      <div class="poo-code-wrap">
        <div class="poo-code-bar">
          <span>PedidoService.js (Classe Deus)</span>
          <span class="poo-code-tag erro">4 motivos para mudar</span>
        </div>
        <pre class="poo-code">${esc(codigoDeus)}</pre>
      </div>

      <div class="poo-lista-cards">
        ${cardsTarefas}
        ${cardDiag}
      </div>

      <details class="sim-dica-box">
        <summary>Ver dica</summary>
        <p>Agrupe cada tarefa pelo motivo que faria um desenvolvedor editar aquele código no futuro: logística, banco de dados, documento ou mensageria.</p>
      </details>
    `;
  }

  // ---------- Renderizacao Etapa 7 ----------
  function renderEtapaReview() {
    const codigoReview = `// [Problema 1] Encapsulamento quebrado
cliente.limiteCredito = 999999;
cliente.senhaHash = "1234";

// [Problema 2] Desconto acoplado por tipo
function calcularDesconto(cliente, total) {
  switch (cliente.plano) {
    case "OURO": return total * 0.15;
    case "PRATA": return total * 0.08;
    default: return 0;
  }
}

// [Problema 3] Herança forçada
class AveVoadora { voar() { return "Voando"; } }
class Pinguim extends AveVoadora {
  voar() { throw new Error("Pinguim não voa!"); }
}`;

    const cards = REVIEW_ITENS.map((it) =>
      renderCardOpcoes('review', it, it.opcoes, it.titulo, it.contexto)
    ).join('');

    return `
      <div class="poo-etapa-cab">
        <span class="poo-etapa-tag">Etapa 7 de ${ETAPAS.length} ${renderBadgeNivel('Produção')}</span>
        <h3>Code Review de Produção</h3>
        <p>Um Pull Request chegou para revisão com 3 problemas clássicos de Orientação a Objetos. Aponte a correção arquitetural adequada para cada bloco antes de aprovar o merge.</p>
      </div>

      <div class="poo-code-wrap">
        <div class="poo-code-bar">
          <span>pull-request-482.js</span>
          <span class="poo-code-tag erro">3 alertas no Review</span>
        </div>
        <pre class="poo-code">${esc(codigoReview)}</pre>
      </div>

      <div class="poo-lista-cards">${cards}</div>

      <details class="sim-dica-box">
        <summary>Ver dica</summary>
        <p>Analise cada problema sob três lentes: proteção de estado interno, facilidade de estender sem editar funções antigas, e se toda subclasse realmente cumpre o que a superclasse promete.</p>
      </details>
    `;
  }

  function render() {
    const concluidas = contarConcluidas();
    const total = ETAPAS.length;
    const ativa = estado.etapaAtiva;
    const idxAtiva = ETAPAS.findIndex((e) => e.id === ativa);
    const proxEtapa = idxAtiva >= 0 && idxAtiva < total - 1 ? ETAPAS[idxAtiva + 1] : null;
    const fb = estado.feedback[ativa];

    const abasHtml = ETAPAS.map((et, i) => {
      const feita = estado.concluidas[et.id];
      const selecionada = et.id === ativa;
      return `
        <button
          type="button"
          class="poo-aba ${feita ? 'concluida' : ''}"
          role="tab"
          aria-selected="${selecionada ? 'true' : 'false'}"
          data-aba="${et.id}"
        >
          <span class="poo-aba-num">${feita ? '✓' : i + 1}</span>
          <span>${esc(et.curto)}</span>
        </button>
      `;
    }).join('');

    let miolo = '';
    if (ativa === 'estado') miolo = renderEtapaEstado();
    else if (ativa === 'encap') miolo = renderEtapaEncap();
    else if (ativa === 'hercomp') miolo = renderEtapaHerComp();
    else if (ativa === 'poli') miolo = renderEtapaPoli();
    else if (ativa === 'iface') miolo = renderEtapaIface();
    else if (ativa === 'solid') miolo = renderEtapaSolid();
    else if (ativa === 'review') miolo = renderEtapaReview();

    const IDE_META = {
      estado: { arq: 'ContaBancaria.ts', testes: ['Instâncias isoladas na Heap (#0x1A vs #0x2B)', 'depositar() soma só na conta alvo', 'sacar() respeita estado próprio'] },
      encap: { arq: 'ContaSegura.ts', testes: ['Bloqueia escrita direta conta.saldo = -5000', 'Valida valor > 0 em sacar()', 'Mantém invariante de saldo >= 0'] },
      hercomp: { arq: 'PedidoComposicao.ts', testes: ['Evita explosão de subclasses', 'Troca peça de Frete em runtime', 'Relação "tem um" desacoplada'] },
      poli: { arq: 'Checkout.ts', testes: ['Zero if/else por tipo de pagamento', 'Pix, Cartão e Boleto executam pagar()', 'Aceita novo meio sem editar Checkout'] },
      iface: { arq: 'MetodoPagamento.ts', testes: ['Contrato define assinatura clara', 'Todas as classes implementam pagar(valor)', 'Desacoplamento por abstração'] },
      solid: { arq: 'PedidoService.ts', testes: ['SRP: Regra separada de Banco e E-mail', 'OCP: Extensível por novas classes', 'DIP: Aceita FakeRepo em memória (1 ms)'] },
      review: { arq: 'PullRequest_#48.diff', testes: ['Sem atributo público mutável', 'Sem subclasse mentindo contrato (LSP)', 'Sem acoplamento duro no banco'] },
    };
    const ide = IDE_META[ativa] || IDE_META.estado;
    const passou = Boolean(estado.concluidas[ativa]);
    const linhasCod = ativa === 'encap'
      ? [
          'class ContaBancaria {',
          passou ? '  private saldo: number = 500; // protegido' : '  public saldo: number = 500;  // exposto!',
          '  sacar(valor: number) {',
          passou ? '    if (valor <= 0 || valor > this.saldo) throw Error();' : '    this.saldo -= valor; // sem validação!',
          '    this.saldo -= valor;',
          '  }',
          '}',
        ]
      : ativa === 'poli'
        ? [
            'interface MetodoPagamento { pagar(valor: number): void; }',
            'class Checkout {',
            '  finalizar(meio: MetodoPagamento, valor: number) {',
            passou ? '    meio.pagar(valor); // polimorfismo limpo!' : '    if (tipo === "pix") ... else if (tipo === "cartao") ...',
            '  }',
            '}',
          ]
        : [
            `// Arquivo ativo: ${ide.arq}`,
            `// Etapa: ${ETAPAS.find(e => e.id === ativa)?.titulo || ativa}`,
            'const instanciaA = new Dominio("Ana", 500);',
            'const instanciaB = new Dominio("Bruno", 1200);',
            passou ? '// Status: arquitetura validada e pronta para PR' : '// Ajuste o design abaixo e clique em "Executar Testes"',
          ];

    const colorirTs = (linha) => {
      const idx = linha.indexOf('//');
      const cod = idx >= 0 ? linha.slice(0, idx) : linha;
      const com = idx >= 0 ? linha.slice(idx) : '';
      const codHtml = esc(cod).replace(/\b(class|interface|private|public|protected|const|new|if|throw|return|number|string|void)\b/g, '<span class="tok-kw">$1</span>');
      return codHtml + (com ? `<span class="tok-com">${esc(com)}</span>` : '');
    };

    const ideHtml = `
      <div class="poo-ide">
        <div class="poo-ide-bar">
          <div class="poo-ide-dots" aria-hidden="true"><i></i><i></i><i></i></div>
          <span class="poo-ide-app">VS Code · bancada-poo</span>
          <span class="poo-ide-tab">${esc(ide.arq)}</span>
          <span class="poo-ide-status ${passou ? 'ok' : 'pend'}">${passou ? '3/3 PASS (1 ms)' : 'Aguardando validação'}</span>
          <button type="button" class="poo-ide-run" data-acao="validar">▶ Executar testes</button>
        </div>
        <div class="poo-ide-grid">
          <div class="poo-ide-explorer" aria-label="Arquivos do projeto">
            <div class="poo-ide-exp-tit">EXPLORER</div>
            ${Object.entries(IDE_META).map(([k, m]) => `<button type="button" class="poo-ide-file ${k === ativa ? 'ativo' : ''}" data-aba="${k}">${esc(m.arq)}</button>`).join('')}
          </div>
          <div class="poo-ide-code"><pre>${linhasCod.map((l, idx) => `<span><em>${idx + 1}</em>${colorirTs(l)}</span>`).join('')}</pre></div>
          <div class="poo-ide-tests">
            <div class="poo-ide-tests-tit">Test Runner (Unitários + Heap)</div>
            <ul>${ide.testes.map(t => `<li class="${passou ? 'ok' : ''}"><span>${passou ? '✓' : '○'}</span>${esc(t)}</li>`).join('')}</ul>
          </div>
        </div>
      </div>
    `;

    container.innerHTML = `
      <div class="poo-sim">
        <div class="poo-topo">
          <div class="poo-titulo-wrap">
            <span class="poo-titulo">POO Workbench</span>
            <span class="poo-badge">Mini-IDE & Test Runner</span>
          </div>
          <div class="poo-topo-acoes">
            <span class="poo-progresso ${concluidas === total ? 'completo' : ''}" aria-live="polite">${concluidas}/${total} concluídas</span>
            <button type="button" class="poo-btn-reset" data-acao="reset">Reiniciar laboratório</button>
          </div>
        </div>

        <div class="poo-abas" role="tablist" aria-label="Etapas do POO Workbench">
          ${abasHtml}
        </div>

        <div class="poo-corpo" role="tabpanel">
          ${concluidas === total ? `
            <div class="poo-conclusao-banner">
              <strong>Laboratório completo (${total}/${total})!</strong>
              <span>Você dominou classe e estado, encapsulamento, composição, polimorfismo, contratos, SOLID e code review de produção.</span>
            </div>
          ` : ''}

          ${ideHtml}
          ${miolo}

          <div class="poo-acoes">
            <button type="button" class="poo-btn-validar" data-acao="validar">Validar etapa</button>
            ${estado.concluidas[ativa] && proxEtapa ? `
              <button type="button" class="poo-btn-prox" data-aba="${proxEtapa.id}">Próxima etapa: ${esc(proxEtapa.curto)} →</button>
            ` : ''}
          </div>

          ${fb ? `
            <div class="poo-feedback ${fb.tipo}" role="status" aria-live="polite">
              <strong>${esc(fb.titulo)}</strong>
              <span>${esc(fb.texto)}</span>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  container.addEventListener('click', (ev) => {
    const alvo = ev.target.closest('button');
    if (!alvo || !container.contains(alvo)) return;

    if (alvo.dataset.aba) {
      estado.etapaAtiva = alvo.dataset.aba;
      render();
      return;
    }

    if (alvo.dataset.sim1Alvo && alvo.dataset.sim1Delta) {
      executarAcaoSim1(alvo.dataset.sim1Alvo, Number(alvo.dataset.sim1Delta));
      return;
    }

    if (alvo.dataset.sim2) {
      executarAcaoSim2(alvo.dataset.sim2);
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

export function montarPooSim(raiz = document) {
  if (!raiz || typeof raiz.querySelectorAll !== 'function') return;
  const alvos = raiz.querySelectorAll('[data-poo-sim]');
  alvos.forEach((el) => {
    if (el.dataset.pooSimMontado === '1') return;
    el.dataset.pooSimMontado = '1';
    montarInstancia(el);
  });
}
