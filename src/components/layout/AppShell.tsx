import { PanelLeftOpen } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { GlobalStyles } from '../../styles/GlobalStyles';
import { useWorkspace } from '../../context/workspace';
import { Sidebar } from '../../components/layout/Sidebar';
import { PlanningScreen } from '../../features/planning/PlanningScreen';
import { MocksScreen } from '../../features/mocks/MocksScreen';
import { MockRunnerScreen } from '../../features/mocks/MockRunnerScreen';
import { MockResultScreen } from '../../features/mocks/MockResultScreen';
import { ErrorsScreen } from '../../features/errors/ErrorsScreen';
import { SubjectsScreen } from '../../features/subjects/SubjectsScreen';
import { StudioScreen } from '../../features/studio/StudioScreen';
import { StatsScreen } from '../../features/stats/StatsScreen';
import { BankScreen } from '../../features/bank/BankScreen';
import { ImportScreen } from '../../features/import/ImportScreen';
import { SettingsScreen } from '../../features/settings/SettingsScreen';
import { BuildMockModal } from '../../components/modals/BuildMockModal';
import { NewMockModal } from '../../components/modals/NewMockModal';
import { NewTaskModal } from '../../components/modals/NewTaskModal';
import { NewErrorModal } from '../../components/modals/NewErrorModal';
import { CommandPalette } from '../../components/layout/CommandPalette';
import { Toast } from '../../components/layout/Toast';
import { NewSubjectModal } from '../../components/modals/NewSubjectModal';
import { NewQuestionModal } from '../../components/modals/NewQuestionModal';

export function AppShell() {
  const { sidebarOpen, setSidebarOpen, screen } = useWorkspace();
  return (
    <div
      className="min-h-screen w-full flex overflow-hidden"
      style={{ backgroundColor: 'var(--bg-app)', color: 'var(--ink)' }}
    >
      <GlobalStyles />

      {/* =====================================================================
          SIDEBAR ESQUERDA — ESTILO STUDYLAB
      ====================================================================== */}
      <Sidebar />

      {/* =====================================================================
          ÁREA PRINCIPAL
      ====================================================================== */}
      <main className="flex-1 min-w-0 flex flex-col overflow-y-auto h-screen">
        {!sidebarOpen && screen !== 'mock-runner' && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="fixed top-4 left-4 z-30 p-2 rounded-xl border cursor-pointer"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
            title="Mostrar menu"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}

        <div className="flex-1 p-5 sm:p-7 max-w-[1440px] w-full mx-auto">
          <AnimatePresence mode="wait">
            {/* ===============================================================
                1. TELA: PLANEJAMENTO
            ================================================================ */}
            {screen === 'planning' && <PlanningScreen />}

            {/* ===============================================================
                2. TELA: SIMULADOS E PROVAS
            ================================================================ */}
            {screen === 'mocks' && <MocksScreen />}

            {/* ===============================================================
                2B. TELA: RESOLUÇÃO DO SIMULADO (SEM GABARITO ATÉ O FINAL)
            ================================================================ */}
            {screen === 'mock-runner' && <MockRunnerScreen />}

            {/* ===============================================================
                2C. TELA: RESULTADO DO SIMULADO (APENAS NO FINAL)
            ================================================================ */}
            {screen === 'mock-result' && <MockResultScreen />}

            {/* ===============================================================
                3. TELA: CADERNO DE ERROS (3 COLUNAS)
            ================================================================ */}
            {screen === 'errors' && <ErrorsScreen />}

            {/* ===============================================================
                4. TELA: MATÉRIAS (CRUD COMPLETO)
            ================================================================ */}
            {screen === 'subjects' && <SubjectsScreen />}

            {/* ===============================================================
                5. TELA: REVISÕES FSRS
            ================================================================ */}
            {screen === 'studio' && <StudioScreen />}

            {/* ===============================================================
                6. TELA: ESTATÍSTICAS
            ================================================================ */}
            {screen === 'stats' && <StatsScreen />}

            {/* ===============================================================
                7. TELA: BANCO DE QUESTÕES
            ================================================================ */}
            {screen === 'bank' && <BankScreen />}
            {screen === 'import' && <ImportScreen />}

            {/* ===============================================================
                8. TELA: CONFIGURAÇÕES DO SISTEMA
            ================================================================ */}
            {screen === 'settings' && <SettingsScreen />}
          </AnimatePresence>
        </div>
      </main>

      {/* =====================================================================
          MODAL: CRIAR SIMULADO PERSONALIZADO
      ====================================================================== */}
      <BuildMockModal />

      <NewMockModal />

      {/* MODAL: NOVA TAREFA */}
      <NewTaskModal />

      {/* MODAL: NOVO ERRO (CADERNO DE ERROS) */}
      <NewErrorModal />

      {/* COMMAND PALETTE (CTRL + K) */}
      <CommandPalette />

      {/* TOAST */}
      <Toast />

      {/* MODAL: NOVA MATÉRIA */}
      <NewSubjectModal />
      <NewQuestionModal />

      {/* TOAST */}
    </div>
  );
}
