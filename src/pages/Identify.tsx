import { useState, type FormEvent } from 'react';
import { BadgeCheck, ChevronLeft } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { A } from '../data/assets';
import { GameButton, Modal } from '../components/ui';
import { NAME_MAX, sanitizeName, validateName } from '../utils/rules';

/** Identificação: somente nome do jogador ou equipe (sem e-mail, CPF, telefone ou senha). */
export function Identify() {
  const { go, session, startNewSession } = useGame();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err = validateName(name);
    if (err) return setError(err);
    if (session) return setConfirm(true);
    start();
  };
  const start = () => {
    startNewSession(sanitizeName(name));
    go('cases');
  };

  return (
    <div className="page">
      <button type="button" className="icon-btn" onClick={() => go('menu')} aria-label="Voltar ao menu">
        <ChevronLeft size={24} />
      </button>
      <form onSubmit={submit} noValidate className="panel mt-4 flex flex-col items-center gap-4 p-5 text-center">
        <img src={A.objects.pasta} alt="" className="h-24 w-auto -rotate-3" />
        <p className="kicker">Credencial do investigador</p>
        <h1 className="title text-4xl">Quem vai investigar?</h1>
        <p className="text-sm font-semibold text-cream/80">Digite o nome do jogador ou da equipe. Ele aparecerá no ranking. Não pedimos nenhum outro dado.</p>
        <label className="flex w-full flex-col gap-1.5 text-left font-bold">
          Nome do jogador ou equipe
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            maxLength={NAME_MAX + 5}
            autoComplete="off"
            enterKeyHint="go"
            placeholder="Ex.: Equipe Mastócito"
            aria-invalid={!!error}
            aria-describedby="name-help"
            className="min-h-[54px] rounded-2xl border-2 border-cyan/50 bg-night px-4 text-lg font-bold text-cream placeholder:text-cream/40 focus:border-arcade focus:outline-none"
            autoFocus
          />
          <span id="name-help" className={`text-sm ${error ? 'text-[#ff8a80]' : 'text-cream/60'}`}>
            {error ?? `De 2 a ${NAME_MAX} caracteres.`}
          </span>
        </label>
        <GameButton type="submit" block icon={<BadgeCheck size={22} />} sound="carimbo">
          Começar
        </GameButton>
        {session && (
          <button type="button" className="min-h-[44px] text-sm font-bold text-cream/80 underline" onClick={() => go('cases')}>
            Continuar como {session.player}
          </button>
        )}
      </form>
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Iniciar nova partida?"
        footer={
          <div className="grid grid-cols-2 gap-2">
            <GameButton variant="ghost" onClick={() => setConfirm(false)}>Cancelar</GameButton>
            <GameButton variant="danger" onClick={start}>Nova partida</GameButton>
          </div>
        }
      >
        <p className="font-semibold">
          O progresso de <strong>{session?.player}</strong> neste aparelho será substituído (casos, tempos e pontos). Resultados já enviados ao ranking continuam lá.
        </p>
      </Modal>
    </div>
  );
}
