import { describe, expect, it } from 'vitest';
import { createTestDb } from '@ln/db/testing';
import { schema } from '@ln/db';
import type { Db } from '@ln/auth';
import { AGENDA_SERVICE_ACTOR, sementeCuradoria } from '@ln/editorial';
import { PgAgendaStore, startAgendaCollector } from './agenda-collector';

describe('agenda de eventos no banco (CN-01)', () => {
  it('sem a flag não sobe', () => {
    expect(startAgendaCollector({ db: {} as Db, flags: () => false })).toBeNull();
  });

  it('grava a semente aprovada pelo serviço, com fonte e chave de coleta; segunda rodada não duplica; respeita moderação humana', async () => {
    const t = await createTestDb();
    const db = t.db as unknown as Db;
    const c = startAgendaCollector({ db, flags: (f) => f === 'agendaColetor', firstDelayMs: 3_600_000, now: () => new Date('2027-01-01T19:00:00Z') })!;
    const r = await c.tick();
    c.stop();
    const total = sementeCuradoria().length;
    expect(r?.semeados).toBe(total);
    const rows = await t.db.select().from(schema.agendaEvents);
    expect(rows).toHaveLength(total);
    for (const row of rows) {
      expect(row.moderacao).toBe('aprovado');
      expect(row.moderadoPor).toBe(AGENDA_SERVICE_ACTOR);
      expect(row.origem).toBe('interno');
      expect(row.chaveDedupe?.startsWith('coleta:')).toBe(true);
      expect(row.fonteUrl.startsWith('https://')).toBe(true);
    }
    const store = new PgAgendaStore(db);
    const chave = sementeCuradoria()[0]!.chave;
    const urlAntes = (await store.porChaves([chave]))[0]!.url;
    // gente modera: o coletor não sobrescreve
    const [evento] = await store.porChaves([chave]);
    await t.db.update(schema.agendaEvents).set({ moderadoPor: 'chefe' }).where((await import('drizzle-orm')).eq(schema.agendaEvents.id, evento!.id));
    await store.atualizar(evento!.id, { url: 'https://x.com.br/' });
    expect((await store.porChaves([chave]))[0]!.url).toBe(urlAntes);
    const c2 = startAgendaCollector({ db, flags: () => true, firstDelayMs: 3_600_000, now: () => new Date('2027-01-02T19:00:00Z') })!;
    expect((await c2.tick())?.semeados).toBe(0);
    c2.stop();
    await t.client.close();
  });
});
