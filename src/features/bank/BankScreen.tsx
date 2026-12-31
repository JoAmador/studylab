import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Plus, Trash2, Layers3, Search, SlidersHorizontal, X } from 'lucide-react';
import { useWorkspace } from '../../context/workspace';
import { ActionModal } from '../../components/modals/ActionModal';

export function BankScreen() {
  const { questions, subjects, setQuestions, setIsNewQuestionOpen, setScreen, notify } = useWorkspace();
  const [manageOpen, setManageOpen] = useState(false);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [questionToDelete, setQuestionToDelete] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [topicFilter, setTopicFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const topics = useMemo(() => [...new Set(questions.filter((q) => subjectFilter === 'all' || q.subject === subjectFilter).map((q) => q.topic).filter(Boolean))].sort(), [questions, subjectFilter]);
  const tags = useMemo(() => [...new Set(questions.flatMap((q) => q.tags || []))].sort(), [questions]);
  const sources = useMemo(() => [...new Set(questions.map((q) => q.source).filter((v): v is string => Boolean(v)))].sort(), [questions]);
  const filteredQuestions = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('pt-BR');
    return questions.filter((q) => {
      const text = [q.id, q.statement, q.subject, q.topic, q.rationale, q.source, ...(q.options || []), ...(q.tags || [])].join(' ').toLocaleLowerCase('pt-BR');
      return (!term || text.includes(term)) && (subjectFilter === 'all' || q.subject === subjectFilter) && (topicFilter === 'all' || q.topic === topicFilter) && (typeFilter === 'all' || (q.type || 'multiple-choice') === typeFilter) && (difficultyFilter === 'all' || q.difficulty === difficultyFilter) && (tagFilter === 'all' || (q.tags || []).includes(tagFilter)) && (sourceFilter === 'all' || q.source === sourceFilter);
    });
  }, [questions, search, subjectFilter, topicFilter, typeFilter, difficultyFilter, tagFilter, sourceFilter]);
  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedQuestions = useMemo(
    () => filteredQuestions.slice((safeCurrentPage - 1) * pageSize, safeCurrentPage * pageSize),
    [filteredQuestions, safeCurrentPage, pageSize],
  );
  useEffect(() => {
    setCurrentPage(1);
  }, [filteredQuestions, pageSize]);
  const clearFilters = () => { setSearch(''); setSubjectFilter('all'); setTopicFilter('all'); setTypeFilter('all'); setDifficultyFilter('all'); setTagFilter('all'); setSourceFilter('all'); };
  const hasFilters = Boolean(search || subjectFilter !== 'all' || topicFilter !== 'all' || typeFilter !== 'all' || difficultyFilter !== 'all' || tagFilter !== 'all' || sourceFilter !== 'all');
  const activeFilterCount = [subjectFilter, topicFilter, typeFilter, difficultyFilter, tagFilter, sourceFilter].filter((value) => value !== 'all').length + (search.trim() ? 1 : 0);
  const subjectOptions = [...new Set(subjects.map((s) => s.name).concat(questions.map((q) => q.subject).filter(Boolean)))].sort();
  const typeOptions = [{ value: 'multiple-choice', label: 'Múltipla escolha' }, { value: 'flashcard', label: 'Flashcard' }];

  const groups = useMemo(() => {
    const map = new Map<string, { key: string; subject: string; topic: string; count: number }>();
    questions.forEach((question) => {
      const key = JSON.stringify([question.subject, question.topic || 'Sem assunto']);
      const current = map.get(key);
      if (current) current.count += 1;
      else map.set(key, { key, subject: question.subject || 'Sem matéria', topic: question.topic || 'Sem assunto', count: 1 });
    });
    return [...map.values()].sort((a, b) => a.subject.localeCompare(b.subject) || a.topic.localeCompare(b.topic));
  }, [questions]);

  const selectedCount = groups.filter((group) => selectedGroups.includes(group.key)).reduce((total, group) => total + group.count, 0);
  const toggleGroup = (key: string) => setSelectedGroups((previous) => previous.includes(key) ? previous.filter((item) => item !== key) : [...previous, key]);
  const closeManager = () => { setManageOpen(false); setSelectedGroups([]); };
  const deleteSelectedGroups = () => {
    if (!selectedGroups.length) return;
    const selected = new Set(selectedGroups);
    setQuestions((previous) => previous.filter((question) => !selected.has(JSON.stringify([question.subject, question.topic || 'Sem assunto']))));
    notify(`${selectedCount} questão(ões) excluída(s).`);
    closeManager();
  };
  const deleteQuestion = () => {
    if (!questionToDelete) return;
    setQuestions((previous) => previous.filter((question) => question.id !== questionToDelete));
    setQuestionToDelete(null);
    notify('Questão excluída.');
  };

  return (
    <>
      <motion.div key="bank" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="max-w-6xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight">Banco de questões</h1>
            <p className="text-[13px]" style={{ color: 'var(--ink-muted)' }}>{filteredQuestions.length} de {questions.length} questões</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {questions.length > 0 && <button onClick={() => setManageOpen(true)} className="px-3.5 py-2 rounded-full border text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer" style={{ borderColor: 'var(--danger-border)', color: 'var(--danger-ink)' }}><Trash2 className="w-3.5 h-3.5" /> Gerenciar exclusões</button>}
            <button onClick={() => subjects.length ? setIsNewQuestionOpen(true) : setScreen('subjects')} className="px-4 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}><Plus className="w-3.5 h-3.5" /> Nova questão</button>
          </div>
        </div>
        {questions.length > 0 && <section className="rounded-2xl border p-4 sm:p-5 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--ink-muted)' }} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar questões por texto, matéria, assunto, tag ou fonte..." className="w-full rounded-xl border pl-10 pr-10 py-3 text-[12.5px] outline-none focus:ring-2 focus:ring-[var(--accent)]/20" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink)' }} />
              {search && <button onClick={() => setSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-md" style={{ color: 'var(--ink-muted)' }} aria-label="Limpar busca"><X className="w-3.5 h-3.5" /></button>}
            </div>
            <button onClick={() => setFiltersOpen((value) => !value)} className="shrink-0 rounded-xl border px-4 py-3 text-[12px] font-semibold flex items-center justify-center gap-2 cursor-pointer" style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)', backgroundColor: 'var(--bg-card)' }}>
              <SlidersHorizontal className="w-4 h-4" /> {filtersOpen ? 'Ocultar filtros' : 'Filtros'} {activeFilterCount > 0 && <span className="rounded-full px-2 py-0.5 text-[10px]" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>{activeFilterCount}</span>}
            </button>
          </div>
          {filtersOpen && <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div><p className="text-[12px] font-semibold">Refinar questões</p><p className="text-[10.5px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>Combine os critérios para encontrar questões específicas.</p></div>
              {hasFilters && <button onClick={clearFilters} className="text-[11px] font-semibold cursor-pointer" style={{ color: 'var(--accent)' }}>Limpar tudo</button>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <label className="min-w-0 space-y-1.5"><span className="block text-[10.5px] font-semibold" style={{ color: 'var(--ink-secondary)' }}>Matéria</span><select value={subjectFilter} onChange={(event) => { setSubjectFilter(event.target.value); setTopicFilter('all'); }} className="w-full rounded-xl border px-3 py-2.5 text-[12px] outline-none" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink)' }}><option value="all">Todas as matérias</option>{subjectOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
              <label className="min-w-0 space-y-1.5"><span className="block text-[10.5px] font-semibold" style={{ color: 'var(--ink-secondary)' }}>Assunto</span><select value={topicFilter} onChange={(event) => setTopicFilter(event.target.value)} className="w-full rounded-xl border px-3 py-2.5 text-[12px] outline-none" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink)' }}><option value="all">Todos os assuntos</option>{topics.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
              <label className="min-w-0 space-y-1.5"><span className="block text-[10.5px] font-semibold" style={{ color: 'var(--ink-secondary)' }}>Tipo de questão</span><select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="w-full rounded-xl border px-3 py-2.5 text-[12px] outline-none" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink)' }}><option value="all">Todos os tipos</option>{typeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
              <label className="min-w-0 space-y-1.5"><span className="block text-[10.5px] font-semibold" style={{ color: 'var(--ink-secondary)' }}>Dificuldade</span><select value={difficultyFilter} onChange={(event) => setDifficultyFilter(event.target.value)} className="w-full rounded-xl border px-3 py-2.5 text-[12px] outline-none" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink)' }}><option value="all">Todas as dificuldades</option>{['Fácil', 'Média', 'Difícil'].map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
              <label className="min-w-0 space-y-1.5"><span className="block text-[10.5px] font-semibold" style={{ color: 'var(--ink-secondary)' }}>Tag / tópico</span><select value={tagFilter} onChange={(event) => setTagFilter(event.target.value)} className="w-full rounded-xl border px-3 py-2.5 text-[12px] outline-none" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink)' }}><option value="all">Todas as tags</option>{tags.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
              <label className="min-w-0 space-y-1.5"><span className="block text-[10.5px] font-semibold" style={{ color: 'var(--ink-secondary)' }}>Fonte</span><select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)} className="w-full rounded-xl border px-3 py-2.5 text-[12px] outline-none" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink)' }}><option value="all">Todas as fontes</option>{sources.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
            </div>
          </div>}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
            <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}><span className="font-semibold" style={{ color: 'var(--ink)' }}>{filteredQuestions.length}</span> {filteredQuestions.length === 1 ? 'questão encontrada' : 'questões encontradas'}{hasFilters ? ' com os critérios atuais' : ''}</p>
            {hasFilters && <button onClick={clearFilters} className="text-[11px] font-semibold cursor-pointer" style={{ color: 'var(--accent)' }}>Redefinir busca e filtros</button>}
          </div>
        </section>}
        {questions.length === 0 ? (
          <div className="rounded-2xl border p-10 text-center space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}><BookOpen className="w-5 h-5" /></div>
            <h2 className="text-[16px] font-bold">Seu banco está vazio</h2>
            <p className="text-[13px] max-w-md mx-auto" style={{ color: 'var(--ink-muted)' }}>Cadastre ou importe questões para começar a montar revisões e simulados.</p>
            {subjects.length === 0 ? <button onClick={() => setScreen('subjects')} className="px-4 py-2 rounded-full border text-[12.5px] font-semibold cursor-pointer" style={{ borderColor: 'var(--border)' }}>Cadastrar matéria primeiro</button> : <button onClick={() => setIsNewQuestionOpen(true)} className="px-4 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Criar primeira questão</button>}
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="rounded-2xl border p-8 text-center" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}><p className="text-[13px] font-semibold">Nenhuma questão encontrada</p><p className="text-[11.5px] mt-1" style={{ color: 'var(--ink-muted)' }}>Altere os filtros ou limpe a busca.</p><button onClick={clearFilters} className="mt-3 text-[11.5px] font-semibold" style={{ color: 'var(--accent)' }}>Limpar filtros</button></div>
        ) : (
          <div className="rounded-2xl border overflow-hidden divide-y" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', '--tw-divide-opacity': '1' } as React.CSSProperties}>
            {paginatedQuestions.map((q) => {
              const subjectStyle = subjects.find((subject) => subject.name === q.subject);
              return (
                <div key={q.id} className="px-4 py-3.5 flex items-start gap-3 transition-colors hover:bg-[var(--bg-subtle)]/50">
                  <span className="w-2 h-2 mt-1.5 rounded-full shrink-0" style={{ backgroundColor: subjectStyle?.color || 'var(--ink-muted)' }} />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-[13px] font-semibold leading-snug">{q.statement}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                      <span className="font-semibold" style={{ color: 'var(--ink-secondary)' }}>{q.subject || 'Sem matéria'}</span>
                      <span>·</span>
                      <span>{q.topic || 'Sem assunto'}</span>
                      <span>·</span>
                      <span className="font-mono-code">{q.id}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}>
                        {q.type === 'flashcard' ? 'Flashcard' : 'Múltipla escolha'}
                      </span>
                      {q.difficulty && <span className="rounded-full px-2.5 py-0.5 text-[10px] font-medium" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}>{q.difficulty}</span>}
                      {(q.tags || []).map((tag) => (
                        <span key={tag} className="rounded-full px-2.5 py-0.5 text-[10px] font-medium" style={{ backgroundColor: subjectStyle?.pillBg || 'var(--bg-subtle)', color: subjectStyle?.pillInk || 'var(--ink-secondary)' }}>#{tag}</span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => setQuestionToDelete(q.id)}
                    className="shrink-0 p-2 rounded-lg cursor-pointer transition-colors hover:bg-rose-50"
                    style={{ color: 'var(--danger-ink)' }}
                    title="Excluir questão"
                    aria-label={`Excluir questão ${q.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
        {filteredQuestions.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border px-4 py-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <div className="flex flex-wrap items-center gap-2 text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
              <label htmlFor="bank-page-size" className="font-medium">Questões por página</label>
              <select
                id="bank-page-size"
                value={pageSize}
                onChange={(event) => setPageSize(Number(event.target.value))}
                className="rounded-lg border px-2.5 py-1.5 text-[11.5px] outline-none"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                {[10, 15, 20].map((size) => <option key={size} value={size}>{size}</option>)}
              </select>
              <span>
                Mostrando {(safeCurrentPage - 1) * pageSize + 1}–{Math.min(safeCurrentPage * pageSize, filteredQuestions.length)} de {filteredQuestions.length}
              </span>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-2">
              <button
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={safeCurrentPage === 1}
                className="rounded-lg border px-3 py-2 text-[11.5px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
              >
                Anterior
              </button>
              <span className="min-w-[74px] text-center text-[11.5px] font-medium tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
                {safeCurrentPage} de {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                disabled={safeCurrentPage === totalPages}
                className="rounded-lg border px-3 py-2 text-[11.5px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
              >
                Próxima
              </button>
            </div>
          </div>
        )}
      </motion.div>

      <ActionModal open={questionToDelete !== null} title="Excluir questão?" description="Esta questão será removida permanentemente do banco. Essa ação não pode ser desfeita." confirmLabel="Excluir questão" danger onClose={() => setQuestionToDelete(null)} onConfirm={deleteQuestion} />

      <ActionModal open={manageOpen} title="Gerenciar bancos de questões" description="Selecione os grupos que deseja excluir. Cada grupo corresponde a uma combinação de matéria e assunto; as demais questões serão preservadas." confirmLabel={selectedCount ? `Excluir ${selectedCount} questão(ões)` : 'Selecione grupos'} danger confirmDisabled={selectedGroups.length === 0} onClose={closeManager} onConfirm={deleteSelectedGroups}>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11.5px] font-semibold" style={{ color: 'var(--ink-secondary)' }}>{groups.length} grupos · {questions.length} questões</p>
            <div className="flex gap-3">
              <button onClick={() => setSelectedGroups(groups.map((group) => group.key))} className="text-[11.5px] font-semibold cursor-pointer" style={{ color: 'var(--accent)' }}>Selecionar todos</button>
              <button onClick={() => setSelectedGroups([])} className="text-[11.5px] font-semibold cursor-pointer" style={{ color: 'var(--ink-muted)' }}>Limpar</button>
            </div>
          </div>
          <div className="max-h-[48vh] overflow-y-auto space-y-2 pr-1">
            {groups.map((group) => (
              <label key={group.key} className="flex items-center gap-3 rounded-xl border p-3 cursor-pointer transition-colors" style={{ borderColor: selectedGroups.includes(group.key) ? 'var(--danger-border)' : 'var(--border)', backgroundColor: selectedGroups.includes(group.key) ? 'var(--danger-bg)' : 'var(--bg-card)' }}>
                <input type="checkbox" checked={selectedGroups.includes(group.key)} onChange={() => toggleGroup(group.key)} className="h-4 w-4 accent-current" />
                <span className="min-w-0 flex-1"><span className="block text-[12.5px] font-semibold">{group.subject}</span><span className="block text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>{group.topic}</span></span>
                <span className="shrink-0 rounded-full px-2 py-1 text-[10.5px] font-semibold" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}>{group.count} {group.count === 1 ? 'questão' : 'questões'}</span>
              </label>
            ))}
          </div>
          <div className="flex items-center gap-2 rounded-xl p-3 text-[11.5px]" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}><Layers3 className="h-4 w-4 shrink-0" /> {selectedCount} questão(ões) selecionada(s) para exclusão.</div>
        </div>
      </ActionModal>
    </>
  );
}
