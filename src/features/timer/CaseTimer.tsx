import { useNow } from '../../hooks/useNow';
import { A } from '../../data/assets';
import { elapsedMs, formatMMSS } from '../../utils/rules';

/** Cronômetro progressivo MM:SS calculado por timestamps (não depende de setInterval). */
export function CaseTimer({ startedAt, endedAt }: { startedAt?: number; endedAt?: number }) {
  const now = useNow(!!startedAt && !endedAt);
  const ms = elapsedMs({ startedAt, endedAt }, now);
  return (
    <span className="chip" role="timer" aria-label={`Tempo do caso ${formatMMSS(ms)}`}>
      <img src={A.objects.cronometro} alt="" className="h-6 w-auto" />
      <span className="tabular-nums">{formatMMSS(ms)}</span>
    </span>
  );
}
