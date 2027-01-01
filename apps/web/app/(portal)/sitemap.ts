import { comCache, TTL_MS, VELHO_MS } from '@/lib/cache-leitura';
import type { MetadataRoute } from 'next';
import { EDITORIAS } from './_lib/editorias';
import { isProductionEnv } from './_lib/indexing';
import { INFO_SLUGS } from './_lib/institutional';
import { SITE_URL } from './_lib/site';
import { getSource } from './_lib/source';
import type { Article, ContentType } from './_lib/types';
import { lerFormato } from './_lib/lista-vazia-fonte';
import { maisRecente } from './_lib/data-lista';
import { atualizadoDe, guiasNoAr } from '@/conteudo';
import { regraPara } from './_lib/redirects';
import { lerRedirecionamentos } from './_lib/redirects-lidos';
import { listarArtigos } from '@/lib/blog/leitura';

// Decidido em tempo de execução (APP_ENV): fora de produção o sitemap é vazio.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const src = getSource();
  /**
   * Etapa A do go-live (auditoria de produção de 25/11): o sitemap lista as URLs reais MESMO com o noindex ainda ligado
   * (`PORTAL_INDEXAVEL` ausente). Assim dá para provar sitemap + canonical no domínio certo ANTES de abrir o índice — a
   * ordem obrigatória é essa, nunca o contrário. Continua vazio fora de produção, na vitrine, com fonte MOCK ou com
   * `noindex` publicado de propósito no Studio (aí o portal está sendo escondido de propósito).
   */
  if (!isProductionEnv() || src.kind === 'mock' || (await src.getSiteConfig())?.seo?.noindex) return [];

  const [fixas, blog, regras] = await Promise.all([lerParteGuardada(), entradasDoBlog(), src.kind === 'api' ? lerRedirecionamentos() : []]);
  // endereço que o Studio redireciona não é página: o proxy responde 301/302
  return [...fixas, ...blog].filter((e) => !regraPara({ pathname: new URL(e.url).pathname, search: '' }, regras));
}

async function lerParteGuardada(): Promise<MetadataRoute.Sitemap> {
  // mapa parcial de menos de 60 s: uma fonte fora do ar não faz cada pedido montar tudo de novo
  const parcial = await comCache<MetadataRoute.Sitemap>('sitemap-parcial', async () => null, { velhoMs: TTL_MS });
  if (parcial) return parcial;
  try {
    return (await comCache('sitemap', montar, { velhoMs: VELHO_MS })) ?? [];
  } catch (e) {
    if (e instanceof SitemapIncompleto) return (await comCache('sitemap-parcial', async () => e.entradas, { velhoMs: TTL_MS })) ?? [];
    throw e;
  }
}

