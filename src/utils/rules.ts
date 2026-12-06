// Regras do jogo como funções puras (sem React), cobertas por testes em tests/.
import type { CaseData, CaseId, CaseProgress, Evidence, RankingEntry, Session } from '../types/game';

// ---------------------------------------------------------------- pontuação (roteiros)
export const POINTS = { evidence: 50, relation: 100, solved: 500, hint: -50, error: -25 } as const;

/** Número de relações de um desafio de sequência: pares vizinhos (n − 1). */
export const relationCount = (c: CaseData) => c.challenge.solution.length - 1;

/** Pontuação máxima calculada a partir dos dados reais do caso (1050 / 1200 / 1350). */
export function maxScore(c: CaseData): number {
  return c.evidence.length * POINTS.evidence + relationCount(c) * POINTS.relation + POINTS.solved;
}

/** Pontuação atual do caso; nunca fica negativa. */
export function caseScore(p: CaseProgress): number {
  const raw =
    p.evidence.length * POINTS.evidence +
    p.relationsScored.length * POINTS.relation +
    (p.status === 'solved' ? POINTS.solved : 0) +
    p.hints * POINTS.hint +
    p.errors * POINTS.error;
  return Math.max(0, raw);
}

// ---------------------------------------------------------------- sequência do quadro
/** Relações corretas presentes na tentativa: pares vizinhos na ordem certa do gabarito. */
export function correctRelations(solution: string[], attempt: string[]): string[] {
  const pairs = new Set<string>();
  for (let i = 0; i < solution.length - 1; i++) pairs.add(`${solution[i]}>${solution[i + 1]}`);
  const found: string[] = [];
  for (let i = 0; i < attempt.length - 1; i++) {
    const key = `${attempt[i]}>${attempt[i + 1]}`;
    if (pairs.has(key) && !found.includes(key)) found.push(key);
  }
  return found;
}

export interface SequenceCheck {
  correct: boolean;
  wrongPositions: number[];
  rightCount: number;
  relations: string[];
}

export function checkSequence(solution: string[], attempt: string[]): SequenceCheck {
  const wrongPositions: number[] = [];
  solution.forEach((id, i) => {
    if (attempt[i] !== id) wrongPositions.push(i);
  });
  return {
    correct: attempt.length === solution.length && wrongPositions.length === 0,
    wrongPositions,
    rightCount: solution.length - wrongPositions.length,
    relations: correctRelations(solution, attempt),
  };
}

// ---------------------------------------------------------------- cronômetro
/** Tempo calculado por timestamps (sobrevive a recarregar a página e a sair da tela). */
export function elapsedMs(p: Pick<CaseProgress, 'startedAt' | 'endedAt'>, now: number): number {
  if (p.startedAt == null) return 0;
  return Math.max(0, (p.endedAt ?? now) - p.startedAt);
}

