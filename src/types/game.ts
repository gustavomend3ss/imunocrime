// Estruturas tipadas do ImunoCrime. O conteúdo dos casos (src/data/cases) segue estes contratos,
// então a mesma tela de investigação serve para os três casos.

export type CaseId = 'caso-001' | 'caso-002' | 'caso-003';
export type Difficulty = 'facil' | 'media' | 'dificil';
export type CaseStatus = 'locked' | 'available' | 'in_progress' | 'solved';

/** Personagem que fala nos diálogos. */
export interface Character {
  id: string;
  name: string;
  role: string;
  image: string;
}

export interface DialogueLine {
  speaker: string; // id do personagem
  text: string;
}

/** Imagem posicionada sobre o cenário (em % da largura/altura da área do cenário). */
export interface Sprite {
  id: string;
  image: string;
  alt: string;
  left: number;
  bottom: number;
  width: number;
  z?: number;
  flip?: boolean;
}

export interface Scene {
  id: string;
  name: string;
  background: string;
  ambience: 'rural' | 'laboratorio' | null;
  sprites: Sprite[];
  /** A cena só aparece depois que esta evidência for coletada. */
  unlockAfter?: string;
}

/** Ponto tocável no cenário. Coordenadas do centro, em % da área do cenário. */
export interface Hotspot {
  sceneId: string;
  x: number;
  y: number;
  label: string;
  icon: 'lupa' | 'toque' | 'fala' | 'documento';
  /** Aba inicial para fichas com várias páginas (prontuários do Caso 003). */
  tab?: string;
}

export type DidacticKind = 'pele' | 'celulas' | 'degranulacao' | 'bm86';

export type Interaction =
  | { kind: 'talk'; speaker: string; lines: string[]; archiveLabel: string }
  | { kind: 'lens'; image: string; imageAlt: string; marker: string; target: { x: number; y: number; r: number }; instruction: string }
  | { kind: 'inspect'; image: string; imageAlt: string; action: string; animation?: DidacticKind }
  | { kind: 'records'; animals: { id: string; name: string; image: string; fields: { label: string; value: string }[] }[] }
  | { kind: 'chart'; bars: { label: string; value: number; image: string }[]; unit: string; note: string };

export interface Evidence {
  id: string; // "E01"
  title: string;
  /** Texto revelado ao coletar (dos roteiros). */
  text: string;
  image: string;
  imageAlt: string;
  /** Evidências que precisam ser coletadas antes (condições dos roteiros). */
  requires: string[];
  interaction: Interaction;
  /** Onde a pista é encontrada: no cenário ou no painel de análise. */
  hotspots: Hotspot[];
  panel?: { label: string; icon: string };
}

export interface ChallengeCard {
  id: string;
  title: string;
  text: string;
  image: string;
}

/** Desafio final: reconstruir a sequência no quadro investigativo. */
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
  duration: string;
  cover: string;
  synopsis: string;
  intro: DialogueLine[];
  mission: string;
  scenes: Scene[];
  evidence: Evidence[];
  analysis: { lines: DialogueLine[]; animation: DidacticKind; caption: string };
  challenge: Challenge;
  conclusion: { summary: string; helena: string; limit: string };
  archive?: { title: string; entries: ArchiveEntry[]; helena: string };
  learning: string[];
  nextCaseId?: CaseId;
}

/** Progresso de um caso (salvo no LocalStorage). */
export interface CaseProgress {
  status: CaseStatus;
  introDone: boolean;
  startedAt?: number;
  endedAt?: number;
  evidence: string[];
  relationsScored: string[];
  errors: number;
  hints: number;
  boardOpened: boolean;
  analysisSeen: boolean;
  attempt: string[];
  flags: Record<string, string[]>;
}

export interface Session {
  version: 2;
  sessionId: string;
  player: string;
  createdAt: number;
  cases: Record<CaseId, CaseProgress>;
  lastSubmittedCases?: number;
}

export interface RankingEntry {
  session_id: string;
  player_name: string;
  cases_solved: number;
  score: number;
  total_time_ms: number;
  hints_used: number;
  completed_at: string;
}

export interface CaseResult {
  caseId: CaseId;
  score: number;
  timeMs: number;
  evidenceFound: number;
  evidenceTotal: number;
  hints: number;
  errors: number;
}

export interface AudioPrefs {
  muted: boolean;
  music: number;
  sfx: number;
}
