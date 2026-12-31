import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, ChevronLeft, ChevronRight, ChevronDown, CheckCircle2 } from 'lucide-react';
import { useWorkspace } from '../../context/workspace';

export function ErrorsScreen() {
  const [annotationPage, setAnnotationPage] = useState(1);
  const [annotationReviewFilter, setAnnotationReviewFilter] = useState<'Todas' | 'Revisadas' | 'Pendentes'>('Todas');
  const [relatedErrorsExpanded, setRelatedErrorsExpanded] = useState(false);\n  const [subjectsExpanded, setSubjectsExpanded] = useState(true);
  const annotationsPerPage = 10;
  const { setScreen, errorSearch, setErrorSearch, setIsNewErrorOpen, errors, setErrorTab, errorTab, setErrorSubjectFilter, errorSubjectFilter, subjects, filteredErrors, getSubjectStyle, selectedError, setSelectedErrorId, otherErrorsSameSubject, setErrors, notify } = useWorkspace();
  const reviewedErrorsCount = errors.filter((error) => error.reviewed).length;
  const pendingErrorsCount = errors.length - reviewedErrorsCount;
  const annotationFilteredErrors = filteredErrors.filter((error) => {
    if (annotationReviewFilter === 'Revisadas') return error.reviewed;
    if (annotationReviewFilter === 'Pendentes') return !error.reviewed;
    return true;
  });
  const activeSelectedError = annotationFilteredErrors.find((error) => error.id === selectedError?.id) ?? annotationFilteredErrors[0] ?? null;
  const annotationPageCount = Math.max(1, Math.ceil(annotationFilteredErrors.length / annotationsPerPage));
  const currentAnnotationPage = Math.min(annotationPage, annotationPageCount);
  const visibleErrors = annotationFilteredErrors.slice(
    (currentAnnotationPage - 1) * annotationsPerPage,
    currentAnnotationPage * annotationsPerPage,
  );
  useEffect(() => { setAnnotationPage(1); }, [errorTab, errorSubjectFilter, errorSearch, annotationReviewFilter]);
  useEffect(() => { setRelatedErrorsExpanded(false); }, [activeSelectedError?.id]);
  const relatedErrors = [...otherErrorsSameSubject].sort((a, b) => Number(a.reviewed) - Number(b.reviewed));
  const visibleRelatedErrors = relatedErrorsExpanded ? relatedErrors : relatedErrors.slice(0, 3);
  const topicErrorSummary = useMemo(() => {
    const groups = new Map<string, { subject: string; topic: string; count: number; pending: number }>();
    errors.forEach((error) => {
      const topic = error.topic || 'Geral';
      const key = error.subject + '::' + topic;
      const current = groups.get(key) ?? { subject: error.subject, topic, count: 0, pending: 0 };
      current.count += 1;
      if (!error.reviewed) current.pending += 1;
      groups.set(key, current);
    });
    return [...groups.values()].sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic)).slice(0, 3);
  }, [errors]);
  const openAllErrorsFromSubject = () => {
    setErrorTab('Todas');
    setErrorSubjectFilter(activeSelectedError?.subject ?? 'Todas');
    setErrorSearch('');
    setAnnotationReviewFilter('Todas');
    setAnnotationPage(1);
  };
  if (errors.length === 0) {
    return (
      <motion.div className="max-w-6xl mx-auto rounded-2xl border p-10 text-center space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <h1 className="text-[22px] font-bold">Seu caderno de erros está vazio</h1>
        <p className="text-[13px]" style={{ color: 'var(--ink-muted)' }}>Os erros serão organizados aqui quando você responder questões ou registrar um erro.</p>
        <button onClick={() => setScreen('bank')} className="px-4 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Ir para o banco de questões</button>
      </motion.div>
    );
  }

  if (filteredErrors.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto rounded-2xl border p-8 sm:p-10 text-center space-y-3"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
      >
        <h1 className="text-[22px] font-bold">Nenhum erro encontrado</h1>
        <p className="text-[13px]" style={{ color: 'var(--ink-muted)' }}>
          Não há erros que correspondam aos filtros ou à busca atual.
        </p>
        <button
          onClick={() => {
            setErrorSearch('');
            setErrorSubjectFilter('Todas');
            setErrorTab('Todas');
          }}
          className="px-4 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
        >
          Limpar filtros
        </button>
      </motion.div>
    );
  }
  return (
    <motion.div
                key="errors"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <h1 className="text-[28px] font-bold tracking-tight">Caderno de erros</h1>
                    <div
                      className="p-1 rounded-full border hidden sm:flex items-center text-[12px]"
                      style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
                    >
                      <span className="px-3 py-1 rounded-full font-semibold" style={{ backgroundColor: 'var(--bg-card)' }}>
                        Caderno
                      </span>
                      <button onClick={() => setScreen('stats')} className="px-3 py-1 cursor-pointer" style={{ color: 'var(--ink-secondary)' }}>
                        Panorama
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-muted)' }} />
                      <input
                        value={errorSearch}
                        onChange={(e) => setErrorSearch(e.target.value)}
                        placeholder="Buscar erro ou assunto"
                        className="pl-8 pr-3 py-1.5 rounded-full border text-[12.5px] outline-none bg-transparent w-52"
                        style={{ borderColor: 'var(--border)' }}
                      />
                    </div>
                    <button
                      onClick={() => setIsNewErrorOpen(true)}
                      className="px-4 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Novo erro
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 xl:gap-4 items-start">
                  <div
                    className="xl:col-span-3 rounded-2xl border p-3.5 sm:p-4 space-y-4 h-fit"
                    style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                  >
                    <div className="space-y-1">
                      {[
                        { id: 'Todas', label: 'Todas', count: errors.length },
                        { id: 'Hoje', label: 'Para revisar hoje', count: errors.filter((e) => e.dueToday).length },
                        { id: 'Agendadas', label: 'Agendadas', count: errors.filter((e) => !e.dueToday).length },
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setErrorTab(f.id as 'Todas' | 'Hoje' | 'Agendadas')}
                          className="w-full px-3 py-2.5 rounded-lg text-[12px] flex items-center justify-between cursor-pointer transition-colors"
                          style={{
                            backgroundColor: errorTab === f.id ? 'var(--bg-subtle)' : 'transparent',
                            fontWeight: errorTab === f.id ? 600 : 500,
                          }}
                        >
                          <span>{f.label}</span>
                          <span className="font-mono-code text-[11px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                            {f.count}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="pt-3 border-t space-y-1.5" style={{ borderColor: 'var(--border)' }}>
                      <button type="button" onClick={() => setSubjectsExpanded((expanded) => !expanded)} aria-expanded={subjectsExpanded} className="w-full px-2 flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider cursor-pointer" style={{ color: 'var(--ink-muted)' }}>
                        <span>Matérias</span>
                        <ChevronDown className={subjectsExpanded ? 'w-3.5 h-3.5 rotate-180 transition-transform' : 'w-3.5 h-3.5 transition-transform'} />
                      </button>
                      {subjectsExpanded && (<>
                      <button
                        onClick={() => setErrorSubjectFilter('Todas')}
                        className="w-full px-2.5 py-1.5 rounded-lg text-[12.5px] text-left cursor-pointer"
                        style={{
                          backgroundColor: errorSubjectFilter === 'Todas' ? 'var(--bg-subtle)' : 'transparent',
                          fontWeight: errorSubjectFilter === 'Todas' ? 600 : 400,
                        }}
                      >
                        Todas as matérias
                      </button>
                      {subjects.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => setErrorSubjectFilter(s.name)}
                          className="w-full px-2.5 py-1.5 rounded-lg text-[12.5px] flex items-center justify-between cursor-pointer"
                          style={{
                            backgroundColor: errorSubjectFilter === s.name ? 'var(--bg-subtle)' : 'transparent',
                            fontWeight: errorSubjectFilter === s.name ? 600 : 400,
                          }}
                        >
                          <span className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                            {s.name}
                          </span>
                          <span className="font-mono-code text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                            {errors.filter((e) => e.subject === s.name).length}
                          </span>
                        </button>
                      ))}
                      </>)}
                    </div>
                  </div>

                  <div className="xl:col-span-5 space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-2xl border p-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                        <div className="text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>Erros registrados</div>
                        <div className="text-[21px] font-bold font-mono-code tabular-nums mt-1">{errors.length}</div>
                      </div>
                      <div className="rounded-2xl border p-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                        <div className="text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>Revisados</div>
                        <div className="text-[21px] font-bold font-mono-code tabular-nums mt-1" style={{ color: 'var(--ok-ink)' }}>{reviewedErrorsCount}</div>
                      </div>
                      <div className="rounded-2xl border p-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                        <div className="text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>Não revisados</div>
                        <div className="text-[21px] font-bold font-mono-code tabular-nums mt-1" style={{ color: pendingErrorsCount > 0 ? 'var(--danger-ink)' : 'var(--ink)' }}>{pendingErrorsCount}</div>
                      </div>
                    </div>

                    {topicErrorSummary.length > 0 && (
                      <section className="rounded-xl border p-3.5 space-y-2.5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h2 className="text-[12px] font-bold">Assuntos com mais erros</h2>
                            <p className="text-[10.5px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>Concentração dos registros por assunto</p>
                          </div>
                          <span className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>Top 3</span>
                        </div>
                        <div className="space-y-1">
                          {topicErrorSummary.map((item) => (
                            <button
                              key={item.subject + '::' + item.topic}
                              type="button"
                              onClick={() => { setErrorSubjectFilter(item.subject); setErrorSearch(item.topic); setErrorTab('Todas'); }}
                              className="w-full flex items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-[var(--bg-subtle)]"
                            >
                              <span className="min-w-0 flex-1">
                                <span className="block text-[11.5px] font-semibold truncate">{item.topic}</span>
                                <span className="block text-[10px] truncate" style={{ color: 'var(--ink-muted)' }}>{item.subject} · {item.pending} pendentes</span>
                              </span>
                              <span className="text-[12px] font-semibold tabular-nums" style={{ color: 'var(--ink-secondary)' }}>{item.count}</span>
                            </button>
                          ))}
                        </div>
                      </section>
                    )}

                    <div
                      className="rounded-xl border overflow-hidden"
                      style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                    >
                      <div className="px-4 py-3.5 border-b flex items-center justify-between gap-3 text-[12.5px] font-bold" style={{ borderColor: 'var(--border)' }}>
                        <span>Questões registradas ({annotationFilteredErrors.length})</span>
                        <select
                          aria-label="Filtrar anotações por revisão"
                          value={annotationReviewFilter}
                          onChange={(event) => setAnnotationReviewFilter(event.target.value as 'Todas' | 'Revisadas' | 'Pendentes')}
                          className="rounded-lg border bg-transparent px-2 py-1 text-[11.5px] font-medium outline-none cursor-pointer"
                          style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
                        >
                          <option value="Todas">Todas</option>
                          <option value="Revisadas">Revisadas</option>
                          <option value="Pendentes">Não revisadas</option>
                        </select>
                      </div>
                      <div>
                        {visibleErrors.length === 0 ? (
                          <p className="px-4 py-8 text-center text-[12px]" style={{ color: 'var(--ink-muted)' }}>
                            Nenhuma anotação nesta categoria.
                          </p>
                        ) : visibleErrors.map((e, index) => {
                          const s = getSubjectStyle(e.subject);
                          const active = activeSelectedError?.id === e.id;
                          return (
                            <button
                              key={e.id}
                              onClick={() => setSelectedErrorId(e.id)}
                              className="w-full text-left px-4 py-3 flex items-start justify-between gap-3 cursor-pointer transition-colors hover:bg-[var(--bg-subtle)]"
                              style={{ backgroundColor: active ? 'var(--bg-subtle)' : 'transparent', borderBottom: index < visibleErrors.length - 1 ? '1px solid var(--border)' : 'none' }}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                                  <span className="text-[13px] font-semibold truncate">{e.title}</span>
                                </div>
                                <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                                  {e.subject} · {e.topic} · {e.refLabel}
                                </div>
                              </div>
                              <span
                                className="px-2 py-1 rounded-full text-[10px] font-semibold shrink-0"
                                style={{
                                  backgroundColor: e.dueToday ? 'var(--bg-hover)' : 'transparent',
                                  color: e.dueToday ? 'var(--ink)' : 'var(--ink-muted)',
                                }}
                              >
                                {e.reviewed ? 'Revisado ✓' : e.dueToday ? '• Revisar hoje' : e.scheduledLabel}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {annotationFilteredErrors.length > annotationsPerPage && (
                        <div className="border-t px-4 py-2.5 flex items-center justify-between gap-2" style={{ borderColor: 'var(--border)' }}>
                          <span className="text-[11px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                            Página {currentAnnotationPage} de {annotationPageCount}
                          </span>
                          <div className="flex items-center gap-3">
                            {currentAnnotationPage > 1 && (
                              <button
                                onClick={() => setAnnotationPage((page) => Math.max(1, page - 1))}
                                className="inline-flex items-center gap-1 text-[11.5px] font-semibold cursor-pointer transition-colors hover:underline"
                                style={{ color: 'var(--ink-secondary)' }}
                              >
                                <ChevronLeft className="w-3.5 h-3.5" /> Anterior
                              </button>
                            )}
                            {currentAnnotationPage < annotationPageCount && (
                              <button
                                onClick={() => setAnnotationPage((page) => Math.min(annotationPageCount, page + 1))}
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

                  {activeSelectedError && (
                    <div
                      className="xl:col-span-4 rounded-2xl border p-4 sm:p-5 space-y-5 min-w-0"
                      style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex items-center gap-2 min-w-0 text-[11px]">
                            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: getSubjectStyle(activeSelectedError.subject).color }} />
                            <span className="font-semibold truncate">{activeSelectedError.subject}</span>
                          </div>
                          <div className="text-[11px] truncate" style={{ color: 'var(--ink-muted)' }}>{activeSelectedError.topic}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setErrors((prev) => prev.map((x) => (x.id === activeSelectedError.id ? { ...x, reviewed: !x.reviewed } : x)));
                            notify(activeSelectedError.reviewed ? 'Revisão desmarcada' : 'Erro marcado como revisado');
                          }}
                          aria-label={activeSelectedError.reviewed ? 'Desmarcar como revisado' : 'Marcar como revisado'}
                          aria-pressed={activeSelectedError.reviewed}
                          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold shrink-0 transition-colors cursor-pointer"
                          style={{
                            borderColor: activeSelectedError.reviewed ? 'var(--ok-ink)' : 'var(--border)',
                            color: activeSelectedError.reviewed ? 'var(--ok-ink)' : 'var(--ink-secondary)',
                            backgroundColor: activeSelectedError.reviewed ? 'var(--bg-subtle)' : 'transparent',
                          }}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {activeSelectedError.reviewed ? 'Revisado' : 'Marcar revisão'}
                        </button>
                      </div>

                      <section className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[19px] font-bold tracking-tight leading-snug">{activeSelectedError.title}</h3>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}>
                            {activeSelectedError.tag}
                          </span>
                        </div>
                        <div className="text-[10px] font-bold tracking-wider uppercase pt-1" style={{ color: 'var(--ink-muted)' }}>O que preciso aprender</div>
                        <p className="text-[13px] leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--ink-secondary)' }}>
                          {activeSelectedError.note}
                        </p>
                      </section>

                      <section className="border-t pt-4 space-y-3" style={{ borderColor: 'var(--border)' }}>
                        <div className="text-[10px] font-bold tracking-wider uppercase" style={{ color: 'var(--ink-muted)' }}>
                          Detalhes do erro
                        </div>
                        <div className="grid grid-cols-2 gap-x-3 gap-y-3">
                          <div className="min-w-0">
                            <div className="text-[10.5px] mb-1" style={{ color: 'var(--ink-muted)' }}>Origem</div>
                            <div className="text-[12px] font-medium leading-snug">{activeSelectedError.refLabel}</div>
                          </div>
                          <div className="min-w-0">
                            <div className="text-[10.5px] mb-1" style={{ color: 'var(--ink-muted)' }}>Data e desempenho</div>
                            <div className="text-[12px] font-medium leading-snug">{activeSelectedError.date}</div>
                            <div className="text-[11px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>{activeSelectedError.accuracyLabel}</div>
                          </div>
                        </div>
                        <div className="rounded-xl px-3.5 py-3 space-y-1.5" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                          <div className="text-[10px] font-bold tracking-wider uppercase" style={{ color: 'var(--ink-muted)' }}>Onde errei</div>
                          <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                            {activeSelectedError.whereIMissed}
                          </p>
                        </div>
                      </section>

                      {otherErrorsSameSubject.length > 0 && (
                        <section className="border-t pt-4 space-y-3" style={{ borderColor: 'var(--border)' }}>
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="text-[12.5px] font-bold">Outras questões da matéria</h4>
                              <p className="text-[10.5px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>Mais erros registrados em {activeSelectedError.subject}</p>
                            </div>
                            <span className="text-[11px] font-semibold tabular-nums rounded-full px-2 py-1 shrink-0" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}>
                              {relatedErrors.length}
                            </span>
                          </div>
                          <div className={relatedErrorsExpanded ? 'max-h-56 overflow-y-auto overscroll-contain pr-1 space-y-1' : 'space-y-1'}>
                            {visibleRelatedErrors.map((oe) => (
                              <button
                                key={oe.id}
                                onClick={() => setSelectedErrorId(oe.id)}
                                className="w-full text-left rounded-lg px-2.5 py-2 flex items-center gap-2.5 cursor-pointer transition-colors hover:bg-[var(--bg-subtle)]"
                                style={{ backgroundColor: 'transparent' }}
                              >
                                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: oe.reviewed ? 'var(--ok-ink)' : 'var(--ink-muted)' }} />
                                <span className="text-[11.5px] font-medium truncate min-w-0 flex-1">{oe.title}</span>
                                <span className="text-[10px] shrink-0" style={{ color: oe.reviewed ? 'var(--ok-ink)' : 'var(--ink-muted)' }}>
                                  {oe.reviewed ? 'Revisado' : oe.dueToday ? 'Hoje' : oe.scheduledLabel}
                                </span>
                              </button>
                            ))}
                          </div>
                          {relatedErrors.length > 3 && (
                            <button
                              type="button"
                              onClick={() => setRelatedErrorsExpanded((expanded) => !expanded)}
                              aria-expanded={relatedErrorsExpanded}
                              className="w-full inline-flex items-center justify-center gap-1 py-1 text-[11px] font-semibold cursor-pointer"
                              style={{ color: 'var(--ink-secondary)' }}
                            >
                              {relatedErrorsExpanded ? 'Mostrar menos' : `Ver todas as ${relatedErrors.length} questões`}
                              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${relatedErrorsExpanded ? 'rotate-180' : ''}`} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={openAllErrorsFromSubject}
                            className="w-full text-left text-[11.5px] font-semibold pt-1 cursor-pointer hover:underline"
                            style={{ color: 'var(--accent)' }}
                          >
                            Abrir caderno desta matéria <ChevronRight className="inline w-3.5 h-3.5" />
                          </button>
                        </section>
                      )}

                      <div className="border-t pt-3 flex justify-end text-[12px]" style={{ borderColor: 'var(--border)' }}>
                        <button
                          onClick={() => setScreen('studio')}
                          className="font-semibold flex items-center gap-1 cursor-pointer"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          Abrir em Revisões <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
  );
}
