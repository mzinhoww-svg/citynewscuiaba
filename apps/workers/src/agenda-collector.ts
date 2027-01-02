// Agenda de eventos : uma rodada por dia, sem modelo e sem nada tarifado. Grava em `agenda_events` direto no banco (o worker já
// tem o banco), com origem 'interno' e aprovado pelo serviço (moderadoPor = servico:agenda), sempre com a fonte em `fonteUrl` (o portal
// não mostra evento sem fonte). A chave do item na fonte vai em `chave_dedupe` com o prefixo "coleta:", para a rodada seguinte não duplicar.
// Liga com a flag `agendaColetor`. Parar: desligar a flag (lida na subida) ou rejeitar o evento no Studio (o coletor não mexe em rejeitado
// nem em evento moderado por gente).
import { randomUUID } from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import type { Db } from '@ln/auth';
import type { FlagName } from '@ln/contracts';
import { schema } from '@ln/db';
import {
  AGENDA_SERVICE_ACTOR, linhaAgenda, rodadaAgenda, type AgendaStore, type CamposAgenda, type EventoColetado, type EventoGravado, type ResumoAgenda,
} from '@ln/editorial';

export const AGENDA_INTERVAL_MS = 24 * 3_600_000;
/** Pouco depois da subida: não usa rede, só o banco. */
export const AGENDA_FIRST_DELAY_MS = 60_000;
const PREFIXO = 'coleta:';

const t = schema.agendaEvents;
const gravado = (r: typeof t.$inferSelect): EventoGravado => ({
  id: r.id, chave: (r.chaveDedupe ?? '').slice(PREFIXO.length), moderacao: r.moderacao, moderadoPor: r.moderadoPor, inicio: r.inicio, fim: r.fim, local: r.local, url: r.url,
});

export class PgAgendaStore implements AgendaStore {
  constructor(private readonly db: Db, private readonly now: () => Date = () => new Date()) {}

  async porChaves(chaves: string[]): Promise<EventoGravado[]> {
    if (!chaves.length) return [];
    const rows = await this.db.select().from(t).where(sql`${t.chaveDedupe} IN (${sql.join(chaves.map((c) => sql`${PREFIXO + c}`), sql`, `)})`);
    return rows.map(gravado);
  }

  async inserir(e: EventoColetado): Promise<void> {
    const now = this.now();
    await this.db.insert(t).values({
      id: randomUUID(), titulo: e.titulo, inicio: e.inicio, fim: e.fim, local: e.local, url: e.url, editorias: e.editorias, patrocinado: false,
      fonteUrl: e.fonteUrl, moderacao: 'aprovado', origem: 'interno', moderadoPor: AGENDA_SERVICE_ACTOR, moderadoEm: now,
      chaveDedupe: PREFIXO + e.chave, criadoEm: now,
    });
  }

  async atualizar(id: string, campos: CamposAgenda): Promise<void> {
    // a condição repete a posse no próprio UPDATE: moderação humana entre a leitura e a gravação vence
    await this.db.update(t).set(campos).where(and(eq(t.id, id), eq(t.moderadoPor, AGENDA_SERVICE_ACTOR), sql`${t.moderacao} <> 'rejeitado'`));
  }
}

export interface AgendaCollectorOptions {
  db: Db;
  flags: (f: FlagName) => boolean;
  intervalMs?: number;
  firstDelayMs?: number;
  now?: () => Date;
  onResult?: (r: ResumoAgenda, linha: string) => void;
  onError?: (e: unknown) => void;
}

export function startAgendaCollector(o: AgendaCollectorOptions): { stop(): void; tick(): Promise<ResumoAgenda | null> } | null {
  if (!o.flags('agendaColetor')) return null;
  const now = o.now ?? (() => new Date());
  const store = new PgAgendaStore(o.db, now);
  let running = false;
  let interval: ReturnType<typeof setInterval> | null = null;
  const tick = async (): Promise<ResumoAgenda | null> => {
    if (running) return null;
    running = true;
    try {
      const r = await rodadaAgenda({ store, hoje: now().toISOString().slice(0, 10) });
      o.onResult?.(r, linhaAgenda(r));
      return r;
    } catch (e) {
      o.onError?.(e);
      return null;
    } finally {
      running = false;
    }
  };
  const first = setTimeout(() => {
    void tick();
    interval = setInterval(() => void tick(), o.intervalMs ?? AGENDA_INTERVAL_MS);
  }, o.firstDelayMs ?? AGENDA_FIRST_DELAY_MS);
  return {
    tick,
    stop() {
      clearTimeout(first);
      if (interval) clearInterval(interval);
    },
  };
}
