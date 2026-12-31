import { AnimatePresence, motion } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { SUBJECT_COLOR_PALETTE } from '../../data/constants';
import { useWorkspace } from '../../context/workspace';

export function NewSubjectModal() {
  const { isNewSubjOpen, setIsNewSubjOpen, newSubjName, setNewSubjName, addSubject, newSubjTopics, setNewSubjTopics, newSubjColorId, setNewSubjColorId } = useWorkspace();
  return (
    <AnimatePresence>
        {isNewSubjOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setIsNewSubjOpen(false)}
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-end"
          >
            <motion.div
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.24, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="modal-surface h-fit max-h-[calc(100dvh-2rem)] w-full max-w-[420px] overflow-y-auto rounded-l-2xl border border-r-0 p-5 sm:p-6 space-y-3 shadow-2xl"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold">Nova matéria</h3>
                <button
                  onClick={() => setIsNewSubjOpen(false)}
                  className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1">
                <label className="text-[11.5px] font-semibold">Nome da matéria</label>
                <input
                  value={newSubjName}
                  onChange={(e) => setNewSubjName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSubject();
                    }
                  }}
                  placeholder="Ex.: Geografia"
                  className="w-full px-3 py-2 rounded-xl border text-[13px] outline-none bg-transparent"
                  style={{ borderColor: 'var(--border)' }}
                  autoFocus
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11.5px] font-semibold">Assuntos (separados por vírgula)</label>
                <input
                  value={newSubjTopics}
                  onChange={(e) => setNewSubjTopics(e.target.value)}
                  placeholder="Ex.: Cartografia, Clima, Relevo"
                  className="w-full px-3 py-2 rounded-xl border text-[13px] outline-none bg-transparent"
                  style={{ borderColor: 'var(--border)' }}
                />
              </div>
              <div className="space-y-1.5 pt-1">
                <label className="text-[11.5px] font-semibold block">Cor</label>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_COLOR_PALETTE.map((c) => {
                    const active = newSubjColorId === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setNewSubjColorId(c.id)}
                        title={c.label}
                        className="w-7 h-7 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform"
                        style={{
                          backgroundColor: c.color,
                          borderColor: active ? 'var(--ink)' : 'transparent',
                          transform: active ? 'scale(1.12)' : 'scale(1)',
                        }}
                      >
                        {active && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  onClick={() => setIsNewSubjOpen(false)}
                  className="px-4 py-2 rounded-full border text-[12.5px] cursor-pointer"
                  style={{ borderColor: 'var(--border)' }}
                >
                  Cancelar
                </button>
                <button
                  onClick={addSubject}
                  className="px-4 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  Adicionar matéria
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
  );
}
