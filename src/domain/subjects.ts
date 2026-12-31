import type { Subject } from '../types';
export function archiveSubject(subjects: Subject[], subjectId: string, archivedAt = new Date().toISOString()) {
  return subjects.map((subject) => subject.id === subjectId ? { ...subject, archivedAt } : subject);
}
