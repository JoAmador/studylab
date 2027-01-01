import { useMemo, useRef, useState, type DragEvent } from 'react';
import { motion } from 'framer-motion';
import { FileSpreadsheet, FileJson, FileUp, Download, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useWorkspace } from '../../context/workspace';
import { SUBJECT_COLOR_PALETTE } from '../../data/constants';
import { createId } from '../../utils/createId';
import type { Question, Subject } from '../../types';

type ImportRow = { rowNumber: number; question: Omit<Question, 'id'> | null; errors: string[] };

const normalizeQuestionText = (value: string) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('pt-BR')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim()
  .replace(/\s+/g, ' ');

function getDuplicateKey(question: Pick<Question, 'type' | 'statement' | 'rationale'>) {
  const type = question.type || 'multiple-choice';
  const statement = normalizeQuestionText(question.statement);
  if (!statement) return '';
  return type === 'flashcard'
    ? `${type}|${statement}|${normalizeQuestionText(question.rationale)}`
    : `${type}|${statement}`;
}

function markDuplicateRows(rows: ImportRow[], existingQuestions: Question[]): ImportRow[] {
  const knownKeys = new Set(existingQuestions.map(getDuplicateKey).filter(Boolean));
  return rows.map((row) => {
    if (!row.question) return row;
    const key = getDuplicateKey(row.question as Question);
    if (!key || !knownKeys.has(key)) {
      if (key) knownKeys.add(key);
      return row;
    }
    return { ...row, question: null, errors: [...row.errors, 'Questão duplicada: já existe no banco ou aparece repetida neste arquivo.'] };
  });
}
type RawRow = Record<string, unknown>;

const normalizeKey = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const getValue = (row: RawRow, aliases: string[]) => {
  const entries = Object.entries(row);
  const found = entries.find(([key]) => aliases.includes(normalizeKey(key)));
  return found?.[1];
};
const asText = (value: unknown) => value == null ? '' : String(value).trim();

function readOptions(row: RawRow): string[] {
  const raw = getValue(row, ['options', 'alternatives', 'alternativas', 'opcoes']);
  if (Array.isArray(raw)) return raw.map(asText).filter(Boolean);
  if (typeof raw === 'string' && raw.trim()) {
    const value = raw.trim();
    try {
      const parsed: unknown = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map(asText).filter(Boolean);
    } catch { /* texto separado por delimitador */ }
    return value.split(/\s*\|\s*|\s*;\s*/).map((item) => item.trim()).filter(Boolean);
  }
  const columns = [
    ['a', 'alternativaa', 'optiona', 'opcaoa'],
    ['b', 'alternativab', 'optionb', 'opcaob'],
    ['c', 'alternativac', 'optionc', 'opcaoc'],
    ['d', 'alternativad', 'optiond', 'opcaod'],
    ['e', 'alternativae', 'optione', 'opcaoe'],
  ];
  return columns.map((aliases) => asText(getValue(row, aliases))).filter(Boolean);
}

