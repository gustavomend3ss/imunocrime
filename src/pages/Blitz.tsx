import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, X, Zap } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { BLITZ } from '../data/blitz';
import { BackButton, Button } from '../components/ui';
import { CountUp } from '../components/CountUp';
import { useNow } from '../hooks/useNow';
import { SubmitStatus } from '../features/ranking/SubmitStatus';
import { answerBlitz, BLITZ_SECONDS, blitzMax, blitzMult, PTS, seededShuffle } from '../utils/rules';

/** Rodada relâmpago: BLITZ_SECONDS segundos de verdadeiro ou falso sobre os três casos. */
export function Blitz() {
  const { session, updateBlitz, finishBlitz, go, sfx, track } = useGame();
  const b = session!.blitz;
  const items = useMemo(() => seededShuffle(BLITZ, `${session!.sessionId}:blitz`), [session]);
  const running = !!b.startedAt && !b.done;
  const now = useNow(running, 100);
  const left = b.startedAt ? Math.max(0, BLITZ_SECONDS * 1000 - (now - b.startedAt)) : BLITZ_SECONDS * 1000;
  const idx = b.answers.length;
  const item = items[idx];
  // um toque por afirmação: um segundo toque antes da tela atualizar não conta nem toca som de novo
  const picked = useRef<string | null>(null);
  const [flash, setFlash] = useState<{ ok: boolean; pts: number; truth: boolean; k: number } | null>(null);

  let streak = 0;
  for (let i = b.answers.length - 1; i >= 0 && b.answers[i].correct; i--) streak++;

  useEffect(() => track('trilha'), [track]);

  // Fim por tempo ou por falta de afirmações
  useEffect(() => {
    if (running && (left <= 0 || !item)) {
      sfx('fase');
      finishBlitz();
    }
  }, [running, left, item, finishBlitz, sfx]);

  const start = () => {
    sfx('desbloqueio');
    updateBlitz((x) => ({ ...x, startedAt: Date.now() }));
  };

  const pick = useCallback(
    (v: boolean) => {
      if (!running || !item || picked.current === item.id) return;
      picked.current = item.id;
      const correct = v === item.truth;
      const pts = answerBlitz(b, item, v).pts;
      updateBlitz((x) => answerBlitz(x, item, v).blitz);
      sfx(correct ? 'acerto' : 'erro');
      setFlash({ ok: correct, pts, truth: item.truth, k: Date.now() });
    },
    [running, item, b, updateBlitz, sfx],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'v') pick(true);
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'f') pick(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pick]);

  if (!b.startedAt) {
    return (
      <div className="page">
        <BackButton onClick={() => go('cases')} label="Voltar aos dossiês" />
        <section className="flex flex-col gap-4 rounded-[12px] bg-lamina p-5 text-papel shadow-folha">
          <Zap size={36} aria-hidden="true" />
          <h1 className="h-display text-4xl">Rodada relâmpago</h1>
          <p className="text-lg leading-snug">
            {BLITZ.length} afirmações sobre os três casos. Você tem {BLITZ_SECONDS} segundos para dizer se cada uma é verdadeira ou falsa.
          </p>
          <ul className="flex flex-col gap-1.5 text-base">
            <li>Acerto: +{PTS.blitzAcerto}, multiplicado pelo combo (até ×2).</li>
            <li>Erro: {PTS.blitzErro} e o combo zera.</li>
            <li>Só dá para jogar uma vez. Máximo: {blitzMax(BLITZ.length)} pontos.</li>
            <li className="text-papel/80">No teclado: V ou ← para verdadeiro, F ou → para falso.</li>
          </ul>
          <Button variant="papel" block onClick={start} icon={<Zap size={18} />}>
            Valendo!
          </Button>
        </section>
      </div>
    );
  }

  if (b.done) {
    const wrongs = b.answers.filter((a) => !a.correct).map((a) => ({ a, it: BLITZ.find((x) => x.id === a.id)! }));
    const unanswered = BLITZ.length - b.answers.length;
    return (
      <div className="page">
        <section className="flex flex-col gap-2 rounded-[12px] bg-lamina p-5 text-papel shadow-folha">
          <p className="typed text-brilho">Rodada relâmpago encerrada</p>
          <p className="h-display num text-5xl">
            <CountUp value={b.score} />
          </p>
          <p className="num">
            {b.answers.filter((a) => a.correct).length} acertos · {wrongs.length} erros{unanswered ? ` · ${unanswered} sem resposta` : ''} · maior sequência {b.bestStreak}
          </p>
        </section>
        <SubmitStatus />
        {wrongs.length > 0 && (
          <section className="flex flex-col gap-2">
            <h2 className="h-section">Revise o que errou</h2>
            {wrongs.map(({ a, it }) => (
              <div key={a.id} className="folha p-3 text-sm">
                <p className="font-bold">{it.text}</p>
                <p className="mt-1">
                  É <strong className={it.truth ? 'text-confirma' : 'text-carimbo'}>{it.truth ? 'verdadeira' : 'falsa'}</strong>. {it.explain}
                </p>
              </div>
            ))}
          </section>
        )}
        <Button block onClick={() => go('final')}>
          Ver resultado final
        </Button>
      </div>
    );
  }

  const secs = Math.ceil(left / 1000);
  return (
    <div className="page select-none">
      <div className="flex items-center justify-between gap-3">
        <span className={`num font-display text-3xl font-extrabold ${secs <= 10 ? 'text-carimbo' : 'text-papel'}`} role="timer" aria-label={`${secs} segundos restantes`}>
          {secs}s
        </span>
        <span className="num rounded-[10px] bg-ouro px-3 py-1.5 font-display text-xl font-extrabold text-breu">
          {b.score}
          {streak > 0 && <span className="ml-2 rounded-[6px] bg-breu/85 px-1.5 text-sm text-brilho">×{blitzMult(streak).toLocaleString('pt-BR')}</span>}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-breu" aria-hidden="true">
        <div className={`h-full ${secs <= 10 ? 'bg-carimbo' : 'bg-ouro'}`} style={{ width: `${(left / (BLITZ_SECONDS * 1000)) * 100}%` }} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="num shrink-0 text-sm text-papel/60">
          Afirmação {Math.min(idx + 1, BLITZ.length)} de {BLITZ.length}
        </p>
        {/* Trilha das respostas: verde acertou, vermelho errou */}
        <ol className="flex flex-wrap justify-end gap-[3px]" aria-hidden="true" data-blitz-track>
          {items.map((it, i) => {
            const a = b.answers[i];
            return <li key={it.id} className={`h-2 w-2 rounded-full ${a ? (a.correct ? 'bg-confirma' : 'bg-carimbo') : i === idx ? 'bg-ouro' : 'bg-papel/15'}`} />;
          })}
        </ol>
      </div>

      <div className="relative grid min-h-[220px] place-items-center">
        <AnimatePresence mode="popLayout">
          {item && (
            <motion.p
              key={item.id}
              initial={{ x: 40, opacity: 0, rotate: 2 }}
              animate={{ x: 0, opacity: 1, rotate: -1 }}
              exit={{ x: -60, opacity: 0, rotate: -6 }}
              transition={{ duration: 0.18 }}
              className="folha w-full p-6 text-center font-display text-xl font-bold leading-snug sm:text-2xl"
              aria-live="polite"
            >
              {item.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Resultado da afirmação anterior: no erro, já mostra a resposta certa (aprende sem parar o jogo) */}
      <div className="grid min-h-[52px] place-items-center text-center" aria-live="polite" data-blitz-feedback>
        {flash && (
          <motion.p
            key={flash.k}
            initial={{ y: 6, opacity: 0.4 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.12 }}
            className={`num rounded-[10px] px-4 py-2 font-display text-lg font-bold ${flash.ok ? 'bg-confirma/25 text-papel' : 'bg-carimbo/30 text-papel'}`}
          >
            {flash.ok ? `Certo · +${flash.pts}` : `Errou: era ${flash.truth ? 'verdadeira' : 'falsa'} · ${flash.pts}`}
          </motion.p>
        )}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-3">
        <button type="button" onClick={() => pick(true)} data-item={item?.id} className="btn min-h-[88px] bg-confirma px-3 text-lg sm:text-xl text-papel shadow-botao">
          <Check size={24} aria-hidden="true" className="max-[379px]:hidden" /> Verdadeiro
        </button>
        <button type="button" onClick={() => pick(false)} data-item={item?.id} className="btn min-h-[88px] bg-carimbo px-3 text-lg sm:text-xl text-papel shadow-botao">
          <X size={24} aria-hidden="true" className="max-[379px]:hidden" /> Falso
        </button>
      </div>
    </div>
  );
}
