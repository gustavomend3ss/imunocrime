import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Hand, Search } from 'lucide-react';

interface Props {
  image: string;
  imageAlt: string;
  marker: string;
  target: { x: number; y: number; r: number };
  instruction: string;
  /** Chamado uma vez, quando o parasito é localizado (não registra a pista sozinho). */
  onFound?: () => void;
  /** Já localizado antes (revisão): a lupa continua utilizável, sem nova descoberta. */
  alreadyFound?: boolean;
}

const ZOOM = 2.3;
const TUTORIAL_KEY = 'imunocrime:lupa-tutorial';

const tutorialSeen = () => {
  try {
    return localStorage.getItem(TUTORIAL_KEY) === '1';
  } catch {
    return false;
  }
};

/**
 * Lupa virtual. Arraste com o dedo (ou o mouse) sobre a imagem; tocar direto também move a lupa.
 * Teclado: setas movem, Enter examina. A lupa nunca sai da área visível e continua na tela
 * depois da descoberta: quem registra a pista é o botão abaixo dela.
 */
export function LensInspector({ image, imageAlt, marker, target, instruction, onFound, alreadyFound = false }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 320, h: 240 });
  const [pos, setPos] = useState({ x: 50, y: 28 });
  const [dragging, setDragging] = useState(false);
  const [found, setFound] = useState(alreadyFound);
  const [tutorial, setTutorial] = useState(() => !alreadyFound && !tutorialSeen());

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // ignora medidas zeradas (janela ainda abrindo ou oculta): com 0 px a lupa ia para NaN e sumia
    const measure = () => el.clientWidth > 0 && el.clientHeight > 0 && setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // diâmetro proporcional à área (cabe em telas de 320 px e não fica minúscula no computador)
  const lens = Math.round(Math.max(96, Math.min(150, size.w * 0.36)));
  // limites do centro da lupa, em %, para ela ficar sempre inteira dentro da imagem
  const minX = ((lens / 2) / size.w) * 100;
  const minY = ((lens / 2) / size.h) * 100;
  const clamp = useCallback(
    (p: { x: number; y: number }) => ({ x: Math.min(100 - minX, Math.max(minX, p.x)), y: Math.min(100 - minY, Math.max(minY, p.y)) }),
    [minX, minY],
  );

  const near = useCallback((p: { x: number; y: number }) => Math.hypot(p.x - target.x, (p.y - target.y) * (size.h / size.w)) <= target.r + 3, [target, size]);

  const discover = useCallback(() => {
    if (found) return;
    setFound(true);
    onFound?.();
  }, [found, onFound]);

  // Arrastando: basta a lupa passar sobre o parasito (antes exigia ~0,3 s parada em cima, e quem
  // varria a imagem com o dedo passava direto sem a descoberta acontecer).
  useEffect(() => {
    if (dragging && !found && near(pos)) discover();
  }, [dragging, pos, near, discover, found]);

  const dismissTutorial = () => {
    if (!tutorial) return;
    setTutorial(false);
    try {
      localStorage.setItem(TUTORIAL_KEY, '1');
    } catch {
      /* navegação privada: ignora */
    }
  };

  const toPct = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    return Number.isFinite(x) && Number.isFinite(y) ? clamp({ x, y }) : clamp(pos);
  };

  const onKey = (e: KeyboardEvent) => {
    const m: Record<string, [number, number]> = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] };
    if (m[e.key]) {
      e.preventDefault();
      dismissTutorial();
      setPos((p) => clamp({ x: p.x + m[e.key][0], y: p.y + m[e.key][1] }));
    } else if ((e.key === 'Enter' || e.key === ' ') && near(pos)) {
      e.preventDefault();
      discover();
    }
  };

  const shown = clamp(pos);
  const cx = (shown.x / 100) * size.w;
  const cy = (shown.y / 100) * size.h;
  const content = (
    <>
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-contain" draggable={false} />
      <img src={marker} alt="" draggable={false} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${target.x}%`, top: `${target.y}%`, width: `${target.r * 0.9}%` }} />
    </>
  );

  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-2 rounded-[10px] bg-breu/50 px-3 py-2 text-sm">
        <Search size={18} className="shrink-0 text-brilho" aria-hidden="true" /> {instruction}
      </p>
      <div
        ref={box}
        role="application"
        tabIndex={0}
        data-lens-area
        aria-label={`${imageAlt}. Arraste a lupa; no teclado, use as setas e Enter.`}
        className="relative aspect-[4/3] w-full touch-none select-none overflow-hidden rounded-[10px] bg-papel ring-1 ring-papel/20"
        style={{ WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture?.(e.pointerId);
          dismissTutorial();
          setDragging(true);
          setPos(toPct(e));
        }}
        onPointerMove={(e) => (dragging || e.pointerType === 'mouse') && setPos(toPct(e))}
        onPointerUp={(e) => {
          setDragging(false);
          e.currentTarget.releasePointerCapture?.(e.pointerId);
          if (near(toPct(e))) discover();
        }}
        onPointerCancel={() => setDragging(false)}
        onLostPointerCapture={() => setDragging(false)}
        onKeyDown={onKey}
      >
        <div className="absolute inset-0 opacity-90 blur-[2.5px] saturate-50">{content}</div>
        {found && (
          <motion.span
            className="pointer-events-none absolute rounded-full border-[3px] border-confirma"
            style={{ left: `${target.x}%`, top: `${target.y}%`, width: lens * 0.55, height: lens * 0.55, marginLeft: -(lens * 0.55) / 2, marginTop: -(lens * 0.55) / 2 }}
            animate={{ scale: [1, 1.25, 1], opacity: [1, 0.6, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            aria-hidden="true"
          />
        )}
        <div
          data-lens
          className={`pointer-events-none absolute overflow-hidden rounded-full border-[5px] ${found ? 'border-confirma' : 'border-ouro'} shadow-[0_0_0_3px_rgba(6,43,35,.8),0_6px_16px_rgba(0,0,0,.5)]`}
          style={{ width: lens, height: lens, left: cx - lens / 2, top: cy - lens / 2 }}
          aria-hidden="true"
        >
          <div className="absolute bg-papel" style={{ width: size.w * ZOOM, height: size.h * ZOOM, left: -(cx * ZOOM - lens / 2), top: -(cy * ZOOM - lens / 2) }}>
            {content}
          </div>
        </div>
        {tutorial && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center" aria-hidden="true">
            <span className="flex items-center gap-2 rounded-full bg-breu/85 px-4 py-2 text-sm font-bold text-papel shadow-folha">
              <motion.span animate={{ x: [-14, 14, -14] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
                <Hand size={20} />
              </motion.span>
              Arraste a lupa com o dedo
            </span>
          </div>
        )}
      </div>
      <p className={`flex min-h-[28px] items-center justify-center gap-2 text-center font-display text-base font-bold ${found ? 'text-brilho' : 'text-papel/70'}`} aria-live="polite">
        {found ? (
          <>
            <CheckCircle2 size={20} aria-hidden="true" /> Parasito localizado
          </>
        ) : (
          'Procure com calma: a lupa amplia 2,3 vezes.'
        )}
      </p>
    </div>
  );
}
