import type { DadosOg, TipoOg } from '@/lib/og-pagina';
import { ogDoEvento } from '../../../(portal)/_lib/og-dados';
import { getSource } from '../../../(portal)/_lib/source';

/** As mesmas leituras de cada página: o que não abre no site não tem imagem. `null` = não existe; leitura fora do ar lança (imagem padrão). */
export const LEITORES: Readonly<Record<TipoOg, (slug: string) => Promise<DadosOg | null>>> = {
  evento: async (slug) => {
    const { event, unavailable } = await getSource().getEvent(slug);
    if (!event && unavailable) throw new Error('agenda fora do ar');
    return event && ogDoEvento(event);
  },
};
