'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Visual Editor', href: '#demo' },
  { label: 'Templates', href: '#templates' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
];

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        backgroundColor: 'var(--forest)',
        borderColor: 'var(--line-dark)',
      }}
    >
      <div className="landing-container flex h-[72px] items-center justify-between gap-4">
        <Link
          href="/"
          className="focus-dark inline-flex shrink-0 items-center gap-3 whitespace-nowrap rounded-[4px] text-base font-semibold tracking-tight text-[var(--paper)]"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-[4px]"
            style={{ backgroundColor: 'var(--lime)', color: 'var(--ink)' }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 5L8 2L14 5L8 8L2 5Z" fill="currentColor" />
              <path d="M2 8.5L8 11.5L14 8.5" stroke="currentColor" strokeWidth="1.75" />
              <path d="M2 12L8 15L14 12" stroke="currentColor" strokeWidth="1.75" />
            </svg>
          </span>
          AtelierBuilder
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 text-sm md:flex lg:gap-8 lg:text-[15px]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="focus-dark whitespace-nowrap rounded-[4px] py-1 text-[var(--muted-dark)] transition-colors duration-150 ease-atelier hover:text-[var(--paper)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 md:flex lg:gap-3">
          <Link
            href="/login"
            className="focus-dark whitespace-nowrap rounded-[4px] px-3 py-2 text-sm font-semibold text-[var(--paper)] transition-colors duration-150 ease-atelier hover:bg-[var(--forest-2)] lg:px-3.5 lg:text-[15px]"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="focus-dark whitespace-nowrap rounded-[4px] bg-[var(--lime)] px-3.5 py-2 text-sm font-semibold text-[var(--ink)] transition-colors duration-150 ease-atelier hover:bg-[var(--lime-hover)] lg:px-4 lg:text-[15px]"
          >
            Start free
          </Link>
        </div>

        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="focus-dark inline-flex h-10 w-10 items-center justify-center rounded-[4px] border text-[var(--paper)] md:hidden"
          style={{ borderColor: 'var(--line-dark)' }}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-nav-menu"
          className="border-t md:hidden"
          style={{
            backgroundColor: 'var(--forest)',
            borderColor: 'var(--line-dark)',
          }}
        >
          <nav
            aria-label="Mobile navigation"
            className="landing-container flex flex-col gap-1 py-4"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="focus-dark rounded-[4px] px-2 py-2.5 text-base font-normal text-[var(--paper)] hover:bg-[var(--forest-2)]"
              >
                {item.label}
              </a>
            ))}
            <div
              className="mt-3 flex flex-col gap-2 border-t pt-4"
              style={{ borderColor: 'var(--line-dark)' }}
            >
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="focus-dark rounded-[4px] border px-4 py-2.5 text-center text-[15px] font-semibold text-[var(--paper)]"
                style={{ borderColor: 'var(--line-dark)' }}
              >
                Sign in
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="focus-dark rounded-[4px] bg-[var(--lime)] px-4 py-2.5 text-center text-[15px] font-semibold text-[var(--ink)] hover:bg-[var(--lime-hover)]"
              >
                Start free
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
