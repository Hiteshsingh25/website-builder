import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { PublicSitePayload } from '@/features/publishing/api';
import { PublicSiteRenderer } from '@/features/publishing/PublicSiteRenderer';

const API_BASE_URL =
  process.env.BACKEND_INTERNAL_URL ||
  process.env.API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : 'http://localhost:4000');

async function fetchPublishedSite(
  siteSlug: string,
): Promise<PublicSitePayload | null> {
  try {
    const res = await fetch(
      `${API_BASE_URL}/api/v1/public/sites/${encodeURIComponent(siteSlug)}`,
      { cache: 'no-store' },
    );
    if (!res.ok) return null;
    return (await res.json()) as PublicSitePayload;
  } catch {
    return null;
  }
}

function resolvePage(payload: PublicSitePayload, pathSegments?: string[]) {
  const requestedSlug = pathSegments?.[0]?.toLowerCase();
  if (!requestedSlug) {
    return payload.pages.find((p) => p.isHomePage) ?? payload.pages[0] ?? null;
  }
  return (
    payload.pages.find((p) => p.slug.toLowerCase() === requestedSlug) ?? null
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ siteSlug: string; path?: string[] }>;
}): Promise<Metadata> {
  const { siteSlug, path } = await params;
  const payload = await fetchPublishedSite(siteSlug);
  if (!payload) {
    return { title: 'Website Not Found' };
  }
  const page = resolvePage(payload, path);
  if (!page) {
    return { title: `${payload.website.name} — Page Not Found` };
  }
  return {
    title: page.seo?.title || `${payload.website.name} — ${page.name}`,
    description: page.seo?.description || payload.website.description,
    robots: page.seo?.noIndex ? { index: false, follow: false } : undefined,
  };
}

export default async function PublicSitePage({
  params,
}: {
  params: Promise<{ siteSlug: string; path?: string[] }>;
}) {
  const { siteSlug, path } = await params;
  const payload = await fetchPublishedSite(siteSlug);
  if (!payload) {
    notFound();
  }

  const page = resolvePage(payload, path);
  if (!page) {
    notFound();
  }

  return (
    <PublicSiteRenderer
      document={page.document}
      theme={payload.website.theme}
      siteBasePath={`/site/${payload.website.slug}`}
    />
  );
}
