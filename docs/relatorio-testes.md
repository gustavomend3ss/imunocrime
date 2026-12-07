# Relatório de testes

## Versão 3.2 — melhorias de tela e de jogabilidade

O que mudou está em `docs/melhorias-v3.2.md`. Todos os testes abaixo rodaram contra o build final desta versão (`npm run build` + `vite preview`).

### Auditoria visual (antes das mudanças)

Capturas de todas as telas (menu, identificação, dossiês, chamado, missão, conversa, lupa, laudo, análise, quadro, veredito, relatório, ranking, rodada relâmpago, resultado final) em 320 × 568, 390 × 844 e 1280 × 800. Problemas encontrados: avisos cobrindo o placar; "+250" parado por cima do texto; nomes das etapas cortados no celular; botões quebrando em duas linhas ("Conferir sequência (erro custa 75)", "Começar: o cronômetro dispara agora", "Como jogar" em 320 px); seta do aviso de arraste sobre o texto; foto do animal cobrindo a nota no resultado final; rodada relâmpago sem retorno visível do acerto; menu com metade da tela vazia; emenda no fundo em páginas longas.

### Testes automatizados — `npm test`: 80 passando

Os 78 da versão 3.1 e mais 2 de tela: o laudo errado mostra a perda e "combo zerado" (e o acerto mostra o multiplicador); o botão do quadro tem rótulo curto, fica desativado até preencher e tem o custo do erro escrito ao lado.

### Campanha completa com toque real (`e2e4.py`)

Em **320 × 568, 360 × 800, 390 × 844, 430 × 932, 768 × 1024, 1280 × 800 e 1920 × 1080**: todas as verificações da versão 3.1 (lupa, alternativas neutras, revisão sem pontos, nova partida sem sobras, recarga no meio do caso, alfinetes sem sobreposição) e as pontuações 1.485 (Caso 001 com erros), 2.100 / 2.340 / 2.580 e relâmpago 1.035, total **8.055 nas 7 telas**. Nenhum erro de JavaScript e nenhuma rolagem horizontal. Verificado à parte: o placar fica preso no topo ao rolar (posição y = 0) e o aviso aparece na base da tela.

### Robô "novato" e estresse

- Novato (só segue "Próximo passo"), 320 × 568 e 390 × 844: concluiu os três casos, 18 toques na orientação, **0 vezes sem saber o que fazer**.
- Estresse ("macaco", 8 ou 16 ações aleatórias por passo, inclusive rotação de tela e Esc): **12 execuções** em 320, 360, 390 e 430 px. Todas concluíram os três casos, sem erro de JavaScript e sem nenhuma invariante de pontuação violada.
- Rodada relâmpago (`stress_final.py`): rajada de 12 toques registrou 12 respostas, uma por afirmação; tempo esgotado encerrou a rodada.

### Problemas encontrados pelos testes desta versão

1. Numa campanha em 430 × 932, a rodada relâmpago deu 915 em vez de 1.035. Causa: durante os 0,18 s em que o cartão anterior sai da tela, o robô lia o texto do cartão errado. Para o jogador não havia erro (o botão sempre responde a afirmação da vez), mas um segundo toque rápido na mesma afirmação tocava o som e mostrava o retorno duas vezes. Corrigido: um toque por afirmação, e os botões informam qual afirmação respondem (o robô passou a ler daí).
2. Numa execução de estresse com três robôs ao mesmo tempo, o robô tentou tocar em "Continuar" numa janela que o próprio macaco tinha acabado de fechar com Esc e esperou 30 s. Era uma corrida do robô, não do jogo: a mesma semente, rodada de novo, passou. O robô agora tolera a janela fechando.
3. No resultado final, a primeira correção dos cartões dos casos deixou as fotos grandes demais (altura em porcentagem dentro de grade). Corrigido com altura fixa; conferido na captura.

## Versão 3.1 — correções de usabilidade da homologação

### Testes automatizados — `npm test`: 78 passando

- `tests/rules.test.ts` (50): regras da versão 3 atualizadas (2ª tentativa vale 0) e novos testes de regressão: a orientação gratuita não muda a pontuação e não cita o conteúdo da pista; laudo pendente vem antes de tudo; sem alfinete na cena, aponta o painel; no Caso 003 aponta o laboratório liberado; **seguir só a orientação conclui os três casos**; contadores e dependências; relâmpago de 45 s e tempos de 4/6/8 min; pontuação máxima inalterada.
- `tests/ui.test.tsx` (28, componentes em jsdom): para **cada um dos 18 laudos e 3 vereditos**, todas as alternativas não respondidas têm exatamente a mesma classe, sem cor de destaque e sem `hover:` solto; o verde só aparece na escolhida certa ou na revelação após dois erros; modo revisão identificado e travado; ordem embaralhada estável por jogador. Lupa: continua na tela depois da descoberta, descobre uma única vez, nunca sai da área visível, e na revisão começa já localizada sem nova descoberta.

