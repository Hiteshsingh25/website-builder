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
      <div className="flex h-screen items-center justify-center bg-zinc-100 text-sm text-zinc-500">
        Loading preview...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-100">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200 bg-white px-4">
        <div className="flex items-center gap-3">
          <Link
            href={`/editor/${websiteId}/${pageId}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Editor
          </Link>
          <span className="text-sm font-semibold text-zinc-900">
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
                className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                  p.id === activePage.id
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-600 hover:bg-zinc-100'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-0.5 rounded-lg border border-zinc-200 p-0.5">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`rounded-md p-1.5 ${
                viewport === 'desktop'
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('tablet')}
              className={`rounded-md p-1.5 ${
                viewport === 'tablet'
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              <Tablet className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`rounded-md p-1.5 ${
                viewport === 'mobile'
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:bg-zinc-100'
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
          }}
          className="overflow-hidden rounded-xl border border-zinc-300 bg-white shadow-lg transition-all"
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
