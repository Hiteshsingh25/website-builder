'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type ChangeEvent } from 'react';
import { Check, Film, Image as ImageIcon, Loader2, Search, Trash2, Upload, X } from 'lucide-react';
import { ApiError } from '@/lib/api-client';
import { assetsApi, type AssetItem } from './api';

interface AssetPickerModalProps {
  websiteId: string;
  mediaKind?: 'image' | 'video' | 'any';
  currentUrl?: string;
  onSelect: (asset: AssetItem) => void;
  onClose: () => void;
}

export function AssetPickerModal({
  websiteId,
  mediaKind = 'any',
  currentUrl,
  onSelect,
  onClose,
}: AssetPickerModalProps) {
  const queryClient = useQueryClient();
  const [filterType, setFilterType] = useState<'all' | 'image' | 'video'>(
    mediaKind === 'image' ? 'image' : mediaKind === 'video' ? 'video' : 'all',
  );
  const [search, setSearch] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['assets', websiteId, filterType, search],
    queryFn: () =>
      assetsApi.list(websiteId, {
        mediaType: filterType === 'all' ? undefined : filterType,
        q: search,
      }),
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => assetsApi.upload(websiteId, file),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: ['assets', websiteId] });
      onSelect(created);
      onClose();
    },
    onError: (err) => {
      setUploadError(
        err instanceof ApiError ? err.message : 'Upload failed. Check file size/type.',
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: assetsApi.delete,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['assets', websiteId] });
    },
  });

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    uploadMutation.mutate(file);
  };

  const assets = data?.items ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-zinc-950">
              Media Library
            </h2>
            <p className="text-xs text-zinc-500">
              Upload local images (JPG, PNG, WEBP, GIF) or videos (MP4, WEBM, MOV).
            </p>
          </div>
          <button
            type="button"
            aria-label="Close media library"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 bg-zinc-50 px-6 py-3">
          <div className="flex items-center gap-2">
            {(['all', 'image', 'video'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setFilterType(kind)}
                className={`rounded-lg px-3 py-1 text-xs font-medium capitalize transition ${
                  filterType === kind
                    ? 'bg-zinc-900 text-white'
                    : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100'
                }`}
              >
                {kind}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter assets..."
                className="w-44 rounded-lg border border-zinc-200 bg-white py-1.5 pl-8 pr-2.5 text-xs outline-none focus:border-zinc-900"
              />
            </div>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800">
              {uploadMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              Upload File
              <input
                type="file"
                accept={
                  mediaKind === 'image'
                    ? 'image/jpeg,image/png,image/webp,image/gif'
                    : mediaKind === 'video'
                      ? 'video/mp4,video/webm,video/quicktime'
                      : 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime'
                }
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {uploadError ? (
          <div className="mx-6 mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            {uploadError}
          </div>
        ) : null}

        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="py-12 text-center text-xs text-zinc-500">
              Loading assets...
            </div>
          ) : assets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 py-14 text-center">
              <p className="text-sm font-medium text-zinc-700">
                No uploaded assets yet
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Click &ldquo;Upload File&rdquo; above to add images or videos.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {assets.map((asset) => {
                const isSelected = currentUrl === asset.publicUrl;
                return (
                  <div
                    key={asset.id}
                    className={`group relative overflow-hidden rounded-xl border bg-white transition ${
                      isSelected
                        ? 'border-blue-600 ring-2 ring-blue-600/20'
                        : 'border-zinc-200 hover:border-zinc-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(asset);
                        onClose();
                      }}
                      className="block w-full text-left"
                    >
                      <div className="relative flex h-32 items-center justify-center bg-zinc-100">
                        {asset.mediaType === 'video' ? (
                          <video
                            src={asset.publicUrl}
                            muted
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <img
                            src={asset.publicUrl}
                            alt={asset.altText ?? asset.originalName}
                            className="h-full w-full object-cover"
                          />
                        )}
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-zinc-700">
                          {asset.mediaType === 'video' ? (
                            <Film className="h-3 w-3" />
                          ) : (
                            <ImageIcon className="h-3 w-3" />
                          )}
                          {asset.mediaType}
                        </span>
                        {isSelected ? (
                          <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        ) : null}
                      </div>
                      <div className="p-2.5">
                        <p className="truncate text-xs font-medium text-zinc-900">
                          {asset.originalName}
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          {Math.round(asset.sizeBytes / 1024)} KB
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      title="Delete asset"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteMutation.mutate(asset.id);
                      }}
                      className="absolute bottom-2 right-2 rounded p-1 text-zinc-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
