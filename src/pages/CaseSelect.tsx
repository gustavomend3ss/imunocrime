import { useEffect } from 'react';
import { motion } from 'motion/react';
import { Lock, MapPin, Zap } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CASES } from '../data/cases';
import { BLITZ } from '../data/blitz';
import { AudioSettings } from '../components/AudioSettings';
import { BackButton, Button, Difficulty } from '../components/ui';
import { BLITZ_SECONDS, blitzMax, caseScore, elapsedMs, formatMMSS, grade, maxScore, sessionTotals } from '../utils/rules';

export function CaseSelect() {
  const { go, session, track, sfx } = useGame();
  useEffect(() => track('trilha'), [track]);
  if (!session) return null;
  const totals = sessionTotals(session, Date.now());
  const allSolved = totals.solved === 3;
  const blitzOpen = allSolved;

  return (
    <div className="page">
      <header className="flex items-center gap-2">
        <BackButton onClick={() => go('menu')} label="Voltar ao menu" />
        <div className="min-w-0 flex-1">
          <p className="typed truncate text-brilho">{session.player}</p>
          <h1 className="h-display text-2xl">Dossiês</h1>
        </div>
        <AudioSettings />
      </header>

      <dl className="grid grid-cols-3 gap-2 text-center">
        {[
          ['Pontos', totals.score],
          ['Casos', `${totals.solved} de 3`],
          ['Precisão', totals.hits + totals.misses ? `${totals.accuracy}%` : '—'],
        ].map(([k, v]) => (
          <div key={k} className="mesa px-2 py-2.5">
            <dt className="text-xs text-papel/60">{k}</dt>
            <dd className="num font-display text-xl font-bold">{v}</dd>
          </div>
        ))}
      </dl>

      <ol className="flex flex-col gap-4">
        {CASES.map((c, i) => {
          const p = session.cases[c.id];
          const locked = p.status === 'locked';
          const solved = p.status === 'solved';
          const sc = caseScore(p);
          const g = solved ? grade(sc, maxScore(c)) : null;
          return (
            <motion.li key={c.id} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.06 }}>
              <button
                type="button"
                disabled={locked}
                onClick={() => {
                  sfx('pasta');
                  go(solved ? 'report' : p.introDone ? 'investigation' : 'intro', c.id);
                }}
                className="group relative block w-full pt-4 text-left disabled:cursor-not-allowed"
                aria-label={`Caso ${c.number}: ${c.title}. ${locked ? 'Bloqueado' : solved ? `Resolvido, nota ${g}` : p.introDone ? 'Em andamento' : 'Disponível'}.`}
              >
                {/* aba da pasta */}
                <span className={`absolute left-4 top-0 h-6 w-28 rounded-t-[8px] ${locked ? 'bg-musgo' : 'bg-kraft'}`} aria-hidden="true" />
                <span className={`typed absolute left-6 top-1 text-xs ${locked ? 'text-papel/60' : 'text-tinta'}`}>Caso {c.number}</span>
                <div className={`relative flex gap-3 rounded-[8px] rounded-tl-none p-3 shadow-folha transition group-active:translate-y-[1px] ${locked ? 'bg-musgo text-papel/70' : 'bg-kraft text-tinta'}`}>
                  <div className={`w-24 shrink-0 rotate-[-3deg] bg-white p-1 pb-3 shadow-folha ${locked ? 'opacity-60 grayscale' : ''}`}>
                    <img src={c.cover} alt="" className="aspect-square w-full bg-[#efe8da] object-contain" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="h-display text-[22px] leading-tight">{c.title}</span>
                    <Difficulty level={i + 1} label={c.difficultyLabel} />
                    <span className="flex items-center gap-1 text-sm opacity-80">
                      <MapPin size={14} aria-hidden="true" /> {c.location}
                    </span>
                    <span className="mt-auto text-sm font-bold">
                      {locked ? (
                        <span className="inline-flex items-center gap-1">
                          <Lock size={14} aria-hidden="true" /> Resolva o caso anterior
                        </span>
                      ) : solved ? (
                        <span className="num">
                          {sc} pontos · {formatMMSS(elapsedMs(p, Date.now()))}
                        </span>
                      ) : p.introDone ? (
                        <span className="num">Em andamento · {sc} pontos</span>
                      ) : (
                        `Tempo de referência: ${formatMMSS(c.parMs)}`
                      )}
                    </span>
                  </div>
                  {g && (
                    <span className="stamp absolute bottom-3 right-3 border-carimbo text-3xl text-carimbo" style={{ transform: 'rotate(-10deg)' }} aria-hidden="true">
                      {g}
                    </span>
                  )}
                </div>
              </button>
            </motion.li>
          );
        })}
      </ol>

      <section className={`rounded-[10px] p-4 ${blitzOpen ? 'bg-lamina text-papel' : 'bg-breu/50 text-papel/60'}`}>
        <div className="flex items-center gap-2">
          <Zap size={20} aria-hidden="true" />
          <h2 className="h-section">Rodada relâmpago</h2>
        </div>
        <p className="mt-1 text-sm leading-snug">
          {BLITZ.length} afirmações, {BLITZ_SECONDS} segundos, verdadeiro ou falso. Vale até {blitzMax(BLITZ.length)} pontos extras.
          {!blitzOpen && ' Libera depois dos três casos.'}
        </p>
        {blitzOpen && (
          <Button block variant="papel" className="mt-3" onClick={() => go(session.blitz.done ? 'final' : 'blitz')} icon={session.blitz.done ? undefined : <Zap size={18} />}>
            {session.blitz.done ? `Feita: ${session.blitz.score} pontos. Ver resultado final` : 'Entrar na rodada'}
          </Button>
        )}
      </section>
    </div>
  );
}
