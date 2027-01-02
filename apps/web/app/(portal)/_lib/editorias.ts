import { EDITORIAS as CONTRACT_EDITORIAS, type EditoriaSlug } from '@ln/contracts';
import type { Editoria } from './types';

/**
 * As 12 editorias vêm de `@ln/contracts` (slug e nome canônicos).
 * Aqui só se acrescenta a descrição pública, que é texto de apresentação do portal.
 */
const DESCRIPTIONS: Record<EditoriaSlug, string> = {
  cuiaba: 'Cuiabá, Várzea Grande e a Baixada Cuiabana: prefeitura, trânsito, obras e vida na cidade.',
  interior: 'Rondonópolis, Sinop, Sorriso, Cáceres, Barra do Garças e os demais municípios: obras, estradas e vida nas cidades.',
  policia: 'Ocorrências, operações, acidentes e segurança pública, com presunção de inocência e sem sensacionalismo.',
  justica: 'Tribunais, Ministério Público, Defensoria e as decisões que afetam quem mora em Mato Grosso.',
  politica: 'Assembleia, governo, câmaras, prefeituras e a bancada de MT em Brasília.',
  economia: 'Emprego, preços, comércio, indústria, obras e investimentos em MT.',
  agro: 'Safra, pecuária, preços, clima, logística e mercado do maior produtor de grãos do país.',
  'meio-ambiente': 'Pantanal, Cerrado e Amazônia: queimadas, desmatamento, rios, fauna e fiscalização.',
  servicos: 'Saúde, educação, concursos, vagas, transporte, clima e prazos que mudam o seu dia.',
  esportes: 'Cuiabá, Mixto, Operário, campeonatos locais e atletas do estado.',
  cultura: 'Shows, teatro, cinema, gastronomia, turismo e tradições de Cuiabá e do Pantanal.',
  brasil: 'Decisões e fatos nacionais que mexem com Mato Grosso, e o MT que vira notícia no país.',
};

/** `<title>` de cada editoria com o termo que se busca; o nome da editoria (H1 e menu) não muda. */
const TITULOS_SEO: Record<EditoriaSlug, string> = {
  cuiaba: 'Cuiabá e Várzea Grande: notícias da cidade hoje',
  interior: 'Interior de Mato Grosso: Rondonópolis, Sinop e mais cidades',
  politica: 'Política em Mato Grosso: governo, Assembleia e câmaras',
  economia: 'Economia de Mato Grosso: emprego, preços e negócios',
  agro: 'Agro em Mato Grosso: soja, milho, algodão e pecuária',
  policia: 'Polícia em Cuiabá e Mato Grosso: notícias de hoje',
  justica: 'Justiça em Mato Grosso: TJMT, Ministério Público e decisões',
  'meio-ambiente': 'Meio ambiente em MT: Pantanal, queimadas e desmatamento',
  servicos: 'Serviços em Cuiabá e MT: saúde, vagas, concursos e prazos',
  esportes: 'Esporte em Mato Grosso: futebol e atletas do estado',
  cultura: 'Cultura e lazer em Cuiabá: shows, turismo e programação',
  brasil: 'Mato Grosso no Brasil: o que é notícia nacional',
};
export const tituloDaEditoria = (slug: string): string | undefined => TITULOS_SEO[slug as EditoriaSlug];

export const EDITORIAS: readonly Editoria[] = CONTRACT_EDITORIAS.map((e) => ({
  slug: e.slug,
  name: e.nome,
  description: DESCRIPTIONS[e.slug],
}));

export function getEditoria(slug: string): Editoria | undefined {
  return EDITORIAS.find((e) => e.slug === slug);
}
export function editoriaName(slug: string): string {
  return getEditoria(slug)?.name ?? slug;
}

export const CONTENT_TYPE_LABEL = {
  noticia: 'Notícia',
  flash: 'Plantão',
  analise: 'Análise',
  entrevista: 'Entrevista',
  opiniao: 'Opinião',
  estudo: 'Estudo',
  patrocinado: 'Conteúdo patrocinado',
  cobertura_evento: 'Cobertura de evento',
} as const;
