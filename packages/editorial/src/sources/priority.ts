import type { Source, SourceKind } from '../types';

/**
 * Prioridade da fonte na fila da Fábrica. Número menor = antes. Dentro do mesmo nível, a mais recente.
 *   1 alta: órgão ou entidade de Mato Grosso (prefeitura, instituto, associação): é a origem do fato
 *   2 média: regulador
 *   2,5: imprensa que só cobre o estado
 *   3 baixa: imprensa de alcance maior (agro nacional, veículo que também cobre MS, agência nacional)
 *   4 mínima: noticiário nacional de governo (Câmara, Senado), de alto volume e pouca pauta de Mato Grosso
 * Nível 2 ou menor conta como fonte oficial na seleção do post em rede social; imprensa nunca chega lá.
 */
export const PRIORIDADE_POR_TIPO: Record<SourceKind, 1 | 2 | 3 | 4> = {
  loyalty_program: 1, press_room: 1, investor_relations: 1, association: 1,
  regulator: 2,
  trade_media: 3, company_blog: 3, blog: 3,
  government: 4,
};

const ORGAOS_LOCAIS = ['prefeitura-varzea-grande', 'ifmt'] as const;
const IMPRENSA_LOCAL = ['hnt', 'rdnews', 'o-documento', 'so-noticias', 'midianews', 'folhamax'] as const;
export const PRIORIDADE_POR_FONTE: Readonly<Record<string, 1 | 2 | 2.5 | 3 | 4>> = Object.freeze({
  ...Object.fromEntries(ORGAOS_LOCAIS.map((id) => [id, 1 as const])),
  ...Object.fromEntries(IMPRENSA_LOCAL.map((id) => [id, 2.5 as const])),
});

/** Prioridade de uma fonte; tipo desconhecido (ou fonte ausente) vai para o fim. */
export function sourcePriority(source: Pick<Source, 'kind'> & Partial<Pick<Source, 'id'>> | undefined): number {
  if (source?.id && PRIORIDADE_POR_FONTE[source.id]) return PRIORIDADE_POR_FONTE[source.id]!;
  return (source && PRIORIDADE_POR_TIPO[source.kind]) ?? 5;
}
