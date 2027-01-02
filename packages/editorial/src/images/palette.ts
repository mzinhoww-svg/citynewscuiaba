/**
 * Paleta da marca para a ilustração conceitual: cópia dos tokens `brandColors` de packages/ui (CityNews 1.0;
 * fonte: packages/ui/tokens/design.tokens.json, gerado em packages/ui/src/tokens/tokens.ts). Este pacote não depende de
 * @ln/ui; o teste `palette matches packages/ui tokens` confere que os valores continuam iguais aos do design system.
 */
export const ILLUSTRATION_PALETTE = {
  /** tinta, cor dominante do fundo */
  primary: '#0F1B2D',
  secondary: '#1E6B52',
  mint: '#E9EDF2',
  signal: '#FF8A63',
  black: '#0B1320',
  white: '#FFFFFF',
} as const;

export type IllustrationPaletteKey = keyof typeof ILLUSTRATION_PALETTE;
