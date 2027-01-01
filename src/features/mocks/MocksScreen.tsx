import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Play, ChevronLeft, ChevronRight, Edit3, Trash2 } from 'lucide-react';
import { formatMinutes } from '../../utils/format';
import { useWorkspace } from '../../context/workspace';

export function MocksScreen() {
  const [historyPage, setHistoryPage] = useState(1);
  const [isRenameOpen, setIsRenameOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [editedTitle, setEditedTitle] = useState('');
  const [periodFilter, setPeriodFilter] = useState('6m');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [bankFilter, setBankFilter] = useState('all');
  const historyPageSize = 5;
  const { setScreen, setIsNewMockOpen, setIsBuildMockOpen, selectedMock, mocks, setSelectedMockId, questions, renameMock, deleteMock } = useWorkspace();
  const categoryOf = (mock: typeof mocks[number]) => mock.category || (mock.banca === 'Personalizado' ? 'Personalizado' : ['ENEM', 'ENARE'].includes(mock.banca) ? mock.banca : 'Outro');
  const now = new Date();
  const dateOf = (mock: typeof mocks[number]) => {
    if (mock.createdAt) return new Date(mock.createdAt);
    const [day, month] = mock.date.split('/').map(Number);
    return new Date(now.getFullYear(), month - 1, day, 23, 59, 59, 999);
  };
  const periodMonths = periodFilter === '30d' ? 1 : periodFilter === '3m' ? 3 : periodFilter === '6m' ? 6 : periodFilter === '12m' ? 12 : null;
  const periodStart = periodFilter === '30d' ? new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) : periodMonths ? new Date(now.getFullYear(), now.getMonth() - periodMonths, now.getDate()) : null;
  const filteredMocks = mocks.filter((mock) => {
    const dateMatches = !periodStart || dateOf(mock) >= periodStart;
    const categoryMatches = categoryFilter === 'all' || categoryOf(mock) === categoryFilter;
    const bankMatches = bankFilter === 'all' || mock.banca === bankFilter;
    return dateMatches && categoryMatches && bankMatches;
  });
  const filteredDoneMocks = filteredMocks.filter((mock) => mock.status === 'done');
  const filteredAverage = filteredDoneMocks.length ? filteredDoneMocks.reduce((sum, mock) => sum + mock.pct, 0) / filteredDoneMocks.length : 0;
  const filteredMinutes = filteredDoneMocks.reduce((sum, mock) => sum + mock.durationMin, 0);
  const filteredBest = Math.max(...filteredDoneMocks.map((mock) => mock.pct), 0);
  const deltaOf = (mock: typeof mocks[number]) => {
    const index = filteredDoneMocks.findIndex((item) => item.id === mock.id);
    return index >= 0 && index < filteredDoneMocks.length - 1
      ? Number((mock.pct - filteredDoneMocks[index + 1].pct).toFixed(1))
      : undefined;
  };
  const chartMocks = [...filteredDoneMocks].slice(0, 5).reverse();
  const chartPoints = chartMocks.map((mock, index) => ({
    ...mock,
    x: chartMocks.length === 1 ? 140 : 10 + (index * 260) / (chartMocks.length - 1),
    y: 76 - (mock.pct / 100) * 62,
    height: Math.max(8, (mock.durationMin / Math.max(1, ...chartMocks.map((item) => item.durationMin))) * 72),
  }));
  const chartLine = chartPoints.map((point) => `${point.x},${point.y}`).join(' ');
  const categories = [...new Set(mocks.map(categoryOf))];
  const banks = [...new Set(mocks.map((mock) => mock.banca).filter(Boolean))];
  const historyTotalPages = Math.max(1, Math.ceil(filteredMocks.length / historyPageSize));
  const safeHistoryPage = Math.min(historyPage, historyTotalPages);
  const paginatedMocks = filteredMocks.slice((safeHistoryPage - 1) * historyPageSize, safeHistoryPage * historyPageSize);
  const displayMock = filteredMocks.find((mock) => mock.id === selectedMock?.id) || filteredMocks.find((mock) => mock.status === 'done') || filteredMocks[0] || null;
  if (!selectedMock) {
    return (
      <motion.div className="max-w-7xl mx-auto rounded-2xl border p-10 text-center space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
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

                <div className="flex flex-wrap items-center gap-2 text-[12px]">
                  <label className="flex items-center gap-2">
                    <span style={{ color: 'var(--ink-muted)' }}>Período</span>
                    <select value={periodFilter} onChange={(event) => { setPeriodFilter(event.target.value); setHistoryPage(1); }} className="px-3 py-2 rounded-xl border bg-transparent outline-none" style={{ borderColor: 'var(--border)', color: 'var(--ink)' }}>
                      <option value="30d">Últimos 30 dias</option>
                      <option value="3m">Últimos 3 meses</option>
                      <option value="6m">Últimos 6 meses</option>
                      <option value="12m">Últimos 12 meses</option>
                      <option value="all">Todo o período</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-2">
                    <span style={{ color: 'var(--ink-muted)' }}>Tipo</span>
                    <select value={categoryFilter} onChange={(event) => { setCategoryFilter(event.target.value); setHistoryPage(1); }} className="px-3 py-2 rounded-xl border bg-transparent outline-none" style={{ borderColor: 'var(--border)', color: 'var(--ink)' }}>
                      <option value="all">Todos os tipos</option>
                      {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                    </select>
                  </label>
                  <label className="flex items-center gap-2">
                    <span style={{ color: 'var(--ink-muted)' }}>Banca</span>
                    <select value={bankFilter} onChange={(event) => { setBankFilter(event.target.value); setHistoryPage(1); }} className="px-3 py-2 rounded-xl border bg-transparent outline-none" style={{ borderColor: 'var(--border)', color: 'var(--ink)' }}>
                      <option value="all">Todas as bancas</option>
                      {banks.map((bank) => <option key={bank} value={bank}>{bank}</option>)}
                    </select>
                  </label>
                  {(periodFilter !== '6m' || categoryFilter !== 'all' || bankFilter !== 'all') && (
                    <button type="button" onClick={() => { setPeriodFilter('6m'); setCategoryFilter('all'); setBankFilter('all'); setHistoryPage(1); }} className="px-2 py-1 font-semibold hover:underline" style={{ color: 'var(--ink-secondary)' }}>Limpar filtros</button>
                  )}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                  <div className="xl:col-span-8 flex flex-col gap-4 h-full">
                    <div
                      className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-[var(--border)] rounded-2xl border p-5 min-h-[144px] items-center shrink-0"
                      style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                    >
                      <div className="pr-3">
                        <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Média</div>
                        <div className="text-[26px] font-bold tabular-nums mt-0.5">{filteredAverage.toFixed(1).replace('.', ',')}%</div>
                        <div className="text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>{filteredDoneMocks.length} simulados</div>
                      </div>
                      <div className="px-3" style={{ borderColor: 'var(--border)' }}>
                        <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Total questões</div>
                        <div className="text-[26px] font-bold tabular-nums mt-0.5">{filteredDoneMocks.reduce((sum, mock) => sum + mock.total, 0)}</div>
                      </div>
                      <div className="px-3" style={{ borderColor: 'var(--border)' }}>
                        <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Tempo médio</div>
                        <div className="text-[26px] font-bold tabular-nums mt-0.5">
                          {formatMinutes(Math.round(filteredMinutes / Math.max(1, filteredDoneMocks.length)))}
                        </div>
                        <div className="text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>por simulado</div>
                      </div>
                      <div className="pl-3" style={{ borderColor: 'var(--border)' }}>
                        <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Melhor resultado</div>
                        <div className="text-[26px] font-bold tabular-nums mt-0.5">
                          {filteredBest.toFixed(1).replace('.', ',')}%
                        </div>
                        <div className="text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>Histórico</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 items-stretch">
                      <div className="rounded-2xl border p-5 h-full min-h-[220px]" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                        <div className="flex items-center justify-between text-[12px] mb-1">
                          <span className="font-semibold">Evolução do desempenho</span>
                          <span style={{ color: 'var(--ink-muted)' }}>Últimos {chartPoints.length} simulados</span>
                        </div>
                        {chartPoints.length ? (
                          <>
                            <div className="text-[26px] font-bold tabular-nums mb-2">{chartPoints[chartPoints.length - 1].pct.toFixed(1).replace('.', ',')}%</div>
                            <svg viewBox="0 0 280 90" className="w-full h-24" role="img" aria-label="Evolução percentual dos simulados">
                              <polyline points={chartLine} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                              {chartPoints.map((point) => <circle key={point.id} cx={point.x} cy={point.y} r="3.5" fill="var(--accent)" />)}
                            </svg>
                            <div className="flex justify-between gap-2 text-[10.5px] mt-1 font-mono-code" style={{ color: 'var(--ink-muted)' }}>
                              {chartPoints.map((point) => <span key={point.id}>{point.date}</span>)}
                            </div>
                          </>
                        ) : <p className="py-8 text-center text-[12px]" style={{ color: 'var(--ink-muted)' }}>Sem resultados nesse filtro.</p>}
                      </div>

                      <div className="rounded-2xl border p-5 flex flex-col justify-between h-full min-h-[220px]" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                        <div>
                          <div className="text-[12px] font-semibold mb-1">Tempo por simulado</div>
                          <div className="text-[26px] font-bold tabular-nums mb-4">{chartPoints.length ? formatMinutes(chartPoints[chartPoints.length - 1].durationMin) : '—'}</div>
                        </div>
                        {chartPoints.length ? (
                          <div className="flex items-end justify-between gap-3 h-24 px-2">
                            {chartPoints.map((point) => (
                              <div key={point.id} className="flex flex-col items-center gap-2 flex-1 min-w-0">
                                <div className="w-3 rounded-full transition-all" style={{ height: `${point.height}px`, backgroundColor: point.id === chartPoints[chartPoints.length - 1].id ? 'var(--accent)' : 'var(--border-strong)' }} />
                                <span className="text-[10.5px] font-mono-code" style={{ color: 'var(--ink-muted)' }}>{point.date}</span>
                              </div>
                            ))}
                          </div>
                        ) : <p className="py-8 text-center text-[12px]" style={{ color: 'var(--ink-muted)' }}>Sem resultados nesse filtro.</p>}
                      </div>
                    </div>


                  </div>

                  {/* Painel Lateral Direito: Resultado do Simulado */}
                  {displayMock ? (
                  <div
                    className="xl:col-span-4 rounded-2xl border p-5 space-y-5 h-full"
                    style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Resultado do simulado</div>
                        <h3 className="text-[18px] font-bold mt-0.5">{displayMock.title}</h3>
                        <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                          {categoryOf(displayMock)} · {displayMock.banca} · {displayMock.date}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setEditedTitle(displayMock.title); setIsRenameOpen(true); }}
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
                        <span className="text-[28px] font-bold tabular-nums">{displayMock.correct}/{displayMock.total}</span>
                        <span className="text-[14px] font-semibold ml-2 tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
                          {displayMock.pct.toFixed(1).replace('.', ',')}%
                        </span>
                      </div>
                      {deltaOf(displayMock) !== undefined && (
                        <span className="text-[12px] font-mono-code font-semibold" style={{ color: (deltaOf(displayMock) || 0) >= 0 ? 'var(--ok-ink)' : 'var(--danger-ink)' }}>
                          {(deltaOf(displayMock) || 0) >= 0 ? '+' : ''}{deltaOf(displayMock)!.toFixed(1).replace('.', ',')} p.p.
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="p-2.5 rounded-xl border text-[11px]" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
                        <div style={{ color: 'var(--ink-muted)' }}>Tempo</div>
                        <div className="font-bold text-[13px] mt-0.5 tabular-nums">{formatMinutes(displayMock.durationMin)}</div>
                      </div>
                      <div className="p-2.5 rounded-xl border text-[11px]" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
                        <div style={{ color: 'var(--ink-muted)' }}>Melhor</div>
                        <div className="font-bold text-[12px] mt-0.5 truncate">
                          {displayMock.bySubject.length > 0
                            ? [...displayMock.bySubject].sort((a, b) => (b.correct / b.total) - (a.correct / a.total))[0].subject
                            : '—'}
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl border text-[11px]" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
                        <div style={{ color: 'var(--ink-muted)' }}>Pior</div>
                        <div className="font-bold text-[12px] mt-0.5 truncate">
                          {displayMock.bySubject.length > 0
                            ? [...displayMock.bySubject].sort((a, b) => (a.correct / a.total) - (b.correct / b.total))[0].subject
                            : '—'}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="text-[13px] font-bold">Desempenho por matéria</div>
                      {(displayMock.bySubject.length > 0 ? displayMock.bySubject : []).map((row) => {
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

                    <div className="flex justify-end pt-2">
                      <button
                        onClick={() => setScreen('errors')}
                        className="py-2 px-4 rounded-full border text-[12px] font-semibold cursor-pointer"
                        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-subtle)' }}
                      >
                        Abrir Caderno de Erros
                      </button>
                    </div>
                  </div>
                  ) : (
                    <div className="xl:col-span-4 rounded-2xl border p-6 flex items-center justify-center text-center" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                      <p className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>Nenhum resultado corresponde aos filtros selecionados.</p>
                    </div>
                  )}
                  <div className="xl:col-span-8 min-w-0">
                    <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                      <div className="px-5 py-3.5 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
                        <span className="text-[14px] font-bold">Histórico</span>
                        <span className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>{filteredMocks.length} simulados</span>
                      </div>
                      <div className="overflow-x-auto">
                        {filteredMocks.length === 0 ? <p className="px-5 py-8 text-center text-[12px]" style={{ color: 'var(--ink-muted)' }}>Nenhum simulado encontrado com esses filtros. Ajuste o período, tipo ou banca.</p> : <table className="w-full text-[12.5px]">
                          <thead className="border-b" style={{ borderColor: 'var(--border)' }}>
                            <tr className="text-left text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                              <th className="px-5 py-3 font-semibold whitespace-nowrap">Data</th>
                              <th className="px-3 py-3 font-semibold whitespace-nowrap">Prova</th>
                              <th className="px-3 py-3 font-semibold whitespace-nowrap">Tipo</th>
                              <th className="px-3 py-3 font-semibold whitespace-nowrap">Banca</th>
                              <th className="px-3 py-3 font-semibold whitespace-nowrap">Acertos</th>
                              <th className="px-3 py-3 font-semibold whitespace-nowrap">%</th>
                              <th className="px-3 py-3 font-semibold whitespace-nowrap">Δ</th>
                              <th className="px-5 py-2.5 font-medium text-right">Tempo</th>
                            </tr>
                          </thead>
                          <tbody>
                            {paginatedMocks.map((m, index) => {
                              const isSel = displayMock?.id === m.id;
                              return (
                                <tr
                                  key={m.id}
                                  onClick={() => m.status === 'done' && setSelectedMockId(m.id)}
                                  className="cursor-pointer transition-colors"
                                  style={{ backgroundColor: isSel ? 'var(--bg-hover)' : 'transparent' }}
                                >
                                  <td className="px-5 py-3 font-mono-code text-[12px]" style={{ color: 'var(--ink-muted)', borderBottom: index < paginatedMocks.length - 1 ? '1px solid var(--border)' : 'none' }}>{m.date}</td>
                                  <td style={{ borderBottom: index < paginatedMocks.length - 1 ? '1px solid var(--border)' : 'none' }} className="px-3 py-3 font-semibold">{m.title}</td>
                                  <td className="px-3 py-3" style={{ color: 'var(--ink-secondary)', borderBottom: index < paginatedMocks.length - 1 ? '1px solid var(--border)' : 'none' }}>{categoryOf(m)}</td>
                                  <td className="px-3 py-3" style={{ color: 'var(--ink-secondary)', borderBottom: index < paginatedMocks.length - 1 ? '1px solid var(--border)' : 'none' }}>{m.banca}</td>
                                  <td style={{ borderBottom: index < paginatedMocks.length - 1 ? '1px solid var(--border)' : 'none' }} className="px-3 py-3 font-mono-code">
                                    {m.status === 'pending' ? 'Corrigir' : `${m.correct}/${m.total}`}
                                  </td>
                                  <td style={{ borderBottom: index < paginatedMocks.length - 1 ? '1px solid var(--border)' : 'none' }} className="px-3 py-3 font-mono-code font-semibold">
                                    {m.status === 'pending' ? '—' : `${m.pct.toFixed(1).replace('.', ',')}%`}
                                  </td>
                                  <td className="px-3 py-3 font-mono-code text-[12px]" style={{ color: (deltaOf(m) || 0) >= 0 ? 'var(--ok-ink)' : 'var(--danger-ink)', borderBottom: index < paginatedMocks.length - 1 ? '1px solid var(--border)' : 'none' }}>
                                    {deltaOf(m) !== undefined ? `${deltaOf(m)! >= 0 ? '+' : ''}${deltaOf(m)!.toFixed(1).replace('.', ',')}` : '—'}
                                  </td>
                                  <td className="px-5 py-3 text-right font-mono-code" style={{ color: 'var(--ink-secondary)', borderBottom: index < paginatedMocks.length - 1 ? '1px solid var(--border)' : 'none' }}>
                                    {formatMinutes(m.durationMin)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>}
                      </div>
                      {filteredMocks.length > historyPageSize && (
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
                </div>
              </motion.div>
      {isRenameOpen && displayMock && (
        <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4" onClick={() => setIsRenameOpen(false)}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              renameMock(displayMock!.id, editedTitle);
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
            <div className="flex items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
              <button type="button" onClick={() => setIsDeleteConfirmOpen(true)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[12px] font-semibold cursor-pointer" style={{ color: 'var(--danger-ink)', backgroundColor: 'var(--danger-bg, transparent)' }}>
                <Trash2 className="w-3.5 h-3.5" /> Excluir simulado
              </button>
              <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setIsRenameOpen(false)} className="px-4 py-2 rounded-full border text-[12px] cursor-pointer" style={{ borderColor: 'var(--border)' }}>Cancelar</button>
              <button type="submit" disabled={!editedTitle.trim()} className="px-4 py-2 rounded-full text-[12px] font-semibold cursor-pointer disabled:opacity-50" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Salvar</button>
              </div>
            </div>
          </form>
        </div>
      )}
      {isDeleteConfirmOpen && displayMock && (
        <div className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-4" onClick={() => setIsDeleteConfirmOpen(false)}>
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-mock-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border p-5 space-y-4"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--danger-bg, var(--bg-subtle))', color: 'var(--danger-ink)' }}>
              <Trash2 className="w-4 h-4" />
            </div>
            <div>
              <h3 id="delete-mock-title" className="text-[16px] font-bold">Excluir simulado?</h3>
              <p className="text-[12px] mt-1" style={{ color: 'var(--ink-muted)' }}>
                O resultado “{displayMock.title}” será removido permanentemente do histórico. Essa ação não pode ser desfeita.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setIsDeleteConfirmOpen(false)} className="px-4 py-2 rounded-full border text-[12px] cursor-pointer" style={{ borderColor: 'var(--border)' }}>Cancelar</button>
              <button type="button" onClick={() => { deleteMock(displayMock.id); setIsDeleteConfirmOpen(false); setIsRenameOpen(false); setHistoryPage(1); }} className="px-4 py-2 rounded-full text-[12px] font-semibold cursor-pointer" style={{ backgroundColor: 'var(--danger-ink)', color: 'white' }}>Excluir definitivamente</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
