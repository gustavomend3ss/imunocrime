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
  patient: 'Aurora, Estrela e Fortuna • bovinos',
  location: 'Fazenda Horizonte',
  duration: '7–12 min',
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
      ambience: 'rural',
      sprites: [
        { id: 'relatorio', image: A.objects.relatorio, alt: 'Relatório de infestação', left: 3, bottom: 62, width: 14, z: 3 },
        { id: 'aurora', image: A.animals.aurora, alt: 'Aurora', left: -2, bottom: 26, width: 44, z: 1 },
        { id: 'estrela', image: A.animals.estrela, alt: 'Estrela', left: 28, bottom: 4, width: 46, z: 2 },
        { id: 'fortuna', image: A.animals.fortuna, alt: 'Fortuna', left: 60, bottom: 28, width: 40, z: 1 },
        { id: 'carteira', image: A.objects.carteira, alt: 'Carteira de vacinação de Fortuna', left: 80, bottom: 6, width: 17, z: 3 },
      ],
    },
    {
      id: 'laboratorio',
      name: 'Laboratório',
      background: A.scenarios.laboratorio,
      ambience: 'laboratorio',
      unlockAfter: 'E03',
      sprites: [
        { id: 'frasco', image: A.objects.frasco, alt: 'Frasco da vacina Bm86', left: 10, bottom: 16, width: 14, z: 2 },
        { id: 'seringa', image: A.objects.seringa, alt: 'Seringa', left: 24, bottom: 14, width: 12, z: 2 },
        { id: 'ficha', image: A.objects.prancheta, alt: 'Ficha de anticorpos', left: 42, bottom: 12, width: 18, z: 2 },
        { id: 'microscopio', image: A.objects.microscopio, alt: 'Microscópio com o esquema do parasito', left: 70, bottom: 10, width: 20, z: 2 },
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
        { sceneId: 'curral', x: 18, y: 50, label: 'Abrir a ficha de Aurora', icon: 'documento', tab: 'aurora' },
        { sceneId: 'curral', x: 50, y: 68, label: 'Abrir a ficha de Estrela', icon: 'documento', tab: 'estrela' },
        { sceneId: 'curral', x: 80, y: 46, label: 'Abrir a ficha de Fortuna', icon: 'documento', tab: 'fortuna' },
      ],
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
    },
    {
      id: 'E03',
      title: 'Registro de vacinação',
      text: 'Fortuna recebeu uma vacina baseada no antígeno Bm86 no contexto fictício.',
      image: A.objects.carteira,
      imageAlt: 'Carteira de vacinação de Fortuna',
      requires: ['E01'],
      interaction: { kind: 'inspect', image: A.objects.carteira, imageAlt: 'Carteira de vacinação de Fortuna', action: 'Abrir a carteira de Fortuna' },
      hotspots: [{ sceneId: 'curral', x: 88, y: 84, label: 'Abrir a carteira de vacinação de Fortuna', icon: 'documento' }],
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
      hotspots: [{ sceneId: 'curral', x: 10, y: 28, label: 'Comparar o relatório de infestação', icon: 'documento' }],
    },
    {
      id: 'E05',
      title: 'Frasco Bm86',
      text: 'Bm86 é o antígeno usado como exemplo no jogo para induzir anticorpos específicos.',
      image: A.objects.frasco,
      imageAlt: 'Frasco da vacina baseada no antígeno Bm86',
      requires: ['E03'],
      interaction: { kind: 'inspect', image: A.objects.frasco, imageAlt: 'Frasco da vacina baseada no antígeno Bm86', action: 'Examinar o frasco' },
      hotspots: [{ sceneId: 'laboratorio', x: 17, y: 66, label: 'Abrir a bancada: frasco da vacina', icon: 'toque' }],
    },
    {
      id: 'E06',
      title: 'Anticorpos IgG',
      text: 'A vacinação pode estimular a produção de anticorpos específicos circulantes no hospedeiro.',
      image: A.immunology.igg,
      imageAlt: 'Ilustração didática: anticorpo IgG',
      requires: ['E05'],
      interaction: { kind: 'inspect', image: A.immunology.igg, imageAlt: 'Ilustração didática: anticorpo IgG', action: 'Analisar a ficha de anticorpos' },
      hotspots: [{ sceneId: 'laboratorio', x: 51, y: 66, label: 'Analisar a ficha de anticorpos', icon: 'documento' }],
    },
    {
      id: 'E07',
      title: 'Intestino do carrapato',
      text: 'Durante a alimentação, anticorpos ingeridos podem interagir com alvos intestinais e prejudicar o parasito.',
      image: A.diagrams.vacinaBm86,
      imageAlt: 'Ilustração didática: anticorpos chegando ao intestino do carrapato',
      requires: ['E06'],
      interaction: { kind: 'inspect', image: A.diagrams.vacinaBm86, imageAlt: 'Ilustração didática: trajeto dos anticorpos até o intestino do carrapato', action: 'Abrir o esquema do parasito', animation: 'bm86' },
      hotspots: [{ sceneId: 'laboratorio', x: 80, y: 60, label: 'Abrir o esquema do parasito', icon: 'lupa' }],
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
