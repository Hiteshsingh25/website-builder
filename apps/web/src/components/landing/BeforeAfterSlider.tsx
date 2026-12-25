'use client';

import Image from 'next/image';
import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowLeftRight } from 'lucide-react';

export function BeforeAfterSlider() {
  const [position, setPosition] = useState(52);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(96, Math.max(4, next)));
  }, []);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(event.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 3;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setPosition((p) => Math.max(4, p - step));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setPosition((p) => Math.min(96, p + step));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setPosition(4);
    } else if (event.key === 'End') {
      event.preventDefault();
      setPosition(96);
    }
  };

  return (
    <section
      className="landing-section border-b"
      style={{
        backgroundColor: 'var(--forest)',
        color: 'var(--paper)',
        borderColor: 'var(--line-dark)',
      }}
    >
      <div className="landing-container">
        <div className="max-w-3xl text-left">
          <h2 className="landing-h2 text-[var(--paper)]">
            Make every starter template unmistakably yours.
          </h2>
          <p className="mt-4 max-w-2xl text-[var(--muted-dark)]">
            Drag the divider or use left and right arrow keys to compare a clean
            starter layout against the customized Harbor Bistro brand.
          </p>
        </div>

        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative mt-12 aspect-[16/10] w-full select-none overflow-hidden rounded-[6px] border touch-pan-y cursor-ew-resize"
          style={{
            backgroundColor: 'var(--forest-2)',
            borderColor: 'var(--line-dark)',
          }}
        >
          {/* After layer (Harbor Bistro) */}
          <Image
            src="/images/after-harbor-bistro.webp"
            width={1280}
            height={760}
            sizes="(max-width: 768px) 100vw, 1240px"
            alt="Harbor Bistro website after customizing typography, warm dark palette, and hero call to action"
            className="pointer-events-none block h-full w-full object-cover object-top"
          />

          {/* Before layer (Starter Template) clipped from right */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          >
            <Image
              src="/images/before-starter.webp"
              width={1280}
              height={760}
              sizes="(max-width: 768px) 100vw, 1240px"
              alt="Default restaurant starter template before brand customization"
              className="block h-full w-full object-cover object-top"
            />
          </div>

          {/* Corner Labels */}
          <div
            className="pointer-events-none absolute left-4 top-4 rounded-[4px] border px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--paper)',
              color: 'var(--ink)',
              borderColor: 'var(--line-light)',
            }}
          >
            Starter Template
          </div>
          <div
            className="pointer-events-none absolute right-4 top-4 rounded-[4px] border px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--forest)',
              color: 'var(--lime)',
              borderColor: 'var(--line-dark)',
            }}
          >
            Harbor Bistro
          </div>

          {/* Divider line + focusable accessible slider handle */}
          <div
            role="slider"
            tabIndex={0}
            aria-label="Compare starter template before and Harbor Bistro after customization"
            aria-valuemin={4}
            aria-valuemax={96}
            aria-valuenow={Math.round(position)}
            onKeyDown={handleKeyDown}
            className="focus-dark absolute inset-y-0 z-10 w-0.5 -translate-x-1/2"
            style={{
              left: `${position}%`,
              backgroundColor: 'var(--lime)',
            }}
          >
            <div
              className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[4px] border"
              style={{
                backgroundColor: 'var(--lime)',
                color: 'var(--ink)',
                borderColor: 'var(--ink)',
              }}
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
