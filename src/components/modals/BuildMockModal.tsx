import { AnimatePresence, motion } from 'framer-motion';
import { X, PanelLeftOpen, PanelLeftClose, Play } from 'lucide-react';
import { formatMinutes } from '../../utils/format';
import { useWorkspace } from '../../context/workspace';
import { TimePicker } from '../ui/TimePicker';

export function BuildMockModal() {
  const { isBuildMockOpen, setIsBuildMockOpen, buildMockTitle, setBuildMockTitle, buildMockSubjects, subjects, questions, setBuildMockSubjects, setBuildMockTopics, toggleBuildSubject, availableBuildTopics, buildMockTopics, toggleBuildTopic, buildMockCount, setBuildMockCount, buildMockQuestionType, setBuildMockQuestionType, buildMockHours, buildMockMinutes, setBuildMockHours, setBuildMockMinutes, setBuildMockFocusMode, buildMockFocusMode, startCustomMock } = useWorkspace();
  const allSubjectsSelected =
    subjects.length > 0 && subjects.every((subject) => buildMockSubjects.includes(subject.name));
  const allTopicsSelected =
    availableBuildTopics.length > 0 && (buildMockTopics.length === 0 || availableBuildTopics.every((item) => buildMockTopics.includes(item.topic)));
  const availableQuestionCount = questions.filter((question) => {
    const questionType = question.type || 'multiple-choice';
    const matchesType = buildMockQuestionType === 'mixed' ||
      (buildMockQuestionType === 'flashcard' && questionType === 'flashcard') ||
      (buildMockQuestionType === 'multiple-choice' && questionType !== 'flashcard');
    return matchesType && buildMockSubjects.includes(question.subject) &&
      (buildMockTopics.length === 0 || buildMockTopics.includes(question.topic));
  }).length;
  const requestedQuestionCount = Math.floor(Number(buildMockCount));
  const hasInsufficientQuestions = !Number.isFinite(requestedQuestionCount) || requestedQuestionCount < 1 || requestedQuestionCount > availableQuestionCount;

  return (
    <AnimatePresence>
        {isBuildMockOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setIsBuildMockOpen(false)}
            className="fixed inset-0 z-50 bg-black/40 flex justify-end"
          >
            <motion.div
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.24, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="modal-surface h-full max-h-screen w-full max-w-[560px] overflow-y-auto rounded-l-2xl border border-r-0 p-5 sm:p-6 space-y-5 shadow-2xl"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
            >
              <div className="flex w-full items-start justify-between gap-2">
                <div>
                  <h3 className="text-[18px] font-bold tracking-tight">Criar simulado personalizado</h3>
                  <p className="text-[12.5px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                    Escolha matérias, assuntos, quantidade de questões, tempo e modo de visualização.
                  </p>
                </div>
                <button
                  onClick={() => setIsBuildMockOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-black/5 cursor-pointer"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Título */}
              <div className="w-full min-w-0 space-y-1.5">
                <label className="block text-[12px] font-semibold leading-[18px]">Título do simulado</label>
                <input
                  value={buildMockTitle}
                  onChange={(e) => setBuildMockTitle(e.target.value)}
                  placeholder="Ex.: Simulado personalizado"
                  className="w-full h-[42px] px-3.5 rounded-xl border text-[13px] leading-normal outline-none bg-transparent"
                  style={{ borderColor: 'var(--border)' }}
                />
              </div>

              {/* Matérias */}
              <div className="w-full min-w-0 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-semibold">Matérias</label>
                  <button
                    type="button"
                    onClick={() => {
                      if (allSubjectsSelected) {
                        setBuildMockSubjects([]);
                        setBuildMockTopics([]);
                      } else {
                        setBuildMockSubjects(subjects.map((s) => s.name));
                      }
                    }}
                    className="text-[11.5px] font-medium hover:underline cursor-pointer"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {allSubjectsSelected ? 'Limpar seleção' : 'Selecionar todas'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {subjects.map((s) => {
                    const active = buildMockSubjects.includes(s.name);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => toggleBuildSubject(s.name)}
                        className="px-3 py-1 rounded-full text-[12px] font-semibold border transition-all cursor-pointer flex items-center gap-1.5"
                        style={{
                          backgroundColor: active ? s.pillBg : 'var(--bg-subtle)',
                          color: active ? s.pillInk : 'var(--ink-secondary)',
                          borderColor: active ? s.color : 'var(--border)',
                        }}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                        {s.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Assuntos */}
              <div className="w-full min-w-0 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-semibold">Assuntos</label>
                  <button
                    type="button"
                    onClick={() => setBuildMockTopics([...new Set(availableBuildTopics.map((item) => item.topic))])}
                    className="text-[11.5px] font-medium hover:underline cursor-pointer"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {allTopicsSelected ? 'Todos selecionados' : 'Todos os assuntos'}
                  </button>
                </div>
                {availableBuildTopics.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {availableBuildTopics.map((item) => {
                      const active = buildMockTopics.length === 0 || buildMockTopics.includes(item.topic);
                      return (
                        <button
                          key={`${item.subject}-${item.topic}`}
                          type="button"
                          onClick={() => toggleBuildTopic(item.topic)}
                          className="px-2.5 py-1 rounded-full text-[11.5px] font-medium border cursor-pointer transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--accent)' : 'transparent',
                            color: active ? 'var(--accent-ink)' : 'var(--ink-secondary)',
                            borderColor: active ? 'var(--accent)' : 'var(--border)',
                          }}
                        >
                          {item.topic}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>
                    Selecione ao menos uma matéria acima para filtrar os assuntos.
                  </p>
                )}
              </div>

              {/* Tipo de simulado */}
              <div className="w-full min-w-0 space-y-2">
                <label className="block text-[12px] font-semibold leading-[18px]">Tipo de simulado</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { value: 'mixed', label: 'Misto', description: 'Questões e flashcards' },
                    { value: 'multiple-choice', label: 'Questões', description: 'Múltipla escolha' },
                    { value: 'flashcard', label: 'Flashcards', description: 'Frente e verso' },
                  ].map((option) => (
                    <button key={option.value} type="button"
                      onClick={() => setBuildMockQuestionType(option.value as 'mixed' | 'multiple-choice' | 'flashcard')}
                      className="rounded-xl border p-3 text-left transition-colors cursor-pointer"
                      style={{ backgroundColor: buildMockQuestionType === option.value ? 'var(--bg-subtle)' : 'var(--bg-card)', borderColor: buildMockQuestionType === option.value ? 'var(--accent)' : 'var(--border)' }}>
                      <span className="block text-[12.5px] font-semibold">{option.label}</span>
                      <span className="block text-[10.5px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>{option.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantidade de questões + Tempo */}
              <div className="grid w-full grid-cols-1 items-start gap-x-4 gap-y-4 sm:grid-cols-2">
                <div className="flex min-w-0 w-full flex-col gap-2">
                  <label className="block h-[18px] text-[12px] font-semibold leading-[18px]">Quantidade de questões</label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={buildMockCount}
                    onChange={(e) => setBuildMockCount(e.target.value === '' ? 0 : Number(e.target.value))}
                    className="w-full h-[42px] px-3 rounded-xl border font-mono-code text-[13px] leading-normal bg-transparent outline-none"
                    style={{ borderColor: 'var(--border)' }}
                  />
                  <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                    {availableQuestionCount} {availableQuestionCount === 1 ? 'questão disponível' : 'questões disponíveis'} para os filtros atuais. A disponibilidade considera o tipo de simulado selecionado.
                  </p>
                  {hasInsufficientQuestions && (
                    <p role="alert" className="text-[11.5px] rounded-lg px-3 py-2" style={{ color: 'var(--danger-ink)', backgroundColor: 'var(--danger-bg)' }}>
                      Você solicitou {Number.isFinite(requestedQuestionCount) && requestedQuestionCount > 0 ? requestedQuestionCount : 'uma quantidade inválida'}, mas há apenas {availableQuestionCount} {availableQuestionCount === 1 ? 'questão disponível' : 'questões disponíveis'}. Reduza a quantidade ou ajuste os filtros.
                    </p>
                  )}
                  <div className="flex items-center gap-1.5">
                    {[4, 8, 12, 20].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setBuildMockCount(n)}
                        className="px-2.5 py-1 rounded-full border font-mono-code text-[11px] font-semibold cursor-pointer"
                        style={{
                          backgroundColor: buildMockCount === n ? 'var(--accent)' : 'var(--bg-subtle)',
                          color: buildMockCount === n ? 'var(--accent-ink)' : 'var(--ink-secondary)',
                          borderColor: buildMockCount === n ? 'var(--accent)' : 'var(--border)',
                        }}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex min-w-0 w-full flex-col gap-2">
                  <div className="flex h-[18px] items-center justify-between gap-2">
                    <label className="text-[12px] font-semibold leading-[18px]">Tempo de prova</label>
                    <span className="font-mono-code text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                      {formatMinutes((Number(buildMockHours) || 0) * 60 + (Number(buildMockMinutes) || 0))}
                    </span>
                  </div>
                  <div className="w-full space-y-1.5">
                    <TimePicker
                      label="Duração da prova"
                      value={`${String(buildMockHours).padStart(2, '0')}:${String(buildMockMinutes).padStart(2, '0')}`}
                      maxHour={10}
                      onChange={(value) => {
                        const [hours, minutes] = value.split(':').map(Number);
                        setBuildMockHours(hours);
                        setBuildMockMinutes(minutes);
                      }}
                    />
                    <span className="text-[11px] block" style={{ color: 'var(--ink-muted)' }}>
                      Selecione as horas e os minutos no relógio analógico.
                    </span>
                  </div>
                </div>
              </div>

              {/* Opção de Visualização ao iniciar */}
              <div className="w-full min-w-0 space-y-2">
                <label className="block text-[12px] font-semibold leading-[18px]">Visualização ao iniciar</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setBuildMockFocusMode('normal')}
                    className="p-3.5 rounded-xl border text-left cursor-pointer transition-colors"
                    style={{
                      backgroundColor: buildMockFocusMode === 'normal' ? 'var(--bg-subtle)' : 'var(--bg-card)',
                      borderColor: buildMockFocusMode === 'normal' ? 'var(--ink)' : 'var(--border)',
                    }}
                  >
                    <div className="flex items-center gap-2 text-[13px] font-semibold">
                      <PanelLeftOpen className="w-4 h-4" />
                      Manter tela normal
                    </div>
                    <p className="text-[11.5px] mt-1" style={{ color: 'var(--ink-muted)' }}>
                      Menu lateral visível como já está no workspace.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBuildMockFocusMode('focus')}
                    className="p-3.5 rounded-xl border text-left cursor-pointer transition-colors"
                    style={{
                      backgroundColor: buildMockFocusMode === 'focus' ? 'var(--bg-subtle)' : 'var(--bg-card)',
                      borderColor: buildMockFocusMode === 'focus' ? 'var(--ink)' : 'var(--border)',
                    }}
                  >
                    <div className="flex items-center gap-2 text-[13px] font-semibold">
                      <PanelLeftClose className="w-4 h-4" />
                      Modo foco
                    </div>
                    <p className="text-[11.5px] mt-1" style={{ color: 'var(--ink-muted)' }}>
                      Recolhe a sidebar automaticamente para focar apenas na prova.
                    </p>
                  </button>
                </div>
              </div>

              <div className="flex w-full justify-end gap-2 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
                <button
                  onClick={() => setIsBuildMockOpen(false)}
                  className="px-4 py-2 rounded-full border text-[12.5px] cursor-pointer"
                  style={{ borderColor: 'var(--border)' }}
                >
                  Cancelar
                </button>
                <button
                  onClick={startCustomMock}
                  className="px-5 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Começar simulado
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
  );
}
