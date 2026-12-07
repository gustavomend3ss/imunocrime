import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, RotateCcw, Undo2, XCircle } from 'lucide-react';
import { audio } from '../../services/audio';
import type { Challenge } from '../../types/game';
import { Button } from '../../components/ui';
import { PTS, seededShuffle } from '../../utils/rules';

interface Props {
  challenge: Challenge;
  attempt: string[];
  locked: boolean;
  wrong: number[];
  seed: string;
  onChange: (attempt: string[]) => void;
  onConfirm: () => void;
}

/**
 * Quadro de evidências por toque: tocar num cartão o coloca no próximo espaço livre; tocar em dois
 * cartões do quadro troca as posições; tocar duas vezes no mesmo cartão devolve-o à pilha.
 */
export function SequenceBoard({ challenge, attempt, locked, wrong, seed, onChange, onConfirm }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const shuffled = useMemo(() => {
    const s = seededShuffle(challenge.cards, seed);
    return s.every((x, i) => x.id === challenge.solution[i]) ? [...s].reverse() : s;
  }, [challenge, seed]);
  const pool = shuffled.filter((c) => !attempt.includes(c.id));
  const card = (id: string) => challenge.cards.find((c) => c.id === id)!;
  const n = challenge.solution.length;

  const place = (id: string) => {
    if (locked) return;
    audio.play('papelManuseio');
    const next = Array.from({ length: n }, (_, i) => attempt[i] ?? '');
    const target = selected !== null && !next[selected] ? selected : next.findIndex((x) => !x);
    if (target === -1) return;
    next[target] = id;
    setSelected(null);
    onChange(next);
  };

  const tapSlot = (i: number) => {
    if (locked) return;
    if (!attempt[i]) return setSelected(selected === i ? null : i);
    audio.play('papel');
    if (selected === null) return setSelected(i);
    const next = Array.from({ length: n }, (_, k) => attempt[k] ?? '');
    if (selected === i) {
      next[i] = '';
      setSelected(null);
      return onChange(next);
    }
    [next[i], next[selected]] = [next[selected], next[i]];
    setSelected(null);
    onChange(next);
  };

  const filled = Array.from({ length: n }).every((_, i) => !!attempt[i]);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm leading-snug text-papel/80">
        {challenge.intro} Toque num cartão para colocá-lo no quadro; toque em dois cartões do quadro para trocá-los; toque duas vezes para devolver.
      </p>
      <div className="relative rounded-[12px] p-3 shadow-folha" style={{ background: 'radial-gradient(#b8956a 1px, transparent 1.6px) 0 0/9px 9px, #a3815a' }}>
        <div className="absolute bottom-7 left-[30px] top-7 w-[2px] bg-carimbo/80" aria-hidden="true" />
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
                  className={`flex min-h-[58px] w-full items-center gap-2.5 rounded-[8px] border-2 px-2 py-1.5 text-left transition ${
                    c ? 'bg-papel text-tinta' : 'border-dashed border-papel/60 bg-breu/25 text-papel/85'
                  } ${selected === i ? '!border-lamina ring-2 ring-lamina/60' : c ? 'border-transparent' : ''} ${isWrong ? '!border-carimbo' : ''} ${locked ? '!border-confirma' : ''}`}
                  aria-label={c ? `Posição ${i + 1}: ${c.title}${isWrong ? ' (fora de lugar)' : ''}` : `Posição ${i + 1} vazia`}
                >
                  <span className={`num grid h-7 w-7 shrink-0 place-items-center rounded-full font-display text-sm font-bold ${locked ? 'bg-confirma text-papel' : 'bg-carimbo text-papel'}`}>{i + 1}</span>
                  {c ? (
                    <>
                      <img src={c.image} alt="" className="h-10 w-10 shrink-0 rounded-[6px] bg-[#efe8da] object-contain p-0.5 max-[359px]:hidden" />
                      <span className="min-w-0 flex-1">
                        <strong className="block font-display text-base font-bold leading-tight">{c.title}</strong>
                        <span className="block text-xs leading-tight text-tinta/75 max-[359px]:hidden">{c.text}</span>
                      </span>
                      {isWrong && <XCircle size={22} className="shrink-0 text-carimbo" aria-hidden="true" />}
                      {locked && <CheckCircle2 size={22} className="shrink-0 text-confirma" aria-hidden="true" />}
                      {!locked && !isWrong && selected === i && <Undo2 size={18} className="shrink-0 text-tinta/60" aria-hidden="true" />}
                    </>
                  ) : (
                    <span className="text-sm">{selected === i ? 'Escolha um cartão abaixo' : 'Espaço livre'}</span>
                  )}
                </button>
              </motion.li>
            );
          })}
        </ol>
      </div>

      {!locked && pool.length > 0 && (
        <div>
          <p className="h-section mb-2 text-base">Cartões</p>
          <div className="grid grid-cols-2 gap-2">
            {pool.map((c) => (
              <motion.button
                layout
                key={c.id}
                type="button"
                onClick={() => place(c.id)}
                className="folha flex min-h-[88px] flex-col items-center justify-center gap-1 p-2 text-center"
                whileTap={{ scale: 0.95 }}
              >
                <img src={c.image} alt="" className="h-10 w-auto object-contain" />
                <strong className="font-display text-sm font-bold leading-tight">{c.title}</strong>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {!locked && (
        <div className="flex flex-col gap-1.5">
          <div className="grid grid-cols-[auto_1fr] gap-2">
            <Button variant="linha" icon={<RotateCcw size={18} />} onClick={() => onChange([])} disabled={!attempt.some(Boolean)} aria-label="Recomeçar sequência" />
            <Button onClick={onConfirm} disabled={!filled} sound={null} aria-describedby="custo-conferir">
              Conferir sequência
            </Button>
          </div>
          <p id="custo-conferir" className="text-center text-xs text-papel/65">
            {filled ? `Cada conferência errada custa ${-PTS.quadroErro} pontos.` : `Preencha os ${n} espaços para conferir. Erro custa ${-PTS.quadroErro} pontos.`}
          </p>
        </div>
      )}
    </div>
  );
}
