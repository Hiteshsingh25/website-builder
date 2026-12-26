'use client';

import Image from 'next/image';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  FileText,
  FolderPlus,
  Image as ImageIcon,
  Layers,
  Loader2,
  Palette,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  listInsertableComponents,
  type EditorNode,
} from '@website-builder/editor-schema';
import { assetsApi } from '@/features/assets/api';
import type { WebsiteItem } from '@/features/dashboard/api';
import { useUpdateWebsite } from '@/features/dashboard/use-websites';
import type { PageItem } from '@/features/templates/api';
import { pagesApi } from '../api';
import { useEditorStore, type LeftPanelTab } from '../store/editor-store';

interface LeftSidebarProps {
  website: WebsiteItem;
  pages: PageItem[];
  activePage: PageItem;
  onSelectPage: (pageId: string) => void;
}

const COMPONENT_GROUPS = [
  { key: 'business', label: 'Business Sections' },
  { key: 'structure', label: 'Layout & Structure' },
  { key: 'content', label: 'Content' },
  { key: 'actions', label: 'Actions' },
] as const;

export function LeftSidebar({
  website,
  pages,
  activePage,
  onSelectPage,
}: LeftSidebarProps) {
  const queryClient = useQueryClient();
  const {
    document,
    selectedNodeId,
    leftTab,
    viewport,
    setLeftTab,
    selectNode,
    insertComponent,
    duplicateNode,
    deleteNode,
    reorderNode,
    toggleNodeVisibility,
  } = useEditorStore();

  const [newPageName, setNewPageName] = useState('');
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const updateWebsite = useUpdateWebsite();

  const insertables = listInsertableComponents();

  const { data: assetsData } = useQuery({
    queryKey: ['assets', website.id, 'sidebar'],
    queryFn: () => assetsApi.list(website.id),
    enabled: leftTab === 'assets',
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => assetsApi.upload(website.id, file),
    onSuccess: () => {
      setUploadErr(null);
      void queryClient.invalidateQueries({ queryKey: ['assets', website.id] });
    },
    onError: () => {
      setUploadErr('Upload failed. Ensure valid JPG/PNG/WEBP/MP4/WEBM file.');
    },
  });

  const createPageMutation = useMutation({
    mutationFn: (name: string) => pagesApi.create(website.id, { name }),
    onSuccess: (created) => {
      setNewPageName('');
      void queryClient.invalidateQueries({ queryKey: ['pages', website.id] });
      onSelectPage(created.id);
    },
  });

  const deletePageMutation = useMutation({
    mutationFn: (pageId: string) => pagesApi.delete(website.id, pageId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['pages', website.id] });
    },
  });

  const reorderPagesMutation = useMutation({
    mutationFn: (pageIds: string[]) => pagesApi.reorder(website.id, pageIds),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['pages', website.id] });
    },
  });

  const handleCreatePage = (e: FormEvent) => {
    e.preventDefault();
    if (!newPageName.trim()) return;
    createPageMutation.mutate(newPageName.trim());
  };

  const handleSidebarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadMutation.mutate(file);
  };

  const movePage = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= pages.length) return;
    const ids = pages.map((p) => p.id);
    const [moved] = ids.splice(idx, 1);
    if (moved) ids.splice(nextIdx, 0, moved);
    reorderPagesMutation.mutate(ids);
  };

  const updateThemeColor = (key: string, value: string) => {
    updateWebsite.mutate({
      websiteId: website.id,
      data: {
        theme: {
          ...website.theme,
          colors: {
            ...website.theme.colors,
            [key]: value,
          },
        },
      },
    });
  };

  const updateThemeFont = (key: 'heading' | 'body', value: string) => {
    updateWebsite.mutate({
      websiteId: website.id,
      data: {
        theme: {
          ...website.theme,
          fonts: {
            ...website.theme.fonts,
            [key]: value,
          },
        },
      },
    });
  };

  const tabs: Array<{ id: LeftPanelTab; label: string; icon: React.ReactNode }> = [
    { id: 'add', label: 'Add', icon: <Plus className="h-3.5 w-3.5" /> },
    { id: 'layers', label: 'Layers', icon: <Layers className="h-3.5 w-3.5" /> },
    { id: 'pages', label: 'Pages', icon: <FileText className="h-3.5 w-3.5" /> },
    { id: 'assets', label: 'Assets', icon: <ImageIcon className="h-3.5 w-3.5" /> },
    { id: 'site', label: 'Site', icon: <Palette className="h-3.5 w-3.5" /> },
  ];

  const renderLayerTree = (nodes: EditorNode[], depth = 0) =>
    nodes.map((node, index) => {
      const isSelected = selectedNodeId === node.id;
      const isHidden = Boolean(node.hidden?.[viewport]);
      return (
        <div key={node.id}>
          <div
            role="button"
            tabIndex={0}
            onClick={() => selectNode(node.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectNode(node.id);
              }
            }}
            style={{ paddingLeft: 8 + depth * 14 }}
            className={`focus-light group flex items-center justify-between rounded-[4px] py-1.5 pr-1.5 text-xs transition-colors ${
              isSelected
                ? 'bg-[var(--forest)] font-semibold text-[var(--lime)]'
                : 'text-[var(--ink)] hover:bg-[var(--paper)]'
            }`}
          >
            <span className="truncate">
              {node.type}
              {typeof node.props.headline === 'string'
                ? `: ${node.props.headline.slice(0, 14)}`
                : typeof node.props.text === 'string'
                  ? `: ${node.props.text.slice(0, 14)}`
                  : ''}
            </span>

            <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                type="button"
                title="Move up"
                onClick={(e) => {
                  e.stopPropagation();
                  reorderNode(node.id, 'up');
                }}
                disabled={index === 0}
                className="rounded-[4px] p-0.5 hover:bg-white/20 disabled:opacity-30"
              >
                <ArrowUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="Move down"
                onClick={(e) => {
                  e.stopPropagation();
                  reorderNode(node.id, 'down');
                }}
                disabled={index === nodes.length - 1}
                className="rounded-[4px] p-0.5 hover:bg-white/20 disabled:opacity-30"
              >
                <ArrowDown className="h-3 w-3" />
              </button>
              <button
                type="button"
                title={isHidden ? 'Show on viewport' : 'Hide on viewport'}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleNodeVisibility(node.id, viewport);
                }}
                className="rounded-[4px] p-0.5 hover:bg-white/20"
              >
                {isHidden ? (
                  <EyeOff className="h-3 w-3 text-[#B45309]" />
                ) : (
                  <Eye className="h-3 w-3" />
                )}
              </button>
              <button
                type="button"
                title="Duplicate"
                onClick={(e) => {
                  e.stopPropagation();
                  duplicateNode(node.id);
                }}
                className="rounded-[4px] p-0.5 hover:bg-white/20"
              >
                <Copy className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="Delete"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNode(node.id);
                }}
                className="rounded-[4px] p-0.5 hover:bg-[#FDF2F2] hover:text-[#8B1E20]"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>

          {node.children?.length ? renderLayerTree(node.children, depth + 1) : null}
        </div>
      );
    });

  return (
    <aside
      className="flex w-72 shrink-0 flex-col border-r bg-white"
      style={{ borderColor: 'var(--line-light)', color: 'var(--ink)' }}
    >
      <div
        className="grid grid-cols-5 border-b p-1"
        style={{
          borderColor: 'var(--line-light)',
          backgroundColor: 'var(--paper)',
        }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setLeftTab(tab.id)}
            className={`focus-light flex flex-col items-center gap-1 rounded-[4px] py-1.5 text-[10px] font-semibold transition-colors ${
              leftTab === tab.id
                ? 'bg-[var(--forest)] text-[var(--lime)]'
                : 'text-[var(--muted-light)] hover:text-[var(--ink)]'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {leftTab === 'add' ? (
          <div className="space-y-5">
            {COMPONENT_GROUPS.map((group) => {
              const items = insertables.filter((c) => c.category === group.key);
              if (items.length === 0) return null;
              return (
                <div key={group.key}>
                  <h3
                    className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em]"
                    style={{ color: 'var(--muted-light)' }}
                  >
                    {group.label}
                  </h3>
                  <div className="grid grid-cols-2 gap-1.5">
                    {items.map((comp) => (
                      <button
                        key={comp.type}
                        type="button"
                        onClick={() => insertComponent(comp.type)}
                        className="focus-light rounded-[4px] border bg-white p-2.5 text-left transition-colors hover:border-[var(--forest)] hover:bg-[var(--paper)]"
                        style={{ borderColor: 'var(--line-light)' }}
                      >
                        <p className="text-xs font-semibold">{comp.displayName}</p>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}

        {leftTab === 'layers' && document ? (
          <div className="space-y-1">
            <div className="mb-2 flex items-center justify-between px-1">
              <span
                className="text-[11px] font-semibold uppercase tracking-[0.06em]"
                style={{ color: 'var(--muted-light)' }}
              >
                Page Tree
              </span>
              <span
                className="text-[10px] font-semibold capitalize"
                style={{ color: 'var(--muted-light)' }}
              >
                {viewport}
              </span>
            </div>
            {renderLayerTree(document.root.children)}
          </div>
        ) : null}

        {leftTab === 'pages' ? (
          <div className="space-y-4">
            <form onSubmit={handleCreatePage} className="flex gap-1.5">
              <input
                type="text"
                value={newPageName}
                onChange={(e) => setNewPageName(e.target.value)}
                placeholder="New page name..."
                className="focus-light flex-1 rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
                style={{ borderColor: 'var(--line-light)' }}
              />
              <button
                type="submit"
                disabled={createPageMutation.isPending}
                className="focus-light inline-flex items-center gap-1 rounded-[4px] bg-[var(--lime)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--lime-hover)]"
              >
                <FolderPlus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>

            <div className="space-y-1.5">
              {pages.map((p, idx) => {
                const isActive = p.id === activePage.id;
                return (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between rounded-[4px] border px-2.5 py-2 text-xs ${
                      isActive
                        ? 'border-[var(--forest)] bg-[var(--forest)] text-[var(--paper)]'
                        : 'border-[var(--line-light)] bg-white text-[var(--ink)] hover:bg-[var(--paper)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectPage(p.id)}
                      className="flex-1 text-left font-semibold"
                    >
                      {p.name}
                      {p.isHomePage ? (
                        <span
                          className="ml-1.5 text-[10px]"
                          style={{
                            color: isActive ? 'var(--lime)' : 'var(--muted-light)',
                          }}
                        >
                          (Home)
                        </span>
                      ) : null}
                    </button>

                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => movePage(idx, -1)}
                        disabled={idx === 0}
                        className="rounded-[4px] p-0.5 opacity-75 hover:opacity-100 disabled:opacity-25"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => movePage(idx, 1)}
                        disabled={idx === pages.length - 1}
                        className="rounded-[4px] p-0.5 opacity-75 hover:opacity-100 disabled:opacity-25"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      {pages.length > 1 ? (
                        <button
                          type="button"
                          onClick={() => deletePageMutation.mutate(p.id)}
                          className="rounded-[4px] p-0.5 opacity-75 hover:text-[#FCA5A5] hover:opacity-100"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {leftTab === 'assets' ? (
          <div className="space-y-3">
            <label
              className="focus-light flex cursor-pointer items-center justify-center gap-2 rounded-[6px] border border-dashed px-3 py-3 text-xs font-semibold transition-colors hover:border-[var(--forest)]"
              style={{
                borderColor: 'var(--line-light)',
                backgroundColor: 'var(--paper)',
                color: 'var(--ink)',
              }}
            >
              {uploadMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Upload Image or Video
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                onChange={handleSidebarUpload}
                className="hidden"
              />
            </label>

            {uploadErr ? (
              <p className="rounded-[4px] border border-[#9E2A2B]/30 bg-[#FDF2F2] px-2.5 py-1.5 text-[11px] text-[#8B1E20]">
                {uploadErr}
              </p>
            ) : null}

            <div className="grid grid-cols-2 gap-2">
              {(assetsData?.items ?? []).map((asset) => (
                <div
                  key={asset.id}
                  className="overflow-hidden rounded-[6px] border bg-white"
                  style={{ borderColor: 'var(--line-light)' }}
                >
                  <div
                    className="relative h-20"
                    style={{ backgroundColor: 'var(--paper)' }}
                  >
                    {asset.mediaType === 'video' ? (
                      <video
                        src={asset.publicUrl}
                        muted
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Image
                        src={asset.publicUrl}
                        alt={asset.originalName}
                        fill
                        sizes="140px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <p className="truncate px-2 py-1 text-[10px] font-semibold">
                    {asset.originalName}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {leftTab === 'site' ? (
          <div className="space-y-5">
            <div>
              <h3
                className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.06em]"
                style={{ color: 'var(--muted-light)' }}
              >
                Theme Colors
              </h3>
              <div className="space-y-2.5">
                {(
                  ['primary', 'secondary', 'accent', 'background', 'text'] as const
                ).map((colorKey) => (
                  <label
                    key={colorKey}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="capitalize font-medium">{colorKey}</span>
                    <input
                      type="color"
                      value={website.theme?.colors?.[colorKey] ?? '#10261c'}
                      onChange={(e) => updateThemeColor(colorKey, e.target.value)}
                      className="h-7 w-10 cursor-pointer rounded-[4px] border"
                      style={{ borderColor: 'var(--line-light)' }}
                    />
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3
                className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.06em]"
                style={{ color: 'var(--muted-light)' }}
              >
                Site Typography
              </h3>
              <div className="space-y-3">
                <div>
                  <label
                    className="block text-xs font-medium"
                    style={{ color: 'var(--muted-light)' }}
                  >
                    Heading Font
                  </label>
                  <select
                    value={website.theme?.fonts?.heading ?? 'Inter'}
                    onChange={(e) => updateThemeFont('heading', e.target.value)}
                    className="focus-light mt-1 w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
                    style={{ borderColor: 'var(--line-light)' }}
                  >
                    <option value="Inter">Inter (Sans)</option>
                    <option value="Georgia">Georgia (Serif)</option>
                    <option value="system-ui">System Sans</option>
                    <option value="monospace">Monospace</option>
                  </select>
                </div>

                <div>
                  <label
                    className="block text-xs font-medium"
                    style={{ color: 'var(--muted-light)' }}
                  >
                    Body Font
                  </label>
                  <select
                    value={website.theme?.fonts?.body ?? 'Inter'}
                    onChange={(e) => updateThemeFont('body', e.target.value)}
                    className="focus-light mt-1 w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
                    style={{ borderColor: 'var(--line-light)' }}
                  >
                    <option value="Inter">Inter (Sans)</option>
                    <option value="Georgia">Georgia (Serif)</option>
                    <option value="system-ui">System Sans</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
