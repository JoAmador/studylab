import type { WorkspaceSnapshot } from './workspaceRepository';

export interface WorkspaceIntegrityIssue {
  severity: 'warning' | 'error';
  code: 'duplicate-id' | 'missing-subject' | 'missing-topic' | 'topic-without-subject';
  path: string;
  message: string;
}

type RecordValue = Record<string, unknown>;

function isRecord(value: unknown): value is RecordValue {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Diagnóstico somente de leitura. Não altera nem descarta registros:
 * referências históricas sem correspondência são reportadas para revisão.
 */
export function auditWorkspaceIntegrity(snapshot: WorkspaceSnapshot): WorkspaceIntegrityIssue[] {
  const issues: WorkspaceIntegrityIssue[] = [];
  const subjects = Array.isArray(snapshot.subjects) ? snapshot.subjects.filter(isRecord) : [];
  const subjectById = new Map<string, RecordValue>();
  const topicIdsBySubject = new Map<string, Set<string>>();

  const inspectUniqueIds = (entries: unknown[], path: string) => {
    const seen = new Set<string>();
    entries.forEach((entry, index) => {
      if (!isRecord(entry) || typeof entry.id !== 'string' || !entry.id.trim()) return;
      if (seen.has(entry.id)) {
        issues.push({
          severity: 'error',
          code: 'duplicate-id',
          path: `${path}[${index}].id`,
          message: `O identificador "${entry.id}" está duplicado em ${path}.`,
        });
      }
      seen.add(entry.id);
    });
  };

  inspectUniqueIds(subjects, 'subjects');
  subjects.forEach((subject) => {
    if (typeof subject.id !== 'string' || !subject.id.trim()) return;
    subjectById.set(subject.id, subject);
    const topics = Array.isArray(subject.topicRecords) ? subject.topicRecords.filter(isRecord) : [];
    inspectUniqueIds(topics, `subjects(${subject.id}).topicRecords`);
    topicIdsBySubject.set(
      subject.id,
      new Set(topics.filter((topic) => typeof topic.id === 'string').map((topic) => String(topic.id)))
    );
  });

  const relationshipCollections = ['questions', 'tasks', 'errors', 'reviewHistory'] as const;
  const inspectRelationship = (value: unknown, path: string) => {
    if (!isRecord(value)) return;
    const subjectId = typeof value.subjectId === 'string' ? value.subjectId : '';
    const topicId = typeof value.topicId === 'string' ? value.topicId : '';
    if (topicId && !subjectId) {
      issues.push({
        severity: 'warning',
        code: 'topic-without-subject',
        path,
        message: 'O registro possui topicId, mas não possui subjectId.',
      });
      return;
    }
    if (subjectId && !subjectById.has(subjectId)) {
      issues.push({
        severity: 'warning',
        code: 'missing-subject',
        path,
        message: `A matéria referenciada (${subjectId}) não existe mais no catálogo.`,
      });
      return;
    }
    if (topicId && subjectId && !topicIdsBySubject.get(subjectId)?.has(topicId)) {
      issues.push({
        severity: 'warning',
        code: 'missing-topic',
        path,
        message: `O assunto referenciado (${topicId}) não pertence à matéria vinculada.`,
      });
    }
  };

  for (const key of relationshipCollections) {
    const entries = Array.isArray(snapshot[key]) ? snapshot[key] as unknown[] : [];
    inspectUniqueIds(entries, key);
    entries.forEach((entry, index) => inspectRelationship(entry, `${key}[${index}]`));
  }

  const mocks = Array.isArray(snapshot.mocks) ? snapshot.mocks : [];
  inspectUniqueIds(mocks, 'mocks');
  mocks.forEach((mock, index) => {
    if (!isRecord(mock) || !Array.isArray(mock.bySubject)) return;
    mock.bySubject.forEach((entry, scoreIndex) => inspectRelationship(entry, `mocks[${index}].bySubject[${scoreIndex}]`));
  });

  for (const key of ['activeMock', 'mockResult'] as const) {
    const value = snapshot[key];
    if (!isRecord(value)) continue;
    if (Array.isArray(value.questions)) {
      inspectUniqueIds(value.questions, `${key}.questions`);
      value.questions.forEach((entry, index) => inspectRelationship(entry, `${key}.questions[${index}]`));
    }
    if (Array.isArray(value.bySubject)) {
      value.bySubject.forEach((entry, index) => inspectRelationship(entry, `${key}.bySubject[${index}]`));
    }
  }

  return issues;
}
