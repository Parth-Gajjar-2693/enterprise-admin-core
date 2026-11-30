import { useState, useRef, useEffect } from 'react';
import { ShieldCheck, ArrowLeft, KeyRound, RefreshCw } from 'lucide-react';
import { useVerify2FAMutation } from '@/services/api/endpoints/authApi';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/feedback/Alert';
import { notify } from '@/components/feedback/Toast';

export interface TwoFactorPageProps {
  twoFactorToken?: string;
  onSuccess?: () => void;
  onBackToLogin?: () => void;
}

export function TwoFactorPage({
  twoFactorToken = 'temp_2fa_token_xyz',
  onSuccess,
  onBackToLogin,
}: TwoFactorPageProps) {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [backupCode, setBackupCode] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const [verify2FA, { isLoading }] = useVerify2FAMutation();

  useEffect(() => {
    if (!useBackupCode) {
      inputsRef.current[0]?.focus();
    }
  }, [useBackupCode]);

  const handleDigitChange = (index: number, value: string) => {
    const char = value.slice(-1);
    const newDigits = [...digits];
    newDigits[index] = char;
    setDigits(newDigits);

    // Auto advance focus
    if (char && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 filled
    if (newDigits.every((d) => d !== '') && index === 5) {
      submitCode(newDigits.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      const arr = pasted.split('');
      setDigits(arr);
      inputsRef.current[5]?.focus();
      submitCode(pasted);
    }
  };

  const submitCode = async (code: string) => {
    setErrorMessage(null);
    try {
      await verify2FA({
        code,
        twoFactorToken,
      }).unwrap();

      notify.success('Two-factor authentication verified', {
        description: 'Identity confirmed with hardware/authenticator token.',
      });
      onSuccess?.();
    } catch (err: unknown) {
      const error = err as { data?: { message?: string }; message?: string };
      setErrorMessage(
        error?.data?.message || error?.message || 'Invalid 6-digit verification code. Please check your authenticator.'
      );
      setDigits(['', '', '', '', '', '']);
      inputsRef.current[0]?.focus();
    }
  };

  return (
    <AuthLayout
      title="Two-Factor Authentication"
      subtitle="Enter the 6-digit one-time code from your authenticator app (Google Authenticator, Authy, or Duo)."
    >
      <div className="space-y-6">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <ShieldCheck className="size-6" />
        </div>

        {errorMessage && (
          <Alert variant="destructive" title="Verification Failed">
            {errorMessage}
          </Alert>
        )}

        {!useBackupCode ? (
          <div className="space-y-4">
            {/* 6 Digit Inputs */}
            <div className="flex justify-center gap-2.5" onPaste={handlePaste}>
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputsRef.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="size-11 sm:size-12 rounded-lg border border-border bg-background text-center text-lg font-bold shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring font-mono"
                  aria-label={`Digit ${index + 1}`}
                />
              ))}
            </div>

            <Button
              className="w-full justify-center gap-2"
              disabled={isLoading || digits.some((d) => d === '')}
              onClick={() => submitCode(digits.join(''))}
            >
              {isLoading ? (
                <>
                  <RefreshCw className="size-4 animate-spin" />
                  <span>Verifying Code...</span>
                </>
              ) : (
                'Verify & Proceed'
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Emergency Backup Recovery Code
              </label>
              <input
                type="text"
                placeholder="XXXX-XXXX-XXXX"
                value={backupCode}
                onChange={(e) => setBackupCode(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs font-mono shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <p className="text-[11px] text-muted-foreground">
                Backup codes are single-use alphanumeric strings generated when 2FA was initialized.
              </p>
            </div>

            <Button
              className="w-full justify-center"
              disabled={isLoading || !backupCode.trim()}
              onClick={() => submitCode(backupCode.trim())}
            >
              {isLoading ? 'Verifying Backup Code...' : 'Verify Backup Code'}
            </Button>
          </div>
        )}

        {/* Alternate recovery toggle */}
        <div className="flex flex-col items-center gap-2 border-t border-border pt-4 text-xs">
          <button
            type="button"
            onClick={() => setUseBackupCode(!useBackupCode)}
            className="font-medium text-primary hover:underline inline-flex items-center gap-1"
          >
            <KeyRound className="size-3.5" />
            <span>{useBackupCode ? 'Use 6-digit Authenticator Code' : 'Lost device? Use emergency backup code'}</span>
          </button>

          <button
            type="button"
            onClick={onBackToLogin}
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mt-1"
          >
            <ArrowLeft className="size-3.5" />
            <span>Return to sign in</span>
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}
