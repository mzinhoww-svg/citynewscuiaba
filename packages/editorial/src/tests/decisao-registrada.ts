import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** Diz se a decisão tem título próprio em docs/decisoes.md. */
export function decisaoInscrita(id: string): boolean {
  const texto = readFileSync(resolve(__dirname, '../../../../docs/decisoes.md'), 'utf8');
  return texto.split('\n').some((l) => l.startsWith('#') && l.split(/[^A-Za-z0-9-]+/).includes(id));
}
