import { CloudOff, CloudUpload, RefreshCw, Wifi } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { isShared } from '../../services/ranking';

/** Mostra se o resultado foi enviado ao ranking compartilhado (com opção de reenviar). */
export function SubmitStatus() {
  const { submitState, submitError, retrySubmit } = useGame();
  if (!isShared)
    return (
      <p className="flex items-center gap-2 rounded-xl border-2 border-lavender/60 bg-lavender/15 p-2 text-sm font-bold">
        <CloudOff size={18} aria-hidden="true" /> Modo local: o ranking fica só neste aparelho (Supabase não configurado).
      </p>
    );
  if (submitState === 'sending')
    return (
      <p className="flex items-center gap-2 text-sm font-bold text-cream/80">
        <CloudUpload size={18} aria-hidden="true" /> Enviando resultado ao ranking...
      </p>
    );
  if (submitState === 'ok')
    return (
      <p className="flex items-center gap-2 text-sm font-bold text-cyan">
        <Wifi size={18} aria-hidden="true" /> Resultado registrado no ranking da turma.
      </p>
    );
  if (submitState === 'error')
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-stamp bg-stamp/15 p-2 text-sm font-bold">
        <span>Não foi possível enviar ({submitError}).</span>
        <button type="button" className="btn btn-ghost min-h-[44px] px-3 text-sm" onClick={retrySubmit}>
          <RefreshCw size={16} aria-hidden="true" /> Tentar de novo
        </button>
      </div>
    );
  return null;
}
