# Robôs de teste de ponta a ponta (Playwright, Python)

Rodam contra o jogo servido localmente (`npm run build && npx vite preview --port 4180`).

```bash
pip install playwright && playwright install chromium
npx tsx tests/e2e/exportar-casos.ts          # gera tests/e2e/cases.json a partir dos casos
python3 tests/e2e/e2e4.py http://localhost:4180/ 390 844        # campanha roteirizada com as verificações
python3 tests/e2e/novato.py http://localhost:4180/ 390 844 0 1  # jogador novato (só segue a orientação)
python3 tests/e2e/novato.py http://localhost:4180/ 360 800 16 7 # estresse: 16 ações aleatórias por passo, semente 7
python3 tests/e2e/stress_final.py 360 800                      # rajadas e tempo esgotado na rodada relâmpago
```

Cada script imprime um JSON com as notas e a lista de erros (vazia = passou).
