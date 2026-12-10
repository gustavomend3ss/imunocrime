import type { Character } from '../types/game';
import { A } from './assets';

export const CHARACTERS: Record<string, Character> = {
  helena: { id: 'helena', name: 'Dra. Vanessa Paulino', role: 'Médica-veterinária', image: A.characters.helena },
  produtorBE: { id: 'produtorBE', name: 'Seu Kaio', role: 'Produtor rural, Fazenda Boa Esperança', image: A.characters.produtorBE },
  tutora: { id: 'tutora', name: 'Any', role: 'Tutora de Lívia', image: A.characters.tutora },
  produtorH: { id: 'produtorH', name: 'Produtor rural', role: 'Fazenda Horizonte', image: A.characters.produtorH },
  sistema: { id: 'sistema', name: 'Missão', role: 'Departamento de Investigação Imunológica', image: A.objects.pasta },
};
