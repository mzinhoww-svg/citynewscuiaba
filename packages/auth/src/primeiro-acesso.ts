// Primeiro acesso pelo navegador (CN-02): cria o PRIMEIRO administrador sem terminal. Mesmas regras da cerimônia da CLI (prod-admin.ts), com outra porta:
//  - só abre com LN_PRIMEIRO_ACESSO no ambiente (código que o proprietário escolhe no painel da hospedagem) e enquanto NÃO existe administrador com 2º fator ativo;
//  - quem acerta o código escolhe e-mail e senha; o 2º fator é ativado em seguida pelas rotas normais de /api/auth. Sem ele o administrador não entra em lugar nenhum;
//  - administrador que ficou pela metade (sem 2º fator) é apagado quando o proprietário recomeça com o código certo;
//  - código comparado em tempo constante e tentativas limitadas por IP e no total. Auditoria: id e DOMÍNIO do e-mail, nunca o endereço, a senha nem o código.
import { createHash, timingSafeEqual } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { schema } from '@ln/db';
import { acquireAttempt, auditIp, releaseAttempt } from './attempts';
import { audit } from './audit';
import { PROD_ADMIN_MIN_PASSWORD, removeEverything, validateProdEmail } from './prod-admin';
import { createStaffUser, type Auth } from './server';
import type { Db } from './types';

export const PRIMEIRO_ACESSO_ENV = 'LN_PRIMEIRO_ACESSO';
export const PRIMEIRO_ACESSO_CODIGO_MIN = 16;
/** Teto somado de todos os IPs na janela de 15 min: trocar de IP não dá mais chances. */
const MAX_TOTAL = 30;

type Env = Record<string, string | undefined>;
const codigoDoAmbiente = (env: Env): string | null => {
  const c = env[PRIMEIRO_ACESSO_ENV]?.trim() ?? '';
  return c.length >= PRIMEIRO_ACESSO_CODIGO_MIN ? c : null;
};
const igual = (a: string, b: string): boolean => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

async function existeAdminCompleto(db: Db): Promise<boolean> {
  return (await db.select({ id: schema.user.id }).from(schema.user).where(and(eq(schema.user.role, 'admin'), eq(schema.user.twoFactorEnabled, true))).limit(1)).length > 0;
}

/** A tela existe? Sem código no ambiente nem consulta o banco. */
export async function primeiroAcessoAberto(db: Db, env: Env = process.env): Promise<boolean> {
  return codigoDoAmbiente(env) !== null && !(await existeAdminCompleto(db));
}

export interface PrimeiroAdminInput { codigo: string; nome: string; email: string; senha: string }
export type PrimeiroAdminResult =
  | { ok: true; userId: string }
  | { ok: false; code: 'FECHADO' | 'CODIGO_INCORRETO' | 'DADOS_INVALIDOS'; message: string }
  | { ok: false; code: 'MUITAS_TENTATIVAS'; message: string; until: Date };

export async function criarPrimeiroAdmin(deps: { db: Db; auth: Auth }, input: PrimeiroAdminInput, o: { ip: string | null; env?: Env; now?: Date }): Promise<PrimeiroAdminResult> {
  const { db, auth } = deps;
  const env = o.env ?? process.env;
  const now = o.now ?? new Date();
  const codigo = codigoDoAmbiente(env);
  if (!codigo || (await existeAdminCompleto(db))) return { ok: false, code: 'FECHADO', message: 'O primeiro acesso não está disponível.' };

  // sem IP confiável vale só o teto somado: um contador único de 5 deixaria qualquer visitante trancar o proprietário do lado de fora
  const limites: Array<[string, number | undefined]> = [...(o.ip ? [[`primeiro-acesso:${o.ip}`, undefined] as [string, undefined]] : []), ['primeiro-acesso:total', MAX_TOTAL]];
  for (const [sujeito, max] of limites) {
    const a = await acquireAttempt(db, 'form', sujeito, now, max);
    if (!a.allowed) return { ok: false, code: 'MUITAS_TENTATIVAS', message: 'Muitas tentativas. Aguarde alguns minutos.', until: a.until };
  }
  const ip = auditIp(o.ip, env);
  if (!igual(input.codigo.trim(), codigo)) {
    await audit(db, { actorId: null, actorRole: null, action: 'primeiro_acesso.codigo_incorreto', resource: 'usuarios', ip, at: now });
    return { ok: false, code: 'CODIGO_INCORRETO', message: 'Código de primeiro acesso incorreto.' };
  }
  // código certo: erro de preenchimento não gasta tentativa
  for (const [sujeito] of limites) await releaseAttempt(db, 'form', sujeito);

  const nome = input.nome.trim();
  let email: string;
  try { email = validateProdEmail(input.email); } catch (e) { return { ok: false, code: 'DADOS_INVALIDOS', message: `Confira o e-mail: ${(e as Error).message}.` }; }
  if (nome.length < 1 || nome.length > 80) return { ok: false, code: 'DADOS_INVALIDOS', message: 'Informe o nome, com até 80 caracteres.' };
  if (input.senha.length < PROD_ADMIN_MIN_PASSWORD || input.senha.length > 128) return { ok: false, code: 'DADOS_INVALIDOS', message: `A senha precisa ter de ${PROD_ADMIN_MIN_PASSWORD} a 128 caracteres.` };

  const pelaMetade = await db.select({ id: schema.user.id, email: schema.user.email }).from(schema.user).where(and(eq(schema.user.role, 'admin'), eq(schema.user.twoFactorEnabled, false)));
  for (const u of pelaMetade) await removeEverything(db, u.id, u.email, env);
  let userId: string;
  try { userId = (await createStaffUser(auth, { email, name: nome, password: input.senha, role: 'admin' })).id; } catch (e) {
    if ((e as Error).message === 'e-mail já cadastrado') return { ok: false, code: 'DADOS_INVALIDOS', message: 'Este e-mail já está cadastrado.' };
    throw e;
  }
  await audit(db, { actorId: null, actorRole: null, action: 'primeiro_acesso.admin_criado', resource: 'usuarios', resourceId: userId, ip, detalhe: { emailDominio: email.split('@')[1] ?? '', recomecos: pelaMetade.length }, at: now });
  return { ok: true, userId };
}
