import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Archive, Check, Microscope } from 'lucide-react';
import { CHARACTERS } from '../../data/characters';
import { audio } from '../../services/audio';
import type { CaseProgress, Evidence } from '../../types/game';
import { GameButton, Modal } from '../../components/ui';
import { DialogueBox } from '../dialogue/DialogueBox';
import { Didactic } from '../investigation/Didactic';
import { LensInspector } from '../investigation/LensInspector';

interface Props {
  evidence: Evidence | null;
  progress: CaseProgress;
  initialTab?: string;
  onCollect: (id: string) => void;
  onFlag: (key: string, values: string[]) => void;
  onClose: () => void;
}

/** Cartão revelado da evidência (também usado ao reler, sem nova pontuação). */
export function EvidenceReveal({ evidence, fresh }: { evidence: Evidence; fresh: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      {fresh && (
        <motion.p initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="font-title text-2xl font-extrabold uppercase text-arcade">
          Evidência coletada! <span className="text-cyan">+50</span>
        </motion.p>
      )}
      <motion.figure initial={{ rotate: -8, scale: 0.85, opacity: 0 }} animate={{ rotate: -2, scale: 1, opacity: 1 }} className="w-56 bg-white p-2.5 pb-3 shadow-card">
        <div className="grid aspect-square place-items-center overflow-hidden bg-paper">
          <img src={evidence.image} alt={evidence.imageAlt} className="max-h-full max-w-full object-contain" />
        </div>
        <figcaption className="mt-2 font-title text-lg font-bold uppercase text-forest">
          {evidence.id} · {evidence.title}
        </figcaption>
      </motion.figure>
      <p className="paper p-3 text-left text-[15px] font-semibold leading-snug">{evidence.text}</p>
    </div>
  );
}

/** Janela de evidência: executa a interação definida no roteiro e registra a descoberta. */
export function EvidenceModal({ evidence, progress, initialTab, onCollect, onFlag, onClose }: Props) {
  const [tab, setTab] = useState<string | undefined>(initialTab);
  const [justCollected, setJustCollected] = useState(false);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    setTab(initialTab);
    setJustCollected(false);
    setAnimated(false);
  }, [evidence?.id, initialTab]);

  useEffect(() => {
    // marca como lida a ficha aberta (prontuários do Caso 003)
    if (!evidence || evidence.interaction.kind !== 'records' || progress.evidence.includes(evidence.id)) return;
    const first = tab ?? evidence.interaction.animals[0].id;
    const opened = progress.flags[evidence.id] ?? [];
    if (!opened.includes(first)) onFlag(evidence.id, [...opened, first]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [evidence?.id, tab]);

  if (!evidence) return null;
  const collected = progress.evidence.includes(evidence.id);

  const collect = () => {
    if (collected) return;
    audio.play('descoberta');
    setJustCollected(true);
    onCollect(evidence.id);
  };

  const it = evidence.interaction;
  let body: JSX.Element;

  if (collected) {
    body = <EvidenceReveal evidence={evidence} fresh={justCollected} />;
  } else if (it.kind === 'talk') {
    body = (
      <DialogueBox
        lines={it.lines.map((text) => ({ speaker: it.speaker, text }))}
        onDone={collect}
        doneLabel={it.archiveLabel}
      />
    );
  } else if (it.kind === 'lens') {
    body = <LensInspector image={it.image} imageAlt={it.imageAlt} marker={it.marker} target={it.target} instruction={it.instruction} onFound={collect} />;
  } else if (it.kind === 'inspect') {
    body = (
      <div className="flex flex-col gap-3">
        {it.animation && animated ? (
          <Didactic kind={it.animation} />
        ) : (
          <div className="grid aspect-[16/10] place-items-center overflow-hidden rounded-2xl border-2 border-cream/20 bg-cream">
            <img src={it.image} alt={it.imageAlt} className="max-h-full max-w-full object-contain" />
          </div>
        )}
        {it.animation && !animated ? (
          <GameButton
            variant="secondary"
            icon={<Microscope size={20} />}
            sound="exame"
            onClick={() => setAnimated(true)}
          >
            {it.action}
          </GameButton>
        ) : (
          <GameButton icon={<Archive size={20} />} sound="exame" onClick={collect}>
            {it.animation ? 'Registrar evidência' : it.action}
          </GameButton>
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
    const all = it.animals.every((a) => opened.includes(a.id) || a.id === current.id);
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
              className={`flex min-h-[48px] flex-col items-center rounded-xl border-2 px-1 py-1.5 font-title font-bold uppercase ${a.id === current.id ? 'border-arcade bg-arcade/15 text-arcade' : 'border-cream/25 bg-graphite/70'}`}
            >
              {a.name}
              {(opened.includes(a.id) || a.id === current.id) && <Check size={14} aria-label="lida" />}
            </button>
          ))}
        </div>
        <article className="paper p-4">
          <div className="flex items-center gap-3 border-b border-graphite/15 pb-2">
            <img src={current.image} alt="" className="h-16 w-auto" />
            <div>
              <p className="kicker text-stamp">Prontuário veterinário</p>
              <h3 className="title text-2xl text-forest">{current.name}</h3>
            </div>
          </div>
          <dl className="mt-2 grid gap-1.5">
            {current.fields.map((f) => (
              <div key={f.label} className="flex justify-between gap-3 text-sm">
                <dt className="font-bold text-graphite/70">{f.label}</dt>
                <dd className="text-right font-extrabold">{f.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-[11px] font-bold uppercase text-stamp">Dados fictícios</p>
        </article>
        <p className="text-center text-sm font-bold">Fichas lidas: {new Set([...opened, current.id]).size}/3</p>
        <GameButton icon={<Archive size={20} />} onClick={collect} disabled={!all}>
          {all ? 'Registrar prontuários' : 'Leia as três fichas'}
        </GameButton>
      </div>
    );
  } else {
    const max = Math.max(...it.bars.map((b) => b.value));
    body = (
      <div className="flex flex-col gap-3">
        <div className="paper p-4">
          <p className="kicker text-stamp">Relatório comparativo · {it.unit}</p>
          <div className="mt-3 flex h-48 items-end justify-around gap-3" role="img" aria-label={it.bars.map((b) => `${b.label}: ${b.value} ${it.unit}`).join('; ')}>
            {it.bars.map((b, i) => (
              <div key={b.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="font-title text-2xl font-extrabold text-forest">{b.value}</span>
                <motion.div
                  className="w-full rounded-t-lg"
                  style={{ background: ['#9C4039', '#C6A05D', '#17634F'][i] }}
                  initial={{ height: 0 }}
                  animate={{ height: `${(b.value / max) * 100}%` }}
                  transition={{ duration: 0.9, delay: i * 0.15 }}
                />
                <img src={b.image} alt="" className="h-9 w-auto" />
                <span className="text-xs font-extrabold">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="rounded-xl border-2 border-stamp bg-stamp/15 p-3 text-sm font-bold">⚠ {it.note}</p>
        <GameButton icon={<Archive size={20} />} onClick={collect}>
          Registrar comparação
        </GameButton>
      </div>
    );
  }

  return (
    <Modal open onClose={onClose} title={collected ? evidence.title : evidence.panel?.label ?? evidence.hotspots[0]?.label ?? evidence.title} kicker={collected ? `Evidência ${evidence.id}` : 'Investigação'}>
      {it.kind === 'talk' && !collected && (
        <p className="mb-3 text-sm font-bold text-cream/80">Converse com {CHARACTERS[it.speaker]?.name.toLowerCase()} e arquive o relato.</p>
      )}
      {body}
    </Modal>
  );
}
