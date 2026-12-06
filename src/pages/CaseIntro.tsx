import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, MapPin, Play, Target } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getCase } from '../data/cases';
import { DialogueBox } from '../features/dialogue/DialogueBox';
import { GameButton } from '../components/ui';

/** Introdução narrativa obrigatória; o cronômetro só começa em "Começar investigação". */
export function CaseIntro() {
  const { caseId, go, beginCase, track } = useGame();
  const c = getCase(caseId!);
  const [step, setStep] = useState<'dialogo' | 'missao'>('dialogo');
  useEffect(() => track(c.scenes[0].ambience ?? 'trilha'), [c, track]);

  return (
    <div className="page">
      <button type="button" className="icon-btn" onClick={() => go('cases')} aria-label="Voltar aos casos">
        <ChevronLeft size={24} />
      </button>
      <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative overflow-hidden rounded-3xl border-[3px] border-cyan/50">
        <img src={c.scenes[0].background} alt="" className="h-40 w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/30 to-transparent" />
        <div className="absolute bottom-3 left-3 right-3">
          <p className="kicker">Caso {c.number} · Chamado</p>
          <h1 className="title text-4xl text-cream drop-shadow">{c.title}</h1>
          <p className="flex items-center gap-1 text-sm font-bold text-cream/90">
            <MapPin size={14} aria-hidden="true" /> {c.location} · Paciente: {c.patient}
          </p>
        </div>
      </motion.div>
      <p className="paper p-3 text-sm font-semibold">{c.synopsis}</p>

      {step === 'dialogo' ? (
        <DialogueBox lines={c.intro} doneLabel="Ver missão" onDone={() => setStep('missao')} />
      ) : (
        <motion.div initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="panel flex flex-col gap-3 p-4">
          <p className="kicker flex items-center gap-2">
            <Target size={16} aria-hidden="true" /> Missão
          </p>
          <p className="text-lg font-bold leading-snug">{c.mission}</p>
          <ul className="text-sm font-semibold text-cream/85">
            <li>• Primeira coleta de cada evidência: +50 pontos.</li>
            <li>• Relação correta no quadro: +100 · caso solucionado: +500.</li>
            <li>• Dica: −50 · erro no quadro: −25.</li>
            <li>• O cronômetro começa agora e não há limite de tempo.</li>
          </ul>
          <GameButton block icon={<Play size={24} fill="currentColor" />} sound="transicao" className="min-h-[60px] text-2xl" onClick={() => {
            beginCase(c.id);
            go('investigation', c.id);
          }}>
            Começar investigação
          </GameButton>
        </motion.div>
      )}
    </div>
  );
}
