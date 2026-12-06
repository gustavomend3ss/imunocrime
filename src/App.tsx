import { useEffect } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { GameProvider, useGame, type Screen } from './context/GameContext';
import { Blitz } from './pages/Blitz';
import { CaseIntro } from './pages/CaseIntro';
import { CaseSelect } from './pages/CaseSelect';
import { Final } from './pages/Final';
import { Identify } from './pages/Identify';
import { Credits, HowToPlay } from './pages/Info';
import { Investigation } from './pages/Investigation';
import { Menu } from './pages/Menu';
import { Ranking } from './pages/Ranking';
import { Report } from './pages/Report';
import { Splash } from './pages/Splash';

const PAGES: Record<Screen, () => JSX.Element | null> = {
  splash: Splash,
  menu: Menu,
  identify: Identify,
  cases: CaseSelect,
  intro: CaseIntro,
  investigation: Investigation,
  report: Report,
  blitz: Blitz,
  final: Final,
  ranking: Ranking,
  howto: HowToPlay,
  credits: Credits,
};

function Router() {
  const { screen, caseId, session, go } = useGame();
  const needsCase = ['intro', 'investigation', 'report'].includes(screen);
  const needsSession = needsCase || ['cases', 'final', 'blitz'].includes(screen);
  const caseLocked = needsCase && !!session && !!caseId && session.cases[caseId].status === 'locked';
  const blitzLocked = screen === 'blitz' && !!session && Object.values(session.cases).some((p) => p.status !== 'solved');
  const reportEarly = screen === 'report' && !!session && !!caseId && session.cases[caseId].status !== 'solved';
  const invalid = (needsSession && !session) || (needsCase && !caseId) || caseLocked || blitzLocked || reportEarly;

  useEffect(() => {
    if (invalid) go(session ? 'cases' : 'identify');
  }, [invalid, session, go]);

  if (invalid) return null;
  const Page = PAGES[screen];
  // Sem animação de saída: a tela antiga nunca chega a ver o estado da tela nova.
  return (
    <motion.main key={screen + (caseId ?? '')} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }}>
      <Page />
    </motion.main>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <GameProvider>
        <Router />
      </GameProvider>
    </MotionConfig>
  );
}
