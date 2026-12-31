import { motion } from 'framer-motion';
import { useWorkspace } from '../../context/workspace';

export function StudioScreen() {
  const { currentQuestion, getSubjectStyle, selectedOpt, revealed, setSelectedOpt, setRevealed, setStudioIdx, notify, setScreen } = useWorkspace();
  if (!currentQuestion) {
    return (
      <motion.div className="max-w-6xl mx-auto rounded-2xl border p-10 text-center space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <h1 className="text-[22px] font-bold">Ainda não há questões para revisar</h1>
        <p className="text-[13px]" style={{ color: 'var(--ink-muted)' }}>Cadastre questões no banco para iniciar suas revisões.</p>
        <button onClick={() => setScreen('bank')} className="px-4 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Ir para o banco de questões</button>
      </motion.div>
    );
  }
  return (
    <motion.div
                key="studio"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="max-w-6xl mx-auto space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h1 className="text-[24px] font-bold tracking-tight">Revisões FSRS</h1>
                  <span className="font-mono-code text-[12px]" style={{ color: 'var(--ink-muted)' }}>
                    {currentQuestion.id} · Estabilidade {currentQuestion.stability}
                  </span>
                </div>

                <div
                  className="rounded-2xl border p-6 space-y-5"
                  style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-2 text-[12px]">
                    <span
                      className="px-2.5 py-0.5 rounded-full font-semibold"
                      style={{
                        backgroundColor: getSubjectStyle(currentQuestion.subject).pillBg,
                        color: getSubjectStyle(currentQuestion.subject).pillInk,
                      }}
                    >
                      {currentQuestion.subject}
                    </span>
                    <span style={{ color: 'var(--ink-muted)' }}>{currentQuestion.topic}</span>
                  </div>

                  <p className="text-[16px] leading-relaxed font-medium">{currentQuestion.statement}</p>
                  {currentQuestion.type === 'flashcard' && !revealed && (
                    <button onClick={() => setRevealed(true)} className="w-full rounded-xl border p-4 text-[13px] font-semibold cursor-pointer" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-subtle)' }}>Revelar resposta</button>
                  )}
                  {currentQuestion.type === 'flashcard' && revealed && (
                    <div className="rounded-xl border p-4 text-[14px] leading-relaxed whitespace-pre-wrap" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-subtle)' }}>{currentQuestion.rationale}</div>
                  )}

                  <div className={currentQuestion.type === 'flashcard' ? 'hidden' : 'space-y-2'}>
                    {currentQuestion.options.map((opt, idx) => {
                      const right = idx === currentQuestion.correct;
                      const picked = selectedOpt === idx;
                      let bg = 'var(--bg-subtle)';
                      let bc = 'var(--border)';
                      if (revealed) {
                        if (right) { bg = 'var(--ok-bg)'; bc = '#10B981'; }
                        else if (picked) { bg = 'var(--danger-bg)'; bc = '#EF4444'; }
                      }
                      return (
                        <button
                          key={idx}
                          onClick={() => { setSelectedOpt(idx); setRevealed(true); }}
                          className="w-full text-left p-3.5 rounded-xl border text-[13.5px] flex items-center gap-3 cursor-pointer"
                          style={{ backgroundColor: bg, borderColor: bc }}
                        >
                          <span className="font-mono-code font-bold text-[12px]">{['A', 'B', 'C', 'D'][idx]}</span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {revealed && (
                    <div className="pt-4 border-t space-y-4" style={{ borderColor: 'var(--border)' }}>
                      <p className="text-[13px] leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                        {currentQuestion.type !== 'flashcard' && <><strong>Gabarito comentado:</strong> {currentQuestion.rationale}</>}
                      </p>
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { g: 'Errei', next: '10 min' },
                          { g: 'Difícil', next: '2 dias' },
                          { g: 'Bom', next: '5 dias' },
                          { g: 'Fácil', next: '12 dias' },
                        ].map(({ g, next }) => (
                          <button
                            key={g}
                            onClick={() => {
                              setSelectedOpt(null);
                              setRevealed(false);
                              setStudioIdx((i) => i + 1);
                              notify(`Intervalo FSRS recalibrado (${g} · ${next})`);
                            }}
                            className="py-2 rounded-xl border text-[12.5px] font-semibold cursor-pointer flex flex-col items-center gap-0.5"
                            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
                          >
                            <span>{g}</span>
                            <span className="text-[10px] font-mono-code font-normal" style={{ color: 'var(--ink-muted)' }}>
                              {next}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
  );
}
