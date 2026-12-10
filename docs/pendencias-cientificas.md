# Pendências científicas (revisar com a equipe de Veterinária)

Os roteiros dizem: "os casos são fictícios e devem ser revisados pela equipe de Veterinária". Os textos das pistas, diálogos, quadros e conclusões vêm dos roteiros. **Novidade da versão 3:** os laudos, os vereditos e as afirmações da rodada relâmpago foram escritos para o jogo a partir desses textos e precisam da conferência do grupo.

- [ ] **18 laudos** (um por pista, em `src/data/cases/caso00X.ts`, campo `laudo`): conferir se a alternativa certa é inequívoca, se as erradas são realmente erradas e se a explicação está correta.
- [ ] **3 vereditos** (campo `verdict` de cada caso): conferir a conclusão certa e as três conclusões falsas.
- [ ] **20 afirmações da rodada relâmpago** (`src/data/blitz.ts`): conferir se cada verdadeiro/falso está correto. Atenção às que generalizam (por exemplo, "uma vacina estimula resposta adaptativa com anticorpos específicos").
- [ ] **Diagramas do pack** (pele com carrapato, inflamação, hipersensibilidade tipo I, memória imunológica, vacina Bm86): o README do pack avisa que são esquemáticos. Conferir em especial se o esquema Bm86 mostra o alvo no **intestino do carrapato**.
- [ ] **Prontuários do Caso 003:** o roteiro não informa a exposição anterior de Vic (a antiga Fortuna); o jogo exibe "Não informada".
- [ ] **Cartões do quadro:** algumas imagens são ilustrativas (o eosinófilo representa "reconhecimento inato"). Confirmar se a escolha é adequada.
- [ ] **Animações didáticas:** modelos simplificados (indicado na tela). Verificar a degranulação (tipo I) e o trajeto da vacina Bm86.
- [ ] **Autoria e licenças:** confirmar a licença dos efeitos sonoros e das imagens geradas (ver créditos no jogo).
