import { createContext, useContext } from 'react';
import type { useWorkspaceController } from './useWorkspaceController';

export const WorkspaceContext = createContext<ReturnType<typeof useWorkspaceController> | null>(null);

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace precisa estar dentro do WorkspaceContext');
  return ctx;
}
