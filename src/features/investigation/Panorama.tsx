import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, FileText, Hand, MessageCircle, Search, Check } from 'lucide-react';
import { ratioOf } from '../../data/ratios';
import type { Hotspot, Scene } from '../../types/game';

export interface PinView {
  key: string;
  hotspot: Hotspot;
  found: boolean;
  hinted: boolean;
  label: string;
}

interface Props {
  scene: Scene;
  pins: PinView[];
  onPin: (p: PinView) => void;
  maxHeight?: number;
  minHeight?: number;
}

const ICON = { lupa: Search, toque: Hand, fala: MessageCircle, documento: FileText } as const;

/**
 * Cenário panorâmico mostrado inteiro, na proporção original (sem recorte). Em telas estreitas o
 * cenário fica mais alto que a largura permite e o jogador arrasta para os lados para explorar.
 */
export function Panorama({ scene, pins, onPin, maxHeight = 440, minHeight = 250 }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(360);
  const [edge, setEdge] = useState({ left: false, right: false });

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const H = Math.round(Math.min(maxHeight, Math.max(minHeight, width / scene.ratio)));
  const W = Math.round(H * scene.ratio);
  const scrolls = W > width + 2;

  const updateEdges = () => {
    const s = scroller.current;
    if (!s) return;
    setEdge({ left: s.scrollLeft > 8, right: s.scrollLeft + s.clientWidth < s.scrollWidth - 8 });
  };

  useEffect(() => {
    const s = scroller.current;
    if (!s) return;
    // começa um pouco antes do primeiro alfinete; as setas indicam que há mais cenário
    if (scrolls && pins.length) {
      const first = Math.min(...pins.map((p) => pinPos(p.hotspot).x));
      s.scrollLeft = Math.max(0, Math.min(W - width, (first / 100) * W - width * 0.15));
    } else s.scrollLeft = 0;
    updateEdges();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.id, scrolls, W, width]);

  const nudge = (dir: number) => scroller.current?.scrollBy({ left: dir * width * 0.6, behavior: 'smooth' });

  const spriteBox = (id: string) => scene.sprites.find((s) => s.id === id);

  /** Posição do alfinete em % do cenário (alfinetes presos a figuras acompanham a figura). */
  const pinPos = (h: Hotspot) => {
    const sp = h.on ? spriteBox(h.on) : undefined;
    if (!sp) return { x: h.x, y: h.y };
    const w = (sp.height * ratioOf(sp.image)) / scene.ratio;
    return { x: sp.left + (h.x / 100) * w, y: 100 - sp.bottom - sp.height + (h.y / 100) * sp.height };
  };

  // Quando uma dica aponta um alfinete fora da tela, o cenário rola até ele.
  const hintedKey = pins.find((p) => p.hinted)?.key;
  useEffect(() => {
    const target = pins.find((p) => p.key === hintedKey);
    const s = scroller.current;
    if (!target || !s || !scrolls) return;
    const x = (pinPos(target.hotspot).x / 100) * W;
    s.scrollTo({ left: Math.max(0, x - width / 2), behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintedKey, scrolls, W, width]);

  return (
    <div ref={wrap} className="relative w-full overflow-hidden rounded-[12px] ring-1 ring-papel/15">
      <div ref={scroller} onScroll={updateEdges} className="panorama overflow-x-auto overflow-y-hidden overscroll-x-contain" style={{ height: H }}>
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
                className="absolute drop-shadow-[0_8px_6px_rgba(0,0,0,.28)]"
                style={{ left: `${s.left}%`, bottom: `${s.bottom}%`, height: `${s.height}%`, width: `${w}%`, zIndex: s.z ?? 1, transform: s.flip ? 'scaleX(-1)' : undefined }}
              />
            );
          })}
          {pins.map((p) => {
            const h = p.hotspot;
            const { x, y } = pinPos(h);
            const Icon = p.found ? Check : ICON[h.icon];
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => onPin(p)}
                className={`pin ${p.found ? 'is-found' : ''} ${p.hinted ? 'is-hinted' : ''}`}
                style={{ left: `${x}%`, top: `${y}%` }}
                aria-label={`${p.label}${p.found ? ' (já registrado)' : ''}`}
              >
                <Icon size={20} strokeWidth={2.4} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>
      {scrolls && (
        <>
          {edge.left && (
            <button type="button" onClick={() => nudge(-1)} className="absolute left-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-breu/75 text-papel" aria-label="Ver mais à esquerda">
              <ChevronLeft size={22} />
            </button>
          )}
          {edge.right && (
            <button type="button" onClick={() => nudge(1)} className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-breu/75 text-papel" aria-label="Ver mais à direita">
              <ChevronRight size={22} />
            </button>
          )}
        </>
      )}
    </div>
  );
}
