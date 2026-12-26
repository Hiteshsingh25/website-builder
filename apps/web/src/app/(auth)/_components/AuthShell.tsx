import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

const WORKSPACE_HIGHLIGHTS = [
  '18 starter templates across 9 business categories',
  'Visual canvas with independent Tablet & Mobile overrides',
  'Draft autosave, undo/redo, and publish rollback snapshots',
] as const;

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div
      className="min-h-screen lg:grid lg:grid-cols-[440px_1fr]"
      style={{ backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
    >
      <aside
        className="flex flex-col justify-between border-b px-6 py-6 sm:px-10 lg:border-b-0 lg:border-r lg:py-10"
        style={{
          backgroundColor: 'var(--forest)',
          color: 'var(--paper)',
          borderColor: 'var(--line-dark)',
        }}
      >
        <div>
          <BrandMark href="/" variant="dark" />

          <div className="mt-8 hidden lg:block">
            <h2
              className="text-3xl font-semibold leading-[1.1] tracking-[-0.025em]"
              style={{ color: 'var(--paper)' }}
            >
              Your business online, designed{' '}
              <span style={{ color: 'var(--lime)' }}>by you</span>.
            </h2>
            <p
              className="mt-4 text-sm leading-relaxed"
              style={{ color: 'var(--muted-dark)' }}
            >
              Start from a category starter template, click any element to
              restyle it, verify every screen size, and publish when ready.
            </p>

            <ul
              className="mt-8 space-y-3 border-t pt-6"
              style={{ borderColor: 'var(--line-dark)' }}
            >
              {WORKSPACE_HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm"
                  style={{ color: 'var(--paper)' }}
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px]"
                    style={{
                      backgroundColor: 'var(--forest-2)',
                      color: 'var(--lime)',
                      border: '1px solid var(--line-dark)',
                    }}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="hidden lg:block">
          <Link
            href="/"
            className="focus-dark inline-flex items-center gap-2 rounded-[4px] text-xs font-semibold transition-colors"
            style={{ color: 'var(--muted-dark)' }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to AtelierBuilder home
          </Link>
        </div>
      </aside>

      <main className="flex items-center justify-center px-5 py-10 sm:px-10 sm:py-16">
        <div className="w-full max-w-[440px]">
          <div
            className="rounded-[6px] border bg-white p-6 sm:p-8"
            style={{ borderColor: 'var(--line-light)' }}
          >
            <h1
              className="text-2xl font-semibold tracking-[-0.02em]"
              style={{ color: 'var(--ink)' }}
            >
              {title}
            </h1>
            <p
              className="mt-1.5 text-sm leading-relaxed"
              style={{ color: 'var(--muted-light)' }}
            >
              {subtitle}
            </p>

            {children}

            {footer ? (
              <div
                className="mt-6 border-t pt-5 text-center text-sm"
                style={{
                  borderColor: 'var(--line-light)',
                  color: 'var(--muted-light)',
                }}
              >
                {footer}
              </div>
            ) : null}
          </div>

          <div className="mt-5 text-center lg:hidden">
            <Link
              href="/"
              className="focus-light inline-flex items-center gap-1.5 rounded-[4px] text-xs font-semibold"
              style={{ color: 'var(--muted-light)' }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to AtelierBuilder home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
