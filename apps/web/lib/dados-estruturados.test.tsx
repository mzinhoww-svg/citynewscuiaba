import type { ReactNode } from 'react';
import { renderToReadableStream } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { autorLd } from '../app/(portal)/_lib/seo';

vi.mock('next/navigation', async (orig) => ({ ...(await orig<object>()), notFound: () => { throw new Error('NEXT_NOT_FOUND'); }, usePathname: () => '/', useRouter: () => ({ push: () => {} }), useSearchParams: () => new URLSearchParams() }));
vi.mock('../app/(portal)/_lib/source', async () => { const { mockSource } = await import('../app/(portal)/_lib/fixtures/portal.mock'); return { getSource: () => mockSource }; });

type Ld = { '@type': string; name: string; url: string; mainEntity?: { itemListElement: { url: string; name: string }[] }; itemListElement: { name: string }[]; author?: object };
async function abrir(pagina: (p: never) => unknown, params: object = {}, searchParams: object = {}) {
  const el = await pagina({ params: Promise.resolve(params), searchParams: Promise.resolve(searchParams) } as never);
  const s = await renderToReadableStream(el as ReactNode);
  await s.allReady;
  const html = await new Response(s).text();
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1]!) as Ld | Ld[]);
  const visivel = html.replace(/<script[\s\S]*?<\/script>/g, '');
  return { ld, visivel, tipos: ld.map((o) => o['@type']), h1: /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(visivel)?.[1]?.replace(/<[^>]+>/g, '') };
}
const limpar = (s: string) => s.replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

describe('listas: CollectionPage com os itens que a página mostra', () => {
  it.each([
    ['/noticias', () => import('../app/(portal)/noticias/page')],
    ['/analises', () => import('../app/(portal)/analises/page')],
    ['/agenda', () => import('../app/(portal)/agenda/page')],
    ['/em-alta', () => import('../app/(portal)/em-alta/page')],
  ])('%s', async (rota, modulo) => {
    const p = await abrir((await modulo()).default as never);
    expect(p.tipos).toEqual(['CollectionPage', 'BreadcrumbList']);
    expect(p.ld[0]!.name).toBe(limpar(p.h1!));
    expect(new URL(p.ld[0]!.url).pathname).toBe(rota);
    const itens = p.ld[0]!.mainEntity!.itemListElement;
    expect(itens.length).toBeGreaterThan(0);
    const texto = limpar(p.visivel);
    for (const i of itens) { expect(texto).toContain(`href="${new URL(i.url).pathname}"`); expect(texto).toContain(i.name); }
  });

  it('editoria: uma marcação de cada tipo', async () => {
    const p = await abrir((await import('../app/(portal)/editoria/[slug]/page')).default as never, { slug: 'agro' });
    expect(p.tipos).toEqual(['CollectionPage', 'BreadcrumbList']);
  });
});

describe('institucionais', () => {
  it.each([['sobre', 'AboutPage'], ['contato', 'ContactPage'], ['correcoes', 'WebPage']])('/%s é %s', async (doc, tipo) => {
    const p = await abrir((await import('../app/(portal)/[doc]/page')).default as never, { doc });
    expect(p.tipos).toEqual([tipo, 'BreadcrumbList']);
    expect(p.ld[0]!.name).toBe(limpar(p.h1!));
  });
});

it('autor: a assinatura da redação aponta para a página que a explica; outra assinatura não', () => {
  expect(autorLd('Redação CityNews')).toEqual({ '@type': 'Organization', name: 'Redação CityNews', url: expect.stringMatching(/\/sobre$/) });
  expect(autorLd('Outra')).toEqual({ '@type': 'Organization', name: 'Outra' });
});
