import type { Editoria, ImageDecision, ImageRightsBasis, RightsBasisKind } from '../types';

/**
 * Banco de imagens próprio (pedido do proprietário, 07/12/2026). Toda matéria vai ao ar com imagem real e a etapa de imagem NUNCA trava a
 * publicação. Ordem: og:image da página da fonte (decideImage, DP-119/DP-126) → foto do BANCO escolhida por etiquetas → imagem padrão da editoria.
 * O banco nasce das fotos já publicadas (com crédito, link e a base de direito de origem) e cresce a cada matéria publicada com foto.
 * Aqui só a lógica pura (etiquetas, escolha, decisão); a persistência é do worker (apps/workers/src/image-bank.ts).
 *
 * Etiquetas `tipo:valor`: `editoria:<slug>`, `marca:<id>`, `tema:<id>`, `fonte:<sourceId>`. Marca e tema saem da manchete, subtítulo e resumo
 * (não do corpo: o corpo cita marcas de passagem e a foto ficaria errada).
 */

export interface BankImage {
  id: string;
  url: string;
  credit: string;
  creditLink: string;
  basis: ImageRightsBasis;
  alt: string | null;
  tags: string[];
  editoria: string | null;
  sourceId: string | null;
  useCount: number;
  lastUsedAt: string | null;
  /** Matéria em que a foto saiu primeiro (diz que lugar ela mostra). */
  firstArticleId?: string | null;
}

export type NewBankImage = Omit<BankImage, 'useCount' | 'lastUsedAt'> & { origin: 'materia' | 'curadoria'; firstArticleId: string | null };

/**
 * Lugares, órgãos, clubes e empresas de Mato Grosso com foto própria ("marca"): a foto de um nunca ilustra matéria de outro (foto de Sinop em
 * matéria de Rondonópolis, prédio da Assembleia em matéria da Câmara). Nome que também é palavra comum só conta com maiúscula.
 */
export const BANK_BRANDS: ReadonlyArray<{ id: string; re: RegExp }> = [
  // cidades e lugares
  { id: 'cuiaba', re: /\bcuiab[áa](n[oa]s?)?\b/i },
  { id: 'varzea-grande', re: /\bv[áa]rzea grande\b|\bvarzea-?grandense\b/i },
  { id: 'rondonopolis', re: /\brondon[óo]polis\b/i },
  { id: 'sinop', re: /\bsinop\b/i },
  { id: 'sorriso', re: /\b(em|de|para|prefeitura de|munic[íi]pio de) Sorriso\b|\bSorriso \(MT\)/ },
  { id: 'lucas-do-rio-verde', re: /\blucas do rio verde\b/i },
  { id: 'tangara-da-serra', re: /\btangar[áa] da serra\b/i },
  { id: 'primavera-do-leste', re: /\bprimavera do leste\b/i },
  { id: 'caceres', re: /\bC[áa]ceres\b/ },
  { id: 'barra-do-garcas', re: /\bbarra do gar[çc]as\b/i },
  { id: 'alta-floresta', re: /\balta floresta\b/i },
  { id: 'chapada-dos-guimaraes', re: /\bchapada dos guimar[ãa]es\b/i },
  { id: 'pantanal', re: /\bPantanal\b/ },
  // órgãos
  { id: 'governo-mt', re: /\bgoverno d[oe] (estado de )?mato grosso\b|\bpal[áa]cio paiagu[áa]s\b/i },
  { id: 'almt', re: /\bALMT\b|\bassembleia legislativa\b/i },
  { id: 'tjmt', re: /\bTJMT\b|\btribunal de justi[çc]a\b/i },
  { id: 'tce-mt', re: /\bTCE(-MT)?\b|\btribunal de contas\b/i },
  { id: 'mpmt', re: /\bMPMT\b|\bminist[ée]rio p[úu]blico\b/i },
  { id: 'camara-cuiaba', re: /\bc[âa]mara (municipal|de vereadores)\b/i },
  { id: 'policia-civil', re: /\bpol[íi]cia civil\b|\bPJC\b/i },
  { id: 'policia-militar', re: /\bpol[íi]cia militar\b|\bPMMT\b|\bBope\b/i },
  { id: 'policia-federal', re: /\bpol[íi]cia federal\b/i },
  { id: 'prf', re: /\bPRF\b|\bpol[íi]cia rodovi[áa]ria\b/i },
  { id: 'bombeiros', re: /\bcorpo de bombeiros\b|\bbombeiros\b/i },
  { id: 'ufmt', re: /\bUFMT\b/ },
  { id: 'unemat', re: /\bunemat\b/i },
  { id: 'ifmt', re: /\bIFMT\b/ },
  // esporte e empresas
  { id: 'cuiaba-ec', re: /\bcuiab[áa] esporte clube\b|\bDourado\b/ },
  { id: 'mixto', re: /\bMixto\b/ },
  { id: 'operario-vg', re: /\bOper[áa]rio (VG|V[áa]rzea-?[Gg]randense)\b/ },
  { id: 'luverdense', re: /\bluverdense\b/i },
  { id: 'arena-pantanal', re: /\barena pantanal\b/i },
  { id: 'energisa', re: /\benergisa\b/i },
  { id: 'aguas-cuiaba', re: /\b[áa]guas cuiab[áa]\b/i },
  { id: 'amaggi', re: /\bamaggi\b/i },
  { id: 'rumo', re: /\bRumo( Log[íi]stica)?\b/ },
];

