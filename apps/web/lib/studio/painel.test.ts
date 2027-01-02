import { describe, expect, it } from 'vitest';
import { diaCuiaba, estadoDaRedacao, lerPainel, montarPublicadas, ultimosDias } from './painel';

describe('painel do dia', () => {
  it('o dia é o de Cuiabá: 03:30Z ainda é a véspera', () => {
    expect(diaCuiaba(new Date('2027-01-02T03:30:00Z'))).toBe('2027-01-01');
    expect(ultimosDias(new Date('2027-01-02T03:30:00Z'), 3)).toEqual(['2026-12-30', '2026-12-31', '2027-01-01']);
  });

  it('conta hoje, ontem e a semana, e mostra com zero a editoria sem matéria', () => {
    const r = montarPublicadas(
      [{ data: '2027-01-01', editoria: 'cuiaba', n: 3 }, { data: '2026-12-31', editoria: 'agro', n: 2 }, { data: '2026-12-01', editoria: 'agro', n: 9 }],
      ['2026-12-30', '2026-12-31', '2027-01-01'], ['agro', 'cuiaba', 'cultura'],
    );
    expect(r).toMatchObject({ hoje: 3, ontem: 2, semana: 5 });
    expect(r.porEditoria).toEqual([{ slug: 'cuiaba', n: 3 }, { slug: 'agro', n: 2 }, { slug: 'cultura', n: 0 }]);
  });

  it('traduz o estado da redação automática e não repete motivo', () => {
    expect(estadoDaRedacao({ estado: 'atrasada', motivos: ['atrasada', 'atrasada'], ultimaRodadaEm: null, ultimaPublicacaoEm: null })).toEqual({
      rotulo: 'Parada', tom: 'danger', motivos: ['Nenhuma rodada boa no prazo esperado. Confira o worker.'],
    });
  });

  it('sem banco nada vira zero falso: todo bloco fica sem leitura', async () => {
    expect(await lerPainel(null, new Date(), ['agro'])).toEqual({
      publicadas: null, ultimas: null, custo: null, visitas7d: null,
      redacao: { estado: 'indisponivel', motivos: [], ultimaRodadaEm: null, ultimaPublicacaoEm: null },
    });
  });
});
