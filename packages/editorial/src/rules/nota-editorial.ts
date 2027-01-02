import type { Editoria } from '../types';
import { FONTES_LOCAIS, isPortalTopic, termosMT } from './mt-topic';

/**
 * Nota editorial de 0 a 100 das pautas barradas do CityNews. Determinística (sem modelo, custo zero) e auditável: cada critério devolve os
 * pontos e os sinais que os justificam. Pesos: ligação com Mato Grosso 30, editorias 20, impacto 20, novidade 15, Brasil 10, fonte 5.
 * Faixas: 80+ alta, 60–79 relevante, 40–59 monitoramento (nunca publica sozinha), 0–39 descarte.
 * A nota não publica nada: decide a fila (reentrada na Fábrica, revisão, monitorar, descartar).
 * Item só com título e trecho (texto curto) fica com classificação PROVISÓRIA e nunca vai direto para a reentrada.
 */
export const NOTA_VERSAO = 'citynews-nota-1.0';

export type FaixaNota = 'alta' | 'relevante' | 'monitoramento' | 'descarte';
export type PropostaNota = 'reentrada' | 'revisao' | 'monitorar' | 'descartar';
export type PaisNota = 'BR' | 'exterior' | 'indefinido';

export interface ItemParaNota {
  title: string;
  text: string;
  url: string;
  sourceId: string;
  publishedAt: string | null;
  acesso?: string;
  /** Códigos de achado da decisão original (ex.: duplicate) que pesam na novidade. */
  findings?: readonly string[];
}
export interface FonteParaNota {
  id: string;
  host?: string;
  editorias?: readonly Editoria[];
  /** Prioridade da fila (sourcePriority): 1 oficial … 4 governo; ausente = desconhecida. */
  prioridade?: number;
}
export interface CriterioNota { pontos: number; max: number; sinais: string[] }
export interface NotaEditorial {
  versao: string;
  nota: number;
  faixa: FaixaNota;
  proposta: PropostaNota;
  provisoria: boolean;
  /** Mais de 7 dias da publicação na fonte: nunca volta sozinha (decisão humana). */
  antiga: boolean;
  editoria: Editoria;
  secundarias: Editoria[];
  tags: string[];
  empresas: string[];
  pais: PaisNota;
  segmento: string;
  oportunidade: string;
  criterios: { local: CriterioNota; editorias: CriterioNota; impacto: CriterioNota; novidade: CriterioNota; brasil: CriterioNota; fonte: CriterioNota };
  justificativa: string;
}

type Termos = ReadonlyArray<readonly [string, RegExp]>;

