import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, X, Pencil, Check, XCircle } from 'lucide-react';
import { useWorkspace } from '../../context/workspace';

export function SubjectsScreen() {
  const { setIsNewSubjOpen, subjects, setSubjects, questions, setQuestions, tasks, setTasks, errors, setErrors, mocks, setMocks, removeTopicFromSubject, topicInputs, setTopicInputs, addTopicToSubject, removeSubject, notify } = useWorkspace();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const startEditing = (id: string, name: string) => { setEditingId(id); setDraftName(name); };
  const saveName = (oldName: string) => {
    const nextName = draftName.trim();
    if (!nextName) { notify('O nome da matéria não pode ficar vazio.'); return; }
    if (subjects.some((subject) => subject.name.toLowerCase() === nextName.toLowerCase() && subject.name !== oldName)) {
      notify('Já existe uma matéria com esse nome.'); return;
    }
    setSubjects((previous) => previous.map((subject) => subject.name === oldName ? { ...subject, name: nextName } : subject));
    setQuestions((previous) => previous.map((question) => question.subject === oldName ? { ...question, subject: nextName } : question));
    setTasks((previous) => previous.map((task) => task.subject === oldName ? { ...task, subject: nextName } : task));
    setErrors((previous) => previous.map((item) => item.subject === oldName ? { ...item, subject: nextName } : item));
    setMocks((previous) => previous.map((mock) => ({ ...mock, bySubject: mock.bySubject.map((item) => item.subject === oldName ? { ...item, subject: nextName } : item) })));
    setEditingId(null);
    notify('Nome da matéria atualizado.');
  };
  return (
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
                            {editingId === s.id ? <input autoFocus value={draftName} onChange={(event) => setDraftName(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') saveName(s.name); if (event.key === 'Escape') setEditingId(null); }} className="min-w-0 w-40 px-2 py-1 rounded-lg border text-[13px] font-semibold bg-transparent outline-none" style={{ borderColor: 'var(--border)' }} /> : <h3 className="text-[15px] font-bold">{s.name}</h3>}
                          </div>
                          <div className="flex items-center gap-1.5">
                            {editingId === s.id ? <>
                              <button onClick={() => saveName(s.name)} className="p-1 rounded-lg cursor-pointer" style={{ color: 'var(--ok-ink)' }} title="Salvar nome"><Check className="w-3.5 h-3.5" /></button>
                              <button onClick={() => setEditingId(null)} className="p-1 rounded-lg cursor-pointer" title="Cancelar"><XCircle className="w-3.5 h-3.5" /></button>
                            </> : <button onClick={() => startEditing(s.id, s.name)} className="p-1 rounded-lg cursor-pointer" title="Editar nome"><Pencil className="w-3.5 h-3.5" /></button>}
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
                                onClick={() => removeTopicFromSubject(s.id, t)}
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
                          onClick={() => { if (!window.confirm(`Remover a matéria "${s.name}" e suas questões, tarefas e erros associados?`)) return; removeSubject(s.id); setQuestions((previous) => previous.filter((question) => question.subject !== s.name)); setTasks((previous) => previous.filter((task) => task.subject !== s.name)); setErrors((previous) => previous.filter((item) => item.subject !== s.name)); setMocks((previous) => previous.map((mock) => ({ ...mock, bySubject: mock.bySubject.filter((item) => item.subject !== s.name) }))); notify('Matéria e dados associados removidos.'); }}
                          className="text-rose-500 text-[11.5px] font-medium cursor-pointer"
                        >
                          Remover
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
  );
}