### Diagnóstico no navegador (antes das correções)

Script `diag.py` com toque real em 390 × 844: depois da descoberta a lupa deixava de existir (0 elementos); antes de qualquer resposta, uma das três alternativas tinha borda roxa (`rgb(110, 91, 168)`) e as outras cinza, por causa do `:hover` que o celular mantém no ponto do último toque; o foco automático ia para a primeira alternativa.

### Campanha completa com toque real (Playwright, celular emulado)

Robô roteirizado (`e2e4.py`) em **320 × 568, 360 × 800, 390 × 844 e 430 × 932**, e também 768 × 1024, 1280 × 800 e 1920 × 1080. Em todas:

| Verificação | Resultado |
|---|---|
| Lupa antes, durante (toque longe não acha) e depois da descoberta (continua na tela, dentro da área) | ok |
| Botão de registro bloqueado até achar o parasito | ok |
| Alternativas com estilo computado idêntico antes de responder (borda, fundo, sombra, contorno, cor), em todos os laudos e vereditos, inclusive depois do 1º erro | ok |
| Laudo pendente: sem botão de fechar e com aviso | ok |
| Revisão pelo dossiê e pelo alfinete, e "Examinar de novo com a lupa": pontuação inalterada | ok |
| Nova partida: Caso 001 volta a "Disponível", Caso 002 bloqueado, 0 pontos e 0 pistas | ok |
| Recarregar no meio do Caso 002: pontos mantidos | ok |
| Caso 003 seguindo a orientação gratuita: alfinete destacado a cada passo e nenhum ponto descontado | ok |
| Nenhum par de alfinetes com áreas de toque sobrepostas (verificado após cada pista) | ok |
| Área de toque dos alfinetes ≥ 64 × 64 px | ok (88 × 94) |
| 1º erro no quadro não marca posições | ok |
| Pontos: 1.485 (Caso 001 com erros), 2.100 / 2.340 / 2.580 e relâmpago 1.035; total 8.055 | ok nas 7 telas |
| Erros de JavaScript e rolagem horizontal | nenhum |

### Robô "novato" (`novato.py`)

Não conhece o roteiro: só toca em "Próximo passo" e depois no que ficou destacado; nas janelas usa o botão principal; na lupa arrasta o dedo varrendo a imagem; nos laudos chuta. Concluiu os três casos em todas as telas testadas, com 18 toques na orientação e **0 vezes sem saber o que fazer**. "Mostrar onde fica" trouxe o alfinete para a tela 11 de 11 vezes, e "Ir ao painel" trouxe o painel 6 de 6 vezes.

### Estresse ("macaco")

O mesmo robô, com rajadas de 8 ou 16 ações aleatórias antes de cada passo: toques em qualquer ponto da tela, toque duplo nas alternativas, Esc, rolagem, arraste do cenário, alfinetes ao acaso e rotação da tela. **12 execuções** (sementes diferentes, 4 tamanhos de celular). Depois de cada rajada, o robô conferiu no LocalStorage: nenhuma pista duplicada, cada pista pontuada uma única vez, cada laudo com no máximo um acerto e dois erros, extrato igual ao registro da resposta, quadro e bônus de tempo lançados no máximo uma vez. Resultado: **12 de 12 concluíram os três casos, 0 erros de JavaScript, 0 invariantes violadas**.

Rodada relâmpago (`stress_final.py`): rajada de 12 toques seguidos registrou 12 respostas diferentes (nenhuma repetida); recarregar no meio não reiniciou o relógio; com o tempo esgotado a rodada encerrou e os botões sumiram.

### Bugs encontrados pelos testes desta rodada e corrigidos

1. Lupa substituída automaticamente após a descoberta (relato 1).
2. Alternativa destacada pelo `:hover` preso do toque anterior e foco automático na primeira alternativa (relato 2).
3. Lupa desenhada com `NaN` (sumia) quando a área era medida com 0 px.
4. Descoberta exigia a lupa parada ~0,3 s: varrendo com o dedo, o parasito não era encontrado.
5. Alfinetes da Luna (lupa e região lombar) com áreas de toque sobrepostas: um bloqueava o outro.
6. Setas do cenário cobriam alfinetes perto das bordas (foram para a linha do minimapa).
7. Painel de análise renderizado duas vezes; no celular, "Ir ao painel" rolava até a cópia escondida.
8. Ao liberar o laboratório, a orientação trocava de área mas não destacava o alfinete.

---

# Versão 3

## Testes automatizados (Vitest) — `npm test`

42 testes passando, cobrindo:

