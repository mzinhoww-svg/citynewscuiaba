/**
 * MOCK — dados sintéticos só para desenvolvimento e testes visuais.
 * Nunca são notícias, eventos ou pessoas reais. Toda interface que os renderiza exibe "MOCK".
 */
import { renderThumbnail, svgToDataUri } from '@ln/ui';
import { EDITORIAS } from '../editorias';
import { normalize } from '../format';
import type {
  Article,
  ContentType,
  EventItem,
  Page,
  PortalSource,
  TrendingWindow,
} from '../types';

/** Imagem sintética gerada por código (template do design system, com selo MOCK): nunca foto real (Security R7). */
const tpl = (title: string, editoria: string) => svgToDataUri(renderThumbnail({ title, editoria, mock: true }).svg);

const TYPES: ContentType[] = ['noticia', 'analise', 'flash', 'entrevista', 'opiniao'];

const articles: Article[] = EDITORIAS.flatMap((ed, i) =>
  [0, 1].map((n): Article => {
    const idx = i * 2 + n;
    const contentType = TYPES[idx % TYPES.length] as ContentType;
    const day = String(20 - (idx % 18)).padStart(2, '0');
    return {
      slug: `mock-${ed.slug}-${n + 1}`,
      title: `[MOCK] Matéria de teste ${n + 1} em ${ed.name}`,
      subtitle: 'Subtítulo de teste. Conteúdo sintético sem valor editorial.',
      summary: 'Resumo de teste (MOCK). Esta matéria não existe; serve para validar layout e navegação.',
      editoriaSlug: ed.slug,
      contentType,
      authorLabel: 'Redação CityNews',
      publishedAt: `2026-11-${day}T10:00:00-04:00`,
      updatedAt: n === 0 ? `2026-11-${day}T15:30:00-04:00` : undefined,
      readingMinutes: 3 + (idx % 5),
      // idx 0: ilustração conceitual (rótulo obrigatório); idx 2: foto com crédito; demais: sem imagem.
      image:
        idx === 0
          ? { src: tpl('Ilustração conceitual de teste', ed.name), alt: 'Ilustração conceitual: cena abstrata de teste (MOCK)', credit: 'CityNews', label: 'Ilustração conceitual' }
          : idx === 2
            ? { src: tpl('Imagem de teste com crédito', ed.name), alt: 'Imagem de teste (MOCK)', credit: 'Template de teste (MOCK)', label: null }
            : undefined,
      body: [
        { type: 'heading', text: 'O que aconteceu' },
        { type: 'paragraph', text: 'Parágrafo de teste (MOCK). Nenhum fato real é afirmado aqui.' },
        { type: 'heading', text: 'Por que isso importa' },
        { type: 'paragraph', text: 'Outro parágrafo de teste (MOCK) para validar tipografia e espaçamento.' },
        { type: 'quote', text: 'Citação de teste, sem autor real.', attribution: 'MOCK' },
      ],
      sources: [{ label: 'Fonte de teste (MOCK)', url: 'https://example.com/mock-fonte' }],
      corrections: n === 0 ? [{ at: `2026-11-${day}T16:00:00-04:00`, text: 'Correção de teste (MOCK).' }] : [],
      tags: ['mock', ed.slug],
      mock: true,
    };
  }),
).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

/** Eventos de exemplo sempre no futuro: data fixa vence e a vitrine passa a mostrar só eventos encerrados. */
const emDias = (n: number) => new Date(Date.now() - 4 * 3_600_000 + n * 86_400_000).toISOString().slice(0, 10);

const events: EventItem[] = [
  {
    slug: 'mock-evento-1',
    title: '[MOCK] Evento de teste presencial',
    startsAt: `${emDias(12)}T09:00:00-04:00`,
    timezone: 'America/Cuiaba',
    city: 'São Paulo',
    online: false,
    segments: ['economia'],
    organizer: 'Organizador de teste (MOCK)',
    officialUrl: 'https://example.com/mock-evento-1',
    sourceUrl: 'https://example.com/mock-fonte-evento',
    status: 'validado',
    mock: true,
  },
  {
    slug: 'mock-evento-2',
    title: '[MOCK] Webinar de teste',
    startsAt: `${emDias(19)}T15:00:00-04:00`,
    timezone: 'America/Cuiaba',
    online: true,
    segments: ['servicos'],
    organizer: 'Organizador de teste (MOCK)',
    officialUrl: 'https://example.com/mock-evento-2',
    sourceUrl: 'https://example.com/mock-fonte-evento',
    status: 'validado',
    mock: true,
  },
];

function paginate<T>(all: T[], page = 1, pageSize = 12): Page<T> {
  const p = Math.max(1, page);
  return { items: all.slice((p - 1) * pageSize, p * pageSize), page: p, pageSize, total: all.length };
}

export const mockSource: PortalSource = {
  kind: 'mock',
  async getHighlights() {
    return articles.slice(0, 6);
  },
  async getTrending(_w: TrendingWindow) {
    return articles.slice(0, 6);
  },
  async getLatest(q) {
    let list = articles;
    if (q?.editoriaSlug) list = list.filter((a) => a.editoriaSlug === q.editoriaSlug);
    if (q?.contentType) list = list.filter((a) => a.contentType === q.contentType);
    return paginate(list, q?.page, q?.pageSize);
  },
  async getArticle(slug) {
    const article = articles.find((a) => a.slug === slug);
    return article ? { article } : { article: null };
  },
  async getRelated(article, limit = 3) {
    return articles.filter((a) => a.slug !== article.slug && a.editoriaSlug === article.editoriaSlug).concat(
      articles.filter((a) => a.slug !== article.slug && a.editoriaSlug !== article.editoriaSlug),
    ).slice(0, limit);
  },
  async listAcervo() {
    return articles;
  },
  async getCards(slugs) {
    return slugs.flatMap((s) => articles.find((a) => a.slug === s) ?? []);
  },
  async search(q, page) {
    const n = normalize(q.trim());
    if (!n) return paginate([], page);
    return paginate(
      articles.filter((a) => normalize(`${a.title} ${a.summary} ${a.tags.join(' ')}`).includes(n)),
      page,
    );
  },
  async listEvents() {
    return { items: events };
  },
  async getEvent(slug) {
    const event = events.find((e) => e.slug === slug);
    return event ? { event } : { event: null };
  },
  async getAudience() {
    // Mesmo no mock, métricas de audiência nunca são numéricas (regra 2 do fast-track).
    return {
      realtime: [{ label: 'Usuários ativos', value: null, state: 'unavailable', source: 'GA4', window: 'últimos 30 min' }],
      historical: [{ label: 'Sessões', value: null, state: 'unavailable', source: 'GA4', window: '30 dias' }],
    };
  },
  async getAd() {
    return null;
  },
  async getSiteConfig() {
    return null;
  },
};
