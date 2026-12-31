import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, X, Pencil, Trash2, Check } from 'lucide-react';
import { SUBJECT_COLOR_PALETTE } from '../../data/constants';
import { ActionModal } from '../../components/modals/ActionModal';
import { useWorkspace } from '../../context/workspace';

export function SubjectsScreen() {
  const { setIsNewSubjOpen, subjects, setSubjects, questions, setQuestions, tasks, setTasks, errors, setErrors, mocks, setMocks, activeMock, setActiveMock, mockResult, setMockResult, removeTopicFromSubject, topicInputs, setTopicInputs, addTopicToSubject, removeSubject, notify } = useWorkspace();
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [deletingSubjectId, setDeletingSubjectId] = useState<string | null>(null);
  const [pendingTopic, setPendingTopic] = useState<{ subjectId: string; subjectName: string; topic: string } | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftColor, setDraftColor] = useState(SUBJECT_COLOR_PALETTE[0].id);
  const editingSubject = subjects.find((subject) => subject.id === editingSubjectId) || null;
  const deletingSubject = subjects.find((subject) => subject.id === deletingSubjectId) || null;

  const saveName = () => {
    if (!editingSubject) return;
    const oldName = editingSubject.name;
    const nextName = draftName.trim();
    if (!nextName) { notify('O nome da matéria não pode ficar vazio.'); return; }
    if (subjects.some((subject) => subject.name.toLowerCase() === nextName.toLowerCase() && subject.id !== editingSubject.id)) {
      notify('Já existe uma matéria com esse nome.'); return;
    }
    const selectedColor = SUBJECT_COLOR_PALETTE.find((color) => color.id === draftColor) || SUBJECT_COLOR_PALETTE[0];
    setSubjects((previous) => previous.map((subject) => subject.id === editingSubject.id ? { ...subject, name: nextName, color: selectedColor.color, pillBg: selectedColor.pillBg, pillInk: selectedColor.pillInk } : subject));
    setQuestions((previous) => previous.map((question) => question.subject === oldName ? { ...question, subject: nextName } : question));
    setTasks((previous) => previous.map((task) => task.subject === oldName ? { ...task, subject: nextName } : task));
    setErrors((previous) => previous.map((item) => item.subject === oldName ? { ...item, subject: nextName } : item));
    setMocks((previous) => previous.map((mock) => ({ ...mock, bySubject: mock.bySubject.map((item) => item.subject === oldName ? { ...item, subject: nextName } : item) })));
    setActiveMock((previous) => previous ? { ...previous, questions: previous.questions.map((question) => question.subject === oldName ? { ...question, subject: nextName } : question) } : null);
    setMockResult((previous) => previous ? { ...previous, questions: previous.questions.map((question) => question.subject === oldName ? { ...question, subject: nextName } : question), bySubject: previous.bySubject.map((item) => item.subject === oldName ? { ...item, subject: nextName } : item) } : null);
    setEditingSubjectId(null);
    notify('Matéria atualizada.');
  };

  const confirmRemoveTopic = () => {
    if (!pendingTopic) return;
    removeTopicFromSubject(pendingTopic.subjectId, pendingTopic.topic);
    setPendingTopic(null);
    notify('Assunto removido.');
  };

  const confirmRemoveSubject = () => {
    if (!deletingSubject) return;
    const name = deletingSubject.name;
    removeSubject(deletingSubject.id);
    setQuestions((previous) => previous.filter((question) => question.subject !== name));
    setTasks((previous) => previous.filter((task) => task.subject !== name));
    setErrors((previous) => previous.filter((item) => item.subject !== name));
    setMocks((previous) => previous.map((mock) => ({ ...mock, bySubject: mock.bySubject.filter((item) => item.subject !== name) })));
    setActiveMock((previous) => previous ? { ...previous, questions: previous.questions.filter((question) => question.subject !== name) } : null);
    setMockResult((previous) => previous ? { ...previous, questions: previous.questions.filter((question) => question.subject !== name), bySubject: previous.bySubject.filter((item) => item.subject !== name) } : null);
    setDeletingSubjectId(null);
  };
  return (
    <>
    <motion.div
                key="subjects"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-[28px] font-bold tracking-tight">Matérias</h1>
                    <p className="text-[13px]" style={{ color: 'var(--ink-muted)' }}>
                      Gerencie suas disciplinas, pesos e assuntos sincronizados com o planejamento e erros.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsNewSubjOpen(true)}
                    className="px-4 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                  >
                    <Plus className="w-3.5 h-3.5" /> Nova matéria
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {subjects.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-2xl border p-5 flex flex-col justify-between gap-4"
                      style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                            <h3 className="text-[15px] font-bold">{s.name}</h3>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button onClick={() => { setEditingSubjectId(s.id); setDraftName(s.name); setDraftColor(SUBJECT_COLOR_PALETTE.find((color) => color.color.toLowerCase() === s.color.toLowerCase())?.id || SUBJECT_COLOR_PALETTE[0].id); }} className="p-1 rounded-lg cursor-pointer" title="Editar nome"><Pencil className="w-3.5 h-3.5" /></button>
                            <span className="text-[11px] font-mono-code" style={{ color: 'var(--ink-muted)' }}>Peso {s.weight}%</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {s.topics.map((t) => (
                            <span
                              key={t}
                              className="pl-2.5 pr-1.5 py-0.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1"
                              style={{ backgroundColor: s.pillBg, color: s.pillInk }}
                            >
                              <span>{t}</span>
                              <button
                                onClick={() => setPendingTopic({ subjectId: s.id, subjectName: s.name, topic: t })}
                                className="rounded-full p-0.5 hover:bg-black/10 cursor-pointer"
                                title={`Remover ${t}`}
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-1.5 pt-1">
                          <input
                            value={topicInputs[s.id] || ''}
                            onChange={(e) =>
                              setTopicInputs((prev) => ({ ...prev, [s.id]: e.target.value }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addTopicToSubject(s.id);
                              }
                            }}
                            placeholder="Adicionar assunto..."
                            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border text-[12px] outline-none bg-transparent"
                            style={{ borderColor: 'var(--border)' }}
                          />
                          <button
                            onClick={() => addTopicToSubject(s.id)}
                            className="px-2.5 py-1.5 rounded-xl border text-[11.5px] font-semibold flex items-center gap-1 cursor-pointer hover:opacity-80 shrink-0"
                            style={{
                              backgroundColor: 'var(--bg-subtle)',
                              borderColor: 'var(--border)',
                            }}
                            title="Adicionar assunto"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="pt-2.5 border-t flex items-center justify-between text-[12px]" style={{ borderColor: 'var(--border)' }}>
                        <span style={{ color: 'var(--ink-muted)' }}>
                          Meta: {s.weeklyTarget} q/sem · {s.topics.length} assuntos
                        </span>
                        <button
                          onClick={() => setDeletingSubjectId(s.id)}
                          className="text-rose-500 text-[11.5px] font-medium cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-1"><Trash2 className="w-3 h-3" /> Remover</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
      <ActionModal open={editingSubject !== null} title="Editar matéria" description="Altere o nome e a cor da matéria. A nova cor também será usada nas identificações visuais associadas." confirmLabel="Salvar alterações" onClose={() => setEditingSubjectId(null)} onConfirm={saveName}>
        <div className="space-y-3">
          <label className="block space-y-1.5 text-[12px] font-semibold">
            Nome da matéria
            <input autoFocus value={draftName} onChange={(event) => setDraftName(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') saveName(); }} className="w-full rounded-xl border px-3 py-2.5 text-[13px] font-normal outline-none bg-transparent" style={{ borderColor: 'var(--border)' }} placeholder="Ex.: Nutrição Clínica" />
          </label>
          <div className="space-y-2">
            <label className="block text-[12px] font-semibold">Cor da matéria</label>
            <div className="flex flex-wrap gap-2.5">
              {SUBJECT_COLOR_PALETTE.map((color) => {
                const selected = draftColor === color.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => setDraftColor(color.id)}
                    title={color.label}
                    aria-label={`Selecionar cor ${color.label}`}
                    aria-pressed={selected}
                    className="w-8 h-8 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform"
                    style={{ backgroundColor: color.color, borderColor: selected ? 'var(--ink)' : 'transparent', transform: selected ? 'scale(1.1)' : 'scale(1)' }}
                  >
                    {selected && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </ActionModal>
      <ActionModal open={pendingTopic !== null} title="Remover assunto?" description={pendingTopic ? `O assunto "${pendingTopic.topic}" será removido da matéria "${pendingTopic.subjectName}". As questões já cadastradas com esse assunto serão mantidas no banco.` : ''} confirmLabel="Remover assunto" danger onClose={() => setPendingTopic(null)} onConfirm={confirmRemoveTopic} />
      <ActionModal open={deletingSubject !== null} title="Excluir matéria?" description={deletingSubject ? `A matéria "${deletingSubject.name}" e suas questões, tarefas e erros associados serão removidos. Os registros gerais dos simulados serão mantidos, mas a distribuição por essa matéria será retirada.` : ''} confirmLabel="Excluir matéria" danger onClose={() => setDeletingSubjectId(null)} onConfirm={confirmRemoveSubject} />
    </>
  );
}
