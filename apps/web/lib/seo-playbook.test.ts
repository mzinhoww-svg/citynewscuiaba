import { describe, expect, it } from 'vitest';
import { idCurtoDoSlug, slugEvento } from './agenda-slug';
import { tituloSeo } from '../app/(portal)/_lib/seo-textos';
import { eventoLd } from '../app/(portal)/_lib/evento-ld';
import { robotsDoFiltro } from '../app/(portal)/_lib/lista-vazia';
import { resumoEvento, tituloEvento } from '../app/(portal)/_lib/events';
import type { EventItem } from '../app/(portal)/_lib/types';

it('título: nome do site só quando cabe em 65 caracteres', () => {
  expect(tituloSeo('Agenda')).toEqual({ absolute: 'Agenda | CityNews' });
  const longo = 'x'.repeat(60);
  expect(tituloSeo(longo)).toEqual({ absolute: longo });
});

describe('agenda: endereço legível', () => {
  const id = '50fb1c3b-1862-4c95-87fc-8f1fee9f5a7f';
  it('nome, ano sem repetir e código curto; ida e volta', () => {
    const s = slugEvento({ id, titulo: "NRF 2027: Retail's Big Show", inicio: '2027-01-10' });
    expect(s).toBe('nrf-retail-s-big-show-2027-50fb1c3b');
    expect(idCurtoDoSlug(s)).toBe('50fb1c3b');
    expect(idCurtoDoSlug(id)).toBeNull();
    expect(slugEvento({ id, titulo: '!!!', inicio: '2027-01-10' })).toBe('evento-2027-50fb1c3b');
    expect(slugEvento({ id: 'ev-1', titulo: 'X', inicio: '2027-01-10' })).toBe('ev-1');
  });
  it('título e frase só com o publicado', () => {
    const ev = { slug: 's', title: 'WTM', startsAt: '2020-04-01', dateOnly: true, city: 'São Paulo', place: 'Expo Center, São Paulo', status: 'validado' } as EventItem;
    expect(tituloEvento(ev)).toBe('WTM 2020 em São Paulo: data e local');
    expect(resumoEvento(ev)).toMatch(/^WTM aconteceu em .*2020, em Expo Center, São Paulo\.$/);
  });
  it('dados estruturados: descrição, imagem absoluta e endereço do que foi publicado; nada inventado', () => {
    const base = { slug: 'wtm-2027', title: 'WTM', startsAt: '2027-04-01', dateOnly: true, status: 'validado' } as EventItem;
    const ld = eventoLd({ ...base, city: 'São Paulo', country: 'Brasil', place: 'Expo Center, São Paulo, SP' });
    expect(ld).toMatchObject({
      description: expect.stringMatching(/^WTM .*São Paulo/),
      image: [expect.stringMatching(/^https?:\/\/[^/]+\/og\/evento\/wtm-2027\?v=/)],
      location: { '@type': 'Place', name: 'Expo Center, São Paulo, SP', address: { '@type': 'PostalAddress', addressLocality: 'São Paulo', addressCountry: 'Brasil' } },
    });
    for (const k of ['organizer', 'offers', 'performer', 'eventAttendanceMode']) expect(ld).not.toHaveProperty(k);
    expect(eventoLd({ ...base, place: 'A bordo' }).location).toEqual({ '@type': 'Place', name: 'A bordo', address: 'A bordo' });
    expect(eventoLd(base)).not.toHaveProperty('location');
    expect(eventoLd({ ...base, onlineDeclared: true, place: 'Online', officialUrl: 'https://e.test' }).location).toEqual({ '@type': 'VirtualLocation', url: 'https://e.test' });
  });
});

it('filtro na URL fica fora do índice; sem filtro herda', () => {
  expect(robotsDoFiltro([undefined, '', []])).toEqual({});
  expect(robotsDoFiltro([undefined, 'x'])).toEqual({ robots: { index: false, follow: true } });
});
