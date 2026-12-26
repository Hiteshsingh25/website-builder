'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { useRegister } from '@/features/auth/use-auth';
import { ApiError } from '@/lib/api-client';
import { AuthShell } from '../_components/AuthShell';

export default function RegisterPage() {
  const router = useRouter();
  const registerMutation = useRegister();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    try {
      await registerMutation.mutateAsync({ name, email, password });
      router.push('/dashboard');
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Unable to create account. Please try again.',
      );
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start building and publishing professional websites without code."
      footer={
        <>
          Already have an account?{' '}
          <Link
            href="/login"
            className="focus-light rounded-[4px] font-semibold underline underline-offset-4"
            style={{ color: 'var(--ink)' }}
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-semibold"
            style={{ color: 'var(--ink)' }}
          >
            Full name
          </label>
          <input
            id="name"
            type="text"
            required
            minLength={2}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Doe"
            className="focus-light mt-1.5 w-full rounded-[4px] border bg-white px-3 py-2.5 text-sm outline-none transition-colors"
            style={{
              borderColor: 'var(--line-light)',
              color: 'var(--ink)',
            }}
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-semibold"
            style={{ color: 'var(--ink)' }}
          >
            Work or personal email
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
          <label
            htmlFor="password"
            className="block text-sm font-semibold"
            style={{ color: 'var(--ink)' }}
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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

        <button
          type="submit"
          disabled={registerMutation.isPending}
          className="focus-light ease-atelier inline-flex w-full items-center justify-center gap-2 rounded-[4px] bg-[var(--lime)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors duration-200 hover:bg-[var(--lime-hover)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {registerMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : null}
          Create account
        </button>
      </form>
    </AuthShell>
  );
}
