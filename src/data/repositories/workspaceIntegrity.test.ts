import { describe, expect, it } from 'vitest';
import { auditWorkspaceIntegrity } from './workspaceIntegrity';

describe('auditWorkspaceIntegrity', () => {
  it('returns no issues for consistent subject and topic references', () => {
    const issues = auditWorkspaceIntegrity({
      subjects: [{ id: 'subject-1', topicRecords: [{ id: 'topic-1', name: 'Bioquímica' }] }],
      questions: [{ id: 'question-1', subjectId: 'subject-1', topicId: 'topic-1' }],
    });
    expect(issues).toEqual([]);
  });

  it('reports duplicate IDs and dangling references without modifying the snapshot', () => {
    const snapshot = {
      subjects: [{ id: 'subject-1', topicRecords: [] }],
      questions: [
        { id: 'question-1', subjectId: 'missing-subject' },
        { id: 'question-1', subjectId: 'subject-1', topicId: 'missing-topic' },
      ],
    };
    const before = JSON.stringify(snapshot);
    const issues = auditWorkspaceIntegrity(snapshot);

    expect(issues.map((issue) => issue.code)).toEqual([
      'duplicate-id',
      'missing-subject',
      'missing-topic',
    ]);
    expect(JSON.stringify(snapshot)).toBe(before);
  });

  it('reports topic references without a subject ID', () => {
    const issues = auditWorkspaceIntegrity({
      subjects: [],
      tasks: [{ id: 'task-1', topicId: 'topic-1' }],
    });
    expect(issues[0]?.code).toBe('topic-without-subject');
  });
});
