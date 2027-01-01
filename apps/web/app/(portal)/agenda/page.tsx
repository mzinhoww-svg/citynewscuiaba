import type { Metadata } from 'next';
import Link from 'next/link';
import { WithSidebar } from '../_components/Sidebar';
import { EventRow } from '../_components/EventRow';
import { PaginaLd } from '../_components/PaginaLd';
import { AdSlot } from '../_components/ui';
import { eventWhere, isUpcoming, noon } from '../_lib/events';
import { formatDate } from '../_lib/format';
import { editoriaName } from '../_lib/editorias';
import { Abertura, CampoLista, Colunas, Controles, TopoSecao } from '../_components/secao/Secao';
import { casaFiltro, facetas, hrefFiltro, lerFiltro, temFiltro, type FiltroAgenda } from '../_lib/agenda-filtros';
import { getSource } from '../_lib/source';
import { robotsDoFiltro } from '../_lib/lista-vazia';
import { metadadosPagina } from '../_seo/paginas';
import type { EventItem } from '../_lib/types';
import { EstadoErro, EstadoVazio, Indicador, LinhaDeIndicadores, SegmentadoLinks } from '@ln/ui';
import { diaSP } from '../_lib/dia-sp';


// Dinâmica: a fonte api lê com cache 'no-store'; com revalidate o Next congelaria no build a cópia sem API ("Page changed from static to dynamic at runtime").
export const dynamic = 'force-dynamic';
export async function generateMetadata({ searchParams }: { searchParams: Promise<AgendaBusca> }): Promise<Metadata> {
  const sp = await searchParams;
  const base = await metadadosPagina({
    title: 'Agenda de eventos em Cuiabá e Mato Grosso',
    description: 'Shows, feiras, festas, corridas e eventos do agro em Cuiabá, Várzea Grande e no interior de Mato Grosso, com data, local e link da fonte.',
    path: '/agenda',
  });
  return { ...base, ...robotsDoFiltro([sp.filtro, sp.regiao, sp.cidade, sp.mes, sp.segmento]) };
}

const TITULO = 'Agenda';
const LEAD = 'O que vem por aí em Cuiabá, Várzea Grande e no interior de Mato Grosso, com data, local e link da fonte.';
const TRILHA = [{ label: TITULO }];

interface AgendaBusca {
  filtro?: string;
  regiao?: string;
  cidade?: string;
  mes?: string;
  segmento?: string;
}

/** Rótulo de mês do filtro: "2026-12" -> "Dez 2026". */
const rotuloMes = (mes: string) => `${formatDate(noon(`${mes}-01`), { month: 'short' }).replace('.', '').replace(/^./, (c) => c.toUpperCase())} ${mes.slice(0, 4)}`;

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** "em 15 dias", "amanhã", "hoje" ou "em andamento", em dias de Cuiabá. */
function faltam(inicio: string, agora: Date): string {
  const n = Math.round((Date.parse(noon(inicio.slice(0, 10))) - Date.parse(noon(diaSP(agora.toISOString())))) / 86_400_000);
  return n < 0 ? 'em andamento' : n === 0 ? 'hoje' : n === 1 ? 'amanhã' : `em ${n} dias`;
}
const nomeMes = (m: string) => formatDate(noon(`${m}-01`), { month: 'long', year: 'numeric' });

/** Eventos em grupos de mês, na ordem em que vieram. */
function PorMes({ eventos }: { eventos: EventItem[] }) {
  const grupos = new Map<string, EventItem[]>();
  for (const e of eventos) { const m = e.startsAt.slice(0, 7); grupos.set(m, [...(grupos.get(m) ?? []), e]); }
  return (
    <>
      {[...grupos].map(([m, evs]) => (
        <div key={m} className="sec-grupo">
          <h3 className="sec-grupo__t">{cap(nomeMes(m))} <span>({evs.length})</span></h3>
          <ul className="lnk-lista-camp">{evs.map((e) => <EventRow key={e.slug} ev={e} ln nivel={4} />)}</ul>
        </div>
      ))}
    </>
  );
}

