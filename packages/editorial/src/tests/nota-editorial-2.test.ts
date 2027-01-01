import { describe, expect, it } from 'vitest';
import { notaEditorial2, NOTA_VERSAO_2, type DecisaoRecomendada } from '../rules/nota-editorial-2';
import type { FonteParaNota } from '../rules/nota-editorial';

// Regressão editorial da régua do CityNews (CN-01): exemplos de Cuiabá e de Mato Grosso que têm de voltar, e exemplos que têm de ficar fora.
const now = new Date('2026-12-17T12:00:00Z');
const corpo = (s: string) => `${s} ${'A prefeitura detalhou a medida em nota, com números, prazos e o efeito esperado para os moradores da capital. '.repeat(6)}`;
const oficial: FonteParaNota = { id: 'prefeitura-varzea-grande', host: 'www.varzeagrande.mt.gov.br', editorias: ['cuiaba'], prioridade: 1 };
const nacional: FonteParaNota = { id: 'agencia-brasil', host: 'agenciabrasil.ebc.com.br', editorias: ['brasil'], prioridade: 3 };
const avalia = (title: string, texto: string, fonte: FonteParaNota, publishedAt = '2026-12-15T10:00:00Z', findings: string[] = [], corpoDe = corpo) =>
  notaEditorial2({ title, text: corpoDe(texto), url: `https://${fonte.host}/a`, sourceId: fonte.id, publishedAt, findings }, fonte, now);
const neutro = (s: string) => `${s} ${'O comunicado traz os números do período e a avaliação de analistas ouvidos pela reportagem. '.repeat(7)}`;
const PUBLICA: DecisaoRecomendada[] = ['PUBLICAR_IMEDIATAMENTE', 'PUBLICAR_APOS_ATUALIZACAO', 'CONTEUDO_DE_REFERENCIA'];

describe('régua do CityNews: exemplos que voltam', () => {
  it('decisão pública com impacto em Cuiabá: publicar', () => {
    const n = avalia('Prefeitura de Cuiabá aprova R$ 120 milhões para hospital e escolas da capital', 'O orçamento aprovado destina R$ 120 milhões à saúde e ao ensino de Cuiabá, com 300 mil moradores atendidos em Mato Grosso.', oficial);
    expect(n.versao).toBe(NOTA_VERSAO_2);
    expect(n.gates.conexaoMT).toBe(true);
    expect(n.decisao).toBe('PUBLICAR_IMEDIATAMENTE');
    expect(n.prioridade).toBe('P0');
  });
  it('fato nacional com ligação clara com o estado: recuperável', () => {
    const n = avalia('Governo federal libera R$ 2 bilhões para duplicação da BR-163 em Mato Grosso', 'A obra da rodovia BR-163 atende o escoamento da safra de Mato Grosso, de Sinop a Cuiabá.', nacional);
    expect(PUBLICA).toContain(n.decisao);
    expect(n.criterios.interesse.pontos).toBeGreaterThan(0);
  });
  it('notícia antiga e relevante volta com a data original (não é descartada por ter mais de 7 dias)', () => {
    const n = avalia('Prefeitura de Cuiabá aprova R$ 120 milhões para hospital e escolas da capital', 'O orçamento aprovado destina R$ 120 milhões à saúde e ao ensino de Cuiabá, com 300 mil moradores atendidos em Mato Grosso.', oficial, '2026-11-25T00:00:00Z');
    expect(n.antiga).toBe(true);
    expect(n.decisao).not.toBe('REJEITAR');
  });
});

describe('régua do CityNews: exemplos que ficam fora', () => {
  it.each([
    ['cotação do dólar', 'Dólar fecha em alta de 1,2% e Ibovespa recua', 'O dólar subiu frente ao real e a bolsa caiu.'],
    ['política nacional sem ligação com o estado', 'Senado aprova projeto sobre plataformas digitais', 'Os senadores votaram o texto em Brasília.'],
    ['Mato Grosso do Sul', 'Mato Grosso do Sul amplia hospital em Campo Grande', 'O governo de Mato Grosso do Sul investe na capital do estado vizinho.'],
  ])('%s: rejeitar', (_nome, titulo, texto) => {
    const n = avalia(titulo, texto, nacional, '2026-12-15T10:00:00Z', [], neutro);
    expect(n.gates.conexaoMT).toBe(false);
    expect(n.decisao).toBe('REJEITAR');
  });
  it('inscrição com prazo vencido não volta como aberta', () => {
    const n = avalia('Inscrições para curso gratuito em Cuiabá vão até sexta-feira', 'As inscrições para o curso gratuito terminam na sexta-feira, em Cuiabá.', oficial, '2026-10-01T00:00:00Z');
    expect(n.tipo).toBe('Serviço com prazo');
    expect(n.gates.valida).toBe(false);
    expect(n.decisao).toBe('REJEITAR');
  });
  it('duplicata é rejeitada', () => {
    expect(avalia('Prefeitura de Cuiabá aprova orçamento da saúde', 'O orçamento da saúde de Cuiabá foi aprovado.', oficial, '2026-12-15T10:00:00Z', ['duplicate']).decisao).toBe('REJEITAR');
  });
  it('só trecho (via provedor) não publica direto', () => {
    const n = notaEditorial2({ title: 'Prefeitura de Cuiabá aprova R$ 120 milhões para hospital', text: 'trecho curto', url: `https://${oficial.host}/a`, sourceId: oficial.id, publishedAt: '2026-12-15T10:00:00Z', acesso: 'via-provedor' }, oficial, now);
    expect(n.provisoria).toBe(true);
    expect(n.decisao).not.toBe('PUBLICAR_IMEDIATAMENTE');
  });
});
