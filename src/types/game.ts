// Estruturas tipadas do ImunoCrime. O conteúdo dos casos (src/data/cases) segue estes contratos,
// então a mesma tela de investigação serve para os três casos.

export type CaseId = 'caso-001' | 'caso-002' | 'caso-003';
export type Difficulty = 'facil' | 'media' | 'dificil';
export type CaseStatus = 'locked' | 'available' | 'in_progress' | 'solved';

/** Etapas de um caso, na ordem em que o jogador passa por elas. */
export type Phase = 'investigacao' | 'analise' | 'quadro' | 'veredito' | 'concluido';

export interface Character {
  id: string;
  name: string;
  role: string;
  image: string;
}

export interface DialogueLine {
  speaker: string;
  text: string;
}

/**
 * Imagem posicionada sobre o cenário. left em % da largura; bottom e height em % da altura
 * (o cenário é exibido inteiro, na proporção original, sem recorte).
 */
export interface Sprite {
  id: string;
  image: string;
  alt: string;
  left: number;
  bottom: number;
  height: number;
  z?: number;
  flip?: boolean;
}

export interface Scene {
  id: string;
  name: string;
  background: string;
  /** Largura ÷ altura do arquivo do cenário. */
  ratio: number;
  ambience: 'rural' | 'laboratorio' | null;
  sprites: Sprite[];
  unlockAfter?: string;
}

/**
 * Ponto tocável. Com `on`, x/y são % da caixa do sprite indicado (acompanha a figura);
 * sem `on`, são % do cenário.
 */
export interface Hotspot {
  sceneId: string;
  on?: string;
  x: number;
  y: number;
  label: string;
  icon: 'lupa' | 'toque' | 'fala' | 'documento';
  tab?: string;
}

export type DidacticKind = 'pele' | 'celulas' | 'degranulacao' | 'bm86';

export type Interaction =
  | { kind: 'talk'; speaker: string; lines: string[]; archiveLabel: string }
  | { kind: 'lens'; image: string; imageAlt: string; marker: string; target: { x: number; y: number; r: number }; instruction: string }
  | { kind: 'inspect'; image: string; imageAlt: string; action: string; animation?: DidacticKind }
  | { kind: 'records'; animals: { id: string; name: string; image: string; fields: { label: string; value: string }[] }[] }
  | { kind: 'chart'; bars: { label: string; value: number; image: string }[]; unit: string; note: string };

/** Pergunta de múltipla escolha. `answer` é o índice da alternativa correta. */
export interface Question {
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface Evidence {
  id: string;
  title: string;
  text: string;
  image: string;
  imageAlt: string;
  requires: string[];
  interaction: Interaction;
  hotspots: Hotspot[];
  panel?: { label: string; icon: string };
  /** Laudo: pergunta respondida logo depois de coletar a pista. */
  laudo: Question;
}

export interface ChallengeCard {
  id: string;
  title: string;
  text: string;
  image: string;
}

export interface Challenge {
  intro: string;
  cards: ChallengeCard[];
  solution: string[];
  wrongFeedback: string;
  hints: string[];
}

export interface ArchiveEntry {
  code: string;
  title: string;
  text: string;
}

export interface CaseData {
  id: CaseId;
  number: string;
  title: string;
  difficulty: Difficulty;
  difficultyLabel: string;
  theme: string;
  patient: string;
  location: string;
  /** Tempo de referência (ms): até ele o bônus de tempo é integral. */
  parMs: number;
  cover: string;
  synopsis: string;
  intro: DialogueLine[];
  mission: string;
  scenes: Scene[];
  evidence: Evidence[];
  analysis: { lines: DialogueLine[]; animation: DidacticKind; caption: string };
  challenge: Challenge;
  /** Veredito final: a conclusão que explica o caso. */
  verdict: Question;
  conclusion: { summary: string; helena: string; limit: string };
  archive?: { title: string; entries: ArchiveEntry[]; helena: string };
  learning: string[];
  nextCaseId?: CaseId;
}

/** Linha do extrato de pontos (permite mostrar de onde veio cada ponto). */
export type LedgerKind =
  | 'pista'
  | 'laudo'
  | 'laudo-erro'
  | 'dica'
  | 'quadro'
  | 'quadro-erro'
  | 'veredito'
  | 'veredito-erro'
  | 'tempo';

export interface LedgerEntry {
  kind: LedgerKind;
  ref?: string;
  pts: number;
}

/** Resultado de uma pergunta (laudo ou veredito). */
export interface AnswerRecord {
  picks: number[];
  correct: boolean;
  done: boolean;
}

export interface CaseProgress {
  status: CaseStatus;
  phase: Phase;
  introDone: boolean;
  startedAt?: number;
  endedAt?: number;
  evidence: string[];
  laudos: Record<string, AnswerRecord>;
  verdict?: AnswerRecord;
  boardErrors: number;
  boardSolved: boolean;
  attempt: string[];
  hints: number;
  boardHints: number;
  /** Acertos seguidos de primeira (alimenta o multiplicador). */
  streak: number;
  bestStreak: number;
  hits: number;
  misses: number;
  ledger: LedgerEntry[];
  flags: Record<string, string[]>;
}

export interface BlitzAnswer {
  id: string;
  pick: boolean;
  correct: boolean;
}

export interface BlitzProgress {
  done: boolean;
  startedAt?: number;
  answers: BlitzAnswer[];
  score: number;
  bestStreak: number;
}

export interface Session {
  version: 3;
  sessionId: string;
  player: string;
  createdAt: number;
  cases: Record<CaseId, CaseProgress>;
  blitz: BlitzProgress;
}

export interface RankingEntry {
  session_id: string;
  player_name: string;
  cases_solved: number;
  score: number;
  total_time_ms: number;
  hints_used: number;
  accuracy: number;
  blitz_done: boolean;
  completed_at: string;
}

export interface BlitzItem {
  id: string;
  text: string;
  truth: boolean;
  explain: string;
}

export interface AudioPrefs {
  muted: boolean;
  music: number;
  sfx: number;
}
