import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Search } from 'lucide-react';

interface Props {
  image: string;
  imageAlt: string;
  marker: string;
  target: { x: number; y: number; r: number };
  instruction: string;
  onFound: () => void;
}

const LENS = 130;
const ZOOM = 2.3;

/**
 * Lupa virtual: arraste (ou toque) para ampliar. Alternativas: tocar direto no ponto e,
 * no teclado, setas para mover e Enter para examinar.
 */
export function LensInspector({ image, imageAlt, marker, target, instruction, onFound }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 300, h: 300 });
  const [pos, setPos] = useState({ x: 50, y: 30 });
  const [dragging, setDragging] = useState(false);
  const [found, setFound] = useState(false);
  const dwell = useRef<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const near = useCallback((p: { x: number; y: number }) => Math.hypot(p.x - target.x, (p.y - target.y) * (size.h / size.w)) <= target.r, [target, size]);

  const reveal = useCallback(() => {
    if (found) return;
    setFound(true);
    window.setTimeout(onFound, 450);
  }, [found, onFound]);

  useEffect(() => {
    if (!dragging || found) return;
    const id = window.setInterval(() => {
      if (near(pos)) {
        dwell.current = (dwell.current ?? 0) + 1;
        if (dwell.current >= 3) reveal();
      } else dwell.current = 0;
    }, 100);
    return () => window.clearInterval(id);
  }, [dragging, pos, near, reveal, found]);

  const toPct = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return { x: Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)), y: Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)) };
  };

  const onKey = (e: KeyboardEvent) => {
    const m: Record<string, [number, number]> = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] };
    if (m[e.key]) {
      e.preventDefault();
      setPos((p) => ({ x: Math.min(100, Math.max(0, p.x + m[e.key][0])), y: Math.min(100, Math.max(0, p.y + m[e.key][1])) }));
    } else if ((e.key === 'Enter' || e.key === ' ') && near(pos)) {
      e.preventDefault();
      reveal();
    }
  };

  const cx = (pos.x / 100) * size.w;
  const cy = (pos.y / 100) * size.h;
  const content = (
    <>
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-contain" draggable={false} />
      <img
        src={marker}
        alt=""
        draggable={false}
        className="absolute -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${target.x}%`, top: `${target.y}%`, width: `${target.r * 0.9}%` }}
      />
    </>
  );

  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-2 rounded-xl bg-graphite/70 px-3 py-2 text-sm font-bold">
        <Search size={18} className="shrink-0 text-arcade" aria-hidden="true" /> {instruction}
      </p>
      <div
        ref={box}
        role="application"
        tabIndex={0}
        aria-label={`${imageAlt}. Arraste a lupa; no teclado, use as setas e Enter.`}
        className="relative aspect-[4/3] w-full touch-none select-none overflow-hidden rounded-2xl border-2 border-cream/20 bg-paper"
        onPointerDown={(e) => {
          (e.target as Element).setPointerCapture?.(e.pointerId);
          setDragging(true);
          setPos(toPct(e));
        }}
        onPointerMove={(e) => (dragging || e.pointerType === 'mouse') && setPos(toPct(e))}
        onPointerUp={(e) => {
          setDragging(false);
          if (near(toPct(e))) reveal();
        }}
        onPointerCancel={() => setDragging(false)}
        onKeyDown={onKey}
      >
        <div className="absolute inset-0 opacity-90 blur-[2.5px] saturate-50">{content}</div>
        <div
          className={`pointer-events-none absolute overflow-hidden rounded-full border-[5px] ${found ? 'border-cyan' : 'border-arcade'} shadow-[0_0_0_3px_rgba(6,43,35,.8),0_6px_16px_rgba(0,0,0,.5)]`}
          style={{ width: LENS, height: LENS, left: cx - LENS / 2, top: cy - LENS / 2 }}
          aria-hidden="true"
        >
          <div className="absolute bg-paper" style={{ width: size.w * ZOOM, height: size.h * ZOOM, left: -(cx * ZOOM - LENS / 2), top: -(cy * ZOOM - LENS / 2) }}>
            {content}
          </div>
        </div>
      </div>
      {found && <p className="text-center font-title text-xl font-bold uppercase text-cyan">Parasito localizado!</p>}
    </div>
  );
}
