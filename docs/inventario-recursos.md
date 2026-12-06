# Inventário dos recursos

## Materiais recebidos

- `material.zip`: roteiros `ImunoCrime_Caso_001/002/003.pdf` (fonte principal da narrativa e da ciência), logotipo minimalista, ícone do app, 8 imagens de referência de interface e 20 arquivos de áudio.
- `ImunoCrime_Assets_v1.zip`: 53 imagens PNG (cenários, personagens, animais, evidências, imunologia, diagramas, objetos) e 3 pranchas de referência.

## Tratamento aplicado

- PNG → **WebP**. Cenários, diagramas e fotos de evidência ampliados 2× (Lanczos). Figuras com fundo transparente (personagens, animais, células, objetos) recortadas de novo na versão 3 com `scripts/recortar_figuras.py`: personagens, animais e o carrapato usam segmentação por IA (modelo isnet-anime, biblioteca rembg) combinada com a transparência original; os demais usam a transparência original suavizada e sem o halo branco. Isso preserva partes brancas que a limpeza anterior apagava (vidro da lupa, gota de saliva, manchas das vacas). Total: ~2,4 MB.
- A proporção de cada imagem fica em `src/data/ratios.ts`, usada para posicionar figuras e alfinetes sobre o cenário sem cortar nada.
- Logotipo: fundo escuro removido (transparente); ícone recortado para `favicon.png`, `icon-180/192/512.png` e manifesto PWA.
- Áudios: cortados, normalizados (loudnorm) e comprimidos em MP3 mono (efeitos ~3–20 KB; trilha 150 KB; ambientes 280 KB).
- As imagens de referência de interface e as pranchas serviram só como referência estética (não vão para o jogo).

## Imagens usadas no jogo

| Pasta | Arquivo | Tamanho final | Origem |
|---|---|---|---|
| scenarios | clinica-veterinaria.webp | 1034×460 px, 42 KB | 01_cenarios/clinica_veterinaria.png |
| scenarios | escritorio-investigacao.webp | 828×216 px, 28 KB | 01_cenarios/escritorio_investigacao.png |
| scenarios | fazenda-boa-esperanca.webp | 1128×460 px, 79 KB | 01_cenarios/fazenda_boa_esperanca.png |
| scenarios | fazenda-horizonte.webp | 1086×460 px, 73 KB | 01_cenarios/fazenda_horizonte.png |
| scenarios | laboratorio.webp | 814×216 px, 29 KB | 01_cenarios/laboratorio.png |
| characters | dra-helena.webp | 184×513 px, 27 KB | 02_personagens/dra_helena.png |
| characters | produtor-boa-esperanca.webp | 232×521 px, 34 KB | 02_personagens/produtor_boa_esperanca.png |
| characters | produtor-horizonte.webp | 214×520 px, 29 KB | 02_personagens/produtor_horizonte.png |
| characters | tutora-luna.webp | 184×523 px, 24 KB | 02_personagens/tutora_luna.png |
| animals | aurora.webp | 453×352 px, 34 KB | 03_animais/aurora.png |
| animals | bento.webp | 500×390 px, 36 KB | 03_animais/bento.png |
| animals | estrela.webp | 459×347 px, 35 KB | 03_animais/estrela.png |
| animals | fortuna.webp | 400×350 px, 30 KB | 03_animais/fortuna.png |
| animals | luna.webp | 291×327 px, 22 KB | 03_animais/luna.png |
| evidence | carrapato.webp | 260×238 px, 20 KB | 04_evidencias/carrapato.png |
| evidence | carrapato-aderido.webp | 280×236 px, 10 KB | 04_evidencias/carrapato_aderido.png |
| evidence | lesao-lombar.webp | 276×230 px, 8 KB | 04_evidencias/lesao_lombar.png |
| evidence | pulga.webp | 218×168 px, 18 KB | 04_evidencias/pulga.png |
| evidence | saliva-parasito.webp | 138×216 px, 9 KB | 04_evidencias/saliva_parasito.png |
| evidence | vermelhidao.webp | 274×232 px, 5 KB | 04_evidencias/vermelhidao.png |
| immunology | anticorpo-ige.webp | 202×180 px, 7 KB | 05_imunologia/anticorpo_ige.png |
| immunology | anticorpo-igg.webp | 196×180 px, 8 KB | 05_imunologia/anticorpo_igg.png |
| immunology | antigenos.webp | 208×174 px, 11 KB | 05_imunologia/antigenos.png |
| immunology | basofilo.webp | 214×212 px, 14 KB | 05_imunologia/basofilo.png |
| immunology | eosinofilo.webp | 216×216 px, 14 KB | 05_imunologia/eosinofilo.png |
| immunology | linfocito-b.webp | 210×202 px, 11 KB | 05_imunologia/linfocito_b.png |
| immunology | linfocito-t.webp | 216×212 px, 11 KB | 05_imunologia/linfocito_t.png |
| immunology | mastocito.webp | 264×220 px, 17 KB | 05_imunologia/mastocito.png |
| immunology | mastocito-degranulando.webp | 374×218 px, 27 KB | 05_imunologia/mastocito_degranulando.png |
| immunology | mediadores.webp | 180×126 px, 7 KB | 05_imunologia/mediadores.png |
| diagrams | hipersensibilidade-tipo-1.webp | 542×324 px, 21 KB | 06_diagramas/hipersensibilidade_tipo_1.png |
| diagrams | inflamacao-local.webp | 566×324 px, 26 KB | 06_diagramas/inflamacao_local.png |
| diagrams | memoria-imunologica.webp | 512×324 px, 14 KB | 06_diagramas/memoria_imunologica.png |
| diagrams | pele-carrapato.webp | 548×324 px, 27 KB | 06_diagramas/pele_carrapato.png |
| diagrams | vacina-bm86.webp | 754×298 px, 23 KB | 06_diagramas/vacina_bm86.png |
| objects | carimbo.webp | 148×190 px, 7 KB | 07_objetos_interface/carimbo.png |
| objects | carteira-vacinacao.webp | 210×184 px, 8 KB | 07_objetos_interface/carteira_vacinacao.png |
| objects | caso-solucionado.webp | 200×202 px, 11 KB | 07_objetos_interface/caso_solucionado.png |
| objects | cronometro.webp | 168×216 px, 12 KB | 07_objetos_interface/cronometro.png |
| objects | foto-evidencia.webp | 212×212 px, 12 KB | 07_objetos_interface/foto_evidencia.png |
| objects | frasco-vacina.webp | 108×204 px, 5 KB | 07_objetos_interface/frasco_vacina.png |
| objects | lupa.webp | 150×246 px, 9 KB | 07_objetos_interface/lupa.png |
| objects | marcador.webp | 130×142 px, 5 KB | 07_objetos_interface/marcador.png |
| objects | medalha-bronze.webp | 110×192 px, 8 KB | 07_objetos_interface/medalha_bronze.png |
| objects | medalha-ouro.webp | 104×192 px, 8 KB | 07_objetos_interface/medalha_ouro.png |
| objects | medalha-prata.webp | 100×192 px, 7 KB | 07_objetos_interface/medalha_prata.png |
| objects | microscopio.webp | 164×264 px, 13 KB | 07_objetos_interface/microscopio.png |
| objects | pasta-confidencial.webp | 198×222 px, 7 KB | 07_objetos_interface/pasta_confidencial.png |
| objects | prancheta.webp | 168×242 px, 4 KB | 07_objetos_interface/prancheta.png |
| objects | prontuario.webp | 188×242 px, 10 KB | 07_objetos_interface/prontuario.png |
| objects | relatorio.webp | 166×228 px, 3 KB | 07_objetos_interface/relatorio.png |
| objects | seringa.webp | 150×236 px, 7 KB | 07_objetos_interface/seringa.png |
| objects | trofeu.webp | 146×208 px, 10 KB | 07_objetos_interface/trofeu.png |
| branding | logo-imunocrime.webp | 1200×295 px, 84 KB | Logo ImunoCrime com Lupa e DNA.png |
| branding | icone-app.webp + favicon/ícones PWA | 512 px | Ícone ImunoCrime (Lupa e Patas em Dossiê).png |

