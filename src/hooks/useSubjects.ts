import { useState } from 'react';
import { type Subject, type Question } from '../types/index';
import { INITIAL_SUBJECTS, INITIAL_QUESTIONS } from '../data/initialData';
import { SUBJECT_COLOR_PALETTE } from '../data/constants';
import type { useUi } from './useUi';
import { readSaved } from '../utils/storage';
import { archiveSubject } from '../domain/subjects';
import { createId } from '../utils/createId';

export function useSubjects({ notify }: Pick<ReturnType<typeof useUi>, 'notify'>) {
  // Estados principais
  const [subjects, setSubjects] = useState<Subject[]>(() => readSaved('subjects', INITIAL_SUBJECTS));
  const [questions, setQuestions] = useState<Question[]>(() => readSaved('questions', INITIAL_QUESTIONS));
  const [isNewQuestionOpen, setIsNewQuestionOpen] = useState(false);
  // Nova matéria / assuntos
  const [isNewSubjOpen, setIsNewSubjOpen] = useState(false);
  const [newSubjName, setNewSubjName] = useState('');
  const [newSubjTopics, setNewSubjTopics] = useState('');
  const [newSubjColorId, setNewSubjColorId] = useState('blue');
  const [topicInputs, setTopicInputs] = useState<Record<string, string>>({});
  // Helpers
  const getSubjectStyle = (name: string) =>
    subjects.find((s) => s.name === name) ||
    INITIAL_SUBJECTS.find((s) => s.name === name) || {
      id: 'unassigned',
      name,
      color: '#94A3B8',
      pillBg: '#F1F5F9',
      pillInk: '#475569',
      weight: 0,
      weeklyTarget: 0,
      topics: [],
    };
  const removeSubject = (subjectId: string) => {
    setSubjects((prev) => archiveSubject(prev, subjectId));
    notify('Matéria arquivada. Questões e histórico foram preservados.');
  };
  const addSubject = () => {
    const normalizedName = newSubjName.trim().toLocaleLowerCase();
    if (!normalizedName) return;
    const alreadyExists = subjects.some((subject) =>
      !subject.archivedAt && subject.name.trim().toLocaleLowerCase() === normalizedName
    );
    if (alreadyExists) {
      notify('Já existe uma matéria ativa com esse nome.');
      return;
    }
    const pick =
      SUBJECT_COLOR_PALETTE.find((c) => c.id === newSubjColorId) || SUBJECT_COLOR_PALETTE[0];
    const subjectId = createId();
    const topics = [...new Set(newSubjTopics.split(',').map((topic) => topic.trim()).filter(Boolean))];
    const topicRecords = topics.map((name) => ({ id: createId(), name }));
    setSubjects((prev) => [
      ...prev,
      {
        id: subjectId,
        name: newSubjName.trim(),
        color: pick.color,
        pillBg: pick.pillBg,
        pillInk: pick.pillInk,
        weight: 15,
        weeklyTarget: 20,
        topics,
        topicRecords,
      },
    ]);
    setNewSubjName('');
    setNewSubjTopics('');
    setNewSubjColorId('blue');
    setIsNewSubjOpen(false);
    notify('Matéria cadastrada com sucesso');
  };
  const addQuestion = (input: Omit<Question, 'id'>) => {
    const subject = subjects.find((item) => item.name === input.subject && !item.archivedAt);
    if (!subject) {
      notify('Cadastre ou selecione uma matéria válida antes de criar a questão.');
      return false;
    }
    const topic = input.topic.trim();
    if (!topic) {
      notify('Informe o assunto da questão.');
      return false;
    }
    let topicRecord = (subject.topicRecords || []).find((item) => item.name.toLowerCase() === topic.toLowerCase());
    if (!topicRecord) topicRecord = { id: createId(), name: topic };
    if (!subject.topics.some((name) => name.toLowerCase() === topic.toLowerCase()) ||
        !(subject.topicRecords || []).some((item) => item.id === topicRecord!.id)) {
      setSubjects((prev) => prev.map((item) =>
        item.id === subject.id
          ? {
              ...item,
              topics: item.topics.some((name) => name.toLowerCase() === topic.toLowerCase()) ? item.topics : [...item.topics, topic],
              topicRecords: (item.topicRecords || []).some((record) => record.id === topicRecord!.id)
                ? item.topicRecords
                : [...(item.topicRecords || []), topicRecord!],
            }
          : item
      ));
    }
    const created: Question = { ...input, id: createId(), topic, subjectId: subject.id, topicId: topicRecord.id };
    setQuestions((prev) => [created, ...prev]);
    notify('Questão cadastrada com sucesso');
    return true;
  };
  const addTopicToSubject = (subjectId: string) => {
    const raw = (topicInputs[subjectId] || '').trim();
    if (!raw) return;
    const existingTopic = subjects.find((subject) => subject.id === subjectId)?.topicRecords?.find((topic) => topic.name.toLowerCase() === raw.toLowerCase());
    const topicRecord = existingTopic || { id: createId(), name: raw };
    setSubjects((prev) =>
      prev.map((s) => {
        if (s.id !== subjectId) return s;
        const alreadyActive = s.topics.some((topic) => topic.toLowerCase() === raw.toLowerCase());
        const alreadyRegistered = (s.topicRecords || []).some((topic) => topic.id === topicRecord.id);
        if (alreadyActive && alreadyRegistered) return s;
        return {
          ...s,
          topics: alreadyActive ? s.topics : [...s.topics, raw],
          topicRecords: alreadyRegistered ? s.topicRecords : [...(s.topicRecords || []), topicRecord],
        };
      })
    );
    setTopicInputs((prev) => ({ ...prev, [subjectId]: '' }));
    notify(`Assunto "${raw}" adicionado`);
  };
  const removeTopicFromSubject = (subjectId: string, topicToRemove: string) => {
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              // Mantém o registro histórico para que questões e revisões não percam a referência.
              topics: s.topics.filter((t) => t !== topicToRemove),
            }
          : s
      )
    );
  };

  return { subjects, setSubjects, questions, setQuestions, isNewQuestionOpen, setIsNewQuestionOpen, addQuestion, isNewSubjOpen, setIsNewSubjOpen, newSubjName, setNewSubjName, newSubjTopics, setNewSubjTopics, newSubjColorId, setNewSubjColorId, topicInputs, setTopicInputs, getSubjectStyle, addSubject, addTopicToSubject, removeTopicFromSubject, removeSubject };
}
