import type { Evidence } from '../types';

/**
 * Relevância para Mato Grosso, sem modelo. O CityNews publica Cuiabá e região, o estado e fatos nacionais com ligação clara com MT.
 *  - Veículo LOCAL (FONTES_LOCAIS): a pauta passa, salvo quando está numa seção nacional do próprio veículo e não cita MT.
 *  - Qualquer outra fonte, oficial ou não (Agência Brasil, Câmara, Senado, imprensa do agro, veículo que também cobre MS): precisa de um
 *    termo de MT no TÍTULO ou de dois termos DIFERENTES no início do texto.
 * Na dúvida, fica de fora. A triagem por modelo continua decidindo quem passa; aqui só sai o que claramente não é do portal.
 */
type Termos = ReadonlyArray<readonly [string, RegExp]>;

/** Texto sem acento e em minúsculas: os padrões são escritos sem acento. */
const norm = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const TERMOS_MT: Termos = [
  // "Mato Grosso do Sul" e "MS" não são MT
  ['mato grosso', /\bmato[ -]grosso\b(?! do sul)/],
  ['mato-grossense', /\bmato[ -]?grossenses?\b(?! do sul)/],
  ['cuiaba', /\bcuiaba(?:n[oa]s?)?\b/],
  ['varzea grande', /\bvarzea[ -]grande(?:nses?)?\b/],
  ['cidades do estado', /\b(?:rondonopolis|sinop|sorriso mt|sorriso \(mt\)|municipio de sorriso|lucas do rio verde|tangara da serra|primavera do leste|barra do garcas|alta floresta|nova mutum|campo verde|caceres|campo novo do parecis|sapezal|pontes e lacerda|juina|colider|guaranta do norte|peixoto de azevedo|querencia|agua boa|confresa|vila rica|juara|aripuana|colniza|diamantino|nobres|rosario oeste|jaciara|poxoreu|pocone|livramento mt|santo antonio d[oe] leverger|barao de melgaco|chapada dos guimaraes|acorizal|campos de julio|matupa|nortao)\b/],
  ['sigla', /(?:\(mt\)|[-/, ]mt\b(?!\s*(?:bps|hz)))/],
  ['pantanal', /\bpantanal\b/],
  ['biomas e rodovias', /\b(?:br[- ]?163|br[- ]?364|br[- ]?070|br[- ]?174|mt[- ]?\d{3}|ferrograo|ferronorte|xingu|araguaia|rio teles pires|rio cuiaba)\b/],
  ['instituicoes', /\b(?:almt|tjmt|tce[- ]mt|mpmt|mp[- ]mt|tre[- ]mt|ufmt|unemat|ifmt|imea|famato|aprosoja(?:[- ]mt)?|fiemt|fecomercio[- ]mt|sefaz[- ]mt|detran[- ]mt|energisa mt|aguas cuiaba|arena pantanal|palacio paiaguas|palacio alencastro)\b/],
  ['clubes', /\b(?:cuiaba esporte clube|mixto|operario varzea[- ]grandense|luverdense|uniao de rondonopolis)\b/],
];

/** Veículos e órgãos que só cobrem Mato Grosso: a pauta deles é local por padrão. */
export const FONTES_LOCAIS: ReadonlySet<string> = new Set([
  'prefeitura-varzea-grande', 'ifmt', 'aprosoja-mt', 'hnt', 'rdnews', 'o-documento', 'so-noticias', 'midianews', 'folhamax',
]);
/** Seções dos veículos locais que trazem noticiário de fora do estado. */
const SECAO_DE_FORA = /^\/(?:nacional|brasil|mundo|internacional|famosos|entretenimento|variedades|brasil-mundo|brasil-e-mundo|economia-nacional)(?:\/|$)/i;

const achados = (t: string): string[] => TERMOS_MT.filter(([, re]) => re.test(t)).map(([n]) => n);

/** Termos de MT achados (nomes, sem repetir). */
export function termosMT(text: string): string[] { return achados(norm(text)); }

/** O texto trata de Mato Grosso: um termo no título ou dois termos diferentes no início do texto. */
export function isMatoGrossoTopic(e: Pick<Evidence, 'title' | 'text'>): boolean {
  return termosMT(e.title ?? '').length > 0 || termosMT((e.text ?? '').slice(0, 4000)).length >= 2;
}

/** Cabe no portal: fonte local fora das seções nacionais, ou pauta de qualquer fonte com ligação clara com MT. */
export function isPortalTopic(e: Pick<Evidence, 'title' | 'text'> & Partial<Pick<Evidence, 'sourceId' | 'canonicalUrl' | 'url'>>): boolean {
  if (isMatoGrossoTopic(e)) return true;
  if (!e.sourceId || !FONTES_LOCAIS.has(e.sourceId)) return false;
  let caminho = '/';
  try { caminho = new URL(e.canonicalUrl || e.url || '').pathname; } catch { /* sem endereço: vale a fonte */ }
  return !SECAO_DE_FORA.test(caminho);
}

/** Cuiabá ou Várzea Grande no título: a pauta da região passa na frente na fila da Fábrica. */
export function isRegiaoTopic(e: Pick<Evidence, 'title'>): boolean {
  return termosMT(e.title ?? '').some((t) => t === 'cuiaba' || t === 'varzea grande');
}
