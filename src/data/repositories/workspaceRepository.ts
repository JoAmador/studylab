import { STORAGE_KEY } from '../constants';
import { decodeWorkspaceSnapshot, encodeWorkspaceSnapshot, SNAPSHOT_BACKUP_SUFFIX } from './workspaceSnapshot';

export type WorkspaceSnapshot = Record<string, unknown>;

/** Contrato assíncrono para permitir alternar o adaptador local pelo Supabase. */
export interface WorkspaceRepository {
  load(): Promise<WorkspaceSnapshot>;
  save(snapshot: WorkspaceSnapshot): Promise<void>;
  restore(snapshot: WorkspaceSnapshot): Promise<void>;
  clear(): Promise<void>;
}

export class LocalStorageWorkspaceRepository implements WorkspaceRepository {
  async load(): Promise<WorkspaceSnapshot> {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error('Não foi possível ler os dados locais do Study System. O conteúdo original foi preservado.');
    }

    const decoded = decodeWorkspaceSnapshot(parsed);
    if (decoded.needsMigration) {
      const backupSuffix = decoded.sourceVersion === 0 ? SNAPSHOT_BACKUP_SUFFIX : `.backup.v${decoded.sourceVersion}`;
      const backupKey = `${STORAGE_KEY}${backupSuffix}`;
      if (!localStorage.getItem(backupKey)) {
        localStorage.setItem(backupKey, JSON.stringify(decoded.original));
      }
      await this.save(decoded.snapshot);
    }
    return decoded.snapshot;
  }

  async save(snapshot: WorkspaceSnapshot): Promise<void> {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(encodeWorkspaceSnapshot(snapshot)));
  }

  async restore(snapshot: WorkspaceSnapshot): Promise<void> {
    const currentRaw = localStorage.getItem(STORAGE_KEY);
    if (currentRaw !== null) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      localStorage.setItem(`${STORAGE_KEY}.pre-restore.${timestamp}`, currentRaw);
    }
    // localStorage.setItem é atômico por chave: se a gravação falhar, o snapshot atual permanece.
    await this.save(snapshot);
  }

  async clear(): Promise<void> {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(`${STORAGE_KEY}${SNAPSHOT_BACKUP_SUFFIX}`);
    localStorage.removeItem(`${STORAGE_KEY}.backup.v1`);
    // Limpar dados também remove as cópias de recuperação criadas por restaurações anteriores.
    for (let index = localStorage.length - 1; index >= 0; index -= 1) {
      const key = localStorage.key(index);
      if (key?.startsWith(`${STORAGE_KEY}.pre-restore.`)) localStorage.removeItem(key);
    }
  }
}

/** Ponto único de composição: futuramente recebe o adaptador Supabase. */
export const workspaceRepository: WorkspaceRepository = new LocalStorageWorkspaceRepository();
