import { workspaceRepository, type WorkspaceSnapshot } from '../data/repositories/workspaceRepository';

let cachedWorkspace: WorkspaceSnapshot = {};
let writeQueue: Promise<void> = Promise.resolve();

export async function initializeStorage(): Promise<void> {
  cachedWorkspace = await workspaceRepository.load();
}

export function readSaved<T>(key: string, fallback: T): T {
  return (cachedWorkspace[key] as T | undefined) ?? fallback;
}

export function saveWorkspace(snapshot: WorkspaceSnapshot): void {
  cachedWorkspace = snapshot;
  writeQueue = writeQueue
    .then(() => workspaceRepository.save(snapshot))
    .catch((error: unknown) => {
      console.error('Não foi possível salvar os dados do Study System.', error);
    });
}

export function clearWorkspace(): void {
  cachedWorkspace = {};
  writeQueue = writeQueue
    .then(() => workspaceRepository.clear())
    .catch((error: unknown) => {
      console.error('Não foi possível limpar os dados do Study System.', error);
    });
}
