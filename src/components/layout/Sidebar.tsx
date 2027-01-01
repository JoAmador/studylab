import { PanelLeftClose, Home, ChevronDown, Search, Moon, Sun, Settings, LogOut } from 'lucide-react';
import { useWorkspace } from '../../context/workspace';

export function Sidebar() {
  const { sidebarOpen, setScreen, setSidebarOpen, setIsCmdOpen, setCmdQuery, navGroups, isNavItemActive, userInitials, profileName, cycleTheme, theme, screen, handleLogout } = useWorkspace();
  return (
    <aside
        className={`${
          sidebarOpen ? 'w-[228px]' : 'w-0 overflow-hidden border-r-0'
        } h-screen sticky top-0 shrink-0 border-r flex flex-col transition-all duration-200 select-none`}
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="flex-1 min-h-0 p-3.5 space-y-5 overflow-y-auto overflow-x-hidden">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-1.5">
            <button
              onClick={() => setScreen('planning')}
              className="text-[20px] font-bold tracking-tight cursor-pointer"
            >
              Questões
            </button>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 rounded-lg hover:bg-black/5 cursor-pointer"
              style={{ color: 'var(--ink-secondary)' }}
              title="Recolher menu"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>

          {/* Workspace Selector */}
          <div
            className="px-3 py-2 rounded-xl border flex items-center justify-between text-[12.5px] font-medium"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
          >
            <span className="flex items-center gap-2">
              <Home className="w-3.5 h-3.5" style={{ color: 'var(--ink-secondary)' }} />
              Meu espaço
            </span>
            <ChevronDown className="w-3.5 h-3.5" style={{ color: 'var(--ink-muted)' }} />
          </div>

          {/* Botão rápido de busca global (Ctrl+K) */}
          <button
            onClick={() => { setIsCmdOpen(true); setCmdQuery(''); }}
            className="w-full px-3 py-1.5 rounded-xl border flex items-center justify-between text-[12px] cursor-pointer hover:opacity-80"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              Buscar...
            </span>
            <span className="font-mono-code text-[10px] px-1.5 py-0.5 rounded border" style={{ borderColor: 'var(--border)' }}>
              Ctrl K
            </span>
          </button>

          {/* Nav Groups */}
          <div className="space-y-5">
            {navGroups.map((group) => (
              <div key={group.title} className="space-y-0.5">
                <div
                  className="px-2.5 text-[11px] font-semibold mb-1.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {group.title}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isNavItemActive(item.id);
                  return (
                    <button
                      key={item.id}
                      onClick={() => setScreen(item.id)}
                      className="w-full px-2.5 py-2 rounded-xl text-[13px] flex items-center gap-2.5 transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--bg-hover)' : 'transparent',
                        color: active ? 'var(--ink)' : 'var(--ink-secondary)',
                        fontWeight: active ? 600 : 500,
                      }}
                    >
                      <Icon
                        className="w-4 h-4 shrink-0"
                        strokeWidth={active ? 2.2 : 1.75}
                        style={{ color: active ? 'var(--ink)' : 'var(--ink-muted)' }}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Footer Perfil + Tema + Configurações + Sair */}
        <div
          className="shrink-0 px-3.5 py-3 border-t flex items-center justify-between"
          style={{ borderColor: 'var(--border)' }}
        >
          <button
            onClick={() => setScreen('settings')}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer text-left"
            title="Abrir configurações do perfil"
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              {userInitials}
            </div>
            <span className="text-[12.5px] font-semibold truncate">{profileName.trim().split(' ')[0] || 'Meu perfil'}</span>
          </button>
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              onClick={cycleTheme}
              className="w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer"
              style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
              title="Alternar tema (Claro / Papel / Escuro / Meia-Noite)"
            >
              {theme === 'light' || theme === 'paper' ? (
                <Moon className="w-3.5 h-3.5" />
              ) : (
                <Sun className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              onClick={() => setScreen('settings')}
              className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: screen === 'settings' ? 'var(--bg-hover)' : 'transparent',
                color: screen === 'settings' ? 'var(--ink)' : 'var(--ink-muted)',
              }}
              title="Configurações"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleLogout}
              className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
              style={{ color: 'var(--ink-muted)' }}
              title="Sair do sistema"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>
  );
}
