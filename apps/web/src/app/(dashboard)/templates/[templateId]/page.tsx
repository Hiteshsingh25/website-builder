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
      <div
        className="py-16 text-center text-sm"
        style={{ color: 'var(--muted-light)' }}
      >
        Loading template preview...
      </div>
    );
  }

  if (isError || !template) {
    return (
      <div
        className="rounded-[6px] border bg-white p-12 text-center"
        style={{ borderColor: 'var(--line-light)' }}
      >
        <p className="text-sm" style={{ color: 'var(--muted-light)' }}>
          Template not found.
        </p>
        <Link
          href="/templates"
          className="focus-light mt-4 inline-flex items-center gap-1.5 rounded-[4px] text-sm font-semibold underline underline-offset-4"
          style={{ color: 'var(--ink)' }}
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
      <div
        className="flex flex-col gap-4 rounded-[6px] border bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
        style={{ borderColor: 'var(--line-light)' }}
      >
        <div>
          <Link
            href="/templates"
            className="focus-light inline-flex items-center gap-1.5 rounded-[4px] text-xs font-semibold"
            style={{ color: 'var(--muted-light)' }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All templates
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1
              className="text-xl font-semibold tracking-[-0.02em]"
              style={{ color: 'var(--ink)' }}
            >
              {template.name}
            </h1>
            <span
              className="rounded-[4px] border px-2.5 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--paper)',
                borderColor: 'var(--line-light)',
                color: 'var(--ink)',
              }}
            >
              {template.category}
            </span>
          </div>
          <p className="mt-1 text-sm" style={{ color: 'var(--muted-light)' }}>
            {template.description}
          </p>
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
            className="focus-light rounded-[4px] border bg-white px-3 py-2 text-sm outline-none focus:border-[var(--forest)]"
            style={{
              borderColor: 'var(--line-light)',
              color: 'var(--ink)',
            }}
          />
          <button
            type="submit"
            disabled={useTemplateMutation.isPending}
            className="focus-light ease-atelier inline-flex items-center justify-center gap-2 rounded-[4px] bg-[var(--lime)] px-4 py-2 text-sm font-semibold text-[var(--ink)] transition-colors duration-200 hover:bg-[var(--lime-hover)] disabled:opacity-60"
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
        <p className="rounded-[4px] border border-[#9E2A2B]/30 bg-[#FDF2F2] px-4 py-2.5 text-sm text-[#8B1E20]">
          {errorMessage}
        </p>
      ) : null}

      <div
        className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] border bg-white px-4 py-2.5"
        style={{ borderColor: 'var(--line-light)' }}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {template.pages.map((page, idx) => (
            <button
              key={page.slug}
              type="button"
              onClick={() => setSelectedPageIdx(idx)}
              className={`focus-light rounded-[4px] px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedPageIdx === idx
                  ? 'bg-[var(--forest)] text-[var(--lime)]'
                  : 'text-[var(--muted-light)] hover:bg-[var(--paper)] hover:text-[var(--ink)]'
              }`}
            >
              {page.name}
            </button>
          ))}
        </div>

        <div
          className="flex items-center gap-1 rounded-[4px] border p-0.5"
          style={{ borderColor: 'var(--line-light)' }}
        >
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            aria-label="Desktop preview"
            className={`focus-light inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-semibold ${
              viewport === 'desktop'
                ? 'bg-[var(--forest)] text-[var(--lime)]'
                : 'text-[var(--muted-light)] hover:bg-[var(--paper)]'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            Desktop
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            aria-label="Mobile preview"
            className={`focus-light inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-semibold ${
              viewport === 'mobile'
                ? 'bg-[var(--forest)] text-[var(--lime)]'
                : 'text-[var(--muted-light)] hover:bg-[var(--paper)]'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Mobile
          </button>
        </div>
      </div>

      <div
        className="flex justify-center rounded-[6px] border p-4 sm:p-8"
        style={{
          backgroundColor: 'var(--forest-2)',
          borderColor: 'var(--line-dark)',
        }}
      >
        <div
          className="overflow-hidden rounded-[6px] border bg-white transition-all"
          style={{
            borderColor: 'var(--line-light)',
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
