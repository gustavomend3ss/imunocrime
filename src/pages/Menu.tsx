import { useEffect } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Play, Trophy, Users } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { A } from '../data/assets';
import { ratioOf } from '../data/ratios';
import { AudioSettings } from '../components/AudioSettings';
import { Button } from '../components/ui';
import { sessionTotals } from '../utils/rules';

export function Menu() {
  const { go, session, track } = useGame();
  useEffect(() => track('trilha'), [track]);
  const totals = session ? sessionTotals(session, Date.now()) : null;
  const ratio = ratioOf(A.scenarios.escritorio);

  return (
    <div className="page">
      <div className="flex justify-end">
        <AudioSettings />
      </div>

      {/* Abertura: a sala do departamento, com a Dra. Helena à frente do mural de pistas */}
      <div className="relative">
        <div className="overflow-hidden rounded-[12px] ring-1 ring-papel/15" style={{ aspectRatio: String(ratio) }}>
          <img src={A.scenarios.escritorio} alt="Sala do Departamento de Investigação Imunológica" className="h-full w-full" />
        </div>
        <motion.img
          src={A.characters.helena}
          alt="Dra. Helena, médica-veterinária"
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring', damping: 18 }}
          className="absolute -bottom-6 right-3 h-[140%] w-auto drop-shadow-[0_10px_10px_rgba(0,0,0,.45)]"
        />
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <img src={A.branding.logo} alt="ImunoCrime" className="w-full max-w-[300px]" />
        <p className="text-lg leading-snug text-papel/85">Três casos na fazenda e na clínica. Cada pista vem com um laudo, e cada laudo vale ponto no ranking da turma.</p>
      </div>

      <div className="flex flex-col gap-2.5">
        {session ? (
          <>
            <Button block icon={<Play size={20} />} onClick={() => go('cases')}>
              Continuar como {session.player}
            </Button>
            {totals && totals.solved > 0 && (
              <p className="num text-center text-sm text-papel/70">
                {totals.solved} de 3 casos · {totals.score} pontos · precisão {totals.accuracy}%
              </p>
            )}
            <Button block variant="linha" icon={<Users size={18} />} onClick={() => go('identify')}>
              Novo investigador neste aparelho
            </Button>
          </>
        ) : (
          <Button block icon={<Play size={20} />} onClick={() => go('identify')}>
            Começar investigação
          </Button>
        )}
        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="papel" icon={<Trophy size={18} />} onClick={() => go('ranking')}>
            Ranking
          </Button>
          <Button variant="papel" icon={<BookOpen size={18} />} onClick={() => go('howto')}>
            Como jogar
          </Button>
        </div>
        <button type="button" onClick={() => go('credits')} className="min-h-[44px] text-sm text-papel/60 underline underline-offset-4">
          Créditos e fontes
        </button>
      </div>
    </div>
  );
}
