export interface ReviewMetricInput {
  reviewedAt: string;
  correct: boolean;
  source: 'review' | 'mock';
}

export function calculateReviewMetrics(history: ReviewMetricInput[]) {
  const total = history.length;
  const correct = history.filter((item) => item.correct).length;
  return {
    total,
    correct,
    incorrect: total - correct,
    accuracy: total ? Math.round((correct / total) * 100) : null,
  };
}

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
