'use client';

import { useState } from 'react';
import { Monitor, Smartphone, Tablet } from 'lucide-react';

const ACCENT_OPTIONS = [
  { hex: '#10261C', label: 'Forest' },
  { hex: '#0F766E', label: 'Deep Spruce' },
  { hex: '#9A3412', label: 'Terracotta' },
  { hex: '#1D4ED8', label: 'Cobalt' },
] as const;

const VIEWPORTS = [
  { id: 'desktop', label: 'Desktop', maxWidth: '100%', Icon: Monitor },
  { id: 'tablet', label: 'Tablet', maxWidth: '520px', Icon: Tablet },
  { id: 'mobile', label: 'Mobile', maxWidth: '320px', Icon: Smartphone },
] as const;

type ViewportId = (typeof VIEWPORTS)[number]['id'];

export function LiveDemoSection() {
  const [headline, setHeadline] = useState('Seasonal dining, crafted daily.');
  const [accent, setAccent] = useState<string>('#10261C');
  const [viewport, setViewport] = useState<ViewportId>('desktop');

  const currentViewport = VIEWPORTS.find((v) => v.id === viewport) ?? VIEWPORTS[0];

  return (
    <section
      id="demo"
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
            Select, restyle, and preview across screen sizes.
          </h2>
          <p className="mt-4 max-w-2xl text-[var(--muted-light)]">
            Edit copy, switch brand colors, and inspect responsive layout
            behavior before publishing a single change.
          </p>
        </div>

        <div className="mt-12 grid min-w-0 gap-8 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start">
          {/* Controls Left */}
          <div
            className="min-w-0 rounded-[6px] border p-5 sm:p-6"
            style={{
              backgroundColor: '#FFFFFF',
              borderColor: 'var(--line-light)',
            }}
          >
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="demo-headline-input"
                  className="block text-sm font-semibold text-[var(--ink)]"
                >
                  Hero headline
                </label>
                <input
                  id="demo-headline-input"
                  type="text"
                  maxLength={72}
                  value={headline}
                  onChange={(event) => setHeadline(event.target.value)}
                  className="focus-light mt-2 w-full rounded-[4px] border bg-white px-3.5 py-2.5 text-[15px] text-[var(--ink)] transition-colors duration-150 ease-atelier"
                  style={{ borderColor: 'var(--line-light)' }}
                />
              </div>

              <div>
                <span className="block text-sm font-semibold text-[var(--ink)]">
                  Accent color
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2.5" role="group" aria-label="Accent color options">
                  {ACCENT_OPTIONS.map((swatch) => {
                    const selected = accent === swatch.hex;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        onClick={() => setAccent(swatch.hex)}
                        aria-label={`Use ${swatch.label} accent color`}
                        aria-pressed={selected}
                        className="focus-light flex h-9 items-center gap-2 rounded-[4px] border px-2.5 text-xs font-semibold transition-transform duration-150 ease-atelier"
                        style={{
                          borderColor: selected ? 'var(--ink)' : 'var(--line-light)',
                          backgroundColor: selected ? 'var(--paper)' : '#FFFFFF',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="h-4 w-4 rounded-[2px]"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        {swatch.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold text-[var(--ink)]">
                  Screen size
                </span>
                <div
                  role="group"
                  aria-label="Preview viewport"
                  className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-[4px] border p-1"
                  style={{
                    backgroundColor: 'var(--paper)',
                    borderColor: 'var(--line-light)',
                  }}
                >
                  {VIEWPORTS.map(({ id, label, Icon }) => {
                    const active = viewport === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setViewport(id)}
                        aria-pressed={active}
                        className="focus-light inline-flex items-center justify-center gap-1.5 rounded-[4px] px-2.5 py-2 text-xs font-semibold transition-colors duration-150 ease-atelier"
                        style={{
                          backgroundColor: active ? 'var(--forest)' : 'transparent',
                          color: active ? 'var(--paper)' : 'var(--muted-light)',
                        }}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Live Preview Right */}
          <div
            className="flex min-h-[340px] min-w-0 items-center justify-center rounded-[6px] border p-4 sm:min-h-[380px] sm:p-8"
            style={{
              backgroundColor: '#DCE6D3',
              borderColor: 'var(--line-light)',
            }}
          >
            <div
              className="w-full overflow-hidden rounded-[6px] border bg-white transition-[max-width] duration-300 ease-atelier motion-reduce:transition-none"
              style={{
                maxWidth: currentViewport.maxWidth,
                borderColor: 'var(--line-light)',
              }}
            >
              {/* Simulated Header Bar */}
              <div
                className="flex items-center justify-between border-b px-5 py-3.5"
                style={{ borderColor: 'var(--line-light)' }}
              >
                <span className="text-sm font-semibold text-[var(--ink)]">
                  Osteria Verde
                </span>
                <span
                  className="rounded-[4px] px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-200 ease-atelier"
                  style={{ backgroundColor: accent }}
                >
                  Book Table
                </span>
              </div>

              {/* Simulated Selected Hero */}
              <div
                className="p-6 text-white transition-colors duration-200 ease-atelier sm:p-10"
                style={{ backgroundColor: accent }}
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] opacity-80">
                  Wood-Fired Kitchen · {currentViewport.label} Preview
                </p>
                <h3 className="mt-3 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
                  {headline.trim() || 'Seasonal dining, crafted daily.'}
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed opacity-85">
                  Handmade pasta, regional wines, and private table dining in the
                  heart of the neighborhood.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <span className="inline-block rounded-[4px] bg-[var(--lime)] px-4 py-2 text-xs font-semibold text-[var(--ink)]">
                    Reserve a Table
                  </span>
                  <span className="inline-block rounded-[4px] border border-white/30 px-4 py-2 text-xs font-semibold text-white">
                    Explore Menu
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
