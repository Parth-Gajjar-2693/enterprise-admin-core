import { useState } from 'react';
import { Lock, CheckCircle2, ArrowRight } from 'lucide-react';
import { AppForm } from '@/forms/core/AppForm';
import { FTextInput } from '@/forms/core/FormControllers';
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '@/forms/schemas/common.schemas';
import { useResetPasswordMutation } from '@/services/api/endpoints/authApi';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/feedback/Alert';
import { ProgressBar } from '@/components/feedback/ProgressBar';
import { notify } from '@/components/feedback/Toast';

export interface ResetPasswordPageProps {
  token?: string;
  onSuccess?: () => void;
}

export function ResetPasswordPage({
  token = 'demo_reset_token_xyz123',
  onSuccess,
}: ResetPasswordPageProps) {
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const [isCompleted, setIsCompleted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [passwordValue, setPasswordValue] = useState('');

  // Password Strength Calculation
  const calculateStrength = (pwd: string) => {
    let score = 0;
    if (pwd.length >= 8) score += 25;
    if (/[A-Z]/.test(pwd)) score += 25;
    if (/[0-9]/.test(pwd)) score += 25;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 25;
    return score;
  };

  const strength = calculateStrength(passwordValue);
  const strengthVariant =
    strength <= 25 ? 'destructive' : strength <= 50 ? 'warning' : 'success';
  const strengthLabel =
    strength <= 25 ? 'Weak' : strength <= 75 ? 'Moderate' : 'Strong & Compliant';

  const handleSubmit = async (values: ResetPasswordFormValues) => {
    setErrorMessage(null);
    try {
      await resetPassword({
        token,
        password: values.password,
        confirmPassword: values.confirmPassword,
      }).unwrap();

      setIsCompleted(true);
      notify.success('Password updated successfully', {
        description: 'You can now sign in with your newly generated credentials.',
      });
    } catch (err: unknown) {
      const error = err as { data?: { message?: string }; message?: string };
      setErrorMessage(
        error?.data?.message || error?.message || 'Password reset link is expired or invalid.'
      );
    }
  };

  return (
    <AuthLayout
      title={isCompleted ? 'Password reset complete' : 'Set a new password'}
      subtitle={
        isCompleted
          ? 'Your corporate security credentials have been updated successfully.'
          : 'Choose a strong, unique password meeting enterprise security standards.'
      }
    >
      <div className="space-y-6">
        {errorMessage && (
          <Alert variant="destructive" title="Reset Failed">
            {errorMessage}
          </Alert>
        )}

        {isCompleted ? (
          <div className="space-y-6 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
              <CheckCircle2 className="size-8" />
            </div>

            <p className="text-xs text-muted-foreground">
              All active sessions on other devices have been invalidated for security assurance.
            </p>

            <div className="pt-2">
              <Button
                className="w-full justify-center gap-2"
                onClick={onSuccess}
              >
                <span>Proceed to Sign In</span>
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        ) : (
          <AppForm<ResetPasswordFormValues>
            schema={resetPasswordSchema}
            defaultValues={{
              password: '',
              confirmPassword: '',
            }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            {/* New Password */}
            <div className="space-y-2">
              <div
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  if (e.target.name === 'password') {
                    setPasswordValue(e.target.value);
                  }
                }}
              >
                <FTextInput<ResetPasswordFormValues>
                  name="password"
                  type="password"
                  label="New Secure Password"
                  placeholder="Min 8 characters, uppercase, number & symbol"
                  prefixIcon={Lock}
                  required
                />
              </div>

              {/* Live Strength Meter */}
              {passwordValue && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-muted-foreground">Strength:</span>
                    <span className="font-semibold text-foreground">{strengthLabel}</span>
                  </div>
                  <ProgressBar
                    value={strength}
                    variant={strengthVariant}
                    size="sm"
                  />
                  <div className="grid grid-cols-2 gap-1 text-[10px] text-muted-foreground pt-1">
                    <span className={passwordValue.length >= 8 ? 'text-success' : ''}>
                      ✓ 8+ Characters
                    </span>
                    <span className={/[A-Z]/.test(passwordValue) ? 'text-success' : ''}>
                      ✓ Uppercase Letter
                    </span>
                    <span className={/[0-9]/.test(passwordValue) ? 'text-success' : ''}>
                      ✓ Number (0-9)
                    </span>
                    <span className={/[^A-Za-z0-9]/.test(passwordValue) ? 'text-success' : ''}>
                      ✓ Symbol (!@#$)
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <FTextInput<ResetPasswordFormValues>
              name="confirmPassword"
              type="password"
              label="Confirm New Password"
              placeholder="Re-type new password"
              prefixIcon={Lock}
              required
            />

            <div className="pt-2">
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full justify-center"
              >
                {isLoading ? 'Updating Credentials...' : 'Update Password & Sign In'}
              </Button>
            </div>
          </AppForm>
        )}
      </div>
    </AuthLayout>
  );
}
