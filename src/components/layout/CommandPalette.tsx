import { AnimatePresence, motion } from 'framer-motion';
import { Command, ChevronRight } from 'lucide-react';
import { useWorkspace } from '../../context/workspace';

export function CommandPalette() {
  const { isCmdOpen, setIsCmdOpen, cmdQuery, setCmdQuery, setScreen, setIsBuildMockOpen, setIsNewTaskOpen, setIsNewErrorOpen, cycleTheme } = useWorkspace();
  return (
    <AnimatePresence>
        {isCmdOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setIsCmdOpen(false)}
            className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center pt-[14vh] p-4"
          >
            <motion.div
              initial={{ scale: 0.97, y: -6 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.97, y: -6 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border overflow-hidden shadow-2xl"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
            >
              <div className="px-4 py-3 border-b flex items-center gap-2.5" style={{ borderColor: 'var(--border)' }}>
                <Command className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
                <input
                  autoFocus
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  placeholder="Ir para tela, criar simulado, trocar tema..."
                  className="flex-1 bg-transparent outline-none text-[13.5px]"
                />
                <button
                  onClick={() => setIsCmdOpen(false)}
                  className="text-[10.5px] font-mono-code px-1.5 py-0.5 rounded border cursor-pointer"
                  style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
                >
                  ESC
                </button>
              </div>
              <div className="p-2 max-h-72 overflow-y-auto space-y-1">
                {[
                  { label: 'Ir para Planejamento', run: () => setScreen('planning') },
                  { label: 'Ir para Estatísticas', run: () => setScreen('stats') },
                  { label: 'Ir para Matérias', run: () => setScreen('subjects') },
                  { label: 'Ir para Simulados e provas', run: () => setScreen('mocks') },
                  { label: 'Ir para Caderno de erros', run: () => setScreen('errors') },
                  { label: 'Ir para Revisões FSRS', run: () => setScreen('studio') },
                  { label: 'Ir para Configurações', run: () => setScreen('settings') },
                  { label: 'Criar simulado personalizado', run: () => setIsBuildMockOpen(true) },
                  { label: 'Nova tarefa no planejamento', run: () => setIsNewTaskOpen(true) },
                  { label: 'Registrar novo erro', run: () => setIsNewErrorOpen(true) },
                  { label: 'Alternar tema (Claro / Papel / Escuro / Meia-Noite)', run: cycleTheme },
                ]
                  .filter((a) => a.label.toLowerCase().includes(cmdQuery.trim().toLowerCase()))
                  .map((a) => (
                    <button
                      key={a.label}
                      onClick={() => { a.run(); setIsCmdOpen(false); }}
                      className="w-full text-left px-3 py-2 rounded-xl text-[13px] flex items-center justify-between cursor-pointer hover:bg-black/5"
                    >
                      <span>{a.label}</span>
                      <ChevronRight className="w-3.5 h-3.5" style={{ color: 'var(--ink-muted)' }} />
                    </button>
                  ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
  );
}