/** Temas visuais: o que a foto costuma mostrar. */
export const BANK_THEMES: ReadonlyArray<{ id: string; re: RegExp }> = [
  { id: 'soja', re: /\bsoja\b/i },
  { id: 'milho', re: /\bmilho\b/i },
  { id: 'algodao', re: /\balgod[ãa]o\b/i },
  { id: 'gado', re: /\bgado\b|\bboi\b|\bpecu[áa]ria\b|\bfrigor[íi]ficos?\b|\bcarne bovina\b/i },
  { id: 'lavoura', re: /\blavouras?\b|\bsafra\b|\bcolheita\b|\bplantio\b|\bprodutor(es)? rura(l|is)\b/i },
  { id: 'rodovia', re: /\brodovias?\b|\bBR-?\d{3}\b|\bMT-?\d{3}\b|\bduplica[çc][ãa]o\b|\bped[áa]gio\b/i },
  { id: 'transito', re: /\btr[âa]nsito\b|\bacidente\b|\bcolis[ãa]o\b|\bengavetamento\b/i },
  { id: 'onibus', re: /\b[ôo]nibus\b|\bBRT\b|\btransporte coletivo\b/i },
  { id: 'aeroporto', re: /\baeroporto\b|\bvoos?\b|\bembarque\b/i },
  { id: 'chuva', re: /\bchuvas?\b|\btemporal\b|\balagamentos?\b|\benchentes?\b/i },
  { id: 'calor', re: /\bcalor\b|\bonda de calor\b|\bumidade do ar\b|\bestiagem\b|\bseca\b/i },
  { id: 'queimada', re: /\bqueimadas?\b|\binc[êe]ndios?\b|\bfuma[çc]a\b/i },
  { id: 'saude', re: /\bhospita(l|is)\b|\bsa[úu]de\b|\bvacina(s|[çc][ãa]o)?\b|\bUPA\b|\bUTI\b|\bdengue\b/i },
  { id: 'educacao', re: /\bescolas?\b|\beduca[çc][ãa]o\b|\balunos?\b|\buniversidade\b|\bmatr[íi]culas?\b/i },
  { id: 'emprego', re: /\bempregos?\b|\bvagas\b|\bconcursos?\b|\bprocesso seletivo\b/i },
  { id: 'comercio', re: /\bcom[ée]rcio\b|\blojas?\b|\bsupermercados?\b|\bvarejo\b/i },
  { id: 'obra', re: /\bobras?\b|\bpavimenta[çc][ãa]o\b|\basfalto\b|\bviaduto\b/i },
  { id: 'policia', re: /\bopera[çc][ãa]o policial\b|\bpres[oa]s?\b|\bpris[ãa]o\b|\bapreens[ãa]o\b|\bdrogas\b/i },
  { id: 'justica', re: /\bjusti[çc]a\b|\bjuiz(a)?\b|\bdesembargador(a)?\b|\bjulgamento\b|\bliminar\b/i },
  { id: 'politica', re: /\bdeputad[oa]s?\b|\bvereador(es|a)?\b|\bprefeit[oa]\b|\bgovernador(a)?\b|\bsenador(a)?\b|\belei[çc][õo]es\b/i },
  { id: 'futebol', re: /\bfutebol\b|\bcampeonato\b|\bs[ée]rie [abcd]\b|\bgols?\b|\best[áa]dio\b/i },
  { id: 'show', re: /\bshows?\b|\bfestival\b|\bcarnaval\b|\bexposi[çc][ãa]o\b|\bteatro\b/i },
  { id: 'evento', re: /\bevento\b|\bcongresso\b|\bfeira\b|\bconfer[êe]ncia\b|\bpr[êe]mio\b/i },
  { id: 'turismo', re: /\bturismo\b|\bturistas?\b|\bcachoeiras?\b|\bparque nacional\b/i },
];

