import { describe, expect, it } from 'vitest';
import { materiaQueFicou, MATERIAS_UNIFICADAS, SLUGS_REPETIDOS } from './materias-unificadas';

describe('matérias unificadas', () => {
  it('a que ficou nunca é uma repetida (sem redirecionamento em cadeia)', () => {
    for (const fica of Object.values(MATERIAS_UNIFICADAS)) expect(SLUGS_REPETIDOS).not.toContain(fica);
  });
  it('só responde para slug da lista', () => {
    for (const s of SLUGS_REPETIDOS) expect(materiaQueFicou(s)).toBe(MATERIAS_UNIFICADAS[s]);
    expect(materiaQueFicou('outra-materia')).toBeNull();
    expect(materiaQueFicou('constructor')).toBeNull();
  });
});
