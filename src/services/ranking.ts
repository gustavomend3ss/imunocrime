// Ranking compartilhado (Supabase). Usa a API REST diretamente (sem SDK) para manter o jogo leve.
// Sem variáveis de ambiente configuradas, cai no modo local (somente este aparelho).
import type { RankingEntry } from '../types/game';
import { rankPositions, sanitizeName } from '../utils/rules';
import { store } from './storage';

const URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '');
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isShared = Boolean(URL && KEY);

const headers = () => ({ apikey: KEY as string, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' });

export interface SubmitPayload {
  sessionId: string;
  player: string;
  casesSolved: number;
  score: number;
  totalTimeMs: number;
  hints: number;
  accuracy: number;
  blitzDone: boolean;
}

/** Traduz falhas de rede para uma mensagem compreensível. */
async function safeFetch(input: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch {
    throw new Error('sem conexão com o servidor do ranking');
  }
}

async function rpc(fn: string, body: unknown): Promise<unknown> {
  const res = await safeFetch(`${URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: headers(), body: JSON.stringify(body) });
  if (!res.ok) {
    let msg = `Erro ${res.status}`;
    try {
      const j = (await res.json()) as { message?: string };
      if (j.message) msg = j.message;
    } catch {
      /* resposta sem JSON */
    }
    throw new Error(msg);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export async function submitResult(p: SubmitPayload): Promise<void> {
  const name = sanitizeName(p.player);
  if (!isShared) {
    const list = store.getLocalRanking().filter((e) => e.session_id !== p.sessionId);
    list.push({
      session_id: p.sessionId,
      player_name: name,
      cases_solved: p.casesSolved,
      score: p.score,
      total_time_ms: p.totalTimeMs,
      hints_used: p.hints,
      accuracy: p.accuracy,
      blitz_done: p.blitzDone,
      completed_at: new Date().toISOString(),
    });
    store.setLocalRanking(list);
    return;
  }
  await rpc('submit_result', {
    p_session_id: p.sessionId,
    p_player_name: name,
    p_cases_solved: p.casesSolved,
    p_score: Math.round(p.score),
    p_total_time_ms: Math.round(p.totalTimeMs),
    p_hints_used: p.hints,
    p_accuracy: Math.round(p.accuracy),
    p_blitz_done: p.blitzDone,
  });
}

export async function fetchRanking(): Promise<(RankingEntry & { position: number })[]> {
  if (!isShared) return rankPositions(store.getLocalRanking());
  const q = 'select=session_id,player_name,cases_solved,score,total_time_ms,hints_used,accuracy,blitz_done,completed_at&order=score.desc,total_time_ms.asc&limit=300';
  const res = await safeFetch(`${URL}/rest/v1/ranking?${q}`, { headers: headers() });
  if (!res.ok) throw new Error(`Não foi possível carregar o ranking (erro ${res.status}).`);
  return rankPositions((await res.json()) as RankingEntry[]);
}

/** Reinício protegido por PIN (validado no servidor). */
export async function resetRanking(pin: string): Promise<number> {
  if (!isShared) {
    store.setLocalRanking([]);
    return 0;
  }
  return (await rpc('admin_reset_ranking', { p_pin: pin })) as number;
}
