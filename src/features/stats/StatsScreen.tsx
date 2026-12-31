import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useWorkspace } from '../../context/workspace';

export function StatsScreen() {
  const [historyPage, setHistoryPage] = useState(1);
  const historyPerPage = 10;
  const { setStatsRange, statsRange, fsrsRetention, completionPct, completedTasks, tasks, activeTasks, errors, difficultyBreakdown, subjects, subjectPerformanceStats, reviewMetrics, reviewTrendPoints, filteredHistory, setErrorSubjectFilter, setScreen } = useWorkspace();
  const historyPageCount = Math.max(1, Math.ceil(filteredHistory.length / historyPerPage));
  const currentHistoryPage = Math.min(historyPage, historyPageCount);
  const visibleHistory = filteredHistory.slice(
    (currentHistoryPage - 1) * historyPerPage,
    currentHistoryPage * historyPerPage,
  );
  useEffect(() => { setHistoryPage(1); }, [statsRange]);
  useEffect(() => { setHistoryPage((page) => Math.min(page, historyPageCount)); }, [historyPageCount]);

  return (
    <motion.div
                key="stats"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-[28px] font-bold tracking-tight">Estatísticas</h1>
                    <p className="text-[13px]" style={{ color: 'var(--ink-muted)' }}>
                      Indicadores calculados a partir das respostas e revisões realmente registradas.
                    </p>
                  </div>
                  <div
                    className="p-1 rounded-full border flex items-center text-[12px]"
                    style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
                  >
                    {[
                      { id: '7d', label: '7 dias' },
                      { id: '30d', label: '30 dias' },
                      { id: 'all', label: 'Todo período' },
                    ].map((r) => (
                      <button
                        key={r.id}
                        onClick={() => setStatsRange(r.id as '7d' | '30d' | 'all')}
                        className="px-3.5 py-1.5 rounded-full font-medium cursor-pointer transition-colors"
                        style={{
                          backgroundColor: statsRange === r.id ? 'var(--accent)' : 'transparent',
                          color: statsRange === r.id ? 'var(--accent-ink)' : 'var(--ink-secondary)',
                        }}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {[
                    {
                      label: 'Precisão nas respostas',
                      val: reviewMetrics.accuracy === null ? '—' : `${reviewMetrics.accuracy}%`,
                      sub: `${reviewMetrics.correct} acertos em ${reviewMetrics.total} respostas`,
                      badge: 'Histórico real',
                    },
                    {
                      label: 'Respostas registradas',
                      val: `${reviewMetrics.total}`,
                      sub: `${reviewMetrics.incorrect} respostas incorretas no período`,
                      badge: 'Revisões',
                    },
                    {
                      label: 'Tarefas concluídas',
                      val: `${completionPct}%`,
                      sub: `${completedTasks.length} de ${tasks.length} no plano`,
                      badge: `${activeTasks.length} abertas`,
                    },
                    {
                      label: 'Erros mapeados',
                      val: `${errors.length}`,
                      sub: `${errors.filter((e) => e.dueToday && !e.reviewed).length} para revisar hoje`,
                      badge: `${errors.filter((e) => e.reviewed).length} revisados`,
                    },
                  ].map((k) => (
                    <div
                      key={k.label}
                      className="rounded-2xl border p-5 flex flex-col justify-between gap-2"
                      style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>{k.label}</span>
                        <span
                          className="px-2 py-0.5 rounded-full text-[10.5px] font-mono-code font-semibold"
                          style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
                        >
                          {k.badge}
                        </span>
                      </div>
                      <div className="text-[28px] font-bold tabular-nums leading-none mt-1">{k.val}</div>
                      <div className="text-[12px]" style={{ color: 'var(--ink-secondary)' }}>{k.sub}</div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                  <div
                    className="xl:col-span-8 rounded-2xl border p-5"
                    style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="text-[15px] font-bold">Evolução da precisão nas respostas</h2>
                        <p className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>
                          Percentual de acertos por dia, com base no histórico
                        </p>
                      </div>
                      
                    </div>

                    {reviewTrendPoints.length > 0 ? (
                      <svg viewBox="0 0 500 130" className="w-full h-40">
                        <defs>
                          <linearGradient id="statsArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="currentColor" stopOpacity="0.14" />
                            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        {[35, 65, 95].map((gy) => (
                          <line key={gy} x1="20" x2="480" y1={gy} y2={gy} stroke="var(--border)" strokeDasharray="3 3" />
                        ))}
                        <path
                          d={`M ${reviewTrendPoints[0].x} 115 ${reviewTrendPoints
                            .map((p) => `L ${p.x} ${p.y}`)
                            .join(' ')} L ${reviewTrendPoints[reviewTrendPoints.length - 1].x} 115 Z`}
                          fill="url(#statsArea)"
                        />
                        <path
                          d={reviewTrendPoints
                            .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
                            .join(' ')}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {reviewTrendPoints.map((p, i) => (
                          <g key={p.date + p.title + i}>
                            <circle cx={p.x} cy={p.y} r="4" fill="var(--bg-card)" stroke="currentColor" strokeWidth="2.2" />
                            <text
                              x={p.x}
                              y={p.y - 10}
                              textAnchor="middle"
                              fontSize="10"
                              fill="currentColor"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              {p.pct.toFixed(0)}%
                            </text>
                            <text
                              x={p.x}
                              y="126"
                              textAnchor="middle"
                              fontSize="10"
                              fill="var(--ink-muted)"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              {p.date}
                            </text>
                          </g>
                        ))}
                      </svg>
                    ) : (
                      <div className="text-[13px]" style={{ color: 'var(--ink-muted)' }}>
                        Conclua revisões para começar a visualizar sua evolução.
                      </div>
                    )}
                  </div>

                  <div
                    className="xl:col-span-4 rounded-2xl border p-5 space-y-4"
                    style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                  >
                    <div>
                      <h2 className="text-[15px] font-bold">Retenção por dificuldade</h2>
                      <p className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>
                        Média de recuperabilidade no banco FSRS
                      </p>
                    </div>

                    <div className="space-y-4 pt-1">
                      {difficultyBreakdown.map((d) => (
                        <div key={d.level} className="space-y-1.5">
                          <div className="flex items-center justify-between text-[12.5px]">
                            <span className="font-semibold">{d.level}</span>
                            <span className="font-mono-code text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
                              {d.count} q · {d.avgRet}%
                            </span>
                          </div>
                          <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${d.avgRet}%`,
                                backgroundColor:
                                  d.level === 'Fácil' ? '#86EFAC' : d.level === 'Média' ? '#93C5FD' : '#FCA5A5',
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div
                      className="pt-3 border-t flex items-center justify-between text-[12px]"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <span style={{ color: 'var(--ink-muted)' }}>Retenção alvo FSRS</span>
                      <span className="font-mono-code font-bold">{fsrsRetention}%</span>
                    </div>
                  </div>
                </div>

                <div
                  className="rounded-2xl border overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                >
                  <div className="px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2" style={{ borderColor: 'var(--border)' }}>
                    <h2 className="text-[15px] font-bold">Desempenho detalhado por matéria</h2>
                    <span className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>
                      {subjects.filter((subject) => !subject.archivedAt).length} matérias ativas
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-[12.5px]">
                      <thead
                        className="border-b"
                        style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
                      >
                        <tr className="text-left text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                          <th className="px-5 py-3 font-semibold whitespace-nowrap">Matéria</th>
                          <th className="px-3 py-3 font-semibold whitespace-nowrap">Assuntos</th>
                          <th className="px-3 py-3 font-semibold whitespace-nowrap">Peso</th>
                          <th className="px-3 py-3 font-semibold whitespace-nowrap">Acertos (respostas)</th>
                          <th className="px-3 py-3 font-semibold whitespace-nowrap">Aproveitamento</th>
                          <th className="px-3 py-3 font-semibold whitespace-nowrap">Erros</th>
                          <th className="px-5 py-3 font-semibold text-right whitespace-nowrap">Ação</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y" style={{ borderColor: 'var(--border)', ['--tw-divide-color' as string]: 'var(--border)' }}>
                        {subjectPerformanceStats.map((row) => (
                          <tr key={row.id} style={{ borderColor: 'var(--border)' }}>
                            <td className="px-5 py-3 font-semibold">
                              <span className="inline-flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: row.color }} />
                                {row.name}
                              </span>
                            </td>
                            <td className="px-3 py-3 font-mono-code" style={{ color: 'var(--ink-secondary)' }}>
                              {row.topics.length}
                            </td>
                            <td className="px-3 py-3 font-mono-code" style={{ color: 'var(--ink-secondary)' }}>
                              {row.weight}%
                            </td>
                            <td className="px-3 py-3 font-mono-code">
                              {row.total > 0 ? `${row.correct}/${row.total}` : '—'}
                            </td>
                            <td className="px-3 py-3">
                              {row.pct !== null ? (
                                <div className="flex items-center gap-2">
                                  <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                                    <div
                                      className="h-full rounded-full"
                                      style={{ width: `${row.pct}%`, backgroundColor: row.color }}
                                    />
                                  </div>
                                  <span className="font-mono-code text-[11.5px] font-semibold tabular-nums">
                                    {row.pct}%
                                  </span>
                                </div>
                              ) : (
                                <span style={{ color: 'var(--ink-muted)' }}>Sem dados</span>
                              )}
                            </td>
                            <td className="px-3 py-3">
                              <span
                                className="px-2 py-0.5 rounded-full text-[11px] font-mono-code font-semibold"
                                style={{
                                  backgroundColor: row.dueCount > 0 ? 'var(--danger-bg)' : 'var(--bg-subtle)',
                                  color: row.dueCount > 0 ? 'var(--danger-ink)' : 'var(--ink-secondary)',
                                }}
                              >
                                {row.errCount}{row.dueCount > 0 ? ` (${row.dueCount} hoje)` : ''}
                              </span>
                            </td>
                            <td className="px-5 py-3 text-right">
                              <button
                                onClick={() => {
                                  setErrorSubjectFilter(row.name);
                                  setScreen('errors');
                                }}
                                className="text-[12px] font-semibold hover:underline cursor-pointer"
                              >
                                Ver erros →
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
      <section className="rounded-2xl border overflow-hidden" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <div className="px-5 py-3.5 border-b flex items-center justify-between gap-2" style={{ borderColor: 'var(--border)' }}>
          <div><h2 className="text-[15px] font-bold">Histórico de respostas</h2><p className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>Respostas de revisões e simulados no período selecionado.</p></div>
          <span className="text-[11px] font-mono-code" style={{ color: 'var(--ink-muted)' }}>{filteredHistory.length} registros</span>
        </div>
        {filteredHistory.length ? (
          <div className="overflow-x-auto"><table className="w-full text-[12px]">
            <thead><tr className="text-left" style={{ color: 'var(--ink-muted)' }}>
              <th className="px-5 py-2.5 font-medium">Data</th><th className="px-3 py-2.5 font-medium">Matéria / assunto</th><th className="px-3 py-2.5 font-medium">Origem</th><th className="px-3 py-2.5 font-medium">Avaliação</th><th className="px-5 py-2.5 font-medium">Resultado</th>
            </tr></thead>
            <tbody>{visibleHistory.map((item) => (
              <tr key={item.id} className="border-t" style={{ borderColor: 'var(--border)' }}>
                <td className="px-5 py-3 whitespace-nowrap font-mono-code">{new Date(item.reviewedAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</td>
                <td className="px-3 py-3"><div className="font-semibold">{item.subject}</div><div style={{ color: 'var(--ink-muted)' }}>{item.topic}</div></td>
                <td className="px-3 py-3">{item.source === 'mock' ? 'Simulado' : 'Revisão FSRS'}</td>
                <td className="px-3 py-3">{({ Again: 'Errei', Hard: 'Difícil', Good: 'Bom', Easy: 'Fácil' } as const)[item.grade]}</td>
                <td className="px-5 py-3"><span className="font-semibold" style={{ color: item.correct ? 'var(--ok-ink)' : 'var(--danger-ink)' }}>{item.correct ? 'Acertou' : 'Errou / em branco'}</span></td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <p className="px-5 py-8 text-center text-[12px]" style={{ color: 'var(--ink-muted)' }}>Nenhuma resposta registrada neste período. Os indicadores serão preenchidos conforme você estudar.</p>}
        {filteredHistory.length > historyPerPage && (
          <div className="border-t px-5 py-3 flex items-center justify-between gap-3" style={{ borderColor: 'var(--border)' }}>
            <span className="text-[11.5px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
              Página {currentHistoryPage} de {historyPageCount} · Exibindo {visibleHistory.length} de {filteredHistory.length} registros
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={currentHistoryPage === 1}
                onClick={() => setHistoryPage((page) => Math.max(1, page - 1))}
                className="inline-flex items-center gap-1 text-[11.5px] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ color: 'var(--ink-secondary)' }}
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Anterior
              </button>
              <button
                type="button"
                disabled={currentHistoryPage === historyPageCount}
                onClick={() => setHistoryPage((page) => Math.min(historyPageCount, page + 1))}
                className="inline-flex items-center gap-1 text-[11.5px] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Próxima <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>
              </motion.div>
  );
}
