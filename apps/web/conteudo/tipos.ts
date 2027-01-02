// Guias do portal: textos longos assinados pela redação, guardados no repositório.
// `publicarEm` é o calendário: antes desse dia (São Paulo) a página, o mapa do site e as listas não mostram o texto.

export interface FonteConteudo { label: string; url: string; accessedAt?: string }
export interface PerguntaConteudo { p: string; r: string }
export interface LinkConteudo { rotulo: string; href: string; nota?: string }

export interface Conteudo {
  slug: string;
  titulo: string;
  /** `<title>` da busca, até 65 letras. Sem ele vale o título. */
  tituloBusca?: string;
  /** Meta description, de 70 a 160 letras. */
  descricao: string;
  /** A resposta da pergunta do título, no alto da página. */
  resposta: string;
  /** Dia de publicação, AAAA-MM-DD. */
  publicarEm: string;
  /** Só quando o texto mudou de verdade depois de publicado. */
  atualizadoEm?: string;
  /** Marcação de corpo.ts: "## ", "### ", "- ", "1. ", tabela com "|", **negrito**, [link](/caminho) e blocos [[tipo:id]]. */
  corpo: string;
  perguntas: readonly PerguntaConteudo[];
  fontes: readonly FonteConteudo[];
  relacionados: readonly LinkConteudo[];
}

export const CATEGORIAS_GUIA = ['Morar em Cuiabá', 'Serviços públicos', 'Passeios e turismo', 'Direitos e impostos', 'Negócios em Mato Grosso'] as const;
export interface Guia extends Conteudo {
  categoria: (typeof CATEGORIAS_GUIA)[number];
  /** O número do guia na lista. Tem de estar no texto do guia. */
  destaque: { numero: string; texto: string };
}
