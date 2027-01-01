import type { WorkspaceSnapshot } from './workspaceRepository';
import { createId } from '../../utils/createId';

export const CURRENT_SCHEMA_VERSION = 3;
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

function normalizeLabel(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLocaleLowerCase('pt-BR') : '';
}

function migrateRelationships(snapshot: WorkspaceSnapshot): WorkspaceSnapshot {
  const next: WorkspaceSnapshot = { ...snapshot };
  const subjects = Array.isArray(next.subjects)
    ? next.subjects.filter(isRecord).map((subject) => ({ ...subject }))
    : [];
  const subjectById = new Map<string, Record<string, unknown>>();
  const subjectNameCounts = new Map<string, number>();
  const subjectByUniqueName = new Map<string, Record<string, unknown>>();
  const topicBySubjectAndName = new Map<string, { id: string; name: string }>();

  // Primeiro garante identidade para matérias legadas e conta nomes ambíguos.
  for (const subject of subjects) {
    if (typeof subject.id !== 'string' || !subject.id.trim()) subject.id = createId();
    const name = normalizeLabel(subject.name);
    if (name) subjectNameCounts.set(name, (subjectNameCounts.get(name) || 0) + 1);
  }

  for (const subject of subjects) {
    const subjectId = String(subject.id);
    const subjectName = normalizeLabel(subject.name);
    subjectById.set(subjectId, subject);
    if (subjectName && subjectNameCounts.get(subjectName) === 1) {
      subjectByUniqueName.set(subjectName, subject);
    }

    const existingTopics = Array.isArray(subject.topicRecords)
      ? subject.topicRecords.filter((topic): topic is Record<string, unknown> =>
          isRecord(topic) && typeof topic.id === 'string' && Boolean(topic.id.trim()) &&
          typeof topic.name === 'string' && Boolean(topic.name.trim()))
      : [];
    const names = Array.isArray(subject.topics)
      ? subject.topics.filter((topic): topic is string => typeof topic === 'string')
      : [];
    const topicRecords: Array<Record<string, unknown>> = [];
    const seenNames = new Set<string>();
    const seenIds = new Set<string>();

    for (const topic of existingTopics) {
      const normalized = normalizeLabel(topic.name);
      const id = String(topic.id);
      if (!normalized || seenNames.has(normalized) || seenIds.has(id)) continue;
      topicRecords.push(topic);
      seenNames.add(normalized);
      seenIds.add(id);
    }

    for (const name of names) {
      const normalized = normalizeLabel(name);
      if (!normalized || seenNames.has(normalized)) continue;
      const topic = { id: createId(), name: name.trim() };
      topicRecords.push(topic);
      seenNames.add(normalized);
      seenIds.add(topic.id);
    }

    subject.topicRecords = topicRecords;
    for (const topic of topicRecords) {
      topicBySubjectAndName.set(
        `${subjectId}::${normalizeLabel(topic.name)}`,
        { id: String(topic.id), name: String(topic.name) }
      );
    }
  }

  const attachRelationship = (value: unknown): unknown => {
    if (!isRecord(value)) return value;
    const subject = typeof value.subjectId === 'string'
      ? subjectById.get(value.subjectId)
      : subjectByUniqueName.get(normalizeLabel(value.subject));
    if (!subject || typeof subject.id !== 'string') return value;

    const topic = typeof value.topicId === 'string'
      ? (subject.topicRecords as Array<Record<string, unknown>> | undefined)
          ?.find((item) => item.id === value.topicId)
      : topicBySubjectAndName.get(`${subject.id}::${normalizeLabel(value.topic)}`);

    return {
      ...value,
      subjectId: subject.id,
      ...(topic && typeof topic.id === 'string' ? { topicId: topic.id } : {}),
    };
  };

  if (Array.isArray(next.subjects)) next.subjects = subjects;
  for (const key of ['questions', 'tasks', 'errors', 'reviewHistory'] as const) {
    if (Array.isArray(next[key])) next[key] = (next[key] as unknown[]).map(attachRelationship);
  }
  if (Array.isArray(next.mocks)) {
    next.mocks = (next.mocks as unknown[]).map((mock) => {
      if (!isRecord(mock) || !Array.isArray(mock.bySubject)) return mock;
      return { ...mock, bySubject: mock.bySubject.map(attachRelationship) };
    });
  }

  const attachQuestionCollection = (value: unknown): unknown => {
    if (!isRecord(value)) return value;
    return {
      ...value,
      ...(Array.isArray(value.questions) ? { questions: value.questions.map(attachRelationship) } : {}),
      ...(Array.isArray(value.bySubject) ? { bySubject: value.bySubject.map(attachRelationship) } : {}),
    };
  };
  if (next.activeMock) next.activeMock = attachQuestionCollection(next.activeMock) as WorkspaceSnapshot[string];
  if (next.mockResult) next.mockResult = attachQuestionCollection(next.mockResult) as WorkspaceSnapshot[string];

  return next;
}

/** Validação de fronteira e migrações sequenciais sem descartar o conteúdo original. */
export function decodeWorkspaceSnapshot(value: unknown): {
  snapshot: WorkspaceSnapshot;
  needsMigration: boolean;
  original: unknown;
  sourceVersion: number;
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

    if (value.schemaVersion === CURRENT_SCHEMA_VERSION) {
      return { snapshot: value.data, needsMigration: false, original: value, sourceVersion: CURRENT_SCHEMA_VERSION };
    }
    if (value.schemaVersion >= 1 && value.schemaVersion < CURRENT_SCHEMA_VERSION) {
      return { snapshot: migrateRelationships(value.data), needsMigration: true, original: value, sourceVersion: value.schemaVersion };
    }
    throw new SnapshotMigrationError(`Não existe migração disponível da versão ${value.schemaVersion}.`);
  }

  // v0: snapshot legado sem envelope.
  return { snapshot: migrateRelationships(value), needsMigration: true, original: value, sourceVersion: 0 };
}

