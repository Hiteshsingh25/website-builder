'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export function VideoHeroPreview() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => {
      const reduced = mq.matches;
      setReducedMotion(reduced);
      setIsPlaying(!reduced);
    };

    syncMotion();
    mq.addEventListener('change', syncMotion);
    return () => mq.removeEventListener('change', syncMotion);
  }, []);

  const activeLoop = isPlaying && !reducedMotion;

  return (
    <div
      className="overflow-hidden rounded-[6px] border bg-white"
      style={{ borderColor: 'var(--line-light)' }}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <Image
          src="/images/feature-video-hero.webp"
          width={1040}
          height={650}
          sizes="(max-width: 1024px) 100vw, 680px"
          alt="AtelierBuilder inspector displaying background media type set to video, video file selector, and poster image controls"
          className={`block h-full w-full object-cover object-top transition-transform duration-[2800ms] ease-atelier motion-reduce:transition-none ${
            activeLoop ? 'scale-[1.03]' : 'scale-100'
          }`}
        />
      </div>

      <div
        className="flex items-center justify-between border-t px-4 py-2.5 text-xs"
        style={{
          backgroundColor: 'var(--forest)',
          color: 'var(--paper)',
          borderColor: 'var(--line-dark)',
        }}
      >
        <span>
          Muted loop · Poster fallback active
          {reducedMotion ? ' · Autoplay disabled (reduced motion)' : ''}
        </span>
        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          disabled={reducedMotion}
          aria-pressed={activeLoop}
          aria-label={activeLoop ? 'Pause ambient hero preview' : 'Play ambient hero preview'}
          className="focus-dark inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1 text-[11px] font-semibold disabled:opacity-50"
          style={{ borderColor: 'var(--line-dark)' }}
        >
          {activeLoop ? (
            <>
              <Pause className="h-3 w-3" aria-hidden="true" /> Pause loop
            </>
          ) : (
            <>
              <Play className="h-3 w-3" aria-hidden="true" /> Preview loop
            </>
          )}
        </button>
      </div>
    </div>
  );
}
