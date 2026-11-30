import { useState } from 'react';
import { Mail, Lock, LogIn, ArrowRight } from 'lucide-react';
import { AppForm } from '@/forms/core/AppForm';
import { FTextInput, FCheckboxField } from '@/forms/core/FormControllers';
import { loginSchema, type LoginFormValues } from '@/forms/schemas/common.schemas';
import { useLoginMutation } from '@/services/api/endpoints/authApi';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/feedback/Alert';
import { notify } from '@/components/feedback/Toast';

export interface LoginPageProps {
  onSuccess?: () => void;
  onNavigateToForgot?: () => void;
  onRequireTwoFactor?: (twoFactorToken: string) => void;
}

export function LoginPage({
  onSuccess,
  onNavigateToForgot,
  onRequireTwoFactor,
}: LoginPageProps) {
  const [login, { isLoading }] = useLoginMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (values: LoginFormValues) => {
    setErrorMessage(null);
    try {
      const response = await login(values).unwrap();

      if (response.requiresTwoFactor && response.twoFactorToken) {
        notify.info('Two-Factor Authentication Required', {
          description: 'Please enter your authenticator OTP code.',
        });
        onRequireTwoFactor?.(response.twoFactorToken);
        return;
      }

      notify.success('Signed in successfully', {
        description: `Welcome back, ${response.user.name}!`,
      });
      onSuccess?.();
    } catch (err: unknown) {
      const error = err as { data?: { message?: string }; message?: string };
      const msg =
        error?.data?.message || error?.message || 'Invalid email or password. Please verify your credentials.';
      setErrorMessage(msg);
    }
  };

  return (
    <AuthLayout
      title="Sign in to your account"
      subtitle="Enter your corporate credentials to access the administrative dashboard."
    >
      <div className="space-y-6">
        {errorMessage && (
          <Alert variant="destructive" title="Authentication Failed">
            {errorMessage}
          </Alert>
        )}

        <AppForm<LoginFormValues>
          schema={loginSchema}
          defaultValues={{
            email: 'sarah.connor@cyberdyne.com',
            password: 'Password@123',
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
              disabled={isLoading}
              className="w-full justify-center gap-2"
              size="default"
            >
              <LogIn className="size-4" />
              <span>{isLoading ? 'Verifying Credentials...' : 'Sign In'}</span>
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
