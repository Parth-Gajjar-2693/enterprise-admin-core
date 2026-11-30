import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { ThemeContext } from './ThemeContext';
import type {
  BrandPreset,
  DensityMode,
  ResolvedThemeMode,
  ThemeConfig,
  ThemeContextValue,
  ThemeMode,
} from './types';

const STORAGE_KEY = 'enterprise_admin_theme_config';

const DEFAULT_CONFIG: ThemeConfig = {
  mode: 'system',
  brand: 'slate',
  density: 'comfortable',
  radius: 0.625, // 10px default
};

export interface ThemeProviderProps {
  children: React.ReactNode;
  defaultConfig?: Partial<ThemeConfig>;
  storageKey?: string;
}

export function ThemeProvider({
  children,
  defaultConfig,
  storageKey = STORAGE_KEY,
}: ThemeProviderProps) {
  const [config, setConfig] = useState<ThemeConfig>(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        return { ...DEFAULT_CONFIG, ...JSON.parse(stored), ...defaultConfig };
      }
    } catch {
      // Fallback on SSR or restricted localStorage environments
    }
    return { ...DEFAULT_CONFIG, ...defaultConfig };
  });

  const [systemMode, setSystemMode] = useState<ResolvedThemeMode>(() => {
    if (typeof window === 'undefined') return 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Watch OS color scheme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemMode(e.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const resolvedMode: ResolvedThemeMode = useMemo(() => {
    if (config.mode === 'system') {
      return systemMode;
    }
    return config.mode;
  }, [config.mode, systemMode]);

  // Sync DOM documentElement attributes and CSS variables
  useEffect(() => {
    const root = document.documentElement;

    // 1. Dark / Light class toggle
    if (resolvedMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // 2. Brand dataset attribute
    root.setAttribute('data-brand', config.brand);

    // 3. Density attribute
    root.setAttribute('data-density', config.density);

    // 4. Dynamic Radius
    root.style.setProperty('--radius', `${config.radius}rem`);

    // 5. Persist to storage
    try {
      localStorage.setItem(storageKey, JSON.stringify(config));
    } catch {
      // Ignore storage write issues
    }
  }, [resolvedMode, config, storageKey]);

  const setMode = useCallback((mode: ThemeMode) => {
    setConfig((prev) => ({ ...prev, mode }));
  }, []);

  const setBrand = useCallback((brand: BrandPreset) => {
    setConfig((prev) => ({ ...prev, brand }));
  }, []);

  const setDensity = useCallback((density: DensityMode) => {
    setConfig((prev) => ({ ...prev, density }));
  }, []);

  const setRadius = useCallback((radius: number) => {
    setConfig((prev) => ({ ...prev, radius }));
  }, []);

  const resetTheme = useCallback(() => {
    setConfig({ ...DEFAULT_CONFIG, ...defaultConfig });
  }, [defaultConfig]);

  const value: ThemeContextValue = useMemo(
    () => ({
      mode: config.mode,
      resolvedMode,
      brand: config.brand,
      density: config.density,
      radius: config.radius,
      setMode,
      setBrand,
      setDensity,
      setRadius,
      resetTheme,
    }),
    [config, resolvedMode, setMode, setBrand, setDensity, setRadius, resetTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
