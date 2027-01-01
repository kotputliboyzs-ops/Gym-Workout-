import { useEffect, useState } from 'react';

export type ThemeId = 'neon' | 'light' | 'dark' | 'ocean' | 'graphite';

export interface ThemeOption {
  id: ThemeId;
  label: string;
  isDark: boolean;
  swatch: string;
  themeColor: string;
}

export const GLASS_THEMES: ThemeOption[] = [
  {
    id: 'neon',
    label: 'FITPRO Neon',
    isDark: true,
    swatch: 'linear-gradient(135deg, #050806 30%, #39FF14)',
    themeColor: '#060908',
  },
  {
    id: 'light',
    label: 'Frost Light',
    isDark: false,
    swatch: 'linear-gradient(135deg, #F4F8FF, #2563EB)',
    themeColor: '#2563EB',
  },
  {
    id: 'dark',
    label: 'Midnight',
    isDark: true,
    swatch: 'linear-gradient(135deg, #070D1D, #1D4ED8)',
    themeColor: '#070D1D',
  },
  {
    id: 'ocean',
    label: 'Ocean Blue',
    isDark: true,
    swatch: 'linear-gradient(135deg, #041527, #0EA5E9)',
    themeColor: '#041527',
  },
  {
    id: 'graphite',
    label: 'Graphite Green',
    isDark: true,
    swatch: 'linear-gradient(135deg, #0D1117, #22C55E)',
    themeColor: '#0D1117',
  },
];

const THEME_STORAGE_KEY = 'fitpro_theme_v2';

function readInitialTheme(): ThemeId {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && GLASS_THEMES.some((t) => t.id === saved)) {
      return saved as ThemeId;
    }
  } catch {
    // ignore storage errors
  }
  return 'neon';
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeId>(() => readInitialTheme());

  useEffect(() => {
    const meta = GLASS_THEMES.find((t) => t.id === theme) || GLASS_THEMES[0];
    const root = document.documentElement;
    root.dataset.theme = meta.id;
    root.classList.toggle('dark', meta.isDark);

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', meta.themeColor);
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, meta.id);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  return {
    theme,
    setTheme,
    isDark: GLASS_THEMES.find((t) => t.id === theme)?.isDark ?? true,
  };
}
