import type { Editoria } from '../types';
import { notaEditorial, semAcento, type CriterioNota, type FaixaNota, type FonteParaNota, type ItemParaNota, type PropostaNota } from './nota-editorial';

/**
 * Régua editorial do CityNews: decide o que fazer com a pauta barrada. Determinística (sem modelo, custo zero), auditável e a MESMA para o
 * acervo e para as barradas novas de cada rodada.
 *  - Pesos: ligação com Mato Grosso 30, interesse público 20, serviço ao leitor 15, impacto 15, atualidade 10, fonte 10.
 *  - Contexto antes de palavra-chave: sem ligação concreta com MT, os demais critérios valem no máximo a metade e o gate 1 reprova.
 *  - Publicar já: nota 85+ ou nota 75+ com ligação direta forte com MT (24+ de 30). As faixas orientam; os gates decidem.
 *  - Notícia local envelhece rápido: passou de 7 dias, só volta depois de atualizada ou como referência.
 *  - Sete gates: ligação com MT, informação verificável, fonte identificável, produção original possível, sem duplicidade, informação
 *    válida (serviço com prazo vencido não volta) e valor informativo.
 *  - A decisão nunca publica sozinha: a publicação passa pela Fábrica (triagem, checagem, revisão, anti-cópia, recibo).
 */
export const NOTA_VERSAO_2 = 'citynews-nota-2.0';

export type DecisaoRecomendada =
  | 'PUBLICAR_IMEDIATAMENTE' | 'PUBLICAR_APOS_ATUALIZACAO' | 'CONTEUDO_DE_REFERENCIA' | 'MANTER_NO_RADAR' | 'REJEITAR' | 'REVISAO_HUMANA';
export type TipoConteudo =
  | 'Notícia' | 'Análise' | 'Estudo' | 'Pesquisa' | 'Benchmark' | 'Tendência' | 'Comunicado' | 'Serviço com prazo' | 'Regulatório' | 'Opinião' | 'Conteúdo de referência';
export type Prioridade = 'P0' | 'P1' | 'P2' | 'P3' | 'P4';
export type Atualidade = 'recente (até 7 dias)' | 'atual (8 a 30 dias)' | 'histórica (31 a 365 dias)' | 'arquivo (mais de 1 ano)' | 'sem data';
export type Nivel = 'alta' | 'média' | 'baixa';
export type NivelRisco = 'baixo' | 'médio' | 'alto';

export interface GatesEditoriais {
  conexaoMT: boolean; verificavel: boolean; fonteIdentificavel: boolean; originalPossivel: boolean;
  semDuplicidade: boolean; valida: boolean; valorInformativo: boolean;
}

export interface NotaEditorial2 {
  versao: string;
  nota: number;
  /** Compatível com as colunas da tabela: 85+ alta, 70–84 relevante, 40–69 monitoramento, 0–39 descarte. */
  faixa: FaixaNota;
  /** Compatível com a fila do Studio: publicar já = reentrada; atualização/revisão humana = revisao; referência/radar = monitorar. */
  proposta: PropostaNota;
  decisao: DecisaoRecomendada;
  prioridade: Prioridade;
  tipo: TipoConteudo;
  editoria: Editoria;
  secundarias: Editoria[];
  tags: string[];
  empresas: string[];
  gates: GatesEditoriais;
  deveSerRecuperada: boolean;
  validacaoOficial: boolean;
  potencial: string;
  /** Compatível com a régua 1.0 (coluna "Tipo" do Studio). */
  oportunidade: string;
  atualidade: Atualidade;
  confianca: Nivel;
  risco: NivelRisco;
  provisoria: boolean;
  antiga: boolean;
  /** Nota da régua 1.0, para a coluna "Score anterior". */
  notaAnterior: number;
  criterios: { local: CriterioNota; interesse: CriterioNota; servico: CriterioNota; impacto: CriterioNota; atualidade: CriterioNota; fonte: CriterioNota };
  justificativa: string;
}

type Termos = ReadonlyArray<readonly [string, RegExp]>;
const achados = (termos: Termos, t: string): string[] => termos.filter(([, re]) => re.test(t)).map(([n]) => n);

