'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, Loader2, Search, X } from 'lucide-react';
import type { TemplateSummary } from '@/features/templates/api';
import {
  useTemplateCategories,
  useTemplates,
  useUseTemplate,
} from '@/features/templates/use-templates';
import { ApiError } from '@/lib/api-client';

export default function TemplatesLibraryPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [chosenTemplate, setChosenTemplate] = useState<TemplateSummary | null>(
    null,
  );
  const [businessName, setBusinessName] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: categories } = useTemplateCategories();
  const { data, isLoading } = useTemplates(selectedCategory, searchQuery);
  const useTemplateMutation = useUseTemplate();

  const templates = data?.items ?? [];

  const handleUseTemplate = async (event: FormEvent) => {
    event.preventDefault();
    if (!chosenTemplate) return;
    setErrorMessage(null);
    try {
      const result = await useTemplateMutation.mutateAsync({
        templateId: chosenTemplate.id,
        data: {
          name: businessName,
          category: chosenTemplate.category,
        },
      });
      const homePage =
        result.pages.find((p) => p.isHomePage) ?? result.pages[0];
      if (homePage) {
        router.push(`/editor/${result.website.id}/${homePage.id}`);
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Could not create website from template.',
      );
    }
  };

  return (
    <div className="space-y-8">
      <div
        className="flex flex-col gap-5 border-b pb-6 sm:flex-row sm:items-end sm:justify-between"
        style={{ borderColor: 'var(--line-light)' }}
      >
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-[0.08em]"
            style={{ color: 'var(--muted-light)' }}
          >
            Template Library
          </p>
          <h1
            className="mt-1 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl"
            style={{ color: 'var(--ink)' }}
          >
            Start from a category-crafted template
          </h1>
          <p className="mt-1.5 text-sm" style={{ color: 'var(--muted-light)' }}>
            Every section, heading, image, video background, and button is fully
            editable once created.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-2.5 h-4 w-4"
            style={{ color: 'var(--muted-light)' }}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates..."
            aria-label="Search templates"
            className="focus-light w-full rounded-[4px] border bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[var(--forest)]"
            style={{
              borderColor: 'var(--line-light)',
              color: 'var(--ink)',
            }}
          />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        <button
          type="button"
          onClick={() => setSelectedCategory('All')}
          className={`focus-light ease-atelier shrink-0 rounded-[4px] border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 ${
            selectedCategory === 'All'
              ? 'border-[var(--forest)] bg-[var(--forest)] text-[var(--lime)]'
              : 'border-[var(--line-light)] bg-white text-[var(--ink)] hover:border-[var(--forest)]'
          }`}
        >
          All Categories
        </button>
        {(categories ?? []).map((cat) => (
          <button
            key={cat.name}
            type="button"
            onClick={() => setSelectedCategory(cat.name)}
            className={`focus-light ease-atelier shrink-0 rounded-[4px] border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 ${
              selectedCategory === cat.name
                ? 'border-[var(--forest)] bg-[var(--forest)] text-[var(--lime)]'
                : 'border-[var(--line-light)] bg-white text-[var(--ink)] hover:border-[var(--forest)]'
            }`}
          >
            {cat.name} ({cat.count})
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="h-80 animate-pulse rounded-[6px] border bg-white"
              style={{ borderColor: 'var(--line-light)' }}
            />
          ))}
        </div>
      ) : templates.length === 0 ? (
        <div
          className="rounded-[6px] border bg-white p-12 text-center"
          style={{ borderColor: 'var(--line-light)' }}
        >
          <p className="text-sm" style={{ color: 'var(--muted-light)' }}>
            No templates matched your current filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((tpl) => (
            <article
              key={tpl.id}
              className="flex flex-col overflow-hidden rounded-[6px] border bg-white transition-colors hover:border-[var(--forest)]"
              style={{ borderColor: 'var(--line-light)' }}
            >
              <div
                className="relative h-48 overflow-hidden border-b"
                style={{
                  borderColor: 'var(--line-light)',
                  backgroundColor: 'var(--forest)',
                }}
              >
                {tpl.previewImages[0] ? (
                  <Image
                    src={tpl.previewImages[0]}
                    alt={tpl.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-300 hover:scale-[1.02]"
                  />
                ) : null}
                <span
                  className="absolute left-3 top-3 rounded-[4px] border px-2.5 py-0.5 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--forest)',
                    borderColor: 'var(--line-dark)',
                    color: 'var(--lime)',
                  }}
                >
                  {tpl.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2
                    className="text-base font-semibold"
                    style={{ color: 'var(--ink)' }}
                  >
                    {tpl.name}
                  </h2>
                  <p
                    className="mt-1.5 line-clamp-2 text-sm"
                    style={{ color: 'var(--muted-light)' }}
                  >
                    {tpl.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {tpl.pageNames.map((page) => (
                      <span
                        key={page}
                        className="rounded-[4px] border px-2 py-0.5 text-[11px] font-medium"
                        style={{
                          backgroundColor: 'var(--paper)',
                          borderColor: 'var(--line-light)',
                          color: 'var(--muted-light)',
                        }}
                      >
                        {page}
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  className="mt-5 flex items-center gap-2 border-t pt-4"
                  style={{ borderColor: 'var(--line-light)' }}
                >
                  <Link
                    href={`/templates/${tpl.id}`}
                    className="focus-light inline-flex items-center gap-1.5 rounded-[4px] border bg-white px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-[var(--paper)]"
                    style={{
                      borderColor: 'var(--line-light)',
                      color: 'var(--ink)',
                    }}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage(null);
                      setBusinessName(`${tpl.name} Site`);
                      setChosenTemplate(tpl);
                    }}
                    className="focus-light ease-atelier ml-auto inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--lime)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] transition-colors duration-200 hover:bg-[var(--lime-hover)]"
                  >
                    Use Template
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {chosenTemplate ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(16, 38, 28, 0.65)' }}
        >
          <div
            className="w-full max-w-md rounded-[6px] border bg-white p-6"
            style={{ borderColor: 'var(--line-light)' }}
          >
            <div
              className="flex items-center justify-between border-b pb-4"
              style={{ borderColor: 'var(--line-light)' }}
            >
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-[0.06em]"
                  style={{ color: 'var(--muted-light)' }}
                >
                  {chosenTemplate.category}
                </p>
                <h2
                  className="mt-0.5 text-lg font-semibold"
                  style={{ color: 'var(--ink)' }}
                >
                  Use {chosenTemplate.name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setChosenTemplate(null)}
                className="focus-light rounded-[4px] p-1 text-[var(--muted-light)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleUseTemplate(e)}
              className="mt-5 space-y-4"
            >
              <div>
                <label
                  htmlFor="tpl-site-name"
                  className="block text-sm font-semibold"
                  style={{ color: 'var(--ink)' }}
                >
                  Your business or website name
                </label>
                <input
                  id="tpl-site-name"
                  type="text"
                  required
                  minLength={2}
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="focus-light mt-1.5 w-full rounded-[4px] border bg-white px-3 py-2 text-sm outline-none focus:border-[var(--forest)]"
                  style={{
                    borderColor: 'var(--line-light)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              {errorMessage ? (
                <p className="rounded-[4px] border border-[#9E2A2B]/30 bg-[#FDF2F2] px-3 py-2 text-sm text-[#8B1E20]">
                  {errorMessage}
                </p>
              ) : null}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setChosenTemplate(null)}
                  className="focus-light rounded-[4px] border bg-white px-4 py-2 text-sm font-semibold hover:bg-[var(--paper)]"
                  style={{
                    borderColor: 'var(--line-light)',
                    color: 'var(--ink)',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={useTemplateMutation.isPending}
                  className="focus-light inline-flex items-center gap-2 rounded-[4px] bg-[var(--lime)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--lime-hover)] disabled:opacity-60"
                >
                  {useTemplateMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  Create &amp; Open Editor
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
