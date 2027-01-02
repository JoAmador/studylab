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
  constructor(private readonly storageOverride?: Storage) {}

  private get storage(): Storage {
    const storage = this.storageOverride ?? globalThis.localStorage;
    if (!storage) throw new Error('O armazenamento local não está disponível neste ambiente.');
    return storage;
  }

  async load(): Promise<WorkspaceSnapshot> {
    const raw = this.storage.getItem(STORAGE_KEY);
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
      if (!this.storage.getItem(backupKey)) {
        this.storage.setItem(backupKey, JSON.stringify(decoded.original));
      }
      await this.save(decoded.snapshot);
    }
    return decoded.snapshot;
  }

  async save(snapshot: WorkspaceSnapshot): Promise<void> {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(encodeWorkspaceSnapshot(snapshot)));
  }

  async restore(snapshot: WorkspaceSnapshot): Promise<void> {
    const currentRaw = this.storage.getItem(STORAGE_KEY);
    if (currentRaw !== null) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      this.storage.setItem(`${STORAGE_KEY}.pre-restore.${timestamp}`, currentRaw);
    }
    // this.storage.setItem é atômico por chave: se a gravação falhar, o snapshot atual permanece.
    await this.save(snapshot);
  }

  async clear(): Promise<void> {
    this.storage.removeItem(STORAGE_KEY);
    this.storage.removeItem(`${STORAGE_KEY}${SNAPSHOT_BACKUP_SUFFIX}`);
    this.storage.removeItem(`${STORAGE_KEY}.backup.v1`);
    this.storage.removeItem(`${STORAGE_KEY}.backup.v2`);
    // Limpar dados também remove as cópias de recuperação criadas por restaurações anteriores.
    for (let index = this.storage.length - 1; index >= 0; index -= 1) {
      const key = this.storage.key(index);
      if (key?.startsWith(`${STORAGE_KEY}.pre-restore.`)) this.storage.removeItem(key);
    }
  }
}

/**
 * Composição da persistência. O restante da aplicação depende apenas do contrato,
 * e o adaptador pode ser substituído antes de initializeStorage().
 */
let activeRepository: WorkspaceRepository = new LocalStorageWorkspaceRepository();

export const workspaceRepository: WorkspaceRepository = {
  load: () => activeRepository.load(),
  save: (snapshot) => activeRepository.save(snapshot),
  restore: (snapshot) => activeRepository.restore(snapshot),
  clear: () => activeRepository.clear(),
};

/** Injeta o adaptador escolhido no bootstrap, antes de inicializar o workspace. */
export function configureWorkspaceRepository(repository: WorkspaceRepository): void {
  activeRepository = repository;
}

export function getWorkspaceRepository(): WorkspaceRepository {
  return activeRepository;
}
