import { Footer } from '@ln/ui';
import Link from 'next/link';
import { EDITORIAS } from '../_lib/editorias';
import { getSource } from '../_lib/source';
import { indexingBlocked } from '../_lib/indexing';
import { LinkPreferenciasCookies } from '../_consentimento/Consentimento';
import { EMPRESA } from '../_lib/contato';
import { LinkContato } from './Email';
import type { SiteMenuItem } from '../_lib/types';
import { FORA_DO_MENU } from '../_lib/menu';
import { guiasNoAr } from '@/conteudo';
import { blogTemArtigo } from '@/lib/blog/leitura';

/**
 * Footer do design system (logo, frase institucional, editorias) + grupos de links.
 * Redes sociais: nenhuma até o CityNews ter página própria confirmada (nada inventado).
 */

/** Grupos do rodapé publicados no Studio: item com `filhos` = grupo (título + links); itens soltos viram o grupo "Links". */
function publishedGroups(items: readonly SiteMenuItem[]) {
  const ok = (i: { href: string }) => !FORA_DO_MENU.includes(i.href);
  const groups = items.filter((i) => i.children.length > 0).map((i) => ({ title: i.label, links: i.children.filter(ok).map((c) => ({ label: c.label, href: c.href })) }));
  const loose = items.filter((i) => i.children.length === 0 && ok(i)).map((i) => ({ label: i.label, href: i.href }));
  return loose.length ? [{ title: 'Links', links: loose }, ...groups] : groups;
}

export async function SiteFooter() {
  const [site, blog] = await Promise.all([getSource().getSiteConfig(), blogTemArtigo()]);
  const published = site?.menus.footer ? publishedGroups(site.menus.footer) : null;
  return (
    <Footer
      editorias={EDITORIAS.map((e) => ({ slug: e.slug, nome: e.name }))}
      hrefFor={(slug) => `/editoria/${slug}`}
      linkAs={Link}
      entrar={{ href: '/studio/entrar', label: 'Área da redação' }}
      groups={published ?? [
        {
          title: 'Conteúdo',
          links: [
            { label: 'Últimas notícias', href: '/noticias' },
            { label: 'Em alta', href: '/em-alta' },
            { label: 'Plantão', href: '/flash' },
            { label: 'Agenda', href: '/agenda' },
            ...(guiasNoAr().length ? [{ label: 'Guias', href: '/guias' }] : []),
            ...(blog ? [{ label: 'Blog', href: '/blog' }] : []),
          ],
        },
        {
          title: 'Institucional',
          links: [
            { label: 'Sobre', href: '/sobre' },
            { label: 'Política editorial', href: '/politica-editorial' },
            { label: 'Direitos, créditos e correções', href: '/correcoes' },
            { label: 'Privacidade e LGPD', href: '/privacidade' },
            { label: 'Termos de uso', href: '/termos' },
            { label: 'Política de publicidade', href: '/publicidade' },
          ],
        },
        {
          title: 'Contato',
          links: [
            { label: 'Fale conosco', href: '/contato' },
            { label: 'Anuncie · Mídia kit', href: '/midia-kit' },
          ],
        },
      ]}
      note={
        <>
          {EMPRESA ? `${EMPRESA.razaoSocial} · CNPJ ${EMPRESA.cnpj}. ` : null}Redação, comercial e dados: <LinkContato sublinhado testId="footer-contato" />.
          {/* Só onde a medição existe (produção indexável com o ID do GA4): reabre o aviso para mudar ou revogar a escolha (LGPD). */}
          {!indexingBlocked() && process.env.NEXT_PUBLIC_GA_ID ? <> · <LinkPreferenciasCookies /></> : null}
        </>
      }
    />
  );
}
