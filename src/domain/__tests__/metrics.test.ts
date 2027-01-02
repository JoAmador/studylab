import { describe, expect, it } from 'vitest';
import { calculateReviewMetrics, getLocalDateKey } from '../metrics';

describe('regras das métricas de revisão', () => {
  it('não inventa aproveitamento quando não há respostas', () => {
    expect(calculateReviewMetrics([])).toEqual({
      total: 0, correct: 0, incorrect: 0, accuracy: null,
    });
  });

  it('calcula acertos e erros a partir do histórico real', () => {
    const result = calculateReviewMetrics([
      { reviewedAt: '2026-12-30T10:00:00.000Z', correct: true, source: 'review' },
      { reviewedAt: '2026-12-30T10:05:00.000Z', correct: false, source: 'review' },
      { reviewedAt: '2026-12-30T10:10:00.000Z', correct: true, source: 'mock' },
    ]);
    expect(result).toEqual({ total: 3, correct: 2, incorrect: 1, accuracy: 67 });
  });

  it('gera chave de data local estável', () => {
    expect(getLocalDateKey(new Date(2026, 11, 31))).toBe('2026-12-31');
  });
});
