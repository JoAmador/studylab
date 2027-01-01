import { useState, useMemo } from 'react';
import { type ErrorNote } from '../types/index';
import { INITIAL_ERRORS } from '../data/initialData';
import type { useSubjects } from './useSubjects';
import type { useUi } from './useUi';
import { readSaved } from '../utils/storage';
import { formatDayMonth } from '../utils/date';
import { createId } from '../utils/createId';
import { groupSubjectsByName } from '../domain/subjects';

export function useErrors({ subjects, getSubjectStyle, notify }: Pick<ReturnType<typeof useSubjects>, 'subjects' | 'getSubjectStyle'> & Pick<ReturnType<typeof useUi>, 'notify'>) {
  const [errors, setErrors] = useState<ErrorNote[]>(() => readSaved('errors', INITIAL_ERRORS));
  // Caderno de Erros
  const [errorTab, setErrorTab] = useState<'Todas' | 'Hoje' | 'Agendadas'>('Todas');
  const [errorSubjectFilter, setErrorSubjectFilter] = useState<string>('Todas');
  const [errorSearch, setErrorSearch] = useState('');
  const [selectedErrorId, setSelectedErrorId] = useState<string>('e-1');
  // Modal: Novo erro (Caderno de erros)
  const [isNewErrorOpen, setIsNewErrorOpen] = useState(false);
  const [newErrTitle, setNewErrTitle] = useState('');
  const [newErrSubject, setNewErrSubject] = useState('');
  const [newErrTag, setNewErrTag] = useState<'Interpretação' | 'Conceito' | 'Cálculo' | 'Diretriz'>('Conceito');
  const [newErrWhere, setNewErrWhere] = useState('');
  const [newErrNote, setNewErrNote] = useState('');
  const filteredErrors = useMemo(() => {
    return errors.filter((e) => {
      if (errorTab === 'Hoje' && !e.dueToday) return false;
      if (errorTab === 'Agendadas' && e.dueToday) return false;
      if (errorSubjectFilter !== 'Todas') {
        const selectedGroup = groupSubjectsByName(subjects).find(
          (group) => group.subject.name.trim().toLocaleLowerCase() === errorSubjectFilter.trim().toLocaleLowerCase()
        );
        const matchesSubject = selectedGroup && e.subjectId
          ? selectedGroup.ids.includes(e.subjectId)
          : e.subject.trim().toLocaleLowerCase() === errorSubjectFilter.trim().toLocaleLowerCase();
        if (!matchesSubject) return false;
      }
      if (
        errorSearch.trim() &&
        ![
          e.title,
          e.subject,
          e.topic,
          e.refLabel,
          e.tag,
          e.note,
          e.whereIMissed,
        ].some((value) => value.toLowerCase().includes(errorSearch.trim().toLowerCase()))
      ) {
        return false;
      }
      return true;
    });
  }, [errors, subjects, errorTab, errorSubjectFilter, errorSearch]);
  const selectedError = useMemo(
    () => filteredErrors.find((e) => e.id === selectedErrorId) || filteredErrors[0] || null,
    [errors, selectedErrorId, filteredErrors]
  );
  const otherErrorsSameSubject = useMemo(
    () => errors.filter((e) => e.id !== selectedError?.id && (selectedError?.subjectId && e.subjectId ? e.subjectId === selectedError.subjectId : e.subject === selectedError?.subject)),
    [errors, selectedError]
  );
  const addManualError = () => {
    if (!newErrTitle.trim()) return;
    const subj = getSubjectStyle(newErrSubject);
    const now = new Date();
    const dateStr = formatDayMonth(now);
    const created: ErrorNote = {
      id: createId(),
      subject: subj.name,
      topic: subj.topics[0] || 'Geral',
      subjectId: subj.id === 'unassigned' ? undefined : subj.id,
      topicId: subj.topicRecords?.find((topic) => topic.name === (subj.topics[0] || 'Geral'))?.id,
      refLabel: 'Registro manual',
      title: newErrTitle.trim(),
      tag: newErrTag,
      dueToday: true,
      reviewed: false,
      scheduledLabel: 'Revisar hoje',
      date: dateStr,
      accuracyLabel: 'Novo',
      whereIMissed: newErrWhere.trim() || 'Revisar enunciado e alternativas.',
      note: newErrNote.trim() || 'Fixar conceito e refazer questão semelhante.',
    };
    setErrors((prev) => [created, ...prev]);
    setSelectedErrorId(created.id);
    setNewErrTitle('');
    setNewErrWhere('');
    setNewErrNote('');
    setIsNewErrorOpen(false);
    notify('Novo erro adicionado ao caderno');
  };

  return { errors, setErrors, errorTab, setErrorTab, errorSubjectFilter, setErrorSubjectFilter, errorSearch, setErrorSearch, selectedErrorId, setSelectedErrorId, isNewErrorOpen, setIsNewErrorOpen, newErrTitle, setNewErrTitle, newErrSubject, setNewErrSubject, newErrTag, setNewErrTag, newErrWhere, setNewErrWhere, newErrNote, setNewErrNote, filteredErrors, selectedError, otherErrorsSameSubject, addManualError };
}
