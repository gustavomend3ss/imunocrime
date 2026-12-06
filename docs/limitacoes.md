# Limitações conhecidas

1. **Resultados calculados no aparelho.** Pontos, tempo e precisão são calculados no navegador e enviados ao servidor. O servidor recusa valores impossíveis (acima do máximo, menos de 30 s por caso, envios em rajada), mas alguém com conhecimento técnico ainda poderia enviar um resultado falso dentro desses limites. Para uma competição de sala, o risco é baixo; se houver dúvida, confira a tela final do aluno.
2. **Jogar de novo.** Um aluno pode começar outra partida com o mesmo nome. O ranking mostra só o melhor resultado de cada nome, mas a segunda partida já conhece as perguntas. Se quiser uma única tentativa por aluno, combine essa regra na sala.
3. **Progresso por aparelho.** O progresso fica no LocalStorage do navegador. Trocar de celular, limpar os dados ou usar aba anônima recomeça a partida.
4. **Funções públicas no Supabase.** O painel do Supabase mostra avisos de "SECURITY DEFINER callable by anon". É intencional: o jogo não tem login, então as funções precisam ser públicas, e por isso elas validam tudo.
5. **Imagens de baixa resolução.** O pack original tem figuras pequenas (cerca de 100 a 250 px). Foram ampliadas e recortadas de novo com segmentação por IA; em telas grandes ainda parecem um pouco suaves.
6. **Sem modo offline.** É preciso internet para abrir o jogo e para o ranking.
7. **Limite de 500 resultados** por rodada no ranking (proteção contra abuso). Zere entre turmas.
