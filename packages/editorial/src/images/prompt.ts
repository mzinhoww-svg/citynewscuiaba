import { ALT_PREFIX } from '../publishable';
import { ILLUSTRATION_PALETTE } from './palette';

/**
 * Prompt SEGURO da ilustração conceitual (ADR-018). A manchete NUNCA entra no prompt: dela só se extraem conceitos de uma lista
 * fechada (lavoura, estrada, escola...), cada um com um motivo visual genérico. Nome de empresa, pessoa, produto ou marca que esteja na
 * manchete não chega ao modelo de imagem, então não há como ele desenhar logotipo, rosto conhecido ou produto real a partir dela.
 * O texto alternativo (pt-BR) descreve a cena e não cita IA, modelo ou ferramenta (D09; o gate `checkImage` confere).
 */

export const ILLUSTRATION_PROMPT_VERSION = 'ln-illustration/1';

export interface IllustrationMotif {
  /** motivo visual para o prompt (inglês: os modelos de imagem seguem melhor) */
  en: string;
  /** a mesma cena descrita para o texto alternativo */
  pt: string;
}

/** Conceitos reconhecidos na manchete (sem acento, minúsculas). Ordem = prioridade. */
const CONCEPTS: readonly { re: RegExp; motif: IllustrationMotif }[] = [
  { re: /\b(soja|milho|algodao|safra|colheita|plantio|lavouras?|agro(negocio)?|produtor(es)?)\b/, motif: { en: 'geometric rows of crops under a large abstract sun', pt: 'fileiras geométricas de lavoura sob um sol abstrato' } },
  { re: /\b(gado|boi|pecuaria|arroba|frigorificos?|carne)\b/, motif: { en: 'rolling pasture hills with a simple fence line', pt: 'colinas de pasto com uma cerca simples' } },
  { re: /\b(rodovias?|br-?\d{3}|mt-?\d{3}|estradas?|transito|onibus|brt|duplicacao|pedagio)\b/, motif: { en: 'an abstract curving road crossing flat terrain', pt: 'estrada abstrata em curva cruzando terreno plano' } },
  { re: /\b(chuvas?|temporal|alagamentos?|calor|umidade|seca|estiagem|frente fria|clima)\b/, motif: { en: 'layered clouds, rain lines and a low sun in flat shapes', pt: 'nuvens em camadas, linhas de chuva e um sol baixo' } },
  { re: /\b(pantanal|queimadas?|desmatamento|rios?|cachoeiras?|chapada|ambiental)\b/, motif: { en: 'a wetland horizon with water bands and palm shapes', pt: 'horizonte alagado com faixas de água e palmeiras' } },
  { re: /\b(saude|hospita(l|is)|vacina(s|cao)?|dengue|upa|medic[oa]s?)\b/, motif: { en: 'an abstract cross-shaped pattern with soft circles', pt: 'padrão abstrato em forma de cruz com círculos suaves' } },
  { re: /\b(escolas?|educacao|alunos?|professores|universidade|enem|matriculas?)\b/, motif: { en: 'open books and geometric pencils in balance', pt: 'livros abertos e lápis geométricos em equilíbrio' } },
  { re: /\b(vagas?|empregos?|concursos?|inscricoes|edital)\b/, motif: { en: 'a stack of forms with check marks', pt: 'pilha de formulários com marcas de conferência' } },
  { re: /\b(justica|tribunal|lei|leis|juiz|juiza|stf|liminar|condenad[oa]|policia|operacao|pres[oa]s?)\b/, motif: { en: 'a shield, stacked documents and a balance scale', pt: 'escudo, documentos empilhados e uma balança' } },
  { re: /\b(deputad[oa]s?|vereador(es|a)?|prefeit[oa]|governador(a)?|senado|assembleia|camara|eleicoes)\b/, motif: { en: 'an abstract public building with columns and steps', pt: 'prédio público abstrato com colunas e degraus' } },
  { re: /\b(futebol|campeonato|jogo|atletas?|corrida|serie [abcd]|gols?)\b/, motif: { en: 'an abstract sports field seen from above', pt: 'campo esportivo abstrato visto de cima' } },
  { re: /\b(shows?|festival|musica|teatro|cinema|carnaval|exposicao|cultura)\b/, motif: { en: 'a stage with geometric light beams', pt: 'palco com feixes de luz geométricos' } },
  { re: /\b(precos?|inflacao|icms|impostos?|comercio|industrias?|investimentos?|economia|faturamento)\b/, motif: { en: 'a rising bar chart with abstract growth arrows', pt: 'gráfico de barras ascendente com setas de crescimento' } },
];

