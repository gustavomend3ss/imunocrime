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
  const pct = parMs ? Math.min(100, (ms / parMs) * 100) : 0;
  return (
    <span
      className={`num relative inline-flex h-10 items-center gap-1.5 overflow-hidden rounded-[10px] px-2.5 font-display text-base font-bold ${late ? 'bg-carimbo/35 text-papel' : 'bg-breu/55 text-papel'}`}
      role="timer"
      aria-label={`Tempo do caso ${formatMMSS(ms)}${late ? ', acima do tempo de referência' : ''}`}
      title={parMs ? `Bônus de tempo integral até ${formatMMSS(parMs)}` : undefined}
    >
      <Timer size={16} aria-hidden="true" />
      {formatMMSS(ms)}
      {parMs != null && !endedAt && (
        // Barra do tempo de referência: enche até o limite do bônus integral; depois fica vermelha.
        <span className="absolute inset-x-1.5 bottom-[3px] h-[3px] rounded-full bg-papel/15" aria-hidden="true" data-par-bar>
          <span className={`block h-full rounded-full transition-[width] duration-1000 ease-linear ${late ? 'bg-carimbo' : 'bg-ouro'}`} style={{ width: `${late ? 100 : pct}%` }} />
        </span>
      )}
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
    const t = window.setTimeout(() => setDelta(null), 1350);
    return () => window.clearTimeout(t);
  }, [delta]);
  const mult = comboMult(streak);
  return (
    <span className="relative inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-ouro px-2.5 font-display text-breu" aria-label={`Pontuação do caso: ${score}. Combo ${mult}`}>
      <span className="num text-base font-extrabold">{score}</span>
      {streak > 0 && (
        <motion.span
          key={streak}
          initial={{ scale: 1.5 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', damping: 12, stiffness: 420 }}
          className="num rounded-[6px] bg-breu/85 px-1.5 text-xs font-bold leading-5 text-brilho"
        >
          ×{mult.toLocaleString('pt-BR')}
        </motion.span>
      )}
      <AnimatePresence>
        {delta && (
          <motion.span
            key={delta.k}
            initial={{ y: 0, opacity: 0 }}
            animate={{ y: [0, 20, 26], opacity: [0, 1, 0] }}
            transition={{ duration: 1.3, times: [0, 0.18, 1] }}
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