export function encodeWorkspaceSnapshot(snapshot: WorkspaceSnapshot): VersionedWorkspaceSnapshot {
  return { schemaVersion: CURRENT_SCHEMA_VERSION, data: snapshot };
}

export function isWorkspaceRecord(value: unknown): value is WorkspaceSnapshot {
  return isRecord(value);
}

/** Valida um backup completo antes de permitir qualquer substituição do workspace. */
export function validateWorkspaceBackup(value: unknown): WorkspaceSnapshot {
  const decoded = decodeWorkspaceSnapshot(value);
  const snapshot = decoded.snapshot;
  const requiredArrays = ['subjects', 'questions', 'tasks', 'mocks', 'errors', 'sentErrorIds', 'reviewHistory'];
  for (const key of requiredArrays) {
    if (!Array.isArray(snapshot[key])) {
      throw new SnapshotMigrationError(`O backup está incompleto: a seção "${key}" não é uma lista válida.`);
    }
  }

  const stringFields = {
    subjects: ['id', 'name'],
    questions: ['id', 'subject', 'topic', 'statement'],
    tasks: ['id', 'title'],
    mocks: ['id', 'title'],
    errors: ['id', 'title', 'subject', 'topic', 'refLabel', 'tag', 'scheduledLabel', 'date', 'accuracyLabel', 'whereIMissed', 'note'],
    reviewHistory: ['id', 'questionId', 'subject', 'topic', 'reviewedAt', 'grade', 'source'],
  } as const;
  for (const key of Object.keys(stringFields) as Array<keyof typeof stringFields>) {
    const entries = snapshot[key] as unknown[];
    for (const [index, entry] of entries.entries()) {
      if (!isRecord(entry) || stringFields[key].some((field) => typeof entry[field] !== 'string' || !(entry[field] as string).trim())) {
        throw new SnapshotMigrationError(`O backup contém um registro inválido na seção "${key}" (posição ${index + 1}).`);
      }
    }
  }
  if ((snapshot.subjects as Array<Record<string, unknown>>).some((subject) =>
    !Array.isArray(subject.topics) || subject.topics.some((topic) => typeof topic !== 'string'))) {
    throw new SnapshotMigrationError('O backup contém uma lista de assuntos inválida.');
  }
  if ((snapshot.questions as Array<Record<string, unknown>>).some((question) =>
    !Array.isArray(question.options) || question.options.some((option) => typeof option !== 'string'))) {
    throw new SnapshotMigrationError('O backup contém alternativas de questões inválidas.');
  }
  if ((snapshot.tasks as Array<Record<string, unknown>>).some((task) => typeof task.done !== 'boolean')) {
    throw new SnapshotMigrationError('O backup contém tarefas com estado inválido.');
  }
  if ((snapshot.mocks as Array<Record<string, unknown>>).some((mock) => !Array.isArray(mock.bySubject))) {
    throw new SnapshotMigrationError('O backup contém resultados de simulados inválidos.');
  }

  if ((snapshot.errors as Array<Record<string, unknown>>).some((error) => typeof error.dueToday !== 'boolean' || typeof error.reviewed !== 'boolean')) {
    throw new SnapshotMigrationError('O backup contém registros do caderno de erros com estado inválido.');
  }
  if ((snapshot.reviewHistory as Array<Record<string, unknown>>).some((review) => typeof review.correct !== 'boolean' || !['Again', 'Hard', 'Good', 'Easy'].includes(String(review.grade)) || !['review', 'mock'].includes(String(review.source)))) {
    throw new SnapshotMigrationError('O backup contém registros de revisão FSRS inválidos.');
  }
  if ((snapshot.sentErrorIds as unknown[]).some((id) => typeof id !== 'string')) {
    throw new SnapshotMigrationError('O backup contém identificadores de erros inválidos.');
  }

  const requiredStrings = ['profileName', 'profileEmail', 'profileGoal'];
  for (const key of requiredStrings) {
    if (typeof snapshot[key] !== 'string') {
      throw new SnapshotMigrationError(`O backup está incompleto: o campo "${key}" é inválido.`);
    }
  }

  if (!['light', 'paper', 'dark', 'midnight'].includes(String(snapshot.theme))) {
    throw new SnapshotMigrationError('O backup contém um tema desconhecido.');
  }
  if (typeof snapshot.isAuthenticated !== 'boolean' ||
      typeof snapshot.defaultMockFocus !== 'boolean' ||
      typeof snapshot.enableSounds !== 'boolean') {
    throw new SnapshotMigrationError('O backup contém preferências booleanas inválidas.');
  }
  if (typeof snapshot.fsrsRetention !== 'number' || snapshot.fsrsRetention < 80 || snapshot.fsrsRetention > 97 ||
      typeof snapshot.defaultMockDuration !== 'number' || snapshot.defaultMockDuration < 0 || snapshot.defaultMockDuration > 360) {
    throw new SnapshotMigrationError('O backup contém configurações de estudo fora dos limites permitidos.');
  }
  if (snapshot.activeMock !== null && !isRecord(snapshot.activeMock)) {
    throw new SnapshotMigrationError('A sessão de simulado salva no backup é inválida.');
  }
  if (snapshot.mockResult !== null && !isRecord(snapshot.mockResult)) {
    throw new SnapshotMigrationError('O resultado de simulado salvo no backup é inválido.');
  }

  return snapshot;
}
