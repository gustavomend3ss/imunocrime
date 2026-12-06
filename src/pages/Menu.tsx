import { useEffect } from 'react';
import { motion } from 'motion/react';
import { HelpCircle, Play, RotateCcw, Trophy, Users } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { A } from '../data/assets';
import { getCase } from '../data/cases';
import { AudioSettings } from '../components/AudioSettings';
import { GameButton } from '../components/ui';

export function Menu() {
  const { go, session, track } = useGame();
  useEffect(() => track('trilha'), [track]);
  const current = session ? Object.entries(session.cases).find(([, p]) => p.status === 'in_progress') : undefined;
  const hasProgress = session && Object.values(session.cases).some((p) => p.status !== 'locked' && (p.introDone || p.status === 'solved'));

  return (
    <div className="relative min-h-[100dvh] overflow-hidden">
      <img src={A.scenarios.escritorio} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />
      <div className="absolute inset-0 bg-gradient-to-b from-night/70 via-night/40 to-night" />
      <div className="page relative items-stretch">
        <div className="flex justify-end">
          <AudioSettings />
        </div>
        <motion.img
          src={A.branding.logo}
          alt="ImunoCrime"
          className="mx-auto mt-2 w-full max-w-[360px] drop-shadow-[0_6px_20px_rgba(0,0,0,.6)]"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        />
        <p className="text-center font-title text-xl font-semibold uppercase tracking-wider text-cream/90">Investigação Veterinária</p>

        <div className="relative mx-auto my-2 h-48 w-full max-w-[360px]">
          <motion.img src={A.objects.pasta} alt="" className="absolute left-[6%] top-[10%] w-[34%] -rotate-6 drop-shadow-xl" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 4 }} />
          <motion.img src={A.characters.helena} alt="Dra. Helena" className="absolute bottom-0 left-1/2 h-full -translate-x-1/2 drop-shadow-[0_8px_12px_rgba(0,0,0,.6)]" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }} />
          <motion.img src={A.objects.lupa} alt="" className="absolute right-[8%] top-[18%] w-[16%] rotate-12 drop-shadow-xl" animate={{ rotate: [12, 4, 12] }} transition={{ repeat: Infinity, duration: 3.5 }} />
        </div>

        <p className="text-center text-[15px] font-semibold italic text-cream/90">Todo sintoma é uma pista. Toda resposta imunológica tem uma explicação.</p>

        <div className="mt-auto flex flex-col gap-3">
          {current && (
            <GameButton variant="secondary" block icon={<RotateCcw size={20} />} sound="pasta" onClick={() => go('cases')}>
              Continuar · Caso {getCase(current[0] as never).number}
            </GameButton>
          )}
          <GameButton block icon={<Play size={30} fill="currentColor" />} sound="pasta" className="min-h-[72px] text-4xl" onClick={() => go(hasProgress ? 'cases' : 'identify')}>
            Jogar
          </GameButton>
          <div className="grid grid-cols-3 gap-2">
            <GameButton variant="secondary" className="px-2 text-base" icon={<HelpCircle size={18} />} onClick={() => go('howto')}>
              Como jogar
            </GameButton>
            <GameButton variant="secondary" className="px-2 text-base" icon={<Trophy size={18} />} onClick={() => go('ranking')}>
              Ranking
            </GameButton>
            <GameButton variant="secondary" className="px-2 text-base" icon={<Users size={18} />} onClick={() => go('credits')}>
              Créditos
            </GameButton>
          </div>
          {session && (
            <button type="button" className="min-h-[44px] text-sm font-bold text-cream/75 underline" onClick={() => go('identify')}>
              Investigador(a): {session.player} · trocar ou nova partida
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
