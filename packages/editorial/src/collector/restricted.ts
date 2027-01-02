/**
 * Regras que valem em TODO coletor, com ou sem lista permitida. Não há opção para desligar. Valem por id e por domínio
 * (com subdomínios), para trocar o nome ou o endereço no cadastro não abrir caminho.
 */
interface SourceGroup {
  /** Autoridade citada: a decisão registrada em docs/decisoes.md. */
  decisionId: string;
  /** Documento onde está a escolha desta lista. */
  record: string;
  ids: readonly string[]; domains: readonly string[];
}

/** Veículos cujo robots.txt veda robôs de IA ou todos os robôs (conferido em 01/01/2027): nunca são lidos, nem se alguém os cadastrar. */
export const EXCLUDED_SOURCES: SourceGroup = Object.freeze({
  decisionId: 'CN-01',
  record: 'docs/decisoes.md',
  ids: Object.freeze(['canal-rural', 'cenario-mt', 'mato-grosso-mais', 'vg-noticias', 'olhar-direto', 'leiagora', 'secom-mt']),
  domains: Object.freeze(['canalrural.com.br', 'cenariomt.com.br', 'matogrossomais.com.br', 'vgnoticias.com.br', 'olhardireto.com.br', 'leiagora.com.br', 'secom.mt.gov.br', 'pjc.mt.gov.br', 'pm.mt.gov.br', 'sesp.mt.gov.br', 'sinfra.mt.gov.br', 'cuiaba.mt.gov.br']),
});

/**
 * Veículos aceitos com condição: só o coletor direto, com o próprio nome, sem sombra, teto de `maxPerHour` e pausa persistentes.
 * Sem contador persistente, não são lidos. Hoje nenhum está nesta condição.
 */
export const RESTRICTED_BLOGS: SourceGroup & { maxPerHour: number } = Object.freeze({
  decisionId: 'CN-01',
  record: 'docs/decisoes.md',
  ids: Object.freeze([]),
  domains: Object.freeze([]),
  maxPerHour: 6,
});

const inDomain = (host: string, domain: string): boolean => host === domain || host.endsWith(`.${domain}`);

function matches(source: { id: string; host: string }, group: SourceGroup): boolean {
  const host = source.host.toLowerCase().replace(/\.$/, '');
  return group.ids.some((id) => source.id === id || source.id.startsWith(`${id}-`)) || group.domains.some((d) => inDomain(host, d));
}

export const isExcludedSource = (source: { id: string; host: string }): boolean => matches(source, EXCLUDED_SOURCES);
export const isRestrictedBlog = (source: { id: string; host: string }): boolean => matches(source, RESTRICTED_BLOGS);
