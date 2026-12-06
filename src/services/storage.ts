// Persistência individual no LocalStorage. Tolera navegação privativa e dados corrompidos.
// Importante: o LocalStorage NÃO é fonte confiável para resultados competitivos — o ranking
// compartilhado valida os dados novamente no servidor (supabase/migrations).
import type { AudioPrefs, RankingEntry, Session } from '../types/game';

export interface KV {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

export const KEYS = {
  session: 'imunocrime:v3:session',
  audio: 'imunocrime:v3:audio',
  localRanking: 'imunocrime:v3:ranking-local',
} as const;

export const DEFAULT_AUDIO: AudioPrefs = { muted: false, music: 0.35, sfx: 0.7 };

export function memoryKV(): KV {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
}

function browserKV(): KV {
  try {
    const ls = window.localStorage;
    ls.setItem('__ic__', '1');
    ls.removeItem('__ic__');
    return ls;
  } catch {
    return memoryKV();
  }
}

export function createStore(kv: KV) {
  const read = <T,>(k: string, fb: T): T => {
    try {
      const raw = kv.getItem(k);
      return raw == null ? fb : (JSON.parse(raw) as T);
    } catch {
      return fb;
    }
  };
  const write = (k: string, v: unknown) => {
    try {
      kv.setItem(k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  };
  return {
    getSession(): Session | null {
      const s = read<Session | null>(KEYS.session, null);
      return s && s.version === 3 && typeof s.sessionId === 'string' && s.cases && s.blitz ? s : null;
    },
    saveSession: (s: Session) => write(KEYS.session, s),
    clearSession: () => {
      try {
        kv.removeItem(KEYS.session);
      } catch {
        /* ignora */
      }
    },
    getAudio: (): AudioPrefs => ({ ...DEFAULT_AUDIO, ...read<Partial<AudioPrefs>>(KEYS.audio, {}) }),
    setAudio: (p: AudioPrefs) => write(KEYS.audio, p),
    getLocalRanking: (): RankingEntry[] => {
      const r = read<RankingEntry[]>(KEYS.localRanking, []);
      return Array.isArray(r) ? r : [];
    },
    setLocalRanking: (r: RankingEntry[]) => write(KEYS.localRanking, r),
  };
}

export type Store = ReturnType<typeof createStore>;
export const store = createStore(typeof window === 'undefined' ? memoryKV() : browserKV());
