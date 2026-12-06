import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, RotateCcw, Undo2, XCircle } from 'lucide-react';
import { audio } from '../../services/audio';
import type { Challenge } from '../../types/game';
import { GameButton } from '../../components/ui';

interface Props {
  challenge: Challenge;
  attempt: string[];
  locked: boolean;
  wrong: number[];
  onChange: (attempt: string[]) => void;
  onConfirm: () => void;
}

/** Embaralhamento fixo por desafio (a ordem não muda ao recarregar). */
function shuffle<T extends { id: string }>(arr: T[], seed: string): T[] {
  let h = 7;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (out.every((x, i) => x.id === arr[i].id)) out.reverse();
  return out;
}

/**
 * Quadro investigativo por toque: tocar num cartão o coloca no próximo espaço; tocar em dois
 * cartões do quadro troca as posições; tocar de novo no selecionado devolve o cartão.
 */
export function SequenceBoard({ challenge, attempt, locked, wrong, onChange, onConfirm }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const pool = useMemo(() => shuffle(challenge.cards, challenge.solution.join('')).filter((c) => !attempt.includes(c.id)), [challenge, attempt]);
  const card = (id: string) => challenge.cards.find((c) => c.id === id)!;
  const n = challenge.solution.length;

  const place = (id: string) => {
    if (locked) return;
    audio.play('papelManuseio');
    const next = [...attempt];
    const target = selected !== null && !next[selected] ? selected : next.findIndex((x) => !x);
    const pos = target === -1 ? next.length : target;
    next[pos] = id;
    setSelected(null);
    onChange(next.slice(0, n));
  };

  const tapSlot = (i: number) => {
    if (locked || !attempt[i]) {
      setSelected(locked ? null : i);
      return;
    }
    audio.play('papel');
    if (selected === null) return setSelected(i);
    if (selected === i) {
      const next = [...attempt];
      next[i] = '';
      setSelected(null);
      return onChange(next);
    }
    const next = [...attempt];
    [next[i], next[selected]] = [next[selected], next[i]];
    setSelected(null);
    onChange(next);
  };

  const filled = attempt.filter(Boolean).length === n;

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-xl bg-graphite/70 px-3 py-2 text-sm font-bold">
        {challenge.intro} Toque num cartão para colocá-lo; toque em dois cartões do quadro para trocá-los; toque duas vezes para devolver.
      </p>
      <div className="relative rounded-2xl border-[6px] border-[#6e553b] p-3 shadow-card" style={{ background: 'radial-gradient(#b48f62 1px, transparent 1.6px) 0 0/10px 10px, #a07b52' }}>
        <div className="absolute bottom-6 left-[34px] top-6 w-[3px] bg-stamp/80" aria-hidden="true" />
        <ol className="relative flex flex-col gap-2" aria-label="Sequência no quadro">
          {Array.from({ length: n }).map((_, i) => {
            const id = attempt[i];
            const c = id ? card(id) : null;
            const isWrong = wrong.includes(i);
            return (
              <motion.li key={i} animate={isWrong ? { x: [0, -6, 6, -4, 4, 0] } : {}} transition={{ duration: 0.4 }}>
                <button
                  type="button"
                  onClick={() => tapSlot(i)}
                  className={`flex min-h-[60px] w-full items-center gap-2.5 rounded-xl border-[3px] px-2 py-1.5 text-left transition ${
                    c ? 'bg-cream text-graphite' : 'border-dashed border-cream/60 bg-night/30 text-cream/80'
                  } ${selected === i ? 'border-cyan shadow-glow' : c ? 'border-transparent' : ''} ${isWrong ? 'border-stamp' : ''} ${locked ? 'border-leaf' : ''}`}
                  aria-label={c ? `Posição ${i + 1}: ${c.title}${isWrong ? ' (fora de lugar)' : ''}` : `Posição ${i + 1} vazia`}
                >
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-title text-lg font-extrabold ${locked ? 'bg-leaf text-cream' : 'bg-stamp text-cream'}`}>{i + 1}</span>
                  {c ? (
                    <>
                      <img src={c.image} alt="" className="h-10 w-10 shrink-0 rounded-lg bg-paper object-contain p-0.5 max-[359px]:hidden" />
                      <span className="min-w-0 flex-1">
                        <strong className="block font-title text-lg font-bold uppercase leading-tight">{c.title}</strong>
                        <span className="block text-xs font-semibold leading-tight text-graphite/80 max-[359px]:hidden">{c.text}</span>
                      </span>
                      {isWrong && <XCircle size={22} className="shrink-0 text-stamp" aria-hidden="true" />}
                      {locked && <CheckCircle2 size={22} className="shrink-0 text-leaf" aria-hidden="true" />}
                      {!locked && !isWrong && selected === i && <Undo2 size={18} className="shrink-0 text-graphite/60" aria-hidden="true" />}
                    </>
                  ) : (
                    <span className="font-bold">{selected === i ? 'Escolha um cartão abaixo' : 'Espaço livre'}</span>
                  )}
                </button>
              </motion.li>
            );
          })}
        </ol>
      </div>

      {!locked && pool.length > 0 && (
        <div>
          <p className="kicker mb-2">Cartões de evidência</p>
          <div className="grid grid-cols-2 gap-2">
            {pool.map((c) => (
              <motion.button
                layout
                key={c.id}
                type="button"
                onClick={() => place(c.id)}
                className="paper flex min-h-[92px] flex-col items-center gap-1 p-2 text-center"
                whileTap={{ scale: 0.95 }}
              >
                <img src={c.image} alt="" className="h-10 w-auto object-contain" />
                <strong className="font-title text-base font-bold uppercase leading-tight text-forest">{c.title}</strong>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {!locked && (
        <div className="grid grid-cols-[auto_1fr] gap-2">
          <GameButton variant="ghost" icon={<RotateCcw size={18} />} onClick={() => onChange([])} disabled={!attempt.some(Boolean)} aria-label="Recomeçar sequência" />
          <GameButton onClick={onConfirm} disabled={!filled} sound={null}>
            Confirmar sequência
          </GameButton>
        </div>
      )}
    </div>
  );
}
