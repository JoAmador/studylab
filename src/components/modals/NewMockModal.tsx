import { AnimatePresence, motion } from 'framer-motion';
import { useWorkspace } from '../../context/workspace';

export function NewMockModal() {
  const { isNewMockOpen, setIsNewMockOpen, addMockRun, newMockTitle, setNewMockTitle, newMockCorrect, setNewMockCorrect, newMockTotal, setNewMockTotal, newMockDuration, setNewMockDuration, newMockCategory, setNewMockCategory, newMockBanca, setNewMockBanca } = useWorkspace();
  return (
    <AnimatePresence>
        {isNewMockOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setIsNewMockOpen(false)}
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          >
            <form
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => { e.preventDefault(); addMockRun(); }}
              className="modal-surface w-full max-w-sm rounded-2xl border p-5 space-y-3"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
            >
              <h3 className="text-[16px] font-bold">Registrar resultado</h3>
              <label className="block text-[11.5px] font-semibold">
                Tipo de prova
                <select value={newMockCategory} onChange={(e) => setNewMockCategory(e.target.value as typeof newMockCategory)} className="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-[13px]" style={{ borderColor: 'var(--border)' }}>
                  <option value="ENEM">ENEM</option>
                  <option value="ENARE">ENARE</option>
                  <option value="Residência">Residência</option>
                  <option value="Outro">Outro</option>
                </select>
              </label>
              <label className="block text-[11.5px] font-semibold">
                Banca / instituição (opcional)
                <input value={newMockBanca} onChange={(e) => setNewMockBanca(e.target.value)} placeholder="Ex.: FGV, Cebraspe, UFRN" className="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-[13px]" style={{ borderColor: 'var(--border)' }} />
              </label>
              <label className="block text-[11.5px] font-semibold">
                Título
                <input value={newMockTitle} onChange={(e) => setNewMockTitle(e.target.value)} autoFocus
                  className="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-[13px]" style={{ borderColor: 'var(--border)' }} />
              </label>
              {([
                ['Acertos', newMockCorrect, setNewMockCorrect, 0, newMockTotal],
                ['Total de questões', newMockTotal, setNewMockTotal, 1, 1000],
                ['Duração (min)', newMockDuration, setNewMockDuration, 1, 1000],
              ] as const).map(([label, value, set, min, max]) => (
                <label key={label} className="block text-[11.5px] font-semibold">
                  {label}
                  <input type="number" required min={min} max={max} value={value} onChange={(e) => set(Number(e.target.value))}
                    className="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-[13px]" style={{ borderColor: 'var(--border)' }} />
                </label>
              ))}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsNewMockOpen(false)} className="px-4 py-2 rounded-full border text-[12.5px] cursor-pointer" style={{ borderColor: 'var(--border)' }}>Cancelar</button>
                <button type="submit" className="px-4 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Salvar</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
  );
}
