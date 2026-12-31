import { motion } from 'framer-motion';
import { useWorkspace } from '../../context/workspace';

export function StudioScreen() {
  const {
    currentQuestion, getSubjectStyle, selectedOpt, revealed, setSelectedOpt,
    setRevealed, submitReview, dueCount, reviewedTodayCount, questions, setScreen, notify,
  } = useWorkspace();

  if (!currentQuestion) {
    return (
      <motion.div className="max-w-6xl mx-auto rounded-2xl border p-10 text-center space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <h1 className="text-[22px] font-bold">{questions.length ? 'Revisões do dia concluídas' : 'Ainda não há questões para revisar'}</h1>
        <p className="text-[13px]" style={{ color: 'var(--ink-muted)' }}>
          {questions.length ? `Você concluiu as revisões disponíveis. ${reviewedTodayCount} respostas registradas hoje.` : 'Cadastre questões no banco para iniciar suas revisões.'}
        </p>
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setScreen('bank')} className="px-4 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Ir para o banco de questões</button>
          <button onClick={() => setScreen('stats')} className="px-4 py-2 rounded-full border text-[12.5px] font-semibold cursor-pointer" style={{ borderColor: 'var(--border)' }}>Ver estatísticas</button>
        </div>
      </motion.div>
    );
  }

  const subject = getSubjectStyle(currentQuestion.subject);
  const responseIsWrong = currentQuestion.type !== 'flashcard' && selectedOpt !== currentQuestion.correct;
  const submit = (grade: 'Again' | 'Hard' | 'Good' | 'Easy') => {
    const saved = submitReview(grade);
    if (saved) notify(grade === 'Again' && currentQuestion.type !== 'flashcard' && selectedOpt !== currentQuestion.correct
      ? 'Resposta incorreta registrada. O FSRS agendou uma nova tentativa.'
      : 'Revisão registrada e próxima data calculada pelo FSRS.');
  };

  return (
    <motion.div key="studio" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-[24px] font-bold tracking-tight">Revisões FSRS</h1><p className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>{dueCount} questões pendentes · {reviewedTodayCount} respostas hoje</p></div>
        <span className="font-mono-code text-[12px]" style={{ color: 'var(--ink-muted)' }}>{currentQuestion.id} · Estabilidade {currentQuestion.stability}</span>
      </div>

      <div className="rounded-2xl border p-6 space-y-5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2 text-[12px]">
          <span className="px-2.5 py-0.5 rounded-full font-semibold" style={{ backgroundColor: subject.pillBg, color: subject.pillInk }}>{currentQuestion.subject}</span>
          <span style={{ color: 'var(--ink-muted)' }}>{currentQuestion.topic}</span>
          <span className="ml-auto text-[11px]" style={{ color: 'var(--ink-muted)' }}>{currentQuestion.type === 'flashcard' ? 'Flashcard' : 'Múltipla escolha'}</span>
        </div>

        <p className="text-[16px] leading-relaxed font-medium whitespace-pre-wrap">{currentQuestion.statement}</p>
        {currentQuestion.image && <img src={currentQuestion.image} alt="Imagem de apoio da questão" className="max-h-80 max-w-full rounded-xl object-contain" />}

        {currentQuestion.type === 'flashcard' ? (
          <>
            {!revealed ? <button onClick={() => setRevealed(true)} className="w-full rounded-xl border p-4 text-[13px] font-semibold cursor-pointer" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-subtle)' }}>Revelar resposta</button> :
              <div className="rounded-xl border p-4 text-[14px] leading-relaxed whitespace-pre-wrap" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-subtle)' }}>{currentQuestion.rationale}</div>}
          </>
        ) : (
          <div className="space-y-2">
            {currentQuestion.options.map((option, index) => {
              const right = index === currentQuestion.correct;
              const picked = selectedOpt === index;
              let background = 'var(--bg-subtle)';
              let border = 'var(--border)';
              if (revealed && right) { background = 'var(--ok-bg)'; border = '#10B981'; }
              else if (revealed && picked) { background = 'var(--danger-bg)'; border = '#EF4444'; }
              else if (!revealed && picked) { background = 'var(--accent-soft)'; border = 'var(--accent)'; }
              return <button key={index} onClick={() => { if (!revealed) setSelectedOpt(index); }} className="w-full text-left p-3.5 rounded-xl border text-[13.5px] flex items-center gap-3 cursor-pointer disabled:cursor-default" disabled={revealed} style={{ backgroundColor: background, borderColor: border }}>
                <span className="font-mono-code font-bold text-[12px]">{['A', 'B', 'C', 'D', 'E'][index]}</span><span>{option}</span>
              </button>;
            })}
            {!revealed && (
              <button onClick={() => setRevealed(true)} disabled={selectedOpt === null} className="w-full rounded-xl px-4 py-3 text-[13px] font-semibold cursor-pointer disabled:cursor-not-allowed" style={{ backgroundColor: selectedOpt === null ? 'var(--bg-subtle)' : 'var(--accent)', color: selectedOpt === null ? 'var(--ink-muted)' : 'var(--accent-ink)', opacity: selectedOpt === null ? 0.7 : 1 }}>
                Conferir resposta
              </button>
            )}
          </div>
        )}

        {revealed && (
          <div className="pt-4 border-t space-y-4" style={{ borderColor: 'var(--border)' }}>
            {currentQuestion.type !== 'flashcard' && <p className="text-[13px] leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--ink-secondary)' }}><strong>Gabarito comentado:</strong> {currentQuestion.rationale}</p>}
            <div><p className="text-[13px] font-semibold">Como foi sua lembrança?</p><p className="text-[11px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>O FSRS calcula o próximo intervalo com base no estado de memória e na sua avaliação. Resposta errada é registrada como “Errei”.</p></div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: 'Errei', grade: 'Again' as const, style: 'var(--danger-bg)' },
                { label: 'Difícil', grade: 'Hard' as const, style: 'var(--bg-subtle)' },
                { label: 'Bom', grade: 'Good' as const, style: 'var(--bg-subtle)' },
                { label: 'Fácil', grade: 'Easy' as const, style: 'var(--bg-subtle)' },
              ].map((item) => <button key={item.grade} onClick={() => submit(item.grade)} disabled={responseIsWrong && item.grade !== 'Again'} className="py-3 rounded-xl border text-[12.5px] font-semibold cursor-pointer" style={{ backgroundColor: item.style, borderColor: 'var(--border)', opacity: responseIsWrong && item.grade !== 'Again' ? 0.4 : 1 }}>{item.label}</button>)}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
