import '@/global.css';

export const Colors = {
  light: {
    text: '#0f172a',
    textSecondary: '#64748b',
    background: '#f1f5f9',
    surface: '#ffffff',
    border: '#e2e8f0',
    primary: '#0f766e',
    primaryMuted: '#ccfbf1',
    danger: '#dc2626',
    success: '#059669',
    completed: '#94a3b8',
    fab: '#0f766e',
    fabListening: '#dc2626',
    input: '#f8fafc',
    backgroundElement: '#e2e8f0',
    backgroundSelected: '#ccfbf1',
  },
  dark: {
    text: '#f8fafc',
    textSecondary: '#94a3b8',
    background: '#0f172a',
    surface: '#1e293b',
    border: '#334155',
    primary: '#2dd4bf',
    primaryMuted: '#134e4a',
    danger: '#f87171',
    success: '#34d399',
    completed: '#64748b',
    fab: '#2dd4bf',
    fabListening: '#f87171',
    input: '#0f172a',
    backgroundElement: '#334155',
    backgroundSelected: '#134e4a',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light;
