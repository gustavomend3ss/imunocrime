import { useEffect } from 'react';
import { motion } from 'motion/react';
import { BarChart3, Home } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { A } from '../data/assets';
import { CASES } from '../data/cases';
import { CountUp } from '../components/CountUp';
import { GameButton } from '../components/ui';
import { SubmitStatus } from '../features/ranking/SubmitStatus';
import { caseScore, elapsedMs, formatMMSS, sessionTotals } from '../utils/rules';

const SUMMARY = [
  { title: 'Defesa natural', text: 'A pele é barreira física e a imunidade inata reconhece a agressão, gerando inflamação local — sem garantir a eliminação do parasito.' },
  { title: 'Hipersensibilidade', text: 'Em um animal sensibilizado, IgE nos mastócitos e nova exposição aos antígenos liberam mediadores: poucas pulgas, sintomas intensos.' },
  { title: 'Imunidade induzida', text: 'Exposição anterior e vacinas (como Bm86) estimulam respostas adaptativas; a vacina pode ajudar no controle, mas não é proteção absoluta.' },
];

export function Final() {
  const { session, go, sfx, track } = useGame();
  useEffect(() => {
    track('trilha');
    sfx('vitoria');
  }, [sfx, track]);
  if (!session) return null;
  const t = sessionTotals(session, Date.now());

  return (
    <div className="page items-stretch">
      <div className="flex flex-col items-center text-center">
        <motion.img src={A.objects.trofeu} alt="Troféu" className="h-36 w-auto drop-shadow-[0_0_30px_rgba(255,173,32,.6)]" initial={{ y: -40, scale: 0.5, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 12 }} />
        <p className="kicker mt-2">Campanha concluída</p>
        <h1 className="title text-4xl">{session.player}</h1>
        <p className="font-semibold text-cream/85">Investigador(a) imunológico(a) · 3 casos solucionados</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="panel flex flex-col items-center p-3">
          <span className="title text-4xl text-arcade"><CountUp value={t.score} /></span>
          <span className="text-xs font-bold uppercase text-cream/70">pontos de 3.600</span>
        </div>
        <div className="panel flex flex-col items-center p-3">
          <span className="title text-4xl">{formatMMSS(t.timeMs)}</span>
          <span className="text-xs font-bold uppercase text-cream/70">tempo total</span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {CASES.map((c) => {
          const p = session.cases[c.id];
          return (
            <div key={c.id} className="paper flex flex-col items-center p-2 text-center">
              <img src={c.cover} alt="" className="h-12 w-auto" />
              <span className="title text-lg text-forest">Caso {c.number}</span>
              <span className="text-xs font-bold">{caseScore(p)} pts · {formatMMSS(elapsedMs(p, Date.now()))}</span>
            </div>
          );
        })}
      </div>
      <section className="panel flex flex-col gap-2 p-4">
        <p className="kicker">Conhecimento adquirido</p>
        {SUMMARY.map((s) => (
          <div key={s.title}>
            <strong className="font-title text-lg uppercase text-cyan">{s.title}</strong>
            <p className="text-sm font-semibold">{s.text}</p>
          </div>
        ))}
      </section>
      <SubmitStatus />
      <GameButton block icon={<BarChart3 size={22} />} className="min-h-[60px] text-2xl" onClick={() => go('ranking')}>
        Visualizar ranking
      </GameButton>
      <GameButton variant="ghost" block icon={<Home size={20} />} onClick={() => go('menu')}>
        Menu principal
      </GameButton>
    </div>
  );
}
