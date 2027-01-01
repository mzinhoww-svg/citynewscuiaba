// Links internos da matéria: as regras vêm do Studio (site-config). Aqui fica a busca de termo como palavra inteira.

/** Expressão que acha qualquer um dos termos como palavra inteira. Maiúsculas contam. */
export const expressaoDe = (termos: readonly string[]): RegExp =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${termos.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\p{N}])`, 'u');
