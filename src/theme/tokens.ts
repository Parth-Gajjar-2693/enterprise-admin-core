/**
 * Enterprise Admin Core - Centralized Design Tokens
 * 
 * Programmatic source of truth for design tokens across CMS, ERP, CRM, and HRMS applications.
 * Can be used in TypeScript code, chart configurations (e.g. Recharts), canvas, or CSS-in-JS.
 */

export const tokens = {
  colors: {
    // Brand Accent Presets (OKLCH values aligned with CSS variables)
    brand: {
      slate: {
        light: 'oklch(0.205 0 0)',
        dark: 'oklch(0.922 0 0)',
        name: 'Slate / Monochrome',
      },
      blue: {
        light: 'oklch(0.488 0.243 264.376)',
        dark: 'oklch(0.623 0.214 259.815)',
        name: 'Corporate Blue',
      },
      indigo: {
        light: 'oklch(0.45 0.23 277)',
        dark: 'oklch(0.65 0.21 275)',
        name: 'Enterprise Indigo',
      },
      emerald: {
        light: 'oklch(0.52 0.17 155)',
        dark: 'oklch(0.68 0.16 155)',
        name: 'Fintech Emerald',
      },
      violet: {
        light: 'oklch(0.48 0.24 300)',
        dark: 'oklch(0.68 0.22 300)',
        name: 'Modern Violet',
      },
    },
    // Semantic feedback tokens
    semantic: {
      success: {
        light: 'oklch(0.627 0.194 149.214)',
        dark: 'oklch(0.696 0.17 162.48)',
        foreground: 'oklch(0.985 0 0)',
      },
      warning: {
        light: 'oklch(0.769 0.188 70.08)',
        dark: 'oklch(0.828 0.189 84.429)',
        foreground: 'oklch(0.145 0 0)',
      },
      info: {
        light: 'oklch(0.546 0.215 245.54)',
        dark: 'oklch(0.685 0.169 237.323)',
        foreground: 'oklch(0.985 0 0)',
      },
      destructive: {
        light: 'oklch(0.577 0.245 27.325)',
        dark: 'oklch(0.704 0.191 22.216)',
        foreground: 'oklch(0.985 0 0)',
      },
    },
  },

  typography: {
    fontFamilies: {
      sans: "'Geist Variable', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      heading: "'Geist Variable', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace",
    },
    fontSizes: {
      xs: { size: '0.75rem', lineHeight: '1rem' }, // 12px
      sm: { size: '0.875rem', lineHeight: '1.25rem' }, // 14px
      base: { size: '1rem', lineHeight: '1.5rem' }, // 16px
      lg: { size: '1.125rem', lineHeight: '1.75rem' }, // 18px
      xl: { size: '1.25rem', lineHeight: '1.75rem' }, // 20px
      '2xl': { size: '1.5rem', lineHeight: '2rem' }, // 24px
      '3xl': { size: '1.875rem', lineHeight: '2.25rem' }, // 30px
      '4xl': { size: '2.25rem', lineHeight: '2.5rem' }, // 36px
    },
    fontWeights: {
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    },
  },

  spacing: {
    // 4px increment scale standard for enterprise dashboards
    none: '0px',
    1: '0.25rem', // 4px
    2: '0.5rem', // 8px
    3: '0.75rem', // 12px
    4: '1rem', // 16px
    5: '1.25rem', // 20px
    6: '1.5rem', // 24px
    8: '2rem', // 32px
    10: '2.5rem', // 40px
    12: '3rem', // 48px
    16: '4rem', // 64px
  },

  radius: {
    none: '0px',
    sm: 'calc(var(--radius) * 0.6)', // ~6px default
    md: 'calc(var(--radius) * 0.8)', // ~8px default
    lg: 'var(--radius)', // 10px default
    xl: 'calc(var(--radius) * 1.4)', // 14px default
    '2xl': 'calc(var(--radius) * 1.8)', // 18px default
    full: '9999px',
  },

  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    default: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  },

  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },

  zIndex: {
    hide: -1,
    base: 0,
    docked: 10,
    dropdown: 1000,
    sticky: 1100,
    banner: 1200,
    overlay: 1300,
    modal: 1400,
    popover: 1500,
    toast: 1600,
    tooltip: 1700,
  },
} as const;

export type DesignTokens = typeof tokens;
export type BrandPreset = keyof typeof tokens.colors.brand;
