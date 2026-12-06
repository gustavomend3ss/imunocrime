import { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Clock, Flag, Lightbulb, ScanSearch, Trophy } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { A } from '../data/assets';
import { getCase } from '../data/cases';
import { CHARACTERS } from '../data/characters';
import { CountUp } from '../components/CountUp';
import { GameButton } from '../components/ui';
import { SubmitStatus } from '../features/ranking/SubmitStatus';
import { caseScore, elapsedMs, formatMMSS, maxScore } from '../utils/rules';

export function CaseSolved() {
  const { caseId, session, go, sfx, track } = useGame();
  const c = getCase(caseId!);
  const p = session!.cases[c.id];
  const score = caseScore(p);

  useEffect(() => {
    track('trilha');
    const t1 = window.setTimeout(() => sfx('carimbo'), 350);
    const t2 = window.setTimeout(() => sfx('fase'), 800);
    const t3 = window.setTimeout(() => sfx('pontos'), 1500);
    return () => [t1, t2, t3].forEach(window.clearTimeout);
  }, [sfx, track]);

  const stats = [
    { icon: Trophy, label: 'Pontuação', value: <><CountUp value={score} /> / {maxScore(c)}</> },
    { icon: Clock, label: 'Tempo', value: formatMMSS(elapsedMs(p, Date.now())) },
    { icon: ScanSearch, label: 'Evidências', value: `${p.evidence.length}/${c.evidence.length}` },
    { icon: Lightbulb, label: 'Dicas', value: p.hints },
  ];

  return (
    <div className="page">
      <div className="relative mt-2 flex flex-col items-center">
        <motion.img
          src={A.objects.casoSolucionado}
          alt=""
          className="h-28 w-auto"
          initial={{ scale: 2.4, rotate: -25, opacity: 0 }}
          animate={{ scale: 1, rotate: -6, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 13, delay: 0.25 }}
        />
        <motion.p initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.35 }} className="mt-2 rotate-[-4deg] rounded-lg border-4 border-arcade px-3 py-1 title text-4xl text-arcade">
          Caso solucionado
        </motion.p>
        <p className="kicker mt-3">Caso {c.number} · {c.title}</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {stats.map(({ icon: I, label, value }) => (
          <div key={label} className="panel flex flex-col items-center p-3">
            <I size={20} className="text-arcade" aria-hidden="true" />
            <span className="title text-3xl">{value}</span>
            <span className="text-xs font-bold uppercase text-cream/70">{label}</span>
          </div>
        ))}
      </div>

      <section className="paper flex flex-col gap-2 p-4">
        <p className="kicker text-stamp">Explicação científica</p>
        <p className="font-semibold leading-snug">{c.conclusion.summary}</p>
        <ul className="mt-1 list-disc pl-5 text-sm font-semibold">
          {c.learning.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <p className="mt-1 rounded-lg bg-stamp/10 p-2 text-xs font-bold text-stamp">Limite científico: {c.conclusion.limit}</p>
      </section>

      <section className="flex items-end gap-2">
        <img src={CHARACTERS.helena.image} alt="" className="h-32 w-auto" />
        <p className="panel mb-1 flex-1 p-3 text-sm font-semibold">
          <strong className="font-title text-base uppercase text-arcade">Dra. Helena</strong>
          <br />“{c.conclusion.helena}”
        </p>
      </section>

      <SubmitStatus />

      {c.nextCaseId ? (
        <GameButton
          block
          icon={<ArrowRight size={22} />}
          sound="desbloqueio"
          className="min-h-[60px] text-2xl"
          onClick={() => go('intro', c.nextCaseId!)}
        >
          Próximo caso: {getCase(c.nextCaseId).number}
        </GameButton>
      ) : (
        <GameButton block icon={<Flag size={22} />} sound="vitoria" className="min-h-[60px] text-2xl" onClick={() => go('final')}>
          Resultado final
        </GameButton>
      )}
      <GameButton variant="ghost" block onClick={() => go('cases')}>
        Voltar aos dossiês
      </GameButton>
    </div>
  );
}
