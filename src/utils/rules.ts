// Regras do jogo como funções puras (sem React), cobertas por testes em tests/.
import type {
  BlitzItem,
  BlitzProgress,
  CaseData,
  CaseId,
  CaseProgress,
  Evidence,
  LedgerEntry,
  LedgerKind,
  RankingEntry,
  Session,
} from '../types/game';

// ---------------------------------------------------------------- tabela de pontos
export const PTS = {
  pista: 40,
  laudo: 100, // acerto de primeira (multiplicado pelo combo)
  laudoSegunda: 0, // acerto na segunda tentativa: não pontua (só libera a explicação)
  laudoErro: -40,
  dica: -100,
  quadro: 250, // sequência montada
  quadroErro: -75,
  veredito: 300, // acerto de primeira (multiplicado pelo combo)
  vereditoErro: -150,
  tempoMax: 300,
  blitzAcerto: 30, // multiplicado pelo combo da rodada
  blitzErro: -30,
} as const;

export const BLITZ_SECONDS = 45;

/** Multiplicador do combo: +0,25 por acerto seguido, até ×2. */
export const comboMult = (streak: number) => Math.min(2, 1 + 0.25 * Math.max(0, streak));
/** Na rodada relâmpago o combo cresce mais devagar: +0,1 por acerto, até ×2. */
export const blitzMult = (streak: number) => Math.min(2, 1 + 0.1 * Math.max(0, streak));

/** Bônus de tempo: integral até o tempo de referência, cai até zero no dobro dele. */
export function timeBonus(elapsed: number, par: number): number {
  if (elapsed <= par) return PTS.tempoMax;
  const f = (2 * par - elapsed) / par;
  return Math.max(0, Math.round(PTS.tempoMax * f));
}

/** Maior pontuação possível em um caso (tudo de primeira, combo cheio, dentro do tempo). */
export function maxScore(c: CaseData): number {
  const n = c.evidence.length;
  let laudos = 0;
  for (let i = 0; i < n; i++) laudos += Math.round(PTS.laudo * comboMult(i));
  const verdict = Math.round(PTS.veredito * comboMult(n + 1));
  return n * PTS.pista + laudos + PTS.quadro + verdict + PTS.tempoMax;
}

/** Maior pontuação possível na rodada relâmpago. */
export function blitzMax(items: number): number {
  let t = 0;
  for (let i = 0; i < items; i++) t += Math.round(PTS.blitzAcerto * blitzMult(i));
  return t;
}

export const ledgerTotal = (l: LedgerEntry[]) => l.reduce((s, e) => s + e.pts, 0);

/** Pontuação do caso; nunca fica negativa. */
export const caseScore = (p: CaseProgress) => Math.max(0, ledgerTotal(p.ledger));

/** Soma por tipo de lançamento (extrato do relatório). */
export function ledgerBy(l: LedgerEntry[]): Partial<Record<LedgerKind, number>> {
  const out: Partial<Record<LedgerKind, number>> = {};
  l.forEach((e) => (out[e.kind] = (out[e.kind] ?? 0) + e.pts));
  return out;
}

/** Nota do caso pela fração da pontuação máxima. */
export function grade(score: number, max: number): 'S' | 'A' | 'B' | 'C' | 'D' {
  const f = max > 0 ? score / max : 0;
  if (f >= 0.9) return 'S';
  if (f >= 0.75) return 'A';
  if (f >= 0.6) return 'B';
  if (f >= 0.4) return 'C';
  return 'D';
}

// ---------------------------------------------------------------- progresso
export function emptyProgress(status: CaseProgress['status']): CaseProgress {
  return {
    status,
    phase: 'investigacao',
    introDone: false,
    evidence: [],
    laudos: {},
    boardErrors: 0,
    boardSolved: false,
    attempt: [],
    hints: 0,
    boardHints: 0,
    streak: 0,
    bestStreak: 0,
    hits: 0,
    misses: 0,
    ledger: [],
    flags: {},
  };
}

export const emptyBlitz = (): BlitzProgress => ({ done: false, answers: [], score: 0, bestStreak: 0 });

export function newSession(player: string, sessionId: string, now: number, ids: CaseId[]): Session {
  const cases = {} as Session['cases'];
  ids.forEach((id, i) => (cases[id] = emptyProgress(i === 0 ? 'available' : 'locked')));
  return { version: 3, sessionId, player, createdAt: now, cases, blitz: emptyBlitz() };
}

const push = (p: CaseProgress, kind: LedgerKind, pts: number, ref?: string): CaseProgress => ({ ...p, ledger: [...p.ledger, { kind, pts, ref }] });

/** Coleta uma pista (idempotente). */
export function collectEvidence(p: CaseProgress, id: string): CaseProgress {
  if (p.evidence.includes(id)) return p;
  return push({ ...p, evidence: [...p.evidence, id] }, 'pista', PTS.pista, id);
}

