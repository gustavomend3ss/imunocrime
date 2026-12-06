import { ChevronLeft, Clock, FlaskConical, Hand, Lightbulb, Lock, Search, Trophy } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { A } from '../data/assets';
import { CREDITS } from '../data/credits';

function Header({ title }: { title: string }) {
  const { go } = useGame();
  return (
    <header className="flex items-center gap-3">
      <button type="button" className="icon-btn" onClick={() => go('menu')} aria-label="Voltar ao menu">
        <ChevronLeft size={24} />
      </button>
      <h1 className="title text-4xl">{title}</h1>
    </header>
  );
}

export function HowToPlay() {
  const steps = [
    { icon: Hand, title: 'Explore o cenário', text: 'Toque nos marcadores brilhantes: animais, pessoas, documentos e lesões escondem pistas.' },
    { icon: Search, title: 'Use a lupa', text: 'Em algumas pistas, arraste a lupa sobre o animal até encontrar o parasito.' },
    { icon: FlaskConical, title: 'Painel de análise', text: 'Novas análises de laboratório aparecem conforme você encontra pistas.' },
    { icon: Lock, title: 'Quadro de evidências', text: 'Com todas as pistas, organize os cartões na ordem certa e confirme a sequência.' },
    { icon: Lightbulb, title: 'Dicas', text: 'Se travar, peça uma dica (−50 pontos). Reler pistas é sempre grátis.' },
    { icon: Clock, title: 'Cronômetro', text: 'Começa depois da introdução de cada caso e não tem limite. Ele continua contando se você sair do caso.' },
    { icon: Trophy, title: 'Pontuação', text: 'Pista +50 · relação correta +100 · caso solucionado +500 · erro no quadro −25. Máximo: 3.600 pontos.' },
  ];
  return (
    <div className="page">
      <Header title="Como jogar" />
      <p className="font-semibold text-cream/90">Você é investigador do Departamento de Investigação Imunológica. Resolva três casos, desbloqueados em sequência, ao lado da Dra. Helena.</p>
      <ol className="flex flex-col gap-2">
        {steps.map(({ icon: I, title, text }, i) => (
          <li key={title} className="panel flex gap-3 p-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-arcade font-title text-xl font-extrabold text-night">{i + 1}</span>
            <span>
              <strong className="flex items-center gap-1.5 font-title text-lg uppercase">
                <I size={18} className="text-cyan" aria-hidden="true" /> {title}
              </strong>
              <span className="text-sm font-semibold text-cream/85">{text}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="paper p-3 text-sm font-semibold">Ranking: vence quem solucionar mais casos; empate é decidido pelo menor tempo total, depois maior pontuação e menos dicas.</p>
    </div>
  );
}

export function Credits() {
  return (
    <div className="page">
      <Header title="Créditos" />
      <img src={A.branding.logo} alt="ImunoCrime" className="mx-auto w-full max-w-[300px]" />
      <section className="panel flex flex-col gap-1 p-4 text-center">
        <p className="kicker">{CREDITS.project}</p>
        <p className="font-semibold">Tema: {CREDITS.theme}</p>
      </section>
      <section className="paper p-4">
        <p className="kicker text-stamp">Integrantes</p>
        <ul className="mt-2 grid gap-1 font-bold">
          {CREDITS.members.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </section>
      <section className="panel flex flex-col gap-2 p-4 text-sm font-semibold">
        <p className="kicker">Recursos e licenças</p>
        <ul className="list-disc pl-5">
          {CREDITS.resources.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="kicker mt-2">Efeitos sonoros e trilha</p>
        <ul className="list-disc pl-5">
          {CREDITS.audio.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-cream/70">{CREDITS.pending}</p>
      </section>
    </div>
  );
}
