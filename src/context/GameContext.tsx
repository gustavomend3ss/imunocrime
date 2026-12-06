import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CASE_IDS, getCase } from '../data/cases';
import { audio, type SfxName, type Track } from '../services/audio';
import { submitResult } from '../services/ranking';
import { store } from '../services/storage';
import type { AudioPrefs, BlitzProgress, CaseId, CaseProgress, Session } from '../types/game';
import { newSession, sessionTotals, solveCase, uuid } from '../utils/rules';

export type Screen = 'splash' | 'menu' | 'identify' | 'cases' | 'intro' | 'investigation' | 'report' | 'blitz' | 'final' | 'ranking' | 'howto' | 'credits';

type SubmitState = 'idle' | 'sending' | 'ok' | 'error';

interface Ctx {
  screen: Screen;
  caseId: CaseId | null;
  go: (s: Screen, caseId?: CaseId | null) => void;
  session: Session | null;
  startNewSession: (player: string) => void;
  updateCase: (id: CaseId, fn: (p: CaseProgress) => CaseProgress) => void;
  updateBlitz: (fn: (b: BlitzProgress) => BlitzProgress) => void;
  beginCase: (id: CaseId) => void;
  solve: (id: CaseId) => void;
  finishBlitz: () => void;
  submitState: SubmitState;
  submitError: string;
  retrySubmit: () => void;
  audioPrefs: AudioPrefs;
  setAudioPrefs: (p: AudioPrefs) => void;
  sfx: (n: SfxName) => void;
  track: (t: Track) => void;
}

const GameContext = createContext<Ctx | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [screen, setScreen] = useState<Screen>('splash');
  const [caseId, setCaseId] = useState<CaseId | null>(null);
  const [session, setSession] = useState<Session | null>(() => store.getSession());
  const [audioPrefs, setPrefs] = useState<AudioPrefs>(() => store.getAudio());
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [submitError, setSubmitError] = useState('');
  const sessionRef = useRef(session);
  sessionRef.current = session;

  useEffect(() => audio.setPrefs(audioPrefs), [audioPrefs]);

  useEffect(() => {
    const unlock = () => audio.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const persist = useCallback((s: Session | null) => {
    sessionRef.current = s;
    setSession(s);
    if (s) store.saveSession(s);
    else store.clearSession();
  }, []);

  const go = useCallback((s: Screen, id?: CaseId | null) => {
    if (id !== undefined) setCaseId(id);
    setScreen(s);
    window.scrollTo({ top: 0 });
  }, []);

  const startNewSession = useCallback(
    (player: string) => {
      persist(newSession(player, uuid(), Date.now(), CASE_IDS));
      setSubmitState('idle');
    },
    [persist],
  );

  const updateCase = useCallback(
    (id: CaseId, fn: (p: CaseProgress) => CaseProgress) => {
      const cur = sessionRef.current;
      if (!cur) return;
      persist({ ...cur, cases: { ...cur.cases, [id]: fn(cur.cases[id]) } });
    },
    [persist],
  );

  const updateBlitz = useCallback(
    (fn: (b: BlitzProgress) => BlitzProgress) => {
      const cur = sessionRef.current;
      if (!cur) return;
      persist({ ...cur, blitz: fn(cur.blitz) });
    },
    [persist],
  );

  /** O cronômetro começa quando o jogador sai do briefing. */
  const beginCase = useCallback(
    (id: CaseId) =>
      updateCase(id, (p) => ({ ...p, introDone: true, status: p.status === 'solved' ? p.status : 'in_progress', startedAt: p.startedAt ?? Date.now() })),
    [updateCase],
  );

  const send = useCallback(
    async (s: Session) => {
      const t = sessionTotals(s, Date.now());
      if (t.solved === 0) return;
      setSubmitState('sending');
      setSubmitError('');
      try {
        await submitResult({
          sessionId: s.sessionId,
          player: s.player,
          casesSolved: t.solved,
          score: t.score,
          totalTimeMs: t.timeMs,
          hints: t.hints,
          accuracy: t.accuracy,
          blitzDone: s.blitz.done,
        });
        setSubmitState('ok');
      } catch (e) {
        setSubmitState('error');
        setSubmitError(e instanceof Error ? e.message : 'falha de conexão');
      }
    },
    [],
  );

  const solve = useCallback(
    (id: CaseId) => {
      const cur = sessionRef.current;
      if (!cur) return;
      const next = solveCase(cur, getCase(id), Date.now());
      persist(next);
      void send(next);
    },
    [persist, send],
  );

  const finishBlitz = useCallback(() => {
    const cur = sessionRef.current;
    if (!cur || cur.blitz.done) return;
    const next = { ...cur, blitz: { ...cur.blitz, done: true } };
    persist(next);
    void send(next);
  }, [persist, send]);

  const retrySubmit = useCallback(() => {
    if (sessionRef.current) void send(sessionRef.current);
  }, [send]);

  const setAudioPrefs = useCallback((p: AudioPrefs) => {
    setPrefs(p);
    store.setAudio(p);
  }, []);

  const sfx = useCallback((n: SfxName) => audio.play(n), []);
  const track = useCallback((t: Track) => audio.playTrack(t), []);

  const value = useMemo(
    () => ({
      screen,
      caseId,
      go,
      session,
      startNewSession,
      updateCase,
      updateBlitz,
      beginCase,
      solve,
      finishBlitz,
      submitState,
      submitError,
      retrySubmit,
      audioPrefs,
      setAudioPrefs,
      sfx,
      track,
    }),
    [screen, caseId, go, session, startNewSession, updateCase, updateBlitz, beginCase, solve, finishBlitz, submitState, submitError, retrySubmit, audioPrefs, setAudioPrefs, sfx, track],
  );
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): Ctx {
  const c = useContext(GameContext);
  if (!c) throw new Error('useGame fora do GameProvider');
  return c;
}
