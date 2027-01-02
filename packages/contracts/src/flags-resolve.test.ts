import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DECISION_ID, FLAG_DEFAULTS, FLAG_RELEASES, PRODUCTION_FLAGS_ON, PRODUCTION_HOSTS, flagEnvFrom, productionFlagsByCommit, resolveFlags } from './flags';

const LIGADAS = ['portalFormularios', 'publicacaoPortal', 'editorialCollector', 'editorialPipeline', 'modelosHabilitados', 'publicacaoAutonoma', 'adServerVendas', 'agendaColetor', 'analytics'] as const;

describe('resolveFlags', () => {
  it('sem nada configurado: tudo desligado', () => {
    const r = resolveFlags({});
    expect(r.state).toEqual(FLAG_DEFAULTS);
    expect(r.on).toEqual([]);
    expect(Object.values(FLAG_DEFAULTS).every((v) => v === false)).toBe(true);
  });

  it('staging liga por variável, com a decisão no log', () => {
    const r = resolveFlags({ APP_ENV: ' Staging ', LN_FLAGS_ON: ' adServerVendas , ,' });
    expect(r.ambiente).toBe('staging');
    expect(r.on).toEqual(['adServerVendas']);
    expect(r.logLine).toBe('flags ligadas: adServerVendas (CN-01, staging)');
    expect(Object.entries(r.state).filter(([, v]) => v).length).toBe(1);
  });

  it('produção recusa flag sem decisão de produção (redes sociais seguem desligadas)', () => {
    for (const APP_ENV of ['production', 'PRODUCAO', ' producao ']) for (const nome of ['linkedin', 'instagram']) {
      expect(() => resolveFlags({ APP_ENV, LN_FLAGS_ON: nome })).toThrow(new Error(`Subida recusada: flag ${nome} sem decisão para production (ADR-022)`));
    }
  });

  it('flag conhecida sem entrada no registro: recusada também no staging', () => {
    expect(() => resolveFlags({ APP_ENV: 'staging', LN_FLAGS_ON: 'newsletter' })).toThrow('Subida recusada: flag newsletter sem decisão para staging (ADR-022)');
  });

  it('nome desconhecido ou com caixa trocada: recusado', () => {
    for (const APP_ENV of ['staging', 'production']) {
      expect(() => resolveFlags({ APP_ENV, LN_FLAGS_ON: 'flagInexistente' })).toThrow(new Error('Subida recusada: flag desconhecida flagInexistente em LN_FLAGS_ON (ADR-022)'));
    }
    expect(() => resolveFlags({ APP_ENV: 'staging', LN_FLAGS_ON: 'AdServerVendas' })).toThrow(/flag desconhecida AdServerVendas/);
  });

  it('nunca ecoa o valor bruto: nome fora do formato vira "nome inválido"', () => {
    let msg = '';
    try { resolveFlags({ APP_ENV: 'staging', LN_FLAGS_ON: 'adServerVendas,sk-abc123/<script>' }); } catch (e) { msg = (e as Error).message; }
    expect(msg).toBe('Subida recusada: flag desconhecida nome inválido em LN_FLAGS_ON (ADR-022)');
  });

  it('entrada acima de 512 caracteres: recusada sem ecoar', () => {
    expect(() => resolveFlags({ APP_ENV: 'staging', LN_FLAGS_ON: 'adServerVendas,'.repeat(40) })).toThrow(/acima de 512 caracteres/);
  });

  it('ambiente desconhecido não liga nada e avisa se LN_FLAGS_ON vier preenchida', () => {
    for (const APP_ENV of [undefined, 'development', 'ci', 'homologacao', 'local']) {
      const r = resolveFlags({ APP_ENV, LN_FLAGS_ON: 'adServerVendas' });
      expect(r.on).toEqual([]);
      expect(r.state.adServerVendas).toBe(false);
      expect(r.warnings.length).toBe(1);
    }
    expect(resolveFlags({ APP_ENV: 'ci' }).warnings).toEqual([]);
  });

  it('flagEnvFrom normaliza como o indexing', () => {
    expect(flagEnvFrom(' STAGING')).toBe('staging');
    expect(flagEnvFrom('production')).toBe('production');
    expect(flagEnvFrom('producao')).toBe('production');
    expect(flagEnvFrom('prod')).toBeNull();
  });

  it('staging recusa PORTAL_INDEXAVEL definida', () => {
    expect(() => resolveFlags({ APP_ENV: 'staging', PORTAL_INDEXAVEL: '' })).toThrow(/PORTAL_INDEXAVEL/);
    expect(() => resolveFlags({ APP_ENV: 'production', PORTAL_INDEXAVEL: '1' })).not.toThrow();
  });

  it('produção liga EXATAMENTE as flags por commit, sem variável', () => {
    for (const APP_ENV of ['production', 'PRODUCAO', ' producao ']) {
      const r = resolveFlags({ APP_ENV });
      expect(r.ambiente).toBe('production');
      expect(r.on).toEqual([...LIGADAS]);
      expect(r.state).toEqual({ ...FLAG_DEFAULTS, ...Object.fromEntries(LIGADAS.map((n) => [n, true])) });
      expect(r.logLine).toBe(`flags ligadas: ${LIGADAS.map((n) => `${n} (CN-01, production, por commit)`).join(', ')}`);
      expect(r.warnings).toEqual([]);
    }
    expect([...PRODUCTION_FLAGS_ON]).toEqual([...LIGADAS]);
  });

  it('newsletter, redes sociais e o aviso de IA ficam desligados em produção', () => {
    const { state } = resolveFlags({ APP_ENV: 'production' });
    for (const nome of ['newsletter', 'linkedin', 'linkedinPublicacao', 'instagram', 'rotulagemIa', 'retargeting'] as const) expect(state[nome], nome).toBe(false);
  });

  it('LN_FLAGS_ON continua proibida em produção, mesmo para flag com decisão', () => {
    for (const nome of LIGADAS) expect(() => resolveFlags({ APP_ENV: 'production', LN_FLAGS_ON: nome })).toThrow(
      new Error(`Subida recusada: flag ${nome} por LN_FLAGS_ON em production; em produção a flag liga só por commit (PRODUCTION_FLAGS_ON) (ADR-022)`),
    );
  });

  it('a ligação por commit vale SÓ em production', () => {
    for (const APP_ENV of [undefined, 'staging', 'development', 'ci', 'local', 'prod']) expect(resolveFlags({ APP_ENV }).on).toEqual([]);
  });

  it('productionFlagsByCommit falha fechada (sem decisão, desconhecida ou fora do formato)', () => {
    expect(productionFlagsByCommit(['portalFormularios', 'portalFormularios'])).toEqual([{ nome: 'portalFormularios', decisao: 'CN-01' }]);
    expect(productionFlagsByCommit(PRODUCTION_FLAGS_ON)).toEqual(LIGADAS.map((nome) => ({ nome, decisao: 'CN-01' })));
    expect(productionFlagsByCommit([])).toEqual([]);
    expect(() => productionFlagsByCommit(['linkedin'])).toThrow(new Error('Subida recusada: flag linkedin em PRODUCTION_FLAGS_ON sem decisão para production (ADR-022)'));
    expect(() => productionFlagsByCommit(['newsletter'])).toThrow(/newsletter em PRODUCTION_FLAGS_ON sem decisão/);
    expect(() => productionFlagsByCommit(['flagInexistente'])).toThrow(/PRODUCTION_FLAGS_ON com flag desconhecida flagInexistente/);
    expect(() => productionFlagsByCommit(['sk-abc/<x>'])).toThrow(new Error('Subida recusada: PRODUCTION_FLAGS_ON com flag desconhecida nome inválido (ADR-022)'));
  });

  it('todo id do registro tem o formato CN-NN e existe em docs/decisoes.md', () => {
    const doc = readFileSync(new URL('../../../docs/decisoes.md', import.meta.url), 'utf8');
    for (const rel of Object.values(FLAG_RELEASES)) for (const id of [rel.staging, rel.production] as Array<string | null>) {
      if (id === null) continue;
      expect(id).toMatch(DECISION_ID);
      expect(doc).toContain(`## ${id}`);
    }
    expect(DECISION_ID.test('CN-?? (piloto)')).toBe(false);
  });

  it('o staging recusa NEXT_PUBLIC_SITE_URL de host de produção, em qualquer caixa; o host do staging passa', () => {
    expect([...PRODUCTION_HOSTS]).toEqual(['citynews.sp1.vertraweb.app']);
    for (const url of ['https://citynews.sp1.vertraweb.app', 'https://citynews.sp1.vertraweb.app/', 'https://CityNews.sp1.vertraweb.app/qualquer']) {
      expect(() => resolveFlags({ APP_ENV: 'staging', NEXT_PUBLIC_SITE_URL: url })).toThrow(/NEXT_PUBLIC_SITE_URL de produção/);
    }
    expect(() => resolveFlags({ APP_ENV: 'staging', NEXT_PUBLIC_SITE_URL: 'https://citynews-stg.vertraweb.app' })).not.toThrow();
    expect(() => resolveFlags({ APP_ENV: 'production', NEXT_PUBLIC_SITE_URL: 'https://citynews.sp1.vertraweb.app' })).not.toThrow();
  });
});
