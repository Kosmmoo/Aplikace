import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Appearance, Platform } from 'react-native';

type ThemeScheme = 'light' | 'dark';

type ThemePreference = {
  scheme: ThemeScheme;
  setScheme: (scheme: ThemeScheme) => void;
  toggleScheme: () => void;
};

const ThemePreferenceContext = createContext<ThemePreference | null>(null);

function getInitialScheme(): ThemeScheme {
  if (Platform.OS === 'web') {
    // Pro web použijeme matchMedia, aby fungovalo na serveru i klientu
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  }
  return (Appearance.getColorScheme() as ThemeScheme | null) ?? 'light';
}

export function ThemePreferenceProvider({ children }: { children: React.ReactNode }) {
  const [scheme, setScheme] = useState<ThemeScheme>(getInitialScheme());

  // Poslouchej změny system preference na webu
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = (e: MediaQueryListEvent) => {
        setScheme(e.matches ? 'dark' : 'light');
      };
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }
  }, []);

  const toggleScheme = () => setScheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const value = useMemo(
    () => ({
      scheme,
      setScheme,
      toggleScheme,
    }),
    [scheme]
  );

  return <ThemePreferenceContext.Provider value={value}>{children}</ThemePreferenceContext.Provider>;
}

export function useThemePreference() {
  const context = useContext(ThemePreferenceContext);

  if (!context) {
    throw new Error('useThemePreference must be used inside ThemePreferenceProvider');
  }

  return context;
}
