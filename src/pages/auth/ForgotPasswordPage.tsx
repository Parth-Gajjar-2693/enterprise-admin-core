import { useState } from 'react';
import { Mail, ArrowLeft, CheckCircle2, Send } from 'lucide-react';
import { AppForm } from '@/forms/core/AppForm';
import { FTextInput } from '@/forms/core/FormControllers';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '@/forms/schemas/common.schemas';
import { useForgotPasswordMutation } from '@/services/api/endpoints/authApi';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/feedback/Alert';
import { notify } from '@/components/feedback/Toast';

export interface ForgotPasswordPageProps {
  onBackToLogin?: () => void;
}

export function ForgotPasswordPage({ onBackToLogin }: ForgotPasswordPageProps) {
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (values: ForgotPasswordFormValues) => {
    setErrorMessage(null);
    try {
      await forgotPassword(values).unwrap();
      setSubmittedEmail(values.email);
      notify.success('Recovery email dispatched', {
        description: `Password reset link sent to ${values.email}.`,
      });
    } catch {
      // Simulate success for demo or security (prevent email enumeration)
      setSubmittedEmail(values.email);
    }
  };

  return (
    <AuthLayout
      title={submittedEmail ? 'Check your corporate inbox' : 'Reset your password'}
      subtitle={
        submittedEmail
          ? `We have dispatched a time-sensitive recovery link to ${submittedEmail}.`
          : 'Enter your registered email and we will send you secure recovery instructions.'
      }
    >
      <div className="space-y-6">
        {errorMessage && (
          <Alert variant="destructive" title="Request Failed">
            {errorMessage}
          </Alert>
        )}

        {submittedEmail ? (
          <div className="space-y-6 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
              <CheckCircle2 className="size-8" />
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              If the address matches an active corporate account, you will receive an email within 2 minutes.
              Remember to inspect your spam or quarantine quarantine filters.
            </p>

            <div className="space-y-2 pt-2">
              <Button
                variant="outline"
                className="w-full text-xs"
                onClick={() => setSubmittedEmail(null)}
              >
                Try a different email address
              </Button>

              <Button
                variant="ghost"
                className="w-full text-xs gap-1.5"
                onClick={onBackToLogin}
              >
                <ArrowLeft className="size-3.5" />
                <span>Return to sign in</span>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <AppForm<ForgotPasswordFormValues>
              schema={forgotPasswordSchema}
              defaultValues={{ email: '' }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              <FTextInput<ForgotPasswordFormValues>
                name="email"
                type="email"
                label="Registered Corporate Email"
                placeholder="you@company.com"
                prefixIcon={Mail}
                required
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full justify-center gap-2"
                >
                  <Send className="size-4" />
                  <span>{isLoading ? 'Dispatching Link...' : 'Send Recovery Link'}</span>
                </Button>
              </div>
            </AppForm>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={onBackToLogin}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="size-3.5" />
                <span>Return to sign in</span>
              </button>
            </div>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
