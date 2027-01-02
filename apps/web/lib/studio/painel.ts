// Resumo do dia na abertura do painel: o que foi ao ar, a saúde da redação automática, audiência, custo, pedidos comerciais e agenda.
// Cada bloco é lido à parte: a falha de um vira "indisponível" só nele, e nenhum número é estimado.
import { and, count, desc, gte, inArray, sql } from 'drizzle-orm';
import { schema } from '@ln/db';
import { monthKey, readMonthSpend, isUncappedMonth, type SqlDatabase } from '@ln/modelops';
import { buildReport } from '@ln/analytics';
import type { Db } from '@ln/auth';
import type { FactoryHealth } from '@ln/workers/factory-health';
import { PgAggregateStore } from '@/app/api/_lib/analytics';
import { statusDaFabrica } from '@/app/api/_lib/status-fabrica';
import { budgetConfig } from '@/app/api/_lib/orcamento';
import type { Deps } from '@/app/api/_lib/deps';

const TZ = 'America/Cuiaba';
const NO_AR = ['publicado', 'corrigido'] as const;

/** Data (AAAA-MM-DD) em Cuiabá. */
export const diaCuiaba = (at: Date): string => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at);

/** Os últimos `n` dias em Cuiabá, do mais antigo para hoje. */
export function ultimosDias(at: Date, n: number): string[] {
  const hoje = Date.parse(`${diaCuiaba(at)}T12:00:00Z`);
  return Array.from({ length: n }, (_, i) => new Date(hoje - (n - 1 - i) * 86_400_000).toISOString().slice(0, 10));
}

export interface Publicadas { porDia: { data: string; n: number }[]; porEditoria: { slug: string; n: number }[]; hoje: number; ontem: number; semana: number }

/** Completa os dias e editorias sem matéria com zero: o buraco na cobertura também é informação. */
export function montarPublicadas(linhas: readonly { data: string; editoria: string; n: number }[], dias: readonly string[], editorias: readonly string[]): Publicadas {
  const porDia = dias.map((data) => ({ data, n: linhas.filter((l) => l.data === data).reduce((t, l) => t + l.n, 0) }));
  const porEditoria = editorias.map((slug) => ({ slug, n: linhas.filter((l) => l.editoria === slug && dias.includes(l.data)).reduce((t, l) => t + l.n, 0) })).sort((a, b) => b.n - a.n);
  return { porDia, porEditoria, hoje: porDia.at(-1)?.n ?? 0, ontem: porDia.at(-2)?.n ?? 0, semana: porDia.reduce((t, d) => t + d.n, 0) };
}

export async function lerPublicadas(db: Db, at: Date, editorias: readonly string[]): Promise<Publicadas> {
  const dias = ultimosDias(at, 7);
  const a = schema.articles;
  const data = sql<string>`to_char(${a.publicadoEm} AT TIME ZONE 'America/Cuiaba', 'YYYY-MM-DD')`;
  const linhas = await db
    .select({ data, editoria: a.editoria, n: count() })
    .from(a)
    .where(and(inArray(a.status, [...NO_AR]), gte(a.publicadoEm, new Date(`${dias[0]}T04:00:00Z`))))
    .groupBy(sql`1`, a.editoria);
  return montarPublicadas(linhas.map((l) => ({ data: l.data, editoria: String(l.editoria), n: Number(l.n) })), dias, editorias);
}

export interface UltimaMateria { id: string; slug: string; titulo: string; editoria: string; publicadoEm: Date | null }
export async function lerUltimas(db: Db, limite = 6): Promise<UltimaMateria[]> {
  const a = schema.articles;
  const r = await db.select({ id: a.id, slug: a.slug, titulo: a.titulo, editoria: a.editoria, publicadoEm: a.publicadoEm }).from(a).where(inArray(a.status, [...NO_AR])).orderBy(desc(a.publicadoEm)).limit(limite);
  return r.map((x) => ({ ...x, editoria: String(x.editoria) }));
}

