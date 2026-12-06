# Relatório de testes

## Testes automatizados (Vitest) — `npm test`

29 testes passando, cobrindo:

- Pontuação máxima calculada dos dados: 1050, 1200 e 1350 (total 3600), igual aos roteiros.
- Pontuação nunca negativa; dicas (−50), erros (−25) e relações (+100) somados corretamente.
- Quadro: sequência correta, posições erradas, relações parciais, relações invertidas e sequência incompleta.
- Cronômetro por timestamps: sobrevive a recarregamentos, para no horário de conclusão e usa o formato MM:SS.
- Desbloqueio sequencial: só o Caso 001 começa disponível; solucionar libera o próximo.
- Dicas contextuais (investigação e quadro).
- Validação e limpeza de nomes; ordenação do ranking com empates.
- Persistência (sessão e áudio) e tolerância a dados corrompidos.
- Integridade dos casos: 18 evidências, pré-condições válidas, todas as pistas alcançáveis, desafios solucionáveis, personagens existentes, dados do Caso 003 marcados como simulados e nenhuma imagem quebrada.

## Testes de ponta a ponta (navegador Chromium, Playwright)

Um robô jogou a campanha inteira clicando na interface, em cada uma destas resoluções: **320×568, 360×800, 390×844, 430×932, 768×1024 e 1920×1080**.

Em todas elas:

- Os três casos foram jogados do início ao fim (introdução, coleta das 18 evidências, painel de análise, lupa, prontuários, gráfico, laboratório, animação, quadro e conclusão).
- Pontuação conferida: Caso 001 = 975 (1050 − 50 da dica − 25 do erro), Caso 002 = 1175 (1200 − 25 do erro), Caso 003 = 1350.
- Ao recarregar a página no meio do Caso 001, o cronômetro continuou de onde estava (00:05 → 00:11 depois da espera) e as evidências foram mantidas.
- Erro no quadro: feedback do roteiro, destaque das posições erradas e penalidade aplicada.
- Nenhum erro de JavaScript no console e nenhuma rolagem horizontal.
- Nome com HTML (`Equipe <b>Teste</b>`) foi limpo e exibido como texto.

O único erro de rede nesses testes foi a chamada ao Supabase, bloqueada no ambiente de testes (sem acesso à internet externa).

## Segurança do ranking (testado direto no banco Supabase)

Simulando um visitante anônimo:

| Tentativa | Resultado |
|---|---|
| Inserir direto na tabela | bloqueado (permission denied) |
| Pontuação acima do máximo | recusado ("pontuação fora do limite") |
| Tempo impossível | recusado ("tempo implausível") |
| Nome com `<b>` | recusado ("caracteres não permitidos") |
| Envio válido | gravado e visível no ranking |
| Reenvio em menos de 5 s | recusado ("aguarde alguns segundos") |
| Reinício com PIN errado | recusado ("PIN incorreto") |
| Ler o schema privado do PIN | bloqueado |
| Reinício com PIN correto | ranking zerado |

## Não testado neste ambiente

- Áudio em aparelhos reais (o robô não reproduz som). O código segue as regras do Safari/Chrome: o som começa só depois do primeiro toque.
- Envio real ao ranking a partir do navegador. Depois da publicação na Vercel, solucione um caso e confira se o nome aparece no ranking.
- iPhone físico (Safari). O layout foi testado em telas do mesmo tamanho; recomenda-se uma partida de teste num iPhone antes da apresentação.
