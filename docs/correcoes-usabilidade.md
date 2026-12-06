# Correções de usabilidade (homologação com o grupo de Veterinária)

Versão 3.1. Relatos de uma participante durante a homologação, a causa encontrada e o que mudou.

## 1. "A lupa desapareceu durante a investigação"

**Causas encontradas (reproduzidas no navegador):**

1. Assim que o parasito era localizado, a janela trocava sozinha a lupa pela foto da pista e pelo laudo, cerca de meio segundo depois. Para quem ainda estava com o dedo na imagem, a lupa simplesmente sumia.
2. A lupa podia ficar com metade (ou mais) fora da imagem quando o dedo ia até a borda.
3. Se a área da lupa fosse medida com 0 px (janela ainda abrindo), as contas davam `NaN` e a lupa não era desenhada. Esse caso apareceu nos testes automáticos.
4. A descoberta exigia a lupa parada cerca de 0,3 s sobre o parasito. Quem varria a imagem com o dedo passava por cima sem a descoberta acontecer (o robô "novato" ficou preso exatamente aqui).

**Correções:**

- A lupa fica na tela durante todo o exame e continua depois da descoberta, com o aviso "Parasito localizado" e um anel verde pulsando no ponto.
- A pista só é registrada pelo botão **Registrar evidência**, que fica bloqueado ("Encontre o parasito para registrar") até a descoberta.
- Basta a lupa passar sobre o parasito enquanto o dedo arrasta; soltar o dedo perto dele também conta.
- A lupa nunca sai da área visível. O diâmetro se ajusta à tela (de 96 a 150 px).
- Medidas zeradas são ignoradas; captura do toque no próprio quadro (`setPointerCapture`), `touch-action: none` e tratamento de toque cancelado.
- Na primeira vez aparece a instrução animada "Arraste a lupa com o dedo".
- Na revisão da pista há o botão **Examinar de novo com a lupa**, que reabre a lupa já com o parasito localizado, sem registrar nem pontuar de novo.

Arquivos: `src/features/investigation/LensInspector.tsx`, `src/features/evidence/EvidenceSheet.tsx`.

## 2. "Respostas corretas com borda verde antes de serem selecionadas"

**Causa encontrada:** não era a lógica da resposta. No celular, o navegador mantém o estado de "passar o mouse" (`:hover`) no ponto do último toque. O toque que achou o parasito (ou que abriu a pista) caía em cima de uma alternativa da tela seguinte, e essa alternativa ganhava borda colorida antes de qualquer resposta. O teste de diagnóstico mediu: duas alternativas com borda cinza e uma com borda roxa, sem nenhuma resposta dada. Além disso:

- o foco automático da janela ia para a primeira alternativa;
- reabrir uma pista já respondida (pela polaroide do dossiê ou pelo alfinete) mostrava a resposta em verde sem dizer que era uma revisão;
- trocar de uma pista para outra sem fechar a janela podia mostrar por um instante o carimbo da pista anterior.

O registro das respostas no LocalStorage e a nova partida estavam corretos (verificado nos testes).

**Correções:**

- Alternativas não respondidas têm uma única classe de estilo (`NEUTRAL_OPTION`), idêntica para todas. O realce de passar o mouse só existe em aparelhos com mouse (`@media (hover: hover)`), e é neutro (cinza), sem a cor de destaque.
- O foco inicial da janela vai para a própria janela ou para o botão de continuar, nunca para uma alternativa.
- O verde só aparece na alternativa escolhida quando ela é a certa, ou quando a resposta é revelada depois de dois erros (com o aviso "Resposta correta revelada").
- **Modo revisão** identificado: rótulo "Pista E0X · revisão", aviso "Esta resposta já foi registrada e não muda mais a pontuação" e alternativas travadas.
- A janela da pista é recriada a cada pista (`key`), sem estado reaproveitado.

