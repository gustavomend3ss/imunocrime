# Versão 3.2: melhorias de tela e de jogabilidade

Feitas depois de uma auditoria visual de todas as telas em 320 × 568, 390 × 844 e 1280 × 800. Nenhuma regra de pontuação mudou: a pontuação máxima continua 2.100 / 2.340 / 2.580 e 1.035 na rodada relâmpago, então o servidor do ranking não precisou mudar.

## O que mudou

| Problema encontrado | O que foi feito | Arquivos |
|---|---|---|
| Ao rolar até o dossiê, o placar e o cronômetro saíam da tela | O placar do caso (etapas, cronômetro e pontos) fica preso no topo enquanto a página rola. Ganha fundo e sombra só quando gruda. | `src/pages/Investigation.tsx` |
| Avisos ("Sequência confirmada +250", "0 de 4 no lugar certo") cobriam o placar | Os avisos aparecem na base da tela. O aviso "Primeiro responda o laudo" saiu, porque a janela do laudo já explica o bloqueio. | `src/components/ui.tsx`, `src/pages/Investigation.tsx` |
| O "+250" que sai do placar ficava parado por cima do texto | Ele aparece e some sozinho em pouco mais de 1 segundo. O multiplicador do combo pulsa quando sobe. | `src/features/hud/Hud.tsx` |
| Ninguém sabia quando o bônus de tempo acabava | O cronômetro tem uma barra fina que enche até o tempo de referência (4, 6 ou 8 min) e fica vermelha depois dele. | `src/features/hud/Hud.tsx` |
| Nomes das etapas cortados ("Anál…", "Qua…") no celular | No celular aparece só a etapa atual ("Quadro 3/4"); no computador, as quatro. O título do caso quebra em duas linhas em vez de ser cortado. | `src/pages/Investigation.tsx` |
| Erro no laudo não dizia que o combo tinha zerado | Ao lado dos pontos aparece "combo zerado" (erro) ou "combo ×1,5" (acerto). | `src/features/quiz/QuestionCard.tsx` |
| Botão "Conferir sequência (erro custa 75)" quebrava em duas linhas | Botão com rótulo curto; o custo fica escrito embaixo. | `src/features/investigation/SequenceBoard.tsx` |
| Botão "Começar: o cronômetro dispara agora" quebrava em duas linhas; tabela de pontos repetida nos três casos | Botão "Começar a investigação" com a frase "O cronômetro começa no toque" embaixo. A tabela abre sozinha só no Caso 001; nos outros fica recolhida. | `src/pages/CaseIntro.tsx` |
| Rodada relâmpago: o jogador não sabia se tinha acertado nem qual era a resposta | Depois de cada toque aparece "Certo · +33" ou "Errou: era verdadeira · −30", e uma trilha de 20 pontinhos mostra acertos e erros. Um segundo toque na mesma afirmação é ignorado. | `src/pages/Blitz.tsx` |
| Resultado final: a foto do animal cobria o número do caso e a nota | Cartões refeitos: foto, caso, pontos com a nota ao lado, tempo. | `src/pages/Final.tsx` |
| Menu com metade da tela vazia | Os três pacientes da temporada aparecem como fotos presas no mural. | `src/pages/Menu.tsx` |
| Ranking sem internet mostrava uma frase solta | Mensagem explicando o que fazer e botão "Tentar de novo". | `src/pages/Ranking.tsx` |
| Seta do aviso "Arraste o cenário" passava por cima do texto | A seta anima dentro de um espaço próprio. | `src/features/investigation/Panorama.tsx` |
| Emenda no fundo ao rolar páginas longas (o iOS ignora `background-attachment: fixed`) | O fundo virou uma camada fixa própria. | `src/styles/index.css` |
| Botões com ícone apertados em telas de 320 px ("Como jogar" em duas linhas) | Espaçamento menor abaixo de 360 px; "Pedir dica científica (−100)" encurtado. | `src/styles/index.css`, `src/pages/Investigation.tsx` |
| Sem retorno tátil | Celulares Android vibram de leve no acerto e duas vezes no erro (desliga junto com o som). | `src/services/audio.ts` |

## Testes

Os resultados estão em `docs/relatorio-testes.md`, seção "Versão 3.2".
