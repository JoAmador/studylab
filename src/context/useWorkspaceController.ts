import { useEffect } from 'react';
import { STORAGE_KEY } from '../data/constants';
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
  const uiState = useUi();
  const accountState = useAccount({ notify: uiState.notify, setScreen: uiState.setScreen });
  const subjectsState = useSubjects({ notify: uiState.notify });
  const planningState = usePlanning({ getSubjectStyle: subjectsState.getSubjectStyle, notify: uiState.notify });
  const errorsState = useErrors({ getSubjectStyle: subjectsState.getSubjectStyle, notify: uiState.notify });
  const mocksState = useMocks({ subjects: subjectsState.subjects, questions: subjectsState.questions, setSidebarOpen: uiState.setSidebarOpen, setScreen: uiState.setScreen, notify: uiState.notify, screen: uiState.screen, isCmdOpen: uiState.isCmdOpen, setErrors: errorsState.setErrors });
  const studioState = useStudio({ questions: subjectsState.questions });
  const statsState = useStats({ subjects: subjectsState.subjects, doneMocks: mocksState.doneMocks, errors: errorsState.errors, questions: subjectsState.questions });

  // Retoma automaticamente um simulado salvo quando a página é recarregada.
  useEffect(() => {
    if (mocksState.activeMock) uiState.setScreen('mock-runner');
  }, [mocksState.activeMock, uiState.setScreen]);
  const all = { ...uiState, ...accountState, ...subjectsState, ...planningState, ...errorsState, ...mocksState, ...studioState, ...statsState };
  const { theme, isAuthenticated, profileName, profileEmail, profileGoal, fsrsRetention, defaultMockDuration, defaultMockFocus, enableSounds, subjects, tasks, mocks, errors, activeMock, mockResult, sentErrorIds, setIsAuthenticated, setActiveMock, setMockResult, setSentErrorIds, notify, setTheme, setSubjects, setTasks, setMocks, setErrors, setProfileName, setProfileEmail, setProfileGoal, setFsrsRetention, setDefaultMockDuration, setDefaultMockFocus, setEnableSounds } = all;

  // Persistência localStorage

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          theme,
          isAuthenticated,
          profileName,
          profileEmail,
          profileGoal,
          fsrsRetention,
          defaultMockDuration,
          defaultMockFocus,
          enableSounds,
          subjects,
          tasks,
          mocks,
          errors,
          activeMock,
          mockResult,
          sentErrorIds,
        })
      );
    } catch { /* ignore */ }
  }, [
    theme,
    isAuthenticated,
    profileName,
    profileEmail,
    profileGoal,
    fsrsRetention,
    defaultMockDuration,
    defaultMockFocus,
    enableSounds,
    subjects,
    tasks,
    mocks,
    errors,
    activeMock,
    mockResult,
    sentErrorIds,
  ]);
  const handleLogout = () => {
    setIsAuthenticated(false);
    setActiveMock(null);
    setMockResult(null);
    setSentErrorIds([]);
    notify('Você saiu da sua conta');
  };
  const handleResetLocalData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch { /* ignore */ }
    setTheme('light');
    setSubjects(INITIAL_SUBJECTS);
    setTasks(INITIAL_TASKS);
    setMocks(INITIAL_MOCKS);
    setErrors(INITIAL_ERRORS);
    setActiveMock(null);
    setMockResult(null);
    setSentErrorIds([]);
    setProfileName('João Silva');
    setProfileEmail('joao@studylab.app');
    setProfileGoal('ENEM · Medicina');
    setFsrsRetention(90);
    setDefaultMockDuration(40);
    setDefaultMockFocus(true);
    setEnableSounds(true);
    notify('Dados locais restaurados para o padrão');
  };

  return { ...all, handleLogout, handleResetLocalData };
}
