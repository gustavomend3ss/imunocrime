import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Archive, Check, Lock, Microscope, Search } from 'lucide-react';
import { CHARACTERS } from '../../data/characters';
import { audio } from '../../services/audio';
import type { CaseProgress, Evidence } from '../../types/game';
import { Button, Sheet } from '../../components/ui';
import { DialogueBox } from '../dialogue/DialogueBox';
import { Didactic } from '../investigation/Didactic';
import { LensInspector } from '../investigation/LensInspector';
import { QuestionCard, type LastOutcome } from '../quiz/QuestionCard';
import { PTS } from '../../utils/rules';

interface Props {
  evidence: Evidence | null;
  progress: CaseProgress;
  seed: string;
  initialTab?: string;
  onCollect: (id: string) => void;
  onAnswer: (ev: Evidence, pick: number) => LastOutcome | null;
  onFlag: (key: string, values: string[]) => void;
  onClose: () => void;
}

/** Foto da pista (polaroide) com o texto do roteiro. */
export function EvidencePhoto({ evidence, fresh }: { evidence: Evidence; fresh?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <motion.figure
        initial={fresh ? { rotate: -10, scale: 0.8, opacity: 0 } : false}
        animate={{ rotate: -3, scale: 1, opacity: 1 }}
        className="w-28 shrink-0 bg-white p-1.5 pb-2 shadow-folha sm:w-32"
      >
        <div className="grid aspect-square place-items-center overflow-hidden bg-[#efe8da]">
          <img src={evidence.image} alt={evidence.imageAlt} className="max-h-full max-w-full object-contain" />
        </div>
        <figcaption className="typed mt-1 text-center text-xs text-tinta">{evidence.id}</figcaption>
      </motion.figure>
      <div className="min-w-0">
        {fresh && (
          <p className="num font-display text-base font-bold text-confirma">
            Pista registrada +{PTS.pista}
          </p>
        )}
        <p className="text-base leading-snug">{evidence.text}</p>
      </div>
    </div>
  );
}

