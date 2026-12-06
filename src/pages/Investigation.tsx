import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Droplet, FileClock, FlaskConical, Lightbulb, Lock, Microscope, ScrollText, ShieldQuestion } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { preloadImages } from '../data/assets';
import { caseImages, getCase } from '../data/cases';
import { BackButton, Button, Sheet, Toast } from '../components/ui';
import { AudioSettings } from '../components/AudioSettings';
import { DialogueBox } from '../features/dialogue/DialogueBox';
import { EvidenceSheet } from '../features/evidence/EvidenceSheet';
import { Didactic } from '../features/investigation/Didactic';
import { Panorama, type PinView } from '../features/investigation/Panorama';
import { SequenceBoard } from '../features/investigation/SequenceBoard';
import { CaseTimer, ScoreTag } from '../features/hud/Hud';
import { QuestionCard, type LastOutcome } from '../features/quiz/QuestionCard';
import type { CaseProgress, Evidence, Phase } from '../types/game';
import {
  answerLaudo,
  answerVerdict,
  applyHint,
  caseScore,
  collectEvidence,
  investigationDone,
  isAvailable,
  nextHint,
  pendingLaudo,
  PTS,
  submitBoard,
} from '../utils/rules';

const STEPS: { id: Phase; label: string }[] = [
  { id: 'investigacao', label: 'Pistas' },
  { id: 'analise', label: 'Análise' },
  { id: 'quadro', label: 'Quadro' },
  { id: 'veredito', label: 'Veredito' },
];

const PANEL_ICON: Record<string, typeof Microscope> = { microscopio: Microscope, celula: FlaskConical, gota: Droplet, anticorpo: ShieldQuestion, historico: FileClock };