/** Formato MM:SS (minutos podem passar de 59). */
export function formatMMSS(ms: number): string {
  const total = Math.floor(Math.max(0, ms) / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// ---------------------------------------------------------------- progresso e desbloqueio
export function emptyProgress(status: CaseProgress['status']): CaseProgress {
  return { status, introDone: false, evidence: [], relationsScored: [], errors: 0, hints: 0, boardOpened: false, analysisSeen: false, attempt: [], flags: {} };
}

export function newSession(player: string, sessionId: string, now: number, ids: CaseId[]): Session {
  const cases = {} as Session['cases'];
  ids.forEach((id, i) => (cases[id] = emptyProgress(i === 0 ? 'available' : 'locked')));
  return { version: 2, sessionId, player, createdAt: now, cases };
}

/** Evidência disponível quando todas as pré-condições do roteiro foram coletadas. */
export function isAvailable(e: Evidence, collected: string[]): boolean {
  return e.requires.every((r) => collected.includes(r));
}

/** O quadro investigativo só libera com todas as evidências. */
export function boardUnlocked(c: CaseData, p: CaseProgress): boolean {
  return c.evidence.every((e) => p.evidence.includes(e.id));
}

/** Marca o caso como solucionado e desbloqueia o próximo (funções imutáveis). */
export function solveCase(s: Session, c: CaseData, now: number): Session {
  const cur = s.cases[c.id];
  const cases = { ...s.cases, [c.id]: { ...cur, status: 'solved' as const, endedAt: cur.endedAt ?? now } };
  if (c.nextCaseId && cases[c.nextCaseId].status === 'locked') {
    cases[c.nextCaseId] = { ...cases[c.nextCaseId], status: 'available' };
  }
  return { ...s, cases };
}

export interface Totals {
  solved: number;
  score: number;
  timeMs: number;
  hints: number;
}

/** Totais da sessão (tempo total considera somente casos solucionados). */
export function sessionTotals(s: Session, now: number): Totals {
  let solved = 0;
  let score = 0;
  let timeMs = 0;
  let hints = 0;
  Object.values(s.cases).forEach((p) => {
    score += caseScore(p);
    hints += p.hints;
    if (p.status === 'solved') {
      solved++;
      timeMs += elapsedMs(p, now);
    }
  });
  return { solved, score, timeMs, hints };
}

// ---------------------------------------------------------------- dicas
export type HintResult = { text: string; target?: string };

/**
 * Dica contextual: na investigação aponta uma pista ainda não encontrada; no quadro usa as dicas
 * do roteiro e, depois delas, orienta a posição de um cartão.
 */
export function nextHint(c: CaseData, p: CaseProgress, phase: 'investigacao' | 'quadro', boardHintIndex: number): HintResult {
  if (phase === 'investigacao') {
    const pending = c.evidence.find((e) => !p.evidence.includes(e.id) && isAvailable(e, p.evidence));
    if (!pending) return { text: 'Todas as pistas disponíveis foram encontradas. Abra o quadro de evidências.' };
    const where = pending.hotspots.length ? `no cenário: “${pending.hotspots[0].label}”` : `no painel de análise: “${pending.panel?.label}”`;
    return { text: `Ainda falta a pista “${pending.title}”. Procure ${where}.`, target: pending.id };
  }
  const scripted = c.challenge.hints;
  if (boardHintIndex < scripted.length) return { text: scripted[boardHintIndex] };
  const sol = c.challenge.solution;
  const pos = sol.findIndex((id, i) => p.attempt[i] !== id);
  const idx = pos === -1 ? 0 : pos;
  const card = c.challenge.cards.find((k) => k.id === sol[idx]);
  return { text: `O cartão “${card?.title}” ocupa a posição ${idx + 1} da sequência.` };
}

// ---------------------------------------------------------------- nomes e ranking
export const NAME_MIN = 2;
export const NAME_MAX = 30;

export function sanitizeName(raw: string): string {
  return raw.replace(/[<>{}\\]/g, '').replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
}

export function validateName(raw: string): string | null {
  const name = sanitizeName(raw);
  if (name.length < NAME_MIN) return `Digite pelo menos ${NAME_MIN} caracteres.`;
  if (raw.trim().length > NAME_MAX) return `Use no máximo ${NAME_MAX} caracteres.`;
  return null;
}

/** Critérios: mais casos → menor tempo → maior pontuação → menos dicas. */
export function compareRanking(a: RankingEntry, b: RankingEntry): number {
  return b.cases_solved - a.cases_solved || a.total_time_ms - b.total_time_ms || b.score - a.score || a.hints_used - b.hints_used;
}

export function rankPositions(entries: RankingEntry[]): (RankingEntry & { position: number })[] {
  const sorted = [...entries].sort(compareRanking);
  let pos = 0;
  return sorted.map((e, i) => {
    if (i === 0 || compareRanking(e, sorted[i - 1]) !== 0) pos = i + 1;
    return { ...e, position: pos };
  });
}

export function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    return (ch === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}
