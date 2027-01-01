import { afterEach, describe, expect, it, vi } from 'vitest';
import { workspaceRepository } from '../data/repositories/workspaceRepository';
import { clearWorkspace, getSaveStatus, getWorkspaceIntegrityIssues, initializeStorage, retryWorkspaceSave, saveWorkspace, subscribeToSaveStatus } from './storage';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('workspace integrity diagnostics', () => {
  it('audits the loaded snapshot without changing it', async () => {
    const snapshot = {
      subjects: [{ id: 'subject-1', topicRecords: [] }],
      questions: [{ id: 'question-1', subjectId: 'missing-subject' }],
    };
    vi.spyOn(workspaceRepository, 'load').mockResolvedValue(snapshot);

    await initializeStorage();

    expect(getWorkspaceIntegrityIssues()).toMatchObject([
      { severity: 'warning', code: 'missing-subject', path: 'questions[0]' },
    ]);
    expect(snapshot.questions[0].subjectId).toBe('missing-subject');
  });
});

describe('workspace save status', () => {
  it('reports a failed write and allows retrying the latest snapshot', async () => {
    const save = vi.spyOn(workspaceRepository, 'save')
      .mockRejectedValueOnce(new Error('Quota de armazenamento excedida'))
      .mockResolvedValueOnce(undefined);
    const listener = vi.fn();
    const unsubscribe = subscribeToSaveStatus(listener);
    const snapshot = { profileName: 'Estudante', questions: [] };

    await expect(saveWorkspace(snapshot)).rejects.toThrow('Quota de armazenamento excedida');
    expect(getSaveStatus()).toEqual({
      state: 'error',
      error: 'Quota de armazenamento excedida',
    });

    await retryWorkspaceSave();

    expect(save).toHaveBeenCalledTimes(2);
    expect(save).toHaveBeenLastCalledWith(snapshot);
    expect(getSaveStatus()).toEqual({ state: 'saved', error: null });
    expect(listener).toHaveBeenCalled();
    unsubscribe();
  });
});


describe('workspace clearing', () => {
  it('preserves the latest snapshot when local deletion fails', async () => {
    const snapshot = { profileName: 'Estudante', questions: [{ id: 'q1' }] };
    // O teste roda em ambiente Node sem localStorage: simula a persistência
    // inicial para que a verificação foque na recuperação após a falha de clear.
    const save = vi.spyOn(workspaceRepository, 'save').mockResolvedValue(undefined);
    await saveWorkspace(snapshot);
    save.mockClear();

    const clear = vi.spyOn(workspaceRepository, 'clear')
      .mockRejectedValueOnce(new Error('Acesso ao armazenamento negado'));

    await expect(clearWorkspace()).rejects.toThrow('Acesso ao armazenamento negado');
    await retryWorkspaceSave();

    expect(clear).toHaveBeenCalledOnce();
    expect(save).toHaveBeenCalledWith(snapshot);
    expect(getSaveStatus()).toEqual({ state: 'saved', error: null });
  });
});
