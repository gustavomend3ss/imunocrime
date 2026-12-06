import type { CaseData } from '../../types/game';
import { A } from '../assets';

// Fonte: roteiro "ImunoCrime_Caso_001.pdf" (O invasor silencioso).
export const caso001: CaseData = {
  id: 'caso-001',
  number: '001',
  title: 'O invasor silencioso',
  difficulty: 'facil',
  difficultyLabel: 'Fácil',
  theme: 'Imunidade natural',
  patient: 'Bento • bovino',
  location: 'Fazenda Boa Esperança',
  duration: '3–5 min',
  cover: A.animals.bento,
  synopsis:
    'Bento apresenta carrapatos aderidos à pele e pequenas regiões de irritação. O desafio é descobrir como o organismo percebe a agressão e inicia uma resposta de defesa.',
  intro: [
    {
      speaker: 'helena',
      text: 'Investigador, temos nosso primeiro chamado. Bento está com carrapatos e a pele apresenta sinais de irritação. Descubra como o organismo reage ao invasor, antes de pensar em anticorpos ou vacinas.',
    },
    {
      speaker: 'produtorBE',
      text: 'Notei esses carrapatos no pelo de Bento e algumas áreas avermelhadas. Não sei se o problema é só a picada ou se o corpo dele está reagindo.',
    },
  ],
  mission: 'Colete cinco evidências e reconstrua a sequência que liga a fixação do parasito à inflamação local.',
  scenes: [
    {
      id: 'curral',
      name: 'Curral',
      background: A.scenarios.fazendaBE,
      ambience: 'rural',
      sprites: [
        { id: 'produtor', image: A.characters.produtorBE, alt: 'Produtor rural da Fazenda Boa Esperança', left: 2, bottom: 4, width: 22, z: 2 },
        { id: 'bento', image: A.animals.bento, alt: 'Bento, bovino com carrapatos', left: 25, bottom: 6, width: 74, z: 1 },
      ],
    },
  ],
  evidence: [
    {
      id: 'E01',
      title: 'Carrapato aderido',
      text: 'O carrapato se fixa à pele para se alimentar. A fixação pode lesar a barreira cutânea.',
      image: A.evidence.carrapatoAderido,
      imageAlt: 'Carrapato preso à pele, entre os pelos',
      requires: [],
      interaction: {
        kind: 'lens',
        marker: A.evidence.carrapato,
        image: A.animals.bento,
        imageAlt: 'Bento visto de perto',
        target: { x: 46, y: 52, r: 10 },
        instruction: 'Arraste a lupa sobre o corpo de Bento até encontrar o parasito.',
      },
      hotspots: [{ sceneId: 'curral', x: 55, y: 58, label: 'Examinar o pelo de Bento com a lupa', icon: 'lupa' }],
    },
    {
      id: 'E02',
      title: 'Vermelhidão local',
      text: 'A vermelhidão é compatível com uma resposta inflamatória local; não significa, por si só, uma alergia.',
      image: A.evidence.vermelhidao,
      imageAlt: 'Área de pele avermelhada',
      requires: ['E01'],
      interaction: { kind: 'inspect', image: A.evidence.vermelhidao, imageAlt: 'Área de pele avermelhada', action: 'Registrar a área irritada' },
      hotspots: [{ sceneId: 'curral', x: 76, y: 50, label: 'Tocar na área irritada', icon: 'toque' }],
    },
    {
      id: 'E03',
      title: 'Barreira da pele',
      text: 'A pele é uma barreira física. A lesão permite contato com componentes do parasito.',
      image: A.diagrams.peleCarrapato,
      imageAlt: 'Ilustração didática: camadas da pele com carrapato fixado',
      requires: ['E01'],
      interaction: { kind: 'inspect', image: A.diagrams.peleCarrapato, imageAlt: 'Ilustração didática: camadas da pele com carrapato fixado', action: 'Analisar a ampliação', animation: 'pele' },
      hotspots: [],
      panel: { label: 'Ampliação da pele', icon: 'microscopio' },
    },
    {
      id: 'E04',
      title: 'Defesa inata',
      text: 'O reconhecimento de dano e componentes do parasito pode ativar mecanismos inatos e recrutar células inflamatórias.',
      image: A.diagrams.inflamacao,
      imageAlt: 'Ilustração didática: células de defesa saindo do vaso em direção à lesão',
      requires: ['E03'],
      interaction: { kind: 'inspect', image: A.diagrams.inflamacao, imageAlt: 'Ilustração didática: células inflamatórias recrutadas', action: 'Observar as células', animation: 'celulas' },
      hotspots: [],
      panel: { label: 'Ficha de células', icon: 'celula' },
    },
    {
      id: 'E05',
      title: 'Relato do produtor',
      text: 'O produtor observou carrapatos e irritação. O relato contextualiza o caso, mas não confirma sozinho o mecanismo imunológico.',
      image: A.characters.produtorBE,
      imageAlt: 'Produtor rural da Fazenda Boa Esperança',
      requires: [],
      interaction: {
        kind: 'talk',
        speaker: 'produtorBE',
        lines: ['Notei esses carrapatos no pelo de Bento e algumas áreas avermelhadas.', 'Não sei se o problema é só a picada ou se o corpo dele está reagindo.'],
        archiveLabel: 'Arquivar relato',
      },
      hotspots: [{ sceneId: 'curral', x: 13, y: 56, label: 'Conversar com o produtor', icon: 'fala' }],
    },
  ],
  analysis: {
    lines: [
      {
        speaker: 'helena',
        text: 'A pele é nossa primeira pista. Quando o carrapato se fixa, a barreira é agredida e o organismo pode perceber sinais de dano. Observe como a inflamação aparece no local.',
      },
    ],
    animation: 'pele',
    caption: 'Modelo simplificado: pele intacta → fixação → área avermelhada → células se aproximando.',
  },
  challenge: {
    intro: 'Organize os cartões na ordem dos acontecimentos biológicos.',
    cards: [
      { id: 'c1', title: 'Fixação do carrapato', text: 'O parasito entra em contato e adere à pele.', image: A.evidence.carrapato },
      { id: 'c2', title: 'Lesão e exposição', text: 'Ocorre agressão à barreira e contato com componentes do parasito.', image: A.evidence.carrapatoAderido },
      { id: 'c3', title: 'Reconhecimento inato', text: 'Mecanismos da imunidade natural reconhecem a agressão.', image: A.immunology.eosinofilo },
      { id: 'c4', title: 'Inflamação local', text: 'Mediadores e células participam da resposta, que pode causar vermelhidão.', image: A.evidence.vermelhidao },
    ],
    solution: ['c1', 'c2', 'c3', 'c4'],
    wrongFeedback: 'Ainda não. O carrapato precisa se fixar e agredir a barreira antes que a sequência de reconhecimento e inflamação faça sentido.',
    hints: ['Observe o evento inicial na pele.', 'A inflamação é uma consequência da resposta, não o primeiro acontecimento.'],
  },
  conclusion: {
    summary:
      'O organismo de Bento reage à agressão do carrapato por meio de mecanismos de defesa inata. Essa resposta pode causar inflamação, mas nem sempre basta para eliminar o parasito.',
    helena:
      'Excelente, investigador. Você descobriu que a defesa começa antes mesmo de uma resposta adaptativa específica. Nem toda inflamação é uma alergia. Agora temos um caso em que a reação parece muito maior do que o número de parasitos.',
    limit: 'A vermelhidão não demonstra hipersensibilidade, e a inflamação não garante a eliminação de todos os carrapatos.',
  },
  learning: [
    'A pele é uma barreira física contra o parasito.',
    'A lesão expõe o organismo a componentes do carrapato.',
    'A imunidade natural reconhece a agressão e inicia a inflamação local.',
  ],
  nextCaseId: 'caso-002',
};
