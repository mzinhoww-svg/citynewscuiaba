// Que guias combinam com uma matéria. Puro: recebe o texto e devolve endereços.
import { distribuido } from './distribuir';
import type { Conteudo } from './tipos';
import { guiasNoAr, type Secao } from './index';

export interface Escolha { secao: Secao; c: Conteudo }
export const MAX_NA_MATERIA = 3;

const normal = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const palavrasDe = (t: string) => normal(t).split(/[^a-z0-9]+/).filter((p) => p.length >= 5);

const noAr = (agora: Date): Map<string, Escolha> => new Map([
  ...guiasNoAr(agora).map((c) => [`guias/${c.slug}`, { secao: 'guias', c }] as [string, Escolha]),
]);

/** Até três guias com pelo menos duas palavras do título em comum com a chamada da matéria. */
export function conteudoDaMateria(m: { slug: string; titulo: string; resumo: string }, agora = new Date()): Escolha[] {
  const chamada = new Set(palavrasDe(`${m.titulo} ${m.resumo}`));
  return [...noAr(agora).values()]
    .map((x) => ({ x, n: new Set(palavrasDe(x.c.titulo).filter((p) => chamada.has(p))).size }))
    .filter((y) => y.n >= 2).sort((a, b) => b.n - a.n).slice(0, MAX_NA_MATERIA).map((y) => y.x);
}

/** Capa: três guias; a seleção muda a cada dia para todos passarem por ela. */
export const conteudoDaCapa = (dia: string, agora = new Date()): Conteudo[] => distribuido(guiasNoAr(agora), `g${dia}`, 3);

/** Busca do portal: o termo no título, na resposta ou nas perguntas. Todas as palavras precisam aparecer. */
export function conteudoDaBusca(q: string, limite = 5, agora = new Date()): Escolha[] {
  const palavras = normal(q).split(/[^a-z0-9]+/).filter((p) => p.length >= 3);
  if (!palavras.length) return [];
  const nota = ({ c }: Escolha) => {
    const titulo = normal(c.titulo), resto = normal([c.descricao, c.resposta, ...c.perguntas.map((x) => x.p)].join(' '));
    if (!palavras.every((p) => titulo.includes(p) || resto.includes(p))) return 0;
    return 1 + palavras.filter((p) => titulo.includes(p)).length;
  };
  return [...noAr(agora).values()].map((x) => ({ x, n: nota(x) })).filter((y) => y.n).sort((a, b) => b.n - a.n).slice(0, limite).map((y) => y.x);
}
