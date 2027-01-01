import { isEnabled } from '@ln/contracts';

/** Flags do portal lidas do contrato. Formulários (`portalFormularios`) ficam em apps/web/lib/portal-formularios.ts, que lê em execução. */
export const flags = {
  /** Instagram: construído, desligado. */
  instagram: isEnabled('instagram'),
} as const;
