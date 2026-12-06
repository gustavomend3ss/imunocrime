import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { A } from '../../data/assets';
import type { DidacticKind } from '../../types/game';

interface Frame {
  caption: string;
  render: () => JSX.Element;
}

const img = (src: string, cls = '', alt = '') => <img src={src} alt={alt} className={cls} draggable={false} />;

/** Animações didáticas simples (modelos simplificados, sem representar eliminação garantida). */
const FRAMES: Record<DidacticKind, Frame[]> = {
  pele: [
    { caption: 'Pele intacta: a barreira física protege o organismo.', render: () => img(A.diagrams.peleCarrapato, 'h-full w-full object-cover saturate-50', 'Pele') },
    {
      caption: 'Fixação: o carrapato se prende e agride a barreira.',
      render: () => (
        <div className="relative h-full w-full">
          {img(A.diagrams.peleCarrapato, 'h-full w-full object-cover')}
          <motion.div className="absolute left-1/2 top-[10%] w-1/4 -translate-x-1/2" initial={{ y: -40 }} animate={{ y: 0 }} transition={{ duration: 0.8 }}>
            {img(A.evidence.carrapato, 'w-full')}
          </motion.div>
        </div>
      ),
    },
    {
      caption: 'Área avermelhada: sinais de inflamação local.',
      render: () => (
        <div className="relative h-full w-full">
          {img(A.diagrams.peleCarrapato, 'h-full w-full object-cover')}
          <motion.div className="absolute inset-x-[25%] top-[30%] h-[45%] rounded-full bg-stamp/50 blur-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }} />
        </div>
      ),
    },
    {
      caption: 'Células de defesa se aproximam do local da lesão.',
      render: () => (
        <div className="relative h-full w-full">
          {img(A.diagrams.inflamacao, 'h-full w-full object-cover')}
          {[A.immunology.eosinofilo, A.immunology.basofilo].map((c, i) => (
            <motion.div key={c} className="absolute w-[16%]" style={{ left: `${20 + i * 45}%` }} initial={{ top: '78%' }} animate={{ top: '28%' }} transition={{ duration: 1.6, delay: i * 0.3, repeat: Infinity, repeatDelay: 0.8 }}>
              {img(c, 'w-full')}
            </motion.div>
          ))}
        </div>
      ),
    },
  ],
  celulas: [
    {
      caption: 'Componentes do parasito e sinais de dano são reconhecidos pela imunidade inata.',
      render: () => (
        <div className="relative h-full w-full">
          {img(A.diagrams.inflamacao, 'h-full w-full object-cover')}
          {[A.immunology.eosinofilo, A.immunology.basofilo, A.immunology.eosinofilo].map((c, i) => (
            <motion.div key={i} className="absolute w-[15%]" style={{ left: `${12 + i * 32}%` }} initial={{ top: '80%', opacity: 0.4 }} animate={{ top: '25%', opacity: 1 }} transition={{ duration: 1.8, delay: i * 0.35, repeat: Infinity, repeatDelay: 0.6 }}>
              {img(c, 'w-full')}
            </motion.div>
          ))}
        </div>
      ),
    },
  ],
  degranulacao: [
    {
      caption: 'Mastócito com IgE ligada à superfície (animal sensibilizado).',
      render: () => (
        <div className="relative grid h-full w-full place-items-center bg-cream">
          {img(A.immunology.mastocito, 'w-1/2')}
          {[0, 1, 2].map((i) => (
            <div key={i} className="absolute w-[11%]" style={{ left: `${30 + i * 15}%`, top: '8%' }}>
              {img(A.immunology.ige, 'w-full rotate-180')}
            </div>
          ))}
        </div>
      ),
    },
    {
      caption: 'Nova exposição: antígenos da saliva da pulga se aproximam e ligam-se à IgE.',
      render: () => (
        <div className="relative grid h-full w-full place-items-center bg-cream">
          {img(A.immunology.mastocito, 'w-1/2')}
          <motion.div className="absolute w-[22%]" style={{ left: '39%' }} initial={{ top: '-20%' }} animate={{ top: '4%' }} transition={{ duration: 1.2 }}>
            {img(A.immunology.antigenos, 'w-full')}
          </motion.div>
        </div>
      ),
    },
    {
      caption: 'Ativação e degranulação: liberação de mediadores inflamatórios (modelo simplificado do tipo I).',
      render: () => (
        <div className="relative grid h-full w-full place-items-center bg-cream">
          {img(A.immunology.mastocitoDegranulando, 'w-3/4')}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <motion.div key={i} className="absolute w-[10%]" style={{ left: '50%', top: '45%' }} initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: Math.cos(i) * 120, y: Math.sin(i) * 80, opacity: 0 }} transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.12 }}>
              {img(A.immunology.mediadores, 'w-full')}
            </motion.div>
          ))}
        </div>
      ),
    },
  ],
  bm86: [
    { caption: '1. A vacina apresenta o antígeno Bm86 ao organismo do bovino.', render: () => <div className="grid h-full w-full place-items-center bg-cream">{img(A.objects.frasco, 'h-3/4')}</div> },
    { caption: '2–3. Resposta adaptativa: são produzidos anticorpos específicos que circulam no sangue.', render: () => <div className="flex h-full w-full items-center justify-center gap-4 bg-cream">{img(A.immunology.linfocitoB, 'w-1/3')}<motion.div animate={{ scale: [1, 1.12, 1] }} transition={{ repeat: Infinity, duration: 1.4 }}>{img(A.immunology.igg, 'w-24')}</motion.div></div> },
    { caption: '4. Durante a alimentação, o carrapato ingere sangue com os anticorpos.', render: () => <div className="grid h-full w-full place-items-center bg-cream">{img(A.evidence.carrapato, 'h-2/3')}</div> },
    { caption: '5–6. No intestino do carrapato, os anticorpos podem interagir com Bm86 e prejudicar o parasito (efeito possível, não garantido).', render: () => img(A.diagrams.vacinaBm86, 'h-full w-full object-contain bg-cream') },
  ],
};

export function Didactic({ kind, auto = true }: { kind: DidacticKind; auto?: boolean }) {
  const frames = FRAMES[kind];
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!auto || frames.length < 2) return;
    const id = window.setTimeout(() => setI((x) => (x + 1) % frames.length), 3600);
    return () => window.clearTimeout(id);
  }, [i, auto, frames.length]);
  const f = frames[i];
  return (
    <figure className="flex flex-col gap-2">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border-2 border-cream/25 bg-cream">
        <AnimatePresence mode="wait">
          <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
            {f.render()}
          </motion.div>
        </AnimatePresence>
        <span className="absolute right-2 top-2 rounded bg-night/80 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-cream">Ilustração didática</span>
      </div>
      <figcaption className="min-h-[44px] text-sm font-semibold leading-snug text-cream/90">{f.caption}</figcaption>
      {frames.length > 1 && (
        <div className="flex items-center justify-between">
          <button type="button" className="icon-btn" onClick={() => setI((i - 1 + frames.length) % frames.length)} aria-label="Etapa anterior">
            <ChevronLeft size={22} />
          </button>
          <div className="flex gap-1.5" aria-label={`Etapa ${i + 1} de ${frames.length}`}>
            {frames.map((_, k) => (
              <span key={k} className={`h-2 rounded-full ${k === i ? 'w-6 bg-arcade' : 'w-2 bg-cream/30'}`} />
            ))}
          </div>
          <button type="button" className="icon-btn" onClick={() => setI((i + 1) % frames.length)} aria-label="Próxima etapa">
            <ChevronRight size={22} />
          </button>
        </div>
      )}
    </figure>
  );
}
