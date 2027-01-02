'use client';

import { AlternarTema, EscolhaTema, Header, type HeaderLink, type HeaderMenu } from '@ln/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Editoria, SiteMenuItem } from '../_lib/types';
import { HeaderSearch } from './HeaderSearch';
import { EDITORIAS_NA_BARRA, FORA_DO_MENU } from '../_lib/menu';

/**
 * Cabeçalho do portal: menu "Notícias" (conteúdo e todas as editorias), as editorias mais procuradas direto na barra, Agenda, busca em
 * ícone, tema e botão Anuncie. Não há conta de leitor: o acesso da redação fica só no rodapé.
 */
export function SiteHeader({
  editorias,
  mainMenu,
  comGuias = false,
}: {
  editorias: readonly Pick<Editoria, 'slug' | 'name'>[];
  /** Menu principal publicado no Studio; `null`/ausente = entradas padrão do portal. */
  mainMenu?: readonly SiteMenuItem[] | null;
  comGuias?: boolean;
}) {
  const pathname = usePathname() ?? '/';
  const current = pathname.startsWith('/editoria/') ? pathname.split('/')[2] : undefined;
  const on = (href: string) => pathname === href || pathname.startsWith(href + '/');
  const L = (href: string, label: string): HeaderLink => ({ href, label, current: on(href) });

  // Menu publicado: cada item de topo vira um link da barra (os `filhos` não cabem na barra única).
  const links: HeaderLink[] = mainMenu?.length
    ? mainMenu.filter((i) => !FORA_DO_MENU.includes(i.href)).map((i) => L(i.href, i.label))
    : [
        ...EDITORIAS_NA_BARRA.flatMap((slug) => { const e = editorias.find((x) => x.slug === slug); return e ? [L(`/editoria/${slug}`, e.name)] : []; }),
        L('/agenda', 'Agenda'),
      ];
  const menu: HeaderMenu = {
    label: 'Notícias',
    position: 0,
    contentTitle: 'Conteúdo',
    contentLinks: [L('/noticias', 'Todas as notícias'), L('/flash', 'Plantão'), L('/em-alta', 'Em alta'), ...(comGuias ? [L('/guias', 'Guias')] : []), L('/agenda', 'Agenda')],
  };

  return (
    <Header
      editorias={editorias.map((e) => ({ slug: e.slug, nome: e.name }))}
      currentSlug={current}
      hrefFor={(slug) => `/editoria/${slug}`}
      linkAs={Link}
      mainId="conteudo"
      navLabel="Seções do portal"
      links={links}
      menu={menu}
      cta={{ href: '/midia-kit', label: 'Anuncie', current: on('/midia-kit') }}
      textLinks={[]}
      panelExtra={<EscolhaTema />}
      actions={
        <>
          <HeaderSearch />
          <AlternarTema />
        </>
      }
    />
  );
}