const INTERESSE: Termos = [
  ['decisao publica', /\b(?:aprova(?:do|da|ou)?|sanciona|veta|decret(?:o|a)|portaria|projeto de lei|liminar|determina)\b/],
  ['dinheiro publico', /\b(?:licitacao|contrato|repasses?|emendas?|orcamento|improbidade|superfaturamento|tce|tribunal de contas|r\$\s?\d+(?:[.,]\d+)? (?:milhoes|bilhoes))\b/],
  ['saude e educacao', /\b(?:hospita(?:l|is)|saude|vacina(?:cao|s)?|escolas?|ensino|professores|alunos)\b/],
  ['seguranca', /\b(?:operacao|homicidios?|feminicidios?|trafico|faccao|faccoes|policia)\b/],
  ['infraestrutura', /\b(?:rodovias?|ferrovias?|duplicacao|pavimentacao|brt|abastecimento|energia|saneamento)\b/],
  ['economia do estado', /\b(?:safra|exportac(?:ao|oes)|empregos?|icms|industrias?|investimentos?)\b/],
  ['meio ambiente', /\b(?:pantanal|queimadas?|desmatamento|seca|estiagem|temporal|alagamentos?)\b/],
  ['direitos', /\b(?:indigenas?|quilombolas?|moradia|consumidor|procon|trabalhadores)\b/],
];
const SERVICO: Termos = [
  ['inscricao e vagas', /\b(?:inscric(?:ao|oes)|vagas|concurso|processo seletivo|edital|sine)\b/],
  ['calendario', /\b(?:calendario|cronograma|datas?|horarios?|prazo)\b/],
  ['como fazer', /\b(?:como (?:pedir|fazer|consultar|emitir|pagar)|passo a passo|documentos necessarios|saiba onde)\b/],
  ['gratuito', /\b(?:gratuit[oa]s?|de graca|mutirao)\b/],
  ['transito e cidade', /\b(?:interdic(?:ao|oes)|desvio|linhas? de onibus|falta de agua|o que abre)\b/],
  ['tempo', /\b(?:previsao do tempo|inmet|alerta|umidade)\b/],
];
const BASE_IMPACTADA = /\b\d+(?:[.,]\d+)?\s?(?:mil|milhao|milhoes)\s+(?:de\s+)?(?:pessoas|moradores|familias|servidores|estudantes|alunos|eleitores|trabalhadores|produtores|motoristas|hectares)\b/;
const NUMEROS = /\b(?:r\$\s?\d|us\$\s?\d|\d+(?:[.,]\d+)?\s?%|\d+(?:[.,]\d+)?\s?(?:mil|milhao|milhoes|bilhao|bilhoes))/;
const ACAO = /\b(?:aprova|sanciona|veta|inaugura|entrega|suspende|interdita|prende|apreende|investiga|condena|multa|proibe|aumenta|reduz|reajuste|comeca|encerra|abre)\b/;

/** Noticiário nacional ou de mercado sem nada de Mato Grosso no título: sem sinal local direto, reprova o gate 1. */
const NACIONAL_GENERICO = /\b(?:dolar|ibovespa|bolsa de valores|b3|cotacao|selic|wall street|nasdaq|criptomoedas?|bitcoin|bbb|reality|novela|famos[oa]s?|horoscopo|loteria|mega-?sena)\b/;
/** Sinais indiretos que, juntos (2+), sustentam a ligação com o estado mesmo sem o nome dele. */
const INDIRETOS_FORTES = ['agro', 'amazonia e cerrado', 'centro-oeste', 'logistica', 'exportacao', 'transferencias federais'];

const TIPO: ReadonlyArray<readonly [TipoConteudo, RegExp]> = [
  ['Serviço com prazo', /\b(?:inscric(?:ao|oes)(?: \S+){0,8}? (?:abertas?|ate|terminam|vao)|ultimo dia|ultimas horas|so hoje|neste (?:sabado|domingo|fim de semana)|vagas (?:de emprego|abertas)|previsao do tempo|o que abre|calendario de pagamento|prazo (?:termina|acaba|vai))\b/],
  ['Regulatório', /\b(?:projeto de lei|resolucao|regulamentacao|portaria|decreto|lei (?:estadual|municipal|federal|complementar)|stf|stj|tce (?:aprova|determina|multa)|liminar)\b/],
  ['Pesquisa', /\b(?:pesquisa (?:da|do|de|com|mostra|revela|aponta)|levantamento|sondagem|ibge)\b/],
  ['Estudo', /\b(?:estudo|relatorio|anuario|censo)\b/],
  ['Benchmark', /\b(?:ranking|comparativo|os melhores|top \d+)\b/],
  ['Tendência', /\b(?:tendencias?|o futuro d[oa]s?|projecao|projecoes)\b/],
  ['Opinião', /\b(?:opiniao|artigo de opiniao|coluna|colunista|editorial)\b/],
  ['Análise', /\b(?:analise|entenda|por que|o que muda|guia|como funciona)\b/],
  ['Comunicado', /\b(?:comunicado|nota oficial|nomeia|nomeacao|assume (?:a|o) (?:cargo|secretaria|presidencia|diretoria|comando))\b/],
];
/** Tipos de leitura permanente: não perdem valor com o tempo. */
const PERMANENTES: ReadonlySet<TipoConteudo> = new Set(['Estudo', 'Pesquisa', 'Benchmark', 'Tendência', 'Análise']);
/** Tipos cuja informação muda com o tempo (vigência, regra, condição): antigos pedem atualização antes de publicar. */
const VIGENCIA = /\b(?:regras?|regulamentos?|vigencia|validade|tarifas?|taxas?|precos?|cotacao|calendario|horarios?)\b/;
const RISCO = /\b(?:processo|condena|investiga(?:cao)?|denuncia|fraude|golpe|acusa|acusad[oa]|suspeit[oa]|pres[oa]|irregular|ilegal|estupro|menor|adolescente|crianca|homicidio|suicidio)\b/;

