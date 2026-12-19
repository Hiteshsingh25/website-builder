'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Check,
  CloudAlert,
  Copy,
  ExternalLink,
  Eye,
  Globe,
  History,
  Loader2,
  Monitor,
  MoreHorizontal,
  PanelLeft,
  PanelRight,
  Redo2,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Undo2,
  X,
} from 'lucide-react';
import type { WebsiteItem } from '@/features/dashboard/api';
import { publishingApi } from '@/features/publishing/api';
import type { PageItem } from '@/features/templates/api';
import { ApiError } from '@/lib/api-client';
import { pagesApi } from '../api';
import { useEditorStore } from '../store/editor-store';

interface EditorToolbarProps {
  website: WebsiteItem;
  activePage: PageItem;
  onManualSave: () => Promise<void>;
  onPageDuplicated: (newPageId: string) => void;
}

export function EditorToolbar({
  website,
  activePage,
  onManualSave,
  onPageDuplicated,
}: EditorToolbarProps) {
  const queryClient = useQueryClient();
  const {
    viewport,
    zoom,
    saveStatus,
    historyPast,
    historyFuture,
    leftSidebarOpen,
    rightSidebarOpen,
    setViewport,
    setZoom,
    undo,
    redo,
    toggleLeftSidebar,
    toggleRightSidebar,
  } = useEditorStore();

  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showSeoModal, setShowSeoModal] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [seoTitle, setSeoTitle] = useState(activePage.seo?.title ?? '');
  const [seoDesc, setSeoDesc] = useState(activePage.seo?.description ?? '');
  const [pageName, setPageName] = useState(activePage.name);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [lastPublishedUrl, setLastPublishedUrl] = useState<string | null>(
    website.status === 'published' ? `/site/${website.slug}` : null,
  );

  const { data: versions, refetch: refetchVersions } = useQuery({
    queryKey: ['publish-versions', website.id],
    queryFn: () => publishingApi.listVersions(website.id),
    enabled: showPublishModal,
  });

  const publishMutation = useMutation({
    mutationFn: async () => {
      await onManualSave();
      return publishingApi.publish(website.id);
    },
    onSuccess: (res) => {
      setPublishError(null);
      setLastPublishedUrl(res.publicPath);
      void queryClient.invalidateQueries({ queryKey: ['websites'] });
      void queryClient.invalidateQueries({ queryKey: ['website', website.id] });
      void refetchVersions();
      setShowPublishModal(true);
    },
    onError: (err) => {
      setPublishError(
        err instanceof ApiError ? err.message : 'Publish validation failed',
      );
      setShowPublishModal(true);
    },
  });

  const rollbackMutation = useMutation({
    mutationFn: (versionId: string) =>
      publishingApi.rollback(website.id, versionId),
    onSuccess: (res) => {
      setLastPublishedUrl(res.publicPath);
      void refetchVersions();
    },
  });

  const duplicatePageMutation = useMutation({
    mutationFn: () => pagesApi.duplicate(website.id, activePage.id),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: ['pages', website.id] });
      setShowMoreMenu(false);
      onPageDuplicated(created.id);
    },
  });

  const saveSeoMutation = useMutation({
    mutationFn: () =>
      pagesApi.update(website.id, activePage.id, {
        name: pageName,
        seo: {
          ...activePage.seo,
          title: seoTitle,
          description: seoDesc,
        },
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['pages', website.id] });
      setShowSeoModal(false);
    },
  });

  const handleSeoSubmit = (e: FormEvent) => {
    e.preventDefault();
    saveSeoMutation.mutate();
  };

  return (
    <>
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-3">
        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard"
            title="Back to dashboard"
            aria-label="Back to dashboard"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-950"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={toggleLeftSidebar}
            title="Toggle left panel"
            aria-label="Toggle left panel"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-zinc-600 transition ${
              leftSidebarOpen
                ? 'border-zinc-300 bg-zinc-100 text-zinc-950'
                : 'border-zinc-200 hover:bg-zinc-50'
            }`}
          >
            <PanelLeft className="h-4 w-4" />
          </button>

          <div className="hidden sm:block">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-zinc-950">
                {website.name}
              </span>
              <span className="text-zinc-300">/</span>
              <span className="text-xs font-medium text-zinc-600">
                {activePage.name}
              </span>
            </div>
          </div>

          <div className="ml-2 flex items-center gap-1.5 text-xs">
            {saveStatus === 'saving' ? (
              <span className="inline-flex items-center gap-1 text-zinc-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Saving…
              </span>
            ) : saveStatus === 'saved' ? (
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <Check className="h-3.5 w-3.5" />
                Saved
              </span>
            ) : saveStatus === 'error' || saveStatus === 'conflict' ? (
              <span className="inline-flex items-center gap-1 text-red-600">
                <CloudAlert className="h-3.5 w-3.5" />
                {saveStatus === 'conflict' ? 'Conflict' : 'Save failed'}
              </span>
            ) : (
              <span className="text-amber-600">Unsaved</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-0.5 rounded-lg border border-zinc-200 p-0.5 md:flex">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              title="Desktop viewport (1024px+)"
              aria-label="Desktop viewport"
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
              title="Tablet viewport (768px - 1023px)"
              aria-label="Tablet viewport"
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
              title="Mobile viewport (<768px)"
              aria-label="Mobile viewport"
              className={`rounded-md p-1.5 ${
                viewport === 'mobile'
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>

          <select
            aria-label="Canvas zoom"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="hidden rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-medium text-zinc-700 lg:block"
          >
            <option value={0.75}>75%</option>
            <option value={1}>100%</option>
            <option value={1.25}>125%</option>
          </select>

          <div className="flex items-center gap-0.5 border-l border-zinc-200 pl-2">
            <button
              type="button"
              onClick={undo}
              disabled={historyPast.length === 0}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="rounded-lg p-1.5 text-zinc-600 transition hover:bg-zinc-100 disabled:opacity-30"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={historyFuture.length === 0}
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo"
              className="rounded-lg p-1.5 text-zinc-600 transition hover:bg-zinc-100 disabled:opacity-30"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void onManualSave()}
            title="Save now"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Save</span>
          </button>

          <Link
            href={`/preview/${website.id}/${activePage.id}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Preview</span>
          </Link>

          <button
            type="button"
            onClick={() => publishMutation.mutate()}
            disabled={publishMutation.isPending}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-zinc-800 disabled:opacity-60"
          >
            {publishMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Globe className="h-3.5 w-3.5" />
            )}
            Publish
          </button>

          <div className="relative">
            <button
              type="button"
              aria-label="More page options"
              onClick={() => setShowMoreMenu((v) => !v)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {showMoreMenu ? (
              <div className="absolute right-0 top-10 z-40 w-48 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setPageName(activePage.name);
                    setSeoTitle(activePage.seo?.title ?? '');
                    setSeoDesc(activePage.seo?.description ?? '');
                    setShowSeoModal(true);
                    setShowMoreMenu(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                >
                  Page &amp; SEO Settings
                </button>
                <button
                  type="button"
                  onClick={() => duplicatePageMutation.mutate()}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Duplicate Page
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPublishModal(true);
                    setShowMoreMenu(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                >
                  <History className="h-3.5 w-3.5" />
                  Publish History
                </button>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={toggleRightSidebar}
            title="Toggle inspector panel"
            aria-label="Toggle inspector panel"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-zinc-600 transition ${
              rightSidebarOpen
                ? 'border-zinc-300 bg-zinc-100 text-zinc-950'
                : 'border-zinc-200 hover:bg-zinc-50'
            }`}
          >
            <PanelRight className="h-4 w-4" />
          </button>
        </div>
      </header>

      {showSeoModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h2 className="text-base font-semibold text-zinc-950">
                Page &amp; SEO Settings
              </h2>
              <button
                type="button"
                onClick={() => setShowSeoModal(false)}
                className="rounded p-1 text-zinc-400 hover:bg-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSeoSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700">
                  Page Name
                </label>
                <input
                  type="text"
                  required
                  value={pageName}
                  onChange={(e) => setPageName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700">
                  SEO Title
                </label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700">
                  Meta Description
                </label>
                <textarea
                  rows={3}
                  value={seoDesc}
                  onChange={(e) => setSeoDesc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSeoModal(false)}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveSeoMutation.isPending}
                  className="rounded-lg bg-zinc-900 px-4 py-1.5 text-xs font-medium text-white"
                >
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {showPublishModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h2 className="text-base font-semibold text-zinc-950">
                Publishing &amp; Version Snapshots
              </h2>
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="rounded p-1 text-zinc-400 hover:bg-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {publishError ? (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {publishError}
              </div>
            ) : lastPublishedUrl ? (
              <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <div>
                  <p className="text-xs font-semibold text-emerald-900">
                    Website is live
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-emerald-700">
                    {lastPublishedUrl}
                  </p>
                </div>
                <Link
                  href={lastPublishedUrl}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
                >
                  Visit Site
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : null}

            <div className="mt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Immutable Versions
              </h3>
              <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                {(versions ?? []).length === 0 ? (
                  <p className="py-4 text-xs text-zinc-500">
                    No published versions yet. Click Publish to create v1.
                  </p>
                ) : (
                  (versions ?? []).map((ver) => (
                    <div
                      key={ver.id}
                      className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2.5"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-zinc-900">
                            Version {ver.versionNumber}
                          </span>
                          {ver.isActive ? (
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                              Active
                            </span>
                          ) : null}
                        </div>
                        <p className="text-[11px] text-zinc-500">
                          {new Date(ver.publishedAt).toLocaleString()} ·{' '}
                          {ver.pageCount} pages
                        </p>
                      </div>
                      {!ver.isActive ? (
                        <button
                          type="button"
                          onClick={() => rollbackMutation.mutate(ver.id)}
                          disabled={rollbackMutation.isPending}
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Rollback
                        </button>
                      ) : null}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