Arquivos: `src/features/quiz/QuestionCard.tsx`, `src/components/ui.tsx`, `src/features/evidence/EvidenceSheet.tsx`, `src/pages/Investigation.tsx`.

## 3. "Tocava em vários elementos do cenário e não encontrava as pistas restantes"

**Causas:** alfinetes pequenos (44 px) e sem texto; parte do cenário fora da tela no celular, sem indicação clara de que dava para arrastar; pistas do painel de análise listadas lá embaixo, depois do dossiê; pistas bloqueadas sem explicar do que dependiam; a única ajuda de localização era a dica paga.

**Correções:**

- Alfinetes de 54 px com área de toque de 88 × 94 px, rótulo do que fazer ("Lupa", "Conversar", "Examinar", "Ler"), pulsação suave enquanto pendentes, selo "Nova" quando acabaram de ser liberados e versão verde menor "Registrada" depois de coletados.
- Alfinetes próximos são afastados automaticamente para as áreas de toque nunca se sobreporem (o teste encontrou a sobreposição na Luna, entre a lupa e a região lombar).
- Aviso animado "Arraste o cenário para os lados" até o primeiro arraste.
- Minimapa abaixo do cenário: mostra o cenário inteiro, o trecho visível e os alfinetes (dourado = pendente, verde = registrado); tocar leva àquela região. As setas ficam ao lado do minimapa (não cobrem alfinetes) e ficam douradas quando há pista daquele lado.
- **Próximo passo (orientação gratuita)**, logo abaixo do cenário, sempre diz onde continuar: laudo pendente, alfinete do cenário, painel de análise, área liberada ou análise. O botão rola o cenário até o alfinete e o destaca.
- Painel de análise logo abaixo da orientação, com borda e selo "Pista disponível" quando há exame liberado; itens bloqueados dizem "Libera depois de E01".
- Contador de pistas registradas, disponíveis e bloqueadas.
- Dossiê navegável: tocar numa pista registrada abre a revisão; numa disponível, mostra onde está; numa bloqueada, diz o que falta.
- Abas de local (Caso 003) com o número de pistas pendentes e "(após E03)" quando bloqueadas.

## 4. "Não entendia como prosseguir"

**Correções no fluxo depois de cada pista:** feedback da resposta (carimbo) → pontos → explicação científica → botão **Continuar investigação** → volta ao cenário com aviso do que foi liberado ("Nova pista liberada no painel de análise") e selo "Nova" no alfinete ou no painel. Se não sobrou pista no cenário atual, a orientação fica dourada e a tela rola até ela. Com laudo pendente, a janela avisa: "Responda o laudo para continuar. O cenário e as outras pistas ficam bloqueados até lá."

## 5. Orientação × dica

- **Orientação** (onde ir) é gratuita e não fala de ciência: usa só o nome do alfinete ou do painel.
- **Dica** paga (−100) ficou só no quadro de evidências, onde ajuda a resolver a sequência científica.
- A dica paga da investigação foi removida: ela apenas dizia onde estava a pista, e o jogador não deve perder pontos por dificuldade de interface.

## 6. Mais difícil (pedido do grupo), sem mexer na interface

| Regra | Antes | Agora | Motivo |
|---|---|---|---|
| Laudo certo na 2ª tentativa | +30 | 0 | chute não compensa; a explicação continua aparecendo |
| 1º erro no quadro | marcava as posições erradas | só diz quantos cartões estão certos | obriga a pensar no mecanismo; do 2º erro em diante as posições são marcadas |
| Rodada relâmpago | 60 s | 45 s | mais pressão; as 20 afirmações continuam |
| Tempo de referência (bônus integral) | 5, 7 e 9 min | 4, 6 e 8 min | — |

A pontuação **máxima** não mudou (2.100 / 2.340 / 2.580 / 1.035), então os limites do servidor e o ranking continuam válidos sem migração.

## Testes executados

Ver `docs/relatorio-testes.md`, seção "Versão 3.1".
