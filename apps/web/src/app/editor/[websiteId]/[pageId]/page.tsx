'use client';

import { useParams } from 'next/navigation';
import { EditorWorkspace } from '@/features/editor/components/EditorWorkspace';

export default function EditorPageRoute() {
  const params = useParams<{ websiteId: string; pageId: string }>();
  const websiteId = params?.websiteId ?? '';
  const pageId = params?.pageId ?? '';

  return <EditorWorkspace websiteId={websiteId} pageId={pageId} />;
}
