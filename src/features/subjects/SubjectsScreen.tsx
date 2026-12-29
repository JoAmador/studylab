import { motion } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { useWorkspace } from '../../context/workspace';

export function SubjectsScreen() {
  const { setIsNewSubjOpen, subjects, removeTopicFromSubject, topicInputs, setTopicInputs, addTopicToSubject, setSubjects } = useWorkspace();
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
                            <h3 className="text-[15px] font-bold">{s.name}</h3>
                          </div>
                          <span className="text-[11px] font-mono-code" style={{ color: 'var(--ink-muted)' }}>
                            Peso {s.weight}%
                          </span>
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
                          onClick={() => {
                            if (subjects.length > 1) setSubjects((prev) => prev.filter((x) => x.id !== s.id));
                          }}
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
