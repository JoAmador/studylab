import { lazy, Suspense } from 'react';
import { PanelLeftOpen } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { GlobalStyles } from '../../styles/GlobalStyles';
import { useWorkspace } from '../../context/workspace';
import { Sidebar } from '../../components/layout/Sidebar';
import { BuildMockModal } from '../../components/modals/BuildMockModal';
import { NewMockModal } from '../../components/modals/NewMockModal';
import { NewTaskModal } from '../../components/modals/NewTaskModal';
import { NewErrorModal } from '../../components/modals/NewErrorModal';
import { CommandPalette } from '../../components/layout/CommandPalette';
import { Toast } from '../../components/layout/Toast';
import { SaveStatusIndicator } from '../../components/layout/SaveStatusIndicator';
import { NewSubjectModal } from '../../components/modals/NewSubjectModal';
import { NewQuestionModal } from '../../components/modals/NewQuestionModal';

const PlanningScreen = lazy(() => import('../../features/planning/PlanningScreen').then((module) => ({ default: module.PlanningScreen })));
const MocksScreen = lazy(() => import('../../features/mocks/MocksScreen').then((module) => ({ default: module.MocksScreen })));
const MockRunnerScreen = lazy(() => import('../../features/mocks/MockRunnerScreen').then((module) => ({ default: module.MockRunnerScreen })));
const MockResultScreen = lazy(() => import('../../features/mocks/MockResultScreen').then((module) => ({ default: module.MockResultScreen })));
const ErrorsScreen = lazy(() => import('../../features/errors/ErrorsScreen').then((module) => ({ default: module.ErrorsScreen })));
const SubjectsScreen = lazy(() => import('../../features/subjects/SubjectsScreen').then((module) => ({ default: module.SubjectsScreen })));
const StudioScreen = lazy(() => import('../../features/studio/StudioScreen').then((module) => ({ default: module.StudioScreen })));
const StatsScreen = lazy(() => import('../../features/stats/StatsScreen').then((module) => ({ default: module.StatsScreen })));
const BankScreen = lazy(() => import('../../features/bank/BankScreen').then((module) => ({ default: module.BankScreen })));
const ImportScreen = lazy(() => import('../../features/import/ImportScreen').then((module) => ({ default: module.ImportScreen })));
const SettingsScreen = lazy(() => import('../../features/settings/SettingsScreen').then((module) => ({ default: module.SettingsScreen })));

function ScreenLoading() {
  return (
    <div className="max-w-7xl mx-auto rounded-2xl border p-8 text-center text-[13px]" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}>
      Carregando tela...
    </div>
  );
}

export function AppShell() {
  const { sidebarOpen, setSidebarOpen, screen } = useWorkspace();
  return (
    <div
      className="min-h-screen w-full flex overflow-hidden"
      style={{ backgroundColor: 'var(--bg-app)', color: 'var(--ink)' }}
    >
      <GlobalStyles />
      <Sidebar />

      <main className="flex-1 min-w-0 flex flex-col overflow-y-auto h-screen">
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="fixed top-4 left-4 z-30 p-2 rounded-xl border cursor-pointer"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
            title="Mostrar menu"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}

        <div className="flex-1 p-5 sm:p-7 max-w-7xl w-full mx-auto">
          <div className="flex min-h-5 justify-end mb-2">
            <SaveStatusIndicator />
          </div>
          <AnimatePresence mode="wait">
            {screen === 'planning' && <Suspense key="planning" fallback={<ScreenLoading />}><PlanningScreen /></Suspense>}
            {screen === 'mocks' && <Suspense key="mocks" fallback={<ScreenLoading />}><MocksScreen /></Suspense>}
            {screen === 'mock-runner' && <Suspense key="mock-runner" fallback={<ScreenLoading />}><MockRunnerScreen /></Suspense>}
            {screen === 'mock-result' && <Suspense key="mock-result" fallback={<ScreenLoading />}><MockResultScreen /></Suspense>}
            {screen === 'errors' && <Suspense key="errors" fallback={<ScreenLoading />}><ErrorsScreen /></Suspense>}
            {screen === 'subjects' && <Suspense key="subjects" fallback={<ScreenLoading />}><SubjectsScreen /></Suspense>}
            {screen === 'studio' && <Suspense key="studio" fallback={<ScreenLoading />}><StudioScreen /></Suspense>}
            {screen === 'stats' && <Suspense key="stats" fallback={<ScreenLoading />}><StatsScreen /></Suspense>}
            {screen === 'bank' && <Suspense key="bank" fallback={<ScreenLoading />}><BankScreen /></Suspense>}
            {screen === 'import' && <Suspense key="import" fallback={<ScreenLoading />}><ImportScreen /></Suspense>}
            {screen === 'settings' && <Suspense key="settings" fallback={<ScreenLoading />}><SettingsScreen /></Suspense>}
          </AnimatePresence>
        </div>
      </main>

      <BuildMockModal />
      <NewMockModal />
      <NewTaskModal />
      <NewErrorModal />
      <CommandPalette />
      <Toast />
      <NewSubjectModal />
      <NewQuestionModal />
    </div>
  );
}
