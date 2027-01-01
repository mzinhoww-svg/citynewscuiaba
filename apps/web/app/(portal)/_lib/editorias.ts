import { EDITORIAS as CONTRACT_EDITORIAS, type EditoriaSlug } from '@ln/contracts';
import type { Editoria } from './types';

/**
 * As dez editorias vêm de `@ln/contracts` (slug e nome canônicos).
 * Aqui só se acrescenta a descrição pública, que é texto de apresentação do portal.
 */
const DESCRIPTIONS: Record<EditoriaSlug, string> = {
  cuiaba: 'Cuiabá, Várzea Grande e a Baixada Cuiabana: prefeitura, trânsito, obras e vida na cidade.',
  'mato-grosso': 'O que acontece nos municípios de Mato Grosso e nas decisões do estado.',
  politica: 'Assembleia, governo, câmaras, prefeituras e a bancada de MT em Brasília.',
  economia: 'Emprego, preços, comércio, indústria, obras e investimentos em MT.',
  agro: 'Safra, pecuária, preços, clima, logística e mercado do maior produtor de grãos do país.',
  seguranca: 'Polícia, Justiça, Ministério Público e defesa do cidadão, sem sensacionalismo.',
  servicos: 'Saúde, educação, concursos, vagas, transporte, clima e prazos que mudam o seu dia.',
  esportes: 'Cuiabá, Mixto, Operário, campeonatos locais e atletas do estado.',
  cultura: 'Shows, teatro, cinema, gastronomia, turismo e tradições de Cuiabá e do Pantanal.',
  brasil: 'Decisões e fatos nacionais que mexem com Mato Grosso, e o MT que vira notícia no país.',
};

/** `<title>` de cada editoria com o termo que se busca; o nome da editoria (H1 e menu) não muda. */
const TITULOS_SEO: Record<EditoriaSlug, string> = {
  cuiaba: 'Cuiabá e Várzea Grande: notícias da cidade hoje',
  'mato-grosso': 'Mato Grosso: notícias dos municípios e do estado',
  politica: 'Política em Mato Grosso: governo, Assembleia e câmaras',
  economia: 'Economia de Mato Grosso: emprego, preços e negócios',
  agro: 'Agro em Mato Grosso: soja, milho, algodão e pecuária',
  seguranca: 'Segurança e Justiça em Mato Grosso: notícias',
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
