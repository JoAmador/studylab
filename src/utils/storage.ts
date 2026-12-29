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

// Migração única: traz os dados salvos com o nome antigo do app.
const LEGACY_KEY = 'provy_study_workspace_v2';
try {
  const old = localStorage.getItem(LEGACY_KEY);
  if (old && !localStorage.getItem(STORAGE_KEY)) {
    localStorage.setItem(STORAGE_KEY, old.replaceAll('@provy.app', '@studylab.app'));
    localStorage.removeItem(LEGACY_KEY);
  }
} catch {
  /* armazenamento indisponível */
}
