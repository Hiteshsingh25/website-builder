'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

export interface TemplatePreviewItem {
  name: string;
  slug: string;
  category: string;
  description: string;
  imageSrc: string;
}

interface TemplatesSectionProps {
  categories: readonly string[];
  templates: TemplatePreviewItem[];
}

export function TemplatesSection({
  categories,
  templates,
}: TemplatesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(
    categories[0] ?? 'Restaurant & Cafe',
  );

  const visibleTemplates = templates
    .filter((item) => item.category === selectedCategory)
    .slice(0, 2);

  return (
    <section
      id="templates"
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
            18 starter templates across 9 business categories.
          </h2>
          <p className="mt-4 max-w-2xl text-[var(--muted-dark)]">
            Choose a starting layout tailored to your industry, then edit every
            section, color palette, and page visually.
          </p>
        </div>

        <div className="mt-12 grid min-w-0 gap-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
          {/* Category list: horizontal scroll on mobile, vertical stack on desktop */}
          <div
            role="tablist"
            aria-label="Template business categories"
            className="flex min-w-0 max-w-full gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0"
          >
            {categories.map((category) => {
              const active = selectedCategory === category;
              const count = templates.filter((t) => t.category === category).length;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className="focus-dark flex shrink-0 items-center justify-between gap-4 rounded-[4px] border px-4 py-3 text-left text-[15px] font-semibold transition-colors duration-150 ease-atelier"
                  style={{
                    backgroundColor: active ? 'var(--lime)' : 'var(--forest-2)',
                    color: active ? 'var(--ink)' : 'var(--paper)',
                    borderColor: active ? 'var(--lime)' : 'var(--line-dark)',
                  }}
                >
                  <span className="whitespace-nowrap">{category}</span>
                  <span
                    className="text-xs font-normal"
                    style={{
                      color: active ? 'var(--ink)' : 'var(--muted-dark)',
                    }}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Two large previews on the right */}
          <div className="grid min-w-0 gap-6 md:grid-cols-2">
            {visibleTemplates.map((template) => (
              <article
                key={template.slug}
                className="flex flex-col overflow-hidden rounded-[6px] border"
                style={{
                  backgroundColor: 'var(--forest-2)',
                  borderColor: 'var(--line-dark)',
                }}
              >
                <div
                  className="overflow-hidden border-b bg-white"
                  style={{ borderColor: 'var(--line-dark)' }}
                >
                  <Image
                    src={template.imageSrc}
                    width={1200}
                    height={760}
                    sizes="(max-width: 768px) 100vw, 460px"
                    alt={`${template.name} template preview for ${template.category}`}
                    className="block h-auto w-full object-cover object-top"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 text-left">
                  <div>
                    <h3 className="text-xl font-semibold text-[var(--paper)]">
                      {template.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--muted-dark)]">
                      {template.description}
                    </p>
                  </div>

                  <div className="mt-6">
                    <Link
                      href="/register"
                      className="focus-dark inline-flex items-center gap-2 rounded-[4px] border px-4 py-2 text-sm font-semibold text-[var(--paper)] transition-colors duration-150 ease-atelier hover:bg-[var(--lime)] hover:text-[var(--ink)]"
                      style={{ borderColor: 'var(--line-dark)' }}
                    >
                      Start with this template
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