/** Agenda no padrão das cinco seções: números, colunas por mês (que também filtram), controles e lista por mês. */
async function AgendaLn({ atual }: { atual: AgendaBusca }) {
  const list = await getSource().listEvents();
  const all = list.items.filter((e) => e.status === 'validado').sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const opcoes = facetas(all);
  const f = lerFiltro(atual, opcoes);
  const now = new Date();
  const ld = (itens: EventItem[]) => <PaginaLd tipo="CollectionPage" nome={TITULO} descricao={LEAD} path="/agenda" trilha={TRILHA} itens={itens.map((e) => ({ nome: e.title, path: `/agenda/${encodeURIComponent(e.slug)}` }))} />;
  if (list.unavailable) {
    return (
      <>
        {ld([])}
        <EstadoErro href={hrefFiltro(f, {})}>
          <strong>Não conseguimos carregar a agenda agora.</strong> A agenda não respondeu. Isso não significa que não haja eventos: tente novamente em instantes.
        </EstadoErro>
      </>
    );
  }
  const escolhidos = all.filter((e) => casaFiltro(e, f));
  const proximos = escolhidos.filter((e) => isUpcoming(e, now));
  const passados = escolhidos.filter((e) => !isUpcoming(e, now)).reverse();
  const futuros = all.filter((e) => isUpcoming(e, now));
  const em30 = futuros.filter((e) => Date.parse(noon(e.startsAt)) - now.getTime() <= 30 * 86_400_000).length;
  const conta = (x: FiltroAgenda) => all.filter((e) => casaFiltro(e, x)).length;
  const op = <T extends string>(lista: T[], chave: keyof FiltroAgenda, rotulo: (v: T) => string) =>
    lista.map((v) => ({ valor: v as string, rotulo: rotulo(v), n: conta({ ...f, [chave]: v }) })).filter((x) => x.n > 0 || f[chave] === x.valor);
  const cidades = op(opcoes.cidades, 'cidade', (c) => c);
  const paisDe = (c: string) => opcoes.paisDaCidade[c] ?? 'Outros locais';
  const paises = [...new Set(cidades.map((c) => paisDe(c.valor)))].sort((x, y) => (x === 'Brasil' ? -1 : y === 'Brasil' ? 1 : x.localeCompare(y, 'pt-BR')));
  const campos = [f.mes, f.segmento, f.modalidade, f.cidade].filter(Boolean).length;
  // Doze meses a partir do atual (ou do mês escolhido, se já passou): a janela em que a agenda é usada.
  const mesAtual = diaSP(now.toISOString()).slice(0, 7);
  const inicio = f.mes && f.mes < mesAtual ? f.mes : mesAtual;
  const doze = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(Number(inicio.slice(0, 4)), Number(inicio.slice(5)) - 1 + i, 1)).toISOString().slice(0, 7));
  const temMes = doze.map((m) => conta({ ...f, mes: m }));

  return (
    <>
      {ld([...proximos, ...passados])}
      {all.length ? (
        <>
          <Abertura resposta={futuros[0] ? {
            rotulo: 'Próximo evento', numero: formatDate(noon(futuros[0].startsAt), { day: 'numeric' }), antes: formatDate(noon(futuros[0].startsAt), { month: 'short' }).replace('.', ''),
            titulo: <Link href={`/agenda/${encodeURIComponent(futuros[0].slug)}`}>{futuros[0].title}</Link>,
            apoio: [eventWhere(futuros[0]), faltam(futuros[0].startsAt, now)].filter(Boolean).join(', '),
          } : null}>
          <LinhaDeIndicadores rotulo="Números da agenda">
            <Indicador rotulo="Próximos eventos" valor={String(futuros.length)} />
            <Indicador rotulo="Em 30 dias" valor={String(em30)} />
            <Indicador rotulo="Em Cuiabá" valor={String(futuros.filter((e) => e.city === 'Cuiabá').length)} />
            <Indicador rotulo="Outras cidades" valor={String(futuros.filter((e) => e.city && e.city !== 'Cuiabá').length)} />
          </LinhaDeIndicadores>
          </Abertura>
          <Controles
            rotulo="Filtros da agenda"
            testId="agenda-filtros"
            acao="/agenda"
            ocultos={{ regiao: f.regiao }}
            ativos={campos}
            abas={opcoes.regioes.length > 1 || f.regiao ? (
              <SegmentadoLinks
                rotulo="Região"
                ativa={f.regiao ?? 'todos'}
                abas={[{ id: 'todos', rotulo: 'Todos', contagem: conta({ ...f, regiao: undefined }) }, ...opcoes.regioes.map((r) => ({ id: r as string, rotulo: r === 'brasil' ? 'Brasil' : 'Exterior', contagem: conta({ ...f, regiao: r }) }))]}
                hrefs={{ todos: hrefFiltro(f, { regiao: undefined }), brasil: hrefFiltro(f, { regiao: 'brasil' }), exterior: hrefFiltro(f, { regiao: 'exterior' }) }}
              />
            ) : undefined}
            campos={(
              <>
                <CampoLista id="agenda-mes" nome="mes" rotulo="Mês" todos="Todos os meses" valor={f.mes} opcoes={op(opcoes.meses, 'mes', rotuloMes)} />
                {opcoes.segmentos.length > 1 || f.segmento ? <CampoLista id="agenda-segmento" nome="segmento" rotulo="Editoria" todos="Todas as editorias" valor={f.segmento} opcoes={op(opcoes.segmentos, 'segmento', editoriaName)} /> : null}
                {opcoes.modalidades.length > 1 || f.modalidade ? <CampoLista id="agenda-modalidade" nome="filtro" rotulo="Modalidade" todos="Todas" valor={f.modalidade} opcoes={op(opcoes.modalidades, 'modalidade', (m) => (m === 'online' ? 'Online' : 'Presencial'))} /> : null}
                {opcoes.cidades.length > 1 || f.cidade ? <CampoLista id="agenda-cidade" nome="cidade" rotulo="Cidade" todos="Todas as cidades" valor={f.cidade} grupos={paises.map((p) => ({ rotulo: p, opcoes: cidades.filter((c) => paisDe(c.valor) === p) }))} /> : null}
              </>
            )}
            resultado={<><strong>{escolhidos.length}</strong> {escolhidos.length === 1 ? 'evento' : 'eventos'}{f.cidade ? <> em {f.cidade}</> : null}{passados.length && proximos.length ? `, ${proximos.length} ${proximos.length === 1 ? 'próximo' : 'próximos'}` : null}</>}
            limpar={temFiltro(f) ? '/agenda' : null}
          />
          {temMes.filter(Boolean).length > 1 || f.mes ? (
            <Colunas
              rotulo="Eventos por mês"
              unidade={['evento', 'eventos']}
              itens={doze.map((m, i) => ({ id: m, rotulo: formatDate(noon(`${m}-01`), { month: 'short' }).replace('.', ''), nome: nomeMes(m), valor: temMes[i]!, href: hrefFiltro(f, { mes: f.mes === m ? undefined : m }), ativa: f.mes === m, passada: m < mesAtual }))}
              legenda={f.mes ? 'Toque no mês marcado para voltar a ver todos.' : 'Eventos por mês, com os filtros. Toque num mês para ver só ele.'}
            />
          ) : null}
        </>
      ) : null}
      <WithSidebar>
        <div className="sec-lista">
          <section aria-labelledby="proximos">
            <h2 id="proximos">Próximos eventos</h2>
            {proximos.length ? <PorMes eventos={proximos} /> : (
              <EstadoVazio titulo={temFiltro(f) ? (passados.length ? 'Nenhum próximo evento com esses filtros' : 'Nenhum evento com esses filtros') : 'Nenhum evento verificado por enquanto'}>
                {temFiltro(f) ? (
                  <>Não há evento publicado que atenda a estes filtros. {passados.length > 0 ? 'Os eventos passados que atendem estão abaixo. ' : null}<Link href="/agenda">Veja todos os eventos.</Link></>
                ) : (
                  'Os eventos entram aqui assim que a redação confirma data, local e organização.'
                )}
              </EstadoVazio>
            )}
          </section>
          {passados.length > 0 ? (
            <section aria-labelledby="passados" className="sec-passados">
              <h2 id="passados">Eventos passados</h2>
              <PorMes eventos={passados} />
            </section>
          ) : null}
        </div>
      </WithSidebar>
    </>
  );
}

export default async function AgendaPage({ searchParams }: { searchParams: Promise<AgendaBusca> }) {
  const sp = await searchParams;
  return (
    <div data-estilo="ln" style={{ display: 'contents' }}>
      <AdSlot slot="topo" />
      <div className="lnk-tela">
        <TopoSecao titulo={TITULO} lead={LEAD} trilha={TRILHA} />
        <AgendaLn atual={sp} />
      </div>
    </div>
  );
}
