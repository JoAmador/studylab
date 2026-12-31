import { AnimatePresence, motion } from 'framer-motion';
import { useWorkspace } from '../../context/workspace';

export function NewTaskModal() {
  const { isNewTaskOpen, setIsNewTaskOpen, newTaskTitle, setNewTaskTitle, newTaskTime, setNewTaskTime, newTaskDate, setNewTaskDate, newTaskSubject, setNewTaskSubject, subjects, addTask } = useWorkspace();
  return (
    <AnimatePresence>
        {isNewTaskOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setIsNewTaskOpen(false)}
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.96 }} animate={{ scale: 1 }} exit={{ scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border p-5 space-y-3"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
            >
              <h3 className="text-[16px] font-bold">Nova tarefa</h3>
              <input
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Ex: Revisar exercícios de funções"
                className="w-full px-3 py-2 rounded-xl border text-[13px] outline-none bg-transparent"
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
                    style={{ borderColor: 'var(--border)', colorScheme: 'var(--color-scheme, light)' }}
                  />
                </label>
                <label className="space-y-1">
                  <span className="block text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>Horário</span>
                  <input
                    type="time"
                    value={newTaskTime}
                    onChange={(e) => setNewTaskTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border font-mono-code text-[12.5px] bg-transparent"
                    style={{ borderColor: 'var(--border)' }}
                  />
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
                  {subjects.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setIsNewTaskOpen(false)} className="px-4 py-2 rounded-full border text-[12.5px] cursor-pointer" style={{ borderColor: 'var(--border)' }}>Cancelar</button>
                <button onClick={addTask} className="px-4 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Adicionar</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
  );
}
