import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, BookOpen, Compass, Droplet, FileClock, FlaskConical, Lightbulb, Lock, Microscope, ScrollText, ShieldQuestion } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useMedia } from '../hooks/useMedia';
import { preloadImages } from '../data/assets';
import { caseImages, getCase } from '../data/cases';
import { BackButton, Button, Sheet, Toast } from '../components/ui';
import { AudioSettings } from '../components/AudioSettings';
import { DialogueBox } from '../features/dialogue/DialogueBox';
import { EvidenceSheet } from '../features/evidence/EvidenceSheet';
import { Didactic } from '../features/investigation/Didactic';
import { Panorama, type PanoramaHandle, type PinView } from '../features/investigation/Panorama';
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
  evidenceCounts,
  evidenceState,
  guide,
  investigationDone,
  isAvailable,
  missingRequirements,
  nextHint,
  pendingLaudo,
  PTS,
  sceneUnlocked,
  submitBoard,
} from '../utils/rules';

const STEPS: { id: Phase; label: string }[] = [
  { id: 'investigacao', label: 'Pistas' },
  { id: 'analise', label: 'Análise' },
  { id: 'quadro', label: 'Quadro' },
  { id: 'veredito', label: 'Veredito' },
];

const PANEL_ICON: Record<string, typeof Microscope> = { microscopio: Microscope, celula: FlaskConical, gota: Droplet, anticorpo: ShieldQuestion, historico: FileClock };

