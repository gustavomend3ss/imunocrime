import type { CaseData } from '../../types/game';
import { A } from '../assets';

// Fonte: roteiro "ImunoCrime_Caso_001.pdf" (O invasor silencioso).
// Laudos e veredito foram escritos a partir dos textos do roteiro, sem extrapolar o conteúdo científico.
export const caso001: CaseData = {
  id: 'caso-001',
  number: '001',
  title: 'O invasor silencioso',
  difficulty: 'facil',
  difficultyLabel: 'Fácil',
  theme: 'Imunidade natural',
  patient: 'Sâmara, bovina',
  location: 'Fazenda Boa Esperança',
  parMs: 4 * 60_000,
  cover: A.animals.bento,
  synopsis:
    'Sâmara apresenta carrapatos aderidos à pele e pequenas regiões de irritação. O desafio é descobrir como o organismo percebe a agressão e inicia uma resposta de defesa.',
  intro: [
    {
      speaker: 'helena',
      text: 'Investigador, temos nosso primeiro chamado. Sâmara está com carrapatos e a pele apresenta sinais de irritação. Descubra como o organismo reage ao invasor, antes de pensar em anticorpos ou vacinas.',
    },
    {
      speaker: 'produtorBE',
      text: 'Notei esses carrapatos no pelo de Sâmara e algumas áreas avermelhadas. Não sei se o problema é só a picada ou se o corpo dela está reagindo.',
    },
  ],
  mission: 'Colete cinco evidências, acerte os laudos e reconstrua a sequência que liga a fixação do parasito à inflamação local.',
  scenes: [
    {
      id: 'curral',
      name: 'Curral',
      background: A.scenarios.fazendaBE,
      ratio: 2.45,
      ambience: 'rural',
      sprites: [
        { id: 'produtor', image: A.characters.produtorBE, alt: 'Seu Kaio, produtor rural da Fazenda Boa Esperança', left: 27, bottom: 5, height: 74, z: 2 },
        { id: 'bento', image: A.animals.bento, alt: 'Sâmara, vaca com carrapatos', left: 41, bottom: 3, height: 64, z: 1 },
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
        imageAlt: 'Sâmara vista de perto',
        target: { x: 46, y: 50, r: 10 },
        instruction: 'Arraste a lupa sobre o corpo de Sâmara até encontrar o parasito.',
      },
      hotspots: [{ sceneId: 'curral', on: 'bento', x: 45, y: 42, label: 'Examinar o pelo de Sâmara com a lupa', icon: 'lupa' }],
      laudo: {
        prompt: 'O que a fixação do carrapato provoca na pele de Sâmara?',
        options: [
          'Pode lesar a barreira cutânea e expor o organismo a componentes do parasito.',
          'Faz o organismo produzir imediatamente anticorpos IgE contra o carrapato.',
          'Elimina o parasito por meio da vermelhidão.',
        ],
        answer: 0,
        explain: 'O carrapato se fixa para se alimentar, e essa fixação agride a pele, que é a primeira barreira física do organismo.',
      },
    },
    {
      id: 'E02',
      title: 'Vermelhidão local',
      text: 'A vermelhidão é compatível com uma resposta inflamatória local; não significa, por si só, uma alergia.',
      image: A.evidence.vermelhidao,
      imageAlt: 'Área de pele avermelhada',
      requires: ['E01'],
      interaction: { kind: 'inspect', image: A.evidence.vermelhidao, imageAlt: 'Área de pele avermelhada', action: 'Registrar a área irritada' },
      hotspots: [{ sceneId: 'curral', on: 'bento', x: 74, y: 38, label: 'Tocar na área irritada', icon: 'toque' }],
      laudo: {
        prompt: 'A vermelhidão no local da picada indica, por si só, que…',
        options: ['Sâmara tem alergia ao carrapato.', 'há uma resposta inflamatória local compatível com a agressão.', 'a imunidade de Sâmara já eliminou todos os parasitos.'],
        answer: 1,
        explain: 'Vermelhidão é compatível com inflamação local. Ela não prova hipersensibilidade (alergia) e não garante a eliminação do parasito.',
      },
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
      laudo: {
        prompt: 'Qual é o papel da pele nesta investigação?',
        options: [
          'Produzir anticorpos específicos contra o carrapato.',
          'Nenhum: a pele não participa da defesa.',
          'Ser uma barreira física que, quando lesada, permite contato com componentes do parasito.',
        ],
        answer: 2,
        explain: 'A pele é uma barreira física. Quando o carrapato a lesa, o organismo entra em contato com componentes do parasito.',
      },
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
      laudo: {
        prompt: 'Neste caso, o que reage primeiro à agressão do carrapato?',
        options: [
          'Linfócitos de memória criados por uma vacina.',
          'Mecanismos da imunidade inata, que recrutam células inflamatórias.',
          'Anticorpos IgE ligados a mastócitos.',
        ],
        answer: 1,
        explain: 'O reconhecimento do dano e de componentes do parasito ativa mecanismos inatos, antes de qualquer resposta adaptativa específica.',
      },
    },
    {
      id: 'E05',
      title: 'Relato de Seu Kaio',
      text: 'Seu Kaio observou carrapatos e irritação. O relato contextualiza o caso, mas não confirma sozinho o mecanismo imunológico.',
      image: A.characters.produtorBE,
      imageAlt: 'Seu Kaio, produtor rural da Fazenda Boa Esperança',
      requires: [],
      interaction: {
        kind: 'talk',
        speaker: 'produtorBE',
        lines: ['Notei esses carrapatos no pelo de Sâmara e algumas áreas avermelhadas.', 'Não sei se o problema é só a picada ou se o corpo dela está reagindo.'],
        archiveLabel: 'Arquivar relato',
      },
      hotspots: [{ sceneId: 'curral', on: 'produtor', x: 50, y: 30, label: 'Conversar com Seu Kaio', icon: 'fala' }],
      laudo: {
        prompt: 'O que o relato de Seu Kaio permite concluir?',
        options: ['Ele confirma o mecanismo imunológico.', 'Ele prova que Sâmara é alérgica.', 'Ele contextualiza o caso, mas não confirma sozinho o mecanismo.'],
        answer: 2,
        explain: 'O relato descreve o que foi observado (carrapatos e irritação). Para explicar o mecanismo são necessárias as outras evidências.',
      },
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
  verdict: {
    prompt: 'Qual conclusão explica o caso de Sâmara?',
    options: [
      'Sâmara tem hipersensibilidade do tipo I, comprovada pela vermelhidão.',
      'A agressão do carrapato ativa a defesa inata e causa inflamação local, que nem sempre elimina o parasito.',
      'A inflamação garante que todos os carrapatos serão eliminados.',
      'Anticorpos produzidos por vacinação causaram a irritação da pele.',
    ],
    answer: 1,
    explain: 'O organismo reage à agressão por mecanismos de defesa inata. Isso pode causar inflamação, mas nem sempre basta para eliminar o parasito, e vermelhidão não prova alergia.',
  },
  conclusion: {
    summary:
      'O organismo de Sâmara reage à agressão do carrapato por meio de mecanismos de defesa inata. Essa resposta pode causar inflamação, mas nem sempre basta para eliminar o parasito.',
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
