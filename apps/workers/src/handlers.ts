// Registro dos handlers de fila. O destino de cada fila está em `QUEUE_DECISIONS` (queues.ts): `on` exige handler; `off` proíbe handler.
// O guard de subida (queue-guard.ts) recusa o worker se esta promessa for quebrada.
import { eq } from 'drizzle-orm';
import { schema } from '@ln/db';
import type { Db } from '@ln/auth';
import type { Handlers } from './runtime';

/**
 * Fila `entidades`: recebe o evento de matéria publicada ou corrigida (outbox da publicação). O CityNews não tem o módulo que extraía
 * empresas e pessoas; o handler só confirma que a matéria existe, para o evento não ficar parado e o batimento provar que a fila anda.
 */
export async function confirmPublishedArticle(tx: Db, articleId: string): Promise<void> {
  const [a] = await tx.select({ id: schema.articles.id }).from(schema.articles).where(eq(schema.articles.id, articleId)).limit(1);
  if (!a) throw new Error(`matéria ${articleId} não encontrada para a fila entidades`);
}

export function createHandlers(): Handlers {
  return { entidades: async (payload, tx) => confirmPublishedArticle(tx, payload.refId) };
}

/** Compatibilidade: conjunto padrão de handlers. */
export const handlers: Handlers = createHandlers();
