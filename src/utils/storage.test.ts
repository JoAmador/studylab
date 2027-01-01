import { afterEach, describe, expect, it, vi } from 'vitest';
import { workspaceRepository } from '../data/repositories/workspaceRepository';
import { clearWorkspace, getSaveStatus, retryWorkspaceSave, saveWorkspace, subscribeToSaveStatus } from './storage';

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


describe('workspace clearing', () => {
  it('preserves the latest snapshot when local deletion fails', async () => {
    const snapshot = { profileName: 'Estudante', questions: [{ id: 'q1' }] };
    await saveWorkspace(snapshot);

    const clear = vi.spyOn(workspaceRepository, 'clear')
      .mockRejectedValueOnce(new Error('Acesso ao armazenamento negado'));
    const save = vi.spyOn(workspaceRepository, 'save').mockResolvedValue(undefined);

    await expect(clearWorkspace()).rejects.toThrow('Acesso ao armazenamento negado');
    await retryWorkspaceSave();

    expect(clear).toHaveBeenCalledOnce();
    expect(save).toHaveBeenCalledWith(snapshot);
    expect(getSaveStatus()).toEqual({ state: 'saved', error: null });
  });
});
