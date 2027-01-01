import { useEffect, useRef, useSyncExternalStore } from 'react';
import { clearWorkspace, getSaveStatus, retryWorkspaceSave, saveWorkspace, subscribeToSaveStatus } from '../utils/storage';
import { INITIAL_SUBJECTS, INITIAL_TASKS, INITIAL_MOCKS, INITIAL_ERRORS } from '../data/initialData';
import { useUi } from '../hooks/useUi';
import { useAccount } from '../hooks/useAccount';
import { useSubjects } from '../hooks/useSubjects';
import { usePlanning } from '../hooks/usePlanning';
import { useErrors } from '../hooks/useErrors';
import { useMocks } from '../hooks/useMocks';
import { useStudio } from '../hooks/useStudio';
import { useStats } from '../hooks/useStats';

/** Junta os hooks de cada domínio e cuida da persistência. */
export function useWorkspaceController() {
  const saveStatus = useSyncExternalStore(subscribeToSaveStatus, getSaveStatus, getSaveStatus);
  const resetNotificationPending = useRef(false);
  const uiState = useUi();
  const accountState = useAccount({ notify: uiState.notify, setScreen: uiState.setScreen });
  const subjectsState = useSubjects({ notify: uiState.notify });
  const planningState = usePlanning({ getSubjectStyle: subjectsState.getSubjectStyle, notify: uiState.notify });
  const errorsState = useErrors({ getSubjectStyle: subjectsState.getSubjectStyle, notify: uiState.notify });

  const studioState = useStudio({ questions: subjectsState.questions, setQuestions: subjectsState.setQuestions, fsrsRetention: accountState.fsrsRetention });
  const mocksState = useMocks({ subjects: subjectsState.subjects, questions: subjectsState.questions, setSidebarOpen: uiState.setSidebarOpen, setScreen: uiState.setScreen, notify: uiState.notify, screen: uiState.screen, isCmdOpen: uiState.isCmdOpen, setErrors: errorsState.setErrors, setReviewHistory: studioState.setReviewHistory });
  const statsState = useStats({ subjects: subjectsState.subjects, errors: errorsState.errors, questions: subjectsState.questions, reviewHistory: studioState.reviewHistory });

  const all = { ...uiState, ...accountState, ...subjectsState, ...planningState, ...errorsState, ...mocksState, ...studioState, ...statsState };
  const { theme, screen, isAuthenticated, profileName, profileEmail, profileGoal, fsrsRetention, defaultMockDuration, defaultMockFocus, enableSounds, subjects, questions, tasks, mocks, errors, activeMock, mockResult, sentErrorIds, setIsAuthenticated, setActiveMock, setMockResult, setSentErrorIds, notify, setTheme, setSubjects, setQuestions, setTasks, setMocks, setErrors, setProfileName, setProfileEmail, setProfileGoal, setFsrsRetention, setDefaultMockDuration, setDefaultMockFocus, setEnableSounds } = all;

  // Persistência via repositório: a interface não conhece localStorage nem Supabase.
  useEffect(() => {
    void saveWorkspace({
      theme,
      screen,
      isAuthenticated,
      profileName,
      profileEmail,
      profileGoal,
      fsrsRetention,
      defaultMockDuration,
      defaultMockFocus,
      enableSounds,
      subjects,
      questions,
      tasks,
      mocks,
      errors,
      activeMock,
      mockResult,
      sentErrorIds,
      reviewHistory: studioState.reviewHistory,
    }).then(() => {
      if (resetNotificationPending.current) {
        resetNotificationPending.current = false;
        notify('Dados locais limpos. Você pode começar do zero.');
      }
    }).catch(() => undefined);
  }, [
    theme,
    screen,
    isAuthenticated,
    profileName,
    profileEmail,
    profileGoal,
    fsrsRetention,
    defaultMockDuration,
    defaultMockFocus,
    enableSounds,
    subjects,
    questions,
    tasks,
    mocks,
    errors,
    activeMock,
    mockResult,
    sentErrorIds,
    studioState.reviewHistory,
  ]);
  const handleLogout = () => {
    setIsAuthenticated(false);
    uiState.setScreen('planning');
    setActiveMock(null);
    setMockResult(null);
    setSentErrorIds([]);
    notify('Você saiu da sua conta');
  };
  const handleResetLocalData = () => {
    void clearWorkspace().catch(() => undefined);
    resetNotificationPending.current = true;
    setTheme('light');
    uiState.setScreen('planning');
    setSubjects(INITIAL_SUBJECTS);
    setQuestions([]);
    setTasks(INITIAL_TASKS);
    setMocks(INITIAL_MOCKS);
    setErrors(INITIAL_ERRORS);
    setActiveMock(null);
    setMockResult(null);
    setSentErrorIds([]);
    studioState.setReviewHistory([]);
    setProfileName('');
    setProfileEmail('');
    setProfileGoal('');
    setFsrsRetention(90);
    setDefaultMockDuration(40);
    setDefaultMockFocus(true);
    setEnableSounds(true);
  };

  return { ...all, saveStatus, retrySave: retryWorkspaceSave, handleLogout, handleResetLocalData };
}
