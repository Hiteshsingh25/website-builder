import { apiFetch } from '@/lib/api-client';

export interface AssetItem {
  id: string;
  ownerId: string;
  websiteId?: string;
  originalName: string;
  storageKey: string;
  publicUrl: string;
  mimeType: string;
  mediaType: 'image' | 'video' | 'document' | 'other';
  sizeBytes: number;
  width?: number;
  height?: number;
  altText?: string;
  createdAt: string;
}

export const assetsApi = {
  list: (
    websiteId: string,
    params?: { mediaType?: 'image' | 'video'; q?: string },
  ) => {
    const sp = new URLSearchParams();
    if (params?.mediaType) sp.set('mediaType', params.mediaType);
    if (params?.q?.trim()) sp.set('q', params.q.trim());
    const qs = sp.toString();
    return apiFetch<{
      items: AssetItem[];
      total: number;
      page: number;
      limit: number;
    }>(`/websites/${websiteId}/assets${qs ? `?${qs}` : ''}`);
  },
  upload: (websiteId: string, file: File, altText?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    if (altText) formData.append('altText', altText);
    return apiFetch<AssetItem>(`/websites/${websiteId}/assets/upload`, {
      method: 'POST',
      body: formData,
    });
  },
  update: (assetId: string, input: { originalName?: string; altText?: string }) =>
    apiFetch<AssetItem>(`/assets/${assetId}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),
  delete: (assetId: string) =>
    apiFetch<void>(`/assets/${assetId}`, {
      method: 'DELETE',
    }),
};
