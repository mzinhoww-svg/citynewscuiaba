import { describe, expect, it } from 'vitest';
import type { Session } from '@ln/auth';
import { FLAG_DEFAULTS } from '@ln/contracts';
import { MODULES, checkAccess, findModule, visibleModules } from './modules';
import { readFileSync } from 'node:fs';
import { resolveStudioSession } from './session';
import { e2eBackend as e2eBackendProd } from './e2e-backend.prod';

const sess = (roles: Session['roles'], mfa = true): Session => ({ userId: 'u', email: 'u@mock.invalid', role: roles[0]!, roles, mfa, sessionId: 's' });


describe('módulos do Studio', () => {
  const SLUGS = ['cms', 'publicacoes', 'fontes', 'agenda', 'midia', 'home-menus', 'seo', 'analytics', 'social', 'creative', 'crm', 'inventario', 'campanhas', 'modelops', 'finops', 'auditoria', 'catalogo'];
  it('são os 17 módulos do CityNews, com slugs únicos', () => {
    expect(MODULES.map((m) => m.slug).sort()).toEqual([...SLUGS].sort());
  });
  it('só o admin entra: nenhum módulo é aberto a outro papel', () => {
    for (const m of MODULES) expect(m.roles, m.slug).toEqual(['admin']);
    for (const papel of ['editor_chefe', 'editor', 'revisor', 'comercial', 'leitor'] as Session['roles']) expect(visibleModules(sess([papel]), () => true), papel).toHaveLength(0);
  });
  it('as seções do Loyalty News que não valem aqui não voltam ao painel', () => {
    for (const s of ['programas', 'promocoes', 'newsletter', 'webinars', 'estudos', 'fornecedores', 'pro', 'entidades', 'executivos', 'radar', 'correcoes-titular', 'permissoes', 'organizacao']) expect(findModule(s), s).toBeUndefined();
  });
  it('flags de módulo existem no contrato e estão desligadas', () => {
    for (const m of MODULES) if (m.flag) expect(FLAG_DEFAULTS[m.flag]).toBe(false);
  });
  it('nega por padrão: sem sessão, sem MFA ou sem papel', () => {
    expect(checkAccess(null, ['admin'])).toEqual({ ok: false, reason: 'NO_SESSION' });
    expect(checkAccess(sess(['admin'], false), ['admin'])).toEqual({ ok: false, reason: 'NO_MFA' });
    expect(checkAccess(sess(['leitor']), ['admin'])).toEqual({ ok: false, reason: 'FORBIDDEN' });
    expect(checkAccess(sess(['admin']), ['admin']).ok).toBe(true);
    expect(visibleModules(null)).toHaveLength(0);
  });
  it('a Audiência some do menu sem a flag analytics e volta com ela', () => {
    const sem = visibleModules(sess(['admin'])).map((m) => m.slug);
    expect(sem).toHaveLength(16);
    expect(sem).not.toContain('analytics');
    expect(visibleModules(sess(['admin']), (f) => f === 'analytics')).toHaveLength(17);
  });
});

describe('sessão do Studio', () => {
  it('sem runtime de auth (sem DATABASE_URL) não há sessão: nega por padrão', async () => {
    const r = await resolveStudioSession(new Headers({ cookie: 'better-auth.session_token=qualquer' }));
    expect(r.session).toBeNull();
  });
  it('produção: backend de e2e e banco em memória são nulos', () => {
    expect(e2eBackendProd).toBeNull();
  });
  it('session.ts e guard.ts não contêm sessão simulada nem referência ao código de teste', () => {
    for (const f of ['./session.ts', '../../app/studio/_lib/guard.ts']) {
      const src = readFileSync(new URL(f, import.meta.url), "utf8").split(String.fromCharCode(10)).filter((l) => !l.trim().startsWith("//")).join(" ");
      for (const marcador of ['ln-test-session', 'parseTestSession', 'e2e.mock', 'test-seam', 'createStaffUser']) expect(src.includes(marcador), `${f}: ${marcador}`).toBe(false);
    }
  });
});

