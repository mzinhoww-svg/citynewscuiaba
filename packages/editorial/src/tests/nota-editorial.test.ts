import { describe, expect, it } from 'vitest';
import { notaEditorial, NOTA_VERSAO } from '../rules/nota-editorial';

const now = new Date('2026-12-17T12:00:00Z');
const longo = (s: string) => `${s} ${'Segundo o instituto, o resultado vale para os produtores rurais de Mato Grosso e muda o preço do frete na safra. '.repeat(5)}`;

describe('nota editorial 0-100 (régua 1.0)', () => {
  it('pauta de Mato Grosso com número e impacto fica na faixa alta, editoria agro, e volta à Fábrica quando recente e completa', () => {
    const n = notaEditorial({ title: 'Mato Grosso aprova R$ 2 bilhões para estradas da soja e Aprosoja prevê frete 15% menor', text: longo('O governo de Mato Grosso anunciou nesta terça.'),
      url: 'https://www.hnt.com.br/x', sourceId: 'hnt', publishedAt: '2026-12-16T10:00:00Z' },
    { id: 'hnt', host: 'www.hnt.com.br', editorias: ['cuiaba', 'politica'], prioridade: 2.5 }, now);
    expect(n.versao).toBe(NOTA_VERSAO);
    expect(n.nota).toBeGreaterThanOrEqual(80);
    expect(n.faixa).toBe('alta');
    expect(n.editoria).toBe('agro');
    expect(n.empresas).toContain('Aprosoja');
    expect(n.pais).toBe('BR');
    expect(n.proposta).toBe('reentrada');
    expect(n.justificativa).toMatch(/\d+\/30/);
  });

  it('assunto do campo sem citar o estado e de fonte comum NÃO zera: só perde os pontos de cada critério', () => {
    const n = notaEditorial({ title: 'Conab prevê safra recorde de soja no Brasil em 2027', text: 'A Conab divulgou a previsão da safra de soja e milho do Brasil. '.repeat(10),
      url: 'https://news.example/a', sourceId: 'x', publishedAt: '2026-12-16T00:00:00Z' }, undefined, now);
    expect(n.nota).toBeGreaterThan(39);
    expect(n.criterios.local.pontos).toBeGreaterThan(0);
    expect(n.criterios.local.pontos).toBeLessThan(n.criterios.local.max);
    expect(n.criterios.brasil.pontos).toBeGreaterThan(0);
  });

  it('item antigo ou só com trecho (via provedor) nunca vai direto para a reentrada', () => {
    const base = { title: 'Prefeitura de Cuiabá libera R$ 30 milhões para obra no hospital', url: 'https://www.varzeagrande.mt.gov.br/a', sourceId: 'prefeitura-varzea-grande' };
    const fonte = { id: 'prefeitura-varzea-grande', host: 'www.varzeagrande.mt.gov.br', editorias: ['politica' as const], prioridade: 1 };
    const antiga = notaEditorial({ ...base, text: longo('A prefeitura anunciou.'), publishedAt: '2026-11-01T00:00:00Z' }, fonte, now);
    expect(antiga.antiga).toBe(true);
    expect(antiga.proposta).not.toBe('reentrada');
    const trecho = notaEditorial({ ...base, text: 'trecho curto', publishedAt: '2026-12-17T00:00:00Z', acesso: 'via-provedor' }, fonte, now);
    expect(trecho.provisoria).toBe(true);
    expect(trecho.proposta).not.toBe('reentrada');
  });

  it('pauta fora do portal cai no descarte, com justificativa', () => {
    const n = notaEditorial({ title: 'Câmara aprova sessão solene em homenagem ao dia do agricultor', text: 'Sessão solene foi realizada.',
      url: 'https://www.camara.leg.br/a', sourceId: 'camara', publishedAt: '2026-12-01T00:00:00Z' }, { id: 'camara', host: 'www.camara.leg.br', prioridade: 4 }, now);
    expect(n.faixa).toBe('descarte');
    expect(n.proposta).toBe('descartar');
    expect(n.justificativa.length).toBeGreaterThan(20);
  });

  it('duplicata zera a novidade', () => {
    const n = notaEditorial({ title: 'Cuiabá amplia rede de saúde', text: longo('x'), url: 'https://a.com.br', sourceId: 'a', publishedAt: '2026-12-17T00:00:00Z', findings: ['duplicate'] }, undefined, now);
    expect(n.criterios.novidade.pontos).toBe(0);
    expect(n.proposta).not.toBe('reentrada');
  });
});
