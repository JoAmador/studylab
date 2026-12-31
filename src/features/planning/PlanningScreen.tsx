import { motion } from 'framer-motion';
import { List, LayoutGrid, Plus, ChevronLeft, ChevronRight, AlertCircle, ChevronDown, MoreHorizontal, Check } from 'lucide-react';
import { CALENDAR_CELLS, INITIAL_PENDING } from '../../data/initialData';
import { useWorkspace } from '../../context/workspace';

export function PlanningScreen() {
  const { setPlanGranularity, planGranularity, setPlanView, planView, setIsNewTaskOpen, setSelectedCalDay, selectedCalDay, completedTasks, completionPct, activeTasks, getSubjectStyle, setNewTaskDate, toggleTask, toggleSubtask, setShowCompletedTasks, showCompletedTasks } = useWorkspace();
  const now = new Date();
  const selectedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(selectedCalDay).padStart(2, '0')}`;
  const visibleActiveTasks = activeTasks.filter((task) => !task.date || task.date === selectedDate);
  const visibleCompletedTasks = completedTasks.filter((task) => !task.date || task.date === selectedDate);
  const visibleTaskCount = visibleActiveTasks.length + visibleCompletedTasks.length;
  const visibleCompletionPct = Math.round((visibleCompletedTasks.length / Math.max(1, visibleTaskCount)) * 100);
  return (
    <motion.div
                key="planning"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h1 className="text-[28px] font-bold tracking-tight">Planejamento</h1>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div
                      className="p-1 rounded-full border flex items-center text-[12px]"
                      style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
                    >
                      {(['Diário', 'Semanal', 'Mensal'] as const).map((g) => (
                        <button
                          key={g}
                          onClick={() => setPlanGranularity(g)}
                          className="px-3.5 py-1.5 rounded-full font-medium cursor-pointer transition-colors"
                          style={{
                            backgroundColor: planGranularity === g ? 'var(--accent)' : 'transparent',
                            color: planGranularity === g ? 'var(--accent-ink)' : 'var(--ink-secondary)',
                          }}
                        >
                          {g}
                        </button>
                      ))}
                    </div>

                    <div
                      className="p-1 rounded-full border flex items-center text-[12px]"
                      style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
                    >
                      {(['Lista', 'Quadro'] as const).map((v) => (
                        <button
                          key={v}
                          onClick={() => setPlanView(v)}
                          className="px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 cursor-pointer"
                          style={{
                            backgroundColor: planView === v ? 'var(--accent)' : 'transparent',
                            color: planView === v ? 'var(--accent-ink)' : 'var(--ink-secondary)',
                          }}
                        >
                          {v === 'Lista' ? <List className="w-3.5 h-3.5" /> : <LayoutGrid className="w-3.5 h-3.5" />}
                          {v}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => { setNewTaskDate(selectedDate); setIsNewTaskOpen(true); }}
                      className="px-4 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tarefa</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Coluna Esquerda: Calendário + Pendências */}
                  <div className="lg:col-span-4 space-y-4">
                    <div
                      className="rounded-2xl border p-5"
                      style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-[13.5px] font-semibold">
                          <ChevronLeft className="w-4 h-4 cursor-pointer" style={{ color: 'var(--ink-muted)' }} />
                          <span>{new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</span>
                          <ChevronRight className="w-4 h-4 cursor-pointer" style={{ color: 'var(--ink-muted)' }} />
                        </div>
                        <button
                          onClick={() => setSelectedCalDay(new Date().getDate())}
                          className="px-3 py-1 rounded-full border text-[11.5px] font-medium cursor-pointer"
                          style={{ borderColor: 'var(--border)' }}
                        >
                          Hoje
                        </button>
                      </div>

                      <div className="grid grid-cols-7 text-center text-[11px] font-medium mb-2" style={{ color: 'var(--ink-muted)' }}>
                        {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((d) => (
                          <div key={d}>{d}</div>
                        ))}
                      </div>
                      <div className="grid grid-cols-7 gap-y-1.5 text-center">
                        {CALENDAR_CELLS.map((cell, i) => {
                          const selected = cell.curr && cell.d === selectedCalDay;
                          return (
                            <button
                              key={i}
                              disabled={!cell.curr}
                              onClick={() => cell.curr && setSelectedCalDay(cell.d)}
                              className="mx-auto w-8 h-8 rounded-full flex flex-col items-center justify-center text-[12px] font-medium cursor-pointer disabled:cursor-default"
                              style={{
                                backgroundColor: selected ? 'var(--accent)' : 'transparent',
                                color: selected ? 'var(--accent-ink)' : cell.curr ? 'var(--ink)' : 'var(--ink-muted)',
                                opacity: cell.curr ? 1 : 0.4,
                              }}
                            >
                              <span className="tabular-nums leading-none">{cell.d}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div
                      className="rounded-2xl border p-4 space-y-2.5"
                      style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-rose-500" />
                          <div>
                            <div className="text-[13px] font-semibold">Pendências</div>
                            <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                              {INITIAL_PENDING.length === 0 ? 'Nenhuma pendência cadastrada' : `${INITIAL_PENDING.length} pendências`}
                            </div>
                          </div>
                        </div>
                        <ChevronDown className="w-4 h-4" style={{ color: 'var(--ink-muted)' }} />
                      </div>

                      <div className="space-y-2 pt-1">
                        {INITIAL_PENDING.length === 0 ? (
                          <p className="text-[12px] py-2" style={{ color: 'var(--ink-muted)' }}>Suas pendências aparecerão aqui quando forem cadastradas.</p>
                        ) : INITIAL_PENDING.map((p) => (
                          <div
                            key={p.id}
                            className="p-3 rounded-xl border flex items-center justify-between gap-2"
                            style={{
                              backgroundColor: p.overdue ? 'var(--danger-bg)' : 'var(--bg-subtle)',
                              borderColor: p.overdue ? 'var(--danger-border)' : 'var(--border)',
                            }}
                          >
                            <div>
                              <div className="text-[12.5px] font-semibold">{p.title}</div>
                              <div className="text-[11px] flex items-center gap-1.5 mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.color }} />
                                {p.subject}
                              </div>
                            </div>
                            <span
                              className="text-[11px] font-semibold shrink-0"
                              style={{ color: p.overdue ? 'var(--danger-ink)' : 'var(--ink-muted)' }}
                            >
                              {p.when}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Coluna Direita: Timeline Vertical */}
                  <div className="lg:col-span-8 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-[16px] font-bold">{new Date(new Date().getFullYear(), new Date().getMonth(), selectedCalDay).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
                        <p className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>
                          {visibleCompletedTasks.length} de {visibleActiveTasks.length + visibleCompletedTasks.length} tarefas concluídas
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 text-[12px]">
                        <div className="w-24 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                          <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${visibleCompletionPct}%` }} />
                        </div>
                        <span className="font-mono-code font-semibold tabular-nums">{completionPct}%</span>
                      </div>
                    </div>

                    {planView === 'Lista' ? (
                      <div className="relative space-y-3 pl-7">
                        <div
                          className="absolute left-[11px] top-5 bottom-6 border-l border-dashed"
                          style={{ borderColor: 'var(--border-strong)' }}
                        />

                        {visibleActiveTasks.map((task, idx) => {
                          const s = getSubjectStyle(task.subject);
                          const isCurrent = idx === 0;
                          return (
                            <div key={task.id} className="relative">
                              <button
                                onClick={() => toggleTask(task.id)}
                                className="absolute -left-7 top-4 w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center cursor-pointer transition-colors"
                                style={{
                                  borderColor: isCurrent ? 'var(--ink)' : 'var(--border-strong)',
                                  backgroundColor: 'var(--bg-app)',
                                }}
                                title="Concluir tarefa"
                              >
                                {isCurrent && (
                                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--ink)' }} />
                                )}
                              </button>

                              <div
                                className="rounded-2xl border p-4 transition-colors"
                                style={{
                                  backgroundColor: isCurrent ? 'var(--bg-subtle)' : 'var(--bg-card)',
                                  borderColor: isCurrent ? 'var(--ink-muted)' : 'var(--border)',
                                }}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <div className="text-[14px] font-semibold">{task.title}</div>
                                    {task.description && (
                                      <p className="text-[12.5px] mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                                        {task.description}
                                      </p>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0 text-[12px] font-mono-code" style={{ color: 'var(--ink-muted)' }}>
                                    <span>{task.time}</span>
                                    <MoreHorizontal className="w-4 h-4 cursor-pointer" />
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5 mt-3">
                                  <span
                                    className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                                    style={{ backgroundColor: s.pillBg, color: s.pillInk }}
                                  >
                                    {task.subject}
                                  </span>
                                  <span
                                    className="px-2.5 py-0.5 rounded-full text-[11px] font-medium border"
                                    style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
                                  >
                                    {task.topic}
                                  </span>
                                </div>

                                {task.subtasks && (
                                  <div className="mt-3 pt-3 border-t space-y-2" style={{ borderColor: 'var(--border)' }}>
                                    {task.subtasks.map((st) => (
                                      <button
                                        key={st.id}
                                        onClick={() => toggleSubtask(task.id, st.id)}
                                        className="flex items-center gap-2.5 text-[12.5px] cursor-pointer"
                                      >
                                        <span
                                          className="w-4 h-4 rounded border flex items-center justify-center"
                                          style={{
                                            borderColor: st.done ? 'var(--ink)' : 'var(--border-strong)',
                                            backgroundColor: st.done ? 'var(--ink)' : 'transparent',
                                            color: 'var(--bg-app)',
                                          }}
                                        >
                                          {st.done && <Check className="w-3 h-3" />}
                                        </span>
                                        <span className={st.done ? 'line-through opacity-50' : ''}>{st.text}</span>
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {visibleActiveTasks.map((task) => {
                          const s = getSubjectStyle(task.subject);
                          return (
                            <div
                              key={task.id}
                              className="rounded-2xl border p-4 space-y-2"
                              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                            >
                              <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                                <span className="font-mono-code">{task.time}</span>
                                <button onClick={() => toggleTask(task.id)} className="cursor-pointer hover:underline">
                                  Concluir
                                </button>
                              </div>
                              <div className="text-[14px] font-semibold">{task.title}</div>
                              <span
                                className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                                style={{ backgroundColor: s.pillBg, color: s.pillInk }}
                              >
                                {task.subject}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="pt-2">
                      <button
                        onClick={() => setShowCompletedTasks(!showCompletedTasks)}
                        className="w-full flex items-center justify-between py-2 text-[12.5px] font-semibold cursor-pointer"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        <span className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-emerald-600" />
                          Concluídas ({visibleCompletedTasks.length} tarefas)
                        </span>
                        <ChevronDown className={`w-4 h-4 transition-transform ${showCompletedTasks ? 'rotate-180' : ''}`} />
                      </button>
                      {showCompletedTasks && (
                        <div className="space-y-2 mt-2">
                          {visibleCompletedTasks.map((t) => (
                            <div
                              key={t.id}
                              onClick={() => toggleTask(t.id)}
                              className="px-4 py-2.5 rounded-xl border flex items-center justify-between text-[12.5px] opacity-65 cursor-pointer"
                              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
                            >
                              <span className="line-through">{t.title}</span>
                              <span className="font-mono-code text-[11px]">{t.subject}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
  );
}
