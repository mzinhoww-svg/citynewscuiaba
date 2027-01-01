// O que os guias têm fora do texto: metadados, dados estruturados.
import type { Metadata } from 'next';
import { atualizadoDe, minutosDe, type Secao } from '@/conteudo';
import { textoCorrido } from '@/conteudo/corpo';
import type { Conteudo } from '@/conteudo/tipos';
import { PUBLISHER_LD, autorLd, trilhaLd } from './seo';
import { ogImagensDaPagina } from './seo-source';
import { tituloSeo } from './seo-textos';
import { INSTITUTIONAL_AUTHOR, SITE_URL } from './site';

export const NOME_SECAO: Readonly<Record<Secao, string>> = { guias: 'Guias' };
const MEIO_DIA = 'T12:00:00-04:00';

export async function metadadosDoConteudo(secao: Secao, c: Conteudo | null): Promise<Metadata> {
  if (!c) return { title: 'Página não encontrada', robots: { index: false } };
  const url = `/${secao}/${c.slug}`;
  const images = await ogImagensDaPagina();
  return {
    title: tituloSeo(c.tituloBusca ?? c.titulo),
    description: c.descricao,
    alternates: { canonical: url },
    openGraph: { type: 'article', title: c.titulo, description: c.descricao, url, publishedTime: `${c.publicarEm}${MEIO_DIA}`, modifiedTime: `${atualizadoDe(c)}${MEIO_DIA}`, section: NOME_SECAO[secao], images },
    twitter: { card: 'summary_large_image', title: c.titulo, description: c.descricao, images: images.map((i) => i.url) },
  };
}

export const ldDoConteudo = (secao: Secao, c: Conteudo): object[] => [
  {
    '@context': 'https://schema.org', '@type': 'Article', headline: c.titulo, description: c.descricao,
    datePublished: `${c.publicarEm}${MEIO_DIA}`, dateModified: `${atualizadoDe(c)}${MEIO_DIA}`,
    author: autorLd(INSTITUTIONAL_AUTHOR), publisher: PUBLISHER_LD, articleSection: NOME_SECAO[secao],
    url: `${SITE_URL}/${secao}/${c.slug}`, mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/${secao}/${c.slug}` },
    inLanguage: 'pt-BR', isAccessibleForFree: true, wordCount: textoCorrido(c.corpo).split(/\s+/).length, timeRequired: `PT${minutosDe(c)}M`,
    image: [`${SITE_URL}/og/padrao.png`], citation: c.fontes.map((f) => f.url),
  },
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.perguntas.map((q) => ({ '@type': 'Question', name: q.p, acceptedAnswer: { '@type': 'Answer', text: q.r } })) },
  trilhaLd([{ label: NOME_SECAO[secao], href: `/${secao}` }, { label: c.titulo }]),
];
