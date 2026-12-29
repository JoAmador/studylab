import { AppShell } from './components/layout/AppShell';
import { useWorkspaceController } from './context/useWorkspaceController';
import { WorkspaceContext } from './context/workspace';
import { LoginScreen } from './features/auth/LoginScreen';

export default function App() {
  const workspace = useWorkspaceController();

  return (
    <WorkspaceContext.Provider value={workspace}>
      {workspace.isAuthenticated ? <AppShell /> : <LoginScreen />}
    </WorkspaceContext.Provider>
  );
}
