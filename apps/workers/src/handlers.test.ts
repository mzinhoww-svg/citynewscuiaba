// Fila `entidades` de ponta a ponta: a publicação enfileira no outbox, o reconciliador vira job e o handler confirma que a matéria existe.
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { schema } from '@ln/db';
import { createTestDb } from '@ln/db/testing';
import type { Db } from '@ln/auth';
import { createHandlers } from './handlers';
import { enqueueOutbox, PgEffectStore, PgOutboxStore } from './pg-stores';
import { processJob, reconcileOutbox, type QueueSink } from './reconciler';
import type { JobPayload, QueueName } from './queues';

const H = createHandlers();

let t: Awaited<ReturnType<typeof createTestDb>>;
let db: Db;
beforeAll(async () => {
  t = await createTestDb();
  db = t.db as unknown as Db;
  await db.insert(schema.editorias).values({ slug: 'cuiaba', nome: 'Cuiabá e Região' }).onConflictDoNothing();
  await db.insert(schema.articles).values({
    id: 'art-pub', slug: 'art-pub', titulo: 'Título', resumo: 'Resumo da matéria de teste.', editoria: 'cuiaba', status: 'publicado', corpo: 'Corpo.',
    classeDeDado: 'public', publicadoEm: new Date('2026-11-20T12:00:00Z'),
  });
});
afterAll(async () => { await t.close(); });

async function jobDaFila(id: string, chave: string): Promise<{ payload: JobPayload; outboxId: string }> {
  await enqueueOutbox(db, { queue: 'entidades', refId: id, idempotencyKey: chave });
  const [row] = await db.select().from(schema.outbox).where(eq(schema.outbox.idempotencyKey, chave));
  return { payload: { refId: id, idempotencyKey: row!.id }, outboxId: row!.id };
}

class Sink implements QueueSink {
  jobs: Array<{ queue: QueueName; payload: JobPayload }> = [];
  async add(queue: QueueName, _jobId: string, payload: JobPayload) { this.jobs.push({ queue, payload }); }
}

describe('fila entidades', () => {
  it('enfileira, reconcilia e executa uma vez; reentrega do mesmo job é duplicata', async () => {
    const { payload } = await jobDaFila('art-pub', 'article.published:art-pub:abc');
    const sink = new Sink();
    expect(await reconcileOutbox(new PgOutboxStore(db), sink, { now: new Date('2026-11-20T12:10:00Z') })).toMatchObject({ enqueued: 1, failed: 0 });
    expect(sink.jobs[0]!.queue).toBe('entidades');
    const effects = new PgEffectStore(db);
    expect(await processJob(effects, 'entidades', sink.jobs[0]!.payload, H.entidades!)).toBe('executed');
    expect(await processJob(effects, 'entidades', payload, H.entidades!)).toBe('duplicate');
  });

  it('matéria inexistente falha e desfaz o ledger (o job fica pendente, não "done" em silêncio)', async () => {
    const { payload, outboxId } = await jobDaFila('nao-existe', 'missing-1');
    await expect(processJob(new PgEffectStore(db), 'entidades', payload, H.entidades!)).rejects.toThrow(/não encontrada/);
    const [depois] = await db.select().from(schema.outbox).where(eq(schema.outbox.id, outboxId));
    expect(depois?.status).not.toBe('done');
  });
});
