'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { useResetPassword } from '@/features/auth/use-auth';
import { ApiError } from '@/lib/api-client';
import { AuthShell } from '../_components/AuthShell';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resetMutation = useResetPassword();

  const [token, setToken] = useState(searchParams.get('token') ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const response = await resetMutation.mutateAsync({ token, newPassword });
      setSuccessMessage(response.message);
      setTimeout(() => {
        router.push('/login');
      }, 1200);
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Unable to reset password.',
      );
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
      <div>
        <label
          htmlFor="token"
          className="block text-sm font-semibold"
          style={{ color: 'var(--ink)' }}
        >
          Reset token
        </label>
        <input
          id="token"
          type="text"
          required
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Paste your reset token"
          className="focus-light mt-1.5 w-full rounded-[4px] border bg-white px-3 py-2.5 font-mono text-xs outline-none transition-colors"
          style={{
            borderColor: 'var(--line-light)',
            color: 'var(--ink)',
          }}
        />
      </div>

      <div>
        <label
          htmlFor="newPassword"
          className="block text-sm font-semibold"
          style={{ color: 'var(--ink)' }}
        >
          New password
        </label>
        <input
          id="newPassword"
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="At least 8 characters"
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

      {successMessage ? (
        <p
          className="rounded-[4px] border px-3 py-2 text-sm"
          style={{
            borderColor: 'var(--forest)',
            backgroundColor: 'var(--paper)',
            color: 'var(--ink)',
          }}
        >
          {successMessage}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={resetMutation.isPending}
        className="focus-light ease-atelier inline-flex w-full items-center justify-center gap-2 rounded-[4px] bg-[var(--lime)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors duration-200 hover:bg-[var(--lime-hover)] disabled:opacity-60"
      >
        {resetMutation.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : null}
        Update password
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Enter your reset token and choose a new password."
      footer={
        <Link
          href="/login"
          className="focus-light rounded-[4px] font-semibold underline underline-offset-4"
          style={{ color: 'var(--ink)' }}
        >
          Back to sign in
        </Link>
      }
    >
      <Suspense
        fallback={
          <p className="mt-6 text-sm" style={{ color: 'var(--muted-light)' }}>
            Loading...
          </p>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
