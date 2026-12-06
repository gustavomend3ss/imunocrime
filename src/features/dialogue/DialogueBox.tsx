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
  /** Em fundo de papel (dentro de uma folha) o balão fica escuro. */
  onPaper?: boolean;
}

const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Diálogo com retrato, nome, texto digitado e botão para avançar (tocar mostra o texto todo). */
export function DialogueBox({ lines, onDone, doneLabel = 'Continuar', onPaper }: Props) {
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
    timer.current = window.setTimeout(() => setShown((s) => Math.min(line.text.length, s + 2)), 16);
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
    <div className="flex flex-col gap-3">
      <div className="flex items-end gap-3">
        <motion.img
          key={char.id}
          src={char.image}
          alt=""
          initial={{ x: -10, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="h-36 w-auto shrink-0 drop-shadow-[0_6px_8px_rgba(0,0,0,.35)] sm:h-44"
        />
        <button
          type="button"
          onClick={advance}
          className={`relative mb-1 min-h-[140px] flex-1 rounded-[10px] p-4 text-left ${onPaper ? 'bg-floresta text-papel' : 'folha'}`}
          aria-label={full ? 'Avançar diálogo' : 'Mostrar texto completo'}
        >
          <span className={`typed block ${onPaper ? 'text-brilho' : 'text-carimbo'}`}>
            {char.name} <span className="opacity-70">· {char.role}</span>
          </span>
          <p className="mt-1.5 text-base leading-snug" aria-live="polite">
            {line.text.slice(0, shown)}
            {!full && <span className="opacity-0">{line.text.slice(shown)}</span>}
          </p>
        </button>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className={`num text-sm ${onPaper ? 'text-tinta/60' : 'text-papel/60'}`}>
          {i + 1} de {lines.length}
        </span>
        <button type="button" onClick={advance} className={`btn ${onPaper ? 'btn-lamina' : 'btn-papel'} min-h-[44px] px-4`} data-autofocus>
          {full && i === lines.length - 1 ? doneLabel : full ? 'Continuar' : 'Mostrar tudo'}
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
