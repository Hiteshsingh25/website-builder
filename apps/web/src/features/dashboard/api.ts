import type { WebsiteThemeConfig } from '@website-builder/editor-schema';
import { apiFetch } from '@/lib/api-client';

export type WebsiteStatus = 'draft' | 'published' | 'archived';

export interface WebsiteItem {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  category: string;
  description?: string;
  location?: string;
  theme: WebsiteThemeConfig;
  status: WebsiteStatus;
  publishedVersionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedWebsites {
  items: WebsiteItem[];
  total: number;
  page: number;
  limit: number;
}

export const websitesApi = {
  list: (page = 1, limit = 20) =>
    apiFetch<PaginatedWebsites>(`/websites?page=${page}&limit=${limit}`),
  get: (websiteId: string) => apiFetch<WebsiteItem>(`/websites/${websiteId}`),
  create: (input: {
    name: string;
    slug?: string;
    category: string;
    description?: string;
    location?: string;
  }) =>
    apiFetch<WebsiteItem>('/websites', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  update: (
    websiteId: string,
    input: {
      name?: string;
      slug?: string;
      category?: string;
      description?: string;
      location?: string;
      status?: WebsiteStatus;
      theme?: WebsiteThemeConfig;
    },
  ) =>
    apiFetch<WebsiteItem>(`/websites/${websiteId}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),
  delete: (websiteId: string) =>
    apiFetch<void>(`/websites/${websiteId}`, {
      method: 'DELETE',
    }),
  duplicate: (websiteId: string) =>
    apiFetch<WebsiteItem>(`/websites/${websiteId}/duplicate`, {
      method: 'POST',
    }),
};
