// Bancada interativa 3D de diagnóstico para as aulas "Juntando tudo" (note, desk e ele).
// Uma única tela, sem spoilers: o aluno escolhe as ferramentas em qualquer ordem e fecha o diagnóstico.
import './bancadaDesafio.css';
import * as THREE from 'three';
import { Cena, etiqueta } from './three/cena.js';
import { cenaNotebook, cenaCarregador } from './three/cenasNote.js';
import { cenaSimples, cenaLed, cenaSerPar, cenaMulti } from './three/cenas.js';
import { desktop, conector24, pinoLocal } from './three/desktop.js';
import { V, fio, trecho, multimetro3d } from './three/pecas.js';

const VERMELHO = 0xc9362a;
const PRETO = 0x2b2f36;
const DIR_PADRAO = V(1, 1.25, 1.45);
const DIR_FRENTE = V(0.35, 0.55, 1.0);
const DIR_TOPO = V(0.45, 1.65, 1.15);

const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function criarPonta(de, para, cor) {
  const g = new THREE.Group();
  g.add(fio(de, para, cor, 26, 1.1).objeto);
  g.add(trecho([para, V(para.x - 6, para.y + 12, para.z + 4)], cor, 2.0));
  return g;
}

// Montagens 3D para a bancada de PC de mesa (desk)
function cenaDeskGabinete(rotulosAtivos = [], extra = []) {
  const D = desktop();
  const g = new THREE.Group();
  g.add(D.objeto);
  for (const k of rotulosAtivos) {
    const r = D.rotulos[k];
    if (r) g.add(etiqueta(r[0], r[1]));
  }
  for (const [txt, pos, tipo] of extra) g.add(etiqueta(txt, pos, tipo || ''));
  return { objeto: g, fluxos: [], sombra: 360 };
}

function cenaDeskConector({ pino, visor, jumper, rotuloPino, aviso, avisoTipo }) {
  const g = new THREE.Group();
  const posCon = V(-24, 0, 10);
  const C = conector24();
  C.objeto.position.copy(posCon);
  C.jumper.visible = !!jumper;
  g.add(C.objeto);

  const M = multimetro3d(24, -26, visor || '0,00');
  g.add(M.objeto);

  if (pino) {
    const alvoVerm = pinoLocal(pino).clone().add(posCon);
    const alvoPret = pinoLocal(24).clone().add(posCon);
    g.add(criarPonta(M.jacks.v, alvoVerm, VERMELHO));
    g.add(criarPonta(M.jacks.com, alvoPret, PRETO));
    if (rotuloPino) g.add(etiqueta(rotuloPino, alvoVerm.clone().add(V(0, 14, 0))));
    g.add(etiqueta('terra (preto)', alvoPret.clone().add(V(-10, 10, 12))));
  } else if (jumper) {
    const p16 = pinoLocal(16).clone().add(posCon);
    g.add(etiqueta('jumper verde + preto', p16.clone().add(V(0, 16, 0))));
  }

  if (aviso) g.add(etiqueta(aviso, V(46, 22, -22), avisoTipo || ''));
  return { objeto: g, fluxos: [], sombra: 160 };
}

