import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Plus, Trash2, Layers3, CheckSquare } from 'lucide-react';
import { useWorkspace } from '../../context/workspace';
import { ActionModal } from '../../components/modals/ActionModal';

export function BankScreen() {
  const { questions, subjects, setQuestions, setIsNewQuestionOpen, setScreen, notify } = useWorkspace();
  const [manageOpen, setManageOpen] = useState(false);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [questionToDelete, setQuestionToDelete] = useState<string | null>(null);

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
            <p className="text-[13px]" style={{ color: 'var(--ink-muted)' }}>{questions.length} {questions.length === 1 ? 'questão cadastrada' : 'questões cadastradas'}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {questions.length > 0 && <button onClick={() => setManageOpen(true)} className="px-3.5 py-2 rounded-full border text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer" style={{ borderColor: 'var(--danger-border)', color: 'var(--danger-ink)' }}><Trash2 className="w-3.5 h-3.5" /> Gerenciar exclusões</button>}
            <button onClick={() => subjects.length ? setIsNewQuestionOpen(true) : setScreen('subjects')} className="px-4 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}><Plus className="w-3.5 h-3.5" /> Nova questão</button>
          </div>
        </div>
        {questions.length === 0 ? (
          <div className="rounded-2xl border p-10 text-center space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}><BookOpen className="w-5 h-5" /></div>
            <h2 className="text-[16px] font-bold">Seu banco está vazio</h2>
            <p className="text-[13px] max-w-md mx-auto" style={{ color: 'var(--ink-muted)' }}>Cadastre ou importe questões para começar a montar revisões e simulados.</p>
            {subjects.length === 0 ? <button onClick={() => setScreen('subjects')} className="px-4 py-2 rounded-full border text-[12.5px] font-semibold cursor-pointer" style={{ borderColor: 'var(--border)' }}>Cadastrar matéria primeiro</button> : <button onClick={() => setIsNewQuestionOpen(true)} className="px-4 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Criar primeira questão</button>}
          </div>
        ) : (
          <div className="space-y-3">
            {questions.map((q) => (
              <article key={q.id} className="rounded-2xl border p-4 space-y-2" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                <div className="flex flex-wrap items-center gap-2 text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
                  <span className="font-mono-code">{q.id}</span><span>·</span><span>{q.subject}</span><span>·</span><span>{q.topic}</span><span>·</span><span>{q.type === 'flashcard' ? 'Flashcard' : 'Múltipla escolha'}</span><span>·</span><span>{q.difficulty}</span>
                  <button onClick={() => setQuestionToDelete(q.id)} className="ml-auto p-1.5 rounded-lg cursor-pointer hover:bg-rose-50" style={{ color: 'var(--danger-ink)' }} title="Excluir questão" aria-label={`Excluir questão ${q.id}`}><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
                <p className="text-[13.5px] font-medium whitespace-pre-wrap">{q.statement}</p>
                {q.type === 'flashcard' ? <div className="rounded-xl p-3 text-[12.5px] whitespace-pre-wrap" style={{ backgroundColor: 'var(--bg-subtle)' }}>{q.rationale}</div> : <div className="grid gap-1.5 pt-1">{q.options.map((option, index) => <div key={q.id + '-' + index} className="flex items-start gap-2 text-[12.5px]" style={{ color: index === q.correct ? 'var(--ok-ink)' : 'var(--ink-secondary)' }}><span className="font-mono-code font-bold">{String.fromCharCode(65 + index)}.</span><span>{option}{index === q.correct ? ' · Correta' : ''}</span></div>)}</div>}
                {q.type !== 'flashcard' && q.rationale && <p className="text-[12px] pt-2 border-t" style={{ color: 'var(--ink-muted)', borderColor: 'var(--border)' }}>{q.rationale}</p>}
                {q.source && <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Fonte: {q.source}</p>}
              </article>
            ))}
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
