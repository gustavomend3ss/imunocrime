import type { BlitzItem } from '../types/game';

// Rodada relâmpago: afirmações de verdadeiro ou falso tiradas dos três roteiros.
// Cada explicação reaparece na revisão final, para quem errou entender o porquê.
export const BLITZ: BlitzItem[] = [
  { id: 'b01', text: 'A pele funciona como barreira física contra o carrapato.', truth: true, explain: 'A pele é a primeira barreira física; a fixação do carrapato a agride.' },
  { id: 'b02', text: 'Toda vermelhidão na pele indica alergia.', truth: false, explain: 'Vermelhidão é compatível com inflamação local e não prova hipersensibilidade.' },
  { id: 'b03', text: 'A imunidade inata pode reagir antes de uma resposta adaptativa específica.', truth: true, explain: 'No Caso 001, mecanismos inatos reconhecem a agressão logo no início.' },
  { id: 'b04', text: 'A inflamação sempre elimina todos os carrapatos.', truth: false, explain: 'A resposta inflamatória nem sempre basta para eliminar o parasito.' },
  { id: 'b05', text: 'O relato do produtor, sozinho, confirma o mecanismo imunológico.', truth: false, explain: 'O relato contextualiza o caso; o mecanismo depende das outras evidências.' },
  { id: 'b06', text: 'Poucas pulgas podem causar sintomas intensos em um animal sensibilizado.', truth: true, explain: 'Num animal sensibilizado, poucos antígenos já desencadeiam a reação.' },
  { id: 'b07', text: 'Na hipersensibilidade tipo I, a IgE pode estar ligada a mastócitos.', truth: true, explain: 'É o modelo do Caso 002: IgE na superfície dos mastócitos.' },
  { id: 'b08', text: 'Mastócitos ativados liberam mediadores inflamatórios.', truth: true, explain: 'A degranulação libera mediadores que contribuem para coceira e inflamação.' },
  { id: 'b09', text: 'A quantidade de pulgas determina sozinha a intensidade da coceira.', truth: false, explain: 'A resposta imunológica do animal também pesa na intensidade dos sintomas.' },
  { id: 'b10', text: 'A sensibilização acontece antes da nova exposição ao antígeno.', truth: true, explain: 'Primeiro a exposição anterior sensibiliza; depois o novo contato dispara a reação.' },
  { id: 'b11', text: 'A hipersensibilidade tipo IV é mediada por linfócitos T.', truth: true, explain: 'O tipo IV é mediado por células T e pode participar de manifestações tardias.' },
  { id: 'b12', text: 'A hipersensibilidade tipo III envolve imunocomplexos.', truth: true, explain: 'O tipo III envolve deposição de complexos antígeno-anticorpo.' },
  { id: 'b13', text: 'A dermatite alérgica à picada de pulgas se limita sempre ao tipo I.', truth: false, explain: 'Ela também pode envolver componentes tardios.' },
  { id: 'b14', text: 'Bm86 é o antígeno usado na vacina estudada no Caso 003.', truth: true, explain: 'A vacina apresenta o antígeno Bm86 ao organismo do bovino.' },
  { id: 'b15', text: 'A vacina Bm86 impede automaticamente a picada do carrapato.', truth: false, explain: 'Os anticorpos agem no intestino do carrapato, depois que ele se alimenta.' },
  { id: 'b16', text: 'Anticorpos ingeridos pelo carrapato podem agir no intestino dele.', truth: true, explain: 'Durante a alimentação, anticorpos chegam ao intestino e podem interagir com Bm86.' },
  { id: 'b17', text: 'Com 42, 27 e 12 carrapatos dá para calcular a eficácia da vacina.', truth: false, explain: 'Os dados são simulados e a diferença isolada não comprova eficácia.' },
  { id: 'b18', text: 'Exposição anterior a carrapatos garante proteção completa.', truth: false, explain: 'Pode induzir memória imunológica, mas não garante proteção completa.' },
  { id: 'b19', text: 'A vacinação deve integrar outras estratégias de controle de carrapatos.', truth: true, explain: 'A vacina ajuda no controle, mas não é proteção absoluta.' },
  { id: 'b20', text: 'Uma vacina estimula resposta adaptativa com produção de anticorpos específicos.', truth: true, explain: 'É o estímulo adaptativo: o organismo produz anticorpos contra o antígeno.' },
];
