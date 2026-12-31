import type { WorkspaceSnapshot } from './workspaceRepository';

export const CURRENT_SCHEMA_VERSION = 1;
export const SNAPSHOT_BACKUP_SUFFIX = '.backup.v0';

export interface VersionedWorkspaceSnapshot {
  schemaVersion: number;
  data: WorkspaceSnapshot;
}

export class SnapshotMigrationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SnapshotMigrationError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** Validação de fronteira: rejeita envelopes inválidos sem descartar o conteúdo original. */
export function decodeWorkspaceSnapshot(value: unknown): {
  snapshot: WorkspaceSnapshot;
  needsMigration: boolean;
  original: unknown;
} {
  if (!isRecord(value)) {
    throw new SnapshotMigrationError('O arquivo de dados salvo não contém um objeto válido.');
  }

  if ('schemaVersion' in value || 'data' in value) {
    if (typeof value.schemaVersion !== 'number' || !Number.isInteger(value.schemaVersion)) {
      throw new SnapshotMigrationError('A versão do snapshot é inválida.');
    }
    if (value.schemaVersion > CURRENT_SCHEMA_VERSION) {
      throw new SnapshotMigrationError(
        'Os dados foram salvos por uma versão mais recente do Study System. Atualize o aplicativo antes de continuar.'
      );
    }
    if (value.schemaVersion < 1 || !isRecord(value.data)) {
      throw new SnapshotMigrationError('A estrutura versionada dos dados é inválida.');
    }
    if (value.schemaVersion !== CURRENT_SCHEMA_VERSION) {
      throw new SnapshotMigrationError(`Não existe migração disponível da versão ${value.schemaVersion}.`);
    }
    return { snapshot: value.data, needsMigration: false, original: value };
  }

  // v0: snapshot legado sem envelope. Os campos são preservados integralmente.
  return { snapshot: value, needsMigration: true, original: value };
}

export function encodeWorkspaceSnapshot(snapshot: WorkspaceSnapshot): VersionedWorkspaceSnapshot {
  return { schemaVersion: CURRENT_SCHEMA_VERSION, data: snapshot };
}

export function isWorkspaceRecord(value: unknown): value is WorkspaceSnapshot {
  return isRecord(value);
}