/** Blog, fora da parte guardada: o artigo entra no mapa no instante em que é publicado, e a data acompanha cada atualização. */
async function entradasDoBlog(): Promise<MetadataRoute.Sitemap> {
  const artigos = (await listarArtigos()) ?? [];
  if (!artigos.length) return [];
  const datas = artigos.map((a) => a.updatedAt.toISOString());
  return [
    { url: `${SITE_URL}/blog`, lastModified: datas.reduce((x, y) => (x > y ? x : y)), changeFrequency: 'daily', priority: 0.7 },
    ...artigos.map((a, i) => ({ url: `${SITE_URL}/blog/${a.slug}`, lastModified: datas[i], changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}

/** Alguma leitura falhou: o mapa parcial atende este pedido, fica guardado por 60 s e não substitui o último completo. */
class SitemapIncompleto extends Error {
  constructor(readonly entradas: MetadataRoute.Sitemap) {
    super('sitemap incompleto');
  }
}

const POR_PAGINA = 100;
const MAX_PAGINAS = 50;
const PAGINAS_POR_VEZ = 3;

/** Todas as matérias publicadas, na ordem da fonte. `completa` = nenhuma página falhou. */
async function lerMaterias(): Promise<{ itens: Article[]; completa: boolean }> {
  const src = getSource();
  const primeira = await src.getLatest({ page: 1, pageSize: POR_PAGINA });
  const paginas = [primeira];
  const total = Math.min(MAX_PAGINAS, Math.ceil(primeira.total / (primeira.pageSize || POR_PAGINA)));
  // poucas por vez: o banco tem 5 conexões para o site inteiro e cada página traz 100 matérias com o corpo
  for (let p = 2; p <= total; p += PAGINAS_POR_VEZ) {
    const lote = Array.from({ length: Math.min(PAGINAS_POR_VEZ, total - p + 1) }, (_, i) => src.getLatest({ page: p + i, pageSize: POR_PAGINA }));
    paginas.push(...(await Promise.all(lote)));
  }
  return { itens: paginas.flatMap((p) => p.items), completa: !paginas.some((p) => p.unavailable) };
}

async function montar(): Promise<MetadataRoute.Sitemap> {
  const src = getSource();

  // A home sai sem barra final, igual ao canonical do layout (`SITE_URL`); barra a mais criaria duas URLs para a mesma página.
  const abs = (p: string) => (p === '/' ? SITE_URL : `${SITE_URL}${p}`);
  // formatos e ranking só entram com item (mesma regra do noindex de cada página)
  const [formatos, emAlta, materias, eventos] = await Promise.all([
    Promise.all(([['/flash', 'flash'], ['/analises', 'analise'], ['/entrevistas', 'entrevista'], ['/opiniao', 'opiniao']] as const).map(async ([path, tipo]) => ({ path, tipo, ...(await lerFormato(tipo)) }))),
    src.getTrending('24h', { exigir: true }).catch(() => null),
    lerMaterias(),
    src.listEvents(),
  ]);
  const completo = materias.completa && !eventos.unavailable && !formatos.some((f) => f.falhou) && emAlta !== null;

  // `lastmod` só com data vinda do dado (data-lista). Página sem data própria (institucionais, metodologia, mídia kit, Pro) fica sem o campo.
  const dataDaMateria = (a: Article) => maisRecente([a.updatedAt]) ?? maisRecente([a.publishedAt]);
  const daMateriaMaisNova = (vale: (a: Article) => boolean = () => true) => maisRecente(materias.itens.filter(vale).map(dataDaMateria));
  const doTipo = (t: ContentType) => daMateriaMaisNova((a) => a.contentType === t);
  const datas: Record<string, string | undefined> = {
    '/': daMateriaMaisNova(),
    '/noticias': daMateriaMaisNova(),
    ...Object.fromEntries(formatos.map((f) => [f.path, doTipo(f.tipo)])),
    '/em-alta': maisRecente((emAlta ?? []).map(dataDaMateria)),
    '/agenda': maisRecente(eventos.items.map((ev) => ev.updatedAt)),
  };

  const staticPaths = [
    '/', '/noticias', ...formatos.filter((f) => f.tem).map((f) => f.path), ...(emAlta?.length ? ['/em-alta'] : []), '/agenda',
    '/midia-kit',
  ];
  const entries: MetadataRoute.Sitemap = [
    ...staticPaths.map((p) => ({ url: abs(p), lastModified: datas[p], changeFrequency: 'daily' as const, priority: p === '/' ? 1 : 0.7 })),
    ...EDITORIAS.map((e) => ({ url: abs(`/editoria/${e.slug}`), lastModified: daMateriaMaisNova((a) => a.editoriaSlug === e.slug), changeFrequency: 'daily' as const, priority: 0.8 })),
    ...INFO_SLUGS.map((s) => ({ url: abs(`/${s}`), changeFrequency: 'yearly' as const, priority: 0.3 })),
  ];

  for (const a of materias.itens) {
    entries.push({ url: abs(`/noticia/${a.slug}`), lastModified: dataDaMateria(a), changeFrequency: 'weekly', priority: 0.6 });
  }
  for (const ev of eventos.items) {
    if (ev.status === 'validado') entries.push({ url: abs(`/agenda/${encodeURIComponent(ev.slug)}`), lastModified: maisRecente([ev.updatedAt]), changeFrequency: 'weekly', priority: 0.5 });
  }
  // Guias: guardados no repositório; só os que já chegaram no dia de publicação.
  const guias = guiasNoAr();
  if (guias.length) entries.push({ url: abs('/guias'), lastModified: maisRecente(guias.map(atualizadoDe)), changeFrequency: 'weekly', priority: 0.8 });
  for (const g of guias) entries.push({ url: abs(`/guias/${g.slug}`), lastModified: atualizadoDe(g), changeFrequency: 'monthly', priority: 0.8 });
  // o mesmo endereço pode vir de duas listas (campanha lida por duas fontes): uma vez só
  const vistos = new Set<string>();
  const unicas = entries.filter((e) => !vistos.has(e.url) && vistos.add(e.url));
  if (!completo) throw new SitemapIncompleto(unicas);
  return unicas;
}
