import {
  workspaceRepository,
  type WorkspaceSnapshot,
} from '../data/repositories/workspaceRepository';

let cachedWorkspace: WorkspaceSnapshot = {};
let writeQueue: Promise<void> = Promise.resolve();

/** Carrega os dados antes da montagem do React para manter a inicialização síncrona dos hooks. */
export async function initializeStorage(): Promise<void> {
  cachedWorkspace = await workspaceRepository.load();
  try {
    localStorage.removeItem('studylab_study_workspace_v2');
    localStorage.removeItem('provy_study_workspace_v2');
  } catch {
    // O navegador pode bloquear o acesso ao armazenamento.
  }
}

/** Lê um campo do snapshot já carregado; devolve o padrão se não houver valor. */
export function readSaved<T>(key: string, fallback: T): T {
  return (cachedWorkspace[key] as T | undefined) ?? fallback;
}

/** Atualiza o snapshot e serializa gravações para evitar sobrescrita fora de ordem. */
export function saveWorkspace(snapshot: WorkspaceSnapshot): void {
  cachedWorkspace = snapshot;
  writeQueue = writeQueue
    .then(() => workspaceRepository.save(snapshot))
    .catch((error: unknown) => {
      console.error('Não foi possível salvar os dados do Study System.', error);
    });
}

/** Limpa os dados persistidos sem expor o mecanismo de armazenamento ao workspace. */
export function clearWorkspace(): void {
  cachedWorkspace = {};
  writeQueue = writeQueue
    .then(() => workspaceRepository.clear())
    .catch((error: unknown) => {
      console.error('Não foi possível limpar os dados do Study System.', error);
    });
}