type Tone = 'ouro' | 'carimbo' | 'confirma';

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
  const [newIds, setNewIds] = useState<string[]>([]);
  const [attention, setAttention] = useState(false);
  const [toast, setToast] = useState<{ msg: string; tone: Tone } | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [verdictLast, setVerdictLast] = useState<LastOutcome | null>(null);
  const [closing, setClosing] = useState(false);

  const wide = useMedia('(min-width: 1024px)');
  // O placar ganha fundo só quando gruda no topo (antes disso, fica transparente sobre a página).
  const hudSentinel = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = hudSentinel.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const panoRef = useRef<PanoramaHandle>(null);
  const guideRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  const scene = data.scenes.find((s) => s.id === sceneId)!;
  const score = caseScore(p);
  const done = investigationDone(data, p);
  const pending = pendingLaudo(data, p);
  const counts = evidenceCounts(data, p);
  const g = guide(data, p, sceneId);
  const availableIds = data.evidence.filter((e) => isAvailable(e, p.evidence)).map((e) => e.id);
  const availableKey = availableIds.join(',');
  const prevAvail = useRef(availableIds);

  const flash = useCallback((msg: string, tone: Tone = 'ouro') => {
    setToast({ msg, tone });
    window.setTimeout(() => setToast((t) => (t?.msg === msg ? null : t)), 2600);
  }, []);

  const update = (fn: (cp: CaseProgress) => CaseProgress) => updateCase(data.id, fn);

  useEffect(() => {
    track(phase === 'investigacao' ? scene.ambience : 'trilha');
  }, [phase, scene.ambience, track]);

  // Pistas liberadas agora: ganham o selo "Nova" até serem abertas
  useEffect(() => {
    const fresh = availableIds.filter((id) => !prevAvail.current.includes(id));
    prevAvail.current = availableIds;
    if (fresh.length) {
      sfx('notificacao');
      setNewIds((n) => [...new Set([...n, ...fresh])]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availableKey]);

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
              .map((h, i) => ({
                key: `${e.id}-${i}`,
                evidenceId: e.id,
                hotspot: h,
                found: p.evidence.includes(e.id),
                hinted: hinted === e.id,
                isNew: newIds.includes(e.id) && !p.evidence.includes(e.id),
                label: h.label,
              }))
          : [],
      ),
    [data, p.evidence, sceneId, hinted, newIds],
  );
  const evidenceOf = (pin: PinView) => data.evidence.find((e) => e.id === pin.evidenceId)!;
  const panelItems = data.evidence.filter((e) => e.panel);
  const panelHasOpen = panelItems.some((e) => evidenceState(e, p.evidence) === 'disponivel');
  const pendingIn = (sid: string) => data.evidence.filter((e) => evidenceState(e, p.evidence) === 'disponivel' && e.hotspots.some((h) => h.sceneId === sid)).length;

  const openEvidence = (e: Evidence, tab?: string) => {
    if (pending && pending.id !== e.id) {
      // a própria janela do laudo já explica o bloqueio; um aviso por cima cobriria as alternativas
      setOpen({ ev: pending });
      return;
    }
    sfx(e.interaction.kind === 'talk' ? 'papel' : 'pasta');
    if (hinted === e.id) setHinted(null);
    setNewIds((n) => n.filter((x) => x !== e.id));
    setAttention(false);
    setOpen({ ev: e, tab });
  };

  /** Depois de fechar uma pista: aponta o que foi liberado e, se a cena acabou, o próximo lugar. */
  const closeSheet = () => {
    const before = open?.ev.id;
    setOpen(null);
    if (!before || !session!.cases[data.id].laudos[before]?.done) return;
    window.setTimeout(() => {
      const cur = session!.cases[data.id];
      const unlocked = data.evidence.filter((e) => e.requires.includes(before) && isAvailable(e, cur.evidence) && !cur.evidence.includes(e.id));
      if (unlocked.length) {
        const inPanel = unlocked.some((e) => e.panel);
        const inScene = unlocked.some((e) => e.hotspots.some((h) => h.sceneId === sceneId));
        flash(inPanel && !inScene ? 'Nova pista liberada no painel de análise' : inScene ? 'Nova pista liberada no cenário' : 'Nova pista liberada', 'confirma');
      }
      if (pendingIn(sceneId) === 0) {
        setAttention(true);
        guideRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }, 120);
  };

  const runGuide = () => {
    const a = g.action;
    sfx('clique');
    setAttention(false);
    if (a.kind === 'laudo') {
      const ev = data.evidence.find((e) => e.id === a.evidence)!;
      setOpen({ ev });
    } else if (a.kind === 'pin') {
      if (a.scene !== sceneId) setSceneId(a.scene);
      setHinted(a.evidence);
      window.setTimeout(() => panoRef.current?.focusEvidence(a.evidence), 60);
    } else if (a.kind === 'panel') {
      setHinted(a.evidence);
      panelRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    } else if (a.kind === 'scene') {
      setSceneId(a.scene);
      // já destaca o primeiro alfinete da área nova
      const next = data.evidence.find((e) => evidenceState(e, p.evidence) === 'disponivel' && e.hotspots.some((h) => h.sceneId === a.scene));
      if (next) {
        setHinted(next.id);
        window.setTimeout(() => panoRef.current?.focusEvidence(next.id), 120);
      } else window.scrollTo({ top: 0, behavior: 'smooth' });
    } else goPhase('analise');
  };

  /** Toque numa pista do dossiê: registrada → revisão; disponível → mostra onde; bloqueada → explica. */
  const fromDossier = (e: Evidence) => {
    const st = evidenceState(e, p.evidence);
    if (st === 'registrada') return openEvidence(e);
    if (st === 'bloqueada') {
      const miss = missingRequirements(e, p.evidence);
      return flash(`A pista ${e.id} libera depois de ${miss.join(' e ')}.`, 'ouro');
    }
    if (e.panel) {
      setHinted(e.id);
      panelRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    const h = e.hotspots.find((x) => sceneUnlocked(data, x.sceneId, p.evidence)) ?? e.hotspots[0];
    if (h.sceneId !== sceneId) setSceneId(h.sceneId);
    setHinted(e.id);
    window.setTimeout(() => panoRef.current?.focusEvidence(e.id), 60);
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

  // Dica paga: só no quadro (ajuda científica). Orientação de navegação é gratuita.
  const confirmHint = () => {
    const h = nextHint(data, p, 'quadro');
    update((cp) => applyHint(cp, 'quadro'));
    setHint({ asking: false, text: h.text });
  };

  const confirmBoard = () => {
    const firstMistake = p.boardErrors === 0;
    const { progress, check } = submitBoard(p, data, p.attempt);
    updateCase(data.id, () => progress);
    if (check.correct) {
      sfx('acerto');
      setWrong([]);
      flash(`Sequência confirmada +${PTS.quadro}`, 'confirma');
      window.setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 200);
    } else {
      sfx('erro');
      // dificuldade: na primeira conferência errada o quadro só diz quantos estão certos
      setWrong(firstMistake ? [] : check.wrongPositions);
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

  const stepIndex = STEPS.findIndex((s) => s.id === phase);
  const total = data.evidence.length;

  // ---------------------------------------------------------------- blocos
  const header = (
    <header className="flex items-center gap-2">
      <BackButton onClick={() => setExitOpen(true)} label="Sair do caso" />
      <div className="min-w-0 flex-1">
        <p className="typed truncate text-brilho">Caso {data.number}</p>
        <h1 className="h-display line-clamp-2 text-xl leading-tight sm:text-2xl">{data.title}</h1>
      </div>
      <AudioSettings />
    </header>
  );

  // Placar fixo: etapas, cronômetro e pontos ficam visíveis enquanto a página rola.
  const hud = (
    <div
      className={`sticky top-0 z-30 -mx-4 flex items-center gap-2 border-b px-4 py-2 transition-colors duration-150 sm:gap-3 lg:-mx-8 lg:px-8 ${
        stuck ? 'border-papel/10 bg-mata shadow-[0_8px_20px_rgba(0,0,0,0.35)]' : 'border-transparent'
      }`}
      style={{ paddingTop: 'calc(var(--safe-top) + 8px)' }}
      data-hud
      data-stuck={stuck ? 'true' : undefined}
    >
      <div className="min-w-0 flex-1">
        <ol className="grid grid-cols-4 gap-1" aria-label="Etapas do caso">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex min-w-0 flex-col gap-1">
              <span className={`h-1.5 rounded-full ${i < stepIndex ? 'bg-confirma' : i === stepIndex ? 'bg-ouro' : 'bg-papel/15'}`} />
              <span className={`hidden truncate text-xs sm:block ${i === stepIndex ? 'font-bold text-papel' : 'text-papel/55'}`} aria-current={i === stepIndex ? 'step' : undefined}>
                {s.label}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-1 truncate text-xs sm:hidden" aria-hidden="true">
          <strong>{STEPS[stepIndex].label}</strong> <span className="num text-papel/60">{stepIndex + 1}/4</span>
        </p>
      </div>
      <CaseTimer startedAt={p.startedAt} endedAt={p.endedAt} parMs={data.parMs} />
      <ScoreTag score={score} streak={p.streak} />
    </div>
  );

  const counters = (
    <p className="num flex flex-wrap gap-x-3 gap-y-1 text-sm" data-counters>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-confirma" aria-hidden="true" /> {counts.registrada} registradas
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-ouro" aria-hidden="true" /> {counts.disponivel} {counts.disponivel === 1 ? 'disponível' : 'disponíveis'}
      </span>
      <span className="inline-flex items-center gap-1.5 text-papel/65">
        <Lock size={12} aria-hidden="true" /> {counts.bloqueada} {counts.bloqueada === 1 ? 'bloqueada' : 'bloqueadas'}
      </span>
    </p>
  );

  const guideCard = (
    <div
      ref={guideRef}
      className={`flex flex-col gap-2 rounded-[12px] p-3 transition ${attention ? 'bg-ouro text-breu ring-4 ring-brilho/60' : 'bg-floresta text-papel ring-1 ring-papel/15'}`}
      data-guide
      aria-live="polite"
    >
      <p className="flex items-start gap-2 text-base font-bold leading-snug">
        <Compass size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
        <span>
          <span className="block text-xs font-normal opacity-75">Próximo passo (orientação gratuita)</span>
          {g.text}
        </span>
      </p>
      <button
        type="button"
        onClick={runGuide}
        className={`btn min-h-[44px] text-base ${attention ? 'bg-breu text-papel' : 'btn-papel'}`}
        data-guide-action
      >
        {g.button}
      </button>
    </div>
  );

  const panel = panelItems.length > 0 && (
    <section
      ref={panelRef}
      className={`mesa flex flex-col gap-2 p-3 transition ${panelHasOpen ? 'ring-2 ring-brilho' : ''}`}
      aria-label="Painel de análise"
      data-panel
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="h-section text-base">Painel de análise</h2>
        {panelHasOpen && <span className="rounded-full bg-brilho px-2 py-0.5 text-xs font-bold text-breu">Pista disponível</span>}
      </div>
      <p className="text-xs text-papel/70">Exames feitos fora do cenário. Alguns só liberam depois de outras pistas.</p>
      {panelItems.map((e) => {
        const st = evidenceState(e, p.evidence);
        const Icon = PANEL_ICON[e.panel!.icon] ?? Microscope;
        const miss = missingRequirements(e, p.evidence);
        return (
          <button
            key={e.id}
            type="button"
            onClick={() => (st === 'bloqueada' ? fromDossier(e) : openEvidence(e))}
            className={`flex min-h-[52px] items-center gap-3 rounded-[10px] px-3 text-left text-sm font-bold transition ${
              st === 'registrada' ? 'bg-confirma/25 text-papel' : st === 'disponivel' ? `bg-papel text-tinta ${hinted === e.id ? 'ring-4 ring-brilho' : ''}` : 'bg-breu/40 text-papel/55'
            }`}
            data-panel-item={e.id}
            data-hinted={hinted === e.id && st === 'disponivel' ? 'true' : undefined}
            aria-label={`${e.panel!.label}: ${st === 'registrada' ? 'pista registrada' : st === 'disponivel' ? 'disponível' : `bloqueada, libera depois de ${miss.join(' e ')}`}`}
          >
            {st === 'bloqueada' ? <Lock size={16} aria-hidden="true" /> : <Icon size={18} aria-hidden="true" />}
            <span className="flex-1">
              {e.panel!.label}
              {st === 'bloqueada' && <span className="block text-xs font-normal">Libera depois de {miss.join(' e ')}</span>}
            </span>
            <span className={`text-xs ${st === 'disponivel' && newIds.includes(e.id) ? 'rounded-full bg-brilho px-2 py-0.5 text-breu' : 'typed opacity-70'}`}>
              {st === 'registrada' ? 'registrada' : st === 'disponivel' ? (newIds.includes(e.id) ? 'nova' : 'analisar') : 'bloqueada'}
            </span>
          </button>
        );
      })}
    </section>
  );

  const dossier = (
    <section className="mesa flex flex-col gap-3 p-3" aria-label="Dossiê do caso">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="h-section">Dossiê</h2>
        <span className="num text-sm text-papel/70">
          {counts.registrada} de {total}
        </span>
      </div>
      {counters}
      <p className="text-xs text-papel/65">Toque numa pista: registrada abre a revisão; disponível mostra onde está; bloqueada diz o que falta.</p>
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-7 lg:grid-cols-4">
        {data.evidence.map((e) => {
          const st = evidenceState(e, p.evidence);
          const rec = p.laudos[e.id];
          return (
            <li key={e.id}>
              <button
                type="button"
                onClick={() => fromDossier(e)}
                className={`relative flex w-full flex-col items-center rounded-[4px] p-1 pb-1.5 transition ${st === 'registrada' ? 'rotate-[-2deg] bg-white shadow-folha' : st === 'disponivel' ? 'bg-papel/90 ring-2 ring-ouro' : 'bg-breu/50'}`}
                aria-label={
                  st === 'registrada'
                    ? `Pista ${e.id}: ${e.title}${rec?.done ? (rec.correct ? ', laudo certo' : ', laudo errado') : ', laudo pendente'}`
                    : st === 'disponivel'
                      ? `Pista ${e.id} disponível: mostrar onde está`
                      : `Pista ${e.id} bloqueada: libera depois de ${missingRequirements(e, p.evidence).join(' e ')}`
                }
                data-dossier={e.id}
              >
                <span className="grid aspect-square w-full place-items-center overflow-hidden bg-[#efe8da]/90">
                  {st === 'registrada' ? (
                    <img src={e.image} alt="" className="max-h-full max-w-full object-contain" />
                  ) : st === 'disponivel' ? (
                    <span className="font-display text-2xl font-bold text-[#8e6f37]">?</span>
                  ) : (
                    <Lock size={16} className="text-tinta/35" />
                  )}
                </span>
                <span className={`typed mt-0.5 text-[11px] ${st === 'bloqueada' ? 'text-papel/50' : 'text-tinta'}`}>{e.id}</span>
                {st === 'registrada' && rec?.done && (
                  <span className={`absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full ring-2 ring-white ${rec.correct ? 'bg-confirma' : 'bg-carimbo'}`} aria-hidden="true" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );

  let main: JSX.Element;
  if (phase === 'investigacao') {
    main = (
      <div className="flex flex-col gap-3">
        {data.scenes.length > 1 && (
          <div className="flex gap-2" role="tablist" aria-label="Locais do caso">
            {data.scenes.map((s) => {
              const ok = sceneUnlocked(data, s.id, p.evidence);
              const n = ok ? pendingIn(s.id) : 0;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={s.id === sceneId}
                  onClick={() => {
                    if (!ok) return flash(`O ${s.name.toLowerCase()} libera depois da pista ${s.unlockAfter}.`);
                    sfx('transicao');
                    setSceneId(s.id);
                  }}
                  className={`flex min-h-[46px] items-center gap-1.5 rounded-[10px] px-4 font-display font-bold ${
                    s.id === sceneId ? 'bg-papel text-tinta' : ok ? 'bg-breu/50 text-papel' : 'bg-breu/30 text-papel/45'
                  }`}
                >
                  {!ok && <Lock size={14} aria-hidden="true" />} {s.name}
                  {ok && n > 0 && s.id !== sceneId && <span className="num grid h-5 min-w-[20px] place-items-center rounded-full bg-ouro px-1 text-xs text-breu">{n}</span>}
                  {!ok && <span className="text-xs font-normal">(após {s.unlockAfter})</span>}
                </button>
              );
            })}
          </div>
        )}
        <Panorama ref={panoRef} scene={scene} pins={pins} onPin={(pin) => openEvidence(evidenceOf(pin), pin.hotspot.tab)} maxHeight={520} />
        {guideCard}
        {!wide && panel}
        <Button onClick={() => goPhase('analise')} disabled={!done} icon={done ? <Microscope size={18} /> : <Lock size={16} />}>
          {done ? 'Ir para a análise' : total - counts.registrada > 0 ? `Faltam ${total - counts.registrada} ${total - counts.registrada === 1 ? 'pista' : 'pistas'} para a análise` : 'Responda o laudo pendente'}
        </Button>
        {!done && counts.registrada < total && (
          <p className="flex items-center justify-center gap-1 text-xs text-papel/60 lg:hidden" hidden={wide}>
            <ArrowDown size={14} aria-hidden="true" /> Dossiê com todas as pistas logo abaixo
          </p>
        )}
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
        {p.boardErrors === 1 && !p.boardSolved && (
          <p className="rounded-[10px] bg-carimbo/20 p-3 text-sm leading-snug">
            {data.challenge.wrongFeedback} Na próxima conferência errada, o quadro marca quais cartões estão fora do lugar.
          </p>
        )}
        {p.boardErrors > 1 && !p.boardSolved && <p className="rounded-[10px] bg-carimbo/20 p-3 text-sm leading-snug">{data.challenge.wrongFeedback}</p>}
        <Button variant="linha" icon={<Lightbulb size={18} />} onClick={() => setHint({ asking: true })}>
          Pedir dica científica ({PTS.dica})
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
      <div ref={hudSentinel} className="-mb-4 h-px" aria-hidden="true" />
      {hud}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0">{main}</div>
        <aside className="flex flex-col gap-3">
          {phase === 'investigacao' && wide && panel}
          {dossier}
        </aside>
      </div>

      <Toast message={toast?.msg ?? null} tone={toast?.tone} />

      {open && (
        <EvidenceSheet
          key={open.ev.id}
          evidence={open.ev}
          progress={p}
          seed={seed}
          initialTab={open.tab}
          onCollect={collect}
          onAnswer={answer}
          onFlag={(key, values) => update((cp) => ({ ...cp, flags: { ...cp.flags, [key]: values } }))}
          onClose={closeSheet}
        />
      )}

      <Sheet open={!!hint} onClose={() => setHint(null)} title={hint?.asking ? 'Usar uma dica científica?' : 'Dica da Dra. Vanessa'}>
        {hint?.asking ? (
          <div className="flex flex-col gap-4">
            <p>
              Esta dica ajuda a montar a sequência e custa <strong>{-PTS.dica} pontos</strong>. Os pontos do caso nunca ficam negativos.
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
        <Sheet open={archiveOpen} onClose={() => setArchiveOpen(false)} title={data.archive.title} label="Arquivo da Dra. Vanessa" tone="papel">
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
