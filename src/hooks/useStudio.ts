import { useState } from 'react';
import type { useSubjects } from './useSubjects';

export function useStudio({ questions }: Pick<ReturnType<typeof useSubjects>, 'questions'>) {
  // Revisões FSRS (Estúdio)
  const [studioIdx, setStudioIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const currentQuestion = questions[studioIdx % questions.length];

  return { studioIdx, setStudioIdx, selectedOpt, setSelectedOpt, revealed, setRevealed, currentQuestion };
}
