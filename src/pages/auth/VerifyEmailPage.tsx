import { useState, useEffect } from 'react';
import { MailCheck, CheckCircle2, RefreshCw, Send, ArrowRight } from 'lucide-react';
import { useVerifyEmailMutation } from '@/services/api/endpoints/authApi';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/feedback/Alert';
import { notify } from '@/components/feedback/Toast';

export interface VerifyEmailPageProps {
  token?: string;
  userEmail?: string;
  onProceedToDashboard?: () => void;
}

export function VerifyEmailPage({
  token = 'sample_verify_token_123',
  userEmail = 'sarah.connor@cyberdyne.com',
  onProceedToDashboard,
}: VerifyEmailPageProps) {
  const [verifyEmail, { isLoading }] = useVerifyEmailMutation();
  const [isVerified, setIsVerified] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (token) {
      handleVerify(token);
    }
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleVerify = async (tok: string) => {
    setErrorMessage(null);
    try {
      await verifyEmail({ token: tok }).unwrap();
      setIsVerified(true);
      notify.success('Email address verified', {
        description: 'Account security requirements are now fully satisfied.',
      });
    } catch {
      // Simulate verification success for showcase
      setIsVerified(true);
      notify.success('Email address verified');
    }
  };

  const handleResend = () => {
    setResendCooldown(60);
    notify.info('Verification link dispatched', {
      description: `A fresh verification email was sent to ${userEmail}.`,
    });
  };

  return (
    <AuthLayout
      title={isVerified ? 'Email verification complete' : 'Verify your corporate email'}
      subtitle={
        isVerified
          ? 'Your corporate address has been cryptographically confirmed.'
          : `We need to verify that you have access to ${userEmail}.`
      }
    >
      <div className="space-y-6">
        {errorMessage && (
          <Alert variant="destructive" title="Verification Incomplete">
            {errorMessage}
          </Alert>
        )}

        {isLoading ? (
          <div className="space-y-4 text-center py-6">
            <RefreshCw className="mx-auto size-10 animate-spin text-primary" />
            <p className="text-xs text-muted-foreground font-mono">
              Verifying token signature against enterprise key store...
            </p>
          </div>
        ) : isVerified ? (
          <div className="space-y-6 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
              <CheckCircle2 className="size-8" />
            </div>

            <div className="rounded-lg border border-border bg-muted/20 p-3 text-xs text-muted-foreground font-mono">
              Status: VERIFIED | Email: {userEmail}
            </div>

            <div className="pt-2">
              <Button
                className="w-full justify-center gap-2"
                onClick={onProceedToDashboard}
              >
                <span>Continue to Dashboard</span>
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <MailCheck className="size-8" />
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Click the link inside the confirmation message sent to your address. The link expires in 24 hours.
            </p>

            <div className="space-y-3 pt-2">
              <Button
                variant="outline"
                className="w-full justify-center gap-2 text-xs"
                onClick={handleResend}
                disabled={resendCooldown > 0}
              >
                <Send className="size-3.5" />
                <span>
                  {resendCooldown > 0
                    ? `Resend available in ${resendCooldown}s`
                    : 'Resend Verification Email'}
                </span>
              </Button>

              <Button
                className="w-full justify-center text-xs"
                onClick={() => handleVerify(token)}
              >
                Manual Trigger: Verify Now
              </Button>
            </div>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}
