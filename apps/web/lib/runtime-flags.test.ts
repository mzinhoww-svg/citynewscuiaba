import { afterEach, describe, expect, it } from 'vitest';
import { initRuntimeFlags, resetRuntimeFlagsForTest, runtimeFlagNames, runtimeFlags } from './runtime-flags';

afterEach(() => resetRuntimeFlagsForTest());

describe('runtime-flags (memo da subida)', () => {
  it('deps e health leem o mesmo resultado memoizado', () => {
    initRuntimeFlags({ APP_ENV: 'staging', LN_FLAGS_ON: 'adServerVendas' });
    expect(runtimeFlags().adServerVendas).toBe(true);
    expect(runtimeFlagNames()).toEqual(['adServerVendas']);
  });
  it('produção limpa: só as flags da CN-01, por commit; redes sociais, newsletter e leitor por provedor desligados', () => {
    initRuntimeFlags({ APP_ENV: 'production' });
    expect(runtimeFlagNames()).toEqual(['portalFormularios', 'publicacaoPortal', 'editorialCollector', 'editorialPipeline', 'modelosHabilitados', 'publicacaoAutonoma', 'adServerVendas', 'agendaColetor', 'analytics']);
    for (const f of ['linkedin', 'instagram', 'newsletter'] as const) expect(runtimeFlags()[f], f).toBe(false);
  });
  it('configuração inválida lança na inicialização', () => {
    expect(() => initRuntimeFlags({ APP_ENV: 'production', LN_FLAGS_ON: 'linkedin' })).toThrow(/linkedin sem decisão para production/);
    // flag com decisão de produção (CN-01) também lança: em produção a variável não liga nada, só o commit
    expect(() => initRuntimeFlags({ APP_ENV: 'production', LN_FLAGS_ON: 'adServerVendas' })).toThrow(/por LN_FLAGS_ON em production; em produção a flag liga só por commit/);
  });
  it('cópia: mutar o retorno não altera o memo', () => {
    initRuntimeFlags({ APP_ENV: 'staging', LN_FLAGS_ON: 'adServerVendas' });
    runtimeFlags().adServerVendas = false;
    expect(runtimeFlags().adServerVendas).toBe(true);
  });
});
