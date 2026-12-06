// Inventário central de recursos (pack ImunoCrime_Assets_v1 convertido para WebP + materiais).
const p = (path: string) => `/assets/${path}`;

export const A = {
  branding: { logo: p('branding/logo-imunocrime.webp'), icon: p('branding/icone-app.webp') },
  scenarios: {
    fazendaBE: p('scenarios/fazenda-boa-esperanca.webp'),
    clinica: p('scenarios/clinica-veterinaria.webp'),
    fazendaH: p('scenarios/fazenda-horizonte.webp'),
    laboratorio: p('scenarios/laboratorio.webp'),
    escritorio: p('scenarios/escritorio-investigacao.webp'),
  },
  characters: {
    helena: p('characters/dra-helena.webp'),
    produtorBE: p('characters/produtor-boa-esperanca.webp'),
    produtorH: p('characters/produtor-horizonte.webp'),
    tutora: p('characters/tutora-luna.webp'),
  },
  animals: {
    bento: p('animals/bento.webp'),
    luna: p('animals/luna.webp'),
    aurora: p('animals/aurora.webp'),
    estrela: p('animals/estrela.webp'),
    fortuna: p('animals/fortuna.webp'),
  },
  evidence: {
    carrapato: p('evidence/carrapato.webp'),
    carrapatoAderido: p('evidence/carrapato-aderido.webp'),
    vermelhidao: p('evidence/vermelhidao.webp'),
    pulga: p('evidence/pulga.webp'),
    lesaoLombar: p('evidence/lesao-lombar.webp'),
    saliva: p('evidence/saliva-parasito.webp'),
  },
  immunology: {
    ige: p('immunology/anticorpo-ige.webp'),
    igg: p('immunology/anticorpo-igg.webp'),
    antigenos: p('immunology/antigenos.webp'),
    basofilo: p('immunology/basofilo.webp'),
    eosinofilo: p('immunology/eosinofilo.webp'),
    linfocitoB: p('immunology/linfocito-b.webp'),
    linfocitoT: p('immunology/linfocito-t.webp'),
    mastocito: p('immunology/mastocito.webp'),
    mastocitoDegranulando: p('immunology/mastocito-degranulando.webp'),
    mediadores: p('immunology/mediadores.webp'),
  },
  diagrams: {
    hiperTipo1: p('diagrams/hipersensibilidade-tipo-1.webp'),
    inflamacao: p('diagrams/inflamacao-local.webp'),
    memoria: p('diagrams/memoria-imunologica.webp'),
    peleCarrapato: p('diagrams/pele-carrapato.webp'),
    vacinaBm86: p('diagrams/vacina-bm86.webp'),
  },
  objects: {
    carimbo: p('objects/carimbo.webp'),
    carteira: p('objects/carteira-vacinacao.webp'),
    casoSolucionado: p('objects/caso-solucionado.webp'),
    cronometro: p('objects/cronometro.webp'),
    foto: p('objects/foto-evidencia.webp'),
    frasco: p('objects/frasco-vacina.webp'),
    lupa: p('objects/lupa.webp'),
    marcador: p('objects/marcador.webp'),
    medalhaBronze: p('objects/medalha-bronze.webp'),
    medalhaOuro: p('objects/medalha-ouro.webp'),
    medalhaPrata: p('objects/medalha-prata.webp'),
    microscopio: p('objects/microscopio.webp'),
    pasta: p('objects/pasta-confidencial.webp'),
    prancheta: p('objects/prancheta.webp'),
    prontuario: p('objects/prontuario.webp'),
    relatorio: p('objects/relatorio.webp'),
    seringa: p('objects/seringa.webp'),
    trofeu: p('objects/trofeu.webp'),
  },
} as const;

/** Lista plana de todas as imagens (pré-carregamento e testes). */
export function allImages(): string[] {
  const out: string[] = [];
  const walk = (o: unknown) => {
    if (typeof o === 'string') out.push(o);
    else if (o && typeof o === 'object') Object.values(o).forEach(walk);
  };
  walk(A);
  return out;
}

/** Pré-carrega imagens em segundo plano (usado para o próximo caso). */
export function preloadImages(urls: string[]) {
  urls.forEach((u) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = u;
  });
}
