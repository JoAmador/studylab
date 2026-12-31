import { STORAGE_KEY } from '../constants';

export type WorkspaceSnapshot = Record<string, unknown>;

/**
 * Contrato de persistência do workspace.
 * A interface assíncrona permite trocar o adaptador local por Supabase
 * sem acoplar componentes e regras de domínio ao provedor de dados.
 */
export interface WorkspaceRepository {
  load(): Promise<WorkspaceSnapshot>;
  save(snapshot: WorkspaceSnapshot): Promise<void>;
  clear(): Promise<void>;
}

export class LocalStorageWorkspaceRepository implements WorkspaceRepository {
  async load(): Promise<WorkspaceSnapshot> {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed: unknown = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? parsed as WorkspaceSnapshot
        : {};
    } catch {
      return {};
    }
  }

  async save(snapshot: WorkspaceSnapshot): Promise<void> {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  }

  async clear(): Promise<void> {
    localStorage.removeItem(STORAGE_KEY);
  }
}

/** Ponto único de composição: no futuro, trocar aqui pelo repositório Supabase. */
export const workspaceRepository: WorkspaceRepository = new LocalStorageWorkspaceRepository();
