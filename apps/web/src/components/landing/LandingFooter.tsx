import Link from 'next/link';

export function LandingFooter() {
  return (
    <footer
      className="border-t py-14"
      style={{
        backgroundColor: 'var(--forest)',
        color: 'var(--paper)',
        borderColor: 'var(--line-dark)',
      }}
    >
      <div className="landing-container flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <div className="max-w-md text-left">
          <Link
            href="/"
            className="focus-dark inline-flex items-center gap-2.5 rounded-[4px] text-base font-semibold text-[var(--paper)]"
          >
            <span
              aria-hidden="true"
              className="flex h-6 w-6 items-center justify-center rounded-[4px]"
              style={{ backgroundColor: 'var(--lime)', color: 'var(--ink)' }}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M2 5L8 2L14 5L8 8L2 5Z" fill="currentColor" />
                <path d="M2 8.5L8 11.5L14 8.5" stroke="currentColor" strokeWidth="1.75" />
                <path d="M2 12L8 15L14 12" stroke="currentColor" strokeWidth="1.75" />
              </svg>
            </span>
            AtelierBuilder
          </Link>
          <p className="mt-3 text-sm text-[var(--muted-dark)]">
            A visual website builder for small businesses to customize layouts,
            preview screens, and publish live pages.
          </p>
        </div>

        <div className="flex flex-col items-start gap-4 md:items-end">
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6 text-sm"
          >
            <a
              href="#demo"
              className="focus-dark rounded-[4px] text-[var(--muted-dark)] transition-colors duration-150 ease-atelier hover:text-[var(--paper)]"
            >
              Visual Editor
            </a>
            <a
              href="#templates"
              className="focus-dark rounded-[4px] text-[var(--muted-dark)] transition-colors duration-150 ease-atelier hover:text-[var(--paper)]"
            >
              Templates
            </a>
            <a
              href="#pricing"
              className="focus-dark rounded-[4px] text-[var(--muted-dark)] transition-colors duration-150 ease-atelier hover:text-[var(--paper)]"
            >
              Pricing
            </a>
            <a
              href="#faq"
              className="focus-dark rounded-[4px] text-[var(--muted-dark)] transition-colors duration-150 ease-atelier hover:text-[var(--paper)]"
            >
              FAQ
            </a>
            <Link
              href="/login"
              className="focus-dark rounded-[4px] font-semibold text-[var(--paper)] transition-colors duration-150 ease-atelier hover:text-[var(--lime)]"
            >
              Sign in
            </Link>
          </nav>

          <p className="text-xs text-[var(--muted-dark)]">
            © {new Date().getFullYear()} AtelierBuilder. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