const CIDADE: IllustrationMotif = { en: 'a flat city skyline under a large warm sun', pt: 'silhueta de cidade sob um sol grande' };
/** Motivo padrão de cada editoria (as de @ln/contracts), usado quando a manchete não traz conceito reconhecido. */
const BY_EDITORIA: Record<string, IllustrationMotif> = {
  cuiaba: CIDADE,
  interior: CONCEPTS[2]!.motif,
  'meio-ambiente': CONCEPTS[4]!.motif,
  politica: CONCEPTS[9]!.motif,
  economia: CONCEPTS[12]!.motif,
  agro: CONCEPTS[0]!.motif,
  policia: CONCEPTS[8]!.motif,
  justica: CONCEPTS[8]!.motif,
  servicos: CONCEPTS[7]!.motif,
  esportes: CONCEPTS[10]!.motif,
  cultura: CONCEPTS[11]!.motif,
  brasil: { en: 'a stylized map grid with connected points', pt: 'malha de mapa estilizada com pontos ligados' },
};
const GENERIC: IllustrationMotif = { en: 'abstract interlocking geometric shapes around a single dot', pt: 'formas geométricas entrelaçadas em volta de um ponto' };

const normalize = (s: string): string => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Até `max` motivos: primeiro os conceitos da manchete (na ordem de prioridade), depois o da editoria; sem repetição. */
export function illustrationMotifs(input: { headline: string; editoria: string }, max = 2): IllustrationMotif[] {
  const h = normalize(input.headline);
  const out: IllustrationMotif[] = [];
  for (const c of CONCEPTS) {
    if (out.length >= max) break;
    if (c.re.test(h) && !out.includes(c.motif)) out.push(c.motif);
  }
  const ed = BY_EDITORIA[input.editoria] ?? GENERIC;
  if (out.length < max && !out.includes(ed)) out.push(ed);
  return out;
}

/** Regras de conteúdo que vão em TODO prompt (ADR-018). Exportadas para o teste conferir que nunca somem. */
export const ILLUSTRATION_PROHIBITIONS = [
  'no people, no human figures, no faces, no hands, no silhouettes of identifiable persons',
  'no company logos, brand marks, trademarks, mascots or real commercial products',
  'no text, letters, numbers, words, captions, watermarks or signage of any kind',
  'no flags, no real landmarks, not a photograph, not a documentary or news scene',
] as const;

export function buildIllustrationPrompt(input: { headline: string; editoria: string }): string {
  const p = ILLUSTRATION_PALETTE;
  const subject = illustrationMotifs(input).map((m) => m.en).join(', together with ');
  return [
    'Flat editorial illustration for the header of a regional news article, wide 16:9 landscape composition.',
    `Subject: ${subject}, as a calm conceptual scene.`,
    'Style: flat vector-like shapes, clean geometric forms, soft flat shading, generous negative space, minimal detail, no photorealism, no 3D render.',
    `Color palette strictly limited to deep ink blue ${p.primary} as the dominant background, green ${p.secondary}, mist ${p.mint}, warm orange red ${p.signal}, near-black ${p.black} and white ${p.white}.`,
    `Strict rules: ${ILLUSTRATION_PROHIBITIONS.join('; ')}.`,
  ].join(' ');
}

/** Texto alternativo descritivo em português, com o prefixo "Ilustração conceitual: " e sem citar IA/ferramenta (D09). */
export function buildIllustrationAlt(input: { headline: string; editoria: string }): string {
  const scene = illustrationMotifs(input).map((m) => m.pt).join(' e ');
  return `${ALT_PREFIX}${scene}, em traço plano nos tons azul-escuro, verde e laranja.`;
}
