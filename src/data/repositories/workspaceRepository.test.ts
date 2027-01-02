import { afterEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY } from '../constants';
import { configureWorkspaceRepository, getWorkspaceRepository, LocalStorageWorkspaceRepository, workspaceRepository, type WorkspaceRepository } from './workspaceRepository';
import { CURRENT_SCHEMA_VERSION, SNAPSHOT_BACKUP_SUFFIX, validateWorkspaceBackup } from './workspaceSnapshot';

function mockLocalStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  const storage = {
    getItem: vi.fn((key: string) => values.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => values.set(key, value)),
    removeItem: vi.fn((key: string) => values.delete(key)),
    key: vi.fn((index: number) => [...values.keys()][index] ?? null),
    get length() { return values.size; },
  };
  vi.stubGlobal('localStorage', storage);
  return { storage, values };
}

afterEach(() => vi.unstubAllGlobals());

describe('workspace repository composition', () => {
  it('allows injecting an adapter behind the stable repository facade', async () => {
    const original = getWorkspaceRepository();
    const snapshot = { profileName: 'Remoto' };
    const adapter: WorkspaceRepository = {
      load: vi.fn().mockResolvedValue(snapshot),
      save: vi.fn().mockResolvedValue(undefined),
      restore: vi.fn().mockResolvedValue(undefined),
      clear: vi.fn().mockResolvedValue(undefined),
    };

    configureWorkspaceRepository(adapter);
    try {
      await expect(workspaceRepository.load()).resolves.toEqual(snapshot);
      await workspaceRepository.save(snapshot);
      expect(adapter.load).toHaveBeenCalledOnce();
      expect(adapter.save).toHaveBeenCalledWith(snapshot);
    } finally {
      configureWorkspaceRepository(original);
    }
  });

  it('supports an explicitly injected Storage implementation', async () => {
    const { storage } = mockLocalStorage();
    const repository = new LocalStorageWorkspaceRepository(storage as unknown as Storage);
    await repository.save({ profileName: 'Teste' });
    expect(storage.setItem).toHaveBeenCalledOnce();
  });
});

