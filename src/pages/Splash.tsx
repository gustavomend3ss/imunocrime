import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useGame } from '../context/GameContext';
import { A } from '../data/assets';

const CORE = [A.branding.logo, A.scenarios.escritorio, A.characters.helena, A.animals.bento, A.objects.pasta];

/** Abertura rápida: pré-carrega só o essencial (máx. ~1,6 s, sem espera artificial longa). */
export function Splash() {
  const { go } = useGame();
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let done = 0;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      window.setTimeout(() => go('menu'), 350);
    };
    CORE.forEach((src) => {
      const img = new Image();
      img.onload = img.onerror = () => {
        done++;
        setProgress(done / CORE.length);
        if (done === CORE.length) finish();
      };
      img.src = src;
    });
    const t = window.setTimeout(finish, 1600);
    return () => window.clearTimeout(t);
  }, [go]);

  return (
    <div className="relative grid min-h-[100dvh] place-items-center overflow-hidden px-6">
      <img src={A.scenarios.escritorio} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 blur-[2px]" />
      <div className="relative flex w-full flex-col items-center gap-8">
        <motion.img
          src={A.branding.logo}
          alt="ImunoCrime"
          className="w-full max-w-[340px]"
          initial={{ scale: 0.7, opacity: 0, rotate: -3 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 14 }}
        />
        <p className="kicker text-center">Departamento de Investigação Imunológica</p>
        <div className="h-2 w-48 overflow-hidden rounded-full bg-graphite" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Carregando">
          <motion.div className="h-full bg-arcade" animate={{ width: `${Math.max(10, progress * 100)}%` }} />
        </div>
      </div>
    </div>
  );
}
