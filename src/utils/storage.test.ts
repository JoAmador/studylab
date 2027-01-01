import { afterEach, describe, expect, it, vi } from 'vitest';
import { workspaceRepository } from '../data/repositories/workspaceRepository';
import { getSaveStatus, retryWorkspaceSave, saveWorkspace, subscribeToSaveStatus } from './storage';

afterEach(() => {
  vi.restoreAllMocks();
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
