import { motion } from 'framer-motion';
import { BookOpen, Plus, Trash2 } from 'lucide-react';
import { useWorkspace } from '../../context/workspace';

export function BankScreen() {
  const { questions, subjects, setQuestions, setIsNewQuestionOpen, setScreen, notify } = useWorkspace();
  const removeQuestion = (id: string) => {
    if (!window.confirm('Excluir esta questão permanentemente?')) return;
    setQuestions((previous) => previous.filter((question) => question.id !== id));
    notify('Questão excluída');
  };
  const clearBank = () => {
    if (!window.confirm(`Excluir todas as ${questions.length} questões do banco? Esta ação não poderá ser desfeita.`)) return;
    setQuestions([]);
    notify('Banco de questões esvaziado');
  };
  return (
    <motion.div key="bank" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight">Banco de questões</h1>
          <p className="text-[13px]" style={{ color: 'var(--ink-muted)' }}>{questions.length} {questions.length === 1 ? 'questão cadastrada' : 'questões cadastradas'}</p>
        </div>
        <div className="flex items-center gap-2">
        {questions.length > 0 && <button onClick={clearBank} className="px-3 py-2 rounded-full border text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer" style={{ borderColor: 'var(--danger-border)', color: 'var(--danger-ink)' }}><Trash2 className="w-3.5 h-3.5" /> Excluir banco</button>}
        <button onClick={() => subjects.length ? setIsNewQuestionOpen(true) : setScreen('subjects')}
          className="px-4 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>
          <Plus className="w-3.5 h-3.5" /> Nova questão
        </button>
        </div>
      </div>
      {questions.length === 0 ? (
        <div className="rounded-2xl border p-10 text-center space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}><BookOpen className="w-5 h-5" /></div>
          <h2 className="text-[16px] font-bold">Seu banco está vazio</h2>
          <p className="text-[13px] max-w-md mx-auto" style={{ color: 'var(--ink-muted)' }}>Cadastre sua primeira questão para começar a montar revisões e simulados.</p>
          {subjects.length === 0 ? (
            <button onClick={() => setScreen('subjects')} className="px-4 py-2 rounded-full border text-[12.5px] font-semibold cursor-pointer" style={{ borderColor: 'var(--border)' }}>Cadastrar matéria primeiro</button>
          ) : (
            <button onClick={() => setIsNewQuestionOpen(true)} className="px-4 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Criar primeira questão</button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q) => (
            <article key={q.id} className="rounded-2xl border p-4 space-y-2" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
              <div className="flex flex-wrap items-center gap-2 text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
                <span className="font-mono-code">{q.id}</span><span>·</span><span>{q.subject}</span><span>·</span><span>{q.topic}</span><span>·</span><span>{q.type === 'flashcard' ? 'Flashcard' : 'Múltipla escolha'}</span><span>·</span><span>{q.difficulty}</span>
                <button onClick={() => removeQuestion(q.id)} className="ml-auto p-1.5 rounded-lg cursor-pointer hover:bg-rose-50" style={{ color: 'var(--danger-ink)' }} title="Excluir questão" aria-label={`Excluir questão ${q.id}`}><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
              <p className="text-[13.5px] font-medium whitespace-pre-wrap">{q.statement}</p>
              {q.type === 'flashcard' ? <div className="rounded-xl p-3 text-[12.5px] whitespace-pre-wrap" style={{ backgroundColor: 'var(--bg-subtle)' }}>{q.rationale}</div> : <div className="grid gap-1.5 pt-1">
                {q.options.map((option, index) => (
                  <div key={q.id + '-' + index} className="flex items-start gap-2 text-[12.5px]" style={{ color: index === q.correct ? 'var(--ok-ink)' : 'var(--ink-secondary)' }}>
                    <span className="font-mono-code font-bold">{String.fromCharCode(65 + index)}.</span>
                    <span>{option}{index === q.correct ? ' · Correta' : ''}</span>
                  </div>
                ))}
              </div>}
              {q.type !== 'flashcard' && q.rationale && <p className="text-[12px] pt-2 border-t" style={{ color: 'var(--ink-muted)', borderColor: 'var(--border)' }}>{q.rationale}</p>}
              {q.source && <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Fonte: {q.source}</p>}
            </article>
          ))}
        </div>
      )}
    </motion.div>
  );
}
