import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { audio, type SfxName } from '../services/audio';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'locked';

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: ReactNode;
  sound?: SfxName | null;
  block?: boolean;
}

/** Botão arcade padrão (com som de clique). */
export function GameButton({ variant = 'primary', icon, sound = 'clique', block, className = '', children, onClick, ...rest }: BtnProps) {
  return (
    <button
      type="button"
      className={`btn btn-${variant} ${block ? 'w-full' : ''} ${className}`}
      onClick={(e) => {
        if (sound) audio.play(sound);
        onClick?.(e);
      }}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  kicker?: string;
  children: ReactNode;
  footer?: ReactNode;
  dismissible?: boolean;
  tone?: 'dark' | 'paper';
}

/** Janela modal (folha inferior no celular). Fecha com Esc e devolve o foco. */
export function Modal({ open, onClose, title, kicker, children, footer, dismissible = true, tone = 'dark' }: ModalProps) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => ref.current?.querySelector<HTMLElement>('[data-autofocus], button')?.focus({ preventScroll: true }), 50);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dismissible && onClose();
    document.addEventListener('keydown', onKey);
    document.body.classList.add('no-scroll');
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('no-scroll');
      prev?.focus?.({ preventScroll: true });
    };
  }, [open, dismissible, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => dismissible && onClose()}
        >
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={id}
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className={`flex max-h-[90dvh] w-full max-w-[480px] flex-col rounded-t-3xl sm:rounded-3xl ${tone === 'paper' ? 'paper' : 'panel bg-forest'} `}
            style={{ paddingBottom: 'var(--safe-bottom)' }}
          >
            <div className={`flex items-start justify-between gap-3 border-b-2 px-5 pb-3 pt-4 ${tone === 'paper' ? 'border-graphite/10' : 'border-cyan/20'}`}>
              <div>
                {kicker && <p className="kicker">{kicker}</p>}
                <h2 id={id} className={`title text-2xl ${tone === 'paper' ? 'text-forest' : 'text-cream'}`}>
                  {title}
                </h2>
              </div>
              {dismissible && (
                <button type="button" onClick={onClose} aria-label="Fechar" className={`icon-btn ${tone === 'paper' ? 'border-forest/30 bg-paper text-forest' : ''}`}>
                  <X size={22} />
                </button>
              )}
            </div>
            <div className="overflow-y-auto px-5 py-4">{children}</div>
            {footer && <div className={`border-t-2 px-5 py-3 ${tone === 'paper' ? 'border-graphite/10' : 'border-cyan/20'}`}>{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Toast({ message }: { message: string | null }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 z-[60] flex justify-center px-4" style={{ top: 'calc(var(--safe-top) + 76px)' }} aria-live="polite">
      <AnimatePresence>
        {message && (
          <motion.div
            key={message}
            initial={{ y: -16, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -10, opacity: 0 }}
            className="rounded-2xl border-2 border-arcade bg-night/95 px-4 py-2 text-center font-title text-lg font-bold uppercase tracking-wide text-arcade shadow-glow-orange"
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Indicador de dificuldade com patas (não depende só de cor: há texto). */
export function Difficulty({ level, label }: { level: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-bold" aria-label={`Dificuldade ${label}`}>
      {[1, 2, 3].map((i) => (
        <PawIcon key={i} className={`h-4 w-4 ${i <= level ? 'text-arcade' : 'text-cream/25'}`} />
      ))}
      <span className="ml-1 font-title uppercase tracking-wide">{label}</span>
    </span>
  );
}

export function PawIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <ellipse cx="6" cy="9" rx="2.3" ry="3" />
      <ellipse cx="10.2" cy="5.5" rx="2.3" ry="3" />
      <ellipse cx="13.8" cy="5.5" rx="2.3" ry="3" />
      <ellipse cx="18" cy="9" rx="2.3" ry="3" />
      <path d="M12 10.5c-3.2 0-6.5 4.6-6.5 7.2 0 2 1.6 2.8 3.2 2.8 1.4 0 2.2-.8 3.3-.8s1.9.8 3.3.8c1.6 0 3.2-.8 3.2-2.8 0-2.6-3.3-7.2-6.5-7.2z" />
    </svg>
  );
}
