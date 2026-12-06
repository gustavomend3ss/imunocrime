import { useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { GameProvider, useGame, type Screen } from './context/GameContext';
import { CaseIntro } from './pages/CaseIntro';
import { CaseSelect } from './pages/CaseSelect';
import { CaseSolved } from './pages/CaseSolved';
import { Final } from './pages/Final';
import { Identify } from './pages/Identify';
import { Credits, HowToPlay } from './pages/Info';
import { Investigation } from './pages/Investigation';
import { Menu } from './pages/Menu';
import { Ranking } from './pages/Ranking';
import { Splash } from './pages/Splash';

const PAGES: Record<Screen, () => JSX.Element | null> = {
  splash: Splash,
  menu: Menu,
  identify: Identify,
  cases: CaseSelect,
  intro: CaseIntro,
  investigation: Investigation,
  solved: CaseSolved,
  final: Final,
  ranking: Ranking,
  howto: HowToPlay,
  credits: Credits,
};

function Router() {
  const { screen, caseId, session, go } = useGame();
  const needsCase = ['intro', 'investigation', 'solved'].includes(screen);
  const needsSession = needsCase || screen === 'cases' || screen === 'final';
  const invalid = (needsSession && !session) || (needsCase && !caseId);

  useEffect(() => {
    if (invalid) go(session ? 'cases' : 'identify');
  }, [invalid, session, go]);

  if (invalid) return null;
  const Page = PAGES[screen];
  return (
    <AnimatePresence mode="wait">
      <motion.main key={screen + (caseId ?? '')} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
        <Page />
      </motion.main>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <GameProvider>
        <div className="app-frame">
          <Router />
        </div>
      </GameProvider>
    </MotionConfig>
  );
}
