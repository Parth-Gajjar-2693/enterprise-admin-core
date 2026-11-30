import { useState } from 'react';
import {
  ShieldCheck,
  LogIn,
  KeyRound,
  RotateCcw,
  MailCheck,
  UserCheck,
  LogOut,
} from 'lucide-react';
import { LoginPage } from '@/pages/auth/LoginPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { TwoFactorPage } from '@/pages/auth/TwoFactorPage';
import { VerifyEmailPage } from '@/pages/auth/VerifyEmailPage';
import { ProfilePage } from '@/pages/auth/ProfilePage';
import { tokenManager } from '@/services/api/tokenManager';
import { useLogoutMutation } from '@/services/api/endpoints/authApi';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentUser, selectIsAuthenticated } from '@/store/slices/userSlice';
import { WidgetCard } from '@/components/data-display/WidgetCard';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { Button } from '@/components/ui/button';
import { notify } from '@/components/feedback/Toast';

type AuthView =
  | 'login'
  | '2fa'
  | 'forgot'
  | 'reset'
  | 'verify-email'
  | 'profile';

export function AuthShowcase() {
  const [currentView, setCurrentView] = useState<AuthView>('login');
  const [demo2FAToken, setDemo2FAToken] = useState<string>('sample_2fa_token_xyz');

  const currentUser = useAppSelector(selectCurrentUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      notify.info('Logged out', { description: 'Access tokens cleared from browser storage.' });
      setCurrentView('login');
    } catch {
      notify.info('Logged out');
      setCurrentView('login');
    }
  };

  return (
    <div className="space-y-6">
      {/* ─── Top Control Bar: Fast Switch Between Auth Flows ─────────────────── */}
      <WidgetCard
        title="Authentication Workflow Navigator"
        subtitle="Switch between all 11 authentication flows built with standardized existing components"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={currentView === 'login' ? 'default' : 'outline'}
                onClick={() => setCurrentView('login')}
                className="text-xs"
              >
                <LogIn className="mr-1.5 size-3.5" />
                1. Login & Remember Me
              </Button>

              <Button
                size="sm"
                variant={currentView === '2fa' ? 'default' : 'outline'}
                onClick={() => setCurrentView('2fa')}
                className="text-xs"
              >
                <ShieldCheck className="mr-1.5 size-3.5" />
                2. Two-Factor (2FA)
              </Button>

              <Button
                size="sm"
                variant={currentView === 'forgot' ? 'default' : 'outline'}
                onClick={() => setCurrentView('forgot')}
                className="text-xs"
              >
                <KeyRound className="mr-1.5 size-3.5" />
                3. Forgot Password
              </Button>

              <Button
                size="sm"
                variant={currentView === 'reset' ? 'default' : 'outline'}
                onClick={() => setCurrentView('reset')}
                className="text-xs"
              >
                <RotateCcw className="mr-1.5 size-3.5" />
                4. Reset Password
              </Button>

              <Button
                size="sm"
                variant={currentView === 'verify-email' ? 'default' : 'outline'}
                onClick={() => setCurrentView('verify-email')}
                className="text-xs"
              >
                <MailCheck className="mr-1.5 size-3.5" />
                5. Email Verification
              </Button>

              <Button
                size="sm"
                variant={currentView === 'profile' ? 'default' : 'outline'}
                onClick={() => setCurrentView('profile')}
                className="text-xs"
              >
                <UserCheck className="mr-1.5 size-3.5" />
                6. Profile, Security & Sessions
              </Button>
            </div>

            {/* Logout button */}
            {isAuthenticated && (
              <Button
                size="sm"
                variant="destructive"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="text-xs"
              >
                <LogOut className="mr-1.5 size-3.5" />
                {isLoggingOut ? 'Logging out...' : 'Logout Session'}
              </Button>
            )}
          </div>

          {/* Session & Token Diagnostic Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg border border-border bg-muted/20 p-3 text-xs">
            <div>
              <span className="text-muted-foreground block text-[11px]">Authentication State:</span>
              <div className="flex items-center gap-2 mt-1">
                <StatusBadge status={isAuthenticated ? 'active' : 'inactive'} size="sm" />
                <span className="font-semibold text-foreground">
                  {isAuthenticated ? 'Authenticated' : 'Guest / Logged Out'}
                </span>
              </div>
            </div>

            <div>
              <span className="text-muted-foreground block text-[11px]">Active User Profile:</span>
              <span className="font-mono text-foreground mt-1 block truncate">
                {currentUser?.email || 'None'} ({currentUser?.role || 'None'})
              </span>
            </div>

            <div>
              <span className="text-muted-foreground block text-[11px]">Token Storage Status:</span>
              <span className="font-mono text-foreground mt-1 block truncate">
                {tokenManager.getAccessToken() ? 'Bearer Token Active in Storage' : 'No Token in Storage'}
              </span>
            </div>
          </div>
        </div>
      </WidgetCard>

      {/* ─── Render Selected Authentication View ─────────────────────────────── */}
      <div className="overflow-hidden rounded-xl border border-border bg-background shadow-xs">
        {currentView === 'login' && (
          <LoginPage
            onSuccess={() => setCurrentView('profile')}
            onNavigateToForgot={() => setCurrentView('forgot')}
            onRequireTwoFactor={(tok) => {
              setDemo2FAToken(tok);
              setCurrentView('2fa');
            }}
          />
        )}

        {currentView === '2fa' && (
          <TwoFactorPage
            twoFactorToken={demo2FAToken}
            onSuccess={() => setCurrentView('profile')}
            onBackToLogin={() => setCurrentView('login')}
          />
        )}

        {currentView === 'forgot' && (
          <ForgotPasswordPage onBackToLogin={() => setCurrentView('login')} />
        )}

        {currentView === 'reset' && (
          <ResetPasswordPage
            onSuccess={() => setCurrentView('login')}
          />
        )}

        {currentView === 'verify-email' && (
          <VerifyEmailPage
            onProceedToDashboard={() => setCurrentView('profile')}
          />
        )}

        {currentView === 'profile' && (
          <div className="p-6">
            <ProfilePage />
          </div>
        )}
      </div>
    </div>
  );
}