function parseQuestion(row: RawRow, rowNumber: number): ImportRow {
  const subject = asText(getValue(row, ['subject', 'materia', 'disciplina']));
  const topic = asText(getValue(row, ['topic', 'topico', 'assunto', 'tema']));
  const rawTags = getValue(row, ['tags', 'etiquetas', 'marcadores', 'topics', 'topicos']);
  const tags = Array.isArray(rawTags) ? rawTags.map(asText).filter(Boolean) : asText(rawTags).split(/[;,|]/).map((tag) => tag.trim()).filter(Boolean);
  const rawTypeValue = asText(getValue(row, ['type', 'tipo', 'format', 'formato', 'questiontype', 'tipodequestao']));
  const rawType = normalizeKey(rawTypeValue);
  const supportedTypes = ['flashcard', 'card', 'cartao', 'fichadeestudo', 'multiplechoice', 'multiplaescolha', 'objetiva'];
  const front = asText(getValue(row, ['front', 'frente', 'statement', 'enunciado', 'question', 'pergunta']));
  const back = asText(getValue(row, ['back', 'verso', 'answer', 'resposta', 'resposta curta']));
  const isFlashcard = ['flashcard', 'card', 'cartao', 'fichadeestudo'].includes(rawType) ||
    (Boolean(getValue(row, ['front', 'frente'])) && Boolean(getValue(row, ['back', 'verso'])));
  const statement = front;
  const options = readOptions(row);
  const rawCorrect = getValue(row, ['correct', 'answer', 'gabarito', 'respostacorreta']);
  const correctText = asText(rawCorrect).toUpperCase();
  let correct = -1;
  if (/^[A-E]$/.test(correctText)) correct = correctText.charCodeAt(0) - 65;
  else if (/^\d+$/.test(correctText)) {
    const numeric = Number(correctText);
    correct = numeric >= 1 && numeric <= options.length ? numeric - 1 : numeric;
  } else if (rawCorrect != null) {
    correct = options.findIndex((option) => option.toLowerCase() === asText(rawCorrect).toLowerCase());
  }
  const rawDifficulty = normalizeKey(asText(getValue(row, ['difficulty', 'dificuldade'])));
  const difficulty: Question['difficulty'] = rawDifficulty === 'facil' ? 'Fácil' : rawDifficulty === 'dificil' ? 'Difícil' : 'Média';
  const rationale = isFlashcard ? back : asText(getValue(row, ['rationale', 'explanation', 'explicacao', 'comentario', 'justificativa']));
  const source = asText(getValue(row, ['source', 'fonte', 'referencia', 'material']));
  const errors: string[] = [];
  if (rawType && !supportedTypes.includes(rawType)) errors.push(`Tipo de questão não suportado: "${rawTypeValue}". Use flashcard ou multiple-choice.`);
  if (!statement) errors.push(isFlashcard ? 'Frente do flashcard não informada.' : 'Enunciado não informado.');
  if (isFlashcard && !back) errors.push('Verso/resposta do flashcard não informado.');
  if (!isFlashcard && (options.length < 2 || options.length > 5)) errors.push('A questão precisa ter de 2 a 5 alternativas.');
  if (!isFlashcard && (correct < 0 || correct >= options.length)) errors.push('Gabarito inválido. Use A–E ou o número da alternativa (1–5).');
  return {
    rowNumber,
    question: errors.length ? null : {
      type: isFlashcard ? 'flashcard' : 'multiple-choice',
      subject, topic, statement, options: isFlashcard ? [] : options,
      correct: isFlashcard ? -1 : correct, difficulty,
      retrievability: 100, stability: 'Nova', rationale,
      ...(source ? { source } : {}),
      tags: [...new Set([topic, ...tags].filter(Boolean))],
    },
    errors,
  };
}

function parseFileRows(rows: RawRow[]): ImportRow[] {
  return rows.map((row, index) => parseQuestion(row, index + 2));
}

const CSV_TEMPLATE = [
  'tipo,materia,assunto,frente,verso,enunciado,alternativa_a,alternativa_b,alternativa_c,alternativa_d,gabarito,dificuldade,explicacao,fonte',
  '"flashcard","Nutrição","Bioquímica","Qual é a função da insulina?","Favorece a captação de glicose pelas células.","","","","","","","Fácil","","Exemplo"',
  '"multipla_escolha","Nutrição","Bioquímica","","","Qual é a principal função da insulina?","Aumentar a glicemia","Reduzir a glicemia","Estimular a lipólise","","B","Fácil","A insulina favorece a captação de glicose.","Exemplo"',
].join('\n');

const JSON_TEMPLATE = JSON.stringify({
  questions: [
    {
      type: 'flashcard',
      subject: 'Nutrição',
      topic: 'Bioquímica',
      front: 'Qual é a função da insulina?',
      back: 'Favorece a captação de glicose pelas células.',
      difficulty: 'Fácil',
      source: 'Exemplo',
    },
    {
      type: 'multiple-choice',
      subject: 'Nutrição',
      topic: 'Bioquímica',
      statement: 'Qual é a principal função da insulina?',
      options: ['Aumentar a glicemia', 'Reduzir a glicemia', 'Estimular a lipólise'],
      correct: 'B',
      difficulty: 'Fácil',
      rationale: 'A insulina favorece a captação de glicose.',
      source: 'Exemplo',
    },
  ],
}, null, 2);

