/** Fábrica do banco em memória de dev/e2e (nula em produção). */
export type FabricaDev = () => Promise<{ db: unknown; origem: 'pglite-memoria' }>;
