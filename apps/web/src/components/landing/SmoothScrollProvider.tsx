'use client';

import { useEffect, type ReactNode } from 'react';
import Lenis from 'lenis';

const NAVBAR_OFFSET = -72;

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: Lenis | null = null;
    let rafId: number | null = null;

    const startLenis = () => {
      if (mediaQuery.matches) return;
      lenis = new Lenis({
        duration: 0.9,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        smoothWheel: true,
      });

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    };

    const stopLenis = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lenis?.destroy();
      lenis = null;
    };

    startLenis();

    const handlePreferenceChange = () => {
      stopLenis();
      startLenis();
    };

    const handleAnchorClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest('a');
      if (!target) return;
      const href = target.getAttribute('href');
      if (!href || !href.startsWith('#') || href.length < 2) return;

      const destination = document.getElementById(href.slice(1));
      if (!destination) return;

      event.preventDefault();

      if (mediaQuery.matches || !lenis) {
        const top =
          destination.getBoundingClientRect().top + window.scrollY + NAVBAR_OFFSET;
        window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
      } else {
        lenis.scrollTo(destination, { offset: NAVBAR_OFFSET });
      }

      window.history.pushState(null, '', href);
    };

    mediaQuery.addEventListener('change', handlePreferenceChange);
    document.addEventListener('click', handleAnchorClick);

    return () => {
      mediaQuery.removeEventListener('change', handlePreferenceChange);
      document.removeEventListener('click', handleAnchorClick);
      stopLenis();
    };
  }, []);

  return <>{children}</>;
}
