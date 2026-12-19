'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Layers,
  Monitor,
  MousePointerClick,
  Palette,
  Sliders,
  Smartphone,
  Sparkles,
  Tablet,
} from 'lucide-react';

const CATEGORIES = [
  { name: 'Restaurant & Cafe', count: 2 },
  { name: 'Beauty & Salon', count: 2 },
  { name: 'Real Estate', count: 2 },
  { name: 'Healthcare & Clinic', count: 2 },
  { name: 'Agency & Consulting', count: 2 },
  { name: 'Fitness & Wellness', count: 2 },
  { name: 'Portfolio & Creator', count: 2 },
  { name: 'Local Services', count: 2 },
  { name: 'General Business', count: 2 },
];

const FAQS = [
  {
    q: 'Can I customize individual elements, not just template colors?',
    a: 'Yes. Click any section, heading, paragraph, image, video background, or button on the canvas to inspect and adjust typography, spacing, layout, colors, and responsive overrides.',
  },
  {
    q: 'Do mobile adjustments overwrite my desktop design?',
    a: 'Never. Styles inherit cleanly from Desktop to Tablet and Mobile. Breakpoint edits are stored as explicit overrides with one-click reset to inherited defaults.',
  },
  {
    q: 'What happens to my live site while I edit a draft?',
    a: 'Drafts and published snapshots are completely separate. Visitors continue seeing your active published version until you click Publish again.',
  },
];

