import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, KeyRound, RefreshCw } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { A } from '../data/assets';
import { fetchRanking, isShared, resetRanking } from '../services/ranking';
import type { RankingEntry } from '../types/game';
import { GameButton, Modal } from '../components/ui';
import { formatMMSS } from '../utils/rules';

const MEDALS = [A.objects.medalhaOuro, A.objects.medalhaPrata, A.objects.medalhaBronze];

export function Ranking() {
  const { go, session, track } = useGame();
  const [rows, setRows] = useState<(RankingEntry & { position: number })[] | null>(null);
  const [error, setError] = useState('');
  const [admin, setAdmin] = useState(false);
  const [pin, setPin] = useState('');
  const [adminMsg, setAdminMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => track('trilha'), [track]);

  const load = useCallback(async () => {
    setError('');
    try {
      setRows(await fetchRanking());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar');
      setRows([]);
    }
  }, []);

  useEffect(() => {
    void load();
    const id = window.setInterval(load, 15000); // atualiza sozinho durante a apresentação
    return () => window.clearInterval(id);
  }, [load]);

  const doReset = async () => {
    setBusy(true);
    setAdminMsg('');
    try {
      const n = await resetRanking(pin.trim());
      setAdminMsg(`Ranking reiniciado (${n} registro${n === 1 ? '' : 's'} removido${n === 1 ? '' : 's'}).`);
      setPin('');
      void load();
    } catch (e) {
      setAdminMsg(e instanceof Error ? e.message : 'Falha ao reiniciar');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <header className="flex items-center justify-between">
        <button type="button" className="icon-btn" onClick={() => go('menu')} aria-label="Voltar ao menu">
          <ChevronLeft size={24} />
        </button>
        <div className="flex items-center gap-2">
          <img src={A.objects.trofeu} alt="" className="h-10 w-auto" />
          <h1 className="title text-4xl">Ranking</h1>
        </div>
        <button type="button" className="icon-btn" onClick={() => void load()} aria-label="Atualizar ranking">
          <RefreshCw size={20} />
        </button>
      </header>
      {!isShared && (
        <p className="rounded-xl border-2 border-lavender bg-lavender/15 p-2 text-center text-sm font-bold">
          MODO LOCAL DE DESENVOLVIMENTO — este ranking não é compartilhado entre aparelhos.
        </p>
      )}
      <p className="text-center text-xs font-bold uppercase tracking-wide text-cream/70">Ordem: casos solucionados → menor tempo total → maior pontuação → menos dicas</p>

      {rows === null ? (
        <p className="text-center font-bold">Carregando...</p>
      ) : rows.length === 0 ? (
        <p className="panel p-4 text-center font-semibold">{error || 'Nenhum resultado ainda. Seja o primeiro a solucionar um caso!'}</p>
      ) : (
        <ol className="flex flex-col gap-2" aria-label="Classificação">
          {rows.map((r, i) => {
            const me = session?.sessionId === r.session_id;
            const top = r.position <= 3;
            return (
              <motion.li
                key={r.session_id}
                initial={{ x: -16, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: Math.min(i, 10) * 0.04 }}
                className={`flex items-center gap-3 rounded-2xl border-2 p-2.5 ${top ? 'border-arcade bg-arcade/10 shadow-glow-orange' : 'border-cyan/25 bg-graphite/70'} ${me ? 'ring-2 ring-cyan' : ''}`}
              >
                <span className="grid w-12 shrink-0 place-items-center">
                  {top ? <img src={MEDALS[r.position - 1]} alt={`${r.position}º lugar`} className="h-12 w-auto" /> : <span className="title text-2xl">{r.position}º</span>}
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block truncate font-title text-xl uppercase">{r.player_name}{me && <span className="ml-1 text-sm text-cyan">(você)</span>}</strong>
                  <span className="text-xs font-bold text-cream/75">
                    {r.cases_solved}/3 casos · {r.score} pts · {r.hints_used} dica{r.hints_used === 1 ? '' : 's'}
                  </span>
                </span>
                <span className="title text-2xl tabular-nums">{formatMMSS(r.total_time_ms)}</span>
              </motion.li>
            );
          })}
        </ol>
      )}

      <button type="button" className="mt-auto flex min-h-[44px] items-center justify-center gap-2 text-sm font-bold text-cream/60 underline" onClick={() => setAdmin(true)}>
        <KeyRound size={16} aria-hidden="true" /> Área do organizador
      </button>
      <Modal open={admin} onClose={() => setAdmin(false)} title="Reiniciar ranking" kicker="Organizador">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold">Apaga todos os resultados do ranking {isShared ? 'compartilhado' : 'local'}. Use antes de começar a competição.</p>
          {isShared && (
            <label className="flex flex-col gap-1 font-bold">
              PIN do organizador
              <input value={pin} onChange={(e) => setPin(e.target.value)} type="password" autoComplete="off" className="min-h-[52px] rounded-xl border-2 border-cyan/50 bg-night px-3 text-lg text-cream" />
            </label>
          )}
          {adminMsg && <p role="status" className="text-sm font-bold text-arcade">{adminMsg}</p>}
          <GameButton variant="danger" onClick={doReset} disabled={busy || (isShared && pin.trim().length < 4)}>
            {busy ? 'Verificando...' : 'Reiniciar ranking'}
          </GameButton>
        </div>
      </Modal>
    </div>
  );
}
