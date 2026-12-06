import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Timer } from 'lucide-react';
import { useNow } from '../../hooks/useNow';
import { comboMult, elapsedMs, formatMMSS } from '../../utils/rules';

/** Cronômetro MM:SS calculado por timestamps (sobrevive a recarregar a página). */
export function CaseTimer({ startedAt, endedAt, parMs }: { startedAt?: number; endedAt?: number; parMs?: number }) {
  const now = useNow(!!startedAt && !endedAt);
  const ms = elapsedMs({ startedAt, endedAt }, now);
  const late = parMs != null && ms > parMs;
  return (
    <span
      className={`num inline-flex h-10 items-center gap-1.5 rounded-[10px] px-2.5 font-display text-base font-bold ${late ? 'bg-carimbo/25 text-papel' : 'bg-breu/55 text-papel'}`}
      role="timer"
      aria-label={`Tempo do caso ${formatMMSS(ms)}${late ? ', acima do tempo de referência' : ''}`}
      title={parMs ? `Bônus de tempo integral até ${formatMMSS(parMs)}` : undefined}
    >
      <Timer size={16} aria-hidden="true" />
      {formatMMSS(ms)}
    </span>
  );
}

/** Pontos do caso com o multiplicador do combo e a variação mais recente flutuando. */
export function ScoreTag({ score, streak }: { score: number; streak: number }) {
  const prev = useRef(score);
  const [delta, setDelta] = useState<{ v: number; k: number } | null>(null);
  useEffect(() => {
    const d = score - prev.current;
    prev.current = score;
    if (d !== 0) setDelta({ v: d, k: Date.now() });
  }, [score]);
  useEffect(() => {
    if (!delta) return;
    const t = window.setTimeout(() => setDelta(null), 1400);
    return () => window.clearTimeout(t);
  }, [delta]);
  const mult = comboMult(streak);
  return (
    <span className="relative inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-ouro px-2.5 font-display text-breu" aria-label={`Pontuação do caso: ${score}. Combo ${mult}`}>
      <span className="num text-base font-extrabold">{score}</span>
      {streak > 0 && <span className="num rounded-[6px] bg-breu/85 px-1.5 text-xs font-bold leading-5 text-brilho">×{mult.toLocaleString('pt-BR')}</span>}
      <AnimatePresence>
        {delta && (
          <motion.span
            key={delta.k}
            initial={{ y: 0, opacity: 1 }}
            animate={{ y: 26, opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`num pointer-events-none absolute right-1 top-full rounded-[6px] px-1.5 text-sm font-extrabold ${delta.v > 0 ? 'bg-confirma text-papel' : 'bg-carimbo text-papel'}`}
            aria-hidden="true"
          >
            {delta.v > 0 ? `+${delta.v}` : delta.v}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
