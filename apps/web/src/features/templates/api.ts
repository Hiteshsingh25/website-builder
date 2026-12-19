import type {
  EditorDocument,
  WebsiteThemeConfig,
} from '@website-builder/editor-schema';
import type { WebsiteItem } from '@/features/dashboard/api';
import { apiFetch } from '@/lib/api-client';

export interface TemplateCategoryItem {
  name: string;
  count: number;
}

export interface TemplateSummary {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  previewImages: string[];
  tags: string[];
  isFeatured: boolean;
  version: number;
  pageNames: string[];
  websiteDefaults: {
    theme: WebsiteThemeConfig;
  };
}

export interface TemplateDetail extends TemplateSummary {
  pages: Array<{
    name: string;
    slug: string;
    isHomePage: boolean;
    document: EditorDocument;
  }>;
}

export interface PageItem {
  id: string;
  websiteId: string;
  ownerId: string;
  name: string;
  slug: string;
  isHomePage: boolean;
  order: number;
  seo: {
    title?: string;
    description?: string;
    imageAssetId?: string;
    noIndex?: boolean;
  };
  document: EditorDocument;
  revision: number;
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
}

export const templatesApi = {
  categories: () => apiFetch<TemplateCategoryItem[]>('/templates/categories'),
  list: (params?: { category?: string; q?: string }) => {
    const sp = new URLSearchParams();
    if (params?.category && params.category !== 'All') {
      sp.set('category', params.category);
    }
    if (params?.q?.trim()) {
      sp.set('q', params.q.trim());
    }
    const qs = sp.toString();
    return apiFetch<{
      items: TemplateSummary[];
      total: number;
      page: number;
      limit: number;
    }>(`/templates${qs ? `?${qs}` : ''}`);
  },
  get: (templateId: string) =>
    apiFetch<TemplateDetail>(`/templates/${templateId}`),
  use: (
    templateId: string,
    input: {
      name: string;
      category?: string;
      description?: string;
      location?: string;
    },
  ) =>
    apiFetch<{ website: WebsiteItem; pages: PageItem[] }>(
      `/templates/${templateId}/use`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
    ),
};
