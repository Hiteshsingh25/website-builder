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
      <header
        className="flex h-14 shrink-0 items-center justify-between border-b px-3"
        style={{
          backgroundColor: 'var(--forest)',
          borderColor: 'var(--line-dark)',
          color: 'var(--paper)',
        }}
      >
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            title="Back to dashboard"
            aria-label="Back to dashboard"
            className="focus-dark inline-flex h-8 w-8 items-center justify-center rounded-[4px] border transition-colors hover:border-[var(--lime)]"
            style={{
              borderColor: 'var(--line-dark)',
              backgroundColor: 'var(--forest-2)',
              color: 'var(--paper)',
            }}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={toggleLeftSidebar}
            title="Toggle left panel"
            aria-label="Toggle left panel"
            className={`focus-dark inline-flex h-8 w-8 items-center justify-center rounded-[4px] border transition-colors ${
              leftSidebarOpen
                ? 'border-[var(--lime)] bg-[var(--forest-2)] text-[var(--lime)]'
                : 'border-[var(--line-dark)] bg-[var(--forest-2)] text-[var(--muted-dark)] hover:text-[var(--paper)]'
            }`}
          >
            <PanelLeft className="h-4 w-4" />
          </button>

          <div className="hidden pl-1 sm:block">
            <div className="flex items-center gap-2">
              <span
                className="text-sm font-semibold"
                style={{ color: 'var(--paper)' }}
              >
                {website.name}
              </span>
              <span style={{ color: 'var(--line-dark)' }}>/</span>
              <span
                className="text-xs font-medium"
                style={{ color: 'var(--muted-dark)' }}
              >
                {activePage.name}
              </span>
            </div>
          </div>

          <div className="ml-2 flex items-center gap-1.5 text-xs font-medium">
            {saveStatus === 'saving' ? (
              <span
                className="inline-flex items-center gap-1"
                style={{ color: 'var(--muted-dark)' }}
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Saving…
              </span>
            ) : saveStatus === 'saved' ? (
              <span
                className="inline-flex items-center gap-1"
                style={{ color: 'var(--lime)' }}
              >
                <Check className="h-3.5 w-3.5" />
                Saved
              </span>
            ) : saveStatus === 'error' || saveStatus === 'conflict' ? (
              <span className="inline-flex items-center gap-1 text-[#FCA5A5]">
                <CloudAlert className="h-3.5 w-3.5" />
                {saveStatus === 'conflict' ? 'Conflict' : 'Save failed'}
              </span>
            ) : (
              <span className="text-[#FDE68A]">Unsaved</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="hidden items-center gap-0.5 rounded-[4px] border p-0.5 md:flex"
            style={{
              borderColor: 'var(--line-dark)',
              backgroundColor: 'var(--forest-2)',
            }}
          >
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              title="Desktop viewport (1024px+)"
              aria-label="Desktop viewport"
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
              onClick={() => setViewport('tablet')}
              title="Tablet viewport (768px - 1023px)"
              aria-label="Tablet viewport"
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
              onClick={() => setViewport('mobile')}
              title="Mobile viewport (<768px)"
              aria-label="Mobile viewport"
              className={`focus-dark rounded-[4px] p-1.5 transition-colors ${
                viewport === 'mobile'
                  ? 'bg-[var(--lime)] text-[var(--ink)]'
                  : 'text-[var(--muted-dark)] hover:text-[var(--paper)]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>

          <select
            aria-label="Canvas zoom"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="focus-dark hidden rounded-[4px] border px-2 py-1 text-xs font-semibold outline-none lg:block"
            style={{
              borderColor: 'var(--line-dark)',
              backgroundColor: 'var(--forest-2)',
              color: 'var(--paper)',
            }}
          >
            <option value={0.75}>75%</option>
            <option value={1}>100%</option>
            <option value={1.25}>125%</option>
          </select>

          <div
            className="flex items-center gap-0.5 border-l pl-2"
            style={{ borderColor: 'var(--line-dark)' }}
          >
            <button
              type="button"
              onClick={undo}
              disabled={historyPast.length === 0}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="focus-dark rounded-[4px] p-1.5 text-[var(--paper)] transition-colors hover:bg-[var(--forest-2)] disabled:opacity-30"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={historyFuture.length === 0}
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo"
              className="focus-dark rounded-[4px] p-1.5 text-[var(--paper)] transition-colors hover:bg-[var(--forest-2)] disabled:opacity-30"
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
            className="focus-dark inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--lime)]"
            style={{
              borderColor: 'var(--line-dark)',
              backgroundColor: 'var(--forest-2)',
              color: 'var(--paper)',
            }}
          >
            <Save className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Save</span>
          </button>

          <Link
            href={`/preview/${website.id}/${activePage.id}`}
            target="_blank"
            className="focus-dark inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--lime)]"
            style={{
              borderColor: 'var(--line-dark)',
              backgroundColor: 'var(--forest-2)',
              color: 'var(--paper)',
            }}
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Preview</span>
          </Link>

          <button
            type="button"
            onClick={() => publishMutation.mutate()}
            disabled={publishMutation.isPending}
            className="focus-dark ease-atelier inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--lime)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition-colors duration-200 hover:bg-[var(--lime-hover)] disabled:opacity-60"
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
              className="focus-dark inline-flex h-8 w-8 items-center justify-center rounded-[4px] border transition-colors hover:border-[var(--lime)]"
              style={{
                borderColor: 'var(--line-dark)',
                backgroundColor: 'var(--forest-2)',
                color: 'var(--paper)',
              }}
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {showMoreMenu ? (
              <div
                className="absolute right-0 top-10 z-40 w-48 rounded-[6px] border bg-white p-1.5"
                style={{
                  borderColor: 'var(--line-light)',
                  color: 'var(--ink)',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setPageName(activePage.name);
                    setSeoTitle(activePage.seo?.title ?? '');
                    setSeoDesc(activePage.seo?.description ?? '');
                    setShowSeoModal(true);
                    setShowMoreMenu(false);
                  }}
                  className="focus-light flex w-full items-center gap-2 rounded-[4px] px-3 py-2 text-left text-xs font-semibold hover:bg-[var(--paper)]"
                >
                  Page &amp; SEO Settings
                </button>
                <button
                  type="button"
                  onClick={() => duplicatePageMutation.mutate()}
                  className="focus-light flex w-full items-center gap-2 rounded-[4px] px-3 py-2 text-left text-xs font-semibold hover:bg-[var(--paper)]"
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
                  className="focus-light flex w-full items-center gap-2 rounded-[4px] px-3 py-2 text-left text-xs font-semibold hover:bg-[var(--paper)]"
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
            className={`focus-dark inline-flex h-8 w-8 items-center justify-center rounded-[4px] border transition-colors ${
              rightSidebarOpen
                ? 'border-[var(--lime)] bg-[var(--forest-2)] text-[var(--lime)]'
                : 'border-[var(--line-dark)] bg-[var(--forest-2)] text-[var(--muted-dark)] hover:text-[var(--paper)]'
            }`}
          >
            <PanelRight className="h-4 w-4" />
          </button>
        </div>
      </header>

      {showSeoModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(16, 38, 28, 0.65)' }}
        >
          <div
            className="w-full max-w-md rounded-[6px] border bg-white p-6"
            style={{
              borderColor: 'var(--line-light)',
              color: 'var(--ink)',
            }}
          >
            <div
              className="flex items-center justify-between border-b pb-3"
              style={{ borderColor: 'var(--line-light)' }}
            >
              <h2 className="text-base font-semibold">
                Page &amp; SEO Settings
              </h2>
              <button
                type="button"
                aria-label="Close SEO settings"
                onClick={() => setShowSeoModal(false)}
                className="focus-light rounded-[4px] p-1 text-[var(--muted-light)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSeoSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold">Page Name</label>
                <input
                  type="text"
                  required
                  value={pageName}
                  onChange={(e) => setPageName(e.target.value)}
                  className="focus-light mt-1 w-full rounded-[4px] border bg-white px-3 py-2 text-sm outline-none focus:border-[var(--forest)]"
                  style={{ borderColor: 'var(--line-light)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">SEO Title</label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  className="focus-light mt-1 w-full rounded-[4px] border bg-white px-3 py-2 text-sm outline-none focus:border-[var(--forest)]"
                  style={{ borderColor: 'var(--line-light)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">
                  Meta Description
                </label>
                <textarea
                  rows={3}
                  value={seoDesc}
                  onChange={(e) => setSeoDesc(e.target.value)}
                  className="focus-light mt-1 w-full rounded-[4px] border bg-white px-3 py-2 text-sm outline-none focus:border-[var(--forest)]"
                  style={{ borderColor: 'var(--line-light)' }}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSeoModal(false)}
                  className="focus-light rounded-[4px] border bg-white px-3 py-1.5 text-xs font-semibold hover:bg-[var(--paper)]"
                  style={{ borderColor: 'var(--line-light)' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveSeoMutation.isPending}
                  className="focus-light rounded-[4px] bg-[var(--lime)] px-4 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--lime-hover)]"
                >
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {showPublishModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(16, 38, 28, 0.65)' }}
        >
          <div
            className="w-full max-w-lg rounded-[6px] border bg-white p-6"
            style={{
              borderColor: 'var(--line-light)',
              color: 'var(--ink)',
            }}
          >
            <div
              className="flex items-center justify-between border-b pb-3"
              style={{ borderColor: 'var(--line-light)' }}
            >
              <h2 className="text-base font-semibold">
                Publishing &amp; Version Snapshots
              </h2>
              <button
                type="button"
                aria-label="Close publish dialog"
                onClick={() => setShowPublishModal(false)}
                className="focus-light rounded-[4px] p-1 text-[var(--muted-light)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {publishError ? (
              <div className="mt-4 rounded-[4px] border border-[#9E2A2B]/30 bg-[#FDF2F2] p-3 text-xs text-[#8B1E20]">
                {publishError}
              </div>
            ) : lastPublishedUrl ? (
              <div
                className="mt-4 flex items-center justify-between rounded-[6px] border p-4"
                style={{
                  borderColor: 'var(--line-dark)',
                  backgroundColor: 'var(--forest)',
                  color: 'var(--paper)',
                }}
              >
                <div>
                  <p className="text-xs font-semibold">Website is live</p>
                  <p
                    className="mt-0.5 font-mono text-xs"
                    style={{ color: 'var(--lime)' }}
                  >
                    {lastPublishedUrl}
                  </p>
                </div>
                <Link
                  href={lastPublishedUrl}
                  target="_blank"
                  className="focus-dark inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--lime)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--lime-hover)]"
                >
                  Visit Site
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : null}

            <div className="mt-5">
              <h3
                className="text-xs font-semibold uppercase tracking-[0.06em]"
                style={{ color: 'var(--muted-light)' }}
              >
                Immutable Versions
              </h3>
              <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                {(versions ?? []).length === 0 ? (
                  <p
                    className="py-4 text-xs"
                    style={{ color: 'var(--muted-light)' }}
                  >
                    No published versions yet. Click Publish to create v1.
                  </p>
                ) : (
                  (versions ?? []).map((ver) => (
                    <div
                      key={ver.id}
                      className="flex items-center justify-between rounded-[4px] border px-3 py-2.5"
                      style={{ borderColor: 'var(--line-light)' }}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold">
                            Version {ver.versionNumber}
                          </span>
                          {ver.isActive ? (
                            <span
                              className="rounded-[4px] border px-2 py-0.5 text-[10px] font-semibold"
                              style={{
                                backgroundColor: 'var(--lime)',
                                borderColor: 'var(--forest)',
                                color: 'var(--ink)',
                              }}
                            >
                              Active
                            </span>
                          ) : null}
                        </div>
                        <p
                          className="text-[11px]"
                          style={{ color: 'var(--muted-light)' }}
                        >
                          {new Date(ver.publishedAt).toLocaleString()} ·{' '}
                          {ver.pageCount} pages
                        </p>
                      </div>
                      {!ver.isActive ? (
                        <button
                          type="button"
                          onClick={() => rollbackMutation.mutate(ver.id)}
                          disabled={rollbackMutation.isPending}
                          className="focus-light inline-flex items-center gap-1 rounded-[4px] border bg-white px-2.5 py-1 text-xs font-semibold hover:bg-[var(--paper)]"
                          style={{ borderColor: 'var(--line-light)' }}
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
