import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { CHARACTERS } from '../../data/characters';
import { audio } from '../../services/audio';
import type { DialogueLine } from '../../types/game';

interface Props {
  lines: DialogueLine[];
  onDone: () => void;
  doneLabel?: string;
}

const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Caixa de diálogo reutilizável: retrato, nome, texto com digitação, progresso e botão continuar.
 * Tocar na caixa exibe o texto completo imediatamente.
 */
export function DialogueBox({ lines, onDone, doneLabel = 'Continuar' }: Props) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(0);
  const line = lines[Math.min(i, lines.length - 1)];
  const char = CHARACTERS[line.speaker] ?? CHARACTERS.helena;
  const full = shown >= line.text.length;
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setShown(reduce ? line.text.length : 0);
  }, [i, line.text]);

  useEffect(() => {
    if (full) return;
    timer.current = window.setTimeout(() => setShown((s) => Math.min(line.text.length, s + 2)), 18);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [shown, full, line.text.length]);

  const advance = () => {
    if (!full) return setShown(line.text.length);
    audio.play('papel');
    if (i < lines.length - 1) setI(i + 1);
    else onDone();
  };

  return (
    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="relative">
      <div className="flex items-end gap-2">
        <motion.img
          key={char.id}
          src={char.image}
          alt=""
          initial={{ x: -12, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="h-40 w-auto shrink-0 drop-shadow-[0_6px_10px_rgba(0,0,0,.5)]"
        />
        <button
          type="button"
          onClick={advance}
          className="paper relative mb-2 min-h-[150px] flex-1 p-4 text-left"
          aria-label={full ? 'Avançar diálogo' : 'Mostrar texto completo'}
        >
          <span className="absolute -top-3 left-3 rounded-lg bg-forest px-2.5 py-0.5 font-title text-base font-bold uppercase tracking-wide text-arcade shadow">
            {char.name}
            <span className="ml-1.5 text-xs font-semibold normal-case text-cream/80">{char.role}</span>
          </span>
          <p className="mt-2 text-[15.5px] font-semibold leading-snug text-graphite" aria-live="polite">
            {line.text.slice(0, shown)}
            {!full && <span className="opacity-0">{line.text.slice(shown)}</span>}
          </p>
        </button>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3">
        <div className="flex gap-1.5" aria-label={`Fala ${i + 1} de ${lines.length}`}>
          {lines.map((_, k) => (
            <span key={k} className={`h-2 rounded-full transition-all ${k === i ? 'w-6 bg-arcade' : k < i ? 'w-2 bg-cyan' : 'w-2 bg-cream/25'}`} />
          ))}
        </div>
        <button type="button" onClick={advance} className="btn btn-secondary min-h-[44px] px-4 text-lg" data-autofocus>
          {full && i === lines.length - 1 ? doneLabel : full ? 'Continuar' : 'Pular'}
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
    </motion.div>
  );
}
