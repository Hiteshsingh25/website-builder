'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Layers, Loader2 } from 'lucide-react';
import { useForgotPassword } from '@/features/auth/use-auth';
import { ApiError } from '@/lib/api-client';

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
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-zinc-900"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white">
            <Layers className="h-4 w-4" />
          </span>
          AtelierBuilder
        </Link>

        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
          Reset your password
        </h1>
        <p className="mt-1.5 text-sm text-zinc-500">
          Enter your email address and we will issue a password reset token.
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-zinc-700"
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
              className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
            />
          </div>

          {errorMessage ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {errorMessage}
            </p>
          ) : null}

          {resultMessage ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800">
              <p>{resultMessage}</p>
              {devToken ? (
                <div className="mt-2 border-t border-emerald-200 pt-2 text-xs">
                  <p className="font-medium">Development reset link:</p>
                  <Link
                    href={`/reset-password?token=${encodeURIComponent(devToken)}`}
                    className="mt-1 inline-block break-all font-mono underline"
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60"
          >
            {forgotMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : null}
            Send reset instructions
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500">
          Remembered your password?{' '}
          <Link
            href="/login"
            className="font-medium text-zinc-900 hover:underline"
          >
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
