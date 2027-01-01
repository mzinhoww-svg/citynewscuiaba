// Resumo do dia do painel: cinco números, a saúde da redação automática, a cobertura por editoria e as últimas no ar.
import Link from 'next/link';
import { EDITORIAS } from '@ln/contracts';
import { microToUsd } from '@ln/modelops';
import { StatusPill } from '@ln/ui';
import { estadoDaRedacao, type Painel } from '@/lib/studio/painel';
import { Icone } from './Icone';

const nome = new Map<string, string>(EDITORIAS.map((e) => [e.slug, e.nome]));
const n = (v: number | null | undefined) => (v === null || v === undefined ? '—' : v.toLocaleString('pt-BR'));
const usd = (micro: number) => `US$ ${microToUsd(micro).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const quando = (d: Date | string | null) => (d ? new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Cuiaba' }).format(new Date(d)) : 'nenhuma ainda');

export interface Extras { leadsNovos: number | null; eventos: { id: string; titulo: string; inicio: string }[] | null }

export function PainelDoDia({ painel, extras }: { painel: Painel; extras: Extras }) {
  const { publicadas: p, ultimas, custo } = painel;
  const saude = estadoDaRedacao(painel.redacao);
  const pct = custo?.tetoMicro ? Math.min(100, Math.round((custo.usadoMicro / custo.tetoMicro) * 100)) : null;
  const maxDia = Math.max(1, ...(p?.porDia.map((d) => d.n) ?? [0]));
  const maxEd = Math.max(1, ...(p?.porEditoria.map((e) => e.n) ?? [0]));
  return (
    <section aria-labelledby="painel-dia" className="st-painel" data-painel-do-dia>
      <h2 id="painel-dia">Hoje no CityNews</h2>
      <dl className="st-faixa" aria-label="Resumo do dia">
        <div>
          <dt className="st-faixa__r">Publicadas hoje</dt>
          <dd className="st-faixa__n" data-hoje>{n(p?.hoje)}</dd>
          <dd className="st-faixa__r">{p ? `${n(p.ontem)} ontem · ${n(p.semana)} em 7 dias` : 'Leitura indisponível'}</dd>
        </div>
        <div>
          <dt className="st-faixa__r">Visitas em 7 dias</dt>
          <dd className="st-faixa__n">{n(painel.visitas7d)}</dd>
          <dd className="st-faixa__r"><Link href="/studio/analytics">Ver audiência</Link></dd>
        </div>
        <div>
          <dt className="st-faixa__r">Custo de texto no mês</dt>
          <dd className="st-faixa__n">{custo ? usd(custo.usadoMicro) : '—'}</dd>
          <dd className="st-faixa__r">{custo ? (custo.tetoMicro === null ? 'Sem teto neste mês' : `${pct}% do teto de ${usd(custo.tetoMicro)}`) : 'Leitura indisponível'}</dd>
        </div>
        <div>
          <dt className="st-faixa__r">Pedidos comerciais novos</dt>
          <dd className="st-faixa__n">{n(extras.leadsNovos)}</dd>
          <dd className="st-faixa__r"><Link href="/studio/crm">Abrir clientes</Link></dd>
        </div>
      </dl>

      <div className="st-painel__grade">
        <div className="st-card" data-redacao={painel.redacao.estado}>
          <h3>Redação automática <StatusPill label={saude.rotulo} tone={saude.tom} /></h3>
          <dl className="st-painel__pares">
            <div><dt>Última rodada</dt><dd>{quando(painel.redacao.ultimaRodadaEm)}</dd></div>
            <div><dt>Última matéria no ar</dt><dd>{quando(painel.redacao.ultimaPublicacaoEm)}</dd></div>
          </dl>
          {saude.motivos.length > 0 && <ul className="st-painel__motivos">{saude.motivos.map((m) => <li key={m}>{m}</li>)}</ul>}
          <h4>Publicadas por dia</h4>
          {p ? (
            <ol className="st-painel__dias">
              {p.porDia.map((d) => (
                <li key={d.data}>
                  <span className="st-painel__n">{d.n}</span>
                  <span className="st-painel__coluna" style={{ blockSize: `${Math.round((d.n / maxDia) * 44)}px` }} aria-hidden="true" />
                  <span className="st-painel__d">{d.data.slice(8)}/{d.data.slice(5, 7)}</span>
                </li>
              ))}
            </ol>
          ) : <p className="st-hint">Leitura indisponível.</p>}
        </div>

        <div className="st-card">
          <h3>Cobertura em 7 dias</h3>
          {p ? (
            <ul className="st-painel__editorias">
              {p.porEditoria.map((e) => (
                <li key={e.slug}>
                  <Link href={`/studio/cms?editoria=${e.slug}`}>{nome.get(e.slug) ?? e.slug}</Link>
                  <span className="st-painel__trilho" aria-hidden="true"><span style={{ inlineSize: `${(e.n / maxEd) * 100}%` }} /></span>
                  <span className="st-painel__n">{e.n}</span>
                </li>
              ))}
            </ul>
          ) : <p className="st-hint">Leitura indisponível.</p>}
        </div>

        <div className="st-card">
          <h3>Últimas no ar</h3>
          {ultimas?.length ? (
            <ul className="st-painel__lista">
              {ultimas.map((u) => (
                <li key={u.id}>
                  <a href={`/noticia/${u.slug}`} target="_blank" rel="noopener">{u.titulo}<span className="st-sr"> (abre em nova aba)</span></a>
                  <span className="st-hint">{nome.get(u.editoria) ?? u.editoria} · {quando(u.publicadoEm)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="st-hint">{ultimas ? 'Nenhuma matéria no ar ainda.' : 'Leitura indisponível.'}</p>}
        </div>

        <div className="st-card">
          <h3>Próximos na agenda</h3>
          {extras.eventos?.length ? (
            <ul className="st-painel__lista">
              {extras.eventos.slice(0, 5).map((e) => (
                <li key={e.id}><span>{e.titulo}</span><span className="st-hint">{e.inicio.slice(8, 10)}/{e.inicio.slice(5, 7)}/{e.inicio.slice(0, 4)}</span></li>
              ))}
            </ul>
          ) : <p className="st-hint">{extras.eventos ? 'Nenhum evento aprovado.' : 'Leitura indisponível.'}</p>}
          <p className="st-hint"><Link href="/studio/agenda"><Icone nome="agenda" tamanho={14} /> Abrir a agenda</Link></p>
        </div>
      </div>
    </section>
  );
}
