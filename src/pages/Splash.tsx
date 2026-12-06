import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useGame } from '../context/GameContext';
import { A } from '../data/assets';

const CORE = [A.branding.logo, A.scenarios.escritorio, A.characters.helena, A.animals.bento, A.scenarios.fazendaBE];

/** Abertura rápida: pré-carrega só o essencial (no máximo ~1,6 s). */
export function Splash() {
  const { go } = useGame();
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let done = 0;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      window.setTimeout(() => go(new URLSearchParams(window.location.search).has('telao') ? 'ranking' : 'menu'), 300);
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
    <div className="grid min-h-[100dvh] place-items-center px-6">
      <div className="flex w-full max-w-[360px] flex-col items-center gap-6">
        <motion.img src={A.branding.logo} alt="ImunoCrime" className="w-full" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} />
        <div className="h-1.5 w-40 overflow-hidden rounded-full bg-breu" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Carregando">
          <motion.div className="h-full bg-ouro" animate={{ width: `${Math.max(8, progress * 100)}%` }} />
        </div>
      </div>
    </div>
  );
}
