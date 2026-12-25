'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';

const LazyVideoHeroPreview = dynamic(
  () => import('./VideoHeroPreview').then((mod) => mod.VideoHeroPreview),
  {
    loading: () => (
      <div
        className="aspect-[16/10] w-full rounded-[6px] border"
        style={{
          backgroundColor: '#DCE6D3',
          borderColor: 'var(--line-light)',
        }}
      />
    ),
  },
);

const FEATURE_ROWS = [
  {
    id: 'selection',
    title: 'Direct element selection on canvas or layer tree',
    description:
      'Click any section, heading, button, or column directly on the canvas—or step through nested blocks in the left layer tree—to edit text, spacing, fonts, and alignment without hunting through raw markup.',
    image: '/images/feature-selection.webp',
    alt: 'AtelierBuilder left page layer tree paired with a selected hero section and parent breadcrumb path',
    mediaPosition: 'right' as const,
  },
  {
    id: 'video-hero',
    title: 'Image-to-video hero backgrounds with poster fallback',
    description:
      'Swap a static hero photograph for an uploaded ambient video loop in seconds. Configure overlay contrast, object fit, and a dedicated poster image so first paint stays crisp on slower connections.',
    image: '/images/feature-video-hero.webp',
    alt: 'Hero section inspector showing image-to-video media selector and poster image URL fields',
    mediaPosition: 'left' as const,
    useVideoComponent: true,
  },
  {
    id: 'responsive',
    title: 'Tablet and mobile overrides that never break desktop',
    description:
      'Switch to tablet or mobile viewports to adjust type scale, padding, and visibility explicitly. Inherited desktop rules stay intact, and any breakpoint override can be reset with one click.',
    image: '/images/feature-responsive.webp',
    alt: 'AtelierBuilder switched to mobile viewport width with inherited and override badges visible in the style panel',
    mediaPosition: 'right' as const,
  },
  {
    id: 'snapshots',
    title: 'Undo history, autosave, and publish snapshots with rollback',
    description:
      'Every edit records full undo/redo steps alongside debounced draft autosave. Publishing creates an immutable snapshot so visitors always see a verified release—and you can roll back to any prior version immediately.',
    image: '/images/feature-snapshots.webp',
    alt: 'AtelierBuilder publishing modal displaying active version 3 and immutable rollback buttons for versions 1 and 2',
    mediaPosition: 'left' as const,
  },
];

export function FeaturesSection() {
  return (
    <section
      className="landing-section border-b"
      style={{
        backgroundColor: 'var(--paper)',
        color: 'var(--ink)',
        borderColor: 'var(--line-light)',
      }}
    >
      <div className="landing-container">
        <div className="max-w-3xl text-left">
          <h2 className="landing-h2 text-[var(--ink)]">
            Built for careful visual edits, safe experimentation, and fast publishing.
          </h2>
        </div>

        <div className="mt-16 space-y-20 md:space-y-28">
          {FEATURE_ROWS.map((row) => {
            const mediaFirst = row.mediaPosition === 'left';
            return (
              <div
                key={row.id}
                className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12"
              >
                <div
                  className={`min-w-0 text-left lg:col-span-5 ${
                    mediaFirst ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <h3 className="text-2xl font-semibold leading-tight tracking-tight text-[var(--ink)] sm:text-3xl">
                    {row.title}
                  </h3>
                  <p className="mt-4 text-[var(--muted-light)]">
                    {row.description}
                  </p>
                </div>

                <div
                  className={`min-w-0 lg:col-span-7 ${
                    mediaFirst ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  {row.useVideoComponent ? (
                    <LazyVideoHeroPreview />
                  ) : (
                    <div
                      className="overflow-hidden rounded-[6px] border bg-white"
                      style={{ borderColor: 'var(--line-light)' }}
                    >
                      <Image
                        src={row.image}
                        width={1040}
                        height={650}
                        sizes="(max-width: 1024px) 100vw, 680px"
                        alt={row.alt}
                        className="block h-auto w-full"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
