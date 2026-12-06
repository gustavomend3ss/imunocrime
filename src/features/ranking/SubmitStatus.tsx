import { CloudOff, CloudUpload, RefreshCw, Wifi } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { isShared } from '../../services/ranking';

/** Mostra se o resultado chegou ao ranking compartilhado (com opção de reenviar). */
export function SubmitStatus() {
  const { submitState, submitError, retrySubmit } = useGame();
  if (!isShared)
    return (
      <p className="flex items-center gap-2 rounded-[10px] bg-lamina/25 p-3 text-sm">
        <CloudOff size={18} aria-hidden="true" /> Modo local: o ranking fica só neste aparelho.
      </p>
    );
  if (submitState === 'sending')
    return (
      <p className="flex items-center gap-2 text-sm text-papel/80">
        <CloudUpload size={18} aria-hidden="true" /> Enviando resultado ao ranking…
      </p>
    );
  if (submitState === 'ok')
    return (
      <p className="flex items-center gap-2 text-sm text-brilho">
        <Wifi size={18} aria-hidden="true" /> Resultado registrado no ranking da turma.
      </p>
    );
  if (submitState === 'error')
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-carimbo/25 p-3 text-sm">
        <span>O resultado não foi enviado ({submitError}).</span>
        <button type="button" className="btn btn-linha min-h-[44px] px-3 text-sm" onClick={retrySubmit}>
          <RefreshCw size={16} aria-hidden="true" /> Enviar de novo
        </button>
      </div>
    );
  return null;
}