const uniq = (xs: string[]) => [...new Set(xs)];

/** Etiquetas de uma matéria (ou de uma foto cadastrada a partir dela). */
export function imageTagsFor(a: { editoria?: string | null; headline: string; subtitulo?: string | null; resumo?: string | null; sourceId?: string | null }): string[] {
  const text = [a.headline, a.subtitulo ?? '', a.resumo ?? ''].join(' \n ');
  const tags: string[] = [];
  if (a.editoria) tags.push(`editoria:${a.editoria}`);
  for (const b of BANK_BRANDS) if (b.re.test(text)) tags.push(`marca:${b.id}`);
  for (const t of BANK_THEMES) if (t.re.test(text)) tags.push(`tema:${t.id}`);
  if (a.sourceId) tags.push(`fonte:${a.sourceId}`);
  return uniq(tags);
}

/** Endereço que não é foto de matéria: logotipo, favicon, imagem padrão do site, gráfico de rastreio. */
const NOT_A_PHOTO = /(logo|favicon|sprite|placeholder|default[-_]?(image|og|share)|og[-_]?default|blank|pixel|avatar|icon|banner|cartaz|flyer|save[-_]?the[-_]?date|key[-_]?visual)/i;

/** Normaliza o endereço para deduplicar (sem fragmento; host minúsculo). Null se não for https válido. */
export function normalizeImageUrl(u: string): string | null {
  try {
    const url = new URL(u.trim());
    if (url.protocol !== 'https:') return null;
    url.hash = '';
    url.hostname = url.hostname.toLowerCase();
    return url.toString();
  } catch { return null; }
}

/** A foto pode entrar no banco? (https, não é logotipo/padrão do site, não é do próprio portal, crédito e link presentes). */
export function bankable(img: { url: string; credit?: string | null; creditLink?: string | null }, ownHosts: readonly string[] = []): boolean {
  const n = normalizeImageUrl(img.url);
  if (!n || !img.credit?.trim() || !img.creditLink?.trim()) return false;
  const host = new URL(n).hostname;
  if (ownHosts.some((h) => host === h || host.endsWith(`.${h}`))) return false;
  return !looksLikeNonPhoto(n);
}

/** Endereço com cara de logotipo, banner, cartaz ou arte padrão do site (olha o caminho e a query, onde CDNs põem o arquivo original). */
export function looksLikeNonPhoto(url: string): boolean {
  try { const u = new URL(url); return NOT_A_PHOTO.test(decodeURIComponent(u.pathname + u.search)); } catch { return true; }
}

