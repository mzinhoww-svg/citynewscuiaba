// Guias do portal: calendário, regras de cada texto e escolha dos que aparecem na matéria, na capa e na busca.
import { describe, expect, it, vi } from 'vitest';
import type { Guia } from '@/conteudo/tipos';

const guia = (slug: string, titulo: string, publicarEm: string): Guia => ({
  slug, titulo, publicarEm, descricao: `${titulo}: o que levar, onde ir e quanto tempo demora, com o endereço de cada posto.`,
  resposta: 'A segunda via sai pela internet e custa a taxa do estado.', corpo: '## Passo a passo\n\nTexto do guia.', categoria: 'Serviços públicos',
  destaque: { numero: '3', texto: 'passos para pedir' }, perguntas: [{ p: 'Precisa agendar?', r: 'Precisa.' }], fontes: [{ label: 'Governo', url: 'https://www.mt.gov.br' }], relacionados: [],
});
const LISTA = vi.hoisted(() => ({ guias: [] as unknown[] }));
vi.mock('@/conteudo/guias', () => ({ get GUIAS() { return LISTA.guias; } }));
LISTA.guias.push(
  guia('segunda-via-da-identidade', 'Como pedir a segunda via da identidade em Cuiabá', '2027-01-05'),
  guia('ipva-mato-grosso', 'IPVA em Mato Grosso: calendário e desconto', '2027-01-02'),
  guia('chapada-dos-guimaraes', 'Chapada dos Guimarães em um dia', '2027-03-01'),
);
const { guiasNoAr, lerGuia, linkValido, noAr, proximos } = await import('@/conteudo');
const { conteudoDaBusca, conteudoDaCapa, conteudoDaMateria } = await import('@/conteudo/escolher');
const { distribuido } = await import('@/conteudo/distribuir');

const FEV = new Date('2027-02-01T15:00:00Z');
const slugs = (xs: readonly { slug: string }[]) => xs.map((x) => x.slug);

describe('calendário dos guias', () => {
  it('vira à meia-noite de Cuiabá; do mais novo ao mais antigo', () => {
    expect(noAr({ publicarEm: '2027-01-05' }, new Date('2027-01-05T03:59:00Z'))).toBe(false);
    expect(noAr({ publicarEm: '2027-01-05' }, new Date('2027-01-05T04:00:00Z'))).toBe(true);
    expect(slugs(guiasNoAr(FEV))).toEqual(['segunda-via-da-identidade', 'ipva-mato-grosso']);
    expect(slugs(proximos(guiasNoAr(new Date('2028-01-01')), FEV))).toEqual(['chapada-dos-guimaraes']);
  });
  it('guia agendado não abre nem recebe link', () => {
    expect(lerGuia('chapada-dos-guimaraes', FEV)).toBeNull();
    expect(linkValido('/guias/chapada-dos-guimaraes', FEV)).toBe(false);
    expect(linkValido('/guias/ipva-mato-grosso', FEV)).toBe(true);
    expect(linkValido('/agenda', FEV)).toBe(true);
  });
});

describe('guias ligados às outras páginas', () => {
  const m = (titulo: string) => conteudoDaMateria({ slug: 'x', titulo, resumo: '' }, FEV).map((e) => e.c.slug);
  it('matéria leva ao guia do mesmo assunto; sem relação não ganha bloco', () => {
    expect(m('Detran muda o pedido da segunda via da identidade')).toEqual(['segunda-via-da-identidade']);
    expect(m('Cuiabá Esporte Clube vence na Arena Pantanal')).toEqual([]);
  });
  it('capa e busca', () => {
    expect(conteudoDaCapa('2027-02-01', FEV)).toHaveLength(2);
    expect(conteudoDaBusca('ipva desconto', 5, FEV).map((e) => e.c.slug)).toEqual(['ipva-mato-grosso']);
    expect(conteudoDaBusca('chapada', 5, FEV)).toEqual([]);
    expect(conteudoDaBusca('zzzz', 5, FEV)).toEqual([]);
  });
  it('distribui os itens da lista sem repetir', () => {
    const lista = Array.from({ length: 40 }, (_, i) => i);
    const a = distribuido(lista, 'a', 5);
    expect(new Set(a).size).toBe(5);
    expect(distribuido(lista, 'a', 5)).toEqual(a);
    expect(distribuido([1, 2], 'x', 5)).toHaveLength(2);
  });
});
