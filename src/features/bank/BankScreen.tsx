import { motion } from 'framer-motion';
import { useWorkspace } from '../../context/workspace';

export function BankScreen() {
  const { questions, setScreen } = useWorkspace();
  return (
    <motion.div
                key="bank"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="space-y-4"
              >
                <h1 className="text-[28px] font-bold tracking-tight">Banco de questões</h1>
                <div className="space-y-3">
                  {questions.map((q) => (
                    <div
                      key={q.id}
                      className="rounded-2xl border p-4 flex items-center justify-between gap-4"
                      style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                    >
                      <div>
                        <div className="text-[11.5px] font-mono-code" style={{ color: 'var(--ink-muted)' }}>
                          {q.id} · {q.subject} · {q.topic}
                        </div>
                        <div className="text-[13.5px] font-medium mt-1">{q.statement}</div>
                      </div>
                      <button
                        onClick={() => setScreen('studio')}
                        className="px-3.5 py-1.5 rounded-full border text-[12px] font-semibold shrink-0 cursor-pointer"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        Resolver
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
  );
}
