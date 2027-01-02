import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { createId } from '../../utils/createId';
import { useWorkspace } from '../../context/workspace';
import { TimePicker } from '../ui/TimePicker';
import { ActionModal } from './ActionModal';

export function NewTaskModal() {
  const { isNewTaskOpen, closeTaskModal, newTaskTitle, setNewTaskTitle, newTaskDescription, setNewTaskDescription, newTaskSubtasks, setNewTaskSubtasks, newTaskTime, setNewTaskTime, newTaskDate, setNewTaskDate, newTaskSubject, setNewTaskSubject, editingTaskId, subjects, saveTask, removeTask } = useWorkspace();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [newSubtaskText, setNewSubtaskText] = useState('');
  const addSubtask = () => {
    const text = newSubtaskText.trim();
    if (!text) return;
    setNewTaskSubtasks((previous) => [...previous, { id: createId(), text, done: false }]);
    setNewSubtaskText('');
  };
  const confirmDelete = () => {
    if (!editingTaskId) return;
    removeTask(editingTaskId);
    setConfirmDeleteOpen(false);
    closeTaskModal();
  };
  return (
    <>
    <AnimatePresence>
        {isNewTaskOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={closeTaskModal}
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-end"
          >
            <motion.div
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.24, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="modal-surface h-fit max-h-[calc(100dvh-2rem)] w-full max-w-[440px] overflow-y-auto rounded-l-2xl border border-r-0 p-5 sm:p-6 space-y-3 shadow-2xl"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
            >
              <div><h3 className="text-[16px] font-bold">{editingTaskId ? 'Editar tarefa' : 'Nova tarefa'}</h3><p className="text-[12px] mt-1" style={{ color: 'var(--ink-muted)' }}>{editingTaskId ? 'Atualize as informações desta atividade.' : 'Organize uma atividade no seu planejamento.'}</p></div>
              <input
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Ex: Revisar exercícios de funções"
                aria-label="Título da tarefa"
                className="w-full px-3 py-2 rounded-xl border text-[13px] outline-none bg-transparent"
                style={{ borderColor: 'var(--border)' }}
              />
              <textarea
                value={newTaskDescription}
                onChange={(e) => setNewTaskDescription(e.target.value)}
                placeholder="Descrição ou observações (opcional)"
                rows={3}
                className="w-full px-3 py-2 rounded-xl border text-[13px] outline-none bg-transparent resize-y"
                style={{ borderColor: 'var(--border)' }}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <label className="space-y-1">
                  <span className="block text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>Data</span>
                  <input
                    type="date"
                    value={newTaskDate}
                    onChange={(e) => setNewTaskDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border font-mono-code text-[12.5px] bg-transparent"
                    style={{ borderColor: 'var(--border)' }}
                  />
                </label>
                <label className="space-y-1">
                  <span className="block text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>Horário</span>
                  <TimePicker label="Horário da tarefa" value={newTaskTime} onChange={setNewTaskTime} />
                </label>
              </div>
              <div>
                <label className="block text-[11px] font-medium mb-1" style={{ color: 'var(--ink-muted)' }}>Matéria</label>
                <select
                  value={newTaskSubject}
                  onChange={(e) => setNewTaskSubject(e.target.value)}
                  className="px-3 py-2 rounded-xl border text-[12.5px]"
                  style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  <option value="">Sem matéria</option>
                  {subjects.filter((s) => !s.archivedAt || (editingTaskId && s.name === newTaskSubject)).map((s) => <option key={s.id} value={s.name}>{s.name}{s.archivedAt ? ' (arquivada)' : ''}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>Etapas da tarefa (opcional)</label>
                <div className="flex gap-2">
                  <input
                    value={newSubtaskText}
                    onChange={(event) => setNewSubtaskText(event.target.value)}
                    onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addSubtask(); } }}
                    placeholder="Adicionar uma etapa"
                    aria-label="Nova etapa da tarefa"
                    className="min-w-0 flex-1 px-3 py-2 rounded-xl border text-[12.5px] outline-none bg-transparent"
                    style={{ borderColor: 'var(--border)' }}
                  />
                  <button type="button" onClick={addSubtask} disabled={!newSubtaskText.trim()} aria-label="Adicionar etapa" className="px-3 rounded-xl border cursor-pointer disabled:opacity-40" style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}>
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {newTaskSubtasks.length > 0 && (
                  <ul className="space-y-1.5">
                    {newTaskSubtasks.map((subtask) => (
                      <li key={subtask.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                        <button type="button" onClick={() => setNewTaskSubtasks((previous) => previous.map((item) => item.id === subtask.id ? { ...item, done: !item.done } : item))} aria-label={subtask.done ? `Reabrir etapa: ${subtask.text}` : `Concluir etapa: ${subtask.text}`} className="w-5 h-5 shrink-0 rounded border flex items-center justify-center cursor-pointer" style={{ borderColor: subtask.done ? 'var(--accent)' : 'var(--border-strong)', backgroundColor: subtask.done ? 'var(--accent)' : 'transparent', color: 'var(--accent-ink)' }}>
                          {subtask.done && <Check className="w-3 h-3" />}
                        </button>
                        <span className={`min-w-0 flex-1 text-[12px] ${subtask.done ? 'line-through opacity-50' : ''}`}>{subtask.text}</span>
                        <button type="button" onClick={() => setNewTaskSubtasks((previous) => previous.filter((item) => item.id !== subtask.id))} aria-label={`Remover etapa: ${subtask.text}`} className="p-1 rounded cursor-pointer" style={{ color: 'var(--ink-muted)' }}>
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 pt-2">
                {editingTaskId ? (
                  <button type="button" onClick={() => setConfirmDeleteOpen(true)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[12px] font-medium cursor-pointer" style={{ color: 'var(--danger-ink)' }}>
                    <Trash2 className="w-3.5 h-3.5" /> Excluir
                  </button>
                ) : <span />}
                <div className="flex justify-end gap-2">
                  <button onClick={closeTaskModal} className="px-4 py-2 rounded-full border text-[12.5px] cursor-pointer" style={{ borderColor: 'var(--border)' }}>Cancelar</button>
                  <button onClick={saveTask} disabled={!newTaskTitle.trim()} className="px-4 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>{editingTaskId ? 'Salvar alterações' : 'Adicionar'}</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <ActionModal
        open={confirmDeleteOpen}
        title="Excluir tarefa?"
        description="Essa tarefa será removida permanentemente do planejamento. Essa ação não pode ser desfeita."
        confirmLabel="Excluir tarefa"
        danger
        onConfirm={confirmDelete}
        onClose={() => setConfirmDeleteOpen(false)}
      />
    </>
  );
}
