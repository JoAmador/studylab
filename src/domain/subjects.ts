import type { Subject } from '../types';

export interface SubjectNameGroup {
  subject: Subject;
  ids: string[];
}

/** Agrupa registros legados com o mesmo nome sem descartar seus IDs históricos. */
export function groupSubjectsByName(subjects: Subject[]): SubjectNameGroup[] {
  const groups = new Map<string, SubjectNameGroup>();
  subjects.forEach((subject) => {
    const normalizedName = subject.name.trim().toLocaleLowerCase();
    if (!normalizedName) return;
    const existing = groups.get(normalizedName);
    if (existing) {
      existing.ids.push(subject.id);
      if (existing.subject.archivedAt && !subject.archivedAt) existing.subject = subject;
      return;
    }
    groups.set(normalizedName, { subject, ids: [subject.id] });
  });
  return [...groups.values()];
}

export function archiveSubject(subjects: Subject[], subjectId: string, archivedAt = new Date().toISOString()) {
  return subjects.map((subject) => subject.id === subjectId ? { ...subject, archivedAt } : subject);
}
