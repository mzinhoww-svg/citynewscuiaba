// Chamadas para os guias fora da própria seção: capa, matéria e busca.
import Link from 'next/link';
import { minutosDe } from '@/conteudo';
import { conteudoDaBusca, conteudoDaCapa, conteudoDaMateria, type Escolha } from '@/conteudo/escolher';
import { diaSP } from '../../_lib/dia-sp';
import { Arrow } from '../ui';

const Linha = ({ secao, c }: Escolha) => (
  <li><Link href={`/${secao}/${c.slug}`}>{c.titulo}</Link><span>Guia, {minutosDe(c)} min de leitura</span></li>
);

function Lista({ id, titulo, itens, nivel = 2 }: { id: string; titulo: string; itens: Escolha[]; nivel?: 2 | 3 }) {
  if (!itens.length) return null;
  const H = `h${nivel}` as const;
  return (
    <section className="ct-chama" aria-labelledby={id} data-testid={id}>
      <H id={id}>{titulo}</H>
      <ul>{itens.map((i) => <Linha key={i.c.slug} {...i} />)}</ul>
    </section>
  );
}

export const GuiasDaMateria = ({ slug, titulo, resumo }: { slug: string; titulo: string; resumo: string }) =>
  <Lista id="para-entender" titulo="Para entender o assunto" itens={conteudoDaMateria({ slug, titulo, resumo })} />;

export const GuiasNaBusca = ({ q }: { q: string }) => <Lista id="busca-guias" titulo="Guias" itens={conteudoDaBusca(q)} />;

/** Faixa da capa: três guias. Sem guia no ar, não existe. */
export function GuiasNaCapa() {
  const guias = conteudoDaCapa(diaSP(new Date().toISOString()));
  if (!guias.length) return null;
  return (
    <section className="pt-section ct-capa" aria-labelledby="capa-guias" data-testid="capa-guias">
      <div className="ct-chama">
        <h2 id="capa-guias">Guias de Cuiabá e Mato Grosso</h2>
        <ul>{guias.map((c) => <li key={c.slug}><Link href={`/guias/${c.slug}`}>{c.titulo}</Link><span>{minutosDe(c)} min de leitura</span></li>)}</ul>
        <Link href="/guias" className="pt-more">Ver todos os guias<Arrow /></Link>
      </div>
    </section>
  );
}
