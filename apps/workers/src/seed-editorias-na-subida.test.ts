import { EDITORIAS } from '@ln/contracts';
import { createTestDb } from '@ln/db/testing';
import { schema } from '@ln/db';
import { eq } from 'drizzle-orm';
import { expect, it } from 'vitest';
import { seedEditoriasNaSubida } from './seed-editorias-producao';

it('cria só as que faltam, uma vez, e só com as migrações automáticas ligadas', async () => {
  const t = await createTestDb();
  const db = t.db as never;
  await t.db.delete(schema.editorias);
  const lines: string[] = [];
  expect(await seedEditoriasNaSubida(db, {}, (l) => lines.push(l))).toBeNull();
  const on = { LN_DB_MIGRATE_ON_BOOT: 'on' };
  expect(await seedEditoriasNaSubida(db, on, (l) => lines.push(l))).toEqual({ criadas: 12, existiam: 0 });
  await t.db.update(schema.editorias).set({ nome: 'Nome do dono' }).where(eq(schema.editorias.slug, 'agro'));
  await t.db.delete(schema.editorias).where(eq(schema.editorias.slug, 'policia'));
  expect(await seedEditoriasNaSubida(db, on, (l) => lines.push(l))).toEqual({ criadas: 1, existiam: 11 });
  expect(await seedEditoriasNaSubida(db, on, (l) => lines.push(l))).toEqual({ criadas: 0, existiam: EDITORIAS.length });
  expect(lines).toHaveLength(2);
  expect((await t.db.select().from(schema.editorias).where(eq(schema.editorias.slug, 'agro')))[0]!.nome).toBe('Nome do dono');
  await t.close();
});
