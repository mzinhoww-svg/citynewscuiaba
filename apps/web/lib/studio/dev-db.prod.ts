// Build de produção: não há banco em memória. Alvo padrão do alias `@ln-studio/dev-db`.
import type { FabricaDev } from './dev-db.types';

export const devDb: FabricaDev | null = null;
