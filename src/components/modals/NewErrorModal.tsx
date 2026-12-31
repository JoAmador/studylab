import { AnimatePresence, motion } from 'framer-motion';
import { useWorkspace } from '../../context/workspace';

export function NewErrorModal() {
  const { isNewErrorOpen, setIsNewErrorOpen, newErrTitle, setNewErrTitle, newErrSubject, setNewErrSubject, subjects, newErrTag, setNewErrTag, newErrWhere, setNewErrWhere, newErrNote, setNewErrNote, addManualError } = useWorkspace();
  return (
    <AnimatePresence>
        {isNewErrorOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setIsNewErrorOpen(false)}
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-end"
          >
            <motion.div
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.24, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="modal-surface h-fit max-h-[calc(100dvh-2rem)] w-full max-w-[460px] overflow-y-auto rounded-l-2xl border border-r-0 p-5 sm:p-6 space-y-3 shadow-2xl"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
            >
              <h3 className="text-[16px] font-bold">Registrar novo erro</h3>
              <input
                value={newErrTitle}
                onChange={(e) => setNewErrTitle(e.target.value)}
                placeholder="Título do erro (ex.: Fórmula de Bhaskara)"
                className="w-full px-3 py-2 rounded-xl border text-[13px] outline-none bg-transparent"
                style={{ borderColor: 'var(--border)' }}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={newErrSubject}
                  onChange={(e) => setNewErrSubject(e.target.value)}
                  className="px-3 py-2 rounded-xl border text-[12.5px]"
                  style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  {subjects.filter((s) => !s.archivedAt).map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
                </select>
                <select
                  value={newErrTag}
                  onChange={(e) => setNewErrTag(e.target.value as 'Interpretação' | 'Conceito' | 'Cálculo' | 'Diretriz')}
                  className="px-3 py-2 rounded-xl border text-[12.5px]"
                  style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  {['Conceito', 'Interpretação', 'Cálculo', 'Diretriz'].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <input
                value={newErrWhere}
                onChange={(e) => setNewErrWhere(e.target.value)}
                placeholder="Onde errei? (ex.: confundi dois conceitos)"
                className="w-full px-3 py-2 rounded-xl border text-[13px] outline-none bg-transparent"
                style={{ borderColor: 'var(--border)' }}
              />
              <textarea
                value={newErrNote}
                onChange={(e) => setNewErrNote(e.target.value)}
                placeholder="O que preciso aprender para não repetir esse erro?"
                rows={3}
                className="w-full px-3 py-2 rounded-xl border text-[13px] outline-none bg-transparent resize-none"
                style={{ borderColor: 'var(--border)' }}
              />
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setIsNewErrorOpen(false)} className="px-4 py-2 rounded-full border text-[12.5px] cursor-pointer" style={{ borderColor: 'var(--border)' }}>Cancelar</button>
                <button onClick={addManualError} className="px-4 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Salvar erro</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
  );
}
