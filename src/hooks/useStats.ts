import { useState, useMemo } from 'react';
import type { useSubjects } from './useSubjects';
import type { useMocks } from './useMocks';
import type { useErrors } from './useErrors';

export function useStats({ subjects, doneMocks, errors, questions }: Pick<ReturnType<typeof useSubjects>, 'subjects' | 'questions'> & Pick<ReturnType<typeof useMocks>, 'doneMocks'> & Pick<ReturnType<typeof useErrors>, 'errors'>) {
  // Estatísticas
  const [statsRange, setStatsRange] = useState<'7d' | '30d' | 'all'>('30d');
  const subjectPerformanceStats = useMemo(() => {
    return subjects.map((s) => {
      let correct = 0;
      let total = 0;
      doneMocks.forEach((m) => {
        const row = m.bySubject.find((r) => r.subject === s.name);
        if (row) {
          correct += row.correct;
          total += row.total;
        }
      });
      const pct = total > 0 ? Math.round((correct / total) * 100) : null;
      const errCount = errors.filter((e) => e.subject === s.name).length;
      const dueCount = errors.filter((e) => e.subject === s.name && e.dueToday && !e.reviewed).length;
      return {
        ...s,
        correct,
        total,
        pct,
        errCount,
        dueCount,
      };
    });
  }, [subjects, doneMocks, errors]);
  const difficultyBreakdown = useMemo(() => {
    const levels: Array<'Fácil' | 'Média' | 'Difícil'> = ['Fácil', 'Média', 'Difícil'];
    return levels.map((lvl) => {
      const list = questions.filter((q) => q.difficulty === lvl);
      const avgRet =
        list.length > 0
          ? Math.round(list.reduce((a, b) => a + b.retrievability, 0) / list.length)
          : 0;
      return { level: lvl, count: list.length, avgRet };
    });
  }, [questions]);

  return { statsRange, setStatsRange, subjectPerformanceStats, difficultyBreakdown };
}
