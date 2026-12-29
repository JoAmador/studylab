import { useState, useEffect, useMemo } from 'react';
import { type ThemeId } from '../types/index';
import { THEME_OPTIONS } from '../data/constants';
import type { useUi } from './useUi';
import { readSaved } from '../utils/storage';

export function useAccount({ notify, setScreen }: Pick<ReturnType<typeof useUi>, 'notify' | 'setScreen'>) {
  const [theme, setTheme] = useState<ThemeId>(() => readSaved('theme', 'light'));
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => readSaved('isAuthenticated', true));
  const [loginTab, setLoginTab] = useState<'login' | 'register'>('login');
  const [loginEmail, setLoginEmail] = useState('joao@studylab.app');
  const [loginPassword, setLoginPassword] = useState('••••••••');
  const [loginName, setLoginName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  // Perfil & Preferências (Configurações)
  const [profileName, setProfileName] = useState(() => readSaved('profileName', 'João Silva'));
  const [profileEmail, setProfileEmail] = useState(() => readSaved('profileEmail', 'joao@studylab.app'));
  const [profileGoal, setProfileGoal] = useState(() => readSaved('profileGoal', 'ENEM · Medicina'));
  const [fsrsRetention, setFsrsRetention] = useState(() => readSaved('fsrsRetention', 90));
  const [defaultMockDuration, setDefaultMockDuration] = useState(() => readSaved('defaultMockDuration', 40));
  const [defaultMockFocus, setDefaultMockFocus] = useState(() => readSaved('defaultMockFocus', true));
  const [enableSounds, setEnableSounds] = useState(() => readSaved('enableSounds', true));
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  const userInitials = useMemo(() => {
    const parts = profileName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'JS';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [profileName]);
  const cycleTheme = () => {
    const order: ThemeId[] = ['light', 'paper', 'dark', 'midnight'];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    const meta = THEME_OPTIONS.find((t) => t.id === next);
    setTheme(next);
    if (meta) notify(`Tema alterado para ${meta.name}`);
  };
  const handleLogin = (isDemo = false) => {
    if (loginTab === 'register' && loginName.trim()) {
      setProfileName(loginName.trim());
    }
    if (!isDemo && loginEmail.trim()) {
      setProfileEmail(loginEmail.trim());
    }
    setIsAuthenticated(true);
    setScreen('planning');
    notify(`Bem-vindo, ${(isDemo ? profileName : loginName.trim() || profileName).split(' ')[0]}!`);
  };

  return { theme, setTheme, isAuthenticated, setIsAuthenticated, loginTab, setLoginTab, loginEmail, setLoginEmail, loginPassword, setLoginPassword, loginName, setLoginName, showPassword, setShowPassword, rememberMe, setRememberMe, profileName, setProfileName, profileEmail, setProfileEmail, profileGoal, setProfileGoal, fsrsRetention, setFsrsRetention, defaultMockDuration, setDefaultMockDuration, defaultMockFocus, setDefaultMockFocus, enableSounds, setEnableSounds, userInitials, cycleTheme, handleLogin };
}
