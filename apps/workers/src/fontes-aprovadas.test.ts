import { describe, expect, it } from 'vitest';
import { createTestDb } from '@ln/db/testing';
import type { Db } from '@ln/auth';
import { SEED_SOURCES, SourceRegistry, effectiveSource, eligibility, setSourceEnabled, type Source } from '@ln/editorial';
import { PgEditorialStore } from './editorial-store';
import { APROVACOES, aplicarAprovacoes, type AprovacaoFontes } from './fontes-aprovadas';

const registry = new SourceRegistry(SEED_SOURCES);
const ap = (ids: string[]): AprovacaoFontes[] => [{ ...APROVACOES[0]!, ids }];

describe('fontes aprovadas pelo proprietário (CN-01)', () => {
  it('habilita fonte sem estado no CMS, pelo caminho do Studio, e é idempotente', async () => {
    const t = await createTestDb();
    const store = new PgEditorialStore(t.db as unknown as Db);
    expect(await aplicarAprovacoes(store, ap(['ifmt']), registry)).toEqual([{ sourceId: 'ifmt', outcome: 'enabled' }]);
    const st = await store.getSourceState('ifmt');
    expect(st?.review?.reviewer).toBe('proprietario-pr-citynews');
    expect(eligibility(effectiveSource(registry.get('ifmt')!, st)).ok).toBe(true);
    expect(await aplicarAprovacoes(store, ap(['ifmt']), registry)).toEqual([]); // já tem estado: nada a fazer
    await t.client.close();
  });

  it('não reabilita fonte que alguém desabilitou no Studio', async () => {
    const t = await createTestDb();
    const store = new PgEditorialStore(t.db as unknown as Db);
    await aplicarAprovacoes(store, ap(['ifmt']), registry);
    const ctx = { actor: { userId: 'chefe', roles: ['editor_chefe'], mfa: true }, store, now: () => new Date('2026-12-07T16:00:00Z'), newId: () => crypto.randomUUID(), sources: registry };
    expect((await setSourceEnabled(ctx, { sourceId: 'ifmt', enabled: false })).status).toBe(200);
    expect(await aplicarAprovacoes(store, ap(['ifmt']), registry)).toEqual([]);
    expect((await store.getSourceState('ifmt'))?.enabled).toBe(false);
    await t.client.close();
  });

  it('id fora do cadastro é recusado', async () => {
    const t = await createTestDb();
    const store = new PgEditorialStore(t.db as unknown as Db);
    expect(await aplicarAprovacoes(store, ap(['nao-existe']), registry)).toMatchObject([{ outcome: 'refused' }]);
    await t.client.close();
  });

  it('toda fonte da lista CN-01 está no cadastro e não é a do pesquisador', () => {
    for (const id of APROVACOES.flatMap((a) => a.ids)) {
      expect(registry.get(id), id).toBeTruthy();
      expect(registry.get(id)!.verification?.researchedBy).not.toBe('proprietario-pr-citynews');
    }
  });
});

describe('CN-01: as fontes novas passam pelo caminho do Studio', () => {
  it('cada fonte da lista é habilitada e fica elegível', async () => {
    const t = await createTestDb();
    const store = new PgEditorialStore(t.db as unknown as Db);
    const rows = await aplicarAprovacoes(store, APROVACOES, registry);
    expect(rows.map((r) => `${r.sourceId}:${r.outcome}${r.reason ? `(${r.reason})` : ''}`)).toEqual(APROVACOES.flatMap((a) => a.ids).map((id) => `${id}:enabled`));
    for (const id of APROVACOES.flatMap((a) => a.ids)) expect(eligibility(effectiveSource(registry.get(id)!, await store.getSourceState(id))).ok, id).toBe(true);
    await t.client.close();
  });
});

describe('revisão vencida por mudança de cadastro', () => {
  const reRevisar: AprovacaoFontes = { ...APROVACOES[0]!, ids: ['hnt'], reRevisar: true };
  const antigo = new SourceRegistry(SEED_SOURCES.map((s): Source => (s.id === 'hnt' ? { ...s, listingUrl: 'https://www.hnt.com.br/antiga' } : s)));

  it('só é refeita quando a aprovação pede, e a fonte volta a ficar elegível', async () => {
    const t = await createTestDb();
    const store = new PgEditorialStore(t.db as unknown as Db);
    await aplicarAprovacoes(store, ap(['hnt']), antigo);
    expect(eligibility(effectiveSource(registry.get('hnt')!, await store.getSourceState('hnt'))).ok).toBe(false);
    expect(await aplicarAprovacoes(store, ap(['hnt']), registry)).toEqual([]);
    expect(await aplicarAprovacoes(store, [reRevisar], registry)).toEqual([{ sourceId: 'hnt', outcome: 'enabled' }]);
    expect(eligibility(effectiveSource(registry.get('hnt')!, await store.getSourceState('hnt'))).ok).toBe(true);
    expect(await aplicarAprovacoes(store, [reRevisar], registry)).toEqual([]);
    await t.client.close();
  });

  it('fonte desligada no painel continua desligada', async () => {
    const t = await createTestDb();
    const store = new PgEditorialStore(t.db as unknown as Db);
    await aplicarAprovacoes(store, ap(['hnt']), antigo);
    const ctx = { actor: { userId: 'dono', roles: ['admin'], mfa: true }, store, now: () => new Date('2027-01-02T16:00:00Z'), newId: () => crypto.randomUUID(), sources: antigo };
    expect((await setSourceEnabled(ctx, { sourceId: 'hnt', enabled: false })).status).toBe(200);
    expect(await aplicarAprovacoes(store, [reRevisar], registry)).toEqual([]);
    expect((await store.getSourceState('hnt'))?.enabled).toBe(false);
    await t.client.close();
  });
});
