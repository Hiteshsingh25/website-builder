'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Eye,
  Loader2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            <Sparkles className="h-3.5 w-3.5" />
            Template Library
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950">
            Start from a category-crafted template
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Every section, heading, image, video background, and button is fully
            editable once created.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates..."
            aria-label="Search templates"
            className="w-full rounded-lg border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-zinc-900"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('All')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
            selectedCategory === 'All'
              ? 'bg-zinc-900 text-white'
              : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          All Categories
        </button>
        {(categories ?? []).map((cat) => (
          <button
            key={cat.name}
            type="button"
            onClick={() => setSelectedCategory(cat.name)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              selectedCategory === cat.name
                ? 'bg-zinc-900 text-white'
                : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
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
              className="h-80 animate-pulse rounded-2xl border border-zinc-200 bg-white"
            />
          ))}
        </div>
      ) : templates.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center">
          <p className="text-sm text-zinc-500">
            No templates matched your current filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((tpl) => (
            <article
              key={tpl.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:border-zinc-300"
            >
              <div className="relative h-48 overflow-hidden border-b border-zinc-100 bg-zinc-100">
                {tpl.previewImages[0] ? (
                  <img
                    src={tpl.previewImages[0]}
                    alt={tpl.name}
                    className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
                  />
                ) : null}
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium text-zinc-800 shadow-sm">
                  {tpl.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="text-base font-semibold text-zinc-950">
                    {tpl.name}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-sm text-zinc-500">
                    {tpl.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {tpl.pageNames.map((page) => (
                      <span
                        key={page}
                        className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600"
                      >
                        {page}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-zinc-100 pt-4">
                  <Link
                    href={`/templates/${tpl.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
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
                    className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <div>
                <p className="text-xs font-medium text-zinc-500">
                  {chosenTemplate.category}
                </p>
                <h2 className="text-lg font-semibold text-zinc-950">
                  Use {chosenTemplate.name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setChosenTemplate(null)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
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
                  className="block text-sm font-medium text-zinc-700"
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
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                />
              </div>

              {errorMessage ? (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {errorMessage}
                </p>
              ) : null}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setChosenTemplate(null)}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={useTemplateMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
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
