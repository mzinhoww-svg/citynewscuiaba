import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { schema } from '@ln/db';
import { createTestDb } from '@ln/db/testing';
import { createAuth, createAuthHandler, createStaffUser, sessionFromHeaders, PAPEIS_DO_PAINEL, ROLES } from './index';

// CN-01: no CityNews só o admin tem usuário e sessão. Os outros papéis existem na matriz por herança do Loyalty News e não entram.
const ORIGIN = 'http://localhost:3000';
const PASSWORD = 'senha-longa-de-teste-1';
let t: Awaited<ReturnType<typeof createTestDb>>;
let auth: ReturnType<typeof createAuth>;
let handle: (r: Request) => Promise<Response>;

beforeAll(async () => {
  t = await createTestDb();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = t.db as any;
  auth = createAuth({ db, secret: 'x'.repeat(40), baseURL: ORIGIN, papeis: PAPEIS_DO_PAINEL });
  handle = createAuthHandler({ auth, db, trustedProxyHops: 1 });
});
afterAll(async () => { await t.close(); });

const post = (path: string, body: unknown) => handle(new Request(`${ORIGIN}/api/auth${path}`, {
  method: 'POST', headers: { 'content-type': 'application/json', origin: ORIGIN, 'x-forwarded-for': '10.0.0.1' }, body: JSON.stringify(body),
}));
const sessaoDe = async (email: string) => {
  const res = await post('/sign-in/email', { email, password: PASSWORD });
  const cookie = res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  return sessionFromHeaders(auth, new Headers({ cookie }));
};

describe('CN-01: só admin', () => {
  it('a lista de papéis do painel tem só o admin', () => expect(PAPEIS_DO_PAINEL).toEqual(['admin']));

  it('nenhum outro papel vira usuário', async () => {
    for (const role of ROLES.filter((r) => r !== 'admin')) {
      await expect(createStaffUser(auth, { email: `${role}@cn.test`, name: role, password: PASSWORD, role })).rejects.toThrow('papel inválido');
    }
    expect(await t.db.select().from(schema.user)).toHaveLength(0);
  });

  it('o admin entra; se o papel dele mudar no banco, a sessão para de valer', async () => {
    const { id } = await createStaffUser(auth, { email: 'admin@cn.test', name: 'Admin', password: PASSWORD, role: 'admin' });
    expect(await sessaoDe('admin@cn.test')).not.toBeNull();
    for (const role of ['editor_chefe', 'leitor'] as const) {
      await t.db.update(schema.user).set({ role }).where(eq(schema.user.id, id));
      expect(await sessaoDe('admin@cn.test')).toBeNull();
    }
  });

  it('não há cadastro público', async () => {
    expect((await post('/sign-up/email', { email: 'x@y.test', password: PASSWORD, name: 'X' })).status).toBe(404);
  });
});
