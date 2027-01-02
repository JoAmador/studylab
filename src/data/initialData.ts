import { type Subject, type PlanTask, type MockRun, type Question, type ErrorNote } from '../types/index';

// ============================================================================
// DADOS INICIAIS (FIÉIS AO LAYOUT DE REFERÊNCIA STUDYLAB)
// ============================================================================
export const INITIAL_SUBJECTS: Subject[] = [];
export const INITIAL_TASKS: PlanTask[] = [];
export const INITIAL_PENDING: Array<{ id: string; title: string; subject: string; when: string; overdue: boolean; color: string }> = [];
export const INITIAL_MOCKS: MockRun[] = [];
export const INITIAL_QUESTIONS: Question[] = [];
export const INITIAL_ERRORS: ErrorNote[] = [];

// Estrutura do calendário (sem compromissos ou marcações fictícias).
// Calendário de Dezembro 2026 (Seg -> Dom)
export const CALENDAR_CELLS = (() => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPreviousMonth = new Date(year, month, 0).getDate();
  const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;

  return Array.from({ length: totalCells }, (_, index) => {
    const day = index - offset + 1;
    if (day < 1) return { d: daysInPreviousMonth + day, curr: false };
    if (day > daysInMonth) return { d: day - daysInMonth, curr: false };
    return { d: day, curr: true };
  });
})();
