import { useEffect, useState } from 'react';

export type ThemePreference = 'light' | 'dark' | 'auto';

export const THEME_STORAGE_KEY = 'mip-theme';

export function resolveEffectiveDark(params: {
  domAttr: string | null | undefined;
  savedPref: ThemePreference;
  systemDark: boolean;
}): boolean {
  if (params.domAttr === 'dark') return true;
  if (params.domAttr === 'light') return false;
  if (params.savedPref === 'dark') return true;
  if (params.savedPref === 'light') return false;
  return Boolean(params.systemDark);
}

export function getSavedTheme(): ThemePreference {
  try {
    const val = localStorage.getItem(THEME_STORAGE_KEY);
    if (val === 'light' || val === 'dark' || val === 'auto') return val;
  } catch {
    // storage unavailable
  }
  return 'auto';
}

export function isDarkThemeActive(): boolean {
  if (typeof window === 'undefined') return false;
  return resolveEffectiveDark({
    domAttr: document.documentElement.getAttribute('data-theme'),
    savedPref: getSavedTheme(),
    systemDark: window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
  });
}

export function applyTheme(pref: ThemePreference): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (pref === 'auto') {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', pref);
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch {
    // storage unavailable
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('mip-theme-changed', { detail: pref }));
  }
}

export function initThemeFromStorage(): void {
  if (typeof document === 'undefined') return;
  const saved = getSavedTheme();
  const root = document.documentElement;
  if (saved === 'light' || saved === 'dark') {
    root.setAttribute('data-theme', saved);
  } else {
    root.removeAttribute('data-theme');
  }
}

export function useEffectiveDark(): boolean {
  const [isDark, setIsDark] = useState<boolean>(() => isDarkThemeActive());

  useEffect(() => {
    const sync = () => setIsDark(isDarkThemeActive());
    window.addEventListener('mip-theme-changed', sync);
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    media?.addEventListener?.('change', sync);
    sync();
    return () => {
      window.removeEventListener('mip-theme-changed', sync);
      media?.removeEventListener?.('change', sync);
    };
  }, []);

  return isDark;
}
