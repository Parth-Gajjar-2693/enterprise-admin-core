export type { BrandPreset } from './tokens';
import type { BrandPreset } from './tokens';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedThemeMode = 'light' | 'dark';
export type DensityMode = 'comfortable' | 'compact';

export interface ThemeConfig {
  mode: ThemeMode;
  brand: BrandPreset;
  density: DensityMode;
  radius: number; // in rem or px multiplier, default 0.625 (10px)
}

export interface ThemeContextValue {
  // Current settings
  mode: ThemeMode;
  resolvedMode: ResolvedThemeMode;
  brand: BrandPreset;
  density: DensityMode;
  radius: number;

  // Actions
  setMode: (mode: ThemeMode) => void;
  setBrand: (brand: BrandPreset) => void;
  setDensity: (density: DensityMode) => void;
  setRadius: (radius: number) => void;
  resetTheme: () => void;
}
