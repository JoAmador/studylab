import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Trash2, X } from 'lucide-react';
import { useWorkspace } from '../../context/workspace';
import type { Question } from '../../types';

const EMPTY_OPTIONS = ['', ''];

export function NewQuestionModal() {
  const { isNewQuestionOpen, setIsNewQuestionOpen, subjects, addQuestion } = useWorkspace();
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [statement, setStatement] = useState('');
  const [options, setOptions] = useState<string[]>(EMPTY_OPTIONS);
  const [correct, setCorrect] = useState(0);
  const [difficulty, setDifficulty] = useState<Question['difficulty']>('Média');
  const [rationale, setRationale] = useState('');
  const [source, setSource] = useState('');

  useEffect(() => {
    if (isNewQuestionOpen && !subjects.some((item) => item.name === subject) && subjects.length > 0) {
      setSubject(subjects[0].name);
    }
  }, [isNewQuestionOpen, subjects, subject]);

  const resetForm = () => {
    setTopic('');
    setStatement('');
    setOptions(EMPTY_OPTIONS);
    setCorrect(0);
    setDifficulty('Média');
    setRationale('');
    setSource('');
  };

  const close = () => {
    setIsNewQuestionOpen(false);
    resetForm();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanOptions = options.map((option) => option.trim()).filter(Boolean);
    if (cleanOptions.length < 2 || cleanOptions.length > 5) return;

    const saved = addQuestion({
      subject,
      topic: topic.trim(),
      difficulty,
      retrievability: 100,
      stability: 'Nova',
      statement: statement.trim(),
      options: cleanOptions,
      correct,
      rationale: rationale.trim(),
      ...(source.trim() ? { source: source.trim() } : {}),
    });
    if (saved) close();
  };

  const updateOption = (index: number, value: string) => {
    setOptions((prev) => prev.map((option, i) => (i === index ? value : option)));
  };

  return (
    <AnimatePresence>
      {isNewQuestionOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={close}
          className="fixed inset-0 z-50 bg-black/40 flex justify-end"
        >
          <motion.form
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.24, ease: "easeOut" }}
            onClick={(event) => event.stopPropagation()}
            onSubmit={handleSubmit}
            className="modal-surface h-full max-h-screen w-full max-w-[620px] overflow-y-auto rounded-l-2xl border border-r-0 p-5 sm:p-6 space-y-5 shadow-2xl"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[18px] font-bold">Nova questão</h2>
                <p className="text-[12px] mt-1" style={{ color: 'var(--ink-muted)' }}>
                  Preencha o enunciado, as alternativas e o gabarito.
                </p>
              </div>
              <button type="button" onClick={close} className="p-1.5 rounded-lg cursor-pointer" aria-label="Fechar">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1.5 text-[12px] font-semibold">
                Matéria
                <select required value={subject} onChange={(event) => setSubject(event.target.value)}
                  className="w-full px-3 py-2 rounded-xl border bg-transparent font-normal outline-none"
                  style={{ borderColor: 'var(--border)' }}>
                  <option value="">Selecione uma matéria</option>
                  {subjects.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
                </select>
              </label>
              <label className="space-y-1.5 text-[12px] font-semibold">
                Assunto
                <input required value={topic} onChange={(event) => setTopic(event.target.value)}
                  placeholder="Ex.: Bioquímica"
                  className="w-full px-3 py-2 rounded-xl border bg-transparent font-normal outline-none"
                  style={{ borderColor: 'var(--border)' }} />
              </label>
            </div>

            <label className="block space-y-1.5 text-[12px] font-semibold">
              Enunciado
              <textarea required rows={4} value={statement} onChange={(event) => setStatement(event.target.value)}
                placeholder="Digite o texto da questão..."
                className="w-full px-3 py-2.5 rounded-xl border bg-transparent font-normal outline-none resize-y"
                style={{ borderColor: 'var(--border)' }} />
            </label>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold">Alternativas</span>
                <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>{options.length} de 5</span>
              </div>
              {options.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <button type="button" onClick={() => setCorrect(index)} title="Marcar como correta"
                    className="w-8 h-8 rounded-full border shrink-0 text-[12px] font-bold cursor-pointer"
                    style={{
                      borderColor: correct === index ? 'var(--accent)' : 'var(--border)',
                      backgroundColor: correct === index ? 'var(--accent)' : 'transparent',
                      color: correct === index ? 'var(--accent-ink)' : 'var(--ink-secondary)',
                    }}>
                    {String.fromCharCode(65 + index)}
                  </button>
                  <input required value={option} onChange={(event) => updateOption(index, event.target.value)}
                    placeholder={`Alternativa ${String.fromCharCode(65 + index)}`}
                    className="min-w-0 flex-1 px-3 py-2 rounded-xl border bg-transparent text-[13px] outline-none"
                    style={{ borderColor: 'var(--border)' }} />
                  {options.length > 2 && (
                    <button type="button" onClick={() => {
                      setOptions((prev) => prev.filter((_, i) => i !== index));
                      setCorrect((prev) => prev === index ? 0 : prev > index ? prev - 1 : prev);
                    }} className="p-2 rounded-lg cursor-pointer" title="Remover alternativa">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              {options.length < 5 && (
                <button type="button" onClick={() => setOptions((prev) => [...prev, ''])}
                  className="text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
                  style={{ color: 'var(--ink-secondary)' }}>
                  <Plus className="w-3.5 h-3.5" /> Adicionar alternativa
                </button>
              )}
              <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                Clique na letra da alternativa correta. São permitidas de 2 a 5 alternativas.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1.5 text-[12px] font-semibold">
                Dificuldade
                <select value={difficulty} onChange={(event) => setDifficulty(event.target.value as Question['difficulty'])}
                  className="w-full px-3 py-2 rounded-xl border bg-transparent font-normal outline-none"
                  style={{ borderColor: 'var(--border)' }}>
                  <option>Fácil</option><option>Média</option><option>Difícil</option>
                </select>
              </label>
              <label className="space-y-1.5 text-[12px] font-semibold">
                Fonte (opcional)
                <input value={source} onChange={(event) => setSource(event.target.value)}
                  placeholder="Material, página, link..."
                  className="w-full px-3 py-2 rounded-xl border bg-transparent font-normal outline-none"
                  style={{ borderColor: 'var(--border)' }} />
              </label>
            </div>

            <label className="block space-y-1.5 text-[12px] font-semibold">
              Explicação / comentário do gabarito
              <textarea rows={3} value={rationale} onChange={(event) => setRationale(event.target.value)}
                placeholder="Explique por que a alternativa marcada está correta..."
                className="w-full px-3 py-2.5 rounded-xl border bg-transparent font-normal outline-none resize-y"
                style={{ borderColor: 'var(--border)' }} />
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
              <button type="button" onClick={close} className="px-4 py-2 rounded-full border text-[12.5px] cursor-pointer"
                style={{ borderColor: 'var(--border)' }}>Cancelar</button>
              <button type="submit" disabled={!subjects.length || !statement.trim() || !topic.trim() || options.some((option) => !option.trim())}
                className="px-5 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer disabled:opacity-40"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>
                Salvar questão
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