- **Pontuação máxima** calculada a partir dos dados: 2.100, 2.340 e 2.580 por caso e 1.035 na rodada relâmpago (8.055 no total). Um teste lê o script SQL e confere que o servidor usa os mesmos limites.
- **Partida perfeita** (tudo de primeira, dentro do tempo) atinge exatamente o máximo de cada caso e recebe nota S.
- **Combo:** sobe 0,25 por acerto seguido até ×2; erros zeram.
- **Laudos:** acerto de primeira (100 × combo), segunda tentativa (30), erro (−40), resposta revelada depois de dois erros, clique repetido não pune duas vezes, laudo pendente bloqueia o avanço.
- **Quadro, veredito, dicas e tempo:** +250 / −75, +300 × combo / −150, dica −100, bônus de tempo integral até a referência e zero no dobro; pontuação nunca negativa.
- **Rodada relâmpago:** pontos com combo, erro, piso zero, resposta repetida e rodada encerrada; 20 afirmações únicas com verdadeiras e falsas; embaralhamento determinístico.
- **Sessão:** desbloqueio em sequência, fechar o caso trava o tempo e não duplica o bônus, totais e precisão.
- **Ranking:** ordem (pontos → tempo → precisão), empates e um resultado por nome (ignorando acento e maiúsculas).
- **Persistência:** sessão v3 salva e recuperada; dados corrompidos e versões antigas ignorados.
- **Integridade do conteúdo:** 18 pistas, laudos com 3 alternativas e veredito com 4, respostas certas em posições variadas, alfinetes ligados a figuras que existem, figuras dentro do cenário, proporção dos cenários conferida com os arquivos, todas as pistas alcançáveis e nenhuma imagem faltando.

## Testes de ponta a ponta (Chromium, Playwright)

Um robô jogou a campanha inteira tocando na interface, em **320×568, 360×800, 390×844, 430×932, 768×1024 e 1920×1080** (nas quatro menores, simulando tela de toque). O roteiro do robô:

| Etapa | O que o robô fez | Pontos esperados | Resultado nas 6 telas |
|---|---|---|---|
| Caso 001 | Errou o primeiro laudo uma vez e o quadro uma vez | 1.515 | 1.515 |
| Caso 002 | Tudo de primeira; recarregou a página no meio | 2.340 | 2.340 (pontos mantidos após recarregar) |
| Caso 003 | Usou uma dica; resto de primeira | 2.480 | 2.480 |
| Relâmpago | Acertou as 20 afirmações | 1.035 | 1.035 |
| Total | — | 7.370 | 7.370 |

Também conferido em todas as telas: laudo pendente sem botão de fechar, nenhum erro de JavaScript no console e nenhuma rolagem horizontal. Num build sem Supabase (modo local), o ranking e o modo telão mostraram o resultado do robô corretamente.

O único erro de rede foi a chamada ao Supabase, bloqueada no ambiente de testes (sem acesso à internet externa).

## Bugs encontrados e corrigidos nesta versão

1. Botões dourados sem cor: as variantes de botão eram montadas por nome dinâmico e o Tailwind as removia do CSS final. Corrigido com uma lista fixa (`safelist`).
2. "Próximo caso" pulava a introdução: a tela que estava saindo (animação de saída) ainda reagia à troca de caso e redirecionava. Removida a animação de saída e a regra passou para o roteador.
3. Ícone sumindo nos botões estreitos (Verdadeiro/Falso em telas pequenas): o ícone encolhia até zero. Ícones agora não encolhem e o texto diminui abaixo de 380 px.
4. Relatório dizia "todos os laudos certos" mesmo com acerto só na segunda tentativa. Agora lista também esses laudos para revisão.
5. Dica apontava um alfinete fora da tela no celular. O cenário agora rola até o alfinete indicado e começa um pouco antes do primeiro alfinete.
6. Imagens "recortadas de forma estranha": o recorte automático anterior apagava partes brancas das figuras (vidro da lupa, gota de saliva, manchas das vacas) e os cenários panorâmicos eram cortados num quadrado. As figuras foram recortadas de novo (segmentação por IA + transparência original) e os cenários passaram a aparecer inteiros.

## Segurança do ranking

Testado direto no banco na versão anterior (inserção direta bloqueada, pontuação e tempo impossíveis recusados, nome com HTML recusado, PIN errado recusado, schema privado inacessível). A função da versão 3 mantém as mesmas travas e acrescenta: precisão entre 0 e 100 e rodada relâmpago só com os três casos.

## Teste no site publicado (imunocrime.vercel.app)

Depois da publicação, o Caso 001 foi jogado no site real, com o nome "Teste de publicação": tudo de primeira, em 56 s. Resultado: 2.100 pontos (o máximo), mensagem "Resultado registrado no ranking da turma", nome visível no ranking e no modo telão (com o QR code apontando para imunocrime.vercel.app). O registro de teste foi apagado em seguida.

A função do banco também foi testada direto como visitante anônimo: envio válido aceito; pontuação acima do máximo, rodada relâmpago antes dos três casos e precisão acima de 100 recusados.

## Não testado

- Áudio em aparelhos reais (o robô não reproduz som).
- iPhone físico (Safari). O layout foi testado em telas do mesmo tamanho.
