// ============================================================================
// TIPOS DE DADOS
// ============================================================================
export type ThemeId = 'light' | 'paper' | 'dark' | 'midnight';
export type ScreenId = 'planning' | 'mocks' | 'mock-runner' | 'mock-result' | 'errors' | 'subjects' | 'studio' | 'stats' | 'bank' | 'import' | 'settings';

export interface Topic { id: string; name: string; }

export interface Subject {
  id: string;
  name: string;
  color: string;
  pillBg: string;
  pillInk: string;
  weight: number;
  weeklyTarget: number;
  topics: string[];
  /** Catálogo normalizado; `topics` permanece como rótulo compatível com as telas atuais. */
  topicRecords?: Topic[];
  archivedAt?: string;
}

export interface SubTask { id: string; text: string; done: boolean; }
export interface PlanTask {
  id: string; title: string; description?: string; time: string; date?: string;
  subject: string; topic: string; subjectId?: string; topicId?: string; done: boolean; overdue?: boolean; subtasks?: SubTask[];
}
export interface MockSubjectScore { subject: string; subjectId?: string; correct: number; total: number; }
export interface MockRun {
  id: string; date: string; title: string; banca: string;
  category?: 'Personalizado' | 'ENEM' | 'ENARE' | 'Residência' | 'Outro';
  createdAt?: string; phase?: '1ª fase' | '2ª fase'; correct: number; total: number;
  pct: number; delta?: number; durationMin: number; status: 'done' | 'pending';
  bySubject: MockSubjectScore[];
}
export interface FSRSCardSnapshot {
  due: string; last_review?: string; stability: number; difficulty: number;
  elapsed_days: number; scheduled_days: number; reps: number; lapses: number;
  learning_steps: number; state: number; [key: string]: unknown;
}
export interface Question {
  id: string; type?: 'multiple-choice' | 'flashcard'; subject: string; topic: string; subjectId?: string; topicId?: string;
  difficulty: 'Fácil' | 'Média' | 'Difícil'; retrievability: number; stability: string;
  statement: string; options: string[]; correct: number; rationale: string;
  source?: string; image?: string; tags?: string[]; fsrsCard?: FSRSCardSnapshot;
}
export interface ReviewHistory {
  id: string; questionId: string; subject: string; topic: string; subjectId?: string; topicId?: string;
  reviewedAt: string; correct: boolean; grade: 'Again' | 'Hard' | 'Good' | 'Easy';
  source: 'review' | 'mock'; userAnswer?: number; dueBefore?: string; dueAfter?: string;
  stability?: number; difficulty?: number; log?: Record<string, unknown>;
}
export interface ErrorNote {
  id: string; questionId?: string; subject: string; topic: string; subjectId?: string; topicId?: string; refLabel: string;
  title: string; tag: 'Interpretação' | 'Conceito' | 'Cálculo' | 'Diretriz';
  dueToday: boolean; reviewed: boolean; scheduledLabel: string; date: string;
  accuracyLabel: string; whereIMissed: string; note: string;
}
export interface ActiveMockSession {
  title: string; questions: Question[]; answers: Record<number, number>; revealed: number[];
  flagged: number[]; eliminated: Record<number, number[]>; paused: boolean; currentIdx: number;
  totalSec: number; remainingSec: number; startedAt: number;
}
export interface MockSessionResult {
  id: string; title: string; date: string; correct: number; wrong: number; blank: number;
  total: number; pct: number; durationSec: number; bySubject: MockSubjectScore[];
  questions: Question[]; answers: Record<number, number>;
}
