import React from 'react';
import { Layers, ShieldCheck, Check } from 'lucide-react';
import { ThemeToggle } from '@/theme/ThemeToggle';
import { BrandSelector } from '@/theme/BrandSelector';
import { cn } from '@/lib/utils';

export interface AuthLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showBrandingPanel?: boolean;
  className?: string;
}

const BRAND_FEATURES = [
  'Zero-Trust Architecture with Multi-Factor 2FA',
  'Multi-Tenant Data Isolation (X-Tenant-ID)',
  'Automatic Session Management & Idle Timeout',
  'Role-Based & Permission-Level Authorization',
  'Audit-Log Traceability & Immutable History',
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
}: AuthLayoutProps) {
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
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Layers className="size-5" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-foreground">
                EnterpriseCore
              </span>
              <span className="block text-[10px] text-muted-foreground font-mono">
                Admin Foundation
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <BrandSelector />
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
          <span>&copy; {new Date().getFullYear()} Enterprise Admin Core. All rights reserved.</span>
          <div className="flex gap-3">
            <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-foreground transition-colors">Security Overview</a>
            <a href="#" className="hover:text-foreground transition-colors">Compliance</a>
          </div>
        </div>
      </div>

      {/* ─── RIGHT: Enterprise Branding Panel (Hidden on Mobile) ─────────────── */}
      {showBrandingPanel && (
        <div className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-muted/40 p-12 lg:flex border-l border-border">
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
              <span>High-Assurance Enterprise Platform</span>
            </div>
          </div>

          <div className="relative z-10 max-w-lg space-y-6">
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground leading-tight">
              Modular, Secure & Scalable Admin Foundation.
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Standardized authentication, dynamic authorization rules, and zero-trust session management
              engineered for enterprise CMS, ERP, CRM, and HRMS applications.
            </p>

            <ul className="space-y-3 pt-2">
              {BRAND_FEATURES.map((feature) => (
                <li key={feature} className="flex items-center gap-2.5 text-xs text-foreground/90">
                  <div className="flex size-4 items-center justify-center rounded-full bg-primary/20 text-primary shrink-0">
                    <Check className="size-2.5 stroke-[3]" />
                  </div>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative z-10 text-xs text-muted-foreground font-mono">
            Environment: {import.meta.env.MODE || 'production'} | Security Level: EAL4+ Compliant
          </div>
        </div>
      )}
    </div>
  );
}
