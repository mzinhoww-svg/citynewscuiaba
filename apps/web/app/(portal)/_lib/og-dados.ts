// Imagem de compartilhamento das páginas de dados (spec seo_completo, R6): do dado da página para o texto do card. Só o que a página
// mostra, com data e ano por extenso: a imagem fica guardada nas redes e tem de continuar verdadeira depois que a situação muda.
import type { Metadata } from 'next';
import { versaoOg, type DadosOg, type TipoOg } from '@/lib/og-pagina';
import { diaSP } from './dia-sp';
import { eventWhere, isUpcoming, noon } from './events';
import { OG_ALTURA, OG_LARGURA, type OgImagem } from './seo';
import { SITE_NAME } from './site';
import type { EventItem } from './types';

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
/** "5 fev 2027", no horário de Cuiabá. */
const dataCurta = (d: Date | string): string => { const [a, m, dia] = diaSP(typeof d === 'string' ? d : d.toISOString()).split('-'); return `${Number(dia)} ${MESES[Number(m) - 1]} ${a}`; };
const comMarca = (rotulo: string, marcas: (string | false | null | undefined)[]) => [rotulo, ...marcas.filter(Boolean)].join(' · ');

export function ogDoEvento(ev: EventItem, agora = new Date()): DadosOg {
  const [dia = '', mes = '', ano = ''] = dataCurta(noon(ev.startsAt)).split(' ');
  const inicio = `${dia} ${mes} ${ano}`;
  const fim = ev.endsAt ? dataCurta(noon(ev.endsAt)) : inicio;
  const terminou = ev.dateOnly ? !isUpcoming(ev, agora) : new Date(ev.endsAt ?? ev.startsAt) < agora;
  return {
    rotulo: comMarca('Evento', [ev.sponsored && 'Patrocinado', ev.mock && 'Exemplo']),
    titulo: ev.title,
    situacao: ev.status === 'cancelado' ? { texto: 'Evento cancelado', viva: false } : terminou ? { texto: 'Evento encerrado', viva: false } : null,
    numero: { valor: `${dia} ${mes}`, depois: fim === inicio ? `de ${ano}` : fim.endsWith(` ${ano}`) ? `a ${fim}` : `de ${ano} a ${fim}` },
    detalhe: eventWhere(ev),
    secao: 'Agenda',
  };
}

/** Endereço da imagem da página; `v` muda com o que o card mostra (campanha que encerra ganha outro endereço). */
export function ogImagemDaPagina(tipo: TipoOg, slug: string, d: DadosOg): OgImagem {
  const numero = d.numero ? [d.numero.antes, d.numero.valor, d.numero.depois].filter(Boolean).join(' ') : null;
  return {
    url: `/og/${tipo}/${encodeURIComponent(slug)}?v=${versaoOg(d)}`, width: OG_LARGURA, height: OG_ALTURA,
    alt: [d.titulo, d.situacao?.texto, numero, d.detalhe].filter(Boolean).join('. '),
  };
}

/** `openGraph` e `twitter` da página. Sem título e descrição de propósito: o Next repete os da própria página. */
export function compartilhar(tipo: TipoOg, slug: string, path: string, d: DadosOg): Pick<Metadata, 'openGraph' | 'twitter'> {
  const imagem = ogImagemDaPagina(tipo, slug, d);
  return {
    openGraph: { type: 'website', siteName: SITE_NAME, locale: 'pt_BR', url: path, images: [imagem] },
    twitter: { card: 'summary_large_image', images: [{ url: imagem.url, alt: imagem.alt }] },
  };
}
