import { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Trophy, X, Zap } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getCase } from '../data/cases';
import { CHARACTERS } from '../data/characters';
import { BackButton, Button, Stamp } from '../components/ui';
import { CountUp } from '../components/CountUp';
import { SubmitStatus } from '../features/ranking/SubmitStatus';
import type { LedgerKind } from '../types/game';
import { caseScore, elapsedMs, formatMMSS, grade, ledgerBy, maxScore } from '../utils/rules';

const LINES: { kinds: LedgerKind[]; label: string }[] = [
  { kinds: ['pista'], label: 'Pistas registradas' },
  { kinds: ['laudo'], label: 'Laudos certos (com combo)' },
  { kinds: ['laudo-erro'], label: 'Laudos errados' },
  { kinds: ['quadro'], label: 'Quadro de evidências' },
  { kinds: ['quadro-erro'], label: 'Conferências erradas do quadro' },
  { kinds: ['veredito'], label: 'Veredito' },
  { kinds: ['veredito-erro'], label: 'Vereditos errados' },
  { kinds: ['dica'], label: 'Dicas' },
  { kinds: ['tempo'], label: 'Bônus de tempo' },
];

const GRADE_TEXT = { S: 'Investigação exemplar', A: 'Ótimo trabalho', B: 'Bom trabalho', C: 'Caso resolvido com tropeços', D: 'Caso resolvido, mas revise os laudos' } as const;

/** Relatório do caso: nota, extrato de pontos, revisão dos laudos e o que foi aprendido. */
export function Report() {
  const { caseId, session, go, sfx, track } = useGame();
  const c = getCase(caseId!);
  const p = session!.cases[c.id];
  const score = caseScore(p);
  const max = maxScore(c);
  const g = grade(score, max);
  const by = ledgerBy(p.ledger);
  const answered = p.hits + p.misses;
  const accuracy = answered ? Math.round((p.hits / answered) * 100) : 0;
  const missed = c.evidence.filter((e) => p.laudos[e.id] && (!p.laudos[e.id].correct || p.laudos[e.id].picks.length > 1));
  const firstTry = c.evidence.filter((e) => p.laudos[e.id]?.correct && p.laudos[e.id].picks.length === 1).length;
  const next = c.nextCaseId;

  useEffect(() => {
    track('trilha');
    sfx('vitoria');
  }, [sfx, track]);

  return (
    <div className="page-wide max-w-[880px]">
      <header className="flex items-center gap-2">
        <BackButton onClick={() => go('cases')} label="Voltar aos dossiês" />
        <div className="min-w-0 flex-1">
          <p className="typed text-brilho">Relatório do caso {c.number}</p>
          <h1 className="h-display text-2xl sm:text-3xl">{c.title}</h1>
        </div>
      </header>

      <section className="folha relative overflow-hidden p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-tinta/70">Pontuação do caso</p>
            <p className="h-display num text-5xl">
              <CountUp value={score} />
            </p>
            <p className="num text-sm text-tinta/70">
              de {max} possíveis · {GRADE_TEXT[g]}
            </p>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Stamp text={g} tone={g === 'S' || g === 'A' ? 'confirma' : g === 'D' ? 'carimbo' : 'ouro'} big />
            <span className="typed text-xs text-tinta/60">nota</span>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ['Tempo', formatMMSS(elapsedMs(p, Date.now()))],
            ['Precisão', `${accuracy}%`],
            ['Laudos de primeira', `${firstTry} de ${c.evidence.length}`],
            ['Maior combo', `${p.bestStreak} seguidos`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-[8px] bg-white/70 px-3 py-2">
              <dt className="text-xs text-tinta/60">{k}</dt>
              <dd className="num font-display text-lg font-bold">{v}</dd>
            </div>
          ))}
        </dl>
        <table className="mt-5 w-full text-sm">
          <caption className="h-section mb-1 text-left text-base">Extrato</caption>
          <tbody className="[&_td]:py-1.5 [&_tr]:border-b [&_tr]:border-tinta/10">
            {LINES.map((l) => {
              const v = l.kinds.reduce((s, k) => s + (by[k] ?? 0), 0);
              if (!v) return null;
              return (
                <tr key={l.label}>
                  <td>{l.label}</td>
                  <td className={`num text-right font-bold ${v > 0 ? 'text-confirma' : 'text-carimbo'}`}>{v > 0 ? `+${v}` : v}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="mesa flex flex-col gap-3 p-4">
          <h2 className="h-section">O que este caso ensinou</h2>
          <ul className="flex flex-col gap-2">
            {c.learning.map((l) => (
              <li key={l} className="flex gap-2 text-base leading-snug">
                <Check size={18} className="mt-0.5 shrink-0 text-brilho" aria-hidden="true" /> {l}
              </li>
            ))}
          </ul>
          <p className="rounded-[8px] bg-carimbo/20 p-3 text-sm leading-snug">
            <strong>Limite científico: </strong>
            {c.conclusion.limit}
          </p>
        </section>

        <section className="mesa flex flex-col gap-3 p-4">
          <h2 className="h-section">{missed.length ? 'Laudos para revisar' : 'Todos os laudos certos de primeira'}</h2>
          {missed.length === 0 ? (
            <p className="text-sm text-papel/80">Nenhum erro nos laudos deste caso.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {missed.map((e) => (
                <li key={e.id} className="rounded-[8px] bg-papel p-3 text-sm text-tinta">
                  <p className="flex items-start gap-1.5 font-bold">
                    <X size={16} className="mt-0.5 shrink-0 text-carimbo" aria-hidden="true" /> {e.laudo.prompt}
                  </p>
                  <p className="mt-1 text-confirma">Resposta: {e.laudo.options[e.laudo.answer]}</p>
                  <p className="mt-1 text-tinta/75">{e.laudo.explain}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="flex items-end gap-3">
        <img src={CHARACTERS.helena.image} alt="" className="h-32 w-auto shrink-0" />
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="folha mb-2 p-4 text-base leading-snug">
          {c.conclusion.helena}
        </motion.p>
      </section>

      <SubmitStatus />

      <div className="grid gap-2 sm:grid-cols-2">
        {next ? (
          <Button onClick={() => go(session!.cases[next].introDone ? 'investigation' : 'intro', next)} icon={<ArrowRight size={18} />}>
            Próximo caso
          </Button>
        ) : (
          <Button onClick={() => go(session!.blitz.done ? 'final' : 'blitz')} icon={<Zap size={18} />}>
            {session!.blitz.done ? 'Ver resultado final' : 'Rodada relâmpago'}
          </Button>
        )}
        <Button variant="linha" onClick={() => go('ranking')} icon={<Trophy size={18} />}>
          Ver ranking da turma
        </Button>
      </div>
    </div>
  );
}
