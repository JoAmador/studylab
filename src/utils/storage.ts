import { workspaceRepository, type WorkspaceSnapshot } from '../data/repositories/workspaceRepository';
import { auditWorkspaceIntegrity, type WorkspaceIntegrityIssue } from '../data/repositories/workspaceIntegrity';
import { encodeWorkspaceSnapshot, validateWorkspaceBackup } from '../data/repositories/workspaceSnapshot';

export type WorkspaceSaveState = 'idle' | 'saving' | 'saved' | 'error';
export interface WorkspaceSaveStatus {
  state: WorkspaceSaveState;
  error: string | null;
}

let cachedWorkspace: WorkspaceSnapshot = {};
let latestSnapshot: WorkspaceSnapshot = {};
let integrityIssues: WorkspaceIntegrityIssue[] = [];
let writeQueue: Promise<void> = Promise.resolve();
let revision = 0;
let saveStatus: WorkspaceSaveStatus = { state: 'idle', error: null };
const saveStatusListeners = new Set<() => void>();

function publishSaveStatus(nextStatus: WorkspaceSaveStatus) {
  saveStatus = nextStatus;
  saveStatusListeners.forEach((listener) => listener());
}

export function subscribeToSaveStatus(listener: () => void) {
  saveStatusListeners.add(listener);
  return () => saveStatusListeners.delete(listener);
}

export function getSaveStatus() {
  return saveStatus;
}

export async function initializeStorage(): Promise<void> {
  cachedWorkspace = await workspaceRepository.load();
  latestSnapshot = cachedWorkspace;
  integrityIssues = auditWorkspaceIntegrity(cachedWorkspace);
}

/** Diagnóstico atualizado do snapshot carregado; não altera nem remove dados. */
export function getWorkspaceIntegrityIssues(): WorkspaceIntegrityIssue[] {
  return integrityIssues;
}

export function readSaved<T>(key: string, fallback: T): T {
  return (cachedWorkspace[key] as T | undefined) ?? fallback;
}

function enqueuePersistence(operation: () => Promise<void>): Promise<void> {
  const currentRevision = ++revision;
  publishSaveStatus({ state: 'saving', error: null });

  const pendingWrite = writeQueue.catch(() => undefined).then(operation);
  writeQueue = pendingWrite;

  pendingWrite.then(
    () => {
      if (currentRevision === revision) publishSaveStatus({ state: 'saved', error: null });
    },
    (error: unknown) => {
      console.error('Não foi possível persistir os dados do Study System.', error);
      if (currentRevision === revision) {
        publishSaveStatus({
          state: 'error',
          error: error instanceof Error ? error.message : 'Erro desconhecido ao gravar os dados locais.',
        });
      }
    }
  );

  return pendingWrite;
}

export function saveWorkspace(snapshot: WorkspaceSnapshot): Promise<void> {
  cachedWorkspace = snapshot;
  latestSnapshot = snapshot;
  integrityIssues = auditWorkspaceIntegrity(snapshot);
  return enqueuePersistence(() => workspaceRepository.save(snapshot));
}

/** Repete a gravação do snapshot mais recente após uma falha. */
export function retryWorkspaceSave(): Promise<void> {
  return saveWorkspace(latestSnapshot);
}

export function clearWorkspace(): Promise<void> {
  // Só atualiza o cache depois que a remoção física for concluída.
  // Se o navegador bloquear a operação, os dados atuais continuam disponíveis
  // e podem ser preservados/regravados sem deixar a interface em estado inconsistente.
  return enqueuePersistence(async () => {
    await workspaceRepository.clear();
    cachedWorkspace = {};
    latestSnapshot = {};
    integrityIssues = [];
  });
}


/** Gera o envelope versionado do snapshot completo mais recente. */
export function createWorkspaceBackup() {
  return encodeWorkspaceSnapshot(latestSnapshot);
}

/** Valida e restaura o backup; o repositório preserva o estado anterior antes da gravação. */
export function restoreWorkspaceBackup(value: unknown): Promise<WorkspaceSnapshot> {
  const snapshot = validateWorkspaceBackup(value);
  return enqueuePersistence(async () => {
    await workspaceRepository.restore(snapshot);
    cachedWorkspace = snapshot;
    latestSnapshot = snapshot;
    integrityIssues = auditWorkspaceIntegrity(snapshot);
  }).then(() => snapshot);
}