export interface AnswerOutcome {
  progress: CaseProgress;
  correct: boolean;
  pts: number;
  done: boolean;
  mult: number;
}

/**
 * Responde ao laudo de uma pista. Acerto de primeira: 100 × combo. Segunda tentativa: 30.
 * Cada erro: −40 e o combo zera. Depois de dois erros a resposta é revelada (sem pontos).
 */
export function answerLaudo(p: CaseProgress, ev: Evidence, pick: number): AnswerOutcome {
  const rec = p.laudos[ev.id] ?? { picks: [], correct: false, done: false };
  if (rec.done || rec.picks.includes(pick)) return { progress: p, correct: rec.correct, pts: 0, done: rec.done, mult: comboMult(p.streak) };
  const correct = pick === ev.laudo.answer;
  const first = rec.picks.length === 0;
  const picks = [...rec.picks, pick];
  let next: CaseProgress;
  let pts = 0;
  const mult = comboMult(p.streak);
  if (correct) {
    pts = first ? Math.round(PTS.laudo * mult) : PTS.laudoSegunda;
    const streak = first ? p.streak + 1 : 0;
    next = push({ ...p, streak, bestStreak: Math.max(p.bestStreak, streak), hits: p.hits + 1 }, 'laudo', pts, ev.id);
    next.laudos = { ...p.laudos, [ev.id]: { picks, correct: true, done: true } };
  } else {
    pts = PTS.laudoErro;
    const done = picks.length >= 2;
    next = push({ ...p, streak: 0, misses: p.misses + 1 }, 'laudo-erro', pts, ev.id);
    next.laudos = { ...p.laudos, [ev.id]: { picks, correct: false, done } };
  }
  return { progress: next, correct, pts, done: next.laudos[ev.id].done, mult };
}

/** Veredito: acerto de primeira 300 × combo; cada erro −150. Revela depois de dois erros. */
export function answerVerdict(p: CaseProgress, c: CaseData, pick: number): AnswerOutcome {
  const rec = p.verdict ?? { picks: [], correct: false, done: false };
  if (rec.done || rec.picks.includes(pick)) return { progress: p, correct: rec.correct, pts: 0, done: rec.done, mult: comboMult(p.streak) };
  const correct = pick === c.verdict.answer;
  const first = rec.picks.length === 0;
  const picks = [...rec.picks, pick];
  const mult = comboMult(p.streak);
  let next: CaseProgress;
  let pts: number;
  if (correct) {
    pts = first ? Math.round(PTS.veredito * mult) : 0;
    const streak = first ? p.streak + 1 : 0;
    next = { ...p, streak, bestStreak: Math.max(p.bestStreak, streak), hits: p.hits + 1, verdict: { picks, correct: true, done: true } };
    if (pts) next = push(next, 'veredito', pts);
  } else {
    pts = PTS.vereditoErro;
    next = push({ ...p, streak: 0, misses: p.misses + 1, verdict: { picks, correct: false, done: picks.length >= 2 } }, 'veredito-erro', pts);
  }
  return { progress: next, correct, pts, done: next.verdict!.done, mult };
}

// ---------------------------------------------------------------- quadro
export interface SequenceCheck {
  correct: boolean;
  wrongPositions: number[];
  rightCount: number;
}

export function checkSequence(solution: string[], attempt: string[]): SequenceCheck {
  const wrongPositions: number[] = [];
  solution.forEach((id, i) => {
    if (attempt[i] !== id) wrongPositions.push(i);
  });
  return { correct: attempt.length === solution.length && wrongPositions.length === 0, wrongPositions, rightCount: solution.length - wrongPositions.length };
}

/** Confere o quadro: acerto +250 (de primeira também soma ao combo); erro −75 e zera o combo. */
export function submitBoard(p: CaseProgress, c: CaseData, attempt: string[]): { progress: CaseProgress; check: SequenceCheck } {
  const check = checkSequence(c.challenge.solution, attempt);
  if (p.boardSolved) return { progress: p, check };
  if (check.correct) {
    const first = p.boardErrors === 0;
    const streak = first ? p.streak + 1 : 0;
    const next = push({ ...p, attempt, boardSolved: true, phase: 'veredito', streak, bestStreak: Math.max(p.bestStreak, streak), hits: p.hits + 1 }, 'quadro', PTS.quadro);
    return { progress: next, check };
  }
  return { progress: push({ ...p, attempt, boardErrors: p.boardErrors + 1, streak: 0, misses: p.misses + 1 }, 'quadro-erro', PTS.quadroErro), check };
}

export function applyHint(p: CaseProgress, where: 'investigacao' | 'quadro'): CaseProgress {
  const n = where === 'quadro' ? { ...p, boardHints: p.boardHints + 1, hints: p.hints + 1 } : { ...p, hints: p.hints + 1 };
  return push(n, 'dica', PTS.dica);
}

