import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function FinalCtaSection() {
  return (
    <section
      className="landing-section"
      style={{
        backgroundColor: 'var(--lime)',
        color: 'var(--ink)',
      }}
    >
      <div className="landing-container flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl text-left">
          <h2 className="landing-h2 text-[var(--ink)]">
            Put your business online.
          </h2>
          <p className="mt-4 text-[1.0625rem] font-normal text-[var(--ink)]/85">
            Pick a starter template, tailor every detail visually, and publish a
            site built for every screen.
          </p>
        </div>

        <Link
          href="/register"
          className="focus-light inline-flex shrink-0 items-center gap-2 rounded-[4px] bg-[var(--forest)] px-6 py-3.5 text-[15px] font-semibold text-[var(--paper)] transition-colors duration-150 ease-atelier hover:bg-[var(--forest-2)]"
        >
          Create your website
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
