import { useState, useRef, useMemo, useEffect } from 'react';
import { type MockRun, type ActiveMockSession, type MockSessionResult, type Question, type MockSubjectScore, type ErrorNote, type ReviewHistory } from '../types/index';
import { INITIAL_MOCKS } from '../data/initialData';
import type { useSubjects } from './useSubjects';
import type { useUi } from './useUi';
import type { useErrors } from './useErrors';
import { readSaved } from '../utils/storage';
import { formatDayMonth } from '../utils/date';
import { createId } from '../utils/createId';

export function useMocks({ subjects, questions, setSidebarOpen, setScreen, notify, screen, isCmdOpen, setErrors, setReviewHistory }: Pick<ReturnType<typeof useSubjects>, 'subjects' | 'questions'> & Pick<ReturnType<typeof useUi>, 'setSidebarOpen' | 'setScreen' | 'notify' | 'screen' | 'isCmdOpen'> & Pick<ReturnType<typeof useErrors>, 'setErrors'> & { setReviewHistory: (updater: ReviewHistory[] | ((previous: ReviewHistory[]) => ReviewHistory[])) => void }) {
  const [mocks, setMocks] = useState<MockRun[]>(() => readSaved('mocks', INITIAL_MOCKS));
  const [selectedMockId, setSelectedMockId] = useState<string>('SIM-02');
  const [newMockCategory, setNewMockCategory] = useState<'ENEM' | 'ENARE' | 'Residência' | 'Outro'>('Outro');
  const [newMockBanca, setNewMockBanca] = useState('');
  // Simulados: modal de registrar resultado manualmente
  const [isNewMockOpen, setIsNewMockOpen] = useState(false);
  const [newMockTitle, setNewMockTitle] = useState('');
  const [newMockCorrect, setNewMockCorrect] = useState(0);
  const [newMockTotal, setNewMockTotal] = useState(0);
  const [newMockDuration, setNewMockDuration] = useState(0);
  // Simulados: modal de CRIAR SIMULADO PERSONALIZADO
  const [isBuildMockOpen, setIsBuildMockOpen] = useState(false);
  const [buildMockTitle, setBuildMockTitle] = useState('Simulado personalizado');
  const [buildMockSubjects, setBuildMockSubjects] = useState<string[]>(() =>
    subjects.filter((subject) => !subject.archivedAt).map((subject) => subject.name)
  );
  const [buildMockTopics, setBuildMockTopics] = useState<string[]>([]);
  const [buildMockCount, setBuildMockCount] = useState('');
  const [buildMockQuestionType, setBuildMockQuestionType] = useState<'mixed' | 'multiple-choice' | 'flashcard'>('mixed');
  const [buildMockHours, setBuildMockHours] = useState(0);
  const [buildMockMinutes, setBuildMockMinutes] = useState(40);
  const [buildMockFocusMode, setBuildMockFocusMode] = useState<'normal' | 'focus'>('focus');
  // Simulados: sessão ativa e resultado final
  const [activeMock, setActiveMock] = useState<ActiveMockSession | null>(() => readSaved<ActiveMockSession | null>('activeMock', null));
  const [mockResult, setMockResult] = useState<MockSessionResult | null>(() => readSaved<MockSessionResult | null>('mockResult', null));
  const [sentErrorIds, setSentErrorIds] = useState<string[]>(() => readSaved<string[]>('sentErrorIds', []));
  const finishRef = useRef<() => void>(() => {});

  // Mantém a seleção do construtor sincronizada com o cadastro atual.
  useEffect(() => {
    const currentSubjects = new Set(subjects.filter((subject) => !subject.archivedAt).map((subject) => subject.name));
    setBuildMockSubjects((prev) => {
      const next = prev.filter((name) => currentSubjects.has(name));
      return next.length === prev.length ? prev : next;
    });
  }, [subjects]);

  // Assuntos disponíveis com base nas matérias selecionadas no construtor
  const availableBuildTopics = useMemo(() => {
    const list: { subject: string; topic: string; pillBg: string; pillInk: string }[] = [];
    subjects
      .filter((s) => buildMockSubjects.includes(s.name))
      .forEach((s) => {
        s.topics.forEach((t) => {
          list.push({ subject: s.name, topic: t, pillBg: s.pillBg, pillInk: s.pillInk });
        });
      });
    return list;
  }, [subjects, buildMockSubjects]);
  const selectedMock = useMemo(
    () => mocks.find((m) => m.id === selectedMockId) || mocks.find((m) => m.status === 'done') || mocks[0],
    [mocks, selectedMockId]
  );
  const doneMocks = useMemo(() => mocks.filter((m) => m.status === 'done'), [mocks]);
  const avgMockPct = useMemo(() => {
    if (doneMocks.length === 0) return 0;
    return (doneMocks.reduce((a, b) => a + b.pct, 0) / doneMocks.length).toFixed(1).replace('.', ',');
  }, [doneMocks]);
  // =========================================================================
  // LÓGICA DO SIMULADO PERSONALIZADO (CRIAÇÃO, EXECUÇÃO, RESULTADO)
  // =========================================================================
  const toggleBuildSubject = (name: string) => {
    setBuildMockSubjects((prev) => {
      const next = prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name];
      const validTopics = [...new Set(
        subjects.filter((subject) => next.includes(subject.name)).flatMap((subject) => subject.topics)
      )];
      setBuildMockTopics((currentTopics) => {
        // Uma lista vazia representa "todos os assuntos". Nesse caso, mantém esse comportamento
        // e inclui também os assuntos da matéria que acabou de ser selecionada.
        const wasAllSelected = currentTopics.length === 0 || currentTopics.every((topic) => {
          const previousValidTopics = subjects
            .filter((subject) => prev.includes(subject.name))
            .flatMap((subject) => subject.topics);
          return previousValidTopics.includes(topic);
        });
        return wasAllSelected ? validTopics : currentTopics.filter((topic) => validTopics.includes(topic));
      });
      return next;
    });
  };
  const toggleBuildTopic = (topic: string) => {
    setBuildMockTopics((prev) => {
      // Lista vazia significa todos os assuntos; ao clicar em um deles,
      // inicia a seleção completa e remove somente o assunto clicado.
      if (prev.length === 0) {
        const allTopics = [...new Set(
          subjects
            .filter((subject) => buildMockSubjects.includes(subject.name))
            .flatMap((subject) => subject.topics)
        )];
        return allTopics.filter((item) => item !== topic);
      }
      return prev.includes(topic)
        ? prev.filter((item) => item !== topic)
        : [...prev, topic];
    });
  };
  const startCustomMock = () => {
    const requestedCount = Math.floor(Number(buildMockCount));
    if (!Number.isFinite(requestedCount) || requestedCount < 1) {
      notify('Informe uma quantidade válida de questões (mínimo: 1).');
      return;
    }
    const totalSec = Math.max(60, (Number(buildMockHours) || 0) * 3600 + (Number(buildMockMinutes) || 0) * 60);

    // Apenas matérias ainda cadastradas e explicitamente selecionadas podem entrar no simulado.
    const selectedSubjectRecords = subjects.filter(
      (subject) => !subject.archivedAt && buildMockSubjects.includes(subject.name)
    );
    const selectedSubjects = new Set(selectedSubjectRecords.map((subject) => subject.name));
    const selectedSubjectIds = new Set(selectedSubjectRecords.map((subject) => subject.id));
    const selectedTopicIds = new Set(
      selectedSubjectRecords
        .flatMap((subject) => subject.topicRecords || [])
        .filter((topic) => buildMockTopics.includes(topic.name))
        .map((topic) => topic.id)
    );

    if (selectedSubjectIds.size === 0) {
      notify('Selecione ao menos uma matéria cadastrada para criar o simulado.');
      return;
    }

    const pool = questions.filter((q) => {
      const questionType = q.type || 'multiple-choice';
      const matchType = buildMockQuestionType === 'mixed' ||
        (buildMockQuestionType === 'flashcard' && questionType === 'flashcard') ||
        (buildMockQuestionType === 'multiple-choice' && questionType !== 'flashcard');
      const matchSubject = q.subjectId
        ? selectedSubjectIds.has(q.subjectId)
        : selectedSubjects.has(q.subject);
      const matchTopic = buildMockTopics.length === 0 || (q.topicId
        ? selectedTopicIds.has(q.topicId)
        : buildMockTopics.includes(q.topic));
      return matchType && matchSubject && matchTopic;
    });

    if (pool.length < requestedCount) {
      notify(`Você solicitou ${requestedCount} questões, mas há apenas ${pool.length} disponíveis com os filtros selecionados. Ajuste os filtros ou a quantidade.`);
      return;
    }

    // Embaralha as questões com Fisher-Yates e seleciona sem reposição.
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const generated = shuffled.slice(0, requestedCount);

    // Evita repetir exatamente o mesmo início do último simulado concluído,
    // quando há questões suficientes para variar a sequência.
    const previousFirstTwo = mockResult?.questions.slice(0, 2).map((question) => question.id);
    if (
      generated.length > 2 &&
      previousFirstTwo?.length === 2 &&
      generated[0].id === previousFirstTwo[0] &&
      generated[1].id === previousFirstTwo[1]
    ) {
      [generated[0], generated[2]] = [generated[2], generated[0]];
    }

    // Embaralha também as alternativas de cada questão, recalculando o índice
    // da resposta correta para manter a correção e a pontuação consistentes.
    const randomizedQuestions = generated.map((question) => {
      if (question.type === 'flashcard' || question.options.length < 2) return question;

      const options = question.options.map((text, originalIndex) => ({ text, originalIndex }));
      for (let i = options.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [options[i], options[j]] = [options[j], options[i]];
      }

      return {
        ...question,
        options: options.map((option) => option.text),
        correct: options.findIndex((option) => option.originalIndex === question.correct),
      };
    });

    setActiveMock({
      title: buildMockTitle.trim() || 'Simulado personalizado',
      questions: randomizedQuestions,
      answers: {},
      revealed: [],
      flagged: [],
      eliminated: {},
      paused: false,
      currentIdx: 0,
      totalSec,
      remainingSec: totalSec,
      startedAt: Date.now(),
    });

    setMockResult(null);
    setSentErrorIds([]);
    setSidebarOpen(buildMockFocusMode === 'normal');
    setIsBuildMockOpen(false);
    setScreen('mock-runner');
  };
  const finishCustomMock = () => {
    if (!activeMock) return;
    const total = activeMock.questions.length;
    let correct = 0;
    let wrong = 0;
    let blank = 0;
    const subjMap: Record<string, { subject: string; subjectId?: string; correct: number; total: number }> = {};

    activeMock.questions.forEach((q, idx) => {
      const subjectKey = q.subjectId || q.subject;
      if (!subjMap[subjectKey]) subjMap[subjectKey] = { subject: q.subject, subjectId: q.subjectId, correct: 0, total: 0 };
      subjMap[subjectKey].total += 1;

      const userAns = activeMock.answers[idx];
      if (userAns === undefined) {
        blank += 1;
      } else if (q.type === 'flashcard' ? userAns === 1 : userAns === q.correct) {
        correct += 1;
        subjMap[subjectKey].correct += 1;
      } else {
        wrong += 1;
      }
    });

    const elapsedSec = Math.max(1, activeMock.totalSec - activeMock.remainingSec);
    const durationMin = Math.max(1, Math.round(elapsedSec / 60));
    const pct = Number(((correct / Math.max(1, total)) * 100).toFixed(1));
    const now = new Date();
    const dateStr = formatDayMonth(now);
    const newId = createId('SIM');

    const bySubject: MockSubjectScore[] = Object.values(subjMap).map((value) => ({
      subject: value.subject,
      subjectId: value.subjectId,
      correct: value.correct,
      total: value.total,
    }));

    const resultObj: MockSessionResult = {
      id: newId,
      title: activeMock.title,
      date: dateStr,
      correct,
      wrong,
      blank,
      total,
      pct,
      durationSec: elapsedSec,
      bySubject,
      questions: activeMock.questions,
      answers: activeMock.answers,
    };

    const mockRunRecord: MockRun = {
      id: newId,
      date: dateStr,
      createdAt: now.toISOString(),
      title: activeMock.title,
      banca: 'Personalizado',
      category: 'Personalizado',
      correct,
      total,
      pct,
      delta: doneMocks.length ? Number((pct - doneMocks[0].pct).toFixed(1)) : undefined,
      durationMin,
      status: 'done',
      bySubject,
    };

    const mockHistory: ReviewHistory[] = activeMock.questions.map((question, index) => {
      const answer = activeMock.answers[index];
      const wasCorrect = answer !== undefined && (question.type === 'flashcard' ? answer === 1 : answer === question.correct);
      return {
        id: `MOCK-${newId}-${question.id}-${index}`,
        questionId: question.id,
        subject: question.subject,
        topic: question.topic,
        subjectId: question.subjectId,
        topicId: question.topicId,
        reviewedAt: now.toISOString(),
        correct: wasCorrect,
        grade: wasCorrect ? 'Good' : 'Again',
        source: 'mock',
        userAnswer: answer,
      };
    });
    setReviewHistory((previous) => [...mockHistory, ...previous]);
    setMocks((prev) => [mockRunRecord, ...prev]);
    setSelectedMockId(newId);
    setMockResult(resultObj);
    setActiveMock(null);
    setScreen('mock-result');
    notify(`Simulado finalizado: ${correct}/${total} (${pct.toString().replace('.', ',')}%)`);
  };
  finishRef.current = finishCustomMock;
  // Cronômetro regressivo do simulado em andamento
  useEffect(() => {
    if (screen !== 'mock-runner' || !activeMock || activeMock.paused) return;
    const interval = setInterval(() => {
      setActiveMock((prev) => {
        if (!prev || prev.paused) return prev;
        if (prev.remainingSec <= 0) return prev;
        return { ...prev, remainingSec: prev.remainingSec - 1 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [screen, activeMock !== null, activeMock?.paused]);
  useEffect(() => {
    if (activeMock?.remainingSec === 0) finishRef.current();
  }, [activeMock?.remainingSec]);
  // Atalhos de teclado durante a resolução do simulado
  useEffect(() => {
    if (screen !== 'mock-runner' || !activeMock) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || isCmdOpen) return;
      const k = e.key.toLowerCase();
      const map: Record<string, number> = { a: 0, b: 1, c: 2, d: 3, e: 4, '1': 0, '2': 1, '3': 2, '4': 3, '5': 4 };
      if (k in map) {
        setActiveMock((prev) => {
          if (!prev || prev.questions[prev.currentIdx].type === 'flashcard') return prev;
          return { ...prev, answers: { ...prev.answers, [prev.currentIdx]: map[k] } };
        });
      } else if (k === 'y' || k === 'n') {
        setActiveMock((prev) => {
          if (!prev || prev.questions[prev.currentIdx].type !== 'flashcard' || !prev.revealed?.includes(prev.currentIdx)) return prev;
          return { ...prev, answers: { ...prev.answers, [prev.currentIdx]: k === 'y' ? 1 : 0 } };
        });
      } else if (e.key === 'ArrowRight') {
        setActiveMock((prev) =>
          prev ? { ...prev, currentIdx: Math.min(prev.questions.length - 1, prev.currentIdx + 1) } : prev
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveMock((prev) =>
          prev ? { ...prev, currentIdx: Math.max(0, prev.currentIdx - 1) } : prev
        );
      } else if (k === 'f') {
        setActiveMock((prev) => {
          if (!prev) return prev;
          const exists = prev.flagged.includes(prev.currentIdx);
          return {
            ...prev,
            flagged: exists
              ? prev.flagged.filter((i) => i !== prev.currentIdx)
              : [...prev.flagged, prev.currentIdx],
          };
        });
      } else if (e.key === 'Enter') {
        setActiveMock((prev) =>
          prev && prev.currentIdx < prev.questions.length - 1
            ? { ...prev, currentIdx: prev.currentIdx + 1 }
            : prev
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, activeMock !== null, isCmdOpen]);
  const sendQuestionToErrors = (q: Question, idx: number, userAns: number | undefined, silent = false) => {
    const key = `${mockResult?.id || 'M'}-${q.id}-${idx}`;
    if (sentErrorIds.includes(key)) return;
    const now = new Date();
    const dateStr = formatDayMonth(now);
    const note: ErrorNote = {
      id: createId('e'),
      questionId: q.id,
      subject: q.subject,
      topic: q.topic,
      subjectId: q.subjectId,
      topicId: q.topicId,
      refLabel: `${mockResult?.title || 'Simulado'} · Q${idx + 1}`,
      title: q.statement.length > 42 ? `${q.statement.slice(0, 42)}…` : q.statement,
      tag: 'Conceito',
      dueToday: true,
      reviewed: false,
      scheduledLabel: 'Revisar hoje',
      date: dateStr,
      accuracyLabel: 'Simulado',
      whereIMissed:
        userAns === undefined
          ? 'Deixei a questão em branco no simulado.'
          : q.type === 'flashcard'
            ? 'Não consegui lembrar a resposta do flashcard.'
            : `Marquei "${['A', 'B', 'C', 'D', 'E'][userAns]}) ${q.options[userAns]}".`,
      note: q.rationale,
    };
    setErrors((prev) => [note, ...prev]);
    setSentErrorIds((prev) => [...prev, key]);
    if (!silent) notify('Erro enviado para o Caderno de Erros');
  };
  const toggleFlagQuestion = () => {
    setActiveMock((prev) => {
      if (!prev) return prev;
      const exists = prev.flagged.includes(prev.currentIdx);
      return {
        ...prev,
        flagged: exists
          ? prev.flagged.filter((i) => i !== prev.currentIdx)
          : [...prev.flagged, prev.currentIdx],
      };
    });
  };
  const toggleEliminateOption = (optIdx: number) => {
    setActiveMock((prev) => {
      if (!prev) return prev;
      const list = prev.eliminated[prev.currentIdx] || [];
      const next = list.includes(optIdx) ? list.filter((i) => i !== optIdx) : [...list, optIdx];
      return {
        ...prev,
        eliminated: { ...prev.eliminated, [prev.currentIdx]: next },
      };
    });
  };
  const renameMock = (id: string, title: string) => {
    const normalizedTitle = title.trim();
    if (!normalizedTitle) {
      notify('Informe um nome para o simulado.');
      return;
    }
    setMocks((prev) => prev.map((mock) => mock.id === id ? { ...mock, title: normalizedTitle } : mock));
    setMockResult((prev) => prev?.id === id ? { ...prev, title: normalizedTitle } : prev);
    notify('Nome do simulado atualizado.');
  };
  const deleteMock = (id: string) => {
    const remainingMocks = mocks.filter((mock) => mock.id !== id);
    setMocks(remainingMocks);
    if (selectedMockId === id) {
      setSelectedMockId(remainingMocks.find((mock) => mock.status === 'done')?.id || remainingMocks[0]?.id || '');
    }
    setMockResult((prev) => prev?.id === id ? null : prev);
    notify('Simulado excluído.');
  };
  const addMockRun = () => {
    const pct = Number(((newMockCorrect / Math.max(1, newMockTotal)) * 100).toFixed(1));
    const created: MockRun = {
      id: createId('SIM'),
      date: formatDayMonth(new Date()),
      createdAt: new Date().toISOString(),
      title: newMockTitle.trim() || 'Simulado registrado',
      banca: newMockBanca.trim() || 'Não informada',
      category: newMockCategory,
      correct: newMockCorrect,
      total: newMockTotal,
      pct,
      delta: doneMocks.length ? Number((pct - doneMocks[0].pct).toFixed(1)) : undefined,
      durationMin: newMockDuration,
      status: 'done',
      bySubject: [],
    };
    setMocks((prev) => [created, ...prev]);
    setSelectedMockId(created.id);
    setIsNewMockOpen(false);
    notify(`Simulado registrado: ${pct.toString().replace('.', ',')}%`);
  };
  // Métricas derivadas para o painel de Estatísticas
  const totalMockMinutes = useMemo(
    () => doneMocks.reduce((acc, m) => acc + m.durationMin, 0),
    [doneMocks]
  );
  const mockTrendPoints = useMemo(() => {
    const ordered = [...doneMocks].reverse();
    if (ordered.length === 0) return [];
    const maxW = 460;
    const step = ordered.length > 1 ? maxW / (ordered.length - 1) : 0;
    return ordered.map((m, i) => ({
      date: m.date,
      title: m.title,
      pct: m.pct,
      x: 20 + i * step,
      y: Math.round(110 - (m.pct / 100) * 90),
    }));
  }, [doneMocks]);

  return { mocks, setMocks, selectedMockId, setSelectedMockId, newMockCategory, setNewMockCategory, newMockBanca, setNewMockBanca, isNewMockOpen, setIsNewMockOpen, newMockTitle, setNewMockTitle, newMockCorrect, setNewMockCorrect, newMockTotal, setNewMockTotal, newMockDuration, setNewMockDuration, isBuildMockOpen, setIsBuildMockOpen, buildMockTitle, setBuildMockTitle, buildMockSubjects, setBuildMockSubjects, buildMockTopics, setBuildMockTopics, buildMockCount, setBuildMockCount, buildMockQuestionType, setBuildMockQuestionType, buildMockHours, setBuildMockHours, buildMockMinutes, setBuildMockMinutes, buildMockFocusMode, setBuildMockFocusMode, activeMock, setActiveMock, mockResult, setMockResult, sentErrorIds, setSentErrorIds, availableBuildTopics, selectedMock, doneMocks, avgMockPct, toggleBuildSubject, toggleBuildTopic, startCustomMock, finishCustomMock, sendQuestionToErrors, toggleFlagQuestion, toggleEliminateOption, addMockRun, renameMock, deleteMock, totalMockMinutes, mockTrendPoints };
}
