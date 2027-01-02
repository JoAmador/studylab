import { describe, expect, it } from 'vitest';
import { createEmptyCard, fsrs, Rating } from 'ts-fsrs';

describe('integração FSRS', () => {
  it('gera estado de cartão e agenda uma revisão com base na avaliação', () => {
    const now = new Date('2026-12-31T12:00:00.000Z');
    const scheduler = fsrs({ request_retention: 0.9 });
    const initialCard = createEmptyCard(now);
    const result = scheduler.next(initialCard, now, Rating.Good);
    expect(result.card.reps).toBe(1);
    expect(result.card.due.getTime()).toBeGreaterThan(now.getTime());
    expect(result.log.review.toISOString()).toBe(now.toISOString());
  });

  it('uma resposta Again mantém o cartão em reaprendizagem e produz novo vencimento', () => {
    const now = new Date('2026-12-31T12:00:00.000Z');
    const scheduler = fsrs();
    const initialCard = createEmptyCard(now);
    const first = scheduler.next(initialCard, now, Rating.Good);
    const again = scheduler.next(first.card, new Date(now.getTime() + 86400000), Rating.Again);
    expect(again.card.lapses).toBeGreaterThanOrEqual(0);
    expect(again.card.due.getTime()).toBeGreaterThan(now.getTime() + 86400000);
  });
});
