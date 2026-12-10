import { useGame } from '../context/GameContext';
import { A } from '../data/assets';
import { BLITZ } from '../data/blitz';
import { CASES } from '../data/cases';
import { CREDITS } from '../data/credits';
import { BackButton } from '../components/ui';
import { BLITZ_SECONDS, blitzMax, maxScore, PTS } from '../utils/rules';

function Header({ title }: { title: string }) {
  const { go } = useGame();
  return (
    <header className="flex items-center gap-3">
      <BackButton onClick={() => go('menu')} label="Voltar ao menu" />
      <h1 className="h-display text-3xl">{title}</h1>
    </header>
  );
}

export function HowToPlay() {
  const steps = [
    { title: 'Explore o cenário', text: 'Arraste o cenário para os lados e toque nos alfinetes dourados. Perdido? O quadro “Próximo passo”, logo abaixo do cenário, mostra onde continuar, de graça.' },
    { title: 'Responda o laudo', text: 'Toda pista termina com uma pergunta. Acertou de primeira? Ganha pontos e aumenta o combo. Errou? Perde pontos e o combo zera.' },
    { title: 'Assista à análise', text: 'Com todas as pistas, a Dra. Vanessa mostra o mecanismo imunológico em uma animação.' },
    { title: 'Monte o quadro', text: 'Organize os cartões na ordem dos acontecimentos. Cada conferência errada custa pontos.' },
    { title: 'Dê o veredito', text: 'Escolha a conclusão que explica o caso. É a pergunta que mais vale e mais pune.' },
    { title: 'Rodada relâmpago', text: `Depois dos três casos: ${BLITZ_SECONDS} segundos de verdadeiro ou falso para somar pontos extras.` },
  ];
  const max = CASES.reduce((s, c) => s + maxScore(c), 0) + blitzMax(BLITZ.length);
  return (
    <div className="page">
      <Header title="Como jogar" />
      <p className="text-lg leading-snug text-papel/85">Você é investigador do Departamento de Investigação Imunológica. Três casos, liberados em sequência, ao lado da Dra. Vanessa.</p>
      <ol className="flex flex-col gap-2">
        {steps.map((s, i) => (
          <li key={s.title} className="mesa flex gap-3 p-3">
            <span className="num grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ouro font-display font-bold text-breu">{i + 1}</span>
            <span>
              <strong className="block font-display text-base font-bold">{s.title}</strong>
              <span className="text-sm leading-snug text-papel/80">{s.text}</span>
            </span>
          </li>
        ))}
      </ol>
      <section className="folha p-4">
        <h2 className="h-section mb-2">Tabela de pontos</h2>
        <table className="w-full text-sm">
          <tbody className="[&_td]:py-1.5 [&_tr]:border-b [&_tr]:border-tinta/10">
            <tr><td>Pista registrada</td><td className="num text-right font-bold">+{PTS.pista}</td></tr>
            <tr><td>Laudo certo de primeira</td><td className="num text-right font-bold">+{PTS.laudo} × combo</td></tr>
            <tr><td>Laudo certo na segunda tentativa</td><td className="num text-right font-bold">0</td></tr>
            <tr><td>Laudo errado</td><td className="num text-right font-bold text-carimbo">{PTS.laudoErro}</td></tr>
            <tr><td>Quadro montado</td><td className="num text-right font-bold">+{PTS.quadro}</td></tr>
            <tr><td>Conferência errada do quadro</td><td className="num text-right font-bold text-carimbo">{PTS.quadroErro}</td></tr>
            <tr><td>Veredito certo de primeira</td><td className="num text-right font-bold">+{PTS.veredito} × combo</td></tr>
            <tr><td>Veredito errado</td><td className="num text-right font-bold text-carimbo">{PTS.vereditoErro}</td></tr>
            <tr><td>Dica científica (quadro)</td><td className="num text-right font-bold text-carimbo">{PTS.dica}</td></tr>
            <tr><td>Bônus de tempo por caso</td><td className="num text-right font-bold">até +{PTS.tempoMax}</td></tr>
          </tbody>
        </table>
        <p className="mt-3 text-sm leading-snug text-tinta/75">
          O combo sobe 0,25 a cada acerto de primeira seguido (laudos, quadro e veredito) e chega a ×2. Pontuação máxima: {max}.
        </p>
      </section>
      <p className="text-sm leading-snug text-papel/75">
        Ranking: vence a maior pontuação; empate é decidido pelo menor tempo total e depois pela maior precisão. Quem joga de novo com o mesmo nome fica só com o melhor resultado.
      </p>
    </div>
  );
}

export function Credits() {
  return (
    <div className="page">
      <Header title="Créditos" />
      <img src={A.branding.logo} alt="ImunoCrime" className="w-full max-w-[280px]" />
      <section className="folha p-4">
        <p className="typed text-carimbo">{CREDITS.project}</p>
        <p className="mt-1">Tema: {CREDITS.theme}</p>
        <h2 className="h-section mt-4">Integrantes</h2>
        <ul className="mt-1 grid gap-0.5">
          {CREDITS.members.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </section>
      <section className="mesa flex flex-col gap-2 p-4 text-sm leading-snug">
        <h2 className="h-section">Recursos e licenças</h2>
        <ul className="list-disc pl-5">
          {CREDITS.resources.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <h2 className="h-section mt-2">Efeitos sonoros e trilha</h2>
        <ul className="list-disc pl-5">
          {CREDITS.audio.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-papel/65">{CREDITS.pending}</p>
      </section>
    </div>
  );
}
