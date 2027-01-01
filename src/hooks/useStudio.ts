import { useEffect, useState } from 'react';
import type { ReviewHistory } from '../types';
import { getFSRSDueAt, scheduleFSRSReview } from '../lib/fsrs';
import { getLocalDateKey } from '../domain/metrics';
import { readSaved } from '../utils/storage';
import type { useSubjects } from './useSubjects';
import { createId } from '../utils/createId';

export function useStudio({ questions, setQuestions, fsrsRetention }: Pick<ReturnType<typeof useSubjects>, 'questions' | 'setQuestions'> & { fsrsRetention: number }) {
  // Revisões FSRS (Estúdio)
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [reviewHistory, setReviewHistory] = useState<ReviewHistory[]>(() => readSaved('reviewHistory', []));
  const [clock, setClock] = useState(() => Date.now());
  useEffect(() => {
    const interval = window.setInterval(() => setClock(Date.now()), 15000);
    return () => window.clearInterval(interval);
  }, []);
  const dueQuestions = questions.filter((question) => !question.fsrsCard || getFSRSDueAt(question.fsrsCard) <= clock).sort((a, b) => {
      if (!a.fsrsCard && b.fsrsCard) return 1;
      if (a.fsrsCard && !b.fsrsCard) return -1;
      return getFSRSDueAt(a.fsrsCard) - getFSRSDueAt(b.fsrsCard);
    });
  const currentQuestion = dueQuestions[0];
  const reviewedTodayCount = reviewHistory.filter((item) => getLocalDateKey(new Date(item.reviewedAt)) === getLocalDateKey()).length;
  const submitReview = (requestedGrade: 'Again' | 'Hard' | 'Good' | 'Easy') => {
    if (!currentQuestion) return false;
    const now = new Date();
    const correct = currentQuestion.type === 'flashcard' ? requestedGrade !== 'Again' : selectedOpt === currentQuestion.correct;
    const grade = correct ? requestedGrade : 'Again';
    const scheduled = scheduleFSRSReview(currentQuestion.fsrsCard, grade, now, fsrsRetention);
    const item: ReviewHistory = {
      id: createId('REV'), questionId: currentQuestion.id,
      subject: currentQuestion.subject, topic: currentQuestion.topic, subjectId: currentQuestion.subjectId, topicId: currentQuestion.topicId, reviewedAt: now.toISOString(),
      correct, grade, source: 'review', userAnswer: selectedOpt ?? undefined,
      dueBefore: currentQuestion.fsrsCard?.due, dueAfter: scheduled.dueAt,
      stability: scheduled.stability, difficulty: scheduled.difficulty, log: scheduled.log,
    };
    setQuestions((previous) => previous.map((question) => question.id === currentQuestion.id
      ? { ...question, fsrsCard: scheduled.card, stability: scheduled.stability.toFixed(2), retrievability: Math.round(scheduled.retrievability * 100) }
      : question));
    setReviewHistory((previous) => [item, ...previous]);
    setSelectedOpt(null); setRevealed(false);
    return true;
  };
  return { selectedOpt, setSelectedOpt, revealed, setRevealed, currentQuestion, dueQuestions, dueCount: dueQuestions.length, reviewedTodayCount, reviewHistory, setReviewHistory, submitReview };
}
