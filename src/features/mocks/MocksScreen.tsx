import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Play, ClipboardCheck, ChevronLeft, ChevronRight, Edit3 } from 'lucide-react';
import { formatMinutes } from '../../utils/format';
import { useWorkspace } from '../../context/workspace';

export function MocksScreen() {
  const [historyPage, setHistoryPage] = useState(1);
  const [isRenameOpen, setIsRenameOpen] = useState(false);
  const [editedTitle, setEditedTitle] = useState('');
  const historyPageSize = 5;
  const { setScreen, setIsNewMockOpen, setIsBuildMockOpen, setMockPhaseFilter, mockPhaseFilter, avgMockPct, doneMocks, totalMockMinutes, selectedMock, mocks, setSelectedMockId, questions, renameMock } = useWorkspace();
  const historyTotalPages = Math.max(1, Math.ceil(mocks.length / historyPageSize));
  const safeHistoryPage = Math.min(historyPage, historyTotalPages);
  const paginatedMocks = mocks.slice((safeHistoryPage - 1) * historyPageSize, safeHistoryPage * historyPageSize);
  if (!selectedMock) {
    return (
      <motion.div className="max-w-6xl mx-auto rounded-2xl border p-10 text-center space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <h1 className="text-[22px] font-bold">Nenhum simulado registrado</h1>
        <p className="text-[13px]" style={{ color: 'var(--ink-muted)' }}>{questions.length === 0 ? 'Cadastre questões no banco para montar seu primeiro simulado.' : 'Seu banco já tem questões. Você pode montar o primeiro simulado.'}</p>
        {questions.length === 0 ? (
          <button onClick={() => setScreen('bank')} className="px-4 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Ir para o banco de questões</button>
        ) : (
          <button onClick={() => setIsBuildMockOpen(true)} className="px-4 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Iniciar primeiro simulado</button>
        )}
      </motion.div>
    );
  }
  return (
    <>
    <motion.div
                key="mocks"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <h1 className="text-[28px] font-bold tracking-tight">Simulados</h1>
                    <div
                      className="p-1 rounded-full border hidden sm:flex items-center text-[12px]"
                      style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
                    >
                      <span className="px-3 py-1 rounded-full font-semibold" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>
                        Simulados
                      </span>
                      <span className="px-3 py-1" style={{ color: 'var(--ink-secondary)' }}>Provas antigas</span>
                      <button onClick={() => setScreen('bank')} className="px-3 py-1 cursor-pointer" style={{ color: 'var(--ink-secondary)' }}>
                        Questões
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsNewMockOpen(true)}
                      className="px-3.5 py-2 rounded-full border text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Registrar
                    </button>
                    <button
                      onClick={() => setIsBuildMockOpen(true)}
                      className="px-4 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Iniciar simulado
                    </button>
                  </div>
                </div>

                {/* Banner Simulado para corrigir */}
                <div
                  className="px-4 py-3 rounded-2xl border flex items-center justify-between"
                  style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-3">
                    <ClipboardCheck className="w-4 h-4" />
                    <div>
                      <div className="text-[13px] font-semibold">Simulado para corrigir</div>
                      <div className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
                        Simulado semanal · ENEM · 17/12
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsNewMockOpen(true)}
                    className="text-[12px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    Corrigir <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Filtros */}
                <div className="flex flex-wrap items-center gap-2 text-[12px]">
                  <span className="px-3 py-1 rounded-full border" style={{ borderColor: 'var(--border)' }}>6 meses</span>
                  {(['1ª fase', '2ª fase'] as const).map((ph) => (
                    <button
                      key={ph}
                      onClick={() => setMockPhaseFilter(ph)}
                      className="px-3 py-1 rounded-full border cursor-pointer font-medium"
                      style={{
                        borderColor: mockPhaseFilter === ph ? 'var(--ink)' : 'var(--border)',
                        backgroundColor: mockPhaseFilter === ph ? 'var(--bg-subtle)' : 'transparent',
                      }}
                    >
                      {ph}
                    </button>
                  ))}
                  <span className="px-3 py-1 rounded-full border" style={{ borderColor: 'var(--border)' }}>Todas as bancas</span>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                  <div className="xl:col-span-8 space-y-4">
                    <div
                      className="grid grid-cols-2 sm:grid-cols-4 divide-x rounded-2xl border p-4"
                      style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                    >
                      <div className="pr-3">
                        <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Média</div>
                        <div className="text-[18px] font-bold tabular-nums mt-0.5">{avgMockPct}%</div>
                        <div className="text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>{doneMocks.length} simulados</div>
                      </div>
                      <div className="px-3" style={{ borderColor: 'var(--border)' }}>
                        <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Total questões</div>
                        <div className="text-[18px] font-bold tabular-nums mt-0.5">{doneMocks.reduce((a, b) => a + b.total, 0)}</div>
                      </div>
                      <div className="px-3" style={{ borderColor: 'var(--border)' }}>
                        <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Tempo médio</div>
                        <div className="text-[18px] font-bold tabular-nums mt-0.5">
                          {formatMinutes(Math.round(totalMockMinutes / Math.max(1, doneMocks.length)))}
                        </div>
                        <div className="text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>por simulado</div>
                      </div>
                      <div className="pl-3" style={{ borderColor: 'var(--border)' }}>
                        <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Melhor resultado</div>
                        <div className="text-[18px] font-bold tabular-nums mt-0.5">
                          {Math.max(...doneMocks.map((m) => m.pct), 0).toFixed(1).replace('.', ',')}%
                        </div>
                        <div className="text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>Histórico</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-2xl border p-5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                        <div className="flex items-center justify-between text-[12px] mb-1">
                          <span className="font-semibold">Acertos</span>
                          <span style={{ color: 'var(--ink-muted)' }}>% | Qtd</span>
                        </div>
                        <div className="text-[26px] font-bold tabular-nums mb-3">
                          {selectedMock.pct.toFixed(1).replace('.', ',')}%
                        </div>
                        <svg viewBox="0 0 280 90" className="w-full h-24">
                          <defs>
                            <linearGradient id="mockGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="currentColor" stopOpacity="0.16" />
                              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <path d="M10 62 L75 56 L140 48 L205 38 L270 32 L270 84 L10 84 Z" fill="url(#mockGrad)" />
                          <path d="M10 62 L75 56 L140 48 L205 38 L270 32" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                          {[10, 75, 140, 205, 270].map((x, i) => (
                            <circle key={x} cx={x} cy={[62, 56, 48, 38, 32][i]} r="3.5" fill="currentColor" />
                          ))}
                        </svg>
                        <div className="flex justify-between text-[10.5px] mt-1 font-mono-code" style={{ color: 'var(--ink-muted)' }}>
                          <span>26/06</span><span>31/07</span><span>02/10</span><span>03/12</span><span>11/12</span>
                        </div>
                      </div>

                      <div className="rounded-2xl border p-5 flex flex-col justify-between" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                        <div>
                          <div className="text-[12px] font-semibold mb-1">Tempo de prova</div>
                          <div className="text-[26px] font-bold tabular-nums mb-4">{formatMinutes(selectedMock.durationMin)}</div>
                        </div>
                        <div className="flex items-end justify-between gap-3 h-24 px-2">
                          {[
                            { d: '26/06', h: 78 },
                            { d: '31/07', h: 48 },
                            { d: '02/10', h: 86 },
                            { d: '03/12', h: 82 },
                            { d: '11/12', h: 80, active: true },
                          ].map((b) => (
                            <div key={b.d} className="flex flex-col items-center gap-2 flex-1">
                              <div
                                className="w-3 rounded-full transition-all"
                                style={{
                                  height: `${b.h}px`,
                                  backgroundColor: b.active ? 'var(--accent)' : 'var(--border-strong)',
                                }}
                              />
                              <span className="text-[10.5px] font-mono-code" style={{ color: 'var(--ink-muted)' }}>
                                {b.d}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                      <div className="px-5 py-3.5 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
                        <span className="text-[14px] font-bold">Histórico</span>
                        <span className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>{mocks.length} simulados</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-[12.5px]">
                          <thead>
                            <tr className="text-left text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                              <th className="px-5 py-2.5 font-medium">Data</th>
                              <th className="px-3 py-2.5 font-medium">Prova</th>
                              <th className="px-3 py-2.5 font-medium">Banca</th>
                              <th className="px-3 py-2.5 font-medium">Acertos</th>
                              <th className="px-3 py-2.5 font-medium">%</th>
                              <th className="px-3 py-2.5 font-medium">Δ</th>
                              <th className="px-5 py-2.5 font-medium text-right">Tempo</th>
                            </tr>
                          </thead>
                          <tbody>
                            {paginatedMocks.map((m, index) => {
                              const isSel = selectedMock.id === m.id;
                              return (
                                <tr
                                  key={m.id}
                                  onClick={() => m.status === 'done' && setSelectedMockId(m.id)}
                                  className="cursor-pointer transition-colors"
                                  style={{ backgroundColor: isSel ? 'var(--bg-hover)' : 'transparent' }}
                                >
                                  <td className="px-5 py-3 font-mono-code text-[12px]" style={{ color: 'var(--ink-muted)', borderBottom: index < paginatedMocks.length - 1 ? '1px solid var(--border)' : 'none' }}>{m.date}</td>
                                  <td style={{ borderBottom: index < paginatedMocks.length - 1 ? '1px solid var(--border)' : 'none' }} className="px-3 py-3 font-semibold">{m.title}</td>
                                  <td className="px-3 py-3" style={{ color: 'var(--ink-secondary)', borderBottom: index < paginatedMocks.length - 1 ? '1px solid var(--border)' : 'none' }}>{m.banca}</td>
                                  <td style={{ borderBottom: index < paginatedMocks.length - 1 ? '1px solid var(--border)' : 'none' }} className="px-3 py-3 font-mono-code">
                                    {m.status === 'pending' ? 'Corrigir' : `${m.correct}/${m.total}`}
                                  </td>
                                  <td style={{ borderBottom: index < paginatedMocks.length - 1 ? '1px solid var(--border)' : 'none' }} className="px-3 py-3 font-mono-code font-semibold">
                                    {m.status === 'pending' ? '—' : `${m.pct.toFixed(1).replace('.', ',')}%`}
                                  </td>
                                  <td className="px-3 py-3 font-mono-code text-[12px]" style={{ color: (m.delta || 0) >= 0 ? 'var(--ok-ink)' : 'var(--danger-ink)', borderBottom: index < paginatedMocks.length - 1 ? '1px solid var(--border)' : 'none' }}>
                                    {m.delta !== undefined ? `${m.delta >= 0 ? '+' : ''}${m.delta.toFixed(1).replace('.', ',')}` : '—'}
                                  </td>
                                  <td className="px-5 py-3 text-right font-mono-code" style={{ color: 'var(--ink-secondary)', borderBottom: index < paginatedMocks.length - 1 ? '1px solid var(--border)' : 'none' }}>
                                    {formatMinutes(m.durationMin)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                      {mocks.length > historyPageSize && (
                        <div className="border-t px-4 py-2.5 flex items-center justify-between gap-2" style={{ borderColor: 'var(--border)' }}>
                          <span className="text-[11px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                            Página {safeHistoryPage} de {historyTotalPages}
                          </span>
                          <div className="flex items-center gap-3">
                            {safeHistoryPage > 1 && (
                              <button
                                onClick={() => setHistoryPage((page) => Math.max(1, page - 1))}
                                className="inline-flex items-center gap-1 text-[11.5px] font-semibold cursor-pointer transition-colors hover:underline"
                                style={{ color: 'var(--ink-secondary)' }}
                              >
                                <ChevronLeft className="w-3.5 h-3.5" /> Anterior
                              </button>
                            )}
                            {safeHistoryPage < historyTotalPages && (
                              <button
                                onClick={() => setHistoryPage((page) => Math.min(historyTotalPages, page + 1))}
                                className="inline-flex items-center gap-1 text-[11.5px] font-semibold cursor-pointer transition-colors hover:underline"
                                style={{ color: 'var(--ink-secondary)' }}
                              >
                                Próxima <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Painel Lateral Direito: Resultado do Simulado */}
                  <div
                    className="xl:col-span-4 rounded-2xl border p-5 space-y-5"
                    style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Resultado do simulado</div>
                        <h3 className="text-[18px] font-bold mt-0.5">{selectedMock.title}</h3>
                        <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                          {selectedMock.banca} · {selectedMock.phase} · {selectedMock.date}/2026
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setEditedTitle(selectedMock.title); setIsRenameOpen(true); }}
                        aria-label="Editar nome do simulado"
                        title="Editar nome"
                        className="p-1.5 rounded-lg cursor-pointer transition-colors hover:bg-black/5"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-[28px] font-bold tabular-nums">{selectedMock.correct}/{selectedMock.total}</span>
                        <span className="text-[14px] font-semibold ml-2 tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
                          {selectedMock.pct.toFixed(1).replace('.', ',')}%
                        </span>
                      </div>
                      {selectedMock.delta !== undefined && (
                        <span className="text-[12px] font-mono-code font-semibold" style={{ color: selectedMock.delta >= 0 ? 'var(--ok-ink)' : 'var(--danger-ink)' }}>
                          {selectedMock.delta >= 0 ? '+' : ''}{selectedMock.delta.toFixed(1).replace('.', ',')} p.p.
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="p-2.5 rounded-xl border text-[11px]" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
                        <div style={{ color: 'var(--ink-muted)' }}>Tempo</div>
                        <div className="font-bold text-[13px] mt-0.5 tabular-nums">{formatMinutes(selectedMock.durationMin)}</div>
                      </div>
                      <div className="p-2.5 rounded-xl border text-[11px]" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
                        <div style={{ color: 'var(--ink-muted)' }}>Melhor</div>
                        <div className="font-bold text-[12px] mt-0.5 truncate">
                          {selectedMock.bySubject.length > 0
                            ? [...selectedMock.bySubject].sort((a, b) => (b.correct / b.total) - (a.correct / a.total))[0].subject
                            : '—'}
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl border text-[11px]" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
                        <div style={{ color: 'var(--ink-muted)' }}>Pior</div>
                        <div className="font-bold text-[12px] mt-0.5 truncate">
                          {selectedMock.bySubject.length > 0
                            ? [...selectedMock.bySubject].sort((a, b) => (a.correct / a.total) - (b.correct / b.total))[0].subject
                            : '—'}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="text-[13px] font-bold">Desempenho por matéria</div>
                      {(selectedMock.bySubject.length > 0 ? selectedMock.bySubject : []).map((row) => {
                        const pct = Math.round((row.correct / Math.max(1, row.total)) * 100);
                        return (
                          <div key={row.subject} className="grid grid-cols-12 items-center gap-2 text-[12px]">
                            <span className="col-span-4 truncate font-medium">{row.subject}</span>
                            <div className="col-span-5 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                              <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }} />
                            </div>
                            <span className="col-span-3 text-right font-mono-code text-[11px] tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
                              {row.correct}/{row.total} · {pct}%
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <button
                        onClick={() => setIsNewMockOpen(true)}
                        className="py-2 rounded-full border text-[12px] font-semibold cursor-pointer"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        Editar resultado
                      </button>
                      <button
                        onClick={() => setScreen('errors')}
                        className="py-2 rounded-full border text-[12px] font-semibold cursor-pointer"
                        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-subtle)' }}
                      >
                        Ver erros
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
      {isRenameOpen && (
        <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4" onClick={() => setIsRenameOpen(false)}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              renameMock(selectedMock.id, editedTitle);
              if (editedTitle.trim()) setIsRenameOpen(false);
            }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border p-5 space-y-4"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
          >
            <div>
              <h3 className="text-[16px] font-bold">Editar nome do simulado</h3>
              <p className="text-[12px] mt-1" style={{ color: 'var(--ink-muted)' }}>O novo nome também será atualizado no histórico e no resultado salvo.</p>
            </div>
            <input
              autoFocus
              value={editedTitle}
              onChange={(event) => setEditedTitle(event.target.value)}
              maxLength={100}
              placeholder="Nome do simulado"
              className="w-full px-3 py-2 rounded-xl border bg-transparent text-[13px] outline-none"
              style={{ borderColor: 'var(--border)' }}
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setIsRenameOpen(false)} className="px-4 py-2 rounded-full border text-[12px] cursor-pointer" style={{ borderColor: 'var(--border)' }}>Cancelar</button>
              <button type="submit" disabled={!editedTitle.trim()} className="px-4 py-2 rounded-full text-[12px] font-semibold cursor-pointer disabled:opacity-50" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Salvar</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
