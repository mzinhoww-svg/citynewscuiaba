/**
 * Trava das fontes que o coletor do produto pode ler. Vale ALÉM do cadastro: habilitar uma fonte no Studio não basta.
 * Mudar a lista é um commit revisado que aponta a decisão registrada (docs/decisoes.md).
 * Decisão vigente: CN-01 (fontes de Mato Grosso, 01/01/2027; docs/decisoes.md).
 */
export interface AllowedSource {
  id: string;
  /** O host faz parte da trava: trocar o endereço no cadastro não leva o coletor a outro site. */
  host: string;
  /** Teto de requisições por hora que o cadastro não consegue aumentar (vale o menor dos dois). */
  maxPerHour: number;
  /** Assinatura exigida pela fonte no bloco "Fontes:" (a Câmara pede "Agência Câmara" e a autoria, quando houver). */
  attributionName?: string;
}

/** Quem monta um coletor nos workers: a coleta contínua, a fábrica avulsa (inclui o piloto) e a pauta autoral. */
/** 'agenda' (DP-126): só a página de evento do cadastro da agenda (PANROTAS_AGENDA_SOURCE), com teto e pausa por host no banco. */
export type CollectorUse = 'coleta_continua' | 'fabrica' | 'pauta_autoral' | 'agenda' | 'radar';

export interface CollectorAllowlist {
  decisionId: string;
  decidedOn: string;
  sources: readonly AllowedSource[];
  /** Onde a trava e o teto por hora valem. Ligar outro uso pede nova decisão registrada. */
  appliesTo: readonly CollectorUse[];
}

export const COLLECTOR_ALLOWLIST: CollectorAllowlist = Object.freeze({
  decisionId: 'CN-01',
  decidedOn: '2027-01-01',
  appliesTo: Object.freeze(['coleta_continua'] as const),
  sources: Object.freeze([
    Object.freeze({ id: 'prefeitura-varzea-grande', host: 'www.varzeagrande.mt.gov.br', maxPerHour: 6 }),
    Object.freeze({ id: 'ifmt', host: 'ifmt.edu.br', maxPerHour: 6 }),
    Object.freeze({ id: 'hnt', host: 'www.hnt.com.br', maxPerHour: 10 }),
    Object.freeze({ id: 'rdnews', host: 'www.rdnews.com.br', maxPerHour: 10 }),
    Object.freeze({ id: 'o-documento', host: 'odocumento.com.br', maxPerHour: 10 }),
    Object.freeze({ id: 'so-noticias', host: 'www.sonoticias.com.br', maxPerHour: 10 }),
    Object.freeze({ id: 'circuito-mt', host: 'circuitomt.com.br', maxPerHour: 8 }),
    Object.freeze({ id: 'primeira-pagina', host: 'primeirapagina.com.br', maxPerHour: 8 }),
    Object.freeze({ id: 'muvuca-popular', host: 'www.muvucapopular.com.br', maxPerHour: 8 }),
    Object.freeze({ id: 'noticias-agricolas', host: 'www.noticiasagricolas.com.br', maxPerHour: 6 }),
    Object.freeze({ id: 'agencia-brasil', host: 'agenciabrasil.ebc.com.br', maxPerHour: 6 }),
    Object.freeze({ id: 'camara-noticias', host: 'www.camara.leg.br', maxPerHour: 6, attributionName: 'Agência Câmara (Câmara dos Deputados)' }),
    Object.freeze({ id: 'senado-noticias', host: 'www12.senado.leg.br', maxPerHour: 6, attributionName: 'Agência Senado' }),
  ]),
});

export const allowedEntry = (source: { id: string; host: string }, list: CollectorAllowlist): AllowedSource | undefined =>
  list.sources.find((a) => a.id === source.id && a.host === source.host.toLowerCase());

export function isAllowedSource(source: { id: string; host: string }, list: CollectorAllowlist): boolean {
  return allowedEntry(source, list) !== undefined;
}

export const attributionNameOf = (sourceId: string, list: CollectorAllowlist = COLLECTOR_ALLOWLIST): string | undefined =>
  list.sources.find((a) => a.id === sourceId)?.attributionName;