/** Entrada do banco a partir da imagem de uma matéria publicada pela Fábrica (registro editorial). */
export function bankEntryFromDecision(
  a: { articleId: string; editoria: Editoria | string; headline: string; subtitulo?: string | null; resumo?: string | null; image: ImageDecision },
  idOf: (url: string) => string,
  ownHosts: readonly string[] = [],
): NewBankImage | null {
  const img = a.image;
  if (img.mode !== 'source_image' || !img.basis || !bankable(img, ownHosts)) return null;
  const url = normalizeImageUrl(img.url)!;
  return {
    id: idOf(url), url, credit: img.credit.trim(), creditLink: img.creditLink.trim(), basis: img.basis, alt: img.alt?.trim() || null,
    tags: imageTagsFor({ editoria: a.editoria, headline: a.headline, subtitulo: a.subtitulo ?? null, resumo: a.resumo ?? null, sourceId: img.sourceId }),
    editoria: a.editoria, sourceId: img.sourceId, origin: 'materia', firstArticleId: a.articleId,
  };
}

const PORTAL_BASIS: Record<string, RightsBasisKind | undefined> = {
  licenca: 'license', autorizacao: 'authorization', dominio_publico: 'public_domain', excecao_validada: 'validated_exception', propria: 'authorization',
};

/**
 * Entrada do banco a partir de uma matéria do PORTAL (tabela `articles`, inclusive as publicadas à mão no Studio). Ilustração gerada e imagem
 * sem base de direito ('pendente', 'gerada_ia') ficam de fora: o banco é só de fotos com crédito e base.
 */
export function bankEntryFromPortal(
  a: { id: string; slug: string; editoria: string; titulo: string; subtitulo?: string | null; resumo?: string | null; imagem: unknown },
  idOf: (url: string) => string,
  ownHosts: readonly string[] = [],
): NewBankImage | null {
  const im = a.imagem as { url?: unknown; origem?: unknown; credito?: unknown; link?: unknown; baseDeDireito?: unknown; textoAlternativo?: unknown } | null;
  if (!im || typeof im.url !== 'string' || im.origem === 'ilustracao_gerada') return null;
  const kind = typeof im.baseDeDireito === 'string' ? PORTAL_BASIS[im.baseDeDireito] : undefined;
  const credit = typeof im.credito === 'string' ? im.credito : '';
  const link = typeof im.link === 'string' && im.link.trim() ? im.link : null;
  if (!kind || !link || !bankable({ url: im.url, credit, creditLink: link }, ownHosts)) return null;
  const url = normalizeImageUrl(im.url)!;
  return {
    id: idOf(url), url, credit: credit.trim(), creditLink: link.trim(),
    basis: { kind, reference: `banco de imagens: foto da matéria ${a.slug} (base ${String(im.baseDeDireito)})`, registeredAt: new Date(0).toISOString(), validatedBy: 'proprietario' },
    alt: typeof im.textoAlternativo === 'string' && im.textoAlternativo.trim() ? im.textoAlternativo.trim() : null,
    tags: imageTagsFor({ editoria: a.editoria, headline: a.titulo, subtitulo: a.subtitulo ?? null, resumo: a.resumo ?? null }),
    editoria: a.editoria, sourceId: null, origin: 'materia', firstArticleId: a.id,
  };
}

export interface BankPick { image: BankImage; score: number; matched: string[]; /** false = último recurso (genérica da mesma editoria) */ strong: boolean }

/** Não repete a mesma foto em matérias seguidas: uma foto usada há menos disto só volta se não houver outra. */
export const BANK_REUSE_COOLDOWN_MS = 24 * 60 * 60 * 1000;

