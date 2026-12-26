import Link from 'next/link';

interface BrandMarkProps {
  href?: string;
  variant?: 'dark' | 'light';
  subtitle?: string;
  className?: string;
}

/**
 * Flat AtelierBuilder brand mark using the Lime badge + Schibsted wordmark.
 */
export function BrandMark({
  href = '/',
  variant = 'dark',
  subtitle,
  className = '',
}: BrandMarkProps) {
  const isDark = variant === 'dark';

  const content = (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px]"
        style={{ backgroundColor: 'var(--lime)', color: 'var(--ink)' }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M2 5L8 2L14 5L8 8L2 5Z" fill="currentColor" />
          <path
            d="M2 8.5L8 11.5L14 8.5"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M2 12L8 15L14 12"
            stroke="currentColor"
            strokeWidth="1.75"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className="text-base font-semibold tracking-tight"
          style={{ color: isDark ? 'var(--paper)' : 'var(--ink)' }}
        >
          AtelierBuilder
        </span>
        {subtitle ? (
          <span
            className="mt-0.5 text-[11px] font-normal"
            style={{
              color: isDark ? 'var(--muted-dark)' : 'var(--muted-light)',
            }}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      className={`inline-flex items-center rounded-[4px] ${
        isDark ? 'focus-dark' : 'focus-light'
      }`}
    >
      {content}
    </Link>
  );
}
