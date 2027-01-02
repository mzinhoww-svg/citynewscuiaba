// CN-02: repercutir os portais locais. Títulos e aberturas de feeds públicos lidos em 01/01/2027 (trechos curtos).
import { describe, expect, it } from 'vitest';
import { agruparPorAssunto, mesmoAssunto, porRepercussao } from './agrupar';
import { cidadesMT, isSemNoticia } from '../rules/mt-topic';
import { BLOG_ANCHOR_ALLOWLIST } from '../rules/blog-anchor';
import type { Evidence } from '../types';

const host = (id: string) => BLOG_ANCHOR_ALLOWLIST.sources.find((s) => s.id === id)!.host;

const ev = (sourceId: string, title: string, text = '', path = '/cidades/a'): Evidence => ({
  id: `${sourceId}-${title.length}`, sourceId, url: `https://${host(sourceId)}${path}`, canonicalUrl: `https://${host(sourceId)}${path}`, fetchedAt: '2027-01-01T12:00:00Z', contentSha256: 'a'.repeat(64),
  title, text, publishedAt: '2027-01-01T12:00:00Z', suspicious: false, suspiciousReasons: [], sourceTier: 'secondary',
});

describe('mesmo fato em portais diferentes', () => {
  it('junta títulos muito diferentes quando a abertura conta o mesmo fato', () => {
    const a = ev('hnt', 'Idoso de 81 anos é morto a tiros pelo próprio sobrinho em Livramento', 'Um idoso, identificado como Benedito Santana Gomes, de 81 anos, foi morto a tiros pelo sobrinho na noite desta quinta-feira, na comunidade Cilada, em Nossa Senhora do Livramento.');
    const b = ev('rdnews', 'Sobrinho mata tio a tiros na véspera de Ano Novo em Livramento', 'O idoso Benedito Santana Gomes, 81 anos, foi morto com tiros disparados pelo sobrinho na comunidade Cilada, em Nossa Senhora do Livramento, na noite de quinta.');
    expect(mesmoAssunto(a, b)).toBe(true);
  });
  it('não junta ocorrências parecidas de cidades diferentes', () => {
    const a = ev('hnt', 'Homem é encontrado morto com tiros na cabeça em Sinop', 'A vítima foi encontrada morta com tiros na cabeça dentro de casa, no bairro Boa Esperança, em Sinop.');
    const b = ev('rdnews', 'Homem é encontrado morto com tiros na cabeça em Cáceres', 'A vítima foi encontrada morta com tiros na cabeça dentro de casa, no bairro Jardim Paraíso, em Cáceres.');
    expect(mesmoAssunto(a, b)).toBe(false);
  });
  it('não junta dois atos do mesmo prefeito', () => {
    const a = ev('hnt', 'Abilio sanciona criação de 92 cargos comissionados na Prefeitura', 'O prefeito Abilio Brunini (PL) sancionou a lei que reorganiza o Executivo e cria cargos na Limpurb.');
    const b = ev('rdnews', 'Abilio sanciona novo empréstimo de R$ 111,6 milhões para Cuiabá', 'O prefeito Abilio Brunini (PL) sancionou a lei que autoriza operação de crédito com o Santander para asfalto.');
    expect(mesmoAssunto(a, b)).toBe(false);
  });
  it('cidades citadas saem sem acento e sem repetir', () => { expect([...cidadesMT('Em Cáceres, Cuiabá e Várzea Grande; Cuiabá')].sort()).toEqual(['caceres', 'cuiaba', 'varzea grande']); });
});

it('o fato que mais portais deram vem primeiro; empate mantém a ordem da rodada', () => {
  const item = (s: string, t: string) => ({ articleId: `${s}:${t}`, sourceId: s, editoria: 'cuiaba' as const, evidence: ev(s, t) });
  const fogos = 'Fogos atingem público durante Réveillon em Barra do Garças';
  const g = porRepercussao(agruparPorAssunto([item('hnt', 'Feira do Porto muda de horário'), item('hnt', 'Parque Mãe Bonifácia reabre trilha'), item('rdnews', fogos), item('primeira-pagina', fogos)]));
  expect(g.map((x) => [x.lider.evidence.title, x.juntos.length])).toEqual([[fogos, 1], ['Feira do Porto muda de horário', 0], ['Parque Mãe Bonifácia reabre trilha', 0]]);
});

describe('o que os portais publicam e não é notícia', () => {
  it('sai por seção ou por título', () => {
    for (const p of ['/artigos/oxala', '/colunistas/fulano/x', '/curtinhas/x', '/blog/x', '/bem-estar/x']) expect(isSemNoticia(ev('rdnews', 'Consultoria em Cuiabá', '', p)), p).toBe(true);
    for (const t of ['Confira a previsão de hoje para o seu signo', 'Apostas de Sinop acertam a quina da Mega da Virada', 'Marte retrógrado marca início de 2027, diz astróloga']) expect(isSemNoticia(ev('rdnews', t)), t).toBe(true);
  });
  it('notícia comum fica', () => { for (const t of ['Prefeitura de Cuiabá abre vagas', 'Receita de ICMS cresce em Mato Grosso']) expect(isSemNoticia(ev('hnt', t)), t).toBe(false); });
});