## Áudios usados

| Arquivo no jogo | Uso | Arquivo original |
|---|---|---|
| clique.mp3 | clique de botão | soundreality-computer-mouse-click.mp3 |
| transicao.mp3 | transição | universfield-thin-swoosh.mp3 |
| abrir-pasta.mp3 | abrir pasta/documento | dragon-studio-door-opening.mp3 |
| papel.mp3 | virar página/diálogo | c_janine-page-turn.mp3 |
| papel-manuseio.mp3 | manipular cartões | freesound_community-rustling-paper.mp3 |
| coleta.mp3 | descoberta/coleta de evidência | freesound_community-item-pickup.mp3 |
| exame.mp3 | exame científico | vadim_makes_sound-sci-fi-medical-scanner-1.mp3 |
| acerto.mp3 | acerto | freesound_community-correct.mp3 |
| erro.mp3 | erro | virtual_vibes-digital-error-sfx.mp3 |
| notificacao.mp3 | nova pista/dica | mightuser-clear-notification-ui-tone.mp3 |
| carimbo.mp3 | carimbo | freesound_community-stamp.mp3 |
| fase-concluida.mp3 | conclusão de fase | universfield-level-passed.mp3 |
| desbloqueio.mp3 | desbloqueio do próximo caso | universfield-new-level-unlocked.mp3 |
| vitoria.mp3 | vitória final | emand_edroff-victory-bell-success-fanfare.mp3 |
| contagem-pontos.mp3 | contagem de pontos | mubeenstudio-money-counting-machine-sfx.mp3 |
| trilha-misterio.mp3 | música de fundo (menus) | universfield-dark-mystery-intro.mp3 |
| ambiente-rural.mp3 | ambiente rural (fazendas) | fletchpike-daytime-farm-ambience.mp3 |
| ambiente-laboratorio.mp3 | ambiente laboratorial (clínica/lab.) | freesound_community-franks-lab.mp3 |

Não usado: `dragon-studio-slow-cinematic-clock-ticking` (o prompt não prevê limite de tempo, então o tique-taque poderia passar pressão desnecessária) e o segundo clique `dragon-studio-mouse-click-sfx-free`.

## Licenças

Os nomes dos arquivos de áudio indicam os autores (listados nos Créditos do jogo), mas o material não informa a licença: **confirmar na página de download de cada som**. Fontes Barlow Condensed e Nunito: SIL OFL 1.1. Ícones Lucide: ISC.
