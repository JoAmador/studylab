import { motion } from 'framer-motion';
import { List, LayoutGrid, Plus, ChevronLeft, ChevronRight, AlertCircle, ChevronDown, Check, Pencil } from 'lucide-react';
import { buildCalendarCells } from '../../domain/calendar';
import { useWorkspace } from '../../context/workspace';

export function PlanningScreen() {
  const {
    setPlanGranularity, planGranularity, setPlanView, planView, openNewTask, startEditingTask,
    setSelectedCalDay, selectedCalDay, calendarMonth, setCalendarMonth,
    completedTasks, activeTasks, tasks, getSubjectStyle,
    toggleTask, toggleSubtask, setShowCompletedTasks, showCompletedTasks, errors, setScreen,
  } = useWorkspace();

  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const selectedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedCalDay).padStart(2, '0')}`;
  const calendarCells = buildCalendarCells(year, month);
  const weekStart = new Date(year, month, selectedCalDay);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  const inPeriod = (task: (typeof tasks)[number]) => {
    if (!task.date) return true;
    if (planGranularity === 'Diário') return task.date === selectedDate;
    const date = new Date(`${task.date}T12:00:00`);
    if (planGranularity === 'Semanal') return date >= weekStart && date <= weekEnd;
    return date.getFullYear() === year && date.getMonth() === month;
  };
  const visibleActive = activeTasks.filter(inPeriod).sort((a, b) => a.time.localeCompare(b.time));
  const visibleCompleted = completedTasks.filter(inPeriod).sort((a, b) => a.time.localeCompare(b.time));
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const overdueTasks = tasks.filter((task) => !task.done && Boolean(task.date) && task.date! < todayKey);
  const pendingErrors = errors.filter((error) => error.dueToday && !error.reviewed);
  const total = visibleActive.length + visibleCompleted.length;
  const completion = total ? Math.round(visibleCompleted.length / total * 100) : 0;
  const periodTitle = planGranularity === 'Diário'
    ? new Date(year, month, selectedCalDay).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
    : planGranularity === 'Semanal'
      ? `Semana de ${weekStart.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} a ${weekEnd.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`
      : calendarMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  const goToToday = () => {
    const today = new Date();
    setCalendarMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedCalDay(today.getDate());
  };
  const openTask = () => {
    openNewTask(selectedDate);
  };

  return (
    <motion.div key="planning" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[28px] font-bold tracking-tight">Planejamento</h1>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="p-1 rounded-full border flex items-center text-[12px]" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
            {(['Diário', 'Semanal', 'Mensal'] as const).map((item) => (
              <button key={item} onClick={() => setPlanGranularity(item)} className="px-3.5 py-1.5 rounded-full font-medium cursor-pointer" style={{ backgroundColor: planGranularity === item ? 'var(--accent)' : 'transparent', color: planGranularity === item ? 'var(--accent-ink)' : 'var(--ink-secondary)' }}>{item}</button>
            ))}
          </div>
          <div className="p-1 rounded-full border flex items-center text-[12px]" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
            {(['Lista', 'Quadro'] as const).map((item) => (
              <button key={item} onClick={() => setPlanView(item)} className="px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 cursor-pointer" style={{ backgroundColor: planView === item ? 'var(--accent)' : 'transparent', color: planView === item ? 'var(--accent-ink)' : 'var(--ink-secondary)' }}>
                {item === 'Lista' ? <List className="w-3.5 h-3.5" /> : <LayoutGrid className="w-3.5 h-3.5" />}{item}
              </button>
            ))}
          </div>
          <button onClick={openTask} className="px-4 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}><Plus className="w-3.5 h-3.5" /> Tarefa</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-4">
          <section className="rounded-2xl border p-5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-[13.5px] font-semibold">
                <button aria-label="Mês anterior" onClick={() => { setCalendarMonth(new Date(year, month - 1, 1)); setSelectedCalDay(1); }} className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"><ChevronLeft className="w-4 h-4" /></button>
                <span className="capitalize">{calendarMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</span>
                <button aria-label="Próximo mês" onClick={() => { setCalendarMonth(new Date(year, month + 1, 1)); setSelectedCalDay(1); }} className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"><ChevronRight className="w-4 h-4" /></button>
              </div>
              <button onClick={goToToday} className="px-3 py-1 rounded-full border text-[11.5px] font-medium cursor-pointer" style={{ borderColor: 'var(--border)' }}>Hoje</button>
            </div>
            <div className="grid grid-cols-7 text-center text-[11px] font-medium mb-2" style={{ color: 'var(--ink-muted)' }}>
              {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((day) => <div key={day}>{day}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-y-1.5 text-center">
              {calendarCells.map((cell, index) => {
                const selected = cell.current && cell.day === selectedCalDay;
                const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(cell.day).padStart(2, '0')}`;
                const hasTasks = cell.current && tasks.some((task) => task.date === dateKey);
                return (
                  <button key={index} disabled={!cell.current} onClick={() => setSelectedCalDay(cell.day)} className="mx-auto w-8 h-9 rounded-full flex flex-col items-center justify-center text-[12px] font-medium cursor-pointer disabled:cursor-default" style={{ backgroundColor: selected ? 'var(--accent)' : 'transparent', color: selected ? 'var(--accent-ink)' : cell.current ? 'var(--ink)' : 'var(--ink-muted)', opacity: cell.current ? 1 : 0.35 }}>
                    <span className="tabular-nums leading-none">{cell.day}</span>
                    {hasTasks && <span className="w-1 h-1 rounded-full mt-0.5" style={{ backgroundColor: selected ? 'var(--accent-ink)' : 'var(--accent)' }} />}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-[11px]" style={{ color: 'var(--ink-muted)' }}>O ponto indica dias com tarefas cadastradas.</p>
          </section>

          <section className="rounded-2xl border p-4 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500" />
              <div>
                <div className="text-[13px] font-semibold">Pendências</div>
                <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  {overdueTasks.length + pendingErrors.length} itens precisam de atenção
                </div>
              </div>
            </div>
            {overdueTasks.length === 0 && pendingErrors.length === 0 ? (
              <p className="text-[12px] py-1" style={{ color: 'var(--ink-muted)' }}>Nenhuma tarefa vencida ou revisão de erro pendente.</p>
            ) : (
              <div className="space-y-2">
                {overdueTasks.slice(0, 3).map((task) => (
                  <div key={task.id} className="flex items-start justify-between gap-2 text-[12px]">
                    <span className="min-w-0 truncate">{task.title}</span>
                    <span className="shrink-0 text-rose-500">Tarefa vencida</span>
                  </div>
                ))}
                {pendingErrors.slice(0, 3).map((error) => (
                  <div key={error.id} className="flex items-start justify-between gap-2 text-[12px]">
                    <span className="min-w-0 truncate">{error.title}</span>
                    <span className="shrink-0" style={{ color: 'var(--ink-muted)' }}>Caderno de erros</span>
                  </div>
                ))}
                {pendingErrors.length > 0 && (
                  <button onClick={() => setScreen('errors')} className="pt-1 text-[11.5px] font-semibold hover:underline cursor-pointer" style={{ color: 'var(--accent)' }}>
                    Abrir caderno de erros
                  </button>
                )}
              </div>
            )}
          </section>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="text-[16px] font-bold capitalize">{periodTitle}</h2><p className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>{visibleCompleted.length} de {total} tarefas concluídas</p></div>
            <div className="flex items-center gap-2.5 text-[12px]"><div className="w-24 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}><div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${completion}%` }} /></div><span className="font-mono-code font-semibold tabular-nums">{completion}%</span></div>
          </div>

          {visibleActive.length === 0 && visibleCompleted.length === 0 ? (
            <div className="rounded-2xl border p-10 text-center" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
              <p className="text-[14px] font-semibold">Nenhuma tarefa neste período</p>
              <p className="text-[12px] mt-1" style={{ color: 'var(--ink-muted)' }}>Adicione uma tarefa ou selecione outra data no calendário.</p>
              <button onClick={openTask} className="mt-4 px-4 py-2 rounded-full text-[12px] font-semibold cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Adicionar tarefa</button>
            </div>
          ) : planView === 'Lista' ? (
            <div className="space-y-3">
              {visibleActive.map((task) => {
                const subject = getSubjectStyle(task.subject);
                return <article key={task.id} className="rounded-2xl border p-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                  <div className="flex items-start gap-3">
                    <button onClick={() => toggleTask(task.id)} aria-label="Concluir tarefa" className="mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 cursor-pointer" style={{ borderColor: 'var(--border-strong)' }} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="text-[14px] font-semibold">{task.title}</div><span className="text-[12px] font-mono-code" style={{ color: 'var(--ink-muted)' }}>{task.time}</span></div><button type="button" onClick={() => startEditingTask(task)} aria-label={`Editar tarefa: ${task.title}`} title="Editar tarefa" className="p-2 -mt-1 rounded-lg hover:bg-black/5 cursor-pointer shrink-0" style={{ color: 'var(--ink-muted)' }}><Pencil className="w-3.5 h-3.5" /></button></div>
                      {task.description && <p className="text-[12.5px] mt-1" style={{ color: 'var(--ink-secondary)' }}>{task.description}</p>}
                      <div className="flex flex-wrap gap-1.5 mt-3"><span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold" style={{ backgroundColor: subject.pillBg, color: subject.pillInk }}>{task.subject}</span><span className="px-2.5 py-0.5 rounded-full text-[11px] border" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}>{task.topic}</span></div>
                      {task.subtasks?.length ? <div className="mt-3 pt-3 border-t space-y-2" style={{ borderColor: 'var(--border)' }}>{task.subtasks.map((subtask) => <button key={subtask.id} onClick={() => toggleSubtask(task.id, subtask.id)} className="flex items-center gap-2.5 text-[12.5px] cursor-pointer"><span className="w-4 h-4 rounded border flex items-center justify-center" style={{ borderColor: subtask.done ? 'var(--ink)' : 'var(--border-strong)', backgroundColor: subtask.done ? 'var(--ink)' : 'transparent', color: 'var(--bg-app)' }}>{subtask.done && <Check className="w-3 h-3" />}</span><span className={subtask.done ? 'line-through opacity-50' : ''}>{subtask.text}</span></button>)}</div> : null}
                    </div>
                  </div>
                </article>;
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {visibleActive.map((task) => {
                const subject = getSubjectStyle(task.subject);
                return <article key={task.id} className="rounded-2xl border p-4 space-y-2" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderLeft: `3px solid ${subject.color}` }}>
                  <div className="flex justify-between items-center text-[11px]" style={{ color: 'var(--ink-muted)' }}><span className="font-mono-code">{task.time}</span><div className="flex items-center gap-3"><button type="button" onClick={() => startEditingTask(task)} aria-label={`Editar tarefa: ${task.title}`} className="cursor-pointer hover:underline inline-flex items-center gap-1"><Pencil className="w-3 h-3" />Editar</button><button onClick={() => toggleTask(task.id)} className="cursor-pointer hover:underline">Concluir</button></div></div>
                  <div className="text-[14px] font-semibold">{task.title}</div>
                  {task.description && <p className="text-[12px]" style={{ color: 'var(--ink-secondary)' }}>{task.description}</p>}
                  {task.subtasks?.length ? (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>
                        <span>Etapas</span>
                        <span className="font-mono-code tabular-nums">{task.subtasks.filter((subtask) => subtask.done).length}/{task.subtasks.length}</span>
                      </div>
                      <div className="h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                        <div className="h-full rounded-full transition-all" style={{ width: `${task.subtasks.filter((subtask) => subtask.done).length / task.subtasks.length * 100}%`, backgroundColor: subject.color }} />
                      </div>
                    </div>
                  ) : null}
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold" style={{ backgroundColor: subject.pillBg, color: subject.pillInk }}>{task.subject}</span>
                </article>;
              })}
            </div>
          )}

          <div className="pt-2">
            <button onClick={() => setShowCompletedTasks(!showCompletedTasks)} className="w-full flex items-center justify-between py-2 text-[12.5px] font-semibold cursor-pointer" style={{ color: 'var(--ink-secondary)' }}>
              <span className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" />Concluídas ({visibleCompleted.length} tarefas)</span><ChevronDown className={`w-4 h-4 transition-transform ${showCompletedTasks ? 'rotate-180' : ''}`} />
            </button>
            {showCompletedTasks && <div className="space-y-2 mt-2">{visibleCompleted.map((task) => { const subject = getSubjectStyle(task.subject); return <div key={task.id} onClick={() => toggleTask(task.id)} className="px-4 py-2.5 rounded-xl border flex items-center justify-between text-[12.5px] opacity-65 cursor-pointer" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', borderLeft: `3px solid ${subject.color}` }}><span className="line-through">{task.title}</span><span className="font-mono-code text-[11px]">{task.subject}</span></div>; })}</div>}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