export function Investigation() {
  const { caseId, session, updateCase, solve, go, sfx, track } = useGame();
  const data = getCase(caseId!);
  const p = session!.cases[data.id];
  const seed = session!.sessionId;
  const phase: Phase = p.phase;

  const [sceneId, setSceneId] = useState(data.scenes[0].id);
  const [open, setOpen] = useState<{ ev: Evidence; tab?: string } | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [hint, setHint] = useState<{ asking: boolean; text?: string } | null>(null);
  const [hinted, setHinted] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; tone: 'ouro' | 'carimbo' | 'confirma' } | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [verdictLast, setVerdictLast] = useState<LastOutcome | null>(null);
  const [closing, setClosing] = useState(false);

  const scene = data.scenes.find((s) => s.id === sceneId)!;
  const score = caseScore(p);
  const done = investigationDone(data, p);
  const pending = pendingLaudo(data, p);
  const availableKey = data.evidence.filter((e) => isAvailable(e, p.evidence)).map((e) => e.id).join(',');
  const prevAvail = useRef(availableKey);

  const flash = useCallback((msg: string, tone: 'ouro' | 'carimbo' | 'confirma' = 'ouro') => {
    setToast({ msg, tone });
    window.setTimeout(() => setToast((t) => (t?.msg === msg ? null : t)), 2200);
  }, []);

  const update = (fn: (cp: CaseProgress) => CaseProgress) => updateCase(data.id, fn);

  useEffect(() => {
    track(phase === 'investigacao' ? scene.ambience : 'trilha');
  }, [phase, scene.ambience, track]);

  // Nova pista liberada pelas condições do roteiro
  useEffect(() => {
    if (availableKey.length > prevAvail.current.length) {
      sfx('notificacao');
      flash('Nova pista liberada no dossiê');
    }
    prevAvail.current = availableKey;
  }, [availableKey, sfx, flash]);

  // Laudo pendente (ex.: a página foi recarregada no meio da pergunta) reabre sozinho
  useEffect(() => {
    if (pending && !open && phase === 'investigacao') setOpen({ ev: pending });
  }, [pending, open, phase]);

  useEffect(() => {
    if (done && data.nextCaseId) preloadImages(caseImages(getCase(data.nextCaseId)));
  }, [done, data.nextCaseId]);

  const pins: PinView[] = useMemo(
    () =>
      data.evidence.flatMap((e) =>
        isAvailable(e, p.evidence)
          ? e.hotspots
              .filter((h) => h.sceneId === sceneId)
              .map((h, i) => ({ key: `${e.id}-${i}`, hotspot: h, found: p.evidence.includes(e.id), hinted: hinted === e.id, label: h.label }))
          : [],
      ),
    [data, p.evidence, sceneId, hinted],
  );
  const evidenceOf = (pin: PinView) => data.evidence.find((e) => e.hotspots.includes(pin.hotspot))!;
  const panelItems = data.evidence.filter((e) => e.panel);

  const openEvidence = (e: Evidence, tab?: string) => {
    if (pending && pending.id !== e.id) {
      flash(`Responda primeiro o laudo da pista ${pending.id}`, 'carimbo');
      setOpen({ ev: pending });
      return;
    }
    sfx(e.interaction.kind === 'talk' ? 'papel' : 'pasta');
    if (hinted === e.id) setHinted(null);
    setOpen({ ev: e, tab });
  };

  const collect = (id: string) => update((cp) => collectEvidence(cp, id));

  const answer = (ev: Evidence, pick: number): LastOutcome | null => {
    const out = answerLaudo(session!.cases[data.id], ev, pick);
    if (out.progress === session!.cases[data.id]) return null;
    updateCase(data.id, () => out.progress);
    sfx(out.correct ? 'carimbo' : 'erro');
    return { correct: out.correct, pts: out.pts, mult: out.mult };
  };

  const goPhase = (ph: Phase) => {
    sfx('transicao');
    update((cp) => ({ ...cp, phase: ph }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmHint = () => {
    const where = phase === 'quadro' ? 'quadro' : 'investigacao';
    const h = nextHint(data, p, where);
    update((cp) => applyHint(cp, where));
    setHint({ asking: false, text: h.text });
    if (h.target) {
      const ev = data.evidence.find((e) => e.id === h.target);
      const sc = ev?.hotspots[0]?.sceneId;
      if (sc && sc !== sceneId) setSceneId(sc);
      setHinted(h.target);
    }
  };

  const confirmBoard = () => {
    const { progress, check } = submitBoard(p, data, p.attempt);
    updateCase(data.id, () => progress);
    if (check.correct) {
      sfx('acerto');
      setWrong([]);
      flash(`Sequência confirmada +${PTS.quadro}`, 'confirma');
      window.setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 200);
    } else {
      sfx('erro');
      setWrong(check.wrongPositions);
      flash(`${check.rightCount} de ${data.challenge.solution.length} no lugar certo (${PTS.quadroErro})`, 'carimbo');
    }
  };

  const pickVerdict = (i: number) => {
    const out = answerVerdict(session!.cases[data.id], data, i);
    if (out.progress === session!.cases[data.id]) return;
    updateCase(data.id, () => out.progress);
    sfx(out.correct ? 'carimbo' : 'erro');
    setVerdictLast({ correct: out.correct, pts: out.pts, mult: out.mult });
  };

  const closeCase = () => {
    if (closing) return;
    setClosing(true);
    sfx('fase');
    solve(data.id);
    go('report', data.id);
  };

  const unlockedScene = (id: string) => {
    const s = data.scenes.find((x) => x.id === id)!;
    return !s.unlockAfter || p.evidence.includes(s.unlockAfter);
  };

  const stepIndex = STEPS.findIndex((s) => s.id === phase);
  const collectedCount = p.evidence.length;
  const total = data.evidence.length;

  // ---------------------------------------------------------------- blocos
  const header = (
    <header className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <BackButton onClick={() => setExitOpen(true)} label="Sair do caso" />
        <div className="min-w-0 flex-1">
          <p className="typed truncate text-brilho">Caso {data.number}</p>
          <h1 className="h-display truncate text-xl sm:text-2xl">{data.title}</h1>
        </div>
        <AudioSettings />
      </div>
      <div className="flex items-center gap-3">
        <ol className="grid flex-1 grid-cols-4 gap-1" aria-label="Etapas do caso">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex min-w-0 flex-col gap-1">
              <span className={`h-1.5 rounded-full ${i < stepIndex ? 'bg-confirma' : i === stepIndex ? 'bg-ouro' : 'bg-papel/15'}`} />
              <span className={`truncate text-xs ${i === stepIndex ? 'font-bold text-papel' : 'text-papel/55'}`} aria-current={i === stepIndex ? 'step' : undefined}>
                {s.label}
              </span>
            </li>
          ))}
        </ol>
        <CaseTimer startedAt={p.startedAt} endedAt={p.endedAt} parMs={data.parMs} />
        <ScoreTag score={score} streak={p.streak} />
      </div>
    </header>
  );

  const dossier = (
    <section className="mesa flex flex-col gap-3 p-3" aria-label="Dossiê do caso">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="h-section">Dossiê</h2>
        <span className="num text-sm text-papel/70">
          {collectedCount} de {total} pistas
        </span>
      </div>
      <p className="text-sm leading-snug text-papel/75">{data.mission}</p>
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-5 lg:grid-cols-4">
        {data.evidence.map((e) => {
          const got = p.evidence.includes(e.id);
          const avail = isAvailable(e, p.evidence);
          const rec = p.laudos[e.id];
          return (
            <li key={e.id}>
              <button
                type="button"
                disabled={!got}
                onClick={() => openEvidence(e)}
                className={`relative flex w-full flex-col items-center rounded-[4px] p-1 pb-1.5 transition ${got ? 'rotate-[-2deg] bg-white shadow-folha' : 'bg-breu/50'}`}
                aria-label={got ? `Pista ${e.id}: ${e.title}${rec?.done ? (rec.correct ? ', laudo certo' : ', laudo errado') : ', laudo pendente'}` : `Pista ${e.id} ${avail ? 'ainda não encontrada' : 'bloqueada'}`}
              >
                <span className="grid aspect-square w-full place-items-center overflow-hidden bg-[#efe8da]/90">
                  {got ? <img src={e.image} alt="" className="max-h-full max-w-full object-contain" /> : avail ? <span className="font-display text-xl text-tinta/35">?</span> : <Lock size={16} className="text-tinta/30" />}
                </span>
                <span className={`typed mt-0.5 text-[11px] ${got ? 'text-tinta' : 'text-papel/50'}`}>{e.id}</span>
                {got && rec?.done && (
                  <span className={`absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full ring-2 ring-white ${rec.correct ? 'bg-confirma' : 'bg-carimbo'}`} aria-hidden="true" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {panelItems.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-bold text-papel/80">Painel de análise</h3>
          {panelItems.map((e) => {
            const got = p.evidence.includes(e.id);
            const avail = isAvailable(e, p.evidence);
            const Icon = PANEL_ICON[e.panel!.icon] ?? Microscope;
            return (
              <button
                key={e.id}
                type="button"
                disabled={!avail}
                onClick={() => openEvidence(e)}
                className={`flex min-h-[48px] items-center gap-3 rounded-[10px] px-3 text-left text-sm font-bold transition ${
                  got ? 'bg-confirma/25 text-papel' : avail ? `bg-papel text-tinta ${hinted === e.id ? 'ring-2 ring-brilho' : ''}` : 'bg-breu/40 text-papel/40'
                }`}
              >
                {avail ? <Icon size={18} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />}
                <span className="flex-1">{e.panel!.label}</span>
                <span className="typed text-xs opacity-70">{got ? 'registrada' : avail ? 'analisar' : 'bloqueada'}</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );

  let main: JSX.Element;
  if (phase === 'investigacao') {
    main = (
      <div className="flex flex-col gap-3">
        {data.scenes.length > 1 && (
          <div className="flex gap-2" role="tablist" aria-label="Locais do caso">
            {data.scenes.map((s) => {
              const ok = unlockedScene(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={s.id === sceneId}
                  disabled={!ok}
                  onClick={() => {
                    sfx('transicao');
                    setSceneId(s.id);
                  }}
                  className={`flex min-h-[44px] items-center gap-1.5 rounded-[10px] px-4 font-display font-bold ${
                    s.id === sceneId ? 'bg-papel text-tinta' : ok ? 'bg-breu/50 text-papel' : 'bg-breu/30 text-papel/40'
                  }`}
                >
                  {!ok && <Lock size={14} aria-hidden="true" />} {s.name}
                </button>
              );
            })}
          </div>
        )}
        <Panorama scene={scene} pins={pins} onPin={(pin) => openEvidence(evidenceOf(pin), pin.hotspot.tab)} maxHeight={520} />
        <p className="text-sm text-papel/70">Toque nos alfinetes dourados. Cada pista termina com um laudo: acertar de primeira vale {PTS.laudo} pontos e aumenta o combo.</p>
        <div className="grid grid-cols-[auto_1fr] gap-2">
          <Button variant="linha" icon={<Lightbulb size={18} />} onClick={() => setHint({ asking: true })} disabled={done}>
            Dica
          </Button>
          <Button onClick={() => goPhase('analise')} disabled={!done} icon={done ? <Microscope size={18} /> : <Lock size={16} />}>
            {done ? 'Ir para a análise' : total - collectedCount > 0 ? `Faltam ${total - collectedCount} ${total - collectedCount === 1 ? 'pista' : 'pistas'}` : 'Responda o laudo pendente'}
          </Button>
        </div>
      </div>
    );
  } else if (phase === 'analise') {
    main = (
      <div className="flex flex-col gap-4">
        <DialogueBox lines={data.analysis.lines} onDone={() => undefined} doneLabel="Entendi" />
        <div className="mesa p-3">
          <Didactic kind={data.analysis.animation} />
          <p className="typed mt-2 text-xs text-papel/70">{data.analysis.caption}</p>
        </div>
        {data.archive && (
          <Button variant="linha" icon={<BookOpen size={18} />} onClick={() => setArchiveOpen(true)}>
            Arquivo: {data.archive.title.toLowerCase()}
          </Button>
        )}
        <Button onClick={() => goPhase('quadro')} icon={<ScrollText size={18} />}>
          Montar o quadro de evidências
        </Button>
      </div>
    );
  } else if (phase === 'quadro') {
    main = (
      <div className="flex flex-col gap-3">
        <SequenceBoard
          challenge={data.challenge}
          attempt={p.attempt}
          locked={p.boardSolved}
          wrong={wrong}
          seed={`${seed}:${data.id}`}
          onChange={(a) => {
            setWrong([]);
            update((cp) => ({ ...cp, attempt: a }));
          }}
          onConfirm={confirmBoard}
        />
        {p.boardErrors > 0 && !p.boardSolved && <p className="rounded-[10px] bg-carimbo/20 p-3 text-sm leading-snug">{data.challenge.wrongFeedback}</p>}
        <Button variant="linha" icon={<Lightbulb size={18} />} onClick={() => setHint({ asking: true })}>
          Pedir dica do quadro
        </Button>
      </div>
    );
  } else {
    const rec = p.verdict;
    main = (
      <div className="flex flex-col gap-4">
        <div className="folha p-4 sm:p-5">
          <p className="typed mb-1 text-carimbo">Veredito do caso {data.number}</p>
          <p className="mb-3 text-sm text-tinta/70">
            Uma escolha decide o caso. Acerto de primeira: {PTS.veredito} × combo. Cada erro: {PTS.vereditoErro}.
          </p>
          <QuestionCard
            question={data.verdict}
            record={rec}
            seed={`${seed}:${data.id}:veredito`}
            onPick={pickVerdict}
            last={verdictLast}
            stamps={{ ok: 'Caso resolvido', bad: 'Conclusão falsa' }}
          />
        </div>
        {rec?.done && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Button block onClick={closeCase} disabled={closing}>
              Fechar o caso e ver o relatório
            </Button>
          </motion.div>
        )}
      </div>
    );
  }

  return (
    <div className="page-wide 2xl:max-w-[1440px]">
      {header}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0">{main}</div>
        <aside className="flex flex-col gap-3">{dossier}</aside>
      </div>

      <Toast message={toast?.msg ?? null} tone={toast?.tone} />

      {open && (
        <EvidenceSheet
          evidence={open.ev}
          progress={p}
          seed={seed}
          initialTab={open.tab}
          onCollect={collect}
          onAnswer={answer}
          onFlag={(key, values) => update((cp) => ({ ...cp, flags: { ...cp.flags, [key]: values } }))}
          onClose={() => setOpen(null)}
        />
      )}

      <Sheet open={!!hint} onClose={() => setHint(null)} title={hint?.asking ? 'Usar uma dica?' : 'Dica da Dra. Helena'}>
        {hint?.asking ? (
          <div className="flex flex-col gap-4">
            <p>
              Cada dica custa <strong>{-PTS.dica} pontos</strong>. Os pontos do caso nunca ficam negativos.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="linha" onClick={() => setHint(null)}>
                Voltar
              </Button>
              <Button variant="carimbo" onClick={confirmHint} sound="notificacao">
                Usar dica
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <p className="folha p-3 text-base">{hint?.text}</p>
            <Button onClick={() => setHint(null)} data-autofocus>
              Entendi
            </Button>
          </div>
        )}
      </Sheet>

      {data.archive && (
        <Sheet open={archiveOpen} onClose={() => setArchiveOpen(false)} title={data.archive.title} label="Arquivo da Dra. Helena" tone="papel">
          <div className="flex flex-col gap-2">
            {data.archive.entries.map((a) => (
              <div key={a.code} className="flex gap-3 rounded-[8px] bg-white/70 p-3">
                <span className="h-display grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lamina text-lg text-papel">{a.code}</span>
                <div>
                  <h3 className="font-bold">{a.title}</h3>
                  <p className="text-sm leading-snug">{a.text}</p>
                </div>
              </div>
            ))}
            <p className="mt-2 text-sm leading-snug text-tinta/80">{data.archive.helena}</p>
          </div>
        </Sheet>
      )}

      <Sheet open={exitOpen} onClose={() => setExitOpen(false)} title="Sair do caso?">
        <div className="flex flex-col gap-4">
          <p>Seu progresso fica salvo, mas o cronômetro continua correndo até o caso ser fechado.</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="linha" onClick={() => setExitOpen(false)}>
              Continuar
            </Button>
            <Button variant="papel" onClick={() => go('cases')}>
              Sair
            </Button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
