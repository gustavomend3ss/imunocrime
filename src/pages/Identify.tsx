import { useState, type FormEvent } from 'react';
import { BadgeCheck } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { BackButton, Button, Sheet } from '../components/ui';
import { NAME_MAX, sanitizeName, validateName } from '../utils/rules';

/** Identificação: só o nome do jogador ou da equipe (sem e-mail, telefone ou senha). */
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
      <BackButton onClick={() => go('menu')} label="Voltar ao menu" />
      <form onSubmit={submit} noValidate className="folha mt-2 flex flex-col gap-4 p-5">
        <p className="typed text-carimbo">Credencial do investigador</p>
        <h1 className="h-display text-3xl">Quem vai investigar?</h1>
        <p className="text-base leading-snug text-tinta/80">O nome aparece no ranking e no telão da turma. Não pedimos nenhum outro dado.</p>
        <label className="flex flex-col gap-1.5 font-bold">
          Nome do jogador ou da equipe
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
            className="min-h-[54px] rounded-[10px] border-2 border-tinta/20 bg-white px-4 text-lg font-bold text-tinta placeholder:font-normal placeholder:text-tinta/40 focus:border-lamina focus:outline-none"
            autoFocus
          />
          <span id="name-help" className={`text-sm font-normal ${error ? 'text-carimbo' : 'text-tinta/60'}`}>
            {error ?? `De 2 a ${NAME_MAX} caracteres. Quem joga de novo com o mesmo nome fica com o melhor resultado.`}
          </span>
        </label>
        <Button type="submit" block icon={<BadgeCheck size={20} />} sound="carimbo">
          Entrar no departamento
        </Button>
      </form>
      {session && (
        <button type="button" className="min-h-[44px] text-sm text-papel/75 underline underline-offset-4" onClick={() => go('cases')}>
          Continuar como {session.player}
        </button>
      )}
      <Sheet
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Começar uma nova partida?"
        footer={
          <div className="grid grid-cols-2 gap-2">
            <Button variant="linha" onClick={() => setConfirm(false)}>
              Cancelar
            </Button>
            <Button variant="carimbo" onClick={start}>
              Nova partida
            </Button>
          </div>
        }
      >
        <p>
          O progresso de <strong>{session?.player}</strong> neste aparelho será substituído. O que já foi enviado ao ranking continua lá.
        </p>
      </Sheet>
    </div>
  );
}