/** Texto sem acento e em minúsculas: os padrões abaixo são escritos sem acento. */
export function semAcento(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
const achados = (termos: Termos, t: string): string[] => termos.filter(([, re]) => re.test(t)).map(([n]) => n);

/** Sinal indireto: o assunto costuma mexer com a vida de quem mora em Mato Grosso mesmo quando o texto não cita o estado. */
const INDIRETOS: Termos = [
  ['agro', /\b(?:soja|milho|algodao|pecuaria|carne bovina|frigorificos?|safra|plano safra|agronegocio|fertilizantes?|defensivos)\b/],
  ['amazonia e cerrado', /\b(?:amazonia(?: legal)?|cerrado|desmatamento|queimadas?|marco temporal|terras? indigenas?)\b/],
  ['centro-oeste', /\b(?:centro-oeste|fco|sudeco)\b/],
  ['logistica', /\b(?:escoamento|ferrovias?|hidrovias?|frete|concessao de rodovias?|pedagio|arco norte)\b/],
  ['exportacao', /\b(?:exportac(?:ao|oes)|china|tarifas? dos? (?:eua|estados unidos)|balanca comercial)\b/],
  ['transferencias federais', /\b(?:fex|lei kandir|reforma tributaria|icms|fundo de participacao|emendas? parlamentar(?:es)?)\b/],
  ['eleicoes', /\b(?:eleic(?:ao|oes)|tse|bancada federal)\b/],
  ['servico nacional', /\b(?:inss|enem|sisu|bolsa familia|fgts|imposto de renda|ipva|cnh|concursos? publicos?|vacinac(?:ao|oes))\b/],
];

/** Vocabulário por editoria (pontuação: título vale 3, corpo vale 1 por termo distinto). */
const POR_EDITORIA: Record<Editoria, Termos> = {
  cuiaba: [
    ['cuiaba', /\bcuiaba(?:n[oa]s?)?\b/], ['varzea grande', /\bvarzea[ -]grande(?:nses?)?\b/], ['baixada', /\b(?:baixada cuiabana|regiao metropolitana|na capital)\b/],
    ['prefeitura', /\b(?:prefeitura de cuiaba|prefeito de cuiaba|abilio|palacio alencastro|camara de cuiaba)\b/],
    ['cidade', /\b(?:transito|onibus|brt|buracos?|coleta de lixo|abastecimento de agua|bairros?|avenida|iluminacao publica|obras?)\b/],
  ],
  interior: [
    ['interior', /\b(?:rondonopolis|sinop|sorriso|lucas do rio verde|tangara da serra|primavera do leste|barra do garcas|alta floresta|nova mutum|caceres|interior do estado)\b/],
    ['nortao', /\b(?:nortao|norte do estado|araguaia|regiao sul do estado)\b/], ['rodovia', /\b(?:br-?163|br-?364|mt-?\d{3}|rodovias?)\b/],
  ],
  'meio-ambiente': [
    ['bioma', /\b(?:pantanal|cerrado|amazonia|biomas?|unidades? de conservacao|parque nacional)\b/], ['fogo e desmate', /\b(?:queimadas?|incendios? florest(?:al|ais)|desmatamento|desmate)\b/],
    ['fauna', /\b(?:animais silvestres|fauna|onca(?:-pintada)?|piracema|pesca predatoria|especies?)\b/], ['orgao ambiental', /\b(?:sema|ibama|icmbio|licenciamento ambiental|crime ambiental|embargo)\b/],
  ],
  politica: [
    ['cargo', /\b(?:governador(?:a)?|deputad[oa]s?|senador(?:a|es)?|vereador(?:a|es)?|prefeit[oa]s?|secretari[oa] de)\b/], ['casa', /\b(?:assembleia legislativa|almt|camara (?:municipal|de vereadores|dos deputados)|senado)\b/],
    ['eleicao', /\b(?:eleic(?:ao|oes)|candidat(?:o|a|os|ura|uras)|tre|partidos?|coligac(?:ao|oes)|pre-candidat[oa])\b/], ['lei', /\b(?:projeto de lei|veto|sancion(?:a|ou)|cpi|emendas?|pec|votacao)\b/], ['controle', /\b(?:tce|tribunal de contas|improbidade)\b/],
  ],
  economia: [
    ['emprego', /\b(?:empregos? formais?|caged|desemprego|salarios?)\b/], ['preco', /\b(?:inflacao|cesta basica|preco (?:da|do|dos|das)|reajuste|tarifa de energia|conta de luz|gasolina|etanol)\b/],
    ['empresa', /\b(?:empresas?|industrias?|comercio|varejo|investimentos?|faturamento|lucro|inauguracao|shopping)\b/], ['imposto', /\b(?:icms|ipva|iptu|impostos?|refis|arrecadacao|sefaz)\b/], ['entidade', /\b(?:fiemt|fecomercio|cdl|sebrae|junta comercial|pib)\b/],
  ],
  agro: [
    ['graos', /\b(?:soja|milho|algodao|arroz|gergelim|feijao)\b/], ['pecuaria', /\b(?:gado|boi|pecuaria|carne bovina|arroba|frigorificos?|suinos?|aves|leite)\b/],
    ['safra', /\b(?:safra|safrinha|colheita|plantio|lavouras?|produtividade)\b/], ['entidade agro', /\b(?:imea|famato|aprosoja|ampa|acrimat|conab|embrapa|mapa|ministerio da agricultura)\b/],
    ['campo', /\b(?:agronegocio|agro|produtor(?:es)? rura(?:l|is)|fazendas?|plano safra|credito rural|fertilizantes?|maquinas agricolas)\b/],
  ],
  policia: [
    ['policia', /\b(?:policia (?:civil|militar|federal|rodoviaria)|pm|prf|bope|rotam|ciopaer|delegacia|delegad[oa])\b/], ['crime', /\b(?:homicidios?|assassinat(?:o|os|a)|feminicidios?|roubos?|furtos?|trafico|estelionato|golpes?|faccao|faccoes|estupro)\b/],
    ['prisao', /\b(?:pres[oa]s?|prisao|mandados?|operacao|flagrante|apreend(?:e|eu|idos?|ida)|apreensao)\b/], ['acidente', /\b(?:acidente|colisao|capotamento|atropelad[oa]|bombeiros|afogamento|incendio)\b/],
  ],
  justica: [
    ['tribunal', /\b(?:tjmt?|tribunal de justica|trt|trf|stj|stf|desembargador(?:a|es)?|juiz(?:a|es)?|magistrad[oa]s?)\b/], ['decisao', /\b(?:liminar|condenad[oa]|condenacao|sentenca|habeas corpus|julgamento|absolvid[oa]|recurso|domiciliar)\b/],
    ['orgao', /\b(?:ministerio publico|mpmt|mpe|promotor(?:a|ia)?|defensoria|oab)\b/], ['juri', /\b(?:juri|tribunal do juri|reu|re|acao civil publica|acao penal)\b/],
  ],
  servicos: [
    ['vagas e concursos', /\b(?:vagas de emprego|vagas abertas|sine|concursos? publicos?|processo seletivo|inscric(?:ao|oes)|edital)\b/], ['saude', /\b(?:vacinac(?:ao|oes)|vacinas?|mutirao|upa|postos? de saude|hospita(?:l|is)|dengue|sus)\b/],
    ['educacao', /\b(?:matriculas?|volta as aulas|enem|sisu|bolsas? de estudo|calendario escolar|cursos? gratuitos?)\b/], ['pagamento', /\b(?:calendario de pagamento|ipva|iptu|inss|bolsa familia|13o|fgts|ser familia)\b/],
    ['tempo', /\b(?:previsao do tempo|inmet|alerta de (?:chuva|temporal|calor|baixa umidade)|onda de calor|frente fria)\b/], ['funcionamento', /\b(?:o que abre|o que fecha|horario de funcionamento|feriado|ponto facultativo|interdic(?:ao|oes)|falta de agua)\b/],
  ],
  esportes: [
    ['clube', /\b(?:cuiaba esporte clube|dourado|mixto|luverdense|operario varzea-?grandense|uniao de rondonopolis)\b/], ['futebol', /\b(?:futebol|campeonato|serie [abcd]|copa do brasil|copa verde|mato-grossense (?:sub|de futebol)|gols?|tecnico|escalacao|rodada)\b/],
    ['outros', /\b(?:corrida|atletas?|volei|basquete|futsal|judo|mma|natacao|maratona|jogos (?:escolares|abertos)|medalhas?|corrida de reis)\b/], ['palco', /\b(?:arena pantanal|dutrinha|ginasio|estadio)\b/],
  ],
  cultura: [
    ['palco', /\b(?:shows?|festiva(?:l|is)|teatro|cinema|exposic(?:ao|oes)|museu|orquestra|cineteatro)\b/], ['tradicao', /\b(?:siriri|cururu|rasqueado|viola de cocho|festa de sao benedito|lambadao|carnaval|festa junina|cavalhada)\b/],
    ['arte', /\b(?:musica|cantor(?:a)?|artistas?|escritor(?:a)?|livros?|danca|artesanato|gastronomia|culinaria)\b/], ['turismo', /\b(?:turismo|turistas?|chapada dos guimaraes|cachoeiras?|aguas quentes|nobres)\b/],
  ],
  brasil: [
    ['governo federal', /\b(?:governo federal|presidente da republica|planalto|ministr[oa]s?|ministerio d[aoe])\b/], ['tribunal', /\b(?:stf|stj|tse|supremo|pgr)\b/], ['congresso', /\b(?:congresso nacional|senado|camara dos deputados)\b/],
    ['nacional', /\b(?:em todo o pais|nacional|brasil|brasileir[oa]s)\b/],
  ],
};

/** Ordem de desempate: o assunto vence o lugar; Cuiabá antes do interior; Brasil só por último. */
const ORDEM_DESEMPATE: readonly Editoria[] = ['policia', 'justica', 'servicos', 'meio-ambiente', 'agro', 'esportes', 'politica', 'economia', 'cultura', 'cuiaba', 'interior', 'brasil'];

/** Órgãos, entidades e empresas que pesam na vida do estado. */
const EMPRESAS: Termos = [
  ['Governo de MT', /\b(?:governo d[eo] (?:estado de )?mato grosso|governo do estado|palacio paiaguas)\b/], ['Assembleia Legislativa', /\b(?:almt|assembleia legislativa)\b/], ['TJMT', /\b(?:tjmt|tribunal de justica)\b/],
  ['TCE-MT', /\b(?:tce|tribunal de contas)\b/], ['Ministério Público', /\b(?:mpmt|mpe|mpf|ministerio publico)\b/], ['TRE-MT', /\btre\b/], ['Prefeitura de Cuiabá', /\bprefeitura de cuiaba\b/], ['Prefeitura de Várzea Grande', /\bprefeitura de varzea grande\b/],
  ['Câmara de Cuiabá', /\bcamara (?:municipal )?de cuiaba\b/], ['Polícia Civil', /\bpolicia civil\b/], ['Polícia Militar', /\bpolicia militar\b/], ['Polícia Federal', /\bpolicia federal\b/], ['PRF', /\b(?:prf|policia rodoviaria federal)\b/],
  ['Corpo de Bombeiros', /\bbombeiros\b/], ['Sefaz-MT', /\bsefaz\b/], ['Detran-MT', /\bdetran\b/], ['Seduc-MT', /\bseduc\b/], ['Energisa', /\benergisa\b/], ['Águas Cuiabá', /\baguas cuiaba\b/], ['DAE-VG', /\bdae\b/],
  ['UFMT', /\bufmt\b/], ['Unemat', /\bunemat\b/], ['IFMT', /\bifmt\b/], ['Imea', /\bimea\b/], ['Famato', /\bfamato\b/], ['Aprosoja', /\baprosoja\b/], ['Fiemt', /\bfiemt\b/], ['Fecomércio', /\bfecomercio\b/],
  ['Amaggi', /\bamaggi\b/], ['JBS', /\bjbs\b/], ['Marfrig/MBRF', /\b(?:marfrig|mbrf|brf)\b/], ['Rumo', /\brumo logistica\b|\bferrovia da rumo\b/], ['Nova Rota do Oeste', /\bnova rota do oeste\b/], ['Cuiabá EC', /\bcuiaba esporte clube\b/], ['Mixto', /\bmixto\b/],
  ['STF', /\bstf\b/], ['Ibama', /\bibama\b/], ['Incra', /\bincra\b/], ['Funai', /\bfunai\b/], ['DNIT', /\bdnit\b/],
];

const ACAO_IMPACTO: Termos = [
  ['decisao', /\b(?:aprova|aprovou|aprovad[oa]|sanciona|veta|decreta|determina|suspende|libera|autoriza|proibe|derruba)\b/],
  ['inicio ou fim', /\b(?:comeca|inicia|inaugura|entrega|lanca|encerra|fecha|interdita|abre)\b/],
  ['aumento ou corte', /\b(?:aumenta|aumento|reajuste|reduz|reducao|corta|corte|sobe|cai|recorde)\b/],
  ['investimento', /\b(?:investimentos?|recursos|repasses?|licitacao|contrato|obra)\b/],
  ['sancao', /\b(?:multa|condena|condenad[oa]|investiga|investigacao|operacao|prende|preso|denuncia|afasta)\b/],
  ['emergencia', /\b(?:emergencia|calamidade|alerta|surto|mortes?|mort[oa]s?|feridos?|desabrigados)\b/],
  ['prazo', /\b(?:prazo|inscric(?:ao|oes)|ultimo dia|calendario|vagas|ate o dia)\b/],
];
const NUMEROS = /\b(?:r\$\s?\d|us\$\s?\d|\d+(?:[.,]\d+)?\s?%|\d+(?:[.,]\d+)?\s?(?:mil|milhao|milhoes|bilhao|bilhoes))/;

const OPORTUNIDADE: Termos = [
  ['servico', /\b(?:inscric(?:ao|oes)|vagas|edital|concurso|calendario|mutirao|vacinacao|matriculas?)\b/],
  ['operacao_policial', /\b(?:operacao|mandados?|pres[oa]s?|apreensao|flagrante)\b/],
  ['decisao_judicial', /\b(?:stf|stj|tjmt|juiz(?:a)?|desembargador(?:a)?|liminar|condenad[oa]|julgamento)\b/],
  ['decisao_de_governo', /\b(?:decreto|sanciona|portaria|lei|projeto de lei|veto|licitacao)\b/],
  ['obra', /\b(?:obras?|pavimentacao|duplicacao|inaugura(?:cao)?)\b/],
  ['economia', /\b(?:reajuste|preco|icms|empregos?|exportac(?:ao|oes)|faturamento)\b/],
  ['safra', /\b(?:safra|colheita|plantio|soja|milho|arroba)\b/],
  ['evento', /\b(?:festival|feira|show|exposicao|campeonato|corrida)\b/],
  ['estudo', /\b(?:pesquisa|estudo|levantamento|relatorio|ranking|censo|ibge)\b/],
  ['emergencia', /\b(?:temporal|alagamento|queimadas?|incendio|acidente|surto)\b/],
];
const SEGMENTO: Termos = [
  ['agro', /\b(?:soja|milho|algodao|gado|safra|agronegocio|frigorificos?)\b/],
  ['seguranca publica', /\b(?:policia|preso|presa|homicidio|trafico|operacao)\b/],
  ['poder publico', /\b(?:governador|prefeito|deputados?|vereador(?:es)?|assembleia|camara|secretaria)\b/],
  ['justica', /\b(?:tribunal|juiz|juiza|justica|ministerio publico)\b/],
  ['saude', /\b(?:hospita(?:l|is)|saude|vacina|dengue|upa)\b/],
  ['educacao', /\b(?:escolas?|universidade|alunos|professores|ensino)\b/],
  ['infraestrutura', /\b(?:rodovia|ferrovia|obra|energia|agua|transporte)\b/],
  ['esporte', /\b(?:futebol|campeonato|atleta|estadio)\b/],
  ['cultura e turismo', /\b(?:show|festival|turismo|museu|teatro)\b/],
];

const PORTUGUES = /\b(?:que|nao|para|com|uma|dos|das|mais|tambem|pelo|pela|sao|esta)\b/g;
const MENCAO_BRASIL = /\b(?:brasil|brasileir[oa]s?|no pais|reais|r\$)\b/;

function diasDesde(publishedAt: string | null, now: Date): number | null {
  if (!publishedAt) return null;
  const t = Date.parse(publishedAt);
  if (!Number.isFinite(t)) return null;
  return Math.max(0, (now.getTime() - t) / 86_400_000);
}

function faixaDe(n: number): FaixaNota { return n >= 80 ? 'alta' : n >= 60 ? 'relevante' : n >= 40 ? 'monitoramento' : 'descarte'; }

export function notaEditorial(item: ItemParaNota, fonte: FonteParaNota | undefined, now: Date): NotaEditorial {
  const titulo = semAcento(item.title ?? '');
  const corpo = semAcento((item.text ?? '').slice(0, 6000));
  const tudo = `${titulo}\n${corpo}`;

  // 1. Ligação com Mato Grosso (30): direta no título vale mais; fonte só local garante uma base; indireto soma pouco.
  const locTitulo = termosMT(item.title ?? '');
  const locTudo = [...new Set([...locTitulo, ...termosMT((item.text ?? '').slice(0, 6000))])];
  const ind = achados(INDIRETOS, tudo);
  const fonteLocal = isPortalTopic({ title: item.title ?? '', text: item.text ?? '', sourceId: item.sourceId, url: item.url }) && FONTES_LOCAIS.has(item.sourceId);
  let loc = 0;
  if (locTitulo.length) loc = locTudo.length >= 2 ? 30 : 24;
  else if (locTudo.length >= 2) loc = fonteLocal ? 24 : 20;
  else if (fonteLocal) loc = 18;
  else if (locTudo.length === 1) loc = 12;
  loc = loc === 0 ? Math.min(10, ind.length * 5) : Math.min(30, loc + Math.min(6, ind.length * 3));
  const local: CriterioNota = { pontos: loc, max: 30, sinais: [...locTitulo.map((x) => `${x} (título)`), ...locTudo.filter((x) => !locTitulo.includes(x)), ...(fonteLocal ? ['fonte local'] : []), ...ind.map((x) => `indireto: ${x}`)] };

  // 2. Editorias (20): força da editoria principal; até 2 secundárias.
  const forca = (Object.keys(POR_EDITORIA) as Editoria[]).map((ed) => {
    const t = achados(POR_EDITORIA[ed], titulo); const c = achados(POR_EDITORIA[ed], corpo).filter((x) => !t.includes(x));
    return { ed, pts: t.length * 3 + c.length, termos: [...t, ...c] };
  });
  const prefFonte = fonte?.editorias ?? [];
  const ordem = (ed: Editoria) => (prefFonte.includes(ed) ? -10 + prefFonte.indexOf(ed) : 0) + ORDEM_DESEMPATE.indexOf(ed);
  forca.sort((a, b) => b.pts - a.pts || ordem(a.ed) - ordem(b.ed));
  const top = forca[0]!;
  const editoria: Editoria = top.pts > 0 ? top.ed : (prefFonte[0] ?? 'cuiaba');
  const secundarias = forca.filter((f) => f.ed !== editoria && f.pts >= 2).slice(0, 2).map((f) => f.ed);
  const edPts = top.pts >= 6 ? 20 : top.pts >= 4 ? 16 : top.pts === 3 ? 12 : top.pts === 2 ? 8 : top.pts === 1 ? 4 : 0;
  const editorias: CriterioNota = { pontos: edPts, max: 20, sinais: top.pts > 0 ? [`${editoria}: ${top.termos.join(', ')}`, ...secundarias.map((s) => `secundária ${s}`)] : ['nenhum termo de editoria; editoria da fonte'] };

  // 3. Impacto (20): empresa relevante, ação de impacto, números.
  const empresas = [...new Set(achados(EMPRESAS, tudo))];
  const acoes = achados(ACAO_IMPACTO, tudo);
  const temNumero = NUMEROS.test(tudo);
  const imp = Math.min(20, (empresas.length ? Math.min(10, 6 + (empresas.length - 1) * 2) : 0) + Math.min(8, acoes.length * 4) + (temNumero ? 4 : 0));
  const impacto: CriterioNota = { pontos: imp, max: 20, sinais: [...empresas.map((e) => `envolve: ${e}`), ...acoes.map((a) => `ação: ${a}`), ...(temNumero ? ['números (R$, %, milhões)'] : [])] };

  // 4. Novidade (15): idade na fonte; duplicata zera.
  const dias = diasDesde(item.publishedAt, now);
  const duplicada = (item.findings ?? []).includes('duplicate');
  const nov = duplicada ? 0 : dias === null ? 8 : dias <= 2 ? 15 : dias <= 7 ? 11 : dias <= 30 ? 6 : 2;
  const novidade: CriterioNota = { pontos: nov, max: 15, sinais: [duplicada ? 'duplicata de outra matéria' : dias === null ? 'sem data na fonte' : `${Math.floor(dias)} dia(s) desde a publicação`] };

  // 5. Brasil (10): exterior não zera.
  let host = fonte?.host ?? '';
  try { host = host || new URL(item.url).host; } catch { /* url inválida: sem host */ }
  const pt = (tudo.match(PORTUGUES) ?? []).length >= 3;
  const br = host.endsWith('.br') || pt;
  const pais: PaisNota = br ? 'BR' : host ? 'exterior' : 'indefinido';
  const bra = br ? 10 : MENCAO_BRASIL.test(tudo) ? 7 : 3;
  const brasil: CriterioNota = { pontos: bra, max: 10, sinais: [br ? (host.endsWith('.br') ? 'domínio .br' : 'texto em português') : bra === 7 ? 'exterior com efeito no Brasil' : 'exterior'] };

  // 6. Fonte (5): prioridade da fila; especializada não é requisito.
  const p = fonte?.prioridade;
  const fon = p === undefined ? 2 : p <= 1 ? 5 : p <= 2.5 ? 4 : p <= 3 ? 3 : 1;
  const fonteC: CriterioNota = { pontos: fon, max: 5, sinais: [p === undefined ? 'fonte fora do cadastro' : `prioridade ${p}`] };

  const nota = Math.max(0, Math.min(100, loc + edPts + imp + nov + bra + fon));
  const faixa = faixaDe(nota);
  const provisoria = item.acesso === 'via-provedor' || (item.text ?? '').trim().length < 300;
  const antiga = dias !== null && dias > 7;
  const proposta: PropostaNota = faixa === 'alta' ? (provisoria || antiga || duplicada ? 'revisao' : 'reentrada') : faixa === 'relevante' ? 'revisao' : faixa === 'monitoramento' ? 'monitorar' : 'descartar';
  const oportunidade = achados(OPORTUNIDADE, tudo)[0] ?? 'noticia';
  const segmento = achados(SEGMENTO, tudo)[0] ?? 'geral';
  const tags = [...new Set([...locTudo, ...ind, ...top.termos])].slice(0, 10);
  const criterios = { local, editorias, impacto, novidade, brasil, fonte: fonteC };
  const justificativa = (Object.entries(criterios) as Array<[string, CriterioNota]>)
    .map(([k, c]) => `${k} ${c.pontos}/${c.max}${c.sinais.length ? ` (${c.sinais.slice(0, 4).join('; ')})` : ''}`)
    .join(' · ') + `${provisoria ? ' · provisória: só título e trecho' : ''}${antiga ? ' · antiga: mais de 7 dias' : ''}`;
  return { versao: NOTA_VERSAO, nota, faixa, proposta, provisoria, antiga, editoria, secundarias, tags, empresas, pais, segmento, oportunidade, criterios, justificativa };
}
