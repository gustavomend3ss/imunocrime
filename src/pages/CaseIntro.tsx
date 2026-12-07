import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronDown, MapPin, Play, Stethoscope } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getCase } from '../data/cases';
import { BackButton, Button } from '../components/ui';
import { AudioSettings } from '../components/AudioSettings';
import { DialogueBox } from '../features/dialogue/DialogueBox';
import { Panorama } from '../features/investigation/Panorama';
import { formatMMSS, maxScore, PTS } from '../utils/rules';

/** Briefing: cenário, falas de abertura e as regras de pontuação do caso. O relógio só começa no fim. */
export function CaseIntro() {
  const { caseId, go, beginCase, track } = useGame();
  const c = getCase(caseId!);
  const [step, setStep] = useState<'talk' | 'mission'>('talk');
  const [rulesOpen, setRulesOpen] = useState(c.number === '001');
  useEffect(() => track(c.scenes[0].ambience ?? 'trilha'), [c, track]);

  const start = () => {
    beginCase(c.id);
    go('investigation', c.id);
  };

  return (
    <div className="page-wide max-w-[760px]">
      <header className="flex items-center gap-2">
        <BackButton onClick={() => go('cases')} label="Voltar aos dossiês" />
        <div className="min-w-0 flex-1">
          <p className="typed text-brilho">Caso {c.number} · chamado</p>
          <h1 className="h-display text-2xl sm:text-3xl">{c.title}</h1>
        </div>
        <AudioSettings />
      </header>

      <Panorama scene={c.scenes[0]} pins={[]} onPin={() => undefined} maxHeight={360} minHeight={220} />
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-papel/75">
        <span className="inline-flex items-center gap-1">
          <MapPin size={14} aria-hidden="true" /> {c.location}
        </span>
        <span className="inline-flex items-center gap-1">
          <Stethoscope size={14} aria-hidden="true" /> {c.patient}
        </span>
      </p>

      {step === 'talk' ? (
        <DialogueBox lines={c.intro} onDone={() => setStep('mission')} doneLabel="Ver a missão" />
      ) : (
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="folha flex flex-col gap-4 p-5">
          <div>
            <p className="typed text-carimbo">Missão</p>
            <p className="mt-1 text-lg leading-snug">{c.mission}</p>
          </div>
          {/* As regras abrem sozinhas só no primeiro caso; nos outros ficam recolhidas (são as mesmas). */}
          <details open={rulesOpen} onToggle={(e) => setRulesOpen(e.currentTarget.open)} className="group">
            <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-2 rounded-[8px] font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
              Como os pontos funcionam
              <ChevronDown size={20} className="shrink-0 transition group-open:rotate-180" aria-hidden="true" />
            </summary>
            <table className="w-full text-sm">
              <tbody className="[&_td]:py-1.5 [&_tr]:border-b [&_tr]:border-tinta/10">
                <tr>
                  <td>Pista registrada</td>
                  <td className="num text-right font-bold text-confirma">+{PTS.pista}</td>
                </tr>
                <tr>
                  <td>Laudo certo de primeira (multiplica pelo combo, até ×2)</td>
                  <td className="num text-right font-bold text-confirma">+{PTS.laudo}</td>
                </tr>
                <tr>
                  <td>Laudo certo na segunda tentativa (só libera a explicação)</td>
                  <td className="num text-right font-bold">0</td>
                </tr>
                <tr>
                  <td>Laudo errado (zera o combo)</td>
                  <td className="num text-right font-bold text-carimbo">{PTS.laudoErro}</td>
                </tr>
                <tr>
                  <td>Quadro montado / cada conferência errada</td>
                  <td className="num text-right font-bold">
                    <span className="text-confirma">+{PTS.quadro}</span> / <span className="text-carimbo">{PTS.quadroErro}</span>
                  </td>
                </tr>
                <tr>
                  <td>Veredito certo de primeira (× combo) / errado</td>
                  <td className="num text-right font-bold">
                    <span className="text-confirma">+{PTS.veredito}</span> / <span className="text-carimbo">{PTS.vereditoErro}</span>
                  </td>
                </tr>
                <tr>
                  <td>Dica científica no quadro (a orientação de onde ir é grátis)</td>
                  <td className="num text-right font-bold text-carimbo">{PTS.dica}</td>
                </tr>
                <tr>
                  <td>Bônus de tempo (integral até {formatMMSS(c.parMs)}, zera no dobro)</td>
                  <td className="num text-right font-bold text-confirma">até +{PTS.tempoMax}</td>
                </tr>
              </tbody>
            </table>
          </details>
          <p className="num -mb-2 flex flex-wrap justify-between gap-x-3 text-sm text-tinta/75">
            <span>Máximo do caso: {maxScore(c)} pontos</span>
            {!rulesOpen && <span>Bônus integral até {formatMMSS(c.parMs)}</span>}
          </p>
          <div className="flex flex-col gap-1.5">
            <Button block icon={<Play size={18} />} onClick={start} sound="transicao">
              Começar a investigação
            </Button>
            <p className="text-center text-xs text-tinta/65">O cronômetro começa no toque.</p>
          </div>
        </motion.section>
      )}
    </div>
  );
}
