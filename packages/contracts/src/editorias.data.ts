// Constante sem zod: pode ir ao bundle do cliente (subpath @ln/contracts/editoria).
/** As dez editorias do CityNews: Cuiabá e região, o estado e o que Mato Grosso significa para o país. */
export const EDITORIAS = [
  { slug: 'cuiaba', nome: 'Cuiabá e Região' },
  { slug: 'mato-grosso', nome: 'Mato Grosso' },
  { slug: 'politica', nome: 'Política' },
  { slug: 'economia', nome: 'Economia' },
  { slug: 'agro', nome: 'Agro' },
  { slug: 'seguranca', nome: 'Segurança e Justiça' },
  { slug: 'servicos', nome: 'Saúde e Serviços' },
  { slug: 'esportes', nome: 'Esportes' },
  { slug: 'cultura', nome: 'Cultura e Lazer' },
  { slug: 'brasil', nome: 'MT no Brasil' },
] as const;

export type EditoriaSlugValue = (typeof EDITORIAS)[number]['slug'];
