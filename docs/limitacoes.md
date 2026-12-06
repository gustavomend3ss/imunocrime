# Limitações conhecidas

1. **Resultados calculados no aparelho.** A pontuação e o tempo são calculados no navegador e enviados ao servidor. O servidor recusa valores impossíveis (pontuação acima do máximo, tempo abaixo de 20 s por caso, envios em rajada), mas alguém com conhecimento técnico ainda poderia enviar um resultado falso dentro desses limites. Para uma competição de sala de aula, o risco é baixo; se necessário, confira o resultado olhando a tela final da equipe.
2. **Progresso por aparelho.** O progresso individual fica no LocalStorage do navegador. Trocar de celular, limpar os dados do navegador ou usar aba anônima recomeça a partida.
3. **Funções públicas no Supabase.** O painel do Supabase mostra dois avisos ("SECURITY DEFINER callable by anon"). Isso é intencional: o jogo não tem login, então as funções precisam ser públicas — e é por isso que elas validam tudo.
4. **Imagens de baixa resolução.** O pack original tem sprites pequenos; eles foram ampliados 2× e tiveram o fundo branco removido automaticamente. Pode haver pequenos resíduos nas bordas.
5. **Sem modo offline.** É preciso internet para abrir o jogo e para o ranking.
6. **Desafio por sequência.** O quadro investigativo usa ordenação por toque (sem arrastar), como recomenda o prompt para celulares.
7. **Limite de 500 equipes** por rodada no ranking (proteção contra abuso). Reinicie entre turmas.
