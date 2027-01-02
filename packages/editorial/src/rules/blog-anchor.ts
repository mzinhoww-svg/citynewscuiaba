import type { Evidence } from '../types';
import { isPortalTopic } from './mt-topic';

/**
 * Imprensa que pode ser a âncora principal de uma matéria. Continuam obrigatórios: checagem por provedor diferente do redator, revisão
 * independente, link no bloco "Fontes", correção pública e o limite de cópia de fonte secundária. Citação entre aspas continua pedindo
 * fonte primária. Outro veículo só entra por commit revisado nesta lista.
 */
export interface BlogAnchorSource { id: string; host: string; name: string; decisionId: string }
export interface BlogAnchorList { decisionId: string; decidedOn: string; extendedBy: ReadonlyArray<string>; sources: ReadonlyArray<BlogAnchorSource> }

const DECISAO = 'CN-01';
const ancora = (id: string, host: string, name: string): BlogAnchorSource => Object.freeze({ id, host, name, decisionId: DECISAO });

export const BLOG_ANCHOR_ALLOWLIST: BlogAnchorList = Object.freeze({
  decisionId: DECISAO,
  decidedOn: '2027-01-01',
  extendedBy: Object.freeze([]),
  sources: Object.freeze([
    ancora('hnt', 'www.hnt.com.br', 'HNT'),
    ancora('rdnews', 'www.rdnews.com.br', 'RDNews'),
    ancora('o-documento', 'odocumento.com.br', 'O Documento'),
    ancora('so-noticias', 'www.sonoticias.com.br', 'Só Notícias'),
    ancora('circuito-mt', 'circuitomt.com.br', 'Circuito Mato Grosso'),
    ancora('primeira-pagina', 'primeirapagina.com.br', 'Primeira Página'),
    ancora('muvuca-popular', 'www.muvucapopular.com.br', 'Muvuca Popular'),
    ancora('midianews', 'www.midianews.com.br', 'MidiaNews'),
    ancora('folhamax', 'www.folhamax.com', 'FolhaMax'),
    ancora('noticias-agricolas', 'www.noticiasagricolas.com.br', 'Notícias Agrícolas'),
    ancora('agencia-brasil', 'agenciabrasil.ebc.com.br', 'Agência Brasil'),
  ]),
});

const hostOf = (url: string): string | null => {
  try { const u = new URL(url); return u.protocol === 'https:' ? u.hostname : null; } catch { return null; }
};

/**
 * A evidência vale como âncora de imprensa quando: é de fonte secundária da lista, o endereço lido E o canônico são do host dela, foi lida
 * pelo próprio coletor (nunca por provedor de leitura) e não tem instrução embutida. Na dúvida, não vale.
 */
export function isPermittedBlogAnchor(e: Evidence, list: BlogAnchorList = BLOG_ANCHOR_ALLOWLIST): boolean {
  if (e.sourceTier !== 'secondary' || e.suspicious || e.acesso === 'via-provedor') return false;
  const entry = list.sources.find((s) => s.id === e.sourceId);
  return !!entry && hostOf(e.url) === entry.host && hostOf(e.canonicalUrl) === entry.host;
}

/** Item que sai antes de gastar âncora ou modelo: sem ligação com Mato Grosso. Vale para toda fonte, inclusive a oficial nacional (Câmara, Senado). */
export function isOffTopic(e: Evidence): boolean {
  return !isPortalTopic(e);
}
