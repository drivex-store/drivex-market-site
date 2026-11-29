'use client';

/*
 * Variable Mapping: n -> themeStorageKey, a -> defaultTheme, e -> children,
 * l -> theme, u -> setThemeState, i -> systemTheme, d -> setSystemTheme,
 * s -> mounted, c -> setMounted, f -> resolvedTheme, m -> setTheme, p -> value
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ThemeContext } from '@/components/theme/ThemeContext'; // NOTE: module id: 914899

const themeStorageKey = 'theme';
const defaultTheme = 'dark';

function getStoredTheme() {
  try {
    return window.localStorage.getItem(themeStorageKey) || defaultTheme;
  } catch {
    return defaultTheme;
  }
}

function disableThemeTransitions() {
  if (typeof document === 'undefined') return;

  const style = document.createElement('style');
  style.appendChild(
    document.createTextNode(
      '*,*::before,*::after{transition:none !important;animation-duration:0s !important;animation-delay:0s !important;}',
    ),
  );
  document.head.appendChild(style);
  window.getComputedStyle(document.body).opacity;

  requestAnimationFrame(() => {
    document.head.removeChild(style);
  });
}

function applyThemeClass(theme) {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

// NOTE: module id: 914899
export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(defaultTheme);
  const [systemTheme, setSystemTheme] = useState(defaultTheme);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setThemeState(getStoredTheme());
    setSystemTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setMounted(true);

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event) => setSystemTheme(event.matches ? 'dark' : 'light');
    mediaQuery.addEventListener?.('change', handleChange);

    return () => mediaQuery.removeEventListener?.('change', handleChange);
  }, []);

  const resolvedTheme = theme === 'system' ? systemTheme : theme;

  useEffect(() => {
    if (mounted && document.documentElement.classList.contains('dark') !== (resolvedTheme === 'dark')) {
      disableThemeTransitions();
      applyThemeClass(resolvedTheme);
    }
  }, [mounted, resolvedTheme]);

  const setTheme = useCallback((nextTheme) => {
    setThemeState(nextTheme);
    try {
      window.localStorage.setItem(themeStorageKey, nextTheme);
    } catch {}
  }, []);

  const value = useMemo(() => ({ theme, resolvedTheme, setTheme }), [theme, resolvedTheme, setTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
