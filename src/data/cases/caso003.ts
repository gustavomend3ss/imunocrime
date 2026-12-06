import type { CaseData } from '../../types/game';
import { A } from '../assets';

// Fonte: roteiro "ImunoCrime_Caso_003.pdf" (A proteção invisível).
// Números de carrapatos: dados SIMULADOS para fins didáticos (definidos no roteiro).
export const caso003: CaseData = {
  id: 'caso-003',
  number: '003',
  title: 'A proteção invisível',
  difficulty: 'dificil',
  difficultyLabel: 'Difícil',
  theme: 'Imunidade induzida e vacinas',
  patient: 'Aurora, Estrela e Fortuna, bovinos',
  location: 'Fazenda Horizonte',
  parMs: 9 * 60_000,
  cover: A.animals.fortuna,
  synopsis:
    'Há diferenças de infestação entre três bovinos com históricos distintos de exposição e vacinação. A missão é interpretar os registros e reconstruir o mecanismo da vacina baseada no antígeno Bm86.',
  intro: [
    {
      speaker: 'helena',
      text: 'Três animais, três históricos e resultados diferentes. Não basta escolher o que tem menos carrapatos: você precisa explicar como a imunidade induzida pode interferir na alimentação, sobrevivência ou reprodução do parasito.',
    },
    {
      speaker: 'produtorH',
      text: 'Os carrapatos voltam com frequência. Alguns bovinos já tiveram infestações antes e um deles recebeu vacinação. Reuni os registros para vocês compararem.',
    },
  ],
  mission: 'Colete sete evidências, compare os três prontuários e reconstrua o mecanismo de ação da vacina Bm86 em seis etapas.',
  scenes: [
    {
      id: 'curral',
      name: 'Curral',
      background: A.scenarios.fazendaH,
      ratio: 2.36,
      ambience: 'rural',
      sprites: [
        { id: 'aurora', image: A.animals.aurora, alt: 'Aurora', left: 1, bottom: 6, height: 47, z: 1 },
        { id: 'estrela', image: A.animals.estrela, alt: 'Estrela', left: 28, bottom: 3, height: 50, z: 2 },
        { id: 'fortuna', image: A.animals.fortuna, alt: 'Fortuna', left: 57, bottom: 7, height: 47, z: 1 },
        { id: 'relatorio', image: A.objects.relatorio, alt: 'Relatório de infestação', left: 81, bottom: 30, height: 24, z: 3 },
        { id: 'carteira', image: A.objects.carteira, alt: 'Carteira de vacinação de Fortuna', left: 86, bottom: 5, height: 20, z: 3 },
      ],
    },
    {
      id: 'laboratorio',
      name: 'Laboratório',
      background: A.scenarios.laboratorio,
      ratio: 3.77,
      ambience: 'laboratorio',
      unlockAfter: 'E03',
      sprites: [
        { id: 'frasco', image: A.objects.frasco, alt: 'Frasco da vacina Bm86', left: 27, bottom: 21, height: 30, z: 2 },
        { id: 'seringa', image: A.objects.seringa, alt: 'Seringa', left: 32.5, bottom: 21, height: 30, z: 2 },
        { id: 'ficha', image: A.objects.prancheta, alt: 'Ficha de anticorpos', left: 47, bottom: 21, height: 40, z: 2 },
      ],
    },
  ],
  evidence: [
    {
      id: 'E01',
      title: 'Prontuários individuais',
      text: 'Cada animal apresenta um histórico diferente. Abra as três fichas para registrar esta evidência.',
      image: A.objects.prontuario,
      imageAlt: 'Prontuários dos três bovinos',
      requires: [],
      interaction: {
        kind: 'records',
        animals: [
          {
            id: 'aurora',
            name: 'Aurora',
            image: A.animals.aurora,
            fields: [
              { label: 'Espécie', value: 'Bovino' },
              { label: 'Vacinação contra carrapatos', value: 'Não vacinada' },
              { label: 'Exposição anterior', value: 'Pouca exposição anterior' },
            ],
          },
          {
            id: 'estrela',
            name: 'Estrela',
            image: A.animals.estrela,
            fields: [
              { label: 'Espécie', value: 'Bovino' },
              { label: 'Vacinação contra carrapatos', value: 'Não vacinada' },
              { label: 'Exposição anterior', value: 'Com exposição anterior' },
            ],
          },
          {
            id: 'fortuna',
            name: 'Fortuna',
            image: A.animals.fortuna,
            fields: [
              { label: 'Espécie', value: 'Bovino' },
              { label: 'Vacinação contra carrapatos', value: 'Vacinada (ver carteira)' },
              { label: 'Exposição anterior', value: 'Não informada' },
            ],
          },
        ],
      },
      hotspots: [
        { sceneId: 'curral', on: 'aurora', x: 48, y: 40, label: 'Abrir a ficha de Aurora', icon: 'documento', tab: 'aurora' },
        { sceneId: 'curral', on: 'estrela', x: 48, y: 40, label: 'Abrir a ficha de Estrela', icon: 'documento', tab: 'estrela' },
        { sceneId: 'curral', on: 'fortuna', x: 48, y: 40, label: 'Abrir a ficha de Fortuna', icon: 'documento', tab: 'fortuna' },
      ],
      laudo: {
        prompt: 'Comparando as três fichas, o que está registrado?',
        options: [
          'As três vacas foram vacinadas contra carrapatos.',
          'Só Fortuna foi vacinada; Estrela tem exposição anterior; Aurora teve pouca exposição.',
          'Aurora foi vacinada e Fortuna nunca teve contato com carrapatos.',
        ],
        answer: 1,
        explain: 'Os históricos são diferentes: Fortuna é a única vacinada, Estrela já teve exposição e Aurora teve pouca. A exposição de Fortuna não foi informada.',
      },
    },
    {
      id: 'E02',
      title: 'Exposição anterior',
      text: 'O contato anterior pode induzir respostas adaptativas e memória imunológica. Não garante proteção completa.',
      image: A.diagrams.memoria,
      imageAlt: 'Ilustração didática: células de memória imunológica',
      requires: ['E01'],
      interaction: { kind: 'inspect', image: A.diagrams.memoria, imageAlt: 'Ilustração didática: memória imunológica', action: 'Consultar a aba Histórico' },
      hotspots: [],
      panel: { label: 'Aba "Histórico"', icon: 'historico' },
      laudo: {
        prompt: 'O que o contato anterior com carrapatos pode fazer?',
        options: [
          'Induzir resposta adaptativa e memória imunológica, sem garantir proteção completa.',
          'Garantir proteção total contra novas infestações.',
          'Dispensar qualquer outra estratégia de controle.',
        ],
        answer: 0,
        explain: 'A exposição anterior pode gerar memória imunológica, mas isso não significa proteção completa.',
      },
    },
    {
      id: 'E03',
      title: 'Registro de vacinação',
      text: 'Fortuna recebeu uma vacina baseada no antígeno Bm86 no contexto fictício.',
      image: A.objects.carteira,
      imageAlt: 'Carteira de vacinação de Fortuna',
      requires: ['E01'],
      interaction: { kind: 'inspect', image: A.objects.carteira, imageAlt: 'Carteira de vacinação de Fortuna', action: 'Abrir a carteira de Fortuna' },
      hotspots: [{ sceneId: 'curral', on: 'carteira', x: 50, y: 50, label: 'Abrir a carteira de vacinação de Fortuna', icon: 'documento' }],
      laudo: {
        prompt: 'Segundo a carteira, que vacina Fortuna recebeu?',
        options: ['Um antiparasitário de contato.', 'Uma dose de IgE pronta.', 'Uma vacina baseada no antígeno Bm86.'],
        answer: 2,
        explain: 'No contexto do jogo, Fortuna recebeu uma vacina baseada no antígeno Bm86.',
      },
    },
    {
      id: 'E04',
      title: 'Relatório de infestação',
      text: 'Aurora: 42; Estrela: 27; Fortuna: 12. São dados simulados; a diferença isolada não comprova eficácia.',
      image: A.objects.relatorio,
      imageAlt: 'Relatório comparativo de infestação',
      requires: ['E01'],
      interaction: {
        kind: 'chart',
        unit: 'carrapatos',
        bars: [
          { label: 'Aurora', value: 42, image: A.animals.aurora },
          { label: 'Estrela', value: 27, image: A.animals.estrela },
          { label: 'Fortuna', value: 12, image: A.animals.fortuna },
        ],
        note: 'Dados simulados para fins didáticos. A quantidade de carrapatos, isoladamente, não estabelece a causa das diferenças nem comprova a eficácia da vacinação.',
      },
      hotspots: [{ sceneId: 'curral', on: 'relatorio', x: 50, y: 50, label: 'Comparar o relatório de infestação', icon: 'documento' }],
      laudo: {
        prompt: 'Aurora 42, Estrela 27, Fortuna 12 (dados simulados). O que é correto afirmar?',
        options: ['A vacina tem eficácia de 71%.', 'A diferença, isoladamente, não comprova a eficácia da vacina.', 'Fortuna está completamente protegida.'],
        answer: 1,
        explain: 'Três números não permitem calcular eficácia nem atribuir a diferença só à vacina: outros fatores, como a exposição anterior, também variam.',
      },
    },
    {
      id: 'E05',
      title: 'Frasco Bm86',
      text: 'Bm86 é o antígeno usado como exemplo no jogo para induzir anticorpos específicos.',
      image: A.objects.frasco,
      imageAlt: 'Frasco da vacina baseada no antígeno Bm86',
      requires: ['E03'],
      interaction: { kind: 'inspect', image: A.objects.frasco, imageAlt: 'Frasco da vacina baseada no antígeno Bm86', action: 'Examinar o frasco' },
      hotspots: [{ sceneId: 'laboratorio', on: 'frasco', x: 50, y: 55, label: 'Examinar o frasco da vacina', icon: 'toque' }],
      laudo: {
        prompt: 'Para que serve o Bm86 na vacina?',
        options: ['É um mediador que provoca inflamação.', 'É o antígeno que induz anticorpos específicos.', 'É um anticorpo pronto que mata o carrapato na pele.'],
        answer: 1,
        explain: 'Bm86 é o antígeno: ao ser apresentado ao organismo, induz a produção de anticorpos específicos.',
      },
    },
    {
      id: 'E06',
      title: 'Anticorpos IgG',
      text: 'A vacinação pode estimular a produção de anticorpos específicos circulantes no hospedeiro.',
      image: A.immunology.igg,
      imageAlt: 'Ilustração didática: anticorpo IgG',
      requires: ['E05'],
      interaction: { kind: 'inspect', image: A.immunology.igg, imageAlt: 'Ilustração didática: anticorpo IgG', action: 'Analisar a ficha de anticorpos' },
      hotspots: [{ sceneId: 'laboratorio', on: 'ficha', x: 50, y: 50, label: 'Analisar a ficha de anticorpos', icon: 'documento' }],
      laudo: {
        prompt: 'Depois da vacinação, o que passa a circular no sangue do bovino?',
        options: ['Mastócitos degranulados.', 'Carrapatos enfraquecidos.', 'Anticorpos específicos contra o antígeno.'],
        answer: 2,
        explain: 'A vacinação estimula a produção de anticorpos específicos, que circulam no sangue do hospedeiro.',
      },
    },
    {
      id: 'E07',
      title: 'Intestino do carrapato',
      text: 'Durante a alimentação, anticorpos ingeridos podem interagir com alvos intestinais e prejudicar o parasito.',
      image: A.diagrams.vacinaBm86,
      imageAlt: 'Ilustração didática: anticorpos chegando ao intestino do carrapato',
      requires: ['E06'],
      interaction: { kind: 'inspect', image: A.diagrams.vacinaBm86, imageAlt: 'Ilustração didática: trajeto dos anticorpos até o intestino do carrapato', action: 'Abrir o esquema do parasito', animation: 'bm86' },
      hotspots: [{ sceneId: 'laboratorio', x: 14, y: 52, label: 'Abrir o esquema no microscópio', icon: 'lupa' }],
      laudo: {
        prompt: 'Onde os anticorpos induzidos pela vacina atuam?',
        options: [
          'Na pele do bovino, impedindo a picada.',
          'No intestino do carrapato, depois de ingeridos durante a alimentação.',
          'Na saliva do carrapato, antes da fixação.',
        ],
        answer: 1,
        explain: 'O carrapato ingere os anticorpos com o sangue. No intestino, eles podem interagir com o alvo Bm86 e prejudicar o parasito.',
      },
    },
  ],
  analysis: {
    lines: [
      {
        speaker: 'helena',
        text: 'O histórico de exposição e o registro de vacinação sugerem hipóteses diferentes. Para compreender a vacina, acompanhe o trajeto dos anticorpos: do hospedeiro até o interior do carrapato.',
      },
    ],
    animation: 'bm86',
    caption: 'Frasco → resposta adaptativa → anticorpos no hospedeiro → carrapato se alimentando → intestino → possível redução do desempenho do parasito.',
  },
  challenge: {
    intro: 'Reconstrua o mecanismo da vacina em seis etapas.',
    cards: [
      { id: 'c1', title: 'Administração do antígeno', text: 'A vacina apresenta Bm86 ao organismo.', image: A.objects.frasco },
      { id: 'c2', title: 'Estímulo adaptativo', text: 'O sistema imunológico desenvolve resposta específica.', image: A.immunology.linfocitoB },
      { id: 'c3', title: 'Produção de anticorpos', text: 'Anticorpos específicos circulam no hospedeiro.', image: A.immunology.igg },
      { id: 'c4', title: 'Ingestão pelo carrapato', text: 'O parasito ingere anticorpos durante a alimentação.', image: A.evidence.carrapato },
      { id: 'c5', title: 'Interação intestinal', text: 'Os anticorpos podem interagir com o alvo intestinal Bm86.', image: A.diagrams.vacinaBm86 },
      { id: 'c6', title: 'Possível prejuízo ao parasito', text: 'Podem ocorrer efeitos na sobrevivência e no desempenho reprodutivo.', image: A.evidence.carrapatoAderido },
    ],
    solution: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    wrongFeedback: 'O alvo da vacina não é uma barreira que impede automaticamente a picada. Reconstrua primeiro a resposta do hospedeiro e depois o que acontece no intestino do carrapato.',
    hints: ['A vacina estimula o organismo do hospedeiro antes que o carrapato ingira anticorpos.', 'Os anticorpos chegam ao intestino do parasito durante a alimentação.'],
  },
  verdict: {
    prompt: 'Qual conclusão é cientificamente adequada para a Fazenda Horizonte?',
    options: [
      'Fortuna teve menos carrapatos, então a vacina é 100% eficaz.',
      'A vacina impede automaticamente que o carrapato pique.',
      'A exposição anterior de Estrela garante proteção completa.',
      'A vacina Bm86 induz anticorpos que, ingeridos pelo carrapato, podem prejudicá-lo no intestino; ajuda no controle, sem proteção absoluta.',
    ],
    answer: 3,
    explain: 'A imunidade induzida pode contribuir para o controle de carrapatos, mas não é proteção absoluta e deve integrar outras estratégias. Os números simulados não provam eficácia.',
  },
  conclusion: {
    summary:
      'A imunidade induzida por vacinação pode contribuir para o controle de determinados carrapatos. A vacinação não garante proteção absoluta e deve integrar outras estratégias de controle.',
    helena:
      'Trabalho concluído. Você diferenciou a defesa natural, a reação de hipersensibilidade e a imunidade induzida. Os dados ajudaram na investigação, mas não provam sozinhos que a vacina foi a causa das diferenças. O verdadeiro mérito foi reconstruir o mecanismo.',
    limit: 'Não calcular eficácia a partir de 42, 27 e 12. A vacinação não é proteção absoluta, e as diferenças de infestação não se devem exclusivamente à vacina.',
  },
  learning: [
    'Exposições anteriores podem induzir respostas adaptativas e memória, sem garantir proteção completa.',
    'A vacina Bm86 estimula anticorpos que agem no intestino do carrapato durante a alimentação.',
    'A vacinação ajuda no controle, mas não é proteção absoluta.',
  ],
};
