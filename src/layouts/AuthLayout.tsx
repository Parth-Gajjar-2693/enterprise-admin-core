import React from 'react';
import { Layers, ShieldCheck, Check } from 'lucide-react';
import { ThemeToggle } from '@/theme/ThemeToggle';
import { BrandSelector } from '@/theme/BrandSelector';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

export interface AuthLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showBrandingPanel?: boolean;
  className?: string;
  presentation?: 'core' | 'product';
}

const BRAND_FEATURES = [
  'Zero-Trust Architecture with Multi-Factor 2FA',
  'Multi-Tenant Data Isolation (X-Tenant-ID)',
  'Automatic Session Management & Idle Timeout',
  'Role-Based & Permission-Level Authorization',
  'Audit-Log Traceability & Immutable History',
];

const PRODUCT_FEATURES = [
  'One workspace for teams, companies, and branches',
  'Clear role and permission management',
  'A shared view of activity and notifications',
  'Simple tools for day-to-day operations',
];

/**
 * Enterprise AuthLayout.
 * Standard full-screen layout for all unauthenticated and credential workflows.
 */
export function AuthLayout({
  children,
  title,
  subtitle,
  showBrandingPanel = true,
  className,
  presentation = 'core',
}: AuthLayoutProps) {
  const isProductPresentation = presentation === 'product';
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* ─── LEFT: Form Area ─────────────────────────────────────────────────── */}
      <div
        className={cn(
          'relative flex flex-1 flex-col justify-between px-6 py-8 sm:px-10 lg:px-12',
          showBrandingPanel && 'lg:max-w-xl xl:max-w-2xl'
        )}
      >
        {/* Top bar with Branding + Theme Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                'flex size-9 items-center justify-center rounded-lg text-primary-foreground shadow-sm',
                isProductPresentation
                  ? 'bg-gradient-to-br from-indigo-500 to-blue-700'
                  : 'bg-primary'
              )}
            >
              {isProductPresentation ? (
                <span className="text-sm font-bold tracking-tight">N</span>
              ) : (
                <Layers className="size-5" />
              )}
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-foreground">
                {isProductPresentation ? 'NSTACK SOFTECH' : t('Enterprise Core')}
              </span>
              <span className="block text-[10px] text-muted-foreground font-mono">
                {isProductPresentation ? t('Operations Workspace') : t('Admin Platform')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isProductPresentation && <BrandSelector />}
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>

        {/* Center Content Card */}
        <div className={cn('mx-auto w-full max-w-md py-8', className)}>
          {title && (
            <div className="mb-6 space-y-1">
              <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
              {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
            </div>
          )}

          {children}
        </div>

        {/* Footer info */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-border pt-4 text-[11px] text-muted-foreground">
          <span>
            &copy; {new Date().getFullYear()}{' '}
            {isProductPresentation ? 'NSTACK SOFTECH' : t('Enterprise Admin Core')}. {t('All rights reserved.')}
          </span>
          <div className="flex gap-3">
            <a href="#" className="hover:text-foreground transition-colors">{t('Privacy Policy')}</a>
            <a href="#" className="hover:text-foreground transition-colors">{t('Security Overview')}</a>
            <a href="#" className="hover:text-foreground transition-colors">{t('Compliance')}</a>
          </div>
        </div>
      </div>

      {/* ─── RIGHT: Enterprise Branding Panel (Hidden on Mobile) ─────────────── */}
      {showBrandingPanel && (
        <div
          className={cn(
            'relative hidden flex-1 flex-col justify-between overflow-hidden p-12 lg:flex border-l border-border',
            isProductPresentation
              ? 'bg-gradient-to-br from-blue-50 via-white to-indigo-100 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950'
              : 'bg-muted/40'
          )}
        >
          {/* Subtle Background Accent Pattern */}
          <div
            className="absolute inset-0 opacity-[0.03] dark:opacity-[0.07] pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
              backgroundSize: '24px 24px',
            }}
          />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <ShieldCheck className="size-4" />
              <span>
                {isProductPresentation
                  ? t('NSTACK SOFTECH · BUSINESS OPERATIONS')
                  : t('High-Assurance Enterprise Platform')}
              </span>
            </div>
          </div>

          <div className="relative z-10 max-w-lg space-y-6">
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground leading-tight">
              {isProductPresentation
                ? t('Your organization, connected.')
                : t('Modular, Secure & Scalable Admin Foundation.')}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {isProductPresentation
                ? t('Bring your people, teams, and everyday operations together in one clear workspace.')
                : t('Standardized authentication, dynamic authorization rules, and zero-trust session management engineered for enterprise CMS, ERP, CRM, and HRMS applications.')}
            </p>

            <ul className="space-y-3 pt-2">
              {(isProductPresentation ? PRODUCT_FEATURES : BRAND_FEATURES).map((feature) => (
                <li key={feature} className="flex items-center gap-2.5 text-xs text-foreground/90">
                  <div className="flex size-4 items-center justify-center rounded-full bg-primary/20 text-primary shrink-0">
                    <Check className="size-2.5 stroke-[3]" />
                  </div>
                  <span>{t(feature)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative z-10 text-xs text-muted-foreground font-mono">
            {isProductPresentation
              ? 'NSTACK SOFTECH | Operations Workspace'
              : `Environment: ${import.meta.env.MODE || 'production'} | Security Level: EAL4+ Compliant`}
          </div>
        </div>
      )}
    </div>
  );
}
