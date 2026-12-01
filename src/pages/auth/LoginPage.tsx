import { useState } from 'react';
import { Mail, Lock, LogIn, ArrowRight } from 'lucide-react';
import { AppForm } from '@/forms/core/AppForm';
import { FTextInput, FCheckboxField } from '@/forms/core/FormControllers';
import { loginSchema, type LoginFormValues } from '@/forms/schemas/common.schemas';
import { tokenManager } from '@/services/api/tokenManager';
import { useAppDispatch } from '@/store/hooks';
import { setCurrentUser } from '@/store/slices/userSlice';
import type { UserProfile } from '@/store/slices/userSlice';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/feedback/Alert';
import { notify } from '@/components/feedback/Toast';

const DEMO_ADMIN = {
  email: 'admin@nstacksoftech.com',
  password: 'Nstack@123',
  user: {
    id: 'USR-ADMIN-01',
    name: 'Nstack Admin',
    email: 'admin@nstacksoftech.com',
    department: 'Operations',
    role: 'super_admin',
    permissions: ['*'],
  } satisfies UserProfile,
};

export interface LoginPageProps {
  presentation?: 'core' | 'product';
  onSuccess?: () => void;
  onNavigateToForgot?: () => void;
  onRequireTwoFactor?: (twoFactorToken: string) => void;
}

export function LoginPage({
  presentation = 'core',
  onSuccess,
  onNavigateToForgot,
}: LoginPageProps) {
  const dispatch = useAppDispatch();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (values: LoginFormValues) => {
    setErrorMessage(null);
    if (
      values.email.trim().toLowerCase() !== DEMO_ADMIN.email ||
      values.password !== DEMO_ADMIN.password
    ) {
      setErrorMessage('Invalid email or password. Please verify your demo credentials.');
      return;
    }

    tokenManager.setTokens('demo-admin-access-token', undefined, values.rememberMe ?? false);
    dispatch(setCurrentUser(DEMO_ADMIN.user));
    notify.success('Signed in successfully', {
      description: `Welcome back, ${DEMO_ADMIN.user.name}!`,
    });
    onSuccess?.();
  };

  return (
    <AuthLayout
      presentation={presentation}
      title={presentation === 'product' ? 'Welcome back' : 'Sign in to your account'}
      subtitle={
        presentation === 'product'
          ? 'Sign in to your NSTACK SOFTECH operations workspace.'
          : 'Enter your corporate credentials to access the administrative dashboard.'
      }
    >
      <div className="space-y-6">
        <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-xs">
          <p className="font-semibold text-foreground">Demo administrator account</p>
          <p className="mt-1 text-muted-foreground">
            Email: <span className="font-mono text-foreground">{DEMO_ADMIN.email}</span>
          </p>
          <p className="text-muted-foreground">
            Password: <span className="font-mono text-foreground">{DEMO_ADMIN.password}</span>
          </p>
        </div>

        {errorMessage && (
          <Alert variant="destructive" title="Authentication Failed">
            {errorMessage}
          </Alert>
        )}

        <AppForm<LoginFormValues>
          schema={loginSchema}
          defaultValues={{
            email: DEMO_ADMIN.email,
            password: DEMO_ADMIN.password,
            rememberMe: true,
          }}
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          {/* Email Field with Mail Icon */}
          <FTextInput<LoginFormValues>
            name="email"
            type="email"
            label="Corporate Email"
            placeholder="you@company.com"
            prefixIcon={Mail}
            required
          />

          {/* Password Field with Show/Hide Toggle */}
          <div className="space-y-1">
            <FTextInput<LoginFormValues>
              name="password"
              type="password"
              label="Password"
              placeholder="••••••••••••"
              prefixIcon={Lock}
              required
            />
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={onNavigateToForgot}
                className="text-xs font-medium text-primary hover:underline"
              >
                Forgot your password?
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <FCheckboxField<LoginFormValues>
            name="rememberMe"
            label="Keep me signed in on this device for 30 days"
            description="Recommended only on private, encrypted company workstations."
          />

          {/* Submit Action */}
          <div className="pt-2">
            <Button
              type="submit"
              className={
                presentation === 'product'
                  ? 'w-full justify-center gap-2 bg-indigo-600 text-white hover:bg-indigo-700'
                  : 'w-full justify-center gap-2'
              }
              size="default"
            >
              <LogIn className="size-4" />
              <span>Sign In</span>
            </Button>
          </div>
        </AppForm>

        {/* Alternative SSO Notice */}
        <div className="rounded-lg border border-border bg-muted/20 p-3 text-center text-xs text-muted-foreground">
          <span>Enterprise Single Sign-On (SAML/Okta/Azure AD) is enabled for your domain. </span>
          <a href="#" className="font-semibold text-primary hover:underline inline-flex items-center gap-0.5 ml-1">
            <span>SSO Login</span>
            <ArrowRight className="size-3" />
          </a>
        </div>
      </div>
    </AuthLayout>
  );
}
