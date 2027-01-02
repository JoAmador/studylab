import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, BarChart3, Layers, BookOpen, ClipboardCheck, BookX, RotateCcw, FileUp } from 'lucide-react';
import { type ScreenId } from '../types/index';
import { readSaved } from '../utils/storage';

export function useUi() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [screen, setScreen] = useState<ScreenId>(() => readSaved<ScreenId>('screen', 'planning'));
  // Command Palette (Ctrl + K)
  const [isCmdOpen, setIsCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };
  // Atalho global Ctrl+K / Cmd+K para Command Palette
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCmdOpen((v) => !v);
        setCmdQuery('');
      } else if (e.key === 'Escape' && isCmdOpen) {
        setIsCmdOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isCmdOpen]);
  // Menu Sidebar (Inspirado no StudyLab)
  const navGroups = [
    {
      title: 'Organizar',
      items: [
        { id: 'planning' as ScreenId, label: 'Planejamento', icon: CalendarIcon },
        { id: 'stats' as ScreenId, label: 'Estatísticas', icon: BarChart3 },
      ],
    },
    {
      title: 'Estudar',
      items: [
        { id: 'subjects' as ScreenId, label: 'Matérias', icon: Layers },
        { id: 'bank' as ScreenId, label: 'Banco de questões', icon: BookOpen },
        { id: 'import' as ScreenId, label: 'Importar questões', icon: FileUp },
      ],
    },
    {
      title: 'Praticar e revisar',
      items: [
        { id: 'mocks' as ScreenId, label: 'Simulados e provas', icon: ClipboardCheck },
        { id: 'errors' as ScreenId, label: 'Caderno de erros', icon: BookX },
        { id: 'studio' as ScreenId, label: 'Revisões', icon: RotateCcw },
      ],
    },
  ];
  const isNavItemActive = (itemId: ScreenId) => {
    if (screen === itemId) return true;
    if (itemId === 'mocks' && (screen === 'mock-runner' || screen === 'mock-result')) return true;
    return false;
  };

  return { sidebarOpen, setSidebarOpen, screen, setScreen, isCmdOpen, setIsCmdOpen, cmdQuery, setCmdQuery, toast, setToast, notify, navGroups, isNavItemActive };
}
