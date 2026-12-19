import type { EditorDocument } from '@website-builder/editor-schema';
import type { PageItem } from '@/features/templates/api';
import { apiFetch } from '@/lib/api-client';

export const pagesApi = {
  list: (websiteId: string) =>
    apiFetch<PageItem[]>(`/websites/${websiteId}/pages`),
  get: (websiteId: string, pageId: string) =>
    apiFetch<PageItem>(`/websites/${websiteId}/pages/${pageId}`),
  create: (
    websiteId: string,
    input: { name: string; slug?: string; isHomePage?: boolean },
  ) =>
    apiFetch<PageItem>(`/websites/${websiteId}/pages`, {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  update: (
    websiteId: string,
    pageId: string,
    input: {
      name?: string;
      slug?: string;
      isHomePage?: boolean;
      seo?: PageItem['seo'];
      document?: EditorDocument;
      expectedRevision?: number;
    },
  ) =>
    apiFetch<PageItem>(`/websites/${websiteId}/pages/${pageId}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),
  delete: (websiteId: string, pageId: string) =>
    apiFetch<void>(`/websites/${websiteId}/pages/${pageId}`, {
      method: 'DELETE',
    }),
  reorder: (websiteId: string, pageIds: string[]) =>
    apiFetch<PageItem[]>(`/websites/${websiteId}/pages/reorder`, {
      method: 'POST',
      body: JSON.stringify({ pageIds }),
    }),
  duplicate: (websiteId: string, pageId: string) =>
    apiFetch<PageItem>(`/websites/${websiteId}/pages/${pageId}/duplicate`, {
      method: 'POST',
    }),
};
