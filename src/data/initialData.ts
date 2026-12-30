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
export const CALENDAR_CELLS = [
  { d: 30, curr: false }, { d: 1, curr: true }, { d: 2, curr: true }, { d: 3, curr: true }, { d: 4, curr: true }, { d: 5, curr: true }, { d: 6, curr: true },
  { d: 7, curr: true }, { d: 8, curr: true }, { d: 9, curr: true }, { d: 10, curr: true }, { d: 11, curr: true }, { d: 12, curr: true }, { d: 13, curr: true },
  { d: 14, curr: true }, { d: 15, curr: true, dot: true }, { d: 16, curr: true, today: true, dot: true }, { d: 17, curr: true, dot: true }, { d: 18, curr: true, dot: true }, { d: 19, curr: true }, { d: 20, curr: true },
  { d: 21, curr: true }, { d: 22, curr: true }, { d: 23, curr: true }, { d: 24, curr: true }, { d: 25, curr: true }, { d: 26, curr: true }, { d: 27, curr: true },
  { d: 28, curr: true }, { d: 29, curr: true }, { d: 30, curr: true }, { d: 31, curr: true }, { d: 1, curr: false }, { d: 2, curr: false }, { d: 3, curr: false },
];
