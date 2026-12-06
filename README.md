# ImunoCrime — Investigação Veterinária

> Todo sintoma é uma pista. Toda resposta imunológica tem uma explicação.

Jogo web didático de Medicina Veterinária sobre **imunidade contra artrópodes parasitos**: imunidade natural, hipersensibilidade, imunidade induzida e vacinas contra artrópodes. Funciona no navegador do celular (Android e iPhone) e no computador, sem instalação e sem criar conta.

| Caso | Tema | Paciente | Evidências | Sequência |
|---|---|---|---|---|
| 001 — O invasor silencioso (fácil) | Imunidade natural | Bento (bovino) | 5 | 4 etapas |
| 002 — O mistério da coceira (média) | Hipersensibilidade | Luna (cadela) | 6 | 5 etapas |
| 003 — A proteção invisível (difícil) | Imunidade induzida e vacina Bm86 | Aurora, Estrela e Fortuna | 7 | 6 etapas |

Conteúdo, diálogos, condições de desbloqueio e pontuação seguem os roteiros `ImunoCrime_Caso_00X.pdf`.

## Tecnologias

React 18 + TypeScript + Vite · Tailwind CSS · Motion (animações) · Lucide (ícones) · Supabase (ranking compartilhado) · LocalStorage (progresso individual) · Vercel (hospedagem).

## Rodar no computador

Requisitos: Node.js 18 ou superior.

```bash
npm install
cp .env.example .env.local   # preencha com os dados do Supabase (opcional)
npm run dev                  # http://localhost:5173
npm test                     # testes automatizados
npm run build                # gera a versão de produção em dist/
```

Sem o `.env.local`, o jogo funciona em **modo local**: o ranking fica só no aparelho e aparece um aviso dizendo que ele não é compartilhado.

## Supabase (ranking compartilhado)

O projeto **imunocrime** já foi criado e configurado (região São Paulo). Para recriar em outra conta:

1. Crie um projeto em <https://supabase.com> (plano gratuito).
2. Abra **SQL Editor**, cole `supabase/migrations/001_ranking.sql`, troque `TROQUE_ESTE_PIN` por um PIN secreto e execute.
3. Em **Project Settings → API**, copie a *Project URL* e a chave *publishable/anon* para `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.

Segurança aplicada: RLS ativo (todos podem **ler**, ninguém grava direto na tabela); gravação só pela função `submit_result`, que valida nome, pontuação máxima (1050/2250/3600), tempo mínimo plausível e frequência de envio; um registro por sessão; reinício só com PIN, guardado como hash num schema privado. A chave `service_role` nunca é usada no frontend.

## Publicar na Vercel

1. Em <https://vercel.com/new>, importe o repositório do GitHub.
2. Framework: **Vite** (detectado sozinho). Build: `npm run build`. Saída: `dist`.
3. Em **Environment Variables**, adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
4. Clique em **Deploy**. Cada novo `git push` publica uma nova versão automaticamente.

Para a apresentação, gere um QR Code do link da Vercel.

## Competição em sala

1. **Antes:** abra *Ranking → Área do organizador*, digite o PIN e toque em **Reiniciar ranking**.
2. Cada equipe abre o link, toca em **Jogar** e digita o nome da equipe.
3. Os resultados sobem para o ranking a cada caso solucionado. A tela de ranking se atualiza sozinha a cada 15 s (projete-a no telão).
4. Classificação: mais casos solucionados → menor tempo total → maior pontuação → menos dicas.
5. **Nova rodada:** reinicie o ranking. Em cada celular, toque no nome do investigador no menu e depois em **Nova partida**.

## Estrutura

```
public/assets/      imagens (WebP) e áudios (MP3) otimizados
src/data/cases/     conteúdo dos 3 casos (texto, pistas, desafios), separado da interface
src/features/       investigação (cenário, lupa, quadro), evidências, diálogo, cronômetro, ranking
src/pages/          telas do fluxo (abertura → menu → ... → ranking)
src/utils/rules.ts  regras puras: pontuação, cronômetro, desbloqueio, dicas, ranking
src/services/       áudio, armazenamento local, ranking (Supabase)
supabase/           script SQL do ranking
tests/              testes automatizados (Vitest)
docs/               testes, limitações, pendências, inventário
```

## Documentação

- [docs/relatorio-testes.md](docs/relatorio-testes.md)
- [docs/limitacoes.md](docs/limitacoes.md)
- [docs/pendencias-cientificas.md](docs/pendencias-cientificas.md)
- [docs/inventario-recursos.md](docs/inventario-recursos.md)