function downloadTemplate(name: string, content: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function ImportScreen() {
  const { subjects, questions, setSubjects, setQuestions, notify } = useWorkspace();
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState('');
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [fileError, setFileError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [newSubjectName, setNewSubjectName] = useState('');
  const validRows = useMemo(() => rows.filter((row) => row.question), [rows]);
  const duplicateRows = rows.filter((row) => row.errors.some((error) => error.startsWith('Questão duplicada:'))).length;
  const invalidRows = rows.length - validRows.length - duplicateRows;

  const readFile = async (file?: File) => {
    if (!file) return;
    setFileError('');
    setRows([]);
    setFileName(file.name);
    const extension = file.name.split('.').pop()?.toLowerCase();
    const maxFileSize = 10 * 1024 * 1024;
    if (file.size > maxFileSize) {
      setFileError('O arquivo excede o limite de 10 MB. Divida o conteúdo em arquivos menores e tente novamente.');
      return;
    }
    if (!extension || !['json', 'csv', 'xlsx', 'xls'].includes(extension)) {
      setFileError('Formato não suportado. Selecione um arquivo JSON, CSV ou Excel (.xlsx/.xls).');
      return;
    }
    setIsReading(true);
    try {
      let rawRows: RawRow[] = [];
      if (extension === 'json') {
        const parsed: unknown = JSON.parse(await file.text());
        const list = Array.isArray(parsed) ? parsed : (parsed as { questions?: unknown[] } | null)?.questions;
        if (!Array.isArray(list)) throw new Error('O JSON precisa conter uma lista de questões ou um objeto com a propriedade "questions".');
        if (!list.length) throw new Error('A lista "questions" está vazia.');
        const invalidEntryIndex = list.findIndex((item) => !item || typeof item !== 'object' || Array.isArray(item));
        if (invalidEntryIndex >= 0) {
          throw new Error(`A entrada ${invalidEntryIndex + 1} do JSON não é um objeto de questão válido. Nenhum item foi importado.`);
        }
        rawRows = list as RawRow[];
      } else {
        const XLSX = await import('xlsx');
        const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        if (!firstSheet) throw new Error('A planilha não contém nenhuma aba.');
        rawRows = XLSX.utils.sheet_to_json<RawRow>(firstSheet, { defval: '', raw: false });
      }
      if (!rawRows.length) throw new Error('Nenhuma linha de questão foi encontrada no arquivo.');
      const parsedRows = markDuplicateRows(parseFileRows(rawRows), questions);
      setRows(parsedRows);
      setSelectedSubjectId(subjects[0]?.id || '');
      setSelectedTopic('');
      setNewSubjectName(parsedRows.find((row) => row.question)?.question?.subject || '');
    } catch (error) {
      setFileError(error instanceof Error ? error.message : 'Não foi possível ler o arquivo.');
    } finally {
      setIsReading(false);
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    void readFile(event.dataTransfer.files[0]);
  };

  const confirmImport = () => {
    if (!validRows.length) return;
    const selectedSubject = subjects.find((subject) => subject.id === selectedSubjectId);
    const targetName = selectedSubject?.name || (newSubjectName.trim() || validRows[0]?.question?.subject || '');
    if (!selectedSubject && !targetName) return;
    const color = SUBJECT_COLOR_PALETTE[subjects.length % SUBJECT_COLOR_PALETTE.length];
    const targetSubject: Subject = selectedSubject || {
      id: createId(), name: targetName, color: color.color, pillBg: color.pillBg,
      pillInk: color.pillInk, weight: 15, weeklyTarget: 20, topics: [], topicRecords: [],
    };
    const topicRecords = [...(targetSubject.topicRecords || [])];
    const newQuestions: Question[] = validRows.flatMap((row) => {
      if (!row.question) return [];
      const topic = selectedTopic || row.question.topic || 'Sem assunto';
      let topicRecord = topicRecords.find((item) => item.name.toLowerCase() === topic.toLowerCase());
      if (!topicRecord) {
        topicRecord = { id: createId(), name: topic };
        topicRecords.push(topicRecord);
      }
      return [{
        ...row.question,
        id: createId(),
        subject: targetSubject.name,
        topic,
        subjectId: targetSubject.id,
        topicId: topicRecord.id,
        tags: [...new Set([...(row.question.tags || []), row.question.topic].filter(Boolean))],
      }];
    });
    const addedTopics = [...new Set(newQuestions.map((question) => question.topic).filter(Boolean))];
    const updatedSubject = {
      ...targetSubject,
      topics: [...new Set([...targetSubject.topics, ...addedTopics])],
      topicRecords,
    };
    setSubjects((previous) => selectedSubject
      ? previous.map((subject) => subject.id === selectedSubject.id ? updatedSubject : subject)
      : [...previous, updatedSubject]);
    setQuestions((previous) => [...newQuestions, ...previous]);
    notify(`${newQuestions.length} ${newQuestions.length === 1 ? 'questão importada' : 'questões importadas'} com sucesso.${duplicateRows ? ` ${duplicateRows} duplicada(s) bloqueada(s).` : ''}${invalidRows ? ` ${invalidRows} linha(s) ignorada(s).` : ''}`);
    setRows([]);
    setFileName('');
    setSelectedTopic('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const reset = () => {
    setRows([]);
    setFileName('');
    setFileError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <motion.div key="import" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="max-w-7xl mx-auto space-y-6">
      <header>
        <h1 className="text-[28px] font-bold tracking-tight">Importar questões</h1>
        <p className="text-[13px] mt-1" style={{ color: 'var(--ink-muted)' }}>Importe múltipla escolha e flashcards usando arquivos JSON, CSV ou Excel.</p>
      </header>

      <section className="rounded-2xl border p-5 sm:p-6 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-[15px] font-bold">1. Selecione o arquivo</h2>
            <p className="text-[12px] mt-1" style={{ color: 'var(--ink-muted)' }}>Formatos aceitos: .json, .csv, .xlsx e .xls</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => downloadTemplate('modelo-questoes.csv', CSV_TEMPLATE, 'text/csv;charset=utf-8')} className="px-3 py-2 rounded-xl border text-[11.5px] font-semibold flex items-center gap-1.5 cursor-pointer" style={{ borderColor: 'var(--border)' }}><Download className="w-3.5 h-3.5" /> Modelo CSV</button>
            <button onClick={() => downloadTemplate('modelo-questoes.json', JSON_TEMPLATE, 'application/json;charset=utf-8')} className="px-3 py-2 rounded-xl border text-[11.5px] font-semibold flex items-center gap-1.5 cursor-pointer" style={{ borderColor: 'var(--border)' }}><Download className="w-3.5 h-3.5" /> Modelo JSON</button>
          </div>
        </div>
        <input ref={inputRef} type="file" accept=".json,.csv,.xlsx,.xls,application/json,text/csv" className="hidden" onChange={(event) => void readFile(event.target.files?.[0])} />
        <div onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={onDrop}
          onClick={() => inputRef.current?.click()} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') inputRef.current?.click(); }}
          className="rounded-2xl border-2 border-dashed p-8 sm:p-10 text-center cursor-pointer transition-colors"
          style={{ borderColor: isDragging ? 'var(--accent)' : 'var(--border)', backgroundColor: isDragging ? 'var(--bg-hover)' : 'var(--bg-subtle)' }}>
          <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--accent)' }}><FileUp className="w-5 h-5" /></div>
          <p className="text-[14px] font-semibold mt-3">{isReading ? 'Lendo arquivo...' : fileName || 'Arraste seu arquivo até aqui'}</p>
          <p className="text-[12px] mt-1" style={{ color: 'var(--ink-muted)' }}>ou clique para procurar no computador</p>
        </div>
        {fileError && <p className="text-[12px] flex items-start gap-2 text-rose-500"><AlertCircle className="w-4 h-4 shrink-0" />{fileError}</p>}
      </section>

      {rows.length > 0 && (
        <section className="rounded-2xl border p-5 sm:p-6 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h2 className="text-[15px] font-bold">2. Confira a prévia</h2>
              <p className="text-[12px] mt-1" style={{ color: 'var(--ink-muted)' }}>{fileName} · {rows.length} linha(s) identificada(s)</p>
            </div>
            <button onClick={reset} className="p-2 rounded-lg cursor-pointer" title="Descartar arquivo"><X className="w-4 h-4" /></button>
          </div>
          <div className="rounded-xl border p-4 space-y-3" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-subtle)' }}>
            <div><h3 className="text-[13px] font-bold">Destino da importação</h3><p className="text-[11.5px] mt-1" style={{ color: 'var(--ink-muted)' }}>Todas as questões válidas serão vinculadas à matéria escolhida.</p></div>
            {subjects.length > 0 && <label className="block space-y-1.5"><span className="text-[11.5px] font-semibold">Matéria</span><select value={selectedSubjectId} onChange={(event) => { setSelectedSubjectId(event.target.value); setSelectedTopic(''); }} className="w-full rounded-xl border px-3 py-2.5 text-[12px]" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--ink)' }}><option value="">Criar nova matéria...</option>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label>}
            {!selectedSubjectId && (subjects.length > 0 || !newSubjectName.trim()) && <label className="block space-y-1.5"><span className="text-[11.5px] font-semibold">{subjects.length ? 'Nome da nova matéria' : 'Nome da matéria'}</span><input value={newSubjectName} onChange={(event) => setNewSubjectName(event.target.value)} placeholder="Ex.: Nutrição Clínica" className="w-full rounded-xl border px-3 py-2.5 text-[12px]" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--ink)' }} /></label>}
            {selectedSubjectId && <label className="block space-y-1.5"><span className="text-[11.5px] font-semibold">Assunto (opcional)</span><select value={selectedTopic} onChange={(event) => setSelectedTopic(event.target.value)} className="w-full rounded-xl border px-3 py-2.5 text-[12px]" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--ink)' }}><option value="">Manter os assuntos do arquivo</option>{(subjects.find((subject) => subject.id === selectedSubjectId)?.topics || []).map((topic) => <option key={topic} value={topic}>{topic}</option>)}</select><span className="block text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>O assunto escolhido será aplicado a todas as questões importadas.</span></label>}
            <p className="text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>Tópicos e tags do JSON serão preservados como tags das questões.</p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--bg-subtle)' }}><p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Válidas</p><p className="text-[22px] font-bold">{validRows.length}</p></div>
            <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--bg-subtle)' }}><p className="text-[11px]" style={{ color: 'var(--danger-ink)' }}>Duplicadas</p><p className="text-[22px] font-bold">{duplicateRows}</p></div>
            <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--bg-subtle)' }}><p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Com erros</p><p className="text-[22px] font-bold">{invalidRows}</p></div>
          </div>
          <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
            <div className="border-b px-4 py-3 text-[10.5px] font-semibold uppercase tracking-wide" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}>
              Prévia das questões · {rows.length} linhas
            </div>
            <div className="max-h-[420px] overflow-y-auto">
            {rows.map((row, index) => (
              <article key={row.rowNumber} className="px-4 py-3 flex gap-3" style={{ borderBottom: index < rows.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <div className="pt-0.5">{row.question ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-500" />}</div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>Linha {row.rowNumber}{row.question ? ` · ${row.question.subject} / ${row.question.topic}` : ''}</p>
                  <p className="text-[12.5px] font-medium">{row.question?.statement || row.errors.join(' ')}</p>
                  {row.question && <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>{row.question.type === 'flashcard' ? 'Flashcard' : `${row.question.options.length} alternativas · Gabarito ${String.fromCharCode(65 + row.question.correct)}`} · {row.question.difficulty}</p>}
                </div>
              </article>
            ))}
            </div>
          </div>
          {(invalidRows > 0 || duplicateRows > 0) && <p className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>Linhas com erros e questões duplicadas não serão importadas. As duplicatas são identificadas pelo enunciado normalizado; em flashcards, a frente e o verso também são comparados.</p>}
          <div className="flex flex-wrap justify-end gap-2 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
            <button onClick={reset} className="px-4 py-2 rounded-full border text-[12px] font-semibold cursor-pointer" style={{ borderColor: 'var(--border)' }}>Cancelar</button>
            <button onClick={confirmImport} disabled={!validRows.length || (!selectedSubjectId && !newSubjectName.trim())} className="px-5 py-2 rounded-full text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-40" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}><CheckCircle2 className="w-3.5 h-3.5" /> Confirmar importação ({validRows.length})</button>
          </div>
        </section>
      )}

      <section className="rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <h2 className="text-[14px] font-bold">Estrutura esperada</h2>
        <div className="grid sm:grid-cols-3 gap-3 text-[12px]">
          <div className="flex gap-2"><FileJson className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} /><p><strong>JSON</strong><br /><span style={{ color: 'var(--ink-muted)' }}>Lista de questões ou objeto com a propriedade questions.</span></p></div>
          <div className="flex gap-2"><FileSpreadsheet className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} /><p><strong>CSV</strong><br /><span style={{ color: 'var(--ink-muted)' }}>Uma questão por linha, com cabeçalhos na primeira linha.</span></p></div>
          <div className="flex gap-2"><FileSpreadsheet className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} /><p><strong>Excel</strong><br /><span style={{ color: 'var(--ink-muted)' }}>Uma questão por linha na primeira aba da planilha.</span></p></div>
        </div>
        <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Múltipla escolha: matéria, assunto, enunciado, 2 a 5 alternativas e gabarito. Flashcard: matéria, assunto, frente e verso. Tipo pode ser 'multiple-choice' ou 'flashcard'. Matérias e assuntos ausentes são criados ao confirmar.</p>
      </section>
    </motion.div>
  );
}
