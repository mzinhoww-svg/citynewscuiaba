import { describe, expect, it } from 'vitest';
import { DESCRICAO_MAX, DESCRICAO_MIN, TITULO_MAX, descricaoSeo, primeiroQueCabe, tituloCurtoMateria } from '../app/(portal)/_lib/corte-texto';
import { INFO_DOCS } from '../app/(portal)/_lib/institutional';
import { EDITORIAS } from '../app/(portal)/_lib/editorias';
import { descricaoEvento, tituloEvento } from '../app/(portal)/_lib/events';
import type { EventItem } from '../app/(portal)/_lib/types';

const FIM_PENDURADO = /(?:[,;:–-]| (?:a|à|ao|aos|às|as|o|os|e|ou|de|do|da|dos|das|em|no|na|nos|nas|com|sem|para|por|que|até|entre|um|uma))$/i;

describe('título curto da matéria', () => {
  it('título que cabe não muda', () => expect(tituloCurtoMateria('Livelo dá até 12 pontos por real')).toBe('Livelo dá até 12 pontos por real'));

  // títulos publicados: abreviam sem perder dado
  it.each([
    ['Pesquisa da Livelo aponta que 87% dos usuários veem pontos como economia', 'Pesquisa da Livelo: 87% dos usuários veem pontos como economia'],
    ['Anac estende até 26 de fevereiro de 2027 consulta sobre slots em Congonhas', 'Anac estende até 26/2/2027 consulta sobre slots em Congonhas'],
    ['Em recuperação judicial, Casas Bahia perde R$ 4,477 bilhões no 3T26', 'Em recuperação judicial, Casas Bahia perde R$ 4,477 bi no 3T26'],
    ['Smiles lista resgates aos Estados Unidos a partir de 43.800 milhas', 'Smiles lista resgates aos EUA a partir de 43.800 milhas'],
  ])('%s', (longo, curto) => expect(tituloCurtoMateria(longo)).toBe(curto));

  // cortar qualquer um destes muda o que a manchete afirma
  it.each([
    'Amazon vende ventilador de coluna Hepta World a R$ 67,82 com cupom de desconto',
    'Comissão da Câmara aprova projeto contra promoção ‘nacional’ que exclui regiões',
    'Cade libera entrada da American Airlines na Azul com acordo de salvaguardas',
    'Club TAP Miles&Go libera até 170 mil milhas em planos anuais, diz blog',
    'Latam Pass e Shopee dão três milhas por real em compras nesta quarta-feira (11)',
  ])('não cabe nem abreviado, sai inteiro: %s', (t) => expect(tituloCurtoMateria(t)).toBe(t));
});

describe('versões do mais completo ao mais curto', () => {
  it('fica a primeira que cabe; se nenhuma couber, a última sai inteira', () => {
    expect(primeiroQueCabe(['a'.repeat(70), 'curto', 'x'])).toBe('curto');
    expect(primeiroQueCabe(['uma frase longa demais', 'frase longa de verdade'], 12)).toBe('frase longa de verdade');
  });
});

describe('descrição', () => {
  const dentro = (t: string) => { expect(t.length, t).toBeGreaterThanOrEqual(DESCRICAO_MIN); expect(t.length, t).toBeLessThanOrEqual(DESCRICAO_MAX); };
  it('fica nas frases inteiras; o ponto do número não termina frase', () => {
    const uma = 'O programa cobra 43.800 milhas por trecho na rota para os Estados Unidos, com taxa à parte.';
    expect(descricaoSeo(`${uma} ${'Outra frase bem longa que passa do limite '.repeat(4)}`)).toBe(uma);
  });
  it('frase única e longa: começo com reticências, em palavra inteira', () => {
    const t = descricaoSeo('A GOL voltou a ligar Belo Horizonte a Maceió sem escalas em operação que começou no fim do ano e segue com voos regulares nos dias de maior procura até 28 de fevereiro de 2027, com horários variáveis.');
    dentro(t);
    expect(t).toMatch(/[\p{L}\d]…$/u);
  });
  it('curta demais recebe outro fato da página', () => {
    const t = descricaoSeo('Bancos e cartões.', 'Matérias da mais recente para a mais antiga, com data e fonte de cada uma.');
    expect(t).toMatch(/^Bancos e cartões\. Matérias/);
    dentro(t);
  });
  it('institucionais e editorias dentro dos limites', () => {
    for (const d of Object.values(INFO_DOCS)) dentro(descricaoSeo(d.descricao ?? d.lead));
    for (const e of EDITORIAS) dentro(descricaoSeo(e.description, 'Matérias da mais recente para a mais antiga.'));
  });
});

describe('evento', () => {
  const ev = (o: Partial<EventItem>) => ({ slug: 's', title: 'WTM', startsAt: '2027-04-01', dateOnly: true, status: 'validado', ...o }) as EventItem;
  it('nome longo perde o final antes de perder a cidade; o nome fica', () => {
    const t = tituloEvento(ev({ title: 'Congresso Brasileiro de Agências e Operadoras 2027', city: 'Foz do Iguaçu' }));
    expect(t.length).toBeLessThanOrEqual(TITULO_MAX);
    expect(t).toMatch(/^Congresso Brasileiro de Agências/);
    expect(t).not.toMatch(FIM_PENDURADO);
  });
  it('frase curta ganha o que a página traz; evento on-line não fala em local', () => {
    expect(descricaoEvento(ev({ title: 'MOVE 2027', city: 'Londres' }))).toMatch(/^MOVE 2027 .*Veja data, local e como adicionar ao calendário\.$/);
    expect(descricaoEvento(ev({ title: 'Live', onlineDeclared: true }))).not.toContain('local');
  });
});
