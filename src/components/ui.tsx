import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, X } from 'lucide-react';
import { audio, type SfxName } from '../services/audio';

type Variant = 'ouro' | 'papel' | 'linha' | 'carimbo' | 'lamina';

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: ReactNode;
  sound?: SfxName | null;
  block?: boolean;
}

/** Botão padrão do jogo (com som de clique). */
export function Button({ variant = 'ouro', icon, sound = 'clique', block, className = '', children, onClick, ...rest }: BtnProps) {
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

export function BackButton({ onClick, label = 'Voltar' }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      className="icon-btn"
      aria-label={label}
      onClick={() => {
        audio.play('clique');
        onClick();
      }}
    >
      <ChevronLeft size={22} />
    </button>
  );
}

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  label?: string;
  children: ReactNode;
  footer?: ReactNode;
  dismissible?: boolean;
  tone?: 'mesa' | 'papel';
  wide?: boolean;
}

/** Janela sobreposta (folha que sobe no celular). Fecha com Esc e devolve o foco. */
export function Sheet({ open, onClose, title, label, children, footer, dismissible = true, tone = 'mesa', wide }: SheetProps) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    // Foco inicial: um botão marcado com data-autofocus ou a própria janela. Nunca a primeira
    // alternativa de uma pergunta (isso a destacaria antes da resposta).
    const t = window.setTimeout(() => (ref.current?.querySelector<HTMLElement>('[data-autofocus]') ?? ref.current)?.focus({ preventScroll: true }), 60);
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

  const paper = tone === 'papel';
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-breu/75 sm:items-center sm:p-4"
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
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 48, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 48, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 330 }}
            className={`flex max-h-[92dvh] w-full outline-none ${wide ? 'max-w-[640px]' : 'max-w-[500px]'} flex-col rounded-t-[18px] sm:rounded-[14px] ${
              paper ? 'bg-papel text-tinta' : 'bg-floresta text-papel ring-1 ring-papel/10'
            } shadow-folha`}
            style={{ paddingBottom: 'var(--safe-bottom)' }}
          >
            <div className={`flex items-start justify-between gap-3 px-5 pb-3 pt-4 ${paper ? 'border-b border-tinta/10' : 'border-b border-papel/10'}`}>
              <div className="min-w-0">
                {label && <p className={`typed ${paper ? 'text-carimbo' : 'text-brilho'}`}>{label}</p>}
                <h2 id={id} className="h-section text-xl">
                  {title}
                </h2>
              </div>
              {dismissible && (
                <button type="button" onClick={onClose} aria-label="Fechar" className={`icon-btn ${paper ? 'border-tinta/20 text-tinta' : ''}`}>
                  <X size={22} />
                </button>
              )}
            </div>
            <div className="overflow-y-auto px-5 py-4">{children}</div>
            {footer && <div className={`px-5 py-3 ${paper ? 'border-t border-tinta/10' : 'border-t border-papel/10'}`}>{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Aviso curto na base da tela (anunciado para leitores de tela). Fica longe do placar fixo do topo. */
export function Toast({ message, tone = 'ouro' }: { message: string | null; tone?: 'ouro' | 'carimbo' | 'confirma' }) {
  const bg = tone === 'carimbo' ? 'bg-carimbo text-papel' : tone === 'confirma' ? 'bg-confirma text-papel' : 'bg-ouro text-breu';
  return (
    <div className="pointer-events-none fixed inset-x-0 z-[60] flex justify-center px-4" style={{ bottom: 'calc(var(--safe-bottom) + 20px)' }} aria-live="polite" data-toast>
      <AnimatePresence>
        {message && (
          <motion.div
            key={message}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            className={`max-w-[440px] rounded-[10px] px-4 py-2.5 text-center font-display text-base font-bold shadow-[0_10px_30px_rgba(0,0,0,0.45)] ${bg}`}
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Carimbo animado (o único momento "barulhento" da interface). */
export function Stamp({ text, tone, big }: { text: string; tone: 'carimbo' | 'confirma' | 'ouro'; big?: boolean }) {
  const color = tone === 'carimbo' ? 'border-carimbo text-carimbo' : tone === 'confirma' ? 'border-confirma text-confirma' : 'border-[#8e6f37] text-[#8e6f37]';
  return (
    <motion.span
      initial={{ scale: 2.4, opacity: 0, rotate: -18 }}
      animate={{ scale: 1, opacity: 1, rotate: -8 }}
      transition={{ type: 'spring', damping: 14, stiffness: 420 }}
      className={`stamp ${color} ${big ? 'px-5 py-2 text-4xl' : ''}`}
      aria-hidden="true"
    >
      {text}
    </motion.span>
  );
}

/** Pata (indicador de dificuldade; acompanhado de texto, não depende só da cor). */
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

export function Difficulty({ level, label }: { level: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-bold" aria-label={`Dificuldade ${label}`}>
      {[1, 2, 3].map((i) => (
        <PawIcon key={i} className={`h-4 w-4 ${i <= level ? 'text-ouro' : 'text-current opacity-25'}`} />
      ))}
      <span className="ml-1">{label}</span>
    </span>
  );
}
