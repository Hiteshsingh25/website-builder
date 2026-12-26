'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { pagesApi } from '@/features/editor/api';

export default function PreviewWebsiteRedirectPage() {
  const params = useParams<{ websiteId: string }>();
  const router = useRouter();
  const websiteId = params?.websiteId ?? '';

  const { data: pages, isError } = useQuery({
    queryKey: ['pages', websiteId],
    queryFn: () => pagesApi.list(websiteId),
    enabled: Boolean(websiteId),
  });

  useEffect(() => {
    if (pages && pages.length > 0) {
      const home = pages.find((p) => p.isHomePage) ?? pages[0]!;
      router.replace(`/preview/${websiteId}/${home.id}`);
    } else if (isError) {
      router.replace('/dashboard');
    }
  }, [pages, isError, websiteId, router]);

  return (
    <div
      className="flex h-screen items-center justify-center text-sm font-medium"
      style={{ backgroundColor: 'var(--paper)', color: 'var(--muted-light)' }}
    >
      Loading preview...
    </div>
  );
}
