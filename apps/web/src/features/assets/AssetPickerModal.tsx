'use client';

import Image from 'next/image';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type ChangeEvent } from 'react';
import {
  Check,
  Film,
  Image as ImageIcon,
  Loader2,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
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
        err instanceof ApiError
          ? err.message
          : 'Upload failed. Check file size/type.',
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(16, 38, 28, 0.65)' }}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-[6px] border bg-white"
        style={{
          borderColor: 'var(--line-light)',
          color: 'var(--ink)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-6 py-4"
          style={{ borderColor: 'var(--line-light)' }}
        >
          <div>
            <h2 className="text-base font-semibold">Media Library</h2>
            <p
              className="text-xs"
              style={{ color: 'var(--muted-light)' }}
            >
              Upload local images (JPG, PNG, WEBP, GIF) or videos (MP4, WEBM,
              MOV).
            </p>
          </div>
          <button
            type="button"
            aria-label="Close media library"
            onClick={onClose}
            className="focus-light rounded-[4px] p-1 text-[var(--muted-light)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-3"
          style={{
            borderColor: 'var(--line-light)',
            backgroundColor: 'var(--paper)',
          }}
        >
          <div className="flex items-center gap-2">
            {(['all', 'image', 'video'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setFilterType(kind)}
                className={`focus-light rounded-[4px] border px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                  filterType === kind
                    ? 'border-[var(--forest)] bg-[var(--forest)] text-[var(--lime)]'
                    : 'border-[var(--line-light)] bg-white text-[var(--ink)] hover:border-[var(--forest)]'
                }`}
              >
                {kind}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5"
                style={{ color: 'var(--muted-light)' }}
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter assets..."
                className="focus-light w-44 rounded-[4px] border bg-white py-1.5 pl-8 pr-2.5 text-xs outline-none focus:border-[var(--forest)]"
                style={{ borderColor: 'var(--line-light)' }}
              />
            </div>

            <label className="focus-light inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-[var(--lime)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--lime-hover)]">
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
          <div className="mx-6 mt-3 rounded-[4px] border border-[#9E2A2B]/30 bg-[#FDF2F2] px-3 py-2 text-xs text-[#8B1E20]">
            {uploadError}
          </div>
        ) : null}

        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div
              className="py-12 text-center text-xs"
              style={{ color: 'var(--muted-light)' }}
            >
              Loading assets...
            </div>
          ) : assets.length === 0 ? (
            <div
              className="rounded-[6px] border border-dashed py-14 text-center"
              style={{ borderColor: 'var(--line-light)' }}
            >
              <p className="text-sm font-semibold">No uploaded assets yet</p>
              <p
                className="mt-1 text-xs"
                style={{ color: 'var(--muted-light)' }}
              >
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
                    className={`group relative overflow-hidden rounded-[6px] border bg-white transition-colors ${
                      isSelected
                        ? 'border-[var(--forest)] ring-2 ring-[var(--lime)]'
                        : 'border-[var(--line-light)] hover:border-[var(--forest)]'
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
                      <div
                        className="relative flex h-32 items-center justify-center border-b"
                        style={{
                          backgroundColor: 'var(--paper)',
                          borderColor: 'var(--line-light)',
                        }}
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
                            alt={asset.altText ?? asset.originalName}
                            fill
                            sizes="220px"
                            className="object-cover"
                          />
                        )}
                        <span
                          className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-[4px] border px-1.5 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: 'var(--forest)',
                            borderColor: 'var(--line-dark)',
                            color: 'var(--paper)',
                          }}
                        >
                          {asset.mediaType === 'video' ? (
                            <Film className="h-3 w-3" />
                          ) : (
                            <ImageIcon className="h-3 w-3" />
                          )}
                          {asset.mediaType}
                        </span>
                        {isSelected ? (
                          <span
                            className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-[4px] border"
                            style={{
                              backgroundColor: 'var(--lime)',
                              borderColor: 'var(--forest)',
                              color: 'var(--ink)',
                            }}
                          >
                            <Check className="h-3 w-3" />
                          </span>
                        ) : null}
                      </div>
                      <div className="p-2.5">
                        <p className="truncate text-xs font-semibold">
                          {asset.originalName}
                        </p>
                        <p
                          className="text-[11px]"
                          style={{ color: 'var(--muted-light)' }}
                        >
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
                      className="absolute bottom-2 right-2 rounded-[4px] p-1 text-[var(--muted-light)] opacity-0 transition-opacity hover:bg-[#FDF2F2] hover:text-[#8B1E20] group-hover:opacity-100"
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
