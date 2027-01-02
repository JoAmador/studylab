import { type ThemeId } from '../types/index';

export const THEME_OPTIONS: Array<{
  id: ThemeId;
  name: string;
  mode: 'Claro' | 'Escuro';
  desc: string;
  bg: string;
  sidebar: string;
  card: string;
  border: string;
  accent: string;
}> = [
  {
    id: 'light',
    name: 'Claro Editorial',
    mode: 'Claro',
    desc: 'Branco puro e alto contraste',
    bg: '#FFFFFF',
    sidebar: '#FAFAFA',
    card: '#FFFFFF',
    border: '#E8E8EA',
    accent: '#0A0A0B',
  },
  {
    id: 'paper',
    name: 'Papel Quente',
    mode: 'Claro',
    desc: 'Sépia suave para leitura longa',
    bg: '#F9F6F0',
    sidebar: '#F2EDE4',
    card: '#FFFDF9',
    border: '#E4DDD0',
    accent: '#292524',
  },
  {
    id: 'dark',
    name: 'Dark Stone',
    mode: 'Escuro',
    desc: 'Grafite neutro confortável',
    bg: '#0F0F11',
    sidebar: '#141417',
    card: '#18181C',
    border: '#26262C',
    accent: '#F4F4F5',
  },
  {
    id: 'midnight',
    name: 'Meia-Noite',
    mode: 'Escuro',
    desc: 'Azul slate profundo com destaque',
    bg: '#0B1120',
    sidebar: '#0F172A',
    card: '#131D31',
    border: '#1E293B',
    accent: '#38BDF8',
  },
];

export const SUBJECT_COLOR_PALETTE = [
  { id: 'blue', label: 'Azul', color: '#3B82F6', pillBg: '#DBEAFE', pillInk: '#1D4ED8' },
  { id: 'green', label: 'Verde', color: '#22C55E', pillBg: '#DCFCE7', pillInk: '#15803D' },
  { id: 'amber', label: 'Âmbar', color: '#D97706', pillBg: '#FEF3C7', pillInk: '#B45309' },
  { id: 'violet', label: 'Violeta', color: '#8B5CF6', pillBg: '#EDE9FE', pillInk: '#6D28D9' },
  { id: 'teal', label: 'Turquesa', color: '#14B8A6', pillBg: '#CCFBF1', pillInk: '#0F766E' },
  { id: 'pink', label: 'Rosa', color: '#EC4899', pillBg: '#FCE7F3', pillInk: '#BE185D' },
  { id: 'orange', label: 'Laranja', color: '#F97316', pillBg: '#FFEDD5', pillInk: '#C2410C' },
  { id: 'indigo', label: 'Índigo', color: '#6366F1', pillBg: '#E0E7FF', pillInk: '#4338CA' },
];

export const STORAGE_KEY = 'studylab_study_workspace_v3';
