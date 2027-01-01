import { motion } from 'framer-motion';
import { BookX, CheckCircle2, XCircle } from 'lucide-react';
import { formatTimerHMS } from '../../utils/format';
import { useWorkspace } from '../../context/workspace';

export function MockResultScreen() {
  const { mockResult, setScreen, getSubjectStyle, sentErrorIds, sendQuestionToErrors, notify } = useWorkspace();
  if (!(mockResult)) return null;
  return (
    <motion.div
                key="mock-result"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="max-w-7xl mx-auto space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>
                      Resultado final · {mockResult.date}
                    </div>
                    <h1 className="text-[28px] font-bold tracking-tight">{mockResult.title}</h1>
                  </div>
                  <button
                    onClick={() => setScreen('mocks')}
                    className="px-4 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                  >
                    Voltar para Simulados
                  </button>
                </div>

                {/* Resumo KPIs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-2xl border p-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                    <div className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>Acertos</div>
                    <div className="text-[24px] font-bold tabular-nums mt-0.5">
                      {mockResult.correct}/{mockResult.total}
                    </div>
                  </div>
                  <div className="rounded-2xl border p-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                    <div className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>Percentual</div>
                    <div className="text-[24px] font-bold tabular-nums mt-0.5" style={{ color: 'var(--ok-ink)' }}>
                      {mockResult.pct.toFixed(1).replace('.', ',')}%
                    </div>
                  </div>
                  <div className="rounded-2xl border p-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                    <div className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>Tempo gasto</div>
                    <div className="text-[24px] font-bold font-mono-code tabular-nums mt-0.5">
                      {formatTimerHMS(mockResult.durationSec)}
                    </div>
                  </div>
                  <div className="rounded-2xl border p-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                    <div className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>Erros / Em branco</div>
                    <div className="text-[24px] font-bold tabular-nums mt-0.5" style={{ color: mockResult.wrong > 0 ? 'var(--danger-ink)' : 'var(--ink)' }}>
                      {mockResult.wrong} <span className="text-[14px] font-normal" style={{ color: 'var(--ink-muted)' }}>/ {mockResult.blank}</span>
                    </div>
                  </div>
                </div>

                {/* Desempenho por matéria */}
                <div
                  className="rounded-2xl border p-5 space-y-3"
                  style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                >
                  <h2 className="text-[15px] font-bold">Desempenho por matéria</h2>
                  <div className="space-y-3">
                    {mockResult.bySubject.map((row) => {
                      const pct = Math.round((row.correct / Math.max(1, row.total)) * 100);
                      const s = getSubjectStyle(row.subject);
                      return (
                        <div key={row.subject} className="grid grid-cols-12 items-center gap-3 text-[12.5px]">
                          <span className="col-span-4 sm:col-span-3 font-semibold flex items-center gap-2 truncate">
                            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                            {row.subject}
                          </span>
                          <div className="col-span-5 sm:col-span-6 h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                            <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: s.color }} />
                          </div>
                          <span className="col-span-3 text-right font-mono-code text-[12px] tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
                            {row.correct}/{row.total} · {pct}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Gabarito e Revisão Detalhada */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-[15px] font-bold">Gabarito e revisão questão por questão</h2>
                    {mockResult.wrong + mockResult.blank > 0 && (
                      <button
                        onClick={() => {
                          let added = 0;
                          mockResult.questions.forEach((q, idx) => {
                            const ua = mockResult.answers[idx];
                            if (q.type === 'flashcard' ? ua !== 1 : ua !== q.correct) {
                              const key = `${mockResult.id}-${q.id}-${idx}`;
                              if (!sentErrorIds.includes(key)) {
                                sendQuestionToErrors(q, idx, ua, true);
                                added += 1;
                              }
                            }
                          });
                          notify(added > 0 ? `${added} erro(s) enviado(s) para o Caderno de Erros` : 'Todos os erros já foram enviados');
                        }}
                        className="px-3.5 py-1.5 rounded-full border text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
                        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-subtle)' }}
                      >
                        <BookX className="w-3.5 h-3.5" />
                        Enviar todos os erros para o caderno
                      </button>
                    )}
                  </div>
                  {mockResult.questions.map((q, idx) => {
                    const userAns = mockResult.answers[idx];
                    const isRight = q.type === 'flashcard' ? userAns === 1 : userAns === q.correct;
                    const isBlank = userAns === undefined;
                    const s = getSubjectStyle(q.subject);
                    const errKey = `${mockResult.id}-${q.id}-${idx}`;
                    const alreadySent = sentErrorIds.includes(errKey);
                    return (
                      <div
                        key={q.id + idx}
                        className="rounded-2xl border p-5 space-y-3"
                        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-code font-bold">Q{idx + 1}</span>
                            <span
                              className="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                              style={{ backgroundColor: s.pillBg, color: s.pillInk }}
                            >
                              {q.subject}
                            </span>
                            <span style={{ color: 'var(--ink-muted)' }}>{q.topic}</span>
                          </div>
                          <span
                            className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1"
                            style={{
                              backgroundColor: isRight ? 'var(--ok-bg)' : isBlank ? 'var(--bg-subtle)' : 'var(--danger-bg)',
                              color: isRight ? 'var(--ok-ink)' : isBlank ? 'var(--ink-secondary)' : 'var(--danger-ink)',
                            }}
                          >
                            {isRight ? (
                              <><CheckCircle2 className="w-3.5 h-3.5" /> Acertou</>
                            ) : isBlank ? (
                              'Em branco'
                            ) : (
                              <><XCircle className="w-3.5 h-3.5" /> Errou</>
                            )}
                          </span>
                        </div>

                        <p className="text-[14px] font-medium leading-relaxed">{q.statement}</p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12.5px]">
                          <div className="p-2.5 rounded-xl border" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
                            <span style={{ color: 'var(--ink-muted)' }}>Sua resposta: </span>
                            <strong className="font-semibold">
                              {isBlank ? '—' : q.type === 'flashcard' ? (userAns === 1 ? 'Lembrei corretamente' : 'Não lembrei') : `${['A', 'B', 'C', 'D', 'E'][userAns]}) ${q.options[userAns]}`}
                            </strong>
                          </div>
                          <div className="p-2.5 rounded-xl border" style={{ backgroundColor: 'var(--ok-bg)', borderColor: 'transparent', color: 'var(--ok-ink)' }}>
                            <span>{q.type === 'flashcard' ? 'Resposta: ' : 'Correta: '}</span>
                            <strong>{q.type === 'flashcard' ? q.rationale : `${['A', 'B', 'C', 'D', 'E'][q.correct]}) ${q.options[q.correct]}`}</strong>
                          </div>
                        </div>

                        {q.type !== 'flashcard' && (
                          <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                            <strong>Comentário:</strong> {q.rationale}
                          </p>
                        )}
                        {!isRight && (
                          <div className="pt-1 flex justify-end">
                            <button
                              disabled={alreadySent}
                              onClick={() => sendQuestionToErrors(q, idx, userAns)}
                              className="px-3 py-1 rounded-full border text-[11.5px] font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-subtle)' }}
                            >
                              <BookX className="w-3.5 h-3.5" />
                              {alreadySent ? 'Enviado ao caderno ✓' : 'Enviar para o Caderno de Erros'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
  );
}
