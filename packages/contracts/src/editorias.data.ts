// Constante sem zod: pode ir ao bundle do cliente (subpath @ln/contracts/editoria).
/**
 * As 12 editorias do CityNews (revisão de 02/01/2027, CN-02), tiradas do que os portais de Cuiabá e de Mato Grosso publicam: política, polícia
 * e cidades são a maior parte do noticiário; Justiça anda separada de polícia; meio ambiente (Pantanal, queimadas, desmatamento) tem casa própria.
 */
export const EDITORIAS = [
  { slug: 'cuiaba', nome: 'Cuiabá e Região' },
  { slug: 'interior', nome: 'Interior de MT' },
  { slug: 'politica', nome: 'Política' },
  { slug: 'policia', nome: 'Polícia' },
  { slug: 'justica', nome: 'Justiça' },
  { slug: 'economia', nome: 'Economia' },
  { slug: 'agro', nome: 'Agro' },
  { slug: 'meio-ambiente', nome: 'Meio Ambiente' },
  { slug: 'servicos', nome: 'Saúde e Serviços' },
  { slug: 'esportes', nome: 'Esportes' },
  { slug: 'cultura', nome: 'Cultura e Lazer' },
  { slug: 'brasil', nome: 'MT no Brasil' },
] as const;

export type EditoriaSlugValue = (typeof EDITORIAS)[number]['slug'];
