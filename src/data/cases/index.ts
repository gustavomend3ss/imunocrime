import type { CaseData, CaseId } from '../../types/game';
import { caso001 } from './caso001';
import { caso002 } from './caso002';
import { caso003 } from './caso003';

export const CASES: CaseData[] = [caso001, caso002, caso003];
export const CASE_IDS: CaseId[] = CASES.map((c) => c.id);

export function getCase(id: CaseId): CaseData {
  const c = CASES.find((x) => x.id === id);
  if (!c) throw new Error(`Caso desconhecido: ${id}`);
  return c;
}

/** Imagens usadas por um caso (para pré-carregar o próximo caso). */
export function caseImages(c: CaseData): string[] {
  const set = new Set<string>([c.cover]);
  c.scenes.forEach((s) => {
    set.add(s.background);
    s.sprites.forEach((sp) => set.add(sp.image));
  });
  c.evidence.forEach((e) => set.add(e.image));
  c.challenge.cards.forEach((k) => set.add(k.image));
  return [...set];
}
