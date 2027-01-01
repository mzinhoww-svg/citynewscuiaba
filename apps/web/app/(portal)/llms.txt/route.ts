import { guiasNoAr } from '@/conteudo';
import { listarArtigos } from '@/lib/blog/leitura';
import { EDITORIAS } from '../_lib/editorias';
import { indexingBlocked } from '../_lib/indexing';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '../_lib/site';
import { getSource } from '../_lib/source';

export const dynamic = 'force-dynamic';

const linha = (nome: string, path: string, nota?: string) => `- [${nome.replace(/[[\]\r\n]+/g, ' ')}](${SITE_URL}${path})${nota ? `: ${nota.replace(/\s+/g, ' ')}` : ''}`;
const secao = (titulo: string, linhas: string[]) => (linhas.length ? [`## ${titulo}`, '', ...linhas, ''] : []);

/** /llms.txt: mapa do site em texto para assistentes de busca. Mesmo bloqueio do robots: fora do índice, não existe. */
export async function GET() {
  if (indexingBlocked() || (await getSource().getSiteConfig())?.seo?.noindex === true) {
    return new Response('Não encontrado\n', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
  const blog = await listarArtigos();
  const texto = [
    `# ${SITE_NAME}`, '', `> ${SITE_DESCRIPTION}`, '',
    ...secao('Notícias', [linha('Últimas notícias', '/noticias'), ...EDITORIAS.map((e) => linha(e.name, `/editoria/${e.slug}`, e.description))]),
    ...secao('Guias', guiasNoAr().map((g) => linha(g.titulo, `/guias/${g.slug}`, g.descricao))),
    ...secao('Blog', (blog ?? []).map((a) => linha(a.title, `/blog/${a.slug}`, a.metaDescription))),
    ...secao('Serviço', [linha('Agenda de eventos', '/agenda'), linha('Em alta', '/em-alta')]),
    ...secao('Sobre o site', [linha('Sobre', '/sobre'), linha('Política editorial', '/politica-editorial'), linha('Correções', '/correcoes'), linha('Contato', '/contato')]),
  ].join('\n');
  return new Response(texto, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
