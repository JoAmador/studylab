import { useState, useMemo } from 'react';
import type { ReviewHistory } from '../types';
import type { useSubjects } from './useSubjects';
import type { useErrors } from './useErrors';
import { calculateReviewMetrics, getLocalDateKey } from '../domain/metrics';

export function useStats({ subjects, errors, questions, reviewHistory }: Pick<ReturnType<typeof useSubjects>, 'subjects' | 'questions'> & Pick<ReturnType<typeof useErrors>, 'errors'> & { reviewHistory: ReviewHistory[] }) {
  const [statsRange, setStatsRange] = useState<'7d' | '30d' | 'all'>('30d');
  const rangeStart = useMemo(() => {
    if (statsRange === 'all') return 0;
    const date = new Date();
    date.setDate(date.getDate() - (statsRange === '7d' ? 7 : 30));
    return date.getTime();
  }, [statsRange]);
  const filteredHistory = useMemo(() => reviewHistory.filter((item) => new Date(item.reviewedAt).getTime() >= rangeStart), [reviewHistory, rangeStart]);
  const reviewMetrics = useMemo(() => calculateReviewMetrics(filteredHistory), [filteredHistory]);
  const subjectPerformanceStats = useMemo(() => subjects.filter((subject) => !subject.archivedAt).map((subject) => {
    const responses = filteredHistory.filter((item) => item.subjectId === subject.id || (!item.subjectId && item.subject === subject.name));
    const correct = responses.filter((item) => item.correct).length;
    const total = responses.length;
    const pct = total ? Math.round(correct / total * 100) : null;
    const errCount = errors.filter((item) => item.subjectId === subject.id || (!item.subjectId && item.subject === subject.name)).length;
    const dueCount = errors.filter((item) => (item.subjectId === subject.id || (!item.subjectId && item.subject === subject.name)) && item.dueToday && !item.reviewed).length;
    return { ...subject, correct, total, pct, errCount, dueCount };
  }), [subjects, filteredHistory, errors]);
  const difficultyBreakdown = useMemo(() => (['Fácil', 'Média', 'Difícil'] as const).map((level) => {
    const list = questions.filter((question) => question.difficulty === level && question.fsrsCard);
    const avgRet = list.length ? Math.round(list.reduce((sum, question) => sum + question.retrievability, 0) / list.length) : 0;
    return { level, count: list.length, avgRet };
  }), [questions]);
  const reviewTrendPoints = useMemo(() => {
    const byDay = new Map<string, { correct: number; total: number }>();
    filteredHistory.forEach((item) => {
      const day = getLocalDateKey(new Date(item.reviewedAt));
      const value = byDay.get(day) || { correct: 0, total: 0 };
      value.total += 1;
      if (item.correct) value.correct += 1;
      byDay.set(day, value);
    });
    const entries = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-14);
    const step = entries.length > 1 ? 460 / (entries.length - 1) : 0;
    return entries.map(([date, value], index) => ({
      date: new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      title: date, pct: Math.round(value.correct / value.total * 100),
      x: 20 + index * step, y: Math.round(110 - (value.correct / value.total) * 90),
    }));
  }, [filteredHistory]);
  return { statsRange, setStatsRange, subjectPerformanceStats, difficultyBreakdown, reviewMetrics, reviewTrendPoints, filteredHistory };
}
