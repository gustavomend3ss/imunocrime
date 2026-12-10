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
  patient: 'Lívia, cadela',
  location: 'Clínica Veterinária',
  parMs: 6 * 60_000,
  cover: A.animals.luna,
  synopsis:
    'Lívia apresenta coceira intensa, vermelhidão, perda de pelos e lesões lombares, embora poucas pulgas sejam encontradas no exame. O jogador precisa explicar a aparente desproporção.',
  intro: [
    {
      speaker: 'helena',
      text: 'O número de parasitos não explica tudo. Lívia está se coçando muito e encontramos poucas pulgas. Investigue o histórico e descubra se a resposta imunológica participa dos sintomas.',
    },
    {
      speaker: 'tutora',
      text: 'Ela já teve pulgas antes. Agora está se coçando muito, principalmente perto da base da cauda, mesmo quando encontro poucas pulgas no pelo.',
    },
  ],
  mission: 'Reúna seis evidências, acerte os laudos e explique por que um animal sensibilizado pode ter uma reação intensa a antígenos da saliva da pulga.',
  scenes: [
    {
      id: 'clinica',
      name: 'Consultório',
      background: A.scenarios.clinica,
      ratio: 2.25,
      ambience: 'laboratorio',
      sprites: [
        { id: 'prontuario', image: A.objects.prontuario, alt: 'Prontuário de Lívia', left: 13, bottom: 44, height: 24, z: 1 },
        { id: 'luna', image: A.animals.luna, alt: 'Lívia, cadela com coceira', left: 41, bottom: 32, height: 48, z: 2 },
        { id: 'tutora', image: A.characters.tutora, alt: 'Any, tutora de Lívia', left: 66, bottom: 3, height: 84, z: 3 },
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
        imageAlt: 'Pelo de Lívia visto de perto',
        target: { x: 40, y: 62, r: 10 },
        instruction: 'Arraste a lupa pelo pelo de Lívia até encontrar a pulga.',
      },
      hotspots: [{ sceneId: 'clinica', on: 'luna', x: 52, y: 34, label: 'Examinar o pelo de Lívia com a lupa', icon: 'lupa' }],
      laudo: {
        prompt: 'Encontrar poucas pulgas em Lívia mostra que…',
        options: [
          'a alergia só pode ser leve, porque há poucas pulgas.',
          'houve contato com o parasito, mas isso não mede a intensidade da alergia.',
          'as pulgas não têm relação com os sintomas.',
        ],
        answer: 1,
        explain: 'O achado comprova contato com a pulga. A intensidade dos sintomas depende também da resposta imunológica do animal.',
      },
    },
    {
      id: 'E02',
      title: 'Lesões lombares',
      text: 'Coceira, vermelhidão e perda de pelos são compatíveis com dermatite alérgica à picada de pulgas.',
      image: A.evidence.lesaoLombar,
      imageAlt: 'Região lombar com vermelhidão e falhas de pelo',
      requires: [],
      interaction: { kind: 'inspect', image: A.evidence.lesaoLombar, imageAlt: 'Região lombar com vermelhidão e falhas de pelo', action: 'Registrar as lesões' },
      hotspots: [{ sceneId: 'clinica', on: 'luna', x: 26, y: 72, label: 'Tocar na região lombar', icon: 'toque' }],
      laudo: {
        prompt: 'Coceira, vermelhidão e perda de pelos na região lombar são compatíveis com…',
        options: ['dermatite alérgica à picada de pulgas.', 'imunidade induzida por vacina.', 'uma lesão apenas mecânica, sem participação imunológica.'],
        answer: 0,
        explain: 'Esse conjunto de sinais, na região lombar, é compatível com dermatite alérgica à picada de pulgas.',
      },
    },
    {
      id: 'E03',
      title: 'Exposição anterior',
      text: 'Lívia teve contato anterior com pulgas; isso fornece uma pista sobre possível sensibilização.',
      image: A.objects.prontuario,
      imageAlt: 'Prontuário com o histórico de Lívia',
      requires: [],
      interaction: {
        kind: 'talk',
        speaker: 'tutora',
        lines: ['Ela já teve pulgas antes.', 'Agora está se coçando muito, principalmente perto da base da cauda, mesmo quando encontro poucas pulgas no pelo.'],
        archiveLabel: 'Arquivar histórico',
      },
      hotspots: [
        { sceneId: 'clinica', on: 'tutora', x: 50, y: 28, label: 'Ouvir Any, a tutora', icon: 'fala' },
        { sceneId: 'clinica', on: 'prontuario', x: 50, y: 50, label: 'Consultar o histórico', icon: 'documento' },
      ],
      laudo: {
        prompt: 'Por que o histórico de pulgas de Lívia é importante?',
        options: ['Prova que Lívia está protegida contra pulgas.', 'Não tem relação com a reação atual.', 'Indica possível sensibilização anterior aos antígenos da pulga.'],
        answer: 2,
        explain: 'O contato anterior pode ter sensibilizado o organismo. Em uma nova exposição, a resposta pode ser mais intensa.',
      },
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
      laudo: {
        prompt: 'Qual é o papel da saliva da pulga neste caso?',
        options: [
          'Seus componentes podem atuar como antígenos e desencadear resposta em um animal sensibilizado.',
          'Ela destrói os mastócitos da pele.',
          'Ela não tem nenhum efeito imunológico.',
        ],
        answer: 0,
        explain: 'Componentes da saliva da pulga funcionam como antígenos: são reconhecidos pelo sistema imunológico do animal sensibilizado.',
      },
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
      laudo: {
        prompt: 'Na hipersensibilidade imediata, onde a IgE específica pode estar ligada?',
        options: ['No intestino da pulga.', 'Na superfície de mastócitos.', 'Na saliva da pulga.'],
        answer: 1,
        explain: 'Na hipersensibilidade imediata (tipo I), anticorpos IgE específicos podem ficar ligados à superfície dos mastócitos.',
      },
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
      laudo: {
        prompt: 'O que acontece quando o antígeno encontra o mastócito com IgE?',
        options: ['O mastócito se transforma em linfócito B.', 'Nada: a IgE bloqueia qualquer reação.', 'O mastócito é ativado e libera mediadores inflamatórios.'],
        answer: 2,
        explain: 'O antígeno se liga à IgE da superfície, o mastócito é ativado e libera mediadores, que contribuem para coceira e inflamação.',
      },
    },
  ],
  analysis: {
    lines: [
      {
        speaker: 'helena',
        text: 'A pista não é apenas quantas pulgas existem. É como o sistema imunológico de Lívia reconhece os antígenos após exposições anteriores. Vamos observar um mecanismo de hipersensibilidade imediata.',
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
  verdict: {
    prompt: 'Por que Lívia tem sintomas intensos mesmo com poucas pulgas?',
    options: [
      'Porque a quantidade de pulgas determina sozinha a intensidade dos sintomas.',
      'Porque a pele de Lívia não tem barreira física.',
      'Porque ela está sensibilizada: antígenos da saliva ativam mastócitos com IgE, que liberam mediadores inflamatórios.',
      'Porque Lívia recebeu uma vacina que causa coceira.',
    ],
    answer: 2,
    explain: 'Num animal sensibilizado, poucos antígenos bastam para ativar mastócitos com IgE. Os mediadores liberados contribuem para coceira e inflamação intensas.',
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