// Configuração das 3 bancadas de mistério (6 casos cada)
const BANCADAS = {
  note: {
    titulo: 'Bancada 3D: Notebooks',
    opcoes: [
      { id: 'carregador', rotulo: 'Carregador morto' },
      { id: 'dcjack', rotulo: 'DC jack quebrado' },
      { id: 'power', rotulo: 'Botão power aberto' },
      { id: 'tela', rotulo: 'Tela ou cabo flat' },
      { id: 'memoria', rotulo: 'Memória RAM' },
      { id: 'bateria', rotulo: 'Bateria em curto' },
    ],
    ferramentas: [
      {
        id: 'carregador',
        nome: 'Medir carregador (Multímetro)',
        executar: c => ({
          leitura: `Multímetro (P4): ${c.visorCarregador} V`,
          curto: `${c.visorCarregador} V`,
          dir: DIR_TOPO,
          montagem: cenaCarregador({
            alvo: c.carregadorOk ? 'p4' : 'vazio',
            jack: 'v',
            visor: c.visorCarregador,
            invertido: false,
          }),
        }),
      },
      {
        id: 'leds',
        nome: 'Conferir LEDs e tela',
        executar: c => ({
          leitura: `LED ${c.ledAceso ? 'aceso' : 'apagado'} · Tela ${c.telaLabel}`,
          curto: c.ledAceso ? 'LED aceso' : 'LED apagado',
          dir: DIR_PADRAO,
          montagem: cenaNotebook({
            carregador: true,
            led: c.ledAceso,
            tela: c.telaEstado,
          }),
        }),
      },
      {
        id: 'hdmi',
        nome: 'Ligar monitor externo (HDMI)',
        executar: c => ({
          leitura: c.monitorOk ? 'HDMI: Imagem normal no monitor' : 'HDMI: Sem sinal de vídeo',
          curto: c.monitorOk ? 'Imagem OK' : 'Sem sinal',
          dir: DIR_PADRAO,
          montagem: cenaNotebook({
            carregador: true,
            led: c.ledAceso,
            tela: c.telaEstado,
            monitor: true,
            monitorImagem: c.monitorOk,
          }),
        }),
      },
      {
        id: 'dcjack',
        nome: 'Abrir base e testar DC jack',
        executar: c => ({
          leitura: `Placa / DC jack: ${c.dcjackLeitura}`,
          curto: c.dcjackCurto,
          dir: DIR_TOPO,
          montagem: cenaNotebook({
            base: 'aberta',
            led: c.ledAceso,
            destaque: c.destaqueInterno,
          }),
        }),
      },
      {
        id: 'power',
        nome: 'Testar botão power (Bipe)',
        executar: c => ({
          leitura: `Botão power: ${c.powerLeitura}`,
          curto: c.powerCurto,
          dir: DIR_TOPO,
          montagem: (() => {
            const m = cenaNotebook({ base: 'aberta', led: c.ledAceso });
            m.objeto.add(etiqueta(c.powerCurto, V(-90, 26, -70), c.powerOk ? '' : 'perigo'));
            return m;
          })(),
        }),
      },
    ],
    cenaInicial: c => ({
      dir: DIR_PADRAO,
      montagem: cenaNotebook({
        carregador: true,
        led: c.ledAceso,
        tela: c.telaEstado,
      }),
    }),
    casos: [
      {
        relato: '"Parou de ligar ontem depois que o cabo dobrou perto da ponta."',
        carregadorOk: false,
        visorCarregador: '0,00',
        ledAceso: false,
        telaEstado: 'off',
        telaLabel: 'apagada',
        monitorOk: false,
        dcjackLeitura: '0,00 V na placa (sem entrada)',
        dcjackCurto: '0,00 V',
        powerOk: true,
        powerLeitura: '000 · Bipe OK ao apertar',
        powerCurto: '000 · OK',
        resposta: 'carregador',
        explicacao: 'O plugue P4 marcou 0,00 V direto no multímetro. Com a fonte morta não chega energia ao notebook: o primeiro passo é testar outro carregador.',
        link: '#note-2',
        linkTexto: 'Rever aula: Testar o carregador',
      },
      {
        relato: '"A luzinha do carregador acende normal, mas o notebook não dá nenhum sinal."',
        carregadorOk: true,
        visorCarregador: '19,12',
        ledAceso: false,
        telaEstado: 'off',
        telaLabel: 'apagada',
        monitorOk: false,
        dcjackLeitura: '0,00 V na placa (pino quebrado)',
        dcjackCurto: '0,00 V placa',
        powerOk: true,
        powerLeitura: '000 · Bipe OK ao apertar',
        powerCurto: '000 · OK',
        resposta: 'dcjack',
        explicacao: 'O carregador entrega 19,12 V no plugue, mas a tensão zera antes de entrar na placa-mãe. A falha está no conector DC jack solto ou quebrado.',
        link: '#dcjack',
        linkTexto: 'Rever aula: Entrada de energia',
      },
      {
        relato: '"O LED de energia acende quando plugo na tomada, mas aperto o botão e nada acontece."',
        carregadorOk: true,
        visorCarregador: '19,05',
        ledAceso: true,
        telaEstado: 'off',
        telaLabel: 'apagada',
        monitorOk: false,
        dcjackLeitura: '19,04 V chegando na placa',
        dcjackCurto: '19,04 V',
        powerOk: false,
        powerLeitura: 'OL · Não fecha contato ao apertar',
        powerCurto: 'OL (aberto)',
        resposta: 'power',
        explicacao: 'A energia entra normal na placa e o LED acende, mas o botão power marcou OL em continuidade. O interruptor não envia o pulso de partida.',
        link: '#power',
        linkTexto: 'Rever aula: Botão power',
      },
      {
        relato: '"Ele liga, a ventoinha gira, mas a tela fica toda escura."',
        carregadorOk: true,
        visorCarregador: '19,10',
        ledAceso: true,
        telaEstado: 'fraca',
        telaLabel: 'escura',
        monitorOk: true,
        dcjackLeitura: '19,08 V chegando na placa',
        dcjackCurto: '19,08 V',
        powerOk: true,
        powerLeitura: '000 · Bipe OK ao apertar',
        powerCurto: '000 · OK',
        resposta: 'tela',
        explicacao: 'O monitor externo via HDMI mostrou imagem normal, provando que placa, memória e vídeo funcionam. O defeito está na tela, no cabo flat ou no backlight.',
        link: '#note-4',
        linkTexto: 'Rever aula: Liga, mas não dá imagem',
      },
      {
        relato: '"Acende o LED e a ventoinha dispara, mas não aparece imagem em lugar nenhum."',
        carregadorOk: true,
        visorCarregador: '19,15',
        ledAceso: true,
        telaEstado: 'off',
        telaLabel: 'apagada',
        monitorOk: false,
        destaqueInterno: 'ram',
        dcjackLeitura: '19,12 V · Placa energizada',
        dcjackCurto: '19,12 V',
        powerOk: true,
        powerLeitura: '000 · Bipe OK ao apertar',
        powerCurto: '000 · OK',
        resposta: 'memoria',
        explicacao: 'A placa liga com 19 V estáveis, mas não gera imagem nem na tela interna nem no HDMI. O primeiro suspeito clássico é memória RAM mal encaixada ou oxidada.',
        link: '#note-4',
        linkTexto: 'Rever aula: Liga, mas não dá imagem',
      },
      {
        relato: '"Apagou do nada enquanto carregava e agora não acende nem o LED de carga."',
        carregadorOk: true,
        visorCarregador: '19,14',
        ledAceso: false,
        telaEstado: 'off',
        telaLabel: 'apagada',
        monitorOk: false,
        destaqueInterno: 'bateria',
        dcjackLeitura: 'Com bateria: 0,30 V · Sem bateria: 19,10 V',
        dcjackCurto: 'Sem bat: 19,1 V',
        powerOk: true,
        powerLeitura: '000 · Bipe OK ao apertar',
        powerCurto: '000 · OK',
        resposta: 'bateria',
        explicacao: 'O carregador marca 19,14 V fora, mas a tensão derruba para 0,30 V com a bateria plugada e sobe normal ao desconectá-la. A bateria interna está em curto.',
        link: '#note-3',
        linkTexto: 'Rever aula: Sem sinal de vida',
      },
    ],
  },

  desk: {
    titulo: 'Bancada 3D: PC de Mesa',
    opcoes: [
      { id: 'chave', rotulo: 'Chave da fonte desligada' },
      { id: 'semvsb', rotulo: 'Fonte sem +5VSB' },
      { id: 'naoparte', rotulo: 'Fonte não parte' },
      { id: 'baixa12', rotulo: 'Linha +12V fraca' },
      { id: 'botao', rotulo: 'Botão / painel frontal' },
      { id: 'ram', rotulo: 'Memória RAM' },
    ],
    ferramentas: [
      {
        id: 'tomada',
        nome: 'Tomada e chave 110/220 e I/O',
        executar: c => ({
          leitura: c.tomadaTexto,
          curto: c.tomadaCurto,
          dir: DIR_FRENTE,
          montagem: cenaDeskGabinete(['fonte'], [
            [c.tomadaCurto, V(-210, 75, 40), c.chaveOk ? '' : 'perigo'],
          ]),
        }),
      },
      {
        id: 'vsb',
        nome: 'Medir fio roxo (+5VSB)',
        executar: c => ({
          leitura: `Fio roxo (+5VSB): ${c.vsbVisor} V`,
          curto: `${c.vsbVisor} V`,
          dir: DIR_TOPO,
          montagem: cenaDeskConector({
            pino: 9,
            visor: c.vsbVisor,
            jumper: false,
            rotuloPino: 'pino 9 (roxo)',
            aviso: `+5VSB: ${c.vsbVisor} V`,
            avisoTipo: c.vsbOk ? '' : 'perigo',
          }),
        }),
      },
      {
        id: 'jumper',
        nome: 'Jumper no fio verde (PS_ON)',
        executar: c => ({
          leitura: `Jumper PS_ON: ${c.jumperTexto}`,
          curto: c.jumperCurto,
          dir: DIR_TOPO,
          montagem: cenaDeskConector({
            pino: null,
            visor: c.jumperOk ? 'ON' : 'OFF',
            jumper: true,
            aviso: c.jumperCurto,
            avisoTipo: c.jumperOk ? '' : 'perigo',
          }),
        }),
      },
      {
        id: 'v12',
        nome: 'Medir +12V (fio amarelo)',
        executar: c => ({
          leitura: `Fio amarelo (+12V): ${c.v12Visor} V`,
          curto: `${c.v12Visor} V`,
          dir: DIR_TOPO,
          montagem: cenaDeskConector({
            pino: 10,
            visor: c.v12Visor,
            jumper: true,
            rotuloPino: 'pino 10 (amarelo)',
            aviso: `+12V: ${c.v12Visor} V`,
            avisoTipo: c.v12Ok ? '' : 'perigo',
          }),
        }),
      },
      {
        id: 'bipes',
        nome: 'Ouvir bipes / checar painel',
        executar: c => ({
          leitura: c.bipesTexto,
          curto: c.bipesCurto,
          dir: DIR_FRENTE,
          montagem: cenaDeskGabinete(c.rotulosBipe || ['speaker', 'ram', 'painel'], [
            [c.bipesCurto, V(20, 185, 25), c.bipesAlerta ? 'perigo' : ''],
          ]),
        }),
      },
    ],
    cenaInicial: () => ({
      dir: DIR_FRENTE,
      montagem: cenaDeskGabinete(['fonte', 'ram', 'gpu']),
    }),
    casos: [
      {
        relato: '"Mudei o computador de mesa e agora ele não liga de jeito nenhum."',
        chaveOk: false,
        tomadaTexto: 'Tomada 127 V · Chave I/O atrás da fonte em O (desligada)',
        tomadaCurto: 'Chave em O',
        vsbOk: false,
        vsbVisor: '0,00',
        jumperOk: false,
        jumperTexto: 'Ventoinha parada (fonte sem energia)',
        jumperCurto: 'Parada',
        v12Ok: false,
        v12Visor: '0,00',
        bipesTexto: 'Silêncio total · Nenhum LED na placa',
        bipesCurto: 'Sem sinal',
        bipesAlerta: false,
        resposta: 'chave',
        explicacao: 'A tomada tem 127 V, mas a chave traseira da fonte estava em O. Sempre confira tomada, cabo de força e chave I/O antes de desmontar o gabinete.',
        link: '#desk-2',
        linkTexto: 'Rever aula: Tomada, cabos e olho',
      },
      {
        relato: '"Deu um pico de luz ontem à noite e hoje o PC morreu completamente."',
        chaveOk: true,
        tomadaTexto: 'Tomada 127 V · Cabo firme · Chave I/O em I (ligada)',
        tomadaCurto: '127 V · OK',
        vsbOk: false,
        vsbVisor: '0,00',
        jumperOk: false,
        jumperTexto: 'Ventoinha parada mesmo com jumper',
        jumperCurto: 'Não parte',
        v12Ok: false,
        v12Visor: '0,00',
        bipesTexto: 'Silêncio total · Placa sem tensão de standby',
        bipesCurto: 'Morto',
        bipesAlerta: true,
        resposta: 'semvsb',
        explicacao: 'A energia chega na entrada da fonte com a chave ligada, mas o fio roxo (+5VSB) marca 0,00 V. Sem tensão de espera a placa-mãe nem percebe o botão power.',
        link: '#fonteatx',
        linkTexto: 'Rever aula: Testar a fonte ATX',
      },
      {
        relato: '"A luzinha da placa-mãe acende, mas aperto o botão e nada gira."',
        chaveOk: true,
        tomadaTexto: 'Tomada 127 V · Chave I/O em I (ligada)',
        tomadaCurto: '127 V · OK',
        vsbOk: true,
        vsbVisor: '5,05',
        jumperOk: false,
        jumperTexto: 'Ventoinha parada mesmo com jumper verde + preto',
        jumperCurto: 'Não parte',
        v12Ok: false,
        v12Visor: '0,00',
        bipesTexto: 'LED standby aceso · Sem bipes e sem partida',
        bipesCurto: 'Não liga',
        bipesAlerta: true,
        resposta: 'naoparte',
        explicacao: 'Os 5,05 V de espera existem no fio roxo, mas a fonte não parte nem com jumper direto no conector de 24 pinos. O estágio principal da fonte falhou.',
        link: '#fonteatx',
        linkTexto: 'Rever aula: Testar a fonte ATX',
      },
      {
        relato: '"Liga normal, mas desliga sozinho toda vez que abro um jogo pesado."',
        chaveOk: true,
        tomadaTexto: 'Tomada 127 V · Chave I/O em I (ligada)',
        tomadaCurto: '127 V · OK',
        vsbOk: true,
        vsbVisor: '5,04',
        jumperOk: true,
        jumperTexto: 'Ventoinha gira normal ao fechar jumper',
        jumperCurto: 'Gira OK',
        v12Ok: false,
        v12Visor: '11,12',
        bipesTexto: '1 bipe curto · Dá imagem, mas desarma sob carga',
        bipesCurto: '1 bipe',
        bipesAlerta: false,
        resposta: 'baixa12',
        explicacao: 'A norma ATX aceita +12V entre 11,40 V e 12,60 V. Com 11,12 V já sem carga, quando processador e placa de vídeo puxam corrente a tensão cai e o PC desliga.',
        link: '#desk-8',
        linkTexto: 'Rever aula: Desliga sozinho',
      },
      {
        relato: '"O botão da frente não faz nada, mas o LED interno da placa está aceso."',
        chaveOk: true,
        tomadaTexto: 'Tomada 127 V · Chave I/O em I (ligada)',
        tomadaCurto: '127 V · OK',
        vsbOk: true,
        vsbVisor: '5,06',
        jumperOk: true,
        jumperTexto: 'Ventoinha gira normal ao fechar jumper',
        jumperCurto: 'Gira OK',
        v12Ok: true,
        v12Visor: '12,08',
        bipesTexto: 'Cabo PWR_SW solto nos pinos do painel frontal',
        bipesCurto: 'Cabo solto',
        bipesAlerta: true,
        rotulosBipe: ['botao', 'painel'],
        resposta: 'botao',
        explicacao: 'A fonte passou em todos os testes (+5VSB, partida no jumper e +12V em 12,08 V). O defeito estava no fio do botão power solto no painel frontal.',
        link: '#desk-3',
        linkTexto: 'Rever aula: Sem sinal de vida: o resto',
      },
      {
        relato: '"Limpei o PC por dentro; agora tudo gira, mas a tela fica preta."',
        chaveOk: true,
        tomadaTexto: 'Tomada 127 V · Chave I/O em I (ligada)',
        tomadaCurto: '127 V · OK',
        vsbOk: true,
        vsbVisor: '5,05',
        jumperOk: true,
        jumperTexto: 'Ventoinha gira normal ao fechar jumper',
        jumperCurto: 'Gira OK',
        v12Ok: true,
        v12Visor: '12,04',
        bipesTexto: 'Speaker dispara 3 bipes longos · Monitor sem sinal',
        bipesCurto: '3 bipes',
        bipesAlerta: true,
        rotulosBipe: ['speaker', 'ram'],
        resposta: 'ram',
        explicacao: 'Todas as tensões da fonte estão dentro da faixa, mas o speaker avisa com 3 bipes longos sem dar vídeo. É o sintoma clássico de memória RAM mal encaixada.',
        link: '#desk-5',
        linkTexto: 'Rever aula: O que os bipes dizem',
      },
    ],
  },

  ele: {
    titulo: 'Bancada 3D: Eletrônica e Multímetro',
    opcoes: [
      { id: 'fio_aberto', rotulo: 'Circuito aberto' },
      { id: 'led_invertido', rotulo: 'LED invertido' },
      { id: 'led_queimado', rotulo: 'LED queimado sem resistor' },
      { id: 'r_alto', rotulo: 'Resistor alto demais' },
      { id: 'serie_aberto', rotulo: 'Ramo em série aberto' },
      { id: 'pilha_fraca', rotulo: 'Tensão abaixo do LED' },
    ],
    ferramentas: [
      {
        id: 'inspecionar',
        nome: 'Olhar circuito na bancada',
        executar: c => ({
          leitura: c.visualTexto,
          curto: c.visualCurto,
          dir: DIR_PADRAO,
          montagem: c.montarCircuito(),
        }),
      },
      {
        id: 'tensao',
        nome: 'Medir tensão da fonte (V DC)',
        executar: c => ({
          leitura: `Fonte: ${c.vVisor} V`,
          curto: `${c.vVisor} V`,
          dir: DIR_TOPO,
          montagem: cenaMulti({ alvo: c.alvoFonte || 'bat9', jack: 'v', visor: c.vVisor, correnteOn: true }),
        }),
      },
      {
        id: 'resistor',
        nome: 'Medir resistência (Ω)',
        executar: c => ({
          leitura: `Resistor: ${c.rTexto}`,
          curto: c.rCurto,
          dir: DIR_TOPO,
          montagem: cenaMulti({ alvo: c.alvoR || 'r220', jack: 'v', visor: c.rVisor, correnteOn: true }),
        }),
      },
      {
        id: 'continuidade',
        nome: 'Testar continuidade (Bipe)',
        executar: c => ({
          leitura: `Continuidade: ${c.contTexto}`,
          curto: c.contCurto,
          dir: DIR_TOPO,
          montagem: cenaMulti({ alvo: 'fio', jack: 'v', visor: c.contVisor, correnteOn: true }),
        }),
      },
      {
        id: 'corrente',
        nome: 'Medir corrente em série (mA)',
        executar: c => ({
          leitura: `Corrente: ${c.iTexto}`,
          curto: c.iCurto,
          dir: DIR_TOPO,
          montagem: cenaMulti({ alvo: 'led', jack: 'v', visor: c.iVisor, correnteOn: c.correnteOn }),
        }),
      },
    ],
    cenaInicial: c => ({
      dir: DIR_PADRAO,
      montagem: c.montarCircuito(),
    }),
    casos: [
      {
        relato: '"Montei o circuito de 9 V com resistor de 220 Ω, mas não circula nada de corrente."',
        montarCircuito: () => cenaSimples({ v: 9, r: 220, solto: true }),
        visualTexto: 'Fio vermelho solto fora do furo na protoboard',
        visualCurto: 'Fio solto',
        alvoFonte: 'bat9',
        vVisor: '9,02',
        alvoR: 'r220',
        rVisor: '219',
        rTexto: '219 Ω (dentro da tolerância)',
        rCurto: '219 Ω',
        contVisor: 'OL',
        contTexto: 'OL · Caminho interrompido',
        contCurto: 'OL (aberto)',
        iVisor: '0,00',
        iTexto: '0,00 mA',
        iCurto: '0,00 mA',
        correnteOn: false,
        resposta: 'fio_aberto',
        explicacao: 'A fonte marca 9,02 V e o resistor mede 219 Ω, mas a continuidade deu OL e a corrente zerou. Um único fio fora do furo abre todo o circuito.',
        link: '#aula-1',
        linkTexto: 'Rever aula: Tensão, corrente e resistência',
      },
      {
        relato: '"Liguei o LED vermelho com resistor de 470 Ω em 9 V, mas ele não acende."',
        montarCircuito: () => cenaLed({ v: 9, r: 470, vf: 2, cor: 0xd8342a, rotulos: false, invertido: true }),
        visualTexto: 'LED apagado · Pernas invertidas na protoboard',
        visualCurto: 'LED apagado',
        alvoFonte: 'bat9',
        vVisor: '9,00',
        alvoR: 'r220',
        rVisor: '468',
        rTexto: '468 Ω (valor certo)',
        rCurto: '468 Ω',
        contVisor: '000',
        contTexto: '000 · Fios íntegros',
        contCurto: '000 · OK',
        iVisor: '0,00',
        iTexto: '0,00 mA (corrente bloqueada)',
        iCurto: '0,00 mA',
        correnteOn: false,
        resposta: 'led_invertido',
        explicacao: 'Fonte, resistor e fios estão bons, mas a corrente ficou em 0,00 mA porque o LED é um diodo: ligado ao contrário ele bloqueia a passagem.',
        link: '#aula-3',
        linkTexto: 'Rever aula: LED e resistor',
      },
      {
        relato: '"Liguei o LED direto na bateria de 9 V sem resistor; piscou forte e apagou."',
        montarCircuito: () => cenaLed({ v: 9, r: 220, vf: 2, cor: 0xd8342a, rotulos: false, semR: true, queimado: true }),
        visualTexto: 'LED escurecido · Fio direto no lugar do resistor',
        visualCurto: 'Sem resistor',
        alvoFonte: 'bat9',
        vVisor: '8,95',
        alvoR: 'r220',
        rVisor: '0,2',
        rTexto: '0,2 Ω (fio direto, sem resistor)',
        rCurto: '0,2 Ω',
        contVisor: '000',
        contTexto: '000 · Fios íntegros',
        contCurto: '000 · OK',
        iVisor: '0,00',
        iTexto: '0,00 mA (LED abriu após queimar)',
        iCurto: '0,00 mA',
        correnteOn: false,
        resposta: 'led_queimado',
        explicacao: 'Sem um resistor para limitar a corrente, os 9 V queimaram o LED em uma fração de segundo. Depois de queimar ele abre por dentro e não acende mais.',
        link: '#aula-3',
        linkTexto: 'Rever aula: LED e resistor',
      },
      {
        relato: '"O LED acende tão fraco que quase não dá para ver, mesmo com bateria nova."',
        montarCircuito: () => cenaLed({ v: 9, r: 10000, vf: 2, cor: 0xd8342a, rotulos: false }),
        visualTexto: 'LED com brilho quase imperceptível',
        visualCurto: 'Brilho fraco',
        alvoFonte: 'bat9',
        vVisor: '9,04',
        alvoR: 'r10k',
        rVisor: '10,0k',
        rTexto: '10,0 kΩ (10.000 Ω)',
        rCurto: '10,0 kΩ',
        contVisor: '000',
        contTexto: '000 · Fios íntegros',
        contCurto: '000 · OK',
        iVisor: '0,70',
        iTexto: '0,70 mA (muito baixa para o LED)',
        iCurto: '0,70 mA',
        correnteOn: true,
        resposta: 'r_alto',
        explicacao: 'Pela Lei de Ohm, (9 V - 2 V) / 10.000 Ω dá apenas 0,70 mA. O resistor de 10 kΩ segura quase toda a corrente; ali o ideal seria 330 a 470 Ω.',
        link: '#aula-2',
        linkTexto: 'Rever aula: Lei de Ohm',
      },
      {
        relato: '"Tirei R2 só para testar e o primeiro resistor também ficou sem corrente."',
        montarCircuito: () => cenaSerPar({ lig: 'serie', r1: 220, r2: 220, semR2: true }),
        visualTexto: 'Circuito em série com R2 removido da protoboard',
        visualCurto: 'Série sem R2',
        alvoFonte: 'bat9',
        vVisor: '9,01',
        alvoR: 'r220',
        rVisor: '220',
        rTexto: 'R1 = 220 Ω · R2 ausente',
        rCurto: '220 Ω',
        contVisor: 'OL',
        contTexto: 'OL · Caminho único interrompido',
        contCurto: 'OL (aberto)',
        iVisor: '0,00',
        iTexto: '0,00 mA no ramo inteiro',
        iCurto: '0,00 mA',
        correnteOn: false,
        resposta: 'serie_aberto',
        explicacao: 'Em uma ligação em série existe um único caminho para a corrente. Se qualquer componente sai ou abre, a corrente zera no circuito inteiro.',
        link: '#aula-4',
        linkTexto: 'Rever aula: Série e paralelo',
      },
      {
        relato: '"LED certo, resistor certo e fios firmes, mas o LED vermelho não acende."',
        montarCircuito: () => cenaLed({ v: 1.5, r: 220, vf: 2, cor: 0xd8342a, rotulos: false }),
        visualTexto: 'LED apagado · Circuito alimentado por pilha pequena',
        visualCurto: 'LED apagado',
        alvoFonte: 'pilha',
        vVisor: '1,48',
        alvoR: 'r220',
        rVisor: '220',
        rTexto: '220 Ω (valor normal)',
        rCurto: '220 Ω',
        contVisor: '000',
        contTexto: '000 · Fios íntegros',
        contCurto: '000 · OK',
        iVisor: '0,00',
        iTexto: '0,00 mA (abaixo da tensão do LED)',
        iCurto: '0,00 mA',
        correnteOn: false,
        resposta: 'pilha_fraca',
        explicacao: 'A fonte marcou apenas 1,48 V, abaixo dos ~2 V que um LED vermelho precisa para começar a conduzir. Não há nada queimado, falta tensão.',
        link: '#aula-5',
        linkTexto: 'Rever aula: Multímetro na prática',
      },
    ],
  },
};

