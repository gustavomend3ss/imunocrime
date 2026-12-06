import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, ChevronLeft, ClipboardList, FlaskConical, Lightbulb, Lock, Microscope, Trophy } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { preloadImages } from '../data/assets';
import { caseImages, getCase } from '../data/cases';
import { GameButton, Modal, Toast } from '../components/ui';
import { AudioSettings } from '../components/AudioSettings';
import { DialogueBox } from '../features/dialogue/DialogueBox';
import { EvidenceModal } from '../features/evidence/EvidenceModal';
import { Didactic } from '../features/investigation/Didactic';
import { SceneView } from '../features/investigation/SceneView';
import { SequenceBoard } from '../features/investigation/SequenceBoard';
import { CaseTimer } from '../features/timer/CaseTimer';
import type { Evidence, Hotspot } from '../types/game';
import { boardUnlocked, caseScore, checkSequence, isAvailable, nextHint, POINTS } from '../utils/rules';

export function Investigation() {
  const { caseId, session, updateCase, solve, go, sfx, track } = useGame();
  const data = getCase(caseId!);
  const p = session!.cases[data.id];
  const [sceneId, setSceneId] = useState(data.scenes[0].id);
  const [open, setOpen] = useState<{ ev: Evidence; tab?: string } | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [hint, setHint] = useState<{ asking: boolean; text?: string } | null>(null);
  const [hinted, setHinted] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [solving, setSolving] = useState(false);

  const scene = data.scenes.find((s) => s.id === sceneId)!;
  const phase = p.boardOpened ? (p.analysisSeen ? 'quadro' : 'analise') : 'investigacao';
  const score = caseScore(p);
  const allFound = boardUnlocked(data, p);
  const availableIds = data.evidence.filter((e) => isAvailable(e, p.evidence)).map((e) => e.id).join(',');
  const prevAvail = useRef(availableIds);

  useEffect(() => {
    track(phase === 'investigacao' ? scene.ambience : 'trilha');
  }, [phase, scene.ambience, track]);

  // Avisa quando uma nova pista é liberada pelas condições do roteiro
  useEffect(() => {
    if (prevAvail.current !== availableIds && availableIds.length > prevAvail.current.length) {
      sfx('notificacao');
      flash('Nova pista disponível!');
    }
    prevAvail.current = availableIds;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availableIds]);

  useEffect(() => {
    if (allFound && data.nextCaseId) preloadImages(caseImages(getCase(data.nextCaseId)));
  }, [allFound, data.nextCaseId]);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 1800);
  };

  const spots = useMemo(
    () =>
      data.evidence.flatMap((e) =>
        isAvailable(e, p.evidence) ? e.hotspots.filter((h) => h.sceneId === sceneId).map((h) => ({ evidence: e, hotspot: h, found: p.evidence.includes(e.id) })) : [],
      ),
    [data, p.evidence, sceneId],
  );
  const panelItems = data.evidence.filter((e) => e.panel);
  const panelPending = panelItems.filter((e) => isAvailable(e, p.evidence) && !p.evidence.includes(e.id)).length;

  const openSpot = (e: Evidence, h?: Hotspot) => {
    sfx(e.interaction.kind === 'talk' ? 'papel' : 'pasta');
    setHinted(null);
    setOpen({ ev: e, tab: h?.tab });
  };

  const collect = (id: string) => {
    updateCase(data.id, (cp) => (cp.evidence.includes(id) ? cp : { ...cp, evidence: [...cp.evidence, id] }));
    flash(`Evidência coletada +${POINTS.evidence}`);
  };

  const askHint = () => {
    sfx('notificacao');
    setHint({ asking: true });
  };

  const confirmHint = () => {
    const boardHints = p.flags.boardHints ?? [];
    const h = nextHint(data, p, phase === 'quadro' ? 'quadro' : 'investigacao', boardHints.length);
    updateCase(data.id, (cp) => ({ ...cp, hints: cp.hints + 1, flags: phase === 'quadro' ? { ...cp.flags, boardHints: [...(cp.flags.boardHints ?? []), h.text] } : cp.flags }));
    setHint({ asking: false, text: h.text });
    if (h.target) {
      const ev = data.evidence.find((e) => e.id === h.target);
      const sc = ev?.hotspots[0]?.sceneId;
      if (sc && sc !== sceneId) setSceneId(sc);
      setHinted(h.target);
    }
  };

  const confirmBoard = () => {
    const r = checkSequence(data.challenge.solution, p.attempt);
    const fresh = r.relations.filter((x) => !p.relationsScored.includes(x));
    if (r.correct) {
      sfx('acerto');
      setWrong([]);
      setFeedback({ ok: true, text: 'Sequência correta! Mecanismo reconstruído.' });
      updateCase(data.id, (cp) => ({ ...cp, relationsScored: [...cp.relationsScored, ...fresh] }));
      setSolving(true);
      window.setTimeout(() => {
        solve(data.id);
        go('solved', data.id);
      }, 1300);
      return;
    }
    sfx('erro');
    setWrong(r.wrongPositions);
    updateCase(data.id, (cp) => ({ ...cp, errors: cp.errors + 1, relationsScored: [...cp.relationsScored, ...fresh] }));
    const bonus = fresh.length ? ` Você ganhou +${fresh.length * POINTS.relation} por ${fresh.length === 1 ? 'uma relação correta' : `${fresh.length} relações corretas`}.` : '';
    setFeedback({ ok: false, text: `${data.challenge.wrongFeedback} (${r.rightCount} de ${r.wrongPositions.length + r.rightCount} cartões na posição certa; ${POINTS.error} pontos.)${bonus}` });
  };

  return (
    <div className="page gap-3">
      {/* HUD */}
      <header className="sticky top-0 z-30 -mx-4 flex items-center justify-between gap-2 bg-night/90 px-3 py-2 backdrop-blur-sm" style={{ paddingTop: 'calc(var(--safe-top) + 8px)' }}>
        <button type="button" className="icon-btn" onClick={() => setExitOpen(true)} aria-label="Sair do caso">
          <ChevronLeft size={24} />
        </button>
        <div className="flex flex-1 flex-wrap items-center justify-center gap-1.5">
          <CaseTimer startedAt={p.startedAt} endedAt={p.endedAt} />
          <span className="chip chip-gold" aria-label={`${score} pontos`}>
            <Trophy size={18} className="text-arcade" aria-hidden="true" />
            <span className="tabular-nums">{score}</span>
          </span>
        </div>
        <AudioSettings />
      </header>

      <div className="flex items-center justify-between">
        <div>
          <p className="kicker">Caso {data.number} · {data.location}</p>
          <h1 className="title text-3xl text-cream">{data.title}</h1>
        </div>
        <span className="chip" aria-label={`${p.evidence.length} de ${data.evidence.length} evidências`}>
          <ClipboardList size={18} className="text-cyan" aria-hidden="true" /> {p.evidence.length}/{data.evidence.length}
        </span>
      </div>

      {phase === 'investigacao' && (
        <>
          {data.scenes.length > 1 && (
            <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Locais">
              {data.scenes.map((s) => {
                const locked = s.unlockAfter && !p.evidence.includes(s.unlockAfter);
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={s.id === sceneId}
                    disabled={!!locked}
                    onClick={() => {
                      sfx('transicao');
                      setSceneId(s.id);
                    }}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 font-title text-lg font-bold uppercase ${
                      s.id === sceneId ? 'border-arcade bg-arcade text-night' : 'border-cyan/40 bg-graphite/70 text-cream'
                    } disabled:opacity-50`}
                  >
                    {locked && <Lock size={16} aria-hidden="true" />} {s.name}
                    {locked && <span className="sr-only">(bloqueado: colete o registro de vacinação)</span>}
                  </button>
                );
              })}
            </div>
          )}

          <SceneView scene={scene} spots={spots} hinted={hinted} onSpot={openSpot} />
          <p className="-mt-1 text-center text-sm font-bold text-cream/80">Toque nos pontos de interesse para coletar evidências.</p>

          <div className={`grid gap-2 ${data.archive ? 'grid-cols-3' : 'grid-cols-2'}`}>
            {panelItems.length > 0 && (
              <button type="button" onClick={() => { sfx('pasta'); setPanelOpen(true); }} className={`btn btn-secondary relative min-h-[52px] px-2 text-base ${hinted && panelItems.some((e) => e.id === hinted) ? 'shadow-glow' : ''}`}>
                <Microscope size={20} aria-hidden="true" /> Análise
                {panelPending > 0 && <span className="absolute -right-1 -top-2 grid h-6 min-w-6 place-items-center rounded-full bg-arcade px-1 text-sm text-night">{panelPending}</span>}
              </button>
            )}
            {data.archive && (
              <button type="button" onClick={() => { sfx('pasta'); setArchiveOpen(true); }} className="btn btn-ghost min-h-[52px] px-2 text-base">
                <BookOpen size={20} aria-hidden="true" /> Arquivo
              </button>
            )}
            <button type="button" onClick={askHint} className="btn btn-ghost min-h-[52px] px-2 text-base" disabled={allFound}>
              <Lightbulb size={20} className="text-arcade" aria-hidden="true" /> Dica
            </button>
          </div>

          <section aria-label="Pistas coletadas" className="panel p-3">
            <p className="kicker mb-2 flex items-center justify-between">
              <span>Pistas coletadas</span>
              <span className="text-cream">{p.evidence.length}/{data.evidence.length}</span>
            </p>
            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${data.evidence.length}, minmax(0, 1fr))` }}>
              {data.evidence.map((e) => {
                const got = p.evidence.includes(e.id);
                return (
                  <button key={e.id} type="button" className={`slot ${got ? 'border-cyan/70 bg-cream' : ''}`} disabled={!got} onClick={() => got && openSpot(e)} aria-label={got ? `Reler evidência ${e.title}` : 'Evidência não encontrada'}>
                    {got ? <img src={e.image} alt="" className="h-full w-full object-contain p-0.5" /> : <span className="title text-2xl text-cream/40">?</span>}
                  </button>
                );
              })}
            </div>
          </section>

          <GameButton
            block
            variant={allFound ? 'primary' : 'locked'}
            icon={allFound ? <FlaskConical size={22} /> : <Lock size={20} />}
            disabled={!allFound}
            sound="transicao"
            onClick={() => updateCase(data.id, (cp) => ({ ...cp, boardOpened: true }))}
            className="min-h-[60px] text-2xl"
          >
            {allFound ? 'Quadro de evidências' : `Quadro bloqueado ${p.evidence.length}/${data.evidence.length}`}
          </GameButton>
        </>
      )}

      {phase === 'analise' && (
        <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-4">
          <p className="kicker">Cena 03 · Análise com Helena</p>
          <Didactic kind={data.analysis.animation} />
          <p className="text-xs font-bold uppercase text-cream/70">{data.analysis.caption}</p>
          <DialogueBox lines={data.analysis.lines} doneLabel="Ir para o quadro" onDone={() => updateCase(data.id, (cp) => ({ ...cp, analysisSeen: true }))} />
        </motion.section>
      )}

      {phase === 'quadro' && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="kicker">Cena 04 · Quadro de evidências</p>
            <button type="button" onClick={askHint} className="btn btn-ghost min-h-[44px] px-3 text-base" disabled={solving}>
              <Lightbulb size={18} className="text-arcade" aria-hidden="true" /> Dica
            </button>
          </div>
          <SequenceBoard
            challenge={data.challenge}
            attempt={p.attempt}
            locked={solving}
            wrong={wrong}
            onChange={(a) => {
              setWrong([]);
              setFeedback(null);
              updateCase(data.id, (cp) => ({ ...cp, attempt: a }));
            }}
            onConfirm={confirmBoard}
          />
          {feedback && (
            <motion.div initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} role="status" className={`rounded-2xl border-2 p-3 text-sm font-bold ${feedback.ok ? 'border-cyan bg-leaf/40' : 'border-stamp bg-stamp/20'}`}>
              {feedback.text}
            </motion.div>
          )}
          <button type="button" className="text-sm font-bold text-cream/70 underline" onClick={() => updateCase(data.id, (cp) => ({ ...cp, boardOpened: false }))}>
            Voltar ao cenário e reler as pistas
          </button>
        </section>
      )}

      <EvidenceModal
        evidence={open?.ev ?? null}
        initialTab={open?.tab}
        progress={p}
        onCollect={collect}
        onFlag={(k, v) => updateCase(data.id, (cp) => ({ ...cp, flags: { ...cp.flags, [k]: Array.from(new Set(v)) } }))}
        onClose={() => setOpen(null)}
      />

      <Modal open={panelOpen} onClose={() => setPanelOpen(false)} title="Painel de análise" kicker="Laboratório">
        <div className="flex flex-col gap-2">
          {panelItems.map((e) => {
            const avail = isAvailable(e, p.evidence);
            const got = p.evidence.includes(e.id);
            return (
              <button
                key={e.id}
                type="button"
                disabled={!avail}
                onClick={() => {
                  setPanelOpen(false);
                  openSpot(e);
                }}
                className={`flex min-h-[64px] items-center gap-3 rounded-2xl border-2 p-2 text-left ${got ? 'border-cyan/60 bg-leaf/30' : avail ? 'border-arcade bg-graphite/70' : 'border-cream/15 bg-graphite/40 opacity-60'} ${hinted === e.id ? 'shadow-glow' : ''}`}
              >
                <img src={e.image} alt="" className={`h-12 w-12 rounded-lg bg-cream object-contain p-1 ${avail ? '' : 'blur-[3px] grayscale'}`} />
                <span className="flex-1">
                  <strong className="block font-title text-lg font-bold uppercase">{e.panel!.label}</strong>
                  <span className="text-sm text-cream/75">{got ? 'Evidência coletada — toque para reler' : avail ? 'Disponível para análise' : `Bloqueado: precisa de ${e.requires.join(' e ')}`}</span>
                </span>
                {!avail && <Lock size={18} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </Modal>

      {data.archive && (
        <Modal open={archiveOpen} onClose={() => setArchiveOpen(false)} title={data.archive.title} kicker="Arquivo científico · consulta opcional" tone="paper">
          <div className="flex flex-col gap-2">
            {data.archive.entries.map((a) => (
              <div key={a.code} className="flex gap-3 rounded-xl border border-graphite/15 bg-white/60 p-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest font-title text-lg font-extrabold text-arcade">{a.code}</span>
                <div>
                  <strong className="font-title text-lg uppercase text-forest">{a.title}</strong>
                  <p className="text-sm font-semibold">{a.text}</p>
                </div>
              </div>
            ))}
            <p className="mt-2 rounded-xl bg-forest p-3 text-sm font-semibold text-cream">
              <strong className="text-arcade">Dra. Helena:</strong> “{data.archive.helena}”
            </p>
            <p className="text-xs font-bold text-graphite/70">Esta consulta não é obrigatória, não gera bônus e não pausa o cronômetro.</p>
          </div>
        </Modal>
      )}

      <Modal
        open={!!hint}
        onClose={() => setHint(null)}
        title={hint?.asking ? 'Pedir uma dica?' : 'Dica'}
        kicker={phase === 'quadro' ? 'Quadro de evidências' : 'Investigação'}
        footer={
          hint?.asking ? (
            <div className="grid grid-cols-2 gap-2">
              <GameButton variant="ghost" onClick={() => setHint(null)}>Cancelar</GameButton>
              <GameButton onClick={confirmHint}>Usar dica</GameButton>
            </div>
          ) : (
            <GameButton block variant="secondary" onClick={() => setHint(null)}>Entendi</GameButton>
          )
        }
      >
        {hint?.asking ? (
          <p className="font-semibold">Cada dica custa <strong className="text-arcade">50 pontos</strong>. As dicas ensinam o caminho, sem entregar a solução de uma vez.</p>
        ) : (
          <p className="flex gap-3 text-[15.5px] font-semibold">
            <Lightbulb size={24} className="shrink-0 text-arcade" aria-hidden="true" /> {hint?.text}
          </p>
        )}
      </Modal>

      <Modal
        open={exitOpen}
        onClose={() => setExitOpen(false)}
        title="Sair do caso?"
        footer={
          <div className="grid grid-cols-2 gap-2">
            <GameButton variant="ghost" onClick={() => setExitOpen(false)}>Ficar</GameButton>
            <GameButton variant="secondary" onClick={() => go('cases')}>Sair</GameButton>
          </div>
        }
      >
        <p className="font-semibold">Seu progresso fica salvo. O cronômetro deste caso continua contando até você solucioná-lo.</p>
      </Modal>

      <Toast message={toast} />
    </div>
  );
}
