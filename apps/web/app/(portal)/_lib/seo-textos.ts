// Textos e regras de busca do portal. Tudo puro e tirado só dos dados da página.
import type { Metadata } from 'next';
import { SITE_NAME } from './site';
import { TITULO_MAX } from './corte-texto';

/** `<title>` com o nome do site só quando cabe; título longo vai sozinho (o nome do site já aparece no resultado). */
export function tituloSeo(titulo: string): NonNullable<Metadata['title']> {
  const comMarca = `${titulo} | ${SITE_NAME}`;
  return { absolute: comMarca.length <= TITULO_MAX ? comMarca : titulo };
}
