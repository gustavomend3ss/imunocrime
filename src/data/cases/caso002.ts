import type { CaseData } from '../../types/game';
import { A } from '../assets';

// Fonte: roteiro "ImunoCrime_Caso_002.pdf" (O mistério da coceira).
export const caso002: CaseData = {
  id: 'caso-002',
  number: '002',
  title: 'O mistério da coceira',
  difficulty: 'media',
  difficultyLabel: 'Média',
  theme: 'Hipersensibilidade',
  patient: 'Luna • cadela',
  location: 'Clínica Veterinária',
  duration: '5–8 min',
  cover: A.animals.luna,
  synopsis:
    'Luna apresenta coceira intensa, vermelhidão, perda de pelos e lesões lombares, embora poucas pulgas sejam encontradas no exame. O jogador precisa explicar a aparente desproporção.',
  intro: [
    {
      speaker: 'helena',
      text: 'O número de parasitos não explica tudo. Luna está se coçando muito e encontramos poucas pulgas. Investigue o histórico e descubra se a resposta imunológica participa dos sintomas.',
    },
    {
      speaker: 'tutora',
      text: 'Ela já teve pulgas antes. Agora está se coçando muito, principalmente perto da base da cauda, mesmo quando encontro poucas pulgas no pelo.',
    },
  ],
  mission: 'Reúna seis evidências e explique por que um animal sensibilizado pode apresentar uma reação intensa a antígenos da saliva da pulga.',
  scenes: [
    {
      id: 'clinica',
      name: 'Consultório',
      background: A.scenarios.clinica,
      ambience: 'laboratorio',
      sprites: [
        { id: 'prontuario', image: A.objects.prontuario, alt: 'Prontuário de Luna', left: 4, bottom: 30, width: 15, z: 1 },
        { id: 'luna', image: A.animals.luna, alt: 'Luna, cadela com coceira', left: 26, bottom: 8, width: 46, z: 2 },
        { id: 'tutora', image: A.characters.tutora, alt: 'Tutora de Luna', left: 76, bottom: 3, width: 21, z: 1 },
      ],
    },
  ],
  evidence: [
    {
      id: 'E01',
      title: 'Pulga identificada',
      text: 'Poucas pulgas foram observadas. O achado comprova contato com o parasito no contexto fictício, não a intensidade da alergia.',
      image: A.evidence.pulga,
      imageAlt: 'Pulga',
      requires: [],
      interaction: {
        kind: 'lens',
        marker: A.evidence.pulga,
        image: A.animals.luna,
        imageAlt: 'Pelo de Luna visto de perto',
        target: { x: 40, y: 62, r: 10 },
        instruction: 'Arraste a lupa pelo pelo de Luna até encontrar a pulga.',
      },
      hotspots: [{ sceneId: 'clinica', x: 54, y: 46, label: 'Examinar o pelo de Luna com a lupa', icon: 'lupa' }],
    },
    {
      id: 'E02',
      title: 'Lesões lombares',
      text: 'Coceira, vermelhidão e perda de pelos são compatíveis com dermatite alérgica à picada de pulgas.',
      image: A.evidence.lesaoLombar,
      imageAlt: 'Região lombar com vermelhidão e falhas de pelo',
      requires: [],
      interaction: { kind: 'inspect', image: A.evidence.lesaoLombar, imageAlt: 'Região lombar com vermelhidão e falhas de pelo', action: 'Registrar as lesões' },
      hotspots: [{ sceneId: 'clinica', x: 36, y: 76, label: 'Tocar na região lombar', icon: 'toque' }],
    },
    {
      id: 'E03',
      title: 'Exposição anterior',
      text: 'Luna teve contato anterior com pulgas; isso fornece uma pista sobre possível sensibilização.',
      image: A.objects.prontuario,
      imageAlt: 'Prontuário com o histórico de Luna',
      requires: [],
      interaction: {
        kind: 'talk',
        speaker: 'tutora',
        lines: ['Ela já teve pulgas antes.', 'Agora está se coçando muito, principalmente perto da base da cauda, mesmo quando encontro poucas pulgas no pelo.'],
        archiveLabel: 'Arquivar histórico',
      },
      hotspots: [
        { sceneId: 'clinica', x: 85, y: 46, label: 'Ouvir a tutora', icon: 'fala' },
        { sceneId: 'clinica', x: 11, y: 52, label: 'Consultar o histórico', icon: 'documento' },
      ],
    },
    {
      id: 'E04',
      title: 'Antígenos da saliva',
      text: 'Componentes da saliva podem atuar como antígenos e desencadear resposta em um animal sensibilizado.',
      image: A.evidence.saliva,
      imageAlt: 'Ilustração didática: gota de saliva com antígenos',
      requires: ['E01'],
      interaction: { kind: 'inspect', image: A.evidence.saliva, imageAlt: 'Ilustração didática: gota de saliva com antígenos', action: 'Analisar a saliva' },
      hotspots: [],
      panel: { label: 'Detalhe da picada', icon: 'gota' },
    },
    {
      id: 'E05',
      title: 'Anticorpos IgE',
      text: 'Na hipersensibilidade imediata, IgE específica pode estar ligada à superfície de mastócitos.',
      image: A.immunology.ige,
      imageAlt: 'Ilustração didática: anticorpo IgE',
      requires: ['E03', 'E04'],
      interaction: { kind: 'inspect', image: A.immunology.ige, imageAlt: 'Ilustração didática: anticorpo IgE', action: 'Examinar a ficha molecular' },
      hotspots: [],
      panel: { label: 'Ficha molecular', icon: 'anticorpo' },
    },
    {
      id: 'E06',
      title: 'Mastócitos e mediadores',
      text: 'O antígeno pode ativar mastócitos associados à IgE e estimular a liberação de mediadores inflamatórios.',
      image: A.immunology.mastocitoDegranulando,
      imageAlt: 'Ilustração didática: mastócito liberando mediadores',
      requires: ['E05'],
      interaction: { kind: 'inspect', image: A.immunology.mastocito, imageAlt: 'Ilustração didática: mastócito', action: 'Ativar o mastócito', animation: 'degranulacao' },
      hotspots: [],
      panel: { label: 'Mastócito', icon: 'celula' },
    },
  ],
  analysis: {
    lines: [
      {
        speaker: 'helena',
        text: 'A pista não é apenas quantas pulgas existem. É como o sistema imunológico de Luna reconhece os antígenos após exposições anteriores. Vamos observar um mecanismo de hipersensibilidade imediata.',
      },
    ],
    animation: 'degranulacao',
    caption: 'Modelo simplificado do tipo I: mastócito com IgE, chegada dos antígenos, ativação e liberação de mediadores.',
  },
  challenge: {
    intro: 'Organize os cartões na ordem do mecanismo.',
    cards: [
      { id: 'c1', title: 'Exposição anterior', text: 'Pode ocorrer sensibilização a antígenos da pulga.', image: A.objects.prontuario },
      { id: 'c2', title: 'IgE associada aos mastócitos', text: 'Na resposta imediata, anticorpos específicos podem ficar ligados à superfície celular.', image: A.immunology.mastocito },
      { id: 'c3', title: 'Novo contato com antígenos', text: 'A saliva da pulga fornece antígenos que podem desencadear a reação.', image: A.evidence.saliva },
      { id: 'c4', title: 'Ativação e liberação de mediadores', text: 'Mastócitos ativados liberam substâncias inflamatórias.', image: A.immunology.mastocitoDegranulando },
      { id: 'c5', title: 'Coceira e inflamação', text: 'A resposta imunológica contribui para os sintomas intensos.', image: A.evidence.lesaoLombar },
    ],
    solution: ['c1', 'c2', 'c3', 'c4', 'c5'],
    wrongFeedback: 'A quantidade de pulgas não determina sozinha a intensidade dos sintomas. Releia o histórico e organize a sensibilização antes da nova exposição.',
    hints: ['O histórico de exposição anterior vem antes da nova picada.', 'O mastócito libera mediadores depois da ativação, e não antes.'],
  },
  conclusion: {
    summary:
      'O quadro fictício é compatível com dermatite alérgica à picada de pulgas. A resposta imunológica pode contribuir para os sintomas e envolver mecanismos imediatos e tardios.',
    helena:
      'Você encontrou a diferença entre uma reação de defesa e uma resposta exagerada. O mecanismo que vimos ajuda a explicar os sintomas, mas não é o único possível. Nosso próximo caso mostra como a imunidade pode ser induzida para ajudar no controle de parasitos.',
    limit: 'Poucas pulgas não comprovam alergia, e a dermatite não se limita ao tipo I. O jogo ilustra um mecanismo compatível, não um diagnóstico real.',
  },
  archive: {
    title: 'Os quatro tipos de hipersensibilidade',
    entries: [
      { code: 'I', title: 'Imediata', text: 'IgE, mastócitos e mediadores inflamatórios. É o mecanismo ilustrado na investigação.' },
      { code: 'II', title: 'Mediada por anticorpos', text: 'Anticorpos dirigidos contra alvos celulares ou teciduais.' },
      { code: 'III', title: 'Imunocomplexos', text: 'Deposição de complexos antígeno-anticorpo e resposta inflamatória associada.' },
      { code: 'IV', title: 'Mediada por células T', text: 'Resposta mediada por linfócitos T; pode participar de manifestações tardias.' },
    ],
    helena:
      'Os quatro mecanismos ajudam a classificar respostas de hipersensibilidade. Neste caso, investigamos principalmente um modelo imediato; a dermatite alérgica à picada de pulgas também pode envolver componentes tardios.',
  },
  learning: [
    'Antígenos da saliva da pulga podem sensibilizar o organismo.',
    'Na hipersensibilidade imediata, IgE ligada aos mastócitos dispara a liberação de mediadores.',
    'Poucas pulgas podem causar sintomas intensos em um animal sensibilizado.',
  ],
  nextCaseId: 'caso-003',
};