export default function HomePage() {
  const [demoHeadline, setDemoHeadline] = useState(
    'Seasonal dining, crafted daily.',
  );
  const [demoAccent, setDemoAccent] = useState('#18181b');
  const [demoViewport, setDemoViewport] = useState<'desktop' | 'tablet' | 'mobile'>(
    'desktop',
  );
  const [beforeAfterMode, setBeforeAfterMode] = useState<'after' | 'before'>(
    'after',
  );

  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5 text-sm font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white">
              <Layers className="h-4 w-4" />
            </span>
            AtelierBuilder
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-zinc-600 md:flex">
            <a href="#demo" className="hover:text-zinc-950">
              Visual Editor
            </a>
            <a href="#categories" className="hover:text-zinc-950">
              Templates
            </a>
            <a href="#pricing" className="hover:text-zinc-950">
              Pricing
            </a>
            <a href="#faq" className="hover:text-zinc-950">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800"
            >
              Start free
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-6 pb-16 pt-20 sm:pt-24">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700">
              <Sparkles className="h-3.5 w-3.5" />
              Choose a template · Select anything · Customize · Publish
            </p>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-zinc-950 sm:text-6xl">
              Template simplicity meets precision visual editing.
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-zinc-600">
              Start with a category-specific website, select any hero section,
              heading, image, video background, or button directly on the canvas,
              tune desktop, tablet, and mobile breakpoints, and publish an
              immutable snapshot live.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800"
              >
                Create your website
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-3 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50"
              >
                Open Dashboard
              </Link>
            </div>
          </div>
        </section>

        {/* Interactive Editor Demonstration */}
        <section id="demo" className="border-y border-zinc-200 bg-zinc-50/70 py-16">
          <div className="mx-auto max-w-6xl px-6">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Interactive Canvas Demo
                </p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                  Select, restyle, and preview across screen sizes
                </h2>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-white p-1">
                {(['desktop', 'tablet', 'mobile'] as const).map((vp) => (
                  <button
                    key={vp}
                    type="button"
                    onClick={() => setDemoViewport(vp)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium capitalize transition ${
                      demoViewport === vp
                        ? 'bg-zinc-900 text-white'
                        : 'text-zinc-600 hover:bg-zinc-100'
                    }`}
                  >
                    {vp === 'desktop' ? (
                      <Monitor className="h-3.5 w-3.5" />
                    ) : vp === 'tablet' ? (
                      <Tablet className="h-3.5 w-3.5" />
                    ) : (
                      <Smartphone className="h-3.5 w-3.5" />
                    )}
                    {vp}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
              <div className="flex justify-center rounded-2xl border border-zinc-200 bg-zinc-100 p-6">
                <div
                  className="overflow-hidden rounded-xl border border-zinc-300 bg-white shadow-sm transition-all duration-300"
                  style={{
                    width:
                      demoViewport === 'mobile'
                        ? 340
                        : demoViewport === 'tablet'
                          ? 540
                          : '100%',
                  }}
                >
                  <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-3 text-xs font-semibold">
                    <span>Osteria Verde</span>
                    <span
                      className="rounded-md px-2.5 py-1 text-white transition-colors"
                      style={{ backgroundColor: demoAccent }}
                    >
                      Book Table
                    </span>
                  </div>
                  <div
                    className="p-8 text-white transition-colors"
                    style={{ backgroundColor: demoAccent }}
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-widest opacity-80">
                      Wood-Fired Kitchen
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-tight">
                      {demoHeadline}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed opacity-85">
                      Handmade pasta and neighborhood hospitality, customized in
                      seconds.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  <Sliders className="h-3.5 w-3.5" />
                  Inspector Controls
                </p>
                <div className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700">
                      Hero Headline
                    </label>
                    <input
                      type="text"
                      value={demoHeadline}
                      onChange={(e) => setDemoHeadline(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs outline-none focus:border-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700">
                      Theme Accent
                    </label>
                    <div className="mt-2 flex gap-2">
                      {['#18181b', '#0f766e', '#9a3412', '#1d4ed8'].map(
                        (hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => setDemoAccent(hex)}
                            aria-label={`Select color ${hex}`}
                            className={`h-7 w-7 rounded-full border-2 ${
                              demoAccent === hex
                                ? 'border-zinc-950 scale-110'
                                : 'border-transparent'
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ),
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Before & After */}
        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Before &amp; After
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                Make every starter template unmistakably yours
              </h2>
            </div>
            <div className="inline-flex rounded-lg border border-zinc-200 p-1">
              <button
                type="button"
                onClick={() => setBeforeAfterMode('before')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                  beforeAfterMode === 'before'
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-600'
                }`}
              >
                Starter Template
              </button>
              <button
                type="button"
                onClick={() => setBeforeAfterMode('after')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                  beforeAfterMode === 'after'
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-600'
                }`}
              >
                Customized Brand
              </button>
            </div>
          </div>

          <div
            className={`mt-6 rounded-2xl border p-8 transition-all ${
              beforeAfterMode === 'before'
                ? 'border-zinc-200 bg-zinc-50 text-zinc-900'
                : 'border-stone-800 bg-stone-900 text-stone-50'
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-widest opacity-70">
              {beforeAfterMode === 'before'
                ? 'Default Template Layout'
                : 'Customized Brand Identity + Video Hero'}
            </p>
            <h3 className="mt-2 text-2xl font-semibold">
              {beforeAfterMode === 'before'
                ? 'Your Business Name — Clean Starting Structure'
                : 'Harbor Bistro — Custom Serif Typography, Warm Palette & Looping Ambient Video'}
            </h3>
            <p className="mt-2 max-w-2xl text-sm opacity-80">
              {beforeAfterMode === 'before'
                ? 'Pre-built sections, responsive spacing, and accessible HTML ready for your content.'
                : 'Every block, spacing rule, font, button alignment, and media layer tailored visually without touching code.'}
            </p>
          </div>
        </section>

        {/* Core Capabilities */}
        <section className="mx-auto max-w-6xl px-6 py-10">
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-zinc-200 p-6">
              <MousePointerClick className="h-5 w-5 text-zinc-900" />
              <h3 className="mt-4 text-base font-semibold">
                Direct element selection
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Click any component on the canvas or layer tree to inspect its
                content, typography, colors, spacing, and layout.
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-200 p-6">
              <Palette className="h-5 w-5 text-zinc-900" />
              <h3 className="mt-4 text-base font-semibold">
                Image-to-video backgrounds
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Upload local images or videos and swap hero media in seconds
                with automatic muted loop and poster fallback support.
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-200 p-6">
              <Smartphone className="h-5 w-5 text-zinc-900" />
              <h3 className="mt-4 text-base font-semibold">
                Safe responsive overrides
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Adjust tablet and mobile styles explicitly without altering
                desktop defaults, backed by undo/redo and autosave.
              </p>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section id="categories" className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-2xl font-semibold tracking-tight">
            18 starter templates across 9 business categories
          </h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                href="/register"
                className="flex items-center justify-between rounded-xl border border-zinc-200 px-4 py-3.5 text-sm font-medium transition hover:border-zinc-400 hover:bg-zinc-50"
              >
                <span>{cat.name}</span>
                <span className="text-xs text-zinc-500">
                  {cat.count} templates
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-t border-zinc-200 bg-zinc-50/70 py-16">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="text-2xl font-semibold tracking-tight">
              Simple plans as your business grows
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-zinc-200 bg-white p-7">
                <h3 className="text-lg font-semibold">Starter</h3>
                <p className="mt-2 text-3xl font-bold">$0</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Build, preview, and publish on a platform slug
                </p>
                <ul className="mt-5 space-y-2 text-sm text-zinc-700">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-600" />
                    All 18 category templates
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-600" />
                    Full visual editor &amp; responsive controls
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-600" />
                    Immutable publish snapshots &amp; rollback
                  </li>
                </ul>
              </div>
              <div className="rounded-2xl border-2 border-zinc-900 bg-white p-7">
                <h3 className="text-lg font-semibold">Pro</h3>
                <p className="mt-2 text-3xl font-bold">$19 / mo</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Placeholder pricing for upcoming custom domains &amp; CMS
                </p>
                <ul className="mt-5 space-y-2 text-sm text-zinc-700">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-600" />
                    Custom domains &amp; SSL (coming next)
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-600" />
                    Extended media storage
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-600" />
                    Priority support
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-2xl font-semibold tracking-tight">
            Frequently asked questions
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-zinc-200 p-5"
              >
                <h3 className="text-sm font-semibold text-zinc-950">
                  {item.q}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 py-10">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 font-medium text-zinc-800">
            <Layers className="h-4 w-4" />
            AtelierBuilder
          </div>
          <p>Structured JSON visual website builder · Built with Next.js &amp; NestJS</p>
        </div>
      </footer>
    </div>
  );
}
