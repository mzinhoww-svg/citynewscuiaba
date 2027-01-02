// Fontes novas aprovadas por decisão registrada do proprietário, habilitadas na subida do worker pelo MESMO caminho do Studio
// (reviewSource + setSourceEnabled, via enableSources): mesmas recusas (revisor ≠ pesquisador, paywall/login, elegibilidade), auditoria
// gravada. Só age sobre fonte que NUNCA teve estado no CMS: uma fonte que alguém revisou, desabilitou ou mudou no Studio fica como está.
// Idempotente: na subida seguinte a fonte já tem estado e é ignorada.
import type { EditorialStore } from '@ln/editorial';
import { SEED_SOURCES, SourceRegistry, sourceFingerprint } from '@ln/editorial';
import { enableSources, type SourcesEnableRow } from './sources-enable';

export interface AprovacaoFontes {
  decisao: string; revisor: string; nota: string; em: string; ids: readonly string[];
  /** Refaz a revisão de fonte que estava HABILITADA e cuja revisão perdeu a validade só porque o cadastro mudou (fingerprint). Fonte desligada no Studio continua desligada. */
  reRevisar?: boolean;
}

/** CN-01 (01/01/2027): lista inicial de fontes do CityNews. */
export const APROVACOES: readonly AprovacaoFontes[] = [
  {
    decisao: 'CN-01',
    revisor: 'proprietario-pr-citynews',
    nota: 'CN-01: lista proposta no PR de criação do CityNews; passa a valer quando o proprietário mescla o PR. Feeds lidos em 01/01/2027, com robots liberado, sem login e sem paywall. Ficam fora do automático: MidiaNews, FolhaMax e Aprosoja MT (só mapa do site, sem feed).',
    em: '2027-01-01T22:00:00Z',
    ids: [
      'prefeitura-varzea-grande', 'ifmt', 'hnt', 'rdnews', 'o-documento', 'so-noticias', 'circuito-mt', 'primeira-pagina',
      'muvuca-popular', 'noticias-agricolas', 'agencia-brasil', 'camara-noticias', 'senado-noticias',
    ],
  },
];

export async function aplicarAprovacoes(store: EditorialStore, aprovacoes: readonly AprovacaoFontes[] = APROVACOES, registry = new SourceRegistry(SEED_SOURCES)): Promise<SourcesEnableRow[]> {
  const out: SourcesEnableRow[] = [];
  for (const a of aprovacoes) {
    const novas: string[] = [];
    for (const id of a.ids) {
      if (!registry.get(id)) { out.push({ sourceId: id, outcome: 'refused', reason: 'fonte não está no cadastro' }); continue; }
      const st = await store.getSourceState(id);
      if (st) {
        // Já tem estado no CMS: decisão humana prevalece, salvo revisão vencida só por mudança de cadastro numa fonte que seguia habilitada.
        const vencida = a.reRevisar && st.enabled && st.review && st.review.fingerprint !== sourceFingerprint(registry.get(id)!);
        if (!vencida) continue;
      }
      novas.push(id);
    }
    if (!novas.length) continue;
    out.push(...await enableSources(store, { reviewer: a.revisor, note: a.nota, at: new Date(a.em), apply: true, ids: novas }, registry));
  }
  return out;
}
