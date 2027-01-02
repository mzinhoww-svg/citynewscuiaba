// CN-01: o CityNews só publica o que é de Cuiabá e região, de Mato Grosso ou fato nacional com ligação clara com o estado.
import { describe, expect, it } from 'vitest';
import { isMatoGrossoTopic, isPortalTopic, isRegiaoTopic, termosMT } from '../rules/mt-topic';
import { isOffTopic } from '../rules/blog-anchor';
import type { Evidence } from '../types';

const ev = (sourceId: string, title: string, over: Partial<Evidence> = {}): Evidence => ({
  id: 'e1', sourceId, url: 'https://x.example/cidades/a', canonicalUrl: 'https://x.example/cidades/a', fetchedAt: '2027-01-01T12:00:00Z', contentSha256: 'a'.repeat(64),
  title, text: '', publishedAt: null, suspicious: false, suspiciousReasons: [], sourceTier: 'secondary', ...over,
});

describe('ligação com Mato Grosso', () => {
  it('aceita título que cita cidade, órgão, rodovia ou bioma do estado', () => {
    for (const t of ['Prefeitura de Cuiabá abre vagas', 'Obra em Várzea Grande muda trânsito', 'Mato-grossense vence prova nacional', 'Acidente na BR-163 deixa feridos', 'ALMT vota orçamento',
      'Incêndio avança no Pantanal', 'Rondonópolis recebe nova fábrica', 'Safra de soja em MT bate recorde', 'UFMT divulga resultado do vestibular'])
      expect(isMatoGrossoTopic({ title: t, text: '' }), t).toBe(true);
  });
  it('recusa noticiário geral e Mato Grosso do Sul', () => {
    for (const t of ['Ibovespa fecha em alta', 'Câmara aprova projeto de segurança', 'Mato Grosso do Sul registra queda na safra', 'Campo Grande ganha hospital', 'Sorriso faz bem à saúde, diz estudo'])
      expect(isMatoGrossoTopic({ title: t, text: 'Texto sem ligação com o estado.' }), t).toBe(false);
  });
  it('sem termo no título, precisa de dois termos diferentes no texto', () => {
    expect(isMatoGrossoTopic({ title: 'Governo libera recursos', text: 'A verba vai para Cuiabá.' })).toBe(false);
    expect(isMatoGrossoTopic({ title: 'Governo libera recursos', text: 'A verba vai para Cuiabá e para obras na BR-163.' })).toBe(true);
  });
  it('não repete termo', () => { expect(termosMT('Cuiabá, Cuiabá e cuiabanos')).toEqual(['cuiaba']); });
});

describe('o que cabe no portal', () => {
  it('veículo local passa sem citar a cidade, menos na seção nacional dele', () => {
    expect(isPortalTopic(ev('hnt', 'Polícia prende suspeito de furto'))).toBe(true);
    expect(isPortalTopic(ev('hnt', 'Ator anuncia novo filme', { canonicalUrl: 'https://www.hnt.com.br/famosos/a' }))).toBe(false);
  });
  it('fonte nacional, mesmo oficial, precisa citar Mato Grosso', () => {
    expect(isOffTopic(ev('camara-noticias', 'Câmara aprova novo código', { sourceTier: 'primary' }))).toBe(true);
    expect(isOffTopic(ev('camara-noticias', 'Câmara aprova crédito para Mato Grosso', { sourceTier: 'primary' }))).toBe(false);
    expect(isOffTopic(ev('agencia-brasil', 'Dólar fecha em queda'))).toBe(true);
  });
  it('região metropolitana passa na frente na fila', () => {
    expect(isRegiaoTopic({ title: 'Várzea Grande abre concurso' })).toBe(true);
    expect(isRegiaoTopic({ title: 'Sinop abre concurso' })).toBe(false);
  });
});
