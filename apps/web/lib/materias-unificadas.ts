// Notícias que foram ao ar em dobro (endereço da repetida: endereço da que ficou).
// A repetida sai das listas, da busca e do sitemap, e o endereço dela leva para a que ficou (a mais completa do par). Nada é apagado no
// banco: tirar a linha daqui devolve a matéria.
export const MATERIAS_UNIFICADAS: Readonly<Record<string, string>> = {};

export const SLUGS_REPETIDOS: readonly string[] = Object.keys(MATERIAS_UNIFICADAS);

/** Endereço da matéria que ficou; null quando o slug não é de uma repetida. */
export const materiaQueFicou = (slug: string): string | null => (Object.hasOwn(MATERIAS_UNIFICADAS, slug) ? MATERIAS_UNIFICADAS[slug]! : null);
