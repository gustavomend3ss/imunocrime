# Relatório de testes (versão 3)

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
