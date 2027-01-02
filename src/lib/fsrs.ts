import { createEmptyCard, fsrs, Rating, type Card } from 'ts-fsrs';
import type { FSRSCardSnapshot } from '../types';
export type ReviewGrade = 'Again' | 'Hard' | 'Good' | 'Easy';
const ratings: Record<ReviewGrade, Rating> = { Again: Rating.Again, Hard: Rating.Hard, Good: Rating.Good, Easy: Rating.Easy };
export function serializeFSRSCard(card: Card): FSRSCardSnapshot {
  return { ...card, due: card.due.toISOString(), last_review: card.last_review?.toISOString() } as unknown as FSRSCardSnapshot;
}
export function hydrateFSRSCard(snapshot?: FSRSCardSnapshot, now = new Date()): Card {
  if (!snapshot) return createEmptyCard(now);
  return { ...snapshot, due: new Date(snapshot.due), last_review: snapshot.last_review ? new Date(snapshot.last_review) : undefined } as unknown as Card;
}
export function scheduleFSRSReview(snapshot: FSRSCardSnapshot | undefined, grade: ReviewGrade, now = new Date(), retention = 90) {
  const scheduler = fsrs({ request_retention: Math.min(0.97, Math.max(0.7, retention / 100)), maximum_interval: 36500 });
  const result = scheduler.next(hydrateFSRSCard(snapshot, now), now, ratings[grade] as Parameters<typeof scheduler.next>[2]);
  return {
    card: serializeFSRSCard(result.card), dueAt: result.card.due.toISOString(),
    stability: result.card.stability, difficulty: result.card.difficulty,
    retrievability: scheduler.get_retrievability(result.card, now, false),
    log: { rating: result.log.rating, state: result.log.state, due: result.log.due.toISOString(), review: result.log.review.toISOString(), stability: result.log.stability, difficulty: result.log.difficulty, elapsed_days: result.log.elapsed_days, last_elapsed_days: result.log.last_elapsed_days, scheduled_days: result.log.scheduled_days, learning_steps: result.log.learning_steps },
  };
}
export function getFSRSDueAt(snapshot?: FSRSCardSnapshot): number {
  if (!snapshot) return 0;
  const due = new Date(snapshot.due).getTime();
  return Number.isFinite(due) ? due : 0;
}