describe('LocalStorageWorkspaceRepository', () => {
  it('returns an empty workspace when no snapshot exists', async () => {
    mockLocalStorage();
    await expect(new LocalStorageWorkspaceRepository().load()).resolves.toEqual({});
  });

  it('migrates an unversioned snapshot and keeps an exact backup', async () => {
    const legacy = { questions: [{ id: 'q-1' }], theme: 'light' };
    const { values } = mockLocalStorage({ [STORAGE_KEY]: JSON.stringify(legacy) });
    const repository = new LocalStorageWorkspaceRepository();

    await expect(repository.load()).resolves.toEqual(legacy);
    expect(JSON.parse(values.get(STORAGE_KEY) ?? '{}')).toEqual({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      data: legacy,
    });
    expect(JSON.parse(values.get(`${STORAGE_KEY}${SNAPSHOT_BACKUP_SUFFIX}`) ?? '{}')).toEqual(legacy);
  });

  it('migrates version 1 subject and topic labels to stable relationship IDs', async () => {
    const legacy = {
      subjects: [{ id: 'subject-1', name: 'Nutrição Clínica', topics: ['Avaliação nutricional', 'Dietoterapia'] }],
      questions: [{ id: 'q-1', subject: 'Nutrição Clínica', topic: 'Avaliação nutricional' }],
      tasks: [{ id: 'task-1', subject: 'Nutrição Clínica', topic: 'Dietoterapia' }],
      reviewHistory: [{ id: 'rev-1', questionId: 'q-1', subject: 'Nutrição Clínica', topic: 'Avaliação nutricional' }],
      errors: [{ id: 'err-1', questionId: 'q-1', subject: 'Nutrição Clínica', topic: 'Dietoterapia' }],
      mocks: [{ id: 'mock-1', bySubject: [{ subject: 'Nutrição Clínica', correct: 2, total: 3 }] }],
      activeMock: { questions: [{ id: 'q-1', subject: 'Nutrição Clínica', topic: 'Avaliação nutricional' }] },
      mockResult: {
        questions: [{ id: 'q-1', subject: 'Nutrição Clínica', topic: 'Avaliação nutricional' }],
        bySubject: [{ subject: 'Nutrição Clínica', correct: 2, total: 3 }],
      },
    };
    const original = { schemaVersion: 1, data: legacy };
    const { values } = mockLocalStorage({ [STORAGE_KEY]: JSON.stringify(original) });

    const migrated = await new LocalStorageWorkspaceRepository().load();
    const subject = (migrated.subjects as Array<{ id: string; topicRecords: Array<{ id: string; name: string }> }>)[0];
    const question = (migrated.questions as Array<{ subjectId?: string; topicId?: string }>)[0];
    const task = (migrated.tasks as Array<{ subjectId?: string; topicId?: string }>)[0];
    const review = (migrated.reviewHistory as Array<{ subjectId?: string; topicId?: string }>)[0];
    const error = (migrated.errors as Array<{ subjectId?: string; topicId?: string }>)[0];
    const mockScore = (migrated.mocks as Array<{ bySubject: Array<{ subjectId?: string }> }>)[0].bySubject[0];
    const activeQuestion = (migrated.activeMock as { questions: Array<{ subjectId?: string; topicId?: string }> }).questions[0];
    const resultScore = (migrated.mockResult as { bySubject: Array<{ subjectId?: string }> }).bySubject[0];

    expect(subject.topicRecords).toHaveLength(2);
    expect(question.subjectId).toBe('subject-1');
    expect(question.topicId).toBe(subject.topicRecords.find((topic) => topic.name === 'Avaliação nutricional')?.id);
    expect(task.subjectId).toBe('subject-1');
    expect(task.topicId).toBe(subject.topicRecords.find((topic) => topic.name === 'Dietoterapia')?.id);
    expect(review.subjectId).toBe('subject-1');
    expect(review.topicId).toBe(question.topicId);
    expect(error.subjectId).toBe('subject-1');
    expect(error.topicId).toBe(subject.topicRecords.find((topic) => topic.name === 'Dietoterapia')?.id);
    expect(mockScore.subjectId).toBe('subject-1');
    expect(activeQuestion.subjectId).toBe('subject-1');
    expect(activeQuestion.topicId).toBe(question.topicId);
    expect(resultScore.subjectId).toBe('subject-1');
    expect(JSON.parse(values.get(STORAGE_KEY) ?? '{}').schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(JSON.parse(values.get(`${STORAGE_KEY}.backup.v1`) ?? '{}')).toEqual(original);
  });

  it('migrates version 2 snapshots to the current schema without replacing stable IDs', async () => {
    const legacy = {
      subjects: [{
        id: 'subject-stable',
        name: 'Nutrição Clínica',
        topics: ['Dietoterapia'],
        topicRecords: [{ id: 'topic-stable', name: 'Dietoterapia' }],
      }],
      questions: [{ id: 'question-stable', subject: 'Nutrição Clínica', topic: 'Dietoterapia' }],
    };
    const original = { schemaVersion: 2, data: legacy };
    const { values } = mockLocalStorage({ [STORAGE_KEY]: JSON.stringify(original) });

    const migrated = await new LocalStorageWorkspaceRepository().load();
    const subject = (migrated.subjects as Array<{ id: string; topicRecords: Array<{ id: string }> }>)[0];
    const question = (migrated.questions as Array<{ subjectId?: string; topicId?: string }>)[0];

    expect(subject.id).toBe('subject-stable');
    expect(subject.topicRecords[0].id).toBe('topic-stable');
    expect(question.subjectId).toBe('subject-stable');
    expect(question.topicId).toBe('topic-stable');
    expect(JSON.parse(values.get(STORAGE_KEY) ?? '{}').schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(JSON.parse(values.get(`${STORAGE_KEY}.backup.v2`) ?? '{}')).toEqual(original);
  });

  it('does not guess a subject relationship when legacy names are ambiguous', async () => {
    const legacy = {
      subjects: [
        { id: 'subject-a', name: 'Nutrição', topics: ['Clínica'] },
        { id: 'subject-b', name: 'Nutrição', topics: ['Clínica'] },
      ],
      questions: [{ id: 'question-1', subject: 'Nutrição', topic: 'Clínica' }],
    };
    const { values } = mockLocalStorage({ [STORAGE_KEY]: JSON.stringify(legacy) });

    const migrated = await new LocalStorageWorkspaceRepository().load();
    const question = (migrated.questions as Array<{ subjectId?: string }>)[0];

    expect(question.subjectId).toBeUndefined();
    expect(JSON.parse(values.get(STORAGE_KEY) ?? '{}').schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(values.has(`${STORAGE_KEY}.backup.v0`)).toBe(true);
  });

  it('loads an already versioned snapshot without changing it', async () => {
    const snapshot = { questions: [{ id: 'q-1' }], theme: 'light' };
    const envelope = { schemaVersion: CURRENT_SCHEMA_VERSION, data: snapshot };
    const { storage } = mockLocalStorage({ [STORAGE_KEY]: JSON.stringify(envelope) });

    await expect(new LocalStorageWorkspaceRepository().load()).resolves.toEqual(snapshot);
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it('rejects malformed JSON without overwriting the original value', async () => {
    const original = '{invalid json';
    const { values, storage } = mockLocalStorage({ [STORAGE_KEY]: original });

    await expect(new LocalStorageWorkspaceRepository().load()).rejects.toThrow(/conteúdo original foi preservado/i);
    expect(values.get(STORAGE_KEY)).toBe(original);
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it('rejects unsupported future schema versions without overwriting them', async () => {
    const original = JSON.stringify({ schemaVersion: CURRENT_SCHEMA_VERSION + 1, data: { questions: [] } });
    const { values, storage } = mockLocalStorage({ [STORAGE_KEY]: original });

    await expect(new LocalStorageWorkspaceRepository().load()).rejects.toThrow(/versão mais recente/i);
    expect(values.get(STORAGE_KEY)).toBe(original);
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it('serializes and saves the workspace using the current schema version', async () => {
    const { storage, values } = mockLocalStorage();
    const snapshot = { profileName: 'Estudante', questions: [] };

    await new LocalStorageWorkspaceRepository().save(snapshot);

    expect(JSON.parse(values.get(STORAGE_KEY) ?? '{}')).toEqual({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      data: snapshot,
    });
    expect(storage.setItem).toHaveBeenCalledWith(STORAGE_KEY, JSON.stringify({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      data: snapshot,
    }));
  });

  it('removes only the workspace snapshot when cleared', async () => {
    const { storage, values } = mockLocalStorage({ [STORAGE_KEY]: '{}', [`${STORAGE_KEY}${SNAPSHOT_BACKUP_SUFFIX}`]: '{}', [`${STORAGE_KEY}.backup.v1`]: '{}', [`${STORAGE_KEY}.backup.v2`]: '{}', [`${STORAGE_KEY}.pre-restore.2026-12-31`]: '{}', unrelated: 'keep' });

    await new LocalStorageWorkspaceRepository().clear();

    expect(storage.removeItem).toHaveBeenCalledWith(STORAGE_KEY);
    expect(values.has(STORAGE_KEY)).toBe(false);
    expect(values.has(`${STORAGE_KEY}${SNAPSHOT_BACKUP_SUFFIX}`)).toBe(false);
    expect(values.has(`${STORAGE_KEY}.backup.v1`)).toBe(false);
    expect(values.has(`${STORAGE_KEY}.backup.v2`)).toBe(false);
    expect(values.get('unrelated')).toBe('keep');
    expect([...values.keys()].some((key) => key.startsWith(`${STORAGE_KEY}.pre-restore.`))).toBe(false);
  });
  it('preserves the original snapshot and backup when writing the migrated snapshot fails', async () => {
    const legacy = {
      subjects: [{ id: 'subject-1', name: 'Nutrição Clínica', topics: ['Dietoterapia'] }],
      questions: [{ id: 'q-1', subject: 'Nutrição Clínica', topic: 'Dietoterapia' }],
    };
    const originalRaw = JSON.stringify({ schemaVersion: 1, data: legacy });
    const values = new Map([[STORAGE_KEY, originalRaw]]);
    const storage = {
      getItem: vi.fn((key: string) => values.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => {
        if (key === STORAGE_KEY) throw new Error('Quota de armazenamento excedida');
        values.set(key, value);
      }),
      removeItem: vi.fn((key: string) => values.delete(key)),
    };
    vi.stubGlobal('localStorage', storage);

    await expect(new LocalStorageWorkspaceRepository().load()).rejects.toThrow('Quota de armazenamento excedida');

    expect(values.get(STORAGE_KEY)).toBe(originalRaw);
    expect(JSON.parse(values.get(`${STORAGE_KEY}.backup.v1`) ?? '{}')).toEqual({
      schemaVersion: 1,
      data: legacy,
    });
  });

  it('preserves existing topic IDs and avoids duplicating equivalent topic labels', async () => {
    const legacy = {
      subjects: [{
        id: 'subject-1',
        name: 'Nutrição Clínica',
        topics: ['Dietoterapia', ' dietoterapia '],
        topicRecords: [{ id: 'topic-stable', name: 'Dietoterapia' }],
      }],
      questions: [{ id: 'q-1', subject: 'Nutrição Clínica', topic: 'Dietoterapia' }],
    };
    mockLocalStorage({ [STORAGE_KEY]: JSON.stringify({ schemaVersion: 1, data: legacy }) });

    const migrated = await new LocalStorageWorkspaceRepository().load();
    const subject = (migrated.subjects as Array<{ topicRecords: Array<{ id: string; name: string }> }>)[0];
    const question = (migrated.questions as Array<{ topicId?: string }>)[0];

    expect(subject.topicRecords).toEqual([{ id: 'topic-stable', name: 'Dietoterapia' }]);
    expect(question.topicId).toBe('topic-stable');
  });

});


describe('workspace backup validation and restore', () => {
  const completeSnapshot = {
    theme: 'light',
    screen: 'planning',
    isAuthenticated: true,
    profileName: 'Estudante',
    profileEmail: 'estudante@example.com',
    profileGoal: 'Nutrição',
    fsrsRetention: 90,
    defaultMockDuration: 40,
    defaultMockFocus: true,
    enableSounds: true,
    subjects: [{ id: 'subject-1', name: 'Nutrição', topics: ['Bioquímica'] }],
    questions: [{ id: 'question-1', subject: 'Nutrição', topic: 'Bioquímica', statement: 'Questão de teste', options: [] }],
    tasks: [{ id: 'task-1', title: 'Revisar', done: false }],
    mocks: [{ id: 'mock-1', title: 'Simulado', bySubject: [] }],
    errors: [{ id: 'error-1', title: 'Erro', subject: 'Nutrição', topic: 'Bioquímica', refLabel: 'Questão 1', tag: 'Conceito', dueToday: true, reviewed: false, scheduledLabel: 'Revisar hoje', date: '31/12', accuracyLabel: 'Novo', whereIMissed: 'Interpretação', note: 'Revisar conceito' }],
    activeMock: null,
    mockResult: null,
    sentErrorIds: [],
    reviewHistory: [{ id: 'review-1', questionId: 'question-1', subject: 'Nutrição', topic: 'Bioquímica', reviewedAt: '2026-12-31T12:00:00.000Z', correct: true, grade: 'Good', source: 'review' }],
  };

  it('accepts a complete versioned backup and preserves all sections', () => {
    const decoded = validateWorkspaceBackup({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      data: completeSnapshot,
    });
    expect(decoded).toEqual(completeSnapshot);
  });

  it('rejects incomplete backups before they can replace workspace data', () => {
    const incomplete = { ...completeSnapshot };
    delete (incomplete as Partial<typeof completeSnapshot>).reviewHistory;

    expect(() => validateWorkspaceBackup({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      data: incomplete,
    })).toThrow(/incompleto/i);
  });

  it('preserves the current snapshot before restoring a valid backup', async () => {
    const currentRaw = JSON.stringify({ schemaVersion: CURRENT_SCHEMA_VERSION, data: { profileName: 'Atual' } });
    const { values } = mockLocalStorage({ [STORAGE_KEY]: currentRaw });
    const repository = new LocalStorageWorkspaceRepository();

    await repository.restore(completeSnapshot);

    const recoveryEntries = [...values.entries()].filter(([key]) => key.startsWith(`${STORAGE_KEY}.pre-restore.`));
    expect(recoveryEntries).toHaveLength(1);
    expect(recoveryEntries[0][1]).toBe(currentRaw);
    expect(JSON.parse(values.get(STORAGE_KEY) ?? '{}')).toEqual({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      data: completeSnapshot,
    });
  });

  it('keeps the current snapshot intact if the restored snapshot cannot be written', async () => {
    const currentRaw = JSON.stringify({ schemaVersion: CURRENT_SCHEMA_VERSION, data: { profileName: 'Atual' } });
    const values = new Map([[STORAGE_KEY, currentRaw]]);
    const storage = {
      getItem: vi.fn((key: string) => values.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => {
        if (key === STORAGE_KEY) throw new Error('Quota de armazenamento excedida');
        values.set(key, value);
      }),
      removeItem: vi.fn((key: string) => values.delete(key)),
    };
    vi.stubGlobal('localStorage', storage);
    const repository = new LocalStorageWorkspaceRepository();

    await expect(repository.restore(completeSnapshot)).rejects.toThrow('Quota de armazenamento excedida');
    expect(values.get(STORAGE_KEY)).toBe(currentRaw);
    expect([...values.keys()].some((key) => key.startsWith(`${STORAGE_KEY}.pre-restore.`))).toBe(true);
  });
});