/** Janela da pista: interação do roteiro → registro → laudo (pergunta obrigatória). */
export function EvidenceSheet({ evidence, progress, seed, initialTab, onCollect, onAnswer, onFlag, onClose }: Props) {
  const [tab, setTab] = useState<string | undefined>(initialTab);
  const [fresh, setFresh] = useState(false);
  const [animated, setAnimated] = useState(false);
  const [last, setLast] = useState<LastOutcome | null>(null);
  const [lensFound, setLensFound] = useState(false);
  const [relook, setRelook] = useState(false);
  // aberta já com o laudo respondido = revisão (nada muda a pontuação)
  const [review] = useState(() => !!evidence && progress.evidence.includes(evidence.id) && !!progress.laudos[evidence.id]?.done);

  useEffect(() => {
    setTab(initialTab);
    setFresh(false);
    setAnimated(false);
    setLast(null);
    setLensFound(false);
    setRelook(false);
  }, [evidence?.id, initialTab]);

  useEffect(() => {
    // prontuários do Caso 003: marca como lida a ficha aberta
    if (!evidence || evidence.interaction.kind !== 'records' || progress.evidence.includes(evidence.id)) return;
    const first = tab ?? evidence.interaction.animals[0].id;
    const opened = progress.flags[evidence.id] ?? [];
    if (!opened.includes(first)) onFlag(evidence.id, [...opened, first]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [evidence?.id, tab]);

  if (!evidence) return null;
  const collected = progress.evidence.includes(evidence.id);
  const rec = progress.laudos[evidence.id];
  const laudoPending = collected && !rec?.done;

  const collect = () => {
    if (collected) return;
    audio.play('descoberta');
    setFresh(true);
    onCollect(evidence.id);
  };

  const pick = (i: number) => {
    const out = onAnswer(evidence, i);
    if (out) setLast(out);
  };

  const it = evidence.interaction;
  let body: JSX.Element;

  if (collected && relook && it.kind === 'lens') {
    // revisão da lupa: pode examinar de novo, sem registrar nem pontuar
    body = (
      <div className="flex flex-col gap-3 rounded-[12px] bg-floresta p-3 text-papel">
        <LensInspector image={it.image} imageAlt={it.imageAlt} marker={it.marker} target={it.target} instruction={it.instruction} alreadyFound />
        <Button variant="papel" onClick={() => setRelook(false)}>
          Voltar ao registro da pista
        </Button>
      </div>
    );
  } else if (collected) {
    body = (
      <div className="flex flex-col gap-4">
        {laudoPending && (
          <p className="flex items-start gap-2 rounded-[8px] bg-lamina/15 px-3 py-2 text-sm text-tinta" data-pending>
            <Lock size={16} className="mt-0.5 shrink-0 text-lamina" aria-hidden="true" />
            Responda o laudo para continuar. O cenário e as outras pistas ficam bloqueados até lá.
          </p>
        )}
        <EvidencePhoto evidence={evidence} fresh={fresh} />
        {it.kind === 'lens' && (
          <button type="button" onClick={() => setRelook(true)} className="flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-tinta/25 text-sm font-bold text-tinta">
            <Search size={16} aria-hidden="true" /> Examinar de novo com a lupa
          </button>
        )}
        <div className="border-t border-dashed border-tinta/25 pt-4">
          <p className="typed mb-2 text-lamina">Laudo da pista {evidence.id}</p>
          <QuestionCard question={evidence.laudo} record={rec} seed={`${seed}:${evidence.id}`} onPick={pick} last={last} review={review} />
        </div>
      </div>
    );
  } else if (it.kind === 'talk') {
    body = (
      <>
        <p className="mb-3 text-sm text-papel/75">Converse com {CHARACTERS[it.speaker]?.name.toLowerCase()} e arquive o relato.</p>
        <DialogueBox lines={it.lines.map((text) => ({ speaker: it.speaker, text }))} onDone={collect} doneLabel={it.archiveLabel} />
      </>
    );
  } else if (it.kind === 'lens') {
    body = (
      <div className="flex flex-col gap-3">
        <LensInspector
          image={it.image}
          imageAlt={it.imageAlt}
          marker={it.marker}
          target={it.target}
          instruction={it.instruction}
          onFound={() => {
            audio.play('exame');
            setLensFound(true);
          }}
        />
        <Button icon={<Archive size={20} />} onClick={collect} disabled={!lensFound} sound={null}>
          {lensFound ? 'Registrar evidência' : 'Encontre o parasito para registrar'}
        </Button>
      </div>
    );
  } else if (it.kind === 'inspect') {
    body = (
      <div className="flex flex-col gap-3">
        {it.animation && animated ? (
          <Didactic kind={it.animation} />
        ) : (
          <div className="grid aspect-[16/10] place-items-center overflow-hidden rounded-[10px] bg-papel p-2">
            <img src={it.image} alt={it.imageAlt} className="max-h-full max-w-full object-contain" />
          </div>
        )}
        {it.animation && !animated ? (
          <Button variant="papel" icon={<Microscope size={20} />} sound="exame" onClick={() => setAnimated(true)}>
            {it.action}
          </Button>
        ) : (
          <Button icon={<Archive size={20} />} sound="exame" onClick={collect}>
            {it.animation ? 'Registrar pista' : it.action}
          </Button>
        )}
      </div>
    );
  } else if (it.kind === 'records') {
    const opened = progress.flags[evidence.id] ?? [];
    const current = it.animals.find((a) => a.id === tab) ?? it.animals[0];
    const open = (id: string) => {
      audio.play('papel');
      setTab(id);
      if (!opened.includes(id)) onFlag(evidence.id, [...opened, id]);
    };
    const readSet = new Set([...opened, current.id]);
    const all = it.animals.every((a) => readSet.has(a.id));
    body = (
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Fichas dos bovinos">
          {it.animals.map((a) => (
            <button
              key={a.id}
              type="button"
              role="tab"
              aria-selected={a.id === current.id}
              onClick={() => open(a.id)}
              className={`flex min-h-[48px] items-center justify-center gap-1 rounded-[10px] px-1 font-display font-bold ${
                a.id === current.id ? 'bg-papel text-tinta' : 'bg-breu/50 text-papel'
              }`}
            >
              {a.name}
              {readSet.has(a.id) && <Check size={14} aria-label="lida" />}
            </button>
          ))}
        </div>
        <article className="folha p-4">
          <div className="flex items-center gap-3 border-b border-tinta/15 pb-2">
            <img src={current.image} alt="" className="h-16 w-auto" />
            <div>
              <p className="typed text-carimbo">Prontuário veterinário</p>
              <h3 className="h-display text-2xl">{current.name}</h3>
            </div>
          </div>
          <dl className="mt-2 grid gap-1.5">
            {current.fields.map((f) => (
              <div key={f.label} className="flex justify-between gap-3 text-sm">
                <dt className="text-tinta/70">{f.label}</dt>
                <dd className="text-right font-bold">{f.value}</dd>
              </div>
            ))}
          </dl>
          <p className="typed mt-2 text-xs text-carimbo">dados fictícios</p>
        </article>
        <p className="num text-center text-sm">Fichas lidas: {readSet.size} de 3</p>
        <Button icon={<Archive size={20} />} onClick={collect} disabled={!all}>
          {all ? 'Registrar prontuários' : 'Leia as três fichas'}
        </Button>
      </div>
    );
  } else {
    const max = Math.max(...it.bars.map((b) => b.value));
    body = (
      <div className="flex flex-col gap-3">
        <div className="folha p-4">
          <p className="typed text-carimbo">Relatório comparativo, em {it.unit}</p>
          <div className="mt-3 flex h-48 items-end justify-around gap-3" role="img" aria-label={it.bars.map((b) => `${b.label}: ${b.value} ${it.unit}`).join('; ')}>
            {it.bars.map((b, i) => (
              <div key={b.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="num font-display text-2xl font-extrabold">{b.value}</span>
                <motion.div
                  className="w-full rounded-t-[6px]"
                  style={{ background: ['#9C4039', '#C6A05D', '#2F6B4A'][i] }}
                  initial={{ height: 0 }}
                  animate={{ height: `${(b.value / max) * 100}%` }}
                  transition={{ duration: 0.9, delay: i * 0.15 }}
                />
                <img src={b.image} alt="" className="h-9 w-auto" />
                <span className="text-xs font-bold">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="rounded-[10px] bg-carimbo/20 p-3 text-sm">{it.note}</p>
        <Button icon={<Archive size={20} />} onClick={collect}>
          Registrar comparação
        </Button>
      </div>
    );
  }

  const title = collected ? evidence.title : evidence.panel?.label ?? evidence.hotspots[0]?.label ?? evidence.title;
  return (
    <Sheet
      open
      onClose={onClose}
      dismissible={!laudoPending}
      tone={collected ? 'papel' : 'mesa'}
      label={collected ? (review ? `Pista ${evidence.id} · revisão` : `Pista ${evidence.id}`) : 'Investigação'}
      title={title}
      footer={
        collected && rec?.done && !relook ? (
          <Button block onClick={onClose} data-autofocus>
            {review ? 'Voltar à investigação' : 'Continuar investigação'}
          </Button>
        ) : undefined
      }
    >
      {body}
    </Sheet>
  );
}
