import { describe, expect, it } from 'vitest';
import { diaSP } from '@/app/(portal)/_lib/dia-sp';

describe('dia no fuso de Cuiabá', () => {
  it('fim às 23:59 de Brasília é o próprio dia, não o seguinte; data pura não muda', () => {
    expect(diaSP('2026-12-21T02:59:00.000Z')).toBe('2026-12-20');
    expect(diaSP('2026-12-21T12:00:00.000Z')).toBe('2026-12-21');
    expect(diaSP('2026-12-21')).toBe('2026-12-21');
  });
});
