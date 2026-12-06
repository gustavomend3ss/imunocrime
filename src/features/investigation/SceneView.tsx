import { motion, AnimatePresence } from 'motion/react';
import { Check, FileText, Hand, MessageCircle, Search } from 'lucide-react';
import type { Evidence, Hotspot, Scene } from '../../types/game';

interface Props {
  scene: Scene;
  spots: { evidence: Evidence; hotspot: Hotspot; found: boolean }[];
  hinted: string | null;
  onSpot: (e: Evidence, h: Hotspot) => void;
}

const ICONS = { lupa: Search, toque: Hand, fala: MessageCircle, documento: FileText } as const;

/**
 * Cenário interativo. O fundo, os personagens e os hotspots usam coordenadas em % da mesma
 * caixa (proporção fixa), então continuam alinhados em qualquer tamanho de tela.
 */
export function SceneView({ scene, spots, hinted, onSpot }: Props) {
  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-3xl border-[3px] border-cyan/50 shadow-glow">
      <img src={scene.background} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-night/40" />
      {scene.sprites.map((s) => (
        <img
          key={s.id}
          src={s.image}
          alt={s.alt}
          draggable={false}
          className="absolute h-auto drop-shadow-[0_8px_8px_rgba(0,0,0,.45)]"
          style={{ left: `${s.left}%`, bottom: `${s.bottom}%`, width: `${s.width}%`, zIndex: s.z ?? 1, transform: s.flip ? 'scaleX(-1)' : undefined }}
        />
      ))}
      <AnimatePresence>
        {spots.map(({ evidence, hotspot, found }) => {
          const Icon = found ? Check : ICONS[hotspot.icon];
          return (
            <motion.button
              key={`${evidence.id}-${hotspot.x}-${hotspot.y}`}
              type="button"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 18 }}
              className={`hotspot ${found ? 'is-found' : ''} ${hinted === evidence.id ? 'is-hinted' : ''}`}
              style={{ left: `clamp(26px, ${hotspot.x}%, calc(100% - 26px))`, top: `clamp(26px, ${hotspot.y}%, calc(100% - 26px))`, zIndex: 10 }}
              onClick={() => onSpot(evidence, hotspot)}
              aria-label={`${hotspot.label}${found ? ' (evidência já coletada)' : ''}`}
            >
              <Icon size={22} strokeWidth={2.6} aria-hidden="true" />
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
