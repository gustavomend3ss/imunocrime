import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BarChart3, Home, Zap } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { A } from '../data/assets';
import { BLITZ } from '../data/blitz';
import { CASES } from '../data/cases';
import { CountUp } from '../components/CountUp';
import { Button, Stamp } from '../components/ui';
import { SubmitStatus } from '../features/ranking/SubmitStatus';
import { fetchRanking } from '../services/ranking';
import { blitzMax, caseScore, elapsedMs, formatMMSS, grade, maxScore, sessionTotals } from '../utils/rules';

const SUMMARY = [
  { title: 'Defesa natural', text: 'A pele é barreira física e a imunidade inata reconhece a agressão, gerando inflamação local, sem garantir a eliminação do parasito.' },
  { title: 'Hipersensibilidade', text: 'Num animal sensibilizado, IgE nos mastócitos e nova exposição aos antígenos liberam mediadores: poucas pulgas, sintomas intensos.' },
  { title: 'Imunidade induzida', text: 'Exposição anterior e vacinas (como a Bm86) estimulam respostas adaptativas; a vacina ajuda no controle, mas não é proteção absoluta.' },
];

/** Resultado da campanha: pontos, nota geral, posição no ranking e resumo do conteúdo. */
export function Final() {
  const { session, go, sfx, track, submitState } = useGame();
  const [position, setPosition] = useState<{ pos: number; of: number } | null>(null);

  useEffect(() => {
    track('trilha');
    sfx('vitoria');
  }, [sfx, track]);

  useEffect(() => {
    if (!session || submitState === 'sending') return;
    let alive = true;
    fetchRanking()
      .then((rows) => {
        const me = rows.find((r) => r.session_id === session.sessionId);
        if (alive && me) setPosition({ pos: me.position, of: rows.length });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [session, submitState]);

  if (!session) return null;
  const t = sessionTotals(session, Date.now());
  const max = CASES.reduce((s, c) => s + maxScore(c), 0) + blitzMax(BLITZ.length);
  const g = grade(t.score, max);

  return (
    <div className="page">
      <section className="folha relative overflow-hidden p-5">
        <p className="typed text-carimbo">Campanha concluída</p>
        <h1 className="h-display mt-1 text-3xl">{session.player}</h1>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="h-display num text-5xl">
              <CountUp value={t.score} />
            </p>
            <p className="num text-sm text-tinta/70">pontos de {max} possíveis</p>
          </div>
          <Stamp text={g} tone={g === 'S' || g === 'A' ? 'confirma' : g === 'D' ? 'carimbo' : 'ouro'} big />
        </div>
        {position && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 flex items-center gap-2 font-display text-lg font-bold">
            <img src={position.pos === 1 ? A.objects.medalhaOuro : position.pos === 2 ? A.objects.medalhaPrata : position.pos === 3 ? A.objects.medalhaBronze : A.objects.trofeu} alt="" className="h-9 w-auto" />
            {position.pos}º lugar de {position.of} no ranking da turma
          </motion.p>
        )}
      </section>

      <dl className="grid grid-cols-3 gap-2 text-center">
        {[
          ['Tempo total', formatMMSS(t.timeMs)],
          ['Precisão', `${t.accuracy}%`],
          ['Dicas', String(t.hints)],
        ].map(([k, v]) => (
          <div key={k} className="mesa px-2 py-2.5">
            <dt className="text-xs text-papel/60">{k}</dt>
            <dd className="num font-display text-xl font-bold">{v}</dd>
          </div>
        ))}
      </dl>

      <ul className="grid grid-cols-3 gap-2">
        {CASES.map((c) => {
          const p = session.cases[c.id];
          const sc = caseScore(p);
          return (
            <li key={c.id} className="folha-kraft flex flex-col items-center gap-0.5 p-2 text-center">
              <img src={c.cover} alt="" className="h-14 w-auto max-w-full object-contain" />
              <span className="typed text-xs">Caso {c.number}</span>
              <span className="flex items-center gap-1.5">
                <span className="num text-base font-bold">{sc}</span>
                {p.status === 'solved' && (
                  <span className="stamp rotate-[-6deg] border-carimbo px-1 py-0 text-sm leading-tight text-carimbo" aria-label={`nota ${grade(sc, maxScore(c))}`}>
                    {grade(sc, maxScore(c))}
                  </span>
                )}
              </span>
              <span className="num text-xs text-tinta/70">{formatMMSS(elapsedMs(p, Date.now()))}</span>
            </li>
          );
        })}
      </ul>
      {!session.blitz.done && (
        <Button block variant="lamina" icon={<Zap size={18} />} onClick={() => go('blitz')}>
          Fazer a rodada relâmpago (até {blitzMax(BLITZ.length)} pontos)
        </Button>
      )}

      <section className="mesa flex flex-col gap-3 p-4">
        <h2 className="h-section">O que você investigou</h2>
        {SUMMARY.map((s) => (
          <div key={s.title}>
            <strong className="font-display font-bold text-brilho">{s.title}</strong>
            <p className="text-sm leading-snug text-papel/85">{s.text}</p>
          </div>
        ))}
      </section>
      <SubmitStatus />
      <Button block icon={<BarChart3 size={20} />} onClick={() => go('ranking')}>
        Ver ranking da turma
      </Button>
      <Button variant="linha" block icon={<Home size={18} />} onClick={() => go('menu')}>
        Menu principal
      </Button>
    </div>
  );
}
