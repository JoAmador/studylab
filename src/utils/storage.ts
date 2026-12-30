import { STORAGE_KEY } from '../data/constants';

/** Lê um campo salvo no navegador; devolve o padrão se não houver nada. */
export function readSaved<T>(key: string, fallback: T): T {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    return saved?.[key] ?? fallback;
  } catch {
    return fallback;
  }
}

// Limpeza única dos armazenamentos antigos que continham dados de demonstração.
// A versão v3 começa vazia; preferências e dados novos passam a ser gravados nela.
try {
  localStorage.removeItem('studylab_study_workspace_v2');
  localStorage.removeItem('provy_study_workspace_v2');
} catch {
  /* armazenamento indisponível */
}
