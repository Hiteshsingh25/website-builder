'use client';

import { useEffect, useState } from 'react';
import {
  BREAKPOINTS,
  type EditorDocument,
  type ResponsiveBreakpoint,
  type WebsiteThemeConfig,
} from '@website-builder/editor-schema';
import { SiteDocumentRenderer } from '@website-builder/site-components';

function detectBreakpoint(width: number): ResponsiveBreakpoint {
  if (width >= BREAKPOINTS.desktop.minWidth) return 'desktop';
  if (width >= BREAKPOINTS.tablet.minWidth) return 'tablet';
  return 'mobile';
}

export function PublicSiteRenderer({
  document,
  theme,
  siteBasePath,
}: {
  document: EditorDocument;
  theme: WebsiteThemeConfig;
  siteBasePath: string;
}) {
  const [breakpoint, setBreakpoint] = useState<ResponsiveBreakpoint>('desktop');

  useEffect(() => {
    const update = () => setBreakpoint(detectBreakpoint(window.innerWidth));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return (
    <SiteDocumentRenderer
      document={document}
      theme={theme}
      breakpoint={breakpoint}
      isEditorMode={false}
      siteBasePath={siteBasePath}
    />
  );
}
