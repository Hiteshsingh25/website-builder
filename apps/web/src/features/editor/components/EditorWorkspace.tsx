'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Copy,
  Trash2,
} from 'lucide-react';
import {
  BREAKPOINTS,
  findNodeWithPath,
  type EditorDocument,
} from '@website-builder/editor-schema';
import { SiteDocumentRenderer } from '@website-builder/site-components';
import { useCurrentUser } from '@/features/auth/use-auth';
import { websitesApi } from '@/features/dashboard/api';
import { ApiError } from '@/lib/api-client';
import { pagesApi } from '../api';
import { useEditorStore } from '../store/editor-store';
import { EditorToolbar } from './EditorToolbar';
import { InspectorPanel } from './InspectorPanel';
import { LeftSidebar } from './LeftSidebar';

interface EditorWorkspaceProps {
  websiteId: string;
  pageId: string;
}

export function EditorWorkspace({ websiteId, pageId }: EditorWorkspaceProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user, isLoading: authLoading, isError: authError } =
    useCurrentUser();

  const {
    document,
    revision,
    selectedNodeId,
    hoveredNodeId,
    viewport,
    zoom,
    leftSidebarOpen,
    rightSidebarOpen,
    saveStatus,
    conflictInfo,
    dirtyCounter,
    initPage,
    selectNode,
    hoverNode,
    escapeSelection,
    undo,
    redo,
    duplicateNode,
    deleteNode,
    reorderNode,
  } = useEditorStore();

  const [recoveryDoc, setRecoveryDoc] = useState<EditorDocument | null>(null);
  const initializedPageRef = useRef<string | null>(null);

  useEffect(() => {
    if (!authLoading && (authError || !user)) {
      router.replace('/login');
    }
  }, [authLoading, authError, user, router]);

  const { data: website, isLoading: websiteLoading } = useQuery({
    queryKey: ['website', websiteId],
    queryFn: () => websitesApi.get(websiteId),
    enabled: Boolean(user && websiteId),
  });

  const { data: pages, isLoading: pagesLoading } = useQuery({
    queryKey: ['pages', websiteId],
    queryFn: () => pagesApi.list(websiteId),
    enabled: Boolean(user && websiteId),
  });

  const { data: activePage, isLoading: pageLoading } = useQuery({
    queryKey: ['page', websiteId, pageId],
    queryFn: () => pagesApi.get(websiteId, pageId),
    enabled: Boolean(user && websiteId && pageId),
  });

  const draftStorageKey = `atelier_draft_${websiteId}_${pageId}`;

  useEffect(() => {
    if (!activePage) return;
    if (initializedPageRef.current === `${activePage.id}:${activePage.revision}`) {
      return;
    }
    initializedPageRef.current = `${activePage.id}:${activePage.revision}`;
    initPage(websiteId, activePage.id, activePage.document, activePage.revision);

    try {
      const savedLocal = window.localStorage.getItem(draftStorageKey);
      if (savedLocal) {
        const parsed = JSON.parse(savedLocal) as {
          revision: number;
          document: EditorDocument;
        };
        if (
          parsed.revision === activePage.revision &&
          JSON.stringify(parsed.document) !== JSON.stringify(activePage.document)
        ) {
          setRecoveryDoc(parsed.document);
        }
      }
    } catch {
      // Ignore invalid local storage state.
    }
  }, [activePage, websiteId, initPage, draftStorageKey]);

  const persistDraft = useCallback(
    async (forceOverwrite = false) => {
      const state = useEditorStore.getState();
      if (!state.document || !state.websiteId || !state.pageId) return;

      state.setSaveStatus('saving');
      try {
        const updated = await pagesApi.update(state.websiteId, state.pageId, {
          document: state.document,
          expectedRevision: forceOverwrite ? undefined : state.revision,
        });
        initializedPageRef.current = `${updated.id}:${updated.revision}`;
        state.markSaved(updated.revision);
        try {
          window.localStorage.removeItem(draftStorageKey);
        } catch {
          // ignore
        }
        void queryClient.invalidateQueries({
          queryKey: ['page', websiteId, pageId],
        });
      } catch (err) {
        if (err instanceof ApiError && err.statusCode === 409) {
          const details =
            typeof err.details === 'object' && err.details !== null
              ? (err.details as { latestRevision?: number; latestUpdatedAt?: string })
              : {};
          state.setSaveStatus('conflict', {
            latestRevision: details.latestRevision ?? state.revision + 1,
            latestUpdatedAt: details.latestUpdatedAt,
          });
        } else {
          state.setSaveStatus('error');
        }
      }
    },
    [draftStorageKey, pageId, queryClient, websiteId],
  );

  // Persist transient unsaved draft locally and autosave to API after 950ms debounce.
  useEffect(() => {
    if (dirtyCounter === 0 || !document) return;

    try {
      window.localStorage.setItem(
        draftStorageKey,
        JSON.stringify({ revision, document }),
      );
    } catch {
      // ignore storage quota errors
    }

    const timer = window.setTimeout(() => {
      void persistDraft(false);
    }, 950);

    return () => window.clearTimeout(timer);
  }, [dirtyCounter, document, revision, draftStorageKey, persistDraft]);

  // Keyboard shortcuts: Escape to parent/clear, Ctrl+Z / Ctrl+Shift+Z for Undo/Redo.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditingInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (event.key === 'Escape' && !isEditingInput) {
        escapeSelection();
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' && !isEditingInput) {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        void persistDraft(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [escapeSelection, undo, redo, persistDraft]);

  if (authLoading || websiteLoading || pagesLoading || pageLoading) {
    return (
      <div
        className="flex h-screen items-center justify-center text-sm font-medium"
        style={{ backgroundColor: 'var(--paper)', color: 'var(--muted-light)' }}
      >
        Loading visual editor...
      </div>
    );
  }

  if (!website || !activePage || !document) {
    return (
      <div
        className="flex h-screen flex-col items-center justify-center gap-3"
        style={{ backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
      >
        <p className="text-sm" style={{ color: 'var(--muted-light)' }}>
          Unable to load this website or page.
        </p>
        <button
          type="button"
          onClick={() => router.push('/dashboard')}
          className="focus-light rounded-[4px] bg-[var(--forest)] px-4 py-2 text-xs font-semibold text-[var(--paper)]"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const selectionInfo = selectedNodeId
    ? findNodeWithPath(document, selectedNodeId)
    : { node: null, path: [] };
  const selectedNode = selectionInfo.node;
  const breadcrumb = selectionInfo.path;

  const viewportWidthStyle =
    viewport === 'desktop'
      ? '100%'
      : `${BREAKPOINTS[viewport].previewWidth}px`;

  return (
    <div
      className="flex h-screen flex-col overflow-hidden"
      style={{ backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
    >
      <EditorToolbar
        website={website}
        activePage={activePage}
        onManualSave={() => persistDraft(false)}
        onPageDuplicated={(newId) => router.push(`/editor/${websiteId}/${newId}`)}
      />

      {recoveryDoc ? (
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-xs"
          style={{
            backgroundColor: 'var(--forest-2)',
            borderColor: 'var(--line-dark)',
            color: 'var(--paper)',
          }}
        >
          <span>
            Recovered unsaved local changes from your last browser session.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                initPage(websiteId, activePage.id, recoveryDoc, activePage.revision);
                setRecoveryDoc(null);
              }}
              className="focus-dark rounded-[4px] bg-[var(--lime)] px-2.5 py-1 font-semibold text-[var(--ink)] hover:bg-[var(--lime-hover)]"
            >
              Restore Draft
            </button>
            <button
              type="button"
              onClick={() => {
                try {
                  window.localStorage.removeItem(draftStorageKey);
                } catch {
                  // ignore
                }
                setRecoveryDoc(null);
              }}
              className="focus-dark rounded-[4px] border px-2.5 py-1 font-semibold"
              style={{
                borderColor: 'var(--line-dark)',
                color: 'var(--paper)',
              }}
            >
              Discard
            </button>
          </div>
        </div>
      ) : null}

      {saveStatus === 'conflict' && conflictInfo ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#9E2A2B]/30 bg-[#FDF2F2] px-4 py-2 text-xs text-[#8B1E20]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              A newer revision (v{conflictInfo.latestRevision}) exists on the
              server. Your local edits are preserved.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void persistDraft(true)}
              className="rounded-[4px] bg-[#8B1E20] px-2.5 py-1 font-semibold text-white"
            >
              Keep Local &amp; Overwrite
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-[4px] border border-[#9E2A2B]/30 bg-white px-2.5 py-1 font-semibold text-[#8B1E20]"
            >
              Load Server Version
            </button>
          </div>
        </div>
      ) : null}

      <div className="flex flex-1 overflow-hidden">
        {leftSidebarOpen ? (
          <LeftSidebar
            website={website}
            pages={pages ?? [activePage]}
            activePage={activePage}
            onSelectPage={(nextPageId) =>
              router.push(`/editor/${websiteId}/${nextPageId}`)
            }
          />
        ) : null}

        <main className="flex flex-1 flex-col overflow-hidden">
          <div
            className="flex h-9 shrink-0 items-center justify-between border-b bg-white px-4 text-xs"
            style={{ borderColor: 'var(--line-light)' }}
          >
            <nav
              aria-label="Selection breadcrumb"
              className="flex items-center gap-1"
              style={{ color: 'var(--muted-light)' }}
            >
              {breadcrumb.length === 0 ? (
                <span className="font-semibold" style={{ color: 'var(--ink)' }}>
                  Page Root
                </span>
              ) : (
                breadcrumb.map((item, idx) => (
                  <span key={item.id} className="inline-flex items-center gap-1">
                    {idx > 0 ? <ChevronRight className="h-3 w-3" /> : null}
                    <button
                      type="button"
                      onClick={() => selectNode(item.id)}
                      className={`focus-light rounded-[4px] px-1.5 py-0.5 hover:bg-[var(--paper)] ${
                        idx === breadcrumb.length - 1
                          ? 'font-semibold text-[var(--ink)]'
                          : ''
                      }`}
                    >
                      {item.label}
                    </button>
                  </span>
                ))
              )}
            </nav>

            {selectedNode ? (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Move up"
                  onClick={() => reorderNode(selectedNode.id, 'up')}
                  className="focus-light rounded-[4px] p-1 text-[var(--muted-light)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Move down"
                  onClick={() => reorderNode(selectedNode.id, 'down')}
                  className="focus-light rounded-[4px] p-1 text-[var(--muted-light)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Duplicate selected"
                  onClick={() => duplicateNode(selectedNode.id)}
                  className="focus-light rounded-[4px] p-1 text-[var(--muted-light)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Delete selected"
                  onClick={() => deleteNode(selectedNode.id)}
                  className="focus-light rounded-[4px] p-1 text-[var(--muted-light)] hover:bg-[#FDF2F2] hover:text-[#8B1E20]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : null}
          </div>

          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                selectNode(document.root.id);
              }
            }}
            className="flex-1 overflow-auto p-4 sm:p-8"
            style={{ backgroundColor: '#DCE6D3' }}
          >
            <div className="mx-auto flex justify-center">
              <div
                style={{
                  width: viewportWidthStyle,
                  maxWidth: '100%',
                  transform: zoom === 1 ? undefined : `scale(${zoom})`,
                  transformOrigin: 'top center',
                  borderColor: 'var(--line-light)',
                }}
                className="min-h-[680px] overflow-hidden rounded-[6px] border bg-white transition-all"
              >
                <SiteDocumentRenderer
                  document={document}
                  theme={website.theme}
                  breakpoint={viewport}
                  isEditorMode
                  selectedNodeId={selectedNodeId}
                  hoveredNodeId={hoveredNodeId}
                  onSelectNode={(id) => selectNode(id)}
                  onHoverNode={(id) => hoverNode(id)}
                />
              </div>
            </div>
          </div>
        </main>

        {rightSidebarOpen ? <InspectorPanel websiteId={websiteId} /> : null}
      </div>
    </div>
  );
}
