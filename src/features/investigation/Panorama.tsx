import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, ChevronLeft, ChevronRight, FileText, Hand, MessageCircle, MoveHorizontal, Search } from 'lucide-react';
import { ratioOf } from '../../data/ratios';
import type { Hotspot, Scene } from '../../types/game';

export interface PinView {
  key: string;
  evidenceId: string;
  hotspot: Hotspot;
  found: boolean;
  hinted: boolean;
  isNew: boolean;
  label: string;
}

interface Props {
  scene: Scene;
  pins: PinView[];
  onPin: (p: PinView) => void;
  maxHeight?: number;
  minHeight?: number;
}

export interface PanoramaHandle {
  /** Rola o cenário até o alfinete da pista indicada. */
  focusEvidence: (evidenceId: string) => void;
}

const ICON = { lupa: Search, toque: Hand, fala: MessageCircle, documento: FileText } as const;
const VERB = { lupa: 'Lupa', toque: 'Examinar', fala: 'Conversar', documento: 'Ler' } as const;

/**
 * Cenário panorâmico mostrado inteiro, na proporção original (sem recorte). Em telas estreitas
 * o jogador arrasta para os lados; um minimapa abaixo mostra onde estão os alfinetes.
 */
export const Panorama = forwardRef<PanoramaHandle, Props>(function Panorama({ scene, pins, onPin, maxHeight = 440, minHeight = 250 }, ref) {
  const wrap = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(360);
  const [view, setView] = useState({ left: 0, right: 1 });
  const [dragHint, setDragHint] = useState(true);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const H = Math.round(Math.min(maxHeight, Math.max(minHeight, width / scene.ratio)));
  const W = Math.round(H * scene.ratio);
  const scrolls = W > width + 2;

  const spriteBox = useCallback((id: string) => scene.sprites.find((s) => s.id === id), [scene]);
  /** Posição do alfinete em % do cenário (alfinetes presos a figuras acompanham a figura). */
  const pinPos = useCallback(
    (h: Hotspot) => {
      const sp = h.on ? spriteBox(h.on) : undefined;
      let x = h.x;
      let y = h.y;
      if (sp) {
        const w = (sp.height * ratioOf(sp.image)) / scene.ratio;
        x = sp.left + (h.x / 100) * w;
        y = 100 - sp.bottom - sp.height + (h.y / 100) * sp.height;
      }
      // margem para o alfinete e o rótulo nunca ficarem cortados na borda
      const mx = (46 / W) * 100;
      return { x: Math.min(100 - mx, Math.max(mx, x)), y: Math.min(84, Math.max(10, y)) };
    },
    [spriteBox, scene.ratio, W],
  );

  /**
   * Posições finais dos alfinetes: alfinetes muito próximos (ex.: dois pontos na Lívia) são
   * afastados na horizontal para que as áreas de toque nunca se sobreponham.
   */
  const placed = useMemo(() => {
    const MIN_DX = 90;
    const MIN_DY = 96;
    const pts = pins.map((p) => {
      const q = pinPos(p.hotspot);
      return { key: p.key, x: (q.x / 100) * W, y: (q.y / 100) * H };
    });
    for (let it = 0; it < 12; it++) {
      let moved = false;
      for (let i = 0; i < pts.length; i++)
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i];
          const b = pts[j];
          const dx = b.x - a.x;
          if (Math.abs(dx) < MIN_DX && Math.abs(b.y - a.y) < MIN_DY) {
            const push = (MIN_DX - Math.abs(dx)) / 2 + 0.5;
            const dir = dx === 0 ? 1 : Math.sign(dx);
            a.x -= push * dir;
            b.x += push * dir;
            moved = true;
          }
        }
      pts.forEach((q) => (q.x = Math.min(W - 46, Math.max(46, q.x))));
      if (!moved) break;
    }
    return Object.fromEntries(pts.map((q) => [q.key, { x: (q.x / W) * 100, y: (q.y / H) * 100 }]));
  }, [pins, pinPos, W, H]);
  const posOf = (p: PinView) => placed[p.key] ?? pinPos(p.hotspot);

  const updateView = useCallback(() => {
    const s = scroller.current;
    if (!s) return;
    setView({ left: s.scrollLeft / s.scrollWidth, right: (s.scrollLeft + s.clientWidth) / s.scrollWidth });
  }, []);

  const scrollToPct = useCallback(
    (pct: number, smooth = true) => {
      const s = scroller.current;
      if (!s) return;
      s.scrollTo({ left: Math.max(0, Math.min(W - width, (pct / 100) * W - width / 2)), behavior: smooth ? 'smooth' : 'auto' });
    },
    [W, width],
  );

  useImperativeHandle(
    ref,
    () => ({
      focusEvidence: (id: string) => {
        const p = pins.find((x) => x.evidenceId === id);
        if (p) scrollToPct(posOf(p).x);
        wrap.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pins, placed, scrollToPct],
  );

  // começa um pouco antes do primeiro alfinete pendente
  useEffect(() => {
    const s = scroller.current;
    if (!s) return;
    setDragHint(true);
    const pending = pins.filter((p) => !p.found);
    const list = pending.length ? pending : pins;
    if (scrolls && list.length) {
      const first = Math.min(...list.map((p) => posOf(p).x));
      s.scrollLeft = Math.max(0, Math.min(W - width, (first / 100) * W - width * 0.15));
    } else s.scrollLeft = 0;
    updateView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.id, scrolls, W, width]);

  // alfinete indicado pela orientação: o cenário rola até ele
  const hintedKey = pins.find((p) => p.hinted)?.key;
  useEffect(() => {
    const target = pins.find((p) => p.key === hintedKey);
    if (target && scrolls) scrollToPct(posOf(target).x);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintedKey]);

  const nudge = (dir: number) => scroller.current?.scrollBy({ left: dir * width * 0.6, behavior: 'smooth' });
  const pending = pins.filter((p) => !p.found);
  const offLeft = scrolls && pending.some((p) => posOf(p).x / 100 < view.left);
  const offRight = scrolls && pending.some((p) => posOf(p).x / 100 > view.right);

  return (
    <div className="flex flex-col gap-1.5">
      <div ref={wrap} className="relative w-full overflow-hidden rounded-[12px] ring-1 ring-papel/15">
        <div
          ref={scroller}
          onScroll={() => {
            updateView();
            if (dragHint) setDragHint(false);
          }}
          onPointerDown={() => dragHint && setDragHint(false)}
          className="panorama overflow-x-auto overflow-y-hidden overscroll-x-contain"
          style={{ height: H }}
          data-panorama
        >
          <div className="relative" style={{ width: W, height: H }}>
            <img src={scene.background} alt={`Cenário: ${scene.name}`} className="absolute inset-0 h-full w-full" draggable={false} />
            {scene.sprites.map((s) => {
              const w = (s.height * ratioOf(s.image)) / scene.ratio;
              return (
                <img
                  key={s.id}
                  src={s.image}
                  alt={s.alt}
                  draggable={false}
                  className="pointer-events-none absolute drop-shadow-[0_8px_6px_rgba(0,0,0,.28)]"
                  style={{ left: `${s.left}%`, bottom: `${s.bottom}%`, height: `${s.height}%`, width: `${w}%`, zIndex: s.z ?? 1, transform: s.flip ? 'scaleX(-1)' : undefined }}
                />
              );
            })}
            {pins.map((p) => {
              const h = p.hotspot;
              const { x, y } = posOf(p);
              const Icon = p.found ? Check : ICON[h.icon];
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => onPin(p)}
                  className={`pin-hit ${p.found ? 'is-found' : ''} ${p.hinted ? 'is-hinted' : ''} ${p.isNew ? 'is-new' : ''}`}
                  style={{ left: `${x}%`, top: `${y}%` }}
                  aria-label={`${p.label}${p.found ? ' (pista já registrada)' : ''}`}
                  data-evidence={p.evidenceId}
                >
                  <span className="pin">
                    <Icon size={p.found ? 18 : 22} strokeWidth={2.6} aria-hidden="true" />
                  </span>
                  <span className="pin-label" aria-hidden="true">
                    {p.found ? 'Registrada' : p.isNew ? `Nova · ${VERB[h.icon]}` : VERB[h.icon]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {scrolls && dragHint && pins.length > 0 && (
          <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center" aria-hidden="true" data-drag-hint>
            <span className="flex items-center gap-2 rounded-full bg-breu/85 px-4 py-2 text-sm font-bold text-papel shadow-folha">
              <span className="flex w-9 shrink-0 justify-center" aria-hidden="true">
                <motion.span animate={{ x: [-7, 7, -7] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
                  <MoveHorizontal size={20} />
                </motion.span>
              </span>
              Arraste o cenário para os lados
            </span>
          </div>
        )}
      </div>

      {/* Minimapa: a faixa mostra o cenário inteiro; o retângulo é o que está na tela.
          As setas ficam aqui, fora do cenário, para nunca cobrir um alfinete. */}
      {scrolls && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => nudge(-1)}
            disabled={view.left <= 0.01}
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-full shadow-folha transition disabled:opacity-30 ${offLeft ? 'bg-ouro text-breu' : 'bg-breu/70 text-papel'}`}
            aria-label={offLeft ? 'Há pistas à esquerda. Ver mais à esquerda' : 'Ver mais à esquerda'}
          >
            <ChevronLeft size={24} />
          </button>
          <div className="relative h-7 flex-1">
            <button
              type="button"
              className="absolute inset-0 rounded-full bg-breu/60"
              aria-label="Minimapa do cenário: toque para ir àquela região"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                scrollToPct(((e.clientX - r.left) / r.width) * 100);
              }}
            />
            <span
              className="pointer-events-none absolute top-0.5 bottom-0.5 rounded-full border-2 border-papel/70"
              style={{ left: `${view.left * 100}%`, width: `${(view.right - view.left) * 100}%` }}
              aria-hidden="true"
            />
            {pins.map((p) => (
              <span
                key={p.key}
                className={`pointer-events-none absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-breu ${p.found ? 'bg-confirma' : 'bg-ouro'}`}
                style={{ left: `${posOf(p).x}%` }}
                aria-hidden="true"
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => nudge(1)}
            disabled={view.right >= 0.99}
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-full shadow-folha transition disabled:opacity-30 ${offRight ? 'bg-ouro text-breu' : 'bg-breu/70 text-papel'}`}
            aria-label={offRight ? 'Há pistas à direita. Ver mais à direita' : 'Ver mais à direita'}
          >
            <ChevronRight size={24} />
          </button>
        </div>
      )}
    </div>
  );
});