export interface Custo { usadoMicro: number; tetoMicro: number | null }
export async function lerCusto(db: Db, at: Date): Promise<Custo> {
  const mes = monthKey(at);
  const s = await (db as unknown as SqlDatabase).transaction((tx) => readMonthSpend(tx, mes));
  return { usadoMicro: s.totalMicro, tetoMicro: isUncappedMonth(mes) ? null : budgetConfig(at).capMicro };
}

/** Visitas dos últimos 7 dias pela contagem própria; null quando não há dado (nunca zero falso). */
export async function lerVisitas(db: Db, at: Date): Promise<number | null> {
  const dias = ultimosDias(at, 7); const from = dias[0]!; const to = dias.at(-1)!;
  return buildReport(await new PgAggregateStore(db).rows(from, to), { from, to, fetchedAt: at.toISOString() }).totalViews;
}

export type SaudeDaRedacao = Pick<FactoryHealth, 'motivos' | 'ultimaRodadaEm' | 'ultimaPublicacaoEm'> & { estado: FactoryHealth['estado'] | 'indisponivel' };

const ESTADO: Record<SaudeDaRedacao['estado'], { rotulo: string; tom: 'success' | 'warning' | 'danger' | 'neutral' }> = {
  ok: { rotulo: 'Publicando', tom: 'success' }, pausada: { rotulo: 'Pausada', tom: 'neutral' }, alerta: { rotulo: 'Pede atenção', tom: 'warning' },
  atrasada: { rotulo: 'Parada', tom: 'danger' }, nunca: { rotulo: 'Ainda não rodou', tom: 'neutral' }, indisponivel: { rotulo: 'Sem leitura', tom: 'neutral' },
};
const MOTIVO: Record<string, string> = {
  atrasada: 'Nenhuma rodada boa no prazo esperado. Confira o worker.', nunca: 'O worker ainda não fez a primeira rodada.', pausada: 'A pausa foi ligada na configuração.',
  portal_desligado: 'A publicação no portal está desligada.', nao_configurada: 'Falta configuração da fábrica no servidor.', falha: 'A última rodada falhou.',
  tudo_bloqueado: 'As últimas rodadas barraram todas as matérias.', rodada_interrompida: 'A última rodada parou no meio.', orcamento_alerta: 'O gasto do mês está perto do teto.',
  orcamento_esgotado: 'O teto de gasto do mês acabou.', sem_modelo: 'Nenhum provedor de texto disponível.',
};
export const estadoDaRedacao = (s: SaudeDaRedacao) => ({ ...ESTADO[s.estado], motivos: [...new Set(s.motivos)].map((m) => MOTIVO[m] ?? m) });

export interface Painel { publicadas: Publicadas | null; ultimas: UltimaMateria[] | null; custo: Custo | null; visitas7d: number | null; redacao: SaudeDaRedacao }

const ouNulo = async <T>(p: Promise<T>): Promise<T | null> => { try { return await p; } catch { return null; } };

export async function lerPainel(deps: Deps | null, at: Date, editorias: readonly string[]): Promise<Painel> {
  const sem: SaudeDaRedacao = { estado: 'indisponivel', motivos: [], ultimaRodadaEm: null, ultimaPublicacaoEm: null };
  if (!deps) return { publicadas: null, ultimas: null, custo: null, visitas7d: null, redacao: sem };
  const [publicadas, ultimas, custo, visitas7d, redacao] = await Promise.all([
    ouNulo(lerPublicadas(deps.db, at, editorias)), ouNulo(lerUltimas(deps.db)), ouNulo(lerCusto(deps.db, at)), ouNulo(lerVisitas(deps.db, at)),
    ouNulo(statusDaFabrica(deps).then((r) => r.json() as Promise<SaudeDaRedacao>)),
  ]);
  return { publicadas, ultimas, custo, visitas7d, redacao: redacao ? { ...sem, ...redacao, motivos: redacao.motivos ?? [] } : sem };
}
