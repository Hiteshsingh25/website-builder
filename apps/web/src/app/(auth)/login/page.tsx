'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { useLogin } from '@/features/auth/use-auth';
import { ApiError } from '@/lib/api-client';
import { AuthShell } from '../_components/AuthShell';

export default function LoginPage() {
  const router = useRouter();
  const loginMutation = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    try {
      await loginMutation.mutateAsync({ email, password });
      router.push('/dashboard');
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Unable to sign in. Please try again.',
      );
    }
  };

  return (
    <AuthShell
      title="Sign in to your account"
      subtitle="Manage your business websites and open the visual editor."
      footer={
        <>
          New to AtelierBuilder?{' '}
          <Link
            href="/register"
            className="focus-light rounded-[4px] font-semibold underline underline-offset-4"
            style={{ color: 'var(--ink)' }}
          >
            Create an account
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
            autoComplete="email"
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

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-sm font-semibold"
              style={{ color: 'var(--ink)' }}
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="focus-light rounded-[4px] text-xs font-semibold underline underline-offset-4"
              style={{ color: 'var(--muted-light)' }}
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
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

        <button
          type="submit"
          disabled={loginMutation.isPending}
          className="focus-light ease-atelier inline-flex w-full items-center justify-center gap-2 rounded-[4px] bg-[var(--lime)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors duration-200 hover:bg-[var(--lime-hover)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loginMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : null}
          Sign in
        </button>
      </form>
    </AuthShell>
  );
}
