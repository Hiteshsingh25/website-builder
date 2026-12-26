'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Monitor, Smartphone, Tablet } from 'lucide-react';
import {
  BREAKPOINTS,
  type ResponsiveBreakpoint,
} from '@website-builder/editor-schema';
import { SiteDocumentRenderer } from '@website-builder/site-components';
import { websitesApi } from '@/features/dashboard/api';
import { pagesApi } from '@/features/editor/api';

export default function PreviewPageRoute() {
  const params = useParams<{ websiteId: string; pageId: string }>();
  const router = useRouter();
  const websiteId = params?.websiteId ?? '';
  const pageId = params?.pageId ?? '';

  const [viewport, setViewport] = useState<ResponsiveBreakpoint>('desktop');

  const { data: website } = useQuery({
    queryKey: ['website', websiteId],
    queryFn: () => websitesApi.get(websiteId),
    enabled: Boolean(websiteId),
  });

  const { data: pages } = useQuery({
    queryKey: ['pages', websiteId],
    queryFn: () => pagesApi.list(websiteId),
    enabled: Boolean(websiteId),
  });

  const { data: activePage, isLoading } = useQuery({
    queryKey: ['page', websiteId, pageId],
    queryFn: () => pagesApi.get(websiteId, pageId),
    enabled: Boolean(websiteId && pageId),
  });

  if (isLoading || !activePage || !website) {
    return (
      <div
        className="flex h-screen items-center justify-center text-sm font-medium"
        style={{ backgroundColor: 'var(--paper)', color: 'var(--muted-light)' }}
      >
        Loading preview...
      </div>
    );
  }

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ backgroundColor: '#DCE6D3', color: 'var(--ink)' }}
    >
      <header
        className="sticky top-0 z-30 flex h-14 items-center justify-between border-b px-4"
        style={{
          backgroundColor: 'var(--forest)',
          borderColor: 'var(--line-dark)',
          color: 'var(--paper)',
        }}
      >
        <div className="flex items-center gap-3">
          <Link
            href={`/editor/${websiteId}/${pageId}`}
            className="focus-dark inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--lime)]"
            style={{
              borderColor: 'var(--line-dark)',
              backgroundColor: 'var(--forest-2)',
              color: 'var(--paper)',
            }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Editor
          </Link>
          <span
            className="text-sm font-semibold"
            style={{ color: 'var(--paper)' }}
          >
            {website.name} — Draft Preview
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            {(pages ?? []).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => router.push(`/preview/${websiteId}/${p.id}`)}
                className={`focus-dark rounded-[4px] px-2.5 py-1 text-xs font-semibold transition-colors ${
                  p.id === activePage.id
                    ? 'bg-[var(--lime)] text-[var(--ink)]'
                    : 'text-[var(--muted-dark)] hover:text-[var(--paper)]'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div
            className="flex items-center gap-0.5 rounded-[4px] border p-0.5"
            style={{
              borderColor: 'var(--line-dark)',
              backgroundColor: 'var(--forest-2)',
            }}
          >
            <button
              type="button"
              aria-label="Desktop preview"
              onClick={() => setViewport('desktop')}
              className={`focus-dark rounded-[4px] p-1.5 transition-colors ${
                viewport === 'desktop'
                  ? 'bg-[var(--lime)] text-[var(--ink)]'
                  : 'text-[var(--muted-dark)] hover:text-[var(--paper)]'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Tablet preview"
              onClick={() => setViewport('tablet')}
              className={`focus-dark rounded-[4px] p-1.5 transition-colors ${
                viewport === 'tablet'
                  ? 'bg-[var(--lime)] text-[var(--ink)]'
                  : 'text-[var(--muted-dark)] hover:text-[var(--paper)]'
              }`}
            >
              <Tablet className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Mobile preview"
              onClick={() => setViewport('mobile')}
              className={`focus-dark rounded-[4px] p-1.5 transition-colors ${
                viewport === 'mobile'
                  ? 'bg-[var(--lime)] text-[var(--ink)]'
                  : 'text-[var(--muted-dark)] hover:text-[var(--paper)]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 justify-center p-4 sm:p-8">
        <div
          style={{
            width:
              viewport === 'desktop'
                ? '100%'
                : `${BREAKPOINTS[viewport].previewWidth}px`,
            maxWidth: '100%',
            borderColor: 'var(--line-light)',
          }}
          className="overflow-hidden rounded-[6px] border bg-white transition-all"
        >
          <SiteDocumentRenderer
            document={activePage.document}
            theme={website.theme}
            breakpoint={viewport}
            siteBasePath={`/preview/${websiteId}`}
          />
        </div>
      </div>
    </div>
  );
}
