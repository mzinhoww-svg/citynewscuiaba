// Rodada da agenda de eventos. Sem modelo, sem rede e sem nada tarifado: grava o que falta da curadoria (semente.ts) e corrige data, local
// e links do que mudou nela. Só mexe em evento que ela mesma gravou e que ninguém moderou depois (moderadoPor = servico:agenda); rejeitado
// fica rejeitado. Evento novo entra por curadoria (commit) ou pelo Studio > Agenda.
import { sementeCuradoria, type EventoColetado } from './semente';

export const AGENDA_SERVICE_ACTOR = 'servico:agenda';

export interface EventoGravado {
  id: string;
  chave: string;
  moderacao: string;
  moderadoPor: string | null;
  inicio: string;
  fim: string;
  local: string;
  url: string | null;
}

export type CamposAgenda = Partial<Pick<EventoColetado, 'inicio' | 'fim' | 'local' | 'url'>>;

export interface AgendaStore {
  /** Eventos já gravados com essas chaves (chaveDedupe "coleta:<chave>"). */
  porChaves(chaves: string[]): Promise<EventoGravado[]>;
  inserir(e: EventoColetado): Promise<void>;
  atualizar(id: string, campos: CamposAgenda): Promise<void>;
}

export interface RodadaAgendaOpcoes {
  store: AgendaStore;
  hoje: string;
  /** Só testes trocam a curadoria. */
  eventos?: EventoColetado[];
}

export interface ResumoAgenda {
  semeados: number;
  atualizados: number;
}

const doColetor = (g: EventoGravado) => g.moderadoPor === AGENDA_SERVICE_ACTOR && g.moderacao !== 'rejeitado';

export async function rodadaAgenda({ store, hoje, eventos = sementeCuradoria() }: RodadaAgendaOpcoes): Promise<ResumoAgenda> {
  const r: ResumoAgenda = { semeados: 0, atualizados: 0 };
  const gravados = new Map((await store.porChaves(eventos.map((e) => e.chave))).map((g) => [g.chave, g]));
  for (const e of eventos) {
    const g = gravados.get(e.chave);
    if (!g) {
      if (e.fim < hoje) continue;
      await store.inserir(e);
      r.semeados++;
      continue;
    }
    if (!doColetor(g)) continue;
    const campos: CamposAgenda = {};
    if (e.inicio !== g.inicio) campos.inicio = e.inicio;
    if (e.fim !== g.fim) campos.fim = e.fim;
    if (e.local !== g.local) campos.local = e.local;
    if (e.url !== g.url) campos.url = e.url;
    if (Object.keys(campos).length) { await store.atualizar(g.id, campos); r.atualizados++; }
  }
  return r;
}

/** Linha de log da rodada (só contagens). */
export const linhaAgenda = (r: ResumoAgenda): string => `agenda semeados=${r.semeados} atualizados=${r.atualizados}`;
