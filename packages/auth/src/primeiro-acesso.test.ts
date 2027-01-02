import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { base32 } from '@better-auth/utils/base32';
import { createOTP } from '@better-auth/utils/otp';
import { schema } from '@ln/db';
import { createTestDb } from '@ln/db/testing';
import { createAuth, createAuthHandler, criarPrimeiroAdmin, primeiroAcessoAberto } from './index';

const ORIGIN = 'https://studio.citynews.invalid';
const ENV = { LN_PRIMEIRO_ACESSO: 'codigo-longo-do-dono-2027', BETTER_AUTH_SECRET: 'x'.repeat(40) };
const DADOS = { codigo: ENV.LN_PRIMEIRO_ACESSO, nome: 'Pessoa Dona', email: 'Dona@Exemplo-Real.com', senha: 'frase-longa-do-proprietario-123' };
const O = { ip: '203.0.113.7', env: ENV };
let t: Awaited<ReturnType<typeof createTestDb>>;
let deps: { db: never; auth: ReturnType<typeof createAuth> };
let handle: (r: Request) => Promise<Response>;
beforeEach(async () => {
  t = await createTestDb();
  const auth = createAuth({ db: t.db as never, secret: 'x'.repeat(40), baseURL: ORIGIN });
  deps = { db: t.db as never, auth };
  handle = createAuthHandler({ auth, db: t.db as never });
});
afterEach(async () => t.close());

const post = (path: string, body: unknown, cookie = '') => handle(new Request(`${ORIGIN}/api/auth${path}`, { method: 'POST', headers: { 'content-type': 'application/json', origin: ORIGIN, 'x-forwarded-for': '203.0.113.7', cookie }, body: JSON.stringify(body) }));
const cookies = (r: Response) => r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');

describe('primeiro acesso', () => {
  it('fechado sem código no ambiente ou com código curto', async () => {
    for (const env of [{}, { LN_PRIMEIRO_ACESSO: 'curto' }]) {
      expect(await primeiroAcessoAberto(deps.db, env)).toBe(false);
      expect(await criarPrimeiroAdmin(deps, { ...DADOS, codigo: env.LN_PRIMEIRO_ACESSO ?? '' }, { ...O, env: { ...env, BETTER_AUTH_SECRET: ENV.BETTER_AUTH_SECRET } })).toMatchObject({ ok: false, code: 'FECHADO' });
    }
  });
  it('cria, ativa o 2º fator pelas rotas normais e fecha para sempre', async () => {
    expect(await primeiroAcessoAberto(deps.db, ENV)).toBe(true);
    expect(await criarPrimeiroAdmin(deps, DADOS, O)).toMatchObject({ ok: true });
    expect(await primeiroAcessoAberto(deps.db, ENV)).toBe(true); // ainda sem 2º fator
    const c = cookies(await post('/sign-in/email', { email: 'dona@exemplo-real.com', password: DADOS.senha }));
    const en = (await (await post('/two-factor/enable', { password: DADOS.senha }, c)).json()) as { totpURI: string; backupCodes: string[] };
    expect(en.backupCodes.length).toBeGreaterThan(0);
    const key = new TextDecoder().decode(base32.decode(new URL(en.totpURI).searchParams.get('secret')!));
    expect((await post('/two-factor/verify-totp', { code: await createOTP(key).totp() }, c)).status).toBe(200);
    expect(await primeiroAcessoAberto(deps.db, ENV)).toBe(false);
    expect(await criarPrimeiroAdmin(deps, { ...DADOS, email: 'outra@exemplo-real.com' }, O)).toMatchObject({ ok: false, code: 'FECHADO' });
  });
  it('recomeçar apaga o administrador que ficou pela metade', async () => {
    await criarPrimeiroAdmin(deps, { ...DADOS, email: 'errado@exemplo-real.com' }, O);
    expect(await criarPrimeiroAdmin(deps, DADOS, O)).toMatchObject({ ok: true });
    expect((await t.db.select({ email: schema.user.email }).from(schema.user)).map((u) => u.email)).toEqual(['dona@exemplo-real.com']);
  });
  it('código errado não cria nada e bloqueia depois de 5; a auditoria não leva e-mail, senha nem código', async () => {
    for (let i = 0; i < 5; i++) expect(await criarPrimeiroAdmin(deps, { ...DADOS, codigo: 'chute-qualquer-aqui' }, O)).toMatchObject({ code: 'CODIGO_INCORRETO' });
    expect(await criarPrimeiroAdmin(deps, DADOS, O)).toMatchObject({ code: 'MUITAS_TENTATIVAS' });
    expect(await t.db.$count(schema.user)).toBe(0);
    expect(await criarPrimeiroAdmin(deps, DADOS, { ...O, ip: '203.0.113.8' })).toMatchObject({ ok: true });
    const trilha = JSON.stringify(await t.db.select().from(schema.auditLog));
    for (const s of ['exemplo-real.com"', 'codigo_incorreto', 'admin_criado']) expect(trilha).toContain(s);
    for (const s of ['dona@', DADOS.senha, DADOS.codigo, 'chute-qualquer', '203.0.113']) expect(trilha.toLowerCase()).not.toContain(s);
  });
  it('sem IP confiável vale só o teto somado de 30', async () => {
    for (let i = 0; i < 30; i++) expect(await criarPrimeiroAdmin(deps, { ...DADOS, codigo: 'x' }, { ...O, ip: null })).toMatchObject({ code: 'CODIGO_INCORRETO' });
    expect(await criarPrimeiroAdmin(deps, DADOS, { ...O, ip: null })).toMatchObject({ code: 'MUITAS_TENTATIVAS' });
  });
  it('dados inválidos com o código certo não gastam tentativa', async () => {
    for (let i = 0; i < 7; i++) expect(await criarPrimeiroAdmin(deps, { ...DADOS, senha: 'curta' }, O)).toMatchObject({ code: 'DADOS_INVALIDOS' });
    expect(await criarPrimeiroAdmin(deps, { ...DADOS, email: 'a@b.test' }, O)).toMatchObject({ code: 'DADOS_INVALIDOS' });
    expect(await t.db.$count(schema.user, eq(schema.user.role, 'admin'))).toBe(0);
  });
});
