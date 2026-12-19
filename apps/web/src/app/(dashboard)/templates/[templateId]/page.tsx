'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { SiteDocumentRenderer } from '@website-builder/site-components';
import {
  useTemplateDetail,
  useUseTemplate,
} from '@/features/templates/use-templates';
import { ApiError } from '@/lib/api-client';

export default function TemplateDetailPage() {
  const params = useParams<{ templateId: string }>();
  const router = useRouter();
  const templateId = params?.templateId ?? '';

  const { data: template, isLoading, isError } = useTemplateDetail(templateId);
  const useTemplateMutation = useUseTemplate();

  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [selectedPageIdx, setSelectedPageIdx] = useState(0);
  const [siteName, setSiteName] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="py-16 text-center text-sm text-zinc-500">
        Loading template preview...
      </div>
    );
  }

  if (isError || !template) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center">
        <p className="text-sm text-zinc-600">Template not found.</p>
        <Link
          href="/templates"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-900 underline"
        >
          Back to templates
        </Link>
      </div>
    );
  }

  const activePage = template.pages[selectedPageIdx] ?? template.pages[0];

  const handleUse = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    try {
      const result = await useTemplateMutation.mutateAsync({
        templateId: template.id,
        data: {
          name: siteName.trim() || template.name,
          category: template.category,
        },
      });
      const home = result.pages.find((p) => p.isHomePage) ?? result.pages[0];
      if (home) {
        router.push(`/editor/${result.website.id}/${home.id}`);
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError ? error.message : 'Failed to clone template.',
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/templates"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All templates
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="text-xl font-semibold text-zinc-950">
              {template.name}
            </h1>
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
              {template.category}
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-500">{template.description}</p>
        </div>

        <form
          onSubmit={(e) => void handleUse(e)}
          className="flex flex-col gap-2 sm:flex-row sm:items-center"
        >
          <input
            type="text"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            placeholder="Your business name"
            aria-label="Your business name"
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
          />
          <button
            type="submit"
            disabled={useTemplateMutation.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60"
          >
            {useTemplateMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : null}
            Use This Template
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>

      {errorMessage ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {errorMessage}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          {template.pages.map((page, idx) => (
            <button
              key={page.slug}
              type="button"
              onClick={() => setSelectedPageIdx(idx)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                selectedPageIdx === idx
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              {page.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-zinc-200 p-0.5">
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            aria-label="Desktop preview"
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
              viewport === 'desktop'
                ? 'bg-zinc-900 text-white'
                : 'text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            Desktop
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            aria-label="Mobile preview"
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
              viewport === 'mobile'
                ? 'bg-zinc-900 text-white'
                : 'text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Mobile
          </button>
        </div>
      </div>

      <div className="flex justify-center rounded-2xl border border-zinc-200 bg-zinc-100 p-4 sm:p-8">
        <div
          className="overflow-hidden rounded-xl border border-zinc-300 bg-white shadow-lg transition-all"
          style={{
            width: viewport === 'mobile' ? 390 : '100%',
            maxWidth: viewport === 'mobile' ? 390 : 1240,
          }}
        >
          {activePage ? (
            <SiteDocumentRenderer
              document={activePage.document}
              theme={template.websiteDefaults.theme}
              breakpoint={viewport}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
