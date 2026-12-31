import { afterEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY } from '../constants';
import { LocalStorageWorkspaceRepository } from './workspaceRepository';

function mockLocalStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  const storage = {
    getItem: vi.fn((key: string) => values.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => values.set(key, value)),
    removeItem: vi.fn((key: string) => values.delete(key)),
  };
  vi.stubGlobal('localStorage', storage);
  return { storage, values };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('LocalStorageWorkspaceRepository', () => {
  it('returns an empty workspace when no snapshot exists', async () => {
    mockLocalStorage();
    const repository = new LocalStorageWorkspaceRepository();

    await expect(repository.load()).resolves.toEqual({});
  });

  it('loads a valid workspace snapshot', async () => {
    const snapshot = { questions: [{ id: 'q-1' }], theme: 'light' };
    mockLocalStorage({ [STORAGE_KEY]: JSON.stringify(snapshot) });
    const repository = new LocalStorageWorkspaceRepository();

    await expect(repository.load()).resolves.toEqual(snapshot);
  });

  it('ignores malformed or non-object snapshots safely', async () => {
    mockLocalStorage({ [STORAGE_KEY]: '{invalid json' });
    const repository = new LocalStorageWorkspaceRepository();
    await expect(repository.load()).resolves.toEqual({});

    const secondStorage = mockLocalStorage({ [STORAGE_KEY]: JSON.stringify(['not', 'a', 'workspace']) });
    await expect(repository.load()).resolves.toEqual({});
    expect(secondStorage.storage.getItem).toHaveBeenCalledWith(STORAGE_KEY);
  });

  it('serializes and saves the workspace snapshot', async () => {
    const { storage, values } = mockLocalStorage();
    const repository = new LocalStorageWorkspaceRepository();
    const snapshot = { profileName: 'Estudante', questions: [] };

    await repository.save(snapshot);

    expect(storage.setItem).toHaveBeenCalledWith(STORAGE_KEY, JSON.stringify(snapshot));
    expect(JSON.parse(values.get(STORAGE_KEY) ?? '{}')).toEqual(snapshot);
  });

  it('removes only the workspace snapshot when cleared', async () => {
    const { storage, values } = mockLocalStorage({ [STORAGE_KEY]: '{}', unrelated: 'keep' });
    const repository = new LocalStorageWorkspaceRepository();

    await repository.clear();

    expect(storage.removeItem).toHaveBeenCalledWith(STORAGE_KEY);
    expect(values.has(STORAGE_KEY)).toBe(false);
    expect(values.get('unrelated')).toBe('keep');
  });
});
