import { describe, expect, it } from 'vitest';
import { agruparPorAssunto, anterioresDoMesmoAssunto, mesmoAssunto, palavrasDoTitulo, MAX_JUNTOS } from './agrupar';
import type { Evidence } from '../types';

const ev = (over: Partial<Evidence> & { title: string; url: string }): Evidence => ({
  id: `ev_${over.url.length}`, sourceId: 'x', canonicalUrl: over.url, text: 'MOCK texto de Cuiabá', sha256: 'h', fetchedAt: '2026-12-11T00:00:00Z',
  publishedAt: '2026-12-11T00:00:00Z', suspicious: false, sourceTier: 'primary', ...over,
} as Evidence);
const item = (id: string, sourceId: string, title: string, over: Partial<Evidence> = {}) =>
  ({ articleId: id, sourceId, evidence: ev({ title, url: `https://${sourceId}.test/${id}`, sourceId, ...over }) });

describe('agrupar itens do mesmo assunto (11/12/2026)', () => {
  it('palavras do título: sem acento, sem palavras vazias, números com 2+ dígitos', () => {
    expect([...palavrasDoTitulo('Energisa amplia rede elétrica para moradores do Pedra 90 em 2027')].sort())
      .toEqual(['2027', '90', 'amplia', 'eletrica', 'energisa', 'moradores', 'pedra', 'rede'].sort());
  });

  it('mesmo assunto em fontes diferentes: junta; assunto diferente: não junta', () => {
    const a = item('a', 'hnt', 'Energisa troca transformadores e amplia rede no Pedra 90');
    const b = item('b', 'rdnews', 'Energisa instala transformadores novos e amplia rede do Pedra 90');
    const c = item('c', 'o-documento', 'Sinop recebe feira de tecnologia agrícola em abril');
    expect(mesmoAssunto(a.evidence, b.evidence)).toBe(true);
    expect(mesmoAssunto(a.evidence, c.evidence)).toBe(false);
    const g = agruparPorAssunto([a, b, c]);
    expect(g.map((x) => [x.lider.articleId, x.juntos.map((j) => j.articleId)])).toEqual([['a', ['b']], ['c', []]]);
  });

  it('não junta itens da mesma fonte, nem fora da janela de 72 h', () => {
    const a = item('a', 'hnt', 'Energisa troca transformadores e amplia rede no Pedra 90');
    const mesmaFonte = item('b', 'hnt', 'Energisa instala transformadores novos e amplia rede do Pedra 90');
    const antiga = item('c', 'rdnews', 'Energisa instala transformadores novos e amplia rede do Pedra 90', { publishedAt: '2026-12-01T00:00:00Z' });
    expect(agruparPorAssunto([a, mesmaFonte, antiga]).every((g) => g.juntos.length === 0)).toBe(true);
  });

  it('blog fora da lista DP-59 não lidera nem entra em grupo (continua só como pista)', () => {
    const a = item('a', 'hnt', 'Energisa troca transformadores e amplia rede no Pedra 90');
    const blog = item('b', 'blog-qualquer', 'Energisa instala transformadores novos e amplia rede do Pedra 90', { sourceTier: 'secondary', url: 'https://blog.example/b' });
    const g = agruparPorAssunto([blog, a]);
    expect(g.map((x) => [x.lider.articleId, x.juntos.length])).toEqual([['b', 0], ['a', 0]]);
  });

  it('o líder é o primeiro na ordem dada e recebe no máximo MAX_JUNTOS', () => {
    const titulo = 'Hospital Regional de Sinop ganha 20 leitos de UTI';
    const itens = ['s1', 's2', 's3', 's4', 's5', 's6'].map((s, i) => item(`i${i}`, s, titulo));
    const g = agruparPorAssunto(itens);
    expect(g[0]!.lider.articleId).toBe('i0');
    expect(g[0]!.juntos).toHaveLength(MAX_JUNTOS);
    expect(g.slice(1).map((x) => [x.lider.articleId, x.juntos.map((j) => j.articleId)])).toEqual([['i4', ['i5']]]);
  });

  it('palavras genéricas do noticiário não bastam: dois títulos genéricos de polícia ou de prefeitura não se juntam', () => {
    const a = item('a', 's1', 'Homem é preso pela Polícia Civil em Cuiabá');
    const b = item('b', 's2', 'Polícia Civil prende suspeito em Cuiabá');
    const c = item('c', 's3', 'Prefeitura de Cuiabá abre vagas e inscrições');
    const d = item('d', 's4', 'Prefeitura de Várzea Grande abre vagas e inscrições');
    expect(mesmoAssunto(a.evidence, b.evidence)).toBe(false);
    expect(mesmoAssunto(c.evidence, d.evidence)).toBe(false);
  });

  it('entre rodadas: junta matéria barrada na checagem nas últimas 72 h, de outra fonte; nunca publicada nem barrada na triagem', () => {
    const agora = Date.parse('2026-12-11T06:00:00Z');
    const lider = item('novo', 'rdnews', 'Energisa instala transformadores novos e amplia rede do Pedra 90');
    const reg = (id: string, src: string, status: string, blockers: string[], updatedAt = '2026-12-11T03:35:00Z') => ({
      articleId: id, status, blockers, updatedAt, evidences: [item(id, src, 'Energisa troca transformadores e amplia rede no Pedra 90').evidence],
    });
    const out = anterioresDoMesmoAssunto(lider, [], [
      reg('barrada', 'hnt', 'bloqueado', ['unsupported_claim']),
      reg('publicada', 'o-documento', 'publicado', []),
      reg('triagem', 'so-noticias', 'bloqueado', ['not_relevant']),
      reg('velha', 'circuito-mt', 'bloqueado', ['unsupported_claim'], '2026-12-07T00:00:00Z'),
      reg('mesmafonte', 'rdnews', 'bloqueado', ['unsupported_claim']),
    ], agora);
    expect(out.map((o) => o.articleId)).toEqual(['barrada']);
  });
});
