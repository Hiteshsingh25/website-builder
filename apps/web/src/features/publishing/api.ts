import type { EditorDocument, WebsiteThemeConfig } from '@website-builder/editor-schema';
import { apiFetch } from '@/lib/api-client';

export interface PublishResult {
  versionId: string;
  versionNumber: number;
  publishedAt: string;
  publicPath: string;
}

export interface PublishVersionSummary {
  id: string;
  websiteId: string;
  versionNumber: number;
  publishedAt: string;
  pageCount: number;
  isActive: boolean;
}

export interface PublicSitePayload {
  website: {
    id: string;
    name: string;
    slug: string;
    category: string;
    description?: string;
    theme: WebsiteThemeConfig;
  };
  versionNumber: number;
  publishedAt: string;
  pages: Array<{
    pageId: string;
    slug: string;
    name: string;
    isHomePage: boolean;
    order: number;
    document: EditorDocument;
    seo: {
      title?: string;
      description?: string;
      noIndex?: boolean;
    };
  }>;
}

export const publishingApi = {
  publish: (websiteId: string) =>
    apiFetch<PublishResult>(`/websites/${websiteId}/publish`, {
      method: 'POST',
    }),
  listVersions: (websiteId: string) =>
    apiFetch<PublishVersionSummary[]>(
      `/websites/${websiteId}/publish-versions`,
    ),
  rollback: (websiteId: string, versionId: string) =>
    apiFetch<{ activeVersionId: string; versionNumber: number; publicPath: string }>(
      `/websites/${websiteId}/rollback/${versionId}`,
      { method: 'POST' },
    ),
  getPublicSite: (siteSlug: string) =>
    apiFetch<PublicSitePayload>(`/public/sites/${encodeURIComponent(siteSlug)}`),
};
