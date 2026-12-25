import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function HeroSection() {
  return (
    <section
      className="landing-section border-b"
      style={{
        backgroundColor: 'var(--forest)',
        borderColor: 'var(--line-dark)',
      }}
    >
      <div className="landing-container">
        <div className="max-w-4xl text-left">
          <h1 className="landing-h1 text-[var(--paper)]">
            Your business online, designed{' '}
            <span style={{ color: 'var(--lime)' }}>by you</span>.
          </h1>
          <p className="mt-6 max-w-2xl text-[1.0625rem] leading-[1.6] text-[var(--muted-dark)] md:text-lg">
            Start from a template, click anything to restyle it, check it on
            every screen, then publish.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/register"
              className="focus-dark inline-flex items-center gap-2 rounded-[4px] bg-[var(--lime)] px-6 py-3 text-[15px] font-semibold text-[var(--ink)] transition-colors duration-150 ease-atelier hover:bg-[var(--lime-hover)]"
            >
              Create your website
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/dashboard"
              className="focus-dark inline-flex items-center rounded-[4px] border px-6 py-3 text-[15px] font-semibold text-[var(--paper)] transition-colors duration-150 ease-atelier hover:bg-[var(--forest-2)]"
              style={{ borderColor: 'var(--line-dark)' }}
            >
              Open Dashboard
            </Link>
          </div>
        </div>

        <div
          className="hero-screen-entrance mt-12 overflow-hidden rounded-[6px] border md:mt-16"
          style={{
            backgroundColor: 'var(--forest-2)',
            borderColor: 'var(--line-dark)',
          }}
        >
          <Image
            src="/images/editor-hero.webp"
            width={1440}
            height={860}
            priority
            sizes="(max-width: 768px) 100vw, 1240px"
            alt="AtelierBuilder visual editor showing the layer tree on the left, the selected restaurant hero canvas in the center, and element controls on the right"
            className="block h-auto w-full"
          />
        </div>
      </div>
    </section>
  );
}
