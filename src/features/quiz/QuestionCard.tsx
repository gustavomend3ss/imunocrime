import { useMemo } from 'react';
import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';
import { Stamp } from '../../components/ui';
import type { AnswerRecord, Question } from '../../types/game';
import { seededShuffle } from '../../utils/rules';

export interface LastOutcome {
  correct: boolean;
  pts: number;
  mult: number;
}

interface Props {
  question: Question;
  record?: AnswerRecord;
  /** Semente do embaralhamento: cada jogador vê as alternativas numa ordem diferente. */
  seed: string;
  onPick: (originalIndex: number) => void;
  last?: LastOutcome | null;
  /** Rótulos dos carimbos. */
  stamps?: { ok: string; bad: string };
}

const LETTERS = ['A', 'B', 'C', 'D'];

const fmtMult = (m: number) => `×${m.toLocaleString('pt-BR', { minimumFractionDigits: m % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

/** Pergunta de laudo ou veredito, com carimbo de resultado e explicação. */
export function QuestionCard({ question, record, seed, onPick, last, stamps = { ok: 'Confirmado', bad: 'Refutado' } }: Props) {
  const order = useMemo(() => seededShuffle(question.options.map((_, i) => i), seed), [question, seed]);
  const picks = record?.picks ?? [];
  const done = !!record?.done;
  const revealed = done && !record?.correct;

  return (
    <div className="flex flex-col gap-3">
      <p className="h-section text-lg leading-snug">{question.prompt}</p>
      <ol className="flex flex-col gap-2">
        {order.map((orig, k) => {
          const picked = picks.includes(orig);
          const isAnswer = orig === question.answer;
          const wrong = picked && !isAnswer;
          const right = (picked && isAnswer) || (revealed && isAnswer);
          const disabled = done || picked;
          return (
            <li key={orig}>
              <motion.button
                type="button"
                disabled={disabled}
                onClick={() => onPick(orig)}
                animate={wrong && picks[picks.length - 1] === orig ? { x: [0, -6, 6, -3, 3, 0] } : {}}
                transition={{ duration: 0.35 }}
                className={`flex min-h-[52px] w-full items-start gap-3 rounded-[10px] border-[1.5px] px-3 py-2.5 text-left text-base leading-snug transition ${
                  right
                    ? 'border-confirma bg-confirma/10 text-tinta'
                    : wrong
                      ? 'border-carimbo/60 bg-carimbo/10 text-tinta/60 line-through decoration-carimbo/60'
                      : done
                        ? 'border-tinta/10 text-tinta/50'
                        : 'border-tinta/20 bg-white/60 text-tinta hover:border-lamina active:bg-lamina/10'
                }`}
              >
                <span
                  className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full font-display text-sm font-bold ${
                    right ? 'bg-confirma text-papel' : wrong ? 'bg-carimbo text-papel' : 'bg-tinta/10 text-tinta'
                  }`}
                  aria-hidden="true"
                >
                  {right ? <Check size={14} strokeWidth={3} /> : wrong ? <X size={14} strokeWidth={3} /> : LETTERS[k]}
                </span>
                <span>{question.options[orig]}</span>
              </motion.button>
            </li>
          );
        })}
      </ol>

      {last && (
        <div className="flex items-center justify-between gap-3 pt-1" aria-live="polite">
          <Stamp text={last.correct ? stamps.ok : stamps.bad} tone={last.correct ? 'confirma' : 'carimbo'} />
          <span className={`num font-display text-xl font-extrabold ${last.pts >= 0 ? 'text-confirma' : 'text-carimbo'}`}>
            {last.pts > 0 ? `+${last.pts}` : last.pts}
            {last.correct && last.mult > 1 && last.pts > 50 && <span className="ml-1 text-sm font-bold text-[#8e6f37]">combo {fmtMult(last.mult)}</span>}
          </span>
        </div>
      )}
      {!done && picks.length === 1 && <p className="text-sm text-carimbo">Ainda há uma chance. Acertar agora vale menos e não soma ao combo.</p>}

      {done && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-[10px] bg-lamina/10 p-3 text-sm leading-snug text-tinta">
          <strong className="font-bold text-lamina">{record?.correct ? 'Por que está certo: ' : 'Resposta correta revelada: '}</strong>
          {question.explain}
        </motion.div>
      )}
    </div>
  );
}