function iniciarBancada(el, cfg) {
  let idx = 0;
  let acertosPrimeira = 0;
  let errosNoCaso = 0;
  let resolvido = false;
  let ferramentaAtual = null;
  let usadas = new Map();
  let cena = null;
  let intersectando = false;
  let expandido = false;

  el.innerHTML = `
    <div class="bd-wrap">
      <section class="bd-palco" aria-label="${esc(cfg.titulo)}">
        <div class="bd-barra">
          <span class="bd-cont">Caso 1 de ${cfg.casos.length}</span>
          <span class="bd-leitura" aria-live="polite">Escolha uma ferramenta →</span>
          <div class="bd-barra-acoes">
            <button type="button" class="bd-btn-barra" data-bd-vista>Vista inicial</button>
            <button type="button" class="bd-btn-barra" data-bd-tela aria-pressed="false">Tela cheia</button>
          </div>
        </div>
        <div class="bd-canvas" tabindex="0" aria-label="Bancada interativa 3D. Arraste para girar e use a roda do mouse para aproximar."></div>
      </section>
      <aside class="bd-dock">
        <div class="bd-dock-corpo"></div>
      </aside>
    </div>
  `;

  const wrap = el.querySelector('.bd-wrap');
  const contEl = el.querySelector('.bd-cont');
  const leituraEl = el.querySelector('.bd-leitura');
  const canvasHost = el.querySelector('.bd-canvas');
  const dockCorpo = el.querySelector('.bd-dock-corpo');
  const btnVista = el.querySelector('[data-bd-vista]');
  const btnTela = el.querySelector('[data-bd-tela]');

  function estaVisivel() {
    return el.offsetParent !== null && canvasHost.clientWidth > 0 && canvasHost.clientHeight > 0;
  }

  function aplicarMontagem({ montagem, dir }) {
    if (!cena) return;
    if (dir) cena.dir.copy(dir).normalize();
    else cena.dir.copy(DIR_PADRAO).normalize();
    cena.definir(montagem);
    cena.resetar();
  }

  function renderizarCenaAtual() {
    if (!cena) return;
    if (idx >= cfg.casos.length) {
      aplicarMontagem(cfg.cenaInicial(cfg.casos[cfg.casos.length - 1]));
      return;
    }
    const caso = cfg.casos[idx];
    if (ferramentaAtual) {
      const f = cfg.ferramentas.find(x => x.id === ferramentaAtual);
      if (f) {
        aplicarMontagem(f.executar(caso));
        return;
      }
    }
    aplicarMontagem(cfg.cenaInicial(caso));
  }

  function garantirCena() {
    if (cena || !estaVisivel()) return;
    cena = new Cena(canvasHost);
    renderizarCenaAtual();
    cena.medir();
  }

  function destruirCena() {
    if (!cena) return;
    cena.destruir();
    cena = null;
  }

  function definirLeitura(texto, ativa = false) {
    leituraEl.textContent = texto;
    leituraEl.classList.toggle('ativa', ativa);
    leituraEl.classList.remove('pulso');
    void leituraEl.offsetWidth;
    if (ativa) leituraEl.classList.add('pulso');
  }

  function usarFerramenta(id) {
    if (idx >= cfg.casos.length) return;
    const caso = cfg.casos[idx];
    const f = cfg.ferramentas.find(x => x.id === id);
    if (!f) return;

    ferramentaAtual = id;
    const res = f.executar(caso);
    usadas.set(id, res.curto);
    definirLeitura(res.leitura, true);
    garantirCena();
    aplicarMontagem(res);
    atualizarChipsFerramentas();
  }

  function atualizarChipsFerramentas() {
    dockCorpo.querySelectorAll('[data-bd-ferr]').forEach(btn => {
      const id = btn.dataset.bdFerr;
      const val = usadas.get(id);
      const ativo = ferramentaAtual === id;
      btn.classList.toggle('usada', val !== undefined);
      btn.classList.toggle('ativa', ativo);
      btn.setAttribute('aria-pressed', String(ativo));
      const valEl = btn.querySelector('.bd-ferr-val');
      if (valEl) valEl.textContent = val !== undefined ? `✓ ${val}` : '';
    });
  }

  function renderizarCaso() {
    if (idx >= cfg.casos.length) {
      renderizarFim();
      return;
    }
    const caso = cfg.casos[idx];
    errosNoCaso = 0;
    resolvido = false;
    ferramentaAtual = null;
    usadas = new Map();

    contEl.textContent = `Caso ${idx + 1} de ${cfg.casos.length}`;
    definirLeitura('Escolha uma ferramenta →', false);

    dockCorpo.innerHTML = `
      <p class="bd-relato">${esc(caso.relato)}</p>
      <div class="bd-sec">
        <span class="bd-label">Ferramentas</span>
        <div class="bd-ferrs">
          ${cfg.ferramentas.map(f => `
            <button type="button" class="bd-ferr" data-bd-ferr="${esc(f.id)}" aria-pressed="false">
              <span class="bd-ferr-nome">${esc(f.nome)}</span>
              <span class="bd-ferr-val"></span>
            </button>
          `).join('')}
        </div>
      </div>
      <div class="bd-sec">
        <span class="bd-label">Qual é o defeito?</span>
        <div class="bd-ops">
          ${cfg.opcoes.map(o => `
            <button type="button" class="bd-op" data-bd-op="${esc(o.id)}">${esc(o.rotulo)}</button>
          `).join('')}
        </div>
      </div>
      <div class="bd-retorno" aria-live="polite"></div>
    `;

    dockCorpo.querySelectorAll('[data-bd-ferr]').forEach(btn => {
      btn.addEventListener('click', () => usarFerramenta(btn.dataset.bdFerr));
    });

    dockCorpo.querySelectorAll('[data-bd-op]').forEach(btn => {
      btn.addEventListener('click', () => responder(btn));
    });

    if (cena) renderizarCenaAtual();
  }

  function responder(btn) {
    if (resolvido) return;
    const caso = cfg.casos[idx];
    const escolha = btn.dataset.bdOp;
    const ret = dockCorpo.querySelector('.bd-retorno');

    if (escolha === caso.resposta) {
      resolvido = true;
      if (errosNoCaso === 0) acertosPrimeira++;
      btn.classList.add('certo');
      dockCorpo.querySelectorAll('[data-bd-op]').forEach(b => { b.disabled = true; });
      const ultimo = idx + 1 >= cfg.casos.length;
      ret.innerHTML = `
        <div class="bd-ok">
          <p>${esc(caso.explicacao)}</p>
          <div class="bd-acoes">
            <a class="bd-link" href="${esc(caso.link)}">${esc(caso.linkTexto)}</a>
            <button type="button" class="bt peq" data-bd-prox>${ultimo ? 'Ver resultado →' : 'Próximo caso →'}</button>
          </div>
        </div>
      `;
      ret.querySelector('[data-bd-prox]').addEventListener('click', () => {
        idx++;
        renderizarCaso();
      });
    } else {
      errosNoCaso++;
      btn.classList.add('errado');
      btn.disabled = true;
      ret.innerHTML = `<div class="bd-nao">Ainda não. Teste mais uma ferramenta antes de chutar.</div>`;
    }
  }

  function renderizarFim() {
    contEl.textContent = `Concluído · ${cfg.casos.length} de ${cfg.casos.length}`;
    definirLeitura(`Placar: ${acertosPrimeira} de ${cfg.casos.length} de primeira`, true);
    const nota = acertosPrimeira === cfg.casos.length
      ? 'Placar perfeito! Você mediu antes de condenar e matou todos de primeira.'
      : acertosPrimeira >= 4
        ? 'Mandou muito bem na bancada. Repita quando quiser fixar os testes.'
        : 'Bom treino! Da próxima vez, teste duas ou três ferramentas antes de fechar o diagnóstico.';
    dockCorpo.innerHTML = `
      <div class="bd-fim">
        <h3>${acertosPrimeira} de ${cfg.casos.length} de primeira</h3>
        <p>${esc(nota)}</p>
        <button type="button" class="bt" data-bd-de-novo>Jogar de novo</button>
      </div>
    `;
    dockCorpo.querySelector('[data-bd-de-novo]').addEventListener('click', () => {
      idx = 0;
      acertosPrimeira = 0;
      renderizarCaso();
    });
  }

  btnVista.addEventListener('click', () => {
    garantirCena();
    cena?.resetar();
  });

  function setExpandido(novo) {
    expandido = novo;
    wrap.classList.toggle('bd-expandido', expandido);
    btnTela.setAttribute('aria-pressed', String(expandido));
    btnTela.textContent = expandido ? 'Sair da tela cheia' : 'Tela cheia';
    requestAnimationFrame(() => cena?.medir());
  }

  btnTela.addEventListener('click', () => setExpandido(!expandido));

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && expandido) setExpandido(false);
  });

  // Gerenciamento preguiçoso do WebGL: só cria a Cena quando visível na tela e libera ao sair da página
  const io = new IntersectionObserver(entries => {
    intersectando = entries[0]?.isIntersecting ?? false;
    if (intersectando) requestAnimationFrame(() => garantirCena());
  }, { rootMargin: '120px' });
  io.observe(el);

  const checarRota = () => {
    requestAnimationFrame(() => {
      if (el.offsetParent === null) {
        if (expandido) setExpandido(false);
        destruirCena();
      } else if (intersectando || estaVisivel()) {
        garantirCena();
        cena?.medir();
      }
    });
  };
  window.addEventListener('hashchange', checarRota);
  window.addEventListener('resize', () => {
    if (cena && estaVisivel()) cena.medir();
  });

  renderizarCaso();
  requestAnimationFrame(() => {
    if (estaVisivel()) garantirCena();
  });
}

export function montarBancadasDesafio(raiz = document) {
  raiz.querySelectorAll('[data-bancada-desafio]').forEach(el => {
    if (el.dataset.bdMontado) return;
    const tipo = el.dataset.bancadaDesafio;
    const cfg = BANCADAS[tipo];
    if (!cfg) return;
    el.dataset.bdMontado = '1';
    iniciarBancada(el, cfg);
  });
}
