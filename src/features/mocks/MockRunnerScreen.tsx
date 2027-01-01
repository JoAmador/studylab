import { motion } from 'framer-motion';
import { Clock, Play, Pause, Flag, Strikethrough, ChevronLeft, Check, ChevronRight } from 'lucide-react';
import { formatTimerHMS } from '../../utils/format';
import { useWorkspace } from '../../context/workspace';

export function MockRunnerScreen() {
  const { activeMock, getSubjectStyle, setActiveMock, toggleFlagQuestion, finishCustomMock, toggleEliminateOption } = useWorkspace();
  if (!(activeMock)) return null;
  return (
    (() => {
              const q = activeMock.questions[activeMock.currentIdx];
              const subjStyle = getSubjectStyle(q.subject);
              const answeredCount = Object.keys(activeMock.answers).length;
              const totalCount = activeMock.questions.length;
              const progressPct = Math.round(((activeMock.currentIdx + 1) / totalCount) * 100);
              const isLast = activeMock.currentIdx === totalCount - 1;
              const pickedIdx = activeMock.answers[activeMock.currentIdx];
              const isFlagged = activeMock.flagged.includes(activeMock.currentIdx);
              const eliminatedList = activeMock.eliminated[activeMock.currentIdx] || [];
              return (
                <motion.div
                  key="mock-runner"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="max-w-7xl mx-auto space-y-5"
                >
                  {/* Barra Superior Limpa */}
                  <div
                    className="rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                    style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                  >
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold truncate">{activeMock.title}</div>
                      <div className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
                        {answeredCount} de {totalCount} respondidas
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div
                        className="px-3 py-1.5 rounded-full border flex items-center gap-1.5 font-mono-code text-[12.5px] font-semibold tabular-nums"
                        style={{
                          backgroundColor: activeMock.remainingSec <= 120 ? 'var(--danger-bg)' : 'var(--bg-subtle)',
                          borderColor: activeMock.remainingSec <= 120 ? 'var(--danger-border)' : 'var(--border)',
                          color: activeMock.remainingSec <= 120 ? 'var(--danger-ink)' : 'var(--ink)',
                        }}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        {formatTimerHMS(activeMock.remainingSec)}
                      </div>

                      <button
                        onClick={() =>
                          setActiveMock((prev) => (prev ? { ...prev, paused: !prev.paused } : prev))
                        }
                        className="p-2 rounded-full border cursor-pointer"
                        style={{
                          borderColor: 'var(--border)',
                          backgroundColor: activeMock.paused ? 'var(--bg-hover)' : 'transparent',
                          color: 'var(--ink-secondary)',
                        }}
                        title={activeMock.paused ? 'Retomar cronômetro' : 'Pausar cronômetro'}
                      >
                        {activeMock.paused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={toggleFlagQuestion}
                        className="px-2.5 py-1.5 rounded-full border text-[12px] font-medium flex items-center gap-1 cursor-pointer"
                        style={{
                          borderColor: isFlagged ? '#F59E0B' : 'var(--border)',
                          backgroundColor: isFlagged ? 'rgba(245, 158, 11, 0.14)' : 'transparent',
                          color: isFlagged ? '#B45309' : 'var(--ink-secondary)',
                        }}
                        title="Marcar para revisar (atalho: F)"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{isFlagged ? 'Marcada' : 'Revisar'}</span>
                      </button>

                      <button
                        onClick={finishCustomMock}
                        className="px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer"
                        style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                      >
                        Encerrar e ver resultado
                      </button>
                    </div>
                  </div>

                  {/* Indicador de Progresso */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-semibold">
                        Questão {activeMock.currentIdx + 1} de {totalCount}
                      </span>
                      <span className="font-mono-code" style={{ color: 'var(--ink-muted)' }}>
                        {progressPct}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${progressPct}%`, backgroundColor: 'var(--accent)' }}
                      />
                    </div>
                  </div>

                  {/* Área principal: questão à esquerda e navegador à direita */}
                  <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_260px] gap-5 items-start">
                  {/* Card da Questão (Apenas marcação, sem gabarito) */}
                  <div
                    className="rounded-2xl border p-6 space-y-5"
                    style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-[12px]">
                        <span
                          className="px-2.5 py-0.5 rounded-full font-semibold"
                          style={{ backgroundColor: subjStyle.pillBg, color: subjStyle.pillInk }}
                        >
                          {q.subject}
                        </span>
                        <span
                          className="px-2.5 py-0.5 rounded-full border font-medium"
                          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
                        >
                          Assunto: {q.topic}
                        </span>
                        <span className="font-mono-code text-[11px] ml-auto" style={{ color: 'var(--ink-muted)' }}>
                          {q.id}
                        </span>
                      </div>
                      {(q.tags ?? []).filter((tag, index, tags) =>
                        tag.trim() && tag.trim().toLocaleLowerCase() !== q.topic.trim().toLocaleLowerCase() &&
                        tags.findIndex((item) => item.trim().toLocaleLowerCase() === tag.trim().toLocaleLowerCase()) === index
                      ).length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10.5px] font-medium" style={{ color: 'var(--ink-muted)' }}>Tags</span>
                          {(q.tags ?? []).filter((tag, index, tags) =>
                            tag.trim() && tag.trim().toLocaleLowerCase() !== q.topic.trim().toLocaleLowerCase() &&
                            tags.findIndex((item) => item.trim().toLocaleLowerCase() === tag.trim().toLocaleLowerCase()) === index
                          ).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-full border text-[10.5px] font-medium"
                              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <p className="text-[16px] leading-relaxed font-medium">{q.statement}</p>

                    {q.type === 'flashcard' ? (
                      <div className="space-y-3">
                        {activeMock.revealed?.includes(activeMock.currentIdx) ? (
                          <>
                            <div className="rounded-xl border p-4 text-[14px] leading-relaxed whitespace-pre-wrap" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>{q.rationale}</div>
                            <p className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>Avalie sua lembrança com sinceridade:</p>
                            <div className="grid grid-cols-2 gap-2">
                              <button onClick={() => setActiveMock((prev) => prev ? { ...prev, answers: { ...prev.answers, [prev.currentIdx]: 1 } } : prev)}
                                className="rounded-xl border px-4 py-3 text-[12.5px] font-semibold cursor-pointer"
                                style={{ backgroundColor: pickedIdx === 1 ? 'var(--ok-bg)' : 'var(--bg-card)', borderColor: pickedIdx === 1 ? 'var(--ok-ink)' : 'var(--border)', color: pickedIdx === 1 ? 'var(--ok-ink)' : 'var(--ink)' }}>Acertei</button>
                              <button onClick={() => setActiveMock((prev) => prev ? { ...prev, answers: { ...prev.answers, [prev.currentIdx]: 0 } } : prev)}
                                className="rounded-xl border px-4 py-3 text-[12.5px] font-semibold cursor-pointer"
                                style={{ backgroundColor: pickedIdx === 0 ? 'var(--danger-bg)' : 'var(--bg-card)', borderColor: pickedIdx === 0 ? 'var(--danger-border)' : 'var(--border)', color: pickedIdx === 0 ? 'var(--danger-ink)' : 'var(--ink)' }}>Errei</button>
                            </div>
                          </>
                        ) : (
                          <button onClick={() => setActiveMock((prev) => prev ? { ...prev, revealed: [...(prev.revealed || []), prev.currentIdx] } : prev)}
                            className="w-full rounded-xl px-4 py-3 text-[12.5px] font-semibold cursor-pointer"
                            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Revelar resposta</button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {q.options.map((opt, idx) => {
                          const selected = pickedIdx === idx;
                          const eliminated = eliminatedList.includes(idx);
                          return (
                            <div key={idx} className="w-full rounded-xl border flex items-center transition-colors"
                              style={{ backgroundColor: selected ? 'var(--bg-subtle)' : 'var(--bg-card)', borderColor: selected ? 'var(--ink)' : 'var(--border)', boxShadow: selected ? '0 0 0 1px var(--ink)' : 'none', opacity: eliminated && !selected ? 0.5 : 1 }}>
                              <button onClick={() => setActiveMock((prev) => prev ? { ...prev, answers: { ...prev.answers, [prev.currentIdx]: idx } } : prev)}
                                className="flex-1 text-left p-3.5 text-[13.5px] flex items-center gap-3 cursor-pointer">
                                <span className="w-6 h-6 rounded-full border flex items-center justify-center font-mono-code font-bold text-[11.5px] shrink-0"
                                  style={{ backgroundColor: selected ? 'var(--accent)' : 'transparent', color: selected ? 'var(--accent-ink)' : 'var(--ink-secondary)', borderColor: selected ? 'var(--accent)' : 'var(--border-strong)' }}>{String.fromCharCode(65 + idx)}</span>
                                <span className={eliminated ? 'line-through' : ''}>{opt}</span>
                              </button>
                              <button onClick={() => toggleEliminateOption(idx)} className="p-3 mr-1 rounded-lg cursor-pointer hover:bg-black/5"
                                style={{ color: eliminated ? 'var(--danger-ink)' : 'var(--ink-muted)' }} title={eliminated ? 'Desfazer eliminação' : 'Riscar alternativa'}>
                                <Strikethrough className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                      Atalhos: {q.type === 'flashcard' ? <><span className="font-mono-code">Y / N</span> acertou / errou após revelar · </> : <><span className="font-mono-code">A–E</span> marcar · </>}<span className="font-mono-code">← / →</span> navegar · <span className="font-mono-code">F</span> marcar para revisar
                    </div>

                    {/* Navegação Anterior / Avançar */}
                    <div
                      className="pt-4 border-t flex items-center justify-between gap-3"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <button
                        disabled={activeMock.currentIdx === 0}
                        onClick={() =>
                          setActiveMock((prev) =>
                            prev ? { ...prev, currentIdx: Math.max(0, prev.currentIdx - 1) } : prev
                          )
                        }
                        className="px-4 py-2 rounded-full border text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-default"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Anterior
                      </button>

                      {isLast ? (
                        <button
                          onClick={finishCustomMock}
                          className="px-5 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer"
                          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                        >
                          Finalizar simulado
                          <Check className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() =>
                            setActiveMock((prev) =>
                              prev
                                ? { ...prev, currentIdx: Math.min(totalCount - 1, prev.currentIdx + 1) }
                                : prev
                            )
                          }
                          className="px-5 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer"
                          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                        >
                          Avançar
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Navegador Rápido de Questões (Pills 1, 2, 3...) */}
                  <aside className="lg:sticky lg:top-5">
                  <div
                    className="rounded-2xl border p-4 space-y-2.5"
                    style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                  >
                    <div className="space-y-2.5">
                      <span className="block text-[12px] font-semibold" style={{ color: 'var(--ink)' }}>Navegação rápida</span>
                      <div className="flex flex-wrap gap-x-3 gap-y-2 text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: 'var(--accent)' }} /> Atual
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" /> Respondida
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full border shrink-0" style={{ borderColor: 'var(--border-strong)' }} /> Em branco
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-5 justify-items-center gap-2">
                      {activeMock.questions.map((_, idx) => {
                        const isCurrent = idx === activeMock.currentIdx;
                        const isAnswered = activeMock.answers[idx] !== undefined;
                        const isFlag = activeMock.flagged.includes(idx);
                        return (
                          <button
                            key={idx}
                            onClick={() =>
                              setActiveMock((prev) => (prev ? { ...prev, currentIdx: idx } : prev))
                            }
                            className="w-8 h-8 rounded-full font-mono-code text-[12px] font-semibold flex items-center justify-center border cursor-pointer transition-colors relative"
                            style={{
                              backgroundColor: isCurrent
                                ? 'var(--accent)'
                                : isAnswered
                                ? 'var(--ok-bg)'
                                : 'transparent',
                              color: isCurrent
                                ? 'var(--accent-ink)'
                                : isAnswered
                                ? 'var(--ok-ink)'
                                : 'var(--ink-secondary)',
                              borderColor: isCurrent
                                ? 'var(--accent)'
                                : isFlag
                                ? '#F59E0B'
                                : isAnswered
                                ? 'transparent'
                                : 'var(--border)',
                            }}
                          >
                            {idx + 1}
                            {isFlag && (
                              <span className="w-2 h-2 rounded-full bg-amber-500 absolute -top-0.5 -right-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  </aside>
                  </div>
                </motion.div>
              );
            })()
  );
}
