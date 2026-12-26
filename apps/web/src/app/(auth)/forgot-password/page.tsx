'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { useForgotPassword } from '@/features/auth/use-auth';
import { ApiError } from '@/lib/api-client';
import { AuthShell } from '../_components/AuthShell';

export default function ForgotPasswordPage() {
  const forgotMutation = useForgotPassword();
  const [email, setEmail] = useState('');
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setResultMessage(null);
    setDevToken(null);

    try {
      const response = await forgotMutation.mutateAsync({ email });
      setResultMessage(response.message);
      if (response.devResetToken) {
        setDevToken(response.devResetToken);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Unable to request password reset.',
      );
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email address and we will issue a password reset token."
      footer={
        <>
          Remembered your password?{' '}
          <Link
            href="/login"
            className="focus-light rounded-[4px] font-semibold underline underline-offset-4"
            style={{ color: 'var(--ink)' }}
          >
            Back to sign in
          </Link>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-semibold"
            style={{ color: 'var(--ink)' }}
          >
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="focus-light mt-1.5 w-full rounded-[4px] border bg-white px-3 py-2.5 text-sm outline-none transition-colors"
            style={{
              borderColor: 'var(--line-light)',
              color: 'var(--ink)',
            }}
          />
        </div>

        {errorMessage ? (
          <p className="rounded-[4px] border border-[#9E2A2B]/30 bg-[#FDF2F2] px-3 py-2 text-sm text-[#8B1E20]">
            {errorMessage}
          </p>
        ) : null}

        {resultMessage ? (
          <div
            className="rounded-[4px] border px-3 py-2.5 text-sm"
            style={{
              borderColor: 'var(--forest)',
              backgroundColor: 'var(--paper)',
              color: 'var(--ink)',
            }}
          >
            <p>{resultMessage}</p>
            {devToken ? (
              <div
                className="mt-2 border-t pt-2 text-xs"
                style={{ borderColor: 'var(--line-light)' }}
              >
                <p className="font-semibold">Development reset link:</p>
                <Link
                  href={`/reset-password?token=${encodeURIComponent(devToken)}`}
                  className="focus-light mt-1 inline-block break-all rounded-[4px] font-mono underline"
                >
                  Continue to reset password
                </Link>
              </div>
            ) : null}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={forgotMutation.isPending}
          className="focus-light ease-atelier inline-flex w-full items-center justify-center gap-2 rounded-[4px] bg-[var(--lime)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors duration-200 hover:bg-[var(--lime-hover)] disabled:opacity-60"
        >
          {forgotMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : null}
          Send reset instructions
        </button>
      </form>
    </AuthShell>
  );
}