function diasDesde(publishedAt: string | null, now: Date): number | null {
  if (!publishedAt) return null;
  const t = Date.parse(publishedAt);
  return Number.isFinite(t) ? Math.max(0, (now.getTime() - t) / 86_400_000) : null;
}
function atualidadeDe(d: number | null): Atualidade {
  return d === null ? 'sem data' : d <= 7 ? 'recente (até 7 dias)' : d <= 30 ? 'atual (8 a 30 dias)' : d <= 365 ? 'histórica (31 a 365 dias)' : 'arquivo (mais de 1 ano)';
}

export function notaEditorial2(item: ItemParaNota, fonte: FonteParaNota | undefined, now: Date): NotaEditorial2 {
  const v1 = notaEditorial(item, fonte, now);
  const titulo = semAcento(item.title ?? '');
  const corpo = semAcento((item.text ?? '').slice(0, 6000));
  const tudo = `${titulo}\n${corpo}`;
  const findings = item.findings ?? [];

  // A. Ligação com Mato Grosso (30): mesma leitura de sinais de nota-editorial.ts (direto no título vale mais; indireto soma).
  const indiretos = v1.criterios.local.sinais.filter((s) => s.startsWith('indireto: ')).map((s) => s.slice(10));
  const diretos = v1.criterios.local.sinais.filter((s) => !s.startsWith('indireto: '));
  const fortes = indiretos.filter((s) => INDIRETOS_FORTES.includes(s));
  const nacionalGenerico = NACIONAL_GENERICO.test(titulo) && diretos.length === 0;
  const conexaoMT = !nacionalGenerico && (diretos.length > 0 || fortes.length >= 2);
  const localPts = nacionalGenerico ? Math.min(6, v1.criterios.local.pontos) : v1.criterios.local.pontos;
  const local: CriterioNota = { pontos: localPts, max: 30, sinais: [...v1.criterios.local.sinais.slice(0, 6), ...(nacionalGenerico ? ['noticiário nacional genérico'] : [])] };
  const meia = (pts: number) => (conexaoMT ? pts : Math.floor(pts / 2));

  // B. Interesse público (20).
  const est = achados(INTERESSE, tudo);
  const interesse: CriterioNota = { pontos: meia(est.length ? Math.min(20, 10 + (est.length - 1) * 5 + (achados(INTERESSE, titulo).length ? 3 : 0)) : 0), max: 20, sinais: est };
  // C. Serviço ao leitor (15).
  const ino = achados(SERVICO, tudo);
  const servico: CriterioNota = { pontos: meia(Math.min(15, ino.length * 5)), max: 15, sinais: ino };
  // D. Impacto (15): órgãos e empresas envolvidos, gente atingida, ação concreta.
  const baseImp = BASE_IMPACTADA.test(tudo);
  const impBruto = Math.min(6, v1.empresas.length * 3) + (baseImp ? 4 : NUMEROS.test(tudo) ? 2 : 0) + (ACAO.test(tudo) ? 3 : 0) + (v1.pais === 'BR' || /\bbrasil/.test(tudo) ? 2 : 0);
  const impacto: CriterioNota = { pontos: meia(Math.min(15, impBruto)), max: 15, sinais: [...v1.empresas.slice(0, 4).map((e) => `envolve: ${e}`), ...(baseImp ? ['muita gente atingida'] : []), ...(v1.pais === 'BR' ? ['Brasil'] : [])] };

  // Tipo de conteúdo (primeiro padrão que casa no título; depois no corpo, menos o serviço com prazo, que só vale pelo título ou 2+ sinais).
  let tipo: TipoConteudo = 'Notícia';
  const noTitulo = TIPO.find(([, re]) => re.test(titulo));
  if (noTitulo) tipo = noTitulo[0];
  else { const noCorpo = TIPO.find(([t, re]) => t !== 'Serviço com prazo' && t !== 'Opinião' && re.test(corpo)); if (noCorpo && ['Pesquisa', 'Estudo', 'Regulatório'].includes(noCorpo[0])) tipo = noCorpo[0]; }

  // E. Atualidade (10): a idade pesa aqui e só aqui; leitura permanente não cai abaixo de 7; duplicata zera.
  const dias = diasDesde(item.publishedAt, now);
  const duplicada = findings.includes('duplicate');
  let atu = dias === null ? 4 : dias <= 7 ? 10 : dias <= 30 ? 8 : dias <= 180 ? 6 : dias <= 365 ? 4 : 2;
  if (PERMANENTES.has(tipo)) atu = Math.max(atu, 7);
  if (duplicada) atu = 0;
  const atualidadeC: CriterioNota = { pontos: atu, max: 10, sinais: [duplicada ? 'duplicata' : dias === null ? 'sem data na fonte' : `${Math.floor(dias)} dia(s)`, ...(PERMANENTES.has(tipo) ? ['leitura permanente'] : [])] };

  // F. Fonte (10): oficial 10, regulador 9, imprensa local 7, imprensa de alcance maior 6, governo 5, fora do cadastro 3; estudo/pesquisa +1.
  const p = fonte?.prioridade;
  let fon = p === undefined ? 3 : p <= 1 ? 10 : p <= 2 ? 9 : p <= 2.5 ? 7 : p <= 3 ? 6 : p <= 4 ? 5 : 3;
  if (tipo === 'Estudo' || tipo === 'Pesquisa') fon = Math.min(10, fon + 1);
  const fonteC: CriterioNota = { pontos: fon, max: 10, sinais: [p === undefined ? 'fonte fora do cadastro' : `prioridade ${p}`] };

  const nota = Math.max(0, Math.min(100, local.pontos + interesse.pontos + servico.pontos + impacto.pontos + atu + fon));

  // Gates.
  const texto = (item.text ?? '').trim();
  const provisoria = item.acesso === 'via-provedor' || texto.length < 300;
  const antiga = dias !== null && dias > 7;
  const comPrazo = tipo === 'Serviço com prazo';
  const gates: GatesEditoriais = {
    conexaoMT,
    verificavel: Boolean(item.url) && (texto.length >= 300 || (item.acesso === 'via-provedor' && texto.length >= 120)),
    fonteIdentificavel: Boolean(item.sourceId) && Boolean(item.url),
    originalPossivel: texto.length >= 300,
    semDuplicidade: !duplicada,
    valida: !(comPrazo && (dias === null || dias > 7)),
    valorInformativo: nota >= 55 || (PERMANENTES.has(tipo) && nota >= 50),
  };

  const validacaoOficial = p === undefined || p > 2 || findings.includes('needs_primary_anchor') || findings.includes('blog_unconfirmed');
  let decisao: DecisaoRecomendada; let motivo: string;
  if (!gates.conexaoMT) { decisao = 'REJEITAR'; motivo = nacionalGenerico ? 'noticiário nacional sem ligação com Mato Grosso' : 'sem ligação concreta com Mato Grosso'; }
  else if (!gates.semDuplicidade) { decisao = 'REJEITAR'; motivo = 'duplicata de outra matéria'; }
  else if (comPrazo) {
    if (!gates.valida) { decisao = 'REJEITAR'; motivo = dias === null ? 'serviço com prazo e sem data: não dá para saber se vale' : 'serviço com prazo vencido (mais de 7 dias)'; }
    else { decisao = 'MANTER_NO_RADAR'; motivo = 'serviço com prazo ainda aberto: conferir antes de publicar'; }
  } else if (nota < 40) { decisao = 'REJEITAR'; motivo = 'nota abaixo de 40'; }
  else if (!gates.fonteIdentificavel) { decisao = 'REVISAO_HUMANA'; motivo = 'fonte não identificada'; }
  else if (!gates.verificavel || !gates.originalPossivel) { decisao = nota >= 70 ? 'REVISAO_HUMANA' : 'MANTER_NO_RADAR'; motivo = 'só título e trecho: pouca evidência para matéria original'; }
  else if (dias === null) { decisao = nota >= 70 ? 'REVISAO_HUMANA' : 'MANTER_NO_RADAR'; motivo = 'data da fonte não verificada'; }
  else if (PERMANENTES.has(tipo) && tipo !== 'Análise') {
    if (nota >= 85) { decisao = 'PUBLICAR_IMEDIATAMENTE'; motivo = `${tipo.toLowerCase()} de alta relevância`; }
    else if (nota >= 55) { decisao = 'CONTEUDO_DE_REFERENCIA'; motivo = `${tipo.toLowerCase()} útil como referência`; }
    else { decisao = 'MANTER_NO_RADAR'; motivo = 'estudo de baixa relevância'; }
  } else if (nota >= 85 || (nota >= 75 && local.pontos >= 24)) {
    if (dias > 30 && (tipo === 'Regulatório' || VIGENCIA.test(titulo))) { decisao = 'PUBLICAR_APOS_ATUALIZACAO'; motivo = 'relevante, mas regra/condição pode ter mudado desde a fonte'; }
    else { decisao = 'PUBLICAR_IMEDIATAMENTE'; motivo = antiga ? 'ainda válida: publicar com a data original' : 'relevante e recente'; }
  } else if (nota >= 70) { decisao = 'PUBLICAR_APOS_ATUALIZACAO'; motivo = 'candidata: validar vigência e números antes'; }
  else { decisao = 'MANTER_NO_RADAR'; motivo = nota >= 55 ? 'monitorar desdobramentos' : 'baixa prioridade'; }

  const prioridade: Prioridade = decisao === 'PUBLICAR_IMEDIATAMENTE' ? 'P0'
    : decisao === 'PUBLICAR_APOS_ATUALIZACAO' || decisao === 'REVISAO_HUMANA' ? 'P1'
    : decisao === 'CONTEUDO_DE_REFERENCIA' || (decisao === 'MANTER_NO_RADAR' && nota >= 55) ? 'P2'
    : decisao === 'MANTER_NO_RADAR' ? 'P3' : 'P4';
  const faixa: FaixaNota = nota >= 85 ? 'alta' : nota >= 70 ? 'relevante' : nota >= 40 ? 'monitoramento' : 'descarte';
  const proposta: PropostaNota = decisao === 'PUBLICAR_IMEDIATAMENTE' ? 'reentrada'
    : decisao === 'PUBLICAR_APOS_ATUALIZACAO' || decisao === 'REVISAO_HUMANA' ? 'revisao'
    : decisao === 'REJEITAR' ? 'descartar' : 'monitorar';
  const confianca: Nivel = provisoria || dias === null ? 'baixa' : texto.length >= 800 && Object.values(gates).every(Boolean) ? 'alta' : 'média';
  const risco: NivelRisco = tipo === 'Regulatório' || RISCO.test(titulo) ? 'alto' : validacaoOficial || provisoria ? 'médio' : 'baixo';
  const potencial = decisao === 'REJEITAR' ? '—'
    : `${tipo === 'Notícia' ? 'pauta' : tipo.toLowerCase()} sobre ${v1.oportunidade.replace(/_/g, ' ')}${v1.empresas.length ? ` (${v1.empresas.slice(0, 3).join(', ')})` : ''}`;
  const criterios = { local, interesse, servico, impacto, atualidade: atualidadeC, fonte: fonteC };
  const reprovados = (Object.entries(gates) as Array<[keyof GatesEditoriais, boolean]>).filter(([, ok]) => !ok).map(([g]) => g);
  const justificativa = `${motivo}. ` + (Object.entries(criterios) as Array<[string, CriterioNota]>)
    .map(([k, c]) => `${k} ${c.pontos}/${c.max}${c.sinais.length ? ` (${c.sinais.slice(0, 3).join('; ')})` : ''}`).join(' · ')
    + (reprovados.length ? ` · gates reprovados: ${reprovados.join(', ')}` : '');

  return {
    versao: NOTA_VERSAO_2, nota, faixa, proposta, decisao, prioridade, tipo, editoria: v1.editoria, secundarias: v1.secundarias, tags: v1.tags, empresas: v1.empresas,
    gates, deveSerRecuperada: decisao === 'PUBLICAR_IMEDIATAMENTE' || decisao === 'PUBLICAR_APOS_ATUALIZACAO', validacaoOficial, potencial, oportunidade: v1.oportunidade,
    atualidade: atualidadeDe(dias), confianca, risco, provisoria, antiga, notaAnterior: v1.nota, criterios, justificativa,
  };
}
