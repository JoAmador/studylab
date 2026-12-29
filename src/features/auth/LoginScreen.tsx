import { Sun, Moon, EyeOff, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { GlobalStyles } from '../../styles/GlobalStyles';
import { THEME_OPTIONS } from '../../data/constants';
import { useWorkspace } from '../../context/workspace';
import { Toast } from '../../components/layout/Toast';

export function LoginScreen() {
  const { theme, setTheme, cycleTheme, setLoginTab, loginTab, handleLogin, loginName, setLoginName, loginEmail, setLoginEmail, showPassword, loginPassword, setLoginPassword, setShowPassword, rememberMe, setRememberMe, notify } = useWorkspace();
    const isDarkActive = theme === 'dark' || theme === 'midnight';
    return (
      <div
        className="min-h-screen w-full flex flex-col items-center justify-center p-5 relative"
        style={{ backgroundColor: 'var(--bg-app)', color: 'var(--ink)' }}
      >
        <GlobalStyles />

        {/* Seletor discreto de tema no canto superior direito */}
        <div className="fixed top-5 right-5 flex items-center gap-1.5">
          <div
            className="p-1 rounded-full border flex items-center gap-1"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
          >
            {THEME_OPTIONS.map((t) => {
              const active = theme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  title={t.name}
                  className="w-6 h-6 rounded-full border flex items-center justify-center cursor-pointer transition-transform"
                  style={{
                    backgroundColor: t.bg,
                    borderColor: active ? 'var(--ink)' : t.border,
                    transform: active ? 'scale(1.1)' : 'scale(1)',
                  }}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.accent }} />
                </button>
              );
            })}
          </div>
          <button
            onClick={cycleTheme}
            className="w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
            title="Alternar tema"
          >
            {isDarkActive ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[410px] space-y-6"
        >
          {/* Branding */}
          <div className="text-center space-y-1.5">
            <div className="text-[32px] font-bold tracking-tight">Questões</div>
            <p className="text-[13.5px]" style={{ color: 'var(--ink-secondary)' }}>
              Seu espaço de estudos com repetição espaçada e simulados.
            </p>
          </div>

          {/* Card de Autenticação */}
          <div
            className="rounded-2xl border p-6 space-y-5"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
          >
            {/* Abas Entrar / Criar conta */}
            <div
              className="p-1 rounded-full border grid grid-cols-2 text-[12.5px]"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
            >
              <button
                type="button"
                onClick={() => setLoginTab('login')}
                className="py-1.5 rounded-full font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor: loginTab === 'login' ? 'var(--accent)' : 'transparent',
                  color: loginTab === 'login' ? 'var(--accent-ink)' : 'var(--ink-secondary)',
                }}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => setLoginTab('register')}
                className="py-1.5 rounded-full font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor: loginTab === 'register' ? 'var(--accent)' : 'transparent',
                  color: loginTab === 'register' ? 'var(--accent-ink)' : 'var(--ink-secondary)',
                }}
              >
                Criar conta
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleLogin(false);
              }}
              className="space-y-3.5"
            >
              {loginTab === 'register' && (
                <div className="space-y-1.5">
                  <label className="text-[12px] font-semibold">Nome completo</label>
                  <input
                    value={loginName}
                    onChange={(e) => setLoginName(e.target.value)}
                    placeholder="Ex.: Maria Oliveira"
                    className="w-full px-3.5 py-2.5 rounded-xl border text-[13px] outline-none bg-transparent"
                    style={{ borderColor: 'var(--border)' }}
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold">E-mail</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border text-[13px] outline-none bg-transparent"
                  style={{ borderColor: 'var(--border)' }}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold">Senha</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-[13px] outline-none bg-transparent"
                    style={{ borderColor: 'var(--border)' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                    style={{ color: 'var(--ink-muted)' }}
                    title={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <label className="flex items-center gap-2 text-[12px] cursor-pointer" style={{ color: 'var(--ink-secondary)' }}>
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded accent-current"
                  />
                  Manter conectado
                </label>
                {loginTab === 'login' && (
                  <button
                    type="button"
                    onClick={() => notify('Link de recuperação enviado para seu e-mail')}
                    className="text-[12px] font-medium hover:underline cursor-pointer"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    Esqueci a senha
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-full text-[13px] font-semibold cursor-pointer transition-opacity hover:opacity-90 mt-1"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                {loginTab === 'login' ? 'Entrar no espaço' : 'Criar conta e entrar'}
              </button>
            </form>

            <div className="relative flex items-center justify-center">
              <div className="border-t w-full" style={{ borderColor: 'var(--border)' }} />
              <span
                className="px-2.5 text-[11px] uppercase tracking-wider shrink-0 absolute"
                style={{ backgroundColor: 'var(--bg-card)', color: 'var(--ink-muted)' }}
              >
                ou
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleLogin(true)}
              className="w-full py-2.5 rounded-full border text-[12.5px] font-semibold cursor-pointer hover:opacity-80"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-subtle)' }}
            >
              Entrar como convidado (demo)
            </button>
          </div>
        </motion.div>

        <Toast />
      </div>
    );
}
