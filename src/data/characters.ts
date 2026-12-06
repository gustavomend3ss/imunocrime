import type { Character } from '../types/game';
import { A } from './assets';

export const CHARACTERS: Record<string, Character> = {
  helena: { id: 'helena', name: 'Dra. Helena', role: 'Médica-veterinária', image: A.characters.helena },
  produtorBE: { id: 'produtorBE', name: 'Produtor rural', role: 'Fazenda Boa Esperança', image: A.characters.produtorBE },
  tutora: { id: 'tutora', name: 'Tutora de Luna', role: 'Clínica Veterinária', image: A.characters.tutora },
  produtorH: { id: 'produtorH', name: 'Produtor rural', role: 'Fazenda Horizonte', image: A.characters.produtorH },
  sistema: { id: 'sistema', name: 'Missão', role: 'Departamento de Investigação Imunológica', image: A.objects.pasta },
};
