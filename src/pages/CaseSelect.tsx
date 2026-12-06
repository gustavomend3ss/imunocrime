import { useEffect } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, ChevronLeft, Clock, Lock, MapPin, Play } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CASES } from '../data/cases';
import { AudioSettings } from '../components/AudioSettings';
import { Difficulty } from '../components/ui';
import { caseScore, elapsedMs, formatMMSS, sessionTotals } from '../utils/rules';
import type { CaseStatus } from '../types/game';

const STATUS: Record<CaseStatus, { label: string; cls: string }> = {
  locked: { label: 'Bloqueado', cls: 'bg-graphite text-cream/70' },
  available: { label: 'Disponível', cls: 'bg-arcade text-night' },
  in_progress: { label: 'Em andamento', cls: 'bg-cyan text-night' },
  solved: { label: 'Solucionado', cls: 'bg-leaf text-cream' },
};

export function CaseSelect() {
  const { go, session, track, sfx } = useGame();
  useEffect(() => track('trilha'), [track]);
  if (!session) return null;
  const totals = sessionTotals(session, Date.now());

  return (
    <div className="page">
      <header className="flex items-center justify-between">
        <button type="button" className="icon-btn" onClick={() => go('menu')} aria-label="Voltar ao menu">
          <ChevronLeft size={24} />
        </button>
        <div className="text-center">
          <p className="kicker">Seleção de casos</p>
          <h1 className="title text-3xl">Dossiês</h1>
        </div>
        <AudioSettings />
      </header>
      <div className="flex flex-wrap justify-center gap-2 text-sm">
        <span className="chip">{session.player}</span>
        <span className="chip chip-gold">{totals.score} pts</span>
        <span className="chip">{totals.solved}/3 casos</span>
      </div>

      <div className="flex flex-col gap-4">
        {CASES.map((c, i) => {
          const p = session.cases[c.id];
          const st = STATUS[p.status];
          const locked = p.status === 'locked';
          return (
            <motion.button
              key={c.id}
              type="button"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.08 }}
              disabled={locked}
              onClick={() => {
                sfx('pasta');
                go(p.introDone ? 'investigation' : 'intro', c.id);
              }}
              className={`relative overflow-hidden rounded-3xl border-[3px] text-left transition active:scale-[.99] ${locked ? 'border-cream/15 bg-graphite/70' : p.status === 'available' || p.status === 'in_progress' ? 'border-cyan/70 shadow-glow' : 'border-leaf'}`}
              aria-label={`Caso ${c.number}: ${c.title}. ${st.label}.`}
            >
              <div className={`paper m-0 flex gap-3 rounded-none p-3 ${locked ? 'opacity-55 grayscale' : ''}`}>
                <div className="relative w-28 shrink-0 rotate-[-3deg] bg-white p-1.5 pb-4 shadow-card">
                  <img src={c.cover} alt="" className="aspect-square w-full bg-paper object-contain" />
                  <span className="stamp-text absolute -bottom-2 left-1 bg-white/90 text-[10px]">Confidencial</span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="title text-2xl text-stamp">Caso {c.number}</span>
                  <span className="title text-[22px] leading-tight text-forest">{c.title}</span>
                  <Difficulty level={i + 1} label={c.difficultyLabel} />
                  <span className="flex items-center gap-1 text-xs font-bold text-graphite/75">
                    <MapPin size={13} aria-hidden="true" /> {c.location} · {c.theme}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-bold text-graphite/75">
                    <Clock size={13} aria-hidden="true" /> {p.status === 'solved' ? `Tempo: ${formatMMSS(elapsedMs(p, Date.now()))} · ${caseScore(p)} pts` : `Duração estimada ${c.duration}`}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between bg-night/85 px-3 py-2">
                <span className={`tag ${st.cls}`}>
                  {locked ? <Lock size={14} aria-hidden="true" /> : p.status === 'solved' ? <CheckCircle2 size={14} aria-hidden="true" /> : null}
                  {st.label}
                </span>
                <span className={`flex items-center gap-1 font-title text-lg font-bold uppercase ${locked ? 'text-cream/50' : 'text-arcade'}`}>
                  {locked ? 'Solucione o caso anterior' : p.status === 'solved' ? 'Rever' : 'Investigar'}
                  {!locked && <Play size={18} fill="currentColor" aria-hidden="true" />}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
      {totals.solved === 3 && (
        <button type="button" className="btn btn-primary" onClick={() => go('final')}>
          Ver resultado final
        </button>
      )}
    </div>
  );
}
