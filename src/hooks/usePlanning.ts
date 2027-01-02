import { useState, useMemo } from 'react';
import { type PlanTask, type SubTask } from '../types/index';
import { INITIAL_TASKS } from '../data/initialData';
import type { useSubjects } from './useSubjects';
import type { useUi } from './useUi';
import { readSaved } from '../utils/storage';
import { createId } from '../utils/createId';

export function usePlanning({ getSubjectStyle, notify }: Pick<ReturnType<typeof useSubjects>, 'getSubjectStyle'> & Pick<ReturnType<typeof useUi>, 'notify'>) {
  const [tasks, setTasks] = useState<PlanTask[]>(() => readSaved('tasks', INITIAL_TASKS));
  // Planejamento
  const [selectedCalDay, setSelectedCalDay] = useState(() => new Date().getDate());
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [planGranularity, setPlanGranularity] = useState<'Diário' | 'Semanal' | 'Mensal'>('Diário');
  const [planView, setPlanView] = useState<'Lista' | 'Quadro'>('Lista');
  const [showCompletedTasks, setShowCompletedTasks] = useState(false);
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskSubtasks, setNewTaskSubtasks] = useState<SubTask[]>([]);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [newTaskTime, setNewTaskTime] = useState('16:00');
  const [newTaskDate, setNewTaskDate] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });
  const [newTaskSubject, setNewTaskSubject] = useState('');
  const activeTasks = useMemo(() => tasks.filter((t) => !t.done), [tasks]);
  const completedTasks = useMemo(() => tasks.filter((t) => t.done), [tasks]);
  const completionPct = Math.round((completedTasks.length / Math.max(1, tasks.length)) * 100);
  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };
  const removeTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    notify('Tarefa excluída do planejamento');
  };
  const toggleSubtask = (taskId: string, subId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId && t.subtasks
          ? {
              ...t,
              subtasks: t.subtasks.map((s) => (s.id === subId ? { ...s, done: !s.done } : s)),
            }
          : t
      )
    );
  };
  const openNewTask = (date = newTaskDate) => {
    setEditingTaskId(null);
    setNewTaskTitle('');
    setNewTaskDescription('');
    setNewTaskSubtasks([]);
    setNewTaskTime('16:00');
    setNewTaskDate(date);
    setNewTaskSubject('');
    setIsNewTaskOpen(true);
  };
  const startEditingTask = (task: PlanTask) => {
    setEditingTaskId(task.id);
    setNewTaskTitle(task.title);
    setNewTaskDescription(task.description ?? '');
    setNewTaskSubtasks((task.subtasks || []).map((subtask) => ({ ...subtask })));
    setNewTaskTime(task.time);
    setNewTaskDate(task.date ?? '');
    setNewTaskSubject(task.subject);
    setIsNewTaskOpen(true);
  };
  const closeTaskModal = () => {
    setIsNewTaskOpen(false);
    setEditingTaskId(null);
  };
  const saveTask = () => {
    if (!newTaskTitle.trim()) return;
    const subj = getSubjectStyle(newTaskSubject);
    const wasEditing = Boolean(editingTaskId);
    setTasks((prev) => {
      if (editingTaskId) {
        return prev.map((task) => {
          if (task.id !== editingTaskId) return task;
          const keepTopic = task.subject === subj.name && subj.topics.includes(task.topic);
          const topic = keepTopic ? task.topic : subj.topics[0] || 'Geral';
          return {
            ...task,
            title: newTaskTitle.trim(),
            description: newTaskDescription.trim() || undefined,
            subtasks: newTaskSubtasks.length ? newTaskSubtasks : undefined,
            time: newTaskTime,
            date: newTaskDate || undefined,
            subject: subj.name,
            topic,
            subjectId: subj.id === 'unassigned' ? undefined : subj.id,
            topicId: subj.topicRecords?.find((item) => item.name === topic)?.id,
          };
        });
      }
      const topic = subj.topics[0] || 'Geral';
      return [{
        id: createId(),
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim() || undefined,
        subtasks: newTaskSubtasks.length ? newTaskSubtasks : undefined,
        time: newTaskTime,
        date: newTaskDate || undefined,
        subject: subj.name,
        topic,
        subjectId: subj.id === 'unassigned' ? undefined : subj.id,
        topicId: subj.topicRecords?.find((item) => item.name === topic)?.id,
        done: false,
      }, ...prev];
    });
    setNewTaskTitle('');
    setNewTaskDescription('');
    setNewTaskSubtasks([]);
    setEditingTaskId(null);
    setIsNewTaskOpen(false);
    notify(wasEditing ? 'Tarefa atualizada' : 'Tarefa adicionada ao planejamento');
  };

  return { tasks, setTasks, selectedCalDay, setSelectedCalDay, calendarMonth, setCalendarMonth, planGranularity, setPlanGranularity, planView, setPlanView, showCompletedTasks, setShowCompletedTasks, isNewTaskOpen, setIsNewTaskOpen, newTaskTitle, setNewTaskTitle, newTaskDescription, setNewTaskDescription, newTaskSubtasks, setNewTaskSubtasks, editingTaskId, newTaskTime, setNewTaskTime, newTaskDate, setNewTaskDate, newTaskSubject, setNewTaskSubject, activeTasks, completedTasks, completionPct, toggleTask, toggleSubtask, removeTask, openNewTask, startEditingTask, closeTaskModal, saveTask };
}