/**
 * Escolhe a foto do banco para a matéria. Regras:
 *  - foto com marca que a matéria NÃO cita fica de fora (nunca a foto da Smiles numa matéria da Livelo);
 *  - foto de EVENTO (banner, palco, cartaz de congresso) só ilustra matéria de evento (17/12: a arte do Fórum PANROTAS foi parar numa
 *    matéria sobre a falha digital da Latam, casada só pelo tema "tecnologia");
 *  - pontos: marca em comum 5, tema VISUAL em comum 2 (avião, aeroporto, hotel...), tema abstrato 1 (tecnologia, dados, regulação,
 *    resultados, evento), mesma editoria 1, mesma fonte 1; casamento FORTE com 3 ou mais;
 *    matéria de marca só casa forte com foto genérica (sem marca) se houver tema VISUAL em comum;
 *  - sem casamento forte, último recurso: foto genérica (sem marca) da mesma editoria. Foto real da editoria vale mais que a arte padrão;
 *  - empate: a menos usada e, depois, a usada há mais tempo; foto usada nas últimas 24 h só se não houver outra.
 */
/** Temas que não dizem o que a foto mostra: sozinhos não bastam para casar uma foto genérica com a matéria. */
export const ABSTRACT_THEMES: ReadonlySet<string> = new Set(['tema:justica', 'tema:politica', 'tema:policia', 'tema:emprego', 'tema:evento']);
const EVENT_TAG = 'tema:evento';

/** Todas as fotos que podem ilustrar a matéria, da melhor para a pior (a Fábrica tenta na ordem; a checagem de relevância pode recusar). */
export function rankBankImages(candidates: readonly BankImage[], wanted: readonly string[], now: Date = new Date()): BankPick[] {
  const want = new Set(wanted);
  const wantedBrands = wanted.filter((t) => t.startsWith('marca:'));
  const scored: BankPick[] = [];
  for (const image of candidates) {
    const brands = image.tags.filter((t) => t.startsWith('marca:'));
    if (brands.length && !brands.some((b) => want.has(b))) continue;
    if (image.tags.includes(EVENT_TAG) && !want.has(EVENT_TAG)) continue;
    const matched = image.tags.filter((t) => want.has(t));
    const score = matched.reduce((s, t) => s + (t.startsWith('marca:') ? 5 : t.startsWith('tema:') ? (ABSTRACT_THEMES.has(t) ? 1 : 2) : 1), 0);
    const visualTheme = matched.some((t) => t.startsWith('tema:') && !ABSTRACT_THEMES.has(t));
    const strong = score >= 3 && !(wantedBrands.length && !brands.length && !visualTheme);
    const sameEditoria = !brands.length && matched.some((t) => t.startsWith('editoria:'));
    if (strong || sameEditoria) scored.push({ image, score, matched, strong });
  }
  const recent = (p: BankPick) => (p.image.lastUsedAt ? now.getTime() - Date.parse(p.image.lastUsedAt) < BANK_REUSE_COOLDOWN_MS : false);
  scored.sort((a, b) =>
    Number(b.strong) - Number(a.strong)
    || Number(recent(a)) - Number(recent(b))
    || b.score - a.score
    || a.image.useCount - b.image.useCount
    || (a.image.lastUsedAt ? Date.parse(a.image.lastUsedAt) : 0) - (b.image.lastUsedAt ? Date.parse(b.image.lastUsedAt) : 0)
    || a.image.id.localeCompare(b.image.id));
  return scored;
}

export function pickBankImage(candidates: readonly BankImage[], wanted: readonly string[], now: Date = new Date()): BankPick | null {
  return rankBankImages(candidates, wanted, now)[0] ?? null;
}

/** Decisão de imagem da matéria a partir da foto do banco: mesmo crédito, link e base de direito da origem; texto alternativo neutro. */
export function bankImageDecision(img: BankImage): Extract<ImageDecision, { mode: 'source_image' }> {
  return {
    mode: 'source_image', sourceId: img.sourceId ?? 'banco-de-imagens', url: img.url, credit: img.credit, creditLink: img.creditLink,
    basis: { ...img.basis }, alt: `Imagem de arquivo (${img.credit})`,
  };
}