// ---------------------------------------------------------------- cronômetro
export function elapsedMs(p: Pick<CaseProgress, 'startedAt' | 'endedAt'>, now: number): number {
  if (p.startedAt == null) return 0;
  return Math.max(0, (p.endedAt ?? now) - p.startedAt);
}

export function formatMMSS(ms: number): string {
  const total = Math.floor(Math.max(0, ms) / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// ---------------------------------------------------------------- desbloqueio
export function isAvailable(e: Evidence, collected: string[]): boolean {
  return e.requires.every((r) => collected.includes(r));
}

/** Laudo ainda não resolvido de alguma pista coletada (precisa responder antes de seguir). */
export function pendingLaudo(c: CaseData, p: CaseProgress): Evidence | undefined {
  return c.evidence.find((e) => p.evidence.includes(e.id) && !p.laudos[e.id]?.done);
}

/** A análise libera com todas as pistas coletadas e laudos resolvidos. */
export function investigationDone(c: CaseData, p: CaseProgress): boolean {
  return c.evidence.every((e) => p.evidence.includes(e.id) && p.laudos[e.id]?.done);
}

/** Fecha o caso: para o relógio, lança o bônus de tempo e libera o próximo. */
export function solveCase(s: Session, c: CaseData, now: number): Session {
  const cur = s.cases[c.id];
  if (cur.status === 'solved') return s;
  const endedAt = cur.endedAt ?? now;
  const bonus = timeBonus(elapsedMs({ startedAt: cur.startedAt, endedAt }, now), c.parMs);
  let solved: CaseProgress = { ...cur, status: 'solved', phase: 'concluido', endedAt };
  if (bonus > 0) solved = push(solved, 'tempo', bonus);
  const cases = { ...s.cases, [c.id]: solved };
  if (c.nextCaseId && cases[c.nextCaseId].status === 'locked') cases[c.nextCaseId] = { ...cases[c.nextCaseId], status: 'available' };
  return { ...s, cases };
}

// ---------------------------------------------------------------- rodada relâmpago
export function answerBlitz(b: BlitzProgress, item: BlitzItem, pick: boolean): { blitz: BlitzProgress; correct: boolean; pts: number } {
  if (b.done || b.answers.some((a) => a.id === item.id)) return { blitz: b, correct: false, pts: 0 };
  const correct = pick === item.truth;
  let streak = 0;
  for (let i = b.answers.length - 1; i >= 0 && b.answers[i].correct; i--) streak++;
  const pts = correct ? Math.round(PTS.blitzAcerto * blitzMult(streak)) : PTS.blitzErro;
  const newStreak = correct ? streak + 1 : 0;
  return {
    blitz: { ...b, answers: [...b.answers, { id: item.id, pick, correct }], score: Math.max(0, b.score + pts), bestStreak: Math.max(b.bestStreak, newStreak) },
    correct,
    pts,
  };
}

/** Embaralhamento determinístico (mesma ordem ao recarregar a página). */
export function seededShuffle<T>(arr: T[], seed: string): T[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ---------------------------------------------------------------- totais
export interface Totals {
  solved: number;
  score: number;
  timeMs: number;
  hints: number;
  hits: number;
  misses: number;
  accuracy: number;
}

/** Totais da sessão (tempo total considera somente casos solucionados). */
export function sessionTotals(s: Session, now: number): Totals {
  let solved = 0;
  let score = 0;
  let timeMs = 0;
  let hints = 0;
  let hits = 0;
  let misses = 0;
  Object.values(s.cases).forEach((p) => {
    score += caseScore(p);
    hints += p.hints;
    hits += p.hits;
    misses += p.misses;
    if (p.status === 'solved') {
      solved++;
      timeMs += elapsedMs(p, now);
    }
  });
  score += s.blitz.score;
  s.blitz.answers.forEach((a) => (a.correct ? hits++ : misses++));
  const accuracy = hits + misses ? Math.round((hits / (hits + misses)) * 100) : 0;
  return { solved, score, timeMs, hints, hits, misses, accuracy };
}

// ---------------------------------------------------------------- dicas
// ---------------------------------------------------------------- orientação gratuita
export type EvidenceState = 'registrada' | 'disponivel' | 'bloqueada';

export function evidenceState(e: Evidence, collected: string[]): EvidenceState {
  if (collected.includes(e.id)) return 'registrada';
  return isAvailable(e, collected) ? 'disponivel' : 'bloqueada';
}

export function evidenceCounts(c: CaseData, p: CaseProgress) {
  const n = { registrada: 0, disponivel: 0, bloqueada: 0 };
  c.evidence.forEach((e) => n[evidenceState(e, p.evidence)]++);
  return n;
}

/** Pistas que ainda faltam para liberar uma pista bloqueada. */
export function missingRequirements(e: Evidence, collected: string[]): string[] {
  return e.requires.filter((r) => !collected.includes(r));
}

export function sceneUnlocked(c: CaseData, sceneId: string, collected: string[]): boolean {
  const s = c.scenes.find((x) => x.id === sceneId);
  return !!s && (!s.unlockAfter || collected.includes(s.unlockAfter));
}

export type GuideAction =
  | { kind: 'laudo'; evidence: string }
  | { kind: 'pin'; evidence: string; scene: string }
  | { kind: 'panel'; evidence: string }
  | { kind: 'scene'; scene: string }
  | { kind: 'analysis' };

export interface Guide {
  text: string;
  button: string;
  action: GuideAction;
}

/**
 * Orientação de navegação (gratuita): diz ONDE continuar, nunca o que a pista significa.
 * Ordem: laudo pendente → alfinete da cena atual → painel de análise → outra área liberada → análise.
 */
export function guide(c: CaseData, p: CaseProgress, currentScene: string): Guide {
  const pend = pendingLaudo(c, p);
  if (pend) return { text: `Responda o laudo da pista ${pend.id} para continuar a investigação.`, button: 'Abrir o laudo', action: { kind: 'laudo', evidence: pend.id } };
  const open = c.evidence.filter((e) => evidenceState(e, p.evidence) === 'disponivel');
  const here = open.find((e) => e.hotspots.some((h) => h.sceneId === currentScene && sceneUnlocked(c, h.sceneId, p.evidence)));
  if (here) {
    const h = here.hotspots.find((x) => x.sceneId === currentScene)!;
    return { text: `Toque no alfinete “${h.label}”.`, button: 'Mostrar onde fica', action: { kind: 'pin', evidence: here.id, scene: currentScene } };
  }
  const panel = open.find((e) => e.panel);
  if (panel) return { text: `Há uma pista no painel de análise: “${panel.panel!.label}”.`, button: 'Ir ao painel', action: { kind: 'panel', evidence: panel.id } };
  const elsewhere = open.find((e) => e.hotspots.some((h) => sceneUnlocked(c, h.sceneId, p.evidence)));
  if (elsewhere) {
    const sc = c.scenes.find((s) => elsewhere.hotspots.some((h) => h.sceneId === s.id && sceneUnlocked(c, s.id, p.evidence)))!;
    return { text: `Uma área foi liberada: ${sc.name}. Há pistas lá.`, button: `Ir para ${sc.name.toLowerCase()}`, action: { kind: 'scene', scene: sc.id } };
  }
  return { text: 'Todas as pistas foram registradas. Siga para a análise do caso.', button: 'Ir para a análise', action: { kind: 'analysis' } };
}

export type HintResult = { text: string; target?: string };

export function nextHint(c: CaseData, p: CaseProgress, phase: 'investigacao' | 'quadro'): HintResult {
  if (phase === 'investigacao') {
    const pending = c.evidence.find((e) => !p.evidence.includes(e.id) && isAvailable(e, p.evidence));
    if (!pending) return { text: 'Todas as pistas disponíveis foram encontradas.' };
    const where = pending.hotspots.length ? `no cenário: “${pending.hotspots[0].label}”` : `no painel de análise: “${pending.panel?.label}”`;
    return { text: `Falta a pista “${pending.title}”. Procure ${where}.`, target: pending.id };
  }
  const scripted = c.challenge.hints;
  if (p.boardHints < scripted.length) return { text: scripted[p.boardHints] };
  const sol = c.challenge.solution;
  const pos = sol.findIndex((id, i) => p.attempt[i] !== id);
  const idx = pos === -1 ? 0 : pos;
  const card = c.challenge.cards.find((k) => k.id === sol[idx]);
  return { text: `O cartão “${card?.title}” ocupa a posição ${idx + 1}.` };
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

/** Critérios: maior pontuação → menor tempo → maior precisão → menos dicas. */
export function compareRanking(a: RankingEntry, b: RankingEntry): number {
  return b.score - a.score || a.total_time_ms - b.total_time_ms || b.accuracy - a.accuracy || a.hints_used - b.hints_used;
}

const normName = (n: string) => n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Ordena e mantém só o melhor resultado de cada nome (quem joga de novo não ocupa duas linhas). */
export function rankPositions(entries: RankingEntry[]): (RankingEntry & { position: number })[] {
  const sorted = [...entries].sort(compareRanking);
  const seen = new Set<string>();
  const best = sorted.filter((e) => {
    const k = normName(e.player_name);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  let pos = 0;
  return best.map((e, i) => {
    if (i === 0 || compareRanking(e, best[i - 1]) !== 0) pos = i + 1;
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
