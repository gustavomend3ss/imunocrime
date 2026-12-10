# ImunoCrime — Investigação Veterinária

> Todo sintoma é uma pista. Toda resposta imunológica tem uma explicação.

Jogo web didático de Medicina Veterinária sobre **imunidade contra artrópodes parasitos**: imunidade natural, hipersensibilidade, imunidade induzida e vacinas contra artrópodes. Funciona no navegador do celular (Android e iPhone) e no computador, sem instalação e sem criar conta.

Versão publicada: <https://imunocrime.vercel.app>

| Caso | Tema | Paciente | Pistas | Sequência | Máximo |
|---|---|---|---|---|---|
| 001 — O invasor silencioso (fácil) | Imunidade natural | Sâmara (vaca) | 5 | 4 etapas | 2.100 |
| 002 — O mistério da coceira (média) | Hipersensibilidade | Lívia (cadela) | 6 | 5 etapas | 2.340 |
| 003 — A proteção invisível (difícil) | Imunidade induzida e vacina Bm86 | Kaily, Kau e Vic (vacas) | 7 | 6 etapas | 2.580 |
| Rodada relâmpago | Os três temas | — | 20 afirmações | — | 1.035 |

Textos, diálogos, pistas e condições de desbloqueio seguem os roteiros `ImunoCrime_Caso_00X.pdf`.

## Como se joga

Cada caso tem quatro etapas:

1. **Pistas.** O cenário aparece inteiro, na proporção original; no celular o jogador arrasta para os lados (há um minimapa embaixo). Os alfinetes dourados, com rótulo do que fazer, abrem as pistas (conversa, lupa, exame, prontuários, gráfico). O quadro **Próximo passo** diz sempre onde continuar, de graça.
2. **Laudo.** Toda pista termina com uma pergunta de múltipla escolha sobre o que ela significa. É obrigatória: a investigação não avança com laudo pendente.
3. **Análise e quadro.** A Dra. Vanessa Paulino mostra o mecanismo em animação; depois o jogador monta a sequência no quadro de evidências.
4. **Veredito.** Uma pergunta final com quatro conclusões possíveis.

Depois dos três casos libera a **rodada relâmpago**: 45 segundos de verdadeiro ou falso. O relatório de cada caso mostra a nota (S, A, B, C ou D), o extrato de pontos, os laudos errados com a resposta certa e os limites científicos.

## Pontuação

| Ação | Pontos |
|---|---|
| Pista registrada | +40 |
| Laudo certo de primeira | +100 × combo |
| Laudo certo na segunda tentativa | 0 (só libera a explicação) |
| Laudo errado | −40 (zera o combo) |
| Quadro montado | +250 |
| Conferência errada do quadro | −75 (zera o combo) |
| Veredito certo de primeira | +300 × combo |
| Veredito errado | −150 |
| Dica científica (só no quadro) | −100 |
| Bônus de tempo por caso | até +300 (integral até 4, 6 e 8 min; zera no dobro) |
| Rodada relâmpago | +30 × combo por acerto, −30 por erro |

O combo sobe 0,25 a cada acerto de primeira seguido e chega a ×2. Na primeira conferência errada do quadro, o jogo só diz quantos cartões estão certos; as posições erradas aparecem a partir do segundo erro. A orientação de navegação é gratuita: só a dica científica do quadro custa pontos. As alternativas aparecem em ordem diferente para cada jogador, para dificultar a cola. A pontuação de um caso nunca fica negativa.

## Tecnologias

React 18 + TypeScript + Vite · Tailwind CSS · Motion (animações) · Lucide (ícones) · Supabase (ranking compartilhado) · LocalStorage (progresso individual) · Vercel (hospedagem). Fontes: Bricolage Grotesque, Atkinson Hyperlegible e Special Elite.

## Rodar no computador

Requisitos: Node.js 18 ou superior.

```bash
npm install
cp .env.example .env.local   # preencha com os dados do Supabase (opcional)
npm run dev                  # http://localhost:5173
npm test                     # testes automatizados
npm run build                # gera a versão de produção em dist/
```

Sem o `.env.local`, o jogo funciona em **modo local**: o ranking fica só no aparelho, com um aviso na tela.

## Supabase (ranking compartilhado)

O projeto **imunocrime** já está criado e configurado. Para recriar em outra conta:

1. Crie um projeto em <https://supabase.com> (plano gratuito).
2. No **SQL Editor**, execute `supabase/migrations/001_ranking.sql` (troque `TROQUE_ESTE_PIN` por um PIN secreto) e depois `002_ranking_v3.sql`.
3. Em **Project Settings → API**, copie a *Project URL* e a chave *publishable/anon* para `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.

Segurança: RLS ativo (todos podem **ler**, ninguém grava direto na tabela); gravação só pela função `submit_result`, que valida nome, pontuação máxima por quantidade de casos (2.100 / 4.440 / 7.020, mais 1.035 da rodada relâmpago), precisão entre 0 e 100, tempo mínimo de 30 s por caso e intervalo entre envios. Zerar o ranking exige o PIN, guardado só como hash num schema privado. A chave `service_role` nunca é usada no frontend.

## Publicar na Vercel

O projeto já está ligado ao repositório: cada `git push` na branch `main` publica uma nova versão. Para recriar:

1. Em <https://vercel.com/new>, importe o repositório do GitHub.
2. Framework: **Vite** (detectado sozinho). Build: `npm run build`. Saída: `dist`.
3. Em **Environment Variables**, adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
4. Clique em **Deploy**.

## Competição em sala

1. **Antes:** *Ranking → Área do professor*, digite o PIN e toque em **Zerar ranking**.
2. Projete o **modo telão**: *Ranking → Abrir no telão da sala* (ou abra `https://imunocrime.vercel.app/?telao`). Ele mostra o pódio, a classificação e um QR code para os alunos entrarem; atualiza sozinho a cada 8 s.
3. Cada aluno ou equipe abre o link, digita o nome e joga. Os pontos sobem a cada caso fechado e ao fim da rodada relâmpago.
4. Classificação: maior pontuação → menor tempo total → maior precisão. Quem joga de novo com o mesmo nome fica só com o melhor resultado.

## Estrutura

```
public/assets/       imagens (WebP) e áudios (MP3)
src/data/cases/      conteúdo dos 3 casos: textos, pistas, laudos, quadro e veredito
src/data/blitz.ts    afirmações da rodada relâmpago
src/features/        cenário panorâmico, lupa, quadro, laudos, diálogo, placar, ranking
src/pages/           telas do fluxo (abertura → menu → casos → relatório → relâmpago → final)
src/utils/rules.ts   regras puras: pontuação, combo, cronômetro, desbloqueio, dicas, ranking
src/services/        áudio, armazenamento local, ranking (Supabase)
scripts/             recorte das figuras do pack de imagens
supabase/            scripts SQL do ranking
tests/               testes automatizados (Vitest)
docs/                testes, limitações, pendências, inventário
```

## Documentação

- [docs/correcoes-usabilidade.md](docs/correcoes-usabilidade.md) — relatos da homologação, causas e correções
- [docs/melhorias-v3.2.md](docs/melhorias-v3.2.md) — melhorias de tela e de jogabilidade da versão 3.2
- [docs/relatorio-testes.md](docs/relatorio-testes.md)
- [docs/limitacoes.md](docs/limitacoes.md)
- [docs/pendencias-cientificas.md](docs/pendencias-cientificas.md)
- [docs/inventario-recursos.md](docs/inventario-recursos.md)
